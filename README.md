# Laboratorio docente · Convivencia + xAPI + MCP

Ejemplo nuevo y aislado del Diplomado IA y Tecnologías Digitales. Solo códigos y registros ficticios. Fuente del caso de práctica del curso, conservada sin reconstruir su contenido; adaptador e identificación agregados. No contiene código de repositorios privados ni secretos.

## Componentes
- `docs/`: recurso estático para GitHub Pages, con identificación ficticia antes de Comenzar.
- `backend/`: Worker independiente, receptor POST de eventos, DO SQLite persistente, tablero y MCP agregado read-only.

Estado al crear este repositorio: fuente preparada y probada localmente; publicación HTTPS y prueba cruzada en proceso. No declarar circuito remoto validado hasta registrar URLs y pruebas.

Autoidentificación no autentica. Actor estable distinto del UUID de intento. Sin nombres, RUT, correos ni texto libre. Un almacén con estructura xAPI 1.0.3 no es un LRS conforme. La consulta individual de estudiantes no está implementada.

## Réplica
Conservar TU objeto y hosting cuando existan. Verificar cuenta propia autorizada, origen Pages exacto y nombre Worker único. `cd backend && npm ci && npm run check`; no publicar encima de otro Worker. Workers Free admite SQLite DO con cuotas; no requiere una cuenta institucional Paid. MCP no necesita pagar una API IA para consultar estos agregados.
