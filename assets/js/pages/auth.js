import {
  getState,
  getCurrentUser,
  loginWithCredentials,
  registerUser,
  switchDemoUser,
  logoutUser,
  resetDemoData,
  initStore
} from '../store.js';
import { renderHeader, renderFooter, showToast, escapeHtml } from '../ui.js';

function renderAuthPage() {
  renderHeader('auth');
  renderFooter();

  const user = getCurrentUser();
  const state = getState();

  const sessionBox = document.getElementById('current-session-box');
  if (sessionBox) {
    if (user) {
      sessionBox.innerHTML = `
        <div style="padding:12px;border-radius:10px;background:var(--bg-canvas);border:1px solid var(--border-light);">
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
            <strong>${escapeHtml(user.name)}</strong>
            <span class="role-chip ${escapeHtml(user.role)}">${escapeHtml(user.role)}</span>
          </div>
          <div style="font-size:0.82rem;color:var(--ink-secondary);">${escapeHtml(user.email)}</div>
          <div style="font-size:0.78rem;color:var(--ink-muted);margin-top:2px;">${escapeHtml(user.organization)}</div>
        </div>
      `;
    } else {
      sessionBox.innerHTML = `<div style="font-size:0.86rem;color:var(--ink-muted);">Not signed in. Use Sign In or pick a demo role below.</div>`;
    }
  }

  const demoList = document.getElementById('demo-accounts-list');
  if (demoList) {
    demoList.innerHTML = state.users.map(u => `
      <div style="padding:10px 12px;border:1px solid var(--border-light);border-radius:10px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
        <div>
          <div style="font-weight:600;font-size:0.88rem;">${escapeHtml(u.name)} <span class="role-chip ${escapeHtml(u.role)}">${escapeHtml(u.role)}</span></div>
          <div style="font-size:0.76rem;color:var(--ink-muted);">${escapeHtml(u.email)}</div>
        </div>
        <button type="button" class="btn btn-outline btn-sm" data-demo-login="${escapeHtml(u.id)}">
          ${user && user.id === u.id ? 'Active' : 'Use Role'}
        </button>
      </div>
    `).join('');

    demoList.querySelectorAll('[data-demo-login]').forEach(btn => {
      btn.addEventListener('click', () => {
        const switched = switchDemoUser(btn.getAttribute('data-demo-login'));
        if (switched) {
          showToast(`Signed in as ${switched.name} (${switched.role})`, 'success');
          renderAuthPage();
        }
      });
    });
  }
}

let selectedLoginRole = 'user';

function syncLoginRoleUI() {
  document.querySelectorAll('#login-role-tabs .seg-tab').forEach(tab => {
    tab.classList.toggle('active', tab.getAttribute('data-login-role') === selectedLoginRole);
  });
  const btn = document.getElementById('login-submit-btn');
  const label = selectedLoginRole.charAt(0).toUpperCase() + selectedLoginRole.slice(1);
  if (btn) btn.textContent = `Sign In as ${label}`;

  const state = getState();
  const sample = state.users.find(u => u.role === selectedLoginRole);
  const emailInput = document.getElementById('login-email');
  if (sample && emailInput) {
    emailInput.value = sample.email;
  }
}

document.querySelectorAll('#login-role-tabs .seg-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    selectedLoginRole = tab.getAttribute('data-login-role');
    syncLoginRoleUI();
  });
});

// Mode switcher (Sign In vs Register)
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
document.querySelectorAll('#auth-mode-tabs .seg-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('#auth-mode-tabs .seg-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const mode = tab.getAttribute('data-mode');
    loginForm.style.display = mode === 'login' ? 'flex' : 'none';
    registerForm.style.display = mode === 'register' ? 'flex' : 'none';
  });
});

loginForm?.addEventListener('submit', e => {
  e.preventDefault();
  const email = document.getElementById('login-email').value;
  const password = document.getElementById('login-password').value;
  const res = loginWithCredentials(email, password, selectedLoginRole);
  if (!res.ok) {
    showToast(res.error, 'error');
    return;
  }
  showToast(`Welcome back, ${res.user.name} (${res.user.role})!`, 'success');
  window.location.href = 'dashboard.html';
});

registerForm?.addEventListener('submit', e => {
  e.preventDefault();
  const res = registerUser({
    name: document.getElementById('reg-name').value,
    role: document.getElementById('reg-role').value,
    organization: document.getElementById('reg-org').value,
    email: document.getElementById('reg-email').value,
    phone: document.getElementById('reg-phone').value,
    password: document.getElementById('reg-password').value
  });
  if (!res.ok) {
    showToast(res.error, 'error');
    return;
  }
  showToast(`Account created as ${res.user.role.toUpperCase()}!`, 'success');
  window.location.href = 'dashboard.html';
});

document.getElementById('logout-btn')?.addEventListener('click', () => {
  logoutUser();
  showToast('Signed out.', 'default');
  renderAuthPage();
});

document.getElementById('reset-demo-btn')?.addEventListener('click', () => {
  resetDemoData();
  showToast('Demo data restored to defaults.', 'success');
  renderAuthPage();
});

window.addEventListener('findora:session-changed', renderAuthPage);
window.addEventListener('findora:data-synced', renderAuthPage);
renderAuthPage();
initStore().then(renderAuthPage);


// Validates role selection against Dhanushya (user), Ariprakash (moderator), and Thavi (admin).
