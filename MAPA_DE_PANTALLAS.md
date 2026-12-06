# Mapa de pantallas · prototipo BI financiero

## Alcance y fuentes

Propuesta inicial basada en `Entregable_2_Requerimientos_BI_Gestion_Financiera_Actualizado.docx` (RF01–RF40 y RNF), los diez diagramas de secuencia y colaboración, los módulos del proyecto y las decisiones del modelo lógico de datos. Se tomó como punto de partida la guía de estilo elaborada en Figma. Las cifras, personas y empresa son ficticias.

El objetivo es explorar y presentar la interfaz. HTML, CSS y JavaScript funcionan localmente; no existe conexión a base de datos, autenticación real, API, IA, envío de correo, importación de archivos ni exportación real. Las acciones muestran simulaciones. Los cambios duran únicamente mientras está abierta la página.

## Pantallas y relaciones

| Pantalla | Propósito y principales acciones | Referencias |
|---|---|---|
| Resumen financiero | KPI, evolución de ingresos y gastos, alertas y actividad; acceso a dashboards. | RF07, RF08, RF09; secuencias 05 y 07 |
| Dashboards | Catálogo de tableros publicados y borrador; formulario inicial para crear un tablero. | RF26–RF29; secuencias 06 y 07 |
| Constructor visual | Agregar o quitar visualizaciones de barras, barras horizontales, línea, área, dona, circular, mapa de calor y tabla; guardar o publicar de forma simulada. | RF26–RF28; secuencia 06 |
| Contabilidad | Indicadores contables, comprobantes y formulario de registro. | RF21–RF25, RF37–RF38; colaboración 04 |
| Tareas pendientes | Bandeja con responsable, vencimiento, prioridad y enlaces al módulo correspondiente. | RF38 |
| Conciliación bancaria | Comparar movimientos, revisar sugerencias y confirmar una coincidencia simulada. | RF24, RF38; secuencia 04 |
| KPI y alertas | Indicadores, umbrales, estados y formulario para definir KPI. | RF06, RF09, RF14–RF15, RF35; secuencia 05 |
| Integraciones y calidad | Fuentes, estado, lote y observaciones; formulario de importación simulada. | RF03–RF05, RF16–RF17, RF23; secuencia 03 |
| Reportes | Catálogo, historial y formulario para configurar reporte. | RF10, RF18, RF36; secuencia 08 |
| Asistente financiero | Consulta escrita y representación del flujo de voz y de fuentes. | RF11–RF13, RF30–RF34; secuencia 09 |
| Usuarios y permisos | Usuarios, roles y acceso por empresa; formulario de invitación simulada. | RF01, RF29, RF40; secuencia 02 |
| Configuración y auditoría | Empresa, moneda, periodo fiscal, límites y registro de cambios. | RF02, RF12–RF13, RF39; secuencia 10 |
| Acceso de ejemplo | Inicio de sesión y recuperación representados mediante formularios simulados. | RF01; secuencia 01 |
| Automatizaciones | Reglas simuladas por condición, frecuencia, canal y destinatario. | RF35 |
| Planes y servicios | Planes comerciales, vigencia, tarifas y servicios. | RF19 |
| Aceptación del análisis | Resultado, responsable, fecha y observación para el cierre de análisis. | RF20 |

## Pendientes para la siguiente iteración

- Diseñar la selección de empresa y las variantes adicionales de acceso y recuperación (secuencia 01); el acceso actual usa cuentas de ejemplo.
- Profundizar en constructor de dashboards, versiones, permisos y publicación; configuración real de fuentes, mapeos, reglas y reintentos; y detalle de comprobantes y diferencias. El constructor usa series ficticias para ilustrar ocho tipos, no genera cualquier visualización ni calcula datos reales.
- Añadir estados vacíos y de error específicos para cada módulo y profundizar en las variantes de los flujos de reportes, notificaciones, tareas, planes y aceptación.
- La sesión de ejemplo y las matrices preliminares cambian los módulos y recursos visibles; no proporcionan seguridad. Se requiere validar los permisos de RF40.
- Las gráficas y los valores son estáticos. El filtro de periodo indica la selección sin recalcular información; los formularios no persisten cambios y el asistente no consulta datos.
- La transcripción de voz se representa con un texto editable de ejemplo y confirmación; no activa el micrófono. Completar este flujo y validar la navegación con usuarios. El comportamiento de escritorio es prioritario; se incluye adaptación inicial a pantallas estrechas.
- La matriz detallada de los 40 requisitos, sus representaciones y limitaciones está en `TRAZABILIDAD_RF.md`.

## Uso

Abrir `index.html` en un navegador. Navegar por el menú, cambiar el rol de muestra y explorar los botones y formularios. No introducir información confidencial: el contenido y los datos están pensados para demostración.


## Iteración de acceso y perfiles

El acceso inicial usa cinco cuentas de ejemplo correspondientes a los actores de la documentación de casos de uso: Administrador, Gerencia, Finanzas, Analista y Auditor. La contraseña común es `demo`. La cuenta elegida determina la pantalla inicial y los módulos disponibles. El administrador puede crear, editar, inhabilitar y reactivar cuentas, así como ajustar una matriz por módulo con niveles sin acceso, consulta y gestión. Auditoría dispone de una vista de actividad separada. Los cambios se conservan al cerrar sesión dentro de la misma página, pero se pierden al recargar.

Esta es una simulación en JavaScript, no autenticación, autorización ni auditoría segura. La matriz de muestra es una propuesta de interfaz y requiere validación por los responsables. Los permisos por recurso y el flujo de lotes se representan en memoria; la segregación completa de todas las acciones y las variantes de error siguen pendientes. Los botones y operaciones de los módulos existentes representan distintos niveles de detalle y no constituyen una implementación completa de todos los casos de uso.


## Permisos por recurso y lotes

El administrador puede asignar la consulta de cada dashboard e indicador a cada perfil en Usuarios y permisos → Permisos por recurso. Se requiere además acceso al módulo correspondiente; los indicadores no autorizados se filtran del resumen, los tableros, el catálogo de indicadores, el constructor y las respuestas preparadas del asistente. Son restricciones visuales de demostración, no seguridad real.

En Fuentes y lotes, Finanzas importa, aprueba o devuelve con una observación y puede reenviar un lote devuelto. El Analista puede procesar o devolver el lote por calidad solo después de la aprobación financiera. Cada lote conserva un historial de acciones durante la sesión. Las cifras de calidad y el archivo son ejemplos y no hay procesamiento ni importación real.


## Revisión de flujos por rol

Se comprobaron recorridos de acceso y administración de usuarios; permisos de consulta por módulo; comprobantes y conciliación; aprobación de lotes por Finanzas y procesamiento por Analista; constructor, plantillas y publicación de ejemplo; reportes, automatizaciones, aceptación, consulta de auditoría, edición de perfil y asistente. La conversación se conserva por cuenta durante la sesión.

Los estados y controles de acceso son simulaciones en el navegador: al recargar se reinician y no ofrecen seguridad real. Los conectores, importaciones, exportaciones, cálculos, avisos, auditoría, voz e IA no se conectan a servicios reales. No todos los casos de uso ni sus variantes están implementados; se requiere completarlos y validar permisos en el desarrollo posterior.


## Flujos adicionales por casos de uso

| Perfil | Flujos incorporados a la simulación |
|---|---|
| Administrador | Restablecimiento de acceso de ejemplo, programación de sincronización y configuración simulada de servicios de IA y voz. Puede reenviar a Gerencia una configuración devuelta. |
| Analista | Prueba y sincronización con resultado correcto o error simulado; devolución de lotes por calidad; asociación de fuente, implementación, cálculo y revisión de indicadores; diseño y validación de plantillas de reporte. Los dashboards publicados aparecen en el catálogo y pueden asignarse desde permisos. |
| Finanzas | Validación de indicadores y dashboards, consulta de flujo de caja y presupuesto, observaciones de conciliación y reportes con indicador autorizado e historial de la sesión. |
| Gerencia | Consulta de actividad, lectura de alertas y aprobación o devolución de una configuración financiera de ejemplo. |
| Auditor | Filtro y exportación simulada de eventos, preparación de evidencia, observaciones de cierre y conciliación. |

Las decisiones, notificaciones y estados se mantienen en memoria hasta recargar. Las acciones de observación del Auditor son una excepción de colaboración de ejemplo en módulos de consulta. No hay autenticación ni autorización seguras, cálculos reales, procesamiento de archivos, proveedor de IA o voz, sincronización, envío de correo ni descarga real de informes. Los flujos restantes de los casos de uso que dependen de datos históricos reales, configuraciones reales, cálculos o integraciones requieren diseño y validación adicionales; esta matriz no acredita una implementación completa del sistema.


Los tableros publicados mediante el constructor aparecen en el catálogo durante la sesión y pueden asignarse por rol desde la matriz de recursos. Los reportes de ejemplo permiten seleccionar un indicador autorizado, conservar y reabrir vistas previas. Las conexiones pueden mostrar error o recuperación simulados; no se establecen conexiones reales.
