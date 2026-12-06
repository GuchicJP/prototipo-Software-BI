"""Compone tres imágenes publicitarias PNG con los mockups vigentes."""

from pathlib import Path

from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
OUT = HERE / "Publicidad_PNG"
OUT.mkdir(exist_ok=True)
PREVIEW = HERE / "publicidad_preview.html"
EDGE = next((path for path in [
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
] if path.exists()), None)
if EDGE is None:
    raise FileNotFoundError("No se encontró Microsoft Edge.")

for name in (
    "03_Resumen_financiero.png", "04_Dashboards.png",
    "06_Contabilidad.png", "13_Usuarios_y_roles.png",
    "14b_Permisos_por_recurso.png",
):
    if not (HERE / "Mockups_PNG" / name).exists():
        raise FileNotFoundError(f"Falta el mockup {name}")

HTML = r"""<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Publicidad · Nexo Financiero</title>
<style>
*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#183746}
body{font-family:'Segoe UI',Arial,sans-serif}.ad{position:relative;width:1920px;height:1200px;
 overflow:hidden;background:#fff}.board{position:absolute;inset:32px;border-radius:38px;overflow:hidden}
.brand{position:absolute;z-index:5;display:flex;align-items:center;gap:12px;left:108px;top:90px}
.brand img{width:200px;height:auto;display:block}.eyebrow{font-weight:800;letter-spacing:.18em;
 font-size:16px;color:#248c91;text-transform:uppercase}.headline{font-weight:800;letter-spacing:-.055em;
 line-height:1.08;margin:0;color:#17394a}.copy{font-size:26px;line-height:1.48;color:#526b75;margin:0}
.pill-row{display:flex;gap:12px;flex-wrap:wrap}.pill{border:1px solid #bdd5d9;
 padding:13px 20px;border-radius:50px;background:#ffffffab;color:#25566a;font-size:18px;font-weight:650}
.laptop{position:absolute;z-index:3;filter:drop-shadow(0 36px 27px #1f3c4b2f);transform-style:preserve-3d}
.lid{position:relative;background:linear-gradient(145deg,#2c3942,#111b23);
 border:3px solid #6e7b81;border-radius:23px 23px 8px 8px;padding:18px 18px 23px;
 box-shadow:inset 0 0 0 2px #0b1419,0 7px 15px #0003}
.lid:before{content:'';position:absolute;top:8px;left:50%;width:6px;height:6px;
 margin-left:-3px;background:#82949d;border-radius:50%}.screen{height:var(--screen-h);
 overflow:hidden;background:#fff;border:1px solid #050a0d}.screen img{display:block;width:100%;height:auto}
.base{position:relative;width:calc(100% + 82px);height:31px;margin-left:-41px;
 background:linear-gradient(#cbd4d7,#818e96 54%,#d8e0e2 62%,#a6b1b6);
 clip-path:polygon(4% 0,96% 0,100% 70%,97% 100%,3% 100%,0 70%);
 border-radius:0 0 18px 18px}.base:before{content:'';position:absolute;left:38%;top:0;
 width:24%;height:8px;background:#a6b4ba;border-radius:0 0 12px 12px}
.base:after{content:'';position:absolute;left:14%;right:14%;bottom:1px;height:3px;
 background:#56646b44;border-radius:50%}
.ad1 .board{background:radial-gradient(circle at 77% 30%,#dfebed 0,#eff5f5 41%,transparent 64%),
 linear-gradient(135deg,#f7faf9,#ecf3f3)}
.ad1 .halo{position:absolute;width:1000px;height:1000px;border-radius:50%;
 border:70px solid #d9e9e9;right:-180px;top:100px;opacity:.45}
.ad1 .copy-block{position:absolute;z-index:4;top:264px;left:108px;width:600px}
.ad1 .headline{font-size:78px;margin:20px 0 33px}.ad1 .copy{max-width:575px}
.ad1 .pill-row{margin-top:55px;max-width:630px}.ad1 .laptop{width:955px;right:113px;top:290px;--screen-h:574px;
 transform:perspective(1800px) rotateY(-8deg) rotateX(3deg)}
.ad1 .feature-card{position:absolute;right:100px;top:147px;z-index:4;width:315px;
 border-radius:22px;background:#fff;padding:26px 28px;box-shadow:0 20px 55px #41606d24}
.feature-card .tag{font-size:13px;font-weight:800;letter-spacing:.13em;color:#309a9a}
.feature-card strong{display:block;font-size:23px;margin:9px 0 6px;line-height:1.25}
.feature-card small{font-size:16px;color:#66818a}.ad1 .bottom-label{position:absolute;left:108px;bottom:100px;
 font-size:17px;color:#637d84;letter-spacing:.04em}
.ad2 .board{background:radial-gradient(circle at 51% 86%,#fff 0,#eef2f5 37%,transparent 67%),
 linear-gradient(140deg,#e7eef3,#f5f7f8)}
.ad2 .big-ring{position:absolute;border:70px solid #d6e1e9;border-radius:50%;
 width:1050px;height:1050px;right:-160px;bottom:-390px;opacity:.63}
.ad2 .intro{position:absolute;z-index:5;left:108px;top:240px;width:1150px}
.ad2 .headline{font-size:73px;margin:17px 0 22px}.ad2 .copy{max-width:880px}
.ad2 .laptop.left{width:870px;left:145px;top:505px;--screen-h:513px;
 transform:perspective(1700px) rotateY(12deg) rotateZ(-5deg) scale(.96)}
.ad2 .laptop.right{width:870px;right:137px;top:445px;--screen-h:513px;
 transform:perspective(1700px) rotateY(-12deg) rotateZ(5deg) scale(.96)}
.ad2 .mini-label{position:absolute;z-index:6;top:353px;font-size:18px;
 letter-spacing:.12em;font-weight:800;color:#477489}.ad2 .mini-label.a{left:222px}
.ad2 .mini-label.b{right:242px}
.ad3 .board{background:radial-gradient(circle at 15% 90%,#e4dff1,transparent 43%),
 linear-gradient(135deg,#f2f0f7,#e8edf3)}
.ad3 .orbit{position:absolute;width:900px;height:900px;border:78px solid #d9d3ea;
 border-radius:50%;left:-260px;bottom:-400px;opacity:.46}
.ad3 .intro{position:absolute;z-index:5;top:215px;left:108px;width:800px}
.ad3 .headline{font-size:74px;margin:20px 0 28px}.ad3 .copy{width:690px}
.ad3 .laptop{width:990px;right:105px;top:395px;--screen-h:580px;
 transform:perspective(1700px) rotateY(-10deg) rotateX(2deg)}
.ad3 .permission-card{position:absolute;z-index:6;left:170px;top:655px;width:690px;height:395px;
 border:1px solid #c7d2d8;border-radius:22px;background:white;overflow:hidden;
 box-shadow:0 35px 80px #45526d38;transform:rotate(-4deg)}
.permission-card .browser-bar{height:46px;border-bottom:1px solid #e0e7e9;background:#f9fbfc;
 display:flex;align-items:center;gap:9px;padding:0 18px}
.permission-card .dot{width:11px;height:11px;background:#c8d8dd;border-radius:50%}
.permission-card .browser-title{margin-left:17px;font-size:13px;color:#5d7580;font-weight:650}
.permission-card .crop{position:relative;height:349px;overflow:hidden;background:#fff}
.permission-card .crop img{position:absolute;width:1040px;height:auto;left:-195px;top:-37px}
.ad3 .corner-caption{position:absolute;right:108px;top:137px;font-size:17px;
 color:#667380;letter-spacing:.03em}
</style></head><body>

<section class="ad ad1" id="ad1"><div class="board"><div class="halo"></div>
  <div class="brand"><img src="assets/nexo-financiero-logo.svg" alt="Nexo Financiero"></div>
  <div class="copy-block"><div class="eyebrow">Plataforma de análisis financiero</div>
    <h1 class="headline">Tu panorama financiero, claro.</h1>
    <p class="copy">Indicadores, tendencias y tableros reunidos en una sola vista.</p>
    <div class="pill-row"><span class="pill">Resumen financiero</span>
      <span class="pill">Indicadores</span><span class="pill">Tendencias</span></div></div>
  <div class="feature-card"><span class="tag">NEXO FINANCIERO</span>
    <strong>Información en contexto</strong><small>De la vista general al detalle.</small></div>
  <div class="laptop"><div class="lid"><div class="screen"><img src="Mockups_PNG/03_Resumen_financiero.png" alt="Resumen financiero"></div></div><div class="base"></div></div>
  <div class="bottom-label">INFORMACIÓN CLARA PARA MEJORES DECISIONES</div>
</div></section>

<section class="ad ad2" id="ad2"><div class="board"><div class="big-ring"></div>
  <div class="brand"><img src="assets/nexo-financiero-logo.svg" alt="Nexo Financiero"></div>
  <div class="intro"><div class="eyebrow">Dashboard + control contable</div>
    <h1 class="headline">Cada decisión, con contexto.</h1>
    <p class="copy">Explora los resultados y consulta cuentas, comprobantes e impuestos desde el mismo espacio.</p></div>
  <div class="laptop left"><div class="lid"><div class="screen"><img src="Mockups_PNG/04_Dashboards.png" alt="Dashboards"></div></div><div class="base"></div></div>
  <div class="laptop right"><div class="lid"><div class="screen"><img src="Mockups_PNG/06_Contabilidad.png" alt="Contabilidad"></div></div><div class="base"></div></div>
</div></section>

<section class="ad ad3" id="ad3"><div class="board"><div class="orbit"></div>
  <div class="brand"><img src="assets/nexo-financiero-logo.svg" alt="Nexo Financiero"></div>
  <div class="intro"><div class="eyebrow">Usuarios y permisos</div>
    <h1 class="headline">Cada rol ve lo que necesita.</h1>
    <p class="copy">Organiza equipos y define el acceso a tableros e indicadores por perfil.</p></div>
  <div class="laptop"><div class="lid"><div class="screen"><img src="Mockups_PNG/13_Usuarios_y_roles.png" alt="Usuarios y permisos"></div></div><div class="base"></div></div>
  <div class="permission-card"><div class="browser-bar"><i class="dot"></i><i class="dot"></i><i class="dot"></i><span class="browser-title">Permisos por recurso</span></div>
    <div class="crop"><img src="Mockups_PNG/14b_Permisos_por_recurso.png" alt="Permisos por recurso"></div></div>
  <div class="corner-caption">PERFILES · RECURSOS · ACCESOS</div>
</div></section>
</body></html>"""

PREVIEW.write_text(HTML, encoding="utf-8")
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=str(EDGE), headless=True,
                                         args=["--allow-file-access-from-files"])
    page = browser.new_page(viewport={"width": 1920, "height": 1200}, device_scale_factor=1)
    page.goto(PREVIEW.as_uri(), wait_until="load")
    page.evaluate("Promise.all([...document.images].map(img => img.decode()))")
    for element, name in (
        ("#ad1", "01_Panorama_financiero.png"),
        ("#ad2", "02_Dashboard_y_contabilidad.png"),
        ("#ad3", "03_Usuarios_y_permisos.png"),
    ):
        if element == "#ad3":
            render_probe = OUT / "_render_permission_card.png"
            page.locator(".permission-card").screenshot(path=str(render_probe))
            render_probe.unlink()
        page.locator(element).screenshot(path=str(OUT / name), animations="disabled")
    browser.close()

print(f"Se generaron 3 diseños PNG en {OUT}.")
