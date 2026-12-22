# AUTH & SESSION SPECIFICATION
### Target Files: `js-auth.js`, `index.html`

---

### 1. CREDENTIAL LOGIC
* **Passcode Rule:** Valid authentication strictly requires  
  passcode `102030` obfuscated via base64 (`atob('MTAyMDMw')`).  
* **Store Number:** Store entry is deprecated and no longer  
  required for login.  
* **Validation:** Immediate client-side verification  
  against entered passcode.  

---

### 2. SESSION STORAGE
* **Store Prefill:** `localStorage['wfo_store']` retained  
  for legacy compatibility only.  
* **Session Persistence:** Authenticated passcode saves in  
  `sessionStorage['wfo_session_pin']`.  
* **Session Lifecycle:** Refreshes maintain login;  
  closing the tab or clicking "Log Out" clears session.  

---

### 3. UI ARCHITECTURE
* **Login Shell:** Centered elevated card (`#login-view`)  
  declared statically inside `index.html`.  
* **Header & Banner:** Preceded by landing brand header  
  and amber development advisory notice banner.  
* **Hub Link & Version Footer:** Top-right `#top-right-hub`  
  (`spamfan.github.io`) displays strictly on `#login-view`.  
  Discreet bottom-left `#version-text` opens `#manifest-modal`.  
* **Boot Loader:** Inline `#boot-loader` login-card shimmer  
  skeleton shows at 0ms; swaps to spinner after 2s if still  
  loading. Removes on `css-core.css` load (or 5s fallback).  
* **Card Copy:** Title prompts "Please enter the optimizer  
  passcode given to you by the developer." followed by  
  disclaimer with inline terms of use link button.  
* **Input & Feedback:** Single 6-digit passcode field;  
  inline error alert if invalid; auto-submit on 6 digits.  
  Native HTML `autofocus` is omitted; JS focuses `#pin-input`  
  with `{ preventScroll: true }` to prevent mobile viewport  
  scroll jumps on load and invalid-PIN refocus.  
* **Backup Domain Notice:** Below `.login-card`, displays  
  conditional host-aware fallback link (`spamfan.github.io/wfo`  
  when hosted on Firebase; `spamfan-wfo.firebaseapp.com` otherwise).  
* **Terms of Use Modal:** Centered overlay card  
  (`#terms-modal`) containing the 5-point terms and  
  disclaimers (unofficial status, as-is disclaimer,  
  user responsibility, company policy adherence  
  including non-use, zero customer credential entry)  
  with standard acknowledgement button.  
* **Universal 4-Way Dismissal:** All modals dismiss  
  via close button, backdrop click, Escape key,  
  and browser history back gesture.  
