// Asistente local de TuQuipu: consultas sobre datos ficticios y dashboards en sesión.
const assistantConversations = new Map();
const assistantDraftBoards = new Map();
let assistantBoardCounter = 1;
let assistantExpandedBoard = null;
let assistantSetupMode = null;
let assistantPending = null;

function assistantNormalize(value){return String(value||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
function assistantConversation(){
  const id=currentAccount?.id;
  if(!assistantConversations.has(id))assistantConversations.set(id,[]);
  return assistantConversations.get(id);
}
function assistantBoard(id){return assistantDraftBoards.get(id)||boards.find(board=>board.id===id)}
function assistantCanSeeBoard(board){
  return !!(board&&currentAccount&&canModule('dashboards')&&
    (!board.ownerId||board.ownerId===currentAccount.id)&&
    (assistantDraftBoards.has(board.id)||hasResource('boards',board.id)));
}
const assistantOriginalHasResource=hasResource;
hasResource=function(type,id){
  if(type==='boards'){
    const board=boards.find(item=>item.id===id);
    if(board?.ownerId&&board.ownerId!==currentAccount?.id)return false;
  }
  return assistantOriginalHasResource(type,id);
};

function assistantTopic(query){
  if(/produccion|fabric|merma|planta/.test(query))return 'produccion';
  if(/transport|despach|remision|logistic|guia/.test(query))return 'logistica';
  if(/compr|proveedor|abastec|import/.test(query))return 'abastecimiento';
  if(/venta|comercial|publicidad|campana|ingres/.test(query))return 'comercial';
  if(/persona|recursos humanos|nomina|planilla|colaborador|dotacion/.test(query))return 'personas';
  if(/contab/.test(query))return 'contable';
  if(/finanz|gasto|egreso|flujo|presupuesto|liquidez|margen/.test(query))return 'financiero';
  return 'ejecutivo';
}
const assistantTopicIndicators={
  produccion:['unidades','merma','cumplimiento','compras'],
  logistica:['cumplimiento','remisiones','importaciones','gastos'],
  abastecimiento:['compras','proveedores','importaciones','gastos'],
  comercial:['ingresos','publicidad','cumplimiento','margen'],
  personas:['dotacion','unidades','gastos'],
  contable:['gastos','flujo','presupuesto','liquidez'],
  financiero:['ingresos','gastos','flujo','margen','presupuesto'],
  ejecutivo:['ingresos','gastos','flujo','unidades','cumplimiento']
};
const assistantTopicTitles={produccion:'Producción',logistica:'Logística y remisiones',abastecimiento:'Compras y proveedores',comercial:'Ventas y publicidad',personas:'Personas',contable:'Contabilidad',financiero:'Finanzas',ejecutivo:'Resumen ejecutivo'};

function assistantPreview(board){
  if(!assistantCanSeeBoard(board))return '<p>No tienes acceso a este dashboard.</p>';
  const metrics=permittedIndicators(board.items||[]).slice(0,3),index=board.months?.length?tuquipuMonths.findIndex(month=>month.period===board.months.at(-1)):-1;
  return `<div class="fa-board-card"><span class="fa-board-eyebrow">${assistantDraftBoards.has(board.id)?'VISTA PREVIA · SIN GUARDAR':'DASHBOARD DISPONIBLE'}</span><strong>${esc(board.name)}</strong><p>${esc(board.description)}</p><div class="fa-board-metrics">${metrics.map(item=>`<span><b>${esc(index<0?item.value:assistantMetricValue(item,index))}</b>${esc(item.name)}</span>`).join('')}</div><p class="fa-board-question">¿Quieres mostrar acceso al dashboard completo?</p><button type="button" class="fa-board-open" data-ai-open="${esc(board.id)}">Mostrar acceso →</button></div>`;
}
function assistantFindExisting(query){
  const available=boards.filter(assistantCanSeeBoard);
  const exact=available.find(board=>assistantNormalize(board.name).split(/\s+/).every(word=>word.length<4||query.includes(word)));
  return exact||available.find(board=>board.id===assistantTopic(query));
}
function assistantCreateBoard(query,options={}){
  if(!canModule('dashboards'))return {html:'Tu perfil no tiene acceso al módulo de dashboards.'};
  const topic=assistantTopic(query);
  const items=(options.items||assistantTopicIndicators[topic]).filter(id=>hasResource('indicators',id));
  if(!items.length)return {html:'No hay indicadores autorizados para crear este dashboard.'};
  const widgets=items.slice(0,3).map((id,index)=>{
    const indicator=indicators.find(item=>item.id===id);
    return {type:index===0?'Barras':index===1?'Línea':'Área',metric:indicator.name,dimension:'Mes'};
  });
  const id=`ai-${currentAccount.id}-${assistantBoardCounter++}`;
  const selectedMonths=options.months?.length?tuquipuMonths.filter(month=>options.months.includes(month.period)):assistantSelectedMonths(query);
  const period=selectedMonths.length?selectedMonths.map(month=>month.period).join(', '):'mayo a octubre de 2026';
  const board={id,name:`Panel de ${assistantTopicTitles[topic]}`,description:`Vista de ${assistantTopicTitles[topic].toLowerCase()} preparada con datos de TuQuipu · ${period}.`,items,widgets,months:selectedMonths.map(month=>month.period),ownerId:currentAccount.id,generated:true};
  assistantDraftBoards.set(id,board);
  return {html:`Preparé un dashboard con ${items.length} indicadores autorizados. Puedes revisarlo y guardarlo en Dashboards.`,boardId:id};
}
function assistantMonth(query){
  const match=[['may','May'],['jun','Jun'],['jul','Jul'],['ago','Ago'],['sep','Sep'],['oct','Oct']].find(([term])=>query.includes(term));
  return tuquipuMonths.find(month=>month.period.startsWith(match?.[1]||'Oct'))||tuquipuMonths.at(-1);
}
function assistantSelectedMonths(query){
  const names=['mayo','junio','julio','agosto','septiembre','octubre'];
  const aliases=['may','jun','jul','ago','sep','oct'];
  const matches=[...query.matchAll(/\b(mayo|may|junio|jun|julio|jul|agosto|ago|septiembre|setiembre|sep|octubre|oct)\b/g)]
    .map(match=>({position:match.index,index:names.findIndex((name,i)=>name===match[1]||aliases[i]===match[1]||match[1]==='setiembre'&&i===4)}));
  if(!matches.length)return [];
  if(matches.length>=2&&/\b(de|desde)\b.*\b(a|hasta)\b/.test(query)){
    const start=Math.min(matches[0].index,matches[1].index),end=Math.max(matches[0].index,matches[1].index);
    return tuquipuMonths.slice(start,end+1);
  }
  return [...new Set(matches.map(match=>match.index))].sort((a,b)=>a-b).map(index=>tuquipuMonths[index]);
}
function assistantMultiMonthAnswer(query,months){
  const metric=/gasto|egreso|costo/.test(query)?'outflows':/ingreso|venta|facturacion/.test(query)?'sales':/produccion|fabric|unidades/.test(query)?'units':/despach|pedido/.test(query)?'delivered':null;
  if(!metric)return null;
  const permission={outflows:'gastos',sales:'ingresos',units:'unidades',delivered:'cumplimiento'}[metric];
  if(!hasResource('indicators',permission))return {html:'No tienes acceso a ese indicador.'};
  const label={outflows:'Gastos',sales:'Ventas',units:'Unidades fabricadas',delivered:'Pedidos despachados'}[metric];
  const money=['outflows','sales'].includes(metric);
  const value=n=>money?soles(n):n.toLocaleString('es-PE');
  const total=months.reduce((sum,month)=>sum+month[metric],0);
  const rows=months.map(month=>`<li>${esc(month.period)}: <strong>${value(month[metric])}</strong></li>`).join('');
  return {html:`<strong>${label}</strong> en los meses elegidos:<ul class="fa-month-list">${rows}</ul><strong>Total: ${value(total)}</strong><small class="fa-answer-source">Fuente: datos ficticios de TuQuipu · ${months.map(month=>esc(month.period)).join(', ')}</small>`};
}
function assistantDataAnswer(query){
  const selected=assistantSelectedMonths(query);
  if(selected.length>1){
    const comparison=assistantMultiMonthAnswer(query,selected);
    if(comparison)return comparison;
  }
  const month=assistantMonth(query), previous=tuquipuMonths[tuquipuMonths.indexOf(month)-1];
  const source=`<small class="fa-answer-source">Fuente: datos ficticios de TuQuipu · ${esc(month.period)}</small>`;
  const permitted=id=>hasResource('indicators',id);
  if(/gasto|egreso|costo|cuanto gast/.test(query)){
    if(!permitted('gastos'))return {html:'No tienes acceso al indicador de gastos.'};
    const categories=[['publicidad|campana','publicidad',month.advertising],['transport|flete','transporte',month.transport],['planilla|nomina|personal','planilla',month.payroll],['import','importaciones',month.imports],['compr|proveedor','compras',month.purchases]];
    const category=categories.find(([pattern])=>new RegExp(pattern).test(query));
    if(category)return {html:`El gasto en ${category[1]} de ${esc(month.period)} fue <strong>${soles(category[2])}</strong>.${source}`};
    const detail=`Compras ${soles(month.purchases)}, transporte ${soles(month.transport)}, planilla ${soles(month.payroll)}, publicidad ${soles(month.advertising)} e importaciones ${soles(month.imports)}.`;
    const comparison=previous?` Son ${soles(month.outflows-previous.outflows)} más que en ${previous.period}.`:'';
    return {html:`Los gastos de ${esc(month.period)} suman <strong>${soles(month.outflows)}</strong>. ${detail}${comparison}${source}`};
  }
  if(/ingreso|venta|facturacion/.test(query)){
    if(!permitted('ingresos'))return {html:'No tienes acceso al indicador de ingresos.'};
    const comparison=previous?` Son ${soles(month.sales-previous.sales)} más que en ${previous.period}.`:'';
    return {html:`Las ventas de ${esc(month.period)} fueron <strong>${soles(month.sales)}</strong>.${comparison}${source}`};
  }
  if(/merma/.test(query)){
    if(!permitted('merma'))return {html:'No tienes acceso al indicador de merma.'};
    const value=samples['Merma de producción'][tuquipuMonths.indexOf(month)];
    return {html:`La merma de ${esc(month.period)} fue <strong>${String(value).replace('.',',')} %</strong>.${source}`};
  }
  if(/campana|publicidad/.test(query)){
    if(!permitted('publicidad'))return {html:'No tienes acceso al indicador de campañas.'};
    const value=samples['Pedidos por campaña'][tuquipuMonths.indexOf(month)];
    return {html:`En ${esc(month.period)} se atribuyeron <strong>${value} pedidos</strong> a la campaña de publicidad.${source}`};
  }
  if(/produccion|fabric|unidades/.test(query)){
    if(!permitted('unidades'))return {html:'No tienes acceso al indicador de producción.'};
    return {html:`En ${esc(month.period)} se fabricaron <strong>${month.units.toLocaleString('es-PE')} unidades</strong>.${month.period.startsWith('Oct')?' La merma de octubre fue 3,6 %.':''}${source}`};
  }
  if(/despach|pedido|remision/.test(query)){
    if(!permitted('cumplimiento'))return {html:'No tienes acceso al indicador de despachos.'};
    return {html:`En ${esc(month.period)} se despacharon <strong>${month.delivered} de ${month.orders} pedidos</strong> (${(month.delivered/month.orders*100).toFixed(1).replace('.',',')} %).${source}`};
  }
  if(/saldo|resultado|flujo|margen/.test(query)){
    if(!permitted('flujo'))return {html:'No tienes acceso al indicador de flujo neto.'};
    return {html:`En ${esc(month.period)}, ventas menos los gastos registrados dan <strong>${soles(month.sales-month.outflows)}</strong>. Es un saldo ilustrativo, no una utilidad contable.${source}`};
  }
  if(/alert/.test(query)){
    const list=caseState.alerts.filter(item=>permitted(item.indicator));
    return {html:list.length?`Hay <strong>${list.length} alertas</strong> visibles para tu perfil: ${list.map(item=>esc(item.title)).join('; ')}.${source}`:'No hay alertas autorizadas para tu perfil.'};
  }
  const found=indicators.find(item=>permitted(item.id)&&assistantNormalize(item.name).split(/\s+/).some(word=>word.length>4&&query.includes(word)));
  if(found)return {html:`<strong>${esc(found.name)}: ${esc(found.value)}</strong>. ${esc(found.detail)}.${source}`};
  return {html:'Puedo consultar gastos, ventas, producción y despachos de meses concretos entre mayo y octubre de 2026. Prueba: «Compara ventas de julio y septiembre» o «Gastos de junio a agosto». También puedo crear dashboards.'};
}
function assistantReply(text){
  const query=assistantNormalize(text);
  const period=assistantUnsupportedPeriod(query);
  if(period)return {html:`No tengo datos de TuQuipu para <strong>${esc(period)}</strong>. El prototipo solo contiene series mensuales de mayo a octubre de 2026.`};
  if(/\b(clima|temperatura|pronostico|receta|futbol|deporte|pelicula|musica|chiste|poema|presidente|elecciones|capital de|historia de|traduce|traduccion)\b/.test(query))
    return {html:'Ese tema está fuera de mi conocimiento en este prototipo. Solo puedo consultar los datos ficticios de TuQuipu y ayudarte con sus dashboards.'};
  const business=/\b(tuquipu|erp|empresa|dashboard|tablero|panel|dato|indicador|kpi|reporte|comprobante|factura|gast|egreso|costo|compr|proveedor|produccion|fabricacion|fabric|venta|vend|ingreso|despacho|despach|pedido|remision|transporte|importacion|publicidad|campana|nomina|planilla|personal|colaborador|merma|flujo|saldo|margen|liquidez|presupuesto|alerta|auditoria|inventario|stock|almacen|cliente|ganancia|usuario|tarea|automatizacion|registro)\w*/.test(query);
  if(!business)return {html:'No tengo información sobre ese tema. Mi conocimiento se limita a los datos ficticios de TuQuipu y a los dashboards disponibles en este prototipo.'};
  if(/\b(inventario|stock|almacen)\b/.test(query))return {html:'Ese tema pertenece a la empresa, pero no tengo registros de inventario o almacén en los datos disponibles del asistente.'};
  if(/dashboard|tablero|panel/.test(query)){
    if(/crea|crear|genera|generar|arma|armar|nuevo|disena|prepara/.test(query))return assistantCreateBoard(query);
    if(/lista|cuales|disponibles|tengo/.test(query)){
      const available=boards.filter(assistantCanSeeBoard);
      return {html:available.length?`Tienes ${available.length} dashboards disponibles: ${available.map(board=>esc(board.name)).join('; ')}.`:'No tienes dashboards disponibles.'};
    }
    const board=assistantFindExisting(query);
    return board?{html:'Encontré este dashboard en tu panel.',boardId:board.id}:{html:'No encontré un dashboard autorizado con ese tema.'};
  }
  const answer=assistantDataAnswer(query);
  if(answer.html.startsWith('Puedo consultar'))return {html:'La pregunta está relacionada con TuQuipu, pero no tengo datos suficientes para responderla con precisión. Puedes preguntarme por ventas, gastos, producción o despachos de mayo a octubre de 2026.'};
  return answer;
}
function assistantUnsupportedPeriod(query){
  const year=query.match(/\b20\d{2}\b/)?.[0];
  if(year&&year!=='2026')return `el año ${year}`;
  const month=query.match(/\b(enero|febrero|marzo|abril|noviembre|diciembre)\b/)?.[0];
  if(month)return month;
  if(/\b(hoy|ayer|manana|esta semana|ultima semana)\b/.test(query))return 'ese periodo diario o semanal';
  return null;
}
function assistantCharts(board){
  const allowed=new Set(permittedIndicators(board.items||[]).map(item=>item.name));
  const widgets=(board.widgets||[]).filter(item=>allowed.has(item.metric));
  const chosen=widgets.length?widgets:permittedIndicators(board.items||[]).slice(0,2).map((item,index)=>({type:index?'Línea':'Barras',metric:item.name,dimension:'Mes'}));
  return chosen.map(item=>`<article class="viz-card"><div class="viz-head"><div><span class="viz-kicker">${esc(item.type)} · ${esc(item.dimension)}</span><h3>${esc(item.metric)} por mes</h3></div></div>${assistantBoardGraphic(item,board)}<div class="viz-foot">TuQuipu · serie mensual ficticia · ${esc(board.months?.join(', ')||'May–Oct 2026')}</div></article>`).join('');
}
function assistantBoardGraphic(item,board){
  if(!board.months?.length)return graphic(item.type,item.metric,'Mes');
  const indices=board.months.map(month=>tuquipuMonths.findIndex(entry=>entry.period===month)).filter(index=>index>=0);
  const originalPeriods=[...periods],originalValues=samples[item.metric];
  try{
    periods.splice(0,periods.length,...indices.map(index=>originalPeriods[index]));
    if(originalValues)samples[item.metric]=indices.map(index=>originalValues[index]);
    return graphic(item.type,item.metric,'Mes');
  }finally{
    periods.splice(0,periods.length,...originalPeriods);
    if(originalValues)samples[item.metric]=originalValues;
  }
}
function assistantBoardCards(board){
  if(!board.months?.length)return kpiVisualCards(board.items);
  const index=tuquipuMonths.findIndex(month=>month.period===board.months.at(-1));
  return `<div class="kpi-visual-cards">${permittedIndicators(board.items).map((item,n)=>{
    const value=assistantMetricValue(item,index);
    return `<article class="kpi-visual-card kpi-color-${n%6}"><span class="kpi-card-symbol">${esc(item.symbol||'◈')}</span><div class="kpi-card-info"><strong>${esc(value)}</strong><span>${esc(item.name)}</span><small>${esc(board.months.at(-1))}</small></div></article>`;
  }).join('')}</div>`;
}
function assistantMetricValue(item,index){
  const month=tuquipuMonths[index];
  if(month){
    const amounts={ingresos:month.sales,gastos:month.outflows,flujo:month.sales-month.outflows};
    if(Object.hasOwn(amounts,item.id))return soles(amounts[item.id]);
  }
  const raw=samples[item.name]?.[index];
  if(raw===undefined)return item.value;
  if(['Ingresos','Gastos','Flujo neto'].includes(item.name))return soles(raw*1000);
  const percent=['Pedidos despachados','Merma de producción','Guías conformes','Margen neto','Ejecución presupuestal'];
  return `${Number(raw).toLocaleString('es-PE')}${percent.includes(item.name)?' %':''}`;
}
function assistantRenderExpanded(originButton){
  let overlay=document.getElementById('ai-dashboard-overlay');
  const board=assistantBoard(assistantExpandedBoard);
  if(!board||!assistantCanSeeBoard(board)){overlay?.remove();assistantExpandedBoard=null;return}
  if(!overlay){overlay=document.createElement('div');overlay.id='ai-dashboard-overlay';document.body.append(overlay)}
  const draft=assistantDraftBoards.has(board.id);
  overlay.innerHTML=`<div class="ai-dashboard-backdrop" data-ai-close></div><section class="ai-dashboard" role="dialog" aria-modal="true" aria-labelledby="ai-dashboard-title"><header class="ai-dashboard-header"><div><span>✦ ASISTENTE · TUQUIPU</span><h2 id="ai-dashboard-title">${esc(board.name)}</h2><p>${esc(board.description)}</p></div><button type="button" class="ai-dashboard-close" data-ai-close aria-label="Cerrar dashboard">×</button></header><div class="ai-dashboard-body"><p class="ai-dashboard-note">${draft?'Vista previa. Guarda este dashboard para encontrarlo en el panel.':'Dashboard disponible en tu panel.'} Datos ficticios de ${esc(board.months?.join(', ')||'mayo a octubre de 2026')}.</p>${assistantBoardCards(board)}<div class="ai-dashboard-charts">${assistantCharts(board)}</div></div><footer class="ai-dashboard-footer">${draft?`<button type="button" class="btn primary" data-ai-save="${esc(board.id)}">Guardar en Dashboards</button>`:`<button type="button" class="btn primary" data-ai-panel>Ir a Dashboards</button>`}<button type="button" class="btn" data-ai-close>Cerrar</button></footer></section>`;
  document.body.classList.add('ai-dashboard-visible');
  if(originButton&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
    const from=originButton.getBoundingClientRect(),to=overlay.querySelector('.ai-dashboard').getBoundingClientRect();
    overlay.style.setProperty('--ai-from-x',`${from.left+from.width/2-to.left-to.width/2}px`);
    overlay.style.setProperty('--ai-from-y',`${from.top+from.height/2-to.top-to.height/2}px`);
    overlay.style.setProperty('--ai-from-scale-x',String(Math.max(.05,from.width/to.width)));
    overlay.style.setProperty('--ai-from-scale-y',String(Math.max(.05,from.height/to.height)));
    overlay.classList.add('ai-dashboard-entering');
    setTimeout(()=>{if(overlay.isConnected)overlay.classList.remove('ai-dashboard-entering')},2600);
  }
}
function syncFloatingAssistant(){
  document.querySelector('#navigation [data-nav="asistente"]')?.remove();
  let root=document.getElementById('floating-assistant');
  if(!currentAccount||!canModule('asistente')){root?.remove();document.getElementById('ai-dashboard-overlay')?.remove();document.body.classList.remove('ai-dashboard-visible');floatingAssistantOpen=false;assistantExpandedBoard=null;return}
  if(!root){root=document.createElement('div');root.id='floating-assistant';document.body.append(root)}
  const messages=assistantConversation().map(entry=>`<div class="fa-message fa-user">${esc(entry.question)}</div><div class="fa-message fa-answer">${entry.pending?`<div class="fa-loading" role="status" style="--fa-wait:${entry.delay}ms"><span class="fa-loading-icon" aria-hidden="true">✦</span><span><strong>${entry.delay===5000?'Creando tu dashboard':'Consultando datos'}</strong><small>${entry.delay===5000?'Organizando indicadores y gráficos':'Revisando los meses seleccionados'}</small></span><i class="fa-loading-dot" aria-hidden="true"></i></div>`:`${entry.reply.html}${entry.reply.boardId?assistantPreview(assistantBoard(entry.reply.boardId)):''}`}</div>`).join('');
  root.innerHTML=`<section class="fa-panel" id="fa-panel" aria-label="Asistente de TuQuipu" ${floatingAssistantOpen?'':'hidden'}><header class="fa-header"><div><strong>✦ Asistente de TuQuipu</strong><small>Consultas y dashboards · datos de ejemplo</small></div><button type="button" class="fa-close" aria-label="Cerrar asistente">×</button></header><div class="fa-conversation" role="log" aria-live="polite"><div class="fa-message fa-answer">Hola. Elige los datos y meses que quieres consultar o incluir en un dashboard.</div>${messages}${assistantSetupMode?assistantSetupForm():''}</div><div class="fa-prompts"><button type="button" data-ai-setup="query">Elegir datos</button><button type="button" data-fa-prompt="Muéstrame los dashboards disponibles">Ver dashboards</button><button type="button" data-ai-setup="board">Crear dashboard</button></div><form id="floating-chat-form"><label class="fa-label" for="floating-question">Tu consulta</label><div class="fa-compose"><input id="floating-question" placeholder="Pregunta sobre TuQuipu..." value="${esc(floatingAssistantDraft)}" required><button type="button" class="fa-dictate" data-action="voice" aria-label="Dictar consulta" title="Dictar consulta">🎙</button><button type="submit" aria-label="Enviar consulta">➤</button></div></form></section><button type="button" class="fa-launcher" aria-label="${floatingAssistantOpen?'Cerrar asistente':'Abrir asistente'}" aria-controls="fa-panel" aria-expanded="${floatingAssistantOpen}">✦</button>`;
  if(assistantPending)root.querySelectorAll('.fa-prompts button,#floating-chat-form input,#floating-chat-form button').forEach(control=>control.disabled=true);
  if(caseState.voice==='Deshabilitado')root.querySelector('.fa-dictate').disabled=true;
  if(floatingAssistantOpen){const log=root.querySelector('.fa-conversation');log.scrollTop=log.scrollHeight}
  if(assistantExpandedBoard)assistantRenderExpanded();
}
floatingSend=function(text){
  if(!currentAccount||!canModule('asistente')||!text.trim())return;
  const question=text.trim();
  const delay=/\b(dashboard|tablero|panel)\b/i.test(question)&&/crea|crear|genera|generar|arma|armar|nuevo|disena|prepara/i.test(assistantNormalize(question))?5000:3000;
  assistantRun(question,()=>assistantReply(question),delay);
};
function assistantRun(question,work,delay){
  if(assistantPending){notify('Espera a que termine la solicitud actual');return}
  const accountId=currentAccount?.id;
  const entry={question,pending:true,delay,reply:null};
  assistantConversation().push(entry);state.messages.push(question);
  floatingAssistantDraft='';floatingAssistantOpen=true;assistantSetupMode=null;
  assistantPending=setTimeout(()=>{
    entry.pending=false;
    entry.reply=currentAccount?.id===accountId?work():{html:'La sesión cambió antes de terminar la solicitud.'};
    assistantPending=null;syncFloatingAssistant();
  },delay);
  syncFloatingAssistant();
}
function assistantSetupForm(){
  const available=permittedIndicators();
  const options=available.map(item=>`<label><input type="${assistantSetupMode==='board'?'checkbox':'radio'}" name="indicator" value="${esc(item.id)}" ${assistantSetupMode==='query'&&item.id==='gastos'?'checked':''}> ${esc(item.name)}</label>`).join('');
  const months=tuquipuMonths.map(month=>`<label><input type="checkbox" name="month" value="${esc(month.period)}"> ${esc(month.period.split(' ')[0])}</label>`).join('');
  return `<form id="ai-setup-form" class="fa-message fa-answer fa-setup"><strong>${assistantSetupMode==='board'?'¿Qué datos agregamos al dashboard?':'¿Qué datos quieres consultar?'}</strong><p>Selecciona ${assistantSetupMode==='board'?'uno o más indicadores':'un indicador'} y los meses. Si no marcas meses, usaré todos los disponibles.</p><div class="fa-setup-options">${options}</div><strong>Meses</strong><div class="fa-setup-months">${months}</div><button type="submit" class="fa-board-open">${assistantSetupMode==='board'?'Crear vista previa':'Consultar datos'} →</button></form>`;
}
function assistantSelectedIndicatorAnswer(id,months){
  const indicator=indicators.find(item=>item.id===id);
  if(!indicator||!hasResource('indicators',id))return {html:'No tienes acceso a ese indicador.'};
  const selected=months.length?tuquipuMonths.filter(month=>months.includes(month.period)):tuquipuMonths;
  const rows=selected.map(month=>{
    const index=tuquipuMonths.indexOf(month);
    return `<li>${esc(month.period)}: <strong>${esc(assistantMetricValue(indicator,index))}</strong></li>`;
  }).join('');
  return {html:`<strong>${esc(indicator.name)}</strong><ul class="fa-month-list">${rows}</ul><small class="fa-answer-source">Fuente: datos ficticios de TuQuipu</small>`};
}
document.addEventListener('click',event=>{
  const setup=event.target.closest('[data-ai-setup]');
  if(!setup)return;
  event.preventDefault();event.stopImmediatePropagation();
  assistantSetupMode=setup.dataset.aiSetup;floatingAssistantOpen=true;syncFloatingAssistant();
},true);
document.addEventListener('submit',event=>{
  if(event.target.id!=='ai-setup-form')return;
  event.preventDefault();event.stopImmediatePropagation();
  const form=event.target,items=[...form.querySelectorAll('[name="indicator"]:checked')].map(input=>input.value);
  if(!items.length){notify('Selecciona al menos un indicador');return}
  const months=[...form.querySelectorAll('[name="month"]:checked')].map(input=>input.value);
  const names=months.map(month=>month.split(' ')[0]).join(' y ');
  if(assistantSetupMode==='board'){
    const topic=assistantTopic(items.map(id=>indicators.find(item=>item.id===id)?.name||'').join(' '));
    const question=`Crea un dashboard de ${assistantTopicTitles[topic]}${names?' para '+names:''}`;
    assistantRun(question,()=>assistantCreateBoard(assistantNormalize(question),{items,months}),5000);
  }else{
    const indicator=indicators.find(item=>item.id===items[0]);
    const question=`${indicator.name}${names?' de '+names:''}`;
    assistantRun(question,()=>assistantSelectedIndicatorAnswer(indicator.id,months),3000);
  }
},true);
document.addEventListener('click',event=>{
  const open=event.target.closest('[data-ai-open]');
  const save=event.target.closest('[data-ai-save]');
  const close=event.target.closest('[data-ai-close]');
  const panel=event.target.closest('[data-ai-panel]');
  if(!open&&!save&&!close&&!panel)return;
  event.preventDefault();event.stopImmediatePropagation();
  if(open){const board=assistantBoard(open.dataset.aiOpen);if(assistantCanSeeBoard(board)){assistantExpandedBoard=board.id;assistantRenderExpanded(open);setTimeout(()=>{if(assistantExpandedBoard===board.id)document.querySelector('.ai-dashboard-close')?.focus()},650)}return}
  if(close){assistantExpandedBoard=null;document.getElementById('ai-dashboard-overlay')?.remove();document.body.classList.remove('ai-dashboard-visible');return}
  if(save){
    const board=assistantDraftBoards.get(save.dataset.aiSave);
    if(!board||!assistantCanSeeBoard(board))return;
    assistantDraftBoards.delete(board.id);
    boards.push(board);
    if(grants[state.role]&&!grants[state.role].boards.includes(board.id))grants[state.role].boards.push(board.id);
    notify('Dashboard guardado en tu panel');
    assistantRenderExpanded();syncFloatingAssistant();
    if(state.page==='dashboards')render();
    return;
  }
  if(panel){assistantExpandedBoard=null;document.getElementById('ai-dashboard-overlay')?.remove();document.body.classList.remove('ai-dashboard-visible');state.page='dashboards';floatingAssistantOpen=false;render()}
},true);
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&assistantExpandedBoard){assistantExpandedBoard=null;document.getElementById('ai-dashboard-overlay')?.remove();document.body.classList.remove('ai-dashboard-visible')}});
const assistantPreviousLogin=showLogin;
showLogin=function(...args){if(assistantPending){clearTimeout(assistantPending);assistantPending=null;assistantConversation().filter(entry=>entry.pending).forEach(entry=>{entry.pending=false;entry.reply={html:'La consulta se interrumpió al cerrar la sesión. Puedes volver a enviarla.'}})}assistantExpandedBoard=null;document.getElementById('ai-dashboard-overlay')?.remove();document.body.classList.remove('ai-dashboard-visible');return assistantPreviousLogin(...args)};
const assistantPreviousShowBoard=showBoard;
showBoard=function(id){
  const board=boards.find(item=>item.id===id);
  if(!board?.generated)return assistantPreviousShowBoard(id);
  if(!assistantCanSeeBoard(board))return notify('No tienes acceso a este dashboard');
  assistantExpandedBoard=id;assistantRenderExpanded();
};
if(currentAccount)syncFloatingAssistant();
