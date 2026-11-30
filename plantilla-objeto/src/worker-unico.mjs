// Worker de un solo archivo: los registros viven en el Durable Object de la cuenta propia
// y las pantallas del objeto se leen desde la plantilla pública del repositorio.
import base, {EventStore} from './worker.mjs';
export {EventStore};
const ORIGEN = 'https://raw.githubusercontent.com/derj90/diplomado-xapi-mcp-v2-20261130/main/plantilla-objeto/public';
const TIPOS = {html:'text/html; charset=utf-8',js:'application/javascript; charset=utf-8',mjs:'application/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json; charset=utf-8',xml:'application/xml; charset=utf-8',webp:'image/webp',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',svg:'image/svg+xml',ico:'image/x-icon',md:'text/plain; charset=utf-8'};
const ASSETS = {async fetch(req){
  const u = new URL(req.url);
  let ruta = u.pathname.endsWith('/') ? u.pathname + 'index.html' : u.pathname;
  const r = await fetch(ORIGEN + ruta, {cf:{cacheTtl:300, cacheEverything:true}});
  if (!r.ok) return new Response('No encontrado', {status:404});
  const ext = (ruta.split('.').pop() || '').toLowerCase();
  return new Response(r.body, {status:200, headers:{'content-type': TIPOS[ext] || 'application/octet-stream', 'cache-control':'public, max-age=300'}});
}};
export default {fetch(req, env, ctx){ return base.fetch(req, {...env, ASSETS}, ctx); }};
