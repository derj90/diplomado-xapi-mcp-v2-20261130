# 03 · Registro xAPI

**Cuándo:** el objeto está decidido y hay que guardar las acciones de práctica.

## Inputs que debes entregar al agente

- La matriz de acciones aprobada.
- Nombre de tu proyecto (namespace) y nombre único de Worker.
- Si conservas un sitio existente, su origen exacto (`https://usuario.github.io`, sin ruta).

## Prompt

```text
Integra el registro de acciones con estructura xAPI 1.0.3 en MI proyecto. Aclara en todo momento que es un subconjunto: no es un LRS conforme.

1. Identifica los puntos reales de decisión del objeto y engancha el adaptador ahí, no en cada render ni en cada clic.
2. Contrato mínimo por evento: id único, proyecto, actor derivado internamente del alias de práctica (el alias no se transmite), sesión de intento distinta, paso, y opcionalmente ítem, respuesta y duración medida. Nada de puntaje calculado en el cliente.
3. El servidor valida campos, proyecto, opciones y secuencia; puntúa con su propia clave; guarda el evento de forma inmutable. Reenvío del mismo id no duplica; un reintento real genera id nuevo y conserva la sesión.
4. Persistencia durable (Durable Object con SQLite), no memoria ni archivo temporal. Cola local acotada con reintento manual cuando no hay red; el estado dice «pendiente», no «guardado».
5. CORS restringido al origen exacto de mi sitio; nada de tokens en el HTML.
6. Prueba local: dos nombres de práctica, tres intentos, un error con corrección, recarga y reenvío. Muestra la evidencia.

Entrega: archivos modificados, contrato implementado, comandos de prueba y salida real. Dime qué no probaste.
```

## Entregable esperado

Adaptador y receptor funcionando en local, contrato de eventos documentado, pruebas ejecutadas con salida real.

## Criterios de aceptación

- Los eventos se guardan en almacenamiento persistente y sobreviven a un reinicio.
- Reenviar el mismo evento no duplica; corregir crea uno nuevo.
- No viaja ningún nombre real, alias, RUT, correo, texto libre ni puntaje del cliente.
- El origen autorizado es exacto y no se abrió a comodines.
- Las pruebas se muestran con comandos y salida, no se describen de memoria.
