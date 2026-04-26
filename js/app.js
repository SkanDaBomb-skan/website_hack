// ============================================
// UCAR Control Tower — Main App Controller
// Multi-Tenant Architecture with Role-Based Access
// ============================================

// Auth Module
const Auth = (() => {
  let currentUser = null;

  function init() {
    // Populate institution dropdown
    const instSelect = document.getElementById('login-institution');
    if (instSelect) {
      instSelect.innerHTML = DataEngine.institutions.map(d =>
        `<option value="${d.id}">${d.name} — ${d.fullName}</option>`
      ).join('');
    }

    // Toggle institution selector based on role
    const roleSelect = document.getElementById('login-role');
    if (roleSelect) {
      roleSelect.addEventListener('change', (e) => {
        const group = document.getElementById('institution-select-group');
        group.style.display = e.target.value === 'institution_user' ? 'block' : 'none';
      });
    }

    // Auto-advance verification code boxes
    const verifyBoxes = document.querySelectorAll('.verify-box');
    verifyBoxes.forEach((box, i) => {
      box.addEventListener('input', (e) => {
        if (e.target.value && i < verifyBoxes.length - 1) {
          verifyBoxes[i + 1].focus();
        }
      });
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Backspace' && !e.target.value && i > 0) {
          verifyBoxes[i - 1].focus();
        } else if (e.key === 'Enter' && i === verifyBoxes.length - 1) {
          verifyCode();
        }
      });
    });
  }

  function login() {
    const role = document.getElementById('login-role').value;
    const instId = document.getElementById('login-institution')?.value;

    currentUser = {
      role,
      institution: role === 'institution_user' ? instId : null,
      name: role === 'ucar_admin' ? 'Dr. Aris Thorne' : DataEngine.getInstitution(instId)?.name + ' Admin',
      roleLabel: role === 'ucar_admin' ? 'UCAR Administrator' : 'Institution User',
    };

    // Hide login, show app
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('app').style.display = 'flex';

    App.init();
  }

  // Step 1: Email entered
  async function loginWithEmail() {
    const email = document.getElementById('login-email').value;
    if (!email) {
      alert("Please enter an email address.");
      return;
    }

    // Hide email step, show verification step
    document.getElementById('email-step').style.display = 'none';
    document.getElementById('verify-step').style.display = 'block';
    
    // Focus the first verification box
    const firstBox = document.querySelector('.verify-box');
    if (firstBox) firstBox.focus();
  }

  // Step 2: Code verified
  async function verifyCode() {
    // Gather code
    const code = Array.from(document.querySelectorAll('.verify-box')).map(b => b.value).join('');
    if (code.length < 6) {
      alert("Please enter the full 6-digit code.");
      return;
    }

    if (code !== '123456') {
      alert("Invalid verification code. Please try 123456.");
      return;
    }

    const email = document.getElementById('login-email').value;
    const btn = document.querySelector('#verify-step button');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Verifying...';
    btn.disabled = true;

    try {
      // Simulate network delay
      await new Promise(r => setTimeout(r, 600));

      let role = 'ucar_admin';
      let instId = null;
      let name = 'Dr. Aris Thorne';

      // Parse email for mock routing
      if (email.includes('@ucar.tn')) {
        role = 'ucar_admin';
      } else {
        // Mock logic: try to find institution by matching email domain
        const domain = email.split('@')[1]?.split('.')[0]?.toLowerCase();
        const inst = DataEngine.institutions.find(i => i.id === domain) || DataEngine.getInstitution('ept');
        
        role = 'institution_user';
        instId = inst.id;
        name = inst.name + ' Admin';
      }

      currentUser = {
        role,
        institution: instId,
        name,
        roleLabel: role === 'ucar_admin' ? 'UCAR Administrator' : 'Institution User',
      };

      // Hide login, show app
      document.getElementById('login-screen').style.display = 'none';
      document.getElementById('app').style.display = 'flex';

      App.init();

    } catch (e) {
      alert("Network error.");
      console.error(e);
    } finally {
      btn.innerHTML = originalText;
      btn.disabled = false;
    }
  }

  function getUser() { return currentUser; }
  function isAdmin() { return currentUser?.role === 'ucar_admin'; }

  // Auto-init when DOM loads, waiting for data to sync first
  document.addEventListener('DOMContentLoaded', async () => {
    // 1) Await the backend data load
    await DataEngine.loadState();
    // 2) Initialize the app authentication/shell
    Auth.init();
  });

  return { init, login, loginWithEmail, verifyCode, getUser, isAdmin };
})();

// App Module
const App = (() => {
  let currentView = 'dashboard';

  const views = {
    dashboard: { title: 'Dashboard', icon: 'dashboard', render: (c) => Dashboard.render(c) },
    institutions: { title: 'Institutions', icon: 'school', render: renderInstitutions },
    comparison: { title: 'Comparison', icon: 'compare_arrows', render: (c) => Comparison.render(c) },
    workflows: { title: 'Workflows', icon: 'account_tree', render: (c) => Workflow.render(c) },
    alerts: { title: 'Alerts', icon: 'notifications_active', render: (c) => Alerts.render(c) },
    reports: { title: 'Reports', icon: 'assessment', render: (c) => Reports.render(c) },
    events: { title: 'Events', icon: 'event', render: (c) => typeof Events !== 'undefined' ? Events.render(c) : c.innerHTML = '<div style="padding:40px;text-align:center;">Events module loading...</div>' },
    connections: { title: 'Connections', icon: 'hub', render: (c) => typeof Connections !== 'undefined' ? Connections.render(c) : c.innerHTML = '<div style="padding:40px;text-align:center;">Connections module loading...</div>' },
    news: { title: 'News', icon: 'newspaper', render: (c) => typeof News !== 'undefined' ? News.render(c) : c.innerHTML = '<div style="padding:40px;text-align:center;">News module loading...</div>' },
  };

  function init() {
    renderShell();
    AIAssistant.renderChatWidget();

    window.addEventListener('hashchange', () => {
      const hash = window.location.hash.slice(1) || 'dashboard';
      navigate(hash);
    });

    const initialRoute = window.location.hash.slice(1) || 'dashboard';
    navigate(initialRoute);

    document.addEventListener('click', (e) => {
      if (e.target.closest('.menu-toggle')) {
        Utils.$('.sidebar').classList.toggle('open');
      }
      if (window.innerWidth <= 1024 && !e.target.closest('.sidebar') && !e.target.closest('.menu-toggle')) {
        Utils.$('.sidebar')?.classList.remove('open');
      }
    });

    window.addEventListener('resize', Utils.debounce(() => {
      if (currentView === 'dashboard') navigate('dashboard');
    }, 500));
  }

  function renderShell() {
    const user = Auth.getUser();
    const isAdmin = Auth.isAdmin();
    const alertCount = DataEngine.getAlerts().filter(a => a.severity === 'critical').length;
    const app = Utils.$('#app');

    app.innerHTML = `
      <!-- Sidebar -->
      <aside class="sidebar" id="sidebar">
        <div class="sidebar-header">
          <div class="sidebar-logo">U</div>
          <div class="sidebar-brand">
            <div class="sidebar-brand-name">UCAR Control Tower</div>
            <div class="sidebar-brand-sub">Intelligent Platform</div>
          </div>
        </div>

        <nav class="sidebar-nav">
          <div class="nav-section">
            <div class="nav-section-label">Main</div>
            <div class="nav-item active" data-view="dashboard" onclick="App.navigate('dashboard')">
              <span class="nav-icon"><span class="material-symbols-outlined" style="font-size:20px">dashboard</span></span> Dashboard
            </div>
            ${isAdmin ? `
            <div class="nav-item" data-view="institutions" onclick="App.navigate('institutions')">
              <span class="nav-icon"><span class="material-symbols-outlined" style="font-size:20px">school</span></span> Institutions
            </div>
            <div class="nav-item" data-view="comparison" onclick="App.navigate('comparison')">
              <span class="nav-icon"><span class="material-symbols-outlined" style="font-size:20px">compare_arrows</span></span> Comparison
            </div>` : ''}
          </div>

          <div class="nav-section">
            <div class="nav-section-label">Operations</div>
            <div class="nav-item" data-view="workflows" onclick="App.navigate('workflows')">
              <span class="nav-icon"><span class="material-symbols-outlined" style="font-size:20px">account_tree</span></span> Workflows
              <span class="nav-badge">3</span>
            </div>
            <div class="nav-item" data-view="alerts" onclick="App.navigate('alerts')">
              <span class="nav-icon"><span class="material-symbols-outlined" style="font-size:20px">notifications_active</span></span> Alerts
              <span class="nav-badge">${alertCount}</span>
            </div>
            <div class="nav-item" data-view="reports" onclick="App.navigate('reports')">
              <span class="nav-icon"><span class="material-symbols-outlined" style="font-size:20px">assessment</span></span> Reports
            </div>
          </div>

          <div class="nav-section">
            <div class="nav-section-label">Ecosystem</div>
            <div class="nav-item" data-view="events" onclick="App.navigate('events')">
              <span class="nav-icon"><span class="material-symbols-outlined" style="font-size:20px">event</span></span> Events
            </div>
            <div class="nav-item" data-view="connections" onclick="App.navigate('connections')">
              <span class="nav-icon"><span class="material-symbols-outlined" style="font-size:20px">hub</span></span> Connections
            </div>
            <div class="nav-item" data-view="news" onclick="App.navigate('news')">
              <span class="nav-icon"><span class="material-symbols-outlined" style="font-size:20px">newspaper</span></span> News
            </div>
          </div>

          <div class="nav-section">
            <div class="nav-section-label">AI Tools</div>
            <div class="nav-item" onclick="AIAssistant.toggleChat()">
              <span class="nav-icon"><span class="material-symbols-outlined" style="font-size:20px">smart_toy</span></span> AI Assistant
              <span class="badge-status badge-purple" style="margin-left:auto;font-size:0.6rem">AI</span>
            </div>
          </div>
        </nav>

        <div class="sidebar-footer">
          <div class="sidebar-user" onclick="Auth.logout && Auth.logout()">
            <div class="sidebar-avatar">${(user?.name || 'AD').slice(0,2).toUpperCase()}</div>
            <div class="sidebar-user-info">
              <div class="sidebar-user-name">${user?.name || 'Admin'}</div>
              <div class="sidebar-user-role">${user?.roleLabel || 'Administrator'}</div>
            </div>
          </div>
        </div>
      </aside>

      <!-- Main Content -->
      <div class="main-wrapper">
        <header class="top-header">
          <div class="header-left">
            <button class="menu-toggle" aria-label="Toggle menu">☰</button>
            <div class="header-breadcrumb">
              UCAR / <span id="breadcrumb-current">Dashboard</span>
            </div>
          </div>
          <div class="header-right">
            <div class="header-search">
              <span class="material-symbols-outlined" style="font-size:18px;color:var(--text-muted)">search</span>
              <input type="text" placeholder="Search institutions, KPIs..." id="global-search" />
            </div>
            <button class="header-btn" title="Notifications" onclick="App.navigate('alerts')">
              <span class="material-symbols-outlined" style="font-size:18px">notifications</span>
              <span class="badge">${alertCount}</span>
            </button>
            <button class="header-btn" title="AI Assistant" onclick="AIAssistant.toggleChat()">
              <span class="material-symbols-outlined" style="font-size:18px">smart_toy</span>
            </button>
          </div>
        </header>

        <main class="content" id="main-content"></main>
      </div>
    `;

    // Global search
    setTimeout(() => {
      const search = Utils.$('#global-search');
      if (search) {
        search.addEventListener('input', Utils.debounce((e) => {
          const q = e.target.value.trim().toLowerCase();
          if (q.length >= 2) {
            const chatInput = Utils.$('#chat-input');
            if (chatInput) {
              chatInput.value = q;
              const panel = Utils.$('#chat-panel');
              if (panel && !panel.classList.contains('open')) AIAssistant.toggleChat();
              AIAssistant.sendMessage();
              search.value = '';
            }
          }
        }, 600));
      }
    }, 100);
  }

  function navigate(view) {
    if (!views[view]) view = 'dashboard';
    currentView = view;
    window.location.hash = view;

    Utils.$$('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.view === view);
    });

    const bc = Utils.$('#breadcrumb-current');
    if (bc) bc.textContent = views[view].title;

    const content = Utils.$('#main-content');
    if (content) {
      content.style.opacity = '0';
      content.style.transform = 'translateY(10px)';
      setTimeout(() => {
        views[view].render(content);
        content.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
        content.style.opacity = '1';
        content.style.transform = 'translateY(0)';
      }, 50);
    }
  }

  function renderInstitutions(container) {
    const data = DataEngine.institutions;
    container.innerHTML = `
      <div class="page-header">
        <div class="page-header-info">
          <h1><span class="material-symbols-outlined" style="font-size:28px;vertical-align:middle">school</span> Institutions</h1>
          <p>Manage and monitor all ${data.length} UCAR institutions</p>
        </div>
      </div>

      <div class="data-table-wrapper">
        <table class="data-table">
          <thead>
            <tr>
              <th>Institution</th>
              <th>Type</th>
              <th>Students</th>
              <th>Grad Rate</th>
              <th>Dropout</th>
              <th>Employability</th>
              <th>Budget</th>
              <th>ESG</th>
              <th>Health</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            ${data.map(d => {
              const statusClass = d.healthScore >= 70 ? 'badge-success' : d.healthScore >= 50 ? 'badge-warning' : 'badge-danger';
              const statusLabel = d.healthScore >= 70 ? 'Healthy' : d.healthScore >= 50 ? 'Fair' : 'At Risk';
              return `
                <tr style="cursor:pointer" onclick="Dashboard.showInstitution('${d.id}');App.navigate('dashboard')">
                  <td><strong style="color:var(--text-primary)">${d.name}</strong><br><span class="text-xs text-muted">${d.fullName}</span></td>
                  <td>${d.type}</td>
                  <td class="font-mono">${Utils.formatNumber(d.academic.students)}</td>
                  <td class="font-mono">${d.academic.graduationRate.toFixed(1)}%</td>
                  <td class="font-mono" style="color:${d.academic.dropoutRate > 12 ? 'var(--accent-rose)' : 'inherit'}">${d.academic.dropoutRate.toFixed(1)}%</td>
                  <td class="font-mono">${d.employment.employabilityRate.toFixed(1)}%</td>
                  <td class="font-mono">${Utils.formatCurrency(d.finance.budgetAllocated)}</td>
                  <td class="font-mono">${d.esg.esgScore.toFixed(1)}</td>
                  <td class="font-mono fw-600">${d.healthScore}</td>
                  <td><span class="badge-status ${statusClass}">${statusLabel}</span></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  return { init, navigate };
})();
