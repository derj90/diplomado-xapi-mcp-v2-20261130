# Arquitectura de la variante Vercel

Fecha: 30 de noviembre de 2026. Documentación de plataforma revisada en esa fecha.

## Decisión

| Pieza | Cloudflare (original, intacta) | Vercel (esta variante) |
|---|---|---|
| Pantallas y tablero | Worker + Assets | Archivos estáticos del proyecto |
| Registro y lecturas | Worker + Durable Object con SQLite | Funciones serverless (`api/`) |
| Persistencia | SQLite del Durable Object | **Vercel Blob privado**, un archivo JSON por intento |
| Consultas del asistente | `createMcpHandler` (Streamable HTTP) | SDK MCP oficial, transporte Streamable HTTP sin sesión |
| Cuentas necesarias | Cloudflare | Vercel (el Blob se activa dentro del mismo proyecto) |

El objeto, las preguntas, las pantallas y las ayudas **no se duplican**: `scripts/preparar.mjs`
copia `backend/public/` y `backend/src/actividad-ia.mjs` al preparar el proyecto. La fuente sigue
siendo una sola.

## Por qué Blob y no una base de datos externa

La práctica es pequeña (decenas de recorridos). Una base de datos externa obliga a crear otra
cuenta, otra credencial y otro lugar donde mirar. Vercel Blob privado vive en el mismo proyecto y
se activa con dos clics.

Lo que se evita deliberadamente:

- **Sin archivo global reescrito.** Un único JSON con todo el proyecto perdería escrituras cuando
  dos personas registran a la vez.
- **Sin SQLite en disco.** Las funciones serverless no conservan el disco entre peticiones.
- **Sin estado en memoria.** Cada petición puede caer en una instancia distinta.

## Modelo de datos

```
{proyecto}/intentos/{AAAA-MM-DD}/{sesión}.json
{
  "v": 1, "project": "ia-inventa-v1", "session": "uuid", "actor": "anon-…",
  "alias": "Nombre de práctica", "inicio": "2026-11-30T…", "cerrado": false,
  "eventos": [
    {"id":"uuid","step":"answered","item":"d1","answer":"b","score":100,
     "ordinal":2,"at":"…","payload":"…","statement":"{…xAPI 1.0.3…}"}
  ]
}
```

- Un archivo por intento; las acciones se agregan al mismo archivo.
- Cada guardado envía el ETag leído (`ifMatch`). Si otra petición guardó antes, la escritura falla
  con conflicto y el servidor **relee y reintenta** (hasta 6 veces). Así no se pierde ninguna acción.
- La creación es sin sobrescritura: dos intentos con la misma sesión no se pisan.
- Idempotencia: el `id` de cada acción se busca dentro del archivo; el mismo envío devuelve
  `duplicate: true`, y el mismo `id` con otro contenido devuelve 409.

## Coste en operaciones

Según la documentación de Vercel (30-nov-2026):

- **Avanzadas:** subir (put), copiar, listar, crear tienda. Hobby: 2.000 al mes.
- **Simples:** recuperar metadatos; las descargas cuentan como transferencia, no como avanzadas.

Por eso:

- Cada acción registrada = 1 operación avanzada.
- El control de cupo al iniciar un intento hace una lista (1 operación avanzada por intento).
- El tablero y el asistente: 1 lista + una descarga por intento (no por acción).

Un recorrido completo de 21 pantallas produce entre 25 y 35 acciones; el cupo por defecto
(45 intentos, 40 por día) mantiene el uso dentro de lo gratuito con margen.

## Lecturas del tablero

1. Se listan los archivos de intento del proyecto (paginado, 1.000 por página).
2. Se descargan en lotes de 20 y se agregan en memoria.
3. Resumen, desglose, preguntas, participantes y ficha se calculan con la misma lógica y los
   mismos nombres de campo que la variante Cloudflare.

## Servidor MCP

- Endpoint `POST /mcp` (Vercel reescribe `/mcp` → `/api/mcp`).
- Transporte Streamable HTTP **sin sesión**: `sessionIdGenerator: undefined`, respuesta JSON.
- Tres herramientas de solo lectura: `get_activity_summary`, `get_event_breakdown`,
  `get_question_statistics`. Sin escritura, sin borrado, sin consulta individual.
- Se valida el encabezado de origen; los clientes de escritorio que no lo envían siguen pudiendo
  consultar, igual que en la variante Cloudflare.

## Seguridad y privacidad

- Almacenamiento privado: la credencial se usa solo en el servidor (OIDC del proyecto o token de
  entorno). Nada de claves en el navegador ni en el repositorio.
- Sin datos personales: el nombre de práctica es un alias ficticio; se rechazan correos, enlaces y
  números de documento.
- Se rechazan campos no previstos, se limitan tamaños (2 KB por evento) y duraciones imposibles.
- El tablero nunca muestra el identificador interno: usa un código corto de práctica.
- Permisos mínimos: la aplicación solo sube, lista y lee archivos de su tienda; no borra.
