# 07 · Resolución de problemas

**Cuándo:** algo no funciona y no sabes en qué capa está la falla.

## Inputs que debes entregar al agente

- Qué esperabas que pasara y qué pasó (texto del error, captura o consola).
- Desde dónde lo probaste: local, sitio publicado, tablero o asistente.
- Si el problema apareció después de un cambio, cuál fue.

## Prompt

```text
Diagnostica y repara la primera capa que falla. No reemplaces todo el sistema ni rehagas el objeto.

Ordena la revisión en este orden y detente en la primera que falle:
1. Recurso: ¿el HTML abre y la decisión ocurre? (revisar consola)
2. Envío: ¿hay petición al endpoint? ¿CORS, origen exacto, método OPTIONS?
3. Validación: ¿el servidor acepta el payload? ¿Proyecto, opción, secuencia y tamaño correctos?
4. Persistencia: ¿el evento quedó en el almacenamiento? ¿Sobrevive a recarga o reinicio?
5. Lectura: ¿la API y el tablero muestran la cifra correcta con denominador?
6. MCP: ¿el endpoint responde, las herramientas existen y devuelven la misma cifra?
7. Asistente: ¿hubo llamada real visible o solo una respuesta narrada?

Para cada capa: qué comprobaste, con qué comando o herramienta, y el resultado. Repara solo la capa rota con el cambio mínimo, y vuelve a probar el flujo completo. Si la reparación requiere permisos, credenciales o despliegue, detente y dime exactamente qué necesitas.

No declares «arreglado» sin volver a ejecutar la prueba que fallaba. Si el problema no se reproduce, dilo y entrega la evidencia recogida.
```

## Entregable esperado

Capa identificada, cambio mínimo aplicado y prueba de que el flujo completo vuelve a funcionar.

## Criterios de aceptación

- Se identificó una capa concreta, no «algo de la conexión».
- El cambio fue mínimo y no reintrodujo datos ni credenciales.
- La prueba original se repitió con resultado visible.
- Si no se pudo reparar, queda claro qué falta y quién debe hacerlo.
