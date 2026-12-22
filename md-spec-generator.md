# BILL GENERATOR SPECIFICATION
### Subsystem: `js-generator.js`
### Document Version: `v0.1.17`

---

### 1. OVERVIEW & SCOPE
* **Purpose:** Provides a rapid, kiosk-optimized customer quote and onboarding tear-sheet generator for wireless device financing and rate plan estimates.
* **Multi-Carrier Scope:** Supports AT&T (`att`), Verizon (`vzw`), and T-Mobile (`tmo`) single-line and multi-line customer setups.
* **Core Output:** Compiles a 2-up printable tear-sheet (2 handouts per 8.5" x 11" page) using a single pre-composited base sheet `doc-generator-back.png` (top half THS layout, baked center cut line, and bottom half prepaid/postpaid intake quarters).
* **Zero-Margin Baked Layout Mandate:** Outer 0.35"–0.4" sheet margins are pre-baked directly into `doc-generator-back.png`. The stage container and print rules enforce strictly `margin: 0; padding: 0; border: none;` to maintain exact 1:1 coordinate registration.
* **Top-Half Population Rule:** Dynamic DOM overlays populate strictly on the top half of `doc-generator-back.png`. No top-50% image clipping or DOM center divider element is used.
* **Print Typography:** Rendered overlays print in high-contrast solid black (`#000000`).

---

### 2. SECURITY & ZERO-KNOWLEDGE ARCHITECTURE
* **Passcode / PIN Strict Exclusion:**
  * The customer PIN / Passcode must NEVER be entered into UI inputs, DOM attributes, state objects, or browser storage.
  * The digital interface omits the field entirely; the physical print output renders an untouched underline designated strictly for customer manual pen-entry.
* **PII & Storage Policy:**
  * Active `genState` (quote fields, customer names, phone numbers, and configuration) persists in `localStorage` (`crimson_gen_state_v1`) with a rolling 6-hour TTL (`savedAt` refreshed on user edits).
  * Snapshots older than 6 hours auto-expire and clear back to defaults on load or view re-entry.
  * `Reset all` opens a confirmation modal allowing reps to clear the active 6-hour session between customers while preserving catalog recents.

---

### 3. CARRIER PROFILE MATRIX, MULTI-LINE & AUTOPAY RULES
* **Line Capacity:** Supports `1–6` lines (`+ Line 2` through `+ Line 6`, hidden at 6). Lines 2–6 provide a Remove button that re-indexes remaining lines (`1..N`) and recalculates mutual plan tiers and reimbursement defaults.
* **Rate Plan Matrix & Mutual Bundling:**
  * **AT&T (`att`):** `Value 2.0` *(default)*: 1L `$50` | 2L `$45` | 3L `$35` | 4–6L `$30`; `Extra 2.0`: `$70/$60/$50/$40`; `Premium 2.0`: `$90/$80/$65/$55`; `Custom`. Total account line count sets the tier for all non-custom AT&T lines simultaneously.
  * **Verizon (`vzw`):** `Simplicity` *(default)*: `$25/line` (1–6 lines); `Custom`.
  * **T-Mobile (`tmo`):** `Super Essentials Saver` *(default)*: `$25/line` (1–6 lines); `Custom`.
  * Manually typing a plan price locks `planCustom = true` until a preset is re-selected or `Reset` is clicked.
* **AutoPay Surcharges & Editable Sheet Labels:**
  * Options (all carriers, plain-text hints): `Yes, Checking`, `Yes, Debit`, `No autopay / Credit card`, and `Paying cash in store`. Defaults: `Yes, Checking` (ATT/VZW), `Yes, Debit` (TMO).
  * Per-line surcharges added to non-custom plans: ATT (`+$0`/`+$5`/`+$10`/`+$10`), VZW (`+$0`/`+$10`/`+$10`/`+$10`), TMO (`+$0`/`+$0`/`+$5`/`+$10` where cash includes `+$5` fee).
  * Sheet label auto-fill (editable): `CHECKING ACCT` for ATT (`checking`/`none`/`cash`) and all VZW options; `DEBIT CARD` for ATT `debit` and TMO (`debit`/`none`/`cash`); `CHECKING ACCT` for TMO `checking`.
  * Selecting `Paying cash in store` on ATT/VZW renders an inline-SVG amber warning note beneath `#gen-select-autopay` regarding unknown extra fees.
* **AT&T Value 2.0 12-Month Offer (`Yes, Phone` | `Yes, BYOD` | `No`):**
  * Eligible **only** for `att` + `Value 2.0` (`val2`) on `1–3` total lines (`1L: $20`, `2L: $15`, `3L: $5` off/line; `4–6L`: `$0`, hidden). Excluded on non-`Value 2.0` plans and `vzw`/`tmo`.
  * `Yes, BYOD` adds `+$5/mo` discount (`1L: $25`, `2L: $20`, `3L: $10`) and auto-resets that line's device to `None` (`$0`).
  * `Plan` input displays the post-offer monthly price (`$30/mo` Checking, `$25/mo` BYOD); `Value 2.0 Offer` `Charged`/`Reimbursed` carry the offer credit to model the ~40-day carrier delay.
* **Account-Wide Details (Bottom Card below `+ Add Line N`):**
  * Houses `Financing Term (yr)` (`3`/`2`/`N/A`, defaults `3` ATT/VZW, `2` TMO), `First Bill Due (days)` (`20` ATT/TMO, `14` VZW), `Autopay?`, `Autopay label:`, and `White-out bill notices?` (VZW/TMO only, default `true`).

---

### 4. DATA SCHEMA & PRECISION COORDINATE LAYOUT
* Container Environment: `.gen-paper-stage` enforces `container-type: inline-size; aspect-ratio: 8.5 / 11;`. Overlays scale via `cqi` units for 1:1 screen-to-print parity.
* `carrier` (`ov-carrier`): `top: 3.60%; left: 2.40%; font-size: 2.00cqi; transform: translateY(-50%);` (Left-anchored).
* `customerName` (`ov-name`): `top: 3.40%; left: 10.70%; font-size: 2.00cqi; transform: translateY(-50%); max-width: 14.2%;` with dynamic rendered-width `cqi` scaling (`1.00cqi` floor) and `text-rendering: geometricPrecision` parity.
* `phoneNumber`: Centered mid-points:
  * `ov-num-area`: `top: 3.50%; left: 40.40%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-num-prefix`: `top: 3.50%; left: 48.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-num-line`: `top: 3.50%; left: 57.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `extraLines` (`ov-extra-lines`): `top: 4.85%; left: 40.40%; max-width: 34.5%; font-size: 1.15cqi;` — renders Lines 2–4 below `Your Number` (`+ Name: XXX-XXX-XXXX`, or partial `+ Name` / `+ XXX-XXX-XXXX`; blank lines skipped; Lines 5–6 omitted from sheet overlay while retained in totals).
* `planCost` (`ov-plan`): `top: 7.20%; left: 16.30%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `deviceNet` (`ov-device`): `top: 7.30%; left: 26.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `taxes` (`ov-taxes`): `top: 7.30%; left: 35.40%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `monthlyTotal` (`ov-monthly`): `top: 7.20%; left: 82.50%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `term` (`ov-term`): `top: 7.20%; left: 90.80%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `postOffer` (`ov-post-offer`): `top: 9.65%; right: 6.20%; font-size: 1.45cqi; transform: translateY(-50%);` — ATT only when total 12-mo offer credit `> 0`, rendering `Becomes ~$XX/mo on M/D/YY`.
* `autopayMethod` (`ov-autopay`): `top: 14.00%; left: 3.60%; font-size: 1.55cqi; transform: translateY(-50%);` (Left-anchored).
* `dueDateDays` (`ov-duedate`): `top: 13.80%; left: 60.50%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* AT&T 4-Bill Overlays:
  * `ov-reimbursed`: `top: 34.60%; left: 40.80%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-nonreimbursed`: `top: 38.00%; left: 40.80%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill1-actual`: `top: 42.20%; left: 35.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill2-actual`: `top: 42.10%; left: 53.50%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill3-actual`: `top: 42.00%; left: 71.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill4-actual`: `top: 42.00%; left: 89.50%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill1-carrier`: `top: 46.20%; left: 34.90%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill2-carrier`: `top: 46.30%; left: 53.40%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill3-carrier`: `top: 46.30%; left: 70.50%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill4-carrier`: `top: 46.20%; left: 89.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* **Dynamic No-AutoPay / Cash Strikethrough Overlay (`#ov-autopay-strike-wrap`):**
  * Active when `strike: true` in `AUTOPAY_MATRIX` (`No autopay` or `Paying cash in store` on any carrier, plus `Yes, Debit` on Verizon).
  * `.ov-autopay-strike-line1`: `top: 11.20%; left: 4.20%; width: 90.80%;` across pre-printed AutoPay line 1.
  * `.ov-autopay-strike-line2`: `top: 14.05%; left: 4.20%; width: 38.20%;` across `[AUTOPAY LABEL] and paperless billing to email.` (stops before `"First bill is due in..."`).
  * `.ov-autopay-callout`: `top: 9.45%; left: 41.20%;` below `ov-extra-lines`, rendering a compact inline SVG left-elbow downward arrow pointing after `"BY END OF TOMORROW,"` beside `"(Optional $N Discount)"` (`N = surchargePerLine * lineCount`, literal `# BILL GENERATOR SPECIFICATION
### Subsystem: `js-generator.js`
### Document Version: `v0.1.17`

---

### 1. OVERVIEW & SCOPE
* **Purpose:** Provides a rapid, kiosk-optimized customer quote and onboarding tear-sheet generator for wireless device financing and rate plan estimates.
* **Multi-Carrier Scope:** Supports AT&T (`att`), Verizon (`vzw`), and T-Mobile (`tmo`) single-line and multi-line customer setups.
* **Core Output:** Compiles a 2-up printable tear-sheet (2 handouts per 8.5" x 11" page) using a single pre-composited base sheet `doc-generator-back.png` (top half THS layout, baked center cut line, and bottom half prepaid/postpaid intake quarters).
* **Zero-Margin Baked Layout Mandate:** Outer 0.35"–0.4" sheet margins are pre-baked directly into `doc-generator-back.png`. The stage container and print rules enforce strictly `margin: 0; padding: 0; border: none;` to maintain exact 1:1 coordinate registration.
* **Top-Half Population Rule:** Dynamic DOM overlays populate strictly on the top half of `doc-generator-back.png`. No top-50% image clipping or DOM center divider element is used.
* **Print Typography:** Rendered overlays print in high-contrast solid black (`#000000`).

---

### 2. SECURITY & ZERO-KNOWLEDGE ARCHITECTURE
* **Passcode / PIN Strict Exclusion:**
  * The customer PIN / Passcode must NEVER be entered into UI inputs, DOM attributes, state objects, or browser storage.
  * The digital interface omits the field entirely; the physical print output renders an untouched underline designated strictly for customer manual pen-entry.
* **PII & Storage Policy:**
  * Active `genState` (quote fields, customer names, phone numbers, and configuration) persists in `localStorage` (`crimson_gen_state_v1`) with a rolling 6-hour TTL (`savedAt` refreshed on user edits).
  * Snapshots older than 6 hours auto-expire and clear back to defaults on load or view re-entry.
  * `Reset all` opens a confirmation modal allowing reps to clear the active 6-hour session between customers while preserving catalog recents.

---

### 3. CARRIER PROFILE MATRIX, MULTI-LINE & AUTOPAY RULES
* **Line Capacity:** Supports `1–6` lines (`+ Line 2` through `+ Line 6`, hidden at 6). Lines 2–6 provide a Remove button that re-indexes remaining lines (`1..N`) and recalculates mutual plan tiers and reimbursement defaults.
* **Rate Plan Matrix & Mutual Bundling:**
  * **AT&T (`att`):** `Value 2.0` *(default)*: 1L `$50` | 2L `$45` | 3L `$35` | 4–6L `$30`; `Extra 2.0`: `$70/$60/$50/$40`; `Premium 2.0`: `$90/$80/$65/$55`; `Custom`. Total account line count sets the tier for all non-custom AT&T lines simultaneously.
  * **Verizon (`vzw`):** `Simplicity` *(default)*: `$25/line` (1–6 lines); `Custom`.
  * **T-Mobile (`tmo`):** `Super Essentials Saver` *(default)*: `$25/line` (1–6 lines); `Custom`.
  * Manually typing a plan price locks `planCustom = true` until a preset is re-selected or `Reset` is clicked.
* **AutoPay Surcharges & Editable Sheet Labels:**
  * Options (all carriers, plain-text hints): `Yes, Checking`, `Yes, Debit`, `No autopay / Credit card`, and `Paying cash in store`. Defaults: `Yes, Checking` (ATT/VZW), `Yes, Debit` (TMO).
  * Per-line surcharges added to non-custom plans: ATT (`+$0`/`+$5`/`+$10`/`+$10`), VZW (`+$0`/`+$10`/`+$10`/`+$10`), TMO (`+$0`/`+$0`/`+$5`/`+$10` where cash includes `+$5` fee).
  * Sheet label auto-fill (editable): `CHECKING ACCT` for ATT (`checking`/`none`/`cash`) and all VZW options; `DEBIT CARD` for ATT `debit` and TMO (`debit`/`none`/`cash`); `CHECKING ACCT` for TMO `checking`.
  * Selecting `Paying cash in store` on ATT/VZW renders an inline-SVG amber warning note beneath `#gen-select-autopay` regarding unknown extra fees.
* **AT&T Value 2.0 12-Month Offer (`Yes, Phone` | `Yes, BYOD` | `No`):**
  * Eligible **only** for `att` + `Value 2.0` (`val2`) on `1–3` total lines (`1L: $20`, `2L: $15`, `3L: $5` off/line; `4–6L`: `$0`, hidden). Excluded on non-`Value 2.0` plans and `vzw`/`tmo`.
  * `Yes, BYOD` adds `+$5/mo` discount (`1L: $25`, `2L: $20`, `3L: $10`) and auto-resets that line's device to `None` (`$0`).
  * `Plan` input displays the post-offer monthly price (`$30/mo` Checking, `$25/mo` BYOD); `Value 2.0 Offer` `Charged`/`Reimbursed` carry the offer credit to model the ~40-day carrier delay.
* **Account-Wide Details (Bottom Card below `+ Add Line N`):**
  * Houses `Financing Term (yr)` (`3`/`2`/`N/A`, defaults `3` ATT/VZW, `2` TMO), `First Bill Due (days)` (`20` ATT/TMO, `14` VZW), `Autopay?`, `Autopay label:`, and `White-out bill notices?` (VZW/TMO only, default `true`).

---

### 4. DATA SCHEMA & PRECISION COORDINATE LAYOUT
* Container Environment: `.gen-paper-stage` enforces `container-type: inline-size; aspect-ratio: 8.5 / 11;`. Overlays scale via `cqi` units for 1:1 screen-to-print parity.
* `carrier` (`ov-carrier`): `top: 3.60%; left: 2.40%; font-size: 2.00cqi; transform: translateY(-50%);` (Left-anchored).
* `customerName` (`ov-name`): `top: 3.40%; left: 10.70%; font-size: 2.00cqi; transform: translateY(-50%); max-width: 14.2%;` with dynamic rendered-width `cqi` scaling (`1.00cqi` floor) and `text-rendering: geometricPrecision` parity.
* `phoneNumber`: Centered mid-points:
  * `ov-num-area`: `top: 3.50%; left: 40.40%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-num-prefix`: `top: 3.50%; left: 48.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-num-line`: `top: 3.50%; left: 57.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `extraLines` (`ov-extra-lines`): `top: 4.85%; left: 40.40%; max-width: 34.5%; font-size: 1.15cqi;` — renders Lines 2–4 below `Your Number` (`+ Name: XXX-XXX-XXXX`, or partial `+ Name` / `+ XXX-XXX-XXXX`; blank lines skipped; Lines 5–6 omitted from sheet overlay while retained in totals).
* `planCost` (`ov-plan`): `top: 7.20%; left: 16.30%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `deviceNet` (`ov-device`): `top: 7.30%; left: 26.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `taxes` (`ov-taxes`): `top: 7.30%; left: 35.40%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `monthlyTotal` (`ov-monthly`): `top: 7.20%; left: 82.50%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `term` (`ov-term`): `top: 7.20%; left: 90.80%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* `postOffer` (`ov-post-offer`): `top: 9.65%; right: 6.20%; font-size: 1.45cqi; transform: translateY(-50%);` — ATT only when total 12-mo offer credit `> 0`, rendering `Becomes ~$XX/mo on M/D/YY`.
* `autopayMethod` (`ov-autopay`): `top: 14.00%; left: 3.60%; font-size: 1.55cqi; transform: translateY(-50%);` (Left-anchored).
* `dueDateDays` (`ov-duedate`): `top: 13.80%; left: 60.50%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
* AT&T 4-Bill Overlays:
  * `ov-reimbursed`: `top: 34.60%; left: 40.80%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-nonreimbursed`: `top: 38.00%; left: 40.80%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill1-actual`: `top: 42.20%; left: 35.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill2-actual`: `top: 42.10%; left: 53.50%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill3-actual`: `top: 42.00%; left: 71.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill4-actual`: `top: 42.00%; left: 89.50%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill1-carrier`: `top: 46.20%; left: 34.90%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill2-carrier`: `top: 46.30%; left: 53.40%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill3-carrier`: `top: 46.30%; left: 70.50%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
  * `ov-bill4-carrier`: `top: 46.20%; left: 89.00%; font-size: 2.00cqi; transform: translate(-50%, -50%);`
 prefix).
* **Catalog Device Picker & `localStorage` Recents:**
  * Reads `data-stats.json` alphabetically by `name`: ATT uses `attMO !== null`; VZW uses `vzwMO !== null`; TMO filters `tmoMOADP !== null || tmoMO !== null` and strictly reads `tmoMOADP` (`null`/`0` → `0`, no fallback to `tmoMO`, ignores `tmoDP`).
  * Searchable combobox matches `name` and `abbr` (max 10 results); empty query shows up to 3 carrier recents (`crimson_gen_recent_devices_v1`) + `None` (or first 10 alphabetical + `None`).
  * Recent BIC memory (`crimson_gen_recent_bics_v1`) stores up to 3 `M/D`-tagged BICs per `(carrier, deviceId)` with auto-fill on catalog device select; ignores `attBIC`/`vzwBIC`/`tmoBIC` in `data-stats.json`.
* **Sheet Aggregation Boundary:** `ov-name` and `ov-num-*` render Line 1 only; plan, net device (`N/A` if `0`), taxes, monthly total, and AT&T bill estimates render account-wide sums across Lines 1–6.

---

### 5. SECTION SUPPRESSION & MASKING OVERRIDES
* **Layer Z-Stack:** `doc-generator-back.png` (`z-index: 1`, full 8.5x11 base), `#gen-preview-mask` (`z-index: 5`), `.gen-overlay-item` (`z-index: 10`).
* **Default Suppression:** For `vzw` and `tmo`, a solid white masking rectangle (`#ffffff`, `top: 24.4%; height: 24.8%;`) covers top-sheet Y: 24.4% to 49.2%, concealing notices and comparison circles without clipping the dashed cut line.
* **Manual Override Toggle:** A "White-out bill notices?" checkbox (`maskNotices`) allows unmasking VZW and TMO sections. While checked (`true`), per-line `Autopay Discount Delays`, `Activation Fees`, and `Other (rare)` UI rows remain hidden on VZW/TMO (leaving `Device Costs` always visible as immediate `max(0, charged - reimbursed)` net monthly). When unchecked, the white mask hides and those per-line reimbursement rows appear defaulting to `$0`.
* **AT&T Visibility:** Always shows the full notice and calculation overlays.

---

### 6. AT&T 4-BILL CALCULATION ENGINE
* **Meta Model (Ongoing vs. One-Time Credits & 40-Day Delay):**
  * **Ongoing Charges/Credits (per line):** `Device Costs` (retail vs. BIC), `Value 2.0 Offer`, `Autopay Discount Delays`, and `Other (rare)`. AT&T omits Walmart/promo bill credits for ~40 days, inflating Bill 1 and Carrier Estimates (`Bills 1–4`) until credits begin applying.
  * **One-Time Charges/Credits (per line):** `Activation Fees` (ATT default `35`/`35`) and `Other (rare)` (`0`/`0`). AT&T knows one-time charges apply only to Bill 1 (so `Carrier Estimates` Bills 2–4 exclude them).
* **Multi-Line Formulas:**
  * `lineDeviceNet = Math.max(0, deviceRetail - deviceCredit)`; `lineDeviceDiscount = Math.min(deviceRetail, Math.max(0, deviceCredit))`.
  * `monthlyTotal = Math.ceil(totalPlan + totalDeviceNet + totalTaxes)`.
  * `reimbursedActual = sum(lineDeviceDiscount + offerReimb + apyDelayReimb + otherOngoingReimb + actFeeReimb + otherOneTimeReimb)`; `reimbursedDisplay = Math.floor(reimbursedActual)`.
  * `nonReimbursedActual = sum(max(0, charged - reimbursed))` across `offer`, `apyDelay`, `otherOngoing`, `actFee`, and `otherOneTime`.
  * `bill1Actual = Math.ceil(monthlyTotal + reimbursedActual + nonReimbursedActual)`; `carrierBill1 = ${bill1Actual} ✓`.
  * `bill2Actual`–`bill4Actual`: `${monthlyTotal}-X`; `carrierSubsequent = Math.ceil(monthlyTotal + sum(lineDeviceDiscount + offerReimb + apyDelayReimb + otherOngoingReimb))`.
  * `postOfferMonthly` (ATT only when `totalOfferReimb > 0`): `Math.ceil(totalPlan + totalDeviceNet + totalTaxes + totalOfferReimb)` rendered as `Becomes ~$XX/mo on M/D/YY` (today + 12 months).
* **`Reset all` Behavior:** Top-left caution button triggers a 4-way dismissible confirmation modal (`Cancel`, backdrop, `Escape`, browser Back/`popstate`). Confirming restores default 1-line `att` state, clears `crimson_gen_state_v1`, and preserves `localStorage` recent devices and recent BICs.

---

### 7. UI LAYOUT & PRINT MEDIA SPECIFICATION
* **Interactive UI:**
  * Form layout on left pane (`.gen-form-pane`); live WYSIWYG sheet on right (`.gen-preview-pane`).
  * Inputs adhere to M3 pill styling tokens.
* **Print Media Rules:**
  * Isolated via `@media print` with class `body.printing-generator`.
  * Renders standard US Letter (8.5" x 11") portrait orientation with zero margins.
  * Single-page constraint with `page-break-after: avoid; break-after: avoid`.

---

### 8. INTEGRATION BOUNDARIES & CACHE BUSTING
* **Module Ownership:** `js-generator.js` self-mounts `#generator-view` during `initGeneratorEngine({ fetchCatalog })`, exposes `focusGeneratorName()` (called by `js-app.js` on `generator-view` entry to focus Line 1 Customer Name with `{ preventScroll: true }`), manages multi-line state, catalog/BIC recents, pricing math, and sheet overlay rendering, and receives `fetchCatalog` from `js-app.js`.
* **Document Engine Handoff:** Dispatches print jobs directly via `window.print()`.
* **Cache Busting:** Central registry `versions.json` pins module and stylesheet query strings (`js-generator.js` `v0.1.11`, `css-core.css` `v0.1.3`, `css-generator.css` `v0.1.2`); `js-generator.js` dynamically pins `doc-generator-back.png?v=${GENERATOR_VERSION}`.