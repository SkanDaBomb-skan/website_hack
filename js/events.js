// ============================================
// Events View Module
// ============================================

const Events = (() => {
  function render(container) {
    const events = DataEngine.getEvents();

    // Group events by status
    const upcoming = events.filter(e => e.status === 'upcoming').sort((a, b) => new Date(a.date) - new Date(b.date));
    const completed = events.filter(e => e.status === 'completed').sort((a, b) => new Date(b.date) - new Date(a.date));

    // Simple AI Suggestion (mock)
    const suggestion = upcoming.length > 0 ? upcoming[0] : null;

    container.innerHTML = `
      <div class="fade-in" style="max-width: 1200px; margin: 0 auto;">
        <header style="margin-bottom: var(--sp-6); display: flex; justify-content: space-between; align-items: flex-end;">
          <div>
            <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary);">Events</div>
            <h1 style="font-size: 32px; font-weight: 700; color: var(--text-primary); margin-top: 8px;">Events & Gatherings</h1>
            <p style="color: var(--text-secondary); margin-top: 8px; max-width: 600px;">
              Past and upcoming events across the partner network. Discover hackathons, symposiums, and innovation summits.
            </p>
          </div>
        </header>

        ${suggestion ? `
          <div style="margin-bottom: var(--sp-6); padding: var(--sp-5); border-radius: var(--radius-lg); border: 1px solid rgba(16, 185, 129, 0.3); background: rgba(16, 185, 129, 0.05); display: flex; align-items: flex-start; gap: 16px;">
            <div style="width: 40px; height: 40px; border-radius: 8px; background: #10b981; color: white; display: flex; align-items: center; justify-content: center; flex-shrink: 0;">
              <span class="material-symbols-outlined">auto_awesome</span>
            </div>
            <div>
              <div style="font-size: 12px; font-weight: 700; text-transform: uppercase; color: #10b981;">AI Suggestion for you</div>
              <h3 style="font-size: 18px; font-weight: 600; margin-top: 4px; color: var(--text-primary);">${suggestion.title}</h3>
              <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">
                ${new Date(suggestion.date).toLocaleDateString()} · ${suggestion.location}
              </p>
            </div>
          </div>
        ` : ''}

        <div class="bento-grid" style="grid-template-columns: 1fr;">
          <!-- Upcoming Events -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">Upcoming Events</div>
            </div>
            <div style="display: flex; flex-direction: column; gap: 16px;">
              ${upcoming.map(e => `
                <div style="padding: 16px; border: 1px solid var(--border-primary); border-radius: var(--radius-md); transition: transform 0.2s, box-shadow 0.2s;" class="hover-elevate">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                      <span class="badge-status badge-success" style="margin-bottom: 8px; display: inline-block;">Upcoming</span>
                      <h4 style="font-size: 16px; font-weight: 600; color: var(--text-primary);">${e.title}</h4>
                      <p style="font-size: 13px; color: var(--text-secondary); margin-top: 4px;">${e.description}</p>
                    </div>
                    <div style="text-align: right; font-size: 13px; color: var(--text-secondary);">
                      <div style="font-weight: 600; color: var(--text-primary);">${new Date(e.date).toLocaleDateString()}</div>
                      <div style="margin-top: 4px; display: flex; align-items: center; gap: 4px; justify-content: flex-end;">
                        <span class="material-symbols-outlined" style="font-size: 14px;">location_on</span> ${e.location}
                      </div>
                    </div>
                  </div>
                  <div style="margin-top: 12px; display: flex; gap: 8px; flex-wrap: wrap;">
                    ${e.institutions.map(inst => `<span style="font-size: 11px; font-weight: 600; background: var(--bg-tertiary); padding: 2px 8px; border-radius: 4px; text-transform: uppercase;">${inst}</span>`).join('')}
                    <span style="font-size: 11px; font-weight: 600; background: rgba(59, 130, 246, 0.1); color: #3b82f6; padding: 2px 8px; border-radius: 4px;">🎯 ${e.roleTarget}</span>
                  </div>
                </div>
              `).join('')}
              ${upcoming.length === 0 ? '<p style="color: var(--text-muted); font-size: 13px;">No upcoming events.</p>' : ''}
            </div>
          </div>

          <!-- Past Events -->
          <div class="card">
            <div class="card-header">
              <div class="card-title">Completed Events</div>
            </div>
            <div style="display: flex; flex-direction: column; gap: 16px;">
              ${completed.map(e => `
                <div style="padding: 16px; border: 1px solid var(--border-primary); border-radius: var(--radius-md); background: var(--bg-secondary); opacity: 0.8;">
                  <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                    <div>
                      <span class="badge-status badge-info" style="margin-bottom: 8px; display: inline-block; background: var(--border-secondary); color: var(--text-secondary);">Completed</span>
                      <h4 style="font-size: 16px; font-weight: 600; color: var(--text-secondary);">${e.title}</h4>
                      <p style="font-size: 13px; color: var(--text-muted); margin-top: 4px;">${e.description}</p>
                    </div>
                    <div style="text-align: right; font-size: 13px; color: var(--text-muted);">
                      <div>${new Date(e.date).toLocaleDateString()}</div>
                      <div style="margin-top: 4px; display: flex; align-items: center; gap: 4px; justify-content: flex-end;">
                        <span class="material-symbols-outlined" style="font-size: 14px;">location_on</span> ${e.location}
                      </div>
                    </div>
                  </div>
                </div>
              `).join('')}
              ${completed.length === 0 ? '<p style="color: var(--text-muted); font-size: 13px;">No past events.</p>' : ''}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  return { render };
})();
