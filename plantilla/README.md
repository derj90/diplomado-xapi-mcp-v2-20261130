# Plantilla / backend aislado

No copies esta carpeta encima de un proyecto existente: primero usa el orquestador. Para un recurso Pages ya creado, conserva su frontend y usa esta referencia solo como backend si no tiene uno.

Instrucciones completas: [guía del agente](../guia/GUIA-AGENTE.md), [adaptación Pages](../guia/ADAPTAR-PAGES.md), [identidad](../guia/IDENTIDAD.md) y [contrato](../guia/CONTRATO-EVENTOS.md).

Esta es la ruta **solo Cloudflare**. Si elegiste Vercel, no uses esta carpeta: ve a [`variantes/vercel/`](../variantes/vercel/README.md).

## Publicación directa desde ZIP (sin GitHub)

Extrae la carpeta `plantilla/`, verifica cuenta Cloudflare Free y nombre propio en `wrangler.jsonc`, instala dependencias con `npm ci` y publica mediante `npm run deploy` con acceso autorizado. El Worker sirve sus propios assets y almacena en Durable Object SQLite: no necesita Pages ni repositorio. Abre la URL HTTPS devuelta, comprueba el objeto que realmente contiene la plantilla, realiza un recorrido ficticio, consulta `/resultados` y el MCP del proyecto. Si tu asistente no puede ejecutar Wrangler o una herramienta equivalente, deja la carpeta lista y el paso exacto pendiente. La plantilla conserva objetos anteriores al ejemplo de 21 pantallas del autor; no afirmar que son idénticos.

## Pruebas técnicas opcionales (desarrollo y diagnóstico)

Los cupos y la fecha de cierre de la demo del autor **no están en esta plantilla**: revisa `wrangler.jsonc`
y `src/core.mjs`. Por defecto la plantilla no tiene fecha de corte y usa topes de práctica.

```sh
npm ci
npm test
npm run check
npm run dev
```

En otra terminal, `npm run smoke`. Para cruce de orígenes y navegador: comandos específicos en ADAPTAR-PAGES.md. No publicar sin comprobar nombre propio, cuenta autorizada, costos y permisos. `npm run deploy` sí tiene efectos remotos; `npm run check` no publica.

Fuente completa y lockfile incluidos; `npm ci` requiere Internet. No hay credenciales ni dependencias de repositorios privados en esta carpeta. El runtime original de Convivencia no se modifica: la copia se sirve con un adaptador e identificación de práctica añadidos.
