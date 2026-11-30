# Resultado de la prueba local (variante Vercel)

Fecha: 2026-11-30T20:09:25.968Z
Entorno: Prueba local: servidor HTTP propio + almacenamiento de archivos que replica el control por ETag. Sin despliegue real ni servicios externos.

**Resultado: 28/28 comprobaciones correctas, 0 fallas.**

Se ejecuta con `npm run e2e` y no necesita cuentas ni servicios externos. Usa el mismo código de
las funciones que se despliegan en Vercel y un almacenamiento local que replica el control de
versión (ETag) de Vercel Blob.

| # | Comprobación | Resultado | Detalle |
|---|---|---|---|
| 1 | Tablero con datos vacíos responde sin error | OK | iniciados=0, tasa=null |
| 2 | Configuración del objeto disponible, sin respuestas correctas | OK | 5 preguntas |
| 3 | Inicio registra el nombre de práctica | OK | estado 200 |
| 4 | Reenvío idéntico devuelve duplicado (idempotencia) | OK |  |
| 5 | Id reutilizado con otro contenido se rechaza | OK | estado 409 |
| 6 | Responder sin iniciar se rechaza | OK | estado 409 |
| 7 | Cambiar de práctica dentro del mismo intento se rechaza | OK | estado 409 |
| 8 | Respuesta incorrecta y corrección se registran | OK | puntajes 0 → 100, intento n.º 2 |
| 9 | Cierre con todas las decisiones | OK | puntaje final 100 |
| 10 | Intento cerrado no admite más eventos | OK | estado 409 |
| 11 | Alternativa inexistente se rechaza | OK | estado 400 |
| 12 | Campos no admitidos se rechazan | OK | estado 400 |
| 13 | Preflight del mismo origen responde 204 | OK | estado 204 |
| 14 | Origen ajeno no puede escribir | OK | estado 403 |
| 15 | Resumen del grupo con lenguaje docente | OK | prácticas=1, tasa=100%, media=100% |
| 16 | Desglose por acción significativa | OK | {"initialized":1,"answered":6,"completed":1,"experienced":3,"interacted":1} |
| 17 | Estadística por pregunta registra la corrección | OK | intentos=1, respuestas=2, corrigió=1 |
| 18 | Lista de participantes muestra el nombre de práctica | OK | alias=Docente Prueba QA, avance=1 |
| 19 | Ficha individual con respuestas y reintentos | OK | intentos=1 |
| 20 | Ficha inexistente responde 404 | OK |  |
| 21 | Seis acciones simultáneas se guardan todas (sin pérdida de escrituras) | OK | respuestas 200, 200, 200, 200, 200, 200; acciones guardadas=7 |
| 22 | MCP inicializa por HTTP | OK | servidor=educativo-ia-inventa-v1 |
| 23 | MCP declara las tres consultas de solo lectura | OK | get_activity_summary, get_event_breakdown, get_question_statistics |
| 24 | Consulta MCP devuelve los mismos datos del tablero | OK | completados=1 |
| 25 | MCP no expone herramientas de escritura | OK | {"content":[{"type":"text","text":"MCP error -32602: Tool borrar_todo not found"}],"isError":true} |
| 26 | Cada acción guarda su declaración xAPI 1.0.3 | OK | 7 declaraciones en el intento |
| 27 | La declaración de respuesta describe la interacción | OK | alternativas=3 |
| 28 | El cupo de intentos corta con 429 | OK | estados 200, 429 |

## Qué NO cubre esta prueba

- No se desplegó a ninguna cuenta de Vercel ni se creó ningún proyecto facturable.
- No se activó Vercel Blob real: el comportamiento del almacenamiento se replica localmente
  (mismo contrato: crear sin sobrescribir, actualizar solo si la versión coincide).
- No se probaron límites de tamaño de respuesta del proveedor ni latencias reales de red.
- No se probó con datos de personas reales: todos los nombres son ficticios.

## Cómo repetirla

```bash
cd variantes/vercel
npm install
npm run e2e
```

El detalle legible por máquina queda en `docs/resultado-prueba-local.json`.
