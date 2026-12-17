# CATALOG & INSTALLMENT MANAGER SPECIFICATION
### Target Files: `js-manager.js`, `css-core.css`, `css-manager.css`

---

### 1. ACCESS & DEV GATING
* **Self-Mounted DOM:** `initManagerEngine()` self-mounts `#manager-view`, `#mgr-add-modal`, `#mgr-settings-modal`, and `#mgr-diff-modal` into `document.body`.  
* **Dev Gating:** Access strictly requires `crimson_dev_mode === 'true'`.  
* **Dashboard Trigger:** Accessed via the dev-gated 4th  
  Dashboard card (`#btn-manage-reports`, "Manage Reports"),  
  switching active view to `#manager-view`.  
* **Navigation:** Top nav back button cleanly returns to `#dashboard-view`.  

---

### 2. CLOUD PUBLISHER & GITHUB REST COMMIT FLOW
* **Direct Commit API:** Overwrites `data-stats.json` directly via  
  `PUT https://api.github.com/repos/{owner}/{repo}/contents/data-stats.json`.  
* **Authentication:** Authenticates with GitHub fine-grained PAT stored  
  in `localStorage['crimson_gh_config']` (`{ user, repo, branch, path, token }`).  
  UI renders token as password input.  
* **Sequence:** Single-flight commit guard -> (1) cache-busted (`cache: 'no-store'`)  
  GET current `sha` and ref -> (2) Canonical alphabetical sort by `dev.name`  
  (merging `targetKey` onto `originalCatalog` for single-row save, or full  
  `workingCatalog` for bulk publish) -> (3) Safe Base64 encoding -> (4) PUT  
  commit payload with automatic single `409` SHA-conflict retry and explicit  
  HTTP status + GitHub API message error reporting.  
* **Cloud Status Pill:** M3 capsule indicator with clean inline SVGs:  
  Connect GitHub (missing PAT) -> Synced (idle) -> [N] Pending (dirty rows) ->  
  Committing... -> Committed (4s auto-fade). Clicking pill opens settings  
  modal. Supports both bulk commit and individual row-level commit.  
* **Traceability Bar:** Renders short commit SHA (7 chars) with direct  
  hyperlink to GitHub, relative commit timestamp, staged diff inspector,  
  and a "Verify Live Deploy" check that audits live GitHub Pages assets  
  against the latest memory catalog.  
* **Instant Session Hydration:** Commits directly notify `js-app.js`  
  and `js-print.js` to update in-memory catalog caches immediately.  
* **Mirror Deploy Trigger:** REST API commits of `data-stats.json` to  
  `main` also trigger `.github/workflows/deploy.yml` to deploy the  
  Firebase Hosting mirror (`spamfan-wfo.firebaseapp.com`) within ~30–60s.  

---

### 3. CARRIER EXCLUSIVITY & AVAILABILITY
* **Carrier Toggles:** Each device row has toggles for ATT, VZW, TMO.  
* **Disabled State:** Toggling carrier OFF sets pricing keys strictly to `null`  
  (`attMO: null`, `vzwMO: null`, `tmoDP: null, tmoMOADP: null, tmoMO: null`).  
  `js-print.js` automatically purges `null` devices from carrier tables.  
* **Active State:** Toggling carrier ON re-enables inputs and restores pricing.  
* **Strict Null vs 0 Ingestion:** Blank/empty inputs parse cleanly as `null` or  
  default zero when active; toggled off states are guaranteed pure `null`.  
* **BIC Drawer & Add Device:** Expandable row drawer exposes `attBIC`, `vzwBIC`,  
  and `tmoBIC`. Add Device modal slugifies name into key and initializes defaults.  
* **Real-Time State Sync & Non-Destructive Filtering:** All input, carrier  
  toggle, and BIC drawer edits sync immediately into `workingCatalog`; carrier  
  filter checkboxes toggle column visibility without rebuilding DOM rows, and  
  expanded BIC drawer state persists across search re-renders.  

---

### 4. MATH LOGIC & 4-WAY LOCK SOLVER
* **AT&T / Verizon (36 mo):** Total is anchor ($Total = MO \times 36$, $MO = Total / 36$).  
* **T-Mobile (24 mo):** `TMO (No Downpayment)` maps to `tmoMO` ($MO = Total / 24$);  
  `TMO MOADP` maps to `tmoMOADP` ($Total = DP + (MOADP \times 24)$).  
* **Locks & Row Controls:** Custom inline SVG padlock buttons (`tmoRed`, `tmoDp`, `tmoMo`,  
  `tmoTot`) hold locked values fixed while unlocked counterparts auto-solve (`Total`/No-DP  
  edits solve unlocked `MOADP`/`DP`; `DP`/`MOADP` edits solve `Total`/No-DP when counterpart  
  is locked or `Total` is unset); row save/delete actions use inline SVGs.  
* **Validation:** Custom inline SVG amber alert icon triggers if $|Total - (DP + (MOADP \times 24))| > 0.24$.