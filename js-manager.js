// Prototype Crimson - js-manager.js (v0.1.6)
// Catalog & Installment Manager Subsystem

export const MANAGER_VERSION = "v0.1.6";

const MGR_CONTROLS_HTML = `<div id="manager-view" style="display: none;">
  <div class="header-section"><h1 class="main-title">catalog & installment manager</h1><p class="main-subtitle">manage device pricing, carriers & GitHub sync</p></div>
  <div class="mgr-controls-bar">
    <input type="text" id="mgr-search" class="mgr-search-input" placeholder="Search devices...">
    <div class="mgr-carrier-filters"><label class="mgr-filter-chip"><input type="checkbox" id="mgr-filter-att" checked> ATT</label><label class="mgr-filter-chip"><input type="checkbox" id="mgr-filter-vzw" checked> VZW</label><label class="mgr-filter-chip"><input type="checkbox" id="mgr-filter-tmo" checked> TMO</label></div>
    <div class="mgr-actions-right">
      <button id="btn-cloud-status" class="pill-btn btn-cloud-status" type="button"><svg class="svg-icon icon-synced" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><polyline points="9 13 12 16 16 11"/></svg><span id="cloud-status-text">Synced</span></button>
      <button id="btn-mgr-add" class="pill-btn btn-secondary" type="button">+ Device</button><button id="btn-mgr-publish" class="pill-btn btn-primary" type="button">Publish All</button>
    </div>
  </div>`;

const MGR_TRACE_HTML = `<div id="mgr-trace-bar" class="mgr-trace-bar">
    <div class="mgr-trace-left"><span class="mgr-trace-label">Last Commit:</span><a id="mgr-last-commit-link" class="mgr-last-commit-link" href="#" target="_blank" rel="noopener">None</a><span id="mgr-trace-time" class="mgr-trace-time"></span></div>
    <div class="mgr-trace-right">
      <button id="btn-mgr-diff" class="pill-btn btn-secondary mgr-btn-sm" type="button">Inspect Diff</button>
      <button id="btn-mgr-check-deploy" class="pill-btn btn-secondary mgr-btn-sm" type="button"><svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg><span>Verify Live Deploy</span></button>
      <span id="mgr-deploy-status" class="mgr-deploy-badge" style="display: none;"></span>
    </div>
  </div>`;

const MGR_TABLE_HTML = `<div class="mgr-table-wrapper"><table id="mgr-table" class="mgr-table"><thead><tr>
    <th class="col-dev-sticky">Device</th><th class="group-att">ATT $/mo</th><th class="group-att">ATT Tot</th>
    <th class="group-vzw">VZW $/mo</th><th class="group-vzw">VZW Tot</th>
    <th class="group-tmo">TMO<span class="mgr-th-sub">(No Downpayment)</span></th><th class="group-tmo">TMO DP</th><th class="group-tmo">TMO<span class="mgr-th-sub">MOADP</span></th><th class="group-tmo">TMO Tot</th>
    <th>BICs</th><th style="width: 70px;">Actions</th>
  </tr></thead><tbody id="mgr-tbody"></tbody></table></div></div>`;

const MGR_MODALS_HTML = `<div id="mgr-add-modal" class="modal-overlay" style="display: none;"><div class="modal-card">
  <div class="manifest-header"><h3 class="manifest-title">Add New Device</h3></div>
  <div class="mgr-form-group"><label>Device Name (e.g. Galaxy S26)</label><input type="text" id="new-dev-name" class="gen-input"></div>
  <div class="mgr-form-group"><label>Tag Abbr (e.g. S26)</label><input type="text" id="new-dev-abbr" class="gen-input"></div>
  <div class="modal-actions" style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;"><button id="btn-close-add-dev" class="pill-btn btn-secondary" type="button">Cancel</button><button id="btn-confirm-add-dev" class="pill-btn btn-primary" type="button">Add</button></div>
</div></div>
<div id="mgr-settings-modal" class="modal-overlay" style="display: none;"><div class="modal-card">
  <div class="manifest-header"><h3 class="manifest-title">Cloud Settings</h3></div>
  <div class="mgr-form-group"><label>GitHub User</label><input type="text" id="gh-user" class="gen-input"></div>
  <div class="mgr-form-group"><label>Repository</label><input type="text" id="gh-repo" class="gen-input"></div>
  <div class="mgr-form-group"><label>Branch</label><input type="text" id="gh-branch" class="gen-input" value="main"></div>
  <div class="mgr-form-group"><label>File Path</label><input type="text" id="gh-path" class="gen-input" value="data-stats.json"></div>
  <div class="mgr-form-group"><label>PAT (Token)</label><input type="password" id="gh-token" class="gen-input" placeholder="ghp_..."></div>
  <div class="modal-actions" style="display:flex;gap:8px;justify-content:flex-end;margin-top:14px;"><button id="btn-close-gh" class="pill-btn btn-secondary" type="button">Cancel</button><button id="btn-save-gh" class="pill-btn btn-primary" type="button">Save</button></div>
</div></div>`;

const MGR_DIFF_MODAL_HTML = `<div id="mgr-diff-modal" class="modal-overlay" style="display: none;"><div class="modal-card mgr-diff-card">
  <div class="manifest-header"><h3 class="manifest-title">Staged Changes Diff</h3></div>
  <p class="mgr-diff-subtitle">Comparing pending memory changes with base catalog:</p>
  <div id="mgr-diff-container" class="mgr-diff-container"><pre id="mgr-diff-pre" class="mgr-diff-pre"></pre></div>
  <div class="modal-actions"><button id="btn-close-diff" class="pill-btn btn-primary" type="button">Close</button></div>
</div></div>`;

function mountManagerDOM() {
  if (!document.getElementById('manager-view')) document.body.insertAdjacentHTML('beforeend', MGR_CONTROLS_HTML + MGR_TRACE_HTML + MGR_TABLE_HTML);
  if (!document.getElementById('mgr-add-modal')) document.body.insertAdjacentHTML('beforeend', MGR_MODALS_HTML);
  if (!document.getElementById('mgr-diff-modal')) document.body.insertAdjacentHTML('beforeend', MGR_DIFF_MODAL_HTML);
}

let _fetchCatalog = async () => (await fetch('./data-stats.json?t=' + Date.now())).json();
let _setCachedCatalog = () => {};
let _updatePrintCatalogCache = () => {};
const STORAGE_GH_KEY = 'crimson_gh_config';
const STORAGE_LAST_COMMIT_KEY = 'crimson_last_commit';

let workingCatalog = {};
let originalCatalog = {};
const dirtyKeys = new Set();
const rowLocks = new Map();
const openBicKeys = new Set();
let isCommitting = false;

export function getGhConfig() {
  try { return JSON.parse(localStorage.getItem(STORAGE_GH_KEY) || '{}'); }
  catch { return {}; }
}

export function saveGhConfig(cfg) {
  localStorage.setItem(STORAGE_GH_KEY, JSON.stringify(cfg));
  updateCloudStatus();
}

function updateCloudStatus(status = 'idle') {
  const pill = document.getElementById('btn-cloud-status');
  const textEl = document.getElementById('cloud-status-text');
  if (!pill) return;
  const cfg = getGhConfig();

  const svgCloud = `<svg class="svg-icon icon-cloud" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`;
  const svgSynced = `<svg class="svg-icon icon-synced" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/><polyline points="9 13 12 16 16 11"/></svg>`;
  const svgSpinner = `<svg class="svg-icon icon-pending spinning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg>`;
  const svgAlert = `<svg class="svg-icon icon-alert" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`;

  if (!cfg.token) {
    pill.className = 'pill-btn btn-cloud-status status-noconfig';
    pill.innerHTML = `${svgCloud} <span id="cloud-status-text">Connect GitHub</span>`;
    return;
  }
  if (status === 'committing') {
    pill.className = 'pill-btn btn-cloud-status status-committing';
    pill.innerHTML = `${svgSpinner} <span id="cloud-status-text">Committing...</span>`;
    return;
  }
  if (status === 'error') {
    pill.className = 'pill-btn btn-cloud-status status-error';
    pill.innerHTML = `${svgAlert} <span id="cloud-status-text">Commit Error</span>`;
    return;
  }
  if (dirtyKeys.size > 0) {
    pill.className = 'pill-btn btn-cloud-status status-pending';
    pill.innerHTML = `${svgSpinner} <span id="cloud-status-text">${dirtyKeys.size} Pending</span>`;
  } else {
    pill.className = 'pill-btn btn-cloud-status status-synced';
    pill.innerHTML = `${svgSynced} <span id="cloud-status-text">Synced</span>`;
  }
}

function getLocks(key) {
  if (!rowLocks.has(key)) {
    rowLocks.set(key, { tmoRed: false, tmoDp: false, tmoMo: false, tmoTot: false });
  }
  return rowLocks.get(key);
}

function calc36Mo(tot) { return tot > 0 ? (tot / 36).toFixed(2) : ''; }
function calc36Tot(mo) { return mo > 0 ? Math.round(mo * 36) : ''; }

const MGR_ICONS = {
  save: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg>`,
  trash: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
  warn: `<span class="mgr-warn-badge" title="T-Mobile math mismatch > $0.24"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg></span>`
};

function lockIconSvg(locked) {
  return locked
    ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 9.9-1"/></svg>`;
}

function solveTmoRow(rowEl, key, triggerField) {
  const locks = getLocks(key);
  const redIn = rowEl.querySelector('.mgr-tmo-red');
  const dpIn = rowEl.querySelector('.mgr-tmo-dp');
  const moIn = rowEl.querySelector('.mgr-tmo-mo');
  const totIn = rowEl.querySelector('.mgr-tmo-tot');

  const getV = (inp) => parseFloat(inp.value) || 0;
  const syncParts = (t) => {
    if (locks.tmoDp && !locks.tmoMo) moIn.value = (t > 0 && (t - getV(dpIn)) > 0) ? ((t - getV(dpIn)) / 24).toFixed(2) : '';
    else if (locks.tmoMo && !locks.tmoDp) {
      const newDp = t - (getV(moIn) * 24);
      dpIn.value = (t > 0 && newDp > 0) ? Math.round(newDp * 100) / 100 : '';
    } else if (!locks.tmoDp && !locks.tmoMo) { dpIn.value = ''; moIn.value = ''; }
  };
  const syncTot = (dp, mo) => {
    if (locks.tmoTot) return;
    const newTot = (dp > 0 || mo > 0) ? Math.round(dp + (mo * 24)) : 0;
    totIn.value = newTot > 0 ? newTot : '';
    if (!locks.tmoRed) redIn.value = newTot > 0 ? (newTot / 24).toFixed(2) : '';
  };
  if (triggerField === 'red' && !locks.tmoTot) {
    const t = getV(redIn) > 0 ? Math.round(getV(redIn) * 24) : 0;
    totIn.value = t > 0 ? t : '';
    syncParts(t);
  } else if (triggerField === 'tot') {
    const t = getV(totIn);
    if (!locks.tmoRed) redIn.value = t > 0 ? (t / 24).toFixed(2) : '';
    syncParts(t);
  } else if (triggerField === 'dp') {
    const dp = getV(dpIn), mo = getV(moIn), tot = getV(totIn);
    if (locks.tmoMo || (tot === 0 && mo > 0)) syncTot(dp, mo);
    else if (tot > 0 && !locks.tmoMo) moIn.value = (tot - dp) > 0 ? ((tot - dp) / 24).toFixed(2) : '';
  } else if (triggerField === 'mo') {
    const dp = getV(dpIn), mo = getV(moIn), tot = getV(totIn);
    if (locks.tmoDp || (tot === 0 && (dp > 0 || mo > 0))) syncTot(dp, mo);
    else if (tot > 0 && !locks.tmoDp) {
      const newDp = tot - (mo * 24);
      dpIn.value = newDp > 0 ? Math.round(newDp * 100) / 100 : '';
    }
  }
  validateTmoMath(rowEl);
}

function validateTmoMath(rowEl) {
  const red = parseFloat(rowEl.querySelector('.mgr-tmo-red').value) || 0;
  const dp = parseFloat(rowEl.querySelector('.mgr-tmo-dp').value) || 0;
  const mo = parseFloat(rowEl.querySelector('.mgr-tmo-mo').value) || 0;
  const tot = parseFloat(rowEl.querySelector('.mgr-tmo-tot').value) || 0;
  const warn = rowEl.querySelector('.mgr-warn-badge');
  if (!warn) return;

  if (tot === 0) { warn.classList.remove('visible'); return; }
  const redMismatch = red > 0 && Math.abs(tot - (red * 24)) > 0.24;
  const partsMismatch = (dp > 0 || mo > 0) && Math.abs(tot - (dp + (mo * 24))) > 0.24;
  warn.classList.toggle('visible', redMismatch || partsMismatch);
}

function applyCarrierVisibility() {
  const showAtt = document.getElementById('mgr-filter-att')?.checked ?? true;
  const showVzw = document.getElementById('mgr-filter-vzw')?.checked ?? true;
  const showTmo = document.getElementById('mgr-filter-tmo')?.checked ?? true;
  document.querySelectorAll('.group-att').forEach(el => el.style.display = showAtt ? '' : 'none');
  document.querySelectorAll('.group-vzw').forEach(el => el.style.display = showVzw ? '' : 'none');
  document.querySelectorAll('.group-tmo').forEach(el => el.style.display = showTmo ? '' : 'none');
}

function renderManagerTable() {
  const tbody = document.getElementById('mgr-tbody');
  if (!tbody) return;
  tbody.innerHTML = '';

  const search = (document.getElementById('mgr-search')?.value || '').toLowerCase().trim();

  const sortedKeys = Object.keys(workingCatalog).sort((a, b) =>
    (workingCatalog[a].name || '').localeCompare(workingCatalog[b].name || '')
  );

  for (const key of sortedKeys) {
    const dev = workingCatalog[key];
    if (search && !dev.name.toLowerCase().includes(search) && !(dev.abbr || '').toLowerCase().includes(search)) {
      continue;
    }

    const attActive = dev.attMO !== null;
    const vzwActive = dev.vzwMO !== null;
    const tmoActive = dev.tmoMO !== null;

    const attTot = attActive && dev.attMO !== null && dev.attMO !== undefined ? Math.round(dev.attMO * 36) : '';
    const vzwTot = vzwActive && dev.vzwMO !== null && dev.vzwMO !== undefined ? Math.round(dev.vzwMO * 36) : '';
    const tmoTot = tmoActive && ((dev.tmoDP || 0) > 0 || (dev.tmoMOADP || 0) > 0)
      ? Math.round((dev.tmoDP || 0) + ((dev.tmoMOADP || 0) * 24))
      : (tmoActive && dev.tmoMO !== null && dev.tmoMO !== undefined ? Math.round(dev.tmoMO * 24) : '');

    const row = document.createElement('tr');
    row.dataset.key = key;

    row.innerHTML = `
      <td class="col-dev-sticky">
        <div style="font-weight: 700;">${dev.name}</div>
        <div style="font-size: 0.72rem; color: var(--text-sub); display: flex; gap: 4px; align-items: center; margin-top: 2px;">
          <span>Abbr:</span>
          <input type="text" class="mgr-input-abbr" value="${dev.abbr || ''}" style="width: 55px; font-size: 0.72rem; padding: 1px 3px; border: 1px solid var(--border); border-radius: 4px;">
        </div>
      </td>
      <td class="group-att">
        <button type="button" class="mgr-carrier-toggle ${attActive ? 'active' : 'inactive'}" data-carrier="att">${attActive ? 'ON' : 'OFF'}</button>
        <div class="mgr-input-wrap">
          <input type="number" step="0.01" class="mgr-num-input mgr-att-mo" value="${attActive ? (dev.attMO ?? '') : ''}" ${!attActive ? 'disabled' : ''}>
        </div>
      </td>
      <td class="group-att">
        <div class="mgr-input-wrap">
          <input type="number" class="mgr-num-input mgr-att-tot" value="${attActive ? attTot : ''}" ${!attActive ? 'disabled' : ''}>
        </div>
      </td>
      <td class="group-vzw">
        <button type="button" class="mgr-carrier-toggle ${vzwActive ? 'active' : 'inactive'}" data-carrier="vzw">${vzwActive ? 'ON' : 'OFF'}</button>
        <div class="mgr-input-wrap">
          <input type="number" step="0.01" class="mgr-num-input mgr-vzw-mo" value="${vzwActive ? (dev.vzwMO ?? '') : ''}" ${!vzwActive ? 'disabled' : ''}>
        </div>
      </td>
      <td class="group-vzw">
        <div class="mgr-input-wrap">
          <input type="number" class="mgr-num-input mgr-vzw-tot" value="${vzwActive ? vzwTot : ''}" ${!vzwActive ? 'disabled' : ''}>
        </div>
      </td>
      <td class="group-tmo">
        <button type="button" class="mgr-carrier-toggle ${tmoActive ? 'active' : 'inactive'}" data-carrier="tmo">${tmoActive ? 'ON' : 'OFF'}</button>
        <div class="mgr-input-wrap">
          <input type="number" step="0.01" class="mgr-num-input mgr-tmo-red" value="${tmoActive ? (dev.tmoMO ?? '') : ''}" ${!tmoActive ? 'disabled' : ''}>
          <button type="button" class="mgr-lock-btn ${getLocks(key).tmoRed ? 'locked' : ''}" data-field="tmoRed">${lockIconSvg(getLocks(key).tmoRed)}</button>
        </div>
      </td>
      <td class="group-tmo">
        <div class="mgr-input-wrap">
          <input type="number" class="mgr-num-input mgr-tmo-dp" value="${tmoActive ? (dev.tmoDP ?? '') : ''}" ${!tmoActive ? 'disabled' : ''}>
          <button type="button" class="mgr-lock-btn ${getLocks(key).tmoDp ? 'locked' : ''}" data-field="tmoDp">${lockIconSvg(getLocks(key).tmoDp)}</button>
        </div>
      </td>
      <td class="group-tmo">
        <div class="mgr-input-wrap">
          <input type="number" step="0.01" class="mgr-num-input mgr-tmo-mo" value="${tmoActive ? (dev.tmoMOADP ?? '') : ''}" ${!tmoActive ? 'disabled' : ''}>
          <button type="button" class="mgr-lock-btn ${getLocks(key).tmoMo ? 'locked' : ''}" data-field="tmoMo">${lockIconSvg(getLocks(key).tmoMo)}</button>
        </div>
      </td>
      <td class="group-tmo">
        <div class="mgr-input-wrap">
          <input type="number" class="mgr-num-input mgr-tmo-tot" value="${tmoActive ? tmoTot : ''}" ${!tmoActive ? 'disabled' : ''}>
          <button type="button" class="mgr-lock-btn ${getLocks(key).tmoTot ? 'locked' : ''}" data-field="tmoTot">${lockIconSvg(getLocks(key).tmoTot)}</button>
        </div>
        ${MGR_ICONS.warn}
      </td>
      <td>
        <button type="button" class="pill-btn btn-secondary btn-bic-toggle" style="padding: 3px 8px; font-size: 0.72rem; width: auto;">Promos</button>
      </td>
      <td>
        <div style="display: flex; gap: 4px; justify-content: center;">
          <button type="button" class="pill-btn btn-primary mgr-action-btn btn-row-save" title="Save single device">${MGR_ICONS.save}</button>
          <button type="button" class="pill-btn btn-logout mgr-action-btn btn-row-del" title="Delete device">${MGR_ICONS.trash}</button>
        </div>
      </td>
    `;

    const bicRow = document.createElement('tr');
    bicRow.className = 'mgr-bic-container';
    bicRow.dataset.key = key;
    bicRow.innerHTML = `
      <td colspan="11" style="padding: 0;">
        <div class="mgr-bic-drawer ${openBicKeys.has(key) ? 'open' : ''}">
          <strong>Promotional BICs:</strong>
          <label>ATT BIC ($/mo): <input type="number" step="0.01" class="mgr-bic-att" value="${dev.attBIC ?? ''}" style="width: 55px;"></label>
          <label>VZW BIC ($/mo): <input type="number" step="0.01" class="mgr-bic-vzw" value="${dev.vzwBIC ?? ''}" style="width: 55px;"></label>
          <label>TMO BIC ($/mo): <input type="number" step="0.01" class="mgr-bic-tmo" value="${dev.tmoBIC ?? ''}" style="width: 55px;"></label>
        </div>
      </td>
    `;

    tbody.appendChild(row);
    tbody.appendChild(bicRow);
    validateTmoMath(row);
  }

  applyCarrierVisibility();
}

function parseNumOrNull(val) {
  if (val === null || val === undefined) return null;
  const trimmed = String(val).trim();
  if (trimmed === '') return null;
  const num = parseFloat(trimmed);
  return isNaN(num) ? null : num;
}

function scrapeRow(key, rowEl, bicDrawerEl) {
  const d = workingCatalog[key] || {};
  d.abbr = rowEl.querySelector('.mgr-input-abbr').value.trim();

  const attActive = rowEl.querySelector('.mgr-carrier-toggle[data-carrier="att"]').classList.contains('active');
  const vzwActive = rowEl.querySelector('.mgr-carrier-toggle[data-carrier="vzw"]').classList.contains('active');
  const tmoActive = rowEl.querySelector('.mgr-carrier-toggle[data-carrier="tmo"]').classList.contains('active');

  d.attMO = attActive ? (parseNumOrNull(rowEl.querySelector('.mgr-att-mo').value) ?? 0) : null;
  d.vzwMO = vzwActive ? (parseNumOrNull(rowEl.querySelector('.mgr-vzw-mo').value) ?? 0) : null;

  if (tmoActive) {
    const rVal = parseNumOrNull(rowEl.querySelector('.mgr-tmo-red').value);
    const dpVal = parseNumOrNull(rowEl.querySelector('.mgr-tmo-dp').value);
    const moVal = parseNumOrNull(rowEl.querySelector('.mgr-tmo-mo').value);
    d.tmoMO = rVal ?? 0;
    d.tmoDP = dpVal ?? 0;
    d.tmoMOADP = moVal ?? 0;
  } else {
    d.tmoMO = null;
    d.tmoDP = null;
    d.tmoMOADP = null;
  }

  if (bicDrawerEl) {
    d.attBIC = parseNumOrNull(bicDrawerEl.querySelector('.mgr-bic-att').value);
    d.vzwBIC = parseNumOrNull(bicDrawerEl.querySelector('.mgr-bic-vzw').value);
    d.tmoBIC = parseNumOrNull(bicDrawerEl.querySelector('.mgr-bic-tmo').value);
  }
  return d;
}

function getLastCommitInfo() {
  try { return JSON.parse(localStorage.getItem(STORAGE_LAST_COMMIT_KEY) || 'null'); }
  catch { return null; }
}

function saveLastCommitInfo(info) {
  try { localStorage.setItem(STORAGE_LAST_COMMIT_KEY, JSON.stringify(info)); }
  catch {}
  renderTraceBar();
}

function renderTraceBar() {
  const linkEl = document.getElementById('mgr-last-commit-link');
  const timeEl = document.getElementById('mgr-trace-time');
  const info = getLastCommitInfo();
  if (!info) {
    if (linkEl) { linkEl.textContent = 'None'; linkEl.removeAttribute('href'); }
    if (timeEl) timeEl.textContent = '';
    return;
  }
  if (linkEl) {
    linkEl.textContent = info.sha ? info.sha.substring(0, 7) : 'View Commit';
    linkEl.href = info.url || '#';
  }
  if (timeEl && info.timestamp) {
    const mins = Math.max(0, Math.floor((Date.now() - info.timestamp) / 60000));
    timeEl.textContent = mins < 1 ? '• just now' : `• ${mins}m ago`;
  }
}

export async function commitCatalog(targetKey = null) {
  if (isCommitting) return;
  const rawCfg = getGhConfig();
  const cfg = { user: (rawCfg.user || '').trim(), repo: (rawCfg.repo || '').trim(), branch: (rawCfg.branch || '').trim() || 'main', path: (rawCfg.path || '').trim().replace(/^\/+/, '') || 'data-stats.json', token: (rawCfg.token || '').trim() };
  if (!cfg.token || !cfg.user || !cfg.repo) {
    const modal = document.getElementById('mgr-settings-modal');
    if (modal) modal.style.display = 'flex';
    alert('Please configure GitHub repository settings and Personal Access Token first.');
    return;
  }

  // Scrape all rows to workingCatalog
  const rows = document.querySelectorAll('#mgr-tbody tr:not(.mgr-bic-container)');
  rows.forEach(r => {
    const k = r.dataset.key;
    const bicDrawer = r.nextElementSibling?.querySelector('.mgr-bic-drawer');
    scrapeRow(k, r, bicDrawer);
  });

  isCommitting = true;
  updateCloudStatus('committing');

  try {
    const baseUrl = `https://api.github.com/repos/${cfg.user}/${cfg.repo}/contents/${cfg.path}`;
    const authHeaders = { 'Authorization': `Bearer ${cfg.token}`, 'Accept': 'application/vnd.github+json' };
    const fetchSha = async () => {
      const res = await fetch(`${baseUrl}?ref=${encodeURIComponent(cfg.branch)}`, { headers: authHeaders, cache: 'no-store' });
      if (!res.ok) {
        const e = await res.json().catch(() => ({}));
        throw new Error(`Fetch SHA failed (${res.status}): ${e.message || res.statusText || 'Request failed'}`);
      }
      return (await res.json()).sha;
    };
    const src = targetKey && workingCatalog[targetKey] ? { ...originalCatalog, [targetKey]: workingCatalog[targetKey] } : workingCatalog;
    const sorted = {};
    Object.keys(src).sort((a, b) => (src[a].name || '').localeCompare(src[b].name || '')).forEach(k => sorted[k] = src[k]);
    const content = btoa(unescape(encodeURIComponent(JSON.stringify({ ping: "working properly", devices: sorted }, null, 2))));
    const msg = targetKey ? `Update ${workingCatalog[targetKey]?.name || targetKey} [Crimson]` : `Update catalog (${dirtyKeys.size} devices) [Crimson]`;
    const sendPut = (sha) => fetch(baseUrl, {
      method: 'PUT',
      headers: { ...authHeaders, 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: msg, content, sha, branch: cfg.branch })
    });
    let sha = await fetchSha();
    let putRes = await sendPut(sha);
    if (putRes.status === 409) { sha = await fetchSha(); putRes = await sendPut(sha); }
    if (!putRes.ok) {
      const e = await putRes.json().catch(() => ({}));
      throw new Error(`Commit failed (${putRes.status}): ${e.message || putRes.statusText || 'Request failed'}`);
    }
    const putData = await putRes.json();
    const commitSha = putData?.commit?.sha || sha;
    const commitUrl = `https://github.com/${cfg.user}/${cfg.repo}/commit/${commitSha}`;

    saveLastCommitInfo({
      sha: commitSha,
      url: commitUrl,
      timestamp: Date.now()
    });

    // Instant In-Memory Cross-Module Sync
    const newCatalog = { ping: "working properly", devices: sorted };
    try {
      _setCachedCatalog(newCatalog);
      _updatePrintCatalogCache(newCatalog);
    } catch (syncErr) {
      console.warn('Post-commit cache sync warning:', syncErr);
    }
    originalCatalog = JSON.parse(JSON.stringify(sorted));

    if (targetKey) dirtyKeys.delete(targetKey);
    else dirtyKeys.clear();

    const pill = document.getElementById('btn-cloud-status');
    if (pill) {
      pill.className = 'pill-btn btn-cloud-status status-synced';
      pill.innerHTML = `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> <span id="cloud-status-text">Committed</span>`;
      setTimeout(() => updateCloudStatus('idle'), 4000);
    }
  } catch (err) {
    updateCloudStatus('error');
    alert(`GitHub Commit Error: ${err.message}`);
  } finally {
    isCommitting = false;
  }
}

function scrapeAllRows() {
  const rows = document.querySelectorAll('#mgr-tbody tr:not(.mgr-bic-container)');
  rows.forEach(r => {
    const k = r.dataset.key;
    const bicDrawer = r.nextElementSibling?.querySelector('.mgr-bic-drawer');
    scrapeRow(k, r, bicDrawer);
  });
}

export async function openManagerView() {
  try {
    const stats = await _fetchCatalog();
    originalCatalog = JSON.parse(JSON.stringify(stats.devices || {}));
    workingCatalog = JSON.parse(JSON.stringify(stats.devices || {}));
    dirtyKeys.clear();
    rowLocks.clear();
    openBicKeys.clear();
    updateCloudStatus();
    renderTraceBar();
    renderManagerTable();
  } catch (e) {
    alert('Unable to load catalog: ' + e.message);
  }
}

async function verifyLiveDeploy() {
  const badge = document.getElementById('mgr-deploy-status');
  if (!badge) return;
  badge.style.display = 'inline-flex';
  badge.className = 'mgr-deploy-badge pending';
  badge.innerHTML = `<svg class="svg-icon spinning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/><line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/></svg> <span>Checking Pages...</span>`;

  try {
    const res = await fetch('./data-stats.json?t=' + Date.now());
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const live = await res.json();
    const liveDevs = live.devices || {};

    let isLive = true;
    for (const k of Object.keys(originalCatalog)) {
      if (!liveDevs[k] || JSON.stringify(liveDevs[k]) !== JSON.stringify(originalCatalog[k])) {
        isLive = false;
        break;
      }
    }

    if (isLive) {
      badge.className = 'mgr-deploy-badge live';
      badge.innerHTML = `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg> <span>Live on GitHub Pages</span>`;
    } else {
      badge.className = 'mgr-deploy-badge pending';
      badge.innerHTML = `<svg class="svg-icon spinning" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> <span>Deploying (~1m)</span>`;
    }
  } catch (err) {
    badge.className = 'mgr-deploy-badge alert';
    badge.innerHTML = `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg> <span>Check Failed</span>`;
  }
}

function showDiffModal() {
  const modal = document.getElementById('mgr-diff-modal');
  const pre = document.getElementById('mgr-diff-pre');
  if (!modal || !pre) return;
  scrapeAllRows();

  const diffs = [];
  const allKeys = new Set([...Object.keys(originalCatalog), ...Object.keys(workingCatalog)]);

  for (const k of allKeys) {
    const orig = originalCatalog[k];
    const curr = workingCatalog[k];
    if (!orig && curr) {
      diffs.push(`+ [ADDED] ${curr.name} (${k}):\n  ${JSON.stringify(curr, null, 2)}`);
    } else if (orig && !curr) {
      diffs.push(`- [DELETED] ${orig.name} (${k})`);
    } else if (JSON.stringify(orig) !== JSON.stringify(curr)) {
      diffs.push(`~ [MODIFIED] ${curr.name} (${k}):\n  FROM: ${JSON.stringify(orig)}\n  TO:   ${JSON.stringify(curr)}`);
    }
  }

  pre.textContent = diffs.length > 0 ? diffs.join('\n\n') : 'No pending memory changes detected.';
  modal.style.display = 'flex';
}

export function initManagerEngine({ fetchCatalog, setCachedCatalog, updatePrintCatalogCache } = {}) {
  mountManagerDOM();
  if (typeof fetchCatalog === 'function') _fetchCatalog = fetchCatalog;
  if (typeof setCachedCatalog === 'function') _setCachedCatalog = setCachedCatalog;
  if (typeof updatePrintCatalogCache === 'function') _updatePrintCatalogCache = updatePrintCatalogCache;
  const table = document.getElementById('mgr-table');
  if (table) {
    table.addEventListener('input', (e) => {
      const tr = e.target.closest('tr');
      if (!tr || !tr.dataset.key) return;
      const key = tr.dataset.key;
      const row = tr.classList.contains('mgr-bic-container') ? tr.previousElementSibling : tr;
      if (!row) return;
      const bicDrawer = tr.classList.contains('mgr-bic-container') ? tr.querySelector('.mgr-bic-drawer') : row.nextElementSibling?.querySelector('.mgr-bic-drawer');
      dirtyKeys.add(key);
      updateCloudStatus();

      const t = e.target;
      if (t.classList.contains('mgr-att-mo')) {
        const tot = row.querySelector('.mgr-att-tot');
        if (tot) tot.value = calc36Tot(parseFloat(t.value) || 0);
      } else if (t.classList.contains('mgr-att-tot')) {
        const mo = row.querySelector('.mgr-att-mo');
        if (mo) mo.value = calc36Mo(parseFloat(t.value) || 0);
      } else if (t.classList.contains('mgr-vzw-mo')) {
        const tot = row.querySelector('.mgr-vzw-tot');
        if (tot) tot.value = calc36Tot(parseFloat(t.value) || 0);
      } else if (t.classList.contains('mgr-vzw-tot')) {
        const mo = row.querySelector('.mgr-vzw-mo');
        if (mo) mo.value = calc36Mo(parseFloat(t.value) || 0);
      } else if (t.classList.contains('mgr-tmo-red')) {
        solveTmoRow(row, key, 'red');
      } else if (t.classList.contains('mgr-tmo-tot')) {
        solveTmoRow(row, key, 'tot');
      } else if (t.classList.contains('mgr-tmo-dp')) {
        solveTmoRow(row, key, 'dp');
      } else if (t.classList.contains('mgr-tmo-mo')) {
        solveTmoRow(row, key, 'mo');
      }
      scrapeRow(key, row, bicDrawer);
    });

    table.addEventListener('click', (e) => {
      const row = e.target.closest('tr');
      if (!row || !row.dataset.key) return;
      const key = row.dataset.key;

      // Lock buttons
      const lockBtn = e.target.closest('.mgr-lock-btn');
      if (lockBtn) {
        const field = lockBtn.dataset.field;
        const locks = getLocks(key);
        locks[field] = !locks[field];
        lockBtn.classList.toggle('locked', locks[field]);
        lockBtn.innerHTML = lockIconSvg(locks[field]);
        return;
      }

      // Carrier toggles
      if (e.target.classList.contains('mgr-carrier-toggle')) {
        const c = e.target.dataset.carrier;
        const isActive = e.target.classList.contains('active');
        e.target.classList.toggle('active', !isActive);
        e.target.classList.toggle('inactive', isActive);
        e.target.textContent = isActive ? 'OFF' : 'ON';
        dirtyKeys.add(key);
        updateCloudStatus();

        if (c === 'att') {
          row.querySelector('.mgr-att-mo').disabled = isActive;
          row.querySelector('.mgr-att-tot').disabled = isActive;
          if (isActive) { row.querySelector('.mgr-att-mo').value = ''; row.querySelector('.mgr-att-tot').value = ''; }
        } else if (c === 'vzw') {
          row.querySelector('.mgr-vzw-mo').disabled = isActive;
          row.querySelector('.mgr-vzw-tot').disabled = isActive;
          if (isActive) { row.querySelector('.mgr-vzw-mo').value = ''; row.querySelector('.mgr-vzw-tot').value = ''; }
        } else if (c === 'tmo') {
          ['.mgr-tmo-red', '.mgr-tmo-dp', '.mgr-tmo-mo', '.mgr-tmo-tot'].forEach(sel => {
            const inp = row.querySelector(sel);
            if (inp) { inp.disabled = isActive; if (isActive) inp.value = ''; }
          });
        }
        scrapeRow(key, row, row.nextElementSibling?.querySelector('.mgr-bic-drawer'));
        return;
      }

      // BIC promo toggle
      if (e.target.closest('.btn-bic-toggle')) {
        const bicRow = row.nextElementSibling;
        const drawer = bicRow?.querySelector('.mgr-bic-drawer');
        if (drawer) {
          const isOpen = drawer.classList.toggle('open');
          if (isOpen) openBicKeys.add(key);
          else openBicKeys.delete(key);
        }
        return;
      }

      // Single row save
      if (e.target.closest('.btn-row-save')) {
        commitCatalog(key);
        return;
      }

      // Delete row
      if (e.target.closest('.btn-row-del')) {
        if (confirm(`Delete ${workingCatalog[key]?.name || key} from catalog?`)) {
          delete workingCatalog[key];
          openBicKeys.delete(key);
          dirtyKeys.add(key);
          updateCloudStatus();
          renderManagerTable();
        }
        return;
      }
    });
  }

  // Filters & Search
  document.getElementById('mgr-search')?.addEventListener('input', renderManagerTable);
  document.getElementById('mgr-filter-att')?.addEventListener('change', applyCarrierVisibility);
  document.getElementById('mgr-filter-vzw')?.addEventListener('change', applyCarrierVisibility);
  document.getElementById('mgr-filter-tmo')?.addEventListener('change', applyCarrierVisibility);

  // Status & Settings Modal
  document.getElementById('btn-cloud-status')?.addEventListener('click', () => {
    const modal = document.getElementById('mgr-settings-modal');
    if (!modal) return;
    const cfg = getGhConfig();
    document.getElementById('gh-user').value = cfg.user || '';
    document.getElementById('gh-repo').value = cfg.repo || '';
    document.getElementById('gh-branch').value = cfg.branch || 'main';
    document.getElementById('gh-path').value = cfg.path || 'data-stats.json';
    document.getElementById('gh-token').value = cfg.token || '';
    modal.style.display = 'flex';
  });

  document.getElementById('btn-close-gh')?.addEventListener('click', () => {
    document.getElementById('mgr-settings-modal').style.display = 'none';
  });

  document.getElementById('btn-save-gh')?.addEventListener('click', () => {
    const cfg = {
      user: document.getElementById('gh-user').value.trim(),
      repo: document.getElementById('gh-repo').value.trim(),
      branch: document.getElementById('gh-branch').value.trim() || 'main',
      path: document.getElementById('gh-path').value.trim() || 'data-stats.json',
      token: document.getElementById('gh-token').value.trim()
    };
    saveGhConfig(cfg);
    document.getElementById('mgr-settings-modal').style.display = 'none';
  });

  // Add Device Modal
  document.getElementById('btn-mgr-add')?.addEventListener('click', () => {
    document.getElementById('new-dev-name').value = '';
    document.getElementById('new-dev-abbr').value = '';
    document.getElementById('mgr-add-modal').style.display = 'flex';
  });

  document.getElementById('btn-close-add-dev')?.addEventListener('click', () => {
    document.getElementById('mgr-add-modal').style.display = 'none';
  });

  document.getElementById('btn-confirm-add-dev')?.addEventListener('click', () => {
    const name = document.getElementById('new-dev-name').value.trim();
    const abbr = document.getElementById('new-dev-abbr').value.trim();
    if (!name) return alert('Name required');
    const key = name.toLowerCase().replace(/[^a-z0-9]/g, '');
    if (workingCatalog[key]) return alert('Device already exists');

    workingCatalog[key] = {
      name: name,
      abbr: abbr || name,
      vzwMO: 0,
      attMO: 0,
      tmoDP: 0,
      tmoMOADP: 0,
      tmoMO: 0,
      attBIC: null,
      vzwBIC: null,
      tmoBIC: null
    };
    dirtyKeys.add(key);
    updateCloudStatus();
    document.getElementById('mgr-add-modal').style.display = 'none';
    renderManagerTable();
  });

  // Publish All
  document.getElementById('btn-mgr-publish')?.addEventListener('click', () => {
    commitCatalog();
  });

  // Trace & Deploy Verifier
  document.getElementById('btn-mgr-check-deploy')?.addEventListener('click', verifyLiveDeploy);
  document.getElementById('btn-mgr-diff')?.addEventListener('click', showDiffModal);
  document.getElementById('btn-close-diff')?.addEventListener('click', () => {
    const m = document.getElementById('mgr-diff-modal');
    if (m) m.style.display = 'none';
  });
}