// ============================================
// UCAR Control Tower — Chart Rendering Engine
// ============================================

const Charts = (() => {
  const colors = {
    blue: '#3b82f6', purple: '#8b5cf6', emerald: '#10b981',
    amber: '#f59e0b', rose: '#ef4444', cyan: '#06b6d4',
    pink: '#ec4899', orange: '#f97316', indigo: '#6366f1',
    teal: '#14b8a6', lime: '#84cc16', sky: '#0ea5e9'
  };
  const palette = Object.values(colors);

  function getCtx(canvas, w, h) {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);
    return ctx;
  }

  function drawLine(ctx, points, color, width = 2, dash = []) {
    ctx.beginPath();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.setLineDash(dash);
    points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawAreaUnder(ctx, points, color, h) {
    ctx.beginPath();
    ctx.moveTo(points[0].x, h);
    points.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(points[points.length - 1].x, h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, color.replace(')', ',0.2)').replace('rgb', 'rgba'));
    grad.addColorStop(1, color.replace(')', ',0.01)').replace('rgb', 'rgba'));
    ctx.fillStyle = grad;
    ctx.fill();
  }

  // Sparkline
  function sparkline(canvas, data, color = colors.blue) {
    const w = canvas.parentElement.clientWidth || 200;
    const h = 32;
    const ctx = getCtx(canvas, w, h);
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const pad = 2;
    const points = data.map((v, i) => ({
      x: pad + (i / (data.length - 1)) * (w - pad * 2),
      y: pad + (1 - (v - min) / range) * (h - pad * 2)
    }));
    drawAreaUnder(ctx, points, color, h);
    drawLine(ctx, points, color, 1.5);
    // End dot
    const last = points[points.length - 1];
    ctx.beginPath();
    ctx.arc(last.x, last.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  // Line Chart
  function lineChart(canvas, datasets, labels, options = {}) {
    const container = canvas.parentElement;
    const w = container.clientWidth || 600;
    const h = options.height || 280;
    const ctx = getCtx(canvas, w, h);
    const pad = { top: 20, right: 20, bottom: 40, left: 55 };
    const chartW = w - pad.left - pad.right;
    const chartH = h - pad.top - pad.bottom;

    // Find global min/max
    let allVals = [];
    datasets.forEach(ds => allVals.push(...ds.data));
    let min = Math.min(...allVals);
    let max = Math.max(...allVals);
    const range = max - min || 1;
    min -= range * 0.05;
    max += range * 0.05;

    // Grid lines
    const gridLines = 5;
    ctx.font = '11px Inter';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';
    for (let i = 0; i <= gridLines; i++) {
      const y = pad.top + (i / gridLines) * chartH;
      const val = max - (i / gridLines) * (max - min);
      ctx.fillText(Utils.formatNumber(Math.round(val)), pad.left - 8, y + 4);
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(0,0,0,0.05)';
      ctx.lineWidth = 1;
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
    }

    // X labels
    ctx.textAlign = 'center';
    const step = Math.ceil(labels.length / 8);
    labels.forEach((label, i) => {
      if (i % step === 0) {
        const x = pad.left + (i / (labels.length - 1)) * chartW;
        ctx.fillText(label, x, h - pad.bottom + 20);
      }
    });

    // Draw datasets
    datasets.forEach((ds, di) => {
      const c = ds.color || palette[di % palette.length];
      const points = ds.data.map((v, i) => ({
        x: pad.left + (i / (ds.data.length - 1)) * chartW,
        y: pad.top + (1 - (v - min) / (max - min)) * chartH
      }));
      if (ds.area !== false) drawAreaUnder(ctx, points, c, pad.top + chartH);
      drawLine(ctx, points, c, 2);
      // Points
      points.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = c;
        ctx.fill();
      });
    });
  }

  // Bar Chart
  function barChart(canvas, data, labels, options = {}) {
    const container = canvas.parentElement;
    const w = container.clientWidth || 600;
    const h = options.height || 280;
    const ctx = getCtx(canvas, w, h);
    const pad = { top: 20, right: 20, bottom: 50, left: 55 };
    const chartW = w - pad.left - pad.right;
    const chartH = h - pad.top - pad.bottom;
    const max = Math.max(...data) * 1.1 || 1;

    // Grid
    const gridLines = 5;
    ctx.font = '11px Inter';
    ctx.fillStyle = '#64748b';
    ctx.textAlign = 'right';
    for (let i = 0; i <= gridLines; i++) {
      const y = pad.top + (i / gridLines) * chartH;
      const val = max - (i / gridLines) * max;
      ctx.fillText(Utils.formatNumber(Math.round(val)), pad.left - 8, y + 4);
      ctx.beginPath();
      ctx.strokeStyle = 'rgba(0,0,0,0.05)';
      ctx.moveTo(pad.left, y);
      ctx.lineTo(w - pad.right, y);
      ctx.stroke();
    }

    // Bars
    const barW = Math.min(chartW / data.length * 0.6, 40);
    const gap = chartW / data.length;
    const barColors = options.colors || palette;

    data.forEach((v, i) => {
      const x = pad.left + gap * i + (gap - barW) / 2;
      const barH = (v / max) * chartH;
      const y = pad.top + chartH - barH;
      const color = barColors[i % barColors.length];

      // Bar with gradient
      const grad = ctx.createLinearGradient(x, y, x, pad.top + chartH);
      grad.addColorStop(0, color);
      grad.addColorStop(1, color + '44');
      ctx.fillStyle = grad;
      ctx.beginPath();
      const r = 3;
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + barW - r, y);
      ctx.quadraticCurveTo(x + barW, y, x + barW, y + r);
      ctx.lineTo(x + barW, pad.top + chartH);
      ctx.lineTo(x, pad.top + chartH);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.fill();

      // Label
      ctx.save();
      ctx.translate(pad.left + gap * i + gap / 2, h - pad.bottom + 14);
      ctx.rotate(-0.4);
      ctx.font = '10px Inter';
      ctx.fillStyle = '#64748b';
      ctx.textAlign = 'right';
      ctx.fillText(labels[i] || '', 0, 0);
      ctx.restore();
    });
  }

  // Donut Chart
  function donutChart(canvas, segments, options = {}) {
    const size = options.size || 200;
    const ctx = getCtx(canvas, size, size);
    const cx = size / 2, cy = size / 2;
    const outerR = size / 2 - 10;
    const innerR = outerR * 0.65;
    const total = segments.reduce((s, seg) => s + seg.value, 0);
    let startAngle = -Math.PI / 2;

    segments.forEach((seg, i) => {
      const sliceAngle = (seg.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, outerR, startAngle, startAngle + sliceAngle);
      ctx.arc(cx, cy, innerR, startAngle + sliceAngle, startAngle, true);
      ctx.closePath();
      ctx.fillStyle = seg.color || palette[i];
      ctx.fill();
      startAngle += sliceAngle;
    });

    // Center text
    if (options.centerText) {
      ctx.font = 'bold 24px Inter';
      ctx.fillStyle = '#0f172a';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(options.centerText, cx, cy - 6);
      if (options.centerSub) {
        ctx.font = '11px Inter';
        ctx.fillStyle = '#64748b';
        ctx.fillText(options.centerSub, cx, cy + 14);
      }
    }
  }

  // Radar Chart
  function radarChart(canvas, datasets, labels, options = {}) {
    const size = options.size || 260;
    const ctx = getCtx(canvas, size, size);
    const cx = size / 2, cy = size / 2;
    const r = size / 2 - 30;
    const n = labels.length;
    const angleStep = (Math.PI * 2) / n;

    // Grid circles
    for (let ring = 1; ring <= 4; ring++) {
      const rr = (ring / 4) * r;
      ctx.beginPath();
      for (let i = 0; i <= n; i++) {
        const angle = i * angleStep - Math.PI / 2;
        const x = cx + Math.cos(angle) * rr;
        const y = cy + Math.sin(angle) * rr;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(0,0,0,0.05)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Axes & Labels
    ctx.font = '10px Inter';
    ctx.fillStyle = '#94a3b8';
    ctx.textAlign = 'center';
    for (let i = 0; i < n; i++) {
      const angle = i * angleStep - Math.PI / 2;
      const x = cx + Math.cos(angle) * r;
      const y = cy + Math.sin(angle) * r;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(0,0,0,0.05)';
      ctx.stroke();
      const lx = cx + Math.cos(angle) * (r + 16);
      const ly = cy + Math.sin(angle) * (r + 16);
      ctx.fillText(labels[i], lx, ly + 4);
    }

    // Datasets
    datasets.forEach((ds, di) => {
      const c = ds.color || palette[di];
      ctx.beginPath();
      ds.data.forEach((v, i) => {
        const val = (v / 100) * r;
        const angle = i * angleStep - Math.PI / 2;
        const x = cx + Math.cos(angle) * val;
        const y = cy + Math.sin(angle) * val;
        i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = c + '22';
      ctx.fill();
      ctx.strokeStyle = c;
      ctx.lineWidth = 2;
      ctx.stroke();

      // Points
      ds.data.forEach((v, i) => {
        const val = (v / 100) * r;
        const angle = i * angleStep - Math.PI / 2;
        const x = cx + Math.cos(angle) * val;
        const y = cy + Math.sin(angle) * val;
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, Math.PI * 2);
        ctx.fillStyle = c;
        ctx.fill();
      });
    });
  }

  // Gauge Chart
  function gaugeChart(canvas, value, max = 100, color = colors.blue, label = '') {
    const size = 140;
    const ctx = getCtx(canvas, size, size * 0.7);
    const cx = size / 2, cy = size * 0.6;
    const r = size / 2 - 15;
    const startAngle = Math.PI;
    const endAngle = 2 * Math.PI;
    const pct = Math.min(value / max, 1);

    // Background arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAngle, endAngle);
    ctx.strokeStyle = 'rgba(0,0,0,0.05)';
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Value arc
    ctx.beginPath();
    ctx.arc(cx, cy, r, startAngle, startAngle + pct * Math.PI);
    ctx.strokeStyle = color;
    ctx.lineWidth = 12;
    ctx.lineCap = 'round';
    ctx.stroke();

    // Value text
    ctx.font = 'bold 20px Inter';
    ctx.fillStyle = '#0f172a';
    ctx.textAlign = 'center';
    ctx.fillText(Math.round(value), cx, cy - 2);
    ctx.font = '10px Inter';
    ctx.fillStyle = '#64748b';
    ctx.fillText(label, cx, cy + 14);
  }

  return { sparkline, lineChart, barChart, donutChart, radarChart, gaugeChart, colors, palette };
})();
