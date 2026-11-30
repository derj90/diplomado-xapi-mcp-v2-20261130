/* Etiquetas pedagogicas de los objetos del laboratorio.
   Fuente: texto real de los objetos publicados en /integridad/, / y /convivencia.html.
   Se cargan antes que results.js y demo-participantes.js. */
window.ETIQUETAS_OBJETOS = {
  'integridad-ia-v2': {
    sinTexto: false,
    titulo: 'IA e integridad académica · objeto completo',
    preguntas: {
      'intuicion-inicial': { etiqueta: 'Apertura · ¿Camila faltó a la integridad académica?', tipo: 'diagnostica',
        opciones: { si: 'Sí, y me parece evidente', no: 'No, si lo que entregó es correcto', dep: 'Depende de algo que este caso aún no nos dice' } },
      'frontera': { etiqueta: 'Criterio de frontera · ¿Quién conservó la actividad de aprendizaje?', tipo: 'evaluable',
        opciones: { a: 'Antonia: la tesis y el argumento quedaron en ella, con el borrador declarado', b: 'Diego: también editó el texto, y eso cuenta como trabajo propio' } },
      'escena-1': { etiqueta: 'Escena 1 · El parafraseo de Josefina', tipo: 'evaluable',
        opciones: { A: 'Apoya a medias: la fuente es visible, pero reformular con palabras propias era parte de la tarea y la herramienta quedó oculta', B: 'Es lo mismo que copiar y pegar: citar no la salva' } },
      'escena-2': { etiqueta: 'Escena 2 · La lluvia de ideas de Matías', tipo: 'evaluable',
        opciones: { A: 'Apoya: las ideas las desarrolló él, y el proceso quedó visible y verificable', B: 'Sustituye: usó IA en un trabajo académico' } },
      'escena-3': { etiqueta: 'Escena 3 · La prueba de Tomás', tipo: 'evaluable',
        opciones: { A: 'No procede: hay una regla explícita y la regla vigente se respeta primero', B: 'Depende del criterio de frontera: si después reescribe con su criterio, apoya' } },
      'declaracion': { etiqueta: 'Declaración verificable · ¿Qué le falta a «Usé IA para mi ensayo»?', tipo: 'evaluable',
        opciones: { a: 'Nombrar la herramienta usada', b: 'Describir el uso específico', c: 'Señalar qué aporte fue propio', d: 'Nada: basta decir «usé IA»' } },
      'protocolo-1': { etiqueta: 'Protocolo, paso 1 · ¿Qué me pide esta tarea que yo logre?', tipo: 'evaluable',
        opciones: { a: 'Construir y defender una posición propia sobre mi rol docente', b: 'Entregar 1.500 palabras con bibliografía y formato correctos' } },
      'protocolo-2': { etiqueta: 'Protocolo, paso 2 · ¿Este uso me ayuda a lograrlo o lo reemplaza?', tipo: 'evaluable',
        opciones: { a: 'Reemplaza: escribir el borrador es parte de construir la posición', b: 'Ayuda: después la reviso y edito yo' } },
      'protocolo-3': { etiqueta: 'Protocolo, paso 3 · ¿Qué dice la regla vigente?', tipo: 'evaluable',
        opciones: { a: 'El silencio no autoriza: consulto a la persona docente y registro su respuesta', b: 'Si no está prohibido, sigo mi criterio personal' } },
      'protocolo-4': { etiqueta: 'Protocolo, paso 4 · ¿Cómo lo declaro?', tipo: 'evaluable',
        opciones: { a: 'Al pie del trabajo: herramienta, uso específico y aporte propio', b: 'Se lo comento a una compañera; el trabajo no lo menciona' } },
      'revision-inicial': { etiqueta: 'Cierre · ¿Qué haces con tu primera respuesta?', tipo: 'diagnostica',
        opciones: { mant: 'La mantengo', cam: 'La cambio: ahora la leería distinto' } },
      'autocotejo-1': { etiqueta: 'Autocotejo 1 · Explicar qué uso apoya y qué uso sustituye', tipo: 'autocotejo',
        opciones: { si: 'Sí', no: 'No aún', duda: 'Tengo dudas' } },
      'autocotejo-2': { etiqueta: 'Autocotejo 2 · Nombrar los tres campos de una declaración verificable', tipo: 'autocotejo',
        opciones: { si: 'Sí', no: 'No aún', duda: 'Tengo dudas' } },
      'autocotejo-3': { etiqueta: 'Autocotejo 3 · Decir qué paso resuelve una regla de curso explícita', tipo: 'autocotejo',
        opciones: { si: 'Sí', no: 'No aún', duda: 'Tengo dudas' } },
      'autocotejo-4': { etiqueta: 'Autocotejo 4 · Explicar qué NO demuestra este recorrido', tipo: 'autocotejo',
        opciones: { si: 'Sí', no: 'No aún', duda: 'Tengo dudas' } }
    },
    pantallas: {
      'definicion-integridad': 'Momento 1 · Integridad académica: el asunto no es la herramienta',
      'definicion-plagio': 'Momento 1 · Plagio con una IA de por medio',
      'definicion-declaracion': 'Momento 1 · Qué significa declarar el uso',
      'criterio-frontera': 'Momento 2 · El criterio de frontera: apoyar no es sustituir',
      'declaracion-verificable': 'Momento 4 · Declarar: que el origen se pueda verificar',
      'protocolo-cuatro-pasos': 'Momento 5 · Tu protocolo de cuatro pasos',
      'sintesis': 'Síntesis · Lo que te llevas'
    },
    ayudas: {
      'feedback-frontera': 'Retroalimentación · caso Diego y Antonia',
      'feedback-declaracion': 'Retroalimentación · declaración verificable',
      'feedback-escena-1': 'Retroalimentación · El parafraseo de Josefina',
      'feedback-escena-2': 'Retroalimentación · La lluvia de ideas de Matías',
      'feedback-escena-3': 'Retroalimentación · La prueba de Tomás',
      'feedback-protocolo-1': 'Retroalimentación · paso 1 del protocolo',
      'feedback-protocolo-2': 'Retroalimentación · paso 2 del protocolo',
      'feedback-protocolo-3': 'Retroalimentación · paso 3 del protocolo',
      'feedback-protocolo-4': 'Retroalimentación · paso 4 del protocolo',
      'aplicacion-cotejada': 'Aplicación propia · cotejar con la lista mínima',
      'aplicacion-pospuesta': 'Aplicación propia · continuar sin escribir'
    }
  },
  'evidencia-digital-v2': {
    sinTexto: false,
    titulo: '¿Qué nos dicen los datos? · objeto mínimo',
    preguntas: {
      'decision-1': { etiqueta: 'Decisión 1 · Hay 15 finalizaciones en 20 intentos iniciados. ¿Qué permite afirmar?', tipo: 'evaluable',
        opciones: { a: '15 personas dominan el contenido', b: '15 intentos llegaron al cierre', c: 'Los otros cinco no aprendieron' } },
      'decision-2': { etiqueta: 'Decisión 2 · Hay muchos errores iniciales y correcciones tras una pista. ¿Qué mejora probar?', tipo: 'evaluable',
        opciones: { a: 'Revisar el criterio y probar un caso nuevo', b: 'Borrar los intentos con errores', c: 'Asignar dominio al abrir una pista' } }
    },
    pantallas: {
      'caso': 'Caso inicial',
      'decision-1': 'Decisión 1 · finalizaciones',
      'decision-2': 'Decisión 2 · errores y pistas',
      'cierre': 'Cierre'
    },
    ayudas: { 'pista-1': 'Pista · distinguir lo observado de lo inferido' }
  },
  'convivencia-v2': {
    sinTexto: true,
    titulo: 'Convivencia universitaria · adaptación',
    preguntas: {
      'pregunta-1': { etiqueta: 'Pregunta 1', tipo: 'evaluable',
        opciones: { A: 'Alternativa A', B: 'Alternativa B', C: 'Alternativa C', D: 'Alternativa D' } },
      'pregunta-2': { etiqueta: 'Pregunta 2', tipo: 'evaluable',
        opciones: { A: 'Alternativa A', B: 'Alternativa B', C: 'Alternativa C', D: 'Alternativa D' } }
    },
    pantallas: { 'caso': 'Caso', 'pregunta-1': 'Pregunta 1', 'pregunta-2': 'Pregunta 2', 'cierre': 'Cierre' },
    ayudas: { 'pista-1': 'Pista 1', 'pista-2': 'Pista 2' }
  }
};
