// Una misma conversación y un mismo motor para el módulo y el asistente flotante.
const assistantStudioStates = new Map();
function assistantStudioState() {
  const id = currentAccount?.id;
  if (!assistantStudioStates.has(id)) assistantStudioStates.set(id, { month: 'Oct 2026', tab: 'explore', start: 0, selected: null, draft: '' });
  return assistantStudioStates.get(id);
}
function assistantStudioIcon(name) {
  const paths = {
    spark: '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>',
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    send: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
    chart: '<path d="M4 4v16h16M8 15l4-5 4 2 4-7"/>',
    wallet: '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-5 5h2"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    history: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6m3-3v5l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    mic: '<rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/>',
    expand: '<path d="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7"/>',
    close: '<path d="m6 6 12 12M6 18 18 6"/>',
    data: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 4 16 4 16 0V5M4 12c0 4 16 4 16 0"/>',
    check: '<path d="m5 12 4 4L19 6"/>'
  };
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.spark}</svg>`;
}
function assistantStudioMonth() { return tuquipuMonths.find(month => month.period === assistantStudioState().month) || tuquipuMonths.at(-1); }
function assistantStudioMonthName(month = assistantStudioMonth()) {
  return ['Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre'][tuquipuMonths.indexOf(month)] + ' de 2026';
}
function assistantStudioPrompt(kind) {
  const month = assistantStudioMonthName().toLowerCase();
  return kind === 'expenses' ? `¿Cuánto gastamos en ${month}?` : kind === 'sales' ? 'Compara las ventas de mayo a octubre de 2026' : `¿Cuál fue el flujo de ${month}?`;
}
function assistantStudioLoading(entry) {
  return `<div class="fa-loading" role="status" style="--fa-wait:${entry.delay}ms"><span class="fa-loading-icon" aria-hidden="true">${assistantStudioIcon('spark')}</span><span><strong>${entry.delay === 5000 ? 'Preparando tu dashboard' : 'Consultando los datos'}</strong><small>${entry.delay === 5000 ? 'Organizando indicadores y gráficos' : 'Revisando la información de ejemplo'}</small></span><i class="fa-loading-dot" aria-hidden="true"></i></div>`;
}
function assistantStudioEntries(entries, mini = false) {
  return entries.map(entry => mini
    ? `<div class="fa-message fa-user">${esc(entry.question)}</div><div class="fa-message fa-answer">${entry.pending ? assistantStudioLoading(entry) : entry.reply.html + (entry.reply.boardId ? assistantPreview(assistantBoard(entry.reply.boardId)) : '')}</div>`
    : `<article class="studio-exchange"><div class="studio-user-message"><span>Tú</span><p>${esc(entry.question)}</p></div><div class="studio-answer"><span class="studio-answer-mark">${assistantStudioIcon('spark')}</span><div><strong class="studio-answer-name">Asistente de TuQuipu</strong><div class="studio-answer-body">${entry.pending ? assistantStudioLoading(entry) : entry.reply.html + (entry.reply.boardId ? assistantPreview(assistantBoard(entry.reply.boardId)) : '')}</div></div></div></article>`).join('');
}
function assistantStudioWelcome() {
  const expenses = hasResource('indicators', 'gastos'), sales = hasResource('indicators', 'ingresos');
  return `<div class="studio-welcome"><div class="studio-welcome-label"><span class="studio-welcome-mark">${assistantStudioIcon('spark')}</span> UN ESPACIO PARA ENTENDER TU NEGOCIO</div><h2>Menos dudas.<br><em>Más claridad financiera.</em></h2><p>Haz una pregunta. Encuentra el dato.<br>Decide tu próximo paso.</p><div class="studio-suggestions">${expenses ? `<button type="button" class="studio-suggestion studio-suggestion-featured" data-studio-prompt="expenses"><span class="studio-suggestion-icon">${assistantStudioIcon('wallet')}</span><span><strong>¿En qué se está yendo el dinero?</strong><small>Explora los gastos de ${esc(assistantStudioMonthName().toLowerCase())}</small></span>${assistantStudioIcon('arrow')}</button>` : ''}<div class="studio-suggestion-pair">${sales ? `<button type="button" class="studio-suggestion" data-studio-prompt="sales">${assistantStudioIcon('chart')}<strong>Comparar ventas</strong><small>Mayo a octubre de 2026</small><span aria-hidden="true">↗</span></button>` : ''}${canModule('dashboards') ? `<button type="button" class="studio-suggestion" data-ai-setup="board">${assistantStudioIcon('grid')}<strong>Crear un dashboard</strong><small>Elige indicadores y meses</small><span aria-hidden="true">↗</span></button>` : ''}</div></div></div>`;
}
function assistantStudioHistory() {
  const entries = assistantConversation();
  return `<div class="studio-history"><div class="studio-history-intro"><span class="studio-section-label">TU RECORRIDO DE ANÁLISIS</span><h2>Consultas de esta sesión</h2><p>Vuelve a una respuesta para revisar sus datos y fuentes.</p></div>${entries.length ? `<ol>${entries.map((entry, index) => `<li><button type="button" data-studio-history="${index}"><span class="studio-history-icon">${assistantStudioIcon(entry.reply?.boardId ? 'grid' : 'history')}</span><span><strong>${esc(entry.question)}</strong><small>${entry.pending ? 'Consulta en curso' : entry.reply?.boardId ? 'Dashboard · vista previa disponible' : 'Consulta de datos · TuQuipu'}</small></span>${assistantStudioIcon('arrow')}</button></li>`).reverse().join('')}</ol>` : `<div class="studio-history-empty">${assistantStudioIcon('history')}<strong>Aquí comienza tu historial</strong><p>Tus consultas aparecerán aquí cuando empieces a explorar.</p><button type="button" data-studio-tab="explore">Hacer mi primera consulta →</button></div>`}</div>`;
}
function assistantStudioLog() {
  const ui = assistantStudioState(), entries = assistantConversation();
  const visible = ui.selected === null ? entries.slice(ui.start) : entries.slice(ui.selected, ui.selected + 1);
  return ui.tab === 'history' ? assistantStudioHistory() : `${visible.length ? assistantStudioEntries(visible) : !assistantSetupMode ? assistantStudioWelcome() : ''}${assistantSetupMode ? `<div class="studio-setup"><button type="button" class="studio-setup-back" data-studio-cancel>← Volver a la consulta</button>${assistantSetupForm()}</div>` : ''}`;
}
function assistantStudioTrend() {
  const monthIndex = tuquipuMonths.indexOf(assistantStudioMonth());
  const values = tuquipuMonths.slice(0, monthIndex + 1).map(month => month.sales - month.outflows);
  const min = Math.min(...values) * .82, max = Math.max(...values) * 1.08;
  const points = values.map((value, i) => [12 + i * 240 / Math.max(values.length - 1, 1), 77 - (value - min) / Math.max(max - min, 1) * 62]);
  const path = points.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
  const last = points.at(-1);
  return `<svg class="studio-trend" viewBox="0 0 264 100" role="img" aria-label="Saldo ilustrativo de mayo a ${esc(assistantStudioMonthName().toLowerCase())}"><path class="studio-trend-guide" d="M12 26h240M12 53h240M12 80h240"/><path class="studio-trend-area" d="${path} L${last[0]},88 L12,88Z"/><path class="studio-trend-line" d="${path}"/><circle cx="${last[0]}" cy="${last[1]}" r="4"/><text x="12" y="99">MAY</text><text x="252" y="99" text-anchor="end">${esc(assistantStudioMonth().period.split(' ')[0].toUpperCase())}</text></svg>`;
}
function assistantStudioContext() {
  const month = assistantStudioMonth(), previous = tuquipuMonths[tuquipuMonths.indexOf(month) - 1];
  const row = (id, label, key) => {
    if (!hasResource('indicators', id)) return '';
    const change = previous ? (month[key] / previous[key] - 1) * 100 : null;
    return `<div class="studio-context-metric"><span>${label}</span><div><strong>${soles(month[key])}</strong>${change === null ? '' : `<small>${change >= 0 ? '+' : ''}${change.toLocaleString('es-PE', { maximumFractionDigits: 1 })} % <span>vs. mes anterior</span></small>`}</div></div>`;
  };
  return `<aside class="studio-context" aria-label="Contexto financiero"><div class="studio-context-header"><span class="studio-section-label">CONTEXTO DE TU CONSULTA</span><span class="studio-context-company">${assistantStudioIcon('data')} TuQuipu</span><label for="studio-month">Periodo de referencia</label><select id="studio-month">${tuquipuMonths.map(item => `<option value="${esc(item.period)}" ${item === month ? 'selected' : ''}>${esc(assistantStudioMonthName(item))}</option>`).join('')}</select></div>${hasResource('indicators', 'flujo') ? `<div class="studio-balance"><span>SALDO ILUSTRATIVO DEL MES</span><strong>${soles(month.sales - month.outflows)}</strong><small>Ventas menos gastos registrados</small>${assistantStudioTrend()}<p>Una vista de la evolución disponible.<br>No representa la utilidad contable.</p></div>` : ''}<div class="studio-context-numbers">${row('ingresos', 'Ventas', 'sales')}${row('gastos', 'Gastos', 'outflows')}</div><button type="button" class="studio-context-query" data-ai-setup="query">Consultar otros indicadores ${assistantStudioIcon('arrow')}</button><div class="studio-source"><span>${assistantStudioIcon('check')} DATOS DE EJEMPLO</span><p>Serie de mayo a octubre de 2026.<br>Solo se muestran los indicadores autorizados para tu perfil.</p></div></aside>`;
}
function assistantStudioComposer() {
  const disabled = !!assistantPending || caseState.ai === 'Deshabilitado';
  return `<div class="studio-compose-area"><form id="studio-chat-form"><label for="studio-question">Tu próxima pregunta</label><textarea id="studio-question" rows="2" maxlength="2000" placeholder="Por ejemplo: ¿cuánto gastamos en transporte en octubre?" ${disabled ? 'disabled' : ''} required>${esc(assistantStudioState().draft)}</textarea><div class="studio-compose-tools"><span>${assistantStudioIcon('data')} TuQuipu · ${esc(assistantStudioMonth().period)}</span><div><button type="button" class="studio-voice" data-studio-voice data-action="voice" aria-label="Dictar consulta" title="Dictar consulta" ${disabled || caseState.voice === 'Deshabilitado' ? 'disabled' : ''}>${assistantStudioIcon('mic')}</button><button type="submit" class="studio-send" aria-label="Enviar consulta" ${disabled ? 'disabled' : ''}>Enviar ${assistantStudioIcon('send')}</button></div></div></form><p class="studio-composer-note">${caseState.ai === 'Deshabilitado' ? 'El asistente está deshabilitado en la configuración de servicios.' : 'Respuestas de demostración con fuentes de ejemplo. Revisa los datos antes de decidir.'}</p></div>`;
}
pages.asistente = function assistantStudioPage() {
  return shell(header('TU QUIPU · ANÁLISIS ASISTIDO', 'Asistente financiero', 'Convierte tus preguntas en una lectura clara de tu negocio.', `<button type="button" class="studio-new" data-studio-new>${assistantStudioIcon('plus')} Nueva consulta</button>`) + `<div class="assistant-studio"><section class="studio-chat" aria-label="Espacio de análisis"><div class="studio-toolbar"><div class="studio-tabs" role="group" aria-label="Vistas del asistente"><button type="button" data-studio-tab="explore" aria-pressed="${assistantStudioState().tab === 'explore'}">${assistantStudioIcon('spark')} Explorar</button><button type="button" data-studio-tab="history" aria-pressed="${assistantStudioState().tab === 'history'}">${assistantStudioIcon('history')} Historial <span class="studio-history-count">${assistantConversation().length}</span></button></div><span class="studio-session-label">Sesión de ejemplo</span></div><div class="studio-log" id="studio-log" role="log" aria-label="Conversación financiera" aria-live="polite" aria-relevant="additions text">${assistantStudioLog()}</div>${assistantStudioComposer()}</section>${assistantStudioContext()}</div>`);
};

function assistantStudioRefresh(focus = false) {
  if (state.page !== 'asistente' || !currentAccount || !canModule('asistente')) return;
  const log = document.getElementById('studio-log');
  if (!log) return;
  const wasReadingHistory = assistantStudioState().tab === 'history';
  log.innerHTML = assistantStudioLog();
  document.querySelector('.studio-compose-area').outerHTML = assistantStudioComposer();
  document.querySelector('.studio-context').outerHTML = assistantStudioContext();
  document.querySelectorAll('[data-studio-tab]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.studioTab === assistantStudioState().tab)));
  document.querySelector('.studio-history-count').textContent = assistantConversation().length;
  const ui = assistantStudioState();
  const hasMessages = ui.selected !== null || assistantConversation().length > ui.start;
  log.scrollTop = !wasReadingHistory && !assistantSetupMode && hasMessages ? log.scrollHeight : 0;
  document.querySelectorAll('.studio-suggestions button,.studio-context-query,#ai-setup-form button,#ai-setup-form input').forEach(control => control.disabled = !!assistantPending || caseState.ai === 'Deshabilitado');
  if (focus) document.getElementById('studio-question')?.focus();
}

syncFloatingAssistant = function () {
  document.querySelector('#navigation [data-nav="asistente"]')?.remove();
  let root = document.getElementById('floating-assistant');
  if (!currentAccount || !canModule('asistente')) {
    root?.remove(); floatingAssistantOpen = false; assistantExpandedBoard = null;
    document.getElementById('ai-dashboard-overlay')?.remove(); document.body.classList.remove('ai-dashboard-visible');
    return;
  }
  if (!root) { root = document.createElement('div'); root.id = 'floating-assistant'; document.body.append(root); }
  root.classList.add('assistant-mini');
  if (state.page === 'asistente') {
    root.innerHTML = '';
    if (assistantSetupMode) assistantStudioState().tab = 'explore';
    assistantStudioRefresh();
  }
  else {
    const disabled = !!assistantPending || caseState.ai === 'Deshabilitado';
    root.innerHTML = `<section class="fa-panel" id="fa-panel" aria-label="Asistente financiero" ${floatingAssistantOpen ? '' : 'hidden'}><header class="fa-header"><span class="studio-mini-mark">${assistantStudioIcon('spark')}</span><div><strong>Asistente financiero</strong><small>TuQuipu · Datos de ejemplo</small></div><button type="button" class="studio-mini-expand" data-studio-expand aria-label="Abrir espacio de análisis" title="Abrir espacio de análisis">${assistantStudioIcon('expand')}</button><button type="button" class="fa-close" aria-label="Cerrar asistente">${assistantStudioIcon('close')}</button></header><div class="fa-conversation" role="log" aria-live="polite"><div class="fa-message fa-answer studio-mini-welcome"><strong>Una pregunta. Más claridad.</strong><p>Consulta tus datos o prepara un dashboard con los indicadores que necesitas.</p></div>${assistantStudioEntries(assistantConversation(), true)}${assistantSetupMode ? assistantSetupForm() : ''}</div><div class="fa-prompts"><button type="button" data-ai-setup="query" ${disabled ? 'disabled' : ''}>${assistantStudioIcon('data')} Elegir datos</button>${canModule('dashboards') ? `<button type="button" data-ai-setup="board" ${disabled ? 'disabled' : ''}>${assistantStudioIcon('grid')} Crear dashboard</button>` : ''}</div><form id="floating-chat-form"><label class="fa-label" for="floating-question">Tu próxima pregunta</label><div class="fa-compose"><input id="floating-question" maxlength="2000" placeholder="Pregunta sobre TuQuipu…" value="${esc(floatingAssistantDraft)}" ${disabled ? 'disabled' : ''} required><button type="button" class="fa-dictate" data-action="voice" aria-label="Dictar consulta" title="Dictar consulta" ${disabled || caseState.voice === 'Deshabilitado' ? 'disabled' : ''}>${assistantStudioIcon('mic')}</button><button type="submit" aria-label="Enviar consulta" ${disabled ? 'disabled' : ''}>${assistantStudioIcon('send')}</button></div></form><button type="button" class="studio-mini-footer" data-studio-expand>Continuar en el espacio de análisis ${assistantStudioIcon('arrow')}</button></section><button type="button" class="fa-launcher" aria-label="${floatingAssistantOpen ? 'Cerrar asistente financiero' : 'Abrir asistente financiero'}" aria-controls="fa-panel" aria-expanded="${floatingAssistantOpen}">${assistantStudioIcon(floatingAssistantOpen ? 'close' : 'spark')}</button>`;
    if (assistantPending) root.querySelectorAll('#ai-setup-form input,#ai-setup-form button').forEach(control => control.disabled = true);
    if (floatingAssistantOpen) { const log = root.querySelector('.fa-conversation'); log.scrollTop = log.scrollHeight; }
  }
  if (assistantExpandedBoard) assistantRenderExpanded();
};

const assistantStudioOriginalRun = assistantRun;
assistantRun = function (question, work, delay) {
  if (!currentAccount || !canModule('asistente')) return;
  if (caseState.ai === 'Deshabilitado') { notify('El asistente está deshabilitado en la configuración de servicios'); return; }
  if (!assistantPending && state.page === 'asistente') {
    const ui = assistantStudioState(); ui.tab = 'explore'; ui.selected = null; ui.draft = '';
  }
  assistantStudioOriginalRun(question, work, delay);
  if (state.page === 'asistente') floatingAssistantOpen = false;
};

function assistantStudioSend(value) {
  const text = value.trim();
  if (!text || assistantPending) return;
  const query = assistantNormalize(text);
  // Una fecha explícita siempre prevalece sobre el selector contextual.
  const hasPeriod = assistantSelectedMonths(query).length || assistantUnsupportedPeriod(query) || /\b20\d{2}\b|todos los meses|todo el periodo/.test(query);
  const isBoardLookup = /dashboard|tablero|panel/.test(query) && !/crea|genera|arma|disena|prepara/.test(query);
  floatingSend(hasPeriod || isBoardLookup ? text : `${text} · ${assistantStudioMonthName().toLowerCase()}`);
}
document.addEventListener('input', event => {
  if (event.target.id === 'studio-question') assistantStudioState().draft = event.target.value;
});
document.addEventListener('change', event => {
  if (event.target.id !== 'studio-month') return;
  assistantStudioState().month = event.target.value;
  assistantStudioRefresh();
  document.getElementById('studio-month')?.focus();
});
document.addEventListener('submit', event => {
  if (event.target.id !== 'studio-chat-form') return;
  event.preventDefault(); event.stopImmediatePropagation();
  assistantStudioSend(document.getElementById('studio-question').value);
}, true);
document.addEventListener('keydown', event => {
  if (event.target.id === 'studio-question' && event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
    event.preventDefault(); event.target.form.requestSubmit();
  }
  if (event.key === 'Escape' && floatingAssistantOpen && !assistantExpandedBoard) {
    floatingAssistantOpen = false; syncFloatingAssistant(); document.querySelector('.fa-launcher')?.focus();
  }
});
document.addEventListener('click', event => {
  const target = event.target.closest('[data-studio-tab],[data-studio-new],[data-studio-history],[data-studio-prompt],[data-studio-expand],[data-studio-cancel],[data-studio-voice]');
  if (!target) return;
  event.preventDefault(); event.stopImmediatePropagation();
  if (!currentAccount || !canModule('asistente')) return;
  const ui = assistantStudioState();
  if (target.hasAttribute('data-studio-voice')) { startAssistantDictation(document.getElementById('studio-question')); return; }
  if (target.hasAttribute('data-studio-expand')) {
    ui.tab = 'explore'; ui.start = 0; ui.selected = null;
    ui.draft = floatingAssistantDraft; floatingAssistantOpen = false;
    state.page = 'asistente'; render(); document.getElementById('studio-question')?.focus(); return;
  }
  if (target.hasAttribute('data-studio-prompt')) { assistantStudioSend(assistantStudioPrompt(target.dataset.studioPrompt)); return; }
  if (target.hasAttribute('data-studio-history')) { ui.selected = Number(target.dataset.studioHistory); ui.tab = 'explore'; assistantSetupMode = null; }
  else if (target.hasAttribute('data-studio-new')) {
    if (assistantPending) { notify('Espera a que termine la solicitud actual'); return; }
    ui.start = assistantConversation().length; ui.selected = null; ui.tab = 'explore'; ui.draft = ''; assistantSetupMode = null;
  } else if (target.hasAttribute('data-studio-cancel')) assistantSetupMode = null;
  else { ui.tab = target.dataset.studioTab; assistantSetupMode = null; }
  assistantStudioRefresh(target.hasAttribute('data-studio-new'));
});
// El historial solicitado desde Configuración abre el mismo recorrido de consultas.
const assistantStudioPreviousAction = action;
action = function (name) {
  if (name === 'assistant-history' && currentAccount && canModule('asistente')) {
    assistantStudioState().tab = 'history'; state.page = 'asistente'; render(); return;
  }
  return assistantStudioPreviousAction(name);
};
if (currentAccount) render();
