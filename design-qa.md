# Revisión del rediseño del sistema

final result: blocked

La implementación usa como referencia la tercera propuesta visual revisada con el color global `#7934DF`. La tipografía, las superficies y la paleta se extendieron a acceso, resumen, dashboards, constructor, KPI, reportes, usuarios, configuración, demás módulos y asistente. El navegador integrado rechazó la apertura del archivo local por su política de URL y prohibió intentar la misma apertura por otra vía. No se dispone de una captura nueva de la interfaz ejecutándose para comparar el resultado con la referencia.

Verificaciones realizadas sin navegador:

- Sintaxis de los archivos JavaScript modificados con `node --check`.
- Carga de las cuatro fuentes locales con `fontTools`.
- Comprobación de las series, el gráfico vectorial, la lectura contextual y el contenido de la ventana ampliada con un entorno de JavaScript aislado.
- Comprobación del color global `#7934DF`, sus diez tonos de gráficos y la cobertura de caracteres de las cuatro fuentes.

Queda pendiente verificar visualmente en la aplicación abierta: dimensiones, tipografía, paletas en cada módulo, apertura y cierre, navegación por teclado y adaptación móvil.

## Nuevo inicio modular

Se incorporó una pantalla de Inicio para todos los perfiles, con accesos destacados en una órbita, herramientas adicionales debajo y disposición en tarjetas para pantallas estrechas. Los accesos se derivan de la matriz de permisos y los colores de la paleta global. El resumen financiero continúa como módulo independiente.

El Inicio ahora ocupa la pantalla completa sin barra lateral, cabecera ni pie. La órbita se integra en el fondo mediante formas suaves; el perfil y el cierre de sesión permanecen accesibles dentro de la pantalla. Las barras reaparecen al abrir cualquier módulo.

Por decisión de diseño, Inicio muestra únicamente la navegación: marca central, accesos circulares y los módulos adicionales como iconos debajo. Se retiraron el título editorial, las descripciones, la tarjeta del perfil, los textos de orientación y la guía de pasos. El núcleo central usa un solo borde de color y conserva únicamente la marca; perfil y cierre de sesión están en controles discretos fuera del círculo.

Los accesos crecen al pasar el cursor o recibir el foco de teclado. Al seleccionarlos se abre una ficha del módulo con una breve descripción, temas relacionados y un botón para entrar. La ficha permite volver al menú, cerrar con Escape o pulsar fuera; la animación respeta la preferencia de movimiento reducido.

La marca Nexo de la aplicación activa se sustituyó por el logotipo SVG oficial de Tu Quipu (`assets/tu-quipu-logo.svg`, obtenido de `https://tuquipu.com/assets/logo/tu-quipu-lockup-horizontal-violet.svg`). El acceso, la barra lateral, el núcleo del menú, el título de la pestaña y el pie usan ahora Tu Quipu. Los archivos separados de guía y publicidad conservan su referencia histórica.
El icono de pestaña usa `assets/tu-quipu-icon.png`, también publicado por Tu Quipu.

Verificación sin navegador: `node --check` de `access.js` y `main-menu.js`, enlaces CSS/JS en `index.html` y evaluación aislada de la página para tres perfiles, comprobando que solo se generen sus módulos autorizados. La revisión visual y la prueba de clics reales siguen pendientes por el bloqueo del navegador integrado descrito arriba.
