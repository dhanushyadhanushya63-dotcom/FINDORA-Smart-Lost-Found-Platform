/**
 * FINDORA – Frontend State & Mock Data Store (localStorage backed)
 * ---------------------------------------------------------------------------
 * Designed to mirror the planned MySQL tables (users, items, categories,
 * item_images, claims, notifications) and future Java Spring Boot REST APIs.
 */

const STORAGE_KEY = 'findora_platform_state_v3';
export const API_BASE = 'http://localhost:8080/api';

let backendConnected = false;
let initPromise = null;

export function isBackendConnected() {
  return backendConnected;
}

async function apiRequest(path, options = {}, timeoutMs = 1500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: controller.signal,
      ...options
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export async function initStore(force = false) {
  if (initPromise && !force) return initPromise;
  initPromise = (async () => {
    try {
      const data = await apiRequest('/bootstrap', { method: 'GET' }, 1000);
      if (data && Array.isArray(data.items) && Array.isArray(data.users)) {
        const local = loadState();
        const merged = {
          currentUserId: local.currentUserId || (data.users[0]?.id ?? null),
          users: data.users,
          items: data.items,
          claims: data.claims || [],
          notifications: data.notifications || []
        };
        saveState(merged);
        backendConnected = true;
        return merged;
      }
    } catch {
      backendConnected = false;
    }
    return loadState();
  })();
  return initPromise;
}

function syncMutation(path, method, body) {
  if (!backendConnected) return;
  apiRequest(path, {
    method,
    body: body ? JSON.stringify(body) : undefined
  }, 4000)
    .then(() => initStore(true))
    .then(() => {
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent('findora:data-synced'));
      }
    })
    .catch(() => {});
}

export const ITEM_STATUSES = [
  'Reported',
  'Possible Match',
  'Claim Pending',
  'Verified',
  'Returned'
];

export const CATEGORIES = [
  { id: 'id-card', name: 'ID Card', icon: 'badge' },
  { id: 'keys', name: 'Keys', icon: 'key' },
  { id: 'bag', name: 'Bag', icon: 'briefcase' },
  { id: 'phone', name: 'Phone', icon: 'smartphone' },
  { id: 'wallet', name: 'Wallet', icon: 'wallet' },
  { id: 'electronics', name: 'Electronics', icon: 'laptop' },
  { id: 'documents', name: 'Documents', icon: 'file' },
  { id: 'accessories', name: 'Accessories', icon: 'watch' }
];

export const VENUE_TYPES = [
  'College',
  'Office',
  'Mall',
  'Station',
  'Public Space'
];

export const API_ENDPOINTS = {
  auth: '/api/auth/login',
  register: '/api/auth/register',
  items: '/api/items',
  claims: '/api/claims',
  notifications: '/api/notifications',
  users: '/api/users'
};

function createInitialSeed() {
  return {
    currentUserId: 'usr-1',
    users: [
      {
        id: 'usr-1',
        name: 'Dhanushya',
        email: 'dhanushya@campus.edu',
        phone: '+91 98765 43210',
        role: 'user',
        organization: 'Metro Engineering College',
        active: true,
        joinedAt: '2026-11-12'
      },
      {
        id: 'mod-1',
        name: 'Ariprakash',
        email: 'ariprakash.mod@findora.org',
        phone: '+91 99001 55667',
        role: 'moderator',
        organization: 'Campus Security & Helpdesk',
        active: true,
        joinedAt: '2026-10-05'
      },
      {
        id: 'adm-1',
        name: 'Thavi',
        email: 'thavi.admin@findora.org',
        phone: '+91 98400 77889',
        role: 'admin',
        organization: 'FINDORA Operations Admin',
        active: true,
        joinedAt: '2026-09-01'
      }
    ],
    items: [
      {
        id: 'ITM-1001',
        type: 'LOST',
        title: 'College Student ID Card (Blue Lanyard)',
        category: 'ID Card',
        venueType: 'College',
        location: 'Central Library – 2nd Floor Reading Hall',
        dateOccurred: '2026-12-17',
        description: 'Lost my laminated college ID card in a navy blue lanyard holder with a metallic clip after evening study hours.',
        privateVerificationHint: 'Roll No ends with 4092; photo wears spectacles; sticker on back.',
        imageUrl: '',
        reporterId: 'usr-1',
        reporterName: 'Dhanushya',
        contactMasked: 'd***@campus.edu',
        status: 'Possible Match',
        flagged: false,
        duplicateOf: null,
        handoverSpot: '',
        createdAt: '2026-12-17T18:20:00'
      },
      {
        id: 'ITM-1002',
        type: 'FOUND',
        title: 'Student ID Card with Navy Lanyard Found',
        category: 'ID Card',
        venueType: 'College',
        location: 'Library Courtyard / Cafeteria Entrance',
        dateOccurred: '2026-12-17',
        description: 'Found a student ID card inside a transparent sleeve with a navy lanyard near the cafeteria steps. Submitted to helpdesk.',
        privateVerificationHint: 'Must confirm student roll number suffix and department printed on card.',
        imageUrl: '',
        reporterId: 'mod-1',
        reporterName: 'Ariprakash',
        contactMasked: 'a***@findora.org',
        status: 'Possible Match',
        flagged: false,
        duplicateOf: null,
        handoverSpot: 'Main Block Helpdesk Counter',
        createdAt: '2026-12-17T19:05:00'
      },
      {
        id: 'ITM-1003',
        type: 'FOUND',
        title: 'Silver Keychain with 3 Keys & Bike Fob',
        category: 'Keys',
        venueType: 'Mall',
        location: 'Orion City Mall – Basement Parking B2',
        dateOccurred: '2026-12-16',
        description: 'Three brass house keys and a black two-wheeler key fob found near Pillar 14 in B2 parking.',
        privateVerificationHint: 'Keychain carries an engraved tag with two initials and bike brand.',
        imageUrl: '',
        reporterId: 'mod-1',
        reporterName: 'Ariprakash',
        contactMasked: 'a***@findora.org',
        status: 'Claim Pending',
        flagged: false,
        duplicateOf: null,
        handoverSpot: 'Mall Customer Care Desk (Ground Floor)',
        createdAt: '2026-12-16T15:30:00'
      },
      {
        id: 'ITM-1004',
        type: 'LOST',
        title: 'Matte Black Dell Laptop Backpack',
        category: 'Bag',
        venueType: 'Station',
        location: 'Central Metro Station – Platform 2',
        dateOccurred: '2026-12-15',
        description: '15-inch matte black backpack containing notebooks, charger, and a steel water bottle left on the bench.',
        privateVerificationHint: 'Inside front pocket has a red USB drive and notebook with name on first page.',
        imageUrl: '',
        reporterId: 'usr-1',
        reporterName: 'Dhanushya',
        contactMasked: 'd***@campus.edu',
        status: 'Reported',
        flagged: false,
        duplicateOf: null,
        handoverSpot: '',
        createdAt: '2026-12-15T09:10:00'
      },
      {
        id: 'ITM-1005',
        type: 'FOUND',
        title: 'Tan Leather Bi-fold Wallet',
        category: 'Wallet',
        venueType: 'Office',
        location: 'TechPark Tower B – Cafeteria Seating',
        dateOccurred: '2026-12-14',
        description: 'Found a tan leather wallet on a corner table during lunch hour. Contains cards; handed over safely.',
        privateVerificationHint: 'Owner must state bank card last 4 digits or exact ID inside wallet.',
        imageUrl: '',
        reporterId: 'mod-1',
        reporterName: 'Ariprakash',
        contactMasked: 'a***@findora.org',
        status: 'Verified',
        flagged: false,
        duplicateOf: null,
        handoverSpot: 'Tower B Reception Security',
        createdAt: '2026-12-14T13:45:00'
      },
      {
        id: 'ITM-1006',
        type: 'FOUND',
        title: 'Wireless Earbuds Charging Case (White)',
        category: 'Electronics',
        venueType: 'Public Space',
        location: 'Botanical Park – North Gate Jogging Track',
        dateOccurred: '2026-12-12',
        description: 'White wireless earbuds inside charging case with a dark green silicone protective sleeve.',
        privateVerificationHint: 'Silicone case has a small scuff mark and custom engraving inside lid.',
        imageUrl: '',
        reporterId: 'mod-1',
        reporterName: 'Ariprakash',
        contactMasked: 'a***@findora.org',
        status: 'Returned',
        flagged: false,
        duplicateOf: null,
        handoverSpot: 'North Gate Park Office',
        createdAt: '2026-12-12T07:50:00'
      },
      {
        id: 'ITM-1007',
        type: 'LOST',
        title: 'Dark Blue Smartphone with Clear Case',
        category: 'Phone',
        venueType: 'Mall',
        location: 'Orion City Mall – Food Court',
        dateOccurred: '2026-12-17',
        description: '6.5-inch dark blue smartphone in a transparent case. Battery was around 15% when misplaced.',
        privateVerificationHint: 'Lock screen wallpaper shows mountain sunset; IMEI last 4 digits 8831.',
        imageUrl: '',
        reporterId: 'usr-1',
        reporterName: 'Dhanushya',
        contactMasked: 'd***@campus.edu',
        status: 'Reported',
        flagged: false,
        duplicateOf: null,
        handoverSpot: '',
        createdAt: '2026-12-17T20:15:00'
      }
    ],
    claims: [
      {
        id: 'CLM-501',
        itemId: 'ITM-1003',
        claimantId: 'usr-1',
        claimantName: 'Dhanushya',
        proofSummary: 'The black bike fob is for a Yamaha FZ and the brass tag has initials D.R. engraved on the back.',
        contactInfo: 'dhanushya@campus.edu',
        status: 'Claim Pending',
        escalated: false,
        moderatorNote: 'Description aligns closely; awaiting Admin sign-off.',
        adminDecisionNote: '',
        createdAt: '2026-12-17T10:30:00'
      },
      {
        id: 'CLM-502',
        itemId: 'ITM-1005',
        claimantId: 'usr-1',
        claimantName: 'Dhanushya',
        proofSummary: 'Contains HDFC debit card ending 3914 and a metro smart card with blue sticker.',
        contactInfo: 'dhanushya@campus.edu',
        status: 'Verified',
        escalated: false,
        moderatorNote: 'Verified details with security desk.',
        adminDecisionNote: 'Approved for pickup at Tower B Reception with photo ID.',
        createdAt: '2026-12-15T11:20:00'
      }
    ],
    notifications: [
      {
        id: 'NTF-1',
        userId: 'usr-1',
        title: 'Possible Match Found!',
        message: 'Your lost "College Student ID Card" has a potential match: ITM-1002 (Found at Library Courtyard).',
        type: 'match',
        read: false,
        createdAt: '2026-12-17T19:10:00'
      },
      {
        id: 'NTF-2',
        userId: 'usr-1',
        title: 'Claim Verified for Pickup',
        message: 'Admin verified your claim CLM-502 for Tan Leather Bi-fold Wallet. Ready at Tower B Reception.',
        type: 'verified',
        read: false,
        createdAt: '2026-12-16T09:00:00'
      },
      {
        id: 'NTF-3',
        userId: 'adm-1',
        title: 'New Claim Request Pending Review',
        message: 'Claim CLM-501 submitted for Silver Keychain (ITM-1003). Review ownership proof.',
        type: 'claim',
        read: false,
        createdAt: '2026-12-17T10:35:00'
      }
    ]
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeed();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return createInitialSeed();
  }
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function resetDemoData() {
  const seed = createInitialSeed();
  saveState(seed);
  return seed;
}

export function maskEmail(email = '') {
  const [local, domain] = email.split('@');
  if (!domain) return 'Verified User';
  return `${local.slice(0, 1)}***@${domain}`;
}

export function getState() {
  return loadState();
}

export function getCurrentUser() {
  const state = loadState();
  return state.users.find(u => u.id === state.currentUserId) || null;
}

export function switchDemoUser(userId) {
  const state = loadState();
  const target = state.users.find(u => u.id === userId);
  if (!target) return null;
  state.currentUserId = target.id;
  saveState(state);
  return target;
}

export function loginWithCredentials(email, password = '', expectedRole = '') {
  const state = loadState();
  const user = state.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user) return { ok: false, error: 'No account found with that email. Try registering or pick a demo role.' };
  if (!user.active) return { ok: false, error: 'This account has been suspended by an Administrator.' };
  const expectedPass = user.password || 'demo1234';
  if (password && password !== expectedPass) {
    return { ok: false, error: 'Incorrect password. (Demo accounts use: demo1234)' };
  }
  if (expectedRole && user.role !== expectedRole) {
    return { ok: false, error: `This email belongs to a ${user.role.toUpperCase()} account. Switch role tab or use a ${expectedRole.toUpperCase()} email.` };
  }
  state.currentUserId = user.id;
  saveState(state);
  syncMutation('/auth/login', 'POST', { email, password, expectedRole });
  return { ok: true, user };
}

export function registerUser({ name, email, phone, organization, password = '', role = 'user' }) {
  const state = loadState();
  const exists = state.users.some(u => u.email.toLowerCase() === email.trim().toLowerCase());
  if (exists) {
    return { ok: false, error: 'An account with this email already exists.' };
  }
  const allowedRoles = new Set(['user', 'moderator', 'admin']);
  const safeRole = allowedRoles.has(role) ? role : 'user';
  const newUser = {
    id: `${safeRole.slice(0, 3)}-${Date.now().toString().slice(-5)}`,
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    organization: organization.trim() || 'Community Member',
    password: password || 'demo1234',
    role: safeRole,
    active: true,
    joinedAt: new Date().toISOString().slice(0, 10)
  };
  state.users.push(newUser);
  state.currentUserId = newUser.id;
  saveState(state);
  syncMutation('/auth/register', 'POST', {
    name: newUser.name,
    email: newUser.email,
    phone: newUser.phone,
    organization: newUser.organization,
    password: newUser.password,
    role: newUser.role
  });
  return { ok: true, user: newUser };
}

export function logoutUser() {
  const state = loadState();
  state.currentUserId = null;
  saveState(state);
}

export function getItems() {
  return loadState().items;
}

export function getItemById(id) {
  return loadState().items.find(i => i.id === id) || null;
}

export function addItem(payload) {
  // Future Spring Boot API: POST /api/items
  const state = loadState();
  const user = state.users.find(u => u.id === state.currentUserId) || {
    id: 'guest',
    name: payload.reporterName || 'Community Member',
    email: payload.reporterEmail || 'user@findora.org'
  };

  const nextNum = 1001 + state.items.length;
  const newItem = {
    id: `ITM-${nextNum}`,
    type: payload.type, // 'LOST' | 'FOUND'
    title: payload.title.trim(),
    category: payload.category,
    venueType: payload.venueType,
    location: payload.location.trim(),
    dateOccurred: payload.dateOccurred,
    description: payload.description.trim(),
    privateVerificationHint: payload.privateVerificationHint.trim(),
    imageUrl: payload.imageUrl || '',
    reporterId: user.id,
    reporterName: user.name,
    contactMasked: maskEmail(user.email),
    status: payload.initialStatus || 'Reported',
    flagged: false,
    duplicateOf: null,
    handoverSpot: payload.handoverSpot ? payload.handoverSpot.trim() : '',
    createdAt: new Date().toISOString()
  };

  state.items.unshift(newItem);
  state.notifications.unshift({
    id: `NTF-${Date.now().toString().slice(-5)}`,
    userId: user.id,
    title: `${newItem.type === 'LOST' ? 'Lost' : 'Found'} Report Published`,
    message: `${newItem.id}: "${newItem.title}" is now live and searchable.`,
    type: 'info',
    read: false,
    createdAt: new Date().toISOString()
  });

  saveState(state);
  syncMutation('/items', 'POST', { ...payload, reporterId: user.id });
  return newItem;
}

export function updateItemStatus(itemId, newStatus, note = '') {
  const state = loadState();
  const item = state.items.find(i => i.id === itemId);
  if (!item) return null;
  item.status = newStatus;
  if (note) item.handoverSpot = note;

  state.notifications.unshift({
    id: `NTF-${Date.now().toString().slice(-5)}`,
    userId: item.reporterId,
    title: `Item Status Updated: ${newStatus}`,
    message: `${item.id} ("${item.title}") moved to ${newStatus}.`,
    type: newStatus === 'Returned' ? 'verified' : 'info',
    read: false,
    createdAt: new Date().toISOString()
  });

  saveState(state);
  syncMutation(`/items/${encodeURIComponent(itemId)}/status`, 'PATCH', { status: newStatus, handoverSpot: note });
  return item;
}

export function toggleFlagItem(itemId, reason = '') {
  const state = loadState();
  const item = state.items.find(i => i.id === itemId);
  if (!item) return null;
  item.flagged = !item.flagged;
  if (reason) item.flagReason = reason;
  saveState(state);
  syncMutation(`/items/${encodeURIComponent(itemId)}/flag`, 'PATCH');
  return item;
}

export function markDuplicateItem(itemId, originalId) {
  const state = loadState();
  const item = state.items.find(i => i.id === itemId);
  if (!item) return null;
  item.duplicateOf = originalId || 'Merged Duplicate';
  item.flagged = true;
  saveState(state);
  syncMutation(`/items/${encodeURIComponent(itemId)}/duplicate`, 'PATCH', { originalId });
  return item;
}

export function getClaims() {
  return loadState().claims;
}

export function submitClaim({ itemId, proofSummary, contactInfo }) {
  // Future Spring Boot API: POST /api/claims
  const state = loadState();
  const user = state.users.find(u => u.id === state.currentUserId);
  const item = state.items.find(i => i.id === itemId);
  if (!item) return { ok: false, error: 'Item not found.' };

  const newClaim = {
    id: `CLM-${501 + state.claims.length}`,
    itemId,
    claimantId: user ? user.id : 'guest',
    claimantName: user ? user.name : 'Guest Claimant',
    proofSummary: proofSummary.trim(),
    contactInfo: contactInfo.trim(),
    status: 'Claim Pending',
    escalated: false,
    moderatorNote: '',
    adminDecisionNote: '',
    createdAt: new Date().toISOString()
  };

  state.claims.unshift(newClaim);
  item.status = 'Claim Pending';

  state.notifications.unshift({
    id: `NTF-${Date.now().toString().slice(-5)}`,
    userId: item.reporterId,
    title: 'New Ownership Claim Submitted',
    message: `Claim ${newClaim.id} was filed for ${item.id} ("${item.title}").`,
    type: 'claim',
    read: false,
    createdAt: new Date().toISOString()
  });

  saveState(state);
  syncMutation('/claims', 'POST', {
    itemId,
    claimantId: newClaim.claimantId,
    proofSummary,
    contactInfo
  });
  return { ok: true, claim: newClaim };
}

export function updateClaimReview(claimId, { status, escalated, moderatorNote, adminDecisionNote, markReturned }) {
  const state = loadState();
  const claim = state.claims.find(c => c.id === claimId);
  if (!claim) return null;

  if (status) claim.status = status;
  if (typeof escalated === 'boolean') claim.escalated = escalated;
  if (typeof moderatorNote === 'string') claim.moderatorNote = moderatorNote;
  if (typeof adminDecisionNote === 'string') claim.adminDecisionNote = adminDecisionNote;

  const item = state.items.find(i => i.id === claim.itemId);
  if (item) {
    if (markReturned) {
      item.status = 'Returned';
      claim.status = 'Returned';
    } else if (status === 'Verified') {
      item.status = 'Verified';
    } else if (status === 'Rejected') {
      item.status = 'Reported';
    }
  }

  state.notifications.unshift({
    id: `NTF-${Date.now().toString().slice(-5)}`,
    userId: claim.claimantId,
    title: `Claim ${claim.id}: ${claim.status}`,
    message: adminDecisionNote || moderatorNote || `Status updated for item ${claim.itemId}.`,
    type: claim.status === 'Verified' || claim.status === 'Returned' ? 'verified' : 'info',
    read: false,
    createdAt: new Date().toISOString()
  });

  saveState(state);
  syncMutation(`/claims/${encodeURIComponent(claimId)}/review`, 'PATCH', {
    status,
    escalated,
    moderatorNote,
    adminDecisionNote,
    markReturned
  });
  return claim;
}

export function toggleUserActive(userId) {
  const state = loadState();
  const user = state.users.find(u => u.id === userId);
  if (!user || user.id === state.currentUserId) return null;
  user.active = !user.active;
  saveState(state);
  syncMutation(`/users/${encodeURIComponent(userId)}/toggle-active`, 'PATCH');
  return user;
}

export function getNotificationsForCurrentUser() {
  const state = loadState();
  const user = state.users.find(u => u.id === state.currentUserId);
  if (!user) return [];
  if (user.role === 'admin' || user.role === 'moderator') {
    return state.notifications;
  }
  return state.notifications.filter(n => n.userId === user.id || n.userId === 'all');
}

export function markAllNotificationsRead() {
  const state = loadState();
  state.notifications.forEach(n => { n.read = true; });
  saveState(state);
  syncMutation('/notifications/read-all', 'PATCH');
}

export function getPlatformStats() {
  const state = loadState();
  const items = state.items;
  return {
    totalReports: items.length,
    lostCount: items.filter(i => i.type === 'LOST').length,
    foundCount: items.filter(i => i.type === 'FOUND').length,
    possibleMatches: items.filter(i => i.status === 'Possible Match').length,
    pendingClaims: state.claims.filter(c => c.status === 'Claim Pending').length,
    returnedCount: items.filter(i => i.status === 'Returned').length
  };
}


// Offline-first store automatically syncs with Spring Boot API when available.
