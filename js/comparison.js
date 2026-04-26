// ============================================
// UCAR Control Tower — Cross-Institution Comparison
// ============================================

const Comparison = (() => {
  let selectedInsts = [];
  let selectedKPI = 'healthScore';

  function render(container) {
    const allInsts = DataEngine.institutions;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-info">
          <h1><span class="material-symbols-outlined" style="font-size:28px;vertical-align:middle">compare_arrows</span> Cross-Institution Comparison</h1>
          <p>Side-by-side benchmarking across ${allInsts.length} institutions</p>
        </div>
      </div>

      <!-- Controls -->
      <div class="card" style="margin-bottom:var(--sp-8)">
        <div class="card-header">
          <div class="card-title">Select Institutions to Compare</div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:var(--sp-5)" id="inst-chips"></div>
        <div style="display:flex;gap:var(--sp-4);align-items:center">
          <label class="form-label" style="margin:0;white-space:nowrap">Compare by:</label>
          <select class="form-input form-select" id="compare-kpi" style="width:220px">
            <option value="healthScore">Health Score</option>
            <optgroup label="🎓 Academic">
              <option value="graduationRate">Graduation Rate</option>
              <option value="dropoutRate">Dropout Rate</option>
              <option value="passRate">Pass Rate</option>
              <option value="students">Total Students</option>
            </optgroup>
            <optgroup label="💼 Employment">
              <option value="employabilityRate">Employability Rate</option>
            </optgroup>
            <optgroup label="💰 Finance">
              <option value="budget">Budget Allocated</option>
            </optgroup>
            <optgroup label="🔬 Research">
              <option value="publications">Publications</option>
            </optgroup>
            <optgroup label="🌱 ESG">
              <option value="esgScore">ESG Score</option>
            </optgroup>
            <optgroup label="🏗 Infrastructure">
              <option value="classroomOccupancy">Classroom Occupancy</option>
            </optgroup>
            <optgroup label="🤝 Partnerships">
              <option value="partnerships">Active Agreements</option>
            </optgroup>
          </select>
        </div>
      </div>

      <!-- Comparison Results -->
      <div id="comparison-results"></div>

      <!-- UCAR-Wide Ranking -->
      <div class="card" style="margin-top:var(--sp-8)">
        <div class="card-header">
          <div class="card-title"><span class="material-symbols-outlined" style="font-size:20px;margin-right:4px">leaderboard</span> UCAR-Wide Ranking</div>
          <div class="card-subtitle">All ${allInsts.length} institutions ranked by selected KPI</div>
        </div>
        <div id="ranking-table"></div>
      </div>
    `;

    renderChips();
    renderRanking();

    Utils.$('#compare-kpi').addEventListener('change', (e) => {
      selectedKPI = e.target.value;
      renderResults();
      renderRanking();
    });
  }

  function renderChips() {
    const container = Utils.$('#inst-chips');
    if (!container) return;
    container.innerHTML = DataEngine.institutions.map(d => `
      <div class="filter-chip ${selectedInsts.includes(d.id) ? 'active' : ''}" 
           onclick="Comparison.toggleInst('${d.id}')" 
           style="cursor:pointer;font-size:0.75rem;padding:6px 12px">
        ${d.name}
      </div>
    `).join('');
  }

  function toggleInst(id) {
    if (selectedInsts.includes(id)) {
      selectedInsts = selectedInsts.filter(i => i !== id);
    } else if (selectedInsts.length < 6) {
      selectedInsts.push(id);
    }
    renderChips();
    renderResults();
  }

  function getKPIValue(d, kpi) {
    const map = {
      students: d.academic.students,
      graduationRate: d.academic.graduationRate,
      dropoutRate: d.academic.dropoutRate,
      passRate: d.academic.passRate,
      budget: d.finance.budgetAllocated,
      faculty: d.hr.faculty,
      publications: d.research.publications,
      esgScore: d.esg.esgScore,
      healthScore: d.healthScore,
      employabilityRate: d.employment.employabilityRate,
      partnerships: d.partnerships.activeAgreements,
      classroomOccupancy: d.infrastructure.classroomOccupancy,
    };
    return map[kpi] || 0;
  }

  function formatVal(kpi, val) {
    if (kpi === 'budget') return Utils.formatCurrency(val);
    if (['graduationRate', 'dropoutRate', 'passRate', 'esgScore', 'employabilityRate', 'classroomOccupancy'].includes(kpi))
      return val.toFixed(1) + '%';
    if (kpi === 'students') return Utils.formatNumber(Math.round(val));
    return Math.round(val * 10) / 10;
  }

  function renderResults() {
    const container = Utils.$('#comparison-results');
    if (!container) return;

    if (selectedInsts.length < 2) {
      container.innerHTML = `
        <div class="card" style="text-align:center;padding:var(--sp-12)">
          <span class="material-symbols-outlined" style="font-size:48px;color:var(--text-muted)">compare_arrows</span>
          <p style="margin-top:var(--sp-4);color:var(--text-secondary)">Select at least <strong>2 institutions</strong> above to compare (up to 6)</p>
        </div>
      `;
      return;
    }

    const selected = selectedInsts.map(id => DataEngine.getInstitution(id)).filter(Boolean);
    const ucarAvg = DataEngine.getGlobalKPIs();
    const avgVal = DataEngine.institutions.reduce((s, d) => s + getKPIValue(d, selectedKPI), 0) / DataEngine.institutions.length;

    // Comparison metrics table
    const metrics = [
      { label: 'Health Score', kpi: 'healthScore' },
      { label: 'Graduation Rate', kpi: 'graduationRate' },
      { label: 'Dropout Rate', kpi: 'dropoutRate' },
      { label: 'Employability', kpi: 'employabilityRate' },
      { label: 'Budget', kpi: 'budget' },
      { label: 'ESG Score', kpi: 'esgScore' },
      { label: 'Publications', kpi: 'publications' },
      { label: 'Partnerships', kpi: 'partnerships' },
    ];

    container.innerHTML = `
      <!-- Visual Bar Comparison -->
      <div class="card" style="margin-bottom:var(--sp-6)">
        <div class="card-header">
          <div class="card-title">Visual Comparison — ${selectedKPI.replace(/([A-Z])/g, ' $1')}</div>
        </div>
        <div style="display:flex;align-items:flex-end;gap:var(--sp-4);height:220px;padding:var(--sp-4) 0">
          ${selected.map(d => {
            const val = getKPIValue(d, selectedKPI);
            const maxVal = Math.max(...selected.map(s => getKPIValue(s, selectedKPI)));
            const pct = maxVal > 0 ? (val / maxVal * 100) : 0;
            return `
              <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:8px;height:100%;justify-content:flex-end">
                <div style="font-size:0.75rem;font-weight:700;color:#1B365D">${formatVal(selectedKPI, val)}</div>
                <div style="width:100%;background:#1B365D;border-radius:8px 8px 0 0;height:${Math.max(pct, 5)}%;min-height:20px;transition:height 0.4s ease;opacity:${0.5 + pct/200}"></div>
                <span style="font-size:0.7rem;font-weight:700;color:var(--text-muted)">${d.name}</span>
              </div>
            `;
          }).join('')}
          <!-- UCAR Average line -->
          <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:8px;height:100%;justify-content:flex-end;opacity:0.5">
            <div style="font-size:0.75rem;font-weight:700;color:var(--accent-emerald)">${formatVal(selectedKPI, avgVal)}</div>
            <div style="width:100%;background:var(--accent-emerald);border-radius:8px 8px 0 0;height:${Math.max((avgVal / Math.max(...selected.map(s => getKPIValue(s, selectedKPI))) * 100), 5)}%;min-height:20px;border:2px dashed var(--accent-emerald)"></div>
            <span style="font-size:0.7rem;font-weight:700;color:var(--accent-emerald)">AVG</span>
          </div>
        </div>
      </div>

      <!-- Full Metrics Table -->
      <div class="card">
        <div class="card-header">
          <div class="card-title">Detailed Metrics Comparison</div>
        </div>
        <div class="data-table-wrapper">
          <table class="data-table">
            <thead>
              <tr>
                <th>Metric</th>
                ${selected.map(d => `<th style="text-align:center">${d.name}</th>`).join('')}
                <th style="text-align:center;color:var(--accent-emerald)">UCAR Avg</th>
              </tr>
            </thead>
            <tbody>
              ${metrics.map(m => {
                const vals = selected.map(d => getKPIValue(d, m.kpi));
                const best = m.kpi === 'dropoutRate' ? Math.min(...vals) : Math.max(...vals);
                const avg = DataEngine.institutions.reduce((s, d) => s + getKPIValue(d, m.kpi), 0) / DataEngine.institutions.length;
                return `
                  <tr>
                    <td><strong>${m.label}</strong></td>
                    ${selected.map(d => {
                      const v = getKPIValue(d, m.kpi);
                      const isBest = v === best;
                      return `<td class="font-mono" style="text-align:center;${isBest ? 'color:#10b981;font-weight:700' : ''}">${formatVal(m.kpi, v)}</td>`;
                    }).join('')}
                    <td class="font-mono" style="text-align:center;color:var(--text-muted)">${formatVal(m.kpi, avg)}</td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  function renderRanking() {
    const container = Utils.$('#ranking-table');
    if (!container) return;
    const sorted = DataEngine.sortedBy(selectedKPI, selectedKPI === 'dropoutRate');
    const avg = DataEngine.institutions.reduce((s, d) => s + getKPIValue(d, selectedKPI), 0) / DataEngine.institutions.length;

    container.innerHTML = `
      <div class="data-table-wrapper" style="max-height:400px;overflow-y:auto">
        <table class="data-table">
          <thead><tr><th>#</th><th>Institution</th><th>Type</th><th>Value</th><th>vs UCAR Avg</th><th>Status</th></tr></thead>
          <tbody>
            ${sorted.map((d, i) => {
              const val = getKPIValue(d, selectedKPI);
              const diff = ((val - avg) / avg * 100);
              const isGood = selectedKPI === 'dropoutRate' ? diff < 0 : diff > 0;
              return `
                <tr>
                  <td style="font-weight:700;color:#1B365D">${i + 1}</td>
                  <td><strong>${d.name}</strong><br><span class="text-xs text-muted">${d.fullName}</span></td>
                  <td>${d.type}</td>
                  <td class="font-mono fw-600">${formatVal(selectedKPI, val)}</td>
                  <td class="font-mono" style="color:${isGood ? '#10b981' : '#fb7185'}">${diff > 0 ? '+' : ''}${diff.toFixed(1)}%</td>
                  <td><span class="badge-status ${isGood ? 'badge-success' : 'badge-warning'}">${isGood ? 'Above Avg' : 'Below Avg'}</span></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  return { render, toggleInst };
})();
