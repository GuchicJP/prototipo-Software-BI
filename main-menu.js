// El inicio es común a todos los perfiles; cada acceso respeta su matriz de permisos.
sections.unshift(['inicio', '◈', 'Inicio']);
Object.values(profiles).forEach(profile => profile.access.unshift('inicio'));
navIcons.inicio = '<path d="m12 3 9 8-9 9-9-9z"/><path d="M8 11h8M12 7v8"/>';

const mainMenuOrder = [
  'dashboards', 'constructor', 'kpis', 'reportes', 'contabilidad',
  'conciliacion', 'integraciones', 'tareas', 'automatizaciones', 'asistente',
  'usuarios', 'auditoria', 'configuracion', 'planes', 'aceptacion'
];
// Los PNG se sirven desde el proyecto para que el menú funcione sin conexión.
// La atribución de cada autor se muestra en el panel de créditos.
const mainMenuIconCredits = {
  dashboards: ["Graphix's Art", 'https://www.flaticon.com/free-icon/dashboard_8575933'],
  constructor: ['xnimrodx', 'https://www.flaticon.com/free-icon/control-panel_10583033'],
  kpis: ['Uniconlabs', 'https://www.flaticon.com/free-icon/kpi_10074985'],
  reportes: ['justicon', 'https://www.flaticon.es/icono-gratis/reporte_1317755'],
  contabilidad: ['Iconic Panda', 'https://www.flaticon.com/free-icon/accounting_12002856'],
  conciliacion: ['kliwir art', 'https://www.flaticon.es/icono-gratis/transferencia-bancaria_10704213'],
  integraciones: ['Uniconlabs', 'https://www.flaticon.com/free-icon/data-integration_8921019'],
  tareas: ['Talha Dogar', 'https://www.flaticon.com/free-icon/tasks_8649234'],
  automatizaciones: ['judanna', 'https://www.flaticon.com/free-icon/automation_15674912'],
  asistente: ['Assia Benkerroum', 'https://www.flaticon.com/free-icon/assistant_8489084'],
  usuarios: ['Uniconlabs', 'https://www.flaticon.com/free-icon/team-management_6713243'],
  auditoria: ['Maan Icons', 'https://www.flaticon.com/free-icon/audit_9300374'],
  configuracion: ['Anggara', 'https://www.flaticon.com/free-icon/settings_8455383'],
  planes: ['afif fudin', 'https://www.flaticon.com/free-icon/subscription_11693519'],
  aceptacion: ['Anggara', 'https://www.flaticon.com/free-icon/approval_10020619']
};
function mainMenuIcon(id) {
  if (mainMenuIconCredits[id]) return `<span class="main-menu-icon-art" data-icon="${esc(id)}" aria-hidden="true"></span><img src="assets/flaticon/${esc(id)}.png" alt="" width="48" height="48" loading="lazy">`;
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${navIcons[id] || navIcons.inicio}</svg>`;
}
function mainMenuButton(id, index, total) {
  const label = sections.find(section => section[0] === id)?.[2] || id;
  const angle = -Math.PI / 2 + index * Math.PI * 2 / total;
  const x = (50 + Math.cos(angle) * 40).toFixed(2);
  const y = (50 + Math.sin(angle) * 40).toFixed(2);
  return `<button type="button" class="main-menu-orbit-link" data-nav="${esc(id)}" style="--orbit-x:${x}%;--orbit-y:${y}%;--orbit-order:${index}">
    <span class="main-menu-icon">${mainMenuIcon(id)}</span>
    <span class="main-menu-link-text"><strong>${esc(label)}</strong></span>
  </button>`;
}
pages.inicio = function mainMenuPage() {
  const access = profiles[state.role]?.access || [];
  const visible = mainMenuOrder.filter(id => access.includes(id));
  return shell(`<div class="main-menu-page">
    <div class="main-menu-stage${visible.length > 8 ? ' main-menu-stage-dense' : ''}" role="navigation" aria-label="Accesos a módulos">
      <div class="main-menu-ring" aria-hidden="true"></div>
      <div class="main-menu-utilities"><button type="button" data-menu-credits aria-label="Créditos de iconos" aria-haspopup="dialog" aria-controls="main-menu-detail" title="Créditos de iconos"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/></svg></button><button type="button" data-menu-profile aria-label="Mi perfil" title="Mi perfil">${mainMenuIcon('perfil')}</button><button type="button" data-menu-logout aria-label="Cerrar sesión" title="Cerrar sesión"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5"/><path d="M13 8l4 4-4 4M8 12h9"/></svg></button></div>
      <div class="main-menu-center"><img src="assets/tu-quipu-logo.svg" alt="Tu Quipu"></div>
      ${visible.map((id, index) => mainMenuButton(id, index, visible.length)).join('')}
    </div>
    <div class="main-menu-detail-backdrop" id="main-menu-detail" hidden></div>
  </div>`);
};

let mainMenuLastTrigger = null;
function openMainMenuCredits(trigger) {
  const root = document.getElementById('main-menu-detail');
  if (!root) return;
  mainMenuLastTrigger = trigger;
  trigger.setAttribute('aria-expanded', 'true');
  root.innerHTML = `<section class="main-menu-detail main-menu-credits" role="dialog" aria-modal="true" aria-labelledby="main-menu-detail-title" aria-describedby="main-menu-detail-description">
    <button type="button" class="main-menu-detail-close" data-menu-detail-close aria-label="Cerrar créditos">×</button>
    <span class="main-menu-detail-kicker">RECURSOS VISUALES</span>
    <h2 id="main-menu-detail-title">Créditos de iconos</h2>
    <p id="main-menu-detail-description">Iconos de <a href="https://www.flaticon.com/" target="_blank" rel="noopener noreferrer">Flaticon</a>. Gracias a sus autores:</p>
    <ul class="main-menu-credit-list">${mainMenuOrder.map(id => {
      const label = sections.find(section => section[0] === id)?.[2] || id;
      const [author, source] = mainMenuIconCredits[id];
      return `<li><span>${mainMenuIcon(id)} ${esc(label)}</span><a href="${source}" target="_blank" rel="noopener noreferrer">${esc(author)} <span aria-hidden="true">↗</span></a></li>`;
    }).join('')}</ul>
    <div class="main-menu-detail-actions"><button type="button" data-menu-detail-close>Volver al menú</button></div>
  </section>`;
  root.hidden = false;
  root.querySelector('[data-menu-detail-close]')?.focus();
}
function closeMainMenuDetail() {
  const root = document.getElementById('main-menu-detail');
  if (!root || root.hidden) return;
  root.hidden = true;
  mainMenuLastTrigger?.setAttribute('aria-expanded', 'false');
  mainMenuLastTrigger?.focus();
  mainMenuLastTrigger = null;
}
document.addEventListener('click', event => {
  if (event.target.closest('[data-menu-detail-close]') || event.target.id === 'main-menu-detail') { closeMainMenuDetail(); return; }
  const credits = event.target.closest('[data-menu-credits]');
  if (credits) { openMainMenuCredits(credits); return; }
  if (event.target.closest('[data-menu-profile]')) openOwnProfile();
  if (event.target.closest('[data-menu-logout]')) showLogin('Sesión de ejemplo finalizada.');
});
document.addEventListener('keydown', event => {
  const root = document.getElementById('main-menu-detail');
  if (!root || root.hidden) return;
  if (event.key === 'Escape') { closeMainMenuDetail(); return; }
  if (event.key !== 'Tab') return;
  const focusable = [...root.querySelectorAll('button, a[href]')];
  if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable.at(-1)?.focus(); }
  else if (!event.shiftKey && document.activeElement === focusable.at(-1)) { event.preventDefault(); focusable[0]?.focus(); }
});

// El acceso lateral a los módulos usa el mismo recurso que el menú principal.
const renderBeforeMenuIcons = render;
render = function () {
  renderBeforeMenuIcons();
  document.querySelectorAll('#navigation [data-nav]').forEach(button => {
    const id = button.dataset.nav;
    const icon = button.querySelector('.ico');
    if (icon && mainMenuIconCredits[id]) icon.innerHTML = mainMenuIcon(id);
  });
};
