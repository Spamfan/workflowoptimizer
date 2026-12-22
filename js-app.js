// Prototype Crimson - js-app.js (v0.2.1)
// Master Router, Unified View Coordinator & Lifecycle Controller

const _reg = window.__CRIMSON_VERSIONS__ || await fetch('./versions.json?t=' + Date.now()).then(r => r.ok ? r.json() : ({})).catch(() => ({}));
const _v = (k, fb) => ((_reg.modules?.[k] || fb) + '').replace(/^v/, '');
const [authMod, docsMod, genMod, mgrMod, printMod] = await Promise.all([
  import(`./js-auth.js?v=${_v('js-auth.js', '0.1.4')}`),
  import(`./js-docs.js?v=${_v('js-docs.js', '0.1.7')}`),
  import(`./js-generator.js?v=${_v('js-generator.js', '0.1.11')}`),
  import(`./js-manager.js?v=${_v('js-manager.js', '0.1.6')}`),
  import(`./js-print.js?v=${_v('js-print.js', '0.1.25')}`)
]);

export const APP_VERSION = _reg.app || "v0.2.1";

export function getRuntimeVersions() {
  const mods = _reg.modules || {};
  return {
    "Prototype Crimson": _reg.app || APP_VERSION,
    "js-app.js": mods["js-app.js"] || APP_VERSION,
    "js-auth.js": authMod.AUTH_VERSION,
    "js-docs.js": docsMod.DOCS_VERSION,
    "js-generator.js": genMod.GENERATOR_VERSION,
    "js-manager.js": mgrMod.MANAGER_VERSION,
    "js-print.js": printMod.PRINT_VERSION,
    ...Object.fromEntries(Object.entries(mods).filter(([k]) => k.endsWith('.css'))),
    "index.html": mods["index.html"] || document.querySelector('meta[name="version"]')?.content || "unknown"
  };
}


const loginView = document.getElementById('login-view');
const dashboardView = document.getElementById('dashboard-view');
const btnLogout = document.getElementById('btn-logout');
const btnBack = document.getElementById('btn-back');
const topRightHub = document.getElementById('top-right-hub');
const versionText = document.getElementById('version-text');
const btnManageReports = document.getElementById('btn-manage-reports');

export const DEV_MODE_STORAGE_KEY = 'crimson_dev_mode';

export function isDevMode() {
  return localStorage.getItem(DEV_MODE_STORAGE_KEY) === 'true';
}

export function syncDevModeUI() {
  const devActive = isDevMode();
  if (versionText) {
    versionText.textContent = devActive ? `${APP_VERSION} </dev:ON>` : APP_VERSION;
  }
  const manageBtn = document.getElementById('btn-manage-reports');
  if (manageBtn) {
    manageBtn.style.display = devActive ? 'flex' : 'none';
  }
  const toggleDevEl = document.getElementById('toggle-dev-mode');
  if (toggleDevEl) {
    toggleDevEl.checked = devActive;
  }
}

export function setDevMode(enabled) {
  localStorage.setItem(DEV_MODE_STORAGE_KEY, enabled ? 'true' : 'false');
  syncDevModeUI();
}

let currentView = 'login-view';
let isAuthenticated = false;
let cachedStats = null;

export async function fetchCatalog() {
  try {
    const res = await fetch('./data-stats.json?t=' + Date.now());
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    cachedStats = data;
    return data;
  } catch (err) {
    if (cachedStats) return cachedStats;
    throw err;
  }
}

export function setCachedCatalog(newData) {
  cachedStats = newData;
  lastPingTimestamp = Date.now();
  updateRelativeTimeDisplay();
}


export function openModal(modalEl) {
  if (!modalEl) return;
  modalEl.style.display = 'flex';
  history.pushState({ modalId: modalEl.id }, '', '');
}

export function closeModal(modalEl) {
  if (!modalEl || modalEl.style.display === 'none') return;
  modalEl.style.display = 'none';
  if (history.state && history.state.modalId === modalEl.id) {
    history.back();
  }
}

export function switchView(targetViewId, pushState = true) {
  ['login-view', 'dashboard-view', 'print-view', 'docs-view', 'generator-view', 'manager-view'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });

  const targetEl = document.getElementById(targetViewId);
  if (targetEl) {
    targetEl.style.display = 'flex';
  }

  currentView = targetViewId;
  if (topRightHub) topRightHub.style.display = currentView === 'login-view' ? 'block' : 'none';

  if (currentView === 'dashboard-view') {
    if (btnLogout) btnLogout.style.display = 'inline-flex';
    if (btnBack) btnBack.style.display = 'none';
    if (dashboardView) dashboardView.focus({ preventScroll: true });
  } else if (currentView === 'print-view' || currentView === 'docs-view' || currentView === 'generator-view' || currentView === 'manager-view') {
    if (btnLogout) btnLogout.style.display = 'none';
    if (btnBack) btnBack.style.display = 'inline-flex';
    if (currentView === 'generator-view') genMod.focusGeneratorName();
  } else {
    if (btnLogout) btnLogout.style.display = 'none';
    if (btnBack) btnBack.style.display = 'none';
  }

  if (pushState) {
    history.pushState({ view: targetViewId }, '', '');
  }
}

window.addEventListener('popstate', (e) => {
  let modalDismissed = false;
  const openModals = document.querySelectorAll('.modal-overlay');
  for (const modal of openModals) {
    if (modal.style.display === 'flex') {
      modal.style.display = 'none';
      modalDismissed = true;
    }
  }
  if (modalDismissed) return;

  let dest = (e.state && e.state.view) ? e.state.view : 'login-view';
  if (!isAuthenticated && (dest === 'dashboard-view' || dest === 'print-view' || dest === 'docs-view' || dest === 'generator-view' || dest === 'manager-view')) {
    dest = 'login-view';
  }
  switchView(dest, false);
});


// Live Price Update Trigger & Timestamp Engine
let lastPingTimestamp = null;
let relativeTimeTimer = null;
let isFetchingPing = false;

const SVG_SPIN = `<svg class="spinning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg>`;
const SVG_CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="#10b981" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

function formatRelativeTime(timestamp) {
  if (!timestamp) return 'just now';
  const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  return `${diffHours}h ago`;
}

function updateRelativeTimeDisplay() {
  const pingLastCheckedText = document.getElementById('ping-last-checked-text');
  const pingIcon = document.getElementById('ping-icon');
  if (!pingLastCheckedText || isFetchingPing) return;
  if (!lastPingTimestamp) {
    pingLastCheckedText.textContent = 'Checked for price updates just now';
    if (pingIcon) {
      pingIcon.innerHTML = SVG_CHECK;
      pingIcon.style.display = 'inline-flex';
    }
    return;
  }
  const diffSec = Math.max(0, Math.floor((Date.now() - lastPingTimestamp) / 1000));
  const relStr = formatRelativeTime(lastPingTimestamp);
  pingLastCheckedText.textContent = `Checked for price updates ${relStr}`;
  if (pingIcon) {
    if (diffSec < 60) {
      pingIcon.innerHTML = SVG_CHECK;
      pingIcon.style.display = 'inline-flex';
    } else {
      pingIcon.innerHTML = '';
      pingIcon.style.display = 'none';
    }
  }
}

async function fetchPing(reloadPrintSheet = false) {
  const pingIcon = document.getElementById('ping-icon');
  const pingLastCheckedText = document.getElementById('ping-last-checked-text');
  if (isFetchingPing) return;
  isFetchingPing = true;
  if (pingIcon) {
    pingIcon.innerHTML = SVG_SPIN;
    pingIcon.style.display = 'inline-flex';
  }
  if (pingLastCheckedText) {
    pingLastCheckedText.textContent = 'Checking for price updates...';
  }

  try {
    const minDelay = new Promise(resolve => setTimeout(resolve, 600));
    const [data] = await Promise.all([fetchCatalog(), minDelay]);
    cachedStats = data;
    if (reloadPrintSheet) {
      printMod.updatePrintCatalogCache(data);
      printMod.renderPrintDocument(false);
    }
    lastPingTimestamp = Date.now();
    isFetchingPing = false;
    updateRelativeTimeDisplay();
  } catch (err) {
    isFetchingPing = false;
    if (pingLastCheckedText) pingLastCheckedText.textContent = 'Unable to check price updates';
    if (pingIcon) {
      pingIcon.innerHTML = '';
      pingIcon.style.display = 'none';
    }
  }
}

if (relativeTimeTimer) clearInterval(relativeTimeTimer);
relativeTimeTimer = setInterval(updateRelativeTimeDisplay, 10000);

function handleNavBack() {
  if (currentView === 'print-view' || currentView === 'docs-view' || currentView === 'generator-view' || currentView === 'manager-view') {
    switchView(isAuthenticated ? 'dashboard-view' : 'login-view');
  } else {
    switchView('login-view');
  }
}

printMod.initPrintEngine();
const btnPingTrigger = document.getElementById('btn-ping-trigger');
if (btnPingTrigger) {
  btnPingTrigger.addEventListener('click', () => fetchPing(true));
}
docsMod.initDocsEngine();
genMod.initGeneratorEngine({ fetchCatalog });
mgrMod.initManagerEngine({ fetchCatalog, setCachedCatalog, updatePrintCatalogCache: printMod.updatePrintCatalogCache });

if (btnManageReports) {
  btnManageReports.addEventListener('click', () => {
    mgrMod.openManagerView();
    switchView('manager-view');
  });
}



function showManifestModal() {
  const listBody = document.getElementById('manifest-list-body');
  if (listBody) {
    const liveVersions = getRuntimeVersions();
    listBody.innerHTML = Object.entries(liveVersions)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([mod, ver]) => `<tr><td>${mod}</td><td style="text-align: right;"><code>${ver}</code></td></tr>`)
      .join('');
  }
  const toggleDevEl = document.getElementById('toggle-dev-mode');
  if (toggleDevEl) {
    toggleDevEl.checked = isDevMode();
  }
  openModal(document.getElementById('manifest-modal'));
}

document.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) {
    if (e.target.id === 'print-reset-modal') {
      e.target.style.display = 'none';
    } else {
      closeModal(e.target);
    }
    return;
  }

  const actionEl = e.target.closest('[data-action]');
  if (!actionEl) return;

  const { action, viewTarget, modalTarget, actionIntent } = actionEl.dataset;
  if (action === 'view') {
    if (viewTarget) switchView(viewTarget);
    if (actionIntent === 'print-edlps') {
      printMod.openPrintPreview('');
      fetchPing(false);
    }
  } else if (action === 'open-modal') {
    if (modalTarget === 'manifest-modal') {
      showManifestModal();
    } else {
      const modalEl = document.getElementById(modalTarget);
      if (modalEl) openModal(modalEl);
    }
  } else if (action === 'close-modal') {
    const modalEl = actionEl.closest('.modal-overlay');
    if (modalEl) closeModal(modalEl);
  } else if (action === 'nav-back') {
    handleNavBack();
  } else if (action === 'logout') {
    authMod.logout();
  }
});

document.addEventListener('keydown', (e) => {
  const card = e.target.closest?.('.dash-card[role="button"]');
  if (!card) return;
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); return; }
  if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
  const grid = card.closest('.dashboard-grid');
  const cards = grid ? [...grid.querySelectorAll('.dash-card[role="button"]')].filter(el => el.offsetParent !== null) : [];
  const idx = cards.indexOf(card);
  if (idx < 0 || cards.length < 2) return;
  e.preventDefault();
  const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length);
  let next = idx + (e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowDown' ? cols : -cols);
  if (e.key === 'ArrowDown' && next >= cards.length && Math.floor(idx / cols) < Math.floor((cards.length - 1) / cols)) next = cards.length - 1;
  if (next >= 0 && next < cards.length) cards[next].focus();
});

const toggleDevModeInput = document.getElementById('toggle-dev-mode');
if (toggleDevModeInput) {
  toggleDevModeInput.addEventListener('change', (e) => {
    setDevMode(e.target.checked);
  });
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal(document.getElementById('terms-modal'));
    closeModal(document.getElementById('manifest-modal'));
    const resetModal = document.getElementById('print-reset-modal');
    if (resetModal) resetModal.style.display = 'none';
  }
});

// Bootstrap
authMod.initAuth({
  onSuccess: () => {
    isAuthenticated = true;
    switchView('dashboard-view');
  }
});

syncDevModeUI();
history.replaceState({ view: 'login-view' }, '', '');
switchView('login-view', false);
