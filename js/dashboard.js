// ============================================
// UCAR Control Tower — Dashboard Module
// ============================================

const Dashboard = (() => {
  let currentView = 'global'; // 'global' or institution id
  let selectedCategory = 'all';
  let pendingKPIUpdate = null;

  function render(container) {
    const user = Auth.getUser();
    if (user && user.role === 'institution_user') {
      currentView = user.institution;
      renderInstitution(container, currentView);
    } else {
      if (currentView === 'global') renderGlobal(container);
      else renderInstitution(container, currentView);
    }
  }

  function renderGlobal(container) {
    const kpis = DataEngine.getGlobalKPIs();
    const alerts = DataEngine.getAlerts();
    const criticalCount = alerts.filter(a => a.severity === 'critical').length;

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-info">
          <h1>UCAR Control Tower</h1>
          <p>Senior Management Console — ${DataEngine.institutions.length} institutions</p>
        </div>
        <div class="page-header-actions">
          <select class="form-input form-select" id="kpi-category" style="width:160px">
            <option value="all">All Categories</option>
            <option value="academic">Academic</option>
            <option value="finance">Financial</option>
            <option value="hr">Human Resources</option>
            <option value="research">Research</option>
            <option value="esg">ESG</option>
          </select>
          <button class="btn btn-primary" onclick="Reports.generate('executive')">
            <span class="material-symbols-outlined" style="font-size:18px">description</span> Export Report
          </button>
        </div>
      </div>

      <!-- Status Alert Banner -->
      <div class="status-banner">
        <div class="status-banner-content">
          <div class="status-banner-icon">
            <span class="material-symbols-outlined" style="font-size:28px;font-variation-settings:'FILL' 1">
              ${criticalCount > 0 ? 'warning' : 'check_circle'}
            </span>
          </div>
          <div>
            <div class="status-banner-title">${criticalCount > 0 ? criticalCount + ' Critical Alerts Detected' : 'All Systems Operational'}</div>
            <div class="status-banner-desc">${criticalCount > 0 ? 'Some institutions require immediate attention.' : 'All campus systems and financial indicators are within expected parameters.'}</div>
          </div>
        </div>
        <button class="btn btn-secondary" onclick="App.navigate('alerts')">
          <span class="material-symbols-outlined" style="font-size:18px">visibility</span> View Logs
        </button>
      </div>

      <!-- KPI Summary Cards -->
      <div class="kpi-grid stagger-children" id="kpi-cards"></div>

      <!-- Bento Grid: Academic + Budget -->
      <div class="bento-grid" style="margin-bottom:var(--sp-8)">
        <div class="card col-8">
          <div class="card-header">
            <div>
              <div class="card-title">Academic Performance</div>
              <div class="card-subtitle">Student enrollment trends — last 12 months</div>
            </div>
            <div class="chart-legend" id="trend-legend"></div>
          </div>
          <div class="chart-container" style="height:280px"><canvas id="chart-trends"></canvas></div>
        </div>
        <div class="card col-4">
          <div class="card-header">
            <div>
              <div class="card-title">Budget Status</div>
              <div class="card-subtitle">Allocation by institution (TND)</div>
            </div>
            <span class="material-symbols-outlined" style="color:var(--text-muted);font-size:28px;font-variation-settings:'FILL' 1">account_balance_wallet</span>
          </div>
          <div style="margin-bottom:var(--sp-4)">
            <div style="font-size:var(--text-3xl);font-weight:700;color:#1B365D">${Utils.formatCurrency(kpis.totalBudget)}</div>
            <div class="text-sm text-secondary">Total Operating Budget</div>
          </div>
          <div class="chart-container" style="height:160px"><canvas id="chart-budget"></canvas></div>
        </div>
      </div>

      <!-- Bento Grid: ESG Hero + HR -->
      <div class="bento-grid" style="margin-bottom:var(--sp-8)">
        <div class="esg-hero col-8">
          <div class="esg-hero-bg-icon">
            <span class="material-symbols-outlined" style="font-size:inherit">eco</span>
          </div>
          <div class="esg-hero-content">
            <div class="esg-hero-header">
              <div>
                <h3 style="font-size:var(--text-xl);font-weight:700;margin-bottom:4px">ESG Sustainability</h3>
                <p style="opacity:0.7;font-size:var(--text-sm)">Environmental & Social Governance Score</p>
              </div>
              <div class="esg-hero-grade">${kpis.avgESG >= 75 ? 'A+' : kpis.avgESG >= 60 ? 'A' : 'B+'}</div>
            </div>
            <div class="esg-hero-metrics">
              <div class="esg-metric">
                <div class="esg-metric-label">Average Score</div>
                <div class="esg-metric-value">${kpis.avgESG.toFixed(1)}<span style="font-size:var(--text-sm);opacity:0.6">/100</span></div>
              </div>
              <div class="esg-metric">
                <div class="esg-metric-label">Digital Adoption</div>
                <div class="esg-metric-value">${(DataEngine.institutions.reduce((s,d) => s + d.esg.digitalAdoption, 0) / DataEngine.institutions.length).toFixed(0)}%</div>
              </div>
              <div class="esg-metric">
                <div class="esg-metric-label">Waste Recycling</div>
                <div class="esg-metric-value">${(DataEngine.institutions.reduce((s,d) => s + d.esg.wasteRecycling, 0) / DataEngine.institutions.length).toFixed(0)}%</div>
              </div>
            </div>
          </div>
        </div>
        <div class="card col-4">
          <div class="card-header">
            <div class="card-title">HR Overview</div>
            <span class="material-symbols-outlined" style="color:var(--text-muted)">group</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:var(--sp-5)">
            <div style="display:flex;justify-content:space-between;align-items:center">
              <span class="text-secondary" style="font-weight:500">Total Faculty</span>
              <span style="font-weight:700;font-size:var(--text-xl)">${Utils.formatNumber(kpis.totalFaculty)}</span>
            </div>
            <div class="progress-bar"><div class="progress-fill" style="width:85%"></div></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--sp-3)">
              <div style="background:var(--bg-tertiary);padding:var(--sp-4);border-radius:var(--radius-lg)">
                <div class="text-xs fw-700" style="color:var(--text-muted);text-transform:uppercase">Avg Tenure</div>
                <div style="font-weight:700;font-size:var(--text-lg);color:#1B365D">${(DataEngine.institutions.reduce((s,d) => s + d.hr.avgTenure, 0) / DataEngine.institutions.length).toFixed(1)}y</div>
              </div>
              <div style="background:var(--bg-tertiary);padding:var(--sp-4);border-radius:var(--radius-lg)">
                <div class="text-xs fw-700" style="color:var(--text-muted);text-transform:uppercase">Vacancies</div>
                <div style="font-weight:700;font-size:var(--text-lg);color:#1B365D">${DataEngine.institutions.reduce((s,d) => s + d.hr.vacancies, 0)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Bento Grid: Performance + Alerts -->
      <div class="bento-grid" style="margin-bottom:var(--sp-8)">
        <div class="card col-4">
          <div class="card-header">
            <div class="card-title">Performance Distribution</div>
          </div>
          <div class="chart-container" style="display:flex;justify-content:center"><canvas id="chart-donut"></canvas></div>
          <div id="donut-legend" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:16px;justify-content:center"></div>
        </div>
        <div class="card col-8">
          <div class="card-header">
            <div>
              <div class="card-title">Recent Alerts</div>
              <div class="card-subtitle">${alerts.length} active alerts</div>
            </div>
            <button class="btn btn-ghost btn-sm" onclick="App.navigate('alerts')">View All →</button>
          </div>
          <div class="alerts-feed" id="alerts-feed"></div>
        </div>
      </div>

      <!-- Bottom Section: Approvals + Milestones -->
      <div class="bento-grid" style="margin-bottom:var(--sp-8)">
        <div class="card col-6">
          <div class="card-header">
            <div class="card-title">
              <span class="material-symbols-outlined" style="font-size:20px;margin-right:4px">task</span> Critical Approvals
            </div>
          </div>
          <div class="approvals-list" id="approvals-list"></div>
        </div>
        <div class="card col-6">
          <div class="card-header">
            <div class="card-title">
              <span class="material-symbols-outlined" style="font-size:20px;margin-right:4px">flag</span> Upcoming Milestones
            </div>
          </div>
          <div class="milestones-timeline" id="milestones-timeline"></div>
        </div>
      </div>

      <!-- Institutions Grid -->
      <div class="dashboard-section">
        <div class="section-header">
          <h3 class="section-title">Institutions Overview</h3>
          <div class="section-actions">
            <select class="form-input form-select" id="sort-by" style="width:150px;padding:6px 12px;font-size:0.8125rem">
              <option value="healthScore">Health Score</option>
              <option value="students">Students</option>
              <option value="graduationRate">Graduation Rate</option>
              <option value="budget">Budget</option>
              <option value="publications">Publications</option>
            </select>
          </div>
        </div>
        <div class="inst-grid stagger-children" id="inst-grid"></div>
      </div>
    `;

    renderKPICards(kpis);
    renderTrendChart();
    renderBudgetChart();
    renderDonutChart();
    renderAlerts(alerts.slice(0, 5));
    renderApprovals();
    renderMilestones();
    renderInstitutionGrid('healthScore');

    // Event listeners
    Utils.$('#sort-by').addEventListener('change', (e) => renderInstitutionGrid(e.target.value));
    Utils.$('#kpi-category').addEventListener('change', (e) => {
      selectedCategory = e.target.value;
      renderKPICards(kpis);
    });
  }

  function renderApprovals() {
    const container = Utils.$('#approvals-list');
    if (!container) return;
    const pendingWorkflows = [
      { initials: 'QF', title: 'Q3 Financial Audit', desc: "Requires Dean's Signature", bg: 'rgba(27,54,93,0.1)', color: '#1B365D' },
      { initials: 'HR', title: 'New Faculty Hire — ISSAT', desc: 'Dept of Computational Science', bg: 'rgba(16,185,129,0.1)', color: '#10b981' },
      { initials: 'BG', title: 'Emergency Maintenance Fund', desc: 'ESCT — Facilities', bg: 'rgba(251,113,133,0.1)', color: '#fb7185' },
    ];
    container.innerHTML = pendingWorkflows.map(w => `
      <div class="approval-item" onclick="App.navigate('workflows')">
        <div class="approval-avatar" style="background:${w.bg};color:${w.color}">${w.initials}</div>
        <div class="approval-info">
          <div class="approval-title">${w.title}</div>
          <div class="approval-desc">${w.desc}</div>
        </div>
        <span class="material-symbols-outlined approval-arrow">chevron_right</span>
      </div>
    `).join('');
  }

  function renderMilestones() {
    const container = Utils.$('#milestones-timeline');
    if (!container) return;
    const milestones = [
      { date: 'May 2026', title: 'Board of Trustees Annual Meeting', active: true },
      { date: 'June 2026', title: 'Campus Infrastructure Expansion Phase 1', active: false },
      { date: 'September 2026', title: 'New Academic Year Enrollment Opens', active: false },
    ];
    container.innerHTML = milestones.map(m => `
      <div class="milestone">
        <div class="milestone-dot ${m.active ? 'active' : 'upcoming'}"></div>
        <div class="milestone-date">${m.date}</div>
        <div class="milestone-title">${m.title}</div>
      </div>
    `).join('');
  }

  function renderKPICards(kpis) {
    const cards = [
      { label: 'Total Students', value: kpis.totalStudents, icon: '🎓', trend: '+4.2%', up: true, color: '#0d9488', bg: 'rgba(13, 148, 136, 0.1)', cat: 'academic', sparkData: DataEngine.institutions[0].academic.studentsTrend },
      { label: 'Avg Graduation Rate', value: kpis.avgGradRate, icon: '📈', trend: '+2.1%', up: true, color: '#34d399', bg: 'rgba(52, 211, 153, 0.1)', cat: 'academic', suffix: '%', sparkData: DataEngine.institutions[0].academic.graduationTrend },
      { label: 'Total Budget', value: kpis.totalBudget, icon: '💰', trend: '+6.8%', up: true, color: '#f97316', bg: 'rgba(249, 115, 22, 0.1)', cat: 'finance', format: 'currency', sparkData: DataEngine.institutions[0].finance.budgetTrend },
      { label: 'Faculty Members', value: kpis.totalFaculty, icon: '👥', trend: '-1.3%', up: false, color: '#818cf8', bg: 'rgba(129, 140, 248, 0.1)', cat: 'hr', sparkData: DataEngine.institutions[2].academic.studentsTrend },
      { label: 'Publications', value: kpis.totalPubs, icon: '📚', trend: '+12.4%', up: true, color: '#38bdf8', bg: 'rgba(56, 189, 248, 0.1)', cat: 'research', sparkData: DataEngine.institutions[1].research.pubTrend },
      { label: 'Avg ESG Score', value: kpis.avgESG, icon: '🌱', trend: '+3.7%', up: true, color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)', cat: 'esg', suffix: '/100', sparkData: DataEngine.institutions[0].esg.esgTrend },
    ];

    const filtered = selectedCategory === 'all' ? cards : cards.filter(c => c.cat === selectedCategory);
    const grid = Utils.$('#kpi-cards');
    grid.innerHTML = '';

    filtered.forEach(card => {
      const displayVal = card.format === 'currency'
        ? Utils.formatCurrency(card.value)
        : (card.suffix ? card.value.toFixed(1) + card.suffix : Utils.formatNumber(Math.round(card.value)));

      const el = Utils.el('div', { className: 'kpi-card', style: { '--kpi-color': card.color, '--kpi-bg': card.bg } }, [
        Utils.el('div', { className: 'kpi-card-header' }, [
          Utils.el('div', { className: 'kpi-card-icon', innerHTML: card.icon }),
          Utils.el('div', { className: `kpi-card-trend ${card.up ? 'up' : 'down'}`, textContent: (card.up ? '↑' : '↓') + ' ' + card.trend }),
        ]),
        Utils.el('div', { className: 'kpi-card-value counter-value', textContent: displayVal }),
        Utils.el('div', { className: 'kpi-card-label', textContent: card.label }),
        Utils.el('div', { className: 'kpi-sparkline' }, [Utils.el('canvas')]),
      ]);
      grid.appendChild(el);

      // Draw sparkline after DOM insertion
      setTimeout(() => {
        const cvs = el.querySelector('.kpi-sparkline canvas');
        if (cvs && card.sparkData) Charts.sparkline(cvs, card.sparkData, card.color);
      }, 100);
    });
  }

  function renderTrendChart() {
    const canvas = Utils.$('#chart-trends');
    if (!canvas) return;
    const top4 = DataEngine.sortedBy('students').slice(0, 4);
    const labels = Utils.getMonthLabels(12);
    const datasets = top4.map((inst, i) => ({
      data: inst.academic.studentsTrend,
      color: Charts.palette[i],
      label: inst.name
    }));
    setTimeout(() => {
      Charts.lineChart(canvas, datasets, labels);
      // Legend
      const legend = Utils.$('#trend-legend');
      if (legend) {
        legend.innerHTML = datasets.map(ds =>
          `<div class="chart-legend-item"><div class="chart-legend-dot" style="background:${ds.color}"></div>${ds.label}</div>`
        ).join('');
      }
    }, 200);
  }

  function renderBudgetChart() {
    const canvas = Utils.$('#chart-budget');
    if (!canvas) return;
    const sorted = DataEngine.sortedBy('budget');
    setTimeout(() => {
      Charts.barChart(canvas,
        sorted.map(d => d.finance.budgetAllocated),
        sorted.map(d => d.name),
        { colors: sorted.map(d => d.color) }
      );
    }, 300);
  }

  function renderDonutChart() {
    const canvas = Utils.$('#chart-donut');
    if (!canvas) return;
    const ranges = [
      { label: 'Excellent (80+)', min: 80, color: '#34d399' },
      { label: 'Good (60-80)', min: 60, color: '#0d9488' },
      { label: 'Fair (40-60)', min: 40, color: '#f97316' },
      { label: 'Needs Attention (<40)', min: 0, color: '#fb7185' },
    ];
    const segments = ranges.map(r => ({
      ...r,
      value: DataEngine.institutions.filter(d => {
        const score = d.healthScore;
        const nextMin = ranges[ranges.indexOf(r) - 1]?.min || 101;
        return score >= r.min && score < nextMin;
      }).length || 0,
    })).filter(s => s.value > 0);

    setTimeout(() => {
      Charts.donutChart(canvas, segments, { size: 200, centerText: DataEngine.institutions.length.toString(), centerSub: 'Institutions' });
      const legend = Utils.$('#donut-legend');
      if (legend) {
        legend.innerHTML = segments.map(s =>
          `<div class="chart-legend-item"><div class="chart-legend-dot" style="background:${s.color}"></div>${s.label} (${s.value})</div>`
        ).join('');
      }
    }, 300);
  }

  function renderAlerts(alerts) {
    const feed = Utils.$('#alerts-feed');
    if (!feed) return;
    feed.innerHTML = alerts.map(a => `
      <div class="alert-card alert-${a.severity}">
        <div class="alert-icon">${a.severity === 'critical' ? '🔴' : a.severity === 'warning' ? '🟡' : '🔵'}</div>
        <div class="alert-content">
          <div class="alert-title">${a.title}</div>
          <div class="alert-desc">${a.desc}</div>
          <div class="alert-time">${a.institution} · ${Utils.timeAgo(a.time)}</div>
        </div>
      </div>
    `).join('');
  }

  function renderInstitutionGrid(sortBy) {
    const grid = Utils.$('#inst-grid');
    if (!grid) return;
    const sorted = DataEngine.sortedBy(sortBy);
    grid.innerHTML = sorted.map(d => {
      const healthColor = d.healthScore >= 80 ? '#34d399' : d.healthScore >= 60 ? '#0d9488' : d.healthScore >= 40 ? '#f97316' : '#fb7185';
      return `
        <div class="inst-card" onclick="Dashboard.showInstitution('${d.id}')">
          <div class="inst-card-header">
            <div>
              <div class="inst-card-name">${d.name}</div>
              <div class="inst-card-type">${d.type}</div>
            </div>
            <span class="badge-status ${d.healthScore >= 70 ? 'badge-success' : d.healthScore >= 50 ? 'badge-warning' : 'badge-danger'}">${d.healthScore >= 70 ? 'Healthy' : d.healthScore >= 50 ? 'Fair' : 'At Risk'}</span>
          </div>
          <div class="inst-card-stats">
            <div class="inst-stat"><div class="inst-stat-value">${Utils.formatNumber(d.academic.students)}</div><div class="inst-stat-label">Students</div></div>
            <div class="inst-stat"><div class="inst-stat-value">${d.academic.graduationRate.toFixed(1)}%</div><div class="inst-stat-label">Grad Rate</div></div>
            <div class="inst-stat"><div class="inst-stat-value">${d.hr.faculty}</div><div class="inst-stat-label">Faculty</div></div>
            <div class="inst-stat"><div class="inst-stat-value">${d.research.publications}</div><div class="inst-stat-label">Publications</div></div>
          </div>
          <div class="inst-health">
            <div class="inst-health-bar"><div class="inst-health-fill" style="width:${d.healthScore}%;background:${healthColor}"></div></div>
            <div class="inst-health-label" style="color:${healthColor}">${d.healthScore}</div>
          </div>
        </div>
      `;
    }).join('');
  }

  function showInstitution(id) {
    currentView = id;
    render(Utils.$('#main-content'));
    window.scrollTo(0, 0);
  }

  function renderInstitution(container, id) {
    const d = DataEngine.getInstitution(id);
    if (!d) return;
    const kpis = DataEngine.getGlobalKPIs();
    const isAdmin = Auth.isAdmin();

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-info" style="display:flex;align-items:center;gap:16px">
          <div style="width:48px;height:48px;border-radius:12px;background:linear-gradient(135deg,${d.color},${d.color}88);display:flex;align-items:center;justify-content:center;color:white;font-size:24px;font-weight:bold">${d.name.charAt(0)}</div>
          <div>
            <h1 style="font-size:var(--text-2xl);margin-bottom:2px">${d.fullName}</h1>
            <p style="color:var(--text-secondary);font-size:var(--text-sm)">${d.type} · Health Score: <strong style="color:${d.healthScore>=70?'#10b981':d.healthScore>=50?'#f59e0b':'#ef4444'}">${d.healthScore}/100</strong></p>
          </div>
        </div>
        ${isAdmin ? `
          <div class="page-header-actions">
            <button class="btn btn-secondary" onclick="Dashboard.backToGlobal()">
              <span class="material-symbols-outlined" style="font-size:18px">arrow_back</span> Back to Global
            </button>
          </div>
        ` : ''}
      </div>

      <!-- Bento Grid: Top Stats -->
      <div class="bento-grid" style="margin-bottom:var(--sp-8)">
        <div class="card col-3" style="display:flex;align-items:center;gap:16px;padding:24px">
          <div style="width:48px;height:48px;border-radius:50%;background:rgba(27,54,93,0.1);color:#1B365D;display:flex;align-items:center;justify-content:center"><span class="material-symbols-outlined">school</span></div>
          <div>
            <div style="font-size:24px;font-weight:700">${Utils.formatNumber(d.academic.students)}</div>
            <div style="font-size:12px;color:var(--text-secondary)">Total Students</div>
          </div>
        </div>
        <div class="card col-3" style="display:flex;align-items:center;gap:16px;padding:24px">
          <div style="width:48px;height:48px;border-radius:50%;background:rgba(16,185,129,0.1);color:#10b981;display:flex;align-items:center;justify-content:center"><span class="material-symbols-outlined">trending_up</span></div>
          <div>
            <div style="font-size:24px;font-weight:700">${d.academic.graduationRate.toFixed(1)}%</div>
            <div style="font-size:12px;color:var(--text-secondary)">Graduation Rate</div>
          </div>
        </div>
        <div class="card col-3" style="display:flex;align-items:center;gap:16px;padding:24px;cursor:pointer;transition:all 0.2s" onmouseover="this.style.background='rgba(27,54,93,0.05)'" onmouseout="this.style.background='#fff'" onclick="Dashboard.editBudget('${d.id}')" title="Click to edit budget">
          <div style="width:48px;height:48px;border-radius:50%;background:rgba(245,158,11,0.1);color:#f59e0b;display:flex;align-items:center;justify-content:center"><span class="material-symbols-outlined">account_balance_wallet</span></div>
          <div>
            <div style="font-size:24px;font-weight:700" id="budget-kpi-val">${Utils.formatCurrency(d.finance.budgetAllocated).replace('TND','')}</div>
            <div style="font-size:12px;color:var(--text-secondary)">Budget (TND) - Click to Edit</div>
          </div>
        </div>
        <div class="card col-3" style="display:flex;align-items:center;gap:16px;padding:24px">
          <div style="width:48px;height:48px;border-radius:50%;background:rgba(99,102,241,0.1);color:#6366f1;display:flex;align-items:center;justify-content:center"><span class="material-symbols-outlined">work</span></div>
          <div>
            <div style="font-size:24px;font-weight:700">${d.employment.employabilityRate.toFixed(1)}%</div>
            <div style="font-size:12px;color:var(--text-secondary)">Employability</div>
          </div>
        </div>
      </div>

      <!-- Bento Grid: Data Ingestion + Radar -->
      <div class="bento-grid" style="margin-bottom:var(--sp-8)">
        <!-- Data Ingestion (File Upload) -->
        <div class="card col-8">
          <div class="card-header">
            <div>
              <div class="card-title">AI Data Ingestion</div>
              <div class="card-subtitle">Upload institutional files — Mistral AI extracts KPIs automatically</div>
            </div>
            <span class="material-symbols-outlined" style="color:var(--text-muted)">cloud_upload</span>
          </div>
          <input type="file" id="file-upload-input" accept=".pdf,.xlsx,.xls,.docx,.png,.jpg,.jpeg,.txt" style="display:none" onchange="Dashboard.handleFileUpload(this, '${d.id}')" />
          <div id="upload-dropzone" style="border:2px dashed var(--border-secondary);border-radius:var(--radius-lg);padding:var(--sp-8);text-align:center;background:var(--bg-tertiary);cursor:pointer;transition:all 0.2s ease" 
               onmouseover="this.style.borderColor='#1B365D';this.style.background='rgba(27,54,93,0.05)'" 
               onmouseout="this.style.borderColor='var(--border-secondary)';this.style.background='var(--bg-tertiary)'" 
               onclick="document.getElementById('file-upload-input').click()"
               ondragover="event.preventDefault();this.style.borderColor='#1B365D';this.style.background='rgba(27,54,93,0.08)'"
               ondrop="event.preventDefault();Dashboard.handleFileDrop(event, '${d.id}')">
            <span class="material-symbols-outlined" style="font-size:48px;color:#1B365D;margin-bottom:16px">upload_file</span>
            <h3 style="font-size:16px;font-weight:600;margin-bottom:8px">Drag & Drop Files Here</h3>
            <p style="font-size:13px;color:var(--text-secondary);max-width:360px;margin:0 auto 16px">Supported: PDF, Excel, Word, Images (scanned docs). Mistral Vision AI reads Arabic, French & English.</p>
            <button class="btn btn-primary" style="pointer-events:none">Browse Files</button>
          </div>
          <div id="upload-status" style="margin-top:var(--sp-4);display:flex;gap:12px;align-items:center;font-size:12px;color:var(--text-secondary)">
            <span class="material-symbols-outlined" style="font-size:16px;color:#10b981">check_circle</span>
            Ready for document upload
          </div>
          <div id="extraction-results" style="display:none;margin-top:var(--sp-5)"></div>
        </div>

        <!-- Radar Chart -->
        <div class="card col-4">
          <div class="card-header"><div class="card-title">Performance vs UCAR Avg</div></div>
          <div class="chart-container" style="display:flex;justify-content:center"><canvas id="inst-radar"></canvas></div>
        </div>
      </div>

      <!-- Bento Grid: Detailed Stats -->
      <div class="bento-grid">
        <div class="card col-4">
          <div class="card-header"><div class="card-title">Financial Summary</div></div>
          <div style="display:flex;flex-direction:column;gap:16px">
            <div><span class="text-sm text-secondary">Budget Allocated</span><div class="fw-600">${Utils.formatCurrency(d.finance.budgetAllocated)}</div></div>
            <div><span class="text-sm text-secondary">Budget Spent</span><div class="fw-600">${Utils.formatCurrency(d.finance.budgetSpent)}</div></div>
            <div><span class="text-sm text-secondary">Utilization</span>
              <div class="progress-bar" style="margin-top:4px"><div class="progress-fill" style="width:${(d.finance.budgetSpent/d.finance.budgetAllocated*100).toFixed(0)}%"></div></div>
              <div class="text-xs text-muted" style="margin-top:4px">${(d.finance.budgetSpent/d.finance.budgetAllocated*100).toFixed(1)}%</div>
            </div>
            <div><span class="text-sm text-secondary">Cost per Student</span><div class="fw-600">${Utils.formatCurrency(d.finance.costPerStudent)}</div></div>
          </div>
        </div>
        <div class="card col-4">
          <div class="card-header"><div class="card-title">HR & Infrastructure</div></div>
          <div style="display:flex;flex-direction:column;gap:16px">
            <div style="display:flex;justify-content:space-between"><span class="text-sm text-secondary">Total Faculty</span><div class="fw-600">${d.hr.faculty}</div></div>
            <div style="display:flex;justify-content:space-between"><span class="text-sm text-secondary">Admin Staff</span><div class="fw-600">${d.hr.adminStaff}</div></div>
            <div style="display:flex;justify-content:space-between"><span class="text-sm text-secondary">PhD Holders</span><div class="fw-600">${d.hr.phdPercent.toFixed(1)}%</div></div>
            <div style="display:flex;justify-content:space-between"><span class="text-sm text-secondary">Vacancies</span><div class="fw-600" style="color:${d.hr.vacancies>5?'#ef4444':'#10b981'}">${d.hr.vacancies}</div></div>
            <div style="display:flex;justify-content:space-between"><span class="text-sm text-secondary">Classroom Occupancy</span><div class="fw-600">${d.infrastructure.classroomOccupancy.toFixed(0)}%</div></div>
          </div>
        </div>
        <div class="card col-4">
          <div class="card-header"><div class="card-title">Research & ESG</div></div>
          <div style="display:flex;flex-direction:column;gap:16px">
            <div style="display:flex;justify-content:space-between"><span class="text-sm text-secondary">Publications</span><div class="fw-600">${d.research.publications}</div></div>
            <div style="display:flex;justify-content:space-between"><span class="text-sm text-secondary">Active Projects</span><div class="fw-600">${d.research.activeProjects}</div></div>
            <div style="display:flex;justify-content:space-between"><span class="text-sm text-secondary">Funding Secured</span><div class="fw-600">${Utils.formatCurrency(d.research.fundingSecured)}</div></div>
            <div style="display:flex;justify-content:space-between"><span class="text-sm text-secondary">ESG Score</span><div class="fw-600">${d.esg.esgScore.toFixed(1)}</div></div>
            <div style="display:flex;justify-content:space-between"><span class="text-sm text-secondary">Waste Recycling</span><div class="fw-600">${d.esg.wasteRecycling.toFixed(1)}%</div></div>
          </div>
        </div>
      </div>
    `;

    // Render radar
    setTimeout(() => {
      const radarCanvas = Utils.$('#inst-radar');
      if (radarCanvas) {
        Charts.radarChart(radarCanvas, [
          { data: [d.academic.graduationRate, d.academic.passRate, 100-d.academic.dropoutRate, d.hr.phdPercent, d.esg.esgScore, Math.min(d.research.publications/2,100)], color: '#1B365D', label: d.name },
          { data: [kpis.avgGradRate, 75, 100-kpis.avgDropout, 65, kpis.avgESG, 50], color: '#cbd5e1', label: 'UCAR Avg' },
        ], ['Graduation', 'Pass Rate', 'Retention', 'PhD %', 'ESG', 'Research'], { size: 220 });
      }
    }, 200);
  }

  function backToGlobal() {
    currentView = 'global';
    render(Utils.$('#main-content'));
    window.scrollTo(0, 0);
  }

  // ── File Upload Handlers ─────────────────────────────────────────────

  function handleFileUpload(input, instId) {
    if (input.files && input.files[0]) {
      uploadFile(input.files[0], instId);
    }
  }

  function handleFileDrop(event, instId) {
    const file = event.dataTransfer.files[0];
    if (file) uploadFile(file, instId);
  }

  async function uploadFile(file, instId) {
    const statusEl = Utils.$('#upload-status');
    const dropzone = Utils.$('#upload-dropzone');
    const resultsEl = Utils.$('#extraction-results');

    // Show processing state
    if (statusEl) {
      statusEl.innerHTML = `
        <span class="material-symbols-outlined" style="font-size:16px;color:#1B365D;animation:spin 1s linear infinite">progress_activity</span>
        <span style="color:#1B365D;font-weight:600">Processing "${file.name}" with Mistral AI...</span>
      `;
    }
    if (dropzone) {
      dropzone.style.borderColor = '#1B365D';
      dropzone.style.background = 'rgba(27,54,93,0.05)';
      dropzone.innerHTML = `
        <span class="material-symbols-outlined" style="font-size:48px;color:#1B365D;animation:spin 1.5s linear infinite">progress_activity</span>
        <h3 style="font-size:16px;font-weight:600;margin-top:16px">Analyzing Document...</h3>
        <p style="font-size:13px;color:var(--text-secondary);margin-top:8px">${file.name} (${(file.size/1024).toFixed(1)} KB)</p>
      `;
    }

    // Build FormData and POST to backend
    const formData = new FormData();
    formData.append('file', file);
    formData.append('institution_id', instId);

    try {
      const API_URL = window.location.port === '8000' ? '' : 'http://localhost:8000';
      const response = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (data.success) {
        // Store pending updates — do NOT apply yet
        pendingKPIUpdate = { instId, updates: data.kpi_updates, data };

        // Show success — waiting for confirmation
        if (statusEl) {
          statusEl.innerHTML = `
            <span class="material-symbols-outlined" style="font-size:16px;color:#f59e0b">pending</span>
            <span style="color:#f59e0b;font-weight:600">${data.kpi_count} KPIs extracted — review below and confirm to apply</span>
          `;
        }

        // Show extraction results with confirm button
        showExtractionResults(data, true);

        // Reset dropzone
        if (dropzone) {
          dropzone.style.borderColor = '#f59e0b';
          dropzone.style.background = 'rgba(245,158,11,0.05)';
          dropzone.innerHTML = `
            <span class="material-symbols-outlined" style="font-size:48px;color:#f59e0b;margin-bottom:16px">fact_check</span>
            <h3 style="font-size:16px;font-weight:600;margin-bottom:8px">Review Extracted KPIs Below</h3>
            <p style="font-size:13px;color:var(--text-secondary);margin-bottom:16px">Confirm to update the dashboard, or upload another file</p>
            <button class="btn btn-primary" style="pointer-events:none">Upload Another</button>
          `;
        }
      } else {
        throw new Error(data.error || 'Unknown error');
      }
    } catch (err) {
      if (statusEl) {
        statusEl.innerHTML = `
          <span class="material-symbols-outlined" style="font-size:16px;color:#ef4444">error</span>
          <span style="color:#ef4444;font-weight:600">Error: ${err.message}. Make sure server.py is running.</span>
        `;
      }
      if (dropzone) {
        dropzone.style.borderColor = 'var(--border-secondary)';
        dropzone.style.background = 'var(--bg-tertiary)';
        dropzone.innerHTML = `
          <span class="material-symbols-outlined" style="font-size:48px;color:#1B365D;margin-bottom:16px">upload_file</span>
          <h3 style="font-size:16px;font-weight:600;margin-bottom:8px">Drag & Drop Files Here</h3>
          <p style="font-size:13px;color:var(--text-secondary);max-width:360px;margin:0 auto 16px">Supported: PDF, Excel, Word, Images. Mistral Vision AI reads Arabic, French & English.</p>
          <button class="btn btn-primary" style="pointer-events:none">Browse Files</button>
        `;
      }
    }
  }

  function showExtractionResults(data, showConfirm = false) {
    const el = Utils.$('#extraction-results');
    if (!el) return;
    el.style.display = 'block';

    const trendIcon = { up: '↑', down: '↓', neutral: '→', unknown: '?' };
    const domainColors = {
      academic: '#1B365D', finance: '#f59e0b', hr: '#6366f1', research: '#10b981',
      esg: '#34d399', infrastructure: '#f97316', partnerships: '#8b5cf6', employment: '#06b6d4'
    };

    let confirmHtml = '';
    if (showConfirm) {
      confirmHtml = `
        <div style="margin-top:20px;display:flex;gap:12px;justify-content:flex-end;border-top:1px solid var(--border-primary);padding-top:16px">
          <button class="btn btn-secondary" onclick="Dashboard.discardKPIUpdate()">Discard</button>
          <button class="btn btn-primary" onclick="Dashboard.confirmKPIUpdate()">
            <span class="material-symbols-outlined" style="font-size:18px">check</span> Confirm & Apply KPIs
          </button>
        </div>
      `;
    }

    el.innerHTML = `
      <div style="background:var(--bg-tertiary);border-radius:var(--radius-lg);padding:var(--sp-5)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--sp-4)">
          <h4 style="font-weight:700;color:#1B365D;font-size:14px">
            <span class="material-symbols-outlined" style="font-size:18px;vertical-align:middle">analytics</span> Extraction Results
          </h4>
          <div style="display:flex;gap:8px">
            <span class="badge-status badge-info">${data.document_type}</span>
            <span class="badge-status badge-purple">${data.language}</span>
          </div>
        </div>
        ${data.summary ? `<p style="font-size:13px;color:var(--text-secondary);margin-bottom:12px;line-height:1.5">${data.summary}</p>` : ''}
        
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:12px">
          ${(data.kpis || []).map(k => `
            <div style="background:white;border:1px solid var(--border-primary);border-radius:var(--radius-md);padding:8px 12px;font-size:12px;display:flex;align-items:center;gap:6px">
              <span style="color:${domainColors[k.domain] || '#64748b'};font-weight:700;text-transform:uppercase;font-size:10px">${k.domain}</span>
              <span style="font-weight:600">${k.label}:</span>
              <span style="color:#1B365D;font-weight:700">${k.value}</span>
              <span style="color:${k.trend === 'up' ? '#10b981' : k.trend === 'down' ? '#ef4444' : '#64748b'}">${trendIcon[k.trend] || '?'}</span>
            </div>
          `).join('')}
        </div>

        ${data.insights && data.insights.length ? `
          <div style="margin-bottom:8px">
            <span style="font-size:12px;font-weight:700;color:#10b981">💡 Insights:</span>
            ${data.insights.map(i => `<div style="font-size:12px;color:var(--text-secondary);margin-top:4px">• ${i}</div>`).join('')}
          </div>
        ` : ''}

        ${data.alerts && data.alerts.length ? `
          <div style="margin-bottom:8px">
            <span style="font-size:12px;font-weight:700;color:#ef4444">⚠️ Alerts:</span>
            ${data.alerts.map(a => `<div style="font-size:12px;color:#ef4444;margin-top:4px">• ${a}</div>`).join('')}
          </div>
        ` : ''}

        ${data.flagged_values && data.flagged_values.length ? `
          <div style="background:rgba(245,158,11,0.08);border:1px solid rgba(245,158,11,0.3);border-radius:var(--radius-md);padding:10px;margin-top:8px">
            <span style="font-size:12px;font-weight:700;color:#f59e0b">🔍 Layer 3 — Flagged Values (verify manually):</span>
            ${data.flagged_values.map(f => `
              <div style="font-size:12px;color:#92400e;margin-top:4px">
                ⚠ <strong>${f.kpi}</strong>: ${f.returned_value} — ${f.warning}
              </div>
            `).join('')}
          </div>
        ` : ''}

        <div style="margin-top:10px;text-align:right;font-size:11px;color:var(--text-muted)">
          Pipeline: <strong>${data.pipeline_version || 'v4 3-layer'}</strong>
        </div>

        ${confirmHtml}
      </div>
    `;
  }

  function applyKPIUpdates(instId, updates) {
    if (!updates || Object.keys(updates).length === 0) return;
    const inst = DataEngine.getInstitution(instId);
    if (!inst) return;

    // Apply each field_mapping -> value to the institution data
    for (const [path, value] of Object.entries(updates)) {
      const parts = path.split('.');
      if (parts.length === 2) {
        const [domain, field] = parts;
        if (inst[domain] && field in inst[domain]) {
          const oldVal = inst[domain][field];
          inst[domain][field] = value;
          logger.info(`Updated ${instId}.${path}: ${oldVal} → ${value}`);
        }
      }
    }

    // Recalculate health score
    inst.healthScore = Math.round(
      (inst.academic.graduationRate * 0.20 +
        inst.academic.passRate * 0.15 +
        (100 - inst.academic.dropoutRate) * 0.10 +
        inst.hr.phdPercent * 0.08 +
        inst.esg.esgScore * 0.12 +
        inst.employment.employabilityRate * 0.15 +
        (inst.finance.budgetSpent / inst.finance.budgetAllocated * 100) * 0.10 +
        inst.infrastructure.classroomOccupancy * 0.05 +
        Math.min(inst.research.publications / 2, 100) * 0.05) * 10
    ) / 10;
  }

  function confirmKPIUpdate() {
    if (!pendingKPIUpdate) return;
    
    // Apply the updates
    applyKPIUpdates(pendingKPIUpdate.instId, pendingKPIUpdate.updates);
    
    // Save to backend and local storage!
    if (typeof DataEngine.saveState === 'function') {
      DataEngine.saveState();
    }
    
    // Show success
    const statusEl = Utils.$('#upload-status');
    if (statusEl) {
      statusEl.innerHTML = `
        <span class="material-symbols-outlined" style="font-size:16px;color:#10b981">check_circle</span>
        <span style="color:#10b981;font-weight:600">✅ KPIs successfully applied and saved.</span>
      `;
    }

    // Re-render dashboard
    render(Utils.$('#main-content'));

    // Clear pending update
    pendingKPIUpdate = null;
  }

  function discardKPIUpdate() {
    pendingKPIUpdate = null;
    const el = Utils.$('#extraction-results');
    if (el) el.style.display = 'none';

    const statusEl = Utils.$('#upload-status');
    if (statusEl) {
      statusEl.innerHTML = `
        <span class="material-symbols-outlined" style="font-size:16px;color:var(--text-muted)">info</span>
        <span>KPI updates discarded.</span>
      `;
    }

    const dropzone = Utils.$('#upload-dropzone');
    if (dropzone) {
      dropzone.style.borderColor = 'var(--border-secondary)';
      dropzone.style.background = 'var(--bg-tertiary)';
      dropzone.innerHTML = `
        <span class="material-symbols-outlined" style="font-size:48px;color:#1B365D;margin-bottom:16px">upload_file</span>
        <h3 style="font-size:16px;font-weight:600;margin-bottom:8px">Drag & Drop Files Here</h3>
        <p style="font-size:13px;color:var(--text-secondary);max-width:360px;margin:0 auto 16px">Supported: PDF, Excel, Word, Images. Mistral Vision AI reads Arabic, French & English.</p>
        <button class="btn btn-primary" style="pointer-events:none">Browse Files</button>
      `;
    }
  }

  function editBudget(instId) {
    const d = DataEngine.getInstitution(instId);
    if (!d) return;
    const currentVal = d.finance.budgetAllocated;
    const input = prompt(`Enter new operating budget for ${d.name} (TND):`, currentVal);
    
    if (input !== null && !isNaN(input) && input.trim() !== '') {
      DataEngine.updateBudget(instId, input);
      
      const valEl = Utils.$('#budget-kpi-val');
      if (valEl) valEl.innerText = Utils.formatCurrency(parseFloat(input)).replace('TND', '').trim();
      
      alert(`Budget successfully updated to ${Utils.formatCurrency(parseFloat(input))} and persisted to local storage!`);
    }
  }

  const logger = { info: (...args) => console.log('[Dashboard]', ...args) };

  return { render, showInstitution, backToGlobal, handleFileUpload, handleFileDrop, confirmKPIUpdate, discardKPIUpdate, editBudget };
})();
