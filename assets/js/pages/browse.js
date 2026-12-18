import {
  CATEGORIES,
  VENUE_TYPES,
  ITEM_STATUSES,
  getItems,
  getItemById,
  initStore
} from '../store.js';
import { findAllSuggestedPairs } from '../matching.js';
import {
  renderHeader,
  renderFooter,
  renderItemCard,
  openItemModal,
  escapeHtml,
  typeBadgeHtml
} from '../ui.js';

const params = new URLSearchParams(window.location.search);

function populateFilterOptions() {
  const catSel = document.getElementById('filter-category');
  const venueSel = document.getElementById('filter-venue');
  const statusSel = document.getElementById('filter-status');

  catSel.innerHTML = `<option value="ALL">All Categories</option>` +
    CATEGORIES.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');

  venueSel.innerHTML = `<option value="ALL">All Spaces</option>` +
    VENUE_TYPES.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');

  statusSel.innerHTML = `<option value="ALL">All Statuses</option>` +
    ITEM_STATUSES.map(s => `<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join('');

  if (params.get('q')) {
    document.getElementById('filter-search').value = params.get('q');
  }
  if (params.get('matches') === '1') {
    document.getElementById('smart-matches-section').style.display = 'block';
  }
}

function renderSmartMatches() {
  const items = getItems();
  const pairs = findAllSuggestedPairs(items);
  const list = document.getElementById('smart-matches-list');
  const toggleBtn = document.getElementById('toggle-matches-panel');
  if (toggleBtn) toggleBtn.textContent = `Smart Match Pairs (${pairs.length})`;

  if (!list) return;
  if (pairs.length === 0) {
    list.innerHTML = `<div style="font-size:0.88rem;color:var(--ink-muted);">No high-confidence Lost &harr; Found pairs currently active.</div>`;
    return;
  }

  list.innerHTML = pairs.map(p => `
    <div style="background:#fff;border:1px solid var(--border-light);border-radius:12px;padding:14px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;">
      <div style="flex:1;min-width:240px;">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <span class="badge badge-possible-match">${p.score}% Match</span>
          <span style="font-size:0.78rem;color:var(--ink-muted);">${escapeHtml(p.reasons.join(' • '))}</span>
        </div>
        <div style="font-size:0.9rem;display:flex;flex-direction:column;gap:4px;">
          <div>${typeBadgeHtml('LOST')} <strong>${escapeHtml(p.lost.id)}</strong> — ${escapeHtml(p.lost.title)} <span style="color:var(--ink-muted);">(${escapeHtml(p.lost.location)})</span></div>
          <div>${typeBadgeHtml('FOUND')} <strong>${escapeHtml(p.found.id)}</strong> — ${escapeHtml(p.found.title)} <span style="color:var(--ink-muted);">(${escapeHtml(p.found.location)})</span></div>
        </div>
      </div>
      <div style="display:flex;gap:8px;">
        <button type="button" class="btn btn-outline btn-sm" data-inspect-id="${escapeHtml(p.lost.id)}">Inspect Lost</button>
        <button type="button" class="btn btn-primary btn-sm" data-inspect-id="${escapeHtml(p.found.id)}">Claim Found</button>
      </div>
    </div>
  `).join('');

  list.querySelectorAll('[data-inspect-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = getItemById(btn.getAttribute('data-inspect-id'));
      if (item) openItemModal(item, renderBrowse);
    });
  });
}

function renderBrowse() {
  renderHeader('browse');
  renderFooter();
  renderSmartMatches();

  const q = document.getElementById('filter-search').value.trim().toLowerCase();
  const type = document.getElementById('filter-type').value;
  const category = document.getElementById('filter-category').value;
  const venue = document.getElementById('filter-venue').value;
  const status = document.getElementById('filter-status').value;

  const allItems = getItems();
  const filtered = allItems.filter(item => {
    if (type !== 'ALL' && item.type !== type) return false;
    if (category !== 'ALL' && item.category !== category) return false;
    if (venue !== 'ALL' && item.venueType !== venue) return false;
    if (status !== 'ALL' && item.status !== status) return false;
    if (q) {
      const hay = `${item.id} ${item.title} ${item.description} ${item.location} ${item.category} ${item.venueType}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  document.getElementById('results-count').textContent = `Showing ${filtered.length} of ${allItems.length} listings`;

  const grid = document.getElementById('browse-items-grid');
  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state" style="grid-column:1 / -1;">
        <h3>No matching items found</h3>
        <p>Try widening your filters or post a new Lost/Found report so others can match with you.</p>
        <a href="report.html" class="btn btn-primary">Post a Report</a>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(item => renderItemCard(item)).join('');
  grid.querySelectorAll('[data-view-item]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = getItemById(btn.getAttribute('data-view-item'));
      if (item) openItemModal(item, renderBrowse);
    });
  });
}

['filter-search', 'filter-type', 'filter-category', 'filter-venue', 'filter-status'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', renderBrowse);
  document.getElementById(id)?.addEventListener('change', renderBrowse);
});

document.getElementById('clear-filters-btn')?.addEventListener('click', () => {
  document.getElementById('filter-search').value = '';
  document.getElementById('filter-type').value = 'ALL';
  document.getElementById('filter-category').value = 'ALL';
  document.getElementById('filter-venue').value = 'ALL';
  document.getElementById('filter-status').value = 'ALL';
  renderBrowse();
});

document.getElementById('toggle-matches-panel')?.addEventListener('click', () => {
  const sec = document.getElementById('smart-matches-section');
  sec.style.display = sec.style.display === 'none' ? 'block' : 'none';
});

document.getElementById('close-matches-panel')?.addEventListener('click', () => {
  document.getElementById('smart-matches-section').style.display = 'none';
});

window.addEventListener('findora:session-changed', renderBrowse);
window.addEventListener('findora:data-synced', renderBrowse);
populateFilterOptions();
renderBrowse();
initStore().then(renderBrowse);


// Supports ?q= and ?matches=1 query parameters from the home search bar.
