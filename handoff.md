# WFO / Prototype Crimson — Modularization Handoff

## 1. Goal & Multi-Sprint Plan
The Project Lead (PL) is modularizing Prototype Crimson (a pure-static GitHub Pages app running on restricted Walmart WMPC kiosks) so future feature sprints only require attaching 3–4 small files instead of `index.html` + `js-app.js` + monolithic `styles.css`.
After this refactor completes, the PL intends to start feature changes to the **Bill Generator** (`js-generator.js`).

* **Sprint 1 (COMPLETED):** Introduced central `versions.json` registry, converted `index.html` and `js-app.js` to `versions.json`-driven dynamic loading, removed static cross-module `?v=` imports from `js-manager.js`, updated `js-print.js` silent iframe print CSS lookup, and bumped LDD to `V41`.
* **Sprint 2 (COMPLETED):** Split monolithic `styles.css` (`v0.1.29`) into per-module CSS files (`css-core.css`, `css-docs.css`, `css-generator.css`, `css-manager.css`, `css-print.css`, `css-scanner.css` at `v0.1.0`), retired `styles.css`, fixed slow-connection FOUC (`<head>` early `versions.json` promise, `async` `tesseract.min.js`, dynamic `.css` injection, `5000ms` failsafe at CSS injection, `#boot-anti-fouc` cleared on `css-core.css` load), updated `js-app.js` (`getRuntimeVersions`) and `js-print.js` (`triggerSilentPrint`), and bumped LDD to `V42`.
* **Sprint 3 (NEXT — Current Chat Target):** Move view-specific HTML (`#generator-view`, `#print-view`, `#docs-view`, `#manager-view`, and view-specific modals/doc containers) out of `index.html` into their respective JS modules (`js-generator.js`, `js-print.js`, `js-docs.js`, `js-manager.js`). Also ask PL in Sprint 3 SP whether legacy `#scanner-view` / `#review-view` HTML & CSS (`css-scanner.css`), `#lightbox-modal`, and `tesseract.min.js` (currently unreferenced by active JS modules) should be kept or retired.

---

## 2. Post-Sprint 2 Baseline & Verified State
Sprint 2 patches were audited and verified (`versions.json` is at root; `styles.css` retired/deleted):

* **App (`versions.json.app`):** `v0.1.40`
* **Modular Stylesheets (`v0.1.0` each):** `css-core.css`, `css-docs.css`, `css-generator.css`, `css-manager.css`, `css-print.css`, `css-scanner.css`
* **`index.html`:** `v0.1.40` — Uses `<style id="boot-anti-fouc">body { opacity: 0; }</style>` (intentionally `opacity: 0`, NOT `visibility: hidden`, so `#pin-input` `focus()`/`autofocus` works while CSS loads), starts `window.__CRIMSON_VERSIONS_PROMISE__` fetch in `<head>`, loads `tesseract.min.js` with `async`, injects all `.css` modules from `versions.json.modules` (sorting `css-core.css` first, removing `#boot-anti-fouc` on `css-core.css` `onload`/`onerror`, `5000ms` failsafe at CSS injection), and runs `await import('./js-app.js?v=...')`. Still holds view HTML until Sprint 3.
* **`js-app.js`:** `v0.1.40` — Dynamically loads `js-*.js` via `versions.json`, injects `{ fetchCatalog, setCachedCatalog, updatePrintCatalogCache }` into modules, and spreads all `.css` entries from `versions.json.modules` in `getRuntimeVersions()`.
* **`js-auth.js`:** `v0.1.2` *(unchanged)*
* **`js-docs.js`:** `v0.1.6` *(unchanged)*
* **`js-generator.js`:** `v0.1.6` *(unchanged)*
* **`js-manager.js`:** `v0.1.3` *(unchanged)*
* **`js-print.js`:** `v0.1.21` — `triggerSilentPrint()` links `css-core.css?v=...` and `css-print.css?v=...` from `window.__CRIMSON_VERSIONS__`.
* **`md-spec-docs.md`:** *(unchanged — synced §5 to `versions.json`)*
* **`md-spec-generator.md`:** `v0.1.11` — Synced §8 to `css-core.css` + `css-generator.css` (notes `index.html` still pins `doc-generator-back.png?v=0.1.36` until Sprint 3).
* **`md-spec-manager.md`:** Synced Target Files (`css-core.css`, `css-manager.css`).
* **`md-spec-print.md`:** Synced Target Files (`css-core.css`, `css-print.css`).
* **`md-spec-project-wfo.md`:** `LDD V42` — Updated §6 Version Floor/File Tree and §7 sub-spoke CSS mappings.

---

## 3. Architectural Notes for Sprint 3 (HTML Modularization)
1. **Mode A Patching Rules (CRITICAL):** PL applies edits via an automated Mode A regex patcher. Strictly enforce `md-spec-project-wfo.md` §1 limits:
   * Alphabetical `### TARGET FILE:` headers (`### NEW FILE:` if creating new files).
   * Standard patches `1–15` lines; Range patches only for full block rewrites (`Find start` / `Find end` strictly `2–4` unique lines, zero intersection, payload `≤40` lines); ZERO bridging across `>3` untouched lines.
   * Spec-Sync Concurrent Mandate: update `md-spec-project-wfo.md` (`LDD V42` → `LDD V43`) and affected `md-spec-*.md` files concurrently.
2. **Mount Lifecycle & Timing (`js-app.js` vs Feature Modules):**
   * Currently `js-app.js` caches top-level references (`printView`, `docsView`, `generatorView`, `managerView`) at module evaluation time, calls `*Mod.init*Engine()`, and wires `Escape` / `document` click handlers against modal IDs (`#print-reset-modal`, `#doc-tutorial-modal`, `#vzw-trade-warning-modal`, `#iphone-transfer-warning-modal`, `#mgr-add-modal`, `#mgr-settings-modal`, `#mgr-diff-modal`).
   * Ensure each module mounts its view/modals/static containers into `document.body` (or a dedicated container like `#views-root` before `#top-left-controls`/core modals) inside its `init*Engine()` **before** `switchView()` or event/Escape lookups run (and update `js-app.js` element lookups if queried before `init*Engine()`).
3. **Cache-Busting Hardcoded Images Moving Out of `index.html`:**
   * `#generator-view` currently hardcodes `src="doc-generator-back.png?v=0.1.36"` -> when moving into `js-generator.js`, bind `GENERATOR_VERSION` dynamically (and update `md-spec-generator.md` §8).
   * `#doc-tutorial-modal` currently hardcodes `src="img-tut-att.png?v=0.1.6"` -> when moving into `js-docs.js`, bind `DOCS_VERSION` dynamically (`js-docs.js` already uses `?v=${DOCS_VERSION}` for sheet assets).
4. **Minor CSS Cleanup Watch-Out:** `#mgr-add-modal` and `#mgr-settings-modal` currently use `class="gen-input"` (defined in `css-generator.css`). Works today since all CSS loads at boot, or optionally note/clean up if decoupling Manager from Generator CSS.
5. **Legacy Scanner/Review Decision (Ask PL in Sprint 3 SP):** Ask PL whether legacy `#scanner-view`, `#review-view`, `#lightbox-modal`, `css-scanner.css`, and `<script async src="...tesseract.min.js">` should be **kept** or **retired**.
6. **Context / Budget Sensitivity:** Keep responses concise. Intake for Sprint 3: `versions.json`, `index.html`, `js-app.js`, `js-docs.js`, `js-generator.js`, `js-manager.js`, `js-print.js`, `md-spec-docs.md`, `md-spec-generator.md`, `md-spec-manager.md`, `md-spec-print.md`, `md-spec-project-wfo.md` (do NOT request `js-auth.js`, `data-stats.json`, or `css-*.css` unless scanner retirement or CSS tweaks require them).

---

## 4. Expected Next Action
1. Perform **Turn 1 Inbound Check & Pathway Declaration (Mode A)** on all attached files against `LDD V42`.
2. Present **Sprint 3 Plan (SP)** only (bullets only, explicitly asking PL whether legacy `#scanner-view` / `#review-view` / `css-scanner.css` / `tesseract.min.js` should be kept or retired, and halt at `"Reply 'yes' to proceed to Tech Spec."`). Wait for PL confirmation before Tech Spec or Execution.