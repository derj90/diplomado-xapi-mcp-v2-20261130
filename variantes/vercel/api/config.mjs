import { proyecto } from '../lib/proyecto.mjs';
import { json } from '../lib/http.mjs';

export default function handler(req, res) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Usa GET' });
  const url = new URL(req.url, 'http://local');
  const cfg = proyecto(url.searchParams.get('project'));
  if (!cfg) return json(res, 404, { error: 'Proyecto no disponible' });
  return json(res, 200, {
    project: cfg.project,
    title: cfg.title,
    objective: cfg.objective,
    intro: cfg.intro,
    questions: cfg.questions.map(({ correct, feedback, ...q }) => q)
  });
}
