/* Tablero único de seguimiento · resultados.js
   Pestañas: resumen del grupo, estudiantes y ficha individual.
   Todo se lee de la MISMA base real: /api/{summary,breakdown,questions,participants,participant,config}. */
'use strict';

const ETIQUETAS = window.ETIQUETAS_OBJETOS || {};
const ACCIONES = {
  initialized: { nombre: 'Comenzó la actividad', desc: 'Escribió su nombre de práctica y entró.' },
  answered: { nombre: 'Respondió una pregunta', desc: 'Eligió una alternativa; si volvió a intentarlo, cada intento cuenta.' },
  completed: { nombre: 'Terminó la actividad', desc: 'Llegó al final del recorrido.' },
  experienced: { nombre: 'Vio una pantalla', desc: 'Se mostró el contenido; no prueba que lo haya leído.' },
  interacted: { nombre: 'Abrió un apoyo', desc: 'Revisó una ayuda o la retroalimentación de su respuesta.' }
};
const TIPOS = { evaluable: 'Desafío evaluable', diagnostica: 'Pregunta diagnóstica', autocotejo: 'Autocotejo', contenido: 'Contenido', feedback: 'Retroalimentación', ayuda: 'Apoyo' };

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat('es-CL');
const pct = (v, d = 1) => v === null || v === undefined || !isFinite(v) ? null : v.toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d }) + ' %';
const fechaCorta = (iso) => { try { return new Date(iso).toLocaleString('es-CL', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }); } catch { return iso || '—'; } };
const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt !== undefined && txt !== null) n.textContent = txt; return n; };

function etiquetaDe(proyecto, id) {
  const m = ETIQUETAS[proyecto] || {};
  if (m.preguntas && m.preguntas[id]) return { texto: m.preguntas[id].etiqueta, tipo: m.preguntas[id].tipo, opciones: m.preguntas[id].opciones };
  if (m.pantallas && m.pantallas[id]) return { texto: m.pantallas[id], tipo: 'contenido', opciones: null };
  if (m.ayudas && m.ayudas[id]) return { texto: m.ayudas[id], tipo: 'feedback', opciones: null };
  return { texto: id, tipo: 'desconocido', opciones: null };
}
function textoOpcion(proyecto, qid, valor) {
  if (valor === null || valor === undefined || valor === '') return '—';
  const meta = etiquetaDe(proyecto, qid);
  if (!meta.opciones) return String(valor);
  if (qid === 'declaracion') return String(valor).split('[,]').map(v => meta.opciones[v] || v).join(' + ');
  return meta.opciones[valor] || String(valor);
}
function claseBarra(p) { return p === null ? 'vacia' : p >= 70 ? 'ok' : p >= 40 ? 'alerta' : 'mal'; }
function marca(v) { return v === null || v === undefined ? '·' : v ? '✓' : '✗'; }
function totalPreguntas() { const m = ETIQUETAS[estado.proyecto]; return m ? Object.keys(m.preguntas).length : 0; }

let estado = { proyecto: 'ia-inventa-v1', datos: null, orden: { campo: 'label', dir: 1 }, filtro: 'todas', pid: null, cargando: false };
let busqueda = '';

/* ---------- pestañas ---------- */
function activarTab(nombre) {
  for (const t of ['resumen', 'participantes', 'ficha']) {
    const boton = $('tabbtn-' + t), panel = $('panel-' + t);
    if (boton) { boton.setAttribute('aria-selected', String(t === nombre)); boton.tabIndex = t === nombre ? 0 : -1; }
    if (panel) panel.hidden = t !== nombre;
  }
  const b = $('tabbtn-' + nombre);
  if (b) { try { b.focus({ preventScroll: true }); } catch { b.focus(); } }
  window.scrollTo(0, 0);
}

/* ---------- estados ---------- */
function pastilla(texto, clase) { const p = $('pastilla-estado'); p.textContent = texto; p.className = 'pastilla ' + clase; }
function mostrarCargando() {
  const z = $('zona-estado'); z.replaceChildren();
  const s = el('section', 'seccion'), p = el('div', 'estado-panel');
  p.append(el('h3', null, 'Cargando el tablero…'), el('p', null, 'Preparando el resumen de la actividad y los nombres de práctica.'));
  s.append(p); z.append(s); z.hidden = false; $('contenido').hidden = true; pastilla('Cargando', 'vacio'); $('fecha-datos').textContent = '—';
}
function mostrarError(mensaje) {
  const z = $('zona-estado'); z.replaceChildren();
  const s = el('section', 'seccion'), p = el('div', 'estado-panel error');
  p.append(el('h3', null, 'No se pudieron cargar los datos'));
  p.append(el('p', null, 'El tablero no muestra cifras si la consulta falla. Revisa la conexión e intenta actualizar.'));
  const b = el('button', 'sec', 'Volver a intentar'); b.type = 'button'; b.style.marginTop = '14px';
  b.addEventListener('click', () => cargar(estado.proyecto));
  p.append(b); s.append(p); z.append(s); z.hidden = false; $('contenido').hidden = true; pastilla('No se pudo cargar', 'error');
  if (mensaje) console.error(mensaje);
}
function mostrarVacio() {
  const z = $('zona-estado'); z.replaceChildren();
  const s = el('section', 'seccion'), p = el('div', 'estado-panel');
  p.append(el('h3', null, 'Sin respuestas todavía'));
  p.append(el('p', null, 'Nadie ha recorrido la actividad con este nombre de práctica. Cuando alguien entre y comience, aquí aparecerá el resumen del grupo.'));
  const a = el('a', 'pastilla info', 'Abrir la actividad'); a.href = estado.proyecto === 'ia-inventa-v1' ? '/ia-inventa/' : '/integridad/'; a.style.marginTop = '14px';
  p.append(a); s.append(p); z.append(s); z.hidden = false; $('contenido').hidden = true; pastilla('Sin respuestas todavía', 'vacio');
}
function ocultarZona() { const z = $('zona-estado'); z.replaceChildren(); z.hidden = true; }

/* ---------- carga ---------- */
async function pedir(ruta, proyecto, extra) {
  const q = new URLSearchParams({ project: proyecto });
  for (const [k, v] of Object.entries(extra || {})) q.set(k, v);
  const r = await fetch(ruta + '?' + q.toString(), { cache: 'no-store' });
  if (!r.ok) {
    if (r.status === 429) throw new Error('El laboratorio alcanzó su límite temporal de consultas (HTTP 429)');
    if (r.status === 404) throw new Error('El recurso solicitado no está disponible (HTTP 404)');
    throw new Error('La consulta respondió HTTP ' + r.status);
  }
  return r.json();
}
async function cargar(proyecto) {
  if (estado.cargando) return;
  estado.cargando = true; estado.proyecto = proyecto; estado.pid = null;
  mostrarCargando(); $('refresh').disabled = true;
  try {
    const [summary, breakdown, questions, participants, config] = await Promise.all([
      pedir('/api/summary', proyecto), pedir('/api/breakdown', proyecto), pedir('/api/questions', proyecto),
      pedir('/api/participants', proyecto), pedir('/api/config', proyecto).catch(() => null)
    ]);
    estado.datos = { summary, breakdown, questions, participants, config };
    const mapa = ETIQUETAS[proyecto] || {};
    $('titulo-objeto').textContent = (config && config.title) || mapa.titulo || 'Tablero de seguimiento';
    $('objetivo-objeto').textContent = (config && config.objective) || 'Objetivo no declarado para esta actividad.';
    $('fecha-datos').textContent = fechaCorta(summary.generated_at);
    if (!breakdown.total) { mostrarVacio(); return; }
    ocultarZona(); pastilla('Datos disponibles', 'ok'); $('contenido').hidden = false;
    renderResumen(); renderAvance(); renderBarras(); renderTabla(); renderContenidos(); renderHallazgos(); renderAcciones(); renderJson();
    renderParticipantes();
    $('cuenta-participantes').textContent = '(' + participants.total + ')';
    activarTab('resumen');
  } catch (e) {
    mostrarError(e.message || 'Error desconocido al consultar la API');
  } finally { estado.cargando = false; $('refresh').disabled = false; }
}

/* ---------- 1. resumen ---------- */
function renderResumen() {
  const s = estado.datos.summary, q = estado.datos.questions.questions;
  const evaluables = Object.entries(q).filter(([id]) => etiquetaDe(estado.proyecto, id).tipo === 'evaluable');
  let ok = 0, base = 0;
  for (const [, v] of evaluables) { ok += (v.first_correct_percent / 100) * v.first_response_denominator; base += v.first_response_denominator; }
  const primer = base ? (100 * ok) / base : null;
  $('k-participantes').textContent = nf.format(s.practice_actors);
  $('k-participantes-det').textContent = s.practice_actors_with_multiple_attempts ? nf.format(s.practice_actors_with_multiple_attempts) + ' volvieron a recorrer la actividad.' : 'Nadie ha repetido el recorrido todavía.';
  $('k-iniciados').textContent = nf.format(s.sessions_started);
  $('k-completados').textContent = nf.format(s.sessions_completed);
  $('k-intentos-det').textContent = nf.format(s.sessions_started - s.sessions_completed) + ' recorridos quedaron sin terminar.';
  $('k-finalizacion').textContent = s.completion_rate_percent === null ? 'Sin datos' : pct(s.completion_rate_percent, 0);
  $('k-finalizacion-det').textContent = s.completion_rate_percent === null ? 'Todavía no hay estudiantes que hayan comenzado.' : nf.format(s.sessions_completed) + ' de ' + nf.format(s.completion_denominator) + ' recorridos llegaron al final.';
  $('k-primer-acierto').textContent = primer === null ? 'Sin datos' : pct(primer, 0);
  $('k-primer-acierto-det').textContent = base ? 'Sobre ' + nf.format(base) + ' primeras respuestas a ' + nf.format(evaluables.length) + ' desafíos. No incluye reintentos.' : 'Aún no hay primeras respuestas para comparar.';
  $('k-puntaje').textContent = s.average_final_score_percent === null ? 'Sin datos' : pct(s.average_final_score_percent, 0);
  $('k-puntaje-det').textContent = s.average_final_score_percent === null ? 'Nadie ha terminado la actividad todavía.' : 'Promedio de ' + nf.format(s.score_denominator) + ' recorrido(s) terminado(s). No es una nota.';
  const titulo = (estado.datos.config && estado.datos.config.title) || (ETIQUETAS[estado.proyecto] || {}).titulo || 'esta actividad';
  $('kpi-alcance').textContent = 'Actividad: ' + titulo;
}
function renderAvance() {
  const s = estado.datos.summary;
  const pasos = [{ n: 'Comenzaron', v: s.sessions_started, c: '' }, { n: 'Respondieron al menos una pregunta', v: s.sessions_answered, c: 'neutro' }, { n: 'Terminaron', v: s.sessions_completed, c: 'ok' }];
  const max = Math.max(1, s.sessions_started), caja = $('embudo'); caja.replaceChildren();
  for (const p of pasos) {
    const f = el('div', 'paso'); f.append(el('span', 'nombre', p.n));
    const pista = el('div', 'pista'), i = el('i', p.c); const ancho = Math.round((p.v / max) * 100);
    i.style.width = Math.max(p.v > 0 ? 2 : 0, Math.min(100, ancho)) + '%'; pista.append(i);
    pista.setAttribute('role', 'img'); pista.setAttribute('aria-label', p.n + ': ' + p.v + ' estudiantes (' + ancho + ' %)');
    const cifra = el('span', 'cifra'); cifra.append(el('b', null, nf.format(p.v)), document.createTextNode(' · ' + ancho + ' %'));
    f.append(pista, cifra); caja.append(f);
  }
  const sin = s.sessions_started - s.sessions_completed;
  $('avance-resumen').textContent = sin > 0 ? nf.format(sin) + ' de ' + nf.format(s.sessions_started) + ' recorridos no llegaron al final.' : 'Todos los recorridos iniciados llegaron al final.';
}
function filaBarra(texto, nota, valorPct, clase, sufijo) {
  const li = el('li', 'barra-fila'), etq = el('div', 'etq');
  etq.append(el('b', null, texto), el('span', null, sufijo));
  const pista = el('div', 'pista'), i = el('i', clase);
  i.style.width = valorPct === null ? '100%' : Math.max(valorPct > 0 ? 2 : 0, Math.min(100, valorPct)) + '%';
  pista.append(i); pista.setAttribute('role', 'img'); pista.setAttribute('aria-label', texto + ': ' + sufijo);
  li.append(etq, pista);
  if (nota) { const n = el('span', 'nota', nota); n.style.margin = '0'; li.append(n); }
  return li;
}
function renderBarras() {
  const q = estado.datos.questions.questions, caja = $('barras-preguntas'); caja.replaceChildren();
  const evaluables = Object.entries(q).filter(([id]) => etiquetaDe(estado.proyecto, id).tipo === 'evaluable');
  if (!evaluables.length) caja.append(el('li', 'nota', 'Esta actividad no tiene desafíos con respuesta correcta.'));
  for (const [id, v] of evaluables) {
    const meta = etiquetaDe(estado.proyecto, id), p = v.first_correct_percent;
    const det = p === null ? 'Sin respuestas todavía' : 'Acertaron al primer intento: ' + nf.format(Math.round((p / 100) * v.first_response_denominator)) + ' de ' + nf.format(v.first_response_denominator) + ' estudiantes';
    caja.append(filaBarra(meta.texto, det, p, claseBarra(p), p === null ? 'sin respuestas' : pct(p, 0)));
  }
}
function datosTabla() {
  return Object.entries(estado.datos.questions.questions).map(([id, v]) => {
    const m = etiquetaDe(estado.proyecto, id);
    return { id, label: m.texto, tipo: m.tipo, answers: v.answers, attempts: v.attempts, first: v.first_correct_percent, firstN: v.first_response_denominator, retries: v.attempts_with_retries, corrected: v.corrected_after_error };
  });
}
function renderTabla() {
  const filas = datosTabla().filter(f => estado.filtro === 'todas' || f.tipo === estado.filtro);
  const c = estado.orden.campo, d = estado.orden.dir;
  filas.sort((a, b) => {
    const va = a[c], vb = b[c];
    if (typeof va === 'string') return va.localeCompare(vb, 'es') * d;
    return ((va === null ? -1 : va) - (vb === null ? -1 : vb)) * d;
  });
  const cuerpo = $('cuerpo-preguntas'); cuerpo.replaceChildren();
  for (const f of filas) {
    const tr = el('tr');
    const t1 = el('td'); t1.dataset.label = 'Pregunta';
    const cont = el('div'); cont.append(el('b', null, f.label)); t1.append(cont);
    const t2 = el('td'); t2.dataset.label = 'Tipo'; t2.append(el('span', 'etiqueta-tipo ' + f.tipo, TIPOS[f.tipo] || f.tipo));
    const t3 = el('td', 'num', nf.format(f.answers)); t3.dataset.label = 'Respuestas';
    const t4 = el('td', 'num', nf.format(f.attempts)); t4.dataset.label = 'Estudiantes';
    const t5 = el('td', 'num', f.first === null ? 'No se puntúa' : nf.format(Math.round((f.first / 100) * f.firstN)) + ' de ' + nf.format(f.firstN) + ' (' + pct(f.first, 0) + ')'); t5.dataset.label = 'Primera correcta';
    const t6 = el('td', 'num', nf.format(f.retries)); t6.dataset.label = 'Reintentaron';
    const t7 = el('td', 'num', f.corrected === null ? 'No aplica' : nf.format(f.corrected)); t7.dataset.label = 'Corrigieron';
    tr.append(t1, t2, t3, t4, t5, t6, t7); cuerpo.append(tr);
  }
  if (!filas.length) { const tr = el('tr'), td = el('td', null, 'No hay preguntas de este tipo.'); td.colSpan = 7; tr.append(td); cuerpo.append(tr); }
  $('tabla-resumen').textContent = nf.format(filas.length) + ' de ' + nf.format(datosTabla().length) + ' preguntas visibles';
  $('nota-tabla').textContent = (ETIQUETAS[estado.proyecto] || {}).sinTexto ? 'Esta actividad no declara el texto de las alternativas en el tablero; por eso se muestra la letra que cada estudiante eligió.' : 'Los nombres de las preguntas y de las alternativas provienen de la propia actividad. Un reintento cuenta como respuesta nueva; por eso «respuestas» puede superar a «estudiantes».';
}
function renderContenidos() {
  const b = estado.datos.breakdown, base = Math.max(1, estado.datos.summary.sessions_started);
  const pantallas = [], ayudas = [];
  for (const [id, c] of Object.entries(b.by_item || {})) {
    const m = etiquetaDe(estado.proyecto, id);
    if (c.experienced) pantallas.push({ m, n: c.experienced });
    if (c.interacted) ayudas.push({ m, n: c.interacted });
  }
  pantallas.sort((x, y) => y.n - x.n); ayudas.sort((x, y) => y.n - x.n);
  const cp = $('barras-pantallas'); cp.replaceChildren();
  if (!pantallas.length) cp.append(el('li', 'nota', 'Todavía no hay pantallas registradas.'));
  for (const p of pantallas) { const cob = Math.min(100, (100 * p.n) / base); cp.append(filaBarra(p.m.texto, null, cob, 'neutro', nf.format(p.n) + ' vez/veces · ' + pct(cob, 0) + ' de ' + nf.format(base) + ' recorridos')); }
  const ca = $('barras-ayudas'); ca.replaceChildren();
  if (!ayudas.length) ca.append(el('li', 'nota', 'Todavía no han abierto apoyos ni retroalimentación.'));
  for (const p of ayudas) { const cob = Math.min(100, (100 * p.n) / base); ca.append(filaBarra(p.m.texto, null, cob, 'alerta', nf.format(p.n) + ' vez/veces · ' + pct(cob, 0) + ' de ' + nf.format(base) + ' recorridos')); }
  $('nota-contenidos').textContent = 'La barra compara cada pantalla o apoyo con los ' + nf.format(base) + ' recorridos iniciados. Una misma persona puede abrir el mismo apoyo más de una vez.';
}
function renderHallazgos() {
  const s = estado.datos.summary, b = estado.datos.breakdown, caja = $('hallazgos'); caja.replaceChildren();
  const filas = datosTabla().filter(f => f.tipo === 'evaluable' && f.firstN > 0), h = [];
  for (const f of filas.filter(f => f.first !== null && f.first < 50).sort((a, c) => a.first - c.first)) {
    h.push({ t: 'dificultad', x: '«' + f.label + '»: acertó al primer intento ' + Math.round((f.first / 100) * f.firstN) + ' de ' + f.firstN + ' estudiantes (' + pct(f.first, 0) + ').' + (f.firstN < 5 ? ' Con tan pocos casos, conviene observar más antes de hablar de una dificultad del grupo.' : ' Vale la pena revisar el enunciado y el criterio antes de atribuirlo al grupo.') });
  }
  for (const f of filas.filter(f => (f.corrected || 0) > 0)) {
    h.push({ t: 'correccion', x: '«' + f.label + '»: ' + f.corrected + ' estudiante(s) partieron con una respuesta incorrecta y después llegaron a la correcta; ' + f.retries + ' volvieron a intentarlo.' + (f.corrected < 3 ? ' La muestra es pequeña: describe lo registrado, no una tendencia.' : '') });
  }
  const sin = s.sessions_started - s.sessions_completed;
  if (sin > 0) h.push({ t: 'dificultad', x: sin + ' de ' + s.sessions_started + ' recorridos no llegaron al final. El tablero no distingue abandono, falta de tiempo ni problemas técnicos.' });
  const fb = Object.entries(b.by_item || {}).filter(([id, c]) => c.interacted && etiquetaDe(estado.proyecto, id).tipo === 'feedback').reduce((a, [, c]) => a + c.interacted, 0);
  if (fb > 0) h.push({ t: 'exploracion', x: 'Se abrió la retroalimentación ' + fb + ' vez/veces en ' + s.sessions_started + ' recorridos. Revisar una ayuda no demuestra dominio ni dependencia.' });
  if (!h.length) h.push({ t: '', x: 'Todavía no hay respuestas suficientes para describir dificultades. El tablero no rellena ese vacío con suposiciones.' });
  for (const x of h) { const li = el('li', 'hallazgo ' + x.t); li.append(el('p', null, x.x)); caja.append(li); }
  if (s.sessions_started < 5) { const li = el('li', 'hallazgo'); li.append(el('p', null, 'Muestra pequeña: ' + s.sessions_started + ' recorridos. Todavía no corresponde hablar de una tendencia del grupo.')); caja.append(li); }
}
function renderAcciones() {
  const b = estado.datos.breakdown, lista = $('grupo-acciones'); lista.replaceChildren();
  for (const [k, def] of Object.entries(ACCIONES)) {
    const li = el('li'); li.append(el('span', 'cifra', nf.format(b.counts[k] || 0)), el('span', 'accion', def.nombre), el('span', 'desc', def.desc)); lista.append(li);
  }
  $('acciones-total').textContent = nf.format(b.total) + ' registros en total';
  const cuerpo = $('cuerpo-items'); cuerpo.replaceChildren();
  const items = Object.entries(b.by_item || {}).sort((x, y) => Object.values(y[1]).reduce((a, c) => a + c, 0) - Object.values(x[1]).reduce((a, c) => a + c, 0));
  for (const [id, c] of items) {
    const m = etiquetaDe(estado.proyecto, id), total = Object.values(c).reduce((a, x) => a + x, 0), tr = el('tr');
    const t1 = el('td', null, id); t1.dataset.label = 'Código';
    const t2 = el('td', null, m.texto); t2.dataset.label = 'Nombre';
    const t3 = el('td'); t3.dataset.label = 'Tipo'; t3.append(el('span', 'etiqueta-tipo ' + m.tipo, TIPOS[m.tipo] || m.tipo));
    const t4 = el('td', 'num', nf.format(total)); t4.dataset.label = 'Veces';
    const t5 = el('td', null, Object.entries(c).map(([k, v]) => (ACCIONES[k] ? ACCIONES[k].nombre : k).toLowerCase() + ': ' + v).join(' · ')); t5.dataset.label = 'Desglose';
    tr.append(t1, t2, t3, t4, t5); cuerpo.append(tr);
  }
}
function renderJson() {
  const a = $('mcp'); if (!a) return;
  a.replaceChildren();
  a.append(document.createTextNode('Para consultar estos mismos datos desde otra herramienta del curso, usa el servicio de lectura en '));
  const l = el('a', null, location.origin + '/mcp?project=' + estado.proyecto); l.href = '/mcp?project=' + encodeURIComponent(estado.proyecto); a.append(l);
}

/* ---------- 2. participantes ---------- */
function renderParticipantes() {
  const d = estado.datos.participants, cuerpo = $('cuerpo-participantes'); cuerpo.replaceChildren();
  const lista = d.participants.filter(p => !busqueda || p.alias.toLowerCase().includes(busqueda));
  for (const p of lista) {
    const tr = el('tr');
    const t1 = el('td'); t1.dataset.label = 'Nombre de práctica';
    const b = el('button', 'sec', p.alias); b.type = 'button'; b.style.padding = '4px 10px'; b.style.minHeight = '38px'; b.style.fontWeight = '700';
    b.setAttribute('aria-label', 'Abrir el recorrido de ' + p.alias);
    b.addEventListener('click', () => abrirFicha(p.pid));
    t1.append(b);
    const t2 = el('td', 'num', nf.format(p.intentos)); t2.dataset.label = 'Recorridos';
    const t3 = el('td'); t3.dataset.label = 'Estado'; t3.append(el('span', 'pastilla ' + (p.estado === 'con_cierre' ? 'ok' : 'alerta'), p.estado === 'con_cierre' ? 'Terminó' : 'No terminó'));
    const t4 = el('td', 'num', Math.round(p.avance_ultimo_intento * 100) + ' % (' + p.respuestas_ultimo_intento + ' de ' + p.preguntas + ' preguntas)'); t4.dataset.label = 'Avance del último recorrido';
    const t5 = el('td', 'num', p.puntaje_ultimo_intento === null ? '—' : pct(p.puntaje_ultimo_intento, 0)); t5.dataset.label = 'Resultado del último recorrido';
    const t6 = el('td', null, fechaCorta(p.ultimo_registro)); t6.dataset.label = 'Última actividad';
    tr.append(t1, t2, t3, t4, t5, t6); cuerpo.append(tr);
  }
  if (!lista.length) {
    const tr = el('tr'), td = el('td', null, d.total ? 'Ningún nombre coincide con la búsqueda.' : 'Todavía no hay estudiantes. Cuando alguien recorra la actividad aparecerá aquí con el nombre que escribió.');
    td.colSpan = 6; tr.append(td); cuerpo.append(tr);
  }
  $('participantes-resumen').textContent = nf.format(lista.length) + ' de ' + nf.format(d.total) + ' estudiantes';
}

/* ---------- 3. ficha ---------- */
async function abrirFicha(pid) {
  estado.pid = pid;
  activarTab('ficha');
  const v = $('panel-ficha');
  v.replaceChildren(el('p', 'nota', 'Cargando la ficha del participante…'));
  try {
    const d = await pedir('/api/participant', estado.proyecto, { pid });
    renderFicha(d);
  } catch (e) {
    const s = el('section', 'seccion'), p = el('div', 'estado-panel error');
    p.append(el('h3', null, 'No se pudo abrir la ficha'), el('p', null, e.message));
    const b = el('button', 'sec', 'Volver a estudiantes'); b.type = 'button'; b.addEventListener('click', () => activarTab('participantes'));
    p.append(b); s.append(p); v.replaceChildren(s);
  }
}
function renderFicha(d) {
  const v = $('panel-ficha'); v.replaceChildren();
  const nav = el('div', 'migas');
  const back = el('button', 'sec', '← Volver a estudiantes'); back.type = 'button'; back.style.minHeight = '38px'; back.style.padding = '4px 10px';
  back.addEventListener('click', () => { activarTab('participantes'); });
  nav.append(back); v.append(nav);

  const ult = d.intentos[d.intentos.length - 1];
  const cab = el('section', 'seccion');
  const h = el('header'); h.append(el('h2', null, d.alias), el('p', null, 'Nombre de práctica · recorrido en la actividad')); cab.append(h);
  const dl = el('dl', 'ficha-datos');
  const pares = [
    ['Estado', ult && ult.completo ? 'Terminó la actividad' : 'No terminó'],
    ['Recorridos', nf.format(d.total_intentos)],
    ['Primera actividad', fechaCorta(d.intentos[0] && d.intentos[0].inicio)],
    ['Última actividad', fechaCorta(ult && (ult.fin || (ult.pantallas.length ? ult.pantallas[ult.pantallas.length - 1].hora : ult.inicio)))],
    ['Preguntas respondidas', ult ? ult.respuestas.length + ' de ' + totalPreguntas() + ' preguntas' : '—'],
    ['Resultado final', ult && ult.puntaje !== null ? pct(ult.puntaje, 0) : 'Sin terminar']
  ];
  for (const [k, val] of pares) { const c = el('div'); c.append(el('dt', null, k), el('dd', null, val)); dl.append(c); }
  cab.append(dl);
  if (d.total_intentos > 1) {
    const c = d.comparacion;
    cab.append(el('p', 'nota', 'Entre el primer y el último recorrido: ' + c.mejoro + ' mejoró, ' + c.empeoro + ' empeoró, ' + c.sin_cambio + ' siguió igual, ' + c.no_comparable + ' no se puede comparar. Describe dos recorridos, no una trayectoria completa.'));
  }
  v.append(cab);

  const comp = el('section', 'seccion');
  const ch = el('header'); ch.append(el('h2', null, '¿Qué respondió en cada pregunta?'), el('p', null, d.total_intentos > 1 ? 'Primera respuesta frente a la última' : 'Un solo recorrido')); comp.append(ch);
  if (d.total_intentos < 2) comp.append(el('p', 'pregunta-guia', 'Con un solo recorrido no hay comparación posible; hablar de «progreso» aquí sería inventarlo.'));
  const env = el('div', 'tabla-envoltura'), t = el('table');
  const thead = el('thead'), trh = el('tr');
  ['Pregunta', d.total_intentos > 1 ? 'Primera respuesta' : 'Respuesta', d.total_intentos > 1 ? 'Última respuesta' : 'Resultado', 'Volvió a intentar'].forEach((x, i) => trh.append(el('th', i === 0 ? null : 'num', x)));
  thead.append(trh);
  const tb = el('tbody');
  const primero = d.intentos[0], ultimo = d.intentos[d.intentos.length - 1];
  const fuente = d.total_intentos > 1 ? primero.respuestas : ultimo.respuestas;
  for (const r of fuente) {
    const o = d.total_intentos > 1 ? ultimo.respuestas.find(x => x.pregunta === r.pregunta) : null;
    const tr = el('tr');
    const t1 = el('td'); t1.dataset.label = 'Pregunta';
    t1.append(el('b', null, etiquetaDe(estado.proyecto, r.pregunta).texto));
    t1.append(el('span', 'nota', TIPOS[r.tipo] || r.tipo));
    const t2 = el('td', 'num', marca(r.acierto_primero) + ' ' + textoOpcion(estado.proyecto, r.pregunta, r.valor)); t2.dataset.label = 'Primera respuesta';
    const valFinal = o ? o : (r.reintentos.length ? { valor: r.reintentos[r.reintentos.length - 1].valor, acierto_primero: r.reintentos[r.reintentos.length - 1].acierto } : null);
    const t3 = el('td', 'num', valFinal ? marca(valFinal.acierto_primero) + ' ' + textoOpcion(estado.proyecto, r.pregunta, valFinal.valor) : '—');
    t3.dataset.label = d.total_intentos > 1 ? 'Última respuesta' : 'Resultado';
    const t4 = el('td', 'num', String(r.reintentos.length)); t4.dataset.label = 'Volvió a intentar';
    tr.append(t1, t2, t3, t4); tb.append(tr);
  }
  t.append(el('caption', null, '✓ respuesta correcta, ✗ respuesta incorrecta, · sin puntaje. Se muestra la alternativa elegida tal como aparece en la actividad.'), thead, tb);
  env.append(t); comp.append(env); v.append(comp);

  const ev = el('section', 'seccion');
  const eh = el('header'); eh.append(el('h2', null, 'Recorrido paso a paso'), el('p', null, 'Qué hizo y cuándo')); ev.append(eh);
  const sel = el('div', 'enlaces'); sel.setAttribute('role', 'group'); sel.setAttribute('aria-label', 'Elegir recorrido');
  const cont = el('div');
  const pintar = (n) => {
    const it = d.intentos[n - 1];
    sel.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
    cont.replaceChildren(timelineIntento(it));
  };
  d.intentos.forEach(it => {
    const b = el('button', 'sec', 'Recorrido ' + it.n + ' · ' + fechaCorta(it.inicio));
    b.type = 'button'; b.dataset.n = String(it.n); b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => pintar(it.n)); sel.append(b);
  });
  ev.append(sel, cont); pintar(d.intentos.length);
  v.append(ev);
}
function timelineIntento(it) {
  const caja = el('div');
  caja.append(el('p', 'nota', 'Recorrido ' + it.n + ' · comenzó ' + fechaCorta(it.inicio) + ' · ' + (it.completo ? 'terminó ' + fechaCorta(it.fin) : 'no registró el final') + ' · ' + it.respuestas.length + ' respuestas.'));
  const eventos = [{ t: it.inicio, tipo: 'Comenzó', d: 'Escribió su nombre de práctica y entró a la actividad.' }];
  for (const p of it.pantallas) eventos.push({ t: p.hora, tipo: 'Vio una pantalla', d: etiquetaDe(estado.proyecto, p.id).texto });
  for (const r of it.respuestas) {
    eventos.push({ t: r.hora, tipo: 'Respondió', d: etiquetaDe(estado.proyecto, r.pregunta).texto + ' → ' + textoOpcion(estado.proyecto, r.pregunta, r.valor) + (r.acierto_primero === null ? ' (sin puntaje)' : r.acierto_primero ? ' (correcta)' : ' (incorrecta)') });
    for (const re of r.reintentos) eventos.push({ t: re.hora, tipo: 'Volvió a intentar', d: textoOpcion(estado.proyecto, r.pregunta, re.valor) + (re.acierto ? ' (correcta)' : ' (incorrecta)') });
  }
  for (const a of it.ayudas) eventos.push({ t: a.hora, tipo: 'Revisó un apoyo', d: etiquetaDe(estado.proyecto, a.id).texto });
  if (it.completo) eventos.push({ t: it.fin, tipo: 'Terminó', d: 'Llegó al final de la actividad.' });
  eventos.sort((a, b) => String(a.t).localeCompare(String(b.t)));
  const ul = el('ul', 'timeline');
  for (const e of eventos) { const li = el('li'); li.append(el('span', 'cuando', fechaCorta(e.t) + ' · ' + e.tipo), document.createTextNode(e.d)); ul.append(li); }
  caja.append(ul);
  return caja;
}

/* ---------- controles ---------- */
function iniciar() {
  const sel = $('project');
  const pedido = new URLSearchParams(location.search).get('project');
  const ACTIVIDAD = 'ia-inventa-v1';
  const HEREDADOS = { 'integridad-v3': 'IA e integridad académica · grupo en curso' };
  const campoProyecto = sel.closest('.campo');
  if (pedido && pedido !== ACTIVIDAD) {
    // Acceso directo heredado (por ejemplo ?project=integridad-v3): se conserva sin publicitarlo en el recorrido actual.
    if (![...sel.options].some(o => o.value === pedido)) {
      const opt = document.createElement('option');
      opt.value = pedido; opt.textContent = HEREDADOS[pedido] || pedido;
      sel.append(opt);
    }
    sel.value = pedido;
  } else {
    // Esta actividad tiene un único tablero: no se ofrecen otras actividades en el selector.
    sel.value = ACTIVIDAD;
    if (campoProyecto) campoProyecto.style.display = 'none';
  }
  sel.addEventListener('change', () => {
    const url = new URL(location.href); url.searchParams.set('project', sel.value); history.replaceState(null, '', url);
    cargar(sel.value);
  });
  $('refresh').addEventListener('click', () => cargar(sel.value));
  $('filtro-tipo').addEventListener('change', (e) => { estado.filtro = e.target.value; if (estado.datos) renderTabla(); });
  $('buscar-participante').addEventListener('input', (e) => { busqueda = e.target.value.trim().toLowerCase(); if (estado.datos) renderParticipantes(); });
  document.querySelectorAll('[role=tab]').forEach(b => {
    b.addEventListener('click', () => activarTab(b.dataset.tab));
    b.addEventListener('keydown', (e) => {
      const orden = ['resumen', 'participantes'];
      const i = orden.indexOf(b.dataset.tab);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        activarTab(orden[(i + (e.key === 'ArrowRight' ? 1 : orden.length - 1)) % orden.length]);
      }
    });
  });
  document.querySelectorAll('#tabla-preguntas thead button[data-orden]').forEach(b => {
    b.addEventListener('click', () => {
      const c = b.dataset.orden;
      estado.orden.dir = estado.orden.campo === c ? -estado.orden.dir : 1;
      estado.orden.campo = c;
      document.querySelectorAll('#tabla-preguntas thead th').forEach(th => th.removeAttribute('aria-sort'));
      b.closest('th').setAttribute('aria-sort', estado.orden.dir === 1 ? 'ascending' : 'descending');
      if (estado.datos) renderTabla();
    });
  });
  cargar(sel.value);
}
document.addEventListener('DOMContentLoaded', iniciar);
