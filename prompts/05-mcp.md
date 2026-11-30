# 05 · MCP educativo

**Cuándo:** el tablero funciona y quieres consultar los mismos datos desde tu asistente.

## Inputs que debes entregar al agente

- URL del Worker propio y namespace del proyecto.
- Nombre del asistente que usarás y si admite conectores MCP remotos.
- Confirmación de que solo hay datos ficticios.

## Prompt

```text
Expón un MCP remoto de solo lectura sobre la MISMA base que recibe los eventos. No crees datos de ejemplo para que la IA parezca funcionar.

1. Endpoint `/mcp` por HTTPS (transporte Streamable HTTP). No es la URL del HTML ni del repositorio.
2. Herramientas: get_activity_summary (inicios, respuestas, cierres, finalización y promedio final con denominadores), get_event_breakdown (conteos por verbo y por acción/contenido) y, si el objeto lo justifica, get_question_statistics (alternativas, primer acierto, reintentos y correcciones).
3. Todas agregadas: sin identificadores, sin historiales por persona, sin argumentos de actor, sin escritura, sin SQL libre, sin exportación individual y sin borrado.
4. Salidas estructuradas y texto JSON equivalente, con proyecto, fecha, origen y aviso de datos sintéticos.
5. Verificación en dos niveles: (a) cliente MCP o Inspector mostrando listado y llamadas reales con su salida; (b) contraste de las cifras con el tablero y la API.
6. Si no puedes conectar mi asistente, entrega el paso exacto y dime que queda pendiente; no inventes menús ni declares conectado lo que no viste.

Entrega endpoint, nombres de herramientas, salida real de al menos dos llamadas y tabla comparativa tablero/API/MCP.
```

## Entregable esperado

MCP remoto de lectura verificado con llamadas reales y cifras coincidentes con el tablero.

## Criterios de aceptación

- Las herramientas responden por HTTPS y devuelven datos de la base real.
- No existe ninguna herramienta que escriba, borre o devuelva personas concretas.
- La comparación de cifras está hecha, no supuesta.
- La diferencia entre «verificado con Inspector» y «conectado en una conversación de IA» queda explícita.
