// ============================================
// UCAR Control Tower — Report Generation
// ============================================

const Reports = (() => {
  function render(container) {
    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-info">
          <h1>📄 Automated Reports</h1>
          <p>Generate and export comprehensive reports</p>
        </div>
      </div>

      <div class="grid grid-2" style="margin-bottom:var(--sp-8)">
        ${[
          { id: 'executive', icon: '📊', title: 'Executive Summary', desc: 'Full UCAR overview with KPIs, trends, and highlights', color: '#0d9488' },
          { id: 'financial', icon: '💰', title: 'Financial Report', desc: 'Budget allocation, spending analysis, and forecasts', color: '#f97316' },
          { id: 'academic', icon: '🎓', title: 'Academic Performance', desc: 'Enrollment, graduation rates, and program analysis', color: '#34d399' },
          { id: 'esg', icon: '🌱', title: 'ESG & Sustainability', desc: 'Environmental, social, and governance metrics', color: '#38bdf8' },
        ].map(r => `
          <div class="card hover-lift" style="cursor:pointer" onclick="Reports.generate('${r.id}')">
            <div style="display:flex;align-items:center;gap:16px">
              <div style="width:56px;height:56px;border-radius:var(--radius-lg);background:${r.color}15;display:flex;align-items:center;justify-content:center;font-size:1.8rem">${r.icon}</div>
              <div>
                <div style="font-size:var(--text-base);font-weight:600;margin-bottom:4px">${r.title}</div>
                <div style="font-size:var(--text-xs);color:var(--text-tertiary)">${r.desc}</div>
              </div>
              <button class="btn btn-secondary btn-sm" style="margin-left:auto">Generate →</button>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="card" id="report-output" style="display:none">
        <div class="card-header">
          <div class="card-title">Report Preview</div>
          <div style="display:flex;gap:8px">
            <button class="btn btn-primary btn-sm" onclick="Reports.printReport()">🖨️ Print / PDF</button>
            <button class="btn btn-secondary btn-sm" onclick="Reports.exportCSV()">📥 Export CSV</button>
          </div>
        </div>
        <div class="report-preview" id="report-content"></div>
      </div>
    `;
  }

  function generate(type) {
    const kpis = DataEngine.getGlobalKPIs();
    const now = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
    let html = '';

    if (type === 'executive') {
      html = `
        <div style="text-align:center;margin-bottom:32px;padding-bottom:24px;border-bottom:2px solid #e5e7eb">
          <h1 style="color:#1e293b;margin-bottom:4px">UCAR Executive Summary Report</h1>
          <p style="color:#64748b">University of Carthage — Generated ${now}</p>
        </div>

        <h2>📊 Key Performance Indicators</h2>
        <table>
          <tr><th>Metric</th><th>Value</th><th>Trend</th></tr>
          <tr><td>Total Students</td><td>${Utils.formatNumber(kpis.totalStudents)}</td><td style="color:#16a34a">↑ +4.2%</td></tr>
          <tr><td>Average Graduation Rate</td><td>${kpis.avgGradRate.toFixed(1)}%</td><td style="color:#16a34a">↑ +2.1%</td></tr>
          <tr><td>Average Dropout Rate</td><td>${kpis.avgDropout.toFixed(1)}%</td><td style="color:#16a34a">↓ -0.8%</td></tr>
          <tr><td>Total Budget</td><td>${Utils.formatCurrency(kpis.totalBudget)}</td><td style="color:#16a34a">↑ +6.8%</td></tr>
          <tr><td>Total Faculty</td><td>${Utils.formatNumber(kpis.totalFaculty)}</td><td style="color:#dc2626">↓ -1.3%</td></tr>
          <tr><td>Research Publications</td><td>${kpis.totalPubs}</td><td style="color:#16a34a">↑ +12.4%</td></tr>
          <tr><td>Average ESG Score</td><td>${kpis.avgESG.toFixed(1)}/100</td><td style="color:#16a34a">↑ +3.7%</td></tr>
        </table>

        <h2>🏫 Institution Rankings (by Health Score)</h2>
        <table>
          <tr><th>Rank</th><th>Institution</th><th>Type</th><th>Students</th><th>Grad Rate</th><th>Health Score</th></tr>
          ${DataEngine.sortedBy('healthScore').map((d, i) => `
            <tr>
              <td>${i + 1}</td>
              <td><strong>${d.name}</strong></td>
              <td>${d.type}</td>
              <td>${Utils.formatNumber(d.academic.students)}</td>
              <td>${d.academic.graduationRate.toFixed(1)}%</td>
              <td><strong>${d.healthScore}</strong></td>
            </tr>
          `).join('')}
        </table>

        <h2>🚨 Active Alerts Summary</h2>
        <p>There are currently <strong>${DataEngine.getAlerts().length}</strong> active alerts across the university system.</p>
        <table>
          <tr><th>Severity</th><th>Count</th></tr>
          <tr><td>🔴 Critical</td><td>${DataEngine.getAlerts().filter(a=>a.severity==='critical').length}</td></tr>
          <tr><td>🟡 Warning</td><td>${DataEngine.getAlerts().filter(a=>a.severity==='warning').length}</td></tr>
          <tr><td>🔵 Info</td><td>${DataEngine.getAlerts().filter(a=>a.severity==='info').length}</td></tr>
        </table>

        <h2>💡 AI Recommendations</h2>
        <p>1. <strong>Prioritize dropout prevention</strong> at high-risk institutions</p>
        <p>2. <strong>Reallocate underutilized budgets</strong> toward research and innovation</p>
        <p>3. <strong>Accelerate faculty recruitment</strong> to improve student-faculty ratios</p>
        <p>4. <strong>Launch ESG improvement initiative</strong> across all campuses</p>

        <div style="margin-top:32px;padding-top:16px;border-top:1px solid #e5e7eb;text-align:center;color:#94a3b8;font-size:12px">
          <p>UCAR Intelligent Control Tower — Confidential Report — ${now}</p>
        </div>
      `;
    } else if (type === 'financial') {
      html = `
        <div style="text-align:center;margin-bottom:32px;padding-bottom:24px;border-bottom:2px solid #e5e7eb">
          <h1 style="color:#1e293b;margin-bottom:4px">UCAR Financial Report</h1>
          <p style="color:#64748b">Budget Analysis — Generated ${now}</p>
        </div>
        <h2>💰 Budget Overview</h2>
        <table>
          <tr><th>Institution</th><th>Allocated</th><th>Spent</th><th>Utilization</th><th>Cost/Student</th></tr>
          ${DataEngine.sortedBy('budget').map(d => `
            <tr>
              <td><strong>${d.name}</strong></td>
              <td>${Utils.formatCurrency(d.finance.budgetAllocated)}</td>
              <td>${Utils.formatCurrency(d.finance.budgetSpent)}</td>
              <td>${(d.finance.budgetSpent/d.finance.budgetAllocated*100).toFixed(1)}%</td>
              <td>${Utils.formatCurrency(d.finance.costPerStudent)}</td>
            </tr>
          `).join('')}
        </table>
        <h2>Summary</h2>
        <p>Total Budget: <strong>${Utils.formatCurrency(kpis.totalBudget)}</strong></p>
        <p>Total Spent: <strong>${Utils.formatCurrency(kpis.totalSpent)}</strong></p>
        <p>Overall Utilization: <strong>${(kpis.totalSpent/kpis.totalBudget*100).toFixed(1)}%</strong></p>
      `;
    } else if (type === 'academic') {
      html = `
        <div style="text-align:center;margin-bottom:32px;padding-bottom:24px;border-bottom:2px solid #e5e7eb">
          <h1 style="color:#1e293b;margin-bottom:4px">UCAR Academic Performance Report</h1>
          <p style="color:#64748b">Generated ${now}</p>
        </div>
        <h2>🎓 Academic KPIs by Institution</h2>
        <table>
          <tr><th>Institution</th><th>Students</th><th>Programs</th><th>Grad Rate</th><th>Dropout</th><th>Pass Rate</th></tr>
          ${DataEngine.sortedBy('graduationRate').map(d => `
            <tr>
              <td><strong>${d.name}</strong></td>
              <td>${Utils.formatNumber(d.academic.students)}</td>
              <td>${d.academic.programs}</td>
              <td>${d.academic.graduationRate.toFixed(1)}%</td>
              <td style="color:${d.academic.dropoutRate>12?'#dc2626':'inherit'}">${d.academic.dropoutRate.toFixed(1)}%</td>
              <td>${d.academic.passRate.toFixed(1)}%</td>
            </tr>
          `).join('')}
        </table>
      `;
    } else {
      html = `
        <div style="text-align:center;margin-bottom:32px;padding-bottom:24px;border-bottom:2px solid #e5e7eb">
          <h1 style="color:#1e293b;margin-bottom:4px">UCAR ESG & Sustainability Report</h1>
          <p style="color:#64748b">Generated ${now}</p>
        </div>
        <h2>🌱 ESG Scores by Institution</h2>
        <table>
          <tr><th>Institution</th><th>ESG Score</th><th>Energy (kWh)</th><th>Recycling</th><th>Digital</th><th>Gender Ratio</th></tr>
          ${DataEngine.sortedBy('esgScore').map(d => `
            <tr>
              <td><strong>${d.name}</strong></td>
              <td>${d.esg.esgScore.toFixed(1)}</td>
              <td>${Utils.formatNumber(d.esg.energyConsumption)}</td>
              <td>${d.esg.wasteRecycling.toFixed(1)}%</td>
              <td>${d.esg.digitalAdoption.toFixed(1)}%</td>
              <td>${d.esg.genderRatio.toFixed(1)}% F</td>
            </tr>
          `).join('')}
        </table>
      `;
    }

    const output = Utils.$('#report-output');
    const content = Utils.$('#report-content');
    if (output && content) {
      output.style.display = 'block';
      content.innerHTML = html;
      output.scrollIntoView({ behavior: 'smooth' });
    }
  }

  function printReport() {
    const content = Utils.$('#report-content');
    if (!content) return;
    const win = window.open('', '_blank');
    win.document.write(`<html><head><title>UCAR Report</title><style>body{font-family:Inter,sans-serif;padding:40px;color:#1a1a2e}table{width:100%;border-collapse:collapse;margin:16px 0}th,td{padding:8px 12px;border:1px solid #ddd;text-align:left;font-size:14px}th{background:#f5f5f5;font-weight:600}h1{font-size:24px}h2{font-size:18px;margin-top:28px}p{font-size:14px;line-height:1.6;color:#555}</style></head><body>${content.innerHTML}</body></html>`);
    win.document.close();
    win.print();
  }

  function exportCSV() {
    const data = DataEngine.institutions;
    let csv = 'Institution,Type,Students,Graduation Rate,Dropout Rate,Budget Allocated,Budget Spent,Faculty,Publications,ESG Score,Health Score\n';
    data.forEach(d => {
      csv += `${d.name},${d.type},${d.academic.students},${d.academic.graduationRate.toFixed(1)},${d.academic.dropoutRate.toFixed(1)},${d.finance.budgetAllocated},${d.finance.budgetSpent},${d.hr.faculty},${d.research.publications},${d.esg.esgScore.toFixed(1)},${d.healthScore}\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ucar_report.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  return { render, generate, printReport, exportCSV };
})();
