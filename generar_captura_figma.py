"""Prepara las vistas locales para convertirlas en capas editables de Figma."""
import ast
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
tree = ast.parse((ROOT / "generar_wireframes.py").read_text(encoding="utf-8"))
values = {}
for node in tree.body:
    if isinstance(node, ast.Assign):
        for target in node.targets:
            if isinstance(target, ast.Name) and target.id in {"SCREENS", "SCRUB_SCRIPT"}:
                values[target.id] = ast.literal_eval(node.value)

routes = {name.removesuffix(".png"): route for route, name, _ in values["SCREENS"]}
routes.update({"13_Usuarios_y_roles": "usuarios", "14_Matriz_de_permisos": "usuarios", "14b_Permisos_por_recurso": "usuarios"})
script = """(() => {
  const params = new URLSearchParams(location.search);
  const name = params.get('figmaView');
  if (!name) return;
  const routes = ROUTES;
  const scrub = SCRUB;
  if (name === '02_Acceso_recuperacion_de_cuenta') {
    document.querySelector('#recover-access')?.click();
  } else if (name !== '01_Acceso_inicio_de_sesion') {
    signIn(accounts[0]);
    state.page = routes[name] || 'resumen';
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
""".replace("ROUTES", json.dumps(routes, ensure_ascii=False)).replace("SCRUB", values["SCRUB_SCRIPT"])
(ROOT / "figma-capture-setup.js").write_text(script, encoding="utf-8")
print(f"Prepared {len(routes)} routes")
