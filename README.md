# Diplomado · objeto educativo + xAPI + MCP

Plantilla replicable del taller **Módulo 3, Parte C** del Diplomado IA y Tecnologías Digitales (UMCE · UDFV): un recurso educativo publicado que **registra** las acciones de práctica de quien lo usa y un **MCP** que permite consultar esos registros desde tu propio asistente.

Está pensada para que cada docente la **duplique en su propia cuenta**. El ejemplo publicado es del autor del taller: sirve para mirar, no para escribir encima.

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

**El laboratorio del ejemplo es compartido y tiene cupos pequeños.** No hagas que tu clase escriba ahí: cada persona duplica y publica **su** proyecto.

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
plantilla/                   plantilla replicable: Worker, Durable Object SQLite, MCP y frontend
docs/                        sitio publicado del ejemplo (GitHub Pages)
backend/                     Worker del ejemplo publicado (API, tablero y MCP)
skills/                      cuatro skills portables
```

`docs/` es el origen del sitio de ejemplo. `plantilla/` es lo que tú copias. `backend/` es la instancia ya desplegada del autor: **no la despliegues encima**.

## Duplica en tu cuenta (5 pasos)

1. **Copia el repositorio.** Usa *Use this template* / *Fork*, o descarga el ZIP. Trabaja en **tu** cuenta de GitHub.
2. **Publica el frontend.** Activa GitHub Pages en tu repositorio (Settings → Pages → rama `main`, carpeta `/docs`). Tu sitio quedará en `https://TU-USUARIO.github.io/TU-REPO/`.
3. **Publica tu Worker.** `cd plantilla && npm ci && npm test && npm run check`, luego `npm run deploy`. Antes de desplegar, en `plantilla/wrangler.jsonc` cambia `"name"` por un nombre **único y propio** y ajusta `PAGES_ORIGIN` a tu origen exacto (`https://TU-USUARIO.github.io`, sin `/TU-REPO/` ni barra final), `PAGES_PROJECTS` y los cupos.
4. **Conecta frontend y API.** En tu HTML, antes de tus scripts:
   ```html
   <script src="https://TU-WORKER.workers.dev/adapter.js"
           data-api="https://TU-WORKER.workers.dev"
           data-project="TU-PROYECTO"></script>
   ```
   Prueba un recorrido real **desde tu sitio publicado**, no solo en local.
5. **Conecta el MCP.** Agrega como conector remoto `https://TU-WORKER.workers.dev/mcp?project=TU-PROYECTO` en tu asistente compatible con MCP y pide las herramientas por nombre. Verifica la llamada y el JSON; una respuesta narrada sin llamada visible no prueba nada.

### Cuentas y permisos

- Necesitas **tu** cuenta de GitHub y **tu** cuenta de Cloudflare. No uses la de otra persona ni pidas sus claves.
- **Nunca** pegues tokens, contraseñas ni claves en el repositorio, en el HTML o en el chat. Este proyecto no las necesita: no hay credenciales en el código ni en el ZIP.
- No actives planes de pago para completar el ejercicio y no modifiques Workers ajenos.
- Los datos son **ficticios**. Es un prototipo de demostración: la validación disciplinar e institucional está pendiente y no sustituye una plataforma de curso.

## Límites y costos

- Worker, Static Assets y Durable Objects SQLite están disponibles en **Workers Free**. Los límites del plan se aplican: al excederlos la petición falla, no se cobra automáticamente. Verifica plan, cuotas y precios vigentes en tu cuenta.
- El ejemplo trae topes de aplicación (eventos por día y por proyecto, tamaño de payload, cola de navegador). Son **topes de demostración**, no cuotas de facturación ni promesa de costo cero.
- Un MCP que consulta datos **no** requiere API de modelos de IA ni gasto por consulta.
- No se promete capacidad para una clase completa: el ejemplo escala a pocos recorridos ficticios por proyecto.
- Detalle: [guia/COSTOS-Y-REPLICACION.md](guia/COSTOS-Y-REPLICACION.md).

## Qué NO es

- **No es un LRS conforme.** Guarda statements con estructura xAPI 1.0.3 y un subconjunto de verbos; no implementa la API completa de xAPI, ni perfiles, ni autenticación, ni retención institucional.
- **No autentica personas.** El alias de práctica genera un identificador estable; dos personas con el mismo alias se confunden y un hash no garantiza anonimato.
- **No es seguimiento de estudiantes reales** ni instrumento de calificación.
- **No es integración con Moodle.** Un SCORM existente sigue en su plataforma; esta capa se suma al costado.

## Datos, privacidad y contenidos

- Solo se registran acciones cerradas de la actividad: verbo, objeto, opción elegida, resultado y tiempos medidos. No se envían nombres reales, RUT, correos ni texto libre.
- El alias no viaja a la API; el tablero público muestra agregados y nombres de práctica (alias), y el MCP no expone identificadores en ninguna consulta.
- No hay datos de estudiantes, registros de QA de terceros ni credenciales versionadas en este repositorio.
- El contenido del ejemplo es material propio del taller; las ilustraciones provienen de unDraw y respetan su licencia. Este repositorio no declara una licencia nueva: si vas a reutilizar o redistribuir el material, consulta antes con UDFV y con el autor del contenido de origen.

## Estado verificado (30-nov-2026)

- Publicación HTTPS del objeto, del tablero y del MCP: **verificada**.
- Tres herramientas MCP contrastadas con la API y el tablero: **verificada**.
- Recorrido completo con dos alias y tres intentos en el ejemplo: **verificado**.
- Conexión efectiva del MCP dentro de una conversación de IA: **verificada por Inspector/cliente MCP**, no como conversación publicada.
- Validación disciplinar e institucional: **pendiente**.
