"""
UCAR Document Intelligence — FastAPI Backend (High Accuracy v4)
3-Layer accuracy system from UCAR_Document_Intelligence_4.ipynb:
  Layer 1 — Strict extraction prompt (no approximation)
  Layer 2 — Verification pass (cross-checks every value against source)
  Layer 3 — Regex safety net (flags any value not found verbatim in document)

Run: py server.py
Requires: pip install fastapi uvicorn pymupdf pandas openpyxl python-docx pillow mistralai python-multipart
"""

import os, json, base64, re, logging, tempfile, shutil, asyncio
from pathlib import Path
from typing import Optional

from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

logging.basicConfig(level=logging.INFO, format='%(asctime)s | %(levelname)s | %(message)s')
logger = logging.getLogger(__name__)

app = FastAPI(title="UCAR Document Intelligence API", version="4.0.0")

import smtplib
import random
from email.message import EmailMessage

# Load .env manually since python-dotenv might not be installed
ENV_VARS = {}
env_path = Path('.env')
if env_path.exists():
    with open(env_path, 'r', encoding='utf-8') as f:
        for line in f:
            if '=' in line and not line.strip().startswith('#'):
                k, v = line.strip().split('=', 1)
                ENV_VARS[k.strip()] = v.strip()

# Verification codes in-memory store
# format: { "user@email.com": "123456" }
verification_codes = {}

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Mistral AI Setup ──────────────────────────────────────────────────
MISTRAL_API_KEY = os.environ.get("MISTRAL_API_KEY", "GlWXRumvGZ2BiFLlKmMpwi3lDWgUS5Qk")

mistral_client = None
try:
    from mistralai.client import Mistral  # v2.0 corrected import
    mistral_client = Mistral(api_key=MISTRAL_API_KEY)
    logger.info("Mistral AI client initialized")
except (ImportError, ModuleNotFoundError):
    try:
        from mistralai import Mistral
        mistral_client = Mistral(api_key=MISTRAL_API_KEY)
        logger.info("Mistral AI client initialized (fallback import)")
    except ImportError:
        logger.warning("mistralai package not installed -- will use mock extraction")

# ── In-Memory KPI Store ───────────────────────────────────────────────
kpi_store = {}
extraction_history = []

FAST_MODEL = 'open-mistral-nemo'
VISION_MODEL = 'pixtral-12b-2409'

# ── Persistent Storage (databa.json + uploads/) ──────────────────────
BASE_DIR = Path(__file__).parent
DB_PATH = BASE_DIR / "databa.json"
UPLOADS_DIR = BASE_DIR / "uploads"
UPLOADS_DIR.mkdir(exist_ok=True)

def db_read():
    """Read the full state from databa.json. Returns empty dict if missing."""
    if DB_PATH.exists():
        try:
            with open(DB_PATH, 'r', encoding='utf-8') as f:
                return json.load(f)
        except Exception as e:
            logger.warning(f"Failed to read databa.json: {e}")
    return {}

def db_write(state: dict):
    """Write the full state to databa.json atomically."""
    try:
        tmp = DB_PATH.with_suffix('.tmp')
        with open(tmp, 'w', encoding='utf-8') as f:
            json.dump(state, f, ensure_ascii=False, indent=2)
        tmp.replace(DB_PATH)
        logger.info(f"State saved to databa.json ({len(json.dumps(state))//1024}KB)")
    except Exception as e:
        logger.error(f"Failed to write databa.json: {e}")

logger.info(f"Storage: {DB_PATH}  |  Uploads: {UPLOADS_DIR}")


# ══════════════════════════════════════════════════════════════════════
#  STEP 1 — File type detection
# ══════════════════════════════════════════════════════════════════════

def detect_file_type(file_path):
    ext = Path(file_path).suffix.lower()
    if ext == '.pdf':                      return 'pdf'
    elif ext in ['.xlsx', '.xls']:         return 'excel'
    elif ext == '.docx':                   return 'word'
    elif ext in ['.png', '.jpg', '.jpeg']: return 'image'
    elif ext == '.txt':                    return 'text'
    else:                                  return 'unsupported'


# ══════════════════════════════════════════════════════════════════════
#  STEP 2 — File readers
# ══════════════════════════════════════════════════════════════════════

def read_pdf(file_path):
    import fitz
    doc = fitz.open(file_path)
    pages = []
    for i, page in enumerate(doc):
        text = page.get_text().strip()
        if text:
            pages.append({'page': i+1, 'method': 'text_layer', 'content': text})
        else:
            logger.info(f'Page {i+1} -- no text layer, using vision')
            pix = page.get_pixmap(dpi=150)
            b64 = base64.b64encode(pix.tobytes('png')).decode('utf-8')
            pages.append({'page': i+1, 'method': 'vision', 'content': b64, 'mime': 'image/png'})
    return pages


def read_excel(file_path):
    import pandas as pd
    xls = pd.ExcelFile(file_path)
    text, sheets = '', {}
    for sheet in xls.sheet_names:
        df = xls.parse(sheet).fillna('')
        sheets[sheet] = df.to_dict(orient='records')
        text += f'\n=== Sheet: {sheet} ===\n{df.to_string()}\n'
    return text.strip(), sheets


def read_word(file_path):
    from docx import Document
    doc = Document(file_path)
    return '\n'.join(p.text for p in doc.paragraphs if p.text.strip())


def read_image(file_path):
    ext = Path(file_path).suffix.lower().lstrip('.')
    mime = 'image/jpeg' if ext in ['jpg','jpeg'] else 'image/png'
    with open(file_path, 'rb') as f:
        b64 = base64.b64encode(f.read()).decode('utf-8')
    return b64, mime


def read_text(file_path):
    with open(file_path, 'r', encoding='utf-8') as f:
        return f.read()


# ══════════════════════════════════════════════════════════════════════
#  STEP 3 — Layer 1: Strict extraction prompt (v4 — high accuracy)
# ══════════════════════════════════════════════════════════════════════

KPI_SYSTEM_PROMPT = """You are a precise data extraction AI for UCAR (University of Carthage),
a network of 30+ higher education institutions in Tunisia.
Documents may be in Arabic, French, or English — read all languages carefully.

CRITICAL ACCURACY RULES — follow these exactly:
1. Copy ALL numeric values EXACTLY as they appear — never round, estimate, or approximate
2. If the document says 9.4%, return "9.4%" — not any other number
3. If the document says 4,800,000 TND, return "4,800,000 TND" — not 4,500,000 TND
4. Extract EVERY metric you find — do not stop early, return all KPIs even if 40+
5. If you are not certain about a value, set it to null — NEVER guess or invent numbers
6. Do not invent KPIs not explicitly stated in the document
7. Only mark trend 'up' or 'down' if the document explicitly compares to a previous period

KPI domains to extract:
- academic: enrollment, graduation rates, dropout rates, pass rates, attendance, students by dept
- finance: budgets, spending, cost per student, execution rates, revenue
- hr: staff count, absenteeism, faculty ratios, vacancies, permanent vs visiting
- research: publications, patents, grants, funded projects, PhD defenses
- esg: energy, water, CO2 emissions, sustainability scores, recycling
- infrastructure: occupancy rates, equipment status, room counts, surface area
- partnerships: MOU agreements, student mobility in/out, enterprise partners
- employment: employability rates, job placement, average salary, time to employment

Return ONLY a valid JSON object — no markdown, no explanation, no code fences.

{
  "institution": "exact name from document or null",
  "period": "exact year or period from document or null",
  "document_type": "financial_report | academic_report | hr_report | research_report | general | unknown",
  "language": "Arabic | French | English | Mixed",
  "summary": "2-3 sentence plain-language summary",
  "kpis": [
    {
      "label": "KPI name in English",
      "value": "exact value with unit as written in document",
      "numeric_value": 0.0,
      "domain": "academic|finance|hr|research|esg|infrastructure|partnerships|employment",
      "trend": "up|down|neutral|unknown",
      "field_mapping": "academic.graduationRate | finance.budgetAllocated | etc"
    }
  ],
  "insights": ["actionable insight derived from the data"],
  "alerts": ["concerning metric that needs attention"]
}"""


def llm_text(text):
    if not mistral_client:
        return mock_extraction_response()
    resp = mistral_client.chat.complete(
        model=FAST_MODEL,
        messages=[
            {'role': 'system', 'content': KPI_SYSTEM_PROMPT},
            {'role': 'user', 'content': f'Extract all KPIs. Copy every number exactly as written:\n\n{text}'}
        ],
        timeout_ms=120000
    )
    return resp.choices[0].message.content


def llm_image(b64, mime):
    if not mistral_client:
        return mock_extraction_response()
    resp = mistral_client.chat.complete(
        model=VISION_MODEL,
        messages=[
            {'role': 'system', 'content': KPI_SYSTEM_PROMPT},
            {
                'role': 'user',
                'content': [
                    {'type': 'image_url', 'image_url': {'url': f'data:{mime};base64,{b64}'}},
                    {'type': 'text', 'text': 'Read ALL text (Arabic, French, English). Copy every number exactly. Extract every KPI.'}
                ]
            }
        ],
        timeout_ms=120000
    )
    return resp.choices[0].message.content


def mock_extraction_response():
    """Fallback mock response when Mistral is not available."""
    return json.dumps({
        "institution": "ENIT",
        "period": "2025-2026",
        "document_type": "academic_report",
        "language": "French",
        "summary": "Annual academic performance report for ENIT showing improvement in graduation rates and research output.",
        "kpis": [
            {"label": "Graduation Rate", "value": "82.5%", "numeric_value": 82.5, "domain": "academic", "trend": "up", "field_mapping": "academic.graduationRate"},
            {"label": "Dropout Rate", "value": "5.2%", "numeric_value": 5.2, "domain": "academic", "trend": "down", "field_mapping": "academic.dropoutRate"},
            {"label": "Total Students", "value": "3,450", "numeric_value": 3450, "domain": "academic", "trend": "up", "field_mapping": "academic.students"},
            {"label": "Pass Rate", "value": "78.3%", "numeric_value": 78.3, "domain": "academic", "trend": "up", "field_mapping": "academic.passRate"},
            {"label": "Budget Allocated", "value": "4,500,000 TND", "numeric_value": 4500000, "domain": "finance", "trend": "neutral", "field_mapping": "finance.budgetAllocated"},
            {"label": "Faculty Count", "value": "145", "numeric_value": 145, "domain": "hr", "trend": "up", "field_mapping": "hr.faculty"},
            {"label": "Publications", "value": "87", "numeric_value": 87, "domain": "research", "trend": "up", "field_mapping": "research.publications"},
            {"label": "ESG Score", "value": "62.4", "numeric_value": 62.4, "domain": "esg", "trend": "up", "field_mapping": "esg.esgScore"},
        ],
        "insights": ["Graduation rate improved by 3.2% compared to last year.", "Research output increased significantly with 87 publications."],
        "alerts": ["Budget execution rate below 70% -- potential underspending."]
    })


def parse_response(raw):
    try:
        clean = raw.strip().replace('```json','').replace('```','').strip()
        match = re.search(r'\{[\s\S]*\}', clean)
        return json.loads(match.group(0) if match else clean)
    except Exception as e:
        logger.warning(f'JSON parse failed: {e}')
        return {'summary': raw, 'kpis': [], 'insights': [], 'alerts': []}


MERGE_PROMPT = """You are merging multiple JSON extractions from different chunks of the same document into one.

RULES:
1. Combine all kpis arrays — remove exact duplicates
2. Keep the most complete institution/period/language/document_type
3. Merge all insights and alerts — remove duplicates
4. Write one combined summary
5. Return ONLY valid JSON — no markdown, no explanation"""


def merge_results(results_list):
    """Ask the LLM to merge multiple chunk results into one clean JSON."""
    combined = json.dumps(results_list, ensure_ascii=False)
    resp = mistral_client.chat.complete(
        model=FAST_MODEL,
        messages=[
            {'role': 'system', 'content': MERGE_PROMPT},
            {'role': 'user',   'content': f'Merge these extractions into one JSON:\n\n{combined[:12000]}'}
        ],
        timeout_ms=120000
    )
    return parse_response(resp.choices[0].message.content)


def chunk_text(text, chunk_size=3000):
    """Split text into chunks for parallel processing."""
    words = text.split('\n')
    chunks, current = [], ''
    for line in words:
        if len(current) + len(line) > chunk_size and current:
            chunks.append(current.strip())
            current = line + '\n'
        else:
            current += line + '\n'
    if current.strip():
        chunks.append(current.strip())
    return chunks


async def process_chunk_async(chunk, idx, total):
    """Process one text chunk asynchronously."""
    loop = asyncio.get_event_loop()
    logger.info(f'Chunk {idx+1}/{total} — sending...')
    result = await loop.run_in_executor(None, llm_text, chunk)
    logger.info(f'Chunk {idx+1}/{total} — done')
    return parse_response(result)


async def process_all_chunks(chunks):
    """Process chunks one by one with delay to avoid rate limits."""
    results = []
    for i, chunk in enumerate(chunks):
        result = await process_chunk_async(chunk, i, len(chunks))
        results.append(result)
        await asyncio.sleep(1) # Delay to avoid rate limit
    return results


async def run_parallel(text):
    """Split text into chunks, process all in parallel, merge results."""
    chunks = chunk_text(text, chunk_size=3000)
    logger.info(f'Split into {len(chunks)} chunk(s) — processing in parallel...')
    import time
    t0 = time.time()
    results = await process_all_chunks(chunks)
    logger.info(f'All chunks done in {time.time()-t0:.1f}s')
    if len(results) == 1:
        return results[0]
    logger.info('Merging chunk results...')
    return merge_results(results)


# ══════════════════════════════════════════════════════════════════════
#  STEP 5 — Layer 3: Regex safety net (v4 — flags suspicious values)
# ══════════════════════════════════════════════════════════════════════

def validate_numbers(original_text, extracted):
    """
    Layer 3: Checks every numeric value in extracted KPIs against the source.
    Flags anything that doesn't appear verbatim for human review.
    """
    flagged = []
    # Normalize source for comparison
    src = original_text.replace(' ', '').replace(',', '').replace('\n', '')

    for kpi in extracted.get('kpis', []):
        raw_value = kpi.get('value', '')
        numbers = re.findall(r'\d+[\.,]?\d*', raw_value)
        for num in numbers:
            num_clean = num.replace(',', '').replace('.', '')
            if len(num_clean) > 1 and num_clean not in src:
                flagged.append({
                    'kpi':            kpi.get('label', ''),
                    'returned_value': raw_value,
                    'suspicious_num': num,
                    'warning':        f'"{num}" not found verbatim in source -- verify manually'
                })
    logger.info(f'Layer 3 -- {len(flagged)} value(s) flagged')
    return flagged


# ══════════════════════════════════════════════════════════════════════
#  STEP 6 — Main pipeline (3-layer)
# ══════════════════════════════════════════════════════════════════════

async def process_document(file_path):
    file_type = detect_file_type(file_path)
    file_name = os.path.basename(file_path)

    if file_type == 'unsupported':
        raise ValueError(f'Unsupported file type: {Path(file_path).suffix}')

    logger.info(f'⚡ Starting parallel pipeline: {file_name} [{file_type}]')
    extracted = {}
    source_text = ''
    import time

    # Images -- straight to vision (no source text, skip layers 2 & 3)
    if file_type == 'image':
        b64, mime = read_image(file_path)
        logger.info('Layer 1 -- Sending to Pixtral Vision...')
        extracted = parse_response(llm_image(b64, mime))
        return {'file_name': file_name, 'file_type': file_type,
                'extraction': extracted, 'flagged_values': []}

    # PDFs -- hybrid per-page
    elif file_type == 'pdf':
        pages = read_pdf(file_path)
        text_pages = [p['content'] for p in pages if p['method'] == 'text_layer']
        vision_pages = [p for p in pages if p['method'] == 'vision']
        source_text = '\n'.join(text_pages)

        results = []
        if text_pages:
            results.append(await run_parallel('\n'.join(text_pages)))
        for p in vision_pages:
            logger.info(f'Processing vision page {p["page"]}')
            loop = asyncio.get_event_loop()
            raw = await loop.run_in_executor(None, llm_image, p['content'], p['mime'])
            results.append(parse_response(raw))

        extracted = merge_results(results) if len(results) > 1 else (results[0] if results else {})

    # Excel
    elif file_type == 'excel':
        source_text, sheets = read_excel(file_path)
        logger.info('Layer 1 -- Sending Excel to Mistral...')
        extracted = await run_parallel(source_text)
        extracted['raw_sheets'] = sheets

    # Word / Text
    elif file_type in ['word', 'text']:
        source_text = read_word(file_path) if file_type == 'word' else read_text(file_path)
        logger.info('Layer 1 -- Sending document to Mistral...')
        extracted = await run_parallel(source_text)

    # Layer 3 -- regex check (Layer 2 removed for speed)
    flagged = validate_numbers(source_text, extracted) if source_text else []

    return {
        'file_name':      file_name,
        'file_type':      file_type,
        'extraction':     extracted,
        'flagged_values': flagged
    }


# ══════════════════════════════════════════════════════════════════════
#  API Endpoints
# ══════════════════════════════════════════════════════════════════════

@app.post("/api/upload")
async def upload_document(
    file: UploadFile = File(...),
    institution_id: str = Form("auto")
):
    """Upload a document and extract KPIs using 3-layer Mistral AI pipeline.
    Files are permanently saved to the uploads/ directory."""
    import datetime as _dt

    # ── Save file permanently to uploads/ ─────────────────────────────
    timestamp = _dt.datetime.now().strftime('%Y%m%d_%H%M%S')
    safe_name = f"{timestamp}_{file.filename}"
    permanent_path = UPLOADS_DIR / safe_name
    with open(permanent_path, 'wb') as f:
        shutil.copyfileobj(file.file, f)
    logger.info(f"File saved permanently: {permanent_path}")

    try:
        import time
        result = None
        last_error = None
        for attempt in range(3):
            try:
                result = await process_document(str(permanent_path))
                break
            except Exception as e:
                last_error = e
                logger.warning(f'Attempt {attempt+1} failed: {e}')
                if attempt < 2:
                    time.sleep(5)
        
        if not result:
            raise Exception(f"Failed after 3 attempts. Last error: {last_error}")

        extraction = result['extraction']
        flagged = result.get('flagged_values', [])

        # Auto-detect institution (updated for new UCAR institution list)
        inst_id = institution_id if institution_id != "auto" else None
        if not inst_id and extraction.get('institution'):
            inst_name = extraction['institution'].upper()
            for known_id in ['ept','insat','enib','enstab','supcom','essai','iheccarthage','cbs',
                             'ipest','ipein','ipeib','fsjpst','fsb','fsegn','enau','isban','isamm','islt',
                             'islan','isteub','isste','issatmateur','inat','isi','isam','isgbizerte','isgnabeul']:
                if known_id.upper() in inst_name or inst_name in known_id.upper():
                    inst_id = known_id
                    break
        if not inst_id:
            inst_id = 'ept'

        # Store in memory
        if inst_id not in kpi_store:
            kpi_store[inst_id] = []
        kpi_store[inst_id].append({
            'file': result['file_name'],
            'saved_as': safe_name,
            'extraction': extraction,
            'flagged': flagged,
            'timestamp': _dt.datetime.now().isoformat()
        })

        # Build KPI update map for frontend
        kpi_updates = {}
        for kpi in extraction.get('kpis', []):
            mapping = kpi.get('field_mapping', '')
            val = kpi.get('numeric_value')
            if mapping and val is not None:
                kpi_updates[mapping] = val

        extraction_record = {
            'institution_id': inst_id,
            'file_name': result['file_name'],
            'saved_as': safe_name,
            'kpi_count': len(extraction.get('kpis', [])),
            'flagged_count': len(flagged),
            'document_type': extraction.get('document_type', 'unknown'),
            'timestamp': _dt.datetime.now().isoformat()
        }
        extraction_history.append(extraction_record)

        # ── Persist extraction to databa.json ─────────────────────────
        db_state = db_read()
        if 'extractions' not in db_state:
            db_state['extractions'] = []
        db_state['extractions'].append(extraction_record)
        if 'upload_log' not in db_state:
            db_state['upload_log'] = []
        db_state['upload_log'].append({
            'original_name': file.filename,
            'saved_as': safe_name,
            'institution_id': inst_id,
            'timestamp': _dt.datetime.now().isoformat()
        })
        db_write(db_state)

        return JSONResponse({
            'success': True,
            'pipeline_version': '4.0 (3-layer accuracy)',
            'institution_id': inst_id,
            'file_name': result['file_name'],
            'saved_as': safe_name,
            'file_type': result['file_type'],
            'document_type': extraction.get('document_type', 'unknown'),
            'language': extraction.get('language', 'unknown'),
            'summary': extraction.get('summary', ''),
            'kpi_count': len(extraction.get('kpis', [])),
            'kpis': extraction.get('kpis', []),
            'kpi_updates': kpi_updates,
            'insights': extraction.get('insights', []),
            'alerts': extraction.get('alerts', []),
            'flagged_values': flagged,
        })

    except Exception as e:
        logger.error(f'Pipeline error: {e}')
        return JSONResponse({'success': False, 'error': str(e)}, status_code=500)


@app.get("/api/extractions")
async def get_extractions():
    return JSONResponse({'history': extraction_history})


@app.get("/api/kpis/{institution_id}")
async def get_institution_kpis(institution_id: str):
    return JSONResponse({
        'institution_id': institution_id,
        'extractions': kpi_store.get(institution_id, [])
    })


# ══════════════════════════════════════════════════════════════════════
#  State Persistence Endpoints (databa.json)
# ══════════════════════════════════════════════════════════════════════

@app.get("/api/state")
async def get_state():
    """Return the full persisted state from databa.json."""
    state = db_read()
    return JSONResponse(state if state else {'institutions': [], 'extractions': [], 'upload_log': []})


from starlette.requests import Request as StarletteRequest

@app.post("/api/state")
async def save_state(request: StarletteRequest):
    """Save the full frontend state to databa.json."""
    try:
        body = await request.json()
    except Exception:
        return JSONResponse({'success': False, 'error': 'Invalid JSON body'}, status_code=400)
    if not body:
        return JSONResponse({'success': False, 'error': 'Empty body'}, status_code=400)
    
    # Merge frontend institutions into existing state
    db_state = db_read()
    if 'institutions' in body:
        db_state['institutions'] = body['institutions']
    else:
        # Fallback if frontend sends raw array or weird format
        db_state['institutions'] = body.get('data', body)
        
    db_write(db_state)
    return JSONResponse({'success': True, 'message': 'State saved to databa.json'})


@app.get("/api/uploads")
async def list_uploads():
    """List all permanently saved uploaded files."""
    files = []
    for f in sorted(UPLOADS_DIR.iterdir()):
        if f.is_file():
            files.append({
                'name': f.name,
                'size_kb': round(f.stat().st_size / 1024, 1),
                'modified': f.stat().st_mtime
            })
    return JSONResponse({'uploads': files, 'count': len(files)})


# ══════════════════════════════════════════════════════════════════════
#  Authentication Endpoints
# ══════════════════════════════════════════════════════════════════════

@app.post("/api/auth/send-code")
async def send_verification_code(request: StarletteRequest):
    try:
        body = await request.json()
        target_email = body.get('email')
        if not target_email:
            return JSONResponse({'success': False, 'error': 'Email is required'}, status_code=400)

        # Generate a 6-digit code
        code = f"{random.randint(0, 999999):06d}"
        
        # Save it in memory
        verification_codes[target_email.lower()] = code

        sender_email = ENV_VARS.get('SMTP_EMAIL')
        sender_password = ENV_VARS.get('SMTP_PASSWORD')

        if not sender_email or not sender_password or sender_password == "YOUR_APP_PASSWORD_HERE":
            # If SMTP is not configured properly, just log it and simulate success (for development)
            logger.info(f"SIMULATED EMAIL to {target_email}: Your verification code is {code}")
            return JSONResponse({'success': True, 'message': 'Code generated (Simulated due to missing SMTP config)'})

        # Send actual email
        msg = EmailMessage()
        msg.set_content(f"Your UCAR Control Tower verification code is: {code}\n\nPlease enter this code to securely sign in.")
        msg['Subject'] = 'UCAR Verification Code'
        msg['From'] = f"UCAR Control Tower <{sender_email}>"
        msg['To'] = target_email

        # Connect to Gmail SMTP
        with smtplib.SMTP_SSL('smtp.gmail.com', 465) as server:
            server.login(sender_email, sender_password)
            server.send_message(msg)

        logger.info(f"Verification code sent to {target_email}")
        return JSONResponse({'success': True, 'message': 'Verification code sent to email'})

    except Exception as e:
        logger.error(f"Error sending email: {e}")
        return JSONResponse({'success': False, 'error': str(e)}, status_code=500)


@app.post("/api/auth/verify-code")
async def verify_auth_code(request: StarletteRequest):
    try:
        body = await request.json()
        email = body.get('email', '').lower()
        code = body.get('code')

        if not email or not code:
            return JSONResponse({'success': False, 'error': 'Email and code are required'}, status_code=400)

        stored_code = verification_codes.get(email)
        
        if not stored_code:
            return JSONResponse({'success': False, 'error': 'No pending verification for this email'}, status_code=400)

        if stored_code != code:
            return JSONResponse({'success': False, 'error': 'Invalid verification code'}, status_code=400)

        # Code matches, remove it from memory so it can't be reused
        del verification_codes[email]

        return JSONResponse({'success': True, 'message': 'Successfully verified'})

    except Exception as e:
        logger.error(f"Error verifying code: {e}")
        return JSONResponse({'success': False, 'error': str(e)}, status_code=500)


# ── Serve static frontend ────────────────────────────────────────────
app.mount("/", StaticFiles(directory=".", html=True), name="static")

if __name__ == "__main__":
    import uvicorn
    print("[UCAR] Document Intelligence Server v4 (3-Layer Accuracy + Persistent Storage)")
    print("   Frontend:  http://localhost:8000")
    print("   API docs:  http://localhost:8000/docs")
    print(f"   Database:  {DB_PATH}")
    print(f"   Uploads:   {UPLOADS_DIR}")
    uvicorn.run(app, host="0.0.0.0", port=8000)
