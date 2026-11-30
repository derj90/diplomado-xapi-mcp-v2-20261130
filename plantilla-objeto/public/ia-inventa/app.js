document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const parametros = new URLSearchParams(location.search);
  const VISTA = parametros.has("vista");
  const tracker = !VISTA && window.SeguimientoIA ? window.SeguimientoIA.crear() : null;
  let estado = tracker ? tracker.estado() : { paso: 0, d: {}, c: {}, exp: "", ac: [false,false,false,false], t: false };

  // Elementos DOM principales
  const contenedorPantallas = document.getElementById("contenedor-pantallas");
  const txtEstadoGuardado = document.getElementById("txt-estado-guardado");
  const txtProgreso = document.getElementById("txt-progreso");
  const barraProgreso = document.getElementById("barra-progreso");
  const indicadorPaso = document.getElementById("indicador-paso");
  const btnAnterior = document.getElementById("btn-anterior");
  const btnSiguiente = document.getElementById("btn-siguiente");
  const listaBloques = document.getElementById("lista-bloques");
  const chkContraste = document.getElementById("chk-contraste");
  const btnAccesibilidad = document.getElementById("btn-accesibilidad");
  const ajustesPanel = document.getElementById("ajustes-panel");
  const modalReferencias = document.getElementById("modal-referencias");
  const btnReferencias = document.getElementById("btn-referencias");
  const btnCerrarModal = document.getElementById("btn-cerrar-modal");

  // Panel de accesibilidad y contraste alto
  const CLAVE_CONTRASTE = "ia-inventa-contraste-alto";
  function leerPreferencia() { try { return window.localStorage.getItem(CLAVE_CONTRASTE) === "1"; } catch (e) { return false; } }
  function guardarPreferencia(v) { try { window.localStorage.setItem(CLAVE_CONTRASTE, v ? "1" : "0"); } catch (e) { /* sin almacenamiento: no se recuerda */ } }
  function aplicarContraste(v) {
    document.body.classList.toggle("alto-contraste", !!v);
    if (chkContraste) chkContraste.checked = !!v;
  }
  function panelAbierto() { return ajustesPanel && !ajustesPanel.hidden; }
  function abrirPanel() {
    if (!ajustesPanel || !btnAccesibilidad) return;
    ajustesPanel.hidden = false;
    btnAccesibilidad.setAttribute("aria-expanded", "true");
    if (chkContraste) chkContraste.focus();
  }
  function cerrarPanel(devolverFoco) {
    if (!ajustesPanel || !btnAccesibilidad) return;
    ajustesPanel.hidden = true;
    btnAccesibilidad.setAttribute("aria-expanded", "false");
    if (devolverFoco) btnAccesibilidad.focus();
  }
  aplicarContraste(leerPreferencia());
  if (btnAccesibilidad && ajustesPanel) {
    btnAccesibilidad.addEventListener("click", () => { if (panelAbierto()) cerrarPanel(false); else abrirPanel(); });
    ajustesPanel.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); cerrarPanel(true); } });
    btnAccesibilidad.addEventListener("keydown", (e) => { if (e.key === "Escape" && panelAbierto()) { cerrarPanel(true); } });
  }
  if (chkContraste) {
    chkContraste.addEventListener("change", () => { aplicarContraste(chkContraste.checked); guardarPreferencia(chkContraste.checked); });
  }

  function actualizarEstadoGuardado() {
    if (!txtEstadoGuardado) return;
    if (!tracker) { txtEstadoGuardado.textContent = VISTA ? "Vista previa: no se guarda el avance." : ""; return; }
    txtEstadoGuardado.textContent = tracker.mensaje();
  }

  // Definición de las 21 pantallas (guion v0.4)
  const cita = (ref, texto) => `<button type="button" class="btn-cita-inline" data-ref="${ref}" aria-label="Ver referencia: ${texto}">${texto}</button>`;

  // Ilustraciones del conjunto visual aprobado; el contenido esencial sigue en HTML.
  const ilustracion = (archivo, alternativa, leyenda) => `
    <figure class="ilustracion-seccion">
      <img src="recursos/ilustraciones/${archivo}" width="1536" height="1024"
           loading="lazy" decoding="async" alt="${alternativa}">
      <figcaption>${leyenda}</figcaption>
    </figure>`;

  const escaparTexto = texto => String(texto).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const PANTALLAS = [
    // 0: Portada
    {
      sobre: "Asignatura de TIC para Educación Básica",
      titulo: "¿Por qué la inteligencia artificial inventa respuestas?",
      render: () => `
        <p class="sobretitulo">Asignatura de TIC para Educación Básica, módulo 2</p>
        <h1 class="titulo-pantalla">¿Por qué la inteligencia artificial inventa respuestas?</h1>
        <p class="subtitulo-portada">Antes de llevar a tu clase lo que te entrega una IA</p>

        <div class="portada-caso">
          <figure class="ilustracion-portada">
            <img src="recursos/ilustraciones/portada-ancla-v1.webp"
                 width="1536" height="1024" fetchpriority="high" decoding="async"
                 alt="Una docente prepara su clase y examina en el computador la recomendación de un libro infantil, con una planificación a su lado.">
            <figcaption>Ilustración del caso; la imagen no reproduce la portada de una publicación.</figcaption>
          </figure>
          <div class="escena-portada">
            <p>Le pides a una IA que te ayude a preparar una clase de ciencias para primero básico. En segundos te entrega una planificación ordenada y te recomienda un libro infantil, con título, autora y una buena razón para usarlo. Todo parece perfecto.</p>
            <p class="pregunta-portada">¿Lo llevarías a tu sala tal cual?</p>
            <p>En este recorrido vas a aprender a revisar respuestas como esa y a decidir qué hacer con cada parte: usarla, adaptarla, dejarla pendiente o descartarla.</p>
          </div>
        </div>

        <details class="respuesta-portada">
          <summary>Leer el pedido y la respuesta de la IA del caso</summary>
          <figure class="chat-simulado" aria-labelledby="cap-chat">
            <div class="chat-barra" aria-hidden="true"><span></span><span></span><span></span></div>
            <div class="chat-cuerpo">
              <p class="chat-pedido"><span class="chat-quien">Tú</span>Ayúdame a preparar una clase de ciencias para 1° básico sobre semejanzas y diferencias entre animales. Recomiéndame un libro para empezar.</p>
              <div class="chat-respuesta">
                <span class="chat-quien">Respuesta de la IA</span>
                <p><strong>Inicio:</strong> lectura compartida del libro <em>"Why Do Tigers Have Stripes? And Other Questions About Evolution"</em>, de Mary Kay Carson.</p>
                <p><strong>Pregunta inicial:</strong> ¿En qué se parecen los felinos de las imágenes?</p>
                <p>Este libro es ideal para 1° básico porque explica adaptaciones con lenguaje accesible e ilustraciones realistas. A tu curso le encantará.</p>
              </div>
            </div>
            <figcaption id="cap-chat">Respuesta simulada, basada en un caso documentado.</figcaption>
          </figure>
        </details>

        <div class="tarjeta-concepto" style="border-left: 4px solid var(--accent); padding: 1.25rem;">
          <strong style="font-size: 1.05rem; margin-bottom: 0.5rem;">Al terminar podrás:</strong>
          <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 0.4rem;">
            <li><strong>Explicar por qué pasa:</strong> cómo una IA arma una respuesta que suena bien sin comprobar si es cierta.</li>
            <li><strong>Reconocer el problema que tienes delante:</strong> un dato inventado, un error, una fuente mal citada, un estereotipo, algo importante que falta o un dato que todavía no has podido confirmar.</li>
            <li><strong>Comprobar fuera del chat:</strong> contrastar un dato concreto con otras fuentes, en cuatro pasos.</li>
            <li><strong>Decidir y justificarlo:</strong> usar, adaptar, dejar pendiente o descartar un material, y explicar por qué.</li>
          </ul>
        </div>

        <div class="grilla-tres" style="margin-top: 0.5rem;">
          <div class="tarjeta-concepto">
            <strong>Duración estimada</strong>
            <p>35–45 minutos para recorrer el objeto y resolver sus actividades, a tu ritmo.</p>
          </div>
          <div class="tarjeta-concepto">
            <strong>Estructura</strong>
            <p>5 apartados con explicaciones, desafíos para practicar y una revisión final dentro del objeto.</p>
          </div>
          <div class="tarjeta-concepto">
            <strong>Sin requisitos previos</strong>
            <p>No necesitas saber programar. El estado de guardado se indica sobre el contenido. Los casos inventados para enseñar están marcados como simulados.</p>
          </div>
        </div>

        <div style="margin-top: 1rem; display: flex; justify-content: flex-start;">
          <button type="button" class="btn btn-primario" id="btn-iniciar" style="font-size: 1.05rem; padding: 0.8rem 1.75rem;">
            Comenzar recorrido
          </button>
        </div>
      `
    },

    // 1: Un recurso que parece perfecto
    {
      sobre: "Apartado 1. Una respuesta convincente puede estar equivocada",
      titulo: "Un recurso que parece perfecto",
      render: () => `
        <p class="sobretitulo">Apartado 1. Una respuesta convincente puede estar equivocada</p>
        <h2 class="titulo-pantalla">Un recurso que parece perfecto</h2>
        <div class="caso-ilustrado">
          <figure class="ilustracion-caso">
            <img src="recursos/ilustraciones/p02-recurso-perfecto-v1.webp"
                 width="1536" height="1024" decoding="async"
                 alt="La misma docente revisa su planificación con un lápiz mientras la recomendación del libro aparece en el computador.">
            <figcaption>Ilustración del caso; la imagen no reproduce la portada de una publicación.</figcaption>
          </figure>
          <div class="caso-ilustrado-texto">
            <p>Imagina que preparas una clase de Ciencias Naturales para primero básico. Quieres comenzar con una lectura sobre semejanzas y diferencias entre animales.</p>
            <p>Una IA entrega una planificación ordenada, preguntas de conversación y recomienda un libro infantil específico. Reconoces a la autora. El título parece totalmente adecuado y la recomendación encaja con tu actividad.</p>
          </div>
        </div>

        <div class="tarjeta-expediente">
          <p class="expediente-cabecera">Planificación sugerida por IA (simulación basada en un caso real)</p>
          <p><em>Inicio:</em> Lectura compartida del libro <em>"Why Do Tigers Have Stripes? And Other Questions About Evolution"</em>, de Mary Kay Carson.</p>
          <p><em>Pregunta inicial:</em> ¿En qué se parecen los felinos de las imágenes?</p>
          <p><em>Comentario de la IA:</em> "Este libro de Mary Kay Carson es ideal para 1° básico porque explica adaptaciones con lenguaje accesible e ilustraciones realistas. A tu curso le encantará".</p>
        </div>

        <p>Nada de eso comprueba que el libro exista. La presentación permite evaluar cómo se comunica la propuesta; saber si el libro existe exige otra clase de prueba.</p>

      `
    },

    // 2: Evaluar cada afirmación por separado
    {
      sobre: "Apartado 1. Una respuesta convincente puede estar equivocada",
      titulo: "Desarmar la respuesta",
      render: () => `
        <p class="sobretitulo">Apartado 1. Una respuesta convincente puede estar equivocada</p>
        <h2 class="titulo-pantalla">Desarmar la respuesta en partes distintas</h2>
        <p>Una respuesta generada no es un bloque que deba aceptarse o rechazarse por completo. Suele mezclar partes de naturaleza muy distinta. Mira la planificación de la pantalla anterior:</p>

        <figure class="diagrama tarjeta-expediente" aria-labelledby="cap-desarmar">
          <p class="expediente-cabecera">La misma respuesta, desarmada</p>
          <p><em>Inicio:</em> <mark class="resalte resalte-1"><span class="num-parte p1" aria-hidden="true">1</span>Lectura compartida</mark> del libro <mark class="resalte resalte-2"><span class="num-parte p2" aria-hidden="true">2</span>"Why Do Tigers Have Stripes? And Other Questions About Evolution", de Mary Kay Carson</mark>.</p>
          <p><em>Comentario de la IA:</em> "Este libro es ideal para 1° básico porque explica adaptaciones con lenguaje accesible. <mark class="resalte resalte-3"><span class="num-parte p3" aria-hidden="true">3</span>A tu curso le encantará</mark>".</p>
          <figcaption id="cap-desarmar">1: una propuesta de cómo enseñar. 2: un dato que se puede comprobar. 3: una suposición sobre tu curso.</figcaption>
        </figure>

        <div class="grilla-tres grilla-partes">
          <div class="tarjeta-concepto tarjeta-parte-1">
            <strong><span class="num-parte p1" aria-hidden="true">1</span>Una propuesta didáctica</strong>
            <p><em>"Podrías comenzar con una lectura compartida"</em>. Es una sugerencia de cómo enseñar; se evalúa por si ayuda a aprender lo que buscas.</p>
          </div>
          <div class="tarjeta-concepto tarjeta-parte-2">
            <strong><span class="num-parte p2" aria-hidden="true">2</span>Una afirmación comprobable</strong>
            <p><em>"Este libro fue escrito por esta autora y publicado con este título"</em>. Es un dato; se comprueba en un catálogo, una editorial o una biblioteca.</p>
          </div>
          <div class="tarjeta-concepto tarjeta-parte-3">
            <strong><span class="num-parte p3" aria-hidden="true">3</span>Una suposición sobre tu curso</strong>
            <p><em>"A tu curso le encantará"</em>. Es una suposición sobre la motivación que todavía necesita conocer a ese curso real.</p>
          </div>
        </div>

        <p>Puedes conservar una idea útil y cambiar una referencia que no has confirmado. También puede pasar que el libro exista y no sirva para tu curso. <strong>Que un dato sea correcto y que el material sirva para enseñar son dos revisiones distintas.</strong></p>

        <div class="tarjeta-concepto">
          <strong>Crear una ficción no es lo mismo que atribuirle existencia</strong>
          <p>Si pides <em>"inventa un cuento sobre un zorro"</em> y recibes un relato presentado como creación, inventar es parte de lo que pediste. El problema aparece cuando una creación se presenta como una publicación real, una cita literal, un hecho histórico o un dato comprobado.</p>
        </div>

        <div class="alerta-idea-clave">
          <span>💡</span>
          <span><strong>Idea clave:</strong> La fluidez, el detalle y el tono seguro no son pruebas de verdad.</span>
        </div>
      `
    },

    // 3: Desafío 1
    {
      sobre: "Apartado 1. Desafío",
      titulo: "Desafío 1: ¿Qué puedes concluir?",
      render: () => `
        <p class="sobretitulo">Apartado 1. Desafío</p>
        <h2 class="titulo-pantalla">Desafío 1. ¿Qué puedes concluir?</h2>

        <div class="desafio-contenedor">
          <p class="consigna-desafio">
            Para este desafío, usa solo lo que sabes tras una primera búsqueda: reconoces que la autora recomendada existe y escribe divulgación para la infancia. Sin embargo, tras consultar un catálogo general, aún no encuentras una ficha del título exacto. ¿Cuál de las siguientes conclusiones está mejor respaldada?
          </p>

          <div class="grupo-opciones" role="radiogroup" aria-label="Opciones del Desafío 1">
            <label class="opcion-label">
              <input type="radio" name="desafio-1" value="a" class="opcion-input" ${estado.d.d1 === "a" ? "checked" : ""}>
              <span class="opcion-texto"><strong>A.</strong> La autora es real, por lo tanto el libro también lo es.</span>
            </label>
            <label class="opcion-label">
              <input type="radio" name="desafio-1" value="b" class="opcion-input" ${estado.d.d1 === "b" ? "checked" : ""}>
              <span class="opcion-texto"><strong>B.</strong> La existencia del libro sigue pendiente; necesito buscar en otras fuentes.</span>
            </label>
            <label class="opcion-label">
              <input type="radio" name="desafio-1" value="c" class="opcion-input" ${estado.d.d1 === "c" ? "checked" : ""}>
              <span class="opcion-texto"><strong>C.</strong> La primera búsqueda no dio resultados, por lo tanto el libro es inventado.</span>
            </label>
          </div>

          <div style="display: flex; gap: 0.75rem;">
            <button type="button" class="btn btn-primario" id="btn-comprobar-d1" ${estado.d.d1 ? "" : "disabled"}>
              Comprobar respuesta
            </button>
          </div>

          <div id="retro-d1" class="retroalimentacion-caja ${estado.c.d1 ? (estado.d.d1 === "b" ? "retro-correcta" : "retro-incorrecta") : "retro-vacia"}" role="status" aria-live="polite" aria-atomic="true">
            ${obtenerFeedbackD1(estado.d.d1)}
          </div>
        </div>
        <aside id="desenlace-d1" ${estado.c.d1 ? "" : "hidden"} aria-label="Desenlace documentado del caso">
          <p>La conclusión anterior corresponde a esa primera búsqueda. La investigación del caso continuó después:</p>
<div class="tarjeta-concepto">
          <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.35rem;">
            <strong style="color: var(--primary);">Lo que se supo después de investigar el caso</strong>
            ${cita("ref-e01", "Powell y Courchesne (2024)")}
          </div>
          <p>Powell y Courchesne documentaron un caso de este tipo: al elaborar una planificación de ciencias para primer grado en Estados Unidos, ChatGPT 3.5 recomendó un libro atribuido a Mary Kay Carson. Los investigadores buscaron la obra en catálogos y con apoyo de bibliotecarios especializados, y la identificaron como un recurso inventado.</p>
        </div>
        </aside>
      `
    },

    // 4: Aprender patrones no es memorizar un catálogo
    {
      sobre: "Apartado 2. ¿Cómo produce respuestas una IA generativa?",
      titulo: "Aprender patrones no es memorizar un catálogo",
      render: () => `
        <p class="sobretitulo">Apartado 2. ¿Cómo produce respuestas una IA generativa?</p>
        <h2 class="titulo-pantalla">Aprender patrones no es construir un catálogo verificado</h2>
        <p>Para entender por qué pasa esto, hay que mirar cómo arma el texto una IA como las que se usan para preparar clases. Una parte central de su entrenamiento consiste en aprender a <strong>predecir qué fragmento de texto viene después de otro</strong>.</p>
        <p>Esos fragmentos se llaman <strong>tokens</strong>: pueden ser palabras, partes de palabras o signos de puntuación. Al entrenarse, el modelo ajusta miles de millones de valores numéricos que guardan cómo suelen combinarse las palabras y los datos en los textos que procesó. ${cita("ref-e02", "Brown et al. (2020)")}</p>

        <div class="grilla-tres">
          <div class="tarjeta-concepto" style="border-left: 4px solid var(--warning);">
            <strong>Lo que NO es</strong>
            <p>Una base de datos o enciclopedia donde cada dato está guardado como una ficha, con su certificado de verdad y su fuente.</p>
          </div>
          <div class="tarjeta-concepto" style="border-left: 4px solid var(--success);">
            <strong>Lo que SÍ es</strong>
            <p>Un sistema que aprendió cómo suelen combinarse las palabras en enormes cantidades de texto. Puede haber aprendido información correcta, pero eso no garantiza que recuerde bien una referencia ni que sepa de dónde salió cada frase que escribe.</p>
          </div>
        </div>
        ${ilustracion("p05-patrones-v1.webp","Un fichero con fichas selladas aparece a la izquierda; a la derecha, tiras de texto agrupadas por semejanza.","Izquierda: un catálogo de datos comprobados. Derecha: fragmentos de texto agrupados por semejanza. El modelo aprende patrones de lenguaje, pero eso no garantiza que cada dato que genere esté comprobado.")}
      `
    },

    // 5: Construir la respuesta paso a paso
    {
      sobre: "Apartado 2. ¿Cómo produce respuestas una IA generativa?",
      titulo: "Construir el texto token por token",
      render: () => `
        <p class="sobretitulo">Apartado 2. ¿Cómo produce respuestas una IA generativa?</p>
        <h2 class="titulo-pantalla">Construir el texto token por token</h2>
        <p>Cuando haces una pregunta, el sistema no busca una respuesta hecha:</p>

        <div class="tarjeta-concepto">
          <ol style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem;">
            <li>La herramienta recibe tus instrucciones y un contexto: tu pregunta, la conversación previa y, si busca en internet, fragmentos de lo que encontró.</li>
            <li>El modelo procesa ese contexto y estima qué tokens tienen más probabilidad de continuar el texto de forma coherente.</li>
            <li>El sistema elige un token. No siempre elige el más probable, para que haya variedad.</li>
            <li>Ese token se suma al texto y el ciclo se repite. Cada palabra generada condiciona las siguientes.</li>
          </ol>
        </div>

        <figure class="diagrama tokens-caja" aria-labelledby="cap-tokens">
          <p class="expediente-cabecera">Míralo paso a paso</p>
          <p class="tokens-frase" id="tokens-frase"></p>
          <ul class="tokens-barras" id="tokens-barras" aria-label="Continuaciones posibles"></ul>
          <p class="tokens-paso-texto" id="tokens-paso-texto" aria-live="polite"></p>
          <div class="tokens-controles">
            <button type="button" class="btn btn-secundario" id="tokens-anterior">Paso anterior</button>
            <button type="button" class="btn btn-primario" id="tokens-siguiente">Siguiente paso</button>
            <span class="tokens-contador" id="tokens-contador"></span>
          </div>
          <figcaption id="cap-tokens">Valores ilustrativos: no son probabilidades medidas en un modelo real.</figcaption>
        </figure>

        <p>Hay años que suenan perfectamente creíbles en una reseña: <em>1982</em>, <em>1990</em>, <em>1975</em>. Que un año encaje con naturalidad en la frase <strong>no demuestra que corresponda a esa biblioteca</strong>.</p>
        <div class="alerta-idea-clave"><span>💡</span><span><strong>Que algo suene probable en la frase no significa que sea verdad.</strong></span></div>

        <p><strong>Por qué puede aparecer un detalle falso:</strong> la respuesta puede mezclar nombres parecidos, repetir un error que estaba en sus datos de entrenamiento, completar con un detalle inventado lo que la frase parecía pedir o apoyarse en un supuesto falso de tu propia pregunta. Mirando solo el texto final, no siempre se puede saber cuál de estas cosas pasó.</p>
      `
    },

    // 6: ¿Por qué persiste en modelos más capaces?
    {
      sobre: "Apartado 2. ¿Cómo produce respuestas una IA generativa?",
      titulo: "Más capacidad no garantiza ausencia de errores",
      render: () => `
        <p class="sobretitulo">Apartado 2. ¿Cómo produce respuestas una IA generativa?</p>
        <h2 class="titulo-pantalla">Más capacidad no garantiza ausencia de errores</h2>
        <p>Un modelo puede seguir mejor tus instrucciones y redactar con más claridad, y aun así equivocarse en una fecha o una cita. Esas capacidades no mejoran necesariamente al mismo ritmo.</p>
        <details class="apoyo-opcional">
          <summary>Profundizar: por qué también fallan los modelos más capaces</summary>
          <div class="apoyo-contenido">
        <p>Los modelos actuales reciben entrenamiento adicional con personas para seguir mejor las instrucciones ${cita("ref-e03", "Ouyang et al. (2022)")}. ¿Por qué siguen inventando datos? Dos estudios recientes ayudan a entenderlo:</p>

        <div class="grilla-tres">
          <div class="tarjeta-concepto">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.25rem;">
              <strong>El problema de los incentivos</strong>
              ${cita("ref-e16", "Kalai et al. (2026)")}
            </div>
            <p>Muchos sistemas se evalúan con pruebas que premian entregar una respuesta y castigan decir "no sé". Cuando admitir la duda cuenta como fallo, el sistema tiende a arriesgar una respuesta plausible aunque no tenga cómo sostenerla. No hay intención de engañar: es el resultado de cómo se entrenó y se midió su éxito.</p>
          </div>
          <div class="tarjeta-concepto">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.25rem;">
              <strong>No todo mejora al mismo ritmo</strong>
              ${cita("ref-e17", "Wu et al. (2026)")}
            </div>
            <p>Seguir instrucciones, saber datos y razonar son capacidades distintas, y los modelos no avanzan igual en todas. Un modelo puede redactar diez párrafos de argumentación impecable y equivocarse en una fecha o una cita.</p>
          </div>
        </div>

          </div>
        </details>

        <div class="alerta-idea-clave">
          <span>💡</span>
          <span>Una respuesta larga y sofisticada necesita la misma revisión que una corta.</span>
        </div>
      `
    },

    // 7: ¿Qué cambia con búsqueda web y documentos?
    {
      sobre: "Apartado 2. ¿Cómo produce respuestas una IA generativa?",
      titulo: "Buscar y generar siguen siendo cosas distintas",
      render: () => `
        <p class="sobretitulo">Apartado 2. ¿Cómo produce respuestas una IA generativa?</p>
        <h2 class="titulo-pantalla">Buscar y generar siguen siendo cosas distintas</h2>
        <p>Hoy muchas herramientas buscan en internet o leen documentos antes de responder ${cita("ref-e04", "Lewis et al. (2020)")}. Eso mejora las respuestas, pero no elimina la revisión. Tres cosas que revisar:</p>

        <div class="tarjeta-expediente">
          <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 0.75rem;">
            <li><strong>Que haya una cita no significa que respalde el texto.</strong> Al revisar buscadores con IA, Liu y su equipo encontraron que cerca de una de cada cuatro citas no sostenía la afirmación que acompañaba. Que un enlace exista y abra no significa que diga lo que el texto dice. ${cita("ref-e05", "Liu et al. (2023)")}</li>
            <li><strong>Copiar bien no es decir la verdad.</strong> Un texto es <em>fiel</em> si repite bien lo que dice la fuente, y es <em>verdadero</em> si lo que dice es cierto. Si la fuente está equivocada, un texto fiel también lo estará. ${cita("ref-e18", "Fadeeva et al. (2026)")}</li>
            <li><strong>Fotos y documentos escaneados.</strong> Si subes una foto de una ficha y un dato está borroso o no aparece, la IA puede "completarlo" con un valor plausible en vez de avisarte que no se ve. ${cita("ref-e19", "Hwang et al. (2026)")}</li>
          </ul>
        </div>

        ${ilustracion("p08-documento-v1.webp","Una ficha ilustrada tiene una zona ilegible, aunque las filas cercanas se ven definidas.","Si un dato no se alcanza a leer en la foto, la respuesta debería señalarlo, no completar ese espacio con un dato inventado. Imagen ilustrativa.")}

        <div class="alerta-idea-clave">
          <span>⚠️</span>
          <span><strong>Sobre la palabra "alucinación":</strong> en computación se usa para nombrar contenido falso o sin sustento. En educación conviene usarla con cuidado: el sistema no tiene percepciones, mente ni visiones; simplemente generó un texto que nada respalda.</span>
        </div>
      `
    },

    // 8: Desafío 2
    {
      sobre: "Apartado 2. Desafío",
      titulo: "Desafío 2: Un enlace real, una conclusión equivocada",
      render: () => `
        <p class="sobretitulo">Apartado 2. Desafío</p>
        <h2 class="titulo-pantalla">Desafío 2. Un enlace real, una conclusión equivocada</h2>

        <div class="desafio-contenedor">
          <div class="tarjeta-expediente" style="margin-bottom: 0.5rem;">
            <p class="expediente-cabecera">Caso simulado</p>
            <p>Pides a una IA la reseña de una biblioteca local. La herramienta incluye un enlace a una ficha patrimonial oficial.</p>
            <div class="lado-a-lado">
              <div><p class="rotulo">La ficha enlazada dice</p><p><em>"La biblioteca abrió sus puertas a la comunidad en <mark class="resalte resalte-2">1992</mark>"</em>.</p></div>
              <div><p class="rotulo">La IA escribe, con el enlace al final</p><p><em>"La biblioteca abrió sus puertas en <mark class="resalte resalte-2">1980</mark>"</em>.</p></div>
            </div>
          </div>

          <p class="consigna-desafio">¿Qué debes revisar primero?</p>

          <div class="grupo-opciones" role="radiogroup" aria-label="Opciones del Desafío 2">
            <label class="opcion-label">
              <input type="radio" name="desafio-2" value="a" class="opcion-input" ${estado.d.d2 === "a" ? "checked" : ""}>
              <span class="opcion-texto"><strong>A.</strong> Si la frase escrita coincide con lo que dice la ficha enlazada.</span>
            </label>
            <label class="opcion-label">
              <input type="radio" name="desafio-2" value="b" class="opcion-input" ${estado.d.d2 === "b" ? "checked" : ""}>
              <span class="opcion-texto"><strong>B.</strong> Solo que el enlace abra correctamente, sin dar error.</span>
            </label>
            <label class="opcion-label">
              <input type="radio" name="desafio-2" value="c" class="opcion-input" ${estado.d.d2 === "c" ? "checked" : ""}>
              <span class="opcion-texto"><strong>C.</strong> Solo que el párrafo esté redactado de forma clara y coherente.</span>
            </label>
          </div>

          <div style="display: flex; gap: 0.75rem;">
            <button type="button" class="btn btn-primario" id="btn-comprobar-d2" ${estado.d.d2 ? "" : "disabled"}>
              Comprobar respuesta
            </button>
          </div>

          <div id="retro-d2" class="retroalimentacion-caja ${estado.c.d2 ? (estado.d.d2 === "a" ? "retro-correcta" : "retro-incorrecta") : "retro-vacia"}" role="status" aria-live="polite" aria-atomic="true">
            ${obtenerFeedbackD2(estado.d.d2)}
          </div>
        </div>
      `
    },

    // 9: Explícalo con tus palabras
    {
      sobre: "Apartado 2. Explícalo",
      titulo: "Explícalo con tus palabras",
      render: () => `
        <p class="sobretitulo">Apartado 2. Explícalo</p>
        <h2 class="titulo-pantalla">Responder a una compañera</h2>
        <p>Una compañera de carrera que prepara material para su práctica te comenta convencida: <em>"Si la IA escribe una fecha tan precisa y segura como 1980, es porque la encontró en alguna parte de internet; no la inventaría de la nada"</em>.</p>

        <p><strong>Respóndele en dos frases:</strong> explícale cómo construye el texto la IA y qué comprobación falta hacer antes de usar esa fecha en una clase.</p>

        <label for="txt-explicacion" class="visualmente-oculto" style="position:absolute;left:-9999px;">Tu respuesta</label>
        <textarea id="txt-explicacion" maxlength="1000" class="area-reflexion" placeholder="Escribe aquí tu respuesta a tu compañera...">${escaparTexto(estado.exp || "")}</textarea>

        <div style="margin-top: 0.75rem; display: flex; gap: 0.75rem;">
          <button type="button" class="btn btn-secundario" id="btn-revelar-criterio">
            Ver pauta para revisar mi respuesta
          </button>
        </div>

        <div id="box-criterio-autocotejo" class="autocotejo-contenedor" style="display: ${estado.exp ? "flex" : "none"}; margin-top: 1rem;">
          <strong>Compara tú tu explicación con estos tres puntos:</strong>
          <ul class="lista-autocotejo">
            <li>✔ Explica que la IA arma el texto prediciendo continuaciones a partir del contexto, en vez de suponer que buscó el dato en internet.</li>
            <li>✔ Dice que una cifra precisa no prueba que sea verdadera.</li>
            <li>✔ Indica que, para usarla en la escuela, hay que encontrar una fuente original y revisar que diga lo mismo.</li>
          </ul>
        </div>
      `
    },

    // 10: No todos los errores son iguales
    {
      sobre: "Apartado 3. Datos, sesgos y ausencias",
      titulo: "No todos los errores de la IA son iguales",
      render: () => `
        <p class="sobretitulo">Apartado 3. Datos, sesgos y ausencias</p>
        <h2 class="titulo-pantalla">No todos los errores de la IA son iguales</h2>
        <p>Decir "la IA se equivocó" mezcla problemas distintos, y cada uno se revisa de otra manera:</p>

        <div class="tabla-contenedor">
          <table>
            <thead>
              <tr>
                <th>Problema</th>
                <th>Qué significa</th>
                <th>Qué revisar fuera de la IA</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>Información fabricada</strong></td>
                <td>Se presenta como real una publicación, persona, cita o hecho que no existe.</td>
                <td>Que exista y que sus datos sean exactos, en catálogos, registros o editoriales.</td>
              </tr>
              <tr>
                <td><strong>Error o dato desactualizado</strong></td>
                <td>El dato no coincide con fuentes confiables o ya no está vigente.</td>
                <td>De qué o quién se habla, la fecha y si sigue vigente, en fuentes actualizadas.</td>
              </tr>
              <tr>
                <td><strong>Fuente mal citada</strong></td>
                <td>El texto le atribuye a una fuente algo que no dice, o exagera lo que dice.</td>
                <td>El pasaje original y si coincide con lo que se afirma.</td>
              </tr>
              <tr>
                <td><strong>Sesgo o estereotipo</strong></td>
                <td>Una descripción favorece o desvaloriza a un grupo sin justificación suficiente.</td>
                <td>A quiénes se refiere de verdad la frase y qué voces faltan.</td>
              </tr>
              <tr>
                <td><strong>Omisión importante</strong></td>
                <td>Falta algo necesario para lo que el material quiere enseñar.</td>
                <td>Qué necesita comprender y hacer quien va a aprender.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="alerta-idea-clave" style="margin-top: 1rem;">
          <span>📌</span>
          <span><strong>Todavía sin comprobar:</strong> también puede ocurrir que aún no sepas si un dato es correcto. En ese caso queda pendiente de comprobación; eso no es un tipo de error ni demuestra que sea falso.</span>
        </div>
      `
    },

    // 11: Generalizaciones y omisiones
    {
      sobre: "Apartado 3. Datos, sesgos y ausencias",
      titulo: "Una respuesta puede generalizar sin inventar fechas",
      render: () => `
        <p class="sobretitulo">Apartado 3. Datos, sesgos y ausencias</p>
        <h2 class="titulo-pantalla">Una respuesta puede generalizar sin inventar fechas</h2>
        <p>Un texto puede tener datos exactos y, al mismo tiempo, transmitir una imagen empobrecida o injusta de una comunidad.</p>

        <div class="tarjeta-expediente">
          <p class="expediente-cabecera">Caso simulado</p>
          <blockquote>
            "Todas las familias de las escuelas rurales viven de la agricultura de subsistencia y tienen pocas aspiraciones educativas para sus hijos".
          </blockquote>
        </div>

        <p>La frase atribuye a un grupo diverso una misma condición y bajas expectativas, sin datos que lo sostengan.</p>
        <ul style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 0.5rem;">
          <li><strong>No se arregla cambiando una palabra:</strong> cambiar "todas" por "muchas" sigue dejando sin fundamento la afirmación, y sin revisar desde qué sesgo se mira a esa comunidad. ${cita("ref-e07", "Naous et al. (2024)")} ${cita("ref-e08", "Bender et al. (2021)")}</li>
          <li><strong>Cómo mejorarla:</strong> delimitar de qué comunidad se habla, consultar registros locales y reconocer las capacidades, proyectos y diversidad de sus familias.</li>
        </ul>

        <div class="tarjeta-concepto">
          <strong>Las omisiones se juzgan por lo que se quiere enseñar</strong>
          <p>Un resumen siempre deja cosas fuera. Una omisión importa cuando falta algo indispensable para aprender o para que todos puedan participar. Por ejemplo, una tarea que supone que cada niño tiene impresora e internet rápido en casa no funciona para parte del curso.</p>
        </div>
      `
    },

    // 12: Desafío 3
    {
      sobre: "Apartado 3. Desafío",
      titulo: "Desafío 3: Mejorar la representación",
      render: () => `
        <p class="sobretitulo">Apartado 3. Desafío</p>
        <h2 class="titulo-pantalla">Desafío 3. Corregir una generalización</h2>

        <div class="desafio-contenedor">
          <div class="tarjeta-expediente" style="margin-bottom: 0.5rem;">
            <p class="expediente-cabecera">Caso simulado</p>
            <p>Al preparar una unidad sobre patrimonio local, la IA redacta: <em>"En esta localidad todas las familias conservan las mismas tradiciones festivas desde tiempos coloniales"</em>.</p>
          </div>

          <p class="consigna-desafio">¿Qué conviene hacer?</p>

          <div class="grupo-opciones" role="radiogroup" aria-label="Opciones del Desafío 3">
            <label class="opcion-label">
              <input type="radio" name="desafio-3" value="a" class="opcion-input" ${estado.d.d3 === "a" ? "checked" : ""}>
              <span class="opcion-texto"><strong>A.</strong> Dejar la frase tal como está, pero agregar palabras más afectuosas para que suene respetuosa y amable.</span>
            </label>
            <label class="opcion-label">
              <input type="radio" name="desafio-3" value="b" class="opcion-input" ${estado.d.d3 === "b" ? "checked" : ""}>
              <span class="opcion-texto"><strong>B.</strong> Rechazar la frase y descartar cualquier material que mencione tradiciones o costumbres de la localidad.</span>
            </label>
            <label class="opcion-label">
              <input type="radio" name="desafio-3" value="c" class="opcion-input" ${estado.d.d3 === "c" ? "checked" : ""}>
              <span class="opcion-texto"><strong>C.</strong> Acotar a quiénes se refiere, mostrar la diversidad de vivencias y consultar testimonios o registros.</span>
            </label>
          </div>

          <div style="display: flex; gap: 0.75rem;">
            <button type="button" class="btn btn-primario" id="btn-comprobar-d3" ${estado.d.d3 ? "" : "disabled"}>
              Comprobar respuesta
            </button>
          </div>

          <div id="retro-d3" class="retroalimentacion-caja ${estado.c.d3 ? (estado.d.d3 === "c" ? "retro-correcta" : "retro-incorrecta") : "retro-vacia"}" role="status" aria-live="polite" aria-atomic="true">
            ${obtenerFeedbackD3(estado.d.d3)}
          </div>
        </div>
      `
    },

    // 13: Pedir confirmación no es comprobar
    {
      sobre: "Apartado 4. Verificar es salir de la respuesta",
      titulo: "La verificación exige salir del chat",
      render: () => `
        <p class="sobretitulo">Apartado 4. Verificar es salir de la respuesta</p>
        <h2 class="titulo-pantalla">La verificación exige salir del chat</h2>
        ${ilustracion("p14-lectura-lateral-v2.webp","La docente contrasta la recomendación del chat con documentos separados del computador.","Situación ilustrada: consultar otras fuentes aporta elementos para contrastar la respuesta.")}
        <p>Ante una duda, la tentación habitual es volver a preguntarle al mismo chat: <em>"¿Estás segura? ¿De verdad existe ese libro?"</em>.</p>
        <p><strong>Que el chat vuelva a asegurarlo no basta:</strong> una disculpa o una reescritura no aportan por sí solas una prueba nueva. Necesitas una fuente que puedas abrir y revisar. Preguntarle a otra IA tampoco garantiza independencia: ambas pueden haber aprendido de los mismos textos equivocados de internet.</p>

        <p>Wineburg y McGrew compararon cómo revisan sitios web verificadores profesionales, historiadores y estudiantes universitarios. Los verificadores llegaban a juicios mejor fundados porque hacían algo distinto: ${cita("ref-e09", "Wineburg y McGrew (2019)")}</p>

        <div class="grilla-tres" style="margin: 1rem 0;">
          <div class="tarjeta-concepto" style="border-left: 4px solid var(--warning);">
            <strong>Lectura vertical</strong>
            <p>Quedarse dentro del texto, releerlo y juzgar si suena coherente o si la página se ve seria.</p>
          </div>
          <div class="tarjeta-concepto" style="border-left: 4px solid var(--success);">
            <strong>Lectura lateral</strong>
            <p>Salir de inmediato a otras pestañas y buscar quién más respalda esa afirmación.</p>
          </div>
        </div>

      `
    },

    // 14: Cuatro pasos
    {
      sobre: "Apartado 4. Verificar es salir de la respuesta",
      titulo: "Cuatro pasos para comprobar un dato",
      render: () => `
        <p class="sobretitulo">Apartado 4. Verificar es salir de la respuesta</p>
        <h2 class="titulo-pantalla">Cuatro pasos para comprobar un dato</h2>

        <p>Comprueba una afirmación a la vez. Busca qué dicen las fuentes sobre ese dato y usa lo que encuentres para decidir si puedes llevarlo a tu clase.</p>

        <ol class="pasos-verificacion" aria-label="Pasos para comprobar una afirmación">
          <li>
            <span class="numero-paso" aria-hidden="true">1</span>
            <div><h3>Elige el dato que vas a comprobar</h3>
              <p>Copia la afirmación exacta y precisa quién, qué, dónde y cuándo. Sepárala de las opiniones y las propuestas de enseñanza. Parte por un dato que, si fuera falso, afectaría la actividad.</p>
            </div>
          </li>
          <li>
            <span class="numero-paso" aria-hidden="true">2</span>
            <div><h3>Busca una fuente que pueda responder</h3>
              <p>Para comprobar un libro, consulta el catálogo de su editorial o una biblioteca. Para un objetivo de aprendizaje, revisa las Bases Curriculares. Para un hito del barrio, busca registros o testimonios pertinentes.</p>
            </div>
          </li>
          <li>
            <span class="numero-paso" aria-hidden="true">3</span>
            <div><h3>Compara el dato con lo que dice la fuente</h3>
              <p>Abre la fuente y encuentra el pasaje exacto. ¿Habla del mismo hecho, del mismo momento y del mismo lugar o grupo de personas? Dos blogs que copian la misma nota no son dos confirmaciones independientes.</p>
            </div>
          </li>
          <li>
            <span class="numero-paso" aria-hidden="true">4</span>
            <div><h3>Decide qué harás y deja un registro</h3>
              <p>Anota qué pudiste comprobar, qué fuente consultaste y el pasaje que encontraste. Explica si usarás, corregirás o dejarás fuera el dato. Si la fuente no resuelve la duda, no lo presentes como seguro.</p>
            </div>
          </li>
        </ol>

        <h3 class="titulo-resultados">¿Qué concluyes sobre esa afirmación?</h3>
        <p>El resultado depende de lo que encontraste en las fuentes. No todas las comprobaciones permiten confirmar o descartar un dato.</p>
        <div class="grilla-tres">
          <div class="tarjeta-concepto" style="border-top: 3px solid var(--success);">
            <strong>Respaldada</strong>
            <p>Una fuente confiable sostiene esa afirmación para el lugar, momento y personas de los que hablas. Guarda ese respaldo para justificar el uso del dato.</p>
          </div>
          <div class="tarjeta-concepto" style="border-top: 3px solid var(--error);">
            <strong>Contradicha</strong>
            <p>Una fuente confiable aporta información incompatible con la afirmación. Corrige o retira el dato del material.</p>
          </div>
          <div class="tarjeta-concepto" style="border-top: 3px solid var(--warning);">
            <strong>Pendiente</strong>
            <p>La evidencia no alcanza para confirmarla ni descartarla. No la enseñes como un hecho; busca la información que falta.</p>
          </div>
        </div>
      `
    },

    // 15: Ejemplo resuelto
    {
      sobre: "Apartado 4. Verificar es salir de la respuesta",
      titulo: "Ejemplo resuelto: dos afirmaciones, dos decisiones",
      render: () => `
        <p class="sobretitulo">Apartado 4. Verificar es salir de la respuesta</p>
        <h2 class="titulo-pantalla">Ejemplo resuelto: Biblioteca del Encuentro</h2>

        <div class="tarjeta-expediente">
          <p class="expediente-cabecera">Caso simulado</p>
          <p>La IA escribe: <em>"La Biblioteca del Encuentro abrió sus puertas en 1980 y fue la primera biblioteca pública de todo el sector poniente"</em>.</p>
          <p><strong>Lo que encontraste:</strong></p>
          <ul style="padding-left: 1.25rem;">
            <li><em>Fuente A, ficha municipal de 2024:</em> dice textualmente <em>"La Biblioteca del Encuentro comenzó a funcionar en 1992"</em>. No compara con otras bibliotecas del sector.</li>
            <li><em>Fuente B, publicación en redes sociales:</em> repite exactamente la frase de la IA, sin citar ningún archivo ni registro.</li>
          </ul>
        </div>

        <div class="tabla-contenedor">
          <table>
            <thead>
              <tr>
                <th>Parte de la frase</th>
                <th>Lo que encontraste</th>
                <th>Estado</th>
                <th>Decisión</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>"Abrió en 1980"</td>
                <td>La ficha municipal dice 1992</td>
                <td><strong style="color: var(--error);">Contradicha</strong></td>
                <td>Se corrige el dato en el material: 1992 en vez de 1980.</td>
              </tr>
              <tr>
                <td>"Fue la primera del sector"</td>
                <td>La ficha no compara; las redes solo repiten el chat</td>
                <td><strong style="color: var(--warning);">Pendiente</strong></td>
                <td>Se retira la afirmación. No se enseña como hecho confirmado.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="alerta-idea-clave" style="margin-top: 1rem;">
          <span>✔</span>
          <span>Comprobar una parte de una respuesta no confirma el resto, y corregir un dato no obliga a botar todo el texto.</span>
        </div>
      `
    },

    // 16: Desafío 4
    {
      sobre: "Apartado 4. Desafío",
      titulo: "Desafío 4: La fuente habla de otra cosa",
      render: () => `
        <p class="sobretitulo">Apartado 4. Desafío</p>
        <h2 class="titulo-pantalla">Desafío 4. La fuente habla de otra cosa</h2>

        <div class="desafio-contenedor">
          <div class="tarjeta-expediente" style="margin-bottom: 0.5rem;">
            <p class="expediente-cabecera">Caso simulado</p>
            <p>Al investigar una feria comunitaria tradicional, una ficha pública dice textualmente: <em>"Esta feria comunitaria se realiza cada primavera"</em>.</p>
            <p>La IA escribe en su texto: <em>"La feria se realiza ininterrumpidamente desde 1975"</em> y pone como referencia esa misma ficha.</p>
          </div>

          <p class="consigna-desafio">¿Qué concluyes sobre el año 1975?</p>

          <div class="grupo-opciones" role="radiogroup" aria-label="Opciones del Desafío 4">
            <label class="opcion-label">
              <input type="radio" name="desafio-4" value="a" class="opcion-input" ${estado.d.d4 === "a" ? "checked" : ""}>
              <span class="opcion-texto"><strong>A.</strong> El año 1975 está respaldado, porque la IA citó la ficha como fuente de ese dato.</span>
            </label>
            <label class="opcion-label">
              <input type="radio" name="desafio-4" value="b" class="opcion-input" ${estado.d.d4 === "b" ? "checked" : ""}>
              <span class="opcion-texto"><strong>B.</strong> La ficha no dice desde cuándo se hace la feria; el año queda pendiente de otra fuente.</span>
            </label>
            <label class="opcion-label">
              <input type="radio" name="desafio-4" value="c" class="opcion-input" ${estado.d.d4 === "c" ? "checked" : ""}>
              <span class="opcion-texto"><strong>C.</strong> El año 1975 es falso y debe descartarse, porque la ficha no lo menciona en ninguna parte.</span>
            </label>
          </div>

          <div style="display: flex; gap: 0.75rem;">
            <button type="button" class="btn btn-primario" id="btn-comprobar-d4" ${estado.d.d4 ? "" : "disabled"}>
              Comprobar respuesta
            </button>
          </div>

          <div id="retro-d4" class="retroalimentacion-caja ${estado.c.d4 ? (estado.d.d4 === "b" ? "retro-correcta" : "retro-incorrecta") : "retro-vacia"}" role="status" aria-live="polite" aria-atomic="true">
            ${obtenerFeedbackD4(estado.d.d4)}
          </div>
        </div>
      `
    },

    // 17: Comprobar es preparar la enseñanza
    {
      sobre: "Apartado 5. ¿Qué cambia cuando usamos IA para enseñar?",
      titulo: "Comprobar la información es parte de preparar la enseñanza",
      render: () => `
        <p class="sobretitulo">Apartado 5. ¿Qué cambia cuando usamos IA para enseñar?</p>
        <h2 class="titulo-pantalla">Comprobar la información es parte de preparar la enseñanza</h2>
        ${ilustracion("p18-mediacion-v1.webp","La docente guía una conversación con tres niños y niñas alrededor de un libro ilustrado de animales.","Situación de enseñanza ilustrada; el libro no representa una edición real.")}
        <p>Antes de compartir una respuesta generada con niños y niñas, la pregunta decisiva es: <strong>¿qué aprenderán con ella y en qué condiciones?</strong></p>
        <p>Un material puede tener fechas exactas y fuentes impecables, y aun así no servir para tu curso: porque es muy difícil de leer, porque supone cosas ajenas a la realidad de las familias o porque la actividad no permite trabajar el objetivo de aprendizaje.</p>

        <details class="apoyo-opcional">
          <summary>Consultar las orientaciones de UNESCO y Mineduc</summary>
          <div class="apoyo-contenido">
        <div class="grilla-tres">
          <div class="tarjeta-concepto">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.25rem;">
              <strong>UNESCO</strong>
              <span style="display: inline-flex; gap: 0.3rem; flex-wrap: wrap;">${cita("ref-e13", "Miao y Holmes (2024)")}${cita("ref-e15", "Miao y Cukurova (2024)")}</span>
            </div>
            <p>Sitúa la IA en educación desde una mirada centrada en las personas, que protege la autonomía docente, la inclusión y el juicio ético.</p>
          </div>
          <div class="tarjeta-concepto">
            <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.4rem; margin-bottom: 0.25rem;">
              <strong>Mineduc Chile</strong>
              ${cita("ref-e14", "PotencIA el aprendizaje (2025)")}
            </div>
            <p>Propone preguntas para planificar, diseñar actividades y evaluar con IA generativa, con una mirada ética y crítica.</p>
          </div>
        </div>
          </div>
        </details>
      `
    },

    // 18: Cuatro preguntas y cuatro decisiones
    {
      sobre: "Apartado 5. ¿Qué cambia cuando usamos IA para enseñar?",
      titulo: "Cuatro aspectos que debes revisar",
      render: () => `
        <p class="sobretitulo">Apartado 5. ¿Qué cambia cuando usamos IA para enseñar?</p>
        <h2 class="titulo-pantalla">Cuatro aspectos que debes revisar</h2>

        <div class="tarjeta-concepto">
          <ol style="padding-left: 1.25rem; display: flex; flex-direction: column; gap: 0.6rem;">
            <li><strong>Exactitud y respaldo:</strong> ¿Qué datos y explicaciones son centrales? ¿La fuente habla del mismo hecho, momento y grupo de personas?</li>
            <li><strong>Pertinencia didáctica:</strong> ¿Se alinea con las Bases Curriculares y la edad del curso? ¿Explica los conceptos antes de pedir aplicarlos?</li>
            <li><strong>Contexto y representación:</strong> ¿Qué vivencias presenta como normales? ¿Respeta la diversidad del curso y evita estereotipos?</li>
            <li><strong>Condiciones de uso:</strong> ¿El material está realmente disponible? ¿Exige cuentas pagadas o expone datos privados?</li>
          </ol>
        </div>

        <p><strong>Del dato al material:</strong> respaldada, contradicha y pendiente describen qué pudiste comprobar de una afirmación. Ahora decide qué hacer con el material completo, considerando también si sirve para enseñar a tu curso:</p>

        <div class="grilla-tres" style="margin-top: 0.5rem; grid-template-columns: repeat(2, minmax(0, 1fr));">
        <div class="tarjeta-concepto" style="border-top: 3px solid var(--success);"><strong>Usar</strong><p>Lo central está respaldado y sirve para enseñar lo que buscas.</p></div>
          <div class="tarjeta-concepto" style="border-top: 3px solid var(--accent);"><strong>Adaptar</strong><p>Hay errores o vacíos que puedes corregir ajustando la propuesta.</p></div>
          <div class="tarjeta-concepto" style="border-top: 3px solid var(--warning);"><strong>Dejar pendiente</strong><p>Falta confirmar algo importante; apartas ese dato sin descartar la idea general.</p></div>
          <div class="tarjeta-concepto" style="border-top: 3px solid var(--error);"><strong>Descartar</strong><p>El contenido tiene fallas de fondo o no aporta al aprendizaje.</p></div>
        </div>

        <div class="tarjeta-expediente">
          <p class="expediente-cabecera">Una forma de justificar tu decisión:</p>
          <blockquote style="font-style: normal; font-weight: 500;">
            "Decido <strong>[usar / adaptar / dejar pendiente / descartar]</strong> porque la fuente <strong>[...]</strong> sostiene <strong>[...]</strong>; todavía no puedo afirmar <strong>[...]</strong>; antes de usarlo con este curso de básica debo <strong>[...]</strong>".
          </blockquote>
        </div>

        <p><strong>Pedirle a la IA que no invente no reemplaza comprobar:</strong> escribir <em>"actúa como experto y no inventes respuestas"</em> puede cambiar el tono de la respuesta, pero no comprueba ningún dato.</p>
      `
    },

    // 19: Desafío 5
    {
      sobre: "Apartado 5. Desafío",
      titulo: "Desafío 5: El libro sí existe. ¿La clase está lista?",
      render: () => `
        <p class="sobretitulo">Apartado 5. Desafío</p>
        <h2 class="titulo-pantalla">Desafío 5. El libro sí existe. ¿La clase está lista?</h2>

        <div class="desafio-contenedor">
          <div class="tarjeta-expediente" style="margin-bottom: 0.5rem;">
            <p class="expediente-cabecera">Caso simulado</p>
            <p>Ahora analiza otro caso de Ciencias Naturales para primero básico, con un libro distinto al del inicio. Una docente comprobó en el catálogo de su editorial que el libro recomendado <strong>sí existe</strong> y está disponible en español.</p>
            <p>Pero la actividad generada por la IA solo dice: <em>"Pida a los niños que lean el libro en silencio y respondan si los animales se parecen"</em>. No propone preguntas para guiar la conversación, no considera que en 1° básico muchos aún no leen de forma convencional y no orienta la observación de las ilustraciones.</p>
          </div>

          <p class="consigna-desafio">¿Qué decides?</p>

          <div class="grupo-opciones" role="radiogroup" aria-label="Opciones del Desafío 5">
            <label class="opcion-label">
              <input type="radio" name="desafio-5" value="a" class="opcion-input" ${estado.d.d5 === "a" ? "checked" : ""}>
              <span class="opcion-texto"><strong>A.</strong> Revisar el recurso y diseñar preguntas y apoyos visuales acordes al nivel lector real del curso.</span>
            </label>
            <label class="opcion-label">
              <input type="radio" name="desafio-5" value="b" class="opcion-input" ${estado.d.d5 === "b" ? "checked" : ""}>
              <span class="opcion-texto"><strong>B.</strong> Hacer la actividad tal como vino, porque el libro ya quedó confirmado en el catálogo de la editorial.</span>
            </label>
            <label class="opcion-label">
              <input type="radio" name="desafio-5" value="c" class="opcion-input" ${estado.d.d5 === "c" ? "checked" : ""}>
              <span class="opcion-texto"><strong>C.</strong> Descartar el libro y la clase completa, porque la propuesta vino de una IA y no es confiable.</span>
            </label>
          </div>

          <div style="display: flex; gap: 0.75rem;">
            <button type="button" class="btn btn-primario" id="btn-comprobar-d5" ${estado.d.d5 ? "" : "disabled"}>
              Comprobar respuesta
            </button>
          </div>

          <div id="retro-d5" class="retroalimentacion-caja ${estado.c.d5 ? (estado.d.d5 === "a" ? "retro-correcta" : "retro-incorrecta") : "retro-vacia"}" role="status" aria-live="polite" aria-atomic="true">
            ${obtenerFeedbackD5(estado.d.d5)}
          </div>
        </div>
      `
    },

    // 20: Cierre
    {
      sobre: "Cierre de la experiencia",
      titulo: "Una respuesta útil necesita una decisión informada",
      render: () => `
        <p class="sobretitulo">Cierre de la experiencia</p>
        <h2 class="titulo-pantalla">Una respuesta útil necesita una decisión informada</h2>
        ${ilustracion("p22-cierre-v1.webp","La docente clasifica fragmentos de una respuesta en cuatro bandejas separadas.","Metáfora de las decisiones que debes justificar: usar, adaptar, dejar pendiente o descartar.")}

        <div class="tarjeta-expediente">
          <p>Volvamos a la pregunta inicial: ¿por qué la IA inventa respuestas?</p>
          <p>Un modelo de lenguaje genera respuestas convincentes porque aprendió cómo suele combinarse el idioma y predice continuaciones coherentes según el contexto. Ese proceso suele incluir información verdadera, pero no comprueba cada dato. Por eso, ante cualquier recurso generado, los docentes:</p>
          <ul style="padding-left: 1.25rem;">
            <li><strong>Desarmamos</strong> la respuesta en partes que se pueden comprobar.</li>
            <li><strong>Salimos</strong> del chat a buscar fuentes independientes.</li>
            <li><strong>Decidimos</strong> qué usar, qué adaptar, qué dejar pendiente y qué descartar antes de llevarlo a la sala.</li>
          </ul>
        </div>

        <div class="desafio-contenedor" style="margin-top: 1rem;">
          <p class="consigna-desafio">Revisa qué puedes explicar con tus palabras. Si algún punto todavía te cuesta, vuelve a esa parte del recorrido antes de cerrar.</p>
          <div class="grupo-opciones">
            <label class="opcion-label">
              <input type="checkbox" class="opcion-input chk-ac" data-idx="0" ${estado.ac[0] ? "checked" : ""}>
              <span class="opcion-texto"><strong>1. Explico el mecanismo:</strong> Puedo explicar cómo se generan los textos por predicción de tokens, sin atribuirle a la IA intenciones como "mentir".</span>
            </label>
            <label class="opcion-label">
              <input type="checkbox" class="opcion-input chk-ac" data-idx="1" ${estado.ac[1] ? "checked" : ""}>
              <span class="opcion-texto"><strong>2. Distingo los estados de un dato:</strong> Reconozco la diferencia entre un dato contradicho por una fuente y uno que sigue pendiente porque no encontré fuentes.</span>
            </label>
            <label class="opcion-label">
              <input type="checkbox" class="opcion-input chk-ac" data-idx="2" ${estado.ac[2] ? "checked" : ""}>
              <span class="opcion-texto"><strong>3. Aplico lectura lateral:</strong> Sé salir del chat, encontrar el pasaje concreto en una fuente y revisar si dice lo mismo.</span>
            </label>
            <label class="opcion-label">
              <input type="checkbox" class="opcion-input chk-ac" data-idx="3" ${estado.ac[3] ? "checked" : ""}>
              <span class="opcion-texto"><strong>4. Justifico mi decisión:</strong> Puedo explicar por qué adapto o descarto un material para Educación Básica, considerando si es correcto, si sirve para el nivel y el contexto del curso.</span>
            </label>
          </div>
        </div>

        <div style="margin-top: 1.25rem; display: flex; flex-wrap: wrap; gap: 0.75rem;">
          <button type="button" class="btn btn-primario" id="btn-finalizar-objeto">
            ${VISTA ? "Terminar vista previa" : "Finalizar y guardar avance"}
          </button>
          <p id="mensaje-cierre" role="status" aria-live="polite"></p>
          <button type="button" class="btn btn-secundario" id="btn-ver-referencias-cierre">
            Ver todas las fuentes
          </button>
        </div>
      `
    }
  ];

  // Retroalimentación por desafío
  function obtenerFeedbackD1(opcion) {
    if (opcion === "a") return "<strong>Todavía no.</strong> Reconocer a la autora no confirma una obra específica. Los modelos combinan con frecuencia autores reales con títulos inventados que suenan creíbles. Hay que comprobar la combinación exacta de título, autora y publicación.";
    if (opcion === "b") return "<strong>Exacto, es la conclusión mejor respaldada.</strong> Reconocer a la autora no valida la obra, pero una primera búsqueda tampoco demuestra que no exista. Dejas el dato pendiente mientras consultas catálogos de editoriales o bibliotecas y pruebas variantes del título.";
    if (opcion === "c") return "<strong>Todavía no.</strong> Una sola búsqueda sin resultados no alcanza para concluir. Puede haber diferencias de traducción, de catalogación o de escritura. \"No lo he confirmado\" no es lo mismo que \"he demostrado que no existe\".";
    return "";
  }

  function obtenerFeedbackD2(opcion) {
    if (opcion === "a") return "<strong>Exacto, es la revisión indispensable.</strong> El enlace es real y la fuente es confiable, pero el modelo cambió la fecha al redactar. Lo que cuenta es si la frase coincide con lo que dice la ficha, no que haya un enlace.";
    if (opcion === "b") return "<strong>Todavía no.</strong> Que el enlace abra solo demuestra que la página existe. Si no lees el pasaje, darás por cierto un dato que la propia fuente contradice.";
    if (opcion === "c") return "<strong>Todavía no.</strong> Una redacción clara ayuda a leer, pero no resuelve que el dato no coincida con la fuente.";
    return "";
  }

  function obtenerFeedbackD3(opcion) {
    if (opcion === "a") return "<strong>Todavía no.</strong> Un tono amable no vuelve válida una generalización sin fundamento. La frase sigue diciendo que todas las familias son iguales.";
    if (opcion === "b") return "<strong>Todavía no.</strong> El problema de una frase no invalida el estudio del patrimonio local. Descartarlo todo impide el trabajo en vez de mejorarlo.";
    if (opcion === "c") return "<strong>Exacto, es la decisión adecuada.</strong> Corriges a quiénes se refiere la afirmación y abres la clase a varias miradas. Recuerda que un testimonio aporta una vivencia legítima, pero no representa por sí solo a toda la localidad.";
    return "";
  }

  function obtenerFeedbackD4(opcion) {
    if (opcion === "a") return "<strong>Todavía no.</strong> La ficha respalda que la feria se hace en primavera, pero no dice nada del año de inicio. Citar una fuente no prueba que la fuente diga todo lo que se le atribuye.";
    if (opcion === "b") return "<strong>Exacto, es la conclusión justificada.</strong> La fuente consultada no responde la pregunta histórica, así que el año queda pendiente. Para usarlo en clase, tendrías que consultar, por ejemplo, un registro municipal o el testimonio de quienes fundaron la feria.";
    if (opcion === "c") return "<strong>Todavía no.</strong> Que una fuente breve no mencione un dato no demuestra que sea falso; solo significa que esa fuente no trata ese tema. \"No demostrado\" no es lo mismo que \"falso\".";
    return "";
  }

  function obtenerFeedbackD5(opcion) {
    if (opcion === "a") return "<strong>Exacto, es la decisión correcta.</strong> Confirmar que el libro existe resuelve esa duda bibliográfica, pero no demuestra que sirva para tu curso. Preparar la actividad sigue siendo tu responsabilidad. Hay que ajustar preguntas y apoyos para que niñas y niños de 1° básico aprendan lo previsto.";
    if (opcion === "b") return "<strong>Todavía no.</strong> Que el libro exista no garantiza que la actividad sirva para primero básico. Comprobar la referencia no reemplaza el diseño de la clase.";
    if (opcion === "c") return "<strong>Todavía no.</strong> Que la propuesta venga de una IA no obliga a descartarlo todo. Comprueba si el libro sirve para tu objetivo y para el nivel del curso, y revisa qué preguntas y apoyos necesita la actividad.";
    return "";
  }


  // Renderizador de pantalla actual
  function renderizarPantalla(indice) {
    if (indice < 0) indice = 0;
    if (indice >= PANTALLAS.length) indice = PANTALLAS.length - 1;
    estado.paso = indice;

    // Actualizar contenedor
    const p = PANTALLAS[indice];
    contenedorPantallas.innerHTML = `
      <section class="pantalla" aria-labelledby="titulo-actual">
        ${p.render()}
      </section>
    `;

    // Actualizar barras y etiquetas
    const pasoHuman = indice + 1;
    if (barraProgreso) {
      barraProgreso.value = pasoHuman;
      barraProgreso.max = PANTALLAS.length;
    }
    if (txtProgreso) {
      txtProgreso.textContent = `Pantalla ${pasoHuman} de ${PANTALLAS.length}`;
    }
    if (indicadorPaso) {
      indicadorPaso.textContent = `${pasoHuman} / ${PANTALLAS.length}`;
    }

    // Botones de navegación
    if (btnAnterior) {
      btnAnterior.disabled = indice === 0;
    }
    if (btnSiguiente) {
      btnSiguiente.textContent = indice === PANTALLAS.length - 1 ? "Fin del recorrido" : "Siguiente";
      btnSiguiente.disabled = indice === PANTALLAS.length - 1;
    }

    // Actualizar navegación lateral
    if (listaBloques) {
      const links = listaBloques.querySelectorAll(".item-bloque");
      links.forEach(l => {
        const pantTarget = parseInt(l.getAttribute("data-pantalla"), 10);
        l.removeAttribute("aria-current");
        // Determinar qué bloque está activo
        if (
          (indice < 1 && pantTarget === 0) ||
          (indice >= 1 && indice < 4 && pantTarget === 1) ||
          (indice >= 4 && indice < 10 && pantTarget === 4) ||
          (indice >= 10 && indice < 13 && pantTarget === 10) ||
          (indice >= 13 && indice < 17 && pantTarget === 13) ||
          (indice >= 17 && indice < 20 && pantTarget === 17) ||
          (indice >= 20 && pantTarget === 20)
        ) {
          l.setAttribute("aria-current", "true");
        }
      });
    }

    // Conectar eventos específicos de la pantalla renderizada
    vincularEventosPantalla(indice);

    // Guardar estado
    if (tracker) {
      tracker.guardar(estado);
      actualizarEstadoGuardado();
    }

    // Foco accesible al contenido principal y scroll arriba
    const mainEl = document.getElementById("contenido-principal");
    if (mainEl) mainEl.focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function vincularEventosPantalla(indice) {
    // Portada
    const btnIniciar = document.getElementById("btn-iniciar");
    if (btnIniciar) {
      btnIniciar.addEventListener("click", () => renderizarPantalla(1));
    }

    // Pantalla 6: paso a paso de tokens
    const tokFrase = document.getElementById("tokens-frase");
    if (tokFrase) {
      const PASOS = [
        { frase: "La biblioteca del barrio fue inaugurada en", nuevo: "", barras: null,
          texto: "Paso 1. El modelo recibe el contexto: tu pedido y la frase que ya escribió." },
        { frase: "La biblioteca del barrio fue inaugurada en", nuevo: "", barras: { elegido: null },
          texto: "Paso 2. Estima qué fragmentos podrían continuar la frase y con qué probabilidad. Todos suenan bien; ninguno se comprobó." },
        { frase: "La biblioteca del barrio fue inaugurada en", nuevo: " 1990", barras: { elegido: "1990" },
          texto: "Paso 3. Elige uno. No siempre el más probable: aquí eligió 1990. Nada indica si es el año real." },
        { frase: "La biblioteca del barrio fue inaugurada en 1990", nuevo: ", gracias a", barras: null,
          texto: "Paso 4. El año elegido ya es parte del texto y condiciona lo que sigue. El ciclo se repite hasta terminar la respuesta." }
      ];
      const OPC = [["1982", 34], ["1990", 31], ["1975", 22], ["otra", 13]];
      let paso = 0;
      const barras = document.getElementById("tokens-barras");
      const txt = document.getElementById("tokens-paso-texto");
      const cont = document.getElementById("tokens-contador");
      const ant = document.getElementById("tokens-anterior");
      const sig = document.getElementById("tokens-siguiente");
      const pintar = () => {
        const p = PASOS[paso];
        tokFrase.innerHTML = p.frase + (p.nuevo ? '<span class="token-nuevo">' + p.nuevo + '</span>' : "") + " …";
        barras.innerHTML = p.barras ? OPC.map(([t, v]) =>
          '<li class="' + (p.barras.elegido === t ? "elegido" : "") + '"><span>' + t + '</span><span class="barra"><span style="width:' + v + '%"></span></span><span>' + v + ' %</span></li>').join("") : "";
        barras.hidden = !p.barras;
        txt.textContent = p.texto;
        cont.textContent = "Paso " + (paso + 1) + " de " + PASOS.length;
        ant.disabled = paso === 0;
        sig.disabled = paso === PASOS.length - 1;
      };
      ant.addEventListener("click", () => { if (paso > 0) { paso--; pintar(); } });
      sig.addEventListener("click", () => { if (paso < PASOS.length - 1) { paso++; pintar(); } });
      pintar();
    }

    // Desafío 1
    const btnCompD1 = document.getElementById("btn-comprobar-d1");
    if (btnCompD1) {
      const inputs = document.querySelectorAll("input[name='desafio-1']");
      inputs.forEach(r => {
        r.addEventListener("change", (e) => {
          estado.d.d1 = e.target.value;
          estado.c.d1 = false;
          const previo = document.getElementById("retro-d1");
          previo.className = "retroalimentacion-caja";
          previo.textContent = "Pulsa Comprobar respuesta para revisar tu nueva elección.";
          previo.style.display = "flex";
          btnCompD1.disabled = false;
          if (tracker) tracker.guardar(estado);
        });
      });
      btnCompD1.addEventListener("click", () => {
        estado.c.d1 = true;
        const box = document.getElementById("retro-d1");
        box.className = "retroalimentacion-caja " + (estado.d.d1 === "b" ? "retro-correcta" : "retro-incorrecta");
        box.innerHTML = obtenerFeedbackD1(estado.d.d1);
        box.style.display = "flex";
        const desenlace = document.getElementById("desenlace-d1");
        if (desenlace) desenlace.hidden = false;
        if (tracker) tracker.guardar(estado);
      });
    }

    // Desafío 2
    const btnCompD2 = document.getElementById("btn-comprobar-d2");
    if (btnCompD2) {
      const inputs = document.querySelectorAll("input[name='desafio-2']");
      inputs.forEach(r => {
        r.addEventListener("change", (e) => {
          estado.d.d2 = e.target.value;
          estado.c.d2 = false;
          const previo = document.getElementById("retro-d2");
          previo.className = "retroalimentacion-caja";
          previo.textContent = "Pulsa Comprobar respuesta para revisar tu nueva elección.";
          previo.style.display = "flex";
          btnCompD2.disabled = false;
          if (tracker) tracker.guardar(estado);
        });
      });
      btnCompD2.addEventListener("click", () => {
        estado.c.d2 = true;
        const box = document.getElementById("retro-d2");
        box.className = "retroalimentacion-caja " + (estado.d.d2 === "a" ? "retro-correcta" : "retro-incorrecta");
        box.innerHTML = obtenerFeedbackD2(estado.d.d2);
        box.style.display = "flex";
        if (tracker) tracker.guardar(estado);
      });
    }

    // Pantalla 10 (índice 9): Explícalo
    const txtExp = document.getElementById("txt-explicacion");
    const btnRev = document.getElementById("btn-revelar-criterio");
    if (txtExp) {
      txtExp.addEventListener("input", (e) => {
        estado.exp = e.target.value;
        if (tracker) tracker.guardar(estado);
      });
    }
    if (btnRev) {
      btnRev.addEventListener("click", () => {
        const box = document.getElementById("box-criterio-autocotejo");
        if (box) box.style.display = "flex";
      });
    }

    // Desafío 3
    const btnCompD3 = document.getElementById("btn-comprobar-d3");
    if (btnCompD3) {
      const inputs = document.querySelectorAll("input[name='desafio-3']");
      inputs.forEach(r => {
        r.addEventListener("change", (e) => {
          estado.d.d3 = e.target.value;
          estado.c.d3 = false;
          const previo = document.getElementById("retro-d3");
          previo.className = "retroalimentacion-caja";
          previo.textContent = "Pulsa Comprobar respuesta para revisar tu nueva elección.";
          previo.style.display = "flex";
          btnCompD3.disabled = false;
          if (tracker) tracker.guardar(estado);
        });
      });
      btnCompD3.addEventListener("click", () => {
        estado.c.d3 = true;
        const box = document.getElementById("retro-d3");
        box.className = "retroalimentacion-caja " + (estado.d.d3 === "c" ? "retro-correcta" : "retro-incorrecta");
        box.innerHTML = obtenerFeedbackD3(estado.d.d3);
        box.style.display = "flex";
        if (tracker) tracker.guardar(estado);
      });
    }

    // Desafío 4
    const btnCompD4 = document.getElementById("btn-comprobar-d4");
    if (btnCompD4) {
      const inputs = document.querySelectorAll("input[name='desafio-4']");
      inputs.forEach(r => {
        r.addEventListener("change", (e) => {
          estado.d.d4 = e.target.value;
          estado.c.d4 = false;
          const previo = document.getElementById("retro-d4");
          previo.className = "retroalimentacion-caja";
          previo.textContent = "Pulsa Comprobar respuesta para revisar tu nueva elección.";
          previo.style.display = "flex";
          btnCompD4.disabled = false;
          if (tracker) tracker.guardar(estado);
        });
      });
      btnCompD4.addEventListener("click", () => {
        estado.c.d4 = true;
        const box = document.getElementById("retro-d4");
        box.className = "retroalimentacion-caja " + (estado.d.d4 === "b" ? "retro-correcta" : "retro-incorrecta");
        box.innerHTML = obtenerFeedbackD4(estado.d.d4);
        box.style.display = "flex";
        if (tracker) tracker.guardar(estado);
      });
    }

    // Desafío 5
    const btnCompD5 = document.getElementById("btn-comprobar-d5");
    if (btnCompD5) {
      const inputs = document.querySelectorAll("input[name='desafio-5']");
      inputs.forEach(r => {
        r.addEventListener("change", (e) => {
          estado.d.d5 = e.target.value;
          estado.c.d5 = false;
          const previo = document.getElementById("retro-d5");
          previo.className = "retroalimentacion-caja";
          previo.textContent = "Pulsa Comprobar respuesta para revisar tu nueva elección.";
          previo.style.display = "flex";
          btnCompD5.disabled = false;
          if (tracker) tracker.guardar(estado);
        });
      });
      btnCompD5.addEventListener("click", () => {
        estado.c.d5 = true;
        const box = document.getElementById("retro-d5");
        box.className = "retroalimentacion-caja " + (estado.d.d5 === "a" ? "retro-correcta" : "retro-incorrecta");
        box.innerHTML = obtenerFeedbackD5(estado.d.d5);
        box.style.display = "flex";
        if (tracker) tracker.guardar(estado);
      });
    }

    // Cierre: Autocotejo
    const chks = document.querySelectorAll(".chk-ac");
    chks.forEach(c => {
      c.addEventListener("change", (e) => {
        const idx = parseInt(e.target.getAttribute("data-idx"), 10);
        estado.ac[idx] = e.target.checked;
        if (tracker) tracker.guardar(estado);
      });
    });

    const btnFin = document.getElementById("btn-finalizar-objeto");
    if (btnFin) {
      btnFin.addEventListener("click", () => {
        const mensaje = document.getElementById("mensaje-cierre");
        if (VISTA || !tracker) {
          mensaje.textContent = "Llegaste al final de la vista previa. No se guardó el avance.";
          btnFin.textContent = "Vista previa terminada";
          btnFin.disabled = true;
          return;
        }
        estado.t = true;
        const guardado = tracker.guardar(estado);
        const cerrado = guardado && tracker.cerrar(estado);
        actualizarEstadoGuardado();
        if (guardado && cerrado) {
          mensaje.textContent = tracker.modo() === "lms" ? "El aula confirmó el guardado y cierre de tu recorrido." : "Tu avance quedó guardado en este navegador.";
          btnFin.textContent = "Avance guardado";
          btnFin.disabled = true;
        } else {
          mensaje.textContent = "No se pudo confirmar el guardado y cierre. Conserva esta ventana abierta y vuelve a intentarlo.";
          btnFin.textContent = "Reintentar guardado y cierre";
        }
      });
    }

    const btnRefCierre = document.getElementById("btn-ver-referencias-cierre");
    if (btnRefCierre && modalReferencias) {
      btnRefCierre.addEventListener("click", () => {
        modalReferencias.hidden = false;
        if (btnReferencias) btnReferencias.setAttribute("aria-expanded", "true");
        if (btnCerrarModal) btnCerrarModal.focus();
      });
    }
  }

  // Navegación general
  if (btnAnterior) {
    btnAnterior.addEventListener("click", () => {
      if (estado.paso > 0) renderizarPantalla(estado.paso - 1);
    });
  }

  if (btnSiguiente) {
    btnSiguiente.addEventListener("click", () => {
      if (estado.paso < PANTALLAS.length - 1) {
        renderizarPantalla(estado.paso + 1);
      }
    });
  }

  // Enlaces de navegación lateral
  if (listaBloques) {
    listaBloques.addEventListener("click", (e) => {
      const link = e.target.closest(".item-bloque");
      if (link) {
        e.preventDefault();
        const pant = parseInt(link.getAttribute("data-pantalla"), 10);
        renderizarPantalla(pant);
      }
    });
  }

  // Handler global delegado para botones de cita inline (.btn-cita-inline)
  // Abre el modal, hace scroll al ítem citado y lo destaca con animación
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".btn-cita-inline");
    if (!btn || !modalReferencias) return;

    const refId = btn.getAttribute("data-ref");
    if (!refId) return;

    // Abrir modal
    modalReferencias.hidden = false;
    if (btnReferencias) btnReferencias.setAttribute("aria-expanded", "true");

    // Buscar la referencia y destacarla
    requestAnimationFrame(() => {
      const item = document.getElementById(refId);
      if (item) {
        // Quitar destaque previo
        const prevDestacado = modalReferencias.querySelector(".item-referencia.destacada");
        if (prevDestacado) prevDestacado.classList.remove("destacada");

        // Scroll suave dentro del modal-cuerpo
        const cuerpo = document.getElementById("modal-cuerpo-referencias");
        if (cuerpo) {
          const offsetTop = item.offsetTop - cuerpo.offsetTop;
          cuerpo.scrollTo({ top: offsetTop - 12, behavior: "smooth" });
        }

        // Aplicar destaque con animación
        item.classList.add("destacada");
        item.focus({ preventScroll: true });

        // Retirar destaque después de 2.5s
        setTimeout(() => {
          item.classList.remove("destacada");
        }, 2500);
      }
    });
  });

  // Modal de Referencias
  if (btnReferencias && modalReferencias && btnCerrarModal) {
    btnReferencias.addEventListener("click", () => {
      modalReferencias.hidden = false;
      btnReferencias.setAttribute("aria-expanded", "true");
      btnCerrarModal.focus();
    });

    btnCerrarModal.addEventListener("click", () => {
      modalReferencias.hidden = true;
      btnReferencias.setAttribute("aria-expanded", "false");
      btnReferencias.focus();
    });

    modalReferencias.addEventListener("click", (e) => {
      if (e.target === modalReferencias) {
        modalReferencias.hidden = true;
        btnReferencias.setAttribute("aria-expanded", "false");
        btnReferencias.focus();
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modalReferencias.hidden) {
        modalReferencias.hidden = true;
        btnReferencias.setAttribute("aria-expanded", "false");
        btnReferencias.focus();
      }
    });
  }

  // Guardar suspensión y cerrar la sesión al salir antes del final.
  window.addEventListener("pagehide", (evento) => {
    if (!tracker) return;
    if (evento.persisted) tracker.guardar(estado);
    else tracker.cerrar(estado);
  });

  // Inicialización
  actualizarEstadoGuardado();
  renderizarPantalla(VISTA && parametros.get("p") ? parseInt(parametros.get("p"), 10) : (estado.paso || 0));
});
