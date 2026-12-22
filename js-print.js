// Prototype Crimson - js-print.js (v0.1.25)
// Print Likely EDLP Price Engine

export const PRINT_VERSION = "v0.1.25";

const PRINT_TOP_HTML = `<div id="print-view" style="display: none;">
  <div class="print-controls-bar">
    <div class="print-controls-left">
      <button id="btn-print-reset" class="pill-btn btn-reset-caution" title="Reset list to defaults"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"/></svg><span>Reset all</span></button>
      <button id="btn-print-undo" class="pill-btn btn-secondary btn-history-ctrl" title="Undo (Ctrl+Z)" disabled><span>↶ Undo</span><span class="hotkey-hint">(Ctrl+Z)</span></button>
      <button id="btn-print-redo" class="pill-btn btn-secondary btn-history-ctrl" title="Redo (Ctrl+Y)" disabled><span>↷ Redo</span><span class="hotkey-hint">(Ctrl+Y)</span></button>
    </div>
    <div style="flex: 1;"></div>
    <div class="print-controls-right"><button id="btn-toggle-other-devices" class="pill-btn btn-secondary">Show other devices</button><button id="btn-print-sheet" class="pill-btn btn-primary btn-print-sheet">Print Sheet</button></div>
  </div>
  <div class="print-status-row"><button id="btn-ping-trigger" class="btn-status-trigger" type="button" title="Click to refresh prices"><span id="ping-icon" class="ping-status-icon"></span><span id="ping-last-checked-text">Checked for price updates just now</span></button></div>
  <div class="print-instruction-hint-external">Left click an entry to change its highlight level, remove it from the list with right-click.</div>
  <div id="print-zoom-controls" class="print-zoom-controls" style="display: none;">
    <button type="button" id="btn-zoom-fit" class="pill-btn btn-secondary btn-zoom-ctrl">Fit Page</button>
    <button type="button" id="btn-zoom-100" class="pill-btn btn-secondary btn-zoom-ctrl">100%</button>
    <span id="print-zoom-label" class="print-zoom-label">Fit</span>
  </div>
  <div id="print-paper-viewport" class="print-paper-viewport"><div id="print-paper-stage" class="print-paper-stage"><div id="print-preview-sheet" class="print-preview-sheet"></div></div></div>`;

const PRINT_DRAWER_HTML = `<div id="other-devices-drawer" class="other-devices-drawer collapsed">
    <div id="drawer-tab-btn" class="drawer-tab-btn" title="Toggle hidden devices"><div class="drawer-tab-left"><span class="drawer-chevron">▲</span><span class="drawer-tab-title">Other devices</span></div><span id="drawer-hidden-count" class="drawer-count-badge">0</span></div>
    <div id="drawer-content" class="drawer-content">
      <div class="drawer-header-text"><h4 class="drawer-main-title">Here's the items not on your store's list right now.</h4><p class="drawer-sub-title">Just click one to put it back on the list.</p></div>
      <div id="drawer-carriers-container" class="drawer-carriers-container"></div>
    </div>
  </div>
  <div id="rt-toolbar" class="rt-toolbar" style="display: none;">
    <button type="button" class="rt-btn" data-cmd="bold" title="Bold (Ctrl+B)"><b>B</b></button>
    <button type="button" class="rt-btn" data-cmd="italic" title="Italic (Ctrl+I)"><i>I</i></button>
    <button type="button" class="rt-btn" data-cmd="underline" title="Underline (Ctrl+U)"><u>U</u></button>
  </div>
  <div id="print-toast-container" class="print-toast-container"></div>
</div>`;

const PRINT_RESET_MODAL_HTML = `<div id="print-reset-modal" class="modal-overlay" style="display: none;"><div class="modal-card">
  <div class="manifest-header"><h3 class="manifest-title">Reset report to defaults?</h3></div>
  <p style="font-size: 0.9rem; color: var(--text-sub); line-height: 1.5; margin: 12px 0 16px;">Are you sure? This will reset your store's EDLP report to show default entries, rid comments and highlights.</p>
  <div class="modal-actions" style="display: flex; gap: 8px; justify-content: flex-end;"><button id="btn-reset-cancel" class="pill-btn btn-secondary" style="width: auto;">Cancel</button><button id="btn-reset-confirm" class="pill-btn btn-logout" style="width: auto;">Yes, Reset</button></div>
</div></div>`;

function mountPrintDOM() {
  if (!document.getElementById('print-view')) document.body.insertAdjacentHTML('beforeend', PRINT_TOP_HTML + PRINT_DRAWER_HTML);
  if (!document.getElementById('print-reset-modal')) document.body.insertAdjacentHTML('beforeend', PRINT_RESET_MODAL_HTML);
}

let sessionCatalogCache = null;

export function updatePrintCatalogCache(newData) {
  sessionCatalogCache = newData;
  catalogData = newData;
  reconcileOverrideBaselines(newData);
}

async function fetchStatsCatalog() {
  try {
    const res = await fetch('./data-stats.json?t=' + Date.now());
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    sessionCatalogCache = data;
    return data;
  } catch (err) {
    if (sessionCatalogCache) return sessionCatalogCache;
    throw err;
  }
}

let activeStore = '';
let shiftComment = '';
let isCarriedOver = false;
let isDocumentEdited = false;
let catalogData = null;
let hiddenItemKeys = new Set();
let manualHighlights = {}; // key -> 'partial' | 'full'
let priceOverrides = {}; // key -> price string
let overrideBaselines = {}; // key -> server price string when override was set

let isDrawerOpen = false;
let userZoomScale = null;
let activeTouchTimer = null;
let commentListenersAbort = null;

// 50-Step In-Memory Undo / Redo History Stack
let historyStack = [];
let historyIndex = -1;
const MAX_HISTORY = 50;

function pushHistoryState() {
  const state = {
    hidden: Array.from(hiddenItemKeys),
    highlights: { ...manualHighlights },
    prices: { ...priceOverrides },
    baselines: { ...overrideBaselines },
    comment: shiftComment,
    isEdited: isDocumentEdited,
    isCarriedOver: isCarriedOver
  };

  if (historyIndex < historyStack.length - 1) {
    historyStack = historyStack.slice(0, historyIndex + 1);
  }

  historyStack.push(JSON.stringify(state));
  if (historyStack.length > MAX_HISTORY) {
    historyStack.shift();
  }
  historyIndex = historyStack.length - 1;
  updateHistoryButtons();
}

function updateHistoryButtons() {
  const btnUndo = document.getElementById('btn-print-undo');
  const btnRedo = document.getElementById('btn-print-redo');
  if (btnUndo) btnUndo.disabled = (historyIndex <= 0);
  if (btnRedo) btnRedo.disabled = (historyIndex >= historyStack.length - 1);
}

export function undo() {
  if (historyIndex > 0) {
    historyIndex--;
    applyHistoryState(JSON.parse(historyStack[historyIndex]));
  }
}

export function redo() {
  if (historyIndex < historyStack.length - 1) {
    historyIndex++;
    applyHistoryState(JSON.parse(historyStack[historyIndex]));
  }
}

function applyHistoryState(state) {
  hiddenItemKeys = new Set(state.hidden || []);
  manualHighlights = state.highlights || {};
  priceOverrides = state.prices || {};
  overrideBaselines = state.baselines || {};
  shiftComment = state.comment || '';
  isDocumentEdited = Boolean(state.isEdited);
  isCarriedOver = Boolean(state.isCarriedOver);

  saveSessionOverrides();
  renderPrintDocument(false);
  updateHistoryButtons();
}

const STORAGE_OVERRIDE_KEY = 'wfo_price_sheet_state';
const STORAGE_COMMENT_KEY = 'wfo_saved_comment';

function saveSessionOverrides() {
  try {
    const payload = {
      hidden: Array.from(hiddenItemKeys),
      highlights: manualHighlights,
      prices: priceOverrides,
      overrideBaselines,
      comment: shiftComment,
      isEdited: isDocumentEdited,
      isCarriedOver: isCarriedOver
    };
    localStorage.setItem(STORAGE_OVERRIDE_KEY, JSON.stringify(payload));
    if (shiftComment) {
      localStorage.setItem(STORAGE_COMMENT_KEY, shiftComment);
    } else {
      localStorage.removeItem(STORAGE_COMMENT_KEY);
    }
  } catch (_) {}
}

function loadSessionOverrides() {
  try {
    const raw = localStorage.getItem(STORAGE_OVERRIDE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      hiddenItemKeys = new Set(p.hidden || []);
      manualHighlights = p.highlights || {};
      priceOverrides = p.prices || {};
      overrideBaselines = p.overrideBaselines || {};
      shiftComment = p.comment || '';
      isDocumentEdited = Boolean(p.isEdited);
      isCarriedOver = Boolean(p.isCarriedOver);
      return true;
    }
    const savedComment = localStorage.getItem(STORAGE_COMMENT_KEY);
    if (savedComment) {
      shiftComment = savedComment;
      isCarriedOver = true;
      return true;
    }
    return false;
  } catch (_) {
    return false;
  }
}

function clearSessionOverrides() {
  try {
    localStorage.removeItem(STORAGE_OVERRIDE_KEY);
    localStorage.removeItem(STORAGE_COMMENT_KEY);
  } catch (_) {}
}

function getServerPriceForUid(uid, catalog) {
  const sep = uid.indexOf('_'); const carrier = uid.slice(0, sep); const dev = catalog?.devices?.[uid.slice(sep + 1)];
  if (!dev) return null;
  if (carrier === 'att') return getAttPrice(dev) || '$___';
  if (carrier === 'vzw') return getVzwPrice(dev) || '$___';
  if (carrier === 'tmo') return getTmoPrice(dev) || '$___ ($___ + $___/mo)';
  if (carrier === 'apple') return `${getAttPrice(dev) || '$___'}, ${getVzwPrice(dev) || '$___'}, ${getTmoPrice(dev) || '$___ ($___ + $___/mo)'}`;
  return null;
}

const calcTotal = (mo, term = 36) => Math.round((Number(mo) || 0) * term);

function getAttPrice(dev) {
  if (!dev || dev.attMO === null || dev.attMO === undefined) return null;
  return `$${calcTotal(dev.attMO, 36)}`;
}

function getVzwPrice(dev) {
  if (!dev || dev.vzwMO === null || dev.vzwMO === undefined) return null;
  return `$${calcTotal(dev.vzwMO, 36)}`;
}

function getTmoPrice(dev) {
  if (!dev) return null;
  const dp = dev.tmoDP;
  const mo = dev.tmoMOADP ?? dev.tmoMO;
  const hasDP = dp !== null && dp !== undefined;
  const hasMO = mo !== null && mo !== undefined;
  const hasBaseMO = dev.tmoMO !== null && dev.tmoMO !== undefined;

  if (!hasDP && !hasMO && !hasBaseMO) return null;
  if ((dp === 0 || !hasDP) && (mo === 0 || !hasMO) && (dev.tmoMO === 0 || !hasBaseMO)) return null;

  let total = 0;
  if (dev.tmoMO !== null && dev.tmoMO !== undefined) {
    total = calcTotal(dev.tmoMO, 24);
  } else if (hasDP || hasMO) {
    total = Math.round((dp || 0) + calcTotal(mo, 24));
  }
  const dpStr = hasDP ? `$${dp}` : '$___';
  const moStr = hasMO ? `$${mo}` : '$___';
  return `${total} (${dpStr} + ${moStr}/mo)`;
}
function reconcileOverrideBaselines(catalog) {
  const resetItems = []; let changed = false;
  for (const uid of Object.keys(priceOverrides)) {
    const now = getServerPriceForUid(uid, catalog);
    if (now === null) continue;
    if (overrideBaselines[uid] === undefined) { overrideBaselines[uid] = now; changed = true; continue; }
    if (overrideBaselines[uid] === now) continue;
    const dev = catalog.devices[uid.slice(uid.indexOf('_') + 1)];
    resetItems.push({ model: dev?.abbr || dev?.name || uid, newPrice: now });
    delete priceOverrides[uid]; delete overrideBaselines[uid]; changed = true;
  }
  if (changed) saveSessionOverrides(); if (resetItems.length) spawnPriceResetToast(resetItems);
}

const isVaporized = (dev, name) => /iPhone\s*(11|12|13)(?!\d)/i.test(dev?.name || name);
const isAppleDevice = (dev, name) => {
  const fullName = (dev?.name || name || '').toLowerCase();
  const abbr = (dev?.abbr || '').toLowerCase();
  return fullName.includes('iphone') || fullName.includes('somm') || abbr.startsWith('ip') || abbr.startsWith('se');
};

const DEFAULT_VISIBLE_ABBRS = {
  att: new Set(['Classic', 'A17', '24FE', '25FE', 'S25+', 'S25U', 'S26FE', 'S26U', 'MG26', 'PWR26', 'STYL26']),
  vzw: new Set(['A17', 'S26FE', 'S26U', 'MG26', 'PLAY26', 'PWR26', 'STYL26', 'Flip3']),
  tmo: new Set(['Flip 4v2', 'A17', 'MG26', 'PLAY26', 'STYL26']),
  apple: new Set(['IP16', 'IP17', 'IP17PR', 'IP17PM', 'IP17e', 'IP18PR', 'IP18PM', 'IP AIR'])
};

function applyDefaultVisibleKeys(catalog) {
  hiddenItemKeys.clear();
  const devicesObj = (catalog && catalog.devices) ? catalog.devices : {};
  for (const [key, dev] of Object.entries(devicesObj)) {
    const displayName = dev.abbr || dev.name || key;
    if (isVaporized(dev, displayName)) continue;
    if (isAppleDevice(dev, displayName)) {
      if ((getAttPrice(dev) || getVzwPrice(dev) || getTmoPrice(dev)) && !DEFAULT_VISIBLE_ABBRS.apple.has(displayName)) {
        hiddenItemKeys.add(`apple_${key}`);
      }
      continue;
    }
    if (getAttPrice(dev) && !DEFAULT_VISIBLE_ABBRS.att.has(displayName)) hiddenItemKeys.add(`att_${key}`);
    if (getVzwPrice(dev) && !DEFAULT_VISIBLE_ABBRS.vzw.has(displayName)) hiddenItemKeys.add(`vzw_${key}`);
    if (getTmoPrice(dev) && !DEFAULT_VISIBLE_ABBRS.tmo.has(displayName)) hiddenItemKeys.add(`tmo_${key}`);
  }
}

// Global Keydown Handler for Undo / Redo in Print View
window.addEventListener('keydown', (e) => {
  const printView = document.getElementById('print-view');
  if (!printView || printView.style.display === 'none') return;

  const isUndo = (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey;
  const isRedo = (e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey));

  if (isUndo) {
    if (e.target && e.target.id === 'print-comment-editor') {
      return; // allow contenteditable native undo
    }
    e.preventDefault();
    undo();
  } else if (isRedo) {
    if (e.target && e.target.id === 'print-comment-editor') {
      return;
    }
    e.preventDefault();
    redo();
  }
});

// View Initializer
export function initPrintEngine() {
  mountPrintDOM();
  const btnPrintReset = document.getElementById('btn-print-reset');
  const btnPrintSheet = document.getElementById('btn-print-sheet');
  const btnPrintUndo = document.getElementById('btn-print-undo');
  const btnPrintRedo = document.getElementById('btn-print-redo');
  const btnToggleDrawer = document.getElementById('btn-toggle-other-devices');
  const drawerTabBtn = document.getElementById('drawer-tab-btn');
  const resetModal = document.getElementById('print-reset-modal');
  const btnResetCancel = document.getElementById('btn-reset-cancel');
  const btnResetConfirm = document.getElementById('btn-reset-confirm');

  if (btnPrintReset) {
    btnPrintReset.addEventListener('click', () => {
      if (resetModal) resetModal.style.display = 'flex';
    });
  }

  if (resetModal) {
    resetModal.addEventListener('click', (e) => {
      if (e.target === resetModal) {
        resetModal.style.display = 'none';
      }
    });
  }

  if (btnResetCancel) {
    btnResetCancel.addEventListener('click', () => {
      if (resetModal) resetModal.style.display = 'none';
    });
  }

  if (btnResetConfirm) {
    btnResetConfirm.addEventListener('click', () => {
      hiddenItemKeys.clear();
      manualHighlights = {};
      priceOverrides = {};
      overrideBaselines = {};
      shiftComment = '';
      isCarriedOver = false;
      isDocumentEdited = false;
      clearSessionOverrides();
      applyDefaultVisibleKeys(catalogData);
      if (resetModal) resetModal.style.display = 'none';
      pushHistoryState();
      renderPrintDocument();
    });
  }

  if (btnToggleDrawer) {
    btnToggleDrawer.addEventListener('click', toggleDrawer);
  }

  if (drawerTabBtn) {
    drawerTabBtn.addEventListener('click', toggleDrawer);
  }

  if (btnPrintUndo) {
    btnPrintUndo.addEventListener('click', undo);
  }

  if (btnPrintRedo) {
    btnPrintRedo.addEventListener('click', redo);
  }

  if (btnPrintSheet) {
    btnPrintSheet.addEventListener('click', triggerSilentPrint);
  }

  initPaperZoomControls();
}

function toggleDrawer() {
  isDrawerOpen = !isDrawerOpen;
  syncDrawerUI();
}

function syncDrawerUI() {
  const drawer = document.getElementById('other-devices-drawer');
  const toggleBtn = document.getElementById('btn-toggle-other-devices');

  if (drawer) {
    if (isDrawerOpen) {
      drawer.classList.remove('collapsed');
    } else {
      drawer.classList.add('collapsed');
    }
  }

  if (toggleBtn) {
    toggleBtn.textContent = isDrawerOpen ? 'Hide other devices' : 'Show other devices';
  }
}

function applyPaperScale() {
  const viewport = document.getElementById('print-paper-viewport');
  const stage = document.getElementById('print-paper-stage');
  const sheet = document.getElementById('print-preview-sheet');
  const controls = document.getElementById('print-zoom-controls');
  const label = document.getElementById('print-zoom-label');
  if (!viewport || !stage || !sheet || viewport.clientWidth <= 0) return;

  const sheetW = sheet.offsetWidth || 816;
  const sheetH = sheet.offsetHeight || 1056;
  const availW = Math.max(200, viewport.clientWidth - 8);
  const fitScale = Math.min(1, availW / sheetW);
  const activeScale = userZoomScale === null ? fitScale : Math.max(fitScale, Math.min(1.75, userZoomScale));

  stage.style.width = `${Math.round(sheetW * activeScale)}px`;
  stage.style.height = `${Math.round(sheetH * activeScale)}px`;
  sheet.style.transform = Math.abs(activeScale - 1) < 0.001 ? '' : `scale(${activeScale})`;

  if (controls) controls.style.display = fitScale < 0.99 ? 'flex' : 'none';
  if (label) label.textContent = (userZoomScale === null || activeScale <= fitScale + 0.01) ? 'Fit' : `${Math.round(activeScale * 100)}%`;
}

export async function openPrintPreview(storeNum, storeSecret = '') {
  activeStore = storeNum || '';
  userZoomScale = null;
  isDocumentEdited = false;
  hiddenItemKeys.clear();
  manualHighlights = {};
  priceOverrides = {};
  overrideBaselines = {};
  historyStack = [];
  historyIndex = -1;

  const hasSavedOverrides = loadSessionOverrides();

  const sheetContainer = document.getElementById('print-preview-sheet');
  if (sheetContainer) {
    const skelRows = '<div class="skeleton-box print-skeleton-title"></div>' + '<div class="skeleton-box print-skeleton-row"></div>'.repeat(8);
    sheetContainer.innerHTML = `<div class="print-skeleton-wrap"><div class="print-skeleton-label">Loading EDLP catalog...</div><div class="print-skeleton-grid"><div class="print-skeleton-col" style="flex: 0 0 41.5%;">${skelRows}</div><div class="print-skeleton-col" style="flex: 0 0 55%;">${skelRows}</div></div></div>`;
  }

  try {
    catalogData = await fetchStatsCatalog();
  } catch (err) {
    console.error("Failed to load catalog for print preview:", err);
    if (sheetContainer) {
      sheetContainer.innerHTML = `<div style="padding: 40px; text-align: center; color: var(--danger, #d93025);">Failed to load device catalog: ${err.message || err}</div>`;
    }
    return;
  }

  reconcileOverrideBaselines(catalogData);
  if (!hasSavedOverrides) {
    applyDefaultVisibleKeys(catalogData);
  }

  pushHistoryState();
  renderPrintDocument();
}

export function renderPrintDocument(pushToHistory = true) {
  const sheet = document.getElementById('print-preview-sheet');
  if (!sheet) return;

  const devicesObj = (catalogData && catalogData.devices) ? catalogData.devices : {};

  const attList = [];
  const vzwList = [];
  const tmoList = [];
  const appleList = [];
  const hiddenSummary = { att: [], vzw: [], tmo: [], apple: [] };
  const hiddenDrawerItems = { att: [], vzw: [], tmo: [], apple: [] };

  for (const [key, dev] of Object.entries(devicesObj)) {
    const displayName = dev.abbr || dev.name || key;
    if (isVaporized(dev, displayName)) continue;

    if (isAppleDevice(dev, displayName)) {
      const pAtt = getAttPrice(dev);
      const pVzw = getVzwPrice(dev);
      const pTmo = getTmoPrice(dev);

      if (pAtt || pVzw || pTmo) {
        const uid = `apple_${key}`;
        const itemObj = { uid, model: displayName, intakeName: dev.name || displayName, dev, pAtt, pVzw, pTmo };
        if (hiddenItemKeys.has(uid)) {
          hiddenSummary.apple.push(displayName);
          hiddenDrawerItems.apple.push(itemObj);
        } else {
          appleList.push(itemObj);
        }
      }
      continue;
    }

    const pAtt = getAttPrice(dev);
    if (pAtt) {
      const uid = `att_${key}`;
      const itemObj = { uid, model: displayName, intakeName: dev.name || displayName, dev };
      if (hiddenItemKeys.has(uid)) {
        hiddenSummary.att.push(displayName);
        hiddenDrawerItems.att.push(itemObj);
      } else {
        attList.push(itemObj);
      }
    }

    const pVzw = getVzwPrice(dev);
    if (pVzw) {
      const uid = `vzw_${key}`;
      const itemObj = { uid, model: displayName, intakeName: dev.name || displayName, dev };
      if (hiddenItemKeys.has(uid)) {
        hiddenSummary.vzw.push(displayName);
        hiddenDrawerItems.vzw.push(itemObj);
      } else {
        vzwList.push(itemObj);
      }
    }

    const pTmo = getTmoPrice(dev);
    if (pTmo) {
      const uid = `tmo_${key}`;
      const itemObj = { uid, model: displayName, intakeName: dev.name || displayName, dev };
      if (hiddenItemKeys.has(uid)) {
        hiddenSummary.tmo.push(displayName);
        hiddenDrawerItems.tmo.push(itemObj);
      } else {
        tmoList.push(itemObj);
      }
    }
  }

  const sortAlpha = (a, b) => a.intakeName.localeCompare(b.intakeName);
  attList.sort(sortAlpha);
  vzwList.sort(sortAlpha);
  tmoList.sort(sortAlpha);
  appleList.sort(sortAlpha);

  hiddenDrawerItems.att.sort(sortAlpha);
  hiddenDrawerItems.vzw.sort(sortAlpha);
  hiddenDrawerItems.tmo.sort(sortAlpha);
  hiddenDrawerItems.apple.sort(sortAlpha);

  const renderRows = (list, carrierType) => {
    if (list.length === 0) {
      return `<tr><td colspan="2" style="color: #888; font-style: italic; padding: 4px 0;">No items</td></tr>`;
    }

    return list.map(item => {
      const hlClass = manualHighlights[item.uid] === 'full'
        ? 'hl-full'
        : (manualHighlights[item.uid] === 'partial' ? 'hl-partial' : '');

      let priceCell = '';
      if (priceOverrides[item.uid]) {
        priceCell = priceOverrides[item.uid];
      } else if (carrierType === 'att') {
        priceCell = getAttPrice(item.dev) || '$___';
      } else if (carrierType === 'vzw') {
        priceCell = getVzwPrice(item.dev) || '$___';
      } else if (carrierType === 'tmo') {
        priceCell = getTmoPrice(item.dev) || '$___ ($___ + $___/mo)';
      } else if (carrierType === 'apple') {
        const pAtt = item.pAtt || '$___';
        const pVzw = item.pVzw || '$___';
        const pTmo = item.pTmo || '$___ ($___ + $___/mo)';
        priceCell = `${pAtt}, ${pVzw}, ${pTmo}`;
      }

      return `
        <tr class="print-row ${hlClass}" data-uid="${item.uid}">
          <td class="col-item tap-item" data-uid="${item.uid}" data-model="${item.model}" title="Click to highlight, right-click to move to other">${item.model}</td>
          <td class="col-price tap-price" data-uid="${item.uid}" title="Tap to override price">${priceCell}</td>
        </tr>
      `;
    }).join('');
  };

  const hasManualOverrides = Object.keys(priceOverrides).length > 0;
  const showEditedNotice = isDocumentEdited && hasManualOverrides;

  sheet.innerHTML = `
    <div class="print-doc-header">
      <div class="print-doc-title">Recent EDLP Reports (internal use only)</div>
      <div class="print-doc-disclaimer">This software is in early development and may make mistakes; always verify pricing first in ESP.</div>

      <!-- In-Document Comments Box (WYSIWYG) -->
      <div class="print-comment-container" id="print-comment-container">
        ${isCarriedOver && shiftComment ? `
          <div class="comment-carryover-badge" id="comment-carryover-badge">
            Previous report comments saved • <span class="comment-carryover-clear" id="btn-clear-comment">Clear</span>
          </div>
        ` : ''}
        <div id="print-comment-editor" class="print-comment-editor" contenteditable="true" data-placeholder="You can type comments for today's report here...">${shiftComment || ''}</div>
      </div>
    </div>

    <div class="print-doc-body">
      <div class="print-col print-col-left">
        <div class="print-section">
          <div class="print-section-header">AT&T</div>
          <table class="print-table">
            <thead>
              <tr>
                <th class="col-item">Device name</th>
                <th class="col-price">Likely EDLPs</th>
              </tr>
            </thead>
            <tbody>${renderRows(attList, 'att')}</tbody>
          </table>
        </div>

        <div class="print-section">
          <div class="print-section-header">Verizon Wireless</div>
          <table class="print-table">
            <thead>
              <tr>
                <th class="col-item">Device name</th>
                <th class="col-price">Likely EDLPs</th>
              </tr>
            </thead>
            <tbody>${renderRows(vzwList, 'vzw')}</tbody>
          </table>
        </div>
      </div>

      <div class="print-col print-col-right">
        <div class="print-section">
          <table class="print-table">
            <thead>
              <tr class="header-carrier-row">
                <th class="col-item section-title">T-Mobile</th>
                <th class="col-price section-subtitle">Likely</th>
              </tr>
              <tr>
                <th class="col-item">Device name</th>
                <th class="col-price">EDLPs (dp + /mo)</th>
              </tr>
            </thead>
            <tbody>${renderRows(tmoList, 'tmo')}</tbody>
          </table>
        </div>

        <div class="print-section">
          <table class="print-table apple-table">
            <thead>
              <tr class="header-carrier-row">
                <th class="col-item section-title">Apple Devices</th>
                <th class="col-price section-subtitle">Likely EDLPs:</th>
              </tr>
              <tr>
                <th class="col-item">Device name</th>
                <th class="col-price">ATT, VZW, TMO (dp + /mo)</th>
              </tr>
            </thead>
            <tbody>${renderRows(appleList, 'apple')}</tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="print-doc-footer">
      ${showEditedNotice ? '<div class="footer-audit-notice">[This document was edited from the original]</div>' : ''}
    </div>
  `;

  attachCommentEditorListeners();
  renderOtherDevicesDrawer(hiddenDrawerItems);

  sheet.querySelectorAll('.tap-price').forEach(td => {
    td.addEventListener('click', (e) => {
      e.stopPropagation();
      const uid = td.dataset.uid;
      const currentVal = td.textContent.trim();
      const newVal = prompt('Override Price:', currentVal);
      if (newVal !== null) {
        if (newVal.trim() === '') {
          delete priceOverrides[uid];
          delete overrideBaselines[uid];
        } else {
          priceOverrides[uid] = newVal.trim();
          overrideBaselines[uid] = getServerPriceForUid(uid, catalogData) ?? '';
        }
        isDocumentEdited = true;
        saveSessionOverrides();
        pushHistoryState();
        renderPrintDocument();
      }
    });
  });

  sheet.querySelectorAll('.tap-item').forEach(td => {
    td.addEventListener('click', (e) => {
      e.stopPropagation();
      const uid = td.dataset.uid;
      const cur = manualHighlights[uid];
      if (!cur) manualHighlights[uid] = 'partial';
      else if (cur === 'partial') manualHighlights[uid] = 'full';
      else delete manualHighlights[uid];
      isDocumentEdited = true;
      saveSessionOverrides();
      pushHistoryState();
      renderPrintDocument();
    });

    td.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      const uid = td.dataset.uid;
      const modelName = td.dataset.model || td.textContent.trim();
      hiddenItemKeys.add(uid);
      isDocumentEdited = true;
      saveSessionOverrides();
      pushHistoryState();
      renderPrintDocument();
      spawnHideToast(modelName);
    });

    td.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length > 1) {
        if (activeTouchTimer) { clearTimeout(activeTouchTimer); activeTouchTimer = null; }
        return;
      }
      activeTouchTimer = setTimeout(() => {
        activeTouchTimer = null;
        const uid = td.dataset.uid;
        const modelName = td.dataset.model || td.textContent.trim();
        hiddenItemKeys.add(uid);
        isDocumentEdited = true;
        saveSessionOverrides();
        pushHistoryState();
        renderPrintDocument();
        spawnHideToast(modelName);
      }, 500);
    }, { passive: true });
    td.addEventListener('touchend', () => {
      if (activeTouchTimer) { clearTimeout(activeTouchTimer); activeTouchTimer = null; }
    }, { passive: true });
    td.addEventListener('touchmove', () => {
      if (activeTouchTimer) { clearTimeout(activeTouchTimer); activeTouchTimer = null; }
    }, { passive: true });
  });

  updateHistoryButtons();
  syncDrawerUI();
  requestAnimationFrame(applyPaperScale);
}

function renderOtherDevicesDrawer(hiddenGroups) {
  const carriersContainer = document.getElementById('drawer-carriers-container');
  const countBadge = document.getElementById('drawer-hidden-count');
  if (!carriersContainer) return;

  const totalHidden = hiddenGroups.att.length + hiddenGroups.vzw.length + hiddenGroups.tmo.length + hiddenGroups.apple.length;
  if (countBadge) countBadge.textContent = String(totalHidden);

  if (totalHidden === 0) {
    carriersContainer.innerHTML = '<div class="drawer-empty-notice">All available catalog devices are currently on your report.</div>';
    return;
  }

  const sectionsConfig = [
    { label: 'AT&T', list: hiddenGroups.att },
    { label: 'Verizon', list: hiddenGroups.vzw },
    { label: 'T-Mobile', list: hiddenGroups.tmo },
    { label: 'Apple Devices', list: hiddenGroups.apple }
  ];

  let html = '';
  sectionsConfig.forEach(sec => {
    if (sec.list && sec.list.length > 0) {
      html += `
        <div class="drawer-carrier-section">
          <div class="drawer-carrier-title">${sec.label}</div>
          <div class="drawer-items-list">
            ${sec.list.map(item => `
              <div class="drawer-item-chip" data-uid="${item.uid}" title="Click to put back on report">
                <span>${item.model}</span>
                <span style="font-size: 0.8rem; color: var(--primary);">+ Add</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }
  });

  carriersContainer.innerHTML = html;

  carriersContainer.querySelectorAll('.drawer-item-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const uid = chip.dataset.uid;
      if (uid && hiddenItemKeys.has(uid)) {
        hiddenItemKeys.delete(uid);
        isDocumentEdited = true;
        saveSessionOverrides();
        pushHistoryState();
        renderPrintDocument();
      }
    });
  });
}

function spawnHideToast(deviceName) {
  const container = document.getElementById('print-toast-container');
  if (!container) return;

  while (container.children.length >= 5) {
    container.removeChild(container.firstChild);
  }

  const toast = document.createElement('div');
  toast.className = 'print-toast';
  toast.innerHTML = `
    <span>Hidden <b>${escapeHtml(deviceName)}</b></span>
    <button type="button" class="btn-toast-undo">Undo</button>
  `;

  const btnUndo = toast.querySelector('.btn-toast-undo');
  if (btnUndo) {
    btnUndo.addEventListener('click', (e) => {
      e.stopPropagation();
      undo();
      toast.remove();
    });
  }

  let touchStartX = 0;
  toast.addEventListener('touchstart', (e) => {
    if (e.touches && e.touches[0]) {
      touchStartX = e.touches[0].clientX;
    }
  }, { passive: true });

  toast.addEventListener('touchend', (e) => {
    if (e.changedTouches && e.changedTouches[0]) {
      const deltaX = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(deltaX) > 40) {
        toast.classList.add('dismissing');
        setTimeout(() => { toast.remove(); }, 200);
      }
    }
  }, { passive: true });

  container.appendChild(toast);

  setTimeout(() => {
    if (toast.parentNode) {
      toast.classList.add('dismissing');
      setTimeout(() => { if (toast.parentNode) toast.remove(); }, 200);
    }
  }, 3000);
}
function spawnPriceResetToast(items) {
  const container = document.getElementById('print-toast-container');
  if (!container || !items.length) return;
  while (container.children.length >= 5) container.removeChild(container.firstChild);
  const toast = Object.assign(document.createElement('div'), { className: 'print-toast' });
  toast.innerHTML = items.length === 1
    ? `<span>Updated <b>${escapeHtml(items[0].model)}</b> to latest price (${escapeHtml(items[0].newPrice)})</span>`
    : `<span>Updated <b>${items.length}</b> prices to latest catalog</span>`;
  let sx = 0;
  toast.addEventListener('touchstart', (e) => { if (e.touches?.[0]) sx = e.touches[0].clientX; }, { passive: true });
  toast.addEventListener('touchend', (e) => { if (e.changedTouches?.[0] && Math.abs(e.changedTouches[0].clientX - sx) > 40) { toast.classList.add('dismissing'); setTimeout(() => toast.remove(), 200); } }, { passive: true });
  container.appendChild(toast); setTimeout(() => { if (toast.parentNode) { toast.classList.add('dismissing'); setTimeout(() => toast.remove(), 200); } }, 5000);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function attachCommentEditorListeners() {
  const container = document.getElementById('print-comment-container');
  const editor = document.getElementById('print-comment-editor');
  const toolbar = document.getElementById('rt-toolbar');
  const btnClear = document.getElementById('btn-clear-comment');
  const carryoverBadge = document.getElementById('comment-carryover-badge');

  if (!editor || !toolbar) return;
  if (commentListenersAbort) commentListenersAbort.abort();
  commentListenersAbort = new AbortController();
  const { signal } = commentListenersAbort;
  toolbar.style.display = 'none';

  const isTouchDevice = typeof window !== 'undefined' && window.matchMedia && (window.matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|iPod/i.test(navigator.userAgent));

  if (btnClear) {
    btnClear.addEventListener('click', (e) => {
      e.preventDefault();
      editor.innerHTML = '';
      shiftComment = '';
      isCarriedOver = false;
      if (carryoverBadge) carryoverBadge.style.display = 'none';
      saveSessionOverrides();
      pushHistoryState();
    });
  }

  const updateToolbarPosition = () => {
    if (document.activeElement !== editor) {
      toolbar.style.display = 'none';
      return;
    }
    if (isTouchDevice) {
      toolbar.classList.add('mobile-docked');
      toolbar.style.display = 'flex';
      toolbar.style.top = '';
      toolbar.style.left = '';
      if (window.visualViewport) {
        const offset = Math.max(0, window.innerHeight - window.visualViewport.height - window.visualViewport.offsetTop);
        toolbar.style.setProperty('bottom', `${offset}px`, 'important');
      }
      return;
    }
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !editor.contains(sel.anchorNode)) {
      toolbar.style.display = 'none';
      return;
    }
    const rect = sel.getRangeAt(0).getBoundingClientRect();
    toolbar.classList.remove('mobile-docked');
    toolbar.style.removeProperty('bottom');
    toolbar.style.display = 'flex';
    toolbar.style.top = `${Math.max(8, rect.top - 40)}px`;
    toolbar.style.left = `${Math.max(8, rect.left + (rect.width / 2) - 56)}px`;
  };

  editor.addEventListener('focus', () => {
    if (isTouchDevice) { updateToolbarPosition(); updateButtonStates(); }
  });
  if (isTouchDevice && window.visualViewport) {
    window.visualViewport.addEventListener('resize', updateToolbarPosition, { signal });
    window.visualViewport.addEventListener('scroll', updateToolbarPosition, { signal });
  }
  editor.addEventListener('blur', () => {
    setTimeout(() => { if (document.activeElement !== editor) toolbar.style.display = 'none'; }, 150);
  });
  document.addEventListener('selectionchange', () => {
    const sel = window.getSelection();
    const isInside = sel && sel.anchorNode && editor.contains(sel.anchorNode);
    if (document.activeElement === editor && (isTouchDevice || isInside)) {
      updateToolbarPosition();
      updateButtonStates();
    } else if (toolbar.style.display !== 'none') {
      toolbar.style.display = 'none';
    }
  }, { signal });

  function updateButtonStates() {
    toolbar.querySelectorAll('.rt-btn').forEach(btn => {
      const cmd = btn.dataset.cmd;
      if (cmd && document.queryCommandState && document.queryCommandState(cmd)) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  toolbar.querySelectorAll('.rt-btn').forEach(btn => {
    btn.addEventListener('touchstart', (e) => { e.preventDefault(); }, { passive: false, signal });
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      const cmd = btn.dataset.cmd;
      if (cmd) {
        document.execCommand(cmd, false, null);
        shiftComment = editor.innerHTML;
        isDocumentEdited = true;
        isCarriedOver = false;
        if (carryoverBadge) carryoverBadge.style.display = 'none';
        saveSessionOverrides();
        pushHistoryState();
        updateButtonStates();
      }
    }, { signal });
  });

  editor.addEventListener('input', () => {
    shiftComment = editor.innerHTML;
    isDocumentEdited = true;
    isCarriedOver = false;
    if (carryoverBadge) carryoverBadge.style.display = 'none';
    saveSessionOverrides();
  });

  editor.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
      const key = e.key.toLowerCase();
      if (key === 'b') {
        e.preventDefault();
        document.execCommand('bold', false, null);
        updateButtonStates();
      } else if (key === 'i') {
        e.preventDefault();
        document.execCommand('italic', false, null);
        updateButtonStates();
      } else if (key === 'u') {
        e.preventDefault();
        document.execCommand('underline', false, null);
        updateButtonStates();
      }
    }
  });
}

function initPaperZoomControls() {
  const viewport = document.getElementById('print-paper-viewport');
  const getFit = () => Math.min(1, Math.max(200, (viewport?.clientWidth || 320) - 8) / (document.getElementById('print-preview-sheet')?.offsetWidth || 816));
  const btnFit = document.getElementById('btn-zoom-fit');
  const btn100 = document.getElementById('btn-zoom-100');
  if (btnFit) btnFit.addEventListener('click', () => { userZoomScale = null; applyPaperScale(); });
  if (btn100) btn100.addEventListener('click', () => { userZoomScale = 1; applyPaperScale(); });
  window.addEventListener('resize', applyPaperScale);
  if (viewport && typeof ResizeObserver !== 'undefined') new ResizeObserver(applyPaperScale).observe(viewport);
  if (!viewport) return;

  let pinchDist = 0;
  let pinchScale = 1;
  const getDist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  viewport.addEventListener('touchstart', (e) => {
    if (e.touches.length === 2) {
      if (activeTouchTimer) { clearTimeout(activeTouchTimer); activeTouchTimer = null; }
      pinchDist = getDist(e.touches);
      pinchScale = userZoomScale === null ? getFit() : userZoomScale;
    }
  }, { passive: true });
  viewport.addEventListener('touchmove', (e) => {
    if (e.touches.length === 2 && pinchDist > 0) {
      e.preventDefault();
      const fit = getFit();
      const next = Math.max(fit, Math.min(1.75, pinchScale * (getDist(e.touches) / pinchDist)));
      userZoomScale = next <= fit + 0.02 ? null : next;
      applyPaperScale();
    }
  }, { passive: false });
  viewport.addEventListener('touchend', (e) => { if (e.touches.length < 2) pinchDist = 0; }, { passive: true });
}

export function triggerSilentPrint() {
  const sheet = document.getElementById('print-preview-sheet');
  if (!sheet) return;
  if (/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) { window.print(); return; }
  const btn = document.getElementById('btn-print-sheet');
  const origLabel = btn ? btn.textContent : 'Print Sheet';
  if (btn) { btn.disabled = true; btn.textContent = 'Preparing...'; }
  const resetBtn = () => { if (btn) { btn.disabled = false; btn.textContent = origLabel; } };
  const iframe = document.createElement('iframe');
  Object.assign(iframe.style, { position: 'fixed', right: '0', bottom: '0', width: '0', height: '0', border: '0' });
  document.body.appendChild(iframe);
  const mods = window.__CRIMSON_VERSIONS__?.modules || {};
  const coreVer = (mods['css-core.css'] || '0.1.0').replace(/^v/, '');
  const printVer = (mods['css-print.css'] || '0.1.0').replace(/^v/, '');
  const doc = iframe.contentWindow.document;
  doc.open();
  doc.write(`<!DOCTYPE html><html><head><title>Likely EDLPs</title>
    <link rel="stylesheet" href="css-core.css?v=${coreVer}">
    <link rel="stylesheet" href="css-print.css?v=${printVer}">
    <style>.print-row.is-hidden{display:none!important;}@page{size:letter portrait;margin:0.35in 0.4in;}#print-preview-sheet{padding:0.35in 0.4in!important;box-sizing:border-box!important;border:none!important;box-shadow:none!important;margin:0!important;width:100%!important;}</style>
    </head><body><div id="print-preview-sheet" class="print-preview-sheet" style="border:none!important;box-shadow:none!important;margin:0!important;width:100%!important;">${sheet.innerHTML}</div></body></html>`);
  doc.close();
  const links = Array.from(doc.querySelectorAll('link[rel="stylesheet"]'));
  const cssReady = Promise.all(links.map(l => l.sheet ? Promise.resolve() : new Promise(r => { l.addEventListener('load', r, { once: true }); l.addEventListener('error', r, { once: true }); })));
  const raf = (fn) => (iframe.contentWindow?.requestAnimationFrame || window.requestAnimationFrame)(fn);
  Promise.race([cssReady, new Promise(r => setTimeout(r, 4000))])
    .then(() => new Promise(r => raf(() => raf(r))))
    .then(() => {
      resetBtn();
      if (iframe.contentWindow) { iframe.contentWindow.focus(); iframe.contentWindow.print(); }
    })
    .catch(() => { resetBtn(); })
    .finally(() => { resetBtn(); setTimeout(() => iframe.remove(), 5000); });
}
