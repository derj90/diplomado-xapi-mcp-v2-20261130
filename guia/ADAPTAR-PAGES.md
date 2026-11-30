# Ruta principal: conservar lo construido con Salomé en GitHub Pages

**No volver a empezar.** Repositorio = fuente en `github.com/owner/repo`. Pages = sitio estático publicado en `https://owner.github.io/repo/` o dominio propio. Son URLs distintas. Un repo no garantiza que Pages esté habilitado o que su último commit esté publicado.

## Diagnóstico que hace el agente, no una nueva clase de GitHub
- Recoger ambas URLs y comprobar acceso de lectura/escritura autorizado. Inspeccionar README, archivos y `package.json`.
- Consultar configuración Pages (rama/carpeta o Actions) si se tiene permiso. Guardar commit baseline y comprobar URL antes del parche. Repo privado no implica sitio privado; no publicar código privado para hacer Pages funcionar.
- HTML suelto: conservar assets relativos. Vite/React: trabajar en fuente y su build existente, conservar `base: '/repo/'` o router/base real. El archivo público puede ser `/repo/actividad/index.html`, no asumir raíz. No editar dist como sustituto de fuente.
- Si no hay código/permisos: exportación o copia propia autorizada. No modificar el repo de Salomé ni otro docente.

## Arquitectura mínima, sin migrar frontend
`Pages HTTPS (diseño intacto) → Worker HTTPS (POST validado) → DO SQLite del proyecto → /mcp (consultas agregadas)`.
El MCP y los resultados viven en Worker. No hay clave LRS/API en JS, repo ni navegador. Solo datos sintéticos; Origin se puede falsificar fuera del navegador.

## Ejemplo concreto sobre el HTML registrable del curso
El agente configura las preguntas/opciones/claves/pantallas/ayudas del proyecto en `src/activity.mjs` y registro `projects`. Este kit trae `convivencia-v2` con `pregunta-1`/`pregunta-2`, respuestas B/A. No tomar el puntaje calculado por UI como verdad del servidor.

En **wrangler.jsonc** del Worker propio, agregar vars públicas (no son secretos):
```json
"vars": {
  "PAGES_ORIGIN": "https://mi-cuenta.github.io",
  "PAGES_PROJECT": "convivencia-v2"
}
```
`PAGES_ORIGIN` es **origen exacto sin /repo/ ni barra final**. Para dominio personalizado usar su origen real. Un solo origen externo/proyecto por esta config mínima; más proyectos requieren mapa explícito, no comodín.

Insertar ANTES de los scripts propios, sin cambiar el resto del objeto:
```html
<script src="https://TU-WORKER.workers.dev/adapter.js"
 data-api="https://TU-WORKER.workers.dev"
 data-project="convivencia-v2"></script>
```
Los hooks registrables de Convivencia ya están puestos. Para otro objeto, enganchar a las decisiones reales con los mismos IDs configurados. Para un componente React conservado, el patrón conceptual es:
```js
// El script clásico de arriba se carga en el HTML de entrada antes del bundle.
async function confirmarDecision(codigo) {
  const guardado = await window.EduTrack.answer('decision-1', codigo);
  setFeedback(guardado.feedback); // conservar el componente, no convertirlo a otro stack
}
```
Inicializar con botón explícito, no en render/useEffect repetible. Si ya hay seguimiento, conectar su productor de eventos en lugar de duplicarlo.

Para simulador/juego: `answer('prediccion-1','sube')` al confirmar predicción; opciones/claves declaradas en servidor, no por frame. Experimentación libre sin criterio se registra como interacción solo con IDs previamente acordados; no inventar score de exploración. Este ejemplo requiere adaptar configuración antes de usar los IDs de muestra.

## Prueba de cruce de orígenes
El navegador realizará OPTIONS y luego POST application/json. Worker responde 204 con Access-Control-Allow-Origin exacto, métodos POST/OPTIONS y header content-type; POST válido devuelve ACAO y Vary: Origin. Origen distinto → 403. Las lecturas de agregados se abren en el tablero del Worker/MCP; el ejemplo no expone una API GET cross-origin para construir un tablero embebido.

**CORS no aísla rutas del mismo origen:** todos los repos Pages de `owner.github.io` comparten Origin. El contrato valida project y DO separado, pero cualquiera con acceso público puede construir payloads/falsificar Origin. Sin autenticación, no hay aislamiento de seguridad entre personas. Si hace falta esa frontera, autenticación/autorización y pruebas por rol, fuera de esta demo. No poner claves públicas como “solución”.

Revisar rama/PR y publicar solo con autorización del dueño; comprobar acción de Pages y abrir URL exacta con su base path, no solo `localhost`. Conservar el recurso anterior para revertir. El kit no ejecuta pushes, merges ni habilita Pages automáticamente.

### Prueba reproducible incluida (emula Pages, NO publica Pages)
Terminal 1, desde `plantilla/`:
```sh
npx wrangler dev --ip 127.0.0.1 --port 8787 --var PAGES_ORIGIN:http://127.0.0.1:8790 --var PAGES_PROJECT:convivencia-v2
```
Terminal 2:
```sh
node test/browser.mjs
```
La prueba sirve el HTML original en `http://127.0.0.1:8790/simulador/convivencia.html`, inyecta solo el script del Worker 8787, recorre error→pista→corrección→segunda decisión→cierre, comprueba persistencia, delta, preflight y origen ajeno. Usa Chrome instalado; alternativa: instalar Chromium de Playwright y adaptar launch. Resultado de esta revisión: PASS. Esto prueba navegador cruzando orígenes de verdad **localmente**, no un despliegue en GitHub Pages público ni todas las apps de participantes.

## Identificación conservada o agregada
Si el recurso ya identifica adecuadamente, adaptar ese mecanismo en lugar de duplicarlo. Para la demo pública se usa alias ficticio natural, no identidad real ni códigos visibles. El identificador se deriva internamente y el alias no se transmite. El adaptador por defecto muestra diálogo visible antes de Comenzar, con «Nombre o alias de práctica», Comenzar y Cambiar participante. Para UI propia ya existente: `data-identity="external"` en script y llamar `await EduTrack.identify(aliasFicticio)` antes del start; no saltarse validación ni mapear una identidad real en navegador. Los códigos de práctica no son secretos ni autentican al usuario. Cada Comenzar en un intento nuevo conserva actor pero genera registration nuevo.
