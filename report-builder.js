// Reportes PDF y constructor ampliado para los datos ficticios de TuQuipu.
const builderBaseMetrics = new Set(['Ingresos','Gastos','Flujo neto']);
const builderCategoryMetrics = new Set(['Gastos']);
const builderMonthlySamples = {
  Ingresos:tuquipuMonths.map(m=>Math.round(m.sales/1000)),
  Gastos:tuquipuMonths.map(m=>Math.round(m.outflows/1000)),
  'Flujo neto':tuquipuMonths.map(m=>Math.round((m.sales-m.outflows)/1000)),
  'Unidades fabricadas':tuquipuMonths.map(m=>m.units),
  'Pedidos despachados':tuquipuMonths.map(m=>Math.round(m.delivered/m.orders*1000)/10),
  'Merma de producción':[4.2,4.0,3.9,3.8,3.7,3.6],
  'Proveedores activos':[20,21,21,22,23,24],
  'Órdenes de compra':[34,37,39,42,45,48],
  'Guías conformes':[95.1,95.6,95.8,96.1,96.5,96.9],
  'Pedidos por campaña':[49,52,58,62,68,73],
  'Expedientes en aduana':[0,1,0,1,1,1],
  'Colaboradores activos':[55,56,58,59,60,61],
  'Liquidez corriente':[1.31,1.33,1.35,1.37,1.40,1.42],
  'Margen neto':tuquipuMonths.map(m=>Math.round((m.sales-m.outflows)/m.sales*1000)/10),
  'Ejecución presupuestal':[88,89,90,91,91,92]
};
Object.assign(samples,builderMonthlySamples);
periods.splice(0,periods.length,'May','Jun','Jul','Ago','Sep','Oct');

const previousBuilderGraphic=graphic;
graphic=function(type,metric='Ingresos',dimension='Mes'){
  if(dimension==='Categoría'&&metric==='Gastos'){
    const labels=['Compras','Transporte','Planilla','Publicidad','Importaciones'];
    const values=[tuquipu.purchases,tuquipu.transport,tuquipu.payroll,tuquipu.advertising,tuquipu.importCosts];
    if(type==='Tabla')return `<div class="mini-table">${values.map((value,index)=>`<div><span><i style="background:${palette[index]}"></i>${labels[index]}</span><strong>${soles(value)}</strong></div>`).join('')}</div>`;
    if(type==='Dona'||type==='Circular'){
      let start=0;const stops=values.map((value,index)=>{const end=start+value/tuquipu.outflows*100;const segment=`${palette[index]} ${start}% ${end}%`;start=end;return segment}).join(',');
      return `<div class="donut-wrap"><div class="donut ${type==='Circular'?'pie':''}" style="background:conic-gradient(${stops})">${type==='Dona'?`<div><small>Total</small><b>${Math.round(tuquipu.outflows/1000)}</b><small>mil S/</small></div>`:''}</div><div class="donut-legend">${values.map((value,index)=>`<span><i style="background:${palette[index]}"></i>${labels[index]} <b>${Math.round(value/1000)} mil</b></span>`).join('')}</div></div>`;
    }
    return `<div class="horizontal-bars">${values.map((value,index)=>`<div><span>${labels[index]}</span><i style="width:${value/tuquipu.purchases*70}%;background:${palette[index]}"></i><b>${soles(value)}</b></div>`).join('')}</div>`;
  }
  if(dimension==='Categoría'){
    const indicator=indicators.find(i=>i.name===metric);
    return `<div class="detail-box"><strong>${esc(metric)}</strong>${esc(indicator?.value||'—')} · Octubre 2026<br>Este indicador tiene serie mensual de ejemplo; no cuenta con desglose por categoría.</div>`;
  }
  if(dimension==='Mes'&&!builderBaseMetrics.has(metric)&&['Tabla','Dona','Circular'].includes(type)){
    const values=samples[metric]||[];
    const formatted=(value)=>`${Number(value).toLocaleString('es-PE')}${['Merma de producción','Pedidos despachados','Guías conformes','Margen neto','Ejecución presupuestal'].includes(metric)?' %':''}`;
    if(type==='Tabla')return `<div class="mini-table">${values.map((value,index)=>`<div><span><i style="background:${palette[index]}"></i>${periods[index]} 2026</span><strong>${formatted(value)}</strong></div>`).join('')}</div>`;
    const total=values.reduce((sum,value)=>sum+value,0)||1;
    const monthColors=palette.slice(0,6);
    let start=0;const stops=values.map((value,index)=>{const end=start+value/total*100;const segment=`${monthColors[index]} ${start}% ${end}%`;start=end;return segment}).join(',');
    return `<div class="donut-wrap builder-month-donut"><div class="donut ${type==='Circular'?'pie':''}" style="background:conic-gradient(${stops})">${type==='Dona'?`<div><small>Octubre</small><b>${formatted(values.at(-1))}</b></div>`:''}</div><div class="donut-legend">${values.map((value,index)=>`<span><i style="background:${monthColors[index]}"></i>${periods[index]} <b>${formatted(value)}</b></span>`).join('')}</div></div>`;
  }
  return previousBuilderGraphic(type,metric,dimension);
};

const previousBuilderRender=render;
render=function(){
  previousBuilderRender();
  if(!currentAccount)return;
  if(state.page==='constructor'){
    const count=document.querySelector('.builder-title>span');
    if(count)count.textContent=`${state.widgets.length} ${state.widgets.length===1?'visualización':'visualizaciones'}`;
    const select=document.getElementById('chart-metric');
    if(select){
      const available=permittedIndicators();
      const financial=available.filter(i=>['ingresos','gastos','flujo','liquidez','margen','presupuesto'].includes(i.id));
      const operational=available.filter(i=>!financial.includes(i));
      const options=items=>items.map(i=>`<option value="${esc(i.name)}">${esc(i.name)} · ${esc(i.value)}</option>`).join('');
      const selected=select.value;
      select.innerHTML=`<optgroup label="Finanzas">${options(financial)}</optgroup><optgroup label="Operaciones TuQuipu">${options(operational)}</optgroup>`;
      if(available.some(i=>i.name===selected))select.value=selected;
      select.disabled=!available.length||!canEdit();
      const source=document.querySelector('#chart-form .source-label');if(source)source.textContent='▣ TuQuipu ERP · indicador autorizado';
      document.querySelectorAll('.builder-widgets .viz-card').forEach(card=>{
        const index=Number(card.querySelector('[data-widget-remove]')?.dataset.widgetRemove);
        const indicator=indicators.find(i=>i.name===state.widgets[index]?.metric);
        if(!indicator||!hasResource('indicators',indicator.id))card.remove();
      });
      syncBuilderDimensions();
    }
  }
  if(state.page==='reportes')document.querySelectorAll('[data-case="view-report"]').forEach(button=>{
    const id=Number(button.dataset.caseId),record=demo.reportHistory[id];
    if(record&&hasResource('indicators',record.indicator))button.insertAdjacentHTML('afterend',` <button type="button" class="table-action" data-report-pdf="${id}">↓ PDF</button>`);
  });
};

function syncBuilderDimensions(){
  const selected=document.getElementById('chart-metric')?.value;
  const dimension=document.getElementById('chart-dimension');
  const category=[...(dimension?.options||[])].find(option=>option.value==='Categoría');
  if(category){category.disabled=!builderCategoryMetrics.has(selected);if(category.disabled&&category.selected)dimension.value='Mes'}
}
document.addEventListener('change',event=>{if(event.target.id==='chart-metric')syncBuilderDimensions()});
document.addEventListener('submit',event=>{
  if(event.target.id==='chart-form'){
    const metric=document.getElementById('chart-metric')?.value;
    const indicator=indicators.find(i=>i.name===metric);
    if(!indicator||!hasResource('indicators',indicator.id)||!canDesignBoard()){
      event.preventDefault();event.stopImmediatePropagation();notify('Selecciona un indicador autorizado');
    }
  }
},true);

const previousBuilderAction=action;
action=function(kind){
  if(kind==='publish-confirm'){
    if(state.page!=='constructor'||!canDesignBoard())return notify('Tu perfil no puede publicar este tablero');
    const authorized=state.widgets.filter(w=>{const indicator=indicators.find(i=>i.name===w.metric);return indicator&&hasResource('indicators',indicator.id)});
    if(!authorized.length)return notify('Añade al menos un indicador autorizado antes de publicar');
    state.widgets=authorized.map(w=>({...w}));demo.published=authorized.map(w=>({...w}));
    let board=boards.find(b=>b.id===state.dashboardId);
    if(!board){state.dashboardId='publicado-'+(boards.length+1);board={id:state.dashboardId};boards.push(board);grants.Analista.boards.push(board.id)}
    Object.assign(board,{name:state.dashboardName||'Mi tablero TuQuipu',description:'Tablero publicado en esta sesión de ejemplo.',
      items:[...new Set(authorized.map(w=>indicators.find(i=>i.name===w.metric).id))],widgets:authorized.map(w=>({...w}))});
    demo.history.unshift(['Esta sesión',currentAccount.name,'Dashboard · '+board.name,'Borrador','Publicado']);
    state.draft=false;closeModal();render();notify('Tablero publicado con sus indicadores autorizados');return;
  }
  if(kind==='report-flow'){
    const available=permittedIndicators();
    if(!available.length)return notify('No hay indicadores autorizados para generar un reporte');
    modal('Generar reporte',formFlow('flow-report',
      selectField('report-name','Tipo',['Reporte ejecutivo','Reporte contable','Reporte operativo'])+
      textField('report-period','Periodo','Oct 2026')+
      selectField('report-indicator','Indicador autorizado',available.map(i=>i.name))+
      textField('report-note','Observaciones','Resultados ficticios de TuQuipu'),
      'Generar vista previa y PDF'));
    return;
  }
  previousBuilderAction(kind);
};

function reportValueForPeriod(indicator,period){
  const month=tuquipuMonths.find(m=>m.period===period);
  if(!month)return indicator.value;
  const values={ingresos:soles(month.sales),gastos:soles(month.outflows),flujo:soles(month.sales-month.outflows),
    unidades:month.units.toLocaleString('en-US'),cumplimiento:(month.delivered/month.orders*100).toFixed(1).replace('.',',')+' %',
    margen:((month.sales-month.outflows)/month.sales*100).toFixed(1).replace('.',',')+' %'};
  return values[indicator.id]||indicator.value;
}
function reportPdfLines(record){
  const indicator=record&&indicators.find(i=>i.id===record.indicator);
  const period=record?.period||'Oct 2026';
  const lines=[
    ['TuQuipu - '+(record?.name||'Resumen ejecutivo'),15],
    ['Prototipo BI | Datos ficticios | '+period,10],
    ['',7],
    ['Empresa: TuQuipu',11],
    ['Periodo: '+period,11],
    ['Generado por: '+(record?.author||currentAccount.name),11],
    ['Fecha de descarga: '+new Date().toLocaleDateString('es-PE'),11],
    ['',7],
    ['INDICADOR PRINCIPAL',12],
    [indicator?indicator.name+': '+reportValueForPeriod(indicator,period):'Panorama ejecutivo de indicadores autorizados',11],
    ['',7],
    ['EVOLUCION DE LA EMPRESA (MAYO - OCTUBRE 2026)',12],
    ['Mes        Ventas        Egresos       Unidades    Despachos',10],
    ...tuquipuMonths.map(m=>[`${m.period.padEnd(10)} ${soles(m.sales).padEnd(13)} ${soles(m.outflows).padEnd(13)} ${String(m.units).padEnd(10)} ${m.delivered}/${m.orders}`,10]),
    ['',7],
    ['INDICADORES AUTORIZADOS - OCTUBRE 2026',12],
    ...permittedIndicators().slice(0,15).map(i=>[`${i.name}: ${i.value}`,10]),
    ['',7],
    ['Fuente: conjunto ficticio TuQuipu ERP. No representa datos reales.',9]
  ];
  return lines;
}
function reportPdfBytes(record){
  const latin=s=>String(s).replace(/[–—]/g,'-').replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[^\x20-\xFF]/g,'?');
  const escape=s=>latin(s).replace(/[\\()]/g,'\\$&');
  const encoded=s=>Uint8Array.from([...s].map(c=>c.charCodeAt(0)&255));
  let stream='0.09 0.20 0.25 rg\n50 760 512 40 re f\n';
  let y=780;
  reportPdfLines(record).forEach(([line,size],index)=>{
    if(index===0){stream+=`BT /F1 ${size} Tf 1 1 1 rg 60 ${y-7} Td (${escape(line)}) Tj ET\n`;y=743;return}
    if(!line){y-=8;return}
    stream+=`BT /F1 ${size} Tf 0.10 0.20 0.25 rg 50 ${y} Td (${escape(line)}) Tj ET\n`;
    y-=size>=12?22:17;
  });
  const chunks=[];let length=0;const offsets=[0];
  const add=s=>{const bytes=encoded(s);chunks.push(bytes);length+=bytes.length};
  const obj=(id,body)=>{offsets[id]=length;add(`${id} 0 obj\n${body}\nendobj\n`)};
  add('%PDF-1.4\n%âãÏÓ\n');
  obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
  obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>');
  obj(4,'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
  offsets[5]=length;add(`5 0 obj\n<< /Length ${encoded(stream).length} >>\nstream\n`);add(stream);add('endstream\nendobj\n');
  const startXref=length;add('xref\n0 6\n0000000000 65535 f \n');
  for(let id=1;id<=5;id++)add(String(offsets[id]).padStart(10,'0')+' 00000 n \n');
  add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${startXref}\n%%EOF`);
  const result=new Uint8Array(length);let cursor=0;chunks.forEach(chunk=>{result.set(chunk,cursor);cursor+=chunk.length});return result;
}
function downloadReportPdf(record){
  if(!canModule('reportes'))return notify('No tienes acceso a reportes');
  if(record&&!hasResource('indicators',record.indicator))return notify('El reporte no está autorizado para tu perfil');
  if(!record&&!permittedIndicators().length)return notify('No hay indicadores autorizados para el reporte');
  const bytes=reportPdfBytes(record);
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  const name=(record?.name||'Resumen_ejecutivo').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'_').replace(/^_|_$/g,'');
  const link=document.createElement('a');link.href=url;link.download=`TuQuipu_${name}.pdf`;document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);notify('PDF descargado');
}

const previousReportPage=pages.reportes;
pages.reportes=function(){return previousReportPage().replace('<div class="actions">','<div class="actions"><button type="button" class="btn" data-report-pdf="summary">↓ Descargar PDF</button>')};

document.addEventListener('click',event=>{
  const pdf=event.target.closest('[data-report-pdf]');
  if(pdf){event.preventDefault();if(state.page!=='reportes')return;const record=pdf.dataset.reportPdf==='summary'?null:demo.reportHistory[Number(pdf.dataset.reportPdf)];downloadReportPdf(record);return}
  const view=event.target.closest('[data-case="view-report"]');
  if(!view||state.page!=='reportes')return;
  const record=demo.reportHistory[Number(view.dataset.caseId)],indicator=record&&indicators.find(i=>i.id===record.indicator);
  if(!record||!indicator||!hasResource('indicators',indicator.id))return;
  event.preventDefault();event.stopImmediatePropagation();
  modal('Reporte histórico',`<div class="detail-box"><strong>${esc(record.name)}</strong>Periodo: ${esc(record.period)}<br>Indicador: ${esc(indicator.name)} · ${esc(reportValueForPeriod(indicator,record.period))}<br>Generado por: ${esc(record.author)}<br>Datos ficticios de TuQuipu.</div><div class="modal-actions"><button type="button" class="btn" data-resource="cancel">Cerrar</button><button type="button" class="btn primary" data-report-pdf="${Number(view.dataset.caseId)}">↓ Descargar PDF</button></div>`);
},true);

document.addEventListener('submit',event=>{
  if(event.target.id==='flow-template'){
    event.preventDefault();event.stopImmediatePropagation();
    if(!canDesignBoard())return notify('No tienes permiso para diseñar este tablero');
    const groups={Gerencia:['ingresos','flujo','cumplimiento'],Finanzas:['gastos','compras','liquidez'],Contabilidad:['gastos','flujo','presupuesto'],Operaciones:['unidades','merma','cumplimiento','remisiones']};
    const selected=(groups[document.getElementById('template-type').value]||groups.Gerencia).filter(id=>hasResource('indicators',id));
    if(!selected.length)return notify('No hay indicadores autorizados en esta plantilla');
    state.dashboardName=document.getElementById('template-name').value.trim()||'Tablero TuQuipu';state.dashboardId=null;state.page='constructor';
    state.widgets=selected.map((id,index)=>({type:index?'Línea':'Barras',metric:indicators.find(i=>i.id===id).name,dimension:'Mes'}));state.draft=true;
    closeModal();render();notify('Plantilla cargada con indicadores de TuQuipu');return;
  }
  if(event.target.id!=='flow-report')return;
  event.preventDefault();event.stopImmediatePropagation();
  if(!canModule('reportes'))return;
  const indicator=permittedIndicators().find(i=>i.name===document.getElementById('report-indicator').value);
  if(!indicator)return notify('El indicador no está autorizado');
  const record={name:document.getElementById('report-name').value,period:document.getElementById('report-period').value.trim(),
    format:'PDF',indicator:indicator.id,author:currentAccount.name};
  demo.reportHistory.unshift(record);demo.history.unshift(['Esta sesión',currentAccount.name,'Reporte · '+record.name,'—','Generado']);
  closeModal();render();
  modal('Vista previa del reporte',`<div class="detail-box"><strong>${esc(record.name)}</strong>Periodo: ${esc(record.period)}<br>Indicador: ${esc(indicator.name)} · ${esc(reportValueForPeriod(indicator,record.period))}<br>El archivo incluye la evolución mensual y los indicadores autorizados.</div><div class="modal-actions"><button type="button" class="btn" data-resource="cancel">Cerrar</button><button type="button" class="btn primary" data-report-pdf="0">↓ Descargar PDF</button></div>`);
},true);

showBoard=function(id){
  const board=boards.find(b=>b.id===id);
  if(!board||!hasResource('boards',id)||!canModule('dashboards'))return notify('No tienes acceso a este dashboard');
  const visuals=(board.widgets||[]).filter(w=>{const indicator=indicators.find(i=>i.name===w.metric);return indicator&&hasResource('indicators',indicator.id)});
  modal(board.name,`<div class="board-preview"><p class="subtle">${esc(board.description)} · ${esc(state.period)}</p>${kpiVisualCards(board.items)}${visuals.length?`<div class="viz-grid">${visuals.map((w,index)=>widget(w,index)).join('')}</div>`:''}<p class="note">Solo se muestran indicadores autorizados.</p></div><div class="modal-actions"><button class="btn primary" data-resource="cancel">Cerrar</button></div>`);
};
render();
