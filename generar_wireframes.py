"""Captura la interfaz vigente como wireframes PNG monocromáticos.

Requiere Playwright para Python y Microsoft Edge instalado. Conserva la
distribución y los rótulos de la página actual; sustituye los datos de prueba.
"""

from pathlib import Path
import json
import os
import re
import time

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
SITE = HERE / "index.html"
OUT = HERE / "Wireframes_PNG"
OUT.mkdir(exist_ok=True)
EDGE_PATHS = [
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
]
EDGE = next((path for path in EDGE_PATHS if path.exists()), None)
if EDGE is None:
    raise FileNotFoundError("No se encontró Microsoft Edge para capturar el prototipo.")

STYLE = r"""
html { filter: grayscale(1) !important; }
*, *::before, *::after {
  box-shadow: none !important;
  text-shadow: none !important;
  border-radius: 0 !important;
}
body, #view, .main, .content, .summary-layout, .reference-summary,
.module-layout-body, .dash-workspace { background: #fff !important; }
.sidebar, .summary-assistant, .reference-bubble, .dash-stat, .metric,
.kpi-visual-card, .reports-tile, .access-story, .access-notice,
.dash-profile { background: #ddd !important; color: #222 !important; }
.sidebar button, .sidebar svg, .sidebar .ico, .dash-stat *,
.kpi-visual-card *, .reports-tile *, .dash-profile *, .access-story * {
  color: #222 !important;
  stroke: #222 !important;
}
body[data-theme] #view .dash-stat:nth-child(n) { --dash-ink: #222 !important; }
body[data-theme] #view .dash-stat:nth-child(n) *,
body[data-theme] #view .metrics .metric:nth-child(n) *,
body[data-theme] #view .kpi-visual-card *,
body[data-theme] #view .reports-tile *,
body[data-theme] #view .dash-profile * { color: #222 !important; }
.sidebar button.active { background: #aaa !important; }
.topbar, .summary-intro, .reference-toolbar, .module-layout-intro,
.page-header, .dash-welcome { background: #fff !important; }
.reference-cell, .reference-extra, .summary-assistant, .dash-panel,
.dash-side, .panel, .metric, .kpi-visual-card, .reports-tile,
.reports-chart-panel, .kpi-chart-panel, .list-card, .dash-stat,
.user-directory-row, .access-form-wrap, .builder-work, .builder-controls,
.profile-summary, .profile-sections section, .dash-board-row {
  border: 2px solid #333 !important;
}
.reference-cell, .reference-extra, .dash-panel, .panel,
.reports-chart-panel, .kpi-chart-panel, .list-card, .builder-work,
.builder-controls, .profile-sections section { background: #fff !important; }
.reference-bubble { border: 2px solid #333 !important; outline: 1px solid #333 !important; }
body[data-theme] #view .panel,
body[data-theme] #view .module-layout-body .panel,
body[data-theme] #view .module-layout-body .user-directory.panel,
body[data-theme] #view .list-card,
body[data-theme] #view .module-layout-body .list-card,
body[data-theme] #view .builder-work {
  padding: 20px !important;
}
.access-form-wrap { width: min(100%, 480px) !important; padding: 24px !important; }
.btn, .filter, .input, .home-board, .reference-indicator, .user-directory-columns,
.user-directory-row, table, th, td { border-color: #555 !important; }
.btn.primary, .access-submit { background: #222 !important; color: #fff !important; border-color: #222 !important; }
.reference-chart, .reference-line-chart, .reference-donut .donut-wrap,
.dash-chart, .reports-chart-panel > div, .kpi-chart-body,
.builder-widgets .viz-card > svg, .builder-widgets .viz-card > .donut-wrap {
  position: relative !important;
  background:
    linear-gradient(to bottom right, transparent calc(50% - 1px), #555 50%, transparent calc(50% + 1px)),
    linear-gradient(to top right, transparent calc(50% - 1px), #555 50%, transparent calc(50% + 1px)),
    #fff !important;
  border: 2px solid #333 !important;
  min-height: 185px !important;
}
.reference-chart svg, .reference-line-chart svg, .reference-donut .donut-wrap > *,
.dash-chart svg, .reports-chart-panel svg, .kpi-chart-body svg,
.builder-widgets .viz-card > svg > *, .builder-widgets .viz-card > .donut-wrap > * {
  visibility: hidden !important;
}
.reference-chart::after, .reference-line-chart::after,
.reference-donut .donut-wrap::after, .dash-chart::after,
.reports-chart-panel > div::after, .kpi-chart-body::after,
.builder-widgets .viz-card > svg::after,
.builder-widgets .viz-card > .donut-wrap::after {
  content: 'GRÁFICO';
  position: absolute;
  top: 50%; left: 50%; transform: translate(-50%, -50%);
  padding: 6px 12px; background: #fff; border: 1px solid #333;
  color: #222; font: 700 12px Arial, sans-serif; white-space: nowrap;
}
.builder-widgets .viz-card > svg { display: block !important; width: 100% !important; height: 190px !important; }
.builder-widgets .viz-card > .donut-wrap { min-height: 200px !important; }
.wf-value {
  display: inline-block !important; min-width: 92px !important;
  padding: 3px 9px !important; background: #e3e3e3 !important;
  border: 1px solid #777 !important; color: #222 !important;
  font-size: 13px !important; text-align: center !important;
}
.demo-tag, .summary-disclaimer, .dash-side-note, .access-notice,
.footer span, .access-story > small, .access-subrow > span,
.builder-controls .note {
  visibility: hidden !important;
}
#floating-assistant { display: none !important; }
"""

SCRUB_SCRIPT = r"""() => {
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
  if (accessFooter) accessFooter.textContent = 'Nexo Financiero';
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
}"""

MODAL_STYLE = r"""
.app, #access-screen { display: none !important; }
.modal-backdrop {
  position: relative !important; inset: auto !important;
  display: block !important; min-height: 100vh !important;
  padding: 32px !important; background: #fff !important;
}
.modal { width: min(1330px, 100%) !important; max-width: none !important;
  max-height: none !important; overflow: visible !important;
  margin: 0 auto !important; border: 2px solid #333 !important;
  background: #fff !important; }
.permission-wrap { max-height: none !important; overflow: visible !important; }
.permission-table { min-width: 0 !important; }
"""

SCREENS = [
    ("resumen", "03_Resumen_financiero.png", ["Evolución financiera", "Distribución por categoría", "Indicadores principales", "Indicadores a detalle", "Tendencia del periodo", "Dashboards disponibles"]),
    ("dashboards", "04_Dashboards.png", ["Evolución financiera", "Dashboards disponibles", "Indicadores destacados"]),
    ("constructor", "05_Constructor_visual.png", ["Configura tu gráfico", "Vista previa"]),
    ("contabilidad", "06_Contabilidad.png", ["Comprobantes", "Observaciones de cierre"]),
    ("tareas", "07_Tareas_pendientes.png", ["Bandeja de tareas"]),
    ("conciliacion", "08_Conciliacion_bancaria.png", ["Movimientos por conciliar"]),
    ("kpis", "09_KPI_y_alertas.png", ["Catálogo de indicadores", "Alertas financieras"]),
    ("integraciones", "10_Integraciones_y_datos.png", ["Fuentes conectadas", "Flujo de responsabilidad", "Lotes financieros", "Reglas de mapeo"]),
    ("reportes", "11_Reportes.png", ["Ejecutivo", "Contable", "Datos filtrados"]),
    ("asistente", "12_Asistente_financiero.png", ["Conversación financiera", "Contexto de consulta"]),
    ("usuarios", "13_Usuarios_y_roles.png", ["Directorio de usuarios", "Recuperación de cuentas"]),
    ("configuracion", "15_Configuracion.png", ["Parámetros financieros", "Registro de auditoría", "Servicios de asistencia"]),
    ("automatizaciones", "16_Automatizaciones.png", ["Reglas configuradas"]),
    ("planes", "17_Planes_y_servicios.png", ["Planes comerciales"]),
    ("aceptacion", "18_Aceptacion_del_analisis.png", ["Evidencia de revisión", "Configuraciones financieras por revisar"]),
    ("auditoria", "19_Auditoria.png", ["Actividad del sistema"]),
    ("perfil", "20_Mi_perfil.png", ["Datos personales", "Imagen de perfil", "Preferencias del resumen", "Acceso de la cuenta"]),
]


def save_png(page, filename):
    target = OUT / filename
    temporary = OUT / (filename + ".writing.png")
    page.screenshot(path=str(temporary), full_page=True, animations="disabled")
    for attempt in range(12):
        try:
            os.replace(temporary, target)
            return
        except OSError:
            if attempt == 11:
                raise
            time.sleep(.25)


def audit_text(page, filename):
    visible_text = page.locator("body").inner_text()
    suspicious = [line.strip() for line in visible_text.splitlines()
                  if re.search(r"\d|\bilustrativ|\bsimul|\bfictici|\bdemostrativ|\bprototipo|\bejemplo|\bdemo\b|\b(?:de|del|para|son)\s*\.", line, re.I)]
    if suspicious:
        raise AssertionError(f"{filename}: posibles datos residuales: {suspicious[:12]}")


def audit_spacing(page, filename):
    issues = page.evaluate("""() => {
      const out = [];
      const root = document.querySelector('.modal-backdrop:not([hidden])') ||
        document.querySelector('#access-screen:not([hidden])') ||
        document.querySelector('#view') || document.body;
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode, value = node.nodeValue.trim();
        if (!value || !node.parentElement ||
            node.parentElement.closest('details:not([open]) .user-row-details')) continue;
        const range = document.createRange(); range.selectNodeContents(node);
        const rect = range.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) continue;
        for (let el = node.parentElement, level = 0; el && level < 7; el = el.parentElement, level++) {
          const style = getComputedStyle(el);
          if (style.display === 'none' || style.visibility === 'hidden') break;
          const border = ['Left','Right','Top','Bottom'].map(side =>
            parseFloat(style['border' + side + 'Width']) || 0);
          if (Math.max(...border) < 1.5) continue;
          if (!el.matches('.panel,.list-card,.builder-work,.reference-cell,.reference-extra,.dash-panel,.dash-side,.dash-stat,.metric,.kpi-visual-card,.reports-tile,.user-directory-row,.modal,.access-form-wrap')) continue;
          const box = el.getBoundingClientRect();
          if (box.width < rect.width - 1 || box.height < rect.height - 1) continue;
          const left = rect.left - box.left, right = box.right - rect.right;
          const top = rect.top - box.top, bottom = box.bottom - rect.bottom;
          const min = Math.min(left, right, top, bottom);
          if (min < 10) out.push({text:value.slice(0,48),parent:el.className?.toString().slice(0,50),gap:Math.round(min),edge:[left,right,top,bottom].indexOf(min)});
          break;
        }
      }
      return out;
    }""")
    if issues:
        raise AssertionError(f"{filename}: espacios <10 px: {json.dumps(issues[:18], ensure_ascii=True)}")


def login(page):
    page.locator("#access-username").fill("admin")
    page.locator("#demo-password").fill("admin123")
    page.locator("#demo-login button[type=submit]").click()
    page.locator(".app").wait_for(state="visible")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        executable_path=str(EDGE), headless=True,
        args=["--allow-file-access-from-files"],
    )
    page = browser.new_page(viewport={"width": 1600, "height": 980}, device_scale_factor=1)
    page.goto(SITE.as_uri(), wait_until="load")
    page.add_style_tag(content=STYLE)
    page.locator("#access-screen").wait_for(state="visible")
    page.evaluate(SCRUB_SCRIPT)
    audit_text(page, "01_Acceso_inicio_de_sesion.png")
    audit_spacing(page, "01_Acceso_inicio_de_sesion.png")
    save_png(page, "01_Acceso_inicio_de_sesion.png")
    page.locator("#recover-access").click()
    page.evaluate(SCRUB_SCRIPT)
    audit_text(page, "02_Acceso_recuperacion_de_cuenta.png")
    audit_spacing(page, "02_Acceso_recuperacion_de_cuenta.png")
    save_png(page, "02_Acceso_recuperacion_de_cuenta.png")
    page.locator(".back-login").click()
    login(page)

    for route, filename, expected in SCREENS:
        page.evaluate("id => {state.page = id; render(); window.scrollTo(0, 0)}", route)
        page.wait_for_timeout(120)
        headings = page.locator("#view h1, #view h2, #view h3").all_inner_texts()
        for text in expected:
            if not any(text in heading for heading in headings):
                raise AssertionError(f"{route}: falta {text!r} en la página actual")
        if route == "resumen":
            for obsolete in ("Evolución del flujo neto", "Gastos por categoría"):
                if any(obsolete in heading for heading in headings):
                    raise AssertionError(f"Resumen contiene sección antigua: {obsolete}")
        page.evaluate(SCRUB_SCRIPT)
        audit_text(page, filename)
        audit_spacing(page, filename)
        save_png(page, filename)

    page.evaluate("() => {state.page = 'usuarios'; render(); permissionMatrix()}")
    page.add_style_tag(content=MODAL_STYLE)
    page.evaluate(SCRUB_SCRIPT)
    audit_text(page, "14_Matriz_de_permisos.png")
    audit_spacing(page, "14_Matriz_de_permisos.png")
    save_png(page, "14_Matriz_de_permisos.png")
    page.evaluate("() => {closeModal(); resourceMatrix()}")
    page.evaluate(SCRUB_SCRIPT)
    audit_text(page, "14b_Permisos_por_recurso.png")
    audit_spacing(page, "14b_Permisos_por_recurso.png")
    save_png(page, "14b_Permisos_por_recurso.png")
    browser.close()

print(f"Se generaron {len(list(OUT.glob('*.png')))} PNG desde {SITE}.")
