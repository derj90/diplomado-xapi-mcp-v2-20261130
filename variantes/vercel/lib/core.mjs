/*
  Núcleo del registro xAPI y de las lecturas del tablero.

  Mismo contrato de eventos que la variante Cloudflare (backend/src/core.mjs),
  con almacenamiento en archivos: cada intento de práctica es un archivo con sus
  acciones. Los guardados usan el ETag del archivo (ifMatch) para no perder
  escrituras simultáneas; el tablero lee los archivos de intento, no una lectura
  por acción.
*/
import { createHash } from 'node:crypto';

export const steps = ['initialized', 'answered', 'completed', 'experienced', 'interacted'];

export function normalizarAlias(v) {
  if (v === undefined || v === null) return { vacio: true };
  if (typeof v !== 'string') return { error: 'Alias inválido' };
  const t = v.normalize('NFKC').replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!t) return { error: 'Alias vacío' };
  if (t.length > 40) return { error: 'Alias demasiado largo (máximo 40 caracteres)' };
  if (/[@<>]|https?:|www\./i.test(t)) return { error: 'Usa un alias ficticio, sin correo ni enlaces' };
  if (/^[\d.\-kK]+$/.test(t)) return { error: 'No uses un número de documento' };
  return { texto: t, norm: t.toLocaleLowerCase('es') };
}

const pidDe = (project, actor) => createHash('sha256').update('pid|' + project + '|' + actor).digest('hex').slice(0, 12);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const fail = (error, status = 400) => ({ ok: false, error, status });

export const cupos = () => ({
  intentos: Number(process.env.MAX_INTENTOS) || 45,
  intentosDia: Number(process.env.MAX_INTENTOS_DIA) || 40,
  eventosPorIntento: Number(process.env.MAX_EVENTOS_INTENTO) || 70
});

const rutaIntento = (project, session, fecha) => `${project}/intentos/${fecha}/${session}.json`;

export async function record(store, b, origin, cfg) {
  if (!b || Array.isArray(b) || typeof b !== 'object' || Object.keys(b).some(k => !['id', 'project', 'session', 'actor', 'step', 'item', 'answer', 'duration_ms', 'alias'].includes(k))) {
    return fail('Campos no admitidos');
  }
  const { id, project, session, actor, step } = b;
  const item = b.item ?? null;
  const ms = b.duration_ms ?? null;
  let answer = b.answer ?? null;
  const alias = normalizarAlias(b.alias);
  if (b.alias !== undefined && step !== 'initialized') return fail('El alias solo se envía al iniciar');
  if (b.alias !== undefined && alias.error) return fail(alias.error);
  if (typeof actor !== 'string' || !(/^anon-[a-f0-9]{64}$/.test(actor) || /^LAB-[0-9A-F]{8}$/.test(actor))) return fail('Identificación interna de práctica inválida');
  if (!uuid.test(id || '') || !uuid.test(session || '') || project !== cfg.project || !steps.includes(step)) return fail('Identificadores o evento inválidos');
  if (ms !== null && (!Number.isInteger(ms) || ms < 0 || ms > 7200000)) return fail('Duración inválida');

  const qcfg = cfg.questions.find(x => x.id === item);
  if (step === 'answered') {
    if (!qcfg || typeof answer !== 'string') return fail('Pregunta/alternativa inválida');
    if (qcfg.type === 'multiple-choice') {
      const selected = answer === '' ? [] : answer.split('[,]');
      if (new Set(selected).size !== selected.length || selected.some(x => !qcfg.options.some(o => o.id === x))) return fail('Multiselección inválida');
      answer = selected.sort().join('[,]');
    } else if (!qcfg.options.some(o => o.id === answer)) return fail('Pregunta/alternativa inválida');
  }
  if (step === 'experienced' && (!cfg.screens.includes(item) || answer !== null)) return fail('Pantalla inválida');
  if (step === 'interacted' && (!cfg.hints.includes(item) || answer !== null)) return fail('Ayuda inválida');
  if (['initialized', 'completed'].includes(step) && (item !== null || answer !== null)) return fail('Inicio/cierre no admiten respuesta');

  const payload = JSON.stringify({ project, session, actor, step, item, answer, duration_ms: ms });
  const limites = cupos();
  const hoy = new Date().toISOString().slice(0, 10);

  for (let intento = 0; intento < 6; intento++) {
    // Se busca el archivo del intento: primero el de hoy y, si no, los días previos.
    let actual = await store.leer(rutaIntento(project, session, hoy));
    if (!actual) {
      const previos = await store.listar(`${project}/intentos/`, 1000);
      const encontrado = previos.filter(x => x.pathname.endsWith('/' + session + '.json'))[0];
      if (encontrado) actual = await store.leer(encontrado.pathname);
    }

    const archivo = actual
      ? JSON.parse(actual.texto)
      : { v: 1, project, session, actor, alias: null, inicio: new Date().toISOString(), cerrado: false, eventos: [] };
    const previo = archivo.eventos.find(e => e.id === id);
    if (previo) {
      if (previo.payload !== payload) return fail('Id reutilizado con otro contenido', 409);
      return { ok: true, duplicate: true, id, score: previo.score, ordinal: previo.ordinal, feedback: qcfg?.feedback?.[answer] ?? null };
    }
    if (archivo.actor !== actor) return fail('El actor no puede cambiar dentro del mismo intento', 409);
    if (step === 'initialized' && archivo.eventos.some(e => e.step === 'initialized')) return fail('Intento ya iniciado: reenvía el mismo id', 409);
    if (step !== 'initialized' && !archivo.eventos.some(e => e.step === 'initialized')) return fail('Primero inicia', 409);
    if (archivo.cerrado) return fail('Intento cerrado: crea otro UUID', 409);
    if (archivo.eventos.length >= limites.eventosPorIntento) return fail('Este intento alcanzó el máximo de acciones registradas', 429);

    const answers = archivo.eventos.filter(e => e.step === 'answered');
    if (step === 'completed' && cfg.questions.some(x => !answers.some(e => e.item === x.id))) return fail('Faltan decisiones', 409);

    if (step === 'initialized') {
      const todos = await store.listar(`${project}/intentos/`, 1000);
      const delDia = todos.filter(x => x.pathname.startsWith(`${project}/intentos/${hoy}/`));
      if (todos.length >= limites.intentos || delDia.length >= limites.intentosDia) return fail('Cupo sintético alcanzado', 429);
    }

    const at = new Date().toISOString();
    let score = null, ordinal = null;
    if (step === 'answered') {
      ordinal = answers.filter(e => e.item === item).length + 1;
      if (qcfg.correct !== null && qcfg.correct !== undefined) score = answer === qcfg.correct ? 100 : 0;
    }
    if (step === 'completed') {
      const graded = cfg.questions.filter(x => x.correct != null).map(x => answers.filter(a => a.item === x.id).at(-1).score);
      score = graded.length ? graded.reduce((a, b2) => a + b2, 0) / graded.length : null;
    }

    const root = origin + '/actividad/' + project;
    const objectId = item
      ? root + '/' + (step === 'answered' ? 'pregunta/' : step === 'interacted' ? 'ayuda/' : 'pantalla/') + item
      : root;
    const st = {
      id,
      actor: { objectType: 'Agent', account: { homePage: origin, name: actor } },
      verb: { id: 'http://adlnet.gov/expapi/verbs/' + step, display: { es: step } },
      object: { id: objectId, objectType: 'Activity', definition: { name: { es: qcfg?.prompt ?? item ?? cfg.title } } },
      context: { registration: session },
      timestamp: at,
      version: '1.0.3'
    };
    if (item) st.context.contextActivities = { parent: [{ id: root, objectType: 'Activity' }] };
    if (step === 'answered') {
      st.object.definition.type = 'http://adlnet.gov/expapi/activities/cmi.interaction';
      st.object.definition.interactionType = 'choice';
      st.object.definition.choices = qcfg.options.map(o => ({ id: o.id, description: { es: o.text ?? o.id } }));
      if (qcfg.correct != null) st.object.definition.correctResponsesPattern = [qcfg.correct];
      st.result = { response: answer };
      st.context.extensions = { [origin + '/xapi/extensions/response-number']: ordinal };
    }
    if (step === 'completed') st.result = { completion: true };
    if (score !== null) st.result = { ...st.result, success: score === 100, score: { raw: score, min: 0, max: 100, scaled: score / 100 } };
    if (ms !== null) st.result = { ...st.result, duration: 'PT' + (ms / 1000) + 'S' };

    archivo.eventos.push({ id, step, item, answer, score, ordinal, at, duration_ms: ms, payload, statement: JSON.stringify(st) });
    if (step === 'initialized' && alias.texto) archivo.alias = alias.texto;
    if (step === 'completed') archivo.cerrado = true;

    const escrito = await store.poner(rutaIntento(project, session, String(archivo.inicio).slice(0, 10)), JSON.stringify(archivo), actual ? actual.etag : null);
    if (escrito.conflicto) continue; // otra petición guardó antes: se reintenta con datos frescos
    return { ok: true, id, score, ordinal, feedback: qcfg?.feedback?.[answer] ?? null };
  }
  return fail('El intento está recibiendo muchos cambios a la vez; reintenta', 409);
}

/* ---------- lecturas del tablero ---------- */

const meta = (cfg) => ({
  project: cfg.project,
  data_type: 'synthetic-laboratory',
  source: 'Archivos de intento en Vercel Blob (almacenamiento privado)',
  generated_at: new Date().toISOString(),
  note: 'Intentos ficticios, no personas. Finalizar o usar ayudas no demuestra aprendizaje.'
});

export async function leerIntentos(store, project) {
  const lista = await store.listar(`${project}/intentos/`, 1000);
  const intentos = [];
  for (let i = 0; i < lista.length; i += 20) {
    const lote = await Promise.all(lista.slice(i, i + 20).map(async x => {
      try {
        const r = await store.leer(x.pathname);
        return r ? JSON.parse(r.texto) : null;
      } catch { return null; }
    }));
    for (const a of lote) if (a && Array.isArray(a.eventos)) intentos.push(a);
  }
  return intentos;
}

const filas = (intentos) => intentos.flatMap(a => a.eventos.map(e => ({ ...e, actor: a.actor, session: a.session })));

export function breakdown(rows, cfg) {
  const counts = Object.fromEntries(steps.map(s => [s, 0]));
  for (const r of rows) counts[r.step] = (counts[r.step] || 0) + 1;
  const by_item = {};
  for (const r of rows) {
    if (r.item === null || r.item === undefined) continue;
    by_item[r.item] ??= {};
    by_item[r.item][r.step] = (by_item[r.item][r.step] || 0) + 1;
  }
  return { ...meta(cfg), counts, by_item, total: Object.values(counts).reduce((a, b) => a + b, 0) };
}

export function summary(rows, cfg) {
  const n = (s) => new Set(rows.filter(r => r.step === s).map(r => r.session)).size;
  const completed = rows.filter(r => r.step === 'completed' && r.score !== null);
  const actors = [...new Set(rows.filter(r => r.actor && r.step === 'initialized').map(r => r.actor))];
  const repeat = actors.filter(a => new Set(rows.filter(r => r.actor === a && r.step === 'initialized').map(r => r.session)).size > 1);
  return {
    ...meta(cfg),
    practice_actors: actors.length,
    practice_actors_with_multiple_attempts: repeat.length,
    identity_note: 'Alias ficticios autoidentificados mediante identificador interno; no autentican personas ni equivalen a estudiantes únicos.',
    sessions_started: n('initialized'),
    sessions_answered: n('answered'),
    sessions_completed: n('completed'),
    completion_rate_percent: n('initialized') ? 100 * n('completed') / n('initialized') : null,
    completion_denominator: n('initialized'),
    average_final_score_percent: completed.length ? completed.reduce((s, r) => s + r.score, 0) / completed.length : null,
    score_denominator: completed.length,
    score_policy: 'Media del último puntaje por pregunta evaluable, solo intentos completados. No es nota estudiantil.'
  };
}

export function questionStatistics(rows, cfg) {
  const questions = Object.fromEntries(cfg.questions.map(qq => {
    const rs = rows.filter(r => r.step === 'answered' && r.item === qq.id);
    const first = rs.filter(r => r.ordinal === 1);
    const sessions = new Set(rs.map(r => r.session));
    const retry = [...sessions].filter(s => rs.filter(r => r.session === s).length > 1);
    const corrected = [...sessions].filter(s => {
      const a = rs.filter(r => r.session === s);
      return a[0].score === 0 && a.some(r => r.score === 100);
    });
    return [qq.id, {
      answers: rs.length,
      attempts: sessions.size,
      distribution: Object.fromEntries(qq.options.map(o => [o.id, rs.filter(r => qq.type === 'multiple-choice' ? String(r.answer).split('[,]').includes(o.id) : r.answer === o.id).length])),
      first_response_denominator: first.length,
      first_correct_percent: qq.correct != null && first.length ? 100 * first.filter(r => r.score === 100).length / first.length : null,
      attempts_with_retries: retry.length,
      corrected_after_error: qq.correct != null ? corrected.length : null
    }];
  }));
  return { ...meta(cfg), questions };
}

export function participants(rows, intentos, cfg) {
  const totalPreg = cfg.questions.length;
  const actores = [...new Map(intentos.map(a => [a.actor, a])).values()];
  const lista = actores.map(a0 => {
    const propios = intentos.filter(a => a.actor === a0.actor);
    const propias = rows.filter(r => r.actor === a0.actor);
    const sesiones = propios.map(a => a.session);
    const cerradas = propios.filter(a => a.eventos.some(e => e.step === 'completed'));
    const ultimo = propios.slice().sort((a, b) => String(a.inicio).localeCompare(String(b.inicio))).at(-1);
    const respondidas = new Set(ultimo.eventos.filter(e => e.step === 'answered').map(e => e.item)).size;
    const cierre = ultimo.eventos.find(e => e.step === 'completed');
    const alias = propios.slice().sort((a, b) => String(a.inicio).localeCompare(String(b.inicio))).at(-1).alias;
    const primer = propias.reduce((x, r) => (String(r.at) < String(x) ? r.at : x), propios[0].inicio);
    return {
      pid: pidDe(cfg.project, a0.actor),
      alias: alias || 'Sin nombre',
      intentos: sesiones.length,
      completados: cerradas.length,
      estado: cerradas.length === sesiones.length && sesiones.length ? 'con_cierre' : 'sin_cierre',
      primer_registro: primer,
      ultimo_registro: propias.reduce((x, r) => (String(r.at) > String(x) ? r.at : x), propios[0].inicio),
      respuestas_ultimo_intento: respondidas,
      preguntas: totalPreg,
      avance_ultimo_intento: totalPreg ? respondidas / totalPreg : 0,
      puntaje_ultimo_intento: cierre ? cierre.score : null
    };
  }).sort((a, b) => String(a.primer_registro).localeCompare(String(b.primer_registro)));
  return { ...meta(cfg), total: lista.length, participants: lista };
}

export function participantDetail(rows, intentos, cfg, pid) {
  const actor = (intentos.find(a => pidDe(cfg.project, a.actor) === pid) || {}).actor;
  if (!actor) return null;
  const propios = intentos.filter(a => a.actor === actor).sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
  const sesiones = [...new Set(propios.map(a => a.session))];
  const intentosSalida = sesiones.map((s, n) => {
    const rs = rows.filter(r => r.session === s);
    const ini = rs.find(r => r.step === 'initialized');
    const fin = rs.find(r => r.step === 'completed');
    const porPregunta = [];
    for (const qq of cfg.questions) {
      const resp = rs.filter(r => r.step === 'answered' && r.item === qq.id);
      if (!resp.length) continue;
      const primera = resp[0];
      porPregunta.push({
        pregunta: qq.id,
        tipo: qq.correct != null ? 'evaluable' : (qq.id.startsWith('autocotejo') ? 'autocotejo' : 'diagnostica'),
        valor: primera.answer,
        acierto_primero: qq.correct != null ? primera.score === 100 : null,
        reintentos: resp.slice(1).map(r => ({ valor: r.answer, acierto: qq.correct != null ? r.score === 100 : null, hora: r.at })),
        hora: primera.at
      });
    }
    return {
      n: n + 1,
      session: s,
      inicio: ini ? ini.at : (rs[0] ? rs[0].at : null),
      fin: fin ? fin.at : null,
      completo: !!fin,
      puntaje: fin ? fin.score : null,
      respuestas: porPregunta,
      pantallas: rs.filter(r => r.step === 'experienced').map(r => ({ id: r.item, hora: r.at })),
      ayudas: rs.filter(r => r.step === 'interacted').map(r => ({ id: r.item, hora: r.at }))
    };
  });
  const a = intentosSalida[0], b = intentosSalida[intentosSalida.length - 1];
  let mejoro = 0, empeoro = 0, sinCambio = 0, noComparable = intentosSalida.length < 2 ? cfg.questions.length : 0;
  if (intentosSalida.length > 1) {
    for (const qq of a.respuestas) {
      const o = b.respuestas.find(x => x.pregunta === qq.pregunta);
      if (!o) { noComparable++; continue; }
      if (qq.acierto_primero === null || o.acierto_primero === null) { noComparable++; continue; }
      if (!qq.acierto_primero && o.acierto_primero) mejoro++;
      else if (qq.acierto_primero && !o.acierto_primero) empeoro++;
      else sinCambio++;
    }
  }
  return { ...meta(cfg), pid, alias: propios.at(-1).alias || 'Sin nombre', total_intentos: sesiones.length, comparacion: { mejoro, empeoro, sin_cambio: sinCambio, no_comparable: noComparable }, intentos: intentosSalida };
}

export async function leerResumen(store, cfg) { return summary(filas(await leerIntentos(store, cfg.project)), cfg); }
export async function leerBreakdown(store, cfg) { return breakdown(filas(await leerIntentos(store, cfg.project)), cfg); }
export async function leerPreguntas(store, cfg) { return questionStatistics(filas(await leerIntentos(store, cfg.project)), cfg); }
export async function leerParticipantes(store, cfg) {
  const intentos = await leerIntentos(store, cfg.project);
  return participants(filas(intentos), intentos, cfg);
}
export async function leerParticipante(store, cfg, pid) {
  const intentos = await leerIntentos(store, cfg.project);
  return participantDetail(filas(intentos), intentos, cfg, pid);
}
