# 04 · Tablero docente

**Cuándo:** ya hay eventos guardados y necesitas leerlos sin depender de la consola.

## Inputs que debes entregar al agente

- Namespace del proyecto y nombre del objeto.
- Qué decisiones docentes quieres tomar (por ejemplo: quién no termina, dónde se concentra el error).
- Si el tablero será público: confirmación de que solo contiene datos ficticios.

## Prompt

```text
Construye un tablero docente único sobre la misma base de eventos. No crees tablas ni datos paralelos.

1. Tres vistas: Resumen (inicios, respuestas, cierres, finalización y promedio final con denominadores), Participantes por nombre de práctica (lista con intentos y estado) y Ficha individual (detalle de un nombre de práctica: intentos, respuestas, errores, reintentos y corrección).
2. Lenguaje claro para docentes: sin jerga xAPI en la interfaz, sin porcentajes sin denominador, sin calificar aprendizaje. «Intento», no «estudiante».
3. Vista pública: si el tablero queda abierto, no muestre identificadores internos y explique que los datos son ficticios. Si más adelante se usan datos de personas reales, ofrece una protección docente simple (acceso restringido) y explícala en una frase; no inventes un login ni bloquees la prueba con nombres de práctica.
4. Accesible y legible: contraste, tablas con encabezados, funcionamiento en 320 px, sin depender solo del color.
5. Prueba: con dos nombres de práctica y tres intentos, muestra el resumen y ambas fichas; verifica que las cifras coincidan con la API.

Entrega rutas, captura o texto de la vista y la consulta con la que se obtuvieron los datos. Declara lo que no pudiste probar.
```

## Entregable esperado

Tablero con tres vistas funcionales, cifras coincidentes con la API y evidencia de lectura individual.

## Criterios de aceptación

- Las cifras del tablero y de la API coinciden exactamente, con denominadores visibles.
- No hay identificadores internos ni datos personales expuestos.
- Se puede pasar de grupo a individuo sin adivinar.
- No se afirma autenticación ni privacidad que no existan, y queda dicho que los datos de la prueba son de práctica.
