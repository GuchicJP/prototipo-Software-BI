// Fachadas bancarias para los cuatro indicadores y fichas de consulta por movimiento.
const bankReconciliationUI = { selected: 'all', query: '' };
let bankMovementContext = null;
let bankModalTrigger = null;

function bankIcon(name) {
  const paths = {
    movements: '<path d="M4 5h16M4 12h16M4 19h16"/><path d="m13 2 3 3-3 3M11 9l-3 3 3 3m2 1 3 3-3 3"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    review: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M10 7v4m0 2v1"/>',
    money: '<circle cx="12" cy="12" r="9"/><path d="M15 8h-4a2 2 0 0 0 0 4h2a2 2 0 0 1 0 4H9m3-11v14"/>',
    file: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h5"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18"/>',
    bank: '<path d="m2 8 10-6 10 6zM3 11h18M5 11v8m5-8v8m4-8v8m5-8v8M2 22h20M3 19h18"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.file}</svg>`;
}
function bankNormalize(value) { return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function bankMonthLabel(date) {
  const months = { ene: 'Enero', feb: 'Febrero', mar: 'Marzo', abr: 'Abril', may: 'Mayo', jun: 'Junio', jul: 'Julio', ago: 'Agosto', sep: 'Septiembre', oct: 'Octubre', nov: 'Noviembre', dic: 'Diciembre' };
  return (months[date.split(' ').at(-1).toLowerCase()] || date.split(' ').at(-1)) + ' 2026';
}
function bankMovements() {
  return tuquipuMovements.map((row, index) => {
    const [date, description, document, amountLabel, initialStatus] = row;
    const [kind, ...party] = description.split(' · ');
    return { index, date, description, document, amountLabel, amount: Number(amountLabel.replace(/[^\d.-]/g, '')), kind, party: party.join(' · ') || description,
      period: bankMonthLabel(date), status: index === 0 && state.reconciled ? 'Conciliado' : initialStatus };
  });
}
function bankStatusKind(movement) { return movement.status === 'Conciliado' ? 'done' : movement.status === 'Coincidencia sugerida' ? 'suggested' : 'pending'; }
function bankStatus(movement) {
  return `<span class="bank-record-status is-${bankStatusKind(movement)}">${bankIcon(movement.status === 'Conciliado' ? 'check' : 'review')}${esc(movement.status)}</span>`;
}
function bankCanReconcile() {
  return !!currentAccount && canModule('conciliacion') && state.role === 'Finanzas' && profiles[state.role].edit.includes('conciliacion');
}
function bankSummaryBuildings() {
  const all = bankMovements(), pending = all.filter(item => item.status !== 'Conciliado');
  const summaries = [
    ['all', all.length, 'Movimientos mostrados', 'Historial disponible', 'movements'],
    ['done', all.length - pending.length, 'Conciliados', 'Coincidencias confirmadas', 'check'],
    ['pending', pending.length, 'Por revisar', 'Requieren corroboración', 'review'],
    ['amount', soles(pending.reduce((sum, item) => sum + item.amount, 0)), 'Importe por revisar', 'Pendiente de conciliación', 'money']
  ];
  return `<section class="bank-summary-buildings" aria-label="Resumen de conciliación bancaria">${summaries.map(([key, value, label, detail, icon]) => `<button type="button" class="bank-summary-building ${key === 'amount' ? 'is-amount' : ''}" data-bank-select="${key}" aria-pressed="${bankReconciliationUI.selected === key}" aria-controls="bank-records"><span class="bank-pediment"><svg class="bank-roof" viewBox="0 0 280 70" preserveAspectRatio="none" aria-hidden="true"><path class="bank-roof-fill" d="M7 65 140 4 273 65Z"/><path class="bank-roof-detail" d="M32 58 140 12 248 58"/></svg><span class="bank-pediment-icon">${bankIcon(icon)}</span></span><span class="bank-entablature" aria-hidden="true"></span><span class="bank-hall"><span class="bank-pillar-set" aria-hidden="true"><i></i><i></i></span><span class="bank-summary-content"><strong>${esc(String(value))}</strong><span>${label}</span><small>${detail}</small></span><span class="bank-pillar-set" aria-hidden="true"><i></i><i></i></span></span><span class="bank-foundation" aria-hidden="true"><i></i><i></i></span></button>`).join('')}</section>`;
}
function bankVisibleMovements() {
  const query = bankNormalize(bankReconciliationUI.query.trim());
  return bankMovements().filter(item => (bankReconciliationUI.selected === 'all' || (bankReconciliationUI.selected === 'done' ? item.status === 'Conciliado' : item.status !== 'Conciliado')) &&
    (!query || bankNormalize([item.date, item.description, item.document, item.amountLabel, item.status, item.period].join(' ')).includes(query)));
}
function bankMovementFiches() {
  const visible = bankVisibleMovements();
  if (!visible.length) return `<div class="bank-record-empty">${bankIcon('search')}<h3>No hay movimientos para esta selección</h3><p>Prueba con otro dato o vuelve a mostrar el historial completo.</p><button type="button" data-bank-reset>Mostrar todos los movimientos</button></div>`;
  return `<div class="bank-fiche-grid">${visible.map(item => `<article class="bank-movement-fiche"><header class="bank-fiche-heading"><span>${bankIcon('bank')} MOVIMIENTO BANCARIO</span><small>${esc(item.period)}</small></header><div class="bank-fiche-body"><div class="bank-fiche-concept"><span class="bank-date-block"><strong>${esc(item.date.split(' ')[0])}</strong><small>${esc(item.date.split(' ').at(-1).toUpperCase())}</small></span><div><span class="bank-operation-type">${esc(item.kind)}</span><h3>${esc(item.party)}</h3></div></div><dl class="bank-fiche-information"><div><dt>Comprobante sugerido</dt><dd>${esc(item.document)}</dd></div><div class="bank-fiche-amount"><dt>Importe registrado</dt><dd>${esc(item.amountLabel)}</dd></div></dl></div><footer class="bank-fiche-footer">${bankStatus(item)}<button type="button" data-bank-movement="${item.index}" aria-haspopup="dialog" aria-label="Abrir ficha de ${esc(item.description)}, ${esc(item.date)}">Ver ficha ${bankIcon('arrow')}</button></footer></article>`).join('')}</div>`;
}
function bankLedgerBody() {
  return `<div class="bank-ledger-toolbar"><div><span class="bank-ledger-seal">${bankIcon('bank')}</span><span><strong>Registro de movimientos</strong><small>TuQuipu · importes en soles (PEN)</small></span></div><label class="bank-record-search">${bankIcon('search')}<span class="bank-sr-only">Buscar movimiento o comprobante</span><input id="bank-record-query" type="search" placeholder="Buscar movimiento o comprobante…" value="${esc(bankReconciliationUI.query)}" autocomplete="off"></label></div><div class="bank-ledger-caption"><span id="bank-filter-label">${bankReconciliationUI.selected === 'all' ? 'Historial completo' : bankReconciliationUI.selected === 'done' ? 'Movimientos conciliados' : 'Movimientos por revisar'}</span><span id="bank-record-count" role="status" aria-live="polite">${bankVisibleMovements().length} movimientos</span></div><div id="bank-records">${bankMovementFiches()}</div><p class="bank-ledger-note">Historial de ejemplo de julio a octubre de 2026. Cada ficha conserva la referencia bancaria y el comprobante sugerido.</p>`;
}
const reconciliationPreviousPage = pages.conciliacion;
pages.conciliacion = function bankReconciliationPage() {
  const template = document.createElement('template'); template.innerHTML = reconciliationPreviousPage();
  const content = template.content.querySelector('.content');
  if (!content) return template.innerHTML;
  content.classList.add('bank-reconciliation-experience');
  const metrics = content.querySelector(':scope > .metrics');
  if (metrics) { const summary = document.createElement('div'); summary.innerHTML = bankSummaryBuildings(); metrics.replaceWith(summary.firstElementChild); }
  const filters = content.querySelector(':scope > .filters');
  if (filters) {
    const account = document.createElement('div'); account.className = 'bank-account-strip';
    account.innerHTML = `<span>${bankIcon('bank')} TuQuipu · conciliación bancaria</span><span>${bankIcon('calendar')} Julio–octubre de 2026</span><span>Moneda: PEN · Sol</span>`;
    filters.replaceWith(account);
  }
  const heading = [...content.querySelectorAll('.panel-head h2')].find(node => node.textContent.trim() === 'Movimientos bancarios');
  const section = heading?.closest('section');
  if (section) {
    const head = heading.closest('.panel-head'); heading.textContent = 'Fichas de movimientos bancarios';
    head.querySelector('small').textContent = 'Consulta el registro, corrobora el comprobante y revisa su estado.';
    section.classList.remove('panel'); section.classList.add('bank-ledger-section');
    const ledger = document.createElement('div'); ledger.className = 'bank-ledger'; ledger.innerHTML = bankLedgerBody();
    section.replaceChildren(head, ledger);
  }
  return template.innerHTML;
};
function bankRefreshRecords() {
  const records = document.getElementById('bank-records');
  if (!records) return;
  records.innerHTML = bankMovementFiches();
  document.getElementById('bank-record-count').textContent = `${bankVisibleMovements().length} movimientos`;
  document.getElementById('bank-filter-label').textContent = bankReconciliationUI.selected === 'all' ? 'Historial completo' : bankReconciliationUI.selected === 'done' ? 'Movimientos conciliados' : 'Movimientos por revisar';
  document.querySelectorAll('[data-bank-select]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.bankSelect === bankReconciliationUI.selected)));
}

const bankPreviousModal = modal;
modal = function (...args) {
  document.querySelector('#modal .modal')?.classList.remove('bank-movement-modal');
  return bankPreviousModal(...args);
};
const bankPreviousCloseModal = closeModal;
closeModal = function (...args) {
  const trigger = bankModalTrigger; bankModalTrigger = null; bankMovementContext = null;
  const result = bankPreviousCloseModal(...args);
  document.querySelector('#modal .modal')?.classList.remove('bank-movement-modal');
  if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  return result;
};
function bankOpenMovement(index, trigger) {
  if (!currentAccount || !canModule('conciliacion')) return;
  const item = bankMovements().find(movement => movement.index === index);
  if (!item) return;
  bankMovementContext = index; bankModalTrigger = trigger;
  const corroborate = item.index === 0 && item.status !== 'Conciliado' && bankCanReconcile();
  const note = ['Finanzas', 'Auditor'].includes(state.role) ? '<button type="button" class="btn" data-case="reconcile-note">Registrar observación</button>' : '';
  modal('Ficha del movimiento bancario', `<div class="bank-movement-detail"><header class="bank-detail-hero"><span class="bank-detail-emblem">${bankIcon('bank')}</span><div><span>${esc(item.date)} · ${esc(item.period)}</span><h3>${esc(item.party)}</h3><p>${esc(item.kind)}</p></div><div class="bank-detail-value"><small>IMPORTE REGISTRADO</small><strong>${esc(item.amountLabel)}</strong></div></header><div class="bank-detail-state">${bankStatus(item)}<span>${item.status === 'Conciliado' ? 'Registro conciliado en los datos de ejemplo.' : 'Corrobora la referencia contable antes de confirmar.'}</span></div><div class="bank-detail-comparison"><section><span>${bankIcon('bank')} REGISTRO BANCARIO</span><dl><div><dt>Movimiento</dt><dd>${esc(item.description)}</dd></div><div><dt>Fecha de registro</dt><dd>${esc(item.date)} · 2026</dd></div><div><dt>Importe</dt><dd>${esc(item.amountLabel)}</dd></div></dl></section><section><span>${bankIcon('file')} REFERENCIA CONTABLE</span><dl><div><dt>Documento sugerido</dt><dd>${esc(item.document)}</dd></div><div><dt>Corroboración</dt><dd>${item.status === 'Conciliado' ? 'Conciliado' : item.index === 0 ? 'Coincidencia sugerida' : 'Por verificar'}</dd></div><div><dt>Diferencia</dt><dd>${item.index === 0 ? 'S/ 0,00 · coincidencia de ejemplo' : item.status === 'Conciliado' ? 'No detallada en el registro' : 'Pendiente de verificación'}</dd></div></dl></section></div><footer class="bank-detail-footer"><p>Datos ficticios para la consulta y conciliación del prototipo.</p><div class="modal-actions"><button type="button" class="btn" data-resource="cancel">Cerrar</button>${note}${corroborate ? '<button type="button" class="btn primary" data-action="confirm-reconcile">Corroborar coincidencia</button>' : ''}</div></footer></div>`);
  document.querySelector('#modal .modal').classList.add('bank-movement-modal');
}
const bankPreviousCaseForm = caseForm;
caseForm = function (kind, id) {
  bankPreviousCaseForm(kind, id);
  if (kind === 'reconcile-note' && state.page === 'conciliacion') {
    const movement = bankMovementContext === null ? null : bankMovements()[bankMovementContext];
    const period = document.getElementById('case-period');
    if (period) period.value = movement?.period || tuquipu.period;
  }
};
document.addEventListener('input', event => {
  if (event.target.id !== 'bank-record-query') return;
  bankReconciliationUI.query = event.target.value; bankRefreshRecords();
});
document.addEventListener('click', event => {
  if (event.target.closest('#close-modal') && bankModalTrigger) { closeModal(); return; }
  const target = event.target.closest('[data-bank-select],[data-bank-movement],[data-bank-reset]');
  if (!target || !currentAccount || !canModule('conciliacion')) return;
  event.preventDefault();
  if (target.hasAttribute('data-bank-movement')) { bankOpenMovement(Number(target.dataset.bankMovement), target); return; }
  if (target.hasAttribute('data-bank-reset')) {
    bankReconciliationUI.selected = 'all'; bankReconciliationUI.query = '';
    document.getElementById('bank-record-query').value = '';
  } else bankReconciliationUI.selected = target.dataset.bankSelect;
  bankRefreshRecords();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Tab' || document.getElementById('modal').hidden || !document.querySelector('.bank-movement-modal')) return;
  const controls = [...document.querySelectorAll('#modal button:not(:disabled),#modal input:not(:disabled),#modal select:not(:disabled),#modal textarea:not(:disabled),#modal a[href]')];
  if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1)?.focus(); }
  else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0]?.focus(); }
});
if (currentAccount) render();
