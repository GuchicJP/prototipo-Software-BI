// Gráficos especiales de los tableros ampliados. Solo usan valores ya presentes en el prototipo.
const focusBaseSeries=focusSeries;
const focusBaseGraphic=focusGraphic;
const focusBaseInsight=focusInsight;
const focusBaseDataTable=focusDataTable;
const focusBaseBoardWidgets=focusBoardWidgets;

function focusExpenseParts(month=tuquipuMonths.at(-1)){
  return [
    ['Compras',month.purchases],['Transporte',month.transport],['Planilla',month.payroll],
    ['Publicidad',month.advertising],['Importaciones',month.imports]
  ];
}
function focusGaugeSpec(metric){
  const entry=indicators.find(item=>item.name===metric);
  const value=Number((entry?.value||'').replace(/[^\d,.-]/g,'').replace(',','.'));
  if(!Number.isFinite(value))return null;
  const specs={
    'Liquidez corriente':{max:2,reference:1.3,referenceText:'Meta ≥ 1,30',unit:'veces'},
    'Ejecución presupuestal':{max:100,reference:90,referenceText:'Umbral 90 %',unit:'%'},
    'Pedidos despachados':{max:100,reference:null,referenceText:'127 de 132 pedidos',unit:'%'},
    'Guías conformes':{max:100,reference:null,referenceText:'123 de 127 guías',unit:'%'},
    'Margen neto':{max:100,reference:null,referenceText:'Saldo ilustrativo sobre ventas',unit:'%'}
  };
  return specs[metric]?{...specs[metric],value}:null;
}
function focusSpecialParts(){
  const parts=focusExpenseParts();
  return [...parts,['Saldo ilustrativo',tuquipu.balance]];
}
focusSeries=function(item,board){
  if(item.type==='Radar'){
    const current=focusExpenseParts(tuquipuMonths.at(-1));
    const previous=focusExpenseParts(tuquipuMonths.at(-2));
    return {labels:current.map(([label])=>label),values:current.map(([,value])=>value/1000),comparison:previous.map(([,value])=>value/1000),unit:'miles de S/'};
  }
  if(item.type==='Sankey'||item.type==='Sunburst'){
    const parts=focusSpecialParts();
    return {labels:parts.map(([label])=>label),values:parts.map(([,value])=>value/1000),unit:'miles de S/'};
  }
  if(item.type==='Progreso'){
    const spec=focusGaugeSpec(item.metric);
    return spec?{labels:['Oct 2026'],values:[spec.value],unit:spec.unit,gauge:spec}:{labels:[],values:[],unit:''};
  }
  return focusBaseSeries(item,board);
};
function focusPolar(cx,cy,r,angle){return [cx+r*Math.cos(angle),cy+r*Math.sin(angle)]}
function focusArcLine(cx,cy,r,start,end){
  const [x1,y1]=focusPolar(cx,cy,r,start),[x2,y2]=focusPolar(cx,cy,r,end);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${end-start>Math.PI?1:0} 1 ${x2} ${y2}`;
}
function focusRingPath(cx,cy,outer,inner,start,end){
  const [x1,y1]=focusPolar(cx,cy,outer,start),[x2,y2]=focusPolar(cx,cy,outer,end);
  const [x3,y3]=focusPolar(cx,cy,inner,end),[x4,y4]=focusPolar(cx,cy,inner,start);
  const large=end-start>Math.PI?1:0;
  return `M ${x1} ${y1} A ${outer} ${outer} 0 ${large} 1 ${x2} ${y2} L ${x3} ${y3} A ${inner} ${inner} 0 ${large} 0 ${x4} ${y4} Z`;
}
function focusGaugeSvg(item,series){
  const spec=series.gauge;
  if(!spec)return '<div class="empty">No hay valor disponible.</div>';
  const start=Math.PI*.75,sweep=Math.PI*1.5,ratio=Math.max(0,Math.min(spec.value/spec.max,1));
  const active=focusArcLine(225,218,153,start,start+sweep*Math.max(ratio,.001));
  const reference=spec.reference===null?'':(()=>{
    const a=start+sweep*spec.reference/spec.max,[x1,y1]=focusPolar(225,218,130,a),[x2,y2]=focusPolar(225,218,178,a);
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="var(--dv-text)" stroke-width="3"/>`;
  })();
  return `<svg class="focus-svg focus-special-svg focus-gauge-svg" data-focus-type="Progreso" viewBox="0 0 450 450" role="img" aria-label="${esc(item.metric)}: ${focusFormat(spec.value)} ${esc(spec.unit)}. ${esc(spec.referenceText)}"><title>Avance de ${esc(item.metric)}</title><path d="${focusArcLine(225,218,153,start,start+sweep)}" class="focus-gauge-track" fill="none" stroke="var(--dv-grid)" stroke-width="31" stroke-linecap="round"/><path d="${active}" class="focus-gauge-progress" pathLength="100" data-focus-point="0" tabindex="0" aria-label="${esc(item.metric)}: ${focusFormat(spec.value)} ${esc(spec.unit)}" fill="none" stroke="var(--dv-line)" stroke-width="31" stroke-linecap="round"/>${reference}<text x="225" y="205" text-anchor="middle" class="focus-gauge-value">${focusFormat(spec.value)}${spec.unit==='%'?' %':''}</text><text x="225" y="240" text-anchor="middle" class="focus-gauge-unit">${spec.unit==='%'?'VALOR DEL INDICADOR':esc(spec.unit.toUpperCase())}</text><text x="225" y="398" text-anchor="middle" class="focus-gauge-reference">${esc(spec.referenceText)}</text></svg>`;
}
function focusRadarSvg(series){
  const cx=380,cy=230,r=165,indices=series.values.map((value,i)=>value/series.comparison[i]*100);
  const low=90,high=Math.max(115,Math.ceil(Math.max(...indices)/5)*5);
  const angles=series.values.map((_,i)=>-Math.PI/2+i*2*Math.PI/series.values.length);
  const radius=value=>r*Math.max(0,Math.min((value-low)/(high-low),1));
  const points=values=>angles.map((angle,i)=>focusPolar(cx,cy,radius(values[i]),angle).join(',')).join(' ');
  const grid=[.25,.5,.75,1].map(level=>`<polygon points="${angles.map(angle=>focusPolar(cx,cy,r*level,angle).join(',')).join(' ')}" fill="none" stroke="var(--dv-grid)" stroke-width="1.5"/>`).join('');
  const axes=angles.map((angle,i)=>{
    const [x,y]=focusPolar(cx,cy,r,angle),[lx,ly]=focusPolar(cx,cy,r+40,angle);
    return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--dv-grid)"/><text x="${lx}" y="${ly+5}" text-anchor="${Math.cos(angle)>.25?'start':Math.cos(angle)<-.25?'end':'middle'}" class="focus-radar-label">${esc(series.labels[i])}</text>`;
  }).join('');
  const nodes=angles.map((angle,i)=>{
    const [x,y]=focusPolar(cx,cy,radius(indices[i]),angle);
    return `<circle cx="${x}" cy="${y}" r="7" class="focus-radar-node" data-focus-point="${i}" tabindex="0" aria-label="${esc(series.labels[i])}: octubre ${focusFormat(series.values[i])}, septiembre ${focusFormat(series.comparison[i])} miles de S/" fill="var(--dv-series-1)" stroke="var(--dv-bg)" stroke-width="2"/>`;
  }).join('');
  return `<svg class="focus-svg focus-special-svg focus-radar-svg" data-focus-type="Radar" viewBox="0 0 900 460" role="img" aria-label="Egresos por rubro, índice septiembre igual a cien, comparado con octubre de 2026"><title>Egresos por rubro · septiembre frente a octubre</title>${grid}${axes}<polygon class="focus-radar-previous" points="${points(series.comparison.map(()=>100))}" fill="var(--dv-series-5)" fill-opacity=".15" stroke="var(--dv-series-5)" stroke-width="3"/><polygon class="focus-radar-current" points="${points(indices)}" fill="var(--dv-series-1)" fill-opacity=".32" stroke="var(--dv-series-1)" stroke-width="4"/>${nodes}<g class="focus-radar-legend"><circle cx="735" cy="170" r="6" fill="var(--dv-series-1)"/><text x="751" y="175">Octubre</text><circle cx="735" cy="202" r="6" fill="var(--dv-series-5)"/><text x="751" y="207">Septiembre</text><text x="735" y="250" class="focus-radar-note">Índice por rubro</text><text x="735" y="270" class="focus-radar-note">Sep = 100</text></g></svg>`;
}
function focusSankeySvg(series){
  const total=tuquipu.sales,parts=focusSpecialParts(),sourceTop=72,destTop=42,flowHeight=310,gap=12;
  let sourceY=sourceTop,targetY=destTop;
  const links=parts.map(([label,value],index)=>{
    const height=value/total*flowHeight;
    const sy0=sourceY,sy1=sourceY+height,ty0=targetY,ty1=targetY+height;
    sourceY=sy1;targetY=ty1+gap;
    const path=`M 170 ${sy0} C 345 ${sy0} 415 ${ty0} 590 ${ty0} L 590 ${ty1} C 415 ${ty1} 345 ${sy1} 170 ${sy1} Z`;
    return `<path d="${path}" class="focus-sankey-link" data-focus-point="${index}" tabindex="0" aria-label="${esc(label)}: ${soles(value)}" fill="var(--dv-series-${index%6+1})" fill-opacity=".7"/><rect x="590" y="${ty0}" width="15" height="${Math.max(height,1)}" rx="3" fill="var(--dv-series-${index%6+1})"/><text x="625" y="${(ty0+ty1)/2+4}" class="focus-sankey-label">${esc(label)}</text><text x="875" y="${(ty0+ty1)/2+4}" text-anchor="end" class="focus-sankey-value">${soles(value)}</text>`;
  }).join('');
  return `<svg class="focus-svg focus-special-svg focus-sankey-svg" data-focus-type="Sankey" viewBox="0 0 920 470" role="img" aria-label="Distribución de ${soles(total)} de ingresos entre cinco categorías de egresos y el saldo ilustrativo"><title>Ruta del dinero de TuQuipu · octubre 2026</title><text x="64" y="47" class="focus-sankey-heading">INGRESOS</text><rect x="150" y="${sourceTop}" width="20" height="${flowHeight}" rx="5" fill="var(--dv-line)"/><text x="128" y="228" text-anchor="end" class="focus-sankey-total">${soles(total)}</text>${links}</svg>`;
}
function focusSunburstSvg(series){
  const total=tuquipu.sales,outflows=tuquipu.outflows,parts=focusSpecialParts(),cx=290,cy=230,start=-Math.PI/2;
  const expenseEnd=start+2*Math.PI*outflows/total;
  const inner=`<path d="${focusRingPath(cx,cy,133,84,start,expenseEnd)}" fill="var(--dv-series-1)" fill-opacity=".66"/><path d="${focusRingPath(cx,cy,133,84,expenseEnd,start+Math.PI*2)}" fill="var(--dv-series-6)" fill-opacity=".66"/>`;
  let angle=start;
  const outer=parts.map(([label,value],index)=>{
    const end=angle+2*Math.PI*value/total,path=focusRingPath(cx,cy,199,143,angle,end);angle=end;
    return `<path d="${path}" class="focus-sunburst-segment" data-focus-point="${index}" tabindex="0" aria-label="${esc(label)}: ${soles(value)}" fill="var(--dv-series-${index%6+1})" stroke="var(--dv-bg)" stroke-width="2"/>`;
  }).join('');
  const legend=parts.map(([label,value],index)=>`<rect x="565" y="${76+index*58}" width="11" height="11" rx="3" fill="var(--dv-series-${index%6+1})"/><text x="589" y="${86+index*58}" class="focus-sunburst-label">${esc(label)}</text><text x="870" y="${86+index*58}" text-anchor="end" class="focus-sunburst-value">${soles(value)}</text>`).join('');
  return `<svg class="focus-svg focus-special-svg focus-sunburst-svg" data-focus-type="Sunburst" viewBox="0 0 920 470" role="img" aria-label="Ingresos de ${soles(total)} divididos entre egresos de ${soles(outflows)} y saldo de ${soles(tuquipu.balance)}"><title>Distribución de ingresos · octubre 2026</title>${inner}${outer}<text x="${cx}" y="225" text-anchor="middle" class="focus-sunburst-center">${soles(total)}</text><text x="${cx}" y="249" text-anchor="middle" class="focus-sunburst-caption">INGRESOS</text>${legend}</svg>`;
}
focusGraphic=function(item,series){
  if(item.type==='Progreso')return focusGaugeSvg(item,series);
  if(item.type==='Radar')return focusRadarSvg(series);
  if(item.type==='Sankey')return focusSankeySvg(series);
  if(item.type==='Sunburst')return focusSunburstSvg(series);
  return focusBaseGraphic(item,series);
};
function focusChartTitle(item){
  return ({Progreso:`${item.metric} · avance`,Radar:'Cambio de egresos · Sep vs Oct',Sankey:'Ruta del dinero · octubre',Sunburst:'Distribución de ingresos · octubre'})[item.type]||`${item.metric} por ${item.dimension.toLowerCase()}`;
}
function focusDisplayUnit(item,series){return item.type==='Radar'?'Índice Sep=100':series.unit}
function focusSource(item,board){
  if(item.type==='Radar')return 'Sep–Oct 2026';
  if(['Progreso','Sankey','Sunburst'].includes(item.type))return tuquipu.period;
  return board?.months?.join(' · ')||'May–Oct 2026';
}
function focusChangeText(item,series){
  if(item.type==='Progreso')return series.gauge?.referenceText||'Indicador de ejemplo';
  if(item.type==='Radar')return 'Septiembre frente a octubre';
  if(item.type==='Sankey')return `${soles(tuquipu.outflows)} en egresos · ${soles(tuquipu.balance)} de saldo`;
  if(item.type==='Sunburst')return 'Cinco rubros de egresos y saldo ilustrativo';
  const first=series.values[0],last=series.values.at(-1);
  if(!Number.isFinite(first)||!Number.isFinite(last)||first===0)return 'Serie de ejemplo';
  const change=(last-first)/Math.abs(first)*100;
  return `${change>0?'+':''}${focusFormat(change)} % desde ${series.labels[0]}`;
}
function focusFootnote(item){
  return ({Progreso:'Valor actual y escala',Radar:'Índice por rubro · Sep = 100',Sankey:'Ingresos = egresos + saldo',Sunburst:'Jerarquía de ingresos y egresos'})[item.type]||`${item.metric} · serie ilustrativa`;
}
function focusInsightLabel(item){
  return ({Progreso:'01 / REFERENCIA',Radar:'01 / COMPARACIÓN',Sankey:'01 / FLUJO',Sunburst:'01 / DISTRIBUCIÓN'})[item.type]||'01 / TENDENCIA';
}
function focusNextStep(item){
  return ({Progreso:'Consulta el valor y su referencia; el anillo muestra la proporción dentro de la escala indicada.',Radar:'Compara el mismo rubro entre septiembre y octubre. Cada eje usa septiembre como base 100; los importes exactos están en la tabla.',Sankey:'Sigue cada banda desde los ingresos hasta su destino. El grosor representa el monto.',Sunburst:'Selecciona un segmento para ver su importe y compáralo con los demás rubros.'})[item.type]||'Compara los valores mensuales y consulta la tabla antes de sacar conclusiones.';
}
focusInsight=function(item,series){
  if(item.type==='Progreso'){
    const g=series.gauge;
    return g?`<strong>${esc(item.metric)}</strong> registra ${focusFormat(g.value)} ${esc(g.unit)}. ${esc(g.referenceText)}.`:'No hay valor disponible.';
  }
  if(item.type==='Radar'){
    const deltas=series.values.map((value,index)=>value-series.comparison[index]);
    const i=deltas.indexOf(Math.max(...deltas));
    return `<strong>${esc(series.labels[i])}</strong> presenta el mayor aumento absoluto entre septiembre y octubre: de ${focusFormat(series.comparison[i])} a ${focusFormat(series.values[i])} miles de S/.`;
  }
  if(item.type==='Sankey')return `De ${soles(tuquipu.sales)} en ingresos de ejemplo, ${soles(tuquipu.outflows)} se distribuyen en cinco rubros de egresos. El saldo ilustrativo restante es ${soles(tuquipu.balance)}.`;
  if(item.type==='Sunburst')return `<strong>Compras</strong> es el rubro de egresos más grande (${soles(tuquipu.purchases)}). El anillo interior separa egresos y saldo; el exterior desglosa los cinco rubros.`;
  return focusBaseInsight(item,series);
};
function focusEvidence(item,series){
  if(!series.values.length)return '';
  let rows;
  if(item.type==='Progreso'){
    const g=series.gauge;
    rows=[['VALOR ACTUAL',`${focusFormat(g.value)} ${g.unit}`],[g.reference===null?'CONTEXTO':'REFERENCIA',g.referenceText]];
  }else if(item.type==='Radar'){
    rows=[['TOTAL SEPTIEMBRE',soles(tuquipuMonths.at(-2).outflows)],['TOTAL OCTUBRE',soles(tuquipu.outflows)]];
  }else if(item.type==='Sankey'||item.type==='Sunburst'){
    rows=[['EGRESOS',soles(tuquipu.outflows)],['SALDO',soles(tuquipu.balance)]];
  }else{
    const peak=Math.max(...series.values),peakIndex=series.values.indexOf(peak);
    rows=[['PUNTO MÁS ALTO',`${series.labels[peakIndex]} · ${focusFormat(peak)} ${series.unit}`],['INICIO DE SERIE',`${series.labels[0]} · ${focusFormat(series.values[0])} ${series.unit}`]];
  }
  return `<div class="focus-ai-evidence">${rows.map(([label,value])=>`<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}</div>`;
}
focusDataTable=function(series){
  if(!series.comparison)return focusBaseDataTable(series);
  return `<details class="focus-data"><summary>Ver datos del gráfico</summary><div class="table-wrap"><table><thead><tr><th>Rubro</th><th>Sep (miles de S/)</th><th>Oct (miles de S/)</th></tr></thead><tbody>${series.labels.map((label,index)=>`<tr><td>${esc(label)}</td><td>${focusFormat(series.comparison[index])}</td><td>${focusFormat(series.values[index])}</td></tr>`).join('')}</tbody></table></div></details>`;
};
function focusMiniChart(item,series){
  if(item.type==='Progreso'){
    const ratio=Math.max(0,Math.min(series.gauge.value/series.gauge.max,1));
    return `<svg viewBox="0 0 80 38" aria-hidden="true"><circle cx="53" cy="19" r="14" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="5"/><circle cx="53" cy="19" r="14" fill="none" stroke="currentColor" stroke-width="5" stroke-dasharray="${(ratio*88).toFixed(1)} 88" transform="rotate(-90 53 19)"/></svg>`;
  }
  if(item.type==='Radar')return `<svg viewBox="0 0 80 38" aria-hidden="true"><polygon points="40,3 68,14 58,35 23,32 12,12" fill="currentColor" fill-opacity=".32" stroke="currentColor" stroke-width="2"/></svg>`;
  if(item.type==='Sankey')return `<svg viewBox="0 0 80 38" aria-hidden="true"><path d="M 4 8 C 34 8 39 6 76 6 M 4 14 C 34 14 39 19 76 19 M 4 27 C 34 27 39 33 76 33" fill="none" stroke="currentColor" stroke-width="4" stroke-opacity=".8"/></svg>`;
  if(item.type==='Sunburst')return `<svg viewBox="0 0 80 38" aria-hidden="true"><circle cx="52" cy="19" r="14" fill="none" stroke="currentColor" stroke-opacity=".35" stroke-width="7"/><path d="M 52 5 A 14 14 0 0 1 65 26" fill="none" stroke="currentColor" stroke-width="7"/></svg>`;
  return focusSparkline(series);
}
focusBoardWidgets=function(board){
  const allowed=new Set(permittedIndicators(board.items||[]).map(item=>item.id));
  let base=focusBaseBoardWidgets(board).filter(item=>allowed.has(focusMetricId(item.metric)));
  if(!base.length)base=permittedIndicators(board.items||[]).slice(0,3).map((indicator,index)=>({type:index===0?'Barras':index===1?'Línea':'Área',metric:indicator.name,dimension:'Mes'}));
  if(board.id.startsWith('publicado-'))return base;
  const hasAll=['ingresos','gastos','flujo'].every(id=>allowed.has(id));
  const flow=hasAll?{type:'Sankey',metric:'Ingresos',dimension:'Destino'}:null;
  const sun=hasAll?{type:'Sunburst',metric:'Ingresos',dimension:'Destino'}:null;
  const radar=allowed.has('gastos')?{type:'Radar',metric:'Gastos',dimension:'Rubro'}:null;
  const gaugeId=['liquidez','presupuesto','cumplimiento','remisiones','margen'].find(id=>allowed.has(id));
  const gauge=gaugeId?{type:'Progreso',metric:indicators.find(item=>item.id===gaugeId).name,dimension:'Referencia'}:null;
  const special=[flow,sun,radar,gauge].filter(Boolean);
  if(board.id==='ejecutivo')return [flow,base[0],sun,radar,gauge,...base.slice(1,2)].filter(Boolean);
  if(board.id==='financiero')return [radar,flow,gauge,sun,...base.slice(0,2)].filter(Boolean);
  if(board.id==='contable')return [gauge,radar,...base.slice(0,2)].filter(Boolean);
  return [...special,...base.slice(0,3)];
};
