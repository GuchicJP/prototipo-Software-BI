# Asistente financiero · contrato de diseño

El módulo ayuda a los perfiles autorizados de TuQuipu a consultar sus datos de ejemplo, entender una respuesta y preparar un dashboard. La acción principal es enviar una consulta y revisar su fuente.

Composición: `scene-operational-command-surface` de UI Motion Atlas. Un espacio de lectura blanco junto a un contexto financiero más compacto; la pregunta, la evidencia y la acción conservan un mismo recorrido. Se evita el chat genérico aislado, la portada de marketing y los efectos decorativos de IA.

Jerarquía: identidad del módulo y nueva consulta; explorar o historial; consulta guiada o conversación; editor de preguntas; contexto con periodo, saldo, ventas, gastos y fuente. El panel flotante reutiliza la conversación y permite ampliarla al módulo.

Geometría: rectángulos con esquinas redondeadas de 8–18 px. Superficies opacas con bordes finos y elevación tenue. Keystone para titulares, DM Sans para controles, textos y cantidades. El acento sigue la personalización del proyecto; las superficies, tinta, bordes, foco y estados tienen tokens semánticos `--studio-*`. El bloque de saldo usa el azul profundo de TuQuipu.

Presupuesto visual: una bienvenida, una sugerencia principal y dos acciones de apoyo; una gráfica calculada con la serie existente; ningún recurso externo, cifra inventada ni animación ambiental. La gráfica solo aparece si el usuario tiene permiso para consultar flujo. Los números y sugerencias también respetan los permisos de sus indicadores.

Movimiento: enviar → estado textual de consulta y progreso en el mismo lugar → respuesta con entrada breve de opacidad/transformación → indicar el resultado. Abrir historial o elegir datos → sustitución directa de contenido con controles persistentes. Movimiento reducido elimina la entrada y el progreso animado, conservando el texto de estado. Soportes del atlas: `feedback-reduced-motion-map`, `media-authored-state-machine`, `color-state-separation`.

En móvil, conversación primero y contexto compacto después. Formularios con etiquetas, foco visible y estados de carga; Enter envía y Mayús+Enter agrega una línea. El dictado se revisa antes de enviar. Las consultas se conservan únicamente en la sesión y se separan por cuenta.

Validación: 29 comprobaciones completadas con Edge en escritorio (1440 × 1000), móvil (390 × 844) y tablet (768 × 1024), sin errores de JavaScript. Incluyen consulta por periodo, comparación, borrador, historial, dashboard y guardado, continuidad del panel flotante, permisos, servicios deshabilitados, cierre durante la carga y movimiento reducido. Se verificó la recepción de dictado mediante un doble de SpeechRecognition; no se probó el micrófono físico. También se corrigieron los importes redondeados de consultas guiadas y tarjetas de dashboard para usar las cantidades exactas de la serie. Evidencia: `../outputs/assistant-review/review.json` y capturas en la misma carpeta.
