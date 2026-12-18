import {
  CATEGORIES,
  VENUE_TYPES,
  addItem,
  updateItemStatus,
  getItems,
  getCurrentUser,
  maskEmail,
  initStore
} from '../store.js';
import { findMatchesForItem } from '../matching.js';
import { renderHeader, renderFooter, renderItemCard, showToast, escapeHtml, openItemModal } from '../ui.js';

let reportType = new URLSearchParams(window.location.search).get('type') === 'FOUND' ? 'FOUND' : 'LOST';
let uploadedImageDataUrl = '';

function populateSelects() {
  const catSel = document.getElementById('item-category');
  const venueSel = document.getElementById('item-venue');
  if (catSel) {
    catSel.innerHTML = CATEGORIES.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
  }
  if (venueSel) {
    venueSel.innerHTML = VENUE_TYPES.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
  }
  const dateInput = document.getElementById('item-date');
  if (dateInput && !dateInput.value) {
    dateInput.value = new Date().toISOString().slice(0, 10);
  }
}

function syncReportTypeUI() {
  document.querySelectorAll('#report-type-tabs .seg-tab').forEach(tab => {
    const t = tab.getAttribute('data-type');
    tab.classList.remove('active-lost', 'active-found');
    if (t === reportType) {
      tab.classList.add(reportType === 'LOST' ? 'active-lost' : 'active-found');
    }
  });

  const dateLabel = document.getElementById('date-label');
  const handoverGroup = document.getElementById('handover-group');
  const submitBtn = document.getElementById('submit-report-btn');

  if (reportType === 'LOST') {
    dateLabel.textContent = 'Date Lost *';
    handoverGroup.style.display = 'none';
    submitBtn.className = 'btn btn-lost btn-lg';
    submitBtn.textContent = 'Publish Lost Report';
  } else {
    dateLabel.textContent = 'Date Found *';
    handoverGroup.style.display = 'flex';
    submitBtn.className = 'btn btn-found btn-lg';
    submitBtn.textContent = 'Publish Found Report';
  }

  updateLivePreview();
}

function updateLivePreview() {
  const user = getCurrentUser();
  const preview = document.getElementById('live-card-preview');
  if (!preview) return;

  const mockItem = {
    id: 'PREVIEW',
    type: reportType,
    title: document.getElementById('item-title').value.trim() || (reportType === 'LOST' ? 'Lost Item Title' : 'Found Item Title'),
    category: document.getElementById('item-category').value || 'ID Card',
    venueType: document.getElementById('item-venue').value || 'College',
    location: document.getElementById('item-location').value.trim() || 'Specific location / spot',
    dateOccurred: document.getElementById('item-date').value || new Date().toISOString().slice(0, 10),
    description: document.getElementById('item-desc').value.trim() || 'Your public description will appear here without private verification details.',
    imageUrl: uploadedImageDataUrl,
    reporterName: user ? user.name : 'Community Member',
    contactMasked: user ? maskEmail(user.email) : 'u***@findora.org',
    status: 'Reported'
  };

  preview.innerHTML = renderItemCard(mockItem, { showClaimAction: false });
}

document.querySelectorAll('#report-type-tabs .seg-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    reportType = tab.getAttribute('data-type');
    syncReportTypeUI();
  });
});

['item-title', 'item-category', 'item-venue', 'item-location', 'item-date', 'item-desc'].forEach(id => {
  document.getElementById(id)?.addEventListener('input', updateLivePreview);
  document.getElementById(id)?.addEventListener('change', updateLivePreview);
});

document.getElementById('item-image-input')?.addEventListener('change', e => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    uploadedImageDataUrl = String(reader.result || '');
    document.getElementById('upload-label-text').innerHTML = `<strong>Attached:</strong> ${escapeHtml(file.name)}`;
    updateLivePreview();
  };
  reader.readAsDataURL(file);
});

document.getElementById('report-item-form')?.addEventListener('submit', e => {
  e.preventDefault();

  const created = addItem({
    type: reportType,
    title: document.getElementById('item-title').value,
    category: document.getElementById('item-category').value,
    venueType: document.getElementById('item-venue').value,
    location: document.getElementById('item-location').value,
    dateOccurred: document.getElementById('item-date').value,
    description: document.getElementById('item-desc').value,
    privateVerificationHint: document.getElementById('item-secret').value,
    handoverSpot: document.getElementById('item-handover').value,
    imageUrl: uploadedImageDataUrl
  });

  // Step 03: Check for immediate possible matches
  const matches = findMatchesForItem(created, getItems(), 55);
  const banner = document.getElementById('match-result-banner');

  if (matches.length > 0) {
    const top = matches[0];
    updateItemStatus(created.id, 'Possible Match');
    updateItemStatus(top.item.id, 'Possible Match');

    banner.style.display = 'block';
    banner.innerHTML = `
      <div class="alert-box alert-match" style="justify-content:space-between;align-items:center;flex-wrap:wrap;">
        <div>
          <strong>Possible Match Detected (${top.score}% confidence)!</strong><br>
          Your report <strong>${escapeHtml(created.id)}</strong> may match <strong>${escapeHtml(top.item.id)}: ${escapeHtml(top.item.title)}</strong> (${escapeHtml(top.reasons.join(', '))}).
        </div>
        <button type="button" class="btn btn-navy btn-sm" id="inspect-matched-btn">Inspect Match</button>
      </div>
    `;
    document.getElementById('inspect-matched-btn')?.addEventListener('click', () => {
      openItemModal(top.item);
    });
    showToast(`${created.id} published & matched with ${top.item.id}!`, 'success');
  } else {
    banner.style.display = 'block';
    banner.innerHTML = `
      <div class="alert-box alert-info" style="justify-content:space-between;align-items:center;flex-wrap:wrap;">
        <div>
          <strong>Report Published (${escapeHtml(created.id)})!</strong> It is now live and searchable in Browse Listings.
        </div>
        <a href="browse.html" class="btn btn-primary btn-sm">View in Browse</a>
      </div>
    `;
    showToast(`${created.id} published successfully!`, 'success');
  }

  e.target.reset();
  uploadedImageDataUrl = '';
  document.getElementById('upload-label-text').innerHTML = `<strong>Click to attach an image</strong> (PNG, JPG) — stored locally in preview mode`;
  populateSelects();
  syncReportTypeUI();
  renderHeader('report');
});

function init() {
  renderHeader('report');
  renderFooter();
  populateSelects();
  syncReportTypeUI();
}

window.addEventListener('findora:session-changed', init);
window.addEventListener('findora:data-synced', init);
init();
initStore().then(init);


// Runs findMatchesForItem immediately after publishing a new report.
