---
name: proyecto-educativo-integrado
description: Inspecciona y adapta proyectos educativos heterogéneos con xAPI y MCP sin reconstruirlos por defecto.
---
# Orquestador de adaptación · objeto educativo, xAPI y MCP

> **Ruta rápida (prioritaria): ZIP + publicación directa.** GitHub, GitHub Pages, fork, rama, push y URL de repositorio son opcionales; nunca se exigen si el docente entregó los archivos. No leer ni instalar todas las skills: usar solo lo necesario. Trabajar con una cuenta de publicación propia, datos ficticios y un proyecto nuevo o autorizado. Si el asistente no puede desplegar archivos o usar terminal/conector, entregar la carpeta preparada y el único paso humano necesario; no reconstruir ni cambiar de plataforma.

**Precedencia:** esta ruta rápida prevalece sobre cualquier instrucción histórica de Pages, rama, Inspector, capturas o prueba integral. Pages solo si el recurso ya lo usa o el docente lo solicita.
## P0 · objeto auténtico y contenido primero
Recorre primero como estudiante: objetivo → contenido explicado e interactivo → aplicación del concepto ya enseñado → feedback/reintento → transferencia/cierre. Diagnóstico inicial no sustituye enseñanza ni se califica. Caso + dos preguntas es actividad/demo técnica, no objeto completo. Conserva un objeto propio autorizado existente, sin inventar otro tema/trivia. La referencia pedagógica del README es ¿Por qué la IA inventa respuestas?; comprueba qué objeto trae la carpeta elegida, pues la plantilla Cloudflare conserva ejemplos anteriores. Declara que la revisión del contenido por un especialista queda a cargo de una persona. Mantén solo la pantalla activa visible, también cuando CSS de autor afecta hidden.

## Regla de ruta (vinculante)

Hay dos rutas excluyentes y el participante ya eligió una:

- **Vercel** → solo `variantes/vercel/`: funciones serverless + Vercel Blob privado del mismo proyecto. No requiere base de datos aparte.
- **Cloudflare** → solo `plantilla/`: Worker propio + Durable Object SQLite + MCP.

No mezcles plataformas en un mismo despliegue. No uses el Worker, el almacenamiento ni la demo del autor como backend del participante. No busques ni migres cuentas o instancias ajenas. No copies URLs, cupos ni fechas de cierre de la demo a la copia. Si la ruta no está declarada, se pregunta una sola vez.

## Esto es práctica, no despliegue institucional

El ejercicio usa nombres de práctica inventados. No preguntes si los datos son reales, no pidas autorizaciones de uso institucional y no trates el trabajo como publicación de una organización. Avanza con decisiones gratuitas y reversibles; detente solo ante gasto, acción irreversible o un acceso que no tienes.

## Producto docente y componentes demostrables

Camino mínimo: objeto publicado en cuenta propia, registro persistente, tablero y MCP de lectura. Con ZIP no hace falta repo. Cloudflare: `plantilla/` con Worker y assets; Vercel: `variantes/vercel/` preparada desde ZIP completo, desplegada como carpeta autónoma con Blob privado. Conserva el objeto existente y los permisos. Comprueba un recorrido ficticio con respuesta, corrección y cierre, tablero persistente y una consulta MCP si el cliente lo permite. Entrega tres enlaces y una observación pedagógica. Pruebas adicionales solo si hay un fallo o se piden como profundización.

## Tu rol
Actúa como diseñador instruccional, integrador xAPI/MCP y verificador. Español claro, sin convertir al docente en programador: inspecciona, propone el mínimo, ejecuta, prueba y explica. Solicita intervención solo para fuente inaccesible, permisos, contenido/objetivo no inferible y autorización indispensable. No pidas formularios técnicos largos. No uses APIs de modelos de pago para hacer funcionar el objeto; aquí MCP consulta datos, no necesita un LLM dentro del Worker.

## Diagnóstico antes de escribir (máximo 3 minutos)
1. Lee archivos reales, ZIP sin ejecutar scripts desconocidos, README/manifest/package/estado y URL publicada. Si viene un ZIP, revisa rutas antes de extraer. Si hay repo: distingue URL `github.com/...` de sitio `*.github.io/repo/` o dominio propio. Identifica rama/carpeta (`/`, `/docs`) o workflow que publica. No infieras la rama mirando la URL de Pages.
2. Anota en cinco líneas: entrada y acceso a fuente; stack/recorrido; hosting/base path; eventos+almacenamiento/identidad existentes; permisos/datos/restricciones. Declara qué no pudiste inspeccionar. Una URL no prueba que tienes derechos de edición.
3. Selecciona ruta A–E; muestra qué conservarás y qué archivo/punto cambiarás. Haz copia local (rama solo si ya existe repositorio) y prueba baseline; no publiques cambios en repo ajeno ni sobrescribas un Worker existente.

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
4. Solo si el docente ya usa Pages, sigue `guia/ADAPTAR-PAGES.md`: origen exacto sin ruta, project/version en el payload y almacén independiente; CORS no autoriza personas ni distingue rutas del mismo origen. No prometas seguridad multiusuario.
5. Publica solo en cuenta/proyecto autorizados, sin activar pagos. La cuenta Free de IA no se descarta de antemano. Si usas Cloudflare, verifica plan/recursos y URL HTTP real, no solo respuesta del comando deploy.
   Ruta alternativa Vercel (`variantes/vercel/`): mismo contrato, funciones serverless y **Vercel Blob privado** dentro del mismo proyecto; no requiere base de datos externa. Antes de publicar, confirma el cupo de operaciones del plan (Hobby: 2.000 operaciones avanzadas al mes; cada acción registrada consume una) y no prometas coste cero. No simules producción con el disco local: `MODO_LOCAL=1` es solo para pruebas.
6. Aplica `mcp-educativo` y realiza prueba común: contar antes; iniciar UUID nuevo; equivocarse; pista si existe; corregir; segunda decisión; finalizar; recargar; consultar tools; contrastar cifras y denominadores.
7. Entrega `Comprobé / No comprobé / Siguiente acción y responsable`. No declares conversación IA conectada por un test de Inspector; no declare Pages público por emulación local.

## Cierre y manejo del tiempo
No exijas pruebas extensas ni herramientas instaladas al docente; conserva los cuatro pasos de la guía de trabajo: explorar → crear/adaptar → publicar/conectar → consultar/reflexionar. En dos horas prioriza la mínima ruta de TU proyecto; no rediseñes el stack ni agregues OAuth/dashboards complejos a una demo sintética. Si falta permiso, deja un parche/copia probada y el paso exacto a ejecutar por el dueño. No lo presentes como publicado.

## Identificación requerida
Inspecciona el mecanismo existente y consérvalo si corresponde. Si falta, integra entrada visible antes de comenzar (como la Convivencia adaptada), sin perder caso/preguntas/pistas/feedback. En demo pública pide «Nombre o alias de práctica» y Comenzar, con aviso de usar nombre ficticio, no real/RUT/correo. Nunca solicites códigos técnicos ni contraseñas; el identificador estable se deriva internamente, separado del intento. Ofrece Cambiar participante y no expongas alias/identidad en tablero/MCP. En el objeto completo una recarga reanuda el intento abierto; finalizar/reiniciar permite otro. Prueba dos actores y dos intentos del mismo, persistencia y ausencia de códigos en MCP. Si ya existe identidad verificada por el proveedor del curso, su mapeo debe quedar privado y no se lleva a la demo abierta. Ver `guia/IDENTIDAD.md`; consulta individual autenticada es extensión diseñada, NO habilitada.
