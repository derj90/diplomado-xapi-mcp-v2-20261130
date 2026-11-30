/*
  Configuración del objeto educativo.
  lib/actividad.mjs NO se edita a mano: scripts/preparar.mjs lo copia desde la
  fuente compartida del repositorio (backend/src/actividad-ia.mjs), la misma que
  usa la variante Cloudflare. Así las dos rutas nunca se desalinean.
*/
import { cfg, projects } from './actividad.mjs';

export function proyecto(nombre) {
  const elegido = nombre || cfg.project;
  if (!Object.hasOwn(projects, elegido)) return null;
  return projects[elegido];
}

export const proyectoPorDefecto = cfg.project;
