/* Vista demostrativa por participante · datos ficticios y aislados.
   No consulta la API ni mezcla registros reales. Genera siempre el mismo
   conjunto con una semilla fija para que la demostración sea reproducible. */
'use strict';

const OBJ = (window.ETIQUETAS_OBJETOS || {})['integridad-ia-v2'];
const PREGUNTAS = Object.keys(OBJ.preguntas);
const PANTALLAS = Object.keys(OBJ.pantallas);
const AYUDAS = Object.keys(OBJ.ayudas);
const CORRECTAS = {
  'frontera': 'a', 'escena-1': 'A', 'escena-2': 'A', 'escena-3': 'A',
  'declaracion': 'a[,]b[,]c',
  'protocolo-1': 'a', 'protocolo-2': 'a', 'protocolo-3': 'a', 'protocolo-4': 'a'
};
const TIPOS = { evaluable: 'Evaluable', diagnostica: 'Diagnóstica', autocotejo: 'Autocotejo' };

const $ = (id) => document.getElementById(id);
const nf = new Intl.NumberFormat('es-CL');
const pct = (v, d = 0) => v === null || v === undefined ? '—' : v.toLocaleString('es-CL', { minimumFractionDigits: d, maximumFractionDigits: d }) + ' %';
const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt !== undefined && txt !== null) n.textContent = txt; return n; };
const hora = (d) => d.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
const fechaHora = (d) => d.toLocaleString('es-CL', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });

/* ---------- PRNG determinista ---------- */
function semilla(texto) {
  let h = 2166136261;
  for (let i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function prng(s) {
  return function () {
    s |= 0; s = (s + 0x6D2B79F5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- Perfiles ficticios ----------
   Cada perfil describe un arquetipo de recorrido, no una persona. */
const PERFILES = [
  { codigo: 'P-01', arquetipo: 'Recorrido completo, sin reintentos', intentos: [{ skill: .95, hasta: 15, completa: true, reintentos: false, pista: false, dia: 0 }] },
  { codigo: 'P-02', arquetipo: 'Completa con una corrección en escenas', intentos: [{ skill: .68, hasta: 15, completa: true, reintentos: true, pista: true, dia: 0 }] },
  { codigo: 'P-03', arquetipo: 'Abandona en el Momento 3', intentos: [{ skill: .6, hasta: 6, completa: false, reintentos: true, pista: true, dia: 0 }] },
  { codigo: 'P-04', arquetipo: 'Dos intentos: mejora en el segundo', intentos: [{ skill: .45, hasta: 8, completa: false, reintentos: true, pista: true, dia: 1 }, { skill: .78, hasta: 15, completa: true, reintentos: true, pista: true, dia: 7 }] },
  { codigo: 'P-05', arquetipo: 'Completa con dificultad en el protocolo', intentos: [{ skill: .55, hasta: 15, completa: true, reintentos: true, pista: true, dia: 1 }] },
  { codigo: 'P-06', arquetipo: 'Recorre contenidos y abre muchas ayudas', intentos: [{ skill: .72, hasta: 15, completa: true, reintentos: true, pista: true, dia: 1 }] },
  { codigo: 'P-07', arquetipo: 'Sin cierre, responde solo la apertura', intentos: [{ skill: .5, hasta: 1, completa: false, reintentos: false, pista: false, dia: 2 }] },
  { codigo: 'P-08', arquetipo: 'Completa sin releer contenidos', intentos: [{ skill: .62, hasta: 15, completa: true, reintentos: false, pista: false, dia: 2 }] },
  { codigo: 'P-09', arquetipo: 'Dos intentos: primero incompleto, después cierra', intentos: [{ skill: .4, hasta: 4, completa: false, reintentos: false, pista: false, dia: 3 }, { skill: .7, hasta: 15, completa: true, reintentos: true, pista: true, dia: 8 }] },
  { codigo: 'P-10', arquetipo: 'Completa con varios reintentos', intentos: [{ skill: .48, hasta: 15, completa: true, reintentos: true, pista: true, dia: 3 }] },
  { codigo: 'P-11', arquetipo: 'Completa con buen desempeño', intentos: [{ skill: .88, hasta: 15, completa: true, reintentos: false, pista: false, dia: 4 }] },
  { codigo: 'P-12', arquetipo: 'En curso, se detiene en el protocolo', intentos: [{ skill: .58, hasta: 10, completa: false, reintentos: true, pista: true, dia: 4 }] }
];

const BASE = Date.UTC(2026, 10, 23, 13, 10, 0); // 23-nov-2026

function valorCorrecto(id) { return CORRECTAS[id] || null; }
function opciones(id) { return Object.keys(OBJ.preguntas[id].opciones || {}); }
function valorErroneo(id, rnd) {
  const ops = opciones(id);
  const correcta = valorCorrecto(id);
  if (id === 'declaracion') {
    const variantes = ['a[,]b', 'a[,]c', 'b[,]c', 'a[,]b[,]c[,]d', 'd'];
    return variantes[Math.floor(rnd() * variantes.length)];
  }
  const otras = ops.filter(o => o !== correcta);
  return otras[Math.floor(rnd() * otras.length)];
}

function construir() {
  return PERFILES.map((perfil, indice) => {
    const rnd = prng(semilla('[demo-xapi-20261130]' + perfil.codigo));
    const intentos = perfil.intentos.map((spec, k) => {
      const inicio = new Date(BASE + spec.dia * 86400000 + indice * 37 * 60000 + k * 3 * 3600000);
      let t = inicio.getTime();
      const respuestas = [];
      const pantallas = [];
      const ayudas = [];
      const total = Math.min(spec.hasta, PREGUNTAS.length);
      for (let i = 0; i < total; i++) {
        const id = PREGUNTAS[i];
        t += (90000 + Math.floor(rnd() * 210000));
        if (i < PANTALLAS.length) {
          pantallas.push({ id: PANTALLAS[i], hora: new Date(t) });
          t += 60000 + Math.floor(rnd() * 120000);
        }
        const correcta = valorCorrecto(id);
        const acierta = correcta ? rnd() < spec.skill : null;
        const valor = !correcta ? opciones(id)[Math.floor(rnd() * opciones(id).length)] : (acierta ? correcta : valorErroneo(id, rnd));
        const reintentos = [];
        let feedback = false;
        if (correcta && !acierta && spec.reintentos && rnd() < .75) {
          t += 40000 + Math.floor(rnd() * 60000);
          feedback = true;
          const corrige = rnd() < .8;
          reintentos.push({ valor: corrige ? correcta : valorErroneo(id, rnd), hora: new Date(t), acierto: corrige });
          if (spec.pista) ayudas.push({ id: 'feedback-' + id, hora: new Date(t - 20000) });
        } else if (spec.pista && rnd() < .3) {
          ayudas.push({ id: 'feedback-' + id, hora: new Date(t - 15000) });
        }
        respuestas.push({ id, tipo: OBJ.preguntas[id].tipo, valor, acierto: acierta, reintentos, feedback, hora: new Date(t) });
      }
      // Pantallas de contenido restantes si el recorrido es completo.
      if (spec.completa) {
        for (const p of PANTALLAS) if (!pantallas.some(x => x.id === p)) { t += 70000; pantallas.push({ id: p, hora: new Date(t) }); }
        if (!ayudas.some(a => a.id === 'aplicacion-cotejada') && rnd() < .6) ayudas.push({ id: 'aplicacion-cotejada', hora: new Date(t) });
      }
      const fin = spec.completa ? new Date(t + 90000) : null;
      return { n: k + 1, inicio, fin, completa: spec.completa, respuestas, pantallas, ayudas };
    });
    return { codigo: perfil.codigo, arquetipo: perfil.arquetipo, intentos };
  });
}

const DATOS = construir();

/* ---------- Derivados ---------- */
function puntajeIntento(intento) {
  const evalResp = intento.respuestas.filter(r => r.tipo === 'evaluable');
  if (!intento.completa || !evalResp.length) return null;
  const puntos = evalResp.reduce((acc, r) => {
    const ultimo = r.reintentos.length ? r.reintentos[r.reintentos.length - 1] : null;
    const ok = ultimo ? ultimo.acierto : r.acierto === true;
    return acc + (ok ? 1 : 0);
  }, 0);
  return (100 * puntos) / evalResp.length;
}
function avance(p) {
  const ult = p.intentos[p.intentos.length - 1];
  return (100 * ult.respuestas.length) / PREGUNTAS.length;
}
function estadoDe(p) {
  const ult = p.intentos[p.intentos.length - 1];
  return ult.completa ? 'completo' : 'encurso';
}
function tieneReintentos(p) {
  return p.intentos.some(i => i.respuestas.some(r => r.reintentos.length));
}
function ultimoRegistro(p) {
  const ult = p.intentos[p.intentos.length - 1];
  const marcas = [ult.inicio.getTime()].concat(
    ult.respuestas.map(r => r.reintentos.length ? r.reintentos[r.reintentos.length - 1].hora.getTime() : 0),
    ult.pantallas.map(x => x.hora.getTime())
  );
  return new Date(Math.max.apply(null, marcas));
}
function primerAciertoDe(p) {
  const prim = p.intentos[0];
  const ev = prim.respuestas.filter(r => r.tipo === 'evaluable');
  if (!ev.length) return null;
  return { ok: ev.filter(r => r.acierto === true).length, n: ev.length };
}

/* ---------- Textos ---------- */
function valorTexto(id, valor) {
  if (valor === null || valor === undefined) return '—';
  const ops = OBJ.preguntas[id].opciones || {};
  if (id === 'declaracion') return valor.split('[,]').map(v => ops[v] || v).join(' + ');
  return ops[valor] || valor;
}
function marca(acierto) {
  if (acierto === null || acierto === undefined) return '·';
  return acierto ? '✓' : '✗';
}

/* ---------- Vista grupo ---------- */
function renderGrupo() {
  const totalIntentos = DATOS.reduce((a, p) => a + p.intentos.length, 0);
  const completados = DATOS.reduce((a, p) => a + p.intentos.filter(i => i.completa).length, 0);
  const puntajes = DATOS.map(p => puntajeIntento(p.intentos[p.intentos.length - 1])).filter(v => v !== null);
  const primeros = DATOS.map(primerAciertoDe).filter(Boolean);
  const okTotal = primeros.reduce((a, x) => a + x.ok, 0);
  const nTotal = primeros.reduce((a, x) => a + x.n, 0);
  const conReintentos = DATOS.filter(tieneReintentos).length;

  const caja = $('kpis-demo');
  caja.replaceChildren();
  const kpis = [
    { r: 'Participantes', v: nf.format(DATOS.length), d: 'Ficticios, con seudónimo de demostración.' },
    { r: 'Intentos iniciados / con cierre', v: nf.format(totalIntentos) + ' / ' + nf.format(completados), d: (totalIntentos - completados) + ' quedaron sin cierre.' },
    { r: 'Tasa de finalización', v: pct(100 * completados / totalIntentos), d: completados + ' de ' + totalIntentos + ' intentos (denominador: intentos, no personas).', dest: true },
    { r: 'Acierto en el primer intento', v: nTotal ? pct(100 * okTotal / nTotal) : '—', d: okTotal + ' de ' + nTotal + ' primeras respuestas evaluables.', dest: true },
    { r: 'Puntaje final medio', v: puntajes.length ? pct(puntajes.reduce((a, b) => a + b, 0) / puntajes.length) : '—', d: 'Sobre el último intento con cierre de ' + puntajes.length + ' participante(s). No es nota.' }
  ];
  for (const k of kpis) {
    const a = el('article', 'kpi' + (k.dest ? ' destacado' : ''));
    a.append(el('p', 'rotulo', k.r), el('p', 'valor', k.v), el('p', 'detalle', k.d));
    caja.append(a);
  }
  $('nota-demo').textContent = conReintentos + ' de ' + DATOS.length + ' participantes ficticios tienen al menos un reintento registrado en algún intento.';
  renderLista();
}

let filtros = { estado: 'todos', orden: 'codigo', texto: '' };

function renderLista() {
  let lista = DATOS.slice();
  if (filtros.estado === 'completo') lista = lista.filter(p => estadoDe(p) === 'completo');
  if (filtros.estado === 'encurso') lista = lista.filter(p => estadoDe(p) === 'encurso');
  if (filtros.estado === 'reintentos') lista = lista.filter(tieneReintentos);
  if (filtros.texto) lista = lista.filter(p => p.codigo.toLowerCase().includes(filtros.texto.toLowerCase()));

  if (filtros.orden === 'avance') lista.sort((a, b) => avance(a) - avance(b));
  else if (filtros.orden === 'puntaje') lista.sort((a, b) => (puntajeIntento(a.intentos[a.intentos.length - 1]) ?? -1) - (puntajeIntento(b.intentos[b.intentos.length - 1]) ?? -1));
  else if (filtros.orden === 'reciente') lista.sort((a, b) => ultimoRegistro(b) - ultimoRegistro(a));
  else lista.sort((a, b) => a.codigo.localeCompare(b.codigo, 'es'));

  const ul = $('lista-participantes');
  ul.replaceChildren();
  $('lista-vacia').hidden = lista.length > 0;
  $('lista-resumen').textContent = lista.length + ' de ' + DATOS.length + ' participantes visibles';
  for (const p of lista) {
    const li = el('li', 'fila-participante');
    const quien = el('div');
    const b = el('button', 'sec', 'Ver ficha de ' + p.codigo);
    b.type = 'button';
    b.style.padding = '4px 10px';
    b.style.minHeight = '38px';
    b.style.fontWeight = '700';
    b.addEventListener('click', () => { location.hash = 'p=' + p.codigo; });
    quien.append(b);
    const meta = el('span', 'meta', p.arquetipo + ' · ' + p.intentos.length + ' intento(s) · último registro ' + fechaHora(ultimoRegistro(p)));
    quien.append(meta);
    const est = el('div');
    est.append(el('span', 'pastilla ' + (estadoDe(p) === 'completo' ? 'ok' : 'alerta'), estadoDe(p) === 'completo' ? 'Con cierre' : 'Sin cierre'));
    const cifras = el('div', 'cifras');
    cifras.append(document.createTextNode('Avance ' + Math.round(avance(p)) + ' %'));
    const pt = puntajeIntento(p.intentos[p.intentos.length - 1]);
    cifras.append(el('span', 'meta', pt === null ? 'Sin puntaje final' : 'Puntaje ' + pct(pt)));
    li.append(quien, est, cifras);
    ul.append(li);
  }
}

/* ---------- Vista ficha ---------- */
function renderFicha(codigo) {
  const p = DATOS.find(x => x.codigo === codigo);
  if (!p) { location.hash = ''; return; }
  $('vista-grupo').hidden = true;
  $('migas').hidden = true;
  const v = $('vista-ficha');
  v.hidden = false;
  v.replaceChildren();
  v.append(migas(p.codigo));

  const ult = p.intentos[p.intentos.length - 1];
  const cab = el('section', 'seccion');
  const h = el('header');
  h.append(el('h2', null, 'Participante ' + p.codigo.slice(2) + ' · seudónimo de demostración'));
  h.append(el('p', null, p.arquetipo));
  cab.append(h);
  const datos = el('dl', 'ficha-datos');
  const pares = [
    ['Estado', estadoDe(p) === 'completo' ? 'Con cierre' : 'Sin cierre'],
    ['Intentos', nf.format(p.intentos.length)],
    ['Primer inicio', fechaHora(p.intentos[0].inicio)],
    ['Último registro', fechaHora(ultimoRegistro(p))],
    ['Avance del último intento', ult.respuestas.length + ' de ' + PREGUNTAS.length + ' interacciones (' + Math.round(avance(p)) + ' %)'],
    ['Puntaje del último intento', puntajeIntento(ult) === null ? 'Sin cierre' : pct(puntajeIntento(ult))]
  ];
  for (const [k, val] of pares) { const d = el('div'); d.append(el('dt', null, k), el('dd', null, val)); datos.append(d); }
  cab.append(datos);
  const nota = el('p', 'nota', 'Datos ficticios con semilla fija. En una vista autorizada, este encabezado mostraría el seudónimo de cohorte o la identidad institucional que el curso haya declarado.');
  cab.append(nota);
  v.append(cab);

  v.append(seccionComparacion(p));
  v.append(seccionIntentos(p));
  v.append(seccionReintentos(p));
  return v;
}

function migas(codigo) {
  const nav = el('nav', 'migas');
  nav.setAttribute('aria-label', 'Ubicación');
  nav.append(document.createTextNode('Demostración'));
  const sep = el('span', 'sep', '›'); sep.setAttribute('aria-hidden', 'true');
  const a = el('a', null, 'Grupo demostrativo'); a.href = '#';
  const sep2 = el('span', 'sep', '›'); sep2.setAttribute('aria-hidden', 'true');
  nav.append(sep, a, sep2, el('span', null, 'Participante ' + codigo));
  return nav;
}

function seccionComparacion(p) {
  const s = el('section', 'seccion');
  const h = el('header');
  h.append(el('h2', null, 'Primer intento frente al último'));
  h.append(el('p', null, p.intentos.length > 1 ? 'Comparación por pregunta' : 'Solo hay un intento'));
  s.append(h);
  if (p.intentos.length < 2) {
    s.append(el('p', 'pregunta-guia', 'Con un solo intento no existe comparación posible. Mostrar «progreso» aquí sería inventarlo.'));
    s.append(el('p', 'nota', 'La ficha describe lo registrado en ese intento: ' + p.intentos[0].respuestas.length + ' interacciones y ' + (p.intentos[0].completa ? 'cierre alcanzado' : 'sin cierre') + '.'));
    return s;
  }
  s.append(el('p', 'pregunta-guia', '¿Qué cambió entre el primer intento y el último? Se muestran solo preguntas respondidas en ambos.'));
  const primero = p.intentos[0], ultimo = p.intentos[p.intentos.length - 1];
  const envoltura = el('div', 'tabla-envoltura');
  const t = el('table');
  const cap = el('caption', null, 'Valor elegido en cada intento. ✓ acierto, ✗ error, · sin respuesta.');
  t.append(cap);
  const thead = el('thead'), trh = el('tr');
  ['Pregunta', '1.er intento', 'Último intento', 'Cambio'].forEach((x, i) => trh.append(el('th', i === 0 ? null : 'num', x)));
  thead.append(trh);
  const tb = el('tbody');
  let mejoras = 0, igual = 0, retro = 0;
  for (const id of PREGUNTAS) {
    const a = primero.respuestas.find(r => r.id === id);
    const b = ultimo.respuestas.find(r => r.id === id);
    if (!a || !b) continue;
    const okA = a.reintentos.length ? a.reintentos[a.reintentos.length - 1].acierto : a.acierto;
    const okB = b.reintentos.length ? b.reintentos[b.reintentos.length - 1].acierto : b.acierto;
    let cambio = 'Sin puntaje';
    if (okA !== null && okB !== null) {
      if (okA === false && okB === true) { cambio = 'Mejoró'; mejoras++; }
      else if (okA === true && okB === false) { cambio = 'Empeoró'; retro++; }
      else { cambio = 'Sin cambio'; igual++; }
    }
    const tr = el('tr');
    const td1 = el('td', null, OBJ.preguntas[id].etiqueta); td1.dataset.label = 'Pregunta';
    const td2 = el('td', 'num', marca(okA) + ' ' + valorTexto(id, a.valor)); td2.dataset.label = '1.er intento';
    const td3 = el('td', 'num', marca(okB) + ' ' + valorTexto(id, b.valor)); td3.dataset.label = 'Último intento';
    const td4 = el('td', 'num', cambio); td4.dataset.label = 'Cambio';
    tr.append(td1, td2, td3, td4);
    tb.append(tr);
  }
  t.append(thead, tb);
  envoltura.append(t);
  s.append(envoltura);
  s.append(el('p', 'nota', 'Resumen: ' + mejoras + ' mejoró, ' + retro + ' empeoró, ' + igual + ' sin cambio. Con ' + (mejoras + retro + igual) + ' preguntas comparables, esto describe dos intentos, no una trayectoria de aprendizaje.'));
  return s;
}

function seccionIntentos(p) {
  const s = el('section', 'seccion');
  const h = el('header');
  h.append(el('h2', null, 'Evidencias registradas por intento'));
  h.append(el('p', null, 'Secuencia de acciones del intento seleccionado'));
  s.append(h);
  s.append(el('p', 'pregunta-guia', '¿Qué evidencia tengo de esta persona? Solo acciones registradas: pantallas vistas, respuestas, ayudas y cierre.'));

  const selector = el('div', 'enlaces');
  selector.setAttribute('role', 'group');
  selector.setAttribute('aria-label', 'Elegir intento');
  const contenedor = el('div');

  const pintar = (n) => {
    const intento = p.intentos[n - 1];
    selector.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.n) === n)));
    contenedor.replaceChildren(timeline(intento));
  };
  p.intentos.forEach(intento => {
    const b = el('button', 'sec', 'Intento ' + intento.n + ' · ' + intento.inicio.toLocaleDateString('es-CL', { day: '2-digit', month: 'short' }));
    b.type = 'button';
    b.dataset.n = String(intento.n);
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', () => pintar(intento.n));
    selector.append(b);
  });
  s.append(selector, contenedor);
  pintar(p.intentos.length);
  return s;
}

function timeline(intento) {
  const caja = el('div');
  const cab = el('p', 'nota');
  cab.textContent = 'Intento ' + intento.n + ' · inicio ' + fechaHora(intento.inicio) + ' · ' + (intento.completa ? 'cierre ' + hora(intento.fin) : 'sin cierre registrado') + ' · ' + intento.respuestas.length + ' de ' + PREGUNTAS.length + ' preguntas respondidas.';
  caja.append(cab);

  const eventos = [];
  eventos.push({ t: intento.inicio, tipo: 'Inicio del intento', detalle: 'Se abrió el intento con un alias de práctica.' });
  for (const pa of intento.pantallas) eventos.push({ t: pa.hora, tipo: 'Pantalla vista', detalle: OBJ.pantallas[pa.id] || pa.id });
  for (const r of intento.respuestas) {
    const ok = r.acierto;
    eventos.push({
      t: r.hora,
      tipo: 'Respuesta · ' + (TIPOS[r.tipo] || r.tipo),
      detalle: OBJ.preguntas[r.id].etiqueta + ' → ' + valorTexto(r.id, r.valor) + (ok === null ? ' (sin puntaje)' : ok ? ' (acierto)' : ' (error)')
    });
    for (const re of r.reintentos) eventos.push({ t: re.hora, tipo: 'Reintento', detalle: 'Misma pregunta → ' + valorTexto(r.id, re.valor) + (re.acierto ? ' (acierto)' : ' (error)') });
  }
  for (const ay of intento.ayudas) eventos.push({ t: ay.hora, tipo: 'Ayuda abierta', detalle: OBJ.ayudas[ay.id] || ay.id });
  if (intento.completa) eventos.push({ t: intento.fin, tipo: 'Cierre del intento', detalle: 'Llegó al final. No acredita aprendizaje.' });
  eventos.sort((a, b) => a.t - b.t);

  const ul = el('ul', 'timeline');
  for (const e of eventos) {
    const li = el('li');
    li.append(el('span', 'cuando', hora(e.t) + ' · ' + e.tipo));
    li.append(document.createTextNode(e.detalle));
    ul.append(li);
  }
  caja.append(ul);
  if (!eventos.length) caja.append(el('p', 'nota', 'Sin eventos en este intento.'));
  return caja;
}

function seccionReintentos(p) {
  const s = el('section', 'seccion');
  const h = el('header');
  h.append(el('h2', null, 'Reintentos y correcciones'));
  h.append(el('p', null, 'Solo preguntas con más de una respuesta'));
  s.append(h);
  const filas = [];
  for (const intento of p.intentos) {
    for (const r of intento.respuestas) {
      if (!r.reintentos.length) continue;
      const okFinal = r.reintentos[r.reintentos.length - 1].acierto;
      filas.push({ intento: intento.n, id: r.id, primero: r.valor, ultimo: r.reintentos[r.reintentos.length - 1].valor, n: r.reintentos.length, corregido: r.acierto === false && okFinal === true });
    }
  }
  if (!filas.length) {
    s.append(el('p', 'nota', 'No hay reintentos registrados en los intentos de este participante.'));
    return s;
  }
  const envoltura = el('div', 'tabla-envoltura');
  const t = el('table');
  t.append(el('caption', null, 'Reintentos por pregunta. Un reintento cuenta como respuesta nueva.'));
  const thead = el('thead'), trh = el('tr');
  ['Intento', 'Pregunta', 'Primera respuesta', 'Respuesta final', 'Reintentos', 'Corrigió tras error'].forEach((x, i) => trh.append(el('th', i >= 4 ? 'num' : null, x)));
  thead.append(trh);
  const tb = el('tbody');
  for (const f of filas) {
    const tr = el('tr');
    const c1 = el('td', 'num', String(f.intento)); c1.dataset.label = 'Intento';
    const c2 = el('td', null, OBJ.preguntas[f.id].etiqueta); c2.dataset.label = 'Pregunta';
    const c3 = el('td', null, valorTexto(f.id, f.primero)); c3.dataset.label = 'Primera respuesta';
    const c4 = el('td', null, valorTexto(f.id, f.ultimo)); c4.dataset.label = 'Respuesta final';
    const c5 = el('td', 'num', String(f.n)); c5.dataset.label = 'Reintentos';
    const c6 = el('td', 'num', f.corregido ? 'Sí' : 'No'); c6.dataset.label = 'Corrigió tras error';
    tr.append(c1, c2, c3, c4, c5, c6);
    tb.append(tr);
  }
  t.append(thead, tb);
  envoltura.append(t);
  s.append(envoltura);
  s.append(el('p', 'nota', 'Corregir tras un error indica que hubo una segunda oportunidad y que se usó. No indica por sí solo que la comprensión se haya consolidado.'));
  return s;
}

/* ---------- Límites declarados ---------- */
const LIMITES = [
  'No hay datos reales: todo el conjunto es ficticio, con semilla fija y aislado de la API.',
  'No hay autenticación ni autorización: por eso esta página no podría mostrar registros reales aunque existieran.',
  'No usa alias, códigos internos ni identificadores persistentes de seguimiento: solo códigos de demostración P-01…P-12.',
  'No hay comparación con el resto de la cohorte más allá de los agregados de esta misma demostración.',
  'No se infiere diagnóstico de aprendizaje: se describen acciones registradas y se declara su base.'
];
function renderLimites() {
  const ul = $('limites-demo');
  for (const t of LIMITES) ul.append(el('li', null, t));
}

/* ---------- Router ---------- */
function ruta() {
  const h = location.hash.replace(/^#/, '');
  const m = /^p=(P-\d{2})$/.exec(h);
  if (m && DATOS.some(p => p.codigo === m[1])) {
    renderFicha(m[1]);
    window.scrollTo(0, 0);
  } else {
    $('migas').hidden = false;
    $('vista-ficha').hidden = true;
    $('vista-ficha').replaceChildren();
    $('vista-grupo').hidden = false;
  }
}

document.addEventListener('DOMContentLoaded', () => {
  renderGrupo();
  renderLimites();
  $('filtro-estado').addEventListener('change', e => { filtros.estado = e.target.value; renderLista(); });
  $('orden-lista').addEventListener('change', e => { filtros.orden = e.target.value; renderLista(); });
  $('buscar').addEventListener('input', e => { filtros.texto = e.target.value.trim(); renderLista(); });
  window.addEventListener('hashchange', ruta);
  ruta();
});
