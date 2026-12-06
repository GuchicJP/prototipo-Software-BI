// Selector radial de los módulos autorizados para el perfil activo.
const navWheelRoot = document.createElement('div');
navWheelRoot.id = 'nav-wheel';
navWheelRoot.hidden = true;
document.body.appendChild(navWheelRoot);

const navWheelTopbar = document.querySelector('.topbar');
navWheelTopbar?.insertAdjacentHTML('afterbegin', '<button type="button" class="nav-wheel-brand" data-nav="inicio" aria-label="Volver al inicio" title="Volver al inicio"><img src="assets/tu-quipu-logo.svg" alt=""></button>');

let navWheelIds = [];
let navWheelSelected = 'inicio';

function navWheelLabel(id) {
  return sections.find(section => section[0] === id)?.[2] || id;
}
function navWheelVisibleIds() {
  const access = profiles[state.role]?.access || [];
  return ['inicio', ...mainMenuOrder, 'perfil'].filter(id => access.includes(id));
}
function navWheelNodes(ids) {
  return ids.map((id, index) => {
    const angle = -Math.PI / 2 + index * 2 * Math.PI / ids.length;
    const x = (50 + Math.cos(angle) * 42).toFixed(2);
    const y = (50 + Math.sin(angle) * 42).toFixed(2);
    const label = navWheelLabel(id);
    return `<button type="button" class="nav-wheel-node" data-wheel-select="${esc(id)}" data-label="${esc(label)}" aria-label="${esc(label)}" aria-pressed="${id === navWheelSelected}" data-current="${id === state.page}" style="--wheel-x:${x}%;--wheel-y:${y}%;--node-color:var(--chart-series-${index % 10 + 1},var(--ui-accent,#277da1))">${mainMenuIcon(id)}</button>`;
  }).join('');
}
function syncNavigationWheel() {
  if (!currentAccount || state.page === 'inicio') {
    navWheelRoot.hidden = true;
    return;
  }
  navWheelIds = navWheelVisibleIds();
  navWheelSelected = navWheelIds.includes(state.page) ? state.page : navWheelIds[0];
  navWheelRoot.dataset.open = 'false';
  navWheelRoot.innerHTML = `<button type="button" class="nav-wheel-trigger" data-wheel-open aria-label="Abrir rueda de módulos" aria-haspopup="dialog" aria-controls="nav-wheel-panel" aria-expanded="false" title="Explorar módulos"><svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="16" cy="16" r="12"/><circle cx="16" cy="16" r="3"/><path d="M16 4v9m0 6v9M4 16h9m6 0h9M7.5 7.5l6.3 6.3m4.4 4.4 6.3 6.3m0-17-6.3 6.3m-4.4 4.4-6.3 6.3"/></svg><span>MÓDULOS</span></button>
    <div class="nav-wheel-panel" id="nav-wheel-panel" hidden>
      <div class="nav-wheel-scrim" data-wheel-close></div>
      <section class="nav-wheel-surface" role="dialog" aria-modal="true" aria-labelledby="nav-wheel-title" aria-describedby="nav-wheel-help">
        <div class="nav-wheel-head"><div><span>ACCESOS A TU ESPACIO</span><h2 id="nav-wheel-title">Rueda de módulos</h2></div><button type="button" class="nav-wheel-close" data-wheel-close aria-label="Cerrar rueda">×</button></div>
        <p class="nav-wheel-help" id="nav-wheel-help">Haz clic en un icono para entrar al módulo.</p>
        <nav class="nav-wheel-ring" aria-label="Módulos disponibles"><span class="nav-wheel-track" aria-hidden="true"></span>${navWheelNodes(navWheelIds)}<div class="nav-wheel-center"><small>Módulo elegido</small><strong id="nav-wheel-selection">${esc(navWheelLabel(navWheelSelected))}</strong><p>Disponible para tu perfil</p><button type="button" class="nav-wheel-enter" data-wheel-enter>Abrir módulo <span aria-hidden="true">→</span></button></div></nav>
      </section>
    </div>`;
  navWheelRoot.hidden = false;
}
function openNavigationWheel() {
  const panel = navWheelRoot.querySelector('.nav-wheel-panel');
  if (!panel || !panel.hidden) return;
  panel.hidden = false;
  navWheelRoot.dataset.open = 'true';
  navWheelRoot.querySelector('[data-wheel-open]')?.setAttribute('aria-expanded', 'true');
  navWheelRoot.querySelector(`[data-wheel-select="${CSS.escape(navWheelSelected)}"]`)?.focus();
}
function closeNavigationWheel(restoreFocus = true) {
  const panel = navWheelRoot.querySelector('.nav-wheel-panel');
  if (!panel || panel.hidden) return;
  panel.hidden = true;
  navWheelRoot.dataset.open = 'false';
  const trigger = navWheelRoot.querySelector('[data-wheel-open]');
  trigger?.setAttribute('aria-expanded', 'false');
  if (restoreFocus) trigger?.focus();
}
function selectNavigationWheel(id) {
  if (!navWheelIds.includes(id)) return;
  navWheelSelected = id;
  const selection = navWheelRoot.querySelector('#nav-wheel-selection');
  if (selection) selection.textContent = navWheelLabel(id);
  navWheelRoot.querySelectorAll('[data-wheel-select]').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.wheelSelect === id));
  });
  navWheelRoot.querySelector('[data-wheel-enter]')?.setAttribute('aria-label', `Abrir ${navWheelLabel(id)}`);
}
function enterNavigationWheel() {
  const id = navWheelSelected;
  if (!navWheelVisibleIds().includes(id)) return;
  closeNavigationWheel(false);
  if (id === 'perfil') openOwnProfile();
  else { state.page = id; render(); }
}

navWheelRoot.addEventListener('click', event => {
  if (event.target.closest('[data-wheel-open]')) { openNavigationWheel(); return; }
  if (event.target.closest('[data-wheel-close]')) { closeNavigationWheel(); return; }
  const option = event.target.closest('[data-wheel-select]');
  if (option) { selectNavigationWheel(option.dataset.wheelSelect); enterNavigationWheel(); return; }
  if (event.target.closest('[data-wheel-enter]')) enterNavigationWheel();
});
navWheelRoot.addEventListener('focusin', event => {
  const option = event.target.closest('[data-wheel-select]');
  if (option) selectNavigationWheel(option.dataset.wheelSelect);
});
navWheelRoot.addEventListener('wheel', event => {
  if (!event.target.closest('.nav-wheel-ring') || navWheelRoot.dataset.open !== 'true') return;
  event.preventDefault();
  const index = navWheelIds.indexOf(navWheelSelected);
  const step = event.deltaY > 0 ? 1 : -1;
  const id = navWheelIds[(index + step + navWheelIds.length) % navWheelIds.length];
  selectNavigationWheel(id);
}, { passive: false });
document.addEventListener('keydown', event => {
  const panel = navWheelRoot.querySelector('.nav-wheel-panel');
  if (!panel || panel.hidden) return;
  if (event.key === 'Escape') { event.preventDefault(); closeNavigationWheel(); return; }
  if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) {
    event.preventDefault();
    const step = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
    const index = navWheelIds.indexOf(navWheelSelected);
    const id = navWheelIds[(index + step + navWheelIds.length) % navWheelIds.length];
    selectNavigationWheel(id);
    navWheelRoot.querySelector(`[data-wheel-select="${CSS.escape(id)}"]`)?.focus();
    return;
  }
  if (event.key !== 'Tab') return;
  const focusable = [...panel.querySelectorAll('button')];
  if (event.shiftKey && document.activeElement === focusable[0]) { event.preventDefault(); focusable.at(-1)?.focus(); }
  else if (!event.shiftKey && document.activeElement === focusable.at(-1)) { event.preventDefault(); focusable[0]?.focus(); }
});

const renderBeforeNavigationWheel = render;
render = function () {
  renderBeforeNavigationWheel();
  syncNavigationWheel();
};
const showLoginBeforeNavigationWheel = showLogin;
showLogin = function (...args) {
  closeNavigationWheel(false);
  navWheelRoot.hidden = true;
  showLoginBeforeNavigationWheel(...args);
};
