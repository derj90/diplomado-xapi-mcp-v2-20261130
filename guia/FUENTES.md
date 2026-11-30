# Fuentes consultadas y alcance de reutilización
Revisión 30-11-2026. Referencias oficiales recuperadas con herramientas, no solo enlaces recordados.

- Cloudflare, Remote MCP Server: https://developers.cloudflare.com/agents/model-context-protocol/guides/remote-mcp-server/ — Wrangler, handler stateless, no auth demo y prueba Inspector.
- Cloudflare, createMcpHandler: https://developers.cloudflare.com/agents/model-context-protocol/apis/handler-api/ — factory SDK v2 y binding para datos persistentes.
- Cloudflare, DO storage: https://developers.cloudflare.com/durable-objects/best-practices/access-durable-objects-storage/ — new_sqlite_classes, SQLite y estado que persiste frente a memoria efímera.
- Cloudflare, pricing: https://developers.cloudflare.com/durable-objects/platform/pricing/ — Workers Free admite DO SQLite; exceder límites gratuitos falla; no garantiza que cualquier cuenta sea Free ni que un cupo de eventos elimine facturación.
- Cloudflare, CORS: https://developers.cloudflare.com/workers/examples/cors-header-proxy/ — preflight y Vary/ACAO. No se copió el comodín del proxy: el kit usa origen exacto.
- GitHub Pages: https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages — sitio estático, repo vs URL, project base path y disponibilidad por plan/repositorio.
- MCP actual: https://modelcontextprotocol.io/specification/2026-07-28/basic/transports — transporte y compatibilidad. La referencia usa SDK oficial que negocia era moderna/legacy; no copia un handshake manual viejo.
- SDK MCP v2 cliente: https://ts.sdk.modelcontextprotocol.io/v2/clients/connect — Client, StreamableHTTPClientTransport y conexión real.
- OpenAI conexión personalizada: https://developers.openai.com/api/docs/guides/custom-mcp-server — Plugins, instalación, selección en conversación, auth y permisos. No se presupone exclusión de cuenta gratuita.
- ADL xAPI Data: https://github.com/adlnet/xAPI-Spec/blob/master/xAPI-Data.md — identificadores de actividad, actor, statement/result/context y estructura. Se elige compatibilidad de statements 1.0.3 para el laboratorio; sin claim de LRS certificado ni de implementar API completa/última versión.
- W3C WCAG Quickref: https://www.w3.org/WAI/WCAG22/quickref/ — semántica, teclado, foco, contraste y reflujo; revisión parcial no certifica conformidad.

Paquetes comprobados por npm: agents 0.34.1 exige peer server/client MCP 2.4.0; Wrangler 4.169.1; Inspector 2.17.0. El ejemplo de documentación puede mostrar SDK 2.3.1: para reproducibilidad manda el peer exacto y lockfile probado, no mezclar versiones por copiar fragmentos.

## Material local leído (no todo se redistribuye)
ZIP exacto y guía completa; skills disena-objeto-registrable / conecta-tu-interactivo y HTML Convivencia en Downloads. Laboratorio original README+worker en el commit solicitado. Índices de derj-skills, derj-skills-transferencia, laboratorio-interactivos-educativos y learning-systems-lab; READMEs y selección de interacciones/accesibilidad/contenido-primero/metodología por capas. Reutilización de criterios, no extracción de código privado ni afirmación de auditoría exhaustiva de esos repos.

La guía oficial ADL web no cargó; se usó su repositorio oficial verificable. No se basa el resultado en esa página fallida.
