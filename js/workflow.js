// ============================================
// UCAR Control Tower — Workflow Automation
// ============================================

const Workflow = (() => {
  // Mock workflow data
  const workflows = [
    {
      id: 'wf1', type: 'budget', title: 'Annual Budget Request — ENIT',
      institution: 'ENIT', requester: 'Dr. Ahmed Ben Salem',
      amount: 2500000, status: 'in_review', priority: 'high',
      created: Date.now() - 86400000 * 3,
      stages: [
        { name: 'Submitted', status: 'completed', date: Date.now() - 86400000 * 3 },
        { name: 'AI Analysis', status: 'completed', date: Date.now() - 86400000 * 2 },
        { name: 'Dept Review', status: 'active', date: null },
        { name: 'Finance', status: 'pending', date: null },
        { name: 'Approved', status: 'pending', date: null },
      ],
      aiAnalysis: {
        recommendation: 'approve_with_conditions',
        confidence: 87,
        findings: [
          'Budget request is 12% higher than last year — aligned with enrollment growth',
          'Lab equipment allocation (35%) is above average but justified by new program',
          'Operating costs are within expected range',
          'Recommend reallocating 5% from travel to research grants based on utilization patterns'
        ],
        riskLevel: 'low'
      }
    },
    {
      id: 'wf2', type: 'budget', title: 'Equipment Procurement — ENSI',
      institution: 'ENSI', requester: 'Prof. Fatma Gharbi',
      amount: 450000, status: 'pending', priority: 'medium',
      created: Date.now() - 86400000 * 1,
      stages: [
        { name: 'Submitted', status: 'completed', date: Date.now() - 86400000 },
        { name: 'AI Analysis', status: 'active', date: null },
        { name: 'Dept Review', status: 'pending', date: null },
        { name: 'Finance', status: 'pending', date: null },
        { name: 'Approved', status: 'pending', date: null },
      ],
      aiAnalysis: {
        recommendation: 'approve',
        confidence: 92,
        findings: [
          'Request aligns with digital transformation roadmap',
          'Vendor pricing is competitive — 8% below market average',
          'Equipment lifecycle analysis shows optimal replacement timing'
        ],
        riskLevel: 'low'
      }
    },
    {
      id: 'wf3', type: 'academic', title: 'New Program Proposal — Data Science MSc',
      institution: 'FSBJZ', requester: 'Dr. Karim Meddeb',
      amount: 0, status: 'in_review', priority: 'high',
      created: Date.now() - 86400000 * 7,
      stages: [
        { name: 'Submitted', status: 'completed', date: Date.now() - 86400000 * 7 },
        { name: 'AI Analysis', status: 'completed', date: Date.now() - 86400000 * 6 },
        { name: 'Academic Council', status: 'completed', date: Date.now() - 86400000 * 3 },
        { name: 'Ministry Review', status: 'active', date: null },
        { name: 'Approved', status: 'pending', date: null },
      ],
      aiAnalysis: {
        recommendation: 'strongly_approve',
        confidence: 95,
        findings: [
          'Market demand for data science graduates is growing 23% YoY',
          'Faculty competency assessment: 85% readiness',
          'Projected enrollment: 45 students/year with strong placement potential',
          'Complements existing CS and Math programs'
        ],
        riskLevel: 'low'
      }
    },
    {
      id: 'wf4', type: 'hr', title: 'Faculty Recruitment — 3 Positions',
      institution: 'ISSAT', requester: 'HR Department',
      amount: 180000, status: 'approved', priority: 'medium',
      created: Date.now() - 86400000 * 14,
      stages: [
        { name: 'Submitted', status: 'completed', date: Date.now() - 86400000 * 14 },
        { name: 'AI Analysis', status: 'completed', date: Date.now() - 86400000 * 13 },
        { name: 'HR Review', status: 'completed', date: Date.now() - 86400000 * 10 },
        { name: 'Finance', status: 'completed', date: Date.now() - 86400000 * 5 },
        { name: 'Approved', status: 'completed', date: Date.now() - 86400000 * 2 },
      ],
      aiAnalysis: {
        recommendation: 'approve',
        confidence: 90,
        findings: [
          'Current faculty-student ratio (1:38) is above recommended threshold',
          'Positions align with high-demand teaching areas',
          'Budget impact is within HR allocation limits'
        ],
        riskLevel: 'low'
      }
    },
    {
      id: 'wf5', type: 'budget', title: 'Emergency Maintenance Fund — ESCT',
      institution: 'ESCT', requester: 'Facilities Manager',
      amount: 75000, status: 'pending', priority: 'critical',
      created: Date.now() - 3600000 * 6,
      stages: [
        { name: 'Submitted', status: 'completed', date: Date.now() - 3600000 * 6 },
        { name: 'AI Analysis', status: 'active', date: null },
        { name: 'Emergency Review', status: 'pending', date: null },
        { name: 'Approved', status: 'pending', date: null },
      ],
      aiAnalysis: {
        recommendation: 'expedite',
        confidence: 88,
        findings: [
          'Infrastructure issue classified as safety-critical',
          'Historical maintenance data suggests deferred upkeep',
          'Recommend immediate approval with post-completion audit'
        ],
        riskLevel: 'medium'
      }
    }
  ];

  let selectedWorkflow = null;

  function render(container) {
    const statusCounts = {
      pending: workflows.filter(w => w.status === 'pending').length,
      in_review: workflows.filter(w => w.status === 'in_review').length,
      approved: workflows.filter(w => w.status === 'approved').length,
    };

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-info">
          <h1>⚙️ Smart Workflow Automation</h1>
          <p>AI-powered administrative workflow processing</p>
        </div>
        <div class="page-header-actions">
          <button class="btn btn-primary" onclick="Workflow.showNewRequest()">+ New Request</button>
        </div>
      </div>

      <!-- Status Summary -->
      <div class="kpi-grid stagger-children" style="margin-bottom:var(--sp-8)">
        <div class="kpi-card" style="--kpi-color:#f97316"><div class="kpi-card-header"><div class="kpi-card-icon">⏳</div></div><div class="kpi-card-value">${statusCounts.pending}</div><div class="kpi-card-label">Pending Reviews</div></div>
        <div class="kpi-card" style="--kpi-color:#0d9488"><div class="kpi-card-header"><div class="kpi-card-icon">⚡</div></div><div class="kpi-card-value">${statusCounts.in_review}</div><div class="kpi-card-label">In Progress</div></div>
        <div class="kpi-card" style="--kpi-color:#34d399"><div class="kpi-card-header"><div class="kpi-card-icon">✅</div></div><div class="kpi-card-value">${statusCounts.approved}</div><div class="kpi-card-label">Completed</div></div>
        <div class="kpi-card" style="--kpi-color:#818cf8"><div class="kpi-card-header"><div class="kpi-card-icon">🤖</div></div><div class="kpi-card-value">${workflows.length}</div><div class="kpi-card-label">AI Analyzed</div></div>
      </div>

      <div class="grid grid-3">
        <!-- Workflow List -->
        <div class="col-span-2">
          <div class="card">
            <div class="card-header">
              <div class="card-title">Active Workflows</div>
              <div style="display:flex;gap:8px">
                <div class="filter-chip active" onclick="Workflow.filterWorkflows('all',this)">All</div>
                <div class="filter-chip" onclick="Workflow.filterWorkflows('budget',this)">Budget</div>
                <div class="filter-chip" onclick="Workflow.filterWorkflows('academic',this)">Academic</div>
                <div class="filter-chip" onclick="Workflow.filterWorkflows('hr',this)">HR</div>
              </div>
            </div>
            <div class="workflow-list" id="workflow-list"></div>
          </div>
        </div>

        <!-- Detail Panel -->
        <div>
          <div class="card" id="workflow-detail">
            <div class="card-header"><div class="card-title">Select a Workflow</div></div>
            <div class="empty-state" style="padding:var(--sp-8)">
              <div class="empty-state-icon">📋</div>
              <div class="empty-state-desc">Click on a workflow to see AI analysis and details</div>
            </div>
          </div>
        </div>
      </div>
    `;

    renderWorkflowList('all');
  }

  function renderWorkflowList(filter) {
    const list = Utils.$('#workflow-list');
    if (!list) return;
    const filtered = filter === 'all' ? workflows : workflows.filter(w => w.type === filter);

    list.innerHTML = filtered.map(w => {
      const statusMap = { pending: ['Pending', 'badge-warning'], in_review: ['In Review', 'badge-info'], approved: ['Approved', 'badge-success'] };
      const [statusLabel, statusClass] = statusMap[w.status] || ['Unknown', 'badge-info'];
      const priorityColors = { critical: '#fb7185', high: '#f97316', medium: '#0d9488', low: '#34d399' };
      const priorityLabels = { critical: '🔴 Critical', high: '🟠 High', medium: '🔵 Medium', low: '🟢 Low' };

      return `
        <div class="workflow-item" onclick="Workflow.selectWorkflow('${w.id}')">
          <div class="workflow-item-header">
            <div class="workflow-item-title">${w.title}</div>
            <span class="badge-status ${statusClass}">${statusLabel}</span>
          </div>
          <div class="workflow-item-meta">
            <span>🏫 ${w.institution}</span>
            <span>👤 ${w.requester}</span>
            ${w.amount ? `<span>💰 ${Utils.formatCurrency(w.amount)}</span>` : ''}
            <span style="color:${priorityColors[w.priority]}">${priorityLabels[w.priority]}</span>
          </div>
          <div class="workflow-item-progress" style="margin-top:12px">
            <div class="workflow-pipeline" style="padding:8px 0">
              ${w.stages.map((s, i) => `
                ${i > 0 ? `<div class="workflow-connector ${s.status === 'completed' || w.stages[i-1].status === 'completed' ? 'completed' : ''}"></div>` : ''}
                <div class="workflow-stage ${s.status}" title="${s.name}">
                  <div class="workflow-stage-dot">${s.status === 'completed' ? '✓' : s.status === 'active' ? '◉' : '○'}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  function selectWorkflow(id) {
    selectedWorkflow = workflows.find(w => w.id === id);
    if (!selectedWorkflow) return;
    const w = selectedWorkflow;
    const a = w.aiAnalysis;
    const recColors = { approve: '#34d399', approve_with_conditions: '#f97316', strongly_approve: '#34d399', expedite: '#fb7185' };
    const recLabels = { approve: 'Approve', approve_with_conditions: 'Approve w/ Conditions', strongly_approve: 'Strongly Approve', expedite: 'Expedite' };

    const detail = Utils.$('#workflow-detail');
    if (!detail) return;

    detail.innerHTML = `
      <div class="card-header">
        <div class="card-title">🤖 AI Analysis</div>
        <span class="badge-status badge-purple">${a.confidence}% confidence</span>
      </div>
      <div style="margin-bottom:16px">
        <div class="text-xs text-secondary" style="margin-bottom:4px">AI Recommendation</div>
        <div class="fw-600 text-lg" style="color:${recColors[a.recommendation] || '#0d9488'}">${recLabels[a.recommendation] || a.recommendation}</div>
        <div class="text-sm text-secondary" style="margin-top:4px">${a.confidence}% AI Confidence</div>
      </div>
      <div style="background:var(--bg-primary);border:1px solid var(--border-primary);border-radius:var(--radius-md);padding:16px;margin-bottom:24px">
        ${a.findings.map(f => `<div style="display:flex;gap:8px;margin-bottom:8px;font-size:0.8125rem"><span style="color:#34d399;flex-shrink:0">✦</span><span>${f}</span></div>`).join('')}
      </div>
      <div style="margin-bottom:16px">
        <div class="text-xs text-secondary" style="margin-bottom:4px">Risk Assessment</div>
        <span class="badge-status ${a.riskLevel === 'low' ? 'badge-success' : a.riskLevel === 'medium' ? 'badge-warning' : 'badge-danger'}">${a.riskLevel} risk</span>
      </div>
      <div style="margin-bottom:16px">
        <div class="text-xs text-secondary" style="margin-bottom:8px">Workflow Timeline</div>
        ${w.stages.map(s => `
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;font-size:0.8125rem">
            <span style="color:${s.status === 'completed' ? '#34d399' : s.status === 'active' ? '#0d9488' : '#cbd5e1'}">${s.status === 'completed' ? '✓' : s.status === 'active' ? '◉' : '○'}</span>
            <span style="color:${s.status === 'pending' ? '#94a3b8' : '#0f172a'}">${s.name}</span>
            ${s.date ? `<span class="text-xs text-muted" style="margin-left:auto">${new Date(s.date).toLocaleDateString()}</span>` : ''}
          </div>
        `).join('')}
      </div>
      ${w.status !== 'approved' ? `
        <div style="display:flex;gap:8px;margin-top:20px">
          <button class="btn btn-success btn-sm" onclick="Workflow.approveWorkflow('${w.id}')">✓ Approve</button>
          <button class="btn btn-danger btn-sm" onclick="Workflow.rejectWorkflow('${w.id}')">✕ Reject</button>
        </div>
      ` : '<div class="badge-status badge-success" style="margin-top:16px">✓ This workflow has been approved</div>'}
    `;
  }

  function filterWorkflows(type, el) {
    Utils.$$('.filter-chip').forEach(c => c.classList.remove('active'));
    if (el) el.classList.add('active');
    renderWorkflowList(type);
  }

  function approveWorkflow(id) {
    const w = workflows.find(w => w.id === id);
    if (w) {
      w.status = 'approved';
      w.stages.forEach(s => { s.status = 'completed'; s.date = s.date || Date.now(); });
      render(Utils.$('#main-content'));
      selectWorkflow(id);
    }
  }

  function rejectWorkflow(id) {
    const w = workflows.find(w => w.id === id);
    if (w) {
      w.status = 'rejected';
      render(Utils.$('#main-content'));
    }
  }

  function showNewRequest() {
    // Simple modal simulation
    const overlay = Utils.el('div', { className: 'modal-overlay active', id: 'wf-modal' });
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <div class="modal-title">New Workflow Request</div>
          <button class="modal-close" onclick="document.getElementById('wf-modal').remove()">✕</button>
        </div>
        <div class="form-group">
          <label class="form-label">Request Type</label>
          <select class="form-input form-select"><option>Budget Approval</option><option>Equipment Procurement</option><option>Academic Program</option><option>HR Request</option></select>
        </div>
        <div class="form-group">
          <label class="form-label">Institution</label>
          <select class="form-input form-select">${DataEngine.institutions.map(i => `<option>${i.name} — ${i.fullName}</option>`).join('')}</select>
        </div>
        <div class="form-group">
          <label class="form-label">Title</label>
          <input class="form-input" placeholder="Brief description of the request" />
        </div>
        <div class="form-group">
          <label class="form-label">Amount (TND)</label>
          <input class="form-input" type="number" placeholder="0" />
        </div>
        <div class="form-group">
          <label class="form-label">Justification</label>
          <textarea class="form-input" rows="3" placeholder="Explain the need for this request..."></textarea>
        </div>
        <div style="display:flex;gap:8px;justify-content:flex-end">
          <button class="btn btn-secondary" onclick="document.getElementById('wf-modal').remove()">Cancel</button>
          <button class="btn btn-primary" onclick="document.getElementById('wf-modal').remove()">Submit for AI Review</button>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
  }

  return { render, selectWorkflow, filterWorkflows, approveWorkflow, rejectWorkflow, showNewRequest };
})();
