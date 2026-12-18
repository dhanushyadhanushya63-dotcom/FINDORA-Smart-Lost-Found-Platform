import { getItems, getPlatformStats, getItemById, initStore } from '../store.js';
import { findAllSuggestedPairs } from '../matching.js';
import { renderHeader, renderFooter, renderItemCard, openItemModal, escapeHtml } from '../ui.js';

function renderHome() {
  renderHeader('home');
  renderFooter();

  const stats = getPlatformStats();
  const items = getItems();
  const pairs = findAllSuggestedPairs(items);

  const statsGrid = document.getElementById('hero-stats-grid');
  if (statsGrid) {
    statsGrid.innerHTML = `
      <div class="stat-tile">
        <div class="stat-value" style="color:var(--lost-accent);">${stats.lostCount}</div>
        <div class="stat-label">Lost Reports</div>
      </div>
      <div class="stat-tile">
        <div class="stat-value" style="color:var(--found-accent);">${stats.foundCount}</div>
        <div class="stat-label">Found Reports</div>
      </div>
      <div class="stat-tile">
        <div class="stat-value" style="color:var(--warn-accent);">${pairs.length}</div>
        <div class="stat-label">Suggested Matches</div>
      </div>
      <div class="stat-tile">
        <div class="stat-value" style="color:var(--returned-accent);">${stats.returnedCount}</div>
        <div class="stat-label">Safely Returned</div>
      </div>
    `;
  }

  const matchBox = document.getElementById('hero-match-preview');
  if (matchBox) {
    if (pairs.length > 0) {
      const top = pairs[0];
      matchBox.innerHTML = `
        <div class="mono-label">Top Smart Match (${top.score}% confidence)</div>
        <div style="font-weight:700;font-size:0.95rem;margin-bottom:4px;">
          ${escapeHtml(top.lost.title)} &harr; ${escapeHtml(top.found.title)}
        </div>
        <div style="font-size:0.8rem;color:#cbd5e1;margin-bottom:10px;">
          ${escapeHtml(top.reasons.join(' • '))}
        </div>
        <a href="browse.html?matches=1" class="btn btn-primary btn-sm">Inspect Match</a>
      `;
    } else {
      matchBox.innerHTML = `
        <div class="mono-label">Smart Matching Ready</div>
        <div style="font-size:0.86rem;color:#cbd5e1;">
          Report a lost or found item and FINDORA will automatically check for category, keyword, and venue matches.
        </div>
      `;
    }
  }

  const recentGrid = document.getElementById('recent-items-grid');
  if (recentGrid) {
    recentGrid.innerHTML = items.slice(0, 6).map(item => renderItemCard(item)).join('');
    recentGrid.querySelectorAll('[data-view-item]').forEach(btn => {
      btn.addEventListener('click', () => {
        const item = getItemById(btn.getAttribute('data-view-item'));
        if (item) openItemModal(item, () => renderHome());
      });
    });
  }
}

document.getElementById('hero-search-form')?.addEventListener('submit', e => {
  e.preventDefault();
  const q = document.getElementById('hero-search-input').value.trim();
  window.location.href = `browse.html${q ? `?q=${encodeURIComponent(q)}` : ''}`;
});

window.addEventListener('findora:session-changed', renderHome);
window.addEventListener('findora:data-synced', renderHome);
renderHome();
initStore().then(renderHome);


// Re-renders automatically when session role or backend sync state updates.
