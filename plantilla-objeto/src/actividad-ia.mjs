// Proyecto limpio para el objeto ia-inventa-respuestas (v0.8, SCORM 1.2).
// No reemplaza activity.mjs del laboratorio existente: ese archivo no se toca.
// Las preguntas y pantallas provienen del propio objeto (app/app.js); no se inventan.

export const titulosPantallas = [
  '¿Por qué la inteligencia artificial inventa respuestas?',
  'Un recurso que parece perfecto',
  'Desarmar la respuesta',
  'Desafío 1: ¿Qué puedes concluir?',
  'Aprender patrones no es memorizar un catálogo',
  'Construir el texto token por token',
  'Más capacidad no garantiza ausencia de errores',
  'Buscar y generar siguen siendo cosas distintas',
  'Desafío 2: Un enlace real, una conclusión equivocada',
  'Explícalo con tus palabras',
  'No todos los errores de la IA son iguales',
  'Una respuesta puede generalizar sin inventar fechas',
  'Desafío 3: Mejorar la representación',
  'La verificación exige salir del chat',
  'Cuatro pasos para comprobar un dato',
  'Ejemplo resuelto: dos afirmaciones, dos decisiones',
  'Desafío 4: La fuente habla de otra cosa',
  'Comprobar la información es parte de preparar la enseñanza',
  'Cuatro aspectos que debes revisar',
  'Desafío 5: El libro sí existe. ¿La clase está lista?',
  'Una respuesta útil necesita una decisión informada'
];

const choice = (id, correct) => ({
  id,
  type: 'choice',
  // El texto de las alternativas vive en el objeto; aquí solo el código real (a/b/c).
  // Evita inventar enunciados: el tablero se marca sinTexto.
  options: ['a', 'b', 'c'].map(o => ({ id: o, text: o })),
  correct
});

export const cfg = {
  project: 'ia-inventa-v1',
  title: '¿Por qué la inteligencia artificial inventa respuestas?',
  objective: 'Reconocer por qué un modelo de lenguaje produce respuestas convincentes y equivocadas, y verificar antes de usar una respuesta para enseñar.',
  intro: 'Objeto íntegro del ejemplo Training the Teacher, adaptado a web independiente con registro xAPI de acciones significativas.',
  // Correspondencia 1:1 con estado.d.d1..d5 y la comprobación real del objeto.
  questions: [
    choice('d1', 'b'),
    choice('d2', 'a'),
    choice('d3', 'c'),
    choice('d4', 'b'),
    choice('d5', 'a')
  ],
  screens: titulosPantallas.map((_, i) => 'p-' + i),
  hints: [
    'comprobar-d1', 'comprobar-d2', 'comprobar-d3', 'comprobar-d4', 'comprobar-d5',
    'criterio-autocotejo', 'explicacion', 'referencias', 'accesibilidad', 'contraste',
    'autocotejo-1', 'autocotejo-2', 'autocotejo-3', 'autocotejo-4'
  ],
  dailyLimit: 6000,
  totalLimit: 6000
};

export const projects = { [cfg.project]: cfg };