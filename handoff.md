# WFO / Prototype Crimson — Modularization Handoff

## 1. Goal & Multi-Sprint Plan
The Project Lead (PL) is modularizing Prototype Crimson (a pure-static GitHub Pages app running on restricted Walmart WMPC kiosks) so future feature sprints only require attaching 3–4 small files instead of `index.html` + `js-app.js` + monolithic `styles.css`.
After this refactor completes, the PL intends to start feature changes to the **Bill Generator** (`js-generator.js`).

* **Sprint 1 (COMPLETED):** Introduced central `versions.json` registry, converted `index.html` and `js-app.js` to `versions.json`-driven dynamic loading, removed static cross-module `?v=` imports from `js-manager.js`, updated `js-print.js` silent iframe print CSS lookup, and bumped LDD to `V41`.
* **Sprint 2 (NEXT — Current Chat Target):** Split monolithic `styles.css` (`v0.1.29`) into per-module CSS files (`css-core.css`, `css-docs.css`, `css-generator.css`, `css-manager.css`, `css-print.css`, `css-scanner.css`) and update `versions.json`, `index.html` boot loader, `js-app.js` (`getRuntimeVersions`), `js-print.js` (`triggerSilentPrint`), and specs.
* **Sprint 3 (FUTURE):** Move view-specific HTML (`#generator-view`, `#print-view`, `#docs-view`, `#manager-view`, and view-specific modals/doc containers) out of `index.html` into their respective JS modules (`js-generator.js`, `js-print.js`, `js-docs.js`, `js-manager.js`). Also ask PL in Sprint 3 SP whether legacy `#scanner-view` / `#review-view` HTML & CSS (currently unreferenced in active JS modules) should be kept or retired.

---

## 2. Post-Sprint 1 Baseline & Verified State
Sprint 1 patches were audited and verified clean (`versions.json` is at root):

* **App (`versions.json.app`):** `v0.1.39`
* **`index.html`:** `v0.1.39` — Uses `<style id="boot-anti-fouc">body { opacity: 0; }</style>` (NOTE: intentionally `opacity: 0`, NOT `visibility: hidden`, so `#pin-input` `focus()`/`autofocus` works while CSS loads) + `1500ms` failsafe timeout + fetches `./versions.json?t=Date.now()` with hardcoded fallback `fb`, sets `window.__CRIMSON_VERSIONS__`, injects `styles.css?v=...`, and runs `await import('./js-app.js?v=...')`.
* **`js-app.js`:** `v0.1.39` — Loads `js-auth.js`, `js-docs.js`, `js-generator.js`, `js-manager.js`, `js-print.js` via `Promise.all([import(...)])` using `versions.json`; injects `{ fetchCatalog, setCachedCatalog, updatePrintCatalogCache }` into `mgrMod.initManagerEngine(...)`; reads `getRuntimeVersions()` from `_reg` + module `*_VERSION` exports.
* **`js-auth.js`:** `v0.1.2` *(unchanged)*
* **`js-docs.js`:** `v0.1.6` *(unchanged)*
* **`js-generator.js`:** `v0.1.6` *(unchanged)*
* **`js-manager.js`:** `v0.1.3` — Zero static imports; uses injected callbacks with safe defaults.
* **`js-print.js`:** `v0.1.20` — `triggerSilentPrint()` reads `styles.css` version from `window.__CRIMSON_VERSIONS__`.
* **`styles.css`:** `v0.1.29` *(unchanged — target to split in Sprint 2)*
* **`md-spec-docs.md`:** Synced §5 to `versions.json`.
* **`md-spec-generator.md`:** `v0.1.10` — Synced §8 to `versions.json` (notes `index.html` still pins `doc-generator-back.png?v=0.1.36` until Sprint 3).
* **`md-spec-project-wfo.md`:** `LDD V41` — Updated §5/§6/§7 for `versions.json` central registry and added `versions.json` to File Tree.

---

## 3. Architectural Notes for Sprint 2 (CSS Split)
1. **Mode A Patching Rules (CRITICAL):** PL applies edits via an automated Mode A regex patcher. Strictly enforce `md-spec-project-wfo.md` §1 limits:
   * Alphabetical `### TARGET FILE:` headers (`### NEW FILE:` for brand-new files).
   * Standard patches ≤15 lines; Range patches only for full block rewrites (anchors strictly 2–4 unique lines, zero intersection, payload ≤40 lines); ZERO bridging across >3 untouched lines.
   * Spec-Sync Concurrent Mandate: update `md-spec-project-wfo.md` (`LDD V41` → `LDD V42`) and affected `md-spec-*.md` files concurrently.
2. **Dynamic CSS Injection Tip:** In `index.html`, consider injecting all `.css` entries found in `versions.json.modules` (or an ordered array, ensuring `css-core.css` loads alongside feature CSS and clears `#boot-anti-fouc` once loaded) so adding/bumping CSS files never touches `index.html` again.
3. **Silent Print Iframe (`js-print.js`):** Remember desktop `triggerSilentPrint()` builds a standalone `<iframe>` document and currently links `styles.css?v=...` — after splitting `styles.css`, that iframe will need both `css-core.css?v=...` and `css-print.css?v=...` (since `.print-preview-sheet` and table rules live in `css-print.css` while `:root` / resets / `@page` live cleanly across core/print—verify exact rule placement).
4. **Kiosk Constraints:** Pure static files (no bundler/Node), WMPC Chromium/Edge 1024x768+ kiosk, `opacity: 0` anti-FOUC + timeout failsafe required, never break `@media print` zero-margin or 1-page Letter rules.
5. **Slow-Connection FOUC Fix (Include in Sprint 2):** PL noticed Sprint 1's `1500ms` failsafe expires before `versions.json` + CSS finish on throttled Slow 3G, causing raw HTML flash. In Sprint 2 `index.html`: (a) initiate `fetch('./versions.json?t=' + Date.now())` early in `<head>` and consider `defer` on `tesseract.min.js` (ask before removing), (b) remove `#boot-anti-fouc` only after `css-core.css` `onload`/`onerror`, and (c) raise the failsafe timeout (e.g. `5000ms` starting at CSS injection) so slow connections stay hidden until core styles arrive.
6. **Context / Budget Sensitivity:** Keep responses concise. Do NOT re-request modules untouched by Sprint 2 (`js-auth.js`, `js-docs.js`, `js-generator.js`, `js-manager.js`) unless a concrete dependency arises.

---

## 4. Expected Next Action
1. Perform **Turn 1 Inbound Check & Pathway Declaration (Mode A)** on all attached files against `LDD V41`.
2. Present **Sprint 2 Plan (SP)** only (bullets only, halt at `"Reply 'yes' to proceed to Tech Spec."`). Wait for PL confirmation before Tech Spec or Execution.