import {
  ITEM_STATUSES,
  getState,
  getCurrentUser,
  switchDemoUser,
  updateItemStatus,
  toggleFlagItem,
  markDuplicateItem,
  updateClaimReview,
  toggleUserActive,
  getItemById,
  initStore
} from '../store.js';
import { findMatchesForItem } from '../matching.js';
import {
  renderHeader,
  renderFooter,
  statusBadgeHtml,
  typeBadgeHtml,
  renderStatusStepper,
  openItemModal,
  showToast,
  escapeHtml
} from '../ui.js';

let activeView = null;

function resolveActiveView() {
  const user = getCurrentUser();
  if (!activeView) {
    activeView = user?.role || 'user';
  }
  return activeView;
}

function syncRoleTabs() {
  const view = resolveActiveView();
  document.querySelectorAll('#dashboard-role-tabs .seg-tab').forEach(btn => {
    btn.classList.toggle('active', btn.getAttribute('data-view') === view);
  });

  const titleEl = document.getElementById('dash-title');
  const subEl = document.getElementById('dash-subtitle');
  if (view === 'user') {
    titleEl.textContent = 'User Activity Dashboard';
    subEl.textContent = 'Manage your lost & found reports, inspect smart matches, and track claim verification status.';
  } else if (view === 'moderator') {
    titleEl.textContent = 'Moderator Review Desk';
    subEl.textContent = 'Review descriptions, spot duplicate listings, assign safe handover desks, and escalate unusual claims.';
  } else {
    titleEl.textContent = 'Admin Verification & Operations Console';
    subEl.textContent = 'Verify ownership claims against private clues, manage suspicious listings & users, and mark items Returned.';
  }
}

function renderUserView(root, state, currentUser) {
  const uid = currentUser?.id || 'usr-1';
  const myItems = state.items.filter(i => i.reporterId === uid);
  const myClaims = state.claims.filter(c => c.claimantId === uid);

  const matchAlerts = [];
  myItems.forEach(item => {
    const matches = findMatchesForItem(item, state.items, 55);
    matches.forEach(m => matchAlerts.push({ own: item, match: m }));
  });

  root.innerHTML = `
    <div class="dashboard-metrics">
      <div class="metric-card">
        <div class="label">My Reported Items</div>
        <div class="value">${myItems.length}</div>
      </div>
      <div class="metric-card">
        <div class="label">My Submitted Claims</div>
        <div class="value">${myClaims.length}</div>
      </div>
      <div class="metric-card">
        <div class="label">Possible Matches</div>
        <div class="value" style="color:var(--warn-accent);">${matchAlerts.length}</div>
      </div>
      <div class="metric-card">
        <div class="label">Verified / Returned</div>
        <div class="value" style="color:var(--found-accent);">${myClaims.filter(c => c.status === 'Verified' || c.status === 'Returned').length}</div>
      </div>
    </div>

    ${matchAlerts.length > 0 ? `
      <div class="card" style="margin-bottom:24px;border-color:#fcd34d;background:#fffdf5;">
        <div class="card-body">
          <h2 style="font-size:1.1rem;margin-bottom:12px;">Smart Match Suggestions for Your Items</h2>
          <div style="display:flex;flex-direction:column;gap:10px;">
            ${matchAlerts.map(({ own, match }) => `
              <div style="background:#fff;padding:12px 14px;border-radius:10px;border:1px solid var(--border-light);display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;">
                <div>
                  <span class="badge badge-possible-match">${match.score}% Match</span>
                  <strong style="margin-left:6px;">${escapeHtml(own.title)}</strong> &harr;
                  <span>${escapeHtml(match.item.id)}: ${escapeHtml(match.item.title)}</span>
                  <div style="font-size:0.8rem;color:var(--ink-muted);margin-top:3px;">${escapeHtml(match.reasons.join(' • '))}</div>
                </div>
                <button type="button" class="btn btn-primary btn-sm" data-open-item="${escapeHtml(match.item.id)}">Inspect &amp; Claim</button>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    ` : ''}

    <!-- My Claims Tracking -->
    <div class="card" style="margin-bottom:24px;">
      <div class="card-body">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
          <h2 style="font-size:1.15rem;">My Claim Status Tracker</h2>
          <a href="browse.html" class="btn btn-outline btn-sm">Browse More Items</a>
        </div>
        ${myClaims.length === 0 ? `
          <div style="color:var(--ink-muted);font-size:0.9rem;">You have not submitted any ownership claims yet.</div>
        ` : `
          <div style="display:flex;flex-direction:column;gap:16px;">
            ${myClaims.map(claim => {
              const item = state.items.find(i => i.id === claim.itemId);
              return `
                <div style="border:1px solid var(--border-light);border-radius:12px;padding:16px;">
                  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-bottom:8px;">
                    <div>
                      <span class="mono" style="font-weight:700;">${escapeHtml(claim.id)}</span> &bull;
                      <strong>${escapeHtml(item ? item.title : claim.itemId)}</strong>
                    </div>
                    ${statusBadgeHtml(claim.status)}
                  </div>
                  ${renderStatusStepper(item ? item.status : claim.status)}
                  <div style="font-size:0.84rem;color:var(--ink-secondary);margin-top:8px;">
                    <strong>Your Submitted Proof:</strong> ${escapeHtml(claim.proofSummary)}
                  </div>
                  ${claim.adminDecisionNote ? `
                    <div class="alert-box alert-info" style="margin-top:10px;">
                      <strong>Admin Note:</strong> ${escapeHtml(claim.adminDecisionNote)}
                    </div>
                  ` : ''}
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    </div>

    <!-- My Reported Items -->
    <div class="card">
      <div class="card-body">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;flex-wrap:wrap;gap:10px;">
          <h2 style="font-size:1.15rem;">My Reported Listings</h2>
          <a href="report.html" class="btn btn-primary btn-sm">+ New Report</a>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Type</th>
                <th>Item</th>
                <th>Location</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${myItems.length === 0 ? `
                <tr><td colspan="7" style="text-align:center;color:var(--ink-muted);">No reports submitted under this account yet.</td></tr>
              ` : myItems.map(item => `
                <tr>
                  <td class="mono">${escapeHtml(item.id)}</td>
                  <td>${typeBadgeHtml(item.type)}</td>
                  <td><strong>${escapeHtml(item.title)}</strong></td>
                  <td>${escapeHtml(item.location)}</td>
                  <td>${escapeHtml(item.dateOccurred)}</td>
                  <td>
                    <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                      ${statusBadgeHtml(item.status)}
                      <select class="form-control" style="width:auto;min-width:140px;padding:5px 8px;font-size:0.8rem;" data-user-status="${escapeHtml(item.id)}" aria-label="Change status for ${escapeHtml(item.title)}">
                        ${ITEM_STATUSES.map(st => `<option value="${escapeHtml(st)}" ${item.status === st ? 'selected' : ''}>${escapeHtml(st)}</option>`).join('')}
                      </select>
                    </div>
                  </td>
                  <td><button type="button" class="btn btn-outline btn-sm" data-open-item="${escapeHtml(item.id)}">View</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

function renderModeratorView(root, state) {
  const flaggedCount = state.items.filter(i => i.flagged).length;
  const escalatedCount = state.claims.filter(c => c.escalated).length;

  root.innerHTML = `
    <div class="dashboard-metrics">
      <div class="metric-card">
        <div class="label">Listings to Review</div>
        <div class="value">${state.items.length}</div>
      </div>
      <div class="metric-card">
        <div class="label">Flagged / Duplicates</div>
        <div class="value" style="color:var(--lost-accent);">${flaggedCount}</div>
      </div>
      <div class="metric-card">
        <div class="label">Escalated Claims</div>
        <div class="value" style="color:var(--warn-accent);">${escalatedCount}</div>
      </div>
      <div class="metric-card">
        <div class="label">Handover Desks Set</div>
        <div class="value" style="color:var(--found-accent);">${state.items.filter(i => i.handoverSpot).length}</div>
      </div>
    </div>

    <!-- Moderator Listing Review & Handover Support -->
    <div class="card" style="margin-bottom:24px;">
      <div class="card-body">
        <h2 style="font-size:1.15rem;margin-bottom:14px;">Review Listings, Duplicates &amp; Safe Handover</h2>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Description &amp; Location</th>
                <th>Status</th>
                <th>Handover Counter</th>
                <th>Moderation Actions</th>
              </tr>
            </thead>
            <tbody>
              ${state.items.map(item => `
                <tr>
                  <td>
                    <div class="mono" style="font-size:0.78rem;font-weight:700;">${escapeHtml(item.id)}</div>
                    ${typeBadgeHtml(item.type)}
                    ${item.flagged ? `<span class="badge badge-flagged">Flagged</span>` : ''}
                    ${item.duplicateOf ? `<div style="font-size:0.74rem;color:var(--lost-ink);margin-top:4px;">Dup: ${escapeHtml(item.duplicateOf)}</div>` : ''}
                  </td>
                  <td style="max-width:280px;">
                    <strong>${escapeHtml(item.title)}</strong>
                    <div style="font-size:0.8rem;color:var(--ink-secondary);margin-top:2px;">${escapeHtml(item.description)}</div>
                    <div style="font-size:0.76rem;color:var(--ink-muted);margin-top:3px;">${escapeHtml(item.venueType)} &bull; ${escapeHtml(item.location)}</div>
                  </td>
                  <td>
                    <select class="form-control" style="min-width:145px;padding:6px 8px;font-size:0.82rem;" data-mod-status="${escapeHtml(item.id)}">
                      ${ITEM_STATUSES.map(st => `<option value="${escapeHtml(st)}" ${item.status === st ? 'selected' : ''}>${escapeHtml(st)}</option>`).join('')}
                    </select>
                  </td>
                  <td>
                    <div style="display:flex;gap:6px;align-items:center;">
                      <input type="text" class="form-control" style="min-width:160px;padding:6px 8px;font-size:0.82rem;"
                        id="handover-input-${escapeHtml(item.id)}" value="${escapeHtml(item.handoverSpot || '')}" placeholder="Assign counter...">
                      <button type="button" class="btn btn-outline btn-sm" data-save-handover="${escapeHtml(item.id)}">Save</button>
                    </div>
                  </td>
                  <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button type="button" class="btn btn-outline btn-sm" data-toggle-flag="${escapeHtml(item.id)}">
                        ${item.flagged ? 'Unflag' : 'Flag'}
                      </button>
                      <button type="button" class="btn btn-ghost btn-sm" data-mark-dup="${escapeHtml(item.id)}">Mark Duplicate</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Escalate Unusual Claims -->
    <div class="card">
      <div class="card-body">
        <h2 style="font-size:1.15rem;margin-bottom:14px;">Claim Screening &amp; Escalation</h2>
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${state.claims.map(c => {
            const item = state.items.find(i => i.id === c.itemId);
            return `
              <div style="border:1px solid var(--border-light);border-radius:12px;padding:14px;display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:center;">
                <div style="flex:1;min-width:260px;">
                  <div style="display:flex;gap:8px;align-items:center;margin-bottom:4px;flex-wrap:wrap;">
                    <span class="mono" style="font-weight:700;">${escapeHtml(c.id)}</span>
                    ${statusBadgeHtml(c.status)}
                    ${c.escalated ? `<span class="badge badge-flagged">Escalated to Admin</span>` : ''}
                  </div>
                  <div style="font-size:0.9rem;"><strong>Claimant:</strong> ${escapeHtml(c.claimantName)} &bull; <strong>Item:</strong> ${escapeHtml(item ? item.title : c.itemId)}</div>
                  <div style="font-size:0.84rem;color:var(--ink-secondary);margin-top:4px;"><strong>Proof:</strong> ${escapeHtml(c.proofSummary)}</div>
                </div>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
                  <input type="text" class="form-control" style="width:220px;padding:7px 10px;font-size:0.82rem;"
                    id="mod-note-${escapeHtml(c.id)}" value="${escapeHtml(c.moderatorNote || '')}" placeholder="Moderator handover/screening note...">
                  <button type="button" class="btn btn-outline btn-sm" data-mod-escalate="${escapeHtml(c.id)}">
                    ${c.escalated ? 'De-escalate' : 'Escalate Unusual'}
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderAdminView(root, state) {
  const pendingClaims = state.claims.filter(c => c.status === 'Claim Pending').length;
  const suspicious = state.items.filter(i => i.flagged).length;

  root.innerHTML = `
    <div class="dashboard-metrics">
      <div class="metric-card">
        <div class="label">Total Platform Reports</div>
        <div class="value">${state.items.length}</div>
      </div>
      <div class="metric-card">
        <div class="label">Pending Claim Reviews</div>
        <div class="value" style="color:var(--warn-accent);">${pendingClaims}</div>
      </div>
      <div class="metric-card">
        <div class="label">Suspicious / Flagged</div>
        <div class="value" style="color:var(--lost-accent);">${suspicious}</div>
      </div>
      <div class="metric-card">
        <div class="label">Cases Returned</div>
        <div class="value" style="color:var(--returned-accent);">${state.items.filter(i => i.status === 'Returned').length}</div>
      </div>
    </div>

    <!-- Admin Claim Verification (Compare Private Clue vs Claimant Proof) -->
    <div class="card" style="margin-bottom:24px;">
      <div class="card-body">
        <h2 style="font-size:1.15rem;margin-bottom:6px;">Verify Claim Requests &amp; Close Returns</h2>
        <p style="font-size:0.86rem;color:var(--ink-secondary);margin-bottom:16px;">
          Compare the reporter's hidden verification clue against the claimant's submitted proof before verifying or closing the case.
        </p>

        <div style="display:flex;flex-direction:column;gap:14px;">
          ${state.claims.map(claim => {
            const item = state.items.find(i => i.id === claim.itemId);
            return `
              <div style="border:1px solid var(--border-light);border-radius:14px;padding:16px;background:${claim.escalated ? '#fff5f5' : '#fff'};">
                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;flex-wrap:wrap;">
                  <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                    <span class="mono" style="font-weight:700;">${escapeHtml(claim.id)}</span>
                    ${statusBadgeHtml(claim.status)}
                    ${claim.escalated ? `<span class="badge badge-flagged">Escalated by Moderator</span>` : ''}
                    <strong>${escapeHtml(item ? item.title : claim.itemId)}</strong>
                  </div>
                  <span style="font-size:0.8rem;color:var(--ink-muted);">Claimant: ${escapeHtml(claim.claimantName)} (${escapeHtml(claim.contactInfo)})</span>
                </div>

                <div class="form-grid-2" style="margin-bottom:12px;">
                  <div style="padding:12px;border-radius:10px;background:#fffbeb;border:1px solid #fde68a;font-size:0.84rem;">
                    <strong style="display:block;margin-bottom:4px;color:var(--warn-ink);">Hidden Private Clue (Reporter):</strong>
                    ${escapeHtml(item?.privateVerificationHint || 'No private clue recorded.')}
                  </div>
                  <div style="padding:12px;border-radius:10px;background:var(--bg-canvas);border:1px solid var(--border-light);font-size:0.84rem;">
                    <strong style="display:block;margin-bottom:4px;">Claimant Ownership Proof:</strong>
                    ${escapeHtml(claim.proofSummary)}
                  </div>
                </div>

                ${claim.moderatorNote ? `<div style="font-size:0.82rem;color:var(--ink-secondary);margin-bottom:10px;"><strong>Moderator Note:</strong> ${escapeHtml(claim.moderatorNote)}</div>` : ''}

                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:space-between;">
                  <input type="text" class="form-control" style="flex:1;min-width:220px;padding:8px 10px;font-size:0.84rem;"
                    id="admin-note-${escapeHtml(claim.id)}" value="${escapeHtml(claim.adminDecisionNote || '')}"
                    placeholder="Admin verification note or pickup instructions...">
                  <div style="display:flex;gap:8px;flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary btn-sm" data-admin-verify="${escapeHtml(claim.id)}">Verify Proof</button>
                    <button type="button" class="btn btn-navy btn-sm" data-admin-return="${escapeHtml(claim.id)}">Mark Returned</button>
                    <button type="button" class="btn btn-outline btn-sm" data-admin-reject="${escapeHtml(claim.id)}">Reject</button>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    </div>

    <!-- Admin User & Suspicious Report Management -->
    <div class="form-grid-2" style="align-items:start;">
      <div class="card">
        <div class="card-body">
          <h2 style="font-size:1.1rem;margin-bottom:12px;">Manage Users</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                ${state.users.map(u => `
                  <tr>
                    <td>
                      <strong>${escapeHtml(u.name)}</strong>
                      <div style="font-size:0.76rem;color:var(--ink-muted);">${escapeHtml(u.email)}</div>
                    </td>
                    <td><span class="role-chip ${escapeHtml(u.role)}">${escapeHtml(u.role)}</span></td>
                    <td>${u.active ? `<span class="badge badge-found">Active</span>` : `<span class="badge badge-flagged">Suspended</span>`}</td>
                    <td>
                      <button type="button" class="btn btn-outline btn-sm" data-toggle-user="${escapeHtml(u.id)}"
                        ${u.id === state.currentUserId ? 'disabled title="Cannot suspend current admin session"' : ''}>
                        ${u.active ? 'Suspend' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-body">
          <h2 style="font-size:1.1rem;margin-bottom:12px;">Reported Listings Oversight</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>ID &amp; Title</th>
                  <th>Status</th>
                  <th>Quick Action</th>
                </tr>
              </thead>
              <tbody>
                ${state.items.map(item => `
                  <tr>
                    <td>
                      <span class="mono" style="font-size:0.78rem;font-weight:700;">${escapeHtml(item.id)}</span>
                      ${item.flagged ? `<span class="badge badge-flagged">Suspicious</span>` : ''}
                      <div style="font-weight:600;">${escapeHtml(item.title)}</div>
                    </td>
                    <td>
                      <select class="form-control" style="min-width:145px;padding:6px 8px;font-size:0.82rem;" data-admin-status="${escapeHtml(item.id)}">
                        ${ITEM_STATUSES.map(st => `<option value="${escapeHtml(st)}" ${item.status === st ? 'selected' : ''}>${escapeHtml(st)}</option>`).join('')}
                      </select>
                    </td>
                    <td style="display:flex;gap:6px;flex-wrap:wrap;">
                      <button type="button" class="btn btn-outline btn-sm" data-toggle-flag="${escapeHtml(item.id)}">${item.flagged ? 'Clear Flag' : 'Flag'}</button>
                      ${item.status !== 'Returned' ? `<button type="button" class="btn btn-navy btn-sm" data-admin-close-item="${escapeHtml(item.id)}">Mark Returned</button>` : ''}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
}

function wireDashboardEvents(root) {
  root.querySelectorAll('[data-open-item]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = getItemById(btn.getAttribute('data-open-item'));
      if (item) openItemModal(item, renderDashboard);
    });
  });

  // User, Moderator & Admin status updates
  root.querySelectorAll('[data-user-status], [data-mod-status], [data-admin-status]').forEach(sel => {
    sel.addEventListener('change', () => {
      const id = sel.getAttribute('data-user-status') || sel.getAttribute('data-mod-status') || sel.getAttribute('data-admin-status');
      updateItemStatus(id, sel.value);
      showToast(`${id} updated to ${sel.value}`, 'success');
      renderDashboard();
    });
  });

  root.querySelectorAll('[data-save-handover]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-save-handover');
      const val = document.getElementById(`handover-input-${id}`)?.value || '';
      const item = getItemById(id);
      if (item) {
        updateItemStatus(id, item.status, val);
        showToast(`Handover location saved for ${id}`, 'success');
        renderDashboard();
      }
    });
  });

  root.querySelectorAll('[data-toggle-flag]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-toggle-flag');
      const updated = toggleFlagItem(id);
      showToast(`${id} ${updated?.flagged ? 'flagged for review' : 'flag cleared'}.`, 'warning');
      renderDashboard();
    });
  });

  root.querySelectorAll('[data-mark-dup]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-mark-dup');
      markDuplicateItem(id, 'Duplicate Listing');
      showToast(`${id} marked as duplicate & flagged.`, 'warning');
      renderDashboard();
    });
  });

  root.querySelectorAll('[data-mod-escalate]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cid = btn.getAttribute('data-mod-escalate');
      const note = document.getElementById(`mod-note-${cid}`)?.value || '';
      const current = getState().claims.find(c => c.id === cid);
      updateClaimReview(cid, {
        escalated: !current?.escalated,
        moderatorNote: note
      });
      showToast(`Updated escalation status for ${cid}.`, 'warning');
      renderDashboard();
    });
  });

  // Admin actions
  root.querySelectorAll('[data-admin-verify]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cid = btn.getAttribute('data-admin-verify');
      const note = document.getElementById(`admin-note-${cid}`)?.value || 'Ownership proof verified.';
      updateClaimReview(cid, { status: 'Verified', adminDecisionNote: note });
      showToast(`Claim ${cid} marked Verified!`, 'success');
      renderDashboard();
    });
  });

  root.querySelectorAll('[data-admin-return]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cid = btn.getAttribute('data-admin-return');
      const note = document.getElementById(`admin-note-${cid}`)?.value || 'Item handed over and case closed.';
      updateClaimReview(cid, { status: 'Returned', adminDecisionNote: note, markReturned: true });
      showToast(`Claim ${cid} & item marked Returned!`, 'success');
      renderDashboard();
    });
  });

  root.querySelectorAll('[data-admin-reject]').forEach(btn => {
    btn.addEventListener('click', () => {
      const cid = btn.getAttribute('data-admin-reject');
      const note = document.getElementById(`admin-note-${cid}`)?.value || 'Proof insufficient for ownership match.';
      updateClaimReview(cid, { status: 'Rejected', adminDecisionNote: note });
      showToast(`Claim ${cid} rejected.`, 'error');
      renderDashboard();
    });
  });

  root.querySelectorAll('[data-admin-close-item]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-admin-close-item');
      updateItemStatus(id, 'Returned');
      showToast(`${id} marked Returned and closed.`, 'success');
      renderDashboard();
    });
  });

  root.querySelectorAll('[data-toggle-user]').forEach(btn => {
    btn.addEventListener('click', () => {
      const uid = btn.getAttribute('data-toggle-user');
      const updated = toggleUserActive(uid);
      if (updated) {
        showToast(`${updated.name} is now ${updated.active ? 'Active' : 'Suspended'}.`, 'default');
        renderDashboard();
      }
    });
  });
}

function renderDashboard() {
  renderHeader('dashboard');
  renderFooter();

  const state = getState();
  const currentUser = getCurrentUser();
  const root = document.getElementById('dashboard-root');
  if (!root) return;

  if (!currentUser) {
    document.getElementById('dash-title').textContent = 'Sign In Required';
    document.getElementById('dash-subtitle').textContent = 'Use the common login page to sign in as a User, Moderator, or Admin.';
    document.querySelectorAll('#dashboard-role-tabs .seg-tab').forEach(btn => btn.classList.remove('active'));
    root.innerHTML = `
      <div class="empty-state">
        <h3>You are currently signed out</h3>
        <p>Sign in or register as a User, Moderator, or Admin to access your role dashboard.</p>
        <a href="auth.html" class="btn btn-primary btn-lg">Go to Common Login / Register</a>
      </div>
    `;
    return;
  }

  syncRoleTabs();
  const view = resolveActiveView();
  if (view === 'moderator') {
    renderModeratorView(root, state);
  } else if (view === 'admin') {
    renderAdminView(root, state);
  } else {
    renderUserView(root, state, currentUser);
  }

  wireDashboardEvents(root);
}

document.querySelectorAll('#dashboard-role-tabs .seg-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    const view = tab.getAttribute('data-view');
    activeView = view;
    // Also sync demo session to matching role for seamless interactive testing
    const state = getState();
    const matchingUser = state.users.find(u => u.role === view);
    if (matchingUser) {
      switchDemoUser(matchingUser.id);
    }
    renderDashboard();
  });
});

window.addEventListener('findora:session-changed', e => {
  if (e.detail?.role) {
    activeView = e.detail.role;
  }
  renderDashboard();
});
window.addEventListener('findora:data-synced', renderDashboard);

renderDashboard();
initStore().then(renderDashboard);


// Handles User, Moderator, and Admin views with live status dropdowns.
