// Historial ficticio y determinista de TuQuipu. Todos los cambios siguen siendo locales a la sesión.
const tuquipuMonths = [
  ['May 2026',204800,102500,12800,35200,6900,4200,12800,96,100],
  ['Jun 2026',219600,111800,13900,35600,7200,4900,13950,103,107],
  ['Jul 2026',231900,118700,15100,36100,7600,5500,15100,111,115],
  ['Ago 2026',249300,125400,16000,36600,8100,6000,16300,117,122],
  ['Sep 2026',267100,134600,17100,37100,8700,6800,17400,122,127],
  ['Oct 2026',286400,143800,18400,37600,9200,7600,18500,127,132]
].map(([period,sales,purchases,transport,payroll,advertising,imports,units,delivered,orders]) =>
  ({period,sales,purchases,transport,payroll,advertising,imports,units,delivered,orders,
    outflows:purchases+transport+payroll+advertising+imports}));

const additionalAccounts = [
  ['Sofía Medina','Gerencia'],['Jorge Quispe','Finanzas'],['Valeria Paredes','Finanzas'],
  ['Diego Fernández','Analista'],['Lucía Huamán','Analista'],['Rosa Alarcón','Auditor'],
  ['Miguel Espinoza','Administrador'],['Paola León','Gerencia'],['Esteban Flores','Finanzas'],
  ['Claudia Soto','Analista'],['Renato Chávez','Auditor'],['Mariana Campos','Finanzas']
];
additionalAccounts.forEach(([name,role],index) => accounts.push({
  id:accountId++, name, email:`usuario${String(index+6).padStart(2,'0')}@tuquipu.demo`, role, active:true
}));

demo.receipts.push(
  {number:'Factura F001-00821',party:'Comercial Andina S.A.C.',period:'Oct 2026',amount:'24,300',tax:'IGV incluido',center:'Ventas',file:'F001-00821.pdf',status:'Validado'},
  {number:'Factura F002-00309',party:'Empaques Eco Perú',period:'Oct 2026',amount:'7,680',tax:'IGV incluido',center:'Compras',file:'F002-00309.pdf',status:'Validado'},
  {number:'Factura F001-00804',party:'Supermercados Centro',period:'Oct 2026',amount:'14,750',tax:'IGV incluido',center:'Ventas',file:'F001-00804.pdf',status:'Pendiente'},
  {number:'Factura F001-00772',party:'Mercados del Sur S.A.C.',period:'Sep 2026',amount:'17,920',tax:'IGV incluido',center:'Ventas',file:'F001-00772.pdf',status:'Validado'},
  {number:'Factura F002-00291',party:'Andes Granos S.A.C.',period:'Sep 2026',amount:'10,300',tax:'IGV incluido',center:'Compras',file:'F002-00291.pdf',status:'Validado'},
  {number:'Factura F001-00741',party:'Distribuidora Lima Norte',period:'Sep 2026',amount:'21,400',tax:'IGV incluido',center:'Ventas',file:'F001-00741.pdf',status:'Validado'},
  {number:'Factura F001-00688',party:'Tiendas del Pacífico',period:'Ago 2026',amount:'16,280',tax:'IGV incluido',center:'Ventas',file:'F001-00688.pdf',status:'Validado'},
  {number:'Factura F002-00244',party:'Transportes Huallaga',period:'Ago 2026',amount:'5,420',tax:'IGV incluido',center:'Transporte',file:'F002-00244.pdf',status:'Validado'},
  {number:'Factura F001-00625',party:'Comercial Andina S.A.C.',period:'Jul 2026',amount:'19,650',tax:'IGV incluido',center:'Ventas',file:'F001-00625.pdf',status:'Validado'},
  {number:'Factura F002-00203',party:'Empaques Eco Perú',period:'Jul 2026',amount:'6,890',tax:'IGV incluido',center:'Compras',file:'F002-00203.pdf',status:'Validado'},
  {number:'Factura F001-00581',party:'Supermercados Centro',period:'Jun 2026',amount:'13,440',tax:'IGV incluido',center:'Ventas',file:'F001-00581.pdf',status:'Validado'},
  {number:'Factura F001-00513',party:'Tiendas del Pacífico',period:'May 2026',amount:'11,780',tax:'IGV incluido',center:'Ventas',file:'F001-00513.pdf',status:'Validado'}
);

demo.reports.push(
  ['Ventas y despachos','Semanal','PDF','Gerencia','Activo'],
  ['Compras y proveedores','Mensual','Excel','Finanzas','Activo'],
  ['Producción y mermas','Semanal','PDF','Gerencia','Activo'],
  ['Transporte y remisiones','Diaria','Excel','Operaciones','Activo'],
  ['Nómina y dotación','Mensual','PDF','Recursos Humanos','Activo'],
  ['Rendimiento publicitario','Mensual','PDF','Gerencia','Activo'],
  ['Importaciones pendientes','Semanal','Excel','Finanzas','Activo']
);
demo.reportHistory.push(
  {name:'Cierre comercial octubre',period:'Oct 2026',format:'PDF',indicator:'ingresos',author:'Ana Salazar'},
  {name:'Egresos y compras octubre',period:'Oct 2026',format:'Excel',indicator:'gastos',author:'Luis Ramos'},
  {name:'Producción octubre',period:'Oct 2026',format:'PDF',indicator:'unidades',author:'María Torres'},
  {name:'Despachos octubre',period:'Oct 2026',format:'PDF',indicator:'cumplimiento',author:'Diego Fernández'},
  {name:'Cierre comercial septiembre',period:'Sep 2026',format:'PDF',indicator:'ingresos',author:'Ana Salazar'},
  {name:'Compras septiembre',period:'Sep 2026',format:'Excel',indicator:'gastos',author:'Jorge Quispe'},
  {name:'Producción agosto',period:'Ago 2026',format:'PDF',indicator:'unidades',author:'Lucía Huamán'},
  {name:'Cumplimiento julio',period:'Jul 2026',format:'PDF',indicator:'cumplimiento',author:'María Torres'},
  {name:'Cierre comercial junio',period:'Jun 2026',format:'PDF',indicator:'ingresos',author:'Ana Salazar'},
  {name:'Resumen mayo',period:'May 2026',format:'PDF',indicator:'ingresos',author:'Luis Ramos'}
);

demo.automations.push(
  ['Compras sin recepción','Orden abierta > 7 días','Correo','Diaria','Activa'],
  ['Proveedor por homologar','Documentación incompleta','Notificación interna','Semanal','Activa'],
  ['Merma de producción','Merma > 4 %','Correo','Por lote','Activa'],
  ['Pedidos sin despacho','Pedido pendiente > 48 h','Notificación interna','Diaria','Activa'],
  ['Importación en aduana','Expediente detenido > 5 días','Correo','Diaria','Activa'],
  ['Ausencias en planta','Ausencias > 5 %','Notificación interna','Semanal','Activa'],
  ['Campaña sin conversión','Conversión < 2 %','Correo','Semanal','Activa'],
  ['Ventas bajo objetivo','Ventas < 90 % de meta','Correo','Semanal','Activa'],
  ['Guías observadas','Observadas > 3','Notificación interna','Diaria','Activa']
);

const extraIndicators = [
  ['unidades','Unidades fabricadas','18,500','Producción · OP cerradas · Oct 2026','⚙'],
  ['cumplimiento','Pedidos despachados','96,2 %','Transporte · 127 de 132 pedidos · Oct 2026','⇄'],
  ['merma','Merma de producción','3,6 %','Producción · 690 de 19,190 unidades iniciadas','!'],
  ['proveedores','Proveedores activos','24','Proveedores · 22 evaluados y 2 por homologar','♙'],
  ['compras','Órdenes de compra','48','Compras · 43 recibidas y 5 en tránsito','▧'],
  ['remisiones','Guías conformes','96,9 %','Remisión · 123 de 127 guías conformes','▤'],
  ['publicidad','Pedidos por campaña','73','Publicidad · campaña Octubre Saludable','✦'],
  ['importaciones','Expedientes en aduana','1','Importaciones · 2 de 3 nacionalizados','⌁'],
  ['dotacion','Colaboradores activos','61','Recursos Humanos · 3 de licencia','♧']
];
extraIndicators.forEach(([id,name,value,detail,symbol]) => indicators.push({id,name,value,detail,symbol}));
Object.values(grants).forEach(grant => extraIndicators.forEach(([id]) => grant.indicators.push(id)));
boards.push(
  {id:'produccion',name:'Producción y calidad',description:'Fabricación, rendimiento y merma por lote.',items:['unidades','merma','compras'],widgets:[{type:'Barras',metric:'Ingresos',dimension:'Mes'}]},
  {id:'logistica',name:'Logística y remisiones',description:'Despachos, transporte y guías conformes.',items:['cumplimiento','remisiones','importaciones']},
  {id:'abastecimiento',name:'Abastecimiento',description:'Compras, proveedores e importaciones.',items:['compras','proveedores','importaciones']},
  {id:'comercial',name:'Ventas y publicidad',description:'Ventas y pedidos atribuidos a campañas.',items:['ingresos','publicidad','cumplimiento']},
  {id:'personas',name:'Personas y dotación',description:'Plantilla activa y capacidad operativa.',items:['dotacion','unidades']}
);
Object.values(grants).forEach(grant => boards.slice(3).forEach(board => grant.boards.push(board.id)));
caseState.templates.push(
  {id:1,name:'Ventas por periodo',source:'Ventas · TuQuipu ERP',indicator:'ingresos',status:'Validada'},
  {id:2,name:'Producción y merma',source:'Producción · TuQuipu ERP',indicator:'unidades',status:'Validada'},
  {id:3,name:'Despachos y remisiones',source:'Remisión · TuQuipu ERP',indicator:'cumplimiento',status:'Validada'},
  {id:4,name:'Compras y egresos',source:'Compras · TuQuipu ERP',indicator:'gastos',status:'Borrador'}
);

lots.splice(0, lots.length, ...[
  ['Octubre 2026','Ventas','ventas_octubre_2026.csv','Pendiente de aprobación','Luis Ramos'],
  ['Octubre 2026','Producción','produccion_octubre_2026.csv','Procesado','María Torres'],
  ['Octubre 2026','Remisión','remisiones_octubre_2026.csv','Procesado','Diego Fernández'],
  ['Septiembre 2026','Compras','compras_septiembre_2026.csv','Procesado','Jorge Quispe'],
  ['Septiembre 2026','Ventas','ventas_septiembre_2026.csv','Procesado','Lucía Huamán'],
  ['Agosto 2026','Transporte','despachos_agosto_2026.csv','Procesado','María Torres'],
  ['Julio 2026','Publicidad','publicidad_julio_2026.csv','Procesado','Diego Fernández'],
  ['Junio 2026','Importaciones','importaciones_junio_2026.csv','Procesado','Lucía Huamán'],
  ['Mayo 2026','Recursos Humanos','dotacion_mayo_2026.csv','Procesado','María Torres']
].map((row,index) => ({id:index+1,period:row[0],category:row[1],source:row[1]+' · TuQuipu ERP',file:row[2],status:row[3],log:[{who:row[4]+' · '+(index===0?'Finanzas':'Analista'),change:index===0?'Importado':'Procesado',note:'Registro ficticio del historial de TuQuipu.'}]})));
lotCounter = lots.length + 1;

demo.history.push(
  ['10 nov · 09:18','Luis Ramos','Lote ventas octubre','Importado','Pendiente de aprobación'],
  ['08 nov · 16:42','María Torres','KPI merma octubre','Calculado','Calidad revisada'],
  ['05 nov · 11:06','Carlos Vega','Permiso dashboard Logística','Consulta','Consulta y comentario'],
  ['31 oct · 18:15','Ana Salazar','Reporte cierre comercial octubre','Borrador','Generado'],
  ['30 oct · 14:20','Diego Fernández','Guía T001-00418','En tránsito','Observada'],
  ['28 oct · 10:35','Valeria Paredes','Factura F002-00316','Registrada','Pendiente de validación'],
  ['25 oct · 17:08','María Torres','Lote producción octubre','Aprobado','Procesado'],
  ['22 oct · 08:45','Jorge Quispe','Orden OC-2026-1048','Borrador','Aprobada'],
  ['19 oct · 15:12','Lucía Huamán','Regla merma de producción','Inactiva','Activa'],
  ['15 oct · 09:34','Carlos Vega','Usuario Sofía Medina','Invitada','Activa'],
  ['30 sep · 17:50','Luis Ramos','Cierre septiembre','En revisión','Cerrado'],
  ['26 sep · 13:25','Rosa Alarcón','Observación conciliación','Abierta','Resuelta'],
  ['19 sep · 10:10','Diego Fernández','Dashboard Logística','Borrador','Publicado'],
  ['08 sep · 16:05','Ana Salazar','Reporte compras septiembre','Borrador','Generado'],
  ['31 ago · 18:30','Jorge Quispe','Cierre agosto','En revisión','Cerrado'],
  ['20 ago · 12:14','María Torres','Lote despachos agosto','Aprobado','Procesado'],
  ['12 ago · 09:11','Carlos Vega','Conector Transporte','En prueba','Conectado'],
  ['31 jul · 17:40','Ana Salazar','Cierre julio','En revisión','Cerrado'],
  ['16 jul · 11:22','Lucía Huamán','Plantilla Producción y merma','Borrador','Validada'],
  ['30 jun · 18:06','Luis Ramos','Cierre junio','En revisión','Cerrado'],
  ['18 jun · 14:55','Diego Fernández','Lote importaciones junio','Aprobado','Procesado'],
  ['31 may · 17:29','Ana Salazar','Cierre mayo','En revisión','Cerrado']
);

const tuquipuTasks = [
  ['Validar factura F002-00316','Valeria Paredes','11 nov','Alta','Pendiente','contabilidad'],
  ['Resolver guía observada T001-00418','Jorge Quispe','11 nov','Alta','En revisión','integraciones'],
  ['Aprobar lote de ventas de octubre','Luis Ramos','12 nov','Alta','Pendiente','integraciones'],
  ['Homologar dos proveedores','Sofía Medina','13 nov','Media','Pendiente','integraciones'],
  ['Revisar merma de lote OP-2026-0312','María Torres','13 nov','Alta','En revisión','kpis'],
  ['Conciliar depósito F001-00842','Luis Ramos','14 nov','Media','Pendiente','conciliacion'],
  ['Revisar expediente IMP-2026-018','Jorge Quispe','14 nov','Media','En revisión','integraciones'],
  ['Validar reporte comercial octubre','Ana Salazar','15 nov','Media','Pendiente','reportes'],
  ['Corregir campaña sin conversión','Diego Fernández','16 nov','Baja','Pendiente','automatizaciones'],
  ['Revisar ausencias de planta','Sofía Medina','17 nov','Baja','Pendiente','kpis']
];
pages.tareas = function(){return shell(header('OPERACIONES','Tareas pendientes','Seguimiento ficticio de noviembre de 2026.')+
  panel('Bandeja de tareas',`${tuquipuTasks.length} actividades vinculadas con datos de TuQuipu`,
    table(['TAREA','RESPONSABLE','VENCIMIENTO','PRIORIDAD','ESTADO',''],tuquipuTasks.map(([name,person,due,priority,status,page]) =>
      [esc(name),esc(person),esc(due),esc(priority),badge(status,status==='Pendiente'?'pending':'info'),
       canModule(page)?`<button class="table-action" data-action="go:${page}">Abrir →</button>`:'—']))))};

const tuquipuMovements = [
  ['31 oct','Transferencia · Distribuidora Lima Norte','Factura F001-00842','S/ 18,750','Coincidencia sugerida'],
  ['30 oct','Pago · Andes Granos S.A.C.','Factura F002-00316','S/ 12,400','Por revisar'],
  ['29 oct','Depósito · Supermercados Centro','Factura F001-00804','S/ 14,750','Sin coincidencia'],
  ['28 oct','Transferencia · Comercial Andina','Factura F001-00821','S/ 24,300','Conciliado'],
  ['25 oct','Pago · Empaques Eco Perú','Factura F002-00309','S/ 7,680','Conciliado'],
  ['20 oct','Cobro · Mercados del Sur','Factura F001-00836','S/ 9,860','Conciliado'],
  ['30 sep','Cobro · Distribuidora Lima Norte','Factura F001-00741','S/ 21,400','Conciliado'],
  ['27 sep','Pago · Andes Granos S.A.C.','Factura F002-00291','S/ 10,300','Conciliado'],
  ['25 sep','Cobro · Mercados del Sur','Factura F001-00772','S/ 17,920','Conciliado'],
  ['22 ago','Pago · Transportes Huallaga','Factura F002-00244','S/ 5,420','Conciliado'],
  ['19 ago','Cobro · Tiendas del Pacífico','Factura F001-00688','S/ 16,280','Conciliado'],
  ['17 jul','Cobro · Comercial Andina','Factura F001-00625','S/ 19,650','Conciliado']
];
pages.conciliacion = function(){
  const pending = tuquipuMovements.filter(m => m[4] !== 'Conciliado').length - state.reconciled;
  const rows = tuquipuMovements.map((m,index) => {
    const status = index===0&&state.reconciled?'Conciliado':m[4];
    return [esc(m[0]),esc(m[1]),esc(m[2]),esc(m[3]),badge(status,status==='Conciliado'?'':status==='Coincidencia sugerida'?'info':'pending'),
      status==='Conciliado'?'—':`<button class="table-action" data-action="${index===0?'confirm-reconcile':'review-difference'}">Revisar →</button>`];
  });
  const notes = demo.notes.filter(n => n[1]==='Conciliación bancaria');
  return shell(header('CONTROL CONTABLE','Conciliación bancaria','Movimientos ficticios de julio a octubre de 2026.',
    button('↓ Exportar diferencias','export')+button('Nueva conciliación','new-reconciliation','primary'))+filters()+
    `<div class="metrics">${metric('Movimientos mostrados',String(tuquipuMovements.length),'Historial de cuatro meses','✓')}`+
    `${metric('Conciliados',String(tuquipuMovements.length-3+state.reconciled),'Movimientos confirmados','⇄')}`+
    `${metric('Por revisar',String(pending),'Incluye coincidencias sugeridas','!')}`+
    `${metric('Importe por revisar','S/ 45,900','Tres movimientos de octubre','▤')}</div>`+
    panel('Movimientos bancarios','Compara cada movimiento con su comprobante de ejemplo.',
      table(['FECHA','MOVIMIENTO BANCARIO','REGISTRO SUGERIDO','IMPORTE','ESTADO',''],rows))+
    (['Finanzas','Auditor'].includes(state.role)?`<div class="section-top">${panel('Observaciones de conciliación','Registro de diferencias durante esta sesión.',
      notes.length?table(['PERIODO','OBSERVACIÓN'],notes.map(n=>[esc(n[0]),esc(n[2])])):'<div class="empty">No hay observaciones registradas.</div>',
      '<button type="button" class="btn" data-case="reconcile-note">Registrar observación</button>')}</div>`:''));
};

const historyAction = action;
action = function(kind){
  if(kind==='confirm-reconcile'){
    modal('Confirmar coincidencia',`<div class="detail-strip"><div class="detail-box"><strong>Banco</strong>Distribuidora Lima Norte<br>S/ 18,750</div><div class="detail-box"><strong>Contabilidad</strong>Factura F001-00842<br>S/ 18,750</div><div class="detail-box"><strong>Diferencia</strong>S/ 0,00</div></div><div class="modal-actions">${button('Cancelar','close')}${button('Confirmar coincidencia','reconcile','primary')}</div>`);
    return;
  }
  if(kind==='new-reconciliation'){
    modal('Nueva conciliación',fields([['Cuenta bancaria','Cuenta principal TuQuipu'],['Periodo','Octubre 2026']],'Iniciar revisión'));
    return;
  }
  historyAction(kind);
};

const historySummaryPage = pages.resumen;
pages.resumen = function(){const html=historySummaryPage();const rows=tuquipuMonths.map(m=>[
  esc(m.period),soles(m.sales),soles(m.purchases),m.units.toLocaleString('en-US'),`${m.delivered}/${m.orders}`]);
  return html.replace(/<\/div>\s*$/,`<div class="section-top">${panel('Evolución de TuQuipu',
    'Mayo a octubre de 2026 · valores ficticios; compras y ventas no equivalen a utilidad contable',
    table(['MES','VENTAS','COMPRAS','UNIDADES FABRICADAS','PEDIDOS DESPACHADOS'],rows))}</div></div>`)};

const historyBuilderPage = pages.constructor;
pages.constructor = function(){const html=historyBuilderPage();const existing=boards.slice(3).map(b=>[
  esc(b.name),esc(b.description),esc(b.items.map(id=>indicators.find(i=>i.id===id)?.name||id).join(', ')),badge('Publicado','info')]);
  return html.replace(/<\/div>\s*$/,`<div class="section-top">${panel('Tableros ya construidos',
    'Diseños ficticios publicados durante los últimos meses',table(['TABLERO','OBJETIVO','INDICADORES','ESTADO'],existing))}</div></div>`)};

const historyReportsPage = pages.reportes;
pages.reportes = function(){return historyReportsPage().replace('Vistas previas autorizadas generadas durante esta sesión.','Reportes ficticios generados de mayo a octubre de 2026.')};
const historyIntegrationsPage = pages.integraciones;
pages.integraciones = function(){return historyIntegrationsPage().replace('En esta sesión','Historial de ejemplo')};

render();
