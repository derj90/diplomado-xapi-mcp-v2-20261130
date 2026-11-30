# Guía docente · «¿Por qué la IA inventa respuestas?»

Actividad: **¿Por qué la inteligencia artificial inventa respuestas?** · Training the Teacher (objeto v0.8, SCORM 1.2).
Uso autorizado para la clase del Diplomado IA y Tecnologías Digitales.

## Enlaces

- Actividad para estudiantes: <https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/ia-inventa/>
- Tablero docente: <https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/ia-inventa/resultados>

## Cómo se recorre

1. Cada estudiante abre la actividad y escribe un **nombre de práctica** (alias). No es un inicio de sesión.
2. Recorre 21 pantallas: cinco desafíos con retroalimentación, una explicación escrita y un autocotejo final.
3. Al terminar, el tablero muestra el recorrido del grupo y de cada nombre de práctica.

## Cómo leer el tablero

- **¿Quiénes participaron y quiénes terminaron?** Cuántos nombres comenzaron, cuántos llegaron al final y cuántos repitieron.
- **Primera respuesta correcta** cuenta la primera elección de cada desafío. **Resultado final** cuenta el cierre. No son una nota.
- **¿En qué preguntas necesitaron ayuda?** Muestra el porcentaje que acertó al primer intento en cada desafío.
- **Estudiantes** abre la ficha individual: qué respondió en cada pregunta, primera y última respuesta, y el recorrido paso a paso.
- **¿Qué pantallas vieron y qué apoyos abrieron?** Indica contenido mostrado y retroalimentación consultada; no prueba lectura ni dominio.

## Qué no afirmar

- Un nombre de práctica no confirma identidad. Dos personas pueden usar el mismo nombre.
- Finalizar, abrir una ayuda o acertar una pregunta no certifica aprendizaje.
- Con pocos recorridos no corresponde hablar de tendencia del grupo.
- El tablero describe registros; la interpretación pedagógica necesita producción propia, observación y conversación con el grupo.

## Criterios de lenguaje para el tablero

El tablero está pensado para docentes no técnicos. En la vista principal:

- Usar lenguaje cotidiano: *estudiantes, comenzaron, terminaron, respondieron, necesitaron ayuda, vieron una pantalla, revisaron un apoyo*.
- No mostrar códigos internos (`d1`, `p-0`), nombres de tecnologías, identificadores, ni términos de medición.
- Mostrar los nombres reales de desafíos, pantallas y alternativas del objeto.
- Dejar cualquier detalle técnico en una sección desplegable para administración.
- Mantener un aviso breve: los nombres de práctica son visibles y los registros orientan sin certificar aprendizaje.

## Límites de la demostración

- Capacidad del proyecto: 6000 registros (equivalente a unos 150 recorridos completos). Ventana de escritura hasta el 1-dic-2026 00:30 UTC (30-nov 21:30, hora de Chile).
- Límite compartido de consultas: 600 por minuto. Si se supera, la actividad guarda pendientes y permite reintentar.
- El laboratorio usa el plan gratuito de Cloudflare Workers con Durable Objects SQLite. No se activó ningún plan pagado.
- No se modificó el paquete SCORM original ni Moodle.

## Registro de esta publicación

- Objeto: `ia-inventa-respuestas` v0.8, 21 pantallas, 7 ilustraciones.
- Namespace exclusivo del tablero: `ia-inventa-v1`.
- Publicado el 30-nov-2026 en el Worker `diplomado-xapi-mcp-v2-20261130`.
- El objeto y sus recursos se sirven desde el mismo Worker; no se reempacó el SCORM.