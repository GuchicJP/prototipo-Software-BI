// Actividad adicional ficticia. Son registros de muestra, no totales contables completos.
demo.receipts.push(
  {number:'Factura F001-00857',party:'Distribuidora Costa Verde S.A.C.',period:'Oct 2026',amount:'16,480',tax:'IGV incluido',center:'Ventas',file:'F001-00857.pdf',status:'Validado'},
  {number:'Factura F001-00853',party:'Mayorista La Unión',period:'Oct 2026',amount:'11,920',tax:'IGV incluido',center:'Ventas',file:'F001-00853.pdf',status:'Validado'},
  {number:'Factura F001-00849',party:'Tiendas del Pacífico',period:'Oct 2026',amount:'18,360',tax:'IGV incluido',center:'Ventas',file:'F001-00849.pdf',status:'Validado'},
  {number:'Factura F001-00844',party:'Comercial Andina S.A.C.',period:'Oct 2026',amount:'22,740',tax:'IGV incluido',center:'Ventas',file:'F001-00844.pdf',status:'Validado'},
  {number:'Factura F002-00324',party:'Andes Granos S.A.C.',period:'Oct 2026',amount:'13,860',tax:'IGV incluido',center:'Compras',file:'F002-00324.pdf',status:'Validado'},
  {number:'Factura F002-00321',party:'Empaques Eco Perú',period:'Oct 2026',amount:'8,240',tax:'IGV incluido',center:'Compras',file:'F002-00321.pdf',status:'Validado'},
  {number:'Factura F002-00318',party:'Transportes Huallaga',period:'Oct 2026',amount:'5,960',tax:'IGV incluido',center:'Transporte',file:'F002-00318.pdf',status:'Pendiente'},
  {number:'Factura F002-00312',party:'Aduanas del Pacífico',period:'Oct 2026',amount:'3,420',tax:'IGV incluido',center:'Importaciones',file:'F002-00312.pdf',status:'Validado'},
  {number:'Factura F001-00795',party:'Mayorista La Unión',period:'Sep 2026',amount:'10,780',tax:'IGV incluido',center:'Ventas',file:'F001-00795.pdf',status:'Validado'},
  {number:'Factura F001-00788',party:'Distribuidora Costa Verde S.A.C.',period:'Sep 2026',amount:'15,640',tax:'IGV incluido',center:'Ventas',file:'F001-00788.pdf',status:'Validado'},
  {number:'Factura F002-00297',party:'Empaques Eco Perú',period:'Sep 2026',amount:'7,940',tax:'IGV incluido',center:'Compras',file:'F002-00297.pdf',status:'Validado'},
  {number:'Factura F002-00286',party:'Transportes Huallaga',period:'Sep 2026',amount:'5,680',tax:'IGV incluido',center:'Transporte',file:'F002-00286.pdf',status:'Validado'},
  {number:'Factura F001-00718',party:'Mayorista La Unión',period:'Ago 2026',amount:'9,960',tax:'IGV incluido',center:'Ventas',file:'F001-00718.pdf',status:'Validado'},
  {number:'Factura F001-00643',party:'Distribuidora Costa Verde S.A.C.',period:'Jul 2026',amount:'13,520',tax:'IGV incluido',center:'Ventas',file:'F001-00643.pdf',status:'Validado'}
);
tuquipuMovements.push(
  ['24 oct','Cobro · Distribuidora Costa Verde','Factura F001-00857','S/ 16,480','Conciliado'],
  ['23 oct','Pago · Andes Granos S.A.C.','Factura F002-00324','S/ 13,860','Conciliado'],
  ['21 oct','Cobro · Mayorista La Unión','Factura F001-00853','S/ 11,920','Conciliado'],
  ['18 oct','Pago · Empaques Eco Perú','Factura F002-00321','S/ 8,240','Conciliado'],
  ['16 oct','Cobro · Tiendas del Pacífico','Factura F001-00849','S/ 18,360','Conciliado'],
  ['14 oct','Pago · Aduanas del Pacífico','Factura F002-00312','S/ 3,420','Conciliado'],
  ['12 oct','Cobro · Comercial Andina','Factura F001-00844','S/ 22,740','Conciliado'],
  ['18 sep','Cobro · Mayorista La Unión','Factura F001-00795','S/ 10,780','Conciliado'],
  ['15 sep','Pago · Empaques Eco Perú','Factura F002-00297','S/ 7,940','Conciliado'],
  ['12 sep','Cobro · Distribuidora Costa Verde','Factura F001-00788','S/ 15,640','Conciliado'],
  ['14 ago','Cobro · Mayorista La Unión','Factura F001-00718','S/ 9,960','Conciliado'],
  ['16 jul','Cobro · Distribuidora Costa Verde','Factura F001-00643','S/ 13,520','Conciliado']
);
tuquipuTasks.push(
  ['Confirmar recepción OC-2026-048','Valeria Paredes','18 nov','Media','Pendiente','integraciones'],
  ['Adjuntar guía de lote OP-2026-0319','María Torres','18 nov','Media','En revisión','integraciones'],
  ['Validar factura de flete F002-00318','Jorge Quispe','19 nov','Alta','Pendiente','contabilidad'],
  ['Cerrar observación de campaña Octubre Saludable','Diego Fernández','19 nov','Media','En revisión','reportes'],
  ['Actualizar evaluación de Empaques Eco Perú','Sofía Medina','20 nov','Baja','Pendiente','integraciones'],
  ['Revisar guías conformes del cierre mensual','Lucía Huamán','20 nov','Media','Pendiente','kpis'],
  ['Verificar ausencias de turno de planta','Paola León','21 nov','Baja','Pendiente','kpis'],
  ['Conciliar anticipo de importación IMP-2026-018','Luis Ramos','21 nov','Alta','En revisión','conciliacion']
);
demo.reportHistory.push(
  {name:'Rendimiento de campaña octubre',period:'Oct 2026',format:'PDF',indicator:'publicidad',author:'Diego Fernández'},
  {name:'Dotación y ausencias octubre',period:'Oct 2026',format:'PDF',indicator:'dotacion',author:'Sofía Medina'},
  {name:'Guías conformes octubre',period:'Oct 2026',format:'PDF',indicator:'remisiones',author:'Lucía Huamán'},
  {name:'Proveedores activos septiembre',period:'Sep 2026',format:'PDF',indicator:'proveedores',author:'Valeria Paredes'},
  {name:'Merma de producción septiembre',period:'Sep 2026',format:'PDF',indicator:'merma',author:'María Torres'},
  {name:'Importaciones agosto',period:'Ago 2026',format:'PDF',indicator:'importaciones',author:'Jorge Quispe'}
);
