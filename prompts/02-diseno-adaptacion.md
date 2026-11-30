# 02 · Diseño y adaptación del objeto

**Cuándo:** ya sabes tu ruta (A–E) y toca decidir el objeto y qué se va a registrar.

## Inputs que debes entregar al agente

- Contenido propio o material autorizado (texto, HTML, imágenes, ZIP).
- Público, propósito y duración de la experiencia.
- Criterio experto: qué respuesta es correcta y por qué (si hay preguntas).
- Decisión sobre qué se registra y qué no.

## Prompt

```text
Diseña (o adapta) el objeto educativo y su matriz de registro. No escribas todavía el código de producción.

1. Si ya tengo material, consérvalo: mismo tema, contenido, diseño, assets y navegación. Cambia solo lo indispensable y explica cada cambio.
2. Propón objetivo observable + evidencia + cierre. Enseñanza antes de aplicación: el concepto se explica con una interacción pertinente antes de pedir que se aplique.
3. Propón la secuencia de pantallas o momentos con su propósito, y dónde hay decisión real del estudiante (no clics decorativos).
4. Matriz: acción del estudiante | verbo xAPI | objeto | resultado | decisión docente que habilita. Máximo una fila por acción significativa.
5. Di explícitamente qué NO se registrará (datos personales, texto libre, puntaje del navegador, clics sin valor) y por qué.
6. Revisa accesibilidad mínima: teclado, foco, etiquetas, texto además de color, 320 px, movimiento reducido.
7. Señala qué revisión del contenido queda a mi cargo y no puede resolver el agente.

Entrega la propuesta en una página, con la matriz en tabla. Si no hay cambios de contenido que consultarme, sigue con la implementación en una copia local y muéstrame el resultado; solo detente si hay que gastar o algo irreversible.
```

## Entregable esperado

Objetivo, secuencia, matriz acción→verbo→objeto→resultado→decisión, lista de exclusiones y accesibilidad mínima.

## Criterios de aceptación

- No se inventó contenido, tema ni preguntas que no existían ni fueron autorizadas.
- Cada acción registrada habilita una decisión docente concreta; no hay eventos decorativos.
- La matriz cabe en una tabla legible y no incluye datos personales.
- Está claro qué revisión del contenido queda en manos de una persona.
