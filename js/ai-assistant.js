// ============================================
// UCAR Control Tower — AI Decision Assistant
// ============================================

const AIAssistant = (() => {
  let isOpen = false;
  let messages = [];

  const suggestions = [
    "Which institution has the highest dropout rate?",
    "Compare ENIT and ENSI budgets",
    "Show ESG performance summary",
    "What are the current alerts?",
    "Predict next quarter enrollment",
    "Top 3 institutions by research output",
  ];

  // NLP Intent Classification
  function classifyIntent(input) {
    const lower = input.toLowerCase();
    if (lower.match(/compare|vs|versus|difference|between/)) return 'comparison';
    if (lower.match(/predict|forecast|next|future|trend|projection/)) return 'prediction';
    if (lower.match(/alert|warning|critical|issue|problem/)) return 'alerts';
    if (lower.match(/report|generate|export|pdf|summary/)) return 'report';
    if (lower.match(/recommend|suggest|advice|improve|should/)) return 'recommendation';
    if (lower.match(/highest|lowest|best|worst|top|bottom|rank|most|least/)) return 'ranking';
    if (lower.match(/show|display|what|how|tell|give/)) return 'query';
    return 'query';
  }

  // Entity Extraction
  function extractEntities(input) {
    const lower = input.toLowerCase();
    const entities = { institutions: [], kpis: [], count: null };

    // Match institution names
    DataEngine.institutions.forEach(inst => {
      if (lower.includes(inst.name.toLowerCase()) || lower.includes(inst.id))
        entities.institutions.push(inst);
    });

    // Match KPI types
    const kpiMap = {
      'student': 'students', 'enrollment': 'students', 'enroll': 'students',
      'graduation': 'graduationRate', 'grad rate': 'graduationRate',
      'dropout': 'dropoutRate', 'drop out': 'dropoutRate', 'drop-out': 'dropoutRate',
      'pass rate': 'passRate', 'passing': 'passRate',
      'budget': 'budget', 'financial': 'budget', 'finance': 'budget', 'spending': 'budget',
      'faculty': 'faculty', 'teacher': 'faculty', 'professor': 'faculty', 'staff': 'faculty',
      'publication': 'publications', 'research': 'publications', 'paper': 'publications',
      'patent': 'patents',
      'esg': 'esgScore', 'sustainability': 'esgScore', 'environment': 'esgScore', 'green': 'esgScore',
      'health': 'healthScore', 'performance': 'healthScore', 'score': 'healthScore',
    };

    Object.entries(kpiMap).forEach(([keyword, kpi]) => {
      if (lower.includes(keyword) && !entities.kpis.includes(kpi))
        entities.kpis.push(kpi);
    });

    // Extract numbers
    const numMatch = lower.match(/top\s*(\d+)|(\d+)\s*(?:best|worst|top|bottom)/);
    if (numMatch) entities.count = parseInt(numMatch[1] || numMatch[2]);

    entities.isGeneral = !!lower.match(/overview|summary|all|total|network|ucar|global/);

    return entities;
  }

  // Get KPI value from institution data
  function getKPIValue(inst, kpi) {
    const map = {
      students: inst.academic.students,
      graduationRate: inst.academic.graduationRate,
      dropoutRate: inst.academic.dropoutRate,
      passRate: inst.academic.passRate,
      budget: inst.finance.budgetAllocated,
      faculty: inst.hr.faculty,
      publications: inst.research.publications,
      patents: inst.research.patents,
      esgScore: inst.esg.esgScore,
      healthScore: inst.healthScore,
    };
    return map[kpi] !== undefined ? map[kpi] : null;
  }

  function formatKPIValue(kpi, value) {
    if (kpi === 'budget') return Utils.formatCurrency(value);
    if (['graduationRate', 'dropoutRate', 'passRate', 'esgScore'].includes(kpi))
      return value.toFixed(1) + '%';
    return Utils.formatNumber(Math.round(value));
  }

  // Generate AI Response
  function generateResponse(input) {
    const intent = classifyIntent(input);
    const entities = extractEntities(input);
    const kpi = entities.kpis[0] || 'healthScore';

    switch (intent) {
      case 'ranking':
        return handleRanking(entities, kpi, input);
      case 'comparison':
        return handleComparison(entities, kpi);
      case 'prediction':
        return handlePrediction(entities, kpi);
      case 'alerts':
        return handleAlerts();
      case 'report':
        return handleReport();
      case 'recommendation':
        return handleRecommendation(entities);
      default:
        return handleQuery(entities, kpi, input);
    }
  }

  function handleRanking(entities, kpi, input) {
    const lower = input.toLowerCase();
    const isLowest = lower.match(/lowest|worst|bottom|least/);
    const count = entities.count || 3;
    const sorted = DataEngine.sortedBy(kpi, !!isLowest);
    const top = sorted.slice(0, count);

    const kpiLabel = kpi.replace(/([A-Z])/g, ' $1').toLowerCase();
    let html = `<strong>${isLowest ? 'Bottom' : 'Top'} ${count} institutions by ${kpiLabel}:</strong><br><br>`;
    html += `<table class="chat-inline-table"><tr><th>#</th><th>Institution</th><th>${kpiLabel}</th></tr>`;
    top.forEach((d, i) => {
      const val = getKPIValue(d, kpi);
      html += `<tr><td>${i + 1}</td><td>${d.name}</td><td><strong>${formatKPIValue(kpi, val)}</strong></td></tr>`;
    });
    html += `</table>`;

    if (isLowest) {
      html += `<br>💡 <em>Recommendation: These institutions may benefit from targeted support programs and resource reallocation.</em>`;
    } else {
      html += `<br>✅ <em>These institutions demonstrate strong performance and could serve as models for best practices.</em>`;
    }

    return { html, type: 'rich' };
  }

  function handleComparison(entities, kpi) {
    if (entities.institutions.length < 2) {
      const top2 = DataEngine.sortedBy(kpi).slice(0, 2);
      entities.institutions = top2;
    }
    const [a, b] = entities.institutions;

    let html = `<strong>Comparison: ${a.name} vs ${b.name}</strong><br><br>`;
    html += `<table class="chat-inline-table"><tr><th>Metric</th><th>${a.name}</th><th>${b.name}</th></tr>`;

    const metrics = [
      { label: 'Students', kpi: 'students' },
      { label: 'Graduation Rate', kpi: 'graduationRate' },
      { label: 'Dropout Rate', kpi: 'dropoutRate' },
      { label: 'Budget', kpi: 'budget' },
      { label: 'Faculty', kpi: 'faculty' },
      { label: 'ESG Score', kpi: 'esgScore' },
      { label: 'Health Score', kpi: 'healthScore' },
    ];

    metrics.forEach(m => {
      const va = getKPIValue(a, m.kpi);
      const vb = getKPIValue(b, m.kpi);
      const better = m.kpi === 'dropoutRate' ? (va < vb ? 'a' : 'b') : (va > vb ? 'a' : 'b');
      html += `<tr><td>${m.label}</td>`;
      html += `<td style="color:${better === 'a' ? '#34d399' : '#94a3b8'}">${formatKPIValue(m.kpi, va)}</td>`;
      html += `<td style="color:${better === 'b' ? '#34d399' : '#94a3b8'}">${formatKPIValue(m.kpi, vb)}</td></tr>`;
    });
    html += `</table>`;
    html += `<br>📊 <em>${a.name} has a health score of ${a.healthScore} vs ${b.name}'s ${b.healthScore}.</em>`;

    return { html, type: 'rich' };
  }

  function handlePrediction(entities, kpi) {
    const user = Auth.getUser();
    let inst = entities.institutions[0];
    
    if (user && user.role === 'institution_user') {
      inst = DataEngine.getInstitution(user.institution);
    } else if (!inst) {
      inst = DataEngine.institutions[0];
    }
    
    const trendData = kpi === 'students' ? inst.academic.studentsTrend :
                      kpi === 'graduationRate' ? inst.academic.graduationTrend :
                      kpi === 'esgScore' ? inst.esg.esgTrend :
                      inst.academic.studentsTrend;

    const reg = Utils.linearRegression(trendData);
    const nextVal = reg.predict(trendData.length);
    const next2 = reg.predict(trendData.length + 1);
    const next3 = reg.predict(trendData.length + 2);
    const trend = reg.slope > 0 ? 'upward' : 'downward';
    const confidence = Math.min(95, Math.max(60, 85 - Math.abs(reg.slope) * 2)).toFixed(0);

    const kpiLabel = kpi.replace(/([A-Z])/g, ' $1').toLowerCase();
    let html = `<strong>📈 Prediction: ${kpiLabel} for ${inst.name}</strong><br><br>`;
    html += `Based on the last 12 months of data, I detect an <strong>${trend} trend</strong>.<br><br>`;
    html += `<table class="chat-inline-table"><tr><th>Period</th><th>Predicted Value</th></tr>`;
    html += `<tr><td>Next Month</td><td><strong>${formatKPIValue(kpi, nextVal)}</strong></td></tr>`;
    html += `<tr><td>+2 Months</td><td>${formatKPIValue(kpi, next2)}</td></tr>`;
    html += `<tr><td>+3 Months</td><td>${formatKPIValue(kpi, next3)}</td></tr>`;
    html += `</table>`;
    html += `<br>🎯 Confidence: <strong>${confidence}%</strong><br>`;
    html += `<em>Note: Predictions are based on linear trend analysis. External factors may affect actual outcomes.</em>`;

    return { html, type: 'rich' };
  }

  function handleAlerts() {
    const user = Auth.getUser();
    let alerts = DataEngine.getAlerts();
    
    if (user && user.role === 'institution_user') {
      const myInst = DataEngine.getInstitution(user.institution);
      alerts = alerts.filter(a => a.institution === myInst.name);
    }
    
    alerts = alerts.slice(0, 5);
    
    let html = `<strong>🚨 Current Active Alerts (${alerts.length} total)</strong><br><br>`;
    
    if (alerts.length === 0) {
      html += `✅ No active alerts at this time.`;
      return { html, type: 'rich' };
    }
    
    alerts.forEach(a => {
      const icon = a.severity === 'critical' ? '🔴' : a.severity === 'warning' ? '🟡' : '🔵';
      html += `${icon} <strong>${a.title}</strong><br><span style="color:#94a3b8">${a.institution} — ${a.category}</span><br><br>`;
    });
    html += `<em>Use the Alerts tab for detailed analysis and recommended actions.</em>`;
    return { html, type: 'rich' };
  }

  function handleReport() {
    const user = Auth.getUser();
    if (user && user.role === 'institution_user') {
      const myInst = DataEngine.getInstitution(user.institution);
      let html = `<strong>📄 Report Generation</strong><br><br>`;
      html += `I can generate reports specifically for <strong>${myInst.name}</strong>.<br><br>`;
      html += `<em>Click the "Export Report" button in your dashboard.</em>`;
      return { html, type: 'rich' };
    }

    let html = `<strong>📄 Report Generation</strong><br><br>`;
    html += `I can generate the following reports:<br><br>`;
    html += `1. 📊 <strong>Executive Summary</strong> — Full UCAR overview<br>`;
    html += `2. 🏫 <strong>Institution Detail</strong> — Per-institution deep dive<br>`;
    html += `3. 💰 <strong>Financial Overview</strong> — Budget and spending analysis<br>`;
    html += `4. 🌱 <strong>ESG Report</strong> — Sustainability metrics<br><br>`;
    html += `<em>Click the "Export Report" button in the dashboard to generate any of these.</em>`;
    return { html, type: 'rich' };
  }

  function handleRecommendation(entities) {
    const user = Auth.getUser();
    let inst = entities.institutions[0];
    
    if (user && user.role === 'institution_user') {
      inst = DataEngine.getInstitution(user.institution);
    }

    let html = '';
    if (inst) {
      html = `<strong>💡 AI Recommendations for ${inst.name}</strong><br><br>`;
      const recs = [];
      if (inst.academic.dropoutRate > 10)
        recs.push(`🔴 <strong>High Priority:</strong> Dropout rate (${inst.academic.dropoutRate.toFixed(1)}%) is above threshold. Implement early warning system for at-risk students.`);
      if (inst.esg.esgScore < 55)
        recs.push(`🟡 <strong>Medium:</strong> ESG score (${inst.esg.esgScore.toFixed(1)}) needs improvement. Consider energy efficiency upgrades and digital transformation.`);
      if (inst.hr.vacancies > 5)
        recs.push(`🟡 <strong>Medium:</strong> ${inst.hr.vacancies} faculty vacancies. Accelerate recruitment, especially in high-demand departments.`);
      if (inst.finance.budgetSpent / inst.finance.budgetAllocated > 0.85)
        recs.push(`🟡 <strong>Medium:</strong> Budget utilization at ${(inst.finance.budgetSpent/inst.finance.budgetAllocated*100).toFixed(0)}%. Review spending priorities for remaining quarter.`);
      if (recs.length === 0)
        recs.push(`✅ ${inst.name} is performing well across all major indicators. Continue current strategies.`);
      html += recs.join('<br><br>');
    } else {
      html = `<strong>💡 Top UCAR-wide Recommendations</strong><br><br>`;
      const worstDropout = DataEngine.sortedBy('dropoutRate', false)[0];
      const worstESG = DataEngine.sortedBy('esgScore', true)[0];
      html += `1. 🔴 Focus on <strong>${worstDropout.name}</strong> — highest dropout rate at ${worstDropout.academic.dropoutRate.toFixed(1)}%<br><br>`;
      html += `2. 🟡 Improve ESG at <strong>${worstESG.name}</strong> — lowest score at ${worstESG.esg.esgScore.toFixed(1)}<br><br>`;
      html += `3. 📊 Standardize data collection across all institutions for better comparability<br><br>`;
      html += `4. 🤝 Establish cross-institution mentorship between high and low performers`;
    }
    return { html, type: 'rich' };
  }

  function handleQuery(entities, kpi, input) {
    const user = Auth.getUser();

    // If an institution user, force single institution view
    if (user && user.role === 'institution_user') {
       if (entities.institutions.length === 0) {
          entities.institutions = [DataEngine.getInstitution(user.institution)];
       }
    }

    if (entities.institutions.length === 1) {
      const d = entities.institutions[0];
      const requestedKpi = entities.kpis[0];

      // If a specific KPI was asked, give a direct, exact answer without fluff
      if (requestedKpi) {
        const val = getKPIValue(d, requestedKpi);
        const getKpiLabel = (k) => {
          const labels = {
            students: "number of students",
            graduationRate: "graduation rate",
            dropoutRate: "dropout rate",
            passRate: "pass rate",
            budget: "allocated budget",
            faculty: "number of faculty members",
            publications: "number of publications",
            patents: "number of patents",
            esgScore: "ESG score",
            healthScore: "health score"
          };
          return labels[k] || k;
        };
        let html = `For <strong>${d.name}</strong>, the ${getKpiLabel(requestedKpi)} is <strong>${formatKPIValue(requestedKpi, val)}</strong>.`;
        return { html, type: 'rich' };
      }

      // Fallback: general institution overview
      let html = `<strong>📋 ${d.fullName} (${d.name})</strong><br>`;
      html += `<em>${d.type}</em><br><br>`;
      html += `<table class="chat-inline-table">`;
      html += `<tr><td>Students</td><td><strong>${Utils.formatNumber(d.academic.students)}</strong></td></tr>`;
      html += `<tr><td>Graduation Rate</td><td><strong>${d.academic.graduationRate.toFixed(1)}%</strong></td></tr>`;
      html += `<tr><td>Dropout Rate</td><td><strong>${d.academic.dropoutRate.toFixed(1)}%</strong></td></tr>`;
      html += `<tr><td>Budget</td><td><strong>${Utils.formatCurrency(d.finance.budgetAllocated)}</strong></td></tr>`;
      html += `<tr><td>Faculty</td><td><strong>${d.hr.faculty}</strong></td></tr>`;
      html += `<tr><td>Health Score</td><td><strong>${d.healthScore}/100</strong></td></tr>`;
      html += `</table>`;
      return { html, type: 'rich' };
    }

    // General fallback
    const kpis = DataEngine.getGlobalKPIs();
    let html = `<strong>📊 UCAR Overview</strong><br><br>`;
    html += `The University of Carthage manages <strong>${Utils.formatNumber(kpis.totalStudents)}</strong> students across <strong>${DataEngine.institutions.length}</strong> institutions.<br><br>`;
    html += `• Average Graduation Rate: <strong>${kpis.avgGradRate.toFixed(1)}%</strong><br>`;
    html += `• Total Budget: <strong>${Utils.formatCurrency(kpis.totalBudget)}</strong><br>`;
    html += `• Faculty Members: <strong>${Utils.formatNumber(kpis.totalFaculty)}</strong><br>`;
    html += `• Research Publications: <strong>${kpis.totalPubs}</strong><br>`;
    html += `• Average ESG Score: <strong>${kpis.avgESG.toFixed(1)}/100</strong><br><br>`;
    html += `<em>Try asking about a specific institution or KPI for detailed analysis!</em>`;
    return { html, type: 'rich' };
  }

  // UI Rendering
  function renderChatWidget() {
    // FAB button
    const fab = Utils.el('button', {
      className: 'chat-fab',
      id: 'chat-fab',
      innerHTML: '🤖',
      onClick: () => toggleChat()
    });
    document.body.appendChild(fab);

    // Chat panel
    const panel = Utils.el('div', { className: 'chat-panel', id: 'chat-panel' });
    panel.innerHTML = `
      <div class="chat-panel-header">
        <div class="chat-panel-avatar">🤖</div>
        <div class="chat-panel-info">
          <div class="chat-panel-name">UCAR AI Assistant</div>
          <div class="chat-panel-status">Online — Ready to help</div>
        </div>
        <button class="chat-panel-close" onclick="AIAssistant.toggleChat()">✕</button>
      </div>
      <div class="chat-messages" id="chat-messages"></div>
      <div class="chat-suggestions" id="chat-suggestions"></div>
      <div class="chat-input-area">
        <input class="chat-input" id="chat-input" placeholder="Ask about any KPI, institution, or trend..." />
        <button class="chat-send" onclick="AIAssistant.sendMessage()">➤</button>
      </div>
    `;
    document.body.appendChild(panel);

    // Initial message
    addMessage('ai', 'Welcome! 👋 I\'m the UCAR AI Assistant. I can help you analyze data across all institutions, compare performance, predict trends, and provide recommendations.<br><br>Try asking me a question or click a suggestion below!');
    renderSuggestions();

    // Enter key
    setTimeout(() => {
      const input = Utils.$('#chat-input');
      if (input) input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });
    }, 100);
  }

  function renderSuggestions() {
    const container = Utils.$('#chat-suggestions');
    if (!container) return;
    const shuffled = suggestions.sort(() => Math.random() - 0.5).slice(0, 3);
    container.innerHTML = shuffled.map(s =>
      `<div class="chat-suggestion" onclick="AIAssistant.askSuggestion('${s.replace(/'/g, "\\'")}')">${s}</div>`
    ).join('');
  }

  function toggleChat() {
    isOpen = !isOpen;
    const panel = Utils.$('#chat-panel');
    if (panel) panel.classList.toggle('open', isOpen);
  }

  function addMessage(role, content) {
    messages.push({ role, content, time: new Date() });
    const container = Utils.$('#chat-messages');
    if (!container) return;

    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const msgEl = Utils.el('div', { className: `chat-msg ${role}` }, [
      Utils.el('div', {}, [
        Utils.el('div', { className: 'chat-msg-bubble', innerHTML: content }),
        Utils.el('div', { className: 'chat-msg-time', textContent: timeStr }),
      ])
    ]);
    container.appendChild(msgEl);
    container.scrollTop = container.scrollHeight;
  }

  function showTyping() {
    const container = Utils.$('#chat-messages');
    if (!container) return;
    const typing = Utils.el('div', { className: 'chat-msg ai', id: 'typing-indicator' }, [
      Utils.el('div', { className: 'chat-msg-bubble' }, [
        Utils.el('div', { className: 'typing-indicator' }, [
          Utils.el('div', { className: 'typing-dot' }),
          Utils.el('div', { className: 'typing-dot' }),
          Utils.el('div', { className: 'typing-dot' }),
        ])
      ])
    ]);
    container.appendChild(typing);
    container.scrollTop = container.scrollHeight;
  }

  function removeTyping() {
    const t = Utils.$('#typing-indicator');
    if (t) t.remove();
  }

  async function sendMessage() {
    const input = Utils.$('#chat-input');
    if (!input) return;
    const text = input.value.trim();
    if (!text) return;

    addMessage('user', text);
    input.value = '';
    showTyping();

    const user = Auth.getUser();
    const intent = classifyIntent(text);
    const entities = extractEntities(text);

    // 1. Out-of-database validation
    if (entities.kpis.length === 0 && entities.institutions.length === 0 && !entities.isGeneral && intent === 'query') {
      setTimeout(() => {
        removeTyping();
        addMessage('ai', 'I do not have the information required to answer your question.');
      }, 600);
      return;
    }

    // 2. Role-based access control validation
    if (user && user.role === 'institution_user') {
      const myInstId = user.institution;
      const myInst = DataEngine.getInstitution(myInstId);
      
      const askedOther = entities.institutions.some(i => i.id !== myInstId);
      if (askedOther || intent === 'ranking' || intent === 'comparison') {
        setTimeout(() => {
          removeTyping();
          addMessage('ai', `I do not have the information required to answer. You can only view information regarding ${myInst.name}.`);
        }, 600);
        return;
      }
    }

    // Context for backend RAG
    let backendText = text;
    if (user && user.role === 'institution_user') {
      const myInst = DataEngine.getInstitution(user.institution);
      backendText += ` (Context: I am strictly an administrator for ${myInst.name}. Only provide data for ${myInst.name}.)`;
    }

    try {
      // Attempt to contact the Flask RAG Bridge
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: backendText, sessionId: 'ucar-dashboard-session' })
      });
      
      if (!response.ok) throw new Error('Network response was not ok');
      
      const data = await response.json();
      removeTyping();
      
      if (data.response) {
        addMessage('ai', data.response);
      } else {
        throw new Error('No response content');
      }
      
    } catch (error) {
      // Fallback to local offline mock AI if Flask/n8n is not running
      console.warn('Flask RAG Bridge not available, using local fallback:', error);
      const delay = 600 + Math.random() * 800;
      setTimeout(() => {
        removeTyping();
        const response = generateResponse(text);
        addMessage('ai', response.html);
        renderSuggestions();
      }, delay);
    }
  }

  function askSuggestion(text) {
    const input = Utils.$('#chat-input');
    if (input) { input.value = text; sendMessage(); }
  }

  return { renderChatWidget, toggleChat, sendMessage, askSuggestion };
})();
