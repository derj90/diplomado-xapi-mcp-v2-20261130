# Dictamen de revisión y diagnóstico de cambios

> Este documento describe **la demo del autor**, no tu copia. Los enlaces, topes y fechas que aparecen aquí son de esa demo y no se heredan al replicar el kit.

**Estado verificado: OPERATIVO DEMO PÚBLICA**, con datos sintéticos. GitHub Pages sirve el objeto completo, un Worker con Durable Object SQLite persiste los eventos y un MCP HTTPS de solo lectura consulta la misma base. No es un LRS conforme, ni una plataforma oficial de ninguna organización, ni evidencia de uso por estudiantes reales.

## Insumos recuperados
- ZIP exacto conservado fuera del kit como `kit-original.zip`. SHA256 `fc6673cc40432a4814bc7ec30f8f17bcba897babca94b79e98f43f40d3762ded`.
- Guía completa 26-nov (tres páginas como texto), dos skills previas y HTML Convivencia local.
- README y Worker del laboratorio del commit indicado; cuatro repos propios revisados selectivamente para reutilizar criterios. No se redistribuyen sus fuentes privadas.
- Objeto educativo completo «IA e integridad académica» producido por el autor del kit, conservado en su carpeta local de trabajo (FICHA, GUION-INTERACTIVO, EVIDENCIAS). Se publica una copia adaptada con su autorización; no se modifica el original.
- TXT adjunto independiente y paquete íntegro E-Virtual/recursos adicionales: **no verificados**. El prompt completo está recuperado de la página 2 de la guía. Ver matriz de continuidad.

## Qué cambió y por qué
| Hallazgo / límite real | Mejora implementada | Evidencia |
|---|---|---|
| ZIP inicial: una pregunta y PK(session,step); no permite conservar varias preguntas/reintentos | UUID por evento, pregunta por IRI, ordinal de respuesta, varias decisiones e historia inmutable | `src/core.mjs`, prueba A y B en core.test.mjs; test inicial falló sobre baseline y luego pasó |
| Orquestador original exige plantilla para todos | Diagnóstico A–E y Pages/Salomé como primera ruta de adaptación; no cambiar stack/hosting por rutina | skill orquestador, ADAPTAR-PAGES y matriz |
| Ejemplo mínimo era caso + dos preguntas, no objeto completo | Objeto completo existente con 10 pantallas: contenido explicado antes de aplicar, definiciones, escenas, declaración, protocolo, aplicación, autocotejo y cierre | `public/integridad/index.html`, `public/integridad/tracking.js`, prueba authentic-browser |
| Código `LAB-XXXXXXXX` visible era UX incorrecta | Entrada natural «Nombre o alias de práctica» + Comenzar; identificador derivado internamente; Cambiar participante; sin códigos visibles | `public/adapter.js`, `test/authentic-browser.mjs`, `test/public-minimal.mjs` |
| Actor y registration se confundían | Identificador estable derivado del alias, registration nuevo por intento; rechazo de cambios de actor dentro del intento | identity.test.mjs, browser.mjs y capturas de identificación |
| UI/estadística de una pregunta insuficiente para transferir | Objeto completo con múltiples tipos de interacción; Convivencia preservada como demo técnica | navegador A/B, capturas y ficha |
| SDK/CLI declarados, sin prueba de integración original | Wrangler/Assets/DO real + SDK MCP compatible y lockfile | dry-run, smoke SDK y llamadas Inspector |
| En runtime DO RPC devuelve Symbol.dispose y el SDK rechazó structuredContent | Normalizar JSON plano en el límite MCP | reproducción real tools/call fallida, corrección y smoke/Inspector PASS |
| Adaptación externa requería CORS real, no solo un ejemplo teórico | Origen exacto por proyecto, preflight, POST y límites; Pages real con base path | prueba pública cruza Pages→Worker; origen ajeno403 |
| Pérdida de red al inicio dejaba A bloqueada tras reintentar | Conservar promesa+id de acción pendiente hasta ack, reintento visible | regresión navegador: primera petición abortada, reintentar y recorrido completo PASS |
| Indicadores sin suficiente contexto pueden sobrerinterpretarse | Null sin datos, denominadores, primera respuesta vs reintentos, puntaje final explícito | API, las tres tools y contrato |
| Presupuesto de la demo podía agotarse con 30 participantes | Tope global 100 eventos, cupos por proyecto y ventana de escritura; se documenta que no es plataforma de clase | `wrangler.jsonc` público, `docs/COSTOS-Y-REPLICACION.md` |

## Por qué cuatro skills y no exigir cuatro lecturas
Se conservan cuatro módulos para separar diseño, instrumento/almacén, consulta y coordinación. La puerta de entrada es **solo el orquestador**, que lee las otras por necesidad. Las dos skills del curso siguen siendo útiles y compatibles por hooks; no se obliga a reemplazarlas. La mejora no es aumentar cantidad de skills, sino reducir cambios innecesarios y probar el circuito de cada proyecto. Tras la corrección P0, la skill de diseño y el orquestador incorporan la regla **contenido primero** y distinguen objeto de aprendizaje, actividad y demo técnica.

## Pruebas reales
- Baseline original: **4/4** pruebas Node/SQLite PASS; no verificaban MCP ni infraestructura.
- Versión actual: **15/15** tests Node/SQLite PASS: secuencia, idempotencia/conflicto, múltiples decisiones/reintentos, puntuación del servidor, cuotas, persistencia en disco, actor estable separado de intento, no exposición en agregados y límites remotos.
- Smoke SDK MCP local: dos proyectos, delta **+6 eventos / +3 respuestas** por recorrido API; mismo JSON API/MCP salvo fecha; otro proyecto sin cambios; origen ajeno403, puntaje inyectado400, tool de borrado/argumentos personales rechazados. No salen UUID ni identidad en MCP.
- Navegador Chrome local: A y adaptación B conservada, error→pista→corrección→segunda decisión→cierre. Delta **+9** por recorrido con tres pantallas posteriores al inicio. Primera petición A abortada a propósito y recuperada sin duplicar acción.
- Objeto completo en local: recorrido íntegro de 10 pantallas, **+36 eventos**; contenido explicado antes de la aplicación; recarga reanuda el mismo intento; tres tools MCP devuelven lo mismo que la API; tablero legible; reflujo 320px; sin pageerror.
- Objeto completo en público: mismo recorrido desde GitHub Pages con POST al Worker; **+36 eventos**; MCP y API coinciden; identidad no expuesta. Registro en `evidencias/public-authentic-object.txt`.
- Prueba pública mínima posterior al último cambio: entrada por alias, POST al Worker, una acción registrada y Cambiar participante; **+1 evento**, sin códigos visibles. Registro en `evidencias/public-minimal.txt`.
- Lectura pública de los tres proyectos: API y MCP coinciden; **90 eventos** acumulados, por debajo del tope de 100; sin identidad en salidas. Registro en `evidencias/public-remote-reads.txt`.
- CORS entre dos orígenes locales reales y base path: PASS. Prueba pública Pages→Worker: PASS.
- Reflujo 320px y foco de teclado básico: PASS. Sin errores pageerror en esos recorridos. No se auditó lector de pantalla ni se certificó WCAG completa.
- Inspector 2.17.0 con Node22.23.4: tools/list y llamadas de tres herramientas locales PASS.
- Laboratorio original remoto: ambas tools canónicas consultadas de solo lectura con Inspector; no se enviaron eventos ni se modificó ese Worker.
- Bundle Worker/DO/Assets y migración: dry-run PASS, aproximadamente 1 MB de código sin comprimir; el deploy real posterior confirmó la configuración.

Logs exactos y manifest en `evidencias/`. Los conteos acumulados cambian con cada ejecución; las pruebas verifican **deltas**, no inventan un total de alumnos.

## Rutas de prueba
- Repositorio: `https://github.com/derj90/diplomado-xapi-mcp-v2-20261130`
- Objeto completo en Pages: `https://derj90.github.io/diplomado-xapi-mcp-v2-20261130/integridad/`
- Demo mínima en Pages: `https://derj90.github.io/diplomado-xapi-mcp-v2-20261130/`
- Worker: `https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev`
- Tablero: `https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/resultados?project=integridad-ia-v2`
- MCP: `https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/mcp?project=integridad-ia-v2`
- Local: `http://127.0.0.1:8787/` (raíz), `/integridad/`, `/convivencia.html`, `/resultados?project=...`, `/mcp?project=...`

## Límites y pendientes explícitos
1. **Conversación real de ChatGPT con el kit nuevo:** no verificada. Inspector/SDK sí; conectar la cuenta autorizada (incluida gratuita con la función) sin descartarla de antemano. Requiere seleccionar el conector y comprobar llamada/JSON.
2. **Revisión del contenido por un especialista:** pendiente. El objeto es un prototipo demostrativo, no una norma. Revisar contenido y tono antes de usarlo con datos de personas reales.
3. **Permiso de difusión:** se publica la copia adaptada por autorización de David; no se redistribuyen fuentes privadas ni assets con licencia incierta. Ilustraciones uDraw citadas con su licencia.
4. No se probaron proyectos reales de cada docente, autenticación de personas, consulta individual, LRS pleno, todos los tipos xAPI, carga productiva ni restauración del avance completo en cada UI. La cola persiste envíos, no sustituye el estado propio del recurso.
5. El tope de 100 eventos y la ventana de escritura son de la demo del autor; no se copian al replicar. Cada docente replica su propio proyecto, configura sus límites y, por defecto, su copia no tiene fecha de corte.

El HTML fuente Convivencia del curso y la copia de esta plantilla tienen SHA256 idéntico `12aadf1dff4c823f743eef963fd1013a8d28f95d0bfa18c088b49f68113a6279`: la integración y entrada se insertan al servir la nueva copia. El objeto de integridad se publica como copia adaptada; el original del autor no se modifica.

**Siguiente acción verificable:** conectar el MCP público en la cuenta de IA autorizada y capturar una llamada real con su JSON; en paralelo, validar el contenido del objeto con el área disciplinar. Responsable de ejecución: el agente del participante; revisión de contenido: una persona del equipo. No declarar la conexión IA como hecha sin esa captura.
