// Prototype Crimson - js-docs.js (v0.1.7)
// Static Document & Guide Print Engine

export const DOCS_VERSION = "v0.1.7";

function warningModalHtml(id, bodyHtml, cancelId, showId) {
  return `<div id="${id}" class="modal-overlay" style="display: none;"><div class="modal-card"><div class="manifest-header"><h3 class="manifest-title" style="color: var(--danger);">Unfinished Document Notice</h3></div><p style="font-size: 0.9rem; color: var(--text-sub); line-height: 1.5; margin: 12px 0 16px;">${bodyHtml}</p><div class="modal-actions" style="display: flex; gap: 8px; justify-content: flex-end;"><button id="${cancelId}" class="pill-btn btn-secondary" style="width: auto;">Cancel</button><button id="${showId}" class="pill-btn btn-logout" style="width: auto;">I Understand Risk & Want to Print</button></div></div></div>`;
}

const DOCS_TUT_HEAD_HTML = `<div id="doc-tutorial-modal" class="modal-overlay" style="display: none;"><div class="modal-card tut-modal-card">
  <div class="tut-header"><h3 class="manifest-title">Take Home Sheet Guide</h3></div>
  <div class="tut-body">
    <div class="tut-tabs-row"><button type="button" class="tut-tab-btn active" data-carrier="att">AT&T</button><button type="button" class="tut-tab-btn" data-carrier="vzw">Verizon</button><button type="button" class="tut-tab-btn" data-carrier="tmo">T-Mobile</button></div>
    <p style="font-size: 0.85rem; font-weight: 600; color: var(--text-main); margin-bottom: 8px;">Tap each carrier to see an example filled out.</p>
    <div class="tut-img-container"><img id="tut-example-img" src="img-tut-att.png?v=${DOCS_VERSION}" alt="Example Sheet"></div>`;

const DOCS_TUT_BODY_HTML = `<div class="tut-text-body">
      <p><strong>Give this to postpaid customers before they leave. On each sheet:</strong></p>
      <ul><li>Write customer's name, carrier name, account PIN, and phone number.</li><li>In bill estimates, round up to nearest worst-case dollar amount.</li><li>Assure customer financing indicates payoff duration, not a hard lock-in.</li><li>Cut off "important notices" at bottom for T-Mobile customers if irrelevant.</li></ul>
      <p style="margin-top: 8px;"><strong>For AT&T / Verizon sheets:</strong></p>
      <ul><li>Assume all bill credits will not appear until after Bill 1.</li><li>Inform customer carrier overestimates Bill 1 before promotional credits kick in.</li></ul>
    </div>
  </div>
  <div class="modal-actions" style="display: flex; gap: 8px; justify-content: flex-end;"><button id="btn-tut-close" class="pill-btn btn-secondary" style="width: auto;">Close Guide</button><button id="btn-tut-print" class="pill-btn btn-primary" style="width: auto;">Print THS</button></div>
</div></div>`;

function mountDocsDOM() {
  if (!document.getElementById('docs-view')) {
    document.body.insertAdjacentHTML('beforeend', `<div id="docs-view" style="display: none;"><div class="header-section"><h1 class="main-title">documents & guides</h1><p class="main-subtitle">click a document below to print</p></div><div id="docs-cards-container" class="docs-grid"></div></div>`);
  }
  if (!document.getElementById('vzw-trade-warning-modal')) {
    document.body.insertAdjacentHTML('beforeend', warningModalHtml('vzw-trade-warning-modal', '<strong>The Verizon trade-in guide is an unfinished document and could provide inaccurate and damaging steps or information.</strong> Using this guide is not advised until it has been rewritten with verified steps.', 'btn-vzwtrade-cancel', 'btn-vzwtrade-show'));
  }
  if (!document.getElementById('iphone-transfer-warning-modal')) {
    document.body.insertAdjacentHTML('beforeend', warningModalHtml('iphone-transfer-warning-modal', '<strong>The iPhone transfer guide is an unfinished document and could provide inaccurate and damaging steps or information.</strong> Using this guide is not advised until it has been rewritten with verified steps.', 'btn-iphonetransfer-cancel', 'btn-iphonetransfer-show'));
  }
  if (!document.getElementById('doc-tutorial-modal')) {
    document.body.insertAdjacentHTML('beforeend', DOCS_TUT_HEAD_HTML + DOCS_TUT_BODY_HTML);
  }
}

const DOC_REGISTRY = [
  {
    id: 'takehome',
    title: 'Take Home Sheet',
    img: 'doc-ths.png',
    hasTutorial: true,
    locked: false
  },
  {
    id: 'intake',
    title: 'Postpaid Intake Sheet',
    img: 'doc-intake-post.png',
    hasTutorial: false,
    locked: false
  },
  {
    id: 'prepaidintake',
    title: 'Prepaid Intake Sheet',
    img: 'doc-intake-pre.png',
    hasTutorial: false,
    locked: false
  },
  {
    id: 'warpcalls',
    title: 'Guide for WARP calls',
    img: 'doc-warp.png',
    hasTutorial: false,
    locked: false
  },
  {
    id: 'vzwtrade',
    title: 'Verizon Trade in Guide',
    img: 'doc-vzw-trade.png',
    hasTutorial: false,
    locked: true,
    modalId: 'vzw-trade-warning-modal'
  },
  {
    id: 'iphonetransfer',
    title: 'iPhone transfer guide',
    img: 'doc-ip-transfer.png',
    hasTutorial: false,
    locked: true,
    modalId: 'iphone-transfer-warning-modal'
  },
  {
    id: 'scrappaper',
    title: 'Scrap Paper (cutting guide)',
    img: 'doc-blank.png',
    hasTutorial: false,
    locked: false
  }
];

const TUTORIAL_IMAGES = {
  att: 'img-tut-att.png',
  vzw: 'img-tut-vzw.png',
  tmo: 'img-tut-tmo.png'
};

export function cleanupPrint() {
  document.body.className = document.body.className.replace(/\bprinting-\S+/g, '').trim();
  window.removeEventListener('click', cleanupPrint, true);
  window.removeEventListener('touchstart', cleanupPrint, true);
}

export function openDocModal(modalEl) {
  if (!modalEl) return;
  modalEl.style.display = 'flex';
  history.pushState({ modalId: modalEl.id }, '', '');
}

export function closeDocModal(modalEl) {
  if (!modalEl || modalEl.style.display === 'none') return;
  modalEl.style.display = 'none';
  if (history.state && history.state.modalId === modalEl.id) {
    history.back();
  }
}

export function printDoc(docId) {
  cleanupPrint();
  document.body.classList.add(`printing-${docId}`);
  setTimeout(() => {
    window.print();
    requestAnimationFrame(() => {
      setTimeout(() => {
        window.addEventListener('click', cleanupPrint, true);
        window.addEventListener('touchstart', cleanupPrint, true);
      }, 500);
    });
  }, 100);
}

export function renderDocsGrid() {
  const container = document.getElementById('docs-cards-container');
  if (!container) return;

  container.innerHTML = DOC_REGISTRY.map(doc => `
    <div class="doc-card-wrapper">
      <div class="doc-action-card ${doc.locked ? 'is-locked' : ''}" data-doc-id="${doc.id}" tabindex="0" role="button" aria-label="Print ${doc.title}">
        <div class="doc-preview-stage">
          <img src="${doc.img}?v=${DOCS_VERSION}" alt="${doc.title}" class="doc-preview-img" loading="lazy">
        </div>
        <div class="doc-card-overlay">
          <div class="doc-card-title">${doc.title}</div>
        </div>
        ${doc.locked ? '<div class="doc-lock-indicator" title="Unfinished document caution">⚠️</div>' : ''}
      </div>
      ${doc.hasTutorial ? '<button type="button" class="pill-btn btn-doc-tutorial" id="btn-tut-ths">How to use this sheet</button>' : ''}
    </div>
  `).join('');

  container.querySelectorAll('.doc-action-card').forEach(card => {
    card.addEventListener('click', () => {
      const docId = card.getAttribute('data-doc-id');
      handleDocSelection(docId);
    });
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.click();
      }
    });
  });

  const btnTut = document.getElementById('btn-tut-ths');
  if (btnTut) {
    btnTut.addEventListener('click', () => {
      openTutorialModal();
    });
  }
}

function handleDocSelection(docId) {
  const item = DOC_REGISTRY.find(d => d.id === docId);
  if (!item) return;

  if (item.locked && item.modalId) {
    const modal = document.getElementById(item.modalId);
    if (modal) {
      openDocModal(modal);
    }
    return;
  }

  printDoc(docId);
}

function initDocContainers() {
  DOC_REGISTRY.forEach(doc => {
    let container = document.getElementById(`doc-${doc.id}`);
    if (!container) {
      container = document.createElement('div');
      container.id = `doc-${doc.id}`;
      container.className = 'static-doc-container';
      document.body.appendChild(container);
    }
    container.innerHTML = `<div class="doc-page"><img src="${doc.img}?v=${DOCS_VERSION}" alt="${doc.title}" style="position: absolute; top: 0; left: 0; width: 100%; height: 100%; object-fit: contain; z-index: 1;"></div>`;
  });
}

function openTutorialModal() {
  const tutModal = document.getElementById('doc-tutorial-modal');
  if (!tutModal) return;
  setTutorialCarrier('att');
  openDocModal(tutModal);
}

function setTutorialCarrier(carrier) {
  const tutImg = document.getElementById('tut-example-img');
  if (tutImg && TUTORIAL_IMAGES[carrier]) {
    tutImg.src = `${TUTORIAL_IMAGES[carrier]}?v=${DOCS_VERSION}`;
  }
  const tabs = document.querySelectorAll('.tut-tab-btn');
  tabs.forEach(tab => {
    tab.classList.toggle('active', tab.getAttribute('data-carrier') === carrier);
  });
}

export function initDocsEngine() {
  mountDocsDOM();
  initDocContainers();
  renderDocsGrid();

  const vzwModal = document.getElementById('vzw-trade-warning-modal');
  const btnVzwCancel = document.getElementById('btn-vzwtrade-cancel');
  const btnVzwShow = document.getElementById('btn-vzwtrade-show');

  if (btnVzwCancel && vzwModal) {
    btnVzwCancel.addEventListener('click', () => {
      closeDocModal(vzwModal);
    });
  }
  if (btnVzwShow && vzwModal) {
    btnVzwShow.addEventListener('click', () => {
      closeDocModal(vzwModal);
      const item = DOC_REGISTRY.find(d => d.id === 'vzwtrade');
      if (item) item.locked = false;
      const card = document.querySelector('.doc-action-card[data-doc-id="vzwtrade"]');
      if (card) {
        card.classList.remove('is-locked');
        const ind = card.querySelector('.doc-lock-indicator');
        if (ind) ind.remove();
      }
      printDoc('vzwtrade');
    });
  }
  if (vzwModal) {
    vzwModal.addEventListener('click', (e) => {
      if (e.target === vzwModal) closeDocModal(vzwModal);
    });
  }

  const iphoneModal = document.getElementById('iphone-transfer-warning-modal');
  const btnIphoneCancel = document.getElementById('btn-iphonetransfer-cancel');
  const btnIphoneShow = document.getElementById('btn-iphonetransfer-show');

  if (btnIphoneCancel && iphoneModal) {
    btnIphoneCancel.addEventListener('click', () => {
      closeDocModal(iphoneModal);
    });
  }
  if (btnIphoneShow && iphoneModal) {
    btnIphoneShow.addEventListener('click', () => {
      closeDocModal(iphoneModal);
      const item = DOC_REGISTRY.find(d => d.id === 'iphonetransfer');
      if (item) item.locked = false;
      const card = document.querySelector('.doc-action-card[data-doc-id="iphonetransfer"]');
      if (card) {
        card.classList.remove('is-locked');
        const ind = card.querySelector('.doc-lock-indicator');
        if (ind) ind.remove();
      }
      printDoc('iphonetransfer');
    });
  }
  if (iphoneModal) {
    iphoneModal.addEventListener('click', (e) => {
      if (e.target === iphoneModal) closeDocModal(iphoneModal);
    });
  }

  const tutModal = document.getElementById('doc-tutorial-modal');
  const btnTutClose = document.getElementById('btn-tut-close');
  const btnTutPrint = document.getElementById('btn-tut-print');

  if (btnTutClose && tutModal) {
    btnTutClose.addEventListener('click', () => {
      closeDocModal(tutModal);
    });
  }
  if (btnTutPrint && tutModal) {
    btnTutPrint.addEventListener('click', () => {
      closeDocModal(tutModal);
      printDoc('takehome');
    });
  }
  if (tutModal) {
    tutModal.addEventListener('click', (e) => {
      if (e.target === tutModal) closeDocModal(tutModal);
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDocModal(vzwModal);
      closeDocModal(iphoneModal);
      closeDocModal(tutModal);
    }
  });

  const tabs = document.querySelectorAll('.tut-tab-btn');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      const carrier = tab.getAttribute('data-carrier');
      if (carrier) setTutorialCarrier(carrier);
    });
  });
}