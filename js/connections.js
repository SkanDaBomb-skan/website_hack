// ============================================
// Connections View Module
// ============================================

const Connections = (() => {
  function render(container) {
    const connections = DataEngine.getConnections();

    // Map strengths to styles
    const getStrengthBadge = (score) => {
      if (score >= 70) return `<span style="background: rgba(16, 185, 129, 0.1); color: #10b981; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 700;">Strong · ${score}</span>`;
      if (score >= 40) return `<span style="background: rgba(245, 158, 11, 0.1); color: #f59e0b; padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 700;">Active · ${score}</span>`;
      return `<span style="background: var(--bg-tertiary); color: var(--text-secondary); padding: 2px 8px; border-radius: 12px; font-size: 11px; font-weight: 700;">Emerging · ${score}</span>`;
    };

    container.innerHTML = `
      <div class="fade-in" style="max-width: 1200px; margin: 0 auto;">
        <header style="margin-bottom: var(--sp-6);">
          <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary);">Connections</div>
          <h1 style="font-size: 32px; font-weight: 700; color: var(--text-primary); margin-top: 8px;">The Network</h1>
          <p style="color: var(--text-secondary); margin-top: 8px; max-width: 600px;">
            Explore institutional partnerships. View active research, academic, and innovation collaborations along with their strength scores.
          </p>
        </header>

        <div style="display: grid; grid-template-columns: 1fr; gap: 24px; margin-top: 24px;">
          <!-- Graph View -->
          <div class="card" style="overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px;">
            <h3 style="align-self: flex-start; margin-bottom: 16px; font-size: 16px; font-weight: 600; color: var(--text-primary);">Network Visualization</h3>
            ${(function renderGraph() {
              const size = 560;
              const r = 220;
              const cx = size / 2;
              const cy = size / 2;
              
              // Get unique institutions involved in connections
              const instIds = [...new Set([...connections.map(c => c.instA), ...connections.map(c => c.instB)])];
              const insts = instIds.map(id => DataEngine.getInstitution(id) || { id, name: id.toUpperCase(), short_name: id.toUpperCase() });
              
              const positions = new Map();
              insts.forEach((inst, i) => {
                const angle = (i / insts.length) * Math.PI * 2 - Math.PI / 2;
                positions.set(inst.id, { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r, angle });
              });

              let linesHtml = '';
              connections.forEach(c => {
                const a = positions.get(c.instA);
                const b = positions.get(c.instB);
                if (!a || !b) return;
                
                const isStrong = c.strength >= 70;
                const isActive = c.strength >= 40;
                const stroke = isStrong ? '#10b981' : isActive ? '#f59e0b' : 'var(--border-primary)';
                const width = isStrong ? 3 : isActive ? 2 : 1.2;
                
                linesHtml += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${stroke}" stroke-width="${width}" opacity="0.75"><title>Strength ${c.strength} · ${c.type}</title></line>`;
              });

              let nodesHtml = '';
              insts.forEach(inst => {
                const p = positions.get(inst.id);
                if (!p) return;
                const labelX = cx + Math.cos(p.angle) * (r + 36);
                const labelY = cy + Math.sin(p.angle) * (r + 36);
                const anchor = Math.cos(p.angle) > 0.3 ? 'start' : Math.cos(p.angle) < -0.3 ? 'end' : 'middle';
                
                nodesHtml += `
                  <g>
                    <circle cx="${p.x}" cy="${p.y}" r="14" fill="#1B365D" stroke="white" stroke-width="3"></circle>
                    <text x="${labelX}" y="${labelY}" text-anchor="${anchor}" dominant-baseline="middle" fill="var(--text-primary)" style="font-size: 12px; font-weight: 600; font-family: Inter, sans-serif;">
                      ${inst.short_name || inst.name.split(' ')[0]}
                    </text>
                  </g>
                `;
              });

              return `
                <svg viewBox="0 0 ${size} ${size}" style="max-width: 600px; width: 100%; height: auto;">
                  ${linesHtml}
                  ${nodesHtml}
                </svg>
                <div style="margin-top: 16px; display: flex; flex-wrap: wrap; gap: 16px; font-size: 12px; color: var(--text-secondary);">
                  <span style="display: flex; align-items: center; gap: 6px;"><span style="width: 24px; height: 2px; background: #10b981;"></span> Strong (70+)</span>
                  <span style="display: flex; align-items: center; gap: 6px;"><span style="width: 24px; height: 2px; background: #f59e0b;"></span> Active (40-69)</span>
                  <span style="display: flex; align-items: center; gap: 6px;"><span style="width: 24px; height: 2px; background: var(--border-primary);"></span> Emerging</span>
                </div>
              `;
            })()}
          </div>

          <!-- List View -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">Partnership Directory</div>
            </div>
            <div style="overflow-x: auto;">
              <table style="width: 100%; text-align: left; border-collapse: collapse; font-size: 14px;">
                <thead>
                  <tr style="border-bottom: 1px solid var(--border-primary); color: var(--text-secondary);">
                    <th style="padding: 12px 16px; font-weight: 600; font-size: 12px; text-transform: uppercase;">Institutions</th>
                    <th style="padding: 12px 16px; font-weight: 600; font-size: 12px; text-transform: uppercase;">Type</th>
                    <th style="padding: 12px 16px; font-weight: 600; font-size: 12px; text-transform: uppercase;">Strength</th>
                    <th style="padding: 12px 16px; font-weight: 600; font-size: 12px; text-transform: uppercase;">Shared Projects</th>
                  </tr>
                </thead>
                <tbody>
                  ${connections.map(c => {
                    const instA = DataEngine.getInstitution(c.instA);
                    const instB = DataEngine.getInstitution(c.instB);
                    const nameA = instA ? instA.name : c.instA.toUpperCase();
                    const nameB = instB ? instB.name : c.instB.toUpperCase();

                    return `
                      <tr style="border-bottom: 1px solid var(--border-secondary); transition: background 0.2s;" class="hover-bg-muted">
                        <td style="padding: 16px; font-weight: 600; color: var(--text-primary);">
                          ${nameA} <span style="color: var(--text-muted); margin: 0 4px;">↔</span> ${nameB}
                        </td>
                        <td style="padding: 16px; color: var(--text-secondary); text-transform: capitalize;">${c.type}</td>
                        <td style="padding: 16px;">${getStrengthBadge(c.strength)}</td>
                        <td style="padding: 16px; color: var(--text-secondary); font-weight: 500;">${c.projects}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  return { render };
})();
