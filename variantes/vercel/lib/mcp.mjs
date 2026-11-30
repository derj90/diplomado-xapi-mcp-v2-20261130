/*
  Servidor MCP de solo lectura por HTTP (Streamable HTTP).
  Expone las mismas tres consultas agregadas que la variante Cloudflare.
  Como cada función de Vercel es independiente, se usa el modo sin sesión:
  cada petición crea su servidor y lo cierra al terminar.
*/
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { leerResumen, leerBreakdown, leerPreguntas } from './core.mjs';

const herramientas = [
  ['get_activity_summary', leerResumen, 'Consulta cuántos códigos de práctica e intentos iniciaron, respondieron y finalizaron. Tasa = finalizados/iniciados; media final solo de intentos completados, con denominadores. Son datos sintéticos, no estudiantes únicos.'],
  ['get_event_breakdown', leerBreakdown, 'Consulta el total de registros sintéticos y conteos initialized, answered, experienced, interacted y completed. Reintentos cuentan como respuestas nuevas; no devuelve registros o códigos individuales.'],
  ['get_question_statistics', leerPreguntas, 'Consulta distribución de alternativas y primera respuesta por pregunta, porcentaje de primer acierto con denominador, intentos con reintentos y corrección tras error. Solo agregados sintéticos; no infiere aprendizaje ni causalidad.']
];

export async function manejarMcp(req, res, cuerpo, store, cfg) {
  const servidor = new McpServer(
    { name: 'educativo-' + cfg.project, version: '2.0.0' },
    { instructions: 'Datos sintéticos de ' + cfg.project + ', guardados en Vercel Blob privado del propio proyecto. Para una consulta general usa get_activity_summary y get_event_breakdown; para revisar decisiones y reintentos usa get_question_statistics. Reporta denominadores y fecha, distingue intentos y códigos de práctica de personas. Finalización o uso de pista no demuestran aprendizaje. Solo agregados: no hay herramientas de escritura, borrado ni consulta individual.' }
  );

  for (const [nombre, leer, description] of herramientas) {
    servidor.registerTool(
      nombre,
      { description, inputSchema: {}, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } },
      async () => {
        const data = JSON.parse(JSON.stringify(await leer(store, cfg)));
        return { content: [{ type: 'text', text: JSON.stringify(data) }], structuredContent: data };
      }
    );
  }

  const transporte = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.on('close', () => { transporte.close().catch(() => {}); servidor.close().catch(() => {}); });
  await servidor.connect(transporte);
  await transporte.handleRequest(req, res, cuerpo);
}
