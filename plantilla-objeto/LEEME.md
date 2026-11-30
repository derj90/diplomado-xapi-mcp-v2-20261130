# Plantilla: objeto con registro xAPI, tablero y MCP

Objeto de 21 pantallas "¿Por qué la IA inventa respuestas?". Registra cada acción con estructura xAPI 1.0.3 en tu propia cuenta de Cloudflare (Durable Object, plan gratuito). No necesitas GitHub, terminal ni base de datos aparte. Solo datos ficticios.

## Práctica (IA web + conector Cloudflare)

1. **Cuenta**: crea tu cuenta gratuita en cloudflare.com y confirma el correo.
2. **Conector**: en tu IA web, agrega un conector MCP nuevo con la URL `https://mcp.cloudflare.com/mcp` y autoriza tu cuenta de Cloudflare cuando lo pida.
3. **Publicar**: pega en el chat el contenido de `PROMPT-PUBLICAR.txt`. La IA publica y te entrega tres enlaces: objeto, tablero y MCP.
4. **Probar**: abre el objeto, usa un nombre ficticio, responde, corrige una respuesta y termina. Recarga el tablero: tu recorrido tiene que aparecer.
5. **MCP**: en tu IA web, agrega un conector nuevo con el enlace `/mcp` que te entregó (sin autenticación). Luego pregúntale: "Con el conector de mi objeto, dame el resumen de la actividad y la estadística de cada pregunta. Distingue uso, desempeño y aprendizaje."

## Skills y orden de uso

| Orden | Skill (carpeta `skills/` del repo) | Cuándo |
|---|---|---|
| 1 | `PROMPT-PUBLICAR.txt` (esta carpeta) | Hoy: publicar la plantilla tal cual |
| 2 | `mcp-educativo` | Hoy: consultar los registros desde la IA |
| 3 | `proyecto-educativo-integrado` | Después: coordinar la adaptación a un objeto propio |
| 4 | `diseno-objetos-aprendizaje` | Después: cambiar contenidos y preguntas |
| 5 | `instrumentacion-xapi` | Después: decidir qué acciones nuevas registrar |

## Reusar como base

- `public/ia-inventa/`: pantallas, estilos e imágenes del objeto.
- `src/actividad-ia.mjs`: preguntas, respuestas correctas y retroalimentación (lo que lee el registro).
- `src/`: Worker, registro y MCP. `worker.js` es el mismo código empaquetado en un archivo.
- Para publicar una versión adaptada, se reempaqueta con `npx wrangler deploy` desde esta carpeta.

El tablero es de práctica y no tiene autenticación. Los registros siguen la estructura xAPI, pero esto no es un LRS conforme.
