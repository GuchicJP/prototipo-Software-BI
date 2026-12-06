// Documentos contables y ficha de consulta sobre los comprobantes existentes.
const accountingDocumentsUI = { status: 'all', query: '' };
let accountingReceiptTrigger = null;

function accountingIcon(name) {
  const paths = {
    file: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h5"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    pending: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    attachment: '<path d="m8 12 6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l8-8m-4 11 7-7"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.file}</svg>`;
}
function accountingNormalize(value) { return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function accountingDocumentIdentity(receipt) {
  const match = String(receipt.number || '').trim().match(/^(.*)\s+(\S+)$/);
  return match ? { type: match[1], code: match[2] } : { type: 'Comprobante', code: receipt.number || 'Sin número' };
}
function accountingReceiptStatus(receipt) {
  const kind = receipt.status === 'Validado' ? 'validated' : receipt.status === 'Pendiente' ? 'pending' : 'other';
  return `<span class="accounting-receipt-status is-${kind}">${accountingIcon(kind === 'validated' ? 'check' : 'pending')}${esc(receipt.status || 'Sin estado')}</span>`;
}
function accountingVisibleDocuments() {
  const query = accountingNormalize(accountingDocumentsUI.query.trim());
  return demo.receipts.map((receipt, index) => ({ receipt, index })).filter(({ receipt }) =>
    (accountingDocumentsUI.status === 'all' || receipt.status === accountingDocumentsUI.status) &&
    (!query || accountingNormalize([receipt.number, receipt.party, receipt.period, receipt.center, receipt.file, receipt.amount].join(' ')).includes(query)));
}
function accountingPaperFrame() {
  return '<svg class="accounting-paper-frame" viewBox="0 0 240 300" preserveAspectRatio="none" aria-hidden="true"><path class="accounting-paper-outline" d="M2 2H205L238 35V298H2Z"/><path class="accounting-paper-fold" d="M205 2V35H238Z"/></svg>';
}
function accountingDocumentCards() {
  const visible = accountingVisibleDocuments();
  if (!visible.length) return `<div class="accounting-document-empty">${accountingIcon('search')}<h3>No hay comprobantes para esta selección</h3><p>Prueba con otro nombre, número o estado.</p><button type="button" data-accounting-reset>Mostrar todos los documentos</button></div>`;
  return `<div class="accounting-document-grid">${visible.map(({ receipt, index }) => {
    const identity = accountingDocumentIdentity(receipt);
    return `<button type="button" class="accounting-document" data-receipt="${index}" aria-haspopup="dialog" aria-label="Abrir ficha de ${esc(receipt.number)}. ${esc(receipt.party)}. ${esc(receipt.status)}">${accountingPaperFrame()}<span class="accounting-document-heading">${accountingIcon('file')} DOCUMENTO CONTABLE</span><span class="accounting-document-type">${esc(identity.type)}</span><strong class="accounting-document-number">${esc(identity.code)}</strong><span class="accounting-document-party">${esc(receipt.party)}</span><span class="accounting-document-fields"><span><small>Periodo</small><strong>${esc(receipt.period)}</strong></span><span><small>Centro de costo</small><strong>${esc(receipt.center || 'Sin especificar')}</strong></span></span><span class="accounting-document-amount"><small>Importe total</small><strong>S/ ${esc(receipt.amount ?? '—')}</strong></span>${accountingReceiptStatus(receipt)}<span class="accounting-document-footer">Abrir ficha ${accountingIcon('arrow')}</span></button>`;
  }).join('')}</div>`;
}
function accountingDocumentControls() {
  const filters = [['all', 'Todos', demo.receipts.length], ['Pendiente', 'Pendientes', demo.receipts.filter(receipt => receipt.status === 'Pendiente').length], ['Validado', 'Validados', demo.receipts.filter(receipt => receipt.status === 'Validado').length]];
  return `<div class="accounting-document-toolbar"><div class="accounting-document-filters" role="group" aria-label="Filtrar comprobantes por estado">${filters.map(([key, label, count]) => `<button type="button" data-accounting-status="${key}" aria-pressed="${accountingDocumentsUI.status === key}" aria-controls="accounting-document-list">${label}<span>${count}</span></button>`).join('')}</div><label class="accounting-document-search">${accountingIcon('search')}<span class="accounting-sr-only">Buscar comprobante, tercero o periodo</span><input id="accounting-document-query" type="search" placeholder="Buscar comprobante o tercero…" value="${esc(accountingDocumentsUI.query)}" autocomplete="off"></label></div><div class="accounting-document-caption"><span>Archivo de comprobantes · TuQuipu</span><span id="accounting-document-count" role="status" aria-live="polite">${accountingVisibleDocuments().length} documentos</span></div>`;
}
const accountingPreviousPage = pages.contabilidad;
pages.contabilidad = function accountingDocumentsPage() {
  const template = document.createElement('template'); template.innerHTML = accountingPreviousPage();
  const content = template.content.querySelector('.content');
  if (!content) return template.innerHTML;
  content.classList.add('accounting-experience');
  const heading = [...content.querySelectorAll('.panel-head h2')].find(node => node.textContent.trim() === 'Comprobantes');
  const section = heading?.closest('section');
  if (section) {
    const head = heading.closest('.panel-head');
    head.querySelector('small').textContent = 'Selecciona un documento para abrir su ficha y revisar la información registrada.';
    section.classList.remove('panel'); section.classList.add('accounting-documents-section');
    const archive = document.createElement('div'); archive.className = 'accounting-document-archive';
    archive.innerHTML = accountingDocumentControls() + `<div id="accounting-document-list">${accountingDocumentCards()}</div>`;
    section.replaceChildren(head, archive);
  }
  return template.innerHTML;
};
function accountingRefreshDocuments() {
  const list = document.getElementById('accounting-document-list');
  if (!list) return;
  list.innerHTML = accountingDocumentCards();
  document.getElementById('accounting-document-count').textContent = `${accountingVisibleDocuments().length} documentos`;
  document.querySelectorAll('[data-accounting-status]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.accountingStatus === accountingDocumentsUI.status)));
}

const accountingPreviousModal = modal;
modal = function (...args) {
  document.querySelector('#modal .modal')?.classList.remove('accounting-receipt-modal');
  return accountingPreviousModal(...args);
};
const accountingPreviousCloseModal = closeModal;
closeModal = function (...args) {
  const trigger = accountingReceiptTrigger; accountingReceiptTrigger = null;
  const result = accountingPreviousCloseModal(...args);
  document.querySelector('#modal .modal')?.classList.remove('accounting-receipt-modal');
  if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  return result;
};
receiptDetails = function (index) {
  const receipt = demo.receipts[index];
  if (!currentAccount || !receipt || !canModule('contabilidad')) { notify('Comprobante no disponible'); return; }
  const identity = accountingDocumentIdentity(receipt);
  const canValidate = state.page === 'contabilidad' && state.role === 'Finanzas' && canEdit() && receipt.status === 'Pendiente';
  accountingReceiptTrigger = document.querySelector(`[data-receipt="${index}"]`);
  modal('Ficha del comprobante', `<div class="accounting-receipt-detail"><header class="accounting-receipt-hero"><span class="accounting-receipt-emblem">${accountingIcon('file')}</span><div><span class="accounting-receipt-kicker">${esc(identity.type)} · ${esc(receipt.period)}</span><h3>${esc(identity.code)}</h3><p>${esc(receipt.party)}</p></div><div class="accounting-receipt-total"><small>IMPORTE TOTAL</small><strong>S/ ${esc(receipt.amount ?? '—')}</strong></div></header><div class="accounting-receipt-state">${accountingReceiptStatus(receipt)}<span>${receipt.status === 'Validado' ? 'Comprobante validado en los datos del prototipo.' : 'Revisa los datos registrados antes de validar el comprobante.'}</span></div><div class="accounting-receipt-detail-grid"><section><h4>Información del documento</h4><dl class="accounting-receipt-facts"><div><dt>Comprobante</dt><dd>${esc(receipt.number)}</dd></div><div><dt>Tercero</dt><dd>${esc(receipt.party)}</dd></div><div><dt>Periodo contable</dt><dd>${esc(receipt.period)}</dd></div><div><dt>Centro de costo</dt><dd>${esc(receipt.center || 'Sin especificar')}</dd></div></dl></section><section><h4>Importe y registro</h4><dl class="accounting-receipt-facts"><div><dt>Importe total</dt><dd>S/ ${esc(receipt.amount ?? '—')}</dd></div><div><dt>Impuesto registrado</dt><dd>${esc(receipt.tax || 'Sin especificar')}</dd></div><div><dt>Estado actual</dt><dd>${esc(receipt.status || 'Sin estado')}</dd></div></dl><div class="accounting-receipt-attachment"><span>${accountingIcon('attachment')} ADJUNTO DE EJEMPLO</span><strong>${esc(receipt.file || 'Sin adjunto registrado')}</strong><p>Referencia del archivo en el prototipo.</p></div></section></div><footer class="accounting-receipt-detail-footer"><p>Datos de ejemplo · los cambios se conservan durante esta sesión.</p><div class="modal-actions"><button type="button" class="btn" data-resource="cancel">Cerrar</button>${canValidate ? `<button type="button" class="btn primary" data-receipt-validate="${index}">Validar comprobante</button>` : ''}</div></footer></div>`);
  document.querySelector('#modal .modal').classList.add('accounting-receipt-modal');
};
document.addEventListener('input', event => {
  if (event.target.id !== 'accounting-document-query') return;
  accountingDocumentsUI.query = event.target.value; accountingRefreshDocuments();
});
document.addEventListener('click', event => {
  if (event.target.closest('#close-modal') && accountingReceiptTrigger) { closeModal(); return; }
  const target = event.target.closest('[data-accounting-status],[data-accounting-reset]');
  if (!target || !currentAccount || !canModule('contabilidad')) return;
  event.preventDefault();
  if (target.hasAttribute('data-accounting-reset')) {
    accountingDocumentsUI.query = ''; accountingDocumentsUI.status = 'all';
    document.getElementById('accounting-document-query').value = '';
  } else accountingDocumentsUI.status = target.dataset.accountingStatus;
  accountingRefreshDocuments();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Tab' || document.getElementById('modal').hidden || !document.querySelector('.accounting-receipt-modal')) return;
  const controls = [...document.querySelectorAll('#modal button:not(:disabled),#modal input:not(:disabled),#modal select:not(:disabled),#modal textarea:not(:disabled),#modal a[href]')];
  if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1)?.focus(); }
  else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0]?.focus(); }
});
if (currentAccount) render();
