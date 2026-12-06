"""Compara la geometría de los mockups con la interfaz actual renderizada."""

from playwright.sync_api import sync_playwright

from generar_mockups import EDGE, MOCK_STYLE, MODAL_STYLE, SCREENS, SCRUB_SCRIPT, SITE

SELECTOR = "#view section,#view article,#view aside,#view table,#view form,#view .panel,#view .reference-cell,#view .reference-extra,#view .dash-panel,#view .dash-side,#view .dash-stat,#view .metric,#view .viz-card,#view .list-card,#view .builder-work"
BOXES = """selector => Array.from(document.querySelectorAll('#view *')).map((el, i) => {
  if (!el.matches(selector)) return null;
  const r = el.getBoundingClientRect(), s = getComputedStyle(el);
  if (s.display === 'none' || s.visibility === 'hidden' || r.width < 1 || r.height < 1) return null;
  return {i, tag:el.tagName.toLowerCase(), cls:String(el.className).slice(0,50),
    text:(el.innerText||'').trim().slice(0,40), x:r.x, y:r.y, w:r.width, h:r.height};
}).filter(Boolean)"""


def login(page):
    page.goto(SITE.as_uri(), wait_until="load")
    page.locator("#access-username").fill("admin")
    page.locator("#demo-password").fill("admin123")
    page.locator("#demo-login button[type=submit]").click()
    page.locator(".app").wait_for(state="visible")
    page.evaluate("document.fonts.ready")


def compare_special(label, source, mock, selectors):
    print(label)
    for selector in selectors:
        a = source.locator(selector).first.bounding_box()
        b = mock.locator(selector).first.bounding_box()
        if a and b:
            delta = tuple(round(abs(a[key] - b[key]), 1) for key in ("x", "y", "width", "height"))
            print(f"  {selector}: {delta}")
        else:
            print(f"  {selector}: visible en fuente={bool(a)}, mockup={bool(b)}")


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=str(EDGE), headless=True,
                                         args=["--allow-file-access-from-files"])
    actual = browser.new_page(viewport={"width": 1600, "height": 980})
    mock = browser.new_page(viewport={"width": 1600, "height": 980})
    login(actual)
    login(mock)
    mock.add_style_tag(content=MOCK_STYLE)
    total = 0
    print("Comparación de estructuras actuales y mockups, en píxeles:")
    for route, filename, _ in SCREENS:
        for page in (actual, mock):
            page.evaluate("id => {state.page = id; render(); window.scrollTo(0, 0)}", route)
            page.wait_for_timeout(80)
            page.evaluate("document.fonts.ready")
        mock.evaluate(SCRUB_SCRIPT)
        clipped_selects = mock.evaluate("""() => {
          const ctx = document.createElement('canvas').getContext('2d');
          return [...document.querySelectorAll('#view select')].flatMap(el => {
            const style = getComputedStyle(el), label = el.selectedOptions[0]?.textContent.trim() || '';
            ctx.font = style.font;
            const available = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) - 22;
            return ctx.measureText(label).width > available + 2 ? [{label, width:el.clientWidth, available:Math.round(available)}] : [];
          });
        }""")
        aa = {box["i"]: box for box in actual.evaluate(BOXES, SELECTOR)}
        bb = {box["i"]: box for box in mock.evaluate(BOXES, SELECTOR)}
        common = set(aa) & set(bb)
        missing = len(set(aa) - set(bb))
        deltas = []
        for key in common:
            a, b = aa[key], bb[key]
            dx, dy, dw, dh = [abs(a[n] - b[n]) for n in ("x", "y", "w", "h")]
            score = max(dx, dy, dw, dh)
            if score >= 12:
                deltas.append((score, key, a, b, (dx, dy, dw, dh)))
        deltas.sort(reverse=True)
        total += len(deltas)
        print(f"{filename}: {len(common)} bloques, {missing} ocultos, {len(deltas)} diferencias >=12 px, {len(clipped_selects)} selectores cortados")
        for item in clipped_selects:
            print(f"  Selector: {item}")
        for score, _, a, b, diff in deltas[:4]:
            before = a['text'].encode('ascii', 'backslashreplace').decode()
            after = b['text'].encode('ascii', 'backslashreplace').decode()
            print(f"  {a['tag']}.{a['cls']}: {diff} | {before!r} -> {after!r}")
    print(f"Total de bloques con diferencias >=12 px: {total}")
    print("Asistente flotante visible:", actual.locator(".fa-launcher").is_visible(),
          mock.locator(".fa-launcher").is_visible())

    source_access = browser.new_page(viewport={"width": 1600, "height": 980})
    mock_access = browser.new_page(viewport={"width": 1600, "height": 980})
    for page in (source_access, mock_access):
        page.goto(SITE.as_uri(), wait_until="load")
        page.evaluate("document.fonts.ready")
    mock_access.add_style_tag(content=MOCK_STYLE)
    mock_access.evaluate(SCRUB_SCRIPT)
    compare_special("01_Acceso_inicio_de_sesion.png", source_access, mock_access,
                    [".access-story", ".access-main", ".access-form-wrap", "#demo-login", ".access-notice"])
    for page in (source_access, mock_access):
        page.locator("#recover-access").click()
    mock_access.evaluate(SCRUB_SCRIPT)
    compare_special("02_Acceso_recuperacion_de_cuenta.png", source_access, mock_access,
                    [".access-story", ".access-main", ".access-form-wrap"])

    for route, method in (("14_Matriz_de_permisos.png", "permissionMatrix"),
                          ("14b_Permisos_por_recurso.png", "resourceMatrix")):
        for page in (actual, mock):
            page.evaluate(f"() => {{state.page='usuarios'; render(); {method}()}}")
        if method == "permissionMatrix":
            mock.add_style_tag(content=MODAL_STYLE)
        mock.evaluate(SCRUB_SCRIPT)
        compare_special(route, actual, mock,
                        [".modal-backdrop", ".modal", ".permission-wrap", ".permission-table"])
    browser.close()
