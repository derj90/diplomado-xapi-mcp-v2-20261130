(function(root, factory) {
  'use strict';
  const lib = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = lib;
  } else {
    root.SeguimientoIA = lib;
  }
})(typeof window !== 'undefined' ? window : globalThis, function() {
  'use strict';

  const VERSION = 3;
  const EMPTY = {
    v: VERSION,
    paso: 0,
    d: { d1: '', d2: '', d3: '', d4: '', d5: '' },
    c: { d1: false, d2: false, d3: false, d4: false, d5: false },
    exp: '',
    ac: [false, false, false, false],
    t: false
  };

  function limpiar(data) {
    let raw = data;
    if (typeof raw === 'string') {
      try { raw = JSON.parse(raw); } catch (_) { raw = {}; }
    }
    if (!raw || typeof raw !== 'object' || (raw.v !== undefined && raw.v !== VERSION && raw.v !== 2)) {
      return JSON.parse(JSON.stringify(EMPTY));
    }

    // La versión 2 tenía una tarea externa en 20 y el cierre en 21.
    // Ambos destinos continúan ahora en el cierre (20), conservando elecciones.
    const maximoAnterior = raw.v === 2 ? 21 : 20;
    const pasoValido = Number.isInteger(raw.paso) && raw.paso >= 0 && raw.paso <= maximoAnterior;
    const paso = pasoValido ? Math.min(raw.paso, 20) : 0;
    const d = {
      d1: ['a', 'b', 'c'].includes(raw.d?.d1) ? raw.d.d1 : '',
      d2: ['a', 'b', 'c'].includes(raw.d?.d2) ? raw.d.d2 : '',
      d3: ['a', 'b', 'c'].includes(raw.d?.d3) ? raw.d.d3 : '',
      d4: ['a', 'b', 'c'].includes(raw.d?.d4) ? raw.d.d4 : '',
      d5: ['a', 'b', 'c'].includes(raw.d?.d5) ? raw.d.d5 : ''
    };
    const c = {
      d1: raw.c?.d1 === true && d.d1 !== '',
      d2: raw.c?.d2 === true && d.d2 !== '',
      d3: raw.c?.d3 === true && d.d3 !== '',
      d4: raw.c?.d4 === true && d.d4 !== '',
      d5: raw.c?.d5 === true && d.d5 !== ''
    };
    const exp = typeof raw.exp === 'string' ? raw.exp.slice(0, 1000) : '';
    const ac = Array.isArray(raw.ac) && raw.ac.length === 4
      ? raw.ac.map(v => v === true)
      : [false, false, false, false];
    const t = raw.t === true;

    return { v: VERSION, paso, d, c, exp, ac, t };
  }

  function buscarAPI(root) {
    const vistos = new Set();
    function recorrer(w) {
      for (let n = 0; w && n < 20; n++) {
        if (vistos.has(w)) break;
        vistos.add(w);
        try {
          if (w.API && typeof w.API.LMSInitialize === 'function') return w.API;
        } catch (_) { /* marcos de otro origen */ }
        try {
          if (!w.parent || w.parent === w) break;
          w = w.parent;
        } catch (_) { break; }
      }
      return null;
    }
    const own = recorrer(root);
    if (own) return own;
    try {
      return recorrer(root.opener);
    } catch (_) {
      return null;
    }
  }

  function tiempo(ms) {
    const cent = Math.max(0, Math.floor(ms / 10));
    const h = Math.floor(cent / 360000);
    const m = Math.floor(cent / 6000) % 60;
    const s = Math.floor(cent / 100) % 60;
    return String(Math.min(h, 9999)).padStart(4, '0') + ':' +
           String(m).padStart(2, '0') + ':' +
           String(s).padStart(2, '0') + '.' +
           String(cent % 100).padStart(2, '0');
  }

  function crear(opciones = {}) {
    const root = opciones.root || (typeof window !== 'undefined' ? window : globalThis);
    let storage = opciones.storage;
    if (storage === undefined) {
      try { storage = root.localStorage || null; } catch (_) { storage = null; }
    }
    const key = opciones.key || 'derj-ia-inventa-v0.8-progreso';
    const ahora = opciones.ahora || (() => Date.now());
    const api = buscarAPI(root);
    let estadoLMS = '';
    let activa = false, cerrada = false, error = '', inicio = ahora(), persistenciaLocal = true;

    function llamada(nombre, ...args) {
      try {
        const result = api[nombre](...args);
        if (result !== 'true' && result !== true) {
          error = 'El aula no confirmó ' + nombre + '.';
          return false;
        }
        return true;
      } catch (_) {
        error = 'Falló la comunicación con el aula.';
        return false;
      }
    }

    function get(nombre) {
      try {
        return String(api.LMSGetValue(nombre) || '');
      } catch (_) {
        error = 'No se pudo leer el avance del aula.';
        return '';
      }
    }

    function leerLocal() {
      try {
        return storage ? storage.getItem(key) : null;
      } catch (_) {
        persistenciaLocal = false;
        return null;
      }
    }

    function guardarLocal(s) {
      try {
        if (!storage) { persistenciaLocal = false; return false; }
        storage.setItem(key, JSON.stringify(s));
        persistenciaLocal = true;
        return true;
      } catch (_) {
        persistenciaLocal = false;
        return false;
      }
    }

    let estado;
    if (api) {
      activa = llamada('LMSInitialize', '');
      if (activa) {
        estado = limpiar(get('cmi.suspend_data'));
        const status = get('cmi.core.lesson_status');
        estadoLMS = status;
        if (status === 'completed' || status === 'passed') estado.t = true;
        if (status === '' || status === 'not attempted') {
          llamada('LMSSetValue', 'cmi.core.lesson_status', 'incomplete');
          llamada('LMSCommit', '');
        }
      }
    }

    if (!estado) {
      estado = limpiar(leerLocal());
    }

    function guardar(nuevo) {
      const datos = nuevo && typeof nuevo === 'object' ? Object.assign({}, estado, nuevo, { v: VERSION }) : nuevo;
      estado = limpiar(datos);
      if (cerrada) return false;
      if (activa) error = '';
      if (activa) {
        const serializado = JSON.stringify(estado);
        // SCORM 1.2 admite al menos 4096 bytes. Nunca cortar JSON.
        if (new TextEncoder().encode(serializado).length > 4096) {
          error = 'El avance supera el espacio disponible en el aula.';
          return false;
        }
        let ok = llamada('LMSSetValue', 'cmi.suspend_data', serializado);
        ok = llamada('LMSSetValue', 'cmi.core.lesson_location', String(estado.paso)) && ok;
        ok = llamada('LMSSetValue', 'cmi.core.lesson_status', estadoLMS === 'passed' || estadoLMS === 'failed' ? estadoLMS : estado.t ? 'completed' : 'incomplete') && ok;
        return llamada('LMSCommit', '') && ok;
      }
      if (api) return false;
      return guardarLocal(estado);
    }

    function cerrar(nuevo) {
      if (cerrada) return false;
      let ok = guardar(nuevo || estado);
      if (!ok) return false;
      if (activa) {
        ok = llamada('LMSSetValue', 'cmi.core.session_time', tiempo(ahora() - inicio)) && ok;
        ok = llamada('LMSSetValue', 'cmi.core.exit', estado.t ? '' : 'suspend') && ok;
        ok = llamada('LMSCommit', '') && ok;
        if (ok) ok = llamada('LMSFinish', '');
      }
      if (ok) cerrada = true;
      return ok;
    }

    function mensaje() {
      if (api && !activa) return 'El aula no inició el seguimiento. Puedes recorrer el contenido, pero el avance no está confirmado.';
      if (error) return 'No se pudo confirmar el guardado en el aula. Puedes continuar y reintentar en la siguiente pantalla.';
      if (activa) return 'El aula guarda tu progreso y tus elecciones formativas.';
      if (!persistenciaLocal) return 'Vista previa: guardado local no disponible. Conserva esta ventana abierta para no perder el avance.';
      return 'Vista previa: tu avance y respuestas se guardan automáticamente en este navegador.';
    }

    return {
      estado: () => JSON.parse(JSON.stringify(estado)),
      guardar,
      cerrar,
      mensaje,
      modo: () => (activa ? 'lms' : api ? 'error' : 'vista-previa')
    };
  }

  return { limpiar, buscarAPI, tiempo, crear };
});
