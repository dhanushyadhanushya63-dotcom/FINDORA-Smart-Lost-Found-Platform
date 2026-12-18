import {
  ITEM_STATUSES,
  getCurrentUser,
  getNotificationsForCurrentUser,
  markAllNotificationsRead,
  getState,
  switchDemoUser,
  submitClaim,
  isBackendConnected
} from './store.js';

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export const ICONS = {
  search: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`,
  compass: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
  bell: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
  menu: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>`,
  mapPin: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>`,
  calendar: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/></svg>`,
  shield: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/></svg>`,
  plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>`,
  check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  package: `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M16.5 9.4 7.55 4.24"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.29 7 12 12 20.71 7"/><line x1="12" x2="12" y1="22" y2="12"/></svg>`,
  close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`
};

export function statusBadgeHtml(status) {
  const slug = status.toLowerCase().replace(/\s+/g, '-');
  return `<span class="badge badge-${escapeHtml(slug)}">${escapeHtml(status)}</span>`;
}

export function typeBadgeHtml(type) {
  return type === 'LOST'
    ? `<span class="badge badge-lost">LOST</span>`
    : `<span class="badge badge-found">FOUND</span>`;
}

export function renderStatusStepper(currentStatus) {
  const idx = ITEM_STATUSES.indexOf(currentStatus);
  return `
    <div class="status-stepper" aria-label="Item progress">
      ${ITEM_STATUSES.map((label, i) => {
        const cls = i < idx ? 'done' : i === idx ? 'current' : '';
        return `
          <div class="stepper-node ${cls}">
            <div class="stepper-dot">${i < idx ? ICONS.check : i + 1}</div>
            <span class="stepper-label">${escapeHtml(label)}</span>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

export function showToast(message, variant = 'default') {
  let container = document.getElementById('toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = `toast ${variant}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = '0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 3400);
}

export function renderHeader(activePage) {
  const mount = document.getElementById('site-header');
  if (!mount) return;

  const user = getCurrentUser();
  const notifs = getNotificationsForCurrentUser();
  const unreadCount = notifs.filter(n => !n.read).length;
  const users = getState().users;

  const initials = user
    ? user.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()
    : '?';

  mount.innerHTML = `
    <header class="site-header">
      <div class="container header-inner">
        <a href="index.html" class="brand-logo">
          <span class="brand-mark">${ICONS.compass}</span>
          <span>FINDORA</span>
          <span class="brand-tag">Smart Lost &amp; Found</span>
        </a>

        <nav class="nav-links" id="main-nav">
          <a href="index.html" class="nav-link ${activePage === 'home' ? 'active' : ''}">Home</a>
          <a href="browse.html" class="nav-link ${activePage === 'browse' ? 'active' : ''}">Browse &amp; Match</a>
          <a href="report.html" class="nav-link ${activePage === 'report' ? 'active' : ''}">Report Item</a>
          <a href="dashboard.html" class="nav-link ${activePage === 'dashboard' ? 'active' : ''}">Dashboard</a>
          <a href="auth.html" class="nav-link ${activePage === 'auth' ? 'active' : ''}">Login / Register</a>
        </nav>

        <div class="header-actions">
          <div class="notif-wrapper">
            <button type="button" class="icon-btn" id="notif-toggle-btn" aria-label="Notifications">
              ${ICONS.bell}
              ${unreadCount > 0 ? `<span class="notif-dot">${unreadCount}</span>` : ''}
            </button>
            <div class="notif-dropdown" id="notif-dropdown">
              <div class="notif-head">
                <span>Notifications</span>
                <button type="button" class="btn btn-ghost btn-sm" id="mark-notifs-read">Mark all read</button>
              </div>
              <div class="notif-list">
                ${notifs.length === 0
                  ? `<div style="padding:18px;text-align:center;color:var(--ink-muted);font-size:0.85rem;">No notifications yet.</div>`
                  : notifs.slice(0, 6).map(n => `
                    <div class="notif-item ${n.read ? '' : 'unread'}">
                      <span style="margin-top:2px;color:var(--brand-primary);">${ICONS.bell}</span>
                      <div>
                        <div style="font-weight:600;margin-bottom:2px;">${escapeHtml(n.title)}</div>
                        <div style="color:var(--ink-secondary);font-size:0.8rem;">${escapeHtml(n.message)}</div>
                      </div>
                    </div>
                  `).join('')}
              </div>
            </div>
          </div>

          ${user ? `
            <div class="notif-wrapper">
              <button type="button" class="user-pill" id="role-menu-btn" title="Switch demo role or manage account">
                <span class="user-avatar">${escapeHtml(initials)}</span>
                <span>${escapeHtml(user.name.split(' ')[0])}</span>
                <span class="role-chip ${escapeHtml(user.role)}">${escapeHtml(user.role)}</span>
              </button>
              <div class="notif-dropdown" id="role-dropdown" style="width:270px;">
                <div class="notif-head">
                  <span>Quick Role Switch</span>
                  <a href="auth.html" style="font-size:0.78rem;color:var(--brand-primary-dark);">Account</a>
                </div>
                <div style="padding:8px;">
                  ${users.map(u => `
                    <button type="button" class="btn btn-ghost" data-switch-user="${escapeHtml(u.id)}"
                      style="width:100%;justify-content:space-between;padding:8px 10px;${u.id === user.id ? 'background:var(--brand-primary-tint);' : ''}">
                      <span style="text-align:left;">
                        <strong style="display:block;font-size:0.84rem;">${escapeHtml(u.name)}</strong>
                        <span style="font-size:0.74rem;color:var(--ink-muted);">${escapeHtml(u.email)}</span>
                      </span>
                      <span class="role-chip ${escapeHtml(u.role)}">${escapeHtml(u.role)}</span>
                    </button>
                  `).join('')}
                  <div style="border-top:1px solid var(--border-light);margin-top:6px;padding-top:8px;">
                    <a href="auth.html" class="btn btn-navy btn-sm" style="width:100%;">Login / Register / Sign Out</a>
                  </div>
                </div>
              </div>
            </div>
          ` : `
            <a href="auth.html" class="btn btn-navy btn-sm">Sign In</a>
          `}

          <button type="button" class="icon-btn mobile-menu-btn" id="mobile-menu-btn" aria-label="Toggle menu">
            ${ICONS.menu}
          </button>
        </div>
      </div>
    </header>
  `;

  // Wire menu & dropdown events
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const mainNav = document.getElementById('main-nav');
  mobileBtn?.addEventListener('click', () => mainNav.classList.toggle('open'));

  const notifBtn = document.getElementById('notif-toggle-btn');
  const notifDrop = document.getElementById('notif-dropdown');
  const roleBtn = document.getElementById('role-menu-btn');
  const roleDrop = document.getElementById('role-dropdown');

  notifBtn?.addEventListener('click', e => {
    e.stopPropagation();
    roleDrop?.classList.remove('open');
    notifDrop?.classList.toggle('open');
  });

  roleBtn?.addEventListener('click', e => {
    e.stopPropagation();
    notifDrop?.classList.remove('open');
    roleDrop?.classList.toggle('open');
  });

  document.addEventListener('click', () => {
    notifDrop?.classList.remove('open');
    roleDrop?.classList.remove('open');
  });

  document.getElementById('mark-notifs-read')?.addEventListener('click', () => {
    markAllNotificationsRead();
    renderHeader(activePage);
    showToast('All notifications marked as read.', 'success');
  });

  mount.querySelectorAll('[data-switch-user]').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-switch-user');
      const switched = switchDemoUser(targetId);
      if (switched) {
        showToast(`Switched active session to ${switched.name} (${switched.role.toUpperCase()})`, 'success');
        window.dispatchEvent(new CustomEvent('findora:session-changed', { detail: switched }));
        renderHeader(activePage);
      }
    });
  });
}

export function renderFooter() {
  const mount = document.getElementById('site-footer');
  if (!mount) return;
  const connected = isBackendConnected();
  mount.innerHTML = `
    <footer class="site-footer">
      <div class="container footer-inner">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <strong>FINDORA</strong> — Smart Lost &amp; Found Platform
          <span class="badge ${connected ? 'badge-found' : 'badge-reported'}">
            ${connected ? 'API: Spring Boot + MySQL' : 'Offline Preview Mode'}
          </span>
        </div>
        <div style="display:flex;gap:18px;flex-wrap:wrap;align-items:center;">
          <a href="browse.html">Browse Listings</a>
          <a href="report.html">Report Item</a>
          <a href="dashboard.html">Role Dashboards</a>
          <a href="auth.html">Sign In / Register</a>
        </div>
      </div>
    </footer>
  `;
}

export function renderItemCard(item, { showClaimAction = true } = {}) {
  const canClaim = showClaimAction && item.status !== 'Returned';
  return `
    <article class="item-card" data-item-id="${escapeHtml(item.id)}">
      <div class="item-card-media">
        ${item.imageUrl
          ? `<img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}">`
          : `<div class="item-placeholder-icon">${ICONS.package}<span>${escapeHtml(item.category)}</span></div>`
        }
        <div class="item-media-badges">
          ${typeBadgeHtml(item.type)}
          ${statusBadgeHtml(item.status)}
        </div>
      </div>
      <div class="item-card-body">
        <div class="item-meta-row">
          <span class="mono" style="font-weight:600;">${escapeHtml(item.id)}</span>
          <span>${escapeHtml(item.venueType)} &bull; ${escapeHtml(item.category)}</span>
        </div>
        <h3 class="item-title">${escapeHtml(item.title)}</h3>
        <p class="item-desc">${escapeHtml(item.description)}</p>
        <div class="item-details-list">
          <div class="item-detail-line">${ICONS.mapPin} <span>${escapeHtml(item.location)}</span></div>
          <div class="item-detail-line">${ICONS.calendar} <span>${escapeHtml(item.dateOccurred)}</span></div>
        </div>
      </div>
      <div class="item-card-footer">
        <span style="font-size:0.78rem;color:var(--ink-muted);">By ${escapeHtml(item.reporterName)}</span>
        <button type="button" class="btn btn-outline btn-sm" data-view-item="${escapeHtml(item.id)}">
          ${canClaim ? 'Inspect / Claim' : 'View Details'}
        </button>
      </div>
    </article>
  `;
}

export function openItemModal(item, onClaimSuccess) {
  let backdrop = document.getElementById('findora-item-modal');
  if (!backdrop) {
    backdrop = document.createElement('div');
    backdrop.id = 'findora-item-modal';
    backdrop.className = 'modal-backdrop';
    document.body.appendChild(backdrop);
  }

  const user = getCurrentUser();
  const isClosed = item.status === 'Returned';

  backdrop.innerHTML = `
    <div class="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="modal-item-title">
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
          <span class="mono" style="font-weight:700;color:var(--ink-muted);">${escapeHtml(item.id)}</span>
          ${typeBadgeHtml(item.type)}
          ${statusBadgeHtml(item.status)}
        </div>
        <button type="button" class="icon-btn" id="close-item-modal" aria-label="Close modal">${ICONS.close}</button>
      </div>
      <div class="modal-body">
        ${item.imageUrl ? `<img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" style="max-height:220px;width:100%;object-fit:cover;border-radius:12px;">` : ''}
        <div>
          <h2 id="modal-item-title" style="font-size:1.3rem;margin-bottom:6px;">${escapeHtml(item.title)}</h2>
          <p style="color:var(--ink-secondary);font-size:0.92rem;">${escapeHtml(item.description)}</p>
        </div>

        ${renderStatusStepper(item.status)}

        <div class="form-grid-2" style="background:var(--bg-canvas);padding:14px;border-radius:12px;border:1px solid var(--border-light);font-size:0.86rem;">
          <div><strong>Category:</strong> ${escapeHtml(item.category)}</div>
          <div><strong>Space:</strong> ${escapeHtml(item.venueType)}</div>
          <div><strong>Location:</strong> ${escapeHtml(item.location)}</div>
          <div><strong>Date:</strong> ${escapeHtml(item.dateOccurred)}</div>
          <div><strong>Reported By:</strong> ${escapeHtml(item.reporterName)} (${escapeHtml(item.contactMasked)})</div>
          ${item.handoverSpot ? `<div><strong>Handover Desk:</strong> ${escapeHtml(item.handoverSpot)}</div>` : ''}
        </div>

        <div class="alert-box alert-privacy">
          <span style="margin-top:2px;">${ICONS.shield}</span>
          <div>
            <strong>Privacy Principle Applied:</strong> Full contact details and private verification clues are hidden from public listings. Submit specific ownership proof below for Admin/Moderator verification.
          </div>
        </div>

        ${!isClosed ? `
          <form id="claim-submit-form" style="display:flex;flex-direction:column;gap:12px;border-top:1px solid var(--border-light);padding-top:14px;">
            <h3 style="font-size:1rem;">Submit Ownership Claim / Match Request</h3>
            <div class="form-group">
              <label class="form-label" for="claim-proof">
                Proof of Ownership / Identifying Marks *
                <span class="form-hint">Serial number, contents, sticker, roll no, etc.</span>
              </label>
              <textarea id="claim-proof" class="form-control" required placeholder="Describe unique details only the true owner or finder would know..."></textarea>
            </div>
            <div class="form-group">
              <label class="form-label" for="claim-contact">Your Verified Contact Email *</label>
              <input id="claim-contact" type="email" class="form-control" required value="${escapeHtml(user?.email || '')}" placeholder="you@domain.com">
            </div>
            <div style="display:flex;justify-content:flex-end;gap:10px;">
              <button type="button" class="btn btn-outline" id="cancel-item-modal">Close</button>
              <button type="submit" class="btn btn-primary">Submit Claim for Verification</button>
            </div>
          </form>
        ` : `
          <div class="alert-box alert-info">
            This case is closed and marked as <strong>Returned</strong>.
          </div>
        `}
      </div>
    </div>
  `;

  backdrop.classList.add('open');

  const close = () => backdrop.classList.remove('open');
  document.getElementById('close-item-modal')?.addEventListener('click', close);
  document.getElementById('cancel-item-modal')?.addEventListener('click', close);
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) close();
  });

  document.getElementById('claim-submit-form')?.addEventListener('submit', e => {
    e.preventDefault();
    const proofSummary = document.getElementById('claim-proof').value;
    const contactInfo = document.getElementById('claim-contact').value;
    const res = submitClaim({ itemId: item.id, proofSummary, contactInfo });
    if (res.ok) {
      close();
      showToast(`Claim ${res.claim.id} submitted! Admin will verify your proof.`, 'success');
      if (typeof onClaimSuccess === 'function') onClaimSuccess(res.claim);
    } else {
      showToast(res.error || 'Could not submit claim.', 'error');
    }
  });
}


// Privacy check: privateVerificationHint is excluded from public item cards and modal.
