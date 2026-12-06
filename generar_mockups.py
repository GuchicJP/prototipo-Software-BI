"""Exporta las 21 pantallas actuales como mockups PNG a todo color.

Usa la interfaz renderizada del prototipo y sustituye los datos de prueba por
marcadores genéricos. Las pantallas y la limpieza de texto se comparten con
el generador de wireframes para que ambos juegos permanezcan alineados.
"""

import ast
from pathlib import Path
import os
import re
import time

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
SITE = HERE / "index.html"
OUT = HERE / "Mockups_PNG"
OUT.mkdir(exist_ok=True)


def wireframe_constant(name):
    tree = ast.parse((HERE / "generar_wireframes.py").read_text(encoding="utf-8"))
    for node in tree.body:
        if isinstance(node, ast.Assign) and any(
            isinstance(target, ast.Name) and target.id == name for target in node.targets
        ):
            return ast.literal_eval(node.value)
    raise KeyError(name)


SCREENS = wireframe_constant("SCREENS")
SCRUB_SCRIPT = wireframe_constant("SCRUB_SCRIPT")
EDGE = next((path for path in [
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
] if path.exists()), None)
if EDGE is None:
    raise FileNotFoundError("No se encontró Microsoft Edge.")

MOCK_STYLE = r"""
.footer span { display: none !important; }
.wf-value {
  display: inline-block !important;
  min-width: 92px !important;
  padding: 3px 10px !important;
  border: 1px solid #a8d6df !important;
  border-radius: 7px !important;
  background: #e9f6f7 !important;
  color: #17647a !important;
  font-size: 13px !important;
  line-height: 1.4 !important;
  text-align: center !important;
}
.donut .wf-donut-value { font-size: 13px !important; white-space: nowrap !important; }
.reference-chart svg text, .reference-line-chart svg text,
.dash-chart svg text, .reports-chart-panel svg text,
.kpi-chart-panel svg text, .builder-widgets svg text {
  visibility: hidden !important;
}
"""

MODAL_STYLE = r"""
.app, #access-screen { display: none !important; }
.modal-backdrop {
  position: relative !important; inset: auto !important;
  display: block !important; min-height: 100vh !important;
  padding: 95px 32px 32px !important; background: #f5f8fa !important;
}
.modal { width: min(1000px, 95vw) !important; max-width: none !important;
  max-height: none !important; overflow: visible !important;
  margin: 0 auto !important; }
.permission-wrap { max-height: none !important; overflow: visible !important; }
.permission-table { min-width: 0 !important; }
"""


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


def audit_content(page, filename):
    visible = page.locator("body").inner_text()
    residual = [line.strip() for line in visible.splitlines()
                if re.search(r"\d|\bilustrativ|\bsimul|\bfictici|\bdemostrativ|\bprototipo|\bejemplo|\bdemo\b", line, re.I)]
    if residual:
        raise AssertionError(f"{filename}: datos de prueba visibles: {residual[:12]}")


def capture():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=str(EDGE), headless=True,
            args=["--allow-file-access-from-files"],
        )
        page = browser.new_page(viewport={"width": 1600, "height": 980}, device_scale_factor=1)
        page.goto(SITE.as_uri(), wait_until="load")
        page.add_style_tag(content=MOCK_STYLE)
        page.locator("#access-screen").wait_for(state="visible")
        page.evaluate(SCRUB_SCRIPT)
        audit_content(page, "01_Acceso_inicio_de_sesion.png")
        save_png(page, "01_Acceso_inicio_de_sesion.png")
        page.locator("#recover-access").click()
        page.evaluate(SCRUB_SCRIPT)
        audit_content(page, "02_Acceso_recuperacion_de_cuenta.png")
        save_png(page, "02_Acceso_recuperacion_de_cuenta.png")
        page.locator(".back-login").click()
        page.locator("#access-username").fill("admin")
        page.locator("#demo-password").fill("admin123")
        page.locator("#demo-login button[type=submit]").click()
        page.locator(".app").wait_for(state="visible")

        for route, filename, expected in SCREENS:
            page.evaluate("id => {state.page = id; render(); window.scrollTo(0, 0)}", route)
            page.wait_for_timeout(120)
            headings = page.locator("#view h1, #view h2, #view h3").all_inner_texts()
            missing = [text for text in expected if not any(text in heading for heading in headings)]
            if missing:
                raise AssertionError(f"{route}: faltan secciones: {missing}")
            page.evaluate(SCRUB_SCRIPT)
            audit_content(page, filename)
            save_png(page, filename)

        page.evaluate("() => {state.page = 'usuarios'; render(); permissionMatrix()}")
        page.add_style_tag(content=MODAL_STYLE)
        page.evaluate(SCRUB_SCRIPT)
        audit_content(page, "14_Matriz_de_permisos.png")
        save_png(page, "14_Matriz_de_permisos.png")
        page.evaluate("() => {closeModal(); resourceMatrix()}")
        page.evaluate(SCRUB_SCRIPT)
        audit_content(page, "14b_Permisos_por_recurso.png")
        save_png(page, "14b_Permisos_por_recurso.png")
        browser.close()


if __name__ == "__main__":
    capture()
    print(f"Se generaron {len(list(OUT.glob('*.png')))} mockups PNG en {OUT}.")
