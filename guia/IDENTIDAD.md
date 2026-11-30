# Alias de práctica ≠ autenticación

## UX y generación interna implementadas
Entrada natural «¿Cómo te llamas?» / «Nombre o alias de práctica» + **Comenzar**, sin código técnico, contraseña ni memorizar identificadores. Solo alias ficticios, nunca nombre real, RUT o correo. Hay **Cambiar participante**. Un patrón puede rechazar correos/RUT numéricos evidentes, pero no puede detectar todos los nombres reales: el aviso y el uso ficticio siguen siendo indispensables.

El navegador normaliza alias con NFKC, trim, minúsculas es y espacios colapsados; deriva SHA-256 de `origenAPI|proyecto|aliasNormalizado`. Envía `anon-` más 64 hex como `actor`, no el alias. El alias se recuerda localmente por API/proyecto; Cambiar participante lo borra de esa preferencia. El hash NO es contraseña ni secreto: aliases predecibles admiten ataques de diccionario. No promete anonimato ni autenticación; dos personas con igual alias se confunden. Cambiar alias genera otro participante de práctica.

- Actor estable interno → `actor.account.name`.
- Intento UUID → `context.registration`.
- Evento UUID → `statement.id`; reenvío exacto no duplica.
- Servidor calcula ordinal por pregunta y no permite cambiar actor dentro del intento.

En IA e integridad `data-resume="true"` retoma un intento abierto al recargar; avance/textos locales se separan por intento, sin transmitirlos. Finalizar y volver a comenzar, o Reiniciar el recorrido, crea otro intento. Cambiar participante no borra el historial persistente de nadie. Las demos técnicas crean intento nuevo al comenzar cada carga. Registros legados internos se conservan para no romper historial; no se piden sus formatos en UI.

Tablero y MCP solo muestran agregados: no alias, identificadores, registros crudos ni filtro individual. La cuenta de alias es de participantes de práctica, no estudiantes únicos.

## Ruta real separada — no implementada
Con datos de personas reales: identidad verificada por el proveedor del curso; autorización docente/curso en API y MCP; mapeo privado identidad↔pseudónimo; información y consentimiento aplicables, minimización, retención y retirada; acceso protegido al historial. No basta un input de nombre, CORS o token estático público. Todo esto queda fuera del ejercicio de práctica con nombres inventados.

Una consulta individual opcional exigiría OAuth, scopes y rol/curso verificados en servidor, referencia opaca, salida mínima, auditoría protegida y denegación entre cursos. No existe esa tool en el MCP público. Tests de 401/403 y políticas reales quedan pendientes de esa implementación, fuera de este ejercicio sintético.

## Pruebas
`npm test` separa actores/intentos, reabre SQLite y rechaza cambios/PII directa. `node test/authentic-browser.mjs` prueba reingreso al mismo intento, texto y alias no transmitidos, contenido antes de aplicar y MCP igual a API. `test/public-browser.mjs` prueba entrada natural, dos alias normalizados y repetición con un mínimo de registros; solo se ejecuta con autorización explícita en laboratorio público.
