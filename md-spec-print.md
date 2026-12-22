# PRINT ENGINE SPECIFICATION
### Target Files: `js-print.js`, `css-core.css`, `css-print.css`

---

### 1. LAYOUT ARCHITECTURE
* **Asymmetric 2-Column Layout:** High-density  
  split layout. Left column (~42%) stacks ATT  
  above VZW. Right column (~56%) stacks TMO  
  above Apple Devices (wider width accommodates  
  multi-carrier pricing).  
* **Canonical Intake Sorting:** Carrier tables  
  sort devices alphabetically by their original  
  intake name (`dev.name`), never by abbreviations.  
* **Header Architecture:** Title is bold "Recent EDLP  
  Reports (internal use only)" with early development  
  disclaimer immediately underneath.  
* **External Sync Status & Interactive Hint:** Live price  
  update trigger (`#btn-ping-trigger`) and tutorial hint  
  reside outside the sheet preview, situated between  
  navigation controls and the paper viewport. Both align  
  left within 8.5in document bounds and are completely  
  suppressed from print media output.  
* **Total Installment Pricing:** AT&T and Verizon  
  EDLPs calculate as total installment prices over  
  36 months (`$TOTAL`). T-Mobile calculates over 24  
  months as `$TOTAL ($DP + $MO/mo)`. Apple Devices  
  displays multi-carrier total pricing:  
  `$ATT, $VZW, $TMO ($DP + $MO/mo)`. All prices, downpayments,  
  monthly rates, and fallbacks (`$___`) strictly include  
  dollar signs.  
* **Typography & Header Parity:** All sheet labels,  
  headers, and prices match device name font size  
  (`0.76rem`). Carrier titles are underlined. Column  
  header is strictly "Device name".  
* **Default Visible Whitelist:** Fresh sessions and Reset  
  defaults show only the approved carrier device list (`ATT`:  
  11, `VZW`: 8, `TMO`: 5, `Apple`: 8). All other active  
  non-vaporized catalog devices default to hidden in the  
  **Other devices** drawer; `null`/unoffered entries are omitted.  
* **Apple Segregation:** All iPhones segregate  
  strictly into the Apple Devices table (checked via  
  canonical name and root abbreviations); zero  
  iPhones appear in ATT, VZW, or TMO tables.  
* **Carrier Priority:** Apple stock resolves in order:  
  ATT -> VZW -> TMO.  
* **Legacy Filter:** Purge obsolete iPhone 11/12/13.  
* **Canonical Catalog Target:** Device intake data loads  
  from `data-stats.json` directly via `js-print.js` or  
  via direct session injection (`updatePrintCatalogCache()`)  
  originating from the Manager interface.  
* **Self-Mounted DOM:** `initPrintEngine()` self-mounts `#print-view`  
  and `#print-reset-modal` into `document.body`.  

---

### 2. INTERACTIVE CELL OVERRIDES & RECOVERY
* **In-Place Edits:** Tap price to edit; right-click  
  row to highlight ('partial' | 'full' cycle).  
* **Instant Hide & Collapse:** Tapping a device row  
  immediately hides it from the report. Subsequent  
  rows collapse upward with zero empty gaps.  
* **Other Devices Sticky Drawer:** Fixed to bottom-right  
  viewport. Collapsible dock tab displays hidden count.  
  Categorized by carrier (ATT, VZW, TMO, Apple). Tapping  
  any item teleports it back to the active report in  
  strict alphabetical order by intake name (`dev.name`).  
* **Action Toasts & Swipe Dismissal:** Hiding a device  
  spawns a toast (3s timeout, max 5 stacked) with an inline  
  yellow "Undo" button and horizontal touch swipe-to-dismiss.  
* **Mobile RTC Toolbar:** Hosted in `#print-view` outside the  
  scaled paper transform; docks above virtual keyboard via  
  `visualViewport` tracking (`setProperty('bottom', ..., 'important')`)  
  strictly when `#print-comment-editor` is actively focused,  
  and hides immediately on `blur` or outside selection.  
* **50-Step History Stack:** In-memory stack supporting  
  up to 50 undo/redo states via narrow stacked pill controls  
  with hotkey hints (`Ctrl+Z`, `Ctrl+Y`) underneath.  
* **Reset Confirmation Modal:** "Reset list to defaults"  
  triggers a 4-way dismissible confirmation modal  
  (Cancel, backdrop click, Escape, popstate) before  
  restoring whitelist defaults, clearing overrides,  
  comments, and highlights.  
* **Session Overrides:** Client state persists across  
  refresh via unified keys `wfo_price_sheet_state` (including  
  `overrideBaselines`) and `wfo_saved_comment` without  
  requiring store credentials.  
* **Server Price-Change Reset:** When catalog load/refresh  
  shows a device's server price changed vs. saved baseline,  
  the local override auto-clears with a 5s toast (no Undo  
  button). Legacy overrides stamp baseline on first load.  
* **Footer Notice Rules:** Manually hidden devices  
  and report comments are omitted from footer edit notices.  
  The notice `[This document was edited from the original]`  
  triggers strictly and exclusively on price overrides.  

---

### 3. PHYSICAL 1-PAGE CONSTRAINTS & MARGIN DEFENSE
* **Letter Paper Geometry Lock & Scaled Preview:** `.print-preview-sheet`  
  stays locked at `8.5in × 11in` inside `#print-paper-stage`,  
  proportionally auto-scaling to fit mobile viewports with  
  2-finger pinch-to-zoom, 1-finger pan, and `Fit Page` / `100%`  
  controls; `@media print` resets `transform: none`.  
* **Margin Safeguards:** Enforces `0.35in 0.4in` printable buffer  
  via `@page` rules and `.print-preview-sheet` padding so prints  
  with "Margins: None" never clip against paper edges.  
* **Silent Driver:** Background hidden `<iframe>` awaits  
  both stylesheet `<link>` `load`/`error` (4s cap) plus  
  2 `requestAnimationFrame` ticks before printing, locking  
  `#btn-print-sheet` as `"Preparing..."`, with auto-cleanup.  
* **Loading Skeleton:** Catalog fetches render a 2-column  
  `.skeleton-box` shimmer placeholder (`41.5% / 55%`).  
* **Physical Bound:** Strictly enforces 1-page output:  
  `max-height: 10.8in !important; overflow: hidden !important;`  
