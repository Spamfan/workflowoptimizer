# WORKFLOW OPTIMIZER (WFO)
### Prototype Crimson
### Living Design Document (LDD) V49

---

### 1. WATERFALL PROTOCOL & DUAL DELIVERY

#### The Loop
1. **Sprint Plan (SP):** Scope & target files.  
   *End prompt:* "Reply 'yes' to proceed to Tech Spec."  
2. **Tech Spec (TS):** Functions & logic diffs  
   plus numbered `Patch X/Y` outlines per file  
   (alphabetical, method, `Find → Replace` line  
   counts, single scope; no patch code blocks).  
   *End prompt:* "Reply 'yes' to proceed to Execution."  
3. **Execution:** Authorized delivery via Mode A or Mode B.  

#### Gate Rules
* **Prompted Handshake:** Gates advance *only*  
  in response to an active LLM gate prompt.  
  Unprompted "yes" never advances a gate.  
* **Triggers:** `yes`, `proceed`, `do it`, `patches`.  
* **Hard Stop:** Halt after every phase.  
  Never combine phases in one turn.  
* **Scope & Tone:** Bullets only. No fluff.  
  Declare file paths. No unasked refactors.  
* **Mobile Wrap (Mode B Only):**  
  In Mode B planning & chat turns, break  
  lines manually (<35-40 chars) to prevent  
  mobile clipping. Mode A (chat planning  
  and patch code blocks) is exempt.  
* **Pathway Declaration:** At session start /  
  Turn 1 Inbound Check, the LLM must declare  
  the active delivery pathway (Mode A default  
  or Mode B) and state it will proceed under  
  that mode until explicitly redirected.  
* **LDD Version Integer Bump:** Any edit to a  
  Living Design Document strictly increments  
  its integer version (`V(N)` → `V(N+1)`).  
  The root filename remains unversioned  
  (`md-spec-project-wfo.md`).  
* **Version Ceiling Guard:** Submodules must  
  remain within pre-1.0 (`v0.x.x`). LLMs are  
  strictly barred from bumping any version  
  to `v1.0.0+` without explicit PL sign-off.  
* **Spec-Sync Concurrent Mandate:** SP and TS  
  must explicitly incorporate and plan edits  
  to all applicable markdown specs alongside  
  code edits so specs update concurrently.  
* **TS Pre-Flight Patch Audit:** During Tech  
  Spec, the LLM must pre-audit all proposed  
  patches against Mode A constraints (anchors  
  2–4 lines, standard ≤15 lines, range payload  
  ≤40 lines, zero bridging, zero unmodified  
  pass-through, single-scope boundary,  
  first-match uniqueness verified verbatim,  
  trailing whitespace `  ` fidelity, and  
  Standard-first: no Range Match when ≤15  
  lines) before execution.  

#### Delivery Pathways (Mode A vs Mode B)

##### Mode A: Traditional Patch Delivery (Chat LLM)
* **Automated Regex Engine Target:** Patches are parsed directly by an automated software patcher. Byte-for-byte fidelity is mandatory. Any whitespace, indentation, or character hallucination causes catastrophic failure.
* **Unified Multi-File Delivery:** Deliver all patches across all modified files in a single unified markdown response.
* **Target File Demarcation & Ordering:** Every file segment MUST begin with:
  `### TARGET FILE: path/to/file.ext`
  In multi-file deliveries, target file segments must be ordered strictly alphabetically by filename.
* **Strict Sequential Patch Headers:** Explicitly state patch index and total count: `Patch X/Y`.
* **Literal Contiguous Matching (Zero Shortcuts):** Matches are strictly applied via character-by-character regex slices. `Find`, `Find start`, and `Find end` blocks must be uninterrupted, contiguous slices of literal code. Never bridge code with ellipses (`...`, `...and...`, or `// rest of code`).
* **Patch Methods (Standard vs. Range):**
  * **Method 1: Standard Exact Match (Mandatory Default, 1–15 lines):** Replaces exact matching block using `Find` and `Replace with`. This is the required default for all code updates.
  * **Method 2: Range Match with Spatial Anchors (Strictly for Complete Block Rewrites):** Reserved exclusively for total block rewrites or deletions. Must NEVER be used to bridge distant edits.
    * **Engine Cursor Mechanics:** The patcher locates `Find start`, sets search pointer to `cursor = start_match.index + start_match.length`, and searches forward for `Find end`. Replaces `[start_match.start() ... end_match.end()]` inclusive.
    * **Zero-Intersection Rule:** `Find end` must exist strictly downstream of `Find start`. `Find end` (and any substring thereof) must NEVER appear inside `Find start`.
    * **Minimal Boundary Span (2–4 Lines Mandate):** `Find start` and `Find end` are spatial boundary anchors only, NOT code payloads. Each anchor must be strictly 2–4 unique lines. NEVER paste the replacement body inside `Find start`.
* **Anti-Drift Patch Constraints (Zero Tolerance):**
  * **Surgical Atomicity Mandate:** Disconnected edits separated by >3 lines must be split into separate micro-patches (`Patch 1/N`, `Patch 2/N`). Bridging untouched lines across disconnected edits is prohibited.
  * **Engine First-Match Defense:** JavaScript patch engines use `String.prototype.replace()`, replacing only the first occurrence. `Find` blocks MUST include 1–2 unique enclosing lines of context (function headers, distinct parent statements) to prevent collision with identical lines earlier in the file.
  * **Verbatim Grounding & Whitespace Fidelity:** Anchors must be copied byte-for-byte from intake files. Zero whitespace, tab, or indentation reformatting.
  * **Single-Scope Boundary Mandate:** Every patch must be scoped strictly to a single function, method, object, or CSS rule set.
  * **Zero Unmodified Pass-Through:** A patch payload (`Replace with`) must NEVER contain untouched sibling code simply to bridge two separate changes. Split into sequential patches instead.
  * **Payload Ceiling:** Standard matches must remain 1–15 lines; Range match replacement bodies must never exceed 40 lines.
* **Post-Patch Manifest Declaration (Strictly Alphabetical):** Every delivery must conclude with:
  1. Target declaration: `These edits apply to: [list]` (alphabetical)
  2. Alphabetical list of updated files & versions.
  3. Active Manifest Roster in strict alphabetical order marked `[UPDATED]` or `[unchanged]`.

###### Mode A Template Reference

*Sample Standard Patch Format:*
```
Patch 1/2
Find
` ` `html
<div class="old-header">Old Header</div>
` ` `
Replace with
` ` `html
<div class="new-header">New Header</div>
` ` `
```

*Sample Range Patch Format:*
```
Patch 2/2
Find start
` ` `html
<div class="card-container">
` ` `
Find end
` ` `html
</div><!-- end card -->
` ` `
Replace with
` ` `html
<div class="card-container">
    <p>New Card Content</p>
</div><!-- end card -->
```

*Sample Multi-File Demarcation:*
```
### TARGET FILE: styles.css

Patch 1/1
Find
...
Replace with
...

### TARGET FILE: js-app.js

Patch 1/1
Find start
...
Find end
...
Replace with
...
```

##### Mode B: Spark Agent (Workspace & Drive)
* **Zero Chat Patches:** Mode A and Mode B are mutually exclusive. Zero code patches, blocks, or full file dumps in chat.
* **Workspace Execution:** Synthesize files directly in sandbox; validate headlessly (`node --input-type=module -c`).
* **Google Drive Isolation Boundary:** Restricted **strictly** to folder `just Gemini stuff`. Never mutate anything outside.
* **Zip Deliverable:** Package modified files into `just Gemini stuff/update_vX.X.X.zip`.
* **Chat Output Limits:** Restricted strictly to direct Drive link, test status, and Manifest Roster.

---

### 2. INBOUND CHECKS & MEDIA RULES

* **Universal Inbound Check:** Trigger on  
  *any* upload at *any* turn. Inspect file  
  header/version *before* planning/diagnosing.  
* **Stacked Status Tags:** Emoji first:  
  `✅ [MATCH] file.ext`  
  `↳ vX.X.X verified`  
  `⚠️ [STALE] file.ext`  
  `↳ found vX.X.X`  
  `⚠️ [UNKNOWN] file.ext`  
  `↳ not in baseline`  
* **Missing Media Rule:** If PL mentions media  
  ("see attached", "screenshot") and it is  
  not attached, reply ONLY with:  
  `error: you didn't attach media!`  

---

### 3. WORKSPACE, DRIVE & EXECUTION SIGN-OFF

* **Drive Isolation (Mode B Only):** The agent  
  is authorized **exclusively** to create files  
  inside the Google Drive folder: `just Gemini stuff`.  
  Touching or modifying anything outside is forbidden.  
* **Surgical Edits:** Targeted lines only.  
  Unchanged lines must remain byte-for-byte  
  identical across both delivery modes.  
* **Execution Sign-Off Requirements:**  
  * Every delivery turn must conclude with:  
    1. Target file declaration: `These edits apply to: [list]` (alphabetical)  
    2. Alphabetical list of updated files & bumped versions.  
    3. Mode A: Applied patches ready for extraction.  
       Mode B: Direct Drive link to `update_vX.X.X.zip`.  
    4. Active Manifest Roster in strict alphabetical order showing all modules marked:  
       `[UPDATED]`, `[unchanged]`, or `[unchanged - floor]`.  

---

### 4. GLOBAL UI & NAVIGATION

* **Palette:** Corporate minimalist.  
  Walmart Blue (`#0071dc`), canvas gray  
  (`#f0f2f5`), white cards (`#ffffff`).  
* **Buttons:** Material 3 pill tokens  
  (`.pill-btn`, `border-radius: 9999px`).  
* **Icons & Feedback:** Inline SVGs only.  
  CSS keyframe spinners on async actions.  
* **4-Way Modal Dismissal:** Close button,  
  backdrop click, `Escape` key, and  
  browser back button/gesture.  
* **History Trapping:** Use `pushState()` on  
  modals and sub-views. `popstate` steps back  
  cleanly without exiting the website.  

---

### 5. HARDWARE & SYSTEM CONSTRAINTS

* **Terminology:** Refer to scanning hardware  
  strictly as "handheld scanner" or  
  "barcode scanner." The word "gun" is  
  prohibited in all UI, comments, and copy.  
* **Central Registry & Cache-Busting Mandate:**  
  All module and stylesheet `?v=` query strings are  
  driven centrally by `versions.json` (fetched with  
  `?t=Date.now()` at boot). Bumping any submodule or  
  stylesheet requires updating its version in  
  `versions.json` without modifying `js-app.js` or  
  `index.html` (unless those files change directly).  
  Static assets (e.g. document sheet images) must  
  bind to their host submodule version token  
  (`?v=${DOCS_VERSION}`). Updating an asset under the  
  same filename mandates a submodule version bump  
  to invalidate browser/CDN caching.  
* **Print Engine Taxonomy Boundary:**  
  `js-print.js` is strictly the EDLP shelf-tag price  
  engine. `js-docs.js` is strictly the static document  
  and PDF printing engine.  
* **WMPC Kiosk:** Optimized for restricted  
  browser kiosk display (1024x768 minimum).  
* **Store Auth:** Passcode is strictly "102030"  
  obfuscated via base64 (atob('MTAyMDMw')).  
  Store number input is deprecated; report  
  state and overrides persist via unified storage.  
* **Data Ordering:** Catalog devices in `data-stats.json`,  
  print engine tables, and inventory editing tools  
  must maintain strict alphabetical ordering by  
  full intake `name` (not display abbreviations).  
* **Zero-Margin Asset Standard:** Document and  
  tear-sheet assets with pre-baked margins  
  (such as `doc-ths.png`) mandate strictly zero  
  outer margins and padding in DOM viewports  
  and `@media print` rules.  
* **Dual-Host Deployment & Relative Paths:**  
  Primary host on GitHub Pages (`/workflowoptimizer/`)  
  with automated Firebase Hosting mirror at  
  `https://spamfan-wfo.firebaseapp.com/` via  
  `.github/workflows/deploy.yml` (`spamfan-wfo`) and  
  `firebase.json` for Walmart kiosk proxy resilience.  
  All internal asset and data paths must remain  
  relative (`./`) to resolve on both hosts.  

---

### 6. BASELINE FLOOR & FILE TREE

#### Version Floor
* *Note:* `versions.json` is the live  
  authoritative module registry; tag stale  
  floor entries `[FLOOR LAG]` (non-blocking)  
  on Inbound Check and sync on LDD bumps.  
* **App (Prototype Crimson):** `v0.2.0`  
* **`css-core.css`:** `v0.1.2`  
* **`css-docs.css`:** `v0.1.0`  
* **`css-generator.css`:** `v0.1.2`  
* **`css-manager.css`:** `v0.1.1`  
* **`css-print.css`:** `v0.1.2`  
* **`css-scanner.css`:** `v0.1.0`  
* **`index.html`:** `v0.2.0`  
* **`js-app.js`:** `v0.2.0`  
* **`js-auth.js`:** `v0.1.4`  
* **`js-docs.js`:** `v0.1.7`  
* **`js-generator.js`:** `v0.1.10`  
* **`js-manager.js`:** `v0.1.6`  
* **`js-print.js`:** `v0.1.24`  

#### File Tree
* `.github/workflows/deploy.yml`
* `css-core.css`
* `css-docs.css`
* `css-generator.css`
* `css-manager.css`
* `css-print.css`
* `css-scanner.css`
* `data-stats.json`
* `doc-blank.png`
* `doc-generator-back.png`
* `doc-intake-post.png`
* `doc-intake-pre.png`
* `doc-ip-transfer.png`
* `doc-ths.png`
* `doc-vzw-trade.png`
* `doc-warp.png`
* `firebase.json`
* `img-tut-att.png`
* `img-tut-tmo.png`
* `img-tut-vzw.png`
* `index.html`
* `js-app.js`
* `js-auth.js`
* `js-docs.js`
* `js-generator.js`
* `js-manager.js`
* `js-print.js`
* `md-spec-auth.md`
* `md-spec-data.md`
* `md-spec-docs.md`
* `md-spec-generator.md`
* `md-spec-manager.md`
* `md-spec-print.md`
* `md-spec-project-wfo.md`
* `versions.json`

---

### 7. SUB-SPOKE DIRECTORY & CONTEXT GUARD

All specification and reference markdown  
files reside directly at the project root.  
When modifying specific subsystems, attach  
the corresponding spec from root:  
* `md-spec-auth.md` -> `js-auth.js`, `index.html`  
* `md-spec-docs.md` -> `js-docs.js`, `css-docs.css`  
* `md-spec-generator.md` -> `js-generator.js`, `js-docs.js`, `css-generator.css`  
* `md-spec-manager.md` -> `js-manager.js`, `css-manager.css`  
* `md-spec-print.md` -> `js-print.js`, `css-print.css`  
* `md-spec-data.md` -> `data-stats.json`, `js-app.js`  

* **Pre-Flight File Lockout:** If target files  
  are missing or requested, reply ONLY with the  
  required intake file list and halt.  
* **Context Guard & Consumer Intake:** If a task  
  touches these files and the spec is unattached,  
  the LLM must ask the user to attach it before starting.  
  Furthermore, whenever any sub-spoke or stylesheet  
  bump occurs, the LLM must explicitly mandate the  
  intake upload of `versions.json` during the intake  
  turn to guarantee end-to-end cache busting.  
