import { almacen } from '../lib/almacen.mjs';
import { manejarMcp } from '../lib/mcp.mjs';
import { proyecto } from '../lib/proyecto.mjs';
import { json, origenPermitido, leerCuerpo } from '../lib/http.mjs';

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://local');
  const cfg = proyecto(url.searchParams.get('project'));
  if (!cfg) return json(res, 404, { error: 'Proyecto no disponible' });

  // Se valida el origen para que una web ajena no use este servidor desde el navegador.
  // Los clientes MCP de escritorio llaman desde el sistema y no envían Origin.
  if (origenPermitido(req) === false) return json(res, 403, { error: 'Origen no permitido' });
  if (!['POST', 'GET', 'DELETE'].includes(req.method)) return json(res, 405, { error: 'Método no permitido' });

  try {
    let cuerpo;
    if (req.method === 'POST') {
      const raw = await leerCuerpo(req, 32768);
      try { cuerpo = JSON.parse(raw); } catch { return json(res, 400, { jsonrpc: '2.0', error: { code: -32700, message: 'JSON inválido' }, id: null }); }
    }
    return await manejarMcp(req, res, cuerpo, almacen(), cfg);
  } catch (e) {
    console.error('mcp', e.message);
    if (!res.headersSent) return json(res, 500, { jsonrpc: '2.0', error: { code: -32603, message: 'Fallo interno' }, id: null });
    res.end();
  }
}
