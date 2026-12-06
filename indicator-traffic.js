// Lectura visual de los indicadores del prototipo. Las reglas sin meta oficial se identifican como criterios de demostración.
const indicatorPeriodLabels=tuquipuMonths.map(m=>m.period.split(' ')[0]);
const indicatorNumber=n=>Number(n).toLocaleString('es-PE',{maximumFractionDigits:1});
const indicatorPercent=n=>`${indicatorNumber(n)} %`;
const indicatorMoney=n=>soles(Math.round(n));
const indicatorValue=i=>{const raw=String(i.value).replace(/[^\d,.-]/g,'');return Number(raw.includes('.')?raw.replace(/,/g,''):raw.match(/,\d{3}$/)?raw.replace(',',''):raw.replace(',','.'))};
const indicatorDelta=(a,b)=>(a-b)/Math.abs(b||1)*100;
const indicatorLast=tuquipuMonths.at(-1),indicatorPrior=tuquipuMonths.at(-2);

function indicatorDefinition(i){
  const m=indicatorLast,p=indicatorPrior,v=indicatorValue(i);
  const base={source:'Datos de ejemplo · TuQuipu',formula:i.detail,rule:'El resultado debe calcularse y validarse antes de compararlo con un umbral.',note:'Amarillo significa sin evaluar cuando aún no hay un resultado; no implica una falla.',next:'Confirma la fuente y define una regla de evaluación con Finanzas.',series:null,steps:null,level:'yellow',label:'Sin evaluar',summary:'El indicador aún no tiene una regla verificable en esta demostración.'};
  if(!Number.isFinite(v))return {...base,summary:'El valor está pendiente o no es numérico. Se necesita un cálculo antes de evaluarlo.'};
  switch(i.id){
    case 'ingresos':{
      const change=indicatorDelta(m.sales,p.sales),level=change>=0?'green':change>=-5?'yellow':'red';
      return {...base,source:'Ventas · TuQuipu ERP',formula:'Total de ventas facturadas del periodo.',rule:'Comparación mensual de ejemplo: crecimiento = verde; caída hasta 5 % = amarillo; caída mayor = rojo.',series:tuquipuMonths.map(x=>x.sales/1000),unit:'miles de S/',level,label:level==='green'?'En crecimiento':'Revisar evolución',summary:`Los ingresos de octubre son ${indicatorMoney(m.sales)}; frente a septiembre varían ${indicatorPercent(change)}.`,next:'Revisar pedidos y facturación del cierre comercial.'};
    }
    case 'gastos':{
      const change=indicatorDelta(m.outflows,p.outflows),level=change<=0?'green':change<=10?'yellow':'red';
      return {...base,source:'Compras, transporte, planilla, publicidad e importaciones',formula:'Suma de los cinco rubros de egresos del periodo.',rule:'Vigilancia de ejemplo: sin aumento = verde; aumento hasta 10 % = amarillo; aumento mayor = rojo. No equivale a una meta presupuestal.',series:tuquipuMonths.map(x=>x.outflows/1000),unit:'miles de S/',level,label:level==='green'?'Sin aumento':'Revisar aumento',summary:`Los egresos son ${indicatorMoney(m.outflows)}; la variación frente a septiembre es ${change>=0?'+':''}${indicatorPercent(change)}. Se requiere contexto operativo.`,next:'Desglosar compras y demás rubros antes de concluir si existe una desviación.'};
    }
    case 'flujo':{
      const current=m.sales-m.outflows,previous=p.sales-p.outflows,level=current<0?'red':current<previous?'yellow':'green';
      return {...base,source:'Ventas y egresos · corte mensual',formula:'Ingresos menos egresos registrados; saldo ilustrativo, no utilidad contable.',rule:'Saldo negativo = rojo; positivo que cae = amarillo; positivo estable o creciente = verde.',series:tuquipuMonths.map(x=>(x.sales-x.outflows)/1000),unit:'miles de S/',level,label:level==='green'?'Saldo favorable':'Revisar saldo',summary:`El saldo ilustrativo es ${indicatorMoney(current)}. Cambió ${indicatorMoney(current-previous)} frente a septiembre.`,next:'Consultar la composición de ingresos y egresos en el dashboard financiero.'};
    }
    case 'liquidez':{
      const level=v>=1.3?'green':v>=1.1?'yellow':'red';
      return {...base,source:'Razón financiera de ejemplo',formula:'Activo corriente ÷ pasivo corriente.',rule:'Meta existente ≥ 1,30; banda preventiva de ejemplo 1,10–1,29.',steps:[['Referencia','1,30'],['Valor actual',i.value],['Diferencia',`${indicatorNumber(v-1.3)} veces`]],level,label:level==='green'?'Dentro de meta':'Fuera de meta',summary:`La liquidez es ${i.value} veces, ${indicatorNumber(Math.abs(v-1.3))} ${v>=1.3?'por encima':'por debajo'} de la meta de 1,30.`,next:'Validar los saldos corrientes antes de tomar una decisión de liquidez.'};
    }
    case 'margen':{
      const rate=(m.sales-m.outflows)/m.sales*100,level=rate>=20?'green':rate>=15?'yellow':'red';
      return {...base,source:'Ventas y egresos · corte mensual',formula:'Saldo ilustrativo ÷ ingresos × 100. No representa utilidad neta contable.',rule:'Referencia visual de 20 % indicada en el prototipo; banda preventiva 15–20 % de ejemplo.',series:tuquipuMonths.map(x=>(x.sales-x.outflows)/x.sales*100),unit:'%',level,label:level==='green'?'Sobre referencia':'Revisar proporción',summary:`El saldo sobre ventas es ${indicatorPercent(rate)}. Se muestra como aproximación ilustrativa, no como margen neto contable.`,next:'Confirmar costos y partidas contables antes de usarlo como margen neto.'};
    }
    case 'presupuesto':{
      const level=v<=90?'green':v<=100?'yellow':'red';
      return {...base,source:'Ejecución presupuestal de ejemplo',formula:'Gasto ejecutado ÷ presupuesto × 100.',rule:'Umbral existente ≤ 90 %; de 90 % a 100 % = atención; superior a 100 % = rojo.',steps:[['Umbral','90 %'],['Ejecutado',i.value],['Diferencia',`+${indicatorNumber(v-90)} pp`]],level,label:level==='yellow'?'Supera umbral':level==='green'?'Dentro del umbral':'Exceso presupuestal',summary:`La ejecución es ${i.value}, ${indicatorNumber(Math.abs(v-90))} puntos porcentuales ${v>90?'sobre':v<90?'bajo':'en'} el umbral del 90 %.`,next:'Revisar partidas antes del siguiente compromiso de gasto.'};
    }
    case 'unidades':{
      const change=indicatorDelta(m.units,p.units),level=change>=0?'green':change>=-5?'yellow':'red';
      return {...base,source:'Producción · órdenes cerradas',formula:'Unidades fabricadas en el mes.',rule:'Comparación mensual de ejemplo: crecimiento = verde; caída hasta 5 % = amarillo; caída mayor = rojo.',series:tuquipuMonths.map(x=>x.units),unit:'unidades',level,label:level==='green'?'Producción creciente':'Revisar producción',summary:`Se fabricaron ${indicatorNumber(m.units)} unidades, una variación de ${indicatorPercent(change)} respecto de septiembre.`,next:'Relacionar la producción con capacidad, pedidos y merma.'};
    }
    case 'cumplimiento':{
      const pending=m.orders-m.delivered,level=pending===0?'green':'yellow';
      return {...base,source:'Transporte · pedidos',formula:'Pedidos despachados ÷ pedidos totales × 100.',rule:'Hay 5 pedidos sin despacho; no consta su antigüedad. La alerta existente requiere más de 48 horas, por lo que se marca seguimiento y no incumplimiento.',series:tuquipuMonths.map(x=>x.delivered/x.orders*100),unit:'%',steps:[['Pedidos',m.orders],['Despachados',m.delivered],['Pendientes',pending]],level,label:pending?'Pendientes por revisar':'Todos despachados',summary:`Se despacharon ${m.delivered} de ${m.orders} pedidos (${indicatorPercent(m.delivered/m.orders*100)}). Quedan ${pending} pendientes.`,next:'Comprobar si alguno de los pedidos pendientes supera 48 horas.'};
    }
    case 'merma':{
      const level=v>4?'red':v>=3?'yellow':'green';
      return {...base,source:'Producción · lote OP-2026-0312',formula:'690 unidades de merma ÷ 19 190 unidades iniciadas × 100.',rule:'Alerta existente: merma > 4 %. Banda preventiva 3–4 % de ejemplo.',steps:[['Iniciadas','19 190'],['Merma','690'],['Tasa',i.value]],level,label:level==='yellow'?'Cerca del umbral':level==='green'?'Bajo umbral':'Alerta de merma',summary:`La merma es ${i.value}. ${level==='red'?'Supera la alerta del 4 %.':level==='yellow'?'Está dentro de la banda preventiva, cerca de la alerta del 4 %.':'Permanece bajo la banda preventiva y la alerta del 4 %.'}`,next:'Revisar el lote y las causas de pérdida antes del próximo cierre.'};
    }
    case 'proveedores':{
      const pending=24-22;
      return {...base,source:'Proveedores · registro de ejemplo',formula:'Proveedores activos; 22 evaluados y 2 pendientes de homologación.',rule:'Sin meta formal. Los pendientes de homologación se marcan para seguimiento.',steps:[['Activos',24],['Evaluados',22],['Por homologar',pending]],level:pending?'yellow':'green',label:pending?'Homologación pendiente':'Todos evaluados',summary:`Hay 24 proveedores activos; ${pending} aún requieren homologación.`,next:'Completar la documentación de los dos proveedores pendientes.'};
    }
    case 'compras':{
      const pending=48-43;
      return {...base,source:'Compras · órdenes',formula:'Órdenes registradas; 43 recibidas y 5 en tránsito.',rule:'Sin antigüedad de cada orden. La alerta existente se activa si una orden permanece abierta más de 7 días.',steps:[['Órdenes',48],['Recibidas',43],['En tránsito',pending]],level:'yellow',label:'Recepción pendiente',summary:`De 48 órdenes, 43 están recibidas y ${pending} siguen en tránsito.`,next:'Verificar si alguna orden en tránsito lleva más de 7 días abierta.'};
    }
    case 'remisiones':{
      const observed=127-123,level=observed>3?'red':observed?'yellow':'green';
      return {...base,source:'Remisión · guías',formula:'Guías conformes ÷ guías emitidas × 100.',rule:'Alerta configurada en el prototipo: más de 3 guías observadas.',steps:[['Guías',127],['Conformes',123],['Observadas',observed]],level,label:level==='red'?'Alerta activa':'En seguimiento',summary:`Hay ${observed} guías observadas de 127. Se supera el límite configurado de 3.`,next:'Abrir las cuatro observaciones y confirmar su resolución.'};
    }
    case 'publicidad':{
      const conversion=73/420*100,level=conversion<2?'red':conversion<3?'yellow':'green';
      return {...base,source:'Publicidad · campaña Octubre Saludable',formula:'73 pedidos atribuidos a la campaña; conversión de referencia = pedidos ÷ 420 consultas.',rule:'Alerta existente: conversión inferior a 2 %. Banda preventiva 2–3 % de ejemplo.',steps:[['Consultas',420],['Pedidos',73],['Conversión',indicatorPercent(conversion)]],level,label:level==='green'?'Conversión sobre alerta':'Revisar conversión',summary:`La campaña atribuye 73 pedidos a 420 consultas: ${indicatorPercent(conversion)} de conversión ilustrativa.`,next:'Validar la atribución de pedidos y el periodo de la campaña.'};
    }
    case 'importaciones':{
      return {...base,source:'Importaciones · expedientes',formula:'Expedientes pendientes en aduana.',rule:'La alerta existente exige más de 5 días detenido; no hay fecha de permanencia en la muestra.',steps:[['Expedientes',3],['Nacionalizados',2],['En aduana',1]],level:'yellow',label:'Expediente pendiente',summary:'De 3 expedientes, 2 están nacionalizados y 1 permanece en aduana.',next:'Revisar la fecha de ingreso del expediente antes de activar la alerta de 5 días.'};
    }
    case 'dotacion':{
      const absence=3/64*100,level=absence>5?'red':absence>=4?'yellow':'green';
      return {...base,source:'Recursos Humanos · plantilla',formula:'Colaboradores activos; ausencias = 3 personas de una plantilla de 64.',rule:'Alerta existente: ausencias > 5 %. Banda preventiva 4–5 % de ejemplo.',steps:[['Plantilla',64],['Activos',61],['De licencia',3]],level,label:level==='yellow'?'Cerca del umbral':level==='green'?'Bajo umbral':'Alerta de ausencias',summary:`Hay 61 colaboradores activos y 3 de licencia (${indicatorPercent(absence)} de la plantilla).`,next:'Confirmar cobertura de turnos y duración de las licencias.'};
    }
    default:return base;
  }
}

function indicatorSignal(level,small=false){
  return `<div class="indicator-signal ${small?'indicator-signal-small':''}" role="img" aria-label="Semáforo ${level==='green'?'verde':level==='red'?'rojo':'amarillo'}"><i class="red ${level==='red'?'lit':''}"></i><i class="yellow ${level==='yellow'?'lit':''}"></i><i class="green ${level==='green'?'lit':''}"></i></div>`;
}
function indicatorCard(i,index){
  const d=indicatorDefinition(i);
  return `<article class="kpi-visual-card indicator-card" data-indicator-card="${esc(i.id)}" data-status="${d.level}"><div class="indicator-card-inner"><button type="button" class="indicator-card-face indicator-card-front" data-indicator-flip="${esc(i.id)}" aria-label="Consultar ${esc(i.name)}, ${esc(d.label)}"><span class="indicator-card-top"><span class="indicator-card-index">INDICADOR ${String(index+1).padStart(2,'0')}</span><span class="indicator-card-mini" aria-label="${esc(d.label)}"><i></i>${esc(d.label)}</span></span><span class="indicator-card-title">${esc(i.name)}</span><strong>${esc(i.value)}</strong><span class="indicator-card-detail">${esc(i.detail)}</span><span class="indicator-card-hint">Consultar estado <b>↗</b></span></button><div class="indicator-card-face indicator-card-back" aria-hidden="true">${indicatorSignal(d.level,true)}<strong>${esc(d.label)}</strong><p>${esc(d.summary)}</p><div class="indicator-card-actions"><button type="button" data-indicator-open="${esc(i.id)}" disabled>Abrir análisis →</button><button type="button" data-indicator-unflip="${esc(i.id)}" aria-label="Volver a ${esc(i.name)}" disabled>↶</button></div></div></div></article>`;
}
kpiVisualCards=function(ids){
  const list=permittedIndicators(ids);
  return list.length?`<div class="kpi-visual-cards indicator-card-grid">${list.map(indicatorCard).join('')}</div>`:'<div class="empty">No hay indicadores autorizados para este perfil.</div>';
};
function indicatorTrendSvg(d){
  const values=d.series,lo=Math.min(...values),hi=Math.max(...values),span=Math.max(hi-lo,1),left=54,right=710,top=38,bottom=242;
  const x=j=>left+j*(right-left)/(values.length-1),y=v=>bottom-(v-(lo-span*.18))/(span*1.36)*(bottom-top);
  const coords=values.map((v,j)=>`${x(j)},${y(v)}`).join(' ');
  const grid=[0,1,2,3].map(j=>{const yy=top+j*(bottom-top)/3;return `<line x1="${left}" x2="${right}" y1="${yy}" y2="${yy}"/>`}).join('');
  const points=values.map((v,j)=>`<circle cx="${x(j)}" cy="${y(v)}" r="6" tabindex="0" aria-label="${indicatorPeriodLabels[j]}: ${indicatorNumber(v)} ${esc(d.unit)}"><title>${indicatorPeriodLabels[j]}: ${indicatorNumber(v)} ${esc(d.unit)}</title></circle><text x="${x(j)}" y="276" text-anchor="middle">${indicatorPeriodLabels[j]}</text>`).join('');
  return `<svg class="indicator-trend" viewBox="0 0 760 295" role="img" aria-label="Evolución mensual de ${esc(d.unit)}"><title>Evolución mensual</title>${grid}<polygon points="${left},${bottom} ${coords} ${right},${bottom}" class="indicator-trend-fill"/><polyline points="${coords}" class="indicator-trend-line"/>${points}</svg><details class="indicator-series-data"><summary>Ver valores exactos</summary><div class="indicator-series-table"><table><thead><tr><th>Mes</th><th>Valor (${esc(d.unit)})</th></tr></thead><tbody>${values.map((v,j)=>`<tr><td>${indicatorPeriodLabels[j]}</td><td>${indicatorNumber(v)}</td></tr>`).join('')}</tbody></table></div></details>`;
}
function indicatorSteps(d){
  if(!d.steps)return '<div class="indicator-no-series">Aún no hay una serie mensual para este indicador. La lectura usa el dato del corte actual.</div>';
  return `<div class="indicator-process" aria-label="Desglose del indicador">${d.steps.map(([label,value],j)=>`<div class="indicator-process-step"><span>0${j+1}</span><strong>${esc(String(value))}</strong><small>${esc(label)}</small></div>`).join('')}</div>`;
}
let indicatorActiveId=null,indicatorReturnFocus=null;
function indicatorDetailMarkup(i,d){
  const board=boards.find(b=>b.items?.includes(i.id)&&hasResource('boards',b.id));
  const dashboardButton=board&&canModule('dashboards')?`<button type="button" class="indicator-board-link" data-indicator-board="${esc(board.id)}">Abrir ${esc(board.name)} →</button>`:'';
  return `<div class="indicator-detail-backdrop" data-indicator-close></div><section class="indicator-detail-window" role="dialog" aria-modal="true" aria-labelledby="indicator-detail-title"><header class="indicator-detail-header"><div><span>TUQUIPU / INDICADORES</span><strong>Lectura del periodo · Octubre 2026</strong></div><button type="button" data-indicator-close aria-label="Cerrar indicador">×</button></header><div class="indicator-detail-scroll"><div class="indicator-detail-hero" data-level="${d.level}"><div class="indicator-detail-signal">${indicatorSignal(d.level)}<span>SEMÁFORO</span></div><div class="indicator-detail-heading"><span class="indicator-detail-kicker">ESTADO DEL INDICADOR · DATOS FICTICIOS</span><h1 id="indicator-detail-title">${esc(i.name)}</h1><div class="indicator-detail-value">${esc(i.value)}<span class="indicator-status-label">${esc(d.label)}</span></div><p>${esc(d.rule)}</p></div></div><div class="indicator-detail-content"><section class="indicator-detail-visual"><div class="indicator-detail-section-head"><div><span>01 / LECTURA VISUAL</span><h2>${d.series?'Evolución de mayo a octubre':'Flujo del corte actual'}</h2></div><small>${esc(d.source)}</small></div>${d.series?indicatorTrendSvg(d):indicatorSteps(d)}</section><aside class="indicator-detail-aside"><div><span>02 / DEFINICIÓN</span><h2>Cómo se calcula</h2><p>${esc(d.formula)}</p></div><div><span>03 / FUENTE</span><h2>Origen y alcance</h2><p>${esc(d.source)} · Octubre 2026. Información de demostración.</p></div>${board?`<div><span>04 / DASHBOARD</span><h2>${esc(board.name)}</h2><p>${esc(board.description)}</p>${dashboardButton}</div>`:''}</aside><section class="indicator-detail-summary"><span>RESUMEN DEL INDICADOR</span><h2>${esc(d.label)}</h2><p>${esc(d.summary)}</p><div><strong>Qué revisar</strong><p>${esc(d.next)}</p></div><small>${esc(d.note)}</small></section></div></div></section>`;
}
function indicatorOpen(id,origin){
  const i=indicators.find(x=>x.id===id);
  if(!i||!currentAccount||!canModule('kpis')||!hasResource('indicators',id)){notify('No tienes acceso a este indicador');return}
  indicatorClose(false);
  indicatorActiveId=id;indicatorReturnFocus=origin||document.activeElement;
  const assessment=indicatorDefinition(i);const overlay=document.createElement('div');overlay.id='indicator-detail-overlay';overlay.className='indicator-detail-overlay';overlay.dataset.level=assessment.level;overlay.innerHTML=indicatorDetailMarkup(i,assessment);document.body.append(overlay);document.body.classList.add('indicator-detail-open');overlay.querySelector('[data-indicator-close]')?.focus();
}
function indicatorClose(restore=true){
  document.getElementById('indicator-detail-overlay')?.remove();document.body.classList.remove('indicator-detail-open');indicatorActiveId=null;
  if(restore&&indicatorReturnFocus?.isConnected)indicatorReturnFocus.focus({preventScroll:true});
  indicatorReturnFocus=null;
}
showIndicator=function(id){indicatorOpen(id,document.querySelector(`[data-indicator="${CSS.escape(id)}"]`))};
document.addEventListener('click',event=>{
  const flip=event.target.closest('[data-indicator-flip]');
  if(flip){const card=flip.closest('.indicator-card');document.querySelectorAll('.indicator-card.is-flipped').forEach(other=>{if(other!==card)indicatorSetFlip(other,false)});indicatorSetFlip(card,true);card.querySelector('[data-indicator-open]')?.focus({preventScroll:true});return}
  const unflip=event.target.closest('[data-indicator-unflip]');if(unflip){const card=unflip.closest('.indicator-card');indicatorSetFlip(card,false);card.querySelector('[data-indicator-flip]')?.focus({preventScroll:true});return}
  const open=event.target.closest('[data-indicator-open]');if(open){indicatorOpen(open.dataset.indicatorOpen,open);return}
  const close=event.target.closest('#indicator-detail-overlay [data-indicator-close]');if(close){indicatorClose();return}
  const board=event.target.closest('#indicator-detail-overlay [data-indicator-board]');if(board){const id=board.dataset.indicatorBoard;indicatorClose(false);showBoard(id);return}
});
function indicatorSetFlip(card,flipped){
  if(!card)return;card.classList.toggle('is-flipped',flipped);
  const front=card.querySelector('.indicator-card-front'),back=card.querySelector('.indicator-card-back');
  front.disabled=flipped;back.setAttribute('aria-hidden',String(!flipped));back.querySelectorAll('button').forEach(button=>{button.disabled=!flipped});
}
document.addEventListener('keydown',event=>{
  const overlay=document.getElementById('indicator-detail-overlay');if(!overlay)return;
  if(event.key==='Escape'){event.preventDefault();indicatorClose();return}
  if(event.key!=='Tab')return;
  const controls=[...overlay.querySelectorAll('button:not([disabled]),summary,[tabindex="0"]')].filter(el=>el.getClientRects().length);
  if(!controls.length)return;const first=controls[0],last=controls.at(-1);
  if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
  else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
});
