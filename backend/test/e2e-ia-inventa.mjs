// E2E aislado (local, sin producción) del objeto ia-inventa-respuestas v0.8.
import {createHash, randomUUID} from 'node:crypto';
const ORIGIN = process.env.ORIGIN || 'http://127.0.0.1:8788';
const PROJECT = 'ia-inventa-v1';
const actorDe = (nombre) => 'anon-' + createHash('sha256').update(ORIGIN + '|' + PROJECT + '|' + nombre.trim().toLowerCase()).digest('hex');
const SCREENS = Array.from({length: 21}, (_, i) => 'p-' + i);
const QS = [['d1', 'b'], ['d2', 'a'], ['d3', 'c'], ['d4', 'b'], ['d5', 'a']];
const post = async (body) => {
  const r = await fetch(ORIGIN + '/api/event?project=' + PROJECT, {
    method: 'POST', headers: {'content-type': 'application/json', origin: ORIGIN}, body: JSON.stringify(body)
  });
  const j = await r.json();
  if (!r.ok) throw new Error(JSON.stringify(j));
  return j;
};
const get = async (p) => { const r = await fetch(ORIGIN + p); return {status: r.status, body: await r.json()}; };

async function intento(nombre, {falla = false, completa = true, pantallas = SCREENS.length} = {}) {
  const actor = actorDe(nombre), session = randomUUID();
  await post({id: randomUUID(), project: PROJECT, session, actor, step: 'initialized', alias: nombre});
  for (let i = 0; i < pantallas; i++) await post({id: randomUUID(), project: PROJECT, session, actor, step: 'experienced', item: SCREENS[i]});
  for (const [item, ok] of QS) {
    let valor = ok;
    if (item === 'd1' && falla) { valor = 'a'; await post({id: randomUUID(), project: PROJECT, session, actor, step: 'answered', item, answer: valor}); await post({id: randomUUID(), project: PROJECT, session, actor, step: 'interacted', item: 'comprobar-d1'}); valor = ok; }
    await post({id: randomUUID(), project: PROJECT, session, actor, step: 'answered', item, answer: valor});
    await post({id: randomUUID(), project: PROJECT, session, actor, step: 'interacted', item: 'comprobar-' + item});
  }
  await post({id: randomUUID(), project: PROJECT, session, actor, step: 'interacted', item: 'explicacion'});
  for (let i = 1; i <= 4; i++) await post({id: randomUUID(), project: PROJECT, session, actor, step: 'interacted', item: 'autocotejo-' + i});
  if (completa) await post({id: randomUUID(), project: PROJECT, session, actor, step: 'completed'});
  return session;
}

// 1) recurso servido y assets
for (const p of ['/ia-inventa/', '/ia-inventa/app.js', '/ia-inventa/styles.css', '/ia-inventa/instrumentacion.js', '/ia-inventa/recursos/ilustraciones/p02-recurso-perfecto-v1.webp']) {
  const r = await fetch(ORIGIN + p);
  console.log('asset', p, r.status, r.headers.get('content-type'), (await r.arrayBuffer()).byteLength);
}
const html = await (await fetch(ORIGIN + '/ia-inventa/')).text();
console.log('index tiene 3 scripts defer:', (html.match(/defer/g) || []).length === 3, '| titulo:', html.includes('¿Por qué la IA inventa respuestas?'));

// 2) intentos sintéticos
await intento('Luna E2E', {falla: true});
await intento('Luna E2E');
await intento('Sol E2E', {pantallas: 3, completa: false});
const s = await get('/api/summary?project=' + PROJECT);
console.log('summary:', JSON.stringify({actores: s.body.practice_actors, ini: s.body.sessions_started, resp: s.body.sessions_answered, fin: s.body.sessions_completed, tasa: s.body.completion_rate_percent, media: s.body.average_final_score_percent}));
const b = await get('/api/breakdown?project=' + PROJECT);
console.log('breakdown:', JSON.stringify(b.body.counts), 'total', b.body.total, 'pantallas distintas', Object.keys(b.body.by_item).filter(k => /^p-\d+$/.test(k)).length);
const q = await get('/api/questions?project=' + PROJECT);
console.log('preguntas:', Object.keys(q.body.questions).join(','), '| d1 first_correct', q.body.questions.d1.first_correct_percent);
const ps = await get('/api/participants?project=' + PROJECT);
console.log('participantes:', ps.body.total, ps.body.participants.map(p => p.alias + ':' + p.intentos + 'i/' + p.completados + 'c/' + Math.round(p.avance_ultimo_intento * 100) + '%'));
const luna = ps.body.participants.find(p => p.alias === 'Luna E2E');
const det = await get('/api/participant?project=' + PROJECT + '&pid=' + luna.pid);
console.log('ficha:', det.body.alias, det.body.total_intentos, JSON.stringify(det.body.comparacion));

// 3) MCP lectura
const mcp = async (body) => { const r = await fetch(ORIGIN + '/mcp?project=' + PROJECT, {method: 'POST', headers: {'content-type': 'application/json', accept: 'application/json, text/event-stream'}, body: JSON.stringify(body)}); return {status: r.status, text: await r.text()}; };
const tools = await mcp({jsonrpc: '2.0', id: 1, method: 'tools/list', params: {}});
console.log('mcp tools:', tools.status, (tools.text.match(/get_activity_summary|get_event_breakdown|get_question_statistics/g) || []).join(','));
const call = await mcp({jsonrpc: '2.0', id: 2, method: 'tools/call', params: {name: 'get_activity_summary', arguments: {}}});
console.log('mcp summary:', call.status, call.text.includes('"practice_actors":2'));

// 4) fronteras
const bad = await fetch(ORIGIN + '/api/participant?project=' + PROJECT + '&pid=aaaaaaaaaaaa');
console.log('pid inexistente:', bad.status);
const cross = await fetch(ORIGIN + '/api/event?project=' + PROJECT, {method: 'POST', headers: {'content-type': 'application/json', origin: 'https://evil.example'}, body: '{}'});
console.log('origen ajeno:', cross.status);