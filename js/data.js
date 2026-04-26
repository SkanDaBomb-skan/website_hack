// ============================================
// UCAR Control Tower — Mock Data Engine
// Scalable Multi-Tenant Architecture (30+ Institutions)
// ============================================

const DataEngine = (() => {
  // All UCAR Institutions (30+)
  const institutions = [
    { id: 'ept', name: 'EPT', fullName: 'Polytechnic School of Tunisia', type: 'Engineering', color: '#1B365D' },
    { id: 'insat', name: 'INSAT', fullName: 'National Institute of Applied Science and Technology', type: 'Technology', color: '#465F88' },
    { id: 'enib', name: 'ENIB', fullName: 'National Engineering School of Bizerte', type: 'Engineering', color: '#06b6d4' },
    { id: 'enstab', name: 'ENSTAB', fullName: 'National School of Sciences and Technologies of Borj Cedria', type: 'Technology', color: '#0d9488' },
    { id: 'supcom', name: 'SUP’COM', fullName: 'Higher School of Communications of Tunis', type: 'Communications', color: '#f59e0b' },
    { id: 'essai', name: 'ESSAI', fullName: 'Higher School of Statistics and Information Analysis', type: 'Statistics', color: '#10b981' },
    { id: 'iheccarthage', name: 'IHEC Carthage', fullName: 'Institute of Higher Commercial Studies of Carthage', type: 'Business', color: '#34d399' },
    { id: 'cbs', name: 'CBS', fullName: 'Carthage Business School', type: 'Business', color: '#818cf8' },
    { id: 'ipest', name: 'IPEST', fullName: 'Preparatory Institute for Scientific and Technical Studies', type: 'Preparatory', color: '#a78bfa' },
    { id: 'ipein', name: 'IPEIN', fullName: 'Preparatory Engineering Institute of Nabeul', type: 'Preparatory', color: '#f43f5e' },
    { id: 'ipeib', name: 'IPEIB', fullName: 'Preparatory Engineering Institute of Bizerte', type: 'Preparatory', color: '#ef4444' },
    { id: 'fsjpst', name: 'FSJPST', fullName: 'Faculty of Legal, Political and Social Sciences of Tunis', type: 'Law', color: '#ec4899' },
    { id: 'fsb', name: 'FSB', fullName: 'Faculty of Sciences of Bizerte', type: 'Sciences', color: '#14b8a6' },
    { id: 'fsegn', name: 'FSEGN', fullName: 'Faculty of Economic Sciences and Management of Nabeul', type: 'Economics', color: '#6366f1' },
    { id: 'enau', name: 'ENAU', fullName: 'National School of Architecture and Urbanism', type: 'Architecture', color: '#a855f7' },
    { id: 'isban', name: 'ISBAN', fullName: 'Higher Institute of Fine Arts of Nabeul', type: 'Arts', color: '#f97316' },
    { id: 'isamm', name: 'ISAMM', fullName: 'Higher Institute of Audiovisual and Cinema', type: 'Multimedia', color: '#84cc16' },
    { id: 'islt', name: 'ISLT', fullName: 'Higher Institute of Languages of Tunis', type: 'Languages', color: '#e879f9' },
    { id: 'islan', name: 'ISLAN', fullName: 'Higher Institute of Applied Languages and Computer Science of Nabeul', type: 'Computer Science', color: '#fb923c' },
    { id: 'isteub', name: 'ISTEUB', fullName: 'Higher Institute of Environment Urbanism and Building Technologies', type: 'Environment', color: '#38bdf8' },
    { id: 'isste', name: 'ISSTE', fullName: 'Higher Institute of Sciences and Technology of Environment', type: 'Environment', color: '#f97316' },
    { id: 'issatmateur', name: 'ISSAT Mateur', fullName: 'Higher Institute of Applied Sciences and Technology of Mateur', type: 'Applied Sciences', color: '#fbbf24' },
    { id: 'inat', name: 'INAT', fullName: 'National Agronomic Institute of Tunisia', type: 'Agronomics', color: '#0ea5e9' },
    { id: 'isi', name: 'ISI', fullName: 'Higher Institute of Computer Science', type: 'Computer Science', color: '#22d3ee' },
    { id: 'isam', name: 'ISAM', fullName: 'Higher Institute of Multimedia Arts of Manouba', type: 'Multimedia', color: '#67e8f9' },
    { id: 'isgbizerte', name: 'ISG Bizerte', fullName: 'Higher Institute of Management of Bizerte', type: 'Management', color: '#4ade80' },
    { id: 'isgnabeul', name: 'ISG Nabeul', fullName: 'Higher Institute of Business Administration of Nabeul', type: 'Management', color: '#86efac' },
  ];

  // Seed-based pseudo-random for consistency
  function seededRand(seed) {
    let s = seed;
    return () => { s = (s * 16807 + 0) % 2147483647; return (s - 1) / 2147483646; };
  }

  // Generate time series data
  function genTimeSeries(base, volatility, trend, months, seed) {
    const rng = seededRand(seed);
    const data = [];
    let val = base;
    for (let i = 0; i < months; i++) {
      val = val + trend + (rng() - 0.5) * volatility;
      val = Math.max(val * 0.3, val);
      data.push(Math.round(val * 10) / 10);
    }
    return data;
  }

  // Generate comprehensive data for each institution
  function generateInstitutionData(inst, idx) {
    const seed = (idx + 1) * 1337;
    const rng = seededRand(seed);
    const r = () => rng();

    const studentBase = Math.floor(800 + r() * 4200);
    const facultyBase = Math.floor(40 + r() * 160);

    return {
      ...inst,
      // 🎓 Academic
      academic: {
        students: studentBase,
        graduationRate: 65 + r() * 30,
        dropoutRate: 3 + r() * 15,
        passRate: 60 + r() * 35,
        attendanceRate: 75 + r() * 20,
        programs: Math.floor(5 + r() * 25),
        facultyStudentRatio: Math.round(studentBase / facultyBase),
        studentsTrend: genTimeSeries(studentBase, studentBase * 0.02, studentBase * 0.005, 12, seed + 1),
        graduationTrend: genTimeSeries(65 + r() * 30, 2, 0.3, 12, seed + 2),
        dropoutTrend: genTimeSeries(3 + r() * 15, 1, -0.1, 12, seed + 3),
      },
      // 💼 Employment
      employment: {
        employabilityRate: 55 + r() * 40,
        avgTimeToEmployment: Math.floor(3 + r() * 18), // months
        nationalPartnerships: Math.floor(2 + r() * 20),
        internationalPartnerships: Math.floor(r() * 15),
        internshipRate: 40 + r() * 55,
      },
      // 💰 Finance
      finance: {
        budgetAllocated: Math.floor(1500000 + r() * 8500000),
        budgetSpent: 0, // calculated below
        revenue: Math.floor(500000 + r() * 3000000),
        costPerStudent: Math.floor(2000 + r() * 5000),
        executionRate: 60 + r() * 35,
        budgetTrend: genTimeSeries(1500000 + r() * 8500000, 200000, 50000, 12, seed + 4),
        spendingTrend: genTimeSeries(1200000 + r() * 6000000, 150000, 40000, 12, seed + 5),
      },
      // 👥 Human Resources
      hr: {
        faculty: facultyBase,
        adminStaff: Math.floor(20 + r() * 80),
        phdPercent: 40 + r() * 55,
        vacancies: Math.floor(r() * 12),
        avgTenure: 5 + r() * 15,
        absenteeismRate: 2 + r() * 8,
        trainingCompleted: Math.floor(5 + r() * 40),
        teachingLoad: 10 + r() * 14, // hours/week
        teamStability: 70 + r() * 25,
      },
      // 🔬 Research
      research: {
        publications: Math.floor(10 + r() * 190),
        patents: Math.floor(r() * 8),
        fundedProjects: Math.floor(2 + r() * 28),
        intlCollabs: Math.floor(1 + r() * 20),
        fundingSecured: Math.floor(50000 + r() * 500000),
        activeProjects: Math.floor(3 + r() * 20),
        pubTrend: genTimeSeries(10 + r() * 190, 5, 1, 12, seed + 6),
      },
      // 🌱 ESG / CSR
      esg: {
        energyConsumption: Math.floor(50000 + r() * 200000),
        carbonFootprint: Math.floor(20 + r() * 150), // tons CO2
        wasteRecycling: 10 + r() * 60,
        digitalAdoption: 30 + r() * 65,
        sustainableMobility: 15 + r() * 50,
        accessibility: 40 + r() * 55,
        genderRatio: 35 + r() * 30,
        esgScore: 40 + r() * 55,
        esgTrend: genTimeSeries(40 + r() * 55, 3, 0.5, 12, seed + 7),
      },
      // 🏗 Infrastructure
      infrastructure: {
        classroomOccupancy: 50 + r() * 45,
        equipmentAvailability: 60 + r() * 35,
        itInfraScore: 40 + r() * 55,
        ongoingWorks: Math.floor(r() * 5),
        totalRooms: Math.floor(20 + r() * 80),
      },
      // 🤝 Partnerships
      partnerships: {
        activeAgreements: Math.floor(5 + r() * 40),
        studentMobility: Math.floor(5 + r() * 60),
        internationalProjects: Math.floor(r() * 12),
        academicNetworks: Math.floor(2 + r() * 10),
      },
    };
  }

  // Build the full dataset
  const data = institutions.map((inst, i) => {
    const d = generateInstitutionData(inst, i);
    d.finance.budgetSpent = Math.floor(d.finance.budgetAllocated * (0.6 + Math.random() * 0.35));
    d.healthScore = Math.round(
      (d.academic.graduationRate * 0.20 +
        d.academic.passRate * 0.15 +
        (100 - d.academic.dropoutRate) * 0.10 +
        d.hr.phdPercent * 0.08 +
        d.esg.esgScore * 0.12 +
        d.employment.employabilityRate * 0.15 +
        (d.finance.budgetSpent / d.finance.budgetAllocated * 100) * 0.10 +
        d.infrastructure.classroomOccupancy * 0.05 +
        Math.min(d.research.publications / 2, 100) * 0.05) * 10
    ) / 10;
    return d;
  });

  // Aggregate KPIs
  function getGlobalKPIs() {
    const n = data.length;
    const totalStudents = data.reduce((s, d) => s + d.academic.students, 0);
    const avgGradRate = data.reduce((s, d) => s + d.academic.graduationRate, 0) / n;
    const avgDropout = data.reduce((s, d) => s + d.academic.dropoutRate, 0) / n;
    const totalBudget = data.reduce((s, d) => s + d.finance.budgetAllocated, 0);
    const totalSpent = data.reduce((s, d) => s + d.finance.budgetSpent, 0);
    const totalFaculty = data.reduce((s, d) => s + d.hr.faculty, 0);
    const totalPubs = data.reduce((s, d) => s + d.research.publications, 0);
    const avgESG = data.reduce((s, d) => s + d.esg.esgScore, 0) / n;
    const avgHealth = data.reduce((s, d) => s + d.healthScore, 0) / n;
    const avgEmployability = data.reduce((s, d) => s + d.employment.employabilityRate, 0) / n;
    const totalPartnerships = data.reduce((s, d) => s + d.partnerships.activeAgreements, 0);
    return { totalStudents, avgGradRate, avgDropout, totalBudget, totalSpent, totalFaculty, totalPubs, avgESG, avgHealth, avgEmployability, totalPartnerships };
  }

  // --- NEW MOCK DATA: Events, Connections, News ---
  const mockEvents = [
    { id: 'e1', title: 'AI in Healthcare Symposium', date: new Date(Date.now() + 86400000 * 5).toISOString(), status: 'upcoming', location: 'FMT Campus', description: 'Exploring the future of diagnostic AI.', institutions: ['fmt', 'insat'], roleTarget: 'Researcher' },
    { id: 'e2', title: 'Student Hackathon 2026', date: new Date(Date.now() + 86400000 * 12).toISOString(), status: 'upcoming', location: 'INSAT Hub', description: '48-hour coding challenge focused on smart cities.', institutions: ['insat', 'enau'], roleTarget: 'Student' },
    { id: 'e3', title: 'Industry Partnership Summit', date: new Date(Date.now() + 86400000 * 20).toISOString(), status: 'upcoming', location: 'UCAR Main Hall', description: 'Connecting academic research with industry needs.', institutions: ['ept', 'supcom'], roleTarget: 'Partner' },
    { id: 'e4', title: 'Green Tech Workshop', date: new Date(Date.now() - 86400000 * 3).toISOString(), status: 'completed', location: 'ISA Chott Meriem', description: 'Sustainable agriculture AI models.', institutions: ['isa', 'ensi'], roleTarget: 'Student' },
    { id: 'e5', title: 'National PhD Forum', date: new Date(Date.now() - 86400000 * 15).toISOString(), status: 'completed', location: 'FST Auditorium', description: 'Showcase of doctoral research across UCAR.', institutions: ['fst', 'enit'], roleTarget: 'Researcher' }
  ];

  const mockConnections = [
    { id: 'c1', instA: 'insat', instB: 'ept', type: 'research', strength: 85, projects: 12, label: 'Strong' },
    { id: 'c2', instA: 'fmt', instB: 'fst', type: 'academic', strength: 75, projects: 8, label: 'Strong' },
    { id: 'c3', instA: 'supcom', instB: 'ensi', type: 'innovation', strength: 92, projects: 15, label: 'Strong' },
    { id: 'c4', instA: 'enau', instB: 'isg', type: 'research', strength: 55, projects: 4, label: 'Active' },
    { id: 'c5', instA: 'isb', instB: 'ipein', type: 'academic', strength: 45, projects: 2, label: 'Active' },
    { id: 'c6', instA: 'fst', instB: 'insat', type: 'innovation', strength: 30, projects: 1, label: 'Emerging' }
  ];

  const mockNews = [
    { id: 'n1', title: 'UCAR Receives $5M AI Grant', date: new Date(Date.now() - 86400000 * 2).toISOString(), category: 'Funding', summary: 'The government has awarded a major grant to boost AI infrastructure.', source: 'UCAR Press' },
    { id: 'n2', title: 'New Joint Degree in Data Science', date: new Date(Date.now() - 86400000 * 5).toISOString(), category: 'Academics', summary: 'INSAT and FST launch a new collaborative master program.', source: 'Academic Board' },
    { id: 'n3', title: 'Breakthrough in Solar Cell Research', date: new Date(Date.now() - 86400000 * 8).toISOString(), category: 'Research', summary: 'EPT researchers publish groundbreaking findings in Nature.', source: 'Science Today' },
    { id: 'n4', title: 'Campus Sustainability Initiative Reaches Goal', date: new Date(Date.now() - 86400000 * 12).toISOString(), category: 'ESG', summary: 'Solar panels installed across 5 major campuses.', source: 'UCAR Newsletter' }
  ];

  function getEvents() { return mockEvents; }
  function getConnections() { return mockConnections; }
  function getNews() { return mockNews; }

  // Get institution by ID
  function getInstitution(id) { return data.find(d => d.id === id); }

  // Get sorted by KPI
  function sortedBy(kpi, asc = false) {
    const getVal = (d) => {
      const map = {
        students: d.academic.students,
        graduationRate: d.academic.graduationRate,
        dropoutRate: d.academic.dropoutRate,
        passRate: d.academic.passRate,
        attendanceRate: d.academic.attendanceRate,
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
    };
    return [...data].sort((a, b) => asc ? getVal(a) - getVal(b) : getVal(b) - getVal(a));
  }

  // Get alerts
  function getAlerts() {
    const alerts = [];
    data.forEach(d => {
      if (d.academic.dropoutRate > 12)
        alerts.push({ severity: 'critical', institution: d.name, title: `High dropout rate: ${d.academic.dropoutRate.toFixed(1)}%`, desc: `${d.fullName} exceeds the 12% threshold`, category: 'Academic', time: Date.now() - Math.random() * 3600000 });
      if (d.finance.budgetSpent / d.finance.budgetAllocated > 0.9)
        alerts.push({ severity: 'warning', institution: d.name, title: `Budget utilization at ${(d.finance.budgetSpent / d.finance.budgetAllocated * 100).toFixed(0)}%`, desc: `${d.fullName} approaching budget limit`, category: 'Financial', time: Date.now() - Math.random() * 7200000 });
      if (d.esg.esgScore < 50)
        alerts.push({ severity: 'info', institution: d.name, title: `Low ESG score: ${d.esg.esgScore.toFixed(1)}`, desc: `${d.fullName} below target ESG performance`, category: 'ESG', time: Date.now() - Math.random() * 14400000 });
      if (d.hr.vacancies > 8)
        alerts.push({ severity: 'warning', institution: d.name, title: `${d.hr.vacancies} faculty vacancies`, desc: `${d.fullName} has significant staffing gaps`, category: 'HR', time: Date.now() - Math.random() * 10800000 });
      if (d.employment.employabilityRate < 60)
        alerts.push({ severity: 'warning', institution: d.name, title: `Low employability: ${d.employment.employabilityRate.toFixed(1)}%`, desc: `${d.fullName} graduates face employment challenges`, category: 'Employment', time: Date.now() - Math.random() * 7200000 });
      if (d.infrastructure.classroomOccupancy > 90)
        alerts.push({ severity: 'warning', institution: d.name, title: `Overcrowded classrooms: ${d.infrastructure.classroomOccupancy.toFixed(0)}%`, desc: `${d.fullName} needs additional capacity`, category: 'Infrastructure', time: Date.now() - Math.random() * 10800000 });
    });
    return alerts.sort((a, b) => {
      const sev = { critical: 0, warning: 1, info: 2 };
      return sev[a.severity] - sev[b.severity];
    });
  }

  // --- PERSISTENCE (Backend-first, localStorage fallback) ---
  const API_BASE = window.location.origin.includes('localhost') || window.location.origin.includes('127.0.0.1') 
    ? window.location.origin 
    : 'http://localhost:8000'; // Default to localhost:8000 if opened via file://

  function saveState() {
    const payload = { institutions: data };
    
    // 1) Fallback to localStorage
    try {
      localStorage.setItem('ucar_state', JSON.stringify(payload));
      console.log('[DataEngine] State saved to localStorage');
    } catch (e) { console.warn("Save failed", e); }

    // 2) Push to backend (databa.json)
    fetch(API_BASE + '/api/state', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
    .then(r => r.json())
    .then(res => {
      if (res.success) console.log('[DataEngine] State saved to databa.json');
      else console.warn('[DataEngine] Backend save failed:', res.error);
    })
    .catch(err => {
      console.warn('[DataEngine] Backend unreachable for save:', err);
    });
  }

  async function loadState() {
    // Try backend first
    try {
      const resp = await fetch(API_BASE + '/api/state');
      if (resp.ok) {
        const state = await resp.json();
        if (state && state.institutions && state.institutions.length > 0) {
          data.length = 0;
          data.push(...state.institutions);
          console.log('[DataEngine] State loaded from databa.json (' + data.length + ' institutions)');
          return true;
        }
      }
    } catch (e) {
      console.warn('[DataEngine] Backend unreachable, trying localStorage...', e);
    }

    // Fallback to localStorage
    try {
      const raw = localStorage.getItem('ucar_state');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.institutions && parsed.institutions.length > 0) {
          data.length = 0;
          data.push(...parsed.institutions);
          console.log('[DataEngine] Restored saved state from localStorage (' + data.length + ' institutions)');
          return true;
        }
      }
    } catch (e) { console.warn("Load failed", e); }
    return false;
  }

  function clearState() {
    localStorage.removeItem('ucar_state');
    console.log('[DataEngine] Saved state cleared');
  }

  function updateBudget(instId, newBudget) {
    const inst = getInstitution(instId);
    if (inst && !isNaN(newBudget)) {
      inst.finance.budgetAllocated = parseFloat(newBudget);
      saveState();
    }
  }

  return { 
    institutions: data, 
    getGlobalKPIs, 
    getInstitution, 
    sortedBy, 
    getAlerts, 
    genTimeSeries,
    saveState,
    loadState,
    clearState,
    updateBudget,
    getEvents,
    getConnections,
    getNews
  };
})();
