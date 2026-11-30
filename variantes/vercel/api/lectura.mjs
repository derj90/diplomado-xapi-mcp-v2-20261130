/*
  Lógica común de las consultas de solo lectura del tablero docente.
  Cada archivo de /api solo indica qué lectura corresponde.
*/
import { almacen } from '../lib/almacen.mjs';
import { leerResumen, leerBreakdown, leerPreguntas, leerParticipantes, leerParticipante } from '../lib/core.mjs';
import { proyecto } from '../lib/proyecto.mjs';
import { json } from '../lib/http.mjs';

const lecturas = {
  summary: leerResumen,
  breakdown: leerBreakdown,
  questions: leerPreguntas,
  participants: leerParticipantes
};

export async function responderLectura(req, res, tipo) {
  const url = new URL(req.url, 'http://local');
  const cfg = proyecto(url.searchParams.get('project'));
  if (!cfg) return json(res, 404, { error: 'Proyecto no disponible' });
  if (req.method !== 'GET') return json(res, 405, { error: 'Usa GET' });
  try {
    const store = almacen();
    if (tipo === 'participant') {
      const pid = String(url.searchParams.get('pid') || '');
      if (!/^[a-f0-9]{12}$/.test(pid)) return json(res, 404, { error: 'Participante no disponible' });
      const d = await leerParticipante(store, cfg, pid);
      return d ? json(res, 200, d) : json(res, 404, { error: 'Participante no disponible' });
    }
    return json(res, 200, await lecturas[tipo](store, cfg));
  } catch (e) {
    console.error(tipo, e.message);
    return json(res, 500, { error: 'No se pudo leer en este momento' });
  }
}
