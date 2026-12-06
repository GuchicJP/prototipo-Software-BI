// Selección hexagonal de las reglas existentes. Los registros siguen siendo locales.
const automationExplorer = { query: '', channel: 'all' };
let automationDetailTrigger = null;

function automationIcon(name) {
  const paths = {
    finance: '<rect x="3" y="6" width="18" height="14" rx="3"/><path d="M3 10h18m-6 5h3M7 6V4h10v2"/>',
    purchases: '<path d="M3 7h18v14H3zM3 7l3-4h12l3 4M9 7v5h6V7"/>',
    supplier: '<path d="M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7zM8 12l3 3 5-6"/>',
    production: '<path d="M3 21V10l6 4V8l6 4V3h4l2 18zM7 17h1m4 0h1m4 0h1"/>',
    delivery: '<path d="M3 5h12v12H3zM15 9h4l3 4v4h-7"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
    imports: '<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 6h14M5 18h14"/>',
    people: '<circle cx="9" cy="7" r="3"/><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 4a3 3 0 0 1 0 6m2 4a5 5 0 0 1 3 5v2"/>',
    campaign: '<path d="m3 10 15-5v14L3 14zM18 10l3-1v6l-3-1M6 15l1 6h4l-2-5"/>',
    sales: '<path d="M3 3v18h18M7 15l4-5 4 2 6-7m-5 0h5v5"/>',
    documents: '<path d="M5 3h10l4 4v14H5zM14 3v5h5M8 12h8m-8 4h5"/>',
    rule: '<path d="M4 5h16M4 12h16M4 19h16"/><circle cx="8" cy="5" r="2"/><circle cx="16" cy="12" r="2"/><circle cx="10" cy="19" r="2"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 6 9 7 9-7"/>',
    notification: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 7 3 9H3c0-2 3-2 3-9m4 13h4"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    cursor: '<path d="m5 3 15 10-8 1-4 7z"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.rule}</svg>`;
}
function automationNormalize(value) {
  return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}
function automationCategory(rule) {
  const name = automationNormalize(rule[0]);
  return [
    [/liquidez|saldo|financ|presupuesto/, 'finance', 'Finanzas'],
    [/compra|recepcion/, 'purchases', 'Compras'],
    [/proveedor|homolog/, 'supplier', 'Proveedores'],
    [/merma|produccion/, 'production', 'Producción'],
    [/despacho|pedido|entrega/, 'delivery', 'Despachos'],
    [/importacion|aduana/, 'imports', 'Importaciones'],
    [/ausencia|planta|personal/, 'people', 'Personas'],
    [/campana|conversion|publicidad/, 'campaign', 'Publicidad'],
    [/venta|ingreso/, 'sales', 'Ventas'],
    [/guia|documento/, 'documents', 'Documentos']
  ].find(([pattern]) => pattern.test(name))?.slice(1) || ['rule', 'Regla personalizada'];
}
function automationCanEdit() {
  const profile = profiles[state.role];
  return !!currentAccount && canModule('automatizaciones') && !!profile && (profile.edit.includes('*') || profile.edit.includes('automatizaciones'));
}
function automationIsActive(rule) { return rule[4] === 'Activa'; }
function automationHexFrame() {
  return '<svg class="automation-hex-frame" viewBox="0 0 200 174" preserveAspectRatio="none" aria-hidden="true"><polygon class="automation-hex-shell" points="50,3 150,3 197,87 150,171 50,171 3,87"/><polygon class="automation-hex-inner" points="54,12 146,12 187,87 146,162 54,162 13,87"/><path class="automation-hex-trim" d="M54 17h92M182 87l-39 70H57L18 87"/><path class="automation-hex-glint" d="M50 3h100M197 87l-17 30M3 87l17-30M50 171h100"/></svg>';
}
function automationResultsLabel(count) {
  return count === 0 ? 'Sin reglas visibles' : count === demo.automations.length ? 'Todas las reglas' : 'Resultados filtrados';
}
function automationTile(rule, index) {
  const [icon, category] = automationCategory(rule);
  return `<button type="button" class="automation-tile" data-automation-rule="${index}" aria-label="${esc(rule[0])}. ${esc(rule[4])}. Ver detalle" aria-haspopup="dialog" aria-expanded="false" aria-controls="automation-detail-dialog">${automationHexFrame()}<span class="automation-tile-status ${automationIsActive(rule) ? 'is-active' : ''}" aria-hidden="true"></span><span class="automation-tile-icon">${automationIcon(icon)}</span><span class="automation-tile-category">${esc(category)}</span><span class="automation-tile-reveal"><strong>${esc(rule[0])}</strong><span>Ver detalle ${automationIcon('arrow')}</span></span></button>`;
}
function automationVisibleRules() {
  const query = automationNormalize(automationExplorer.query.trim());
  return demo.automations.map((rule, index) => ({ rule, index })).filter(({ rule }) =>
    (automationExplorer.channel === 'all' || rule[2] === automationExplorer.channel) &&
    (!query || automationNormalize([...rule, automationCategory(rule)[1]].join(' ')).includes(query)));
}
function automationRenderGrid() {
  const grid = document.getElementById('automation-grid');
  if (!grid) return;
  const visible = automationVisibleRules();
  grid.innerHTML = visible.map(({ rule, index }) => automationTile(rule, index)).join('');
  const empty = document.querySelector('.automation-empty');
  empty.hidden = visible.length > 0;
  grid.hidden = !visible.length;
  document.getElementById('automation-results').textContent = automationResultsLabel(visible.length);
  document.querySelectorAll('[data-automation-channel]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.automationChannel === automationExplorer.channel)));
}
pages.automatizaciones = function automationExplorerPage() {
  return shell(header('CONTROL DE PROCESOS', 'Automatizaciones', 'Selecciona una regla y descubre cómo funciona.', automationCanEdit() ? button('+ Nueva regla', 'automation-flow', 'primary') : '') + `<section class="automation-workspace" aria-label="Explorador de automatizaciones"><header class="automation-board-header"><div><span class="automation-overline">TU QUIPU / PROCESOS CONECTADOS</span><h2>Una regla.<br><em>Un proceso bajo control.</em></h2><p>Explora tus automatizaciones, una por una.</p></div><div class="automation-board-emblem" aria-hidden="true">${automationHexFrame()}${automationIcon('rule')}</div></header><div class="automation-controls"><div class="automation-channel-filters" role="group" aria-label="Filtrar por canal"><button type="button" data-automation-channel="all" aria-pressed="${automationExplorer.channel === 'all'}">Todas</button><button type="button" data-automation-channel="Correo" aria-pressed="${automationExplorer.channel === 'Correo'}">${automationIcon('mail')} Correo</button><button type="button" data-automation-channel="Notificación interna" aria-pressed="${automationExplorer.channel === 'Notificación interna'}">${automationIcon('notification')} Internas</button></div><label class="automation-search">${automationIcon('search')}<span class="automation-sr-only">Buscar automatización</span><input type="search" id="automation-search" placeholder="Buscar una regla…" value="${esc(automationExplorer.query)}" autocomplete="off"></label></div><div class="automation-selection"><div class="automation-grid" id="automation-grid" aria-label="Reglas configuradas">${automationVisibleRules().map(({ rule, index }) => automationTile(rule, index)).join('')}</div><div class="automation-empty" ${automationVisibleRules().length ? 'hidden' : ''}>${automationIcon('search')}<h3>No hay reglas para esta búsqueda</h3><p>Prueba con otro nombre o vuelve a mostrar todas.</p><button type="button" data-automation-reset>Mostrar todas las reglas</button></div></div><footer class="automation-board-footer"><span class="automation-pointer-hint">${automationIcon('cursor')} Pasa el mouse para ver el nombre. Haz clic para explorar.</span><span class="automation-touch-hint">Toca una regla para ver sus detalles.</span><span id="automation-results" role="status" aria-live="polite">${automationResultsLabel(automationVisibleRules().length)}</span></footer></section>`);
};

function closeAutomationDetail() { document.getElementById('automation-detail-dialog')?.close(); }
function openAutomationDetail(index, trigger) {
  if (!currentAccount || !canModule('automatizaciones') || state.page !== 'automatizaciones') return;
  const rule = demo.automations[index];
  if (!rule) return;
  closeAutomationDetail();
  automationDetailTrigger = trigger;
  trigger.setAttribute('aria-expanded', 'true');
  const [icon, category] = automationCategory(rule);
  const dialog = document.createElement('dialog');
  dialog.id = 'automation-detail-dialog';
  dialog.className = 'automation-detail-dialog';
  dialog.setAttribute('aria-labelledby', 'automation-detail-title');
  dialog.setAttribute('aria-describedby', 'automation-detail-description');
  dialog.innerHTML = `<div class="automation-detail-shell"><header class="automation-detail-top"><span>AUTOMATIZACIÓN / ${esc(category.toUpperCase())}</span><button type="button" data-automation-close aria-label="Cerrar detalle">${automationIcon('close')}</button></header><div class="automation-detail-body"><span class="automation-detail-symbol">${automationIcon(icon)}</span><span class="automation-detail-status ${automationIsActive(rule) ? 'is-active' : ''}">${automationIcon(automationIsActive(rule) ? 'check' : 'clock')} ${esc(rule[4])}</span><h2 id="automation-detail-title">${esc(rule[0])}</h2><p id="automation-detail-description">Así está configurada esta automatización.</p><div class="automation-detail-condition"><span>CONDICIÓN DE LA REGLA</span><strong>${esc(rule[1])}</strong></div><h3>Cómo funciona</h3><ol class="automation-detail-steps"><li><span>${automationIcon('clock')}</span><div><small>REVISAR</small><strong>Frecuencia ${esc(rule[3].toLowerCase())}</strong></div></li><li><span>${automationIcon('rule')}</span><div><small>COMPROBAR</small><strong>${esc(rule[1])}</strong></div></li><li><span>${automationIcon(rule[2] === 'Correo' ? 'mail' : 'notification')}</span><div><small>AVISAR</small><strong>${esc(rule[2])}</strong></div></li></ol><dl class="automation-detail-meta"><div><dt>Canal de aviso</dt><dd>${esc(rule[2])}</dd></div><div><dt>Frecuencia</dt><dd>${esc(rule[3])}</dd></div><div><dt>Destinatario</dt><dd>${esc(rule[5] || 'Sin destinatario definido')}</dd></div></dl><p class="automation-detail-note">Configuración de ejemplo del prototipo. No se ejecutan procesos ni se envían avisos reales.</p></div><footer class="automation-detail-footer"><button type="button" data-automation-close>Volver a las reglas ${automationIcon('arrow')}</button></footer></div>`;
  dialog.addEventListener('click', event => {
    if (event.target.closest('[data-automation-close]')) { dialog.close(); return; }
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key !== 'Tab') return;
    const controls = [...dialog.querySelectorAll('button:not(:disabled),a[href],input:not(:disabled),select:not(:disabled),textarea:not(:disabled),[tabindex="0"]')];
    if (event.shiftKey && document.activeElement === controls[0]) {
      event.preventDefault(); controls.at(-1)?.focus();
    } else if (!event.shiftKey && document.activeElement === controls.at(-1)) {
      event.preventDefault(); controls[0]?.focus();
    }
  });
  dialog.addEventListener('close', () => {
    trigger.setAttribute('aria-expanded', 'false');
    dialog.remove();
    if (trigger.isConnected) trigger.focus({ preventScroll: true });
    if (automationDetailTrigger === trigger) automationDetailTrigger = null;
  }, { once: true });
  document.body.append(dialog);
  dialog.showModal();
}

document.addEventListener('input', event => {
  if (event.target.id !== 'automation-search') return;
  automationExplorer.query = event.target.value;
  automationRenderGrid();
});
document.addEventListener('click', event => {
  const target = event.target.closest('[data-automation-rule],[data-automation-channel],[data-automation-reset]');
  if (!target) return;
  event.preventDefault();
  if (!currentAccount || !canModule('automatizaciones')) return;
  if (target.hasAttribute('data-automation-rule')) { openAutomationDetail(Number(target.dataset.automationRule), target); return; }
  if (target.hasAttribute('data-automation-reset')) {
    automationExplorer.query = ''; automationExplorer.channel = 'all';
    document.getElementById('automation-search').value = '';
  } else automationExplorer.channel = target.dataset.automationChannel;
  automationRenderGrid();
});
// Conservar el destinatario del formulario existente para poder verlo en el detalle.
document.addEventListener('submit', event => {
  if (event.target.id !== 'flow-automation') return;
  event.preventDefault(); event.stopImmediatePropagation();
  if (!automationCanEdit()) { notify('Tu perfil no puede crear automatizaciones'); return; }
  const value = id => document.getElementById(id)?.value.trim() || '';
  const name = value('auto-name'), condition = value('auto-condition');
  if (!name || !condition) { notify('Completa el nombre y la condición de la regla'); return; }
  demo.automations.push([name, condition, value('auto-channel'), value('auto-frequency'), 'Activa', value('auto-recipient')]);
  demo.history.unshift(['Esta sesión', currentAccount.name, 'Automatización · ' + name, '—', 'Creada']);
  automationExplorer.query = ''; automationExplorer.channel = 'all';
  closeModal(); render(); notify('Regla de ejemplo guardada durante esta sesión');
}, true);
const renderBeforeAutomationExplorer = render;
render = function () {
  if (!currentAccount || state.page !== 'automatizaciones' || !canModule('automatizaciones')) closeAutomationDetail();
  renderBeforeAutomationExplorer();
};
const loginBeforeAutomationExplorer = showLogin;
showLogin = function (...args) { closeAutomationDetail(); return loginBeforeAutomationExplorer(...args); };
if (currentAccount) render();
