# 06 · Prueba integral

**Cuándo:** antes de entregar o de mostrar el trabajo a otras personas.

## Inputs que debes entregar al agente

- URLs de sitio, API, tablero y MCP.
- Los nombres de práctica usados en las pruebas.
- Qué debe considerarse terminado para ti.

## Prompt

```text
Ejecuta una prueba integral del flujo completo y documenta cada paso con evidencia real. No simules resultados.

Flujo a comprobar, en mi proyecto y no en el laboratorio compartido:
1. Entrada con nombre de práctica ficticio → recorrido con error, feedback y corrección → cierre.
2. Registro: los eventos llegan, se validan y persisten; recargar no los pierde; reenviar el mismo evento no duplica.
3. Tablero: resumen de grupo con denominadores; participantes por nombre de práctica; ficha individual del intento probado.
4. MCP: llamada real a las herramientas con cifras que coincidan con el tablero y la API.
5. Aislamiento: otro proyecto no cambió; no se expusieron datos personales ni credenciales.
6. Límites: anota los topes configurados y qué ocurre al alcanzarlos (mensaje claro, sin pérdida silenciosa).

Entrega una tabla: comprobación | cómo se probó | resultado observado | veredicto (verificado / falla / no probado). Cierra con las tres frases: «Comprobé… / No pude comprobar… / Siguiente acción y responsable». Si algo falla, no lo maquilles: indica la causa probable y el paso mínimo para repararlo.
```

## Entregable esperado

Tabla de comprobaciones con veredicto explícito y lista de lo no probado.

## Criterios de aceptación

- Cada fila tiene evidencia (comando, salida, captura, URL).
- Lo no probado está declarado, no omitido.
- Ninguna cifra se copió de un ejemplo anterior.
- El veredicto global es honesto, incluido «falla».
