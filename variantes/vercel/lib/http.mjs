/* Utilidades HTTP compartidas por las funciones de /api y el servidor local. */

const extras = () => (process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);

export function json(res, status, cuerpo, origin) {
  const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
  if (origin) { headers['access-control-allow-origin'] = origin; headers.vary = 'Origin'; }
  res.writeHead(status, headers);
  res.end(JSON.stringify(cuerpo));
}

// Devuelve el origen permitido, '' si la petición no trae Origin,
// o false si el origen no está autorizado.
export function origenPermitido(req) {
  const origin = req.headers.origin;
  if (!origin) return '';
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  const proto = req.headers['x-forwarded-proto'] || (req.socket && req.socket.encrypted ? 'https' : 'http');
  const propio = `${proto}://${host}`;
  if (origin === propio) return origin;
  return extras().includes(origin) ? origin : false;
}

export async function leerCuerpo(req, max) {
  if (req.body !== undefined && req.body !== null) {
    const raw = typeof req.body === 'string' ? req.body : JSON.stringify(req.body);
    if (Buffer.byteLength(raw) > max) { const e = new Error('Solicitud grande'); e.status = 413; throw e; }
    return raw;
  }
  const partes = [];
  let total = 0;
  for await (const trozo of req) {
    total += trozo.length;
    if (total > max) { const e = new Error('Solicitud grande'); e.status = 413; throw e; }
    partes.push(trozo);
  }
  return Buffer.concat(partes).toString('utf8');
}

export function responderPreflight(req, res) {
  const origin = origenPermitido(req);
  if (!origin) { json(res, 403, { error: 'Origen no permitido' }); return; }
  res.writeHead(204, {
    'access-control-allow-origin': origin,
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    'access-control-max-age': '600',
    vary: 'Origin'
  });
  res.end();
}
