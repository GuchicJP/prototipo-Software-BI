"""Renderiza la guía de estilo actual como PNG y revisa su composición."""

from pathlib import Path

from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
SOURCE = HERE / "guia_estilo_actual.html"
OUT = HERE / "Guia_de_estilo_Nexo_Financiero_actual.png"
EDGE = next(
    (path for path in (
        Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
        Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
    ) if path.exists()),
    None,
)
if EDGE is None:
    raise FileNotFoundError("No se encontró Microsoft Edge")

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=str(EDGE), headless=True)
    page = browser.new_page(viewport={"width": 2400, "height": 1000}, device_scale_factor=1)
    page.goto(SOURCE.as_uri(), wait_until="networkidle")
    page.evaluate("document.fonts.ready")
    info = page.evaluate("""() => ({
      width: document.documentElement.scrollWidth,
      height: document.documentElement.scrollHeight,
      cards: document.querySelectorAll('.card').length,
      brokenImages: [...document.images].filter(i => !i.complete || !i.naturalWidth).map(i => i.src),
      overflow: [...document.querySelectorAll('body *')].filter(e => e.scrollWidth > e.clientWidth + 4 && getComputedStyle(e).overflowX !== 'hidden').slice(0,12).map(e => ({tag:e.tagName,cls:e.className,scroll:e.scrollWidth,client:e.clientWidth}))
    })""")
    if info["width"] > 2400 or info["brokenImages"] or info["overflow"]:
        raise AssertionError(info)
    page.screenshot(path=str(OUT), full_page=True, animations="disabled")
    print({"output": str(OUT), **info})
    browser.close()
