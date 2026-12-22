// Prototype Crimson - js-generator.js (v0.1.11)
// Customer Quote & 2-Up Take Home Sheet Generator Engine

export const GENERATOR_VERSION = "v0.1.11";
const MAX_LINES = 6;

const GEN_HEAD_HTML = `<div id="generator-view" style="display: none;">
  <div class="gen-controls-bar">
    <div class="gen-controls-left"><button id="btn-gen-reset" class="pill-btn btn-reset-caution" type="button" title="Reset fields to defaults"><svg class="gen-reset-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><polyline points="3 3 3 8 8 8"></polyline></svg><span>Reset all</span></button></div>
    <div class="gen-carrier-selector"><button type="button" class="gen-carrier-pill active" data-carrier="att">ATT</button><button type="button" class="gen-carrier-pill" data-carrier="vzw">VZW</button><button type="button" class="gen-carrier-pill" data-carrier="tmo">TMO</button></div>
    <div class="gen-controls-right"><button id="btn-gen-print" class="pill-btn btn-primary btn-print-sheet" type="button">Print Sheet</button></div>
  </div>
  <div class="gen-workspace-grid"><div class="gen-form-pane">
    <div id="gen-lines-container" class="gen-lines-container"></div>
    <div class="gen-add-line-row"><button type="button" id="btn-gen-add-line" class="gen-add-line-btn">+ Line 2</button></div>`;

const GEN_SETTINGS_HTML = `<div class="gen-form-section">
      <h3 class="gen-section-title">Account-Wide Details:</h3>
      <div class="gen-field-row"><label class="gen-label" for="gen-select-term">Financing Term (yr):</label><select id="gen-select-term" class="gen-select"><option value="3" selected>3</option><option value="2">2</option><option value="N/A">N/A</option></select></div>
      <div class="gen-field-row"><label class="gen-label" for="gen-input-duedate">First Bill Due (days):</label><input type="number" id="gen-input-duedate" class="gen-input" value="20"></div>
      <div class="gen-field-row"><label class="gen-label" for="gen-select-autopay">Autopay?</label><select id="gen-select-autopay" class="gen-select"></select></div>
      <div id="gen-autopay-warning" style="display: none; align-items: flex-start; gap: 6px; margin: 2px 0 6px; font-size: 0.76rem; line-height: 1.35; color: #92400e;"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 14px; height: 14px; flex-shrink: 0; margin-top: 1px;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg><span>Cash in store may add unknown extra fees beyond losing the autopay discount.</span></div>
      <div class="gen-subrow-autopay"><label class="gen-label-xs" for="gen-input-autopay">Autopay label:</label><input type="text" id="gen-input-autopay" class="gen-input gen-input-xs" value="CHECKING ACCT"></div>
    </div>
    <div class="gen-form-section gen-non-att-only" style="display: none;">
      <h3 class="gen-section-title">Notices Suppression</h3>
      <div class="gen-field-row"><label class="gen-checkbox-label"><input type="checkbox" id="gen-check-mask-notices" checked><span>White-out bill notices?</span></label></div>
    </div></div>`;

const GEN_STAGE_HTML = `<div class="gen-preview-pane"><div id="gen-paper-stage" class="gen-paper-stage">
      <img src="doc-generator-back.png?v=${GENERATOR_VERSION}" alt="Take Home Sheet Base" class="gen-back-sheet">
      <div id="gen-preview-mask" class="gen-carrier-mask" style="display: none;"></div>
      <div class="gen-overlay-item ov-carrier" id="ov-carrier">AT&T</div><div class="gen-overlay-item ov-name" id="ov-name"></div>
      <div class="gen-overlay-item ov-num-area" id="ov-num-area"></div><div class="gen-overlay-item ov-num-prefix" id="ov-num-prefix"></div><div class="gen-overlay-item ov-num-line" id="ov-num-line"></div><div class="gen-overlay-item ov-passcode" id="ov-passcode"></div>
      <div id="ov-extra-lines" class="gen-extra-lines"></div>
      <div class="gen-overlay-item ov-plan" id="ov-plan">50</div><div class="gen-overlay-item ov-device" id="ov-device">N/A</div><div class="gen-overlay-item ov-taxes" id="ov-taxes">8.00</div><div class="gen-overlay-item ov-monthly" id="ov-monthly">58</div><div class="gen-overlay-item ov-term" id="ov-term">3</div>
      <div class="gen-overlay-item ov-post-offer" id="ov-post-offer" style="display: none;"></div>
      <div class="gen-overlay-item ov-autopay" id="ov-autopay">CHECKING ACCT</div><div class="gen-overlay-item ov-duedate" id="ov-duedate">20</div>
      <div id="ov-autopay-strike-wrap" class="gen-autopay-strike-wrap" style="display: none;"><div class="ov-autopay-callout"><svg class="ov-autopay-arrow" viewBox="0 0 44 16" fill="none" stroke="#000000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polyline points="43 3 5 3 5 14"></polyline><polyline points="2 10 5 15 8 10"></polyline></svg><span id="ov-autopay-callout-text">(Optional $10 Discount)</span></div><div class="ov-autopay-strike-line1"></div><div class="ov-autopay-strike-line2"></div></div>`;

const GEN_ATT_OVERLAYS_HTML = `<div class="gen-overlay-item ov-reimbursed gen-att-only" id="ov-reimbursed">45</div><div class="gen-overlay-item ov-nonreimbursed gen-att-only" id="ov-nonreimbursed">N/A</div>
      <div class="gen-overlay-item ov-bill1-actual gen-att-only" id="ov-bill1-actual">103</div><div class="gen-overlay-item ov-bill2-actual gen-att-only" id="ov-bill2-actual">58<sup>-X</sup></div><div class="gen-overlay-item ov-bill3-actual gen-att-only" id="ov-bill3-actual">58<sup>-X</sup></div><div class="gen-overlay-item ov-bill4-actual gen-att-only" id="ov-bill4-actual">58<sup>-X</sup></div>
      <div class="gen-overlay-item ov-bill1-carrier gen-att-only" id="ov-bill1-carrier">103 ✓</div><div class="gen-overlay-item ov-bill2-carrier gen-att-only" id="ov-bill2-carrier">68</div><div class="gen-overlay-item ov-bill3-carrier gen-att-only" id="ov-bill3-carrier">68</div><div class="gen-overlay-item ov-bill4-carrier gen-att-only" id="ov-bill4-carrier">68</div>
    </div></div></div></div>`;

function mountGeneratorDOM() {
  if (!document.getElementById('generator-view')) {
    document.body.insertAdjacentHTML('beforeend', GEN_HEAD_HTML + GEN_SETTINGS_HTML + GEN_STAGE_HTML + GEN_ATT_OVERLAYS_HTML +
      `<div id="gen-reset-modal" class="modal-overlay" style="display: none;" role="dialog" aria-modal="true" aria-labelledby="gen-reset-modal-title"><div class="gen-reset-card"><h3 id="gen-reset-modal-title" class="gen-reset-title">Reset all generator fields?</h3><p class="gen-reset-desc">This clears the current quote and your 6-hour saved session back to defaults. Saved recent devices and BICs will be kept.</p><div class="gen-reset-actions"><button type="button" id="btn-gen-reset-cancel" class="pill-btn">Cancel</button><button type="button" id="btn-gen-reset-confirm" class="pill-btn btn-reset-caution">Reset all</button></div></div></div>`);
  }
}
const STORAGE_KEY_RECENT_DEVICES = 'crimson_gen_recent_devices_v1';
const STORAGE_KEY_RECENT_BICS = 'crimson_gen_recent_bics_v1';
const STORAGE_KEY_STATE = 'crimson_gen_state_v1';
const STATE_TTL_MS = 6 * 60 * 60 * 1000;
let engineInitialized = false;
let resetModalOpen = false;
let lastActivityAt = 0;

const STATE_TAX_DEFAULTS = {
  NH: 8.00,
  ME: 9.00,
  VT: 10.00,
  MA: 10.00,
  NY: 15.00,
  OTHER: 8.00
};

const PLAN_MATRIX = {
  att: {
    val2: { label: 'Value 2.0', tiers: [50, 45, 35, 30] },
    ext2: { label: 'Extra 2.0', tiers: [70, 60, 50, 40] },
    pre2: { label: 'Premium 2.0', tiers: [90, 80, 65, 55] },
    custom: { label: 'Custom', tiers: null }
  },
  vzw: {
    simplicity: { label: 'Simplicity', tiers: [25, 25, 25, 25] },
    custom: { label: 'Custom', tiers: null }
  },
  tmo: {
    ses: { label: 'Super Essentials Saver', tiers: [25, 25, 25, 25] },
    custom: { label: 'Custom', tiers: null }
  }
};

const CARRIER_PROFILES = {
  att: { name: 'AT&T', defaultPlan: 'val2', defaultAutopay: 'checking', term: '3', dueDate: 20, maskNotices: false },
  vzw: { name: 'VZW', defaultPlan: 'simplicity', defaultAutopay: 'checking', term: '3', dueDate: 14, maskNotices: true },
  tmo: { name: 'TMO', defaultPlan: 'ses', defaultAutopay: 'debit', term: '2', dueDate: 20, maskNotices: true }
};

const AUTOPAY_MATRIX = {
  att: {
    checking: { label: 'Yes, Checking ($10/line off)', surcharge: 0, sheetLabel: 'CHECKING ACCT', apyDelayPerLine: 10, strike: false },
    debit: { label: 'Yes, Debit ($5/line off)', surcharge: 5, sheetLabel: 'DEBIT CARD', apyDelayPerLine: 5, strike: false },
    none: { label: 'No autopay / Credit card ($0 off)', surcharge: 10, sheetLabel: 'CHECKING ACCT', apyDelayPerLine: 0, strike: true },
    cash: { label: 'Paying cash in store (unknown fee)', surcharge: 10, sheetLabel: 'CHECKING ACCT', apyDelayPerLine: 0, strike: true, warning: true }
  },
  vzw: {
    checking: { label: 'Yes, Checking ($10/line off)', surcharge: 0, sheetLabel: 'CHECKING ACCT', apyDelayPerLine: 0, strike: false },
    debit: { label: 'Yes, Debit ($0 off)', surcharge: 10, sheetLabel: 'CHECKING ACCT', apyDelayPerLine: 0, strike: true },
    none: { label: 'No autopay / Credit card ($0 off)', surcharge: 10, sheetLabel: 'CHECKING ACCT', apyDelayPerLine: 0, strike: true },
    cash: { label: 'Paying cash in store (unknown fee)', surcharge: 10, sheetLabel: 'CHECKING ACCT', apyDelayPerLine: 0, strike: true, warning: true }
  },
  tmo: {
    checking: { label: 'Yes, Checking ($5/line off)', surcharge: 0, sheetLabel: 'CHECKING ACCT', apyDelayPerLine: 0, strike: false },
    debit: { label: 'Yes, Debit ($5/line off)', surcharge: 0, sheetLabel: 'DEBIT CARD', apyDelayPerLine: 0, strike: false },
    none: { label: 'No autopay / Credit card ($0 off)', surcharge: 5, sheetLabel: 'DEBIT CARD', apyDelayPerLine: 0, strike: true },
    cash: { label: 'Paying cash in store (+$5 fee)', surcharge: 10, sheetLabel: 'DEBIT CARD', apyDelayPerLine: 0, strike: true }
  }
};

function createLine(carrier = 'att', taxAmount = STATE_TAX_DEFAULTS.NH) {
  const profile = CARRIER_PROFILES[carrier] || CARRIER_PROFILES.att;
  const plan = PLAN_MATRIX[carrier]?.[profile.defaultPlan];
  const isAttVal2 = carrier === 'att' && profile.defaultPlan === 'val2';
  return {
    name: '', phoneNumber: '', planKey: profile.defaultPlan, planCost: plan ? plan.tiers[0] : 0,
    planCustom: false, taxes: taxAmount, taxesCustom: false,
    deviceId: '', deviceName: 'None', deviceRetail: 0, deviceCredit: 0, creditMode: 'none',
    offerMode: isAttVal2 ? 'phone' : 'none', offerCharged: 0, offerReimbursed: 0,
    offerChargedCustom: false, offerReimbursedCustom: false,
    apyDelayCharged: 0, apyDelayReimbursed: 0, apyDelayChargedCustom: false, apyDelayReimbursedCustom: false,
    otherOngoingCharged: 0, otherOngoingReimbursed: 0,
    actFeeCharged: 0, actFeeReimbursed: 0, actFeeChargedCustom: false, actFeeReimbursedCustom: false,
    otherOneTimeCharged: 0, otherOneTimeReimbursed: 0
  };
}

export const genState = {
  carrier: 'att', state: 'NH', autopayType: 'checking', autopayMethod: 'CHECKING ACCT',
  term: '3', dueDateDays: 20, maskNotices: false,
  lines: [createLine('att', STATE_TAX_DEFAULTS.NH)]
};

let catalogDevices = [];
let catalogFetcher = null;
let catalogLoadPromise = null;
const comboHighlight = {};

function escHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

async function ensureCatalogLoaded() {
  if (catalogDevices.length > 0) return catalogDevices;
  if (!catalogLoadPromise) {
    const loader = catalogFetcher || (async () => (await fetch('./data-stats.json?t=' + Date.now())).json());
    catalogLoadPromise = loader().then(data => {
      const entries = Object.entries((data && data.devices) || {});
      catalogDevices = entries.map(([id, d]) => ({
        id, name: d.name || id, abbr: d.abbr || '',
        attMO: d.attMO, vzwMO: d.vzwMO, tmoMOADP: d.tmoMOADP, tmoMO: d.tmoMO
      })).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
      return catalogDevices;
    }).catch(() => { catalogLoadPromise = null; return []; });
  }
  return catalogLoadPromise;
}

function getCarrierDevices(carrier) {
  return catalogDevices.reduce((acc, d) => {
    if (carrier === 'att' && d.attMO !== null && d.attMO !== undefined) acc.push({ ...d, price: Number(d.attMO) || 0 });
    else if (carrier === 'vzw' && d.vzwMO !== null && d.vzwMO !== undefined) acc.push({ ...d, price: Number(d.vzwMO) || 0 });
    else if (carrier === 'tmo' && ((d.tmoMOADP !== null && d.tmoMOADP !== undefined) || (d.tmoMO !== null && d.tmoMO !== undefined))) {
      acc.push({ ...d, price: Number(d.tmoMOADP) || 0 });
    }
    return acc;
  }, []);
}

function readStore(key) {
  try { return JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch { return {}; }
}

function writeStore(key, obj) {
  try { localStorage.setItem(key, JSON.stringify(obj)); } catch {}
}
function saveGeneratorState() { lastActivityAt = Date.now(); writeStore(STORAGE_KEY_STATE, { savedAt: lastActivityAt, state: genState }); }
function clearGeneratorState() { lastActivityAt = 0; try { localStorage.removeItem(STORAGE_KEY_STATE); } catch {} }
function loadGeneratorState() {
  const raw = readStore(STORAGE_KEY_STATE);
  const savedAt = Number(raw.savedAt), st = raw.state;
  if (!Number.isFinite(savedAt) || Date.now() - savedAt > STATE_TTL_MS || !st || !Array.isArray(st.lines) || !st.lines.length) {
    if (raw && raw.savedAt !== undefined) clearGeneratorState();
    return false;
  }
  const carrier = CARRIER_PROFILES[st.carrier] ? st.carrier : 'att';
  const taxDef = STATE_TAX_DEFAULTS[st.state] ?? STATE_TAX_DEFAULTS.NH;
  const defAp = CARRIER_PROFILES[carrier].defaultAutopay;
  const needsMigration = st.lines.some(l => l.offerMode === undefined);
  Object.assign(genState, {
    carrier, state: STATE_TAX_DEFAULTS[st.state] !== undefined ? st.state : 'NH',
    autopayType: AUTOPAY_MATRIX[carrier][st.autopayType] ? st.autopayType : defAp,
    autopayMethod: typeof st.autopayMethod === 'string' ? st.autopayMethod : AUTOPAY_MATRIX[carrier][defAp].sheetLabel,
    term: ['3', '2', 'N/A'].includes(st.term) ? st.term : CARRIER_PROFILES[carrier].term,
    dueDateDays: Number.isFinite(st.dueDateDays) ? st.dueDateDays : CARRIER_PROFILES[carrier].dueDate,
    maskNotices: Boolean(st.maskNotices),
    lines: st.lines.slice(0, MAX_LINES).map(l => ({ ...createLine(carrier, taxDef), ...l }))
  });
  if (needsMigration) recalcDerivedDefaults();
  lastActivityAt = savedAt;
  return true;
}

function getRecentDeviceIds(carrier) {
  const data = readStore(STORAGE_KEY_RECENT_DEVICES);
  return Array.isArray(data[carrier]) ? data[carrier].slice(0, 3) : [];
}

function recordRecentDevice(carrier, deviceId) {
  if (!deviceId) return;
  const data = readStore(STORAGE_KEY_RECENT_DEVICES);
  const list = (Array.isArray(data[carrier]) ? data[carrier] : []).filter(id => id !== deviceId);
  list.unshift(deviceId);
  data[carrier] = list.slice(0, 3);
  writeStore(STORAGE_KEY_RECENT_DEVICES, data);
}

function getRecentBics(carrier, deviceId) {
  if (!deviceId) return [];
  const data = readStore(STORAGE_KEY_RECENT_BICS);
  const key = `${carrier}:${deviceId}`;
  return Array.isArray(data[key]) ? data[key].slice(0, 3) : [];
}

function recordRecentBic(carrier, deviceId, amount) {
  const val = Number(amount);
  if (!deviceId || !Number.isFinite(val) || val <= 0) return;
  const data = readStore(STORAGE_KEY_RECENT_BICS);
  const key = `${carrier}:${deviceId}`;
  const now = new Date();
  const dateStr = `${now.getMonth() + 1}/${now.getDate()}`;
  const list = (Array.isArray(data[key]) ? data[key] : []).filter(r => Number(r.amount).toFixed(2) !== val.toFixed(2));
  list.unshift({ amount: +val.toFixed(2), date: dateStr });
  data[key] = list.slice(0, 3);
  writeStore(STORAGE_KEY_RECENT_BICS, data);
}

function formatPhone(val) {
  const raw = String(val || '').replace(/\D/g, '').slice(0, 10);
  if (raw.length > 6) return `${raw.slice(0, 3)} - ${raw.slice(3, 6)} - ${raw.slice(6)}`;
  if (raw.length > 3) return `${raw.slice(0, 3)} - ${raw.slice(3)}`;
  return raw;
}

function formatMoneyTrim(val) {
  const n = Number(val) || 0;
  return Number.isInteger(n) ? n.toFixed(0) : n.toFixed(2);
}

function isOfferEligible(carrier, planKey, lineCount) {
  return carrier === 'att' && planKey === 'val2' && lineCount >= 1 && lineCount <= 3;
}

function getOfferDiscount(lineCount, offerMode) {
  if (lineCount < 1 || lineCount > 3 || offerMode === 'none') return 0;
  const base = [20, 15, 5][lineCount - 1];
  return offerMode === 'byod' ? base + 5 : base;
}

function getLinePlanPrice(carrier, planKey, lineCount, autopayType, offerMode = 'none') {
  const plan = PLAN_MATRIX[carrier]?.[planKey];
  if (!plan || !plan.tiers) return null;
  const base = plan.tiers[Math.min(Math.max(lineCount, 1), 4) - 1];
  const surcharge = AUTOPAY_MATRIX[carrier]?.[autopayType]?.surcharge || 0;
  const offerDisc = isOfferEligible(carrier, planKey, lineCount) ? getOfferDiscount(lineCount, offerMode) : 0;
  return Math.max(0, base + surcharge - offerDisc);
}

function recalcDerivedDefaults() {
  const count = genState.lines.length;
  const isAtt = genState.carrier === 'att';
  const apyPerLine = isAtt ? (AUTOPAY_MATRIX.att[genState.autopayType]?.apyDelayPerLine ?? 0) : 0;
  const actPerLine = isAtt ? 35 : 0;
  genState.lines.forEach(line => {
    const eligible = isOfferEligible(genState.carrier, line.planKey, count);
    const offerAmt = eligible ? getOfferDiscount(count, line.offerMode) : 0;
    if (!eligible || !line.offerChargedCustom) line.offerCharged = offerAmt;
    if (!eligible || !line.offerReimbursedCustom) line.offerReimbursed = offerAmt;
    if (!line.planCustom && line.planKey !== 'custom') {
      const price = getLinePlanPrice(genState.carrier, line.planKey, count, genState.autopayType, line.offerMode);
      if (price !== null) line.planCost = price;
    }
    if (!line.apyDelayChargedCustom) line.apyDelayCharged = apyPerLine;
    if (!line.apyDelayReimbursedCustom) line.apyDelayReimbursed = apyPerLine;
    if (!line.actFeeChargedCustom) line.actFeeCharged = actPerLine;
    if (!line.actFeeReimbursedCustom) line.actFeeReimbursed = actPerLine;
  });
}

export function calculateBill() {
  const count = genState.lines.length;
  let totalPlan = 0, totalDeviceNet = 0, totalTaxes = 0, totalDeviceDiscount = 0;
  let reimbursedActual = 0, ongoingReimbActual = 0, nonReimbursedActual = 0, totalOfferReimb = 0;
  genState.lines.forEach(line => {
    const retail = Math.max(0, Number(line.deviceRetail) || 0), credit = Math.max(0, Number(line.deviceCredit) || 0);
    const devReimb = Math.min(retail, credit);
    totalPlan += Math.max(0, Number(line.planCost) || 0);
    totalDeviceNet += Math.max(0, retail - credit);
    totalDeviceDiscount += devReimb;
    totalTaxes += Math.max(0, Number(line.taxes) || 0);
    const eligible = isOfferEligible(genState.carrier, line.planKey, count);
    const offerCh = eligible ? Math.max(0, Number(line.offerCharged) || 0) : 0;
    const offerRe = eligible ? Math.max(0, Number(line.offerReimbursed) || 0) : 0;
    const apyCh = Math.max(0, Number(line.apyDelayCharged) || 0), apyRe = Math.max(0, Number(line.apyDelayReimbursed) || 0);
    const ongCh = Math.max(0, Number(line.otherOngoingCharged) || 0), ongRe = Math.max(0, Number(line.otherOngoingReimbursed) || 0);
    const actCh = Math.max(0, Number(line.actFeeCharged) || 0), actRe = Math.max(0, Number(line.actFeeReimbursed) || 0);
    const oneCh = Math.max(0, Number(line.otherOneTimeCharged) || 0), oneRe = Math.max(0, Number(line.otherOneTimeReimbursed) || 0);
    const lineOngoingReimb = devReimb + offerRe + apyRe + ongRe;
    ongoingReimbActual += lineOngoingReimb;
    reimbursedActual += lineOngoingReimb + actRe + oneRe;
    nonReimbursedActual += Math.max(0, offerCh - offerRe) + Math.max(0, apyCh - apyRe) +
      Math.max(0, ongCh - ongRe) + Math.max(0, actCh - actRe) + Math.max(0, oneCh - oneRe);
    if (eligible && line.offerMode !== 'none') totalOfferReimb += offerRe;
  });
  const monthlyTotal = Math.ceil(totalPlan + totalDeviceNet + totalTaxes);
  const bill1Actual = Math.ceil(monthlyTotal + reimbursedActual + nonReimbursedActual);
  const postOfferMonthly = totalOfferReimb > 0 ? Math.ceil(totalPlan + totalDeviceNet + totalTaxes + totalOfferReimb) : 0;
  const d = new Date(); d.setFullYear(d.getFullYear() + 1);
  const apOpt = AUTOPAY_MATRIX[genState.carrier]?.[genState.autopayType];
  return {
    totalPlan, totalDeviceNet, totalTaxes, totalDeviceDiscount, monthlyTotal,
    reimbursedActual, reimbursedDisplay: Math.floor(reimbursedActual), nonReimbursedActual,
    bill1Actual, carrierBill1: bill1Actual, carrierSubsequent: Math.ceil(monthlyTotal + ongoingReimbActual),
    postOfferMonthly, postOfferDate: `${d.getMonth() + 1}/${d.getDate()}/${String(d.getFullYear()).slice(-2)}`,
    autopayStrikeActive: Boolean(apOpt && apOpt.strike),
    autopayDiscountTotal: (apOpt ? apOpt.surcharge : 0) * count
  };
}

export function updatePreview({ skipSave = false } = {}) {
  const calc = calculateBill();
  const line1 = genState.lines[0] || createLine(genState.carrier);

  document.querySelectorAll('.gen-carrier-pill').forEach(pill => {
    pill.classList.toggle('active', pill.dataset.carrier === genState.carrier);
  });

  document.querySelectorAll('.gen-att-only').forEach(el => {
    el.style.display = genState.carrier === 'att' ? 'flex' : 'none';
  });
  document.querySelectorAll('.gen-non-att-only').forEach(el => {
    el.style.display = genState.carrier === 'att' ? 'none' : 'flex';
  });

  const previewMask = document.getElementById('gen-preview-mask');
  if (previewMask) {
    previewMask.style.display = (genState.carrier !== 'att' && genState.maskNotices) ? 'block' : 'none';
  }

  const setEl = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = text;
  };

  const carrierProfile = CARRIER_PROFILES[genState.carrier] || CARRIER_PROFILES.att;
  setEl('ov-carrier', carrierProfile.name);
  const nameEl = document.getElementById('ov-name');
  if (nameEl) {
    nameEl.textContent = line1.name || '';
    nameEl.style.fontSize = '2.00cqi';
    const stageEl = document.getElementById('gen-paper-stage');
    const maxWidthPx = stageEl ? stageEl.clientWidth * 0.142 : 0;
    if (maxWidthPx > 0 && nameEl.scrollWidth > maxWidthPx) {
      let fittedCqi = Math.max(1.00, +(2.00 * (maxWidthPx / nameEl.scrollWidth) * 0.96).toFixed(3));
      nameEl.style.fontSize = `${fittedCqi}cqi`;
      for (let i = 0; i < 5 && nameEl.scrollWidth > maxWidthPx && fittedCqi > 1.00; i++) {
        fittedCqi = Math.max(1.00, +(fittedCqi - 0.05).toFixed(3));
        nameEl.style.fontSize = `${fittedCqi}cqi`;
      }
    }
  }

  const digits = (line1.phoneNumber || '').replace(/\D/g, '');
  setEl('ov-num-area', digits.length >= 3 ? digits.slice(0, 3) : digits);
  setEl('ov-num-prefix', digits.length > 3 ? digits.slice(3, 6) : '');
  setEl('ov-num-line', digits.length > 6 ? digits.slice(6, 10) : '');
  const extraHtml = genState.lines.slice(1, 4).map(l => {
    const nm = (l.name || '').trim();
    const d = (l.phoneNumber || '').replace(/\D/g, '').slice(0, 10);
    const ph = d.length > 6 ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : (d.length > 3 ? `${d.slice(0, 3)}-${d.slice(3)}` : d);
    if (!nm && !ph) return '';
    return `<div class="gen-extra-line-row">+ ${escHtml(nm && ph ? `${nm}: ${ph}` : (nm || ph))}</div>`;
  }).join('');
  setEl('ov-extra-lines', extraHtml);

  setEl('ov-plan', calc.totalPlan > 0 ? formatMoneyTrim(calc.totalPlan) : '0');
  setEl('ov-device', calc.totalDeviceNet > 0 ? calc.totalDeviceNet.toFixed(2) : 'N/A');
  setEl('ov-taxes', calc.totalTaxes.toFixed(2));
  setEl('ov-monthly', `${calc.monthlyTotal}`);
  setEl('ov-term', `${genState.term || '3'}`);
  const postOfferEl = document.getElementById('ov-post-offer');
  if (postOfferEl) {
    const showPost = genState.carrier === 'att' && calc.postOfferMonthly > 0;
    postOfferEl.style.display = showPost ? 'block' : 'none';
    postOfferEl.textContent = showPost ? `Becomes ~${calc.postOfferMonthly}/mo on ${calc.postOfferDate}` : '';
  }
  setEl('ov-autopay', escHtml(genState.autopayMethod));
  setEl('ov-duedate', `${genState.dueDateDays}`);
  const strikeWrap = document.getElementById('ov-autopay-strike-wrap');
  if (strikeWrap) {
    strikeWrap.style.display = calc.autopayStrikeActive ? 'block' : 'none';
    const calloutEl = document.getElementById('ov-autopay-callout-text');
    if (calloutEl) calloutEl.textContent = `(Optional ${formatMoneyTrim(calc.autopayDiscountTotal)} Discount)`;
  }
  const apWarn = document.getElementById('gen-autopay-warning');
  if (apWarn) {
    apWarn.style.display = AUTOPAY_MATRIX[genState.carrier]?.[genState.autopayType]?.warning ? 'flex' : 'none';
  }

  if (genState.carrier === 'att') {
    setEl('ov-reimbursed', `${calc.reimbursedDisplay}`);
    setEl('ov-nonreimbursed', calc.nonReimbursedActual > 0 ? formatMoneyTrim(calc.nonReimbursedActual) : 'N/A');
    setEl('ov-bill1-actual', `${calc.bill1Actual}`);
    setEl('ov-bill2-actual', `${calc.monthlyTotal}<span class="ov-bill-drop">-X</span>`);
    setEl('ov-bill3-actual', `${calc.monthlyTotal}<span class="ov-bill-drop">-X</span>`);
    setEl('ov-bill4-actual', `${calc.monthlyTotal}<span class="ov-bill-drop">-X</span>`);
    setEl('ov-bill1-carrier', `${calc.carrierBill1} ✓`);
    setEl('ov-bill2-carrier', `${calc.carrierSubsequent}`);
    setEl('ov-bill3-carrier', `${calc.carrierSubsequent}`);
    setEl('ov-bill4-carrier', `${calc.carrierSubsequent}`);
  }
  if (engineInitialized && !skipSave) saveGeneratorState();
}

function buildCreditOptionsHtml(carrier, line) {
  const bics = getRecentBics(carrier, line.deviceId);
  const recentOpts = bics.map((r, i) =>
    `<option value="recent:${i}"${line.creditMode === `recent:${i}` ? ' selected' : ''}>$${Number(r.amount).toFixed(2)} (${escHtml(r.date)})</option>`
  ).join('');
  return `${recentOpts}<option value="none"${line.creditMode === 'none' ? ' selected' : ''}>None ($0)</option><option value="custom"${line.creditMode === 'custom' ? ' selected' : ''}>Custom</option>`;
}

function buildCreditCellHtml(carrier, line, idx) {
  if (line.creditMode === 'custom') {
    return `<div class="gen-credit-custom-wrap"><input type="number" step="0.01" class="gen-input gen-credit-input" data-line-idx="${idx}" value="${line.deviceCredit || ''}" placeholder="0.00"><button type="button" class="gen-credit-mode-btn" data-line-idx="${idx}" title="Choose preset">▾</button></div>`;
  }
  return `<select class="gen-select gen-credit-select" data-line-idx="${idx}">${buildCreditOptionsHtml(carrier, line)}</select>`;
}

function buildLineCardHtml(line, idx) {
  const isFirst = idx === 0, n = idx + 1, plans = PLAN_MATRIX[genState.carrier] || PLAN_MATRIX.att;
  const planOpts = Object.entries(plans).map(([k, p]) => `<option value="${k}"${line.planKey === k ? ' selected' : ''}>${escHtml(p.label)}</option>`).join('');
  const stateOpts = Object.entries(STATE_TAX_DEFAULTS).map(([st, amt]) => `<option value="${st}"${genState.state === st ? ' selected' : ''}>${st === 'OTHER' ? 'Other ($8.00)' : `${st} ($${amt.toFixed(2)})`}</option>`).join('');
  const showOffer = isOfferEligible(genState.carrier, line.planKey, genState.lines.length);
  const showCredits = genState.carrier === 'att' || !genState.maskNotices;
  const offerOpts = [['phone', 'Yes, Phone'], ['byod', 'Yes, BYOD'], ['none', 'No']].map(([k, lbl]) => `<option value="${k}"${line.offerMode === k ? ' selected' : ''}>${lbl}</option>`).join('');
  return `<div class="gen-line-card" data-line-idx="${idx}">
    <div class="gen-line-header"><h3 class="gen-section-title">Line ${n}: Basic Info</h3>${isFirst ? '' : `<button type="button" class="gen-line-remove-btn" data-remove-line="${idx}" title="Remove Line ${n}">Remove</button>`}</div>
    <div class="gen-field-row"><label class="gen-label">Name:</label><input type="text" class="gen-input gen-line-name" data-line-idx="${idx}" value="${escHtml(line.name)}" placeholder="Customer Name" maxlength="26"></div>
    <div class="gen-field-row"><label class="gen-label">Number:</label><input type="tel" class="gen-input gen-line-phone" data-line-idx="${idx}" value="${escHtml(line.phoneNumber)}" placeholder="603 - 555 - 0123" maxlength="16"></div>
    <div class="gen-field-row"><label class="gen-label">Plan</label><div class="gen-input-group"><select class="gen-select gen-plan-select" data-line-idx="${idx}">${planOpts}</select><input type="number" step="0.01" class="gen-input gen-input-sm gen-plan-input" data-line-idx="${idx}" value="${line.planCost}"></div></div>
    ${isFirst ? `<div class="gen-field-row"><label class="gen-label">State Taxes ($):</label><div class="gen-input-group"><select id="gen-select-state" class="gen-select">${stateOpts}</select><input type="number" step="0.01" class="gen-input gen-input-sm gen-tax-input" data-line-idx="0" value="${line.taxes}"></div></div>`
      : `<div class="gen-field-row"><label class="gen-label">State Taxes (${escHtml(genState.state)}) ($):</label><input type="number" step="0.01" class="gen-input gen-input-sm gen-tax-input" data-line-idx="${idx}" value="${line.taxes}"></div>`}
    <div class="gen-line-header"><h3 class="gen-section-title">Line ${n}: Charges And Credits</h3></div>
    <div class="gen-cc-subtitle">Ongoing Charges/Credits:</div>
    <div class="gen-cc-grid"><div></div><div></div><div class="gen-reimb-col-hdr">Charged</div><div class="gen-reimb-col-hdr">Reimbursed</div>
      <label class="gen-label">Line ${n} Device Costs:</label><div class="gen-combobox-wrap" data-line-idx="${idx}"><input type="text" class="gen-input gen-device-search" data-line-idx="${idx}" value="${escHtml(line.deviceName)}" placeholder="Search device..." autocomplete="off"><div class="gen-combobox-list" data-line-idx="${idx}" style="display: none;"></div></div><input type="number" step="0.01" class="gen-input gen-retail-input" data-line-idx="${idx}" value="${line.deviceRetail || ''}" placeholder="0.00"><div class="gen-credit-cell" data-line-idx="${idx}">${buildCreditCellHtml(genState.carrier, line, idx)}</div>
      ${showOffer ? `<label class="gen-label">Line ${n} Value 2.0 Offer:</label><select class="gen-select gen-offer-select" data-line-idx="${idx}">${offerOpts}</select><input type="number" step="0.01" class="gen-input gen-offer-charged" data-line-idx="${idx}" value="${line.offerCharged}"><input type="number" step="0.01" class="gen-input gen-offer-reimb" data-line-idx="${idx}" value="${line.offerReimbursed}">` : ''}
      ${showCredits ? `<label class="gen-label gen-cc-span2">Line ${n} Autopay Discount Delays:</label><input type="number" step="0.01" class="gen-input gen-apy-charged" data-line-idx="${idx}" value="${line.apyDelayCharged}"><input type="number" step="0.01" class="gen-input gen-apy-reimb" data-line-idx="${idx}" value="${line.apyDelayReimbursed}">
      <div></div><div class="gen-cc-other-lbl">Other (rare):</div><input type="number" step="0.01" class="gen-input gen-other-ong-charged" data-line-idx="${idx}" value="${line.otherOngoingCharged}"><input type="number" step="0.01" class="gen-input gen-other-ong-reimb" data-line-idx="${idx}" value="${line.otherOngoingReimbursed}">` : ''}
    </div>
    ${showCredits ? `<div class="gen-cc-subtitle">One-Time Charges/Credits:</div>
    <div class="gen-cc-grid"><div></div><div></div><div class="gen-reimb-col-hdr">Charged</div><div class="gen-reimb-col-hdr">Reimbursed</div>
      <label class="gen-label gen-cc-span2">Line ${n} Activation Fees:</label><input type="number" step="0.01" class="gen-input gen-act-charged" data-line-idx="${idx}" value="${line.actFeeCharged}"><input type="number" step="0.01" class="gen-input gen-act-reimb" data-line-idx="${idx}" value="${line.actFeeReimbursed}">
      <div></div><div class="gen-cc-other-lbl">Other (rare):</div><input type="number" step="0.01" class="gen-input gen-other-one-charged" data-line-idx="${idx}" value="${line.otherOneTimeCharged}"><input type="number" step="0.01" class="gen-input gen-other-one-reimb" data-line-idx="${idx}" value="${line.otherOneTimeReimbursed}">
    </div>` : ''}
  </div>`;
}

function renderLinesUI() {
  const container = document.getElementById('gen-lines-container');
  if (!container) return;
  container.innerHTML = genState.lines.map((line, i) => buildLineCardHtml(line, i)).join('');
}

function closeAllComboboxes(restoreNames = true) {
  document.querySelectorAll('.gen-combobox-list').forEach(list => {
    list.style.display = 'none';
    if (restoreNames) {
      const idx = Number(list.dataset.lineIdx);
      const input = document.querySelector(`.gen-device-search[data-line-idx="${idx}"]`);
      if (input && genState.lines[idx]) input.value = genState.lines[idx].deviceName;
    }
  });
}

function renderDeviceOptions(lineIdx, query = '') {
  const listEl = document.querySelector(`.gen-combobox-list[data-line-idx="${lineIdx}"]`);
  if (!listEl) return;
  const available = getCarrierDevices(genState.carrier);
  const q = String(query || '').trim().toLowerCase();
  let items = [];

  if (!q) {
    const recIds = getRecentDeviceIds(genState.carrier);
    const byId = new Map(available.map(d => [d.id, d]));
    const recDevs = recIds.map(id => byId.get(id)).filter(Boolean);
    const base = recDevs.length > 0 ? recDevs : available.slice(0, 10);
    items = [...base.map(d => ({ id: d.id, name: d.name, price: d.price })), { id: '', name: 'None', price: 0 }];
  } else {
    items = available.filter(d => d.name.toLowerCase().includes(q) || d.abbr.toLowerCase().includes(q))
      .slice(0, 10).map(d => ({ id: d.id, name: d.name, price: d.price }));
    if ('none'.includes(q) && items.length < 10) items.push({ id: '', name: 'None', price: 0 });
  }

  comboHighlight[lineIdx] = 0;
  listEl.innerHTML = items.length === 0
    ? '<div class="gen-combobox-empty">No matching devices</div>'
    : items.map((it, i) => `<div class="gen-combobox-item${i === 0 ? ' highlighted' : ''}" data-line-idx="${lineIdx}" data-device-id="${escHtml(it.id)}"><span>${escHtml(it.name)}</span><span class="gen-combobox-price">$${it.price.toFixed(2)}</span></div>`).join('');
  listEl.style.display = 'block';
}

function syncLineRowDom(lineIdx) {
  const line = genState.lines[lineIdx];
  if (!line) return;
  const searchEl = document.querySelector(`.gen-device-search[data-line-idx="${lineIdx}"]`);
  const retailEl = document.querySelector(`.gen-retail-input[data-line-idx="${lineIdx}"]`);
  const creditCell = document.querySelector(`.gen-credit-cell[data-line-idx="${lineIdx}"]`);
  if (searchEl) searchEl.value = line.deviceName;
  if (retailEl) retailEl.value = line.deviceRetail || '';
  if (creditCell) creditCell.innerHTML = buildCreditCellHtml(genState.carrier, line, lineIdx);
}

function selectDeviceOption(lineIdx, deviceId) {
  const line = genState.lines[lineIdx];
  if (!line) return;
  if (!deviceId) {
    line.deviceId = ''; line.deviceName = 'None'; line.deviceRetail = 0; line.deviceCredit = 0; line.creditMode = 'none';
  } else {
    const dev = getCarrierDevices(genState.carrier).find(d => d.id === deviceId);
    if (!dev) return;
    line.deviceId = dev.id; line.deviceName = dev.name; line.deviceRetail = dev.price;
    recordRecentDevice(genState.carrier, dev.id);
    const bics = getRecentBics(genState.carrier, dev.id);
    line.deviceCredit = bics.length > 0 ? bics[0].amount : 0;
    line.creditMode = bics.length > 0 ? 'recent:0' : 'none';
  }
  closeAllComboboxes(false);
  syncLineRowDom(lineIdx);
  updatePreview();
}

function switchCarrier(carrier) {
  const profile = CARRIER_PROFILES[carrier] || CARRIER_PROFILES.att;
  genState.carrier = carrier;
  genState.autopayType = profile.defaultAutopay;
  genState.autopayMethod = AUTOPAY_MATRIX[carrier][profile.defaultAutopay].sheetLabel;
  genState.term = profile.term;
  genState.dueDateDays = profile.dueDate;
  genState.maskNotices = profile.maskNotices;
  const isAttVal2 = carrier === 'att' && profile.defaultPlan === 'val2';
  genState.lines.forEach(line => {
    line.planKey = profile.defaultPlan; line.planCustom = false;
    line.deviceId = ''; line.deviceName = 'None'; line.deviceRetail = 0; line.deviceCredit = 0; line.creditMode = 'none';
    line.offerMode = isAttVal2 ? 'phone' : 'none';
    line.offerChargedCustom = line.offerReimbursedCustom = false;
    line.apyDelayChargedCustom = line.apyDelayReimbursedCustom = false;
    line.actFeeChargedCustom = line.actFeeReimbursedCustom = false;
    line.otherOngoingCharged = line.otherOngoingReimbursed = line.otherOneTimeCharged = line.otherOneTimeReimbursed = 0;
  });
  recalcDerivedDefaults();
  renderLinesUI();
  syncInputsFromState();
  updatePreview();
}

export function resetGenerator() {
  const profile = CARRIER_PROFILES.att;
  genState.carrier = 'att';
  genState.state = 'NH';
  genState.autopayType = profile.defaultAutopay;
  genState.autopayMethod = AUTOPAY_MATRIX.att[profile.defaultAutopay].sheetLabel;
  genState.term = profile.term;
  genState.dueDateDays = profile.dueDate;
  genState.maskNotices = profile.maskNotices;
  genState.lines = [createLine('att', STATE_TAX_DEFAULTS.NH)];

  recalcDerivedDefaults();
  renderLinesUI();
  syncInputsFromState();
  updatePreview({ skipSave: true });
  clearGeneratorState();
}

function syncInputsFromState() {
  const setVal = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.value = val;
  };
  const setChecked = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.checked = val;
  };

  setVal('gen-select-term', genState.term);
  setVal('gen-input-duedate', genState.dueDateDays);
  setChecked('gen-check-mask-notices', genState.maskNotices);
  const apSel = document.getElementById('gen-select-autopay');
  if (apSel) {
    apSel.innerHTML = Object.entries(AUTOPAY_MATRIX[genState.carrier] || AUTOPAY_MATRIX.att)
      .map(([k, o]) => `<option value="${k}">${escHtml(o.label)}</option>`).join('');
    apSel.value = genState.autopayType;
  }
  setVal('gen-input-autopay', genState.autopayMethod);

  const addBtn = document.getElementById('btn-gen-add-line');
  if (addBtn) {
    const atMax = genState.lines.length >= MAX_LINES;
    addBtn.style.display = atMax ? 'none' : 'inline-flex';
    addBtn.textContent = `+ Line ${genState.lines.length + 1}`;
  }
}

export function printGeneratorSheet() {
  document.body.classList.add('printing-generator');
  setTimeout(() => {
    window.print();
    setTimeout(() => {
      document.body.classList.remove('printing-generator');
    }, 500);
  }, 100);
}

const LINE_NUM_FIELDS = [
  ['gen-offer-charged', 'offerCharged', 'offerChargedCustom'], ['gen-offer-reimb', 'offerReimbursed', 'offerReimbursedCustom'],
  ['gen-apy-charged', 'apyDelayCharged', 'apyDelayChargedCustom'], ['gen-apy-reimb', 'apyDelayReimbursed', 'apyDelayReimbursedCustom'],
  ['gen-other-ong-charged', 'otherOngoingCharged', null], ['gen-other-ong-reimb', 'otherOngoingReimbursed', null],
  ['gen-act-charged', 'actFeeCharged', 'actFeeChargedCustom'], ['gen-act-reimb', 'actFeeReimbursed', 'actFeeReimbursedCustom'],
  ['gen-other-one-charged', 'otherOneTimeCharged', null], ['gen-other-one-reimb', 'otherOneTimeReimbursed', null]
];

function handleLineValueEvent(e) {
  const t = e.target;
  if (e.type === 'input' && t.tagName === 'SELECT') return;
  if (e.type === 'change' && t.classList.contains('gen-device-search')) return;
  if (t.id === 'gen-select-state') {
    genState.state = t.value;
    const defTax = STATE_TAX_DEFAULTS[t.value] ?? 8.00;
    genState.lines.forEach((l, i) => { if (i === 0 || !l.taxesCustom) { l.taxes = defTax; if (i === 0) l.taxesCustom = false; } });
    renderLinesUI(); return updatePreview();
  }
  const idx = Number(t.dataset.lineIdx), line = genState.lines[idx];
  if (!line) return;
  const numSpec = LINE_NUM_FIELDS.find(([cls]) => t.classList.contains(cls));
  if (numSpec) { line[numSpec[1]] = parseFloat(t.value) || 0; if (numSpec[2]) line[numSpec[2]] = true; return updatePreview(); }
  if (t.classList.contains('gen-line-name')) line.name = t.value;
  else if (t.classList.contains('gen-line-phone')) { t.value = formatPhone(t.value); line.phoneNumber = t.value; }
  else if (t.classList.contains('gen-plan-select')) { line.planKey = t.value; line.planCustom = (t.value === 'custom'); recalcDerivedDefaults(); renderLinesUI(); if (line.planCustom) document.querySelector(`.gen-plan-input[data-line-idx="${idx}"]`)?.focus(); }
  else if (t.classList.contains('gen-plan-input')) {
    const wasVal2 = line.planKey === 'val2'; line.planCost = parseFloat(t.value) || 0; line.planCustom = true; line.planKey = 'custom';
    if (wasVal2) { renderLinesUI(); document.querySelector(`.gen-plan-input[data-line-idx="${idx}"]`)?.focus(); }
    else { const pSel = document.querySelector(`.gen-plan-select[data-line-idx="${idx}"]`); if (pSel) pSel.value = 'custom'; }
  } else if (t.classList.contains('gen-tax-input')) { line.taxes = parseFloat(t.value) || 0; line.taxesCustom = true; }
  else if (t.classList.contains('gen-device-search')) { renderDeviceOptions(idx, t.value); return; }
  else if (t.classList.contains('gen-retail-input')) line.deviceRetail = parseFloat(t.value) || 0;
  else if (t.classList.contains('gen-offer-select')) {
    line.offerMode = t.value; line.offerChargedCustom = line.offerReimbursedCustom = false;
    if (t.value === 'byod') { line.deviceId = ''; line.deviceName = 'None'; line.deviceRetail = 0; line.deviceCredit = 0; line.creditMode = 'none'; }
    recalcDerivedDefaults(); renderLinesUI();
  } else if (t.classList.contains('gen-credit-select')) {
    line.creditMode = t.value;
    if (t.value === 'none') line.deviceCredit = 0;
    else if (t.value.startsWith('recent:')) { const r = getRecentBics(genState.carrier, line.deviceId)[Number(t.value.split(':')[1])]; line.deviceCredit = r ? Number(r.amount) : 0; }
    syncLineRowDom(idx); if (t.value === 'custom') document.querySelector(`.gen-credit-input[data-line-idx="${idx}"]`)?.focus();
  } else if (t.classList.contains('gen-credit-input')) line.deviceCredit = parseFloat(t.value) || 0;
  updatePreview();
}

function bindLineContainerEvents() {
  const container = document.getElementById('gen-lines-container');
  if (!container) return;

  container.addEventListener('input', handleLineValueEvent);
  container.addEventListener('change', (e) => {
    handleLineValueEvent(e);
    if (e.target.classList.contains('gen-credit-input')) {
      const idx = Number(e.target.dataset.lineIdx);
      const line = genState.lines[idx];
      if (line && line.deviceId && line.deviceCredit > 0) {
        recordRecentBic(genState.carrier, line.deviceId, line.deviceCredit);
        line.creditMode = 'recent:0';
        syncLineRowDom(idx);
      }
    }
  });

  container.addEventListener('focusin', (e) => {
    if (!e.target.classList.contains('gen-device-search')) return;
    const idx = Number(e.target.dataset.lineIdx);
    e.target.select();
    ensureCatalogLoaded().then(() => renderDeviceOptions(idx, ''));
  });

  container.addEventListener('focusout', (e) => {
    if (e.target.classList.contains('gen-credit-input')) {
      const idx = Number(e.target.dataset.lineIdx);
      const line = genState.lines[idx];
      if (line && line.creditMode === 'custom' && line.deviceId && line.deviceCredit > 0) {
        recordRecentBic(genState.carrier, line.deviceId, line.deviceCredit);
        line.creditMode = 'recent:0';
        syncLineRowDom(idx);
      }
    } else if (e.target.classList.contains('gen-device-search')) {
      setTimeout(() => { if (!e.target.matches(':focus')) closeAllComboboxes(true); }, 120);
    }
  });

  container.addEventListener('keydown', (e) => {
    if (!e.target.classList.contains('gen-device-search')) return;
    const idx = Number(e.target.dataset.lineIdx);
    const listEl = document.querySelector(`.gen-combobox-list[data-line-idx="${idx}"]`);
    const items = listEl ? Array.from(listEl.querySelectorAll('.gen-combobox-item')) : [];
    if (e.key === 'Escape') { e.preventDefault(); closeAllComboboxes(true); e.target.blur(); return; }
    if (!items.length) return;
    let cur = comboHighlight[idx] || 0;
    if (e.key === 'ArrowDown') { e.preventDefault(); cur = (cur + 1) % items.length; }
    else if (e.key === 'ArrowUp') { e.preventDefault(); cur = (cur - 1 + items.length) % items.length; }
    else if (e.key === 'Enter') { e.preventDefault(); selectDeviceOption(idx, items[cur].dataset.deviceId); e.target.blur(); return; }
    else return;
    comboHighlight[idx] = cur;
    items.forEach((el, i) => el.classList.toggle('highlighted', i === cur));
    items[cur].scrollIntoView({ block: 'nearest' });
  });

  container.addEventListener('mousedown', (e) => {
    const item = e.target.closest('.gen-combobox-item');
    if (!item) return;
    e.preventDefault();
    selectDeviceOption(Number(item.dataset.lineIdx), item.dataset.deviceId);
  });

  container.addEventListener('click', (e) => {
    const modeBtn = e.target.closest('.gen-credit-mode-btn');
    if (modeBtn) {
      const idx = Number(modeBtn.dataset.lineIdx), line = genState.lines[idx], bics = line ? getRecentBics(genState.carrier, line.deviceId) : [];
      if (!line) return;
      line.creditMode = bics.length > 0 ? 'recent:0' : 'none';
      line.deviceCredit = bics.length > 0 ? Number(bics[0].amount) : 0;
      syncLineRowDom(idx); return updatePreview();
    }
    const rmBtn = e.target.closest('.gen-line-remove-btn');
    if (!rmBtn || genState.lines.length <= 1) return;
    genState.lines.splice(Number(rmBtn.dataset.removeLine), 1);
    recalcDerivedDefaults(); renderLinesUI(); syncInputsFromState(); updatePreview();
  });
}

function openResetModal() {
  const m = document.getElementById('gen-reset-modal');
  if (!m || resetModalOpen) return;
  resetModalOpen = true; m.style.display = 'flex';
  try { history.pushState({ genModal: 'reset' }, ''); } catch {}
}
function closeResetModal({ fromPopstate = false } = {}) {
  if (!resetModalOpen) return;
  resetModalOpen = false;
  const m = document.getElementById('gen-reset-modal');
  if (m) m.style.display = 'none';
  if (!fromPopstate && history.state?.genModal === 'reset') { try { history.back(); } catch {} }
}
export function focusGeneratorName() {
  const input = document.querySelector('.gen-line-name[data-line-idx="0"]');
  if (input) input.focus({ preventScroll: true });
}
export function initGeneratorEngine({ fetchCatalog } = {}) {
  mountGeneratorDOM();
  if (typeof fetchCatalog === 'function') catalogFetcher = fetchCatalog;
  ensureCatalogLoaded();
  if (engineInitialized) {
    if (lastActivityAt > 0 && Date.now() - lastActivityAt > STATE_TTL_MS) resetGenerator();
    else { syncInputsFromState(); updatePreview({ skipSave: true }); }
    return;
  }
  const restored = loadGeneratorState();
  const bindInput = (id, eventName, handler) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(eventName, handler);
  };

  document.querySelectorAll('.gen-carrier-pill').forEach(btn => {
    btn.addEventListener('click', () => { if (btn.dataset.carrier) switchCarrier(btn.dataset.carrier); });
  });

  bindInput('btn-gen-add-line', 'click', () => {
    if (genState.lines.length >= MAX_LINES) return;
    const baseTax = genState.lines[0] ? genState.lines[0].taxes : (STATE_TAX_DEFAULTS[genState.state] ?? 8.00);
    genState.lines.push(createLine(genState.carrier, baseTax));
    recalcDerivedDefaults();
    renderLinesUI();
    syncInputsFromState();
    updatePreview();
  });

  bindInput('gen-select-term', 'change', (e) => { genState.term = e.target.value; updatePreview(); });
  bindInput('gen-input-duedate', 'input', (e) => { genState.dueDateDays = parseInt(e.target.value, 10) || 20; updatePreview(); });
  bindInput('gen-select-autopay', 'change', (e) => {
    genState.autopayType = e.target.value;
    const apOpt = AUTOPAY_MATRIX[genState.carrier]?.[e.target.value];
    if (apOpt) genState.autopayMethod = apOpt.sheetLabel;
    recalcDerivedDefaults(); renderLinesUI(); syncInputsFromState(); updatePreview();
  });
  bindInput('gen-input-autopay', 'input', (e) => { genState.autopayMethod = e.target.value; updatePreview(); });
  bindInput('gen-check-mask-notices', 'change', (e) => { genState.maskNotices = e.target.checked; renderLinesUI(); updatePreview(); });

  bindInput('btn-gen-print', 'click', printGeneratorSheet);
  bindInput('btn-gen-reset', 'click', openResetModal);
  bindInput('btn-gen-reset-cancel', 'click', () => closeResetModal());
  bindInput('btn-gen-reset-confirm', 'click', () => { closeResetModal(); resetGenerator(); });
  bindInput('gen-reset-modal', 'click', (e) => { if (e.target.id === 'gen-reset-modal') closeResetModal(); });

  document.addEventListener('mousedown', (e) => {
    if (!e.target.closest('.gen-combobox-wrap')) closeAllComboboxes(true);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && resetModalOpen) closeResetModal();
  });
  window.addEventListener('popstate', () => {
    if (resetModalOpen) closeResetModal({ fromPopstate: true });
  });

  bindLineContainerEvents();
  if (!restored) recalcDerivedDefaults();
  renderLinesUI();
  syncInputsFromState();
  updatePreview({ skipSave: true });
  engineInitialized = true;
}