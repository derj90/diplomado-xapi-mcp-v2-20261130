/*
  Prueba integral local, de punta a punta, sin cuentas externas.
  Usa el mismo código de las funciones que se despliegan en Vercel y un
  almacenamiento de archivos local que imita el comportamiento de Vercel Blob
  (incluido el control de versión por ETag).

  Recorre: objeto (inicio, respuesta, corrección, avance, cierre), tablero de grupo,
  ficha individual, servidor MCP, CORS, idempotencia, concurrencia y cupos.

  Escribe docs/resultado-prueba-local.json y termina con código 1 si algo falla.
*/
import { rm, mkdir, writeFile } from 'node:fs/promises';
import { createHash, randomUUID } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const aqui = dirname(fileURLToPath(import.meta.url));
const raiz = join(aqui, '..');
const datos = join(raiz, '.datos-e2e');

await rm(datos, { recursive: true, force: true });
process.env.MODO_LOCAL = '1';
process.env.ALMACEN_LOCAL_DIR = datos;
delete process.env.MAX_INTENTOS;
delete process.env.MAX_INTENTOS_DIA;

const { iniciar } = await import('./servidor-local.mjs');
const { almacen } = await import('../lib/almacen.mjs');

const { servidor, puerto } = await iniciar(0);
const base = `http://127.0.0.1:${puerto}`;
const ORIGEN = base;
const proyecto = 'ia-inventa-v1';
const pruebas = [];
const store = almacen();

const anotar = (nombre, ok, detalle = '') => {
  pruebas.push({ prueba: nombre, resultado: ok ? 'OK' : 'FALLA', detalle });
  console.log(`${ok ? 'OK   ' : 'FALLA'} ${nombre}${detalle ? ' — ' + detalle : ''}`);
};

const pedir = async (ruta, opciones = {}) => {
  const r = await fetch(base + ruta, opciones);
  const texto = await r.text();
  let cuerpo = null;
  try { cuerpo = JSON.parse(texto); } catch { cuerpo = texto; }
  return { status: r.status, cuerpo };
};

const evento = (cuerpo) => pedir(`/api/event?project=${proyecto}`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', origin: ORIGEN },
  body: JSON.stringify(cuerpo)
});

const actorDe = (alias) => 'anon-' + createHash('sha256').update(ORIGEN + '|' + proyecto + '|' + alias).digest('hex');
const archivosIntento = async () => store.listar(`${proyecto}/intentos/`);
const leerArchivo = async (p) => JSON.parse((await store.leer(p)).texto);

try {
  // 0. Tablero sobre un almacenamiento vacío
  const vacio = await pedir(`/api/summary?project=${proyecto}`);
  anotar('Tablero con datos vacíos responde sin error', vacio.status === 200 && vacio.cuerpo.sessions_started === 0 && vacio.cuerpo.completion_rate_percent === null,
    `iniciados=${vacio.cuerpo.sessions_started}, tasa=${vacio.cuerpo.completion_rate_percent}`);

  const config = await pedir(`/api/config?project=${proyecto}`);
  anotar('Configuración del objeto disponible, sin respuestas correctas', config.status === 200 && config.cuerpo.questions.length === 5 && !('correct' in config.cuerpo.questions[0]),
    `${config.cuerpo.questions.length} preguntas`);

  // 1. Inicio, idempotencia y rechazos
  const alias = 'Docente Prueba QA';
  const actor = actorDe(alias);
  const sesion = randomUUID();
  const idInicio = randomUUID();
  const inicio = await evento({ id: idInicio, project: proyecto, session: sesion, actor, step: 'initialized', alias });
  anotar('Inicio registra el nombre de práctica', inicio.status === 200 && inicio.cuerpo.ok === true, `estado ${inicio.status}`);

  const inicioDuplicado = await evento({ id: idInicio, project: proyecto, session: sesion, actor, step: 'initialized', alias });
  anotar('Reenvío idéntico devuelve duplicado (idempotencia)', inicioDuplicado.status === 200 && inicioDuplicado.cuerpo.duplicate === true);

  const choque = await evento({ id: idInicio, project: proyecto, session: sesion, actor, step: 'experienced', item: 'p-0' });
  anotar('Id reutilizado con otro contenido se rechaza', choque.status === 409, `estado ${choque.status}`);

  const sinInicio = await evento({ id: randomUUID(), project: proyecto, session: randomUUID(), actor, step: 'answered', item: 'd1', answer: 'b' });
  anotar('Responder sin iniciar se rechaza', sinInicio.status === 409, `estado ${sinInicio.status}`);

  const actorAjeno = await evento({ id: randomUUID(), project: proyecto, session: sesion, actor: 'anon-' + 'a'.repeat(64), step: 'experienced', item: 'p-1' });
  anotar('Cambiar de práctica dentro del mismo intento se rechaza', actorAjeno.status === 409, `estado ${actorAjeno.status}`);

  // 2. Recorrido completo con error y corrección
  const primera = await evento({ id: randomUUID(), project: proyecto, session: sesion, actor, step: 'answered', item: 'd1', answer: 'a', duration_ms: 4200 });
  const correccion = await evento({ id: randomUUID(), project: proyecto, session: sesion, actor, step: 'answered', item: 'd1', answer: 'b', duration_ms: 2500 });
  anotar('Respuesta incorrecta y corrección se registran', primera.cuerpo.score === 0 && correccion.cuerpo.score === 100 && correccion.cuerpo.ordinal === 2,
    `puntajes ${primera.cuerpo.score} → ${correccion.cuerpo.score}, intento n.º ${correccion.cuerpo.ordinal}`);

  for (const [item, answer] of Object.entries({ d2: 'a', d3: 'c', d4: 'b', d5: 'a' })) {
    await evento({ id: randomUUID(), project: proyecto, session: sesion, actor, step: 'answered', item, answer });
  }
  for (const pantalla of ['p-0', 'p-1', 'p-2']) {
    await evento({ id: randomUUID(), project: proyecto, session: sesion, actor, step: 'experienced', item: pantalla });
  }
  await evento({ id: randomUUID(), project: proyecto, session: sesion, actor, step: 'interacted', item: 'comprobar-d1' });

  const cierre = await evento({ id: randomUUID(), project: proyecto, session: sesion, actor, step: 'completed' });
  anotar('Cierre con todas las decisiones', cierre.status === 200 && cierre.cuerpo.score === 100, `puntaje final ${cierre.cuerpo.score}`);

  const trasCierre = await evento({ id: randomUUID(), project: proyecto, session: sesion, actor, step: 'experienced', item: 'p-3' });
  anotar('Intento cerrado no admite más eventos', trasCierre.status === 409, `estado ${trasCierre.status}`);

  const alternativaFalsa = await evento({ id: randomUUID(), project: proyecto, session: sesion, actor, step: 'answered', item: 'd2', answer: 'z' });
  anotar('Alternativa inexistente se rechaza', alternativaFalsa.status === 409 || alternativaFalsa.status === 400, `estado ${alternativaFalsa.status}`);

  const campoExtra = await evento({ id: randomUUID(), project: proyecto, session: sesion, actor, step: 'experienced', item: 'p-1', correo: 'x@y.cl' });
  anotar('Campos no admitidos se rechazan', campoExtra.status === 400, `estado ${campoExtra.status}`);

  // 3. CORS
  const preflight = await fetch(base + `/api/event?project=${proyecto}`, { method: 'OPTIONS', headers: { origin: ORIGEN } });
  anotar('Preflight del mismo origen responde 204', preflight.status === 204, `estado ${preflight.status}`);
  const ajeno = await fetch(base + `/api/event?project=${proyecto}`, {
    method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://sitio-ajeno.test' },
    body: JSON.stringify({ id: randomUUID(), project: proyecto, session: randomUUID(), actor, step: 'initialized', alias })
  });
  anotar('Origen ajeno no puede escribir', ajeno.status === 403, `estado ${ajeno.status}`);

  // 4. Tablero
  const resumen = await pedir(`/api/summary?project=${proyecto}`);
  anotar('Resumen del grupo con lenguaje docente', resumen.cuerpo.practice_actors === 1 && resumen.cuerpo.sessions_started === 1 &&
    resumen.cuerpo.sessions_completed === 1 && resumen.cuerpo.completion_rate_percent === 100 && resumen.cuerpo.average_final_score_percent === 100,
    `prácticas=${resumen.cuerpo.practice_actors}, tasa=${resumen.cuerpo.completion_rate_percent}%, media=${resumen.cuerpo.average_final_score_percent}%`);

  const desglose = await pedir(`/api/breakdown?project=${proyecto}`);
  anotar('Desglose por acción significativa', desglose.cuerpo.counts.initialized === 1 && desglose.cuerpo.counts.answered === 6 &&
    desglose.cuerpo.counts.completed === 1 && desglose.cuerpo.counts.experienced === 3 && desglose.cuerpo.counts.interacted === 1,
    JSON.stringify(desglose.cuerpo.counts));

  const preguntas = await pedir(`/api/questions?project=${proyecto}`);
  const d1 = preguntas.cuerpo.questions.d1;
  anotar('Estadística por pregunta registra la corrección', d1.attempts === 1 && d1.answers === 2 && d1.corrected_after_error === 1,
    `intentos=${d1.attempts}, respuestas=${d1.answers}, corrigió=${d1.corrected_after_error}`);

  const participantes = await pedir(`/api/participants?project=${proyecto}`);
  const persona = participantes.cuerpo.participants[0];
  anotar('Lista de participantes muestra el nombre de práctica', participantes.cuerpo.total === 1 && persona.alias === alias &&
    persona.completados === 1 && persona.avance_ultimo_intento === 1 && persona.pid.length === 12,
    `alias=${persona.alias}, avance=${persona.avance_ultimo_intento}`);

  const ficha = await pedir(`/api/participant?project=${proyecto}&pid=${persona.pid}`);
  anotar('Ficha individual con respuestas y reintentos', ficha.status === 200 && ficha.cuerpo.total_intentos === 1 &&
    ficha.cuerpo.intentos[0].respuestas.find(x => x.pregunta === 'd1').reintentos.length === 1,
    `intentos=${ficha.cuerpo.total_intentos}`);

  const fichaAjena = await pedir(`/api/participant?project=${proyecto}&pid=000000000000`);
  anotar('Ficha inexistente responde 404', fichaAjena.status === 404);

  // 5. Concurrencia: seis acciones simultáneas del mismo intento no deben perderse
  const sesion2 = randomUUID();
  await evento({ id: randomUUID(), project: proyecto, session: sesion2, actor, step: 'initialized', alias: 'Docente Prueba QA 2' });
  const simultaneas = await Promise.all(['p-5', 'p-6', 'p-7', 'p-8', 'p-9', 'p-10'].map((pantalla) =>
    evento({ id: randomUUID(), project: proyecto, session: sesion2, actor, step: 'experienced', item: pantalla }))
  );
  const archivos = await archivosIntento();
  const archivoSesion2 = await leerArchivo(archivos.find(x => x.pathname.endsWith('/' + sesion2 + '.json')).pathname);
  anotar('Seis acciones simultáneas se guardan todas (sin pérdida de escrituras)',
    simultaneas.every(r => r.status === 200) && archivoSesion2.eventos.length === 7,
    `respuestas ${simultaneas.map(r => r.status).join(', ')}; acciones guardadas=${archivoSesion2.eventos.length}`);

  // 6. Servidor MCP por HTTP (Streamable HTTP, sin sesión)
  const rpc = async (cuerpo) => {
    const r = await fetch(base + '/mcp', {
      method: 'POST',
      headers: { 'content-type': 'application/json', accept: 'application/json, text/event-stream' },
      body: JSON.stringify(cuerpo)
    });
    const texto = await r.text();
    let json = null;
    try { json = JSON.parse(texto); } catch { json = texto; }
    return { status: r.status, cuerpo: json, tipo: r.headers.get('content-type') };
  };

  const initMcp = await rpc({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'prueba-local', version: '1.0' } } });
  anotar('MCP inicializa por HTTP', initMcp.status === 200 && initMcp.cuerpo.result?.serverInfo?.name === 'educativo-' + proyecto,
    `servidor=${initMcp.cuerpo.result?.serverInfo?.name}`);

  await rpc({ jsonrpc: '2.0', method: 'notifications/initialized' });

  const lista = await rpc({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
  const nombres = (lista.cuerpo.result?.tools || []).map(t => t.name).sort();
  anotar('MCP declara las tres consultas de solo lectura', nombres.join(',') === 'get_activity_summary,get_event_breakdown,get_question_statistics', nombres.join(', '));

  const llamada = await rpc({ jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_activity_summary', arguments: {} } });
  const contenido = llamada.cuerpo.result?.structuredContent;
  anotar('Consulta MCP devuelve los mismos datos del tablero', llamada.status === 200 && contenido?.sessions_completed === 1 && contenido?.practice_actors === 1,
    `completados=${contenido?.sessions_completed}`);

  const escritura = await rpc({ jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'borrar_todo', arguments: {} } });
  anotar('MCP no expone herramientas de escritura',
    !escritura.cuerpo.result?.structuredContent && (!!escritura.cuerpo.error || escritura.cuerpo.result?.isError === true),
    JSON.stringify(escritura.cuerpo.error ?? escritura.cuerpo.result).slice(0, 120));

  // 7. Declaraciones xAPI guardadas
  const archivo = archivoSesion2;
  const declaraciones = archivo.eventos.map(e => JSON.parse(e.statement));
  const unaRespuesta = declaraciones.find(s => s.verb.id.endsWith('/answered')) || JSON.parse((await leerArchivo(archivos.find(x => x.pathname.endsWith('/' + sesion + '.json')).pathname)).eventos.find(e => e.step === 'answered').statement);
  anotar('Cada acción guarda su declaración xAPI 1.0.3', declaraciones.every(s => s.version === '1.0.3' && s.context.registration === sesion2),
    `${declaraciones.length} declaraciones en el intento`);
  anotar('La declaración de respuesta describe la interacción',
    unaRespuesta.object.definition.interactionType === 'choice' && unaRespuesta.object.definition.choices.length === 3 &&
    typeof unaRespuesta.context.extensions[ORIGEN + '/xapi/extensions/response-number'] === 'number',
    `alternativas=${unaRespuesta.object.definition.choices.length}`);

  // 8. Cupo de intentos (al final, sin romper el recorrido anterior)
  const totalIntentos = (await archivosIntento()).length;
  process.env.MAX_INTENTOS = String(totalIntentos + 1);
  process.env.MAX_INTENTOS_DIA = String(totalIntentos + 1);
  const cupo1 = await evento({ id: randomUUID(), project: proyecto, session: randomUUID(), actor, step: 'initialized', alias: 'Cupo 1' });
  const cupo2 = await evento({ id: randomUUID(), project: proyecto, session: randomUUID(), actor, step: 'initialized', alias: 'Cupo 2' });
  anotar('El cupo de intentos corta con 429', cupo1.status === 200 && cupo2.status === 429, `estados ${cupo1.status}, ${cupo2.status}`);
  delete process.env.MAX_INTENTOS;
  delete process.env.MAX_INTENTOS_DIA;
} catch (e) {
  anotar('La prueba se interrumpió por un error', false, e.stack || e.message);
} finally {
  await new Promise(r => servidor.close(r));
  const total = pruebas.length;
  const fallas = pruebas.filter(p => p.resultado !== 'OK').length;
  const informe = {
    fecha: new Date().toISOString(),
    variante: 'vercel · Vercel Blob privado (archivos de intento)',
    entorno: 'Prueba local: servidor HTTP propio + almacenamiento de archivos que replica el control por ETag. Sin despliegue real ni servicios externos.',
    total,
    correctas: total - fallas,
    fallas,
    pruebas
  };
  await mkdir(join(raiz, 'docs'), { recursive: true });
  await writeFile(join(raiz, 'docs', 'resultado-prueba-local.json'), JSON.stringify(informe, null, 2));
  console.log(`\n${total - fallas}/${total} pruebas correctas. Informe: docs/resultado-prueba-local.json`);
  process.exit(fallas ? 1 : 0);
}
