/* Etiquetas del objeto ia-inventa-respuestas.
   Los nombres de pantallas y desafíos provienen del objeto (app.js, PANTALLAS[].titulo).
   Las alternativas se transcriben del propio objeto para que el tablero docente sea legible;
   no se agregan enunciados ni contenido nuevo. */
Object.assign(window.ETIQUETAS_OBJETOS, {
  'ia-inventa-v1': {
    titulo: '¿Por qué la IA inventa respuestas? · Training the Teacher',
    preguntas: {
      'd1': { etiqueta: 'Desafío 1 · ¿Qué puedes concluir?', tipo: 'evaluable', opciones: {
        a: 'La autora es real, por lo tanto el libro también lo es.',
        b: 'La existencia del libro sigue pendiente; necesito buscar en otras fuentes.',
        c: 'La primera búsqueda no dio resultados, por lo tanto el libro es inventado.'
      } },
      'd2': { etiqueta: 'Desafío 2 · Un enlace real, una conclusión equivocada', tipo: 'evaluable', opciones: {
        a: 'Si la frase escrita coincide con lo que dice la ficha enlazada.',
        b: 'Solo que el enlace abra correctamente, sin dar error.',
        c: 'Solo que el párrafo esté redactado de forma clara y coherente.'
      } },
      'd3': { etiqueta: 'Desafío 3 · Mejorar la representación', tipo: 'evaluable', opciones: {
        a: 'Dejar la frase tal como está, con palabras más afectuosas.',
        b: 'Rechazar la frase y descartar todo material que mencione tradiciones locales.',
        c: 'Acotar a quiénes se refiere, mostrar la diversidad de vivencias y consultar testimonios o registros.'
      } },
      'd4': { etiqueta: 'Desafío 4 · La fuente habla de otra cosa', tipo: 'evaluable', opciones: {
        a: 'El año 1975 está respaldado, porque la IA citó la ficha como fuente de ese dato.',
        b: 'La ficha no dice desde cuándo se hace la feria; el año queda pendiente de otra fuente.',
        c: 'El año 1975 es falso y debe descartarse, porque la ficha no lo menciona.'
      } },
      'd5': { etiqueta: 'Desafío 5 · El libro sí existe. ¿La clase está lista?', tipo: 'evaluable', opciones: {
        a: 'Revisar el recurso y diseñar preguntas y apoyos visuales acordes al nivel lector real del curso.',
        b: 'Hacer la actividad tal como vino, porque el libro ya quedó confirmado en el catálogo.',
        c: 'Descartar el libro y la clase completa, porque la propuesta vino de una IA.'
      } }
    },
    pantallas: {
      'p-0': 'Apertura · ¿Por qué la IA inventa respuestas?',
      'p-1': 'Un recurso que parece perfecto',
      'p-2': 'Desarmar la respuesta',
      'p-3': 'Desafío 1 · ¿Qué puedes concluir?',
      'p-4': 'Aprender patrones no es memorizar un catálogo',
      'p-5': 'Construir el texto token por token',
      'p-6': 'Más capacidad no garantiza ausencia de errores',
      'p-7': 'Buscar y generar siguen siendo cosas distintas',
      'p-8': 'Desafío 2 · Un enlace real, una conclusión equivocada',
      'p-9': 'Explícalo con tus palabras',
      'p-10': 'No todos los errores de la IA son iguales',
      'p-11': 'Una respuesta puede generalizar sin inventar fechas',
      'p-12': 'Desafío 3 · Mejorar la representación',
      'p-13': 'La verificación exige salir del chat',
      'p-14': 'Cuatro pasos para comprobar un dato',
      'p-15': 'Ejemplo resuelto: dos afirmaciones, dos decisiones',
      'p-16': 'Desafío 4 · La fuente habla de otra cosa',
      'p-17': 'Comprobar la información es parte de preparar la enseñanza',
      'p-18': 'Cuatro aspectos que debes revisar',
      'p-19': 'Desafío 5 · El libro sí existe. ¿La clase está lista?',
      'p-20': 'Cierre · Una respuesta útil necesita una decisión informada'
    },
    ayudas: {
      'comprobar-d1': 'Comprobó su elección en el Desafío 1',
      'comprobar-d2': 'Comprobó su elección en el Desafío 2',
      'comprobar-d3': 'Comprobó su elección en el Desafío 3',
      'comprobar-d4': 'Comprobó su elección en el Desafío 4',
      'comprobar-d5': 'Comprobó su elección en el Desafío 5',
      'criterio-autocotejo': 'Consultó el criterio de autocotejo',
      'autocotejo-1': 'Marcó el autocotejo 1 del cierre',
      'autocotejo-2': 'Marcó el autocotejo 2 del cierre',
      'autocotejo-3': 'Marcó el autocotejo 3 del cierre',
      'autocotejo-4': 'Marcó el autocotejo 4 del cierre',
      'explicacion': 'Escribió su explicación con sus palabras (no se registra el texto)',
      'referencias': 'Abrió las referencias científicas',
      'accesibilidad': 'Abrió las opciones de accesibilidad',
      'contraste': 'Activó contraste alto'
    }
  }
});