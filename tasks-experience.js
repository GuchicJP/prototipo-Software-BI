// Tablero de notas y ficha de consulta para las tareas de ejemplo existentes.
const taskNotesUI = { status: 'all', query: '' };
let taskNoteTrigger = null;
let taskNoteContext = null;

function taskNoteIcon(name) {
  const paths = {
    pin: '<path d="m8 3 8 0-1 6 4 4v2H5v-2l4-4zM12 15v7"/>',
    person: '<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
    review: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M8 10l2 2 3-4"/>',
    arrow: '<path d="M4 12h16m-6-6 6 6-6 6"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
    module: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.pin}</svg>`;
}
function taskNotesNormalize(value) { return String(value || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
function taskNotesModuleLabel(id) { return sections.find(item => item[0] === id)?.[2] || id || 'Sin módulo vinculado'; }
function taskNotesOwnerInitials(name) { return String(name || '').trim().split(/\s+/).slice(0, 2).map(word => word[0] || '').join('').toUpperCase(); }
function taskNotesPriority(priority) {
  const kind = priority === 'Alta' ? 'high' : priority === 'Media' ? 'medium' : 'low';
  return `<span class="task-note-priority is-${kind}"><i aria-hidden="true"></i>Prioridad ${esc(priority)}</span>`;
}
function taskNotesStatus(status) {
  return `<span class="task-note-status ${status === 'En revisión' ? 'is-review' : ''}">${taskNoteIcon(status === 'En revisión' ? 'review' : 'clock')}${esc(status)}</span>`;
}
function taskNotesDueLabel(due) {
  const months = { ene: 'enero', feb: 'febrero', mar: 'marzo', abr: 'abril', may: 'mayo', jun: 'junio', jul: 'julio', ago: 'agosto', sep: 'septiembre', oct: 'octubre', nov: 'noviembre', dic: 'diciembre' };
  const match = String(due).match(/^(\d{1,2})\s+(\w+)$/);
  return match && months[match[2].toLowerCase()] ? `${match[1]} de ${months[match[2].toLowerCase()]} de 2026` : due;
}
function taskNotesVisible() {
  const query = taskNotesNormalize(taskNotesUI.query.trim());
  return tuquipuTasks.map((task, index) => ({ task, index })).filter(({ task }) =>
    (taskNotesUI.status === 'all' || task[4] === taskNotesUI.status) &&
    (!query || taskNotesNormalize([...task, taskNotesModuleLabel(task[5])].join(' ')).includes(query)));
}
function taskNotesCards() {
  const visible = taskNotesVisible();
  if (!visible.length) return `<div class="task-notes-empty">${taskNoteIcon('search')}<h3>No hay tareas para esta selección</h3><p>Busca por tarea, responsable o módulo, o vuelve al tablero completo.</p><button type="button" data-task-notes-reset>Mostrar todas las notas</button></div>`;
  return `<div class="task-notes-grid">${visible.map(({ task: [name, person, due, priority, status, page], index }) => `<button type="button" class="task-postit task-paper-${index % 3}" data-task-note="${index}" aria-haspopup="dialog" aria-label="Abrir tarea: ${esc(name)}. Responsable: ${esc(person)}. ${esc(status)}"><span class="task-note-tape" aria-hidden="true"></span><span class="task-note-top">${taskNotesPriority(priority)}<span class="task-note-pin" aria-hidden="true">${taskNoteIcon('pin')}</span></span><span class="task-note-module">${esc(taskNotesModuleLabel(page))}</span><strong class="task-note-title">${esc(name)}</strong><span class="task-note-owner"><span class="task-note-avatar" aria-hidden="true">${esc(taskNotesOwnerInitials(person))}</span><span>${esc(person)}</span></span><span class="task-note-metadata"><span class="task-note-due">${taskNoteIcon('calendar')}${esc(due)}</span>${taskNotesStatus(status)}</span><span class="task-note-open">Abrir nota ${taskNoteIcon('arrow')}</span></button>`).join('')}</div>`;
}
function taskNotesControls() {
  const filters = [['all', 'Todas', tuquipuTasks.length], ['Pendiente', 'Pendientes', tuquipuTasks.filter(task => task[4] === 'Pendiente').length], ['En revisión', 'En revisión', tuquipuTasks.filter(task => task[4] === 'En revisión').length]];
  return `<div class="task-notes-toolbar"><div class="task-notes-filters" role="group" aria-label="Filtrar tareas por estado">${filters.map(([key, label, count]) => `<button type="button" data-task-notes-status="${key}" aria-pressed="${taskNotesUI.status === key}" aria-controls="task-notes-list">${label}<span>${count}</span></button>`).join('')}</div><label class="task-notes-search">${taskNoteIcon('search')}<span class="task-notes-sr-only">Buscar tarea, responsable o módulo</span><input id="task-notes-query" type="search" placeholder="Buscar tarea o responsable…" value="${esc(taskNotesUI.query)}" autocomplete="off"></label></div><div class="task-notes-caption"><span>Seguimiento del equipo · TuQuipu</span><span id="task-notes-count" role="status" aria-live="polite">${taskNotesVisible().length} tareas visibles</span></div>`;
}
pages.tareas = function taskNotesPage() {
  return shell(header('OPERACIONES', 'Tareas pendientes', 'Seguimiento ficticio de noviembre de 2026.') + `<section class="task-notes-section"><div class="panel-head"><div><h2>Tu tablero de tareas</h2><small>Abre una nota para consultar los datos y continuar en el módulo relacionado.</small></div></div>${taskNotesControls()}<div class="task-notes-board" id="task-notes-list">${taskNotesCards()}</div></section>`);
};
function taskNotesRefresh() {
  const list = document.getElementById('task-notes-list');
  if (!list) return;
  list.innerHTML = taskNotesCards();
  document.getElementById('task-notes-count').textContent = `${taskNotesVisible().length} tareas visibles`;
  document.querySelectorAll('[data-task-notes-status]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.taskNotesStatus === taskNotesUI.status)));
}
const taskNotesPreviousCloseModal = closeModal;
closeModal = function (...args) {
  const trigger = taskNoteTrigger; taskNoteTrigger = null; taskNoteContext = null;
  const result = taskNotesPreviousCloseModal(...args);
  if (trigger?.isConnected) trigger.focus({ preventScroll: true });
  return result;
};
function taskNotesOpen(index, trigger) {
  if (!currentAccount || !canModule('tareas') || state.page !== 'tareas') return;
  const task = tuquipuTasks[index];
  if (!task) return;
  const [name, person, due, priority, status, page] = task;
  taskNoteTrigger = trigger; taskNoteContext = index;
  const accessible = canModule(page);
  modal('Detalle de la tarea', `<div class="task-note-detail"><section class="task-detail-sheet task-paper-${index % 3}"><span class="task-note-tape" aria-hidden="true"></span><div class="task-detail-tags">${taskNotesPriority(priority)}${taskNotesStatus(status)}</div><h3>${esc(name)}</h3><dl class="task-detail-facts"><div><dt>${taskNoteIcon('person')} Responsable</dt><dd>${esc(person)}</dd></div><div><dt>${taskNoteIcon('calendar')} Vencimiento</dt><dd>${esc(taskNotesDueLabel(due))}</dd></div><div><dt>${taskNoteIcon('module')} Módulo vinculado</dt><dd>${esc(taskNotesModuleLabel(page))}</dd></div><div><dt>${taskNoteIcon('clock')} Estado registrado</dt><dd>${esc(status)}</dd></div></dl><p class="task-detail-access">${accessible ? 'Abre el módulo relacionado para continuar con la revisión de esta tarea.' : 'El acceso al módulo relacionado no está asignado a tu perfil.'}</p></section><footer class="task-note-detail-footer"><p>Tarea de ejemplo · seguimiento del equipo durante el prototipo.</p><div class="modal-actions"><button type="button" class="btn" data-resource="cancel">Cerrar nota</button>${accessible ? `<button type="button" class="btn primary" data-task-note-module="${esc(page)}">Ir a ${esc(taskNotesModuleLabel(page))} ${taskNoteIcon('arrow')}</button>` : ''}</div></footer></div>`);
}
document.addEventListener('input', event => {
  if (event.target.id !== 'task-notes-query') return;
  taskNotesUI.query = event.target.value; taskNotesRefresh();
});
document.addEventListener('click', event => {
  if (event.target.closest('#close-modal') && taskNoteTrigger) { closeModal(); return; }
  const target = event.target.closest('[data-task-note],[data-task-notes-status],[data-task-notes-reset],[data-task-note-module]');
  if (!target || !currentAccount || !canModule('tareas') || state.page !== 'tareas') return;
  event.preventDefault();
  if (target.hasAttribute('data-task-note')) { taskNotesOpen(Number(target.dataset.taskNote), target); return; }
  if (target.hasAttribute('data-task-note-module')) {
    const task = taskNoteContext === null ? null : tuquipuTasks[taskNoteContext];
    const page = target.dataset.taskNoteModule;
    if (!task || page !== task[5] || !canModule(page)) { notify('Este módulo no está disponible para tu perfil'); return; }
    closeModal(); state.page = page; render(); document.querySelector('.main').scrollTop = 0; return;
  }
  if (target.hasAttribute('data-task-notes-reset')) {
    taskNotesUI.status = 'all'; taskNotesUI.query = ''; document.getElementById('task-notes-query').value = '';
  } else taskNotesUI.status = target.dataset.taskNotesStatus;
  taskNotesRefresh();
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Tab' || document.getElementById('modal').hidden || !document.querySelector('.task-note-detail')) return;
  const controls = [...document.querySelectorAll('#modal button:not(:disabled),#modal input:not(:disabled),#modal select:not(:disabled),#modal textarea:not(:disabled),#modal a[href]')];
  if (event.shiftKey && document.activeElement === controls[0]) { event.preventDefault(); controls.at(-1)?.focus(); }
  else if (!event.shiftKey && document.activeElement === controls.at(-1)) { event.preventDefault(); controls[0]?.focus(); }
});
if (currentAccount) render();
