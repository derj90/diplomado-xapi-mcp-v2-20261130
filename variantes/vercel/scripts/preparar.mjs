/*
  Copia los archivos compartidos del repositorio a esta variante.
  No se edita nada a mano: la fuente sigue siendo única (backend/ del repo).

  - backend/public/            → public/           (objeto de 21 pantallas, tablero, estilos)
  - backend/src/actividad-ia.mjs → lib/actividad.mjs (preguntas, pantallas y ayudas)

  Se ejecuta automáticamente en el build de Vercel (package.json → build / vercel.json).
*/
import { cp, mkdir, copyFile, access, readdir } from 'node:fs/promises';
import { constants } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raizVariante = resolve(aqui, '..');
const raizRepo = resolve(raizVariante, '..', '..');
export const origenPublico = join(raizRepo, 'backend', 'public');
export const origenConfig = join(raizRepo, 'backend', 'src', 'actividad-ia.mjs');

const modoVerificar = process.argv.includes('--verificar');

async function existe(p) {
  try { await access(p, constants.R_OK); return true; } catch { return false; }
}

const destinoPublico = join(raizVariante, 'public');
const destinoConfig = join(raizVariante, 'lib', 'actividad.mjs');

const fuentesDisponibles = (await existe(origenPublico)) && (await existe(origenConfig));

// Despliegue directo desde una carpeta autónoma preparada a partir del ZIP.
// No sobrescribir activos personalizados si las fuentes compartidas no están presentes.
if (modoVerificar || !fuentesDisponibles) {
  const faltan = [];
  if (!(await existe(destinoPublico))) faltan.push('public/');
  if (!(await existe(join(destinoPublico, 'ia-inventa', 'index.html')))) faltan.push('public/ia-inventa/index.html');
  if (!(await existe(join(destinoPublico, 'resultados.html')))) faltan.push('public/resultados.html');
  if (!(await existe(destinoConfig))) faltan.push('lib/actividad.mjs');
  if (faltan.length) { console.error('Faltan archivos preparados: ' + faltan.join(', ') + '. Ejecuta npm run preparar desde el ZIP completo y copia la carpeta resultante.'); process.exit(1); }
  console.log('Verificación OK: activos y configuración preparados.');
  process.exit(0);
}

await mkdir(destinoPublico, { recursive: true });
await cp(origenPublico, destinoPublico, { recursive: true, force: true });
await mkdir(dirname(destinoConfig), { recursive: true });
await copyFile(origenConfig, destinoConfig);

const cuenta = async (dir) => (await readdir(dir, { withFileTypes: true })).reduce(async (acc, e) => {
  const n = await acc;
  return n + (e.isDirectory() ? await cuenta(join(dir, e.name)) : 1);
}, Promise.resolve(0));

console.log('Activos copiados a public/ (' + (await cuenta(destinoPublico)) + ' archivos).');
console.log('Configuración copiada a lib/actividad.mjs (proyecto ia-inventa-v1).');
console.log('Listo. Para probar en tu computador: npm run local');
