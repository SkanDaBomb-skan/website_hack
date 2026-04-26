// ============================================
// UCAR Control Tower — Utility Functions
// ============================================

const Utils = {
  // Format number with commas
  formatNumber(n) {
    if (n >= 1e9) return (n / 1e9).toFixed(1) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M';
    if (n >= 1e3) return (n / 1e3).toFixed(1) + 'K';
    return n.toLocaleString();
  },

  // Format currency (TND)
  formatCurrency(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(1) + 'M TND';
    if (n >= 1e3) return (n / 1e3).toFixed(0) + 'K TND';
    return n.toLocaleString() + ' TND';
  },

  // Format currency full
  formatCurrencyFull(n) {
    return new Intl.NumberFormat('fr-TN', { style: 'currency', currency: 'TND', maximumFractionDigits: 0 }).format(n);
  },

  // Format percentage
  formatPct(n) { return n.toFixed(1) + '%'; },

  // Random number in range
  rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },

  // Random float
  randF(min, max) { return Math.random() * (max - min) + min; },

  // Animate counter from 0 to target
  animateCounter(el, target, duration = 1500, prefix = '', suffix = '') {
    let start = 0;
    const startTime = performance.now();
    const isFloat = target % 1 !== 0;
    function tick(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = start + (target - start) * eased;
      el.textContent = prefix + (isFloat ? current.toFixed(1) : Math.floor(current).toLocaleString()) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  },

  // Debounce
  debounce(fn, ms) {
    let t;
    return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
  },

  // Get relative time string
  timeAgo(date) {
    const s = Math.floor((Date.now() - date) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return Math.floor(s / 60) + 'm ago';
    if (s < 86400) return Math.floor(s / 3600) + 'h ago';
    return Math.floor(s / 86400) + 'd ago';
  },

  // Generate month labels
  getMonthLabels(count = 12) {
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    const now = new Date();
    const result = [];
    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      result.push(months[d.getMonth()] + ' ' + d.getFullYear().toString().slice(2));
    }
    return result;
  },

  // Linear regression for prediction
  linearRegression(data) {
    const n = data.length;
    let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
    for (let i = 0; i < n; i++) {
      sumX += i; sumY += data[i]; sumXY += i * data[i]; sumX2 += i * i;
    }
    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
    const intercept = (sumY - slope * sumX) / n;
    return { slope, intercept, predict: (x) => slope * x + intercept };
  },

  // Detect anomalies (values > 2 std dev from mean)
  detectAnomalies(data) {
    const mean = data.reduce((a, b) => a + b, 0) / data.length;
    const std = Math.sqrt(data.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / data.length);
    return data.map((v, i) => ({ index: i, value: v, isAnomaly: Math.abs(v - mean) > 2 * std, deviation: (v - mean) / (std || 1) }));
  },

  // Generate unique ID
  uid() { return 'uid_' + Math.random().toString(36).substr(2, 9); },

  // Clamp value
  clamp(val, min, max) { return Math.min(Math.max(val, min), max); },

  // Lerp
  lerp(a, b, t) { return a + (b - a) * t; },

  // Create element helper
  el(tag, attrs = {}, children = []) {
    const e = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (k === 'className') e.className = v;
      else if (k === 'innerHTML') e.innerHTML = v;
      else if (k === 'textContent') e.textContent = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2).toLowerCase(), v);
      else if (k === 'style' && typeof v === 'object') Object.assign(e.style, v);
      else e.setAttribute(k, v);
    });
    children.forEach(c => {
      if (typeof c === 'string') e.appendChild(document.createTextNode(c));
      else if (c) e.appendChild(c);
    });
    return e;
  },

  // Safe query
  $(sel, ctx = document) { return ctx.querySelector(sel); },
  $$(sel, ctx = document) { return [...ctx.querySelectorAll(sel)]; },
};
