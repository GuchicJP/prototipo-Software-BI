"""Extrae geometría y texto editables de las vistas actuales para Figma.

Los PNG existentes se usan solo como referencia visual. Este archivo produce
rectángulos, texto y SVG individuales, no imágenes planas de las pantallas.
"""

import ast
import json
from pathlib import Path

from playwright.sync_api import sync_playwright


HERE = Path(__file__).resolve().parent
OUT = HERE / "Figma_Capas"
OUT.mkdir(exist_ok=True)
EDGE = next(path for path in (
    Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"),
    Path(r"C:\Program Files\Microsoft\Edge\Application\msedge.exe"),
) if path.exists())


def constant(name):
    tree = ast.parse((HERE / "generar_wireframes.py").read_text(encoding="utf-8"))
    for node in tree.body:
        if isinstance(node, ast.Assign) and any(
            isinstance(target, ast.Name) and target.id == name for target in node.targets
        ):
            return ast.literal_eval(node.value)
    raise KeyError(name)


SCREENS = constant("SCREENS")
SCRUB = constant("SCRUB_SCRIPT")

EXTRACT = r"""() => {
  const bounds = { width: 1600, height: Math.ceil(document.documentElement.scrollHeight) };
  const shapes = [], texts = [], svgs = [], targets = [], images = [];
  const color = value => {
    const m = (value || '').match(/rgba?\((\d+)[, ]+([\d.]+)[, ]+([\d.]+)(?:[, /]+([\d.]+))?\)/);
    if (!m) return null;
    const a = m[4] === undefined ? 1 : Number(m[4]);
    return a < .04 ? null : [Number(m[1]), Number(m[2]), Number(m[3]), a];
  };
  const box = r => ({x:Math.round(r.x*10)/10,y:Math.round((r.y+scrollY)*10)/10,w:Math.round(r.width*10)/10,h:Math.round(r.height*10)/10});
  const visible = (el, r, cs) => r.width > 1 && r.height > 1 && r.bottom > 0 && r.top < bounds.height && r.right > 0 && r.left < 1600 && cs.display !== 'none' && cs.visibility === 'visible' && Number(cs.opacity) > .02;
  const all = [...document.body.querySelectorAll('*')];
  for (const el of all) {
    if ((el.closest('svg') && el.tagName!=='svg') || ['SCRIPT','STYLE','NOSCRIPT'].includes(el.tagName)) continue;
    const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    if (!visible(el,r,cs)) continue;
    const b = box(r);
    if (el.tagName==='IMG' && b.w>8 && b.h>8) images.push({...b,src:el.getAttribute('src')||'',name:el.getAttribute('alt')||'Imagen'});
    let bg = color(cs.backgroundColor);
    if (!bg && cs.backgroundImage.includes('conic-gradient')) {
      const match=cs.backgroundImage.match(/rgb\((\d+)[, ]+([\d.]+)[, ]+([\d.]+)\)/);
      if(match) bg=[Number(match[1]),Number(match[2]),Number(match[3]),1];
    }
    const border = Number.parseFloat(cs.borderTopWidth) > 0 ? color(cs.borderTopColor) : null;
    const depth = [...(function*(node){while(node&&node!==document.body){yield node;node=node.parentElement}})(el)].length;
    if ((bg || border) && b.w > 2 && b.h > 2 && b.w <= 1600 && b.h <= 2400) {
      shapes.push({ ...b, bg, border, sw:border?Math.min(3,Number.parseFloat(cs.borderTopWidth)):0,
        radius:Number.parseFloat(cs.borderTopLeftRadius)||0,
        name: (el.getAttribute('aria-label')||el.textContent||el.className||el.tagName).toString().trim().replace(/\s+/g,' ').slice(0,65),depth });
    }
    if (el.matches('a,button,[data-action],[data-page],input[type=submit]') && b.w>8 && b.h>8) {
      const label=(el.getAttribute('aria-label')||el.innerText||el.getAttribute('title')||'').trim().replace(/\s+/g,' ').slice(0,70);
      targets.push({...b,label,action:el.getAttribute('data-action')||'',page:el.getAttribute('data-page')||'',href:el.getAttribute('href')||''});
    }
    if (el.tagName.toLowerCase()==='svg' && b.w>30 && b.h>30 && b.w<1100 && b.h<800) {
      const svg=el.outerHTML;
      if(svg.length<18000) svgs.push({...b,svg,name:(el.getAttribute('aria-label')||'Gráfico vectorial').slice(0,60)});
    }
    const tree=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    while(tree.nextNode()) {
      const node=tree.currentNode;
      if(node.parentElement!==el) continue;
      const value=node.textContent.replace(/\s+/g,' ').trim();
      if(!value || value.length>250) continue;
      const range=document.createRange();range.selectNodeContents(node);
      const tr=range.getBoundingClientRect();
      if(!visible(el,tr,cs))continue;
      const tb=box(tr);
      texts.push({...tb,text:value,color:color(cs.color)||[24,44,58,1],size:Math.max(8,Math.min(48,Number.parseFloat(cs.fontSize)||14)),weight:Number.parseInt(cs.fontWeight)||400,
        family:cs.fontFamily.includes('Manrope')?'Manrope':cs.fontFamily.includes('DM Sans')?'DM Sans':'Inter',
        align:cs.textAlign==='center'?'CENTER':cs.textAlign==='right'?'RIGHT':'LEFT',name:value.slice(0,65)});
    }
    if (el.matches('input,textarea,select') && b.w>30 && b.h>10) {
      let value=el.tagName==='SELECT' ? el.options[el.selectedIndex]?.textContent : (el.value||el.placeholder);
      value=(value||'').replace(/\s+/g,' ').trim();
      if(value) texts.push({x:b.x+12,y:b.y+Math.max(5,(b.h-18)/2),w:b.w-24,h:20,text:value.slice(0,100),color:color(cs.color)||[75,100,112,1],size:Math.max(10,Math.min(20,Number.parseFloat(cs.fontSize)||13)),weight:400,family:'DM Sans',align:'LEFT',name:value.slice(0,65)});
    }
  }
  shapes.sort((a,b)=>a.depth-b.depth);
  return {bounds,shapes:shapes.slice(0,650),texts:texts.slice(0,500),svgs:svgs.slice(0,55),images:images.slice(0,40),targets:targets.slice(0,130)};
}"""


def save(page, name):
    data = page.evaluate(EXTRACT)
    (OUT / (name + ".json")).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(name, {key: len(data[key]) for key in ("shapes", "texts", "svgs", "targets")}, "bytes", (OUT / (name + ".json")).stat().st_size)


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=str(EDGE), headless=True, args=["--allow-file-access-from-files"])
    page = browser.new_page(viewport={"width": 1600, "height": 980}, device_scale_factor=1)
    page.goto((HERE / "index.html").as_uri(), wait_until="load")
    page.evaluate(SCRUB)
    save(page, "01_Acceso_inicio_de_sesion")
    page.locator("#recover-access").click()
    page.evaluate(SCRUB)
    save(page, "02_Acceso_recuperacion_de_cuenta")
    page.locator(".back-login").click()
    page.locator("#access-username").fill("admin")
    page.locator("#demo-password").fill("admin123")
    page.locator("#demo-login button[type=submit]").click()
    page.locator(".app").wait_for(state="visible")
    for route, filename, _ in SCREENS:
        page.evaluate("id => {state.page=id;render();window.scrollTo(0,0)}", route)
        page.wait_for_timeout(80)
        page.evaluate(SCRUB)
        save(page, filename.removesuffix(".png"))
    page.evaluate("() => {state.page='usuarios';render();permissionMatrix()}")
    page.add_style_tag(content=".app,#access-screen{display:none!important}.modal-backdrop{position:relative!important;inset:auto!important;display:block!important;min-height:100vh!important;padding:95px 32px 32px!important;background:#f5f8fa!important}.modal{width:min(1000px,95vw)!important;max-width:none!important;max-height:none!important;overflow:visible!important;margin:0 auto!important}.permission-wrap{max-height:none!important;overflow:visible!important}.permission-table{min-width:0!important}")
    page.evaluate(SCRUB)
    save(page, "14_Matriz_de_permisos")
    page.evaluate("() => {closeModal();resourceMatrix()}")
    page.evaluate(SCRUB)
    save(page, "14b_Permisos_por_recurso")
    browser.close()
