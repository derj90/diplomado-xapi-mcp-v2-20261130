# Variante Vercel · misma actividad, otro lugar donde publicarla

Esta carpeta permite publicar la actividad **¿Por qué la IA inventa respuestas?** (21 pantallas)
con su tablero docente y su servidor de consultas para asistentes de IA, usando una cuenta de
**Vercel** y nada más. No necesitas base de datos ni otra cuenta externa: los registros se guardan
en el almacenamiento privado del propio proyecto de Vercel.

La versión Cloudflare **no cambia**: mismas pantallas, mismo tablero y las mismas reglas de
registro. Solo cambia dónde vive.

**Esta carpeta es la ruta Vercel y no se mezcla con la otra.** Si elegiste Vercel, trabajas solo aquí:
funciones serverless y frontend estático en el mismo proyecto, con Vercel Blob privado. No se crea
ninguna base de datos, no se abre una cuenta de Cloudflare y no se usa el Worker, el almacenamiento ni
la demo del autor como backend. Si alguien propone «Vercel para el frontend y el Worker que ya existe
para los datos», está mezclando rutas: no se hace.

Es un **ejercicio de práctica** con nombres inventados. No es un despliegue institucional y no
necesita autorizaciones: el agente avanza con decisiones gratuitas y reversibles y se detiene solo
ante un gasto, una acción irreversible o un acceso que no tiene.

**La demo del autor y tu copia son cosas distintas.** De la demo se mira cómo funciona; no se copian
sus URLs, sus cupos ni su fecha de cierre. Tu copia arranca sin fecha de corte y con los topes por
defecto de esta carpeta.

## Antes de comenzar / ¿Qué haremos hoy?

**Para qué sirve.** Publicar una actividad breve para que docentes practiquen cómo reconocer una
respuesta inventada por la IA y cómo verificarla antes de usarla en clase. Al terminarla, tú ves
quién entró, quién respondió qué, quién corrigió y quién terminó.

**Qué vas a lograr.** Un enlace público para tus participantes, un tablero de práctica (no asumir autenticación de acceso) y una
dirección que tu asistente de IA puede consultar para resumir los resultados del grupo.

**Lo que NO necesitas saber.** No necesitas programar, ni instalar nada en tu computador, ni crear
una base de datos. Tu agente de IA hace la parte técnica; tú tomas las decisiones pedagógicas.

**Qué tener a mano.**
- La actividad que quieres publicar (esta viene incluida) o tu propia actividad.
- Una cuenta gratuita de Vercel (puedes entrar con GitHub o con tu correo).
- 15 minutos y el nombre de la práctica que usarás con tu grupo.

**Dos palabras que aparecerán.**
- **xAPI**: una forma estándar de anotar qué hizo cada persona en la actividad (entró, respondió,
  terminó), de modo que esos registros se puedan leer después.
- **MCP**: un acuerdo que permite que un asistente de IA consulte tus resultados con permiso, sin
  poder modificarlos.

**Cómo sabrás que terminó.** La actividad abre con su portada, al escribir un nombre de práctica
aparece «Práctica registrada», al final se ve el cierre y tu tablero muestra a esa persona con sus
respuestas y su avance. Si pediste un resumen a tu asistente de IA, responde con las cifras del
grupo.

## ¿Cloudflare o Vercel?

| Si tu situación es… | Elige |
|---|---|
| Ya tienes la versión Cloudflare publicada y funciona | **Cloudflare** (no la toques) |
| Prefieres no crear ninguna cuenta de base de datos y quedarte en una sola cuenta | **Vercel** (esta carpeta) |
| Quieres publicar desde GitHub con unos pocos clics y tener vista previa de cada cambio | **Vercel** |
| Tu grupo es grande o harás muchas jornadas al mes | Revisa el apartado «Cuánto alcanza» antes de decidir |

En palabras simples: Cloudflare guarda los datos dentro del propio sitio; Vercel guarda los datos
en un espacio privado del mismo proyecto. Las dos rutas hacen lo mismo para quien participa.

## Qué incluye esta variante

- `api/` — las funciones que reciben los registros y responden al tablero y al asistente de IA.
- `lib/` — la lógica del registro, las lecturas y el acceso al almacenamiento privado.
- `public/` — se genera al preparar el proyecto: trae las 21 pantallas, los estilos y el tablero
  desde el código fuente compartido del repositorio (`backend/public`), no desde la demo desplegada.
  No se edita a mano.
- `scripts/` — preparación, servidor local de prueba y prueba integral.
- `docs/` — arquitectura, resultados de la prueba local y límites.

## Probar en tu computador (sin cuentas)

Necesitas Node.js 22 o superior.

```bash
cd variantes/vercel
npm install
npm run local
```

Abre `http://127.0.0.1:3000/ia-inventa/` para recorrer la actividad y
`http://127.0.0.1:3000/ia-inventa/resultados` para ver el tablero.
Los datos de esa prueba quedan en la carpeta `.datos-locales` y se pueden borrar.
Esto es solo una ayuda de prueba: en Vercel el almacenamiento real es Vercel Blob privado.

Para repetir la prueba automática completa (28 comprobaciones: inicio, respuestas, corrección,
cierre, tablero, ficha, asistente, concurrencia y cupos):

```bash
npm run e2e
```

## Publicar directamente desde el ZIP (sin GitHub)

1. Extrae el ZIP completo en una carpeta de trabajo. Desde `variantes/vercel/`, ejecuta `npm run preparar` (solo copia fuentes incluidas en el ZIP).
2. Copia esa carpeta ya preparada a una carpeta de despliegue independiente, **incluyendo** `public/`, `lib/actividad.mjs`, `api/`, `lib/`, `scripts/`, `package.json`, lockfile si existe y `vercel.json`. No incluyas `node_modules`, `.env`, `.vercel` ni datos de prueba. Comprueba `npm run verificar` en la carpeta independiente. El build acepta activos ya preparados; no necesita la carpeta backend ni GitHub.
3. Con Vercel CLI o herramienta de publicación de archivos autorizada, vincula esa carpeta a un proyecto nuevo propio (CLI: `npx vercel link` desde la carpeta autónoma). En el panel de ese proyecto crea y conecta un Blob **Private** al entorno Production (y Preview solo si usarás preview). Comprueba que la variable de credencial se configura automáticamente; nunca la pegues en el chat.
4. Desde la carpeta autónoma, ejecuta `npx vercel deploy --prod` o usa la herramienta equivalente que sube archivos y conserva las funciones. No uses solo un alojamiento estático. Confirma que la herramienta incluye `public/` y `lib/actividad.mjs` aunque el repositorio original los ignore; usa una carpeta de despliegue limpia sin ese .gitignore.
5. Abre las URLs reales: `/ia-inventa/`, `/ia-inventa/resultados`, `/mcp`. Prueba un recorrido ficticio y comprueba el tablero. Si el cliente no admite MCP remoto, anota el paso pendiente.

**GitHub es opcional:** si ya usas repositorios, puedes importar el ZIP convertido en repositorio y seleccionar `variantes/vercel` como Root Directory, incluyendo las fuentes compartidas necesarias para el build. No hagas esto para desbloquear un agente que recibió el ZIP. Si el asistente no dispone de terminal ni herramienta de despliegue, entrega la carpeta preparada y los pasos de CLI al docente; no digas que está publicado.

### Variables opcionales

Están explicadas en `.env.example`. Ninguna es obligatoria para publicar:

- `MAX_INTENTOS` — cuántos recorridos completos acepta el proyecto (por defecto 45).
- `MAX_INTENTOS_DIA` — cuántos por día (por defecto 40).
- `MAX_EVENTOS_INTENTO` — tope de acciones por recorrido (por defecto 70).
- `ALLOWED_ORIGINS` — otros sitios autorizados a enviar registros (por ejemplo Moodle o GitHub Pages).
- `ESCRITURA_HASTA` — opcional. Fecha y hora en que se cierra la recepción de registros. **Vacía por
  defecto: tu copia no hereda ninguna fecha de corte.** Si la dejas vacía, se aceptan registros hasta
  que se agoten los cupos del plan.

## Cuánto alcanza en el plan gratuito (Hobby)

Datos de la documentación pública de Vercel al momento de escribir esta guía. **Verifícalos en tu
cuenta antes de usarlo con un grupo**: los límites de un plan cambian y la demo del autor no es tu
proyecto.

- **2.000 operaciones avanzadas al mes.** Cada acción registrada en la actividad (entrar,
  responder, ver una pantalla, abrir una ayuda, terminar) es **una** operación avanzada. Listar los
  archivos para el tablero también consume operaciones, pero son pocas.
- **10.000 operaciones simples y 1 GB de almacenamiento.** Leer el tablero y las consultas del
  asistente consume operaciones simples y transferencia, no avanzadas.
- Un recorrido completo de esta actividad genera entre 25 y 35 acciones.

En la práctica: **alcanza para unas 45 a 60 personas al mes**, o para varias jornadas pequeñas.
Si necesitas más, sube el cupo del plan o reduce las pantallas que se registran. El proyecto no
promete coste cero en todos los casos: si superas lo incluido, Vercel pausa el uso hasta el mes
siguiente en Hobby, y cualquier plan pagado debe decidirlo una persona, nunca el agente.

> El plan Hobby es gratuito y está pensado para uso personal y no comercial. Para una práctica
> docente alcanza de sobra. Si más adelante lo usas de forma sostenida con grupos grandes, revisa las
> condiciones vigentes de Vercel y decide el plan tú; esta variante no contrata nada por su cuenta.

## Cómo se guardan los datos (para el agente)

- Un archivo JSON por intento: `{proyecto}/intentos/{fecha}/{sesión}.json`, con todas las acciones
  de ese intento y su declaración xAPI 1.0.3.
- Cada guardado usa el identificador de versión del archivo (ETag). Si dos peticiones llegan a la
  vez, la segunda vuelve a leer y reintenta: **no se pierde ninguna acción**. Probado con seis
  acciones simultáneas.
- No hay un archivo único global que se reescriba: eso evita perder datos cuando hay varias
  personas conectadas.
- El tablero y el asistente leen los archivos de intento del proyecto (una descarga por intento,
  no una por acción) y solo entregan cifras agregadas o la ficha de una persona.
- El almacenamiento es **privado**: la credencial vive en el servidor, nunca en el navegador.

## Adaptar una actividad propia

1. Prepara la carpeta autónoma antes de editar tu objeto; conserva sus pantallas y su lógica.
2. Ajusta el objeto en `public/` y su configuración de registro en `lib/actividad.mjs` dentro de la carpeta autónoma. No vuelvas a copiar el ejemplo encima de tu adaptación.
3. Cambia el identificador del proyecto en esa misma fuente (por ejemplo `mi-actividad-v1`).
4. Ejecuta `npm run e2e` para comprobar el recorrido antes de publicar.

Puedes pedirle a tu agente de IA que haga estos cuatro pasos usando los prompts de `prompts/`
del repositorio.

## Límites conocidos de esta variante

- Cada acción cuesta una operación avanzada: el plan gratuito alcanza para una práctica pequeña,
  no para un curso masivo.
- El tablero arma sus cifras leyendo los archivos de intento. Con cientos de intentos sigue siendo
  rápido; con miles conviene otra arquitectura.
- Las funciones de Vercel no guardan estado entre peticiones, así que el servidor de consultas
  funciona sin sesión: cada consulta es independiente.
- La prueba incluida se ejecuta en tu computador con almacenamiento local equivalente; **no se
  desplegó a ninguna cuenta** ni se creó ningún proyecto facturable.
- No hay fecha de corte configurada por defecto. Si quieres cerrar la recepción, define
  `ESCRITURA_HASTA`; si no, la copia sigue abierta hasta agotar los cupos del plan.

## Enlaces

- **Demo del autor (solo para mirar, no es tu copia):** https://diplomado-xapi-mcp-v2-20261130.david-reyes-j.workers.dev/ia-inventa/ — sirve para ver cómo se comporta la actividad. No escribas ahí, no la uses como backend y no copies sus cupos ni fechas.
- Documentación de Vercel Blob privado: https://vercel.com/docs/vercel-blob/private-storage
- Uso y precios de Vercel Blob: https://vercel.com/docs/vercel-blob/usage-and-pricing
- Novedad de tiendas ilimitadas (23 de septiembre de 2026): https://vercel.com/changelog/unlimited-vercel-blob-stores-on-every-plan
