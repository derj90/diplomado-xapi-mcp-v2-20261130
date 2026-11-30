# Objeto educativo + xAPI + MCP

Plantilla replicable para docentes: un recurso educativo publicado que **registra** las acciones de práctica de quien lo usa y un **MCP** que permite consultar esos registros desde tu propio asistente.

Está pensada para que cada docente la **duplique en su propia cuenta**. El ejemplo publicado es del autor: sirve para observar la interfaz y el tablero, no para realizar nuevos recorridos que escriban datos ni para alojar tu trabajo.

No es un despliegue institucional ni una plataforma de la universidad: es un **prototipo de aprendizaje**. Sirve para entender el circuito completo con datos de práctica y, si más adelante lo necesitas, para adaptarlo a tu propio contexto.

> **Ruta rápida (prioritaria): ZIP + publicación directa.** GitHub, GitHub Pages, fork, rama, push y URL de repositorio son opcionales; nunca se exigen si el docente entregó los archivos. No leer ni instalar todas las skills: usar solo lo necesario. Trabajar con una cuenta de publicación propia, datos ficticios y un proyecto nuevo o autorizado. Si el asistente no puede desplegar archivos o usar terminal/conector, entregar la carpeta preparada y el único paso humano necesario; no reconstruir ni cambiar de plataforma.

## Antes de comenzar / ¿Qué haremos hoy?

**Para qué.** Publicar una actividad breve de práctica docente y, al mismo tiempo, poder ver qué
hizo cada persona: quién entró, qué respondió, qué corrigió y quién terminó. Es el paso de
«tengo un recurso» a «tengo un recurso con evidencia de uso».

**Qué lograrás.** Tres enlaces tuyos al terminar:

1. la actividad, para que la recorra tu grupo;
2. tu tablero, donde ves al grupo completo y la ficha de una persona por su nombre de práctica;
3. una dirección que tu asistente de IA puede consultar para resumir esos resultados.

**Lo que NO necesitas saber.** No necesitas programar, ni crear una base de datos, ni instalar
herramientas en tu computador. Tu agente de IA hace la parte técnica; tú decides qué se enseña,
qué se pregunta y qué se registra.

**Qué tener a mano.**
- Tu actividad: puedes usar la de ejemplo (viene incluida) o traer la tuya.
- Una cuenta gratuita de publicación. Según la ruta: **Cloudflare** (la del ejemplo ya publicado)
  o **Vercel** (la variante nueva).
- Una cuenta de asistente de IA que acepte conectores si está disponible (para la última parte; de lo contrario queda pendiente).
- 30 a 40 minutos para recorrer la actividad y 20 más para mirar el tablero.

**Dos palabras que verás explicadas una y otra vez.**
- **xAPI**: una forma estándar de anotar qué hizo cada persona en la actividad, para poder leerlo
  después.
- **MCP**: un acuerdo que permite que tu asistente de IA consulte esos registros con permiso, sin
  poder modificarlos.

**Cómo sabrás que terminó.** La actividad abre, acepta un nombre de práctica y avisa «Práctica
registrada». Al final hay cierre. En el tablero aparece esa persona con sus respuestas y su avance.
Si le pides un resumen a tu asistente, responde con las cifras reales del grupo.

### Elige una ruta: Cloudflare o Vercel (y no las mezcles)

| Si tu situación es… | Ruta | Dónde están las instrucciones |
|---|---|---|
| Tienes (o abres) una cuenta de Cloudflare | **Cloudflare**: tu propio Worker + Durable Object | [`plantilla/README.md`](plantilla/README.md) |
| Tienes (o abres) una cuenta de Vercel | **Vercel**: tu propio proyecto + Vercel Blob privado | [`variantes/vercel/README.md`](variantes/vercel/README.md) |

**La ruta que elijas es vinculante.** Si dices «tengo Vercel», se trabaja solo con `variantes/vercel/`;
si dices «tengo Cloudflare», se trabaja solo con `plantilla/`. No se propone una arquitectura mixta,
no se usa el Worker ni el almacenamiento del autor y no se buscan ni migran cuentas o instancias ajenas.

En palabras simples: **Cloudflare** guarda los registros dentro de tu propio Worker;
**Vercel** los guarda en un espacio privado de tu propio proyecto. El propósito pedagógico y el contrato de registro son compartidos; las carpetas pueden contener objetos de referencia diferentes.

Las dos rutas son caminos separados. Las plantillas pueden contener objetos de referencia distintos; comprueba el contenido real antes de afirmar que replicaste el ejemplo. Publicar en una **no** modifica la otra ni el ejemplo del autor.

### Esto es práctica, no un trámite institucional

- El ejercicio se hace con un **nombre de práctica** inventado (`Luna`, `Prueba1`). No hace falta
  decidir si usarás datos reales, ni pedir autorizaciones, ni declarar para qué institución trabajas.
- Las decisiones del camino son **gratuitas y reversibles**: crear un proyecto, publicar en tu cuenta,
  borrarlo después. Por eso el agente avanza sin pedir permiso en cada paso.
- Solo se detiene ante un **gasto**, una acción **irreversible** o un acceso que no tiene.
- Si más adelante usas datos de personas reales, ahí sí corresponde proteger el acceso. Mientras
  pruebes con nombres de práctica, no hay datos personales que proteger.

### Qué es la demo y qué es tu copia

| | Demo pública del autor | Tu copia |
|---|---|---|
| Para qué | mirar cómo funciona | publicar tu propia actividad |
| Se escribe en ella | solo el autor | solo tú |
| Cupos y fechas | los de la demo | los que define **tu** plan |
| URLs | las del autor | las que devuelve **tu** despliegue |

No copies a tu copia las URLs, los cupos ni las fechas de cierre de la demo: son valores de la demo
ajena y no describen tu proyecto. Tu copia arranca con valores por defecto razonables y sin fecha de
corte.

### Si ya tienes un objeto, y si no lo tienes

- **Ya tienes un objeto o un HTML/SCORM:** la guía muestra cómo conservarlo y agregarle el registro
  de acciones sin rehacer su contenido.
- **No tienes objeto:** usa el de ejemplo tal como está; sirve para aprender el circuito completo
  antes de adaptar uno propio.

### Cómo entregar el trabajo a tu agente

1. Abre [`prompts/00-PROMPT-DE-INICIO.md`](prompts/00-PROMPT-DE-INICIO.md) y copia el texto completo.
2. Pégalo en tu asistente de IA junto con el enlace de este repositorio (o el ZIP descargado).
3. Responde sus preguntas: qué actividad usarás, qué ruta elegiste y qué cuenta tienes.
4. Pídele que te avise al terminar cada etapa; tú revisas la actividad y el tablero, no el código.

Los pasos técnicos de publicación están escritos para que los ejecute tu agente. Tú apruebas,
revisas y decides; no necesitas entender cada comando.

## Enlaces del ejemplo (para observar)

Worker: <https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev>

| | Qué es | Enlace |
|---|---|---|
| Actividad de la clase | «¿Por qué la IA inventa respuestas?» (objeto v0.8, 21 pantallas) | <https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/ia-inventa/> |
| Tablero docente | Resumen, participantes por nombre de práctica y ficha individual; namespace `ia-inventa-v1` | <https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/ia-inventa/resultados> |
| API de eventos | Recepción POST validada (no es una página para abrir) | `https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/api/event?project=ia-inventa-v1` |
| MCP | Herramientas de lectura sobre la misma base | `https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/mcp?project=ia-inventa-v1` |
| Demos anteriores | Objetos conservados del recorrido previo; no forman parte de la actividad de hoy | <https://derj90.github.io/diplomado-xapi-mcp-v2-20261130/integridad/> · <https://derj90.github.io/diplomado-xapi-mcp-v2-20261130/> |

Verificado el 30-nov-2026: objeto y 14 recursos responden 200 por HTTPS; el tablero arranca en `ia-inventa-v1`; los tres servicios de lectura MCP responden; las pruebas E2E se ejecutaron en `wrangler dev` aislado, no en producción. Los registros existentes de `integridad-v3` y demás proyectos no se modificaron.

Guía de lenguaje del tablero: [`docs/guia-docente-tablero.md`](docs/guia-docente-tablero.md).

Autoidentificación no autentica. Actor estable distinto del UUID de intento. Sin nombres, RUT, correos ni texto libre. Un almacén con estructura xAPI 1.0.3 no es un LRS conforme. La consulta individual existe solo por nombre de práctica y no confirma identidades.

Repositorio ≠ sitio publicado ≠ API ≠ tablero ≠ MCP: son cinco cosas distintas y se configuran en lugares distintos. Pages no ejecuta base de datos; el MCP no guarda una segunda copia.

**La demo del autor es compartida y tiene cupos pequeños.** No hagas que tu grupo escriba ahí: cada persona duplica y publica **su** proyecto. Los cupos y la vigencia de la demo no se heredan: tu copia usa los tuyos.

## Orden de lectura: README → guía → prompts → skills

1. **Este README** — qué es, enlaces reales y cómo duplicarlo en tu cuenta.
2. **[GUIA-DE-TRABAJO-DOCENTE.md](GUIA-DE-TRABAJO-DOCENTE.md)** — el recorrido pedagógico completo: objeto correcto, registro por nombre, análisis de grupo e individuo, qué registrar, cómo adaptar tu proyecto desde cero o desde un HTML/SCORM, y cómo consultar por MCP.
3. **[prompts/](prompts/)** — instrucciones listas para copiar y pegar en tu agente: un **[prompt de inicio](prompts/00-PROMPT-DE-INICIO.md)** y prompts breves por etapa (diagnóstico, diseño, registro xAPI, tablero, MCP, prueba integral, resolución de problemas). Incluye cómo usarlos si tu agente lee el repositorio y si solo cargas el ZIP.
4. **[guia/](guia/)** — documentación de apoyo: contrato de eventos, identidad, adaptación a GitHub Pages, vista docente, costos, estado real probado/pendiente, fuentes oficiales y guion de dos horas.
5. **[skills/](skills/)** — al final: cuatro skills (orquestador, diseño de objetos, instrumentación xAPI, MCP educativo) que transfieren el procedimiento a tu propio agente.

## Qué hay en el repositorio

```
GUIA-DE-TRABAJO-DOCENTE.md   guía principal
prompts/                     prompt de inicio y prompts por etapa, listos para copiar
guia/                        documentación de apoyo
plantilla/                   plantilla replicable ruta Cloudflare: Worker, Durable Object SQLite, MCP y frontend
variantes/vercel/            variante replicable ruta Vercel: funciones serverless + Vercel Blob privado
docs/                        sitio publicado del ejemplo (GitHub Pages)
backend/                     Worker del ejemplo publicado (API, tablero y MCP)
skills/                      cuatro skills portables
```

`docs/` es el origen del sitio de ejemplo. `plantilla/` es lo que tú copias si eliges Cloudflare.
`variantes/vercel/` es lo que copias si eliges Vercel; reutiliza las mismas pantallas y la misma
configuración desde `backend/` al prepararse, sin duplicar el objeto. `backend/` es la instancia ya
desplegada del autor: **no la despliegues encima**.

## Publica tu copia · ruta rápida sin GitHub

1. Descarga el ZIP completo y entrégalo a tu asistente con el [prompt de inicio](prompts/00-PROMPT-DE-INICIO.md). No necesita crear ni importar un repositorio.
2. Elige una sola plataforma. **Cloudflare:** desde `plantilla/`, configura un nombre único y publica el Worker con sus assets y Durable Object mediante Wrangler (`npm ci && npm run deploy`), en tu propia cuenta. La plantilla contiene objetos de referencia anteriores; no promete una réplica exacta del ejemplo de 21 pantallas. **Vercel:** sigue [su ruta directa](variantes/vercel/README.md), prepara los activos del ZIP completo, crea/conecta Blob privado y despliega la carpeta preparada mediante CLI o herramienta con acceso autorizado.
3. Abre la URL HTTPS que devuelve la plataforma, realiza un recorrido ficticio y comprueba que aparece en el tablero tras recargar.
4. Consulta el MCP de tu proyecto si tu asistente admite la conexión. Si no, revisa el tablero y deja la conexión como pendiente.
5. Conserva tus tres enlaces (actividad, tablero, MCP) y una observación pedagógica. Las pruebas exhaustivas y el control de versiones son profundización opcional.

Si ya tienes una actividad alojada en GitHub Pages, puedes conservarla y consultar [la adaptación específica](guia/ADAPTAR-PAGES.md). No es la ruta de quien empieza desde un ZIP.

### Cuentas y permisos

- Necesitas solo tu cuenta de Cloudflare o Vercel, según tu ruta, y acceso de publicación autorizado. GitHub es opcional.
- **Nunca** pegues tokens, contraseñas ni claves en el repositorio, en el HTML o en el chat. Este proyecto no las necesita: no hay credenciales en el código ni en el ZIP.
- No actives planes de pago para completar el ejercicio y no modifiques Workers ajenos.
- Los datos son **ficticios**. Es un prototipo de aprendizaje: la revisión del contenido por un especialista queda a tu cargo y no sustituye una plataforma de curso.

## Límites y costos

Cada ruta tiene su propio plan gratuito y sus propios topes. Los números están en el README de
cada ruta (`plantilla/` para Cloudflare, `variantes/vercel/` para Vercel). Verifica siempre el plan
y las cuotas vigentes en **tu** cuenta: las cifras de la demo no son tuyas.

- Worker, Static Assets y Durable Objects SQLite están disponibles en **Workers Free**. Los límites del plan se aplican: al excederlos la petición falla, no se cobra automáticamente. Verifica plan, cuotas y precios vigentes en tu cuenta.
- El ejemplo trae topes de aplicación (eventos por día y por proyecto, tamaño de payload, cola de navegador). Son **topes de demostración**, no cuotas de facturación ni promesa de costo cero.
- Un MCP que consulta datos **no** requiere API de modelos de IA ni gasto por consulta.
- No se promete capacidad para una clase completa: el ejemplo escala a pocos recorridos ficticios por proyecto.
- Detalle: [guia/COSTOS-Y-REPLICACION.md](guia/COSTOS-Y-REPLICACION.md).

## Qué NO es

- **No es un LRS conforme.** Guarda statements con estructura xAPI 1.0.3 y un subconjunto de verbos; no implementa la API completa de xAPI, ni perfiles, ni autenticación de personas, ni políticas de retención.
- **No autentica personas.** El alias de práctica genera un identificador estable; dos personas con el mismo alias se confunden y un hash no garantiza anonimato.
- **No es seguimiento de estudiantes reales** ni instrumento de calificación.
- **No es integración con Moodle.** Un SCORM existente sigue en su plataforma; esta capa se suma al costado.

## Datos, privacidad y contenidos

- Solo se registran acciones cerradas de la actividad: verbo, objeto, opción elegida, resultado y tiempos medidos. No se envían nombres reales, RUT, correos ni texto libre.
- El alias no viaja a la API; el tablero público muestra agregados y nombres de práctica (alias), y el MCP no expone identificadores en ninguna consulta.
- No hay datos de estudiantes, registros de QA de terceros ni credenciales versionadas en este repositorio.
- El contenido del ejemplo es material propio del autor de la plantilla; las ilustraciones provienen de unDraw y respetan su licencia. Este repositorio no declara una licencia nueva: si vas a reutilizar o redistribuir el material, consulta antes con el autor del contenido de origen.

## Estado verificado (30-nov-2026)

- Publicación HTTPS del objeto, del tablero y del MCP: **verificada**.
- Tres herramientas MCP contrastadas con la API y el tablero: **verificada**.
- Recorrido completo con dos alias y tres intentos en el ejemplo: **verificado**.
- Conexión efectiva del MCP dentro de una conversación de IA: **verificada por Inspector/cliente MCP**, no como conversación publicada.
- Revisión del contenido por un especialista: **a tu cargo** (no bloquea la práctica con datos ficticios).
