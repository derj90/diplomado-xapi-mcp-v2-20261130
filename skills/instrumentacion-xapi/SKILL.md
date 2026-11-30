---
name: instrumentacion-xapi
description: Integra eventos educativos validados, idempotentes y persistentes con estructura xAPI y adaptadores independientes del frontend.
---
# Instrumentación: cada respuesta conserva su historia

Lee `guia/CONTRATO-EVENTOS.md`. No confundas un almacén de statements con un LRS conforme. Esta referencia elige estructura xAPI 1.0.3, no implementa toda su API; no anuncia conformidad con xAPI 2.

## Inventario y reutilización
Identifica eventos ya implementados y dónde viven los datos. Reutiliza backend/LRS autorizado antes de crear uno. Mantén pantallas, pistas, reintentos y cierres reales del curso; no sustituyas por tres contadores. Construye tú la matriz acción → verbo IRI → objeto IRI → resultado → decisión docente; pide confirmación solo de decisiones pedagógicas, no de sintaxis técnica.

## Contrato mínimo
- Frontend manda `id` UUID v4 de evento, `project`, `actor` identificador interno `anon-` + SHA-256 del alias ficticio normalizado y namespace API/proyecto (nunca transmitir el alias), `session` UUID v4 de intento, `step` y opcionalmente `item`, `answer`, `duration_ms` (0–2h). Sin persona real, correo, texto libre ni puntaje enviado por cliente.
- Servidor valida campos exactos, proyecto/ids/opciones, secuencia, tamaño, cupo y puntúa desde la clave propia. Guarda statement inmutable. Reenvío del MISMO id/contenido devuelve duplicate; mismo id/contenido distinto es 409; un reintento real tiene id nuevo y conserva session+pregunta.
- Initialized/completed una vez por intento, varias answered por pregunta. completed exige respuesta en todas las preguntas (no todas correctas); promedio final usa última respuesta por pregunta evaluable. Después del cierre se crea otro intento.
- Actor ficticio usa account con identificador interno derivado del alias de práctica (estable), distinto de registration (UUID nuevo por intento). Permite agrupar intentos del mismo alias, no autentica a una persona ni prueba estudiantes únicos. El alias no se transmite. id del statement es el id del evento. timestamp del servidor es recepción, no hora original offline.
- IRI estable por proyecto y pregunta, context parent al objeto global, verbos ADL initialized/answered/completed/experienced/interacted. answered choice incluye options y response; omite success/score si no hay clave. duration solo si se midió, sin inferir atención.

## Adaptación independiente del stack
En el objeto completo registra aperturas de definiciones/contenido, decisiones reales, feedback presentado, reintentos y cierre; no añadas preguntas para producir eventos. Diagnóstico/retorno/autocotejo carecen de clave y score. La multiselección usa opciones válidas únicas, orden canónico y separador xAPI `[,]`; el servidor calcula el resultado. Distribución multiselección cuenta opciones elegidas y puede superar número de respuestas. `breakdown.by_item` ofrece agregados por acción, sin identidad. Textos de reflexión quedan locales y fuera del transporte. Ver `test/authentic.test.mjs` y `authentic-browser.mjs`.
El adaptador `public/adapter.js` expone `EduTrack` y conserva los hooks previos `anotar`, `mostrarPregunta`, `anotarRespuesta`. No añade ni reemplaza eventos si ya existen: conecta una sola vez. En React/Vite o juegos conecta a callbacks de decisión confirmada, no a renders/efectos que se duplican. En Pages conserva hosting y configura Worker con origen exacto + proyecto; ver guía específica. CORS no es autenticación ni separación por ruta.

## Persistencia y límites
DO SQLite por project en la referencia, transacción sincrónica para validar+insertar. Nunca Map/array como única persistencia. Cola local acotada reenvía el mismo id; error visible y reintento manual, no decir «guardado» sin ack. La actividad heredada puede seguir usable sin red, pero su registro queda pendiente: no lo ocultes. Los cupos por defecto son de práctica (300/día UTC y 3000 totales por proyecto en la referencia Cloudflare); no son la cuota del proveedor ni garantizan costo cero, y cada copia los configura en su propio `wrangler.jsonc`. No copies los cupos ni la fecha de cierre de la demo del autor. 50 eventos pendientes máximo en navegador. No elevar cupos por defecto ante fallo.

## Pruebas obligatorias
Inicio; respuesta inválida; fallo/ayuda/corrección; dos preguntas distintas; cierre incompleto; repetir id; reutilizar id con otro contenido; intento nuevo; lectura tras reinicio; proyecto vecino sin cambios; puntaje cliente rechazado; sin identificadores en lecturas públicas; preflight+POST real entre orígenes cuando aplica. Reutiliza `npm test`, `npm run smoke`, `test/browser.mjs`. Personalizar contenido implica ajustar fixtures, no borrar pruebas.

## Identidad separada del intento
`actor` interno derivado del alias de práctica → actor.account.name; `session` UUID nuevo → context.registration; `id` UUID nuevo por acción → statement.id. El servidor rechaza actor ausente/formato personal y cambios de actor en una registration ya iniciada. Agregados incluyen cantidad de códigos e intentos repetidos, nunca el código. La cola usa origen API y proyecto para evitar mezclar backends. Ver pruebas `identity.test.mjs`.
