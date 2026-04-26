// ============================================
// UCAR Control Tower — Mock Data Engine
// Scalable Multi-Tenant Architecture (30+ Institutions)
// ============================================

const DataEngine = (() => {
  // All UCAR Institutions (30+)
  const institutions = [
    // Engineering Schools
    { id: 'enit', name: 'ENIT', fullName: "École Nationale d'Ingénieurs de Tunis", type: 'Engineering', color: '#1B365D' },
    { id: 'ensi', name: 'ENSI', fullName: "École Nationale des Sciences de l'Informatique", type: 'Computer Science', color: '#465F88' },
    { id: 'ensit', name: 'ENSIT', fullName: "École Nationale Supérieure d'Ingénieurs de Tunis", type: 'Engineering', color: '#06b6d4' },
    { id: 'enicarthage', name: 'ENICarthage', fullName: "École Nationale d'Ingénieurs de Carthage", type: 'Engineering', color: '#0d9488' },
    // Faculties
    { id: 'fsjegj', name: 'FSJEGJ', fullName: 'Faculté des Sciences Juridiques de Jendouba', type: 'Law', color: '#f59e0b' },
    { id: 'fsbjz', name: 'FSBJZ', fullName: 'Faculté des Sciences de Bizerte', type: 'Sciences', color: '#10b981' },
    { id: 'fstsbz', name: 'FSTSBZ', fullName: 'Faculté des Sciences de Tunis - El Manar', type: 'Sciences', color: '#34d399' },
    { id: 'fdsp', name: 'FDSP', fullName: 'Faculté de Droit et des Sciences Politiques de Tunis', type: 'Law', color: '#818cf8' },
    { id: 'fshs', name: 'FSHS', fullName: 'Faculté des Sciences Humaines et Sociales de Tunis', type: 'Humanities', color: '#a78bfa' },
    { id: 'fmdt', name: 'FMDT', fullName: 'Faculté de Médecine Dentaire de Monastir', type: 'Medicine', color: '#f43f5e' },
    // Higher Institutes
    { id: 'issat', name: 'ISSAT', fullName: "Institut Supérieur des Sciences Appliquées de Tebourba", type: 'Applied Sciences', color: '#ef4444' },
    { id: 'isbst', name: 'ISBST', fullName: 'Institut Supérieur de Biotechnologie de Sidi Thabet', type: 'Biotechnology', color: '#ec4899' },
    { id: 'issep', name: 'ISSEP', fullName: "Institut Supérieur du Sport et de l'Éducation Physique", type: 'Sports', color: '#14b8a6' },
    { id: 'iscae', name: 'ISCAE', fullName: 'Institut Supérieur de Comptabilité', type: 'Accounting', color: '#6366f1' },
    { id: 'ismai', name: 'ISMAI', fullName: 'Institut Supérieur de Mathématiques Appliquées', type: 'Mathematics', color: '#a855f7' },
    { id: 'islaib', name: 'ISLAIB', fullName: "Institut Supérieur des Langues Appliquées de Béja", type: 'Languages', color: '#f97316' },
    { id: 'isgt', name: 'ISGT', fullName: 'Institut Supérieur de Gestion de Tunis', type: 'Management', color: '#84cc16' },
    { id: 'isams', name: 'ISAMS', fullName: "Institut Supérieur des Arts et Métiers de Sfax", type: 'Arts', color: '#e879f9' },
    { id: 'isamm', name: 'ISAMM', fullName: "Institut Supérieur des Arts Multimédia de la Manouba", type: 'Multimedia', color: '#fb923c' },
    { id: 'islt', name: 'ISLT', fullName: "Institut Supérieur des Langues de Tunis", type: 'Languages', color: '#38bdf8' },
    // Business & Commerce
    { id: 'esct', name: 'ESCT', fullName: 'École Supérieure de Commerce de Tunis', type: 'Business', color: '#f97316' },
    { id: 'ihect', name: 'IHECT', fullName: "Institut des Hautes Études Commerciales de Tunis", type: 'Business', color: '#fbbf24' },
    // Preparatory
    { id: 'ipein', name: 'IPEIN', fullName: "Institut Préparatoire aux Études d'Ingénieurs de Nabeul", type: 'Preparatory', color: '#0ea5e9' },
    { id: 'ipeib', name: 'IPEIB', fullName: "Institut Préparatoire aux Études d'Ingénieurs de Bizerte", type: 'Preparatory', color: '#22d3ee' },
    { id: 'ipeis', name: 'IPEIS', fullName: "Institut Préparatoire aux Études d'Ingénieurs de Sfax", type: 'Preparatory', color: '#67e8f9' },
    // Technology
    { id: 'isett', name: 'ISETT', fullName: "Institut Supérieur des Études Technologiques de Tunis", type: 'Technology', color: '#4ade80' },
    { id: 'isetjd', name: 'ISETJD', fullName: "Institut Supérieur des Études Technologiques de Jendouba", type: 'Technology', color: '#86efac' },
    { id: 'isetbz', name: 'ISETBZ', fullName: "Institut Supérieur des Études Technologiques de Bizerte", type: 'Technology', color: '#a3e635' },
    // Additional
    { id: 'esstt', name: 'ESSTT', fullName: 'École Supérieure des Sciences et Techniques de Tunis', type: 'Sciences', color: '#2dd4bf' },
    { id: 'issbat', name: 'ISSBAT', fullName: "Institut Supérieur des Sciences Biologiques de Tunis", type: 'Biology', color: '#4f46e5' },
    { id: 'isbm', name: 'ISBM', fullName: 'Institut Supérieur de Biologie de la Marsa', type: 'Biology', color: '#7c3aed' },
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

  return { institutions: data, getGlobalKPIs, getInstitution, sortedBy, getAlerts, genTimeSeries };
})();
