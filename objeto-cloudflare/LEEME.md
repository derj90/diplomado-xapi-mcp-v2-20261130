# Publicación de práctica
Objeto de 21 pantallas: ¿Por qué la IA inventa respuestas?
Este paquete ya está preparado; no modifiques ni reconstruyas el objeto. Solo datos ficticios. No necesitas GitHub, ni otra base de datos, ni pagar. No copies credenciales al chat. El tablero es de práctica, no está autenticado. Los registros usan estructura xAPI 1.0.3; no es un LRS conforme.

## Ruta Cloudflare
1. Extrae la carpeta. Usa una cuenta propia Workers Free; cambia el nombre placeholder en wrangler.jsonc por un nombre de Worker nuevo y único. No uses el proyecto del autor.
2. El asistente instala las dependencias mediante `npm ci`, autentica con Wrangler si es necesario (`npx wrangler login`) y verifica el destino propio.
3. Publica mediante `npm run deploy` o herramienta equivalente que conserve el Worker, sus assets y el Durable Object SQLite. No usar Pages estático ni mezclar con Vercel.
4. Abre /ia-inventa/ y /ia-inventa/resultados en la URL real. Usa alias ficticio, responde, corrige, termina y comprueba el registro tras recargar. MCP opcional: /mcp (o /mcp?project=ia-inventa-v1).
El paquete tiene un tope propio de 1200 eventos, no una cuota del proveedor; no hay fecha de corte. No actives pagos ni pegues credenciales en el chat. Si el asistente no puede desplegar, pide el paso humano exacto.
