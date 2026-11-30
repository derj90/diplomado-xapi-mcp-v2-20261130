# 01 · Diagnóstico del proyecto

**Cuándo:** al empezar, si ya tienes algo hecho o no sabes en qué estado está.

## Inputs que debes entregar al agente

- Ruta de la carpeta o archivo y, si existe, URL del repositorio **y** URL del sitio publicado.
- Si hay empaquetado SCORM, el ZIP y en qué plataforma se usa.
- Si existe backend o LRS previo, dónde está y quién lo administra.
- Permiso o autoría del material.

## Prompt

```text
Haz un diagnóstico de solo lectura de mi proyecto educativo. No modifiques, no publiques y no instales nada todavía.

1. Inventario: archivos principales, punto de entrada, assets, dependencias, build y ruta real de publicación. Si algo no puedes verlo, dilo; no supongas.
2. Recorrido pedagógico: ¿explica el contenido antes de pedir aplicación? ¿Hay feedback que explique el criterio y permita reintentar? ¿Hay cierre? Clasifícalo como objeto completo, actividad o demo técnica, y justifica.
3. Registro: ¿existe algún envío de eventos? ¿A dónde va? ¿Qué identifica a la persona y al intento? ¿Se expone algún dato personal?
4. Clasifica mi situación en una ruta: A crear desde cero, B HTML/Pages existente, C SCORM/material empaquetado, D backend/LRS existente, E integrado con fallas.
5. Enumera las brechas para llegar a: nombre de práctica → acciones registradas → tablero de grupo e individuo → consulta MCP.

Entrega una tabla: componente | estado observado | evidencia (archivo o URL) | brecha | riesgo. Cierra con la ruta recomendada y las 3 decisiones que debo tomar yo. No propongas todavía un rediseño.
```

## Entregable esperado

Tabla de diagnóstico con evidencia verificable, clasificación A–E y decisiones pendientes del docente.

## Criterios de aceptación

- Cada afirmación tiene archivo, comando o URL que la respalda; lo no observado aparece como desconocido.
- No se modificó ningún archivo.
- No se afirma que algo «funciona» por existir el archivo.
- La ruta recomendada es una sola y está justificada.
