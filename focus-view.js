// Vista de lectura ampliada. Reutiliza los datos y permisos del prototipo.
let focusState=null;
let focusReturnFocus=null;
let focusCloseTimer=null;

function focusMetricId(name){return indicators.find(item=>item.name===name)?.id}
function focusCanRead(item){const id=focusMetricId(item.metric);return !!id&&hasResource('indicators',id)}
function focusUnit(metric){
  if(['Ingresos','Gastos','Flujo neto'].includes(metric))return 'miles de S/';
  if(['Margen neto','Ejecución presupuestal','Merma de producción','Pedidos despachados','Guías conformes'].includes(metric))return '%';
  if(metric==='Liquidez corriente')return 'veces';
  return 'unidades';
}
function focusFormat(value){return Number(value).toLocaleString('es-PE',{maximumFractionDigits:1})}
function focusSeries(item,board){
  let labels=item.dimension==='Categoría'?['Ventas','Servicios','Personal','Operaciones','Otros','Impuestos']:[...periods];
  let values=item.dimension==='Categoría'?(categorySamples[item.metric]||[]):(samples[item.metric]||[]);
  if(item.dimension==='Categoría'&&item.metric==='Gastos'&&typeof tuquipu!=='undefined'){
    labels=['Compras','Transporte','Planilla','Publicidad','Importaciones'];
    values=[tuquipu.purchases,tuquipu.transport,tuquipu.payroll,tuquipu.advertising,tuquipu.importCosts].map(value=>Math.round(value/1000));
  }
  if(item.dimension==='Mes'&&board?.months?.length&&typeof tuquipuMonths!=='undefined'){
    const indices=board.months.map(month=>tuquipuMonths.findIndex(entry=>entry.period===month)).filter(index=>index>=0);
    if(indices.length){labels=indices.map(index=>periods[index]);values=indices.map(index=>values[index])}
  }
  return {labels,values:values.filter(value=>Number.isFinite(Number(value))).map(Number),unit:focusUnit(item.metric)};
}
function focusSvg(item,series){
  const values=series.values,labels=series.labels;
  if(!values.length)return '<div class="empty">No hay una serie disponible para este indicador.</div>';
  const width=900,height=470,left=78,right=34,top=42,bottom=72;
  const plotWidth=width-left-right,plotHeight=height-top-bottom;
  const lo=Math.min(...values),hi=Math.max(...values),range=Math.max(hi-lo,1);
  const minimum=item.type==='Barras'?0:Math.max(0,Math.floor((lo-range*.55)*10)/10);
  const maximum=Math.ceil((hi+range*.22)*10)/10;
  const span=Math.max(maximum-minimum,1);
  const y=value=>top+plotHeight-(value-minimum)/span*plotHeight;
  const step=plotWidth/values.length;
  const x=index=>left+step*(index+.5);
  const grid=Array.from({length:5},(_,index)=>{
    const tick=minimum+(maximum-minimum)*(4-index)/4;
    const gy=top+plotHeight*index/4;
    return `<line x1="${left}" x2="${width-right}" y1="${gy}" y2="${gy}" stroke="var(--chart-grid,#e6edf0)"/><text x="${left-12}" y="${gy+5}" text-anchor="end" fill="#526982" font-size="15">${focusFormat(tick)}</text>`;
  }).join('');
  const xlabels=labels.map((label,index)=>`<text x="${x(index)}" y="${height-27}" text-anchor="middle" fill="#405771" font-size="16">${esc(label)}</text>`).join('');
  const content=item.type==='Barras'?values.map((value,index)=>{
    const barWidth=Math.min(70,step*.58),barHeight=Math.max(0,top+plotHeight-y(value));
    return `<rect class="focus-svg-bar" data-focus-point="${index}" tabindex="0" aria-label="${esc(labels[index])}: ${focusFormat(value)} ${esc(series.unit)}" x="${x(index)-barWidth/2}" y="${y(value)}" width="${barWidth}" height="${barHeight}" rx="6" fill="var(--dv-series-${index%6+1},var(--chart-series-${index%10+1}))"><title>${esc(labels[index])}: ${focusFormat(value)} ${esc(series.unit)}</title></rect><text class="focus-svg-value" x="${x(index)}" y="${Math.max(24,y(value)-11)}" text-anchor="middle" fill="#203b5a" font-size="16" font-weight="700">${focusFormat(value)}</text>`;
  }).join(''):(()=>{
    const points=values.map((value,index)=>`${x(index)},${y(value)}`).join(' ');
    const area=item.type==='Área'?`<polygon class="focus-svg-area" points="${x(0)},${top+plotHeight} ${points} ${x(values.length-1)},${top+plotHeight}" fill="var(--dv-fill,var(--chart-fill,#dcefed))" opacity=".72"/>`:'';
    const dots=values.map((value,index)=>`<circle class="focus-svg-point" data-focus-point="${index}" tabindex="0" aria-label="${esc(labels[index])}: ${focusFormat(value)} ${esc(series.unit)}" cx="${x(index)}" cy="${y(value)}" r="7" fill="var(--dv-bg,#102035)" stroke="var(--dv-line,var(--ui-accent,#277da1))" stroke-width="3"><title>${esc(labels[index])}: ${focusFormat(value)} ${esc(series.unit)}</title></circle><text class="focus-svg-value" x="${x(index)}" y="${Math.max(24,y(value)-15)}" text-anchor="middle" fill="#203b5a" font-size="15" font-weight="700">${focusFormat(value)}</text>`).join('');
    return `${area}<polyline class="focus-svg-line" points="${points}" fill="none" stroke="var(--dv-line,var(--ui-accent,#277da1))" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>${dots}`;
  })();
  return `<svg class="focus-svg" data-focus-type="${esc(item.type)}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(item.metric)} por ${esc(item.dimension.toLowerCase())}: ${values.map((value,index)=>`${labels[index]} ${focusFormat(value)}`).join(', ')}"><title>${esc(item.metric)} por ${esc(item.dimension.toLowerCase())}</title>${grid}<line x1="${left}" x2="${width-right}" y1="${top+plotHeight}" y2="${top+plotHeight}" stroke="#9cadba"/>${content}${xlabels}</svg>`;
}
function focusGraphic(item,series){
  if(['Barras','Línea','Área'].includes(item.type))return focusSvg(item,series);
  return graphic(item.type,item.metric,item.dimension);
}
function focusInsight(item,series){
  const values=series.values,labels=series.labels;
  if(!values.length)return 'Este indicador no tiene una serie de ejemplo disponible para analizar.';
  if(item.dimension==='Categoría'){
    const topIndex=values.indexOf(Math.max(...values));
    return `En el desglose de ejemplo de ${esc(item.metric.toLowerCase())}, <strong>${esc(labels[topIndex])}</strong> presenta el valor más alto (${focusFormat(values[topIndex])} ${esc(series.unit)}).`;
  }
  const first=values[0],last=values.at(-1),change=last-first;
  const direction=change>0?'aumenta':change<0?'disminuye':'permanece igual';
  return `La serie de <strong>${esc(item.metric.toLowerCase())}</strong> ${direction} de ${focusFormat(first)} a ${focusFormat(last)} ${esc(series.unit)} entre ${esc(labels[0])} y ${esc(labels.at(-1))}.`;
}
function focusDataTable(series){
  if(!series.values.length)return '';
  return `<details class="focus-data"><summary>Ver datos del gráfico</summary><div class="table-wrap"><table><thead><tr><th>Periodo o categoría</th><th>Valor (${esc(series.unit)})</th></tr></thead><tbody>${series.values.map((value,index)=>`<tr><td>${esc(series.labels[index])}</td><td>${focusFormat(value)}</td></tr>`).join('')}</tbody></table></div></details>`;
}
function focusBoardWidgets(board){
  const allowed=permittedIndicators(board.items||[]);
  const configured=(board.widgets||[]).filter(focusCanRead);
  if(configured.length)return configured;
  const preferred=board.id==='contable'?['Liquidez corriente','Gastos','Ejecución presupuestal']:board.id==='financiero'?['Ingresos','Gastos','Ejecución presupuestal']:['Ingresos','Flujo neto','Gastos'];
  const ordered=[...preferred.map(name=>allowed.find(item=>item.name===name)).filter(Boolean),...allowed.filter(item=>!preferred.includes(item.name))];
  return ordered.slice(0,3).map((indicator,index)=>({type:index===0?'Barras':index===1?'Línea':'Área',metric:indicator.name,dimension:'Mes'}));
}
function focusSparkline(series){
  const values=series.values;
  if(values.length<2)return '';
  const low=Math.min(...values),span=Math.max(Math.max(...values)-low,1);
  const points=values.map((value,index)=>`${5+index*140/(values.length-1)},${32-(value-low)/span*27}`).join(' ');
  return `<svg viewBox="0 0 150 38" aria-hidden="true"><polyline points="${points}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}
function focusMarkup(){
  const model=focusState,widgets=model.widgets,selected=widgets[model.selected]||widgets[0];
  const series=selected?focusSeries(selected,model.board):null;
  const heading=model.title||(model.kind==='chart'?'Evolución financiera':model.board?.name||'Vista previa del tablero');
  const description=model.board?.description||'Explora los indicadores disponibles para tu perfil.';
  const indicator=selected?indicators.find(item=>item.name===selected.metric):null;
  const latest=series?.values.at(-1);
  const mainValue=indicator?.value||(Number.isFinite(latest)?`${focusFormat(latest)} ${series.unit}`:'—');
  const changeText=selected?focusChangeText(selected,series):'Serie de ejemplo';
  const source=selected?focusSource(selected,model.board):'May–Oct 2026';
  const switches=widgets.length>1?`<div class="focus-switches" role="group" aria-label="Visualizaciones del tablero">${widgets.map((item,index)=>{
    const itemSeries=focusSeries(item,model.board);
    const itemIndicator=indicators.find(indicator=>indicator.name===item.metric);
    return `<button type="button" class="focus-switch" data-focus-switch="${index}" aria-pressed="${index===model.selected}" aria-label="Ver ${esc(item.metric)} en gráfico de ${esc(item.type.toLowerCase())}"><span class="focus-switch-index">0${index+1} / ${esc(item.type.toUpperCase())}</span><strong>${esc(item.metric)}</strong><span class="focus-switch-bottom"><b>${esc(itemIndicator?.value||(itemSeries.values.length?focusFormat(itemSeries.values.at(-1)):'—'))}</b>${focusMiniChart(item,itemSeries)}</span></button>`;
  }).join('')}</div>`:'';
  const chart=selected?`<section class="focus-chart-surface" tabindex="-1" aria-label="Gráfico de ${esc(selected.metric)}"><div class="focus-chart-heading"><div><span>INDICADOR ACTIVO · ${esc(selected.type.toUpperCase())}</span><h2>${esc(focusChartTitle(selected))}</h2></div><small>${esc(focusDisplayUnit(selected,series))} · ${esc(source)}</small></div><div class="focus-chart">${focusGraphic(selected,series)}<div class="focus-tooltip" role="status" hidden></div></div><div class="focus-chart-foot"><span><i aria-hidden="true"></i>${esc(focusFootnote(selected))}</span><span>Valores exactos al tocar el gráfico</span></div></section>${switches}${focusDataTable(series)}`:'<div class="empty">No hay visualizaciones autorizadas para mostrar.</div>';
  const insight=selected?focusInsight(selected,series):'El tablero no contiene indicadores disponibles para tu perfil.';
  const backLabel=model.kind==='builder'||model.source==='builder'?'Volver al lienzo':'Volver a Dashboards';
  return `<div class="focus-backdrop" data-focus-close></div><section class="focus-window" role="dialog" aria-modal="true" aria-labelledby="focus-title"><header class="focus-top"><div class="focus-identity"><span class="focus-brand">TUQUIPU</span><span class="focus-divider" aria-hidden="true"></span><span class="focus-mode">Sala de análisis</span></div><div class="focus-top-actions"><span class="focus-theme-note"><i aria-hidden="true"></i>Paleta activa</span><button type="button" class="focus-back" data-focus-close>${backLabel}</button><button type="button" class="focus-close" data-focus-close aria-label="Cerrar vista ampliada">×</button></div></header><div class="focus-layout"><div class="focus-main"><div class="focus-stage-head"><div><span class="focus-kicker">${model.kind==='builder'?'CONSTRUCTOR VISUAL':model.kind==='board'?'DASHBOARD FINANCIERO':'GRÁFICO AMPLIADO'} · DATOS DE EJEMPLO</span><h1 class="focus-title" id="focus-title">${esc(heading)}</h1><p class="focus-subtitle">${esc(description)}</p></div><div class="focus-stage-count"><strong>0${model.selected+1}<span> / 0${widgets.length}</span></strong><div class="focus-stage-steps" aria-hidden="true">${widgets.map((_,index)=>`<i class="${index===model.selected?'active':''}"></i>`).join('')}</div></div></div>${selected?`<div class="focus-reading"><div><span>${esc(selected.metric.toUpperCase())} · ${esc(selected.dimension.toUpperCase())}</span><strong>${esc(mainValue)}</strong></div><p>${esc(changeText)}</p></div>`:''}${chart}</div><aside class="focus-ai" aria-label="Análisis contextual"><div class="focus-ai-intro"><span class="focus-ai-label">✦ LECTURA ASISTIDA</span><h2>Lo que cuentan<br>los datos.</h2><p>Una interpretación de la serie seleccionada.</p></div><div class="focus-ai-card focus-ai-primary"><span class="focus-ai-card-index">${selected?focusInsightLabel(selected):'01 / TENDENCIA'}</span><h3>Lectura del periodo</h3><p>${insight}</p></div>${selected?focusEvidence(selected,series):''}<div class="focus-ai-card focus-ai-next"><span class="focus-ai-card-index">02 / SIGUIENTE LECTURA</span><h3>Qué revisar</h3><p>${selected?focusNextStep(selected,series):'Consulta los datos disponibles.'}</p></div><div class="focus-ai-source">Datos ficticios de TuQuipu. Esta lectura se calcula con la serie de ejemplo; no es una respuesta de IA conectada a datos reales.</div>${selected&&canModule('asistente')?`<button type="button" class="focus-question" data-focus-question="${esc(selected.metric)}">Preguntar sobre ${esc(selected.metric.toLowerCase())} →</button><div class="focus-ai-answer" id="focus-ai-answer" hidden></div>`:''}</aside></div></section>`;
}
function focusRender(){
  const overlay=document.getElementById('focus-overlay');
  if(!overlay||!focusState)return;
  const mainScroll=overlay.querySelector('.focus-main')?.scrollTop||0;
  const asideScroll=overlay.querySelector('.focus-ai')?.scrollTop||0;
  const mobileScroll=overlay.querySelector('.focus-layout')?.scrollTop||0;
  overlay.innerHTML=focusMarkup();
  overlay.querySelector('.focus-main').scrollTop=mainScroll;
  overlay.querySelector('.focus-ai').scrollTop=asideScroll;
  overlay.querySelector('.focus-layout').scrollTop=mobileScroll;
}
function focusOpen(model,origin){
  clearTimeout(focusCloseTimer);
  focusState={...model,selected:0};
  focusReturnFocus=origin?.closest('button')||document.activeElement||origin;
  let overlay=document.getElementById('focus-overlay');
  if(!overlay){overlay=document.createElement('div');overlay.id='focus-overlay';overlay.className='focus-overlay';document.body.append(overlay)}
  overlay.classList.remove('focus-closing');
  overlay.classList.remove('focus-ready');
  document.body.classList.add('focus-visible');
  focusRender();
  window.setTimeout(()=>{if(overlay.isConnected)overlay.classList.add('focus-ready')},380);
  const from=origin?.getBoundingClientRect(),to=overlay.querySelector('.focus-window').getBoundingClientRect();
  if(from&&to.width&&to.height){
    overlay.style.setProperty('--focus-from-x',`${from.left+from.width/2-to.left-to.width/2}px`);
    overlay.style.setProperty('--focus-from-y',`${from.top+from.height/2-to.top-to.height/2}px`);
    overlay.style.setProperty('--focus-scale-x',String(Math.max(.22,from.width/to.width)));
    overlay.style.setProperty('--focus-scale-y',String(Math.max(.22,from.height/to.height)));
  }
  overlay.querySelector('.focus-close')?.focus();
}
function focusPointTooltip(target){
  const chart=target?.closest('.focus-chart');
  const tooltip=chart?.querySelector('.focus-tooltip');
  if(!tooltip)return;
  const label=target.getAttribute('aria-label')||target.querySelector('title')?.textContent;
  if(!label)return;
  const point=target.getBoundingClientRect(),bounds=chart.getBoundingClientRect();
  tooltip.textContent=label;
  tooltip.style.left=`${Math.max(chart.scrollLeft+80,Math.min(chart.scrollLeft+bounds.width-80,point.left+point.width/2-bounds.left+chart.scrollLeft))}px`;
  tooltip.style.top=`${Math.max(32,point.top-bounds.top)}px`;
  tooltip.hidden=false;
}
function focusHideTooltip(target){
  const tooltip=target?.closest('.focus-chart')?.querySelector('.focus-tooltip');
  if(tooltip)tooltip.hidden=true;
}
function focusClose(){
  const overlay=document.getElementById('focus-overlay');
  if(!overlay)return;
  overlay.classList.add('focus-closing');
  const delay=window.matchMedia('(prefers-reduced-motion: reduce)').matches?110:170;
  focusCloseTimer=setTimeout(()=>{
    overlay.remove();focusState=null;document.body.classList.remove('focus-visible');
    if(focusReturnFocus?.isConnected)focusReturnFocus.focus();
    focusReturnFocus=null;
  },delay);
}
function focusInject(){
  if(!currentAccount)return;
  const panel=document.querySelector('#view .dash-chart-panel .dash-panel-heading');
  if(panel&&!panel.querySelector('[data-focus-chart]')){
    const button=document.createElement('button');button.type='button';button.className='focus-entry';button.dataset.focusChart='dashboard';button.textContent='⤢ Ampliar gráfico';panel.append(button);
  }
  const builderTitle=document.querySelector('#view .builder-title');
  if(builderTitle&&!builderTitle.querySelector('[data-focus-builder]')){
    const button=document.createElement('button');button.type='button';button.className='focus-entry';button.dataset.focusBuilder='';button.textContent='⤢ Ver tablero completo';builderTitle.append(button);
  }
  document.querySelectorAll('#view .builder-widgets .viz-card').forEach(card=>{
    if(card.querySelector('[data-focus-widget]'))return;
    const index=card.querySelector('[data-widget-remove]')?.dataset.widgetRemove;
    if(index===undefined)return;
    const button=document.createElement('button');button.type='button';button.className='focus-entry';button.dataset.focusWidget=index;button.textContent='⤢ Ampliar';button.setAttribute('aria-label',`Ampliar gráfico ${card.querySelector('h3')?.textContent||''}`);
    card.querySelector('.viz-head')?.append(button);
  });
  document.querySelectorAll('#view .dash-board-row [data-board]').forEach(button=>{button.textContent='Ver pantalla completa →'});
}

const focusPreviousRender=render;
render=function(){focusPreviousRender();focusInject()};
const focusPreviousShowBoard=showBoard;
showBoard=function(id){
  const board=boards.find(item=>item.id===id);
  if(!board)return focusPreviousShowBoard(id);
  if(!hasResource('boards',id)||!canModule('dashboards'))return notify('No tienes acceso a este dashboard');
  focusOpen({kind:'board',board,widgets:focusBoardWidgets(board)},document.querySelector(`[data-board="${CSS.escape(id)}"]`));
};
document.addEventListener('click',event=>{
  const point=event.target.closest('#focus-overlay [data-focus-point]');
  if(point){focusPointTooltip(point);return}
  const close=event.target.closest('#focus-overlay [data-focus-close]');
  if(close){event.preventDefault();focusClose();return}
  const switchButton=event.target.closest('#focus-overlay [data-focus-switch]');
  if(switchButton&&focusState){focusState.selected=Number(switchButton.dataset.focusSwitch);focusRender();const overlay=document.getElementById('focus-overlay');overlay?.querySelector('.focus-chart-surface')?.focus({preventScroll:true});overlay?.querySelector('.focus-main')?.scrollTo({top:0,behavior:'instant'});overlay?.querySelector('.focus-layout')?.scrollTo({top:0,behavior:'instant'});return}
  const question=event.target.closest('#focus-overlay [data-focus-question]');
  if(question){
    const answer=document.getElementById('focus-ai-answer');
    if(answer){const response=assistantReply(`Explícame ${question.dataset.focusQuestion}`);answer.innerHTML=response.html;answer.hidden=false;question.disabled=true}
    return;
  }
  const dashboard=event.target.closest('#view [data-focus-chart]');
  if(dashboard){
    const visible=permittedIndicators(boards.filter(board=>hasResource('boards',board.id)).flatMap(board=>board.items||[]));
    const item=['Ingresos','Gastos','Flujo neto'].map(name=>visible.find(indicator=>indicator.name===name)).find(Boolean);
    if(item)focusOpen({kind:'chart',widgets:[{type:'Barras',metric:item.name,dimension:'Mes'}]},dashboard.closest('.dash-chart-panel'));
    return;
  }
  const widgetButton=event.target.closest('#view [data-focus-widget]');
  if(widgetButton){
    const item=state.widgets[Number(widgetButton.dataset.focusWidget)];
    if(item&&focusCanRead(item))focusOpen({kind:'chart',source:'builder',title:`${item.metric} por ${item.dimension.toLowerCase()}`,widgets:[item]},widgetButton.closest('.viz-card'));
    return;
  }
  const builder=event.target.closest('#view [data-focus-builder]');
  if(builder){
    const widgets=state.widgets.filter(focusCanRead);
    const board={name:state.dashboardName||'Mi tablero financiero',items:permittedIndicators().map(item=>item.id)};
    focusOpen({kind:'builder',board,widgets},document.querySelector('.builder-work'));
  }
});
document.addEventListener('pointerover',event=>{
  const point=event.target.closest?.('#focus-overlay [data-focus-point]');
  if(point)focusPointTooltip(point);
});
document.addEventListener('pointerout',event=>{
  const point=event.target.closest?.('#focus-overlay [data-focus-point]');
  if(point)focusHideTooltip(point);
});
document.addEventListener('focusin',event=>{
  const point=event.target.closest?.('#focus-overlay [data-focus-point]');
  if(point)focusPointTooltip(point);
});
document.addEventListener('focusout',event=>{
  const point=event.target.closest?.('#focus-overlay [data-focus-point]');
  if(point)focusHideTooltip(point);
});
document.addEventListener('keydown',event=>{
  const overlay=document.getElementById('focus-overlay');
  if(!overlay)return;
  if(event.key==='Escape'){event.preventDefault();focusClose();return}
  if(event.key!=='Tab')return;
  const controls=[...overlay.querySelectorAll('button:not([disabled]),summary,[href],input,select,[tabindex]:not([tabindex="-1"])')].filter(item=>item.getClientRects().length);
  if(!controls.length)return;
  const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
});
focusInject();
