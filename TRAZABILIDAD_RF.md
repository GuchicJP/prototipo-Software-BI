# Trazabilidad de requisitos funcionales · prototipo de interfaz

Fuente: requisitos actualizados RF01–RF40 del proyecto. Estado: representación visual y simulación de sesión; no es verificación de implementación de producción. Los criterios de acceso, integración, cálculo, envío y auditoría requieren servicios reales y pruebas posteriores.

| Requisito | Representación en el prototipo | Alcance y limitación |
|---|---|---|
| RF01 | Acceso y Usuarios y permisos | Inicio y recuperación simulados; roles cambian menús visibles. Sin autenticación ni control de seguridad. |
| RF02 | Configuración y auditoría | Formulario de empresa, moneda, periodo y centro de costo en memoria. |
| RF03 | Integraciones → Conectar fuente | Registro visual de fuente y tipo; la prueba de conexión es simulada. |
| RF04 | Integraciones → Importar lote | Importación simulada por Finanzas con fuente, periodo y tipo; no procesa archivos. |
| RF05 | Integraciones → Nueva regla | Captura y lista de mapeos en sesión; no transforma datos. |
| RF06 | KPI → Definir indicador | Fórmula, fuente, responsable, frecuencia y umbral; sin cálculo real. |
| RF07 | Resumen financiero | KPI, estados, gráficos y referencia temporal de ejemplo. |
| RF08 | Resumen y constructor | Gráficos y selector de dimensión; filtros no consultan ni recalculan datos. |
| RF09 | KPI → Configurar alerta | Condición y responsable en simulación; no se ejecuta automáticamente. |
| RF10 | Reportes → Generar reporte | Configuración y vista previa textual; sin archivo PDF/Excel real. |
| RF11 | Asistente financiero | Respuestas preparadas con fuente de ejemplo; no hay conexión a IA. |
| RF12 | Asistente → Historial; Configuración | Historial de consultas de sesión; consumo de tokens no calculado. |
| RF13 | Configuración → Límites | Configuración visual en memoria; no aplica cuotas reales. |
| RF14 | KPI → Trazabilidad | Ejemplo de fórmula, fuente y periodo; no consulta linaje real. |
| RF15 | KPI → Trazabilidad → Comentario | Comentario de muestra en sesión. |
| RF16 | Integraciones → Catálogo | Catálogo ilustrativo de conectores. |
| RF17 | Integraciones → Ver errores → Reintentar | Incidencia y reintento simulados. |
| RF18 | Reportes → Datos filtrados | Selección de periodo, dimensión y formato; sin exportación real. |
| RF19 | Planes y servicios | Registro de plan, vigencia, costos y servicios de ejemplo; sin gestión contractual real. |
| RF20 | Aceptación del análisis | Registro de resultado, responsable, fecha y observación en sesión. |
| RF21 | Contabilidad → Registrar comprobante | Registro y validación en memoria por Finanzas; el detalle corresponde al comprobante seleccionado, sin asiento real. |
| RF22 | Registrar comprobante | Nombre de adjunto de ejemplo; no carga ni almacena archivos. |
| RF23 | Integraciones → Validar lote | Aprobación o devolución por Finanzas y revisión técnica por Analista tras la aprobación; datos ficticios. |
| RF24 | Conciliación bancaria | Coincidencia sugerida, confirmación y contadores de ejemplo actualizados en sesión. |
| RF25 | Contabilidad | Tarjetas de cuentas por cobrar, pagar e impuestos; filtros y métricas de ejemplo. |
| RF26 | Constructor visual | Agregar y quitar ocho tipos de vista con datos de ejemplo. |
| RF27 | Constructor → Guardar / Publicar | Borrador y copia publicada en memoria separadas. |
| RF28 | Dashboards → Usar plantilla | Selección de plantilla y creación de borrador de muestra. |
| RF29 | Usuarios → Permisos; selector de rol | Matriz editable por rol para cada dashboard e indicador en la sesión; es una simulación, no seguridad. |
| RF30 | Asistente → Texto | Consultas y respuestas preparadas; sin IA ni fuentes reales. |
| RF31 | Asistente → Voz | Transcripción de ejemplo editable y confirmación; sin micrófono real. |
| RF32 | Gráficos → Explicar | Navega al asistente con el indicador correspondiente; explicación preparada. |
| RF33 | Asistente → Resumen ejecutivo | Texto de muestra con variaciones y alertas ficticias. |
| RF34 | Asistente → Consulta | Preguntas de muestra; consultas desconocidas indican que no hay respuesta preparada. |
| RF35 | Automatizaciones → Nueva regla | Condición, canal, frecuencia y destinatario en sesión; sin ejecución real. |
| RF36 | Reportes → Programar envío | Frecuencia, formato y destinatario en sesión; no envía correos. |
| RF37 | Contabilidad → Observación de cierre | Observaciones vinculadas a periodo y cuenta/indicador en sesión. |
| RF38 | Tareas pendientes | Bandeja y enlaces a módulos; datos de ejemplo. |
| RF39 | Configuración → Auditoría | Historial básico en memoria; no conserva valores completos ni es registro seguro. |
| RF40 | Selector Vista | Cambia el menú para perfiles de ejemplo; la matriz es provisional. |

## Cobertura pendiente de diseño

- Estados vacíos y errores específicos para todas las pantallas, selección de empresa, flujo completo de cierre y variantes de validación.
- Constructor de dashboards: cambios, filtros y plantillas más ricos; tablas y métricas que se actualicen con datos coherentes.
- Vista y edición detallada de cada KPI, comprobante, fuente, alerta y plan; historial con datos exactos y validaciones de formularios.
- La plantilla visual es una propuesta. Requiere validación con usuarios, revisión de accesibilidad y contraste y definición de permisos reales.
