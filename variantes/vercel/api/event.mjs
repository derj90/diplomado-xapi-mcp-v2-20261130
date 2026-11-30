import { almacen } from '../lib/almacen.mjs';
import { record } from '../lib/core.mjs';
import { proyecto } from '../lib/proyecto.mjs';
import { json, origenPermitido, leerCuerpo, responderPreflight } from '../lib/http.mjs';

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://local');
  const cfg = proyecto(url.searchParams.get('project'));

  if (req.method === 'OPTIONS') return responderPreflight(req, res);
  if (!cfg) return json(res, 404, { error: 'Proyecto no disponible' });
  if (req.method !== 'POST') return json(res, 405, { error: 'Usa POST' });

  const origin = origenPermitido(req);
  if (!origin) return json(res, 403, { error: 'Origen no permitido' });
  const responder = (v, s = 200) => json(res, s, v, origin);

  if (process.env.ESCRITURA_HASTA && !(Date.now() < Date.parse(process.env.ESCRITURA_HASTA))) {
    return responder({ error: 'La recepción de registros de este proyecto está cerrada (ESCRITURA_HASTA)' }, 410);
  }
  if (!String(req.headers['content-type'] || '').toLowerCase().startsWith('application/json')) {
    return responder({ error: 'Se requiere JSON' }, 415);
  }

  let b;
  try {
    b = JSON.parse(await leerCuerpo(req, 2048));
  } catch (e) {
    return responder({ error: e.message === 'Solicitud grande' ? 'Solicitud grande' : 'JSON inválido' }, e.status === 413 ? 413 : 400);
  }

  const base = (req.headers['x-forwarded-proto'] || (req.socket && req.socket.encrypted ? 'https' : 'http')) + '://' + (req.headers['x-forwarded-host'] || req.headers.host);
  try {
    const r = await record(almacen(), b, base, cfg);
    return responder(r, r.ok ? 200 : r.status || 400);
  } catch (e) {
    console.error('event', e.message);
    return responder({ error: 'No se pudo registrar en este momento' }, 500);
  }
}
