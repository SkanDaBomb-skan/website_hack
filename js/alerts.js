// ============================================
// UCAR Control Tower — Alerts & Analytics
// ============================================

const Alerts = (() => {
  function render(container) {
    const alerts = DataEngine.getAlerts();
    const critical = alerts.filter(a => a.severity === 'critical');
    const warning = alerts.filter(a => a.severity === 'warning');
    const info = alerts.filter(a => a.severity === 'info');

    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-info">
          <h1>🚨 Alerts & Predictive Analytics</h1>
          <p>AI-powered anomaly detection and trend predictions</p>
        </div>
      </div>

      <div class="kpi-grid stagger-children" style="margin-bottom:var(--sp-8)">
        <div class="kpi-card" style="--kpi-color:#fb7185"><div class="kpi-card-header"><div class="kpi-card-icon">🔴</div></div><div class="kpi-card-value">${critical.length}</div><div class="kpi-card-label">Critical Alerts</div></div>
        <div class="kpi-card" style="--kpi-color:#f97316"><div class="kpi-card-header"><div class="kpi-card-icon">🟡</div></div><div class="kpi-card-value">${warning.length}</div><div class="kpi-card-label">Warnings</div></div>
        <div class="kpi-card" style="--kpi-color:#0d9488"><div class="kpi-card-header"><div class="kpi-card-icon">🔵</div></div><div class="kpi-card-value">${info.length}</div><div class="kpi-card-label">Info</div></div>
        <div class="kpi-card" style="--kpi-color:#34d399"><div class="kpi-card-header"><div class="kpi-card-icon">🛡️</div></div><div class="kpi-card-value">${DataEngine.institutions.length - critical.length}</div><div class="kpi-card-label">Healthy</div></div>
      </div>

      <div class="grid grid-2" style="margin-bottom:var(--sp-8)">
        <div class="card col-span-2">
          <div class="card-header">
            <div class="card-title">Predictive Analytics — Dropout Risk Forecast</div>
            <div class="card-subtitle">AI-generated 3-month projection based on historical trends</div>
          </div>
          <div class="chart-container" style="height:300px"><canvas id="predict-chart"></canvas></div>
        </div>
      </div>

      <div class="grid grid-2">
        <div class="card">
          <div class="card-header">
            <div class="card-title">All Alerts</div>
            <div class="tabs" style="margin:0;border:0">
              <div class="tab active" onclick="Alerts.filterAlerts('all',this)">All (${alerts.length})</div>
              <div class="tab" onclick="Alerts.filterAlerts('critical',this)">Critical (${critical.length})</div>
              <div class="tab" onclick="Alerts.filterAlerts('warning',this)">Warning (${warning.length})</div>
            </div>
          </div>
          <div class="alerts-feed" id="all-alerts" style="max-height:500px"></div>
        </div>
        <div class="card">
          <div class="card-header">
            <div class="card-title">🤖 AI Recommendations</div>
          </div>
          <div id="ai-recommendations" style="display:flex;flex-direction:column;gap:12px"></div>
        </div>
      </div>
    `;

    renderAlertsList(alerts);
    renderRecommendations();
    renderPredictionChart();
  }

  function renderAlertsList(alerts) {
    const feed = Utils.$('#all-alerts');
    if (!feed) return;
    feed.innerHTML = alerts.map(a => `
      <div class="alert-card alert-${a.severity}">
        <div class="alert-icon">${a.severity === 'critical' ? '🔴' : a.severity === 'warning' ? '🟡' : '🔵'}</div>
        <div class="alert-content">
          <div class="alert-title">${a.title}</div>
          <div class="alert-desc">${a.desc}</div>
          <div class="alert-time">${a.institution} · ${a.category} · ${Utils.timeAgo(a.time)}</div>
        </div>
      </div>
    `).join('');
  }

  function renderRecommendations() {
    const container = Utils.$('#ai-recommendations');
    if (!container) return;
    const recs = [
      { priority: 'high', icon: '🔴', title: 'Implement Early Warning System', desc: 'Deploy predictive dropout alerts for institutions exceeding 12% threshold. Estimated 30% reduction in dropout rates.', impact: 'High Impact', color: '#fb7185' },
      { priority: 'high', icon: '💰', title: 'Budget Reallocation', desc: 'Redirect 5% of underutilized travel budgets to research grants. 3 institutions show <40% travel budget utilization.', impact: 'Cost Saving', color: '#f97316' },
      { priority: 'medium', icon: '👥', title: 'Faculty Recruitment Drive', desc: 'Prioritize hiring at institutions with faculty-student ratio >1:35. ISSAT and ISBST are most critical.', impact: 'Medium Impact', color: '#0d9488' },
      { priority: 'medium', icon: '🌱', title: 'ESG Improvement Program', desc: 'Launch campus sustainability initiative targeting institutions with ESG scores below 50. Focus on energy efficiency and digital adoption.', impact: 'Long-term', color: '#34d399' },
      { priority: 'low', icon: '📊', title: 'Data Standardization', desc: 'Establish unified data reporting standards across all 12 institutions to improve cross-institution analytics accuracy.', impact: 'Foundation', color: '#818cf8' },
    ];

    container.innerHTML = recs.map(r => `
      <div style="padding:16px;background:var(--bg-tertiary);border-radius:var(--radius-md);border-left:3px solid ${r.color}">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:8px">
          <div style="font-size:var(--text-sm);font-weight:600">${r.icon} ${r.title}</div>
          <span class="badge-status" style="color:${r.color};background:${r.color}15">${r.impact}</span>
        </div>
        <div style="font-size:var(--text-xs);color:var(--text-secondary);line-height:1.5">${r.desc}</div>
      </div>
    `).join('');
  }

  function renderPredictionChart() {
    const canvas = Utils.$('#predict-chart');
    if (!canvas) return;
    const labels = [...Utils.getMonthLabels(12), 'Forecast +1', 'Forecast +2', 'Forecast +3'];
    const topRisk = DataEngine.sortedBy('dropoutRate', false).slice(0, 3);

    const datasets = topRisk.map((inst, i) => {
      const historical = inst.academic.dropoutTrend;
      const reg = Utils.linearRegression(historical);
      const forecast = [reg.predict(12), reg.predict(13), reg.predict(14)];
      return {
        data: [...historical, ...forecast],
        color: Charts.palette[i],
        label: inst.name
      };
    });

    setTimeout(() => {
      Charts.lineChart(canvas, datasets, labels, { height: 300 });
    }, 200);
  }

  function filterAlerts(type, el) {
    const allAlerts = DataEngine.getAlerts();
    const filtered = type === 'all' ? allAlerts : allAlerts.filter(a => a.severity === type);
    Utils.$$('.tab').forEach(t => t.classList.remove('active'));
    if (el) el.classList.add('active');
    renderAlertsList(filtered);
  }

  return { render, filterAlerts };
})();
