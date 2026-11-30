# Ejecución técnica asistida, sin pedir al docente que programe

Esta guía describe la ruta **Cloudflare**. Si el participante eligió Vercel, la referencia es
[`variantes/vercel/README.md`](../variantes/vercel/README.md) y no se mezclan plataformas.

## Camino rápido prioritario

Si recibiste el ZIP, trabaja directamente desde `plantilla/` en la cuenta Cloudflare del docente: no exijas GitHub, Pages ni repositorio. El Worker sirve assets propios. Publica con Wrangler o herramienta autorizada, verifica un recorrido ficticio y tablero tras recarga; consulta MCP si el cliente lo admite. Las instrucciones de dos orígenes, Inspector, capturas y pruebas integrales siguientes son opcionales o para un fallo específico. Si se eligió Vercel, usa únicamente su README.

## Para quien ya tiene proyecto
Empezar con diagnóstico del orquestador y conservar pipeline. El backend de este kit puede vivir separado del frontend Pages. No copiar package.json/archivos de esta referencia encima de un proyecto existente. Mantener los pasos comunicados el 26-nov.

## Referencia ejecutable para A o backend aislado de B/C
Requisitos probados: Node 22.23.0 para núcleo/Worker; **Inspector 2.17.0 exige Node >=22.23.4 en rama 22** (o versiones compatibles de 24/26, ver engines). npm, conexión para instalar dependencias, cuenta Cloudflare propia autorizada para publicar. No se necesita GitHub para ejecutar local ni para desplegar Worker.

Desde una copia de `plantilla/`:
```sh
npm ci
npm test
npm run check
npm run dev
```
`npm test`: SQLite en Node, aviso experimental de node:sqlite bajo Node22, no prueba infraestructura remota.
`npm run check`: bundle de Worker/Assets/binding/migración, NO publica.
`npm run dev`: runtime workerd local, enlazado solo a 127.0.0.1:8787; almacenamiento de prueba en `.wrangler/state`, no en memoria efímera.
Abrir `http://127.0.0.1:8787/`, `/convivencia.html` y `/resultados`. Datos de ambos proyectos separados. En la raíz se muestra el objeto mínimo; Convivencia es la copia heredada con adaptador insertado por Worker.

Con runtime levantado, otra terminal:
```sh
npm run smoke
```
Ejecuta un intento sintético por proyecto (error, ayuda, corrección, segunda respuesta, cierre), prueba SDK MCP real, compara JSON con API, rechaza puntaje inyectado, Origin ajeno y herramienta de borrado. No ejecutarlo contra un proyecto de otra persona: escribe datos de prueba y consume 6 eventos por proyecto.

Prueba B/Pages con dos orígenes: comandos de `ADAPTAR-PAGES.md`. `test/browser.mjs` requiere Chrome local (Playwright channel chrome), deja capturas de identificación, recorridos y reflujo en `evidencias/` del kit. No necesita API ni modelo IA de pago.

## Personalizar sin romper contratos
- A: el agente edita contenido de `src/activity.mjs`, preguntas/opciones/claves/feedback/pistas y objetivo con fuente docente. Si cambia project, actualizar sus referencias en `public/index.html`, `adapter.js` (fallback), `resultados.html`, tests/fixtures y enlaces. No cambiar solo colores/título.
- B: mantener HTML/JS/assets existentes, configurarlos en servidor y añadir un solo adaptador. En esta referencia hay dos demos; para entrega individual se puede conservar solo la propia ajustando registro/tests. No reutilizar el Worker del profesor.
- Cambiar nombre único en wrangler.jsonc antes de publicar. No cambiar class/binding ni borrar migraciones sobre almacenamiento ya creado. El esquema v2 no migra datos del ZIP original: usa namespace/Worker nuevo, no reutilizar storage viejo sin migración explícita.
- `cloudflare.config.ts` y CLI cf del ZIP original se sustituyen en ESTA referencia por Wrangler probado. No es obligación migrar proyectos que ya funcionan con cf: es una decisión técnica de esta plantilla, no una norma.

## Inspector CLI probado (sin interfaz ni API de IA)
Con Node compatible:
```sh
npx inspector --cli --transport http --server-url http://127.0.0.1:8787/mcp --method tools/list --format json
npx inspector --cli --transport http --server-url http://127.0.0.1:8787/mcp --method tools/call --tool-name get_activity_summary --format json
npx inspector --cli --transport http --server-url http://127.0.0.1:8787/mcp --method tools/call --tool-name get_event_breakdown --format json
npx inspector --cli --transport http --server-url 'http://127.0.0.1:8787/mcp?project=convivencia-v2' --method tools/call --tool-name get_question_statistics --format json
```
Con Node22.23.0 del equipo de revisión se usó temporalmente (paquete Node, NO otro modelo):
```sh
npm exec --package=node@22.23.4 -- node node_modules/@modelcontextprotocol/inspector/clients/launcher/build/index.js --cli --transport http --server-url http://127.0.0.1:8787/mcp --method tools/list --format json
```
Para Inspector web, `npx inspector` y usar su URL local/token de proxy sin compartirlo. No deshabilitar autenticación del proxy del Inspector para simplificar.

## Publicación individual en tu propia cuenta (no se ejecutó en esta revisión)
1. Comprobar cuenta/plan/cuotas con herramientas autorizadas, sin mostrar tokens. Workers Free admite DO SQLite; las cuotas de eventos del kit no sustituyen límites/costos del proveedor. No activar Paid ni aceptar checkout. El agente hace los comandos si tiene acceso; no exige al docente copiar código.
2. Comprobar nombre Worker libre (sin modificar uno existente); configurar origen Pages exacto si corresponde.
3. `npm run deploy` solo tras autorización y verificación de cuenta apropiada. Está explícito workers_dev:true y migración new_sqlite_classes EventStore.
4. Conservar URL real devuelta por deploy y verificar HTTPS `GET /`, `/resultados`, un POST desde navegador y herramientas `/mcp` del proyecto. `npm run smoke` puede usarse con `BASE_URL=https://URL-REAL` solo para demo propia autorizada.
5. Recargar/reabrir y probar persistencia; no borrar Worker/DO ni reiniciar datos para “corregir” un indicador. Entregar fuente/lockfile y plan de retirada autorizado.

## Conectar el asistente y verificar
Usar cuenta real autorizada, sin descartar Free. ChatGPT web: Plugins → + → Agregar servidor MCP personalizado → URL HTTPS `/mcp?project=...` → sin autenticación solo demo → crear → instalar → seleccionar plugin con @. Esto no requiere usar API de OpenAI ni pagar tokens de API. Pedir explícitamente herramientas canónicas y contrastar salida. Si un menú o permiso falla, registrar error exacto; no afirmar conectado por Inspector. Para otro cliente, consultar sus instrucciones vigentes y probar la llamada.

## Diagnóstico por capas
| Síntoma | Comprobación primero | Acción localizada |
|---|---|---|
| El objeto cambió/se rompió | baseline, diff, assets y base path | revertir cambios ajenos al adaptador |
| 404 en Pages | rama/workflow, path y dist | corregir ruta/publicación autorizada, no rehacer recurso |
| CORS o Failed to fetch | Origin real, OPTIONS, scheme HTTPS, config proyecto | origen exacto; no `*` ni desactivar seguridad |
| POST 400/409 | body/IDs/secuencia; ver contrato | alinear config; preservar id en reenvío |
| 429 | cupo del proyecto vs del proveedor | detener prueba masiva; no subir límite por rutina |
| POST 200 pero no métricas | project/base URL/DO y endpoint leído | leer MISMA instancia; no simular datos |
| MCP lista pero tools/call falla | JSON structuredContent y schema/RPC | normalizar JSON plano, repetir smoke |
| IA narra cifras sin herramienta | llamada/JSON/conector seleccionado | pedir tool explícita y verificar salida |

Fuera del camino mínimo: OAuth/roles, alumnos reales, LRS conforme, migraciones de histórico, instrumentación de todos los tipos xAPI, grandes paneles, Moodle/SCORM, carga productiva. No prometerlos por incluir este ZIP.

## Identidad de práctica
El adaptador pide alias ficticio natural y Comenzar, no códigos ni contraseña; no es login. Deriva internamente un identificador por API/proyecto y recuerda el alias solo localmente. No transmite alias/texto libre; Cambiar participante limpia la preferencia. En `/integridad/` una recarga reanuda el intento abierto; finalizar/reiniciar crea otro. Referencia principal: objeto completo IA e integridad; Convivencia y raíz son demos técnicas. La cola de reenvío mantiene el actor del evento original. En proyectos con una UI de identificación propia, usar modo external e `identify` después de validar la demo; el servidor siempre exige actor. `identity.test.mjs` prueba dos actores, dos intentos del mismo y reapertura de SQLite, además de rechazos/privacidad. No reutilizar el antiguo session como identidad permanente.
