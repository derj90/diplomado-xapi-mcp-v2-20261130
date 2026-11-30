/*
  Servidor local que imita el despliegue en Vercel:
  sirve public/ y enruta /api/* y /mcp a las mismas funciones de api/.
  Sirve para probar sin ninguna cuenta externa.

  OJO: aquí los intentos se guardan en una carpeta local (MODO_LOCAL=1).
  Es solo una ayuda de prueba; en Vercel el almacenamiento real es Vercel Blob privado.
*/
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '..');
const publico = join(raiz, 'public');

const tipos = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml'
};

const cargarFuncion = (ruta) => import(new URL('../api/' + ruta + '.mjs', import.meta.url)).then(m => m.default);

export async function crearServidor() {
  const funciones = {
    '/api/config': await cargarFuncion('config'),
    '/api/event': await cargarFuncion('event'),
    '/api/summary': await cargarFuncion('summary'),
    '/api/breakdown': await cargarFuncion('breakdown'),
    '/api/questions': await cargarFuncion('questions'),
    '/api/participants': await cargarFuncion('participants'),
    '/api/participant': await cargarFuncion('participant'),
    '/api/mcp': await cargarFuncion('mcp')
  };

  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://' + (req.headers.host || '127.0.0.1'));
      let path = url.pathname;
      if (path === '/mcp') path = '/api/mcp';
      if (path === '/ia-inventa/resultados' || path === '/resultados') path = '/resultados.html';

      if (funciones[path]) return await funciones[path](req, res);

      if (req.method !== 'GET' && req.method !== 'HEAD') { res.writeHead(405); return res.end('Método no permitido'); }
      let archivo = normalize(join(publico, path === '/' ? 'index.html' : path));
      if (!archivo.startsWith(publico)) { res.writeHead(403); return res.end('No permitido'); }
      try {
        const s = await stat(archivo);
        if (s.isDirectory()) archivo = join(archivo, 'index.html');
      } catch {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
        return res.end('No encontrado');
      }
      const cuerpo = await readFile(archivo);
      res.writeHead(200, {
        'content-type': tipos[extname(archivo)] || 'application/octet-stream',
        'cache-control': 'no-store',
        'x-content-type-options': 'nosniff'
      });
      res.end(req.method === 'HEAD' ? undefined : cuerpo);
    } catch (e) {
      console.error('local', e);
      if (!res.headersSent) { res.writeHead(500, { 'content-type': 'application/json' }); res.end(JSON.stringify({ error: 'Fallo interno' })); }
      else res.end();
    }
  });
}

export async function iniciar(puerto = 0) {
  const servidor = await crearServidor();
  await new Promise(r => servidor.listen(puerto, '127.0.0.1', r));
  return { servidor, puerto: servidor.address().port };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.env.MODO_LOCAL = '1';
  process.env.ALMACEN_LOCAL_DIR ||= join(raiz, '.datos-locales');
  const { puerto } = await iniciar(Number(process.env.PORT) || 3000);
  console.log('Servidor local listo en http://127.0.0.1:' + puerto);
  console.log('Objeto:      http://127.0.0.1:' + puerto + '/ia-inventa/');
  console.log('Tablero:     http://127.0.0.1:' + puerto + '/ia-inventa/resultados');
  console.log('Servidor IA: http://127.0.0.1:' + puerto + '/mcp');
  console.log('Datos de prueba en .datos-locales (borra la carpeta para empezar de cero).');
  console.log('Esto es solo una prueba local: en Vercel el almacenamiento es Vercel Blob privado.');
}
