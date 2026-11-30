/* Instrumentación xAPI del objeto ia-inventa-respuestas.
   No modifica el motor, el diseño ni el contenido: observa el estado real que el
   propio objeto ya guarda (paso, d1..d5, c1..c5, ac[0..3], t) y emite un evento
   por acción significativa contra el contrato del circuito existente.
   Privacidad: el texto libre de «Explícalo con tus palabras» nunca se envía;
   solo se registra que la persona escribió. */
(() => {
  'use strict';
  const proyecto = document.currentScript?.dataset.project || 'ia-inventa-v1';
  const endpoint = '/api/event?project=' + encodeURIComponent(proyecto);
  const claveCola = 'ia-inventa-cola:' + proyecto;
  const claveAlias = 'ia-inventa-alias:' + proyecto;

  let actor = null, sesion = crypto.randomUUID(), iniciado = false, terminado = false;
  let cola = [];
  try { cola = JSON.parse(localStorage.getItem(claveCola) || '[]'); if (!Array.isArray(cola)) cola = []; } catch { cola = []; }
  const pendientes = []; // observaciones previas a la identificación
  let drenando = false;

  const guardarCola = () => { try { localStorage.setItem(claveCola, JSON.stringify(cola)); } catch { } };
  function aviso(texto) {
    let el = document.getElementById('tracking-status');
    if (!el && document.body) {
      el = document.createElement('p'); el.id = 'tracking-status'; el.setAttribute('role', 'status');
      el.style.cssText = 'font-size:.9rem;margin:.5rem 0;color:#334';
      document.body.append(el);
    }
    if (el) el.textContent = texto;
  }

  async function drenar() {
    if (drenando) return; drenando = true;
    try {
      while (cola.length) {
        const e = cola[0];
        let r;
        try {
          r = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(e), signal: AbortSignal.timeout(10000) });
          const j = await r.json();
          if (!r.ok || !j.ok) throw new Error(j.error || ('HTTP ' + r.status));
          cola.shift(); guardarCola();
          aviso('Registro guardado. Pendientes: ' + cola.length);
        } catch (err) {
          aviso('Registro pendiente (' + cola.length + '): ' + err.message + '. Pulsa «Reintentar registro».');
          break;
        }
      }
    } finally { drenando = false; }
  }

  function emitir(step, item, answer, duration_ms) {
    if (!actor) { pendientes.push({ step, item, answer, duration_ms }); return Promise.resolve(); }
    if (terminado && step !== 'completed') return Promise.resolve();
    if (cola.length >= 200) { aviso('Cola llena: sincroniza antes de continuar.'); return Promise.resolve(); }
    const e = { id: crypto.randomUUID(), project: proyecto, session: sesion, actor, step };
    if (item != null) e.item = item;
    if (answer != null) e.answer = answer;
    if (duration_ms != null) e.duration_ms = Math.max(0, Math.min(7200000, Math.round(duration_ms)));
    cola.push(e); guardarCola(); drenar();
    return Promise.resolve();
  }

  const api = {
    get actor() { return actor; },
    get pending() { return cola.length; },
    async identificar(alias) {
      const normalizado = String(alias || '').normalize('NFKC').trim().toLocaleLowerCase('es').replace(/\s+/g, ' ');
      if (!normalizado || normalizado.length > 40 || /@|https?:|^[\d.\-k]+$/i.test(normalizado)) {
        throw new Error('Usa un nombre ficticio o alias, sin RUT ni correo.');
      }
      const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(location.origin + '|' + proyecto + '|' + normalizado));
      actor = 'anon-' + [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('');
      try { localStorage.setItem(claveAlias, String(alias).trim()); } catch { }
      iniciado = true;
      // El alias visible viaja solo en el evento de inicio; el tablero lo muestra como práctica.
      cola.push({ id: crypto.randomUUID(), project: proyecto, session: sesion, actor, step: 'initialized', alias: String(alias).trim() });
      guardarCola(); drenar();
      while (pendientes.length) { const p = pendientes.shift(); emitir(p.step, p.item, p.answer, p.duration_ms); }
      aviso('Práctica registrada como «' + String(alias).trim() + '».');
      return actor;
    },
    start() { return iniciado ? Promise.resolve() : Promise.resolve(); },
    pantalla: (id) => emitir('experienced', id),
    respuesta: (id, valor, ms) => emitir('answered', id, valor, ms),
    accion: (id) => emitir('interacted', id),
    completo: () => { terminado = true; return emitir('completed', null, null); },
    reintentar: drenar
  };
  window.EduTrack = api;
  window.anotar = (tipo, d = {}) => {
    if (tipo === 'pantalla') api.pantalla(d.objeto);
    else if (tipo === 'ayuda') api.accion(d.objeto);
    else if (tipo === 'final') api.completo();
  };

  // ---- Observación del estado real del objeto ----
  const Seg = window.SeguimientoIA;
  if (Seg && typeof Seg.crear === 'function') {
    const original = Seg.crear;
    Seg.crear = function (opciones) {
      const t = original.call(this, opciones);
      let previo = t.estado();
      let pantallaActual = null, desde = performance.now();
      let expRegistrada = false;

      function tituloVisible() {
        const n = document.querySelector('#contenido-principal .titulo-pantalla');
        return n ? n.textContent.replace(/\s+/g, ' ').trim() : '';
      }

      function observar() {
        const e = t.estado();
        if (e.paso !== previo.paso) {
          pantallaActual = 'p-' + e.paso;
          desde = performance.now();
          api.pantalla(pantallaActual);
        } else if (pantallaActual === null) {
          pantallaActual = 'p-' + e.paso;
          api.pantalla(pantallaActual);
        }
        for (let i = 1; i <= 5; i++) {
          const antes = previo.d['d' + i], ahora = e.d['d' + i];
          if (ahora && ahora !== antes) {
            api.respuesta('d' + i, ahora, performance.now() - desde);
          }
          if (e.c['d' + i] === true && previo.c['d' + i] !== true) {
            api.accion('comprobar-d' + i);
          }
        }
        for (let i = 0; i < 4; i++) {
          if (e.ac[i] !== previo.ac[i]) api.accion('autocotejo-' + (i + 1));
        }
        if (e.exp && !expRegistrada) { expRegistrada = true; api.accion('explicacion'); }
        if (e.t === true && previo.t !== true) api.completo();
        previo = e;
      }

      return {
        estado: () => t.estado(),
        mensaje: () => t.mensaje(),
        modo: () => t.modo(),
        guardar: (nuevo) => { const r = t.guardar(nuevo); observar(); return r; },
        cerrar: (nuevo) => { const r = t.cerrar(nuevo); observar(); return r; },
        pantallaActual: () => pantallaActual,
        titulo: tituloVisible
      };
    };
  }

  // ---- Identificación de práctica (visible, no autenticación) ----
  addEventListener('online', drenar);
  addEventListener('DOMContentLoaded', () => {
    const reintentar = document.createElement('button');
    reintentar.type = 'button'; reintentar.textContent = 'Reintentar registro';
    reintentar.style.cssText = 'position:fixed;right:12px;bottom:12px;z-index:9999;padding:8px 12px;font:14px system-ui';
    reintentar.onclick = drenar;
    document.body.append(reintentar);

    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-labelledby', 'titulo-practica');
    dialog.style.cssText = 'width:min(620px,calc(100% - 32px));box-sizing:border-box;padding:24px;font:17px/1.5 system-ui;color:#172d38;background:#fff;border:2px solid #172d38;';
    const form = document.createElement('form');
    const h = document.createElement('h2'); h.id = 'titulo-practica'; h.textContent = 'Nombre de práctica';
    const nota = document.createElement('p');
    nota.textContent = 'Para esta demostración usa un nombre ficticio o alias, no tu nombre real, RUT ni correo. No es un inicio de sesión: identifica tu práctica para el tablero del curso.';
    const label = document.createElement('label'); label.textContent = 'Nombre o alias'; label.style.display = 'block';
    const input = document.createElement('input');
    input.style.cssText = 'display:block;font:17px system-ui;min-height:44px;width:100%;max-width:28ch;margin:8px 0;padding:8px;box-sizing:border-box';
    input.id = 'practice-alias'; input.name = 'practice-alias'; input.required = true; input.maxLength = 40; input.autocomplete = 'off';
    try { input.value = localStorage.getItem(claveAlias) || ''; } catch { }
    label.append(input);
    const enviar = document.createElement('button'); enviar.type = 'submit'; enviar.textContent = 'Comenzar';
    enviar.style.cssText = 'font:16px system-ui;min-height:44px;padding:8px 18px';
    const err = document.createElement('p'); err.setAttribute('role', 'status');
    form.append(h, nota, label, enviar, err);
    form.onsubmit = async (ev) => {
      ev.preventDefault(); enviar.disabled = true;
      try { await api.identificar(input.value); dialog.close(); dialog.remove(); }
      catch (e) { err.textContent = e.message; enviar.disabled = false; }
    };
    dialog.append(form); document.body.append(dialog);
    if (!actor) { dialog.showModal(); input.focus(); }
  });
})();