# Contrato frontend independiente y perfil xAPI de laboratorio v2

## Transporte (no es API LRS)
`POST https://TU-WORKER.workers.dev/api/event?project=TU-PROYECTO` con JSON y Origin autorizado. Proyecto del body debe coincidir con query y configuración del servidor. No se aceptan proyectos arbitrarios: registro cerrado en `src/activity.mjs`.

```json
{"id":"e7bf293d-70e9-4f60-b249-71f1662e9a1f","project":"evidencia-digital-v2","session":"763b3afd-3be1-46a5-8b7d-7aff2c368cbf","actor":"anon-3f0c9a4e7b2d8c1a5f6e9d0b4a7c2e8f1d3b6a9c0e5f2a7d8b4c1e6f9a0d3b5c","step":"answered","item":"decision-1","answer":"b","duration_ms":1500}
```
Ese UUID de ejemplo no es una credencial. `id` se genera UNA vez por acción y se conserva en todo reenvío. `session` se genera por intento nuevo. `actor` es el identificador interno derivado del alias de práctica (nunca se transmite el alias) y permanece estable entre intentos del mismo alias; se valida y se guarda en cada evento. Cambiar actor dentro de un intento es 409. No deduplicar por (session,step) ni (session,pregunta): eso borra preguntas/reintentos.

| Acción real | step / verbo ADL | Objeto | Resultado | Pregunta útil para mejorar |
|---|---|---|---|---|
| Empezar explícitamente | initialized | objeto/version | sin puntaje | ¿Cuántos intentos comenzaron? |
| Confirmar cada respuesta | answered | pregunta con IRI propia | response, ordinal extensión, éxito/score solo con clave | ¿Qué decisión inicial necesita más apoyo? |
| Mostrar pantalla tras iniciar | experienced | pantalla estable | duración solo si realmente medida | ¿Qué recorridos se usaron? No atención |
| Abrir pista | interacted | ayuda estable | sin éxito inventado | ¿Dónde se buscó apoyo? |
| Llegar al cierre con decisiones registradas | completed | objeto/version | completion true, media final si evaluable | ¿Cuántos terminaron y con qué decisiones finales? |

Verbos: prefijo exacto `http://adlnet.gov/expapi/verbs/`. IRI de objeto: origen de API autorizado + `/actividad/<project>` y sufijo `/pregunta/<id>`, `/pantalla/<id>` o `/ayuda/<id>`. Cambiar el origen del backend cambia IRIs: una migración requiere preservar namespace o mapear versiones, no reinterpretar historia. El proyecto se versiona cuando cambian criterios/claves. Pantallas/pistas/opciones son lista blanca del servidor.

## Semántica de statements
Estructura escogida: xAPI **1.0.3**. UUID de statement = evento. Actor Agent con account (homePage HTTPS origen API; name `anon-` + SHA-256 del alias normalizado y namespace API/proyecto), registration UUID nuevo por intento. El mismo actor puede tener varios registration. Es autoidentificación de práctica, no autenticación ni identidad de estudiante real. El alias no viaja al servidor ni se expone en tablero/MCP. timestamp ISO UTC de recepción en servidor; offline no se interpreta como hora original de acción.
Answered con `interactionType: choice`, choices estables y correctResponsesPattern si hay clave; `response` es el código cerrado; score 0–100, scaled 0–1, success 100%. Parent apunta al objeto global. Extensión de ordinal con IRI bajo el origen de API `/xapi/extensions/response-number`. Duración `PT1.5S` si se midió 1500ms; es tiempo de cliente, no prueba atención.
Completed no significa aprobado: basta haber respondido todas las preguntas. Media final = última respuesta por pregunta evaluable, media entre ellas y luego entre intentos completados; denominador explícito `score_denominator`. `completion_rate_percent = completed / started * 100`, denominador `completion_denominator`. Sin datos calculables, null; no cero ficticio. El informe por pregunta separa primera respuesta de reintentos.

## Respuestas y errores
200 `{ok:true,id,score,ordinal,feedback}`; reenvío exacto añade duplicate. 400 campos/UUID/opción/duración inválidos; 409 secuencia, id en conflicto, inicio/cierre repetido con otro id o intento cerrado; 413 cuerpo >2048 bytes; 415 media type incorrecto; 429 cupo por proyecto (300/día UTC, 3000 total); 403 origen no permitido. MCP body máx 8192 bytes. Solo POST escribe; ningún GET genera eventos.
El Worker serializa validación/insert en transacción DO SQLite. Se guarda cada statement original; lecturas públicas solo agregados. No endpoint público para listar statements individuales.

## Adaptador utilizable
Incluir `adapter.js` una vez, antes del guion del recurso. API: `EduTrack.start()`, `.screen(id)`, `.answer(id,codigo)`, `.hint(id)`, `.complete()`, `.retry()`. Devuelven Promesas. El start es por acción explícita. Hooks del curso: `anotar('inicio')`, `mostrarPregunta(id)`, `anotarRespuesta(id,valor)`, `anotar('pantalla',{objeto:id})`, `anotar('ayuda',{objeto:id})`, `anotar('final')`.
En el HTML Convivencia los hooks ya existen: **no** añadir otra llamada en cada botón. El adaptador solo se inserta al servir una copia. Una pantalla previa a empezar no se registra; no se fuerza initialized al abrir un enlace. Recargar ese objeto reinicia su UI y crea intento nuevo al pulsar Comenzar. La cola de envíos pendientes se conserva para reenvío; no restaura todo el estado pedagógico.

## Extender sin fingir compatibilidad
Esta implementación admite opciones cerradas `choice`, eventos de recorrido y ayuda. Una clasificación puede mapear cada ítem a choice; una rama sin clave admite correct:null. Para matching, sequencing, números o simulación con parámetros continuos, diseñar encoding/validator, IRI/type y tests ANTES de instrumentar; no enviar textos arbitrarios ni etiquetar cualquier estructura como choice. Frontends distintos usan el mismo transporte, pero no son integrables sin leer sus callbacks/permisos.
