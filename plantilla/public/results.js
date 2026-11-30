/* Tablero docente · resultados.js
   Lee solo agregados de /api/{summary,breakdown,questions,config}.
   Sin dependencias. Sin datos individuales. */
'use strict';

/* ---------- Etiquetas pedagógicas ----------
   Fuente: el objeto publicado en /integridad/, / (objeto mínimo) y /convivencia.html.
   Cada identificador técnico del registro se traduce al texto real del objeto.
   Si un objeto no declara texto (adaptación de Convivencia), se dice explícitamente. */

const ETIQUETAS = window.ETIQUETAS_OBJETOS || {};

const ACCIONES = {
  initialized: { nombre: 'Inicio de intento', desc: 'Se abrió un intento con un alias de práctica.' },
  answered: { nombre: 'Respuesta', desc: 'Una decisión registrada; un reintento cuenta como respuesta nueva.' },
  completed: { nombre: 'Cierre', desc: 'El intento llegó al final del recorrido. No acredita aprendizaje.' },
  experienced: { nombre: 'Pantalla vista', desc: 'Se mostró un contenido o una pregunta. No prueba lectura.' },
  interacted: { nombre: 'Ayuda abierta', desc: 'Se abrió una pista o retroalimentación. No prueba dominio.' }
};
const TIPOS = {
  evaluable: 'Evaluable', diagnostica: 'Diagnóstica', autocotejo: 'Autocotejo',
  contenido: 'Contenido', feedback: 'Retroalimentación', ayuda: 'Ayuda'
};

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat('es-CL');
const pct = (v, d = 1) => v === null || v === undefined || !isFinite(v) ? null : v.toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d }) + ' %';
const fecha = (iso) => {
  try {
    return new Date(iso).toLocaleString('es-CL', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch { return iso; }
};
const el = (tag, clase, texto) => {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (texto !== undefined && texto !== null) n.textContent = texto;
  return n;
};

function etiquetaDe(proyecto, id) {
  const mapa = ETIQUETAS[proyecto] || {};
  if (mapa.preguntas && mapa.preguntas[id]) return { texto: mapa.preguntas[id].etiqueta, tipo: mapa.preguntas[id].tipo, opciones: mapa.preguntas[id].opciones };
  if (mapa.pantallas && mapa.pantallas[id]) return { texto: mapa.pantallas[id], tipo: 'contenido', opciones: null };
  if (mapa.ayudas && mapa.ayudas[id]) return { texto: mapa.ayudas[id], tipo: 'feedback', opciones: null };
  return { texto: id, tipo: 'desconocido', opciones: null };
}
function claseBarra(p) {
  if (p === null) return 'vacia';
  if (p >= 70) return 'ok';
  if (p >= 40) return 'alerta';
  return 'mal';
}

/* ---------- Estado de la vista ---------- */
let estado = { proyecto: 'integridad-ia-v2', datos: null, orden: { campo: 'label', dir: 1 }, filtro: 'todas', cargando: false };

/* ---------- Estados de pantalla ---------- */
function mostrarCargando() {
  const zona = $('zona-estado');
  zona.replaceChildren();
  const sec = el('section', 'seccion');
  const panel = el('div', 'estado-panel');
  panel.append(el('h3', null, 'Cargando el tablero…'), el('p', null, 'Consultando los agregados del proyecto seleccionado.'));
  const sk = el('div', 'esqueleto');
  sk.setAttribute('aria-hidden', 'true');
  sk.append(el('div'), el('div'), el('div'));
  panel.append(sk);
  sec.append(panel);
  zona.append(sec);
  zona.hidden = false;
  $('contenido').hidden = true;
  pastilla('Cargando', 'vacio');
  $('fecha-datos').textContent = '—';
}
function pastilla(texto, clase) {
  const p = $('pastilla-estado');
  p.textContent = texto;
  p.className = 'pastilla ' + clase;
}
function mostrarError(mensaje) {
  const zona = $('zona-estado');
  zona.replaceChildren();
  const sec = el('section', 'seccion');
  const panel = el('div', 'estado-panel error');
  panel.append(el('h3', null, 'No se pudieron leer los datos'));
  panel.append(el('p', null, mensaje.replace(/\.\s*$/, '') + '. La página no inventa cifras: si la consulta falla, el tablero queda vacío.'));
  const b = el('button', 'sec', 'Reintentar');
  b.type = 'button';
  b.style.marginTop = '14px';
  b.addEventListener('click', () => cargar(estado.proyecto));
  panel.append(b);
  sec.append(panel);
  zona.append(sec);
  zona.hidden = false;
  $('contenido').hidden = true;
  pastilla('Error de lectura', 'error');
}
function mostrarVacio() {
  const zona = $('zona-estado');
  zona.replaceChildren();
  const sec = el('section', 'seccion');
  const panel = el('div', 'estado-panel');
  panel.append(el('h3', null, 'Todavía no hay registros en este objeto'));
  panel.append(el('p', null, 'El almacén respondió correctamente, pero no hay intentos guardados. Recorre el objeto para generar datos de práctica y vuelve a actualizar.'));
  const a = el('a', 'pastilla info', 'Abrir el objeto e iniciar un intento');
  a.href = '/';
  a.style.marginTop = '14px';
  panel.append(a);
  sec.append(panel);
  zona.append(sec);
  zona.hidden = false;
  $('contenido').hidden = true;
  pastilla('Sin registros', 'vacio');
}
function ocultarZona() {
  const zona = $('zona-estado');
  zona.replaceChildren();
  zona.hidden = true;
}

/* ---------- Carga ---------- */
async function pedir(ruta, proyecto) {
  const r = await fetch(ruta + '?project=' + encodeURIComponent(proyecto), { cache: 'no-store' });
  if (!r.ok) {
    if (r.status === 429) throw new Error('El laboratorio alcanzó su límite temporal de consultas (HTTP 429).');
    if (r.status === 404) throw new Error('El proyecto no está disponible en este Worker (HTTP 404).');
    throw new Error('La consulta respondió HTTP ' + r.status + '.');
  }
  return r.json();
}

async function cargar(proyecto) {
  if (estado.cargando) return;
  estado.cargando = true;
  estado.proyecto = proyecto;
  mostrarCargando();
  $('refresh').disabled = true;
  try {
    const [summary, breakdown, questions, config] = await Promise.all([
      pedir('/api/summary', proyecto),
      pedir('/api/breakdown', proyecto),
      pedir('/api/questions', proyecto),
      pedir('/api/config', proyecto).catch(() => null)
    ]);
    estado.datos = { summary, breakdown, questions, config };
    const mapa = ETIQUETAS[proyecto] || {};
    $('titulo-objeto').textContent = (config && config.title) || mapa.titulo || 'Tablero de seguimiento';
    $('objetivo-objeto').textContent = (config && config.objective) || 'Objetivo no declarado por el objeto.';
    $('fecha-datos').textContent = fecha(summary.generated_at);
    if (!breakdown.total) { mostrarVacio(); return; }
    ocultarZona();
    pastilla('Datos disponibles', 'ok');
    $('contenido').hidden = false;
    renderResumen();
    renderAvance();
    renderBarras();
    renderTabla();
    renderContenidos();
    renderHallazgos();
    renderAcciones();
    renderIndividual();
    renderJson();
  } catch (e) {
    mostrarError(e.message || 'Error desconocido al consultar la API.');
  } finally {
    estado.cargando = false;
    $('refresh').disabled = false;
  }
}

/* ---------- 1. Resumen ---------- */
function renderResumen() {
  const { summary: s, questions: q } = estado.datos;
  const evaluables = Object.entries(q.questions).filter(([, v]) => v.first_correct_percent !== null);
  let aciertos = 0, base = 0;
  for (const [, v] of evaluables) {
    aciertos += (v.first_correct_percent / 100) * v.first_response_denominator;
    base += v.first_response_denominator;
  }
  const primerAcierto = base ? (100 * aciertos) / base : null;

  $('k-participantes').textContent = nf.format(s.practice_actors);
  $('k-participantes-det').textContent = s.practice_actors_with_multiple_attempts
    ? nf.format(s.practice_actors_with_multiple_attempts) + ' con más de un intento. Alias ficticios, no personas verificadas.'
    : 'Ninguno con más de un intento. Alias ficticios, no personas verificadas.';

  $('k-iniciados').textContent = nf.format(s.sessions_started);
  $('k-completados').textContent = nf.format(s.sessions_completed);
  $('k-intentos-det').textContent = nf.format(s.sessions_started - s.sessions_completed) + ' intentos quedaron sin cierre.';

  $('k-finalizacion').textContent = s.completion_rate_percent === null ? 'Sin datos' : pct(s.completion_rate_percent);
  $('k-finalizacion-det').textContent = s.completion_rate_percent === null
    ? 'No hubo intentos iniciados; no se calcula tasa.'
    : nf.format(s.sessions_completed) + ' completado(s) de ' + nf.format(s.completion_denominator) + ' iniciados (denominador: intentos, no personas).';

  $('k-primer-acierto').textContent = primerAcierto === null ? 'Sin datos' : pct(primerAcierto);
  $('k-primer-acierto-det').textContent = base
    ? 'Sobre la primera respuesta de ' + nf.format(base) + ' respuestas a ' + nf.format(evaluables.length) + ' preguntas evaluables. No incluye reintentos.'
    : 'Aún no hay primeras respuestas en preguntas evaluables.';

  $('k-puntaje').textContent = s.average_final_score_percent === null ? 'Sin datos' : pct(s.average_final_score_percent);
  $('k-puntaje-det').textContent = s.average_final_score_percent === null
    ? 'No hay intentos completados con puntaje.'
    : 'Promedio del último puntaje por pregunta, en ' + nf.format(s.score_denominator) + ' intento(s) completado(s). No es una nota.';

  $('kpi-alcance').textContent = 'Proyecto: ' + estado.proyecto;
}

/* ---------- 2. Avance ---------- */
function renderAvance() {
  const { summary: s } = estado.datos;
  const pasos = [
    { nombre: 'Iniciaron', valor: s.sessions_started, clase: '' },
    { nombre: 'Respondieron', valor: s.sessions_answered, clase: 'neutro' },
    { nombre: 'Completaron', valor: s.sessions_completed, clase: 'ok' }
  ];
  const max = Math.max(1, s.sessions_started);
  const caja = $('embudo');
  caja.replaceChildren();
  for (const p of pasos) {
    const fila = el('div', 'paso');
    fila.append(el('span', 'nombre', p.nombre));
    const pista = el('div', 'pista');
    const relleno = el('i', p.clase);
    const ancho = Math.round((p.valor / max) * 100);
    relleno.style.width = Math.max(p.valor > 0 ? 2 : 0, Math.min(100, ancho)) + '%';
    pista.append(relleno);
    pista.setAttribute('role', 'img');
    pista.setAttribute('aria-label', p.nombre + ': ' + p.valor + ' intentos (' + ancho + ' % de los iniciados)');
    const cifra = el('span', 'cifra');
    cifra.append(el('b', null, nf.format(p.valor)), document.createTextNode(' · ' + ancho + ' %'));
    fila.append(pista, cifra);
    caja.append(fila);
  }
  const sinCierre = s.sessions_started - s.sessions_completed;
  $('avance-resumen').textContent = sinCierre > 0
    ? nf.format(sinCierre) + ' de ' + nf.format(s.sessions_started) + ' intentos no llegaron al cierre.'
    : 'Todos los intentos iniciados llegaron al cierre.';
}

/* ---------- 3. Barras por pregunta evaluable ---------- */
function filaBarra(texto, nota, valorPct, clase, sufijo) {
  const li = el('li', 'barra-fila');
  const etq = el('div', 'etq');
  etq.append(el('b', null, texto));
  etq.append(el('span', null, sufijo));
  const pista = el('div', 'pista');
  const i = el('i', clase);
  i.style.width = valorPct === null ? '100%' : Math.max(valorPct > 0 ? 2 : 0, Math.min(100, valorPct)) + '%';
  pista.append(i);
  pista.setAttribute('role', 'img');
  pista.setAttribute('aria-label', texto + ': ' + sufijo);
  li.append(etq, pista);
  if (nota) {
    const n = el('span', 'nota', nota);
    n.style.margin = '0';
    li.append(n);
  }
  return li;
}

function renderBarras() {
  const { questions: q } = estado.datos;
  const caja = $('barras-preguntas');
  caja.replaceChildren();
  const evaluables = Object.entries(q.questions).filter(([id]) => etiquetaDe(estado.proyecto, id).tipo === 'evaluable');
  if (!evaluables.length) {
    const li = el('li', 'estado-panel');
    li.append(el('h3', null, 'Sin preguntas evaluables registradas'));
    li.append(el('p', null, 'Este objeto no declara preguntas con respuesta correcta, o todavía no hay respuestas.'));
    caja.append(li);
  }
  for (const [id, v] of evaluables) {
    const meta = etiquetaDe(estado.proyecto, id);
    const p = v.first_correct_percent;
    const detalle = p === null
      ? 'Sin primera respuesta registrada (n = 0)'
      : 'Aciertos en primera respuesta: ' + nf.format(Math.round((p / 100) * v.first_response_denominator)) + ' de ' + nf.format(v.first_response_denominator);
    caja.append(filaBarra(meta.texto, detalle, p, claseBarra(p), p === null ? 'sin datos' : pct(p)));
  }
}

/* ---------- 4. Tabla ---------- */
function datosTabla() {
  const { questions: q } = estado.datos;
  return Object.entries(q.questions).map(([id, v]) => {
    const meta = etiquetaDe(estado.proyecto, id);
    return { id, label: meta.texto, tipo: meta.tipo, answers: v.answers, attempts: v.attempts, first: v.first_correct_percent, firstN: v.first_response_denominator, retries: v.attempts_with_retries, corrected: v.corrected_after_error };
  });
}
function renderTabla() {
  const filas = datosTabla().filter(f => estado.filtro === 'todas' || f.tipo === estado.filtro);
  const campo = estado.orden.campo, dir = estado.orden.dir;
  filas.sort((a, b) => {
    const va = a[campo], vb = b[campo];
    if (typeof va === 'string') return va.localeCompare(vb, 'es') * dir;
    const na = va === null ? -1 : va, nb = vb === null ? -1 : vb;
    return (na - nb) * dir;
  });
  const cuerpo = $('cuerpo-preguntas');
  cuerpo.replaceChildren();
  if (!filas.length) {
    const tr = el('tr');
    const td = el('td', null, 'No hay preguntas de este tipo en el objeto.');
    td.colSpan = 7;
    tr.append(td);
    cuerpo.append(tr);
  }
  for (const f of filas) {
    const tr = el('tr');
    const tdP = el('td');
    tdP.dataset.label = 'Pregunta';
    const cont = el('div');
    cont.append(el('b', null, f.label));
    cont.append(el('span', 'nota', f.id));
    tdP.append(cont);
    const tdT = el('td');
    tdT.dataset.label = 'Tipo';
    tdT.append(el('span', 'etiqueta-tipo ' + f.tipo, TIPOS[f.tipo] || f.tipo));
    const tdR = el('td', 'num', nf.format(f.answers)); tdR.dataset.label = 'Respuestas';
    const tdI = el('td', 'num', nf.format(f.attempts)); tdI.dataset.label = 'Intentos';
    const tdF = el('td', 'num', f.first === null ? 'No evaluable' : pct(f.first) + ' (n=' + f.firstN + ')');
    tdF.dataset.label = '1.er acierto';
    const tdRe = el('td', 'num', nf.format(f.retries)); tdRe.dataset.label = 'Con reintento';
    const tdC = el('td', 'num', f.corrected === null ? 'No aplica' : nf.format(f.corrected));
    tdC.dataset.label = 'Corregidas tras error';
    tr.append(tdP, tdT, tdR, tdI, tdF, tdRe, tdC);
    cuerpo.append(tr);
  }
  const total = datosTabla().length;
  $('tabla-resumen').textContent = nf.format(filas.length) + ' de ' + nf.format(total) + ' preguntas visibles';
  $('nota-tabla').textContent = (ETIQUETAS[estado.proyecto] || {}).sinTexto
    ? 'Este objeto adaptado no declara enunciado ni texto de alternativas: se muestran los códigos registrados (A–D) sin inventar contenido.'
    : 'Los enunciados provienen del propio objeto publicado. Un reintento cuenta como respuesta nueva; por eso «respuestas» puede superar a «intentos».';
}

/* ---------- 5. Contenidos ---------- */
function renderContenidos() {
  const { breakdown: b, summary: s } = estado.datos;
  const base = Math.max(1, s.sessions_started);
  const items = Object.entries(b.by_item || {});
  const pantallas = [];
  const ayudas = [];
  for (const [id, cuenta] of items) {
    const meta = etiquetaDe(estado.proyecto, id);
    if (cuenta.experienced) pantallas.push({ id, meta, n: cuenta.experienced });
    if (cuenta.interacted) ayudas.push({ id, meta, n: cuenta.interacted });
  }
  pantallas.sort((a, b2) => b2.n - a.n);
  ayudas.sort((a, b2) => b2.n - a.n);

  const cajaP = $('barras-pantallas');
  cajaP.replaceChildren();
  if (!pantallas.length) cajaP.append(el('li', 'nota', 'No hay pantallas registradas en este proyecto.'));
  for (const p of pantallas) {
    const cobertura = Math.min(100, (100 * p.n) / base);
    cajaP.append(filaBarra(p.meta.texto, null, cobertura, 'neutro', nf.format(p.n) + ' registros · ' + pct(cobertura, 0) + ' de ' + nf.format(base) + ' intentos'));
  }
  const cajaA = $('barras-ayudas');
  cajaA.replaceChildren();
  if (!ayudas.length) cajaA.append(el('li', 'nota', 'No se abrieron ayudas ni retroalimentación en este proyecto.'));
  for (const p of ayudas) {
    const cobertura = Math.min(100, (100 * p.n) / base);
    cajaA.append(filaBarra(p.meta.texto, null, cobertura, 'alerta', nf.format(p.n) + ' aperturas · ' + pct(cobertura, 0) + ' de ' + nf.format(base) + ' intentos'));
  }
  $('nota-contenidos').textContent = 'La barra compara cada ítem con el total de intentos iniciados (' + nf.format(s.sessions_started) + '). Un mismo intento puede abrir la misma ayuda más de una vez, así que el registro no equivale a una persona.';
}

/* ---------- 6. Hallazgos ---------- */
function renderHallazgos() {
  const { questions: q, summary: s, breakdown: b } = estado.datos;
  const caja = $('hallazgos');
  caja.replaceChildren();
  const filas = datosTabla().filter(f => f.tipo === 'evaluable' && f.firstN > 0);
  const hallazgos = [];

  const bajas = filas.filter(f => f.first !== null && f.first < 50).sort((a, c) => a.first - c.first);
  for (const f of bajas) {
    const aciertos = Math.round((f.first / 100) * f.firstN);
    hallazgos.push({
      tipo: 'dificultad',
      texto: '«' + f.label + '»: acertó el primer intento en ' + aciertos + ' de ' + f.firstN + ' casos (' + pct(f.first) + ').' +
        (f.firstN < 5 ? ' Con n=' + f.firstN + ', esto es una señal a observar, no una dificultad del grupo.' : ' Conviene revisar el enunciado y el criterio antes de atribuirlo al grupo.')
    });
  }
  const corregidas = filas.filter(f => (f.corrected || 0) > 0);
  for (const f of corregidas) {
    hallazgos.push({
      tipo: 'correccion',
      texto: '«' + f.label + '»: ' + f.corrected + ' intento(s) empezaron con error y llegaron al acierto; ' + f.retries + ' intento(s) reintentaron.' +
        (f.corrected < 3 ? ' La muestra es pequeña: describe el registro, no una tendencia.' : '')
    });
  }
  const sinCierre = s.sessions_started - s.sessions_completed;
  if (sinCierre > 0) {
    hallazgos.push({
      tipo: 'dificultad',
      texto: sinCierre + ' de ' + s.sessions_started + ' intentos no llegaron al cierre. No se puede saber si fue abandono, falta de tiempo o un problema técnico: el registro no lo dice.'
    });
  }
  const ayudas = Object.entries(b.by_item || {}).filter(([id, c]) => c.interacted && etiquetaDe(estado.proyecto, id).tipo === 'feedback')
    .reduce((acc, [, c]) => acc + c.interacted, 0);
  if (ayudas > 0) {
    hallazgos.push({
      tipo: 'exploracion',
      texto: 'Se abrió retroalimentación ' + ayudas + ' vez/veces en ' + s.sessions_started + ' intentos. Usar una ayuda no demuestra dominio ni dependencia; solo indica que se pidió apoyo.'
    });
  }
  const pantallas = Object.values(b.by_item || {}).filter(c => c.experienced).length;
  if (pantallas > 0) {
    hallazgos.push({
      tipo: 'exploracion',
      texto: 'Se registraron ' + pantallas + ' pantallas distintas con al menos una visita. Ver una pantalla indica que se mostró, no que se leyó.'
    });
  }
  if (!hallazgos.length) {
    const li = el('li', 'hallazgo');
    li.append(el('p', null, 'No hay respuestas evaluables suficientes para describir dificultades. El tablero no rellena ese vacío con inferencias.'));
    caja.append(li);
    return;
  }
  for (const h of hallazgos) {
    const li = el('li', 'hallazgo ' + h.tipo);
    li.append(el('p', null, h.texto));
    const base = el('span', 'base', 'Base: ' + (h.tipo === 'correccion' ? 'reintentos registrados' : h.tipo === 'exploracion' ? 'pantallas y ayudas registradas' : 'primeras respuestas e intentos iniciados') + ' · datos de práctica, no evaluación de aprendizaje.');
    li.append(base);
    caja.append(li);
  }
  if (s.sessions_started < 5) {
    const li = el('li', 'hallazgo');
    li.append(el('p', null, 'Muestra pequeña: ' + s.sessions_started + ' intentos iniciados. Con este volumen no corresponde hablar de tendencia del grupo; se sugiere ampliar la participación o usar estos datos solo como exploración.'));
    caja.append(li);
  }
}

/* ---------- 7. Acciones ---------- */
function renderAcciones() {
  const { breakdown: b } = estado.datos;
  const lista = $('grupo-acciones');
  lista.replaceChildren();
  for (const [clave, def] of Object.entries(ACCIONES)) {
    const li = el('li');
    li.append(el('span', 'cifra', nf.format(b.counts[clave] || 0)));
    li.append(el('span', 'accion', def.nombre));
    li.append(el('span', 'desc', def.desc));
    lista.append(li);
  }
  $('acciones-total').textContent = nf.format(b.total) + ' acciones registradas en total';

  const cuerpo = $('cuerpo-items');
  cuerpo.replaceChildren();
  const items = Object.entries(b.by_item || {}).sort((x, y) => {
    const sx = Object.values(x[1]).reduce((a, c) => a + c, 0), sy = Object.values(y[1]).reduce((a, c) => a + c, 0);
    return sy - sx;
  });
  if (!items.length) {
    const tr = el('tr'); const td = el('td', null, 'Sin ítems registrados.'); td.colSpan = 5; tr.append(td); cuerpo.append(tr);
  }
  for (const [id, cuenta] of items) {
    const meta = etiquetaDe(estado.proyecto, id);
    const total = Object.values(cuenta).reduce((a, c) => a + c, 0);
    const tr = el('tr');
    const t1 = el('td', null, id); t1.dataset.label = 'Ítem';
    const t2 = el('td', null, meta.texto); t2.dataset.label = 'Etiqueta';
    const t3 = el('td'); t3.dataset.label = 'Tipo';
    t3.append(el('span', 'etiqueta-tipo ' + meta.tipo, TIPOS[meta.tipo] || meta.tipo));
    const t4 = el('td', 'num', nf.format(total)); t4.dataset.label = 'Acciones';
    const t5 = el('td', null, Object.entries(cuenta).map(([k, v]) => (ACCIONES[k] ? ACCIONES[k].nombre : k).toLowerCase() + ': ' + v).join(' · '));
    t5.dataset.label = 'Desglose';
    tr.append(t1, t2, t3, t4, t5);
    cuerpo.append(tr);
  }
}

/* ---------- 8. Individual + JSON ---------- */
function renderIndividual() {
  const p = estado.proyecto;
  const mcp = $('mcp');
  mcp.replaceChildren();
  mcp.append(document.createTextNode('MCP agregado de este proyecto: '));
  const a = el('a', null, location.origin + '/mcp?project=' + p);
  a.href = '/mcp?project=' + encodeURIComponent(p);
  mcp.append(a);
}
function renderJson() {
  const d = estado.datos;
  $('json-summary').textContent = JSON.stringify(d.summary, null, 2);
  $('json-breakdown').textContent = JSON.stringify(d.breakdown, null, 2);
  $('json-questions').textContent = JSON.stringify(d.questions, null, 2);
}

/* ---------- Controles ---------- */
function iniciar() {
  const sel = $('project');
  const pedido = new URLSearchParams(location.search).get('project');
  if (pedido && [...sel.options].some(o => o.value === pedido)) sel.value = pedido;
  sel.addEventListener('change', () => {
    const url = new URL(location.href);
    url.searchParams.set('project', sel.value);
    history.replaceState(null, '', url);
    cargar(sel.value);
  });
  $('refresh').addEventListener('click', () => cargar(sel.value));
  $('filtro-tipo').addEventListener('change', (e) => { estado.filtro = e.target.value; if (estado.datos) renderTabla(); });
  document.querySelectorAll('#tabla-preguntas thead button[data-orden]').forEach(b => {
    b.addEventListener('click', () => {
      const campo = b.dataset.orden;
      estado.orden.dir = estado.orden.campo === campo ? -estado.orden.dir : 1;
      estado.orden.campo = campo;
      document.querySelectorAll('#tabla-preguntas thead th').forEach(th => th.removeAttribute('aria-sort'));
      const th = b.closest('th');
      th.setAttribute('aria-sort', estado.orden.dir === 1 ? 'ascending' : 'descending');
      if (estado.datos) renderTabla();
    });
  });
  cargar(sel.value);
}
document.addEventListener('DOMContentLoaded', iniciar);
