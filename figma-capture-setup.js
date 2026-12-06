(() => {
  const params = new URLSearchParams(location.search);
  const name = params.get('figmaView');
  if (!name) return;
  const routes = {"04_Dashboards": "dashboards", "05_Constructor_visual": "constructor", "06_Contabilidad": "contabilidad", "07_Tareas_pendientes": "tareas", "08_Conciliacion_bancaria": "conciliacion", "09_KPI_y_alertas": "kpis", "10_Integraciones_y_datos": "integraciones", "11_Reportes": "reportes", "12_Asistente_financiero": "asistente", "13_Usuarios_y_roles": "usuarios", "15_Configuracion": "configuracion", "16_Automatizaciones": "automatizaciones", "17_Planes_y_servicios": "planes", "18_Aceptacion_del_analisis": "aceptacion", "19_Auditoria": "auditoria", "20_Mi_perfil": "perfil", "14_Matriz_de_permisos": "usuarios", "14b_Permisos_por_recurso": "usuarios"};
  const scrub = () => {
  const accessIntro = document.querySelector('.access-form-wrap > p');
  if (accessIntro && document.querySelector('#demo-login'))
    accessIntro.textContent = 'Ingresa con tus credenciales para acceder a tu espacio de trabajo financiero.';
  if (accessIntro && !document.querySelector('#demo-login'))
    accessIntro.textContent = 'Indica tu correo para recuperar tu acceso.';
  const accountLabel = document.querySelector('label[for="access-username"]');
  if (accountLabel) accountLabel.textContent = 'Usuario';
  const passwordLabel = document.querySelector('label[for="demo-password"]');
  if (passwordLabel) passwordLabel.textContent = 'Contraseña';
  const passwordInput = document.querySelector('#demo-password');
  if (passwordInput) passwordInput.placeholder = 'Escribe tu contraseña';
  const accessNotice = document.querySelector('.access-notice');
  if (accessNotice) accessNotice.innerHTML = '<strong>Acceso a la plataforma</strong><br>Utiliza tus credenciales para ingresar.';
  const accessHint = document.querySelector('.access-subrow > span');
  if (accessHint) accessHint.textContent = 'Acceso seguro';
  const accessFooter = document.querySelector('.access-story > small');
  if (accessFooter) accessFooter.textContent = 'Tu Quipu';
  const demoTag = document.querySelector('.demo-tag');
  if (demoTag) demoTag.textContent = 'Información financiera';
  document.querySelectorAll('input, textarea').forEach(el => {
    if (['password', 'radio', 'checkbox', 'file', 'hidden'].includes(el.type) || !el.value) return;
    if (['number', 'date', 'datetime-local', 'time'].includes(el.type)) {
      el.value = '';
      el.placeholder = el.type === 'number' ? 'Cantidad' : 'Fecha';
      return;
    }
    el.value = el.type === 'email' ? 'correo@empresa.com' :
      el.type === 'tel' ? 'Teléfono' :
      /name|nombre|usuario/i.test(el.id + ' ' + el.name) ? 'Nombre' :
      /fecha|date/i.test(el.id + ' ' + el.name) ? 'Fecha' :
      /monto|importe|amount|saldo/i.test(el.id + ' ' + el.name) ? 'Monto' :
      'Dato';
  });
  document.querySelectorAll('#profile-access .note').forEach(el => {
    el.textContent = 'Los permisos se administran desde Usuarios y permisos.';
  });
  document.querySelectorAll('.profile-summary .note').forEach(el => {
    el.textContent = 'Los cambios se conservan al guardar.';
  });
  const valueSelectors = [
    '.reference-value', '.reference-bubble strong', '.reference-indicator b',
    '.dash-stat strong', '.dash-detail-row b', '.kpi-card-info strong',
    '.reports-tile strong', '.metric > strong', '.metric strong',
    '.quality-summary b', '.reference-donut .donut b'
  ].join(',');
  document.querySelectorAll(valueSelectors).forEach(el => {
    const old = (el.textContent || '').trim();
    if (!/\d/.test(old)) return;
    el.textContent = el.matches('.reference-donut .donut b') ? 'Monto' :
      /%/.test(old) ? 'Porcentaje' :
      /S\//.test(old) ? 'Monto' :
      /\d+[,.]\d+/.test(old) ? 'Índice' : 'Cantidad';
    el.classList.add('wf-value');
  });
  document.querySelectorAll('.donut:not(.pie) > div > b').forEach(el => {
    el.textContent = 'Monto';
    el.classList.add('wf-donut-value');
  });
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    if (!node.parentElement || node.parentElement.closest('script,style')) continue;
    let s = node.nodeValue;
    if (!s.trim()) continue;
    s = s.replace(/Carlos Vega|Ana Salazar|Luis Ramos|María Torres|Elena Rojas/g, 'Nombre de usuario')
      .replace(/Prototipo de demostración con información ficticia\.?/gi, 'Información disponible según el perfil y los permisos asignados.')
      .replace(/Las cifras son ficticias\. Los tipos y filtros adicionales se definirán durante la implementación\.?/gi, 'Selecciona un tipo de gráfico y un indicador. Los filtros adicionales se configuran al preparar el tablero.')
      .replace(/Prototipo de demostración\s*·\s*Los indicadores, gráficos y datos son ficticios\.?/gi, 'Indicadores, gráficos y datos del periodo seleccionado, organizados para su consulta.')
      .replace(/Prototipo: respuestas preparadas con información ficticia/gi, 'Respuestas sobre indicadores y reportes')
      .replace(/Hola\. Puedo ayudarte a interpretar los indicadores que aparecen en este prototipo\. Prueba una de estas consultas:/gi, 'Hola. Puedo ayudarte a interpretar los indicadores, su evolución y las alertas disponibles. Prueba una de estas consultas:')
      .replace(/Una versión real debe validar permisos, disponibilidad y fuente antes de responder\.?/gi, 'Consulta información según los permisos asignados, la disponibilidad y las fuentes de datos.')
      .replace(/\bEjemplo\b/g, 'Disponible')
      .replace(/Configura y añade visualizaciones al borrador de demostración\.?/gi, 'Configura y añade visualizaciones al borrador.')
      .replace(/La aceptación de esta pantalla es solo una simulación\.?/gi, 'Registra aquí la evidencia de la revisión.')
      .replace(/Gerencia aprueba o devuelve cambios relevantes; los valores son de ejemplo\.?/gi, 'Gerencia aprueba o devuelve cambios relevantes.')
      .replace(/Valores anteriores y nuevos son ejemplos locales\.?/gi, 'Valores anteriores y nuevos del cambio.')
      .replace(/Consumo de tokens: no calculado en el prototipo\.?/gi, 'Consumo de consultas.')
      .replace(/Ejemplos de condiciones, canales y frecuencia/gi, 'Condiciones, canales y frecuencia')
      .replace(/Pruebas y programaciones ficticias; no se realiza ninguna conexión\.?/gi, 'Programaciones y estado de sincronización.')
      .replace(/La configuración es demostrativa y no conecta proveedores\.?/gi, 'Configuración de servicios de asistencia.')
      .replace(/acciones de edición simuladas/gi, 'acciones de edición')
      .replace(/Registro de restablecimientos; no se envían mensajes\.?/gi, 'Registro de restablecimientos de acceso.')
      .replace(/Los permisos son una propuesta modificable para esta sesión\.?/gi, '')
      .replace(/Las modificaciones duran hasta recargar la página\.?/gi, '')
      .replace(/para presentación/gi, 'Vigencias y servicios contratados')
      .replace(/Simular exportación/gi, 'Exportar')
      .replace(/\bMarzo\s+\d{4}\b/gi, 'Periodo')
      .replace(/ventas\.total\s*→\s*\d+/gi, 'Campo de origen → Campo de destino')
      .replace(/\bCarlos\b/g, 'Usuario')
      .replace(/Acme Empresa/gi, 'Nombre de empresa')
      .replace(/Cliente Andino|Servicios Norte|Suministros Sur/g, 'Nombre de tercero')
      .replace(/Sistema contable|Banco principal|Archivo de ventas/g, 'Nombre de fuente')
      .replace(/Plan estándar/g, 'Nombre del plan')
      .replace(/Liquidez baja/g, 'Nombre de regla')
      .replace(/Cuenta de ventas/g, 'Nombre de regla')
      .replace(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/g, 'correo@empresa.com')
      .replace(/\b[\w.-]+\.(?:csv|pdf|xlsx|xls)\b/gi, 'Nombre de archivo')
      .replace(/\b(?:Factura|Boleta|Comprobante)\s+[A-Z]\d{3}-\d+\b/g, 'N.º de comprobante')
      .replace(/\b(?:Enero|Abril|Marzo|Febrero|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre)\s*[–-]\s*(?:marzo|junio|diciembre|septiembre)\s+\d{4}\b/gi, 'Periodo seleccionado')
      .replace(/\b\d{1,2}\s+(?:ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)(?:\s+\d{4})?\b/gi, 'Fecha')
      .replace(/\b(?:Mar|Feb|Abr|Ene|May|Jun|Jul|Ago|Sep|Oct|Nov|Dic)\s+\d{4}\b/g, 'Periodo')
      .replace(/S\/\s*\d[\d.,]*/g, 'Monto')
      .replace(/\b\d+(?:[.,]\d+)?\s*%/g, 'Porcentaje')
      .replace(/\b\d+(?:[.,]\d+)?\b/g, 'Cantidad')
      .replace(/resultados ilustrativos/gi, 'Resultados')
      .replace(/datos ilustrativos/gi, 'Datos')
      .replace(/valores ilustrativos/gi, 'Valores')
      .replace(/serie (?:mensual )?ilustrativa/gi, 'Serie mensual')
      .replace(/\bilustrativos?\b|\bilustrativas?\b/gi, '')
      .replace(/Moneda:\s*PEN/g, 'Moneda')
      .replace(/meta\s*[≥<>]\s*(?:Cantidad|Porcentaje)/gi, 'meta definida')
      .replace(/umbral Porcentaje/gi, 'umbral definido')
      .replace(/Liquidez < Cantidad/gi, 'Liquidez < Umbral')
      .replace(/Límite: Cantidad consultas/gi, 'Límite de consultas')
      .replace(/Cantidad eventos/gi, 'Cantidad de eventos')
      .replace(/Marzo Cantidad/gi, 'Periodo')
      .replace(/\b(?:Enero|Febrero|Marzo|Abril|Mayo|Junio|Julio|Agosto|Septiembre|Octubre|Noviembre|Diciembre)\s*[–-]\s*Periodo\b/gi, 'Periodo seleccionado')
      .replace(/ventas\.total\s*→\s*Cantidad/gi, 'Campo de origen → Campo de destino')
      .replace(/hasta Cantidad MB/gi, 'tamaño máximo indicado')
      .replace(/Avatar Cantidad/gi, 'Avatar')
      .replace(/(?:\b|^)(?:de ejemplo|del ejemplo|de muestra|datos ficticios|información ficticia|simulación|simulada|simulado|demostración|prototipo interactivo)(?:\b|$)/gi, '')
      .replace(/\b(?:en|durante) esta sesión\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/\s+([,.;:])/g, '$1');
    node.nodeValue = s;
  }
  document.querySelectorAll('select option').forEach(option => {
    if (option.textContent.trim() === 'Nombre de empresa') option.textContent = 'Empresa';
  });
  document.querySelectorAll('.dash-profile p').forEach(el => {
    el.textContent = el.textContent.replace('Nombre de empresa', 'Empresa');
  });
  document.querySelectorAll('.assistant-aside .context-row strong').forEach(el => {
    if (el.textContent.trim() === 'Nombre de empresa') el.textContent = 'Empresa';
  });
};
  if (name === '02_Acceso_recuperacion_de_cuenta') {
    document.querySelector('#recover-access')?.click();
  } else if (name !== '01_Acceso_inicio_de_sesion') {
    signIn(accounts[0]);
    state.page = routes[name] || 'dashboards';
    render();
    if (name === '14_Matriz_de_permisos') permissionMatrix();
    if (name === '14b_Permisos_por_recurso') resourceMatrix();
  }
  scrub();
  if (name.startsWith('14_') || name.startsWith('14b_')) {
    const style = document.createElement('style');
    style.textContent = '.app,#access-screen{display:none!important}.modal-backdrop{position:relative!important;inset:auto!important;display:block!important;min-height:100vh!important;padding:95px 32px 32px!important;background:#f5f8fa!important}.modal{width:min(1000px,95vw)!important;max-width:none!important;max-height:none!important;overflow:visible!important;margin:0 auto!important}.permission-wrap{max-height:none!important;overflow:visible!important}.permission-table{min-width:0!important}';
    document.head.appendChild(style);
  }
  const capture = document.createElement('script');
  capture.src = 'https://mcp.figma.com/mcp/html-to-design/capture.js';
  capture.async = true;
  document.head.appendChild(capture);
})();
