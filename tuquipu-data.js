// Datos enteramente ficticios para mostrar cómo se vería TuQuipu en el prototipo BI.
// Corte: octubre de 2026. No hay conexión con el ERP ni datos personales reales.
const tuquipu = {
  company: 'TuQuipu', period: 'Octubre 2026', currency: 'PEN',
  sales: 286400, purchases: 143800, transport: 18400, payroll: 37600,
  advertising: 9200, importCosts: 7600, productionUnits: 18500,
  dispatchedOrders: 127, totalOrders: 132,
  modules: [
    {name:'Compras', icon:'▧', kpi:'S/ 143,800', record:'OC-2026-1048 · insumos para barras de cereal', detail:'48 órdenes · 43 recibidas · 5 en tránsito', status:'En seguimiento'},
    {name:'Proveedores', icon:'♙', kpi:'24 activos', record:'Andes Granos S.A.C. · avena y quinua', detail:'22 evaluados · 2 pendientes de homologación', status:'Atención'},
    {name:'Producción', icon:'⚙', kpi:'18,500 unidades', record:'OP-2026-0312 · barras de quinua 40 g', detail:'96,4 % de rendimiento · 690 unidades de merma', status:'En producción'},
    {name:'Transporte', icon:'⇄', kpi:'127 entregas', record:'RUTA-LIM-042 · Lima Metropolitana', detail:'96,2 % de pedidos despachados · 5 pendientes', status:'En seguimiento'},
    {name:'Importaciones', icon:'⌁', kpi:'3 expedientes', record:'IMP-2026-018 · empaques biodegradables', detail:'2 nacionalizados · 1 en aduana', status:'Atención'},
    {name:'Recursos Humanos', icon:'♧', kpi:'64 colaboradores', record:'Nómina octubre 2026 · planta y distribución', detail:'61 activos · 3 de licencia · S/ 37,600 en planilla', status:'Actualizado'},
    {name:'Publicidad', icon:'✦', kpi:'S/ 9,200', record:'Campaña Octubre Saludable · canal digital', detail:'420 consultas · 73 pedidos atribuidos', status:'Activa'},
    {name:'Ventas', icon:'↗', kpi:'S/ 286,400', record:'F001-00842 · Distribuidora Lima Norte', detail:'132 pedidos · 127 despachados · ticket medio S/ 2,170', status:'Actualizado'},
    {name:'Remisión', icon:'▤', kpi:'127 guías', record:'T001-00418 · pedido PED-2026-1197', detail:'123 conformes · 4 con observación de entrega', status:'En seguimiento'}
  ]
};
tuquipu.outflows = tuquipu.purchases + tuquipu.transport + tuquipu.payroll + tuquipu.advertising + tuquipu.importCosts;
tuquipu.balance = tuquipu.sales - tuquipu.outflows;
const soles = n => 'S/ ' + n.toLocaleString('en-US');

demo.company.name = tuquipu.company;
demo.company.center = 'Planta y distribución';
demo.sources = tuquipu.modules.map(m => [m.name + ' · TuQuipu ERP', 'ERP', m.status === 'Atención' ? 'Revisar' : 'Conectado']);
demo.rules = [
  ['Ventas', 'ventas.total → ingresos', 'Activa'],
  ['Compras', 'compras.total → egresos', 'Activa'],
  ['Producción', 'produccion.unidades → unidades fabricadas', 'Activa'],
  ['Remisión', 'remision.guia → entregas', 'Activa']
];
demo.receipts = [
  {number:'Factura F001-00842',party:'Distribuidora Lima Norte',period:'Oct 2026',amount:'18,750',tax:'IGV incluido',center:'Ventas',file:'F001-00842.pdf',status:'Validado'},
  {number:'Factura F002-00316',party:'Andes Granos S.A.C.',period:'Oct 2026',amount:'12,400',tax:'IGV incluido',center:'Compras',file:'F002-00316.pdf',status:'Pendiente'},
  {number:'Factura F001-00836',party:'Mercados del Sur S.A.C.',period:'Oct 2026',amount:'9,860',tax:'IGV incluido',center:'Ventas',file:'F001-00836.pdf',status:'Validado'}
];
demo.reports = [['Resumen operativo TuQuipu','Mensual','PDF','Gerencia','Activo']];
demo.automations = [['Entregas observadas','Guías observadas > 3','Correo','Diaria','Activa']];
lots[0].source = 'Ventas · TuQuipu ERP';
lots[0].file = 'ventas_octubre_2026.csv';
lots[0].period = tuquipu.period;

const tuquipuIndicatorValues = {
  ingresos: [soles(tuquipu.sales), 'Ventas facturadas · módulo Ventas · octubre 2026'],
  gastos: [soles(tuquipu.outflows), 'Compras + transporte + planilla + publicidad + gastos de importación'],
  flujo: [soles(tuquipu.balance), 'Ventas menos egresos registrados · saldo ilustrativo, no utilidad contable'],
  liquidez: ['1,42', 'Razón de ejemplo · meta ≥ 1,30'],
  margen: ['24,4 %', 'Saldo ilustrativo / ventas · no margen contable'],
  presupuesto: ['92 %', 'Ejecución de ejemplo · umbral 90 %']
};
indicators.forEach(i => { const data = tuquipuIndicatorValues[i.id]; if(data) [i.value, i.detail] = data; });
state.period = tuquipu.period;
filters = function(){return `<div class="filters"><select class="filter" id="period" aria-label="Periodo"><option>${tuquipu.period}</option></select><select class="filter" aria-label="Empresa"><option>${tuquipu.company}</option></select><select class="filter" aria-label="Moneda"><option>Moneda: PEN</option></select></div>`};

const tuquipuIntegrationPage = pages.integraciones;
pages.integraciones = function(){
  const original = tuquipuIntegrationPage();
  const rows = tuquipu.modules.map(m => [esc(m.name), esc(m.kpi), esc(m.record), esc(m.detail), badge(m.status, m.status === 'Atención' ? 'pending' : 'info')]);
  const operational = `<div class="section-top">${panel('Datos operativos de TuQuipu','Corte: octubre de 2026 · registros ficticios de sus nueve módulos',table(['MÓDULO','INDICADOR','REGISTRO DE EJEMPLO','SEGUIMIENTO','ESTADO'],rows))}</div>`;
  return original.replace(/<\/div>\s*$/, operational + '</div>');
};

const tuquipuAccountingPage = pages.contabilidad;
pages.contabilidad = function(){return tuquipuAccountingPage()
  .replace('S/ 48,250','S/ 51,700').replace('8 documentos pendientes','9 documentos pendientes')
  .replace('S/ 31,800','S/ 29,350').replace('5 documentos pendientes','6 documentos pendientes')
  .replace('S/ 9,420','S/ 11,840')};

const tuquipuKpiPage = pages.kpis;
pages.kpis = function(){return tuquipuKpiPage().replaceAll('30,7 %','24,4 %').replace('Meta ≥ 25 %','Saldo ilustrativo / ventas').replace('≥ 25 %','Referencia 20 %')};

const tuquipuSummaryPage = pages.resumen;
pages.resumen = function(){return tuquipuSummaryPage()
  .replace('Tu información financiera de ejemplo, organizada en un solo lugar.','Datos de ventas, compras y operaciones de TuQuipu en un solo lugar.')
  .replace('Dashboard financiero','Dashboard TuQuipu')
  .replace('Resultados ilustrativos del periodo seleccionado','Resultados ficticios · octubre de 2026')};

const tuquipuAssistant = responseFor;
responseFor = function(question){
  const q = question.toLocaleLowerCase('es');
  if(q.includes('resumen ejecutivo')) return `En octubre de 2026, TuQuipu registra <strong>${soles(tuquipu.sales)}</strong> en ventas y <strong>${soles(tuquipu.outflows)}</strong> en egresos de ejemplo. Se fabricaron <strong>${tuquipu.productionUnits.toLocaleString('en-US')}</strong> unidades y se despacharon <strong>${tuquipu.dispatchedOrders} de ${tuquipu.totalOrders}</strong> pedidos. El saldo de ${soles(tuquipu.balance)} es ilustrativo y no representa utilidad contable.`;
  const module = tuquipu.modules.find(m => q.includes(m.name.toLocaleLowerCase('es')));
  if(module) return `${esc(module.name)} · <strong>${esc(module.kpi)}</strong>. ${esc(module.detail)}. Registro: ${esc(module.record)}.`;
  if(q.includes('ingres') || q.includes('venta')) return `Las ventas ficticias de octubre de 2026 son <strong>${soles(tuquipu.sales)}</strong>, según el módulo Ventas de TuQuipu.`;
  if(q.includes('gasto') || q.includes('egreso')) return `Los egresos registrados de ejemplo suman <strong>${soles(tuquipu.outflows)}</strong>: compras, transporte, planilla, publicidad y gastos de importación.`;
  if(q.includes('resultado') || q.includes('flujo') || q.includes('margen')) return `El saldo ilustrativo es <strong>${soles(tuquipu.balance)}</strong> (ventas menos egresos registrados). No equivale a utilidad ni flujo de caja contable.`;
  return tuquipuAssistant(question);
};

// Mantener la identidad de empresa en la interfaz existente, sin alterar su composición.
const tuquipuRender = render;
render = function(){
  tuquipuRender();
  document.querySelector('.workspace strong').textContent = demo.company.name;
  document.querySelector('.workspace .avatar').textContent = 'TQ';
  document.querySelector('.footer').firstChild.textContent = 'TU QUIPU · PROTOTIPO ';
  document.querySelectorAll('#view .content, #modal-content').forEach(root => {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while(walker.nextNode()) walker.currentNode.textContent = walker.currentNode.textContent.replaceAll('Acme Empresa', demo.company.name);
  });
};
render();
