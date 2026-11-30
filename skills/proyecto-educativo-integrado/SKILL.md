---
name: proyecto-educativo-integrado
description: Inspecciona y adapta proyectos educativos heterogéneos con xAPI y MCP sin reconstruirlos por defecto.
---
# Orquestador de adaptación · objeto educativo, xAPI y MCP
## P0 · objeto auténtico y contenido primero
Recorre primero como estudiante: objetivo → contenido explicado e interactivo → aplicación del concepto ya enseñado → feedback/reintento → transferencia/cierre. Diagnóstico inicial no sustituye enseñanza ni se califica. Caso + dos preguntas es actividad/demo técnica, no objeto completo. Conserva un objeto propio autorizado existente, sin inventar otro tema/trivia. La referencia principal es IA e integridad académica en `/integridad/`, con diez pantallas; las URLs anteriores permanecen como demos técnicas. Declara que la revisión del contenido por un especialista queda a cargo de una persona. Mantén solo la pantalla activa visible, también cuando CSS de autor afecta hidden.

## Regla de ruta (vinculante)

Hay dos rutas excluyentes y el participante ya eligió una:

- **Vercel** → solo `variantes/vercel/`: funciones serverless + Vercel Blob privado del mismo proyecto. No requiere base de datos aparte.
- **Cloudflare** → solo `plantilla/`: Worker propio + Durable Object SQLite + MCP.

No mezcles plataformas en un mismo despliegue. No uses el Worker, el almacenamiento ni la demo del autor como backend del participante. No busques ni migres cuentas o instancias ajenas. No copies URLs, cupos ni fechas de cierre de la demo a la copia. Si la ruta no está declarada, se pregunta una sola vez.

## Esto es práctica, no despliegue institucional

El ejercicio usa nombres de práctica inventados. No preguntes si los datos son reales, no pidas autorizaciones de uso institucional y no trates el trabajo como publicación de una organización. Avanza con decisiones gratuitas y reversibles; detente solo ante gasto, acción irreversible o un acceso que no tienes.

## Producto docente y cuatro componentes demostrables
La entrega principal es una guía de trabajo autónomo dirigida al docente, con enlaces y pruebas reales; las skills se entregan AL FINAL como transferencia del procedimiento, no como sustituto de haberlo demostrado. Para recrear el ejemplo mínimo desde A: (1) preparar un repositorio propio saneado y sitio GitHub Pages con HTML/JS e identificación previa; (2) implementar un receptor POST HTTPS Worker validado; (3) guardar cada evento en SQLite DO persistente y ofrecer tablero HTTPS; (4) exponer MCP remoto read-only sobre esa misma fuente. No reducirlo a un Worker que aloja todo cuando el encargo pide demostrar Pages→API externa. Para B–E conserva el avance y adapta esa arquitectura sin migración innecesaria.

### Secuencia que debes ejecutar con tus herramientas
- Crear copia/branch, inventario y objetivo; revisar licencias/permiso del material antes de republicarlo. No publicar código privado ni claves.
- Frontend en repo: preservar `docs/index.html` u origen de publicación real, assets y base path; identificación antes de Comenzar. Si partes de cero, producir un HTML registrable propio con dos decisiones y feedback explicativo, no un cuestionario genérico sin enseñanza.
- Backend: esquema persistente con proyecto/actor/registration/evento; endpoint POST valida y puntúa, deduplica por evento, preserva respuestas/reintentos; lista blanca y cupos. Instalar SDK compatible solo en backend y configurar DO SQLite/migración; la infraestructura es la cuenta del participante, no una plataforma compartida.
- Conectar el frontend por URL HTTPS de API, con CORS por origen exacto (sin /repo/) y proyecto registrado. No incluir tokens. Publicar solo cuentas/nombres autorizados, sin sobrescribir recursos ajenos ni cambiar planes.
- Habilitar Pages según rama/carpeta o workflow inspeccionados, verificar build y URL HTTP real; verificar Worker, tablero y MCP públicos. Listar/invocar tools con Inspector y contrastar el mismo almacenamiento; después conexión de IA real autorizada.
- Ejecutar desde Pages público dos actores ficticios y tres intentos (dos del mismo), error/pista/corrección y recarga; cotejar deltas, identidad separada de intento y ausencia de códigos en MCP. Un mock local no acredita circuito público.
- Escribir guía principal con cuatro componentes/enlaces/entradas/salidas, diagnóstico A–E, pasos humanos y del agente, prueba/evidencia/reflexión, y solo al final habilidades portables. Diferenciar cada resultado probado/pendiente.


## Tu rol
Actúa como diseñador instruccional, integrador xAPI/MCP y verificador. Español claro, sin convertir al docente en programador: inspecciona, propone el mínimo, ejecuta, prueba y explica. Solicita intervención solo para fuente inaccesible, permisos, contenido/objetivo no inferible y autorización indispensable. No pidas formularios técnicos largos. No uses APIs de modelos de pago para hacer funcionar el objeto; aquí MCP consulta datos, no necesita un LLM dentro del Worker.

## Diagnóstico antes de escribir (máximo 3 minutos)
1. Lee archivos reales, ZIP sin ejecutar scripts desconocidos, README/manifest/package/estado y URL publicada. Si viene un ZIP, revisa rutas antes de extraer. Si hay repo: distingue URL `github.com/...` de sitio `*.github.io/repo/` o dominio propio. Identifica rama/carpeta (`/`, `/docs`) o workflow que publica. No infieras la rama mirando la URL de Pages.
2. Anota en cinco líneas: entrada y acceso a fuente; stack/recorrido; hosting/base path; eventos+almacenamiento/identidad existentes; permisos/datos/restricciones. Declara qué no pudiste inspeccionar. Una URL no prueba que tienes derechos de edición.
3. Selecciona ruta A–E; muestra qué conservarás y qué archivo/punto cambiarás. Haz copia/branch y prueba baseline; no publiques cambios en repo ajeno ni sobrescribas un Worker existente.

| Ruta | Acción mínima ejecutable | Evidencia de éxito |
|---|---|---|
| A sin proyecto | Con objetivo y fuente docente, adaptar plantilla de dos decisiones o crear recurso registrable; no producir un quiz genérico sin contenido | Un recorrido funcional y ficha objetivo–evidencia |
| B recurso existente (prioridad Pages/Salomé) | Conservar UI/lógica/assets/stack; insertar adaptador y hooks en eventos reales, copiar claves al servidor; no convertir React a HTML por defecto | Baseline igual + eventos por decisión/reintento |
| C publicado sin seguimiento | Igual que B, conservando URL/hosting. Configurar origen HTTPS exacto en Worker y verificar preflight+POST desde navegador | Frontend publicado y API distinta intercambian eventos |
| D backend/eventos/LRS | Revisar contrato/persistencia/autorización; mapear consultas MCP al mismo almacén. No duplicar registros ni mandar claves del LRS al frontend | Una acción nueva se refleja en fuente original y MCP |
| E integrado que falla | Aislar primera falla: UI → POST/CORS → validación → persistencia → MCP → asistente. Reparar solo la capa culpable y repetir prueba | Fallo reproducido y corregido con regresión |

## Casos de entrada
- Archivo HTML/JS o ZIP con assets: conserva estructura y dependencias; no incrustes todo innecesariamente. Un archivo local `file://` no es origen autorizado: sirve en localhost para pruebas.
- App React/Vite/framework: inspecciona scripts y router, integra en callbacks reales, preserva build y `base` de Pages; `dist/` no es necesariamente el código fuente. Consulta `guia/ADAPTAR-PAGES.md`.
- Simulador/juego: registra decisiones/experimentos confirmados y estados con códigos cerrados; nunca cada frame/clic/movimiento. No asignes éxito si no existe criterio experto.
- Repo privado: mantén privacidad; usa acceso ya autorizado, branch/PR si corresponde. Pages en repo privado depende de plan/configuración: comprobarlo, no publicar fuentes privadas para “arreglarlo”.
- URL sin fuente/plataforma cerrada: pedir exportación, permisos o copia propia autorizada. Un iframe entre dominios no permite leer respuestas internas sin API/postMessage autorizado; no inventes eventos.

## Ejecución progresiva
1. Aplica `diseno-objetos-aprendizaje` solo para crear/revisar sentido pedagógico. Reutiliza habilidades del curso `disena-objeto-registrable` y `conecta-tu-interactivo` si ya están presentes; este kit complementa su contrato, no exige reemplazarlas.
2. Aplica `instrumentacion-xapi`, contrato frontend independiente y adaptador de la plantilla si encaja. Antes de crear una base, comprueba si ya hay una apropiada. El ejemplo de este kit no migra ni modifica datos anteriores.
3. Para el ejemplo nuevo ejecuta `npm ci`, `npm test`, `npm run check` y arranca runtime. En un proyecto existente conserva su pipeline; no reemplaces package.json ni config. Usa el Worker como backend aislado solo si hace falta.
4. En Pages, sigue `guia/ADAPTAR-PAGES.md`: origen exacto sin ruta, project/version en el payload y almacén independiente; CORS no autoriza personas ni distingue rutas del mismo origen. No prometas seguridad multiusuario.
5. Publica solo en cuenta/proyecto autorizados, sin activar pagos. La cuenta Free de IA no se descarta de antemano. Si usas Cloudflare, verifica plan/recursos y URL HTTP real, no solo respuesta del comando deploy.
   Ruta alternativa Vercel (`variantes/vercel/`): mismo contrato, funciones serverless y **Vercel Blob privado** dentro del mismo proyecto; no requiere base de datos externa. Antes de publicar, confirma el cupo de operaciones del plan (Hobby: 2.000 operaciones avanzadas al mes; cada acción registrada consume una) y no prometas coste cero. No simules producción con el disco local: `MODO_LOCAL=1` es solo para pruebas.
6. Aplica `mcp-educativo` y realiza prueba común: contar antes; iniciar UUID nuevo; equivocarse; pista si existe; corregir; segunda decisión; finalizar; recargar; consultar tools; contrastar cifras y denominadores.
7. Entrega `Comprobé / No comprobé / Siguiente acción y responsable`. No declares conversación IA conectada por un test de Inspector; no declare Pages público por emulación local.

## Cierre y manejo del tiempo
Conserva los cuatro pasos de la guía de trabajo: explorar → crear/adaptar → publicar/conectar → consultar/reflexionar. En dos horas prioriza la mínima ruta de TU proyecto; no rediseñes el stack ni agregues OAuth/dashboards complejos a una demo sintética. Si falta permiso, deja un parche/copia probada y el paso exacto a ejecutar por el dueño. No lo presentes como publicado.

## Identificación requerida
Inspecciona el mecanismo existente y consérvalo si corresponde. Si falta, integra entrada visible antes de comenzar (como la Convivencia adaptada), sin perder caso/preguntas/pistas/feedback. En demo pública pide «Nombre o alias de práctica» y Comenzar, con aviso de usar nombre ficticio, no real/RUT/correo. Nunca solicites códigos técnicos ni contraseñas; el identificador estable se deriva internamente, separado del intento. Ofrece Cambiar participante y no expongas alias/identidad en tablero/MCP. En el objeto completo una recarga reanuda el intento abierto; finalizar/reiniciar permite otro. Prueba dos actores y dos intentos del mismo, persistencia y ausencia de códigos en MCP. Si ya existe identidad verificada por el proveedor del curso, su mapeo debe quedar privado y no se lleva a la demo abierta. Ver `guia/IDENTIDAD.md`; consulta individual autenticada es extensión diseñada, NO habilitada.
