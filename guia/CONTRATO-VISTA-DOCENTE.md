# Contrato de vista docente por participante

**Estado: diseño, no implementado.** Este documento fija qué haría falta para pasar de un tablero
agregado a una vista de acompañamiento individual sin exponer datos de práctica en abierto.
La demo pública (`/resultados`) entrega solo agregados. La página `/demo-participantes.html`
muestra la interfaz con un conjunto ficticio y aislado. Ninguna de las dos contiene registros
individuales reales, alias ni identificadores persistentes.

## 1. Principio

Un agregado responde «cómo va el grupo». Un acompañamiento responde «qué evidencia tengo de esta
persona». Son vistas distintas, con permisos distintos y con datos distintos:

| Vista | Dato | Acceso | Estado |
|---|---|---|---|
| Tablero de grupo | Agregados por proyecto (sin actor, sin sesión) | Público | Implementado |
| MCP público | Los mismos tres agregados | Lectura sin escritura | Implementado |
| Vista por participante | Intentos por seudónimo, respuestas, reintentos, pantallas y ayudas | Docente autenticado y autorizado en su curso | **No implementado** |

## 2. Condiciones no negociables

1. **Autenticación** con un proveedor de identidad del curso o de la plataforma donde se publique. Sin cuentas compartidas ni contraseñas locales. Esto es una extensión fuera del ejercicio de práctica.
   En Cloudflare, una Access Application sobre `/docente/*` con JWT verificada en el Worker.
2. **Autorización por objeto y cohorte.** El permiso no es «es docente» sino «es docente de este
   grupo en este proyecto». Se resuelve en servidor contra una tabla de asignaciones, no con un
   parámetro de la URL.
3. **Servidor como única puerta.** La tabla por participante se sirve desde el Worker con la sesión
   validada. Nunca HTML estático, nunca un JSON público, nunca un token en la URL.
4. **Seudónimos.** El alias que escribe la persona no se publica ni se devuelve al docente. Se usa un
   seudónimo estable por cohorte (`P-01`, `P-02`…), calculado en servidor con una clave del proyecto
   y ordenado por primera aparición. Si el curso declara y autoriza identidad verificada, puede
   mostrarse el nombre real al docente asignado; esa decisión no se toma por defecto.
5. **Alcance mínimo.** El servidor devuelve solo campos necesarios para acompañar: seudónimo,
   intentos, marcas de tiempo, respuestas cerradas, aciertos, reintentos, pantallas y ayudas.
   No hay texto libre, ni datos de contacto, ni el identificador interno del actor.
6. **Auditoría y caducidad.** Cada consulta individual registra quién, cuándo, qué cohorte y con
   qué fin declarado. Retención definida por cohorte y borrado al cerrarla.

## 3. Contrato de datos (propuesto)

### `GET /docente/api/cohorte?project=<id>`

Requiere sesión válida y asignación vigente sobre `project`. Devuelve agregados del grupo y la lista
de seudónimos, sin historiales:

```json
{
  "project": "integridad-ia-v2",
  "cohorte": "2026-S2-A",
  "generado_en": "2026-11-30T19:20:00Z",
  "grupo": { "participantes": 12, "intentos": 14, "con_cierre": 9, "tasa_finalizacion": 64.3,
             "acierto_primer_intento": 63.2, "primer_intento_n": 87,
             "puntaje_final_medio": 88.1, "puntaje_n": 9 },
  "participantes": [
    { "seudonimo": "P-04", "intentos": 2, "estado": "con_cierre",
      "primer_inicio": "2026-11-24T15:01:00Z", "ultimo_registro": "2026-11-30T18:49:00Z",
      "avance_ultimo_intento": 1.0, "puntaje_ultimo_intento": 100 }
  ]
}
```

### `GET /docente/api/participante?project=<id>&seudonimo=<P-NN>`

Devuelve los intentos de ese seudónimo **dentro de la cohorte autorizada**. El servidor traduce el
seudónimo a la lista de identificadores internos de esa cohorte y no acepta identificadores del
cliente:

```json
{
  "seudonimo": "P-04",
  "intentos": [
    { "n": 1, "inicio": "...", "fin": null, "completo": false,
      "respuestas": [ { "pregunta": "frontera", "tipo": "evaluable", "valor": "b",
                        "reintentos": ["a"], "acierto_primero": false, "acierto_final": true,
                        "hora": "..." } ],
      "pantallas": [ { "id": "criterio-frontera", "hora": "..." } ],
      "ayudas": [ { "id": "feedback-frontera", "hora": "..." } ] }
  ],
  "comparacion": { "mejoro": 3, "empeoro": 0, "sin_cambio": 6, "no_comparable": 0 }
}
```

Reglas del contrato:

- `404` si el seudónimo no pertenece a la cohorte autorizada; no distinguir «no existe» de «no autorizado».
- `403` sin sesión o sin asignación; `401` con sesión inválida.
- Paginación explícita si la cohorte supera 200 participantes.
- Ninguna respuesta incluye `actor`, `session`, alias, correo ni texto libre.
- La comparación primer/último intento se calcula en servidor y declara cuántas preguntas son
  comparables; con un solo intento se devuelve `no_comparable`.

## 4. Consulta de referencia (SQLite del Durable Object)

```sql
-- Intentos de un seudónimo autorizado dentro de la cohorte
SELECT session, MIN(at) AS inicio, MAX(at) AS ultimo,
       SUM(step = 'completed') AS cerrado
FROM events
WHERE project = ? AND actor IN (SELECT actor FROM cohorte_actor WHERE cohorte = ? AND seudonimo = ?)
GROUP BY session
ORDER BY inicio;
```

```sql
-- Evidencia por intento, sin exponer el actor
SELECT step, item, answer, score, ordinal, at
FROM events
WHERE project = ? AND session = ?
ORDER BY rowid;
```

Requiere dos estructuras nuevas, ninguna pública: `cohorte` (proyecto, cohorte, vigencia) y
`cohorte_actor` (actor, cohorte, seudónimo, asignación). La tabla `events` no cambia.

## 5. Ruta de implementación (4 pasos)

1. **Esquema y permisos.** Añadir `cohorte` y `cohorte_actor`; poblar por importación autorizada,
   nunca por endpoint público. Definir quién asigna docentes a cohortes.
2. **Autenticación.** Access Application sobre `/docente/*`; verificar JWT en el Worker, extraer
   identidad y comprobar la asignación antes de consultar.
3. **Endpoints privados.** Implementar las dos rutas del contrato con pruebas de: sin sesión (403),
   cohorte ajena (404), seudónimo inventado (404), respuesta sin actor/sesión/alias.
4. **Interfaz.** Reutilizar la estructura de `/demo-participantes.html` sustituyendo el generador de
   fixtures por las dos llamadas privadas. La demo queda como referencia visual, no como respaldo.

## 6. Criterios de aceptación

- [ ] Ninguna ruta pública devuelve un identificador de actor, alias o historial.
- [ ] El MCP público sigue con tres herramientas agregadas y ninguna consulta por persona.
- [ ] Sin sesión válida, `/docente/*` responde 403 y no filtra la existencia de cohortes.
- [ ] Un docente de otra cohorte recibe 404 aunque conozca el seudónimo.
- [ ] Las respuestas individuales no contienen alias, correo, RUT ni texto libre.
- [ ] Toda consulta individual queda auditada con identidad, cohorte y hora.
- [ ] Existe retención declarada y borrado al cerrar la cohorte.
- [ ] La interfaz declara la base de cada afirmación y no infiere diagnóstico de aprendizaje.

## 7. Lo que no se hará

- No se publicará una tabla de participantes en el sitio estático ni en GitHub Pages.
- No se usará un enlace con token, ni un `?seudonimo=` como autorización.
- No se mezclarán fixtures de demostración con métricas públicas reales.
- La vista privada no forma parte de este ejercicio: queda como extensión documentada y no se habilita con costo adicional.
