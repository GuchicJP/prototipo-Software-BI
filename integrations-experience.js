// Representaciones visuales de las fuentes, responsabilidades y lotes existentes.
function integrationIcon(name) {
  const paths = {
    file: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h5"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    review: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10l2 2 4-4"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    source: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
    layers: '<path d="m12 3 10 6-10 6L2 9zM2 13l10 6 10-6M2 17l10 6 10-6"/>',
    person: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    warning: '<path d="m12 3 10 18H2zM12 9v5m0 3v1"/>',
    expand: '<path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.file}</svg>`;
}
function integrationSourceState(source) {
  const value = String(source[2] || '').toLowerCase();
  if (value === 'conectado') return { kind: 'connected', label: 'Conectado', hint: 'Enchufe conectado', icon: 'check' };
  if (value === 'error') return { kind: 'error', label: 'Error de conexión', hint: 'Enchufe separado', icon: 'warning' };
  return { kind: 'review', label: source[2] || 'Sin conexión', hint: 'Conexión por verificar', icon: 'warning' };
}
function integrationPlug() {
  return '<svg class="integration-plug" viewBox="0 0 100 72" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><g class="integration-socket"><path class="integration-plug-cable" d="M75 36h22"/><rect class="integration-plug-fill" x="51" y="18" width="25" height="36" rx="7"/><path d="M57 29v4m0 6v4"/></g><g class="integration-plug-piece"><path class="integration-plug-cable" d="M3 36h22"/><path d="M44 29h10m-10 14h10"/><rect class="integration-plug-fill" x="24" y="22" width="21" height="28" rx="6"/><path d="M29 29v14m5-14v14"/></g></svg>';
}
function integrationSourceCards() {
  return `<div class="integration-source-grid">${demo.sources.map((source, index) => {
    const connection = integrationSourceState(source);
    const name = source[0].split(' · ')[0];
    return `<button type="button" class="integration-source-card is-${connection.kind}" data-integration-source="${index}" aria-label="${esc(source[0])}. ${esc(connection.label)}. Ver información"><span class="integration-plug-wrap" title="${connection.hint}">${integrationPlug()}</span><span class="integration-source-info"><strong>${esc(name)}</strong><small>${esc(source[1])}${source[0].includes('TuQuipu') ? ' · TuQuipu' : ''}</small><span class="integration-source-state">${integrationIcon(connection.icon)} ${esc(connection.label)}</span></span><span class="integration-source-arrow">${integrationIcon('arrow')}</span></button>`;
  }).join('')}</div>`;
}
function integrationPostits() {
  return `<div class="integration-postits"><article class="integration-postit note-import"><span class="integration-note-tape" aria-hidden="true"></span><span class="integration-note-role">${integrationIcon('person')} FINANZAS</span><h3>Importar y validar</h3><p>Revisa el origen, el periodo y la consistencia financiera del lote.</p><span class="integration-note-footer">${integrationIcon('file')} El punto de partida</span></article><article class="integration-postit note-approve"><span class="integration-note-tape" aria-hidden="true"></span><span class="integration-note-role">${integrationIcon('person')} FINANZAS</span><h3>Aprobar o devolver</h3><p>Aprueba el lote o devuelve una observación para que se corrija.</p><span class="integration-note-footer">${integrationIcon('check')} Antes de procesar</span></article><article class="integration-postit note-quality"><span class="integration-note-tape" aria-hidden="true"></span><span class="integration-note-role">${integrationIcon('person')} ANALISTA</span><h3>Revisar calidad</h3><p>Con la aprobación de Finanzas, revisa la estructura y la calidad técnica.</p><span class="integration-note-footer">${integrationIcon('review')} Listo para el análisis</span></article></div>`;
}
function integrationLotKind(lot) {
  return lot.status === 'Procesado' ? 'complete' : lot.status === 'Devuelto' ? 'returned' : lot.status === 'Aprobado para procesamiento' ? 'approved' : 'pending';
}
function integrationLotStatus(lot) {
  return `<span class="integration-lot-status is-${integrationLotKind(lot)}">${integrationIcon(lot.status === 'Procesado' ? 'check' : lot.status === 'Devuelto' ? 'warning' : 'clock')}${esc(lot.status)}</span>`;
}
function integrationLotFrame() {
  return '<svg class="integration-lot-frame" viewBox="0 0 240 240" preserveAspectRatio="none" aria-hidden="true"><path class="integration-lot-outline" d="M2 2H210L238 30V238H30L2 210Z"/><path class="integration-lot-inset" d="M9 9H207L231 33V231H33L9 207Z"/><path class="integration-lot-fold" d="M210 2V30H238M2 210H30V238"/></svg>';
}
function integrationFilename(value) {
  return esc(value).replace(/([_./-])/g, '$1<wbr>');
}
function integrationLotCards() {
  if (!lots.length) return '<div class="integration-lot-empty">Todavía no hay lotes importados.</div>';
  return `<div class="integration-lot-grid">${lots.map(lot => `<button type="button" class="integration-lot-card" data-lot="${lot.id}" aria-haspopup="dialog" aria-label="Abrir lote ${esc(lot.file)}. ${esc(lot.status)}">${integrationLotFrame()}<span class="integration-lot-card-top">${integrationIcon('file')}<span>${esc(lot.category)}</span></span><strong class="integration-lot-filename">${integrationFilename(lot.file)}</strong><span class="integration-lot-source">${esc(lot.source)}</span><span class="integration-lot-period">${esc(lot.period)}</span>${integrationLotStatus(lot)}<span class="integration-lot-card-bottom">Abrir lote ${integrationIcon('expand')}</span></button>`).join('')}</div>`;
}
function integrationReplacePanel(content, title, className, markup, subtitle) {
  const heading = [...content.querySelectorAll('.panel-head h2')].find(node => node.textContent.trim() === title);
  const section = heading?.closest('section');
  if (!section) return;
  const head = heading.closest('.panel-head');
  if (subtitle) head.querySelector('small').textContent = subtitle;
  section.classList.remove('panel');
  section.classList.add('integration-section', className);
  const body = document.createElement('div'); body.className = 'integration-section-body'; body.innerHTML = markup;
  section.replaceChildren(head, body);
}
const integrationPreviousPage = pages.integraciones;
pages.integraciones = function integrationExperiencePage() {
  const template = document.createElement('template'); template.innerHTML = integrationPreviousPage();
  const content = template.content.querySelector('.content');
  if (!content) return template.innerHTML;
  content.classList.add('integration-experience');
  const connected = demo.sources.filter(source => integrationSourceState(source).kind === 'connected').length;
  const pending = lots.filter(lot => ['Pendiente de aprobación', 'Devuelto'].includes(lot.status)).length;
  const processed = lots.filter(lot => lot.status === 'Procesado').length;
  const metrics = content.querySelector(':scope > .metrics');
  if (metrics) {
    const overview = document.createElement('div'); overview.className = 'integration-overview';
    overview.innerHTML = [[connected + ' / ' + demo.sources.length, 'Fuentes conectadas', 'source'], [lots.length, 'Lotes financieros', 'layers'], [pending, 'Por revisar en Finanzas', 'review'], [processed, 'Lotes procesados', 'check']].map(([value, label, icon]) => `<article><span class="integration-overview-icon">${integrationIcon(icon)}</span><div><strong>${esc(String(value))}</strong><span>${label}</span></div></article>`).join('');
    metrics.replaceWith(overview);
  }
  integrationReplacePanel(content, 'Fuentes conectadas', 'integration-sources', integrationSourceCards(), 'Un enchufe unido indica conexión; separado, una conexión por verificar.');
  integrationReplacePanel(content, 'Flujo de responsabilidad', 'integration-workflow', integrationPostits(), 'Cada equipo tiene su momento en el recorrido del lote.');
  integrationReplacePanel(content, 'Lotes financieros', 'integration-lots', integrationLotCards(), 'Abre una tarjeta para ver la información, el historial y las acciones del lote.');
  return template.innerHTML;
};

let integrationModalTrigger = null;
const integrationPreviousModal = modal;
modal = function (...args) {
  document.querySelector('#modal .modal')?.classList.remove('integration-lot-modal');
  return integrationPreviousModal(...args);
};
const integrationPreviousCloseModal = closeModal;
closeModal = function (...args) {
  const trigger = integrationModalTrigger; integrationModalTrigger = null;
  const result = integrationPreviousCloseModal(...args);
  document.querySelector('#modal .modal')?.classList.remove('integration-lot-modal');
  if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  return result;
};
lotDetails = function (id) {
  const lot = lots.find(item => item.id === id);
  if (!currentAccount || !lot || !canModule('integraciones')) { notify('Lote no disponible'); return; }
  integrationModalTrigger = document.querySelector(`[data-lot="${id}"]`);
  const actions = [['return', 'Devolver con observación'], ['approve', 'Aprobar lote'], ['resubmit', 'Reenviar a revisión'], ['quality-return', 'Devolver a Finanzas'], ['process', 'Revisar y procesar calidad']]
    .filter(([kind]) => allowedLotAction(kind, lot))
    .map(([kind, label]) => `<button type="button" class="btn ${['approve', 'resubmit', 'process'].includes(kind) ? 'primary' : ''}" data-lot-action="${kind}" data-id="${lot.id}">${label}</button>`).join('');
  const next = lot.status === 'Pendiente de aprobación' ? 'Finanzas revisa el origen, el periodo y la consistencia antes de aprobar.' : lot.status === 'Devuelto' ? 'Finanzas revisa la observación y reenvía el lote a revisión.' : lot.status === 'Aprobado para procesamiento' ? 'El Analista ya puede revisar la estructura y procesar la calidad.' : 'El lote completó la revisión técnica de ejemplo.';
  modal('Detalle del lote financiero', `<div class="integration-lot-expanded"><div class="integration-lot-hero"><span class="integration-lot-hero-icon">${integrationIcon('file')}</span><div><span class="integration-detail-kicker">${esc(lot.category)} · ${esc(lot.period)}</span><h3>${integrationFilename(lot.file)}</h3>${integrationLotStatus(lot)}</div></div><div class="integration-lot-detail-grid"><section class="integration-lot-reading"><h4>Información del lote</h4><dl class="integration-lot-facts"><div><dt>Fuente de origen</dt><dd>${esc(lot.source)}</dd></div><div><dt>Periodo</dt><dd>${esc(lot.period)}</dd></div><div><dt>Tipo de datos</dt><dd>${esc(lot.category)}</dd></div><div><dt>Estado actual</dt><dd>${esc(lot.status)}</dd></div></dl><div class="integration-lot-next"><span>${integrationIcon('arrow')} SIGUIENTE PASO</span><p>${next}</p></div></section><section class="integration-lot-trace"><h4>Historial del lote</h4><div class="lot-history">${lotEvents(lot) || '<p>No hay eventos registrados.</p>'}</div></section></div><div class="integration-lot-detail-footer"><p>Datos de ejemplo · cambios locales durante la sesión.</p><div class="modal-actions"><button type="button" class="btn" data-resource="cancel">Cerrar</button>${actions}</div></div></div>`);
  document.querySelector('#modal .modal').classList.add('integration-lot-modal');
};
document.addEventListener('click', event => {
  if (event.target.closest('#close-modal') && integrationModalTrigger) { closeModal(); return; }
  const target = event.target.closest('[data-integration-source]');
  if (!target || !currentAccount || !canModule('integraciones')) return;
  const source = demo.sources[Number(target.dataset.integrationSource)];
  if (!source) return;
  const connection = integrationSourceState(source);
  integrationModalTrigger = target;
  modal('Información de la fuente', `<div class="integration-source-detail is-${connection.kind}"><span class="integration-plug-wrap">${integrationPlug()}</span><h3>${esc(source[0])}</h3><span class="integration-source-state">${integrationIcon(connection.icon)} ${esc(connection.label)}</span><dl class="integration-lot-facts"><div><dt>Tipo de fuente</dt><dd>${esc(source[1])}</dd></div><div><dt>Estado registrado</dt><dd>${esc(source[2] || 'Sin conexión')}</dd></div></dl><p>El símbolo refleja el estado de ejemplo registrado. Las pruebas y sincronizaciones se gestionan en Actividad de integraciones, según tu perfil.</p></div><div class="modal-actions"><button type="button" class="btn primary" data-resource="cancel">Cerrar</button></div>`);
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Tab' || document.getElementById('modal').hidden || !document.querySelector('.integration-lot-modal')) return;
  const controls = [...document.querySelectorAll('#modal button:not(:disabled),#modal input:not(:disabled),#modal select:not(:disabled),#modal textarea:not(:disabled),#modal a[href]')];
  if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1)?.focus(); }
  else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0]?.focus(); }
});
if (currentAccount) render();
