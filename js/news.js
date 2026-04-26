// ============================================
// News View Module
// ============================================

const News = (() => {
  function render(container) {
    const news = DataEngine.getNews();

    container.innerHTML = `
      <div class="fade-in" style="max-width: 1200px; margin: 0 auto;">
        <header style="margin-bottom: var(--sp-6); display: flex; justify-content: space-between; align-items: flex-end;">
          <div>
            <div style="font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em; color: var(--text-secondary);">Latest Updates</div>
            <h1 style="font-size: 32px; font-weight: 700; color: var(--text-primary); margin-top: 8px;">Network News</h1>
            <p style="color: var(--text-secondary); margin-top: 8px; max-width: 600px;">
              Stay informed with the latest announcements, breakthroughs, and developments across the UCAR ecosystem.
            </p>
          </div>
        </header>

        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 24px;">
          ${news.map(n => `
            <div class="card hover-elevate" style="transition: transform 0.2s, box-shadow 0.2s; cursor: pointer;">
              <div style="padding: 24px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px;">
                  <span style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #3b82f6; background: rgba(59, 130, 246, 0.1); padding: 4px 8px; border-radius: 4px;">
                    ${n.category}
                  </span>
                  <span style="font-size: 12px; color: var(--text-muted);">
                    ${new Date(n.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                </div>
                
                <h3 style="font-size: 18px; font-weight: 700; color: var(--text-primary); margin-bottom: 12px; line-height: 1.4;">
                  ${n.title}
                </h3>
                
                <p style="font-size: 14px; color: var(--text-secondary); line-height: 1.5; margin-bottom: 20px; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
                  ${n.summary}
                </p>
                
                <div style="display: flex; justify-content: space-between; align-items: center; padding-top: 16px; border-top: 1px solid var(--border-primary);">
                  <div style="font-size: 12px; font-weight: 600; color: var(--text-muted); display: flex; align-items: center; gap: 6px;">
                    <span class="material-symbols-outlined" style="font-size: 14px;">newspaper</span>
                    ${n.source}
                  </div>
                  <button style="background: none; border: none; color: #1B365D; font-size: 13px; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 4px;">
                    Read more <span class="material-symbols-outlined" style="font-size: 16px;">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  return { render };
})();
