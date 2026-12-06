# Prototipo de Nexo Financiero en Figma

Archivo: https://www.figma.com/design/VxTcfLmHdlKfmeh94TIv1s/Gu%C3%ADa-de-estilo-%C2%B7-BI-financiero

## Entrega actual

- **Prototipo editable completo · 21 pantallas** (página `0:1`): 21 marcos nativos de Figma, numerados 01–20 e incluida la variante 14b. Los textos, formas y la disposición se pueden editar. Las vistas 01–06 se copiaron de la página editable inicial; las 15 restantes se importaron desde las vistas actuales de la aplicación.
- **Prototipo funcional · Nexo actual** (página `20:2`): capa de código con los controles y recorridos de la aplicación web.
- **Prototipo editable · Nexo actual** (página `38:2`): conserva los seis marcos editables originales.

En la página de 21 pantallas se configuró un punto de inicio en **01 · Acceso · inicio de sesión** y se enlazaron los marcos mediante interacciones «Al hacer clic → Navegar a». Se verificó el destino de cada uno de los 21 marcos. El recorrido editable avanza de 01 a 03, sigue el orden 04–20, incluye 14b y vuelve de 20 a 03. La pantalla 02 vuelve a 01.

Las interacciones de los marcos editables son **de pantalla completa** para presentar el recorrido. Los controles concretos de menú, formularios y operaciones mantienen su comportamiento en la capa de código funcional; todavía no están vinculados de manera individual en los marcos nativos. Por ejemplo, la recuperación de cuenta está representada como marco 02, pero no tiene un punto de clic propio desde el enlace del marco 01.

`exportar_capas_figma.py` conserva la geometría y el contenido extraídos de las 21 vistas en archivos JSON. `generar_captura_figma.py` genera el script que prepara una vista para importarla desde el servidor local con `?figmaView=...`; las vistas sin ese parámetro conservan su funcionamiento normal. Los datos de demostración visibles se sustituyen por etiquetas genéricas durante la importación.
