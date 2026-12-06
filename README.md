# Tu Quipu - Prototipo de Business Intelligence

Prototipo interactivo de una plataforma de gestión financiera, desarrollado para el curso de Metodologías de Desarrollo de Software de la Universidad Nacional Hermilio Valdizán.

**Autor:** Revolledo Ureta Jean Pierr Alex.

## Ejecutar el prototipo

Abre `index.html` en un navegador. La aplicación está construida con HTML, CSS y JavaScript y no necesita un proceso de compilación.

Para abrirla mediante un servidor local, ejecuta desde esta carpeta:

```bash
python -m http.server 8000
```

Luego visita `http://localhost:8000`.

## Funciones representadas

- Acceso y recuperación de cuenta.
- Resumen financiero, dashboards y constructor visual.
- Contabilidad, tareas pendientes y conciliación bancaria.
- KPI, alertas, integraciones y calidad de datos.
- Reportes y asistente financiero por texto y voz.
- Usuarios, roles, permisos, configuración y auditoría.
- Automatizaciones, planes, perfil y aceptación del análisis.

La interfaz utiliza datos ficticios y flujos de demostración. Este repositorio contiene el prototipo del frontend; la autenticación, los servicios de IA y la base de datos financiera de producción no están implementados. Algunas funciones utilizan capacidades del navegador y pueden depender de su compatibilidad y permisos.

## Contenido del repositorio

| Ruta | Contenido |
| --- | --- |
| `index.html`, `*.css`, `*.js` | Interfaz y comportamiento del prototipo |
| `assets/`, `fonts/` | Imágenes, logotipos, iconos y tipografías |
| `Wireframes_PNG/` | Wireframes de las pantallas |
| `Mockups_PNG/` | Mockups a color |
| `Figma_Capas/` | Recursos de exportación para Figma |
| `Publicidad_PNG/` | Material visual del proyecto |
| `MAPA_DE_PANTALLAS.md` | Descripción y relaciones de las pantallas |
| `TRAZABILIDAD_RF.md` | Relación con los requerimientos funcionales |
| `generar_*.py`, `exportar_capas_figma.py` | Utilidades de generación y captura |

Los scripts de captura son utilidades opcionales y pueden requerir Playwright y ajustes de las rutas locales. No son necesarios para abrir el prototipo.
