# Tu objeto educativo, sus registros y tu MCP

**Guía de trabajo autónomo · objeto educativo, registros xAPI y consulta MCP.**

Esta guía acompaña al repositorio-plantilla y al ejemplo en vivo. No es un curso de programación: es el recorrido para que tengas **tu** recurso publicado, **tus** registros guardados y **tu** conector MCP consultando esos mismos registros, sin depender del entorno de otra persona.

> **Ruta rápida (prioritaria): ZIP + publicación directa.** GitHub, GitHub Pages, fork, rama, push y URL de repositorio son opcionales; nunca se exigen si el docente entregó los archivos. No leer ni instalar todas las skills: usar solo lo necesario. Trabajar con una cuenta de publicación propia, datos ficticios y un proyecto nuevo o autorizado. Si el asistente no puede desplegar archivos o usar terminal/conector, entregar la carpeta preparada y el único paso humano necesario; no reconstruir ni cambiar de plataforma.

## Antes de comenzar / ¿Qué haremos hoy?

**Propósito.** Que puedas mostrar una actividad tuya, ver qué hizo cada persona al recorrerla y
consultar esos resultados desde tu asistente de IA. Todo con datos de práctica ficticios y sin
exponer información personal.

**Qué lograrás al terminar.**
1. Tu actividad publicada, con un enlace que puedes compartir.
2. Tu tablero: el grupo completo, la lista de nombres de práctica y la ficha de una persona.
3. Tu conector de consulta, para pedirle a tu asistente un resumen del grupo.

**Lo que no necesitas.** No necesitas programar, ni crear una base de datos, ni entender comandos.
Los pasos técnicos están separados y los ejecuta tu agente de IA. Tú decides el contenido, revisas
la actividad y lees el tablero.

**Qué tener a mano.**
- La actividad: la de ejemplo (incluida) o una propia.
- Una cuenta gratuita de publicación, según la ruta que elijas.
- Un asistente de IA que acepte conectores si está disponible; en caso contrario, el tablero basta para la práctica inicial.
- Tiempo: 30–40 minutos para recorrer la actividad como participante; 20 minutos para el tablero.

**Dos ideas, en una frase cada una.**
- **xAPI**: una manera estándar de dejar anotado qué hizo cada persona en la actividad.
- **MCP**: un acuerdo que permite que tu asistente de IA lea esos registros con permiso, sin poder cambiarlos.

**Cómo sabrás que funcionó.** La actividad pide un nombre de práctica, avisa que quedó registrada y
termina con un cierre. En el tablero aparece esa persona con sus respuestas y su avance. Si pides un
resumen a tu asistente, responde con las cifras del grupo, no con una historia inventada.

### Elige una ruta y quédate en ella

| Ruta | Cuándo conviene | Dónde están las instrucciones |
|---|---|---|
| **Cloudflare** | Tienes (o abres) una cuenta de Cloudflare y quieres tu propio Worker | [`plantilla/README.md`](plantilla/README.md) |
| **Vercel** | Tienes (o abres) una cuenta de Vercel y quieres todo dentro del mismo proyecto | [`variantes/vercel/README.md`](variantes/vercel/README.md) |

Las rutas comparten el propósito y contrato de registro; comprueba qué objeto incluye cada carpeta. La plantilla Cloudflare conserva objetos anteriores; Vercel prepara el objeto de 21 pantallas desde las fuentes compartidas.
Cambia dónde se guardan los datos, no lo que aprende la persona. Publicar en una **no altera** la
otra.

**Elige una y quédate en ella.** Si ya dijiste «tengo Vercel», no se propone Cloudflare, y al revés.
No se mezclan plataformas, no se usa el backend del autor y no se buscan cuentas ajenas.

**Esto es práctica.** Usa un nombre inventado y avanza: no tienes que decidir si usarás datos
reales, ni pedir autorizaciones, ni explicar fines institucionales. El agente solo se detiene ante un
gasto, una acción irreversible o un acceso que no tiene.

### Si ya tienes un objeto, o si no lo tienes

- **Ya tienes un objeto, un HTML o un SCORM:** consérvalo. Esta guía muestra cómo agregarle el
  registro de acciones significativas sin cambiar su contenido ni su diseño.
- **No tienes objeto:** recorre el de ejemplo completo. Sirve para entender el circuito antes de
  adaptar uno propio.

### Cómo entregar el trabajo a tu agente

1. Copia el texto de [`prompts/00-PROMPT-DE-INICIO.md`](prompts/00-PROMPT-DE-INICIO.md).
2. Pégalo en tu asistente de IA junto al enlace del repositorio o al ZIP.
3. Indica la ruta elegida (Cloudflare o Vercel), tu actividad y qué cuentas tienes.
4. Pide un aviso al cerrar cada etapa. Revisa la actividad y el tablero; el código lo revisa tu agente.

Al terminar deberías poder decir, con evidencia:

1. qué objeto didáctico estoy usando y por qué es el correcto;
2. cómo veo el registro de una persona de práctica por su nombre o alias;
3. cómo leo el grupo completo y cómo leo un caso individual;
4. qué decisiones de mi actividad quedan registradas y cómo se ordenan en curso → persona → intento → acción;
5. cómo adapté mi propio proyecto (desde cero o desde un HTML/SCORM existente);
6. cómo consulto todo eso desde mi asistente con MCP.

## 0. Qué es y qué no es este sistema

- Guarda **eventos con estructura xAPI 1.0.3** en un almacén propio (Cloudflare Durable Object con SQLite o Vercel Blob privado, según ruta).
- **No es un LRS conforme.** No implementa la API completa de xAPI, ni validación de perfiles, ni autenticación de personas, ni políticas de retención.
- **No es seguimiento de estudiantes reales.** Todo el material usa alias y datos ficticios. Autoidentificarse no es autenticarse.
- **No es integración con Moodle.** Si tu curso vive en Moodle o en un SCORM, esta capa va al costado; no reemplaza la plataforma.

Usa el subconjunto con honestidad: verbos `initialized`, `answered`, `completed`, `experienced`, `interacted`; actor `account` derivado internamente; `registration` = intento; `context` con la actividad padre. Con eso se puede analizar una práctica. No alcanza para certificar, calificar oficialmente ni auditar.

## 1. Explora el objeto correcto antes de tocar nada (0–20 min)

**Objeto de la clase:** [¿Por qué la IA inventa respuestas?](https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/ia-inventa/) — 21 pantallas: situación inicial, explicaciones, ejemplos contrastados, decisiones con feedback, aplicación y cierre.

1. Observa el objeto público sin crear registros en la demo del autor. Para recorrerlo y registrar acciones, utiliza tu copia publicada, con **«Nombre o alias de práctica»** ficticio (por ejemplo `Luna`). No necesitas código ni contraseña.
2. Recórrelo como estudiante: intuición inicial → contenido explicado → aplicación del criterio → error y feedback → reintento → cierre.
3. Distingue tres cosas que suelen confundirse:
   - **objeto completo**: enseña un contenido y guía su aplicación con feedback y cierre;
   - **actividad**: aplica algo ya enseñado;
   - **demo técnica**: solo prueba que la conexión funciona.
   Un caso con dos preguntas no es un objeto completo, aunque tenga botones bonitos.
4. Si tienes 10 minutos: recorre la portada, una explicación, una decisión con error y el cierre. El recorrido íntegro pide 30–40 minutos.

Los objetos anteriores del recorrido (integridad académica y Convivencia) quedan conservados como **demos técnicas** de integración; no son el modelo pedagógico de esta actividad.

## 2. Mira el registro por nombre (20–35 min)

En el ejemplo, el tablero docente de la actividad es:
[Tablero · ¿Por qué la IA inventa respuestas?](https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/ia-inventa/resultados)

Su namespace es `ia-inventa-v1`. Tiene tres pestañas y conviene entender qué muestra cada una:

| Pestaña | Qué responde | Qué NO dice |
|---|---|---|
| **Resumen** | cuántos inicios, respuestas, cierres, finalización y promedio final, con denominadores | no dice si alguien aprendió |
| **Participantes** | lista de **nombres de práctica** (alias) con sus intentos y estado | no son estudiantes verificados; dos personas con el mismo alias se mezclan |
| **Ficha** | el detalle de **un** alias: intentos, respuestas por acción, errores, reintentos y correcciones | no reemplaza una evaluación; una corrección con ayuda no es dominio |

Cómo se relaciona lo que ves con lo que se guarda:

- **Curso / objeto** → el proyecto publicado (`ia-inventa-v1`, o el que tú crees). Es el "dónde".
- **Persona** → el alias normalizado, transformado internamente en un identificador estable. **El alias no viaja a la API.**
- **Intento** → un `registration` nuevo cada vez que se empieza o se reinicia el recorrido.
- **Acción** → un statement: verbo + objeto + resultado, con su propio `id` (idempotente).

Ejemplo de lectura: "Luna tiene 2 intentos; en el primero respondió 16 veces con 3 reintentos y cerró; en el segundo abandonó en la escena 2". Eso es análisis de proceso. "Luna aprendió" no se puede concluir con estos datos.

**Qué no se registra, a propósito:** nombre real, RUT, correo, texto libre, puntaje calculado por el navegador, cada clic o cada frame. Los campos que no aportan una decisión docente solo generan ruido.

## 3. Analiza el grupo y el individuo (35–50 min)

1. **Grupo:** en Resumen mira denominadores, no solo porcentajes. Si hay 6 inicios y 4 cierres, la finalización es 4/6; si un intento quedó abierto, no es un fracaso, es un dato faltante.
2. **Individuo:** en Ficha elige un alias y revisa la secuencia: dónde se equivocó primero, si el feedback se abrió antes de corregir, cuántos reintentos usó, si cerró.
3. **Comparación honesta:** distingue uso (abrió, intentó), desempeño (acertó tras reintentos) y aprendizaje (no observable aquí). Escribe una frase de cada tipo; si no puedes, dilo.
4. **Decisión docente:** elige **una** mejora a probar (por ejemplo, reformular la escena 2 o mover una definición antes de la aplicación) y anota qué esperarías ver en el próximo grupo.

Un tablero no es una conclusión. Es evidencia para decidir qué mirar después.

## 4. Define qué registrar en TU actividad (50–65 min)

Antes de escribir código, completa esta matriz para tu objeto. Es la decisión pedagógica; el agente resuelve la sintaxis.

| Acción del estudiante | Verbo xAPI | Objeto | Resultado que importa | Decisión docente que habilita |
|---|---|---|---|---|
| Abre una definición | `experienced` | `...#definicion-2` | cuál contenido abrió | ¿qué concepto se consulta y cuál no? |
| Elige una alternativa | `answered` | `...#pregunta-3` | opción elegida, acierto, intento | ¿dónde se concentra el error? |
| Ve feedback y corrige | `answered` (nuevo `id`) | misma pregunta | opción corregida | ¿el feedback basta o falta explicación? |
| Cierra el recorrido | `completed` | objeto global | cierre del intento | ¿cuántos terminan y con qué resultado? |

Reglas mínimas:
- una acción = un statement con `id` propio; reenviar el mismo `id` no duplica;
- corregir es un statement nuevo, no sobrescribe el error;
- el servidor valida y puntúa; el navegador nunca manda la nota;
- sin clave experta no hay `success` ni `score` inventados;
- las reflexiones de texto quedan locales, no se transportan.

## 5. Adapta tu proyecto (65–90 min)

Identifica tu situación y trabaja solo esa fila.

| Situación | Qué hacer |
|---|---|
| **A. Empiezo de cero** | Copia `plantilla/`, cambia el nombre del Worker por uno propio, reemplaza contenido y preguntas, publica y prueba. |
| **B. Tengo HTML/JS publicado (GitHub Pages, simulador)** | Consérvalo tal cual. Inserta el adaptador antes de tus scripts y engancha las decisiones reales. Ver `guia/ADAPTAR-PAGES.md`. |
| **C. Tengo un SCORM en Moodle u otra plataforma** | Deja el paquete como está: sigue funcionando en su LMS. Instrumenta con un adaptador las decisiones que ya existen y envía los eventos a tu Worker. No conviertas el SCORM en xAPI ni dupliques la nota del LMS. |
| **D. Ya tengo backend o LRS** | Reutilízalo y conecta el MCP a esa misma fuente. No crees otra base por rutina. |
| **E. Ya está integrado y falla** | Repara la primera capa que falla: recurso → envío/CORS → validación → persistencia → MCP → asistente. |

**Desde cero (A):** entrega el ZIP y usa la carpeta de tu ruta. Cloudflare: `plantilla/` con Worker y assets; Vercel: prepara los activos desde el ZIP completo y publica la carpeta autónoma según su README. GitHub no es necesario. Las pruebas exhaustivas son opcionales; no omitas la comprobación mínima ni la validación del servidor.

**Desde un HTML o SCORM existente (B y C):** conserva diseño, assets, navegación y hosting. Lo único nuevo es un `<script>` con el adaptador y las llamadas en las decisiones confirmadas (no en cada render). Si el paquete SCORM está empaquetado y no puedes editarlo, exporta una copia autorizada o declara la brecha: no se puede instrumentar por fuera lo que no se puede tocar.

## 6. Consulta desde tu asistente con MCP (90–115 min)

Tu endpoint depende de tu ruta: Cloudflare, `https://TU-WORKER.workers.dev/mcp?project=TU-PROYECTO`; Vercel, `https://TU-PROYECTO.vercel.app/mcp`. No es la URL del HTML ni del repositorio.

Herramientas del ejemplo, todas de lectura y agregadas:

- `get_activity_summary` — inicios, respuestas, cierres, finalización y promedio final con denominadores;
- `get_event_breakdown` — conteos por verbo y por acción/contenido;
- `get_question_statistics` — alternativas, primer acierto, reintentos y correcciones por pregunta.

Ninguna devuelve alias, identificadores ni historiales individuales. El análisis por persona se hace en el tablero docente, no en el MCP público. Si necesitas consulta individual desde el asistente, eso exige autenticación y permisos por rol: está descrito en `guia/IDENTIDAD.md` y **no** está habilitado.

Prompt de trabajo:

> Usa únicamente mi conector. Llama a `get_activity_summary`, `get_event_breakdown` y `get_question_statistics` con `{}`. Muestra proyecto, fecha, conteos y denominadores. Distingue participantes de práctica, intentos, uso y desempeño; no inventes personas ni causas. ¿Qué contenido se abrió, dónde hubo dificultad inicial y qué mejora probaríamos? Separa observación, hipótesis y decisión docente.

Contrasta siempre lo que responde el asistente con el tablero y con la API. Si la IA respondió sin llamada visible, **no** está verificado el MCP desde la IA. Inspector exitoso es otra evidencia, no un sustituto.

## 7. Verifica antes de entregar (camino mínimo)

- [ ] Mi actividad abre por HTTPS en mi cuenta; uso un alias ficticio.
- [ ] Hago un recorrido breve con una respuesta, corrección y cierre; el tablero refleja el registro y lo conserva al recargar.
- [ ] Si tengo cliente MCP compatible, llamo a una herramienta de resumen y comparo con el tablero; si no, anoto la conexión pendiente.
- [ ] No hay credenciales ni datos reales; no uso el backend del autor.

Entrega únicamente los tres enlaces reales (actividad, tablero y MCP, indicando pendientes) y una observación pedagógica: Observé… / No puedo concluir… / La mejora que probaría es…

**Profundización opcional:** dos alias y tres intentos, deduplicación, comparación de las tres herramientas, pruebas automáticas, capturas y JSON. No se exige URL de repositorio, Inspector ni comandos al docente en la práctica inicial.

## Límites y costos, en corto

- Worker, Static Assets y Durable Objects SQLite existen en **Workers Free**; exceder cuotas hace fallar la petición, no genera un cobro automático. Verifica tu plan y tus cuotas antes de publicar.
- El ejemplo trae topes de aplicación (eventos por día y por proyecto, tamaño de payload, cola de navegador). Son límites de la demo, **no** límites de facturación de Cloudflare ni garantía de costo cero.
- No se necesita ninguna API de IA de pago: el MCP consulta datos, no razona con un modelo.
- Detalle y fuentes: `guia/COSTOS-Y-REPLICACION.md`.

## Al final · Transfiere el procedimiento con los prompts y las cuatro skills

Para ejecutar el trabajo, la carpeta **[prompts/](prompts/)** trae el **[prompt de inicio](prompts/00-PROMPT-DE-INICIO.md)** (cópialo y pégalo tal cual) y un prompt breve por etapa: diagnóstico, diseño y adaptación, registro xAPI, tablero docente, MCP, prueba integral y resolución de problemas. Cada uno declara qué entregar al agente y cómo saber si el resultado sirve.

Las skills son archivos de instrucciones, no bots ni credenciales. Se cargan cuando corresponda; no hace falta instalar cuatro herramientas.

| Archivo | Para qué |
|---|---|
| `skills/proyecto-educativo-integrado/SKILL.md` | primero: diagnosticar A–E, conservar avance, coordinar implementación y pruebas |
| `skills/diseno-objetos-aprendizaje/SKILL.md` | contenido primero: objetivo, enseñanza, aplicación, feedback, accesibilidad, transferencia |
| `skills/instrumentacion-xapi/SKILL.md` | acciones pedagógicas, identidad/intento/evento, validación, idempotencia, persistencia |
| `skills/mcp-educativo/SKILL.md` | consultas reales agregadas, Inspector, comparación y conexión autorizada de IA |

Documentación de apoyo en `guia/`: contrato de eventos, identidad, adaptación a Pages, vista docente, diagnóstico del estado real, costos, fuentes oficiales y guion de dos horas.

## Referencias oficiales

- [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)
- [MCP remoto en Cloudflare](https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/)
- [Durable Objects · SQLite](https://developers.cloudflare.com/durable-objects/best-practices/access-durable-objects-storage/) · [Precios de Workers](https://developers.cloudflare.com/workers/platform/pricing/)
- [xAPI 1.0.3](https://github.com/adlnet/xAPI-Spec/tree/1.0.3) · [Model Context Protocol](https://modelcontextprotocol.io/)
- [Conectar un MCP personalizado en ChatGPT](https://developers.openai.com/api/docs/guides/custom-mcp-server)
- [Licencia de las ilustraciones unDraw del objeto](https://undraw.co/license): no se distribuye un pack ni se usan para entrenar modelos.
