# Prompts de trabajo · objeto + xAPI + MCP

Instrucciones listas para copiar y pegar en tu agente de desarrollo (Codex, Claude Code, Cursor, Copilot, Gemini u otro). No son un curso aparte: son el mismo procedimiento de [la guía](../GUIA-DE-TRABAJO-DOCENTE.md), dividido por etapas para que no se pierda nada importante.

Es un ejercicio de práctica con nombres inventados. No es un despliegue institucional y no necesita autorizaciones de nadie: el agente avanza con decisiones gratuitas y reversibles y solo se detiene ante un gasto, una acción irreversible o un acceso que no tiene.

## Camino mínimo (prioritario)

Entrega el ZIP completo y el prompt de inicio; GitHub no es requisito. El agente lee solo los archivos necesarios para tu plataforma y avanza hasta actividad, tablero y MCP. Los demás prompts y skills se consultan únicamente si hacen falta. Una comprobación básica basta para la práctica; las pruebas integrales y evidencias técnicas son opcionales.

## Orden de lectura del repositorio

1. `README.md` — qué es esto y cómo se duplica.
2. `GUIA-DE-TRABAJO-DOCENTE.md` — el recorrido pedagógico completo.
3. `prompts/` — este material: el prompt de inicio y los prompts por etapa.
4. `skills/` — al final, para que el agente transfiera el procedimiento a otros proyectos.

## Cómo usarlos según tu caso

**Caso 1 · Tu agente puede leer el repositorio** (tiene acceso a GitHub o a la carpeta del proyecto en tu equipo).
Usa el [prompt de inicio](00-PROMPT-DE-INICIO.md) tal cual. Agrega al final la ruta del proyecto y, si existe, la URL del sitio publicado.

**Caso 2 · Descargaste el ZIP** (tu agente solo ve archivos que tú cargas).
Sube el ZIP completo una vez y pega el prompt de inicio. Si tu asistente no puede abrir ZIP, entrega únicamente los archivos concretos que necesite o utiliza una herramienta con manejo de archivos. No crees un repositorio para suplir esa limitación.

**Caso 3 · Tu agente no tiene acceso a Internet ni conectores MCP.**
No es un bloqueo: el agente puede preparar todo y dejar el último paso (conectar el conector en tu asistente) documentado para que lo hagas tú. Pídelo explícitamente en el prompt de inicio.

## Reglas que todos los prompts comparten

- **No inventar datos, resultados, métricas ni contenidos.** Lo que no se haya comprobado se declara pendiente.
- **No inventar un objeto nuevo** si ya existe tu material: conservar tema, diseño, assets, navegación y stack.
- **No exponer** nombres reales, RUT, correos, tokens, claves ni datos de estudiantes.
- **No pedir permiso dos veces por lo mismo.** Si ya elegiste la ruta y la cuenta, el agente ejecuta lo gratuito y reversible y se detiene solo ante un gasto, una acción irreversible o un acceso que no tiene.
- **Una sola ruta.** Si elegiste Vercel, no se propone Cloudflare, y al revés. No se usa el backend del autor ni se buscan cuentas ajenas.
- **No heredar la demo.** Las URLs, cupos y fechas de cierre de la demo del autor no se copian a tu copia.
- **No declarar «publicado», «guardado» o «conectado»** sin una prueba real que lo muestre.
- **Entregar evidencia mínima**: URL real, registro comprobado y pendientes. Comandos y salidas solo al diagnosticar o profundizar.

## Etapas

| Archivo | Cuándo usarlo | Qué produce |
|---|---|---|
| [`00-PROMPT-DE-INICIO.md`](00-PROMPT-DE-INICIO.md) | siempre, una vez | diagnóstico, ruta y plan mínimo antes de tocar código |
| [`01-diagnostico.md`](01-diagnostico.md) | proyecto que ya existe o que no sabes cómo está | inventario y clasificación A–E |
| [`02-diseno-adaptacion.md`](02-diseno-adaptacion.md) | crear objeto o adaptar el tuyo | objetivo pedagógico, secuencia y matriz de acciones |
| [`03-registro-xapi.md`](03-registro-xapi.md) | instrumentar | contrato de eventos, adaptador y validación |
| [`04-dashboard-docente.md`](04-dashboard-docente.md) | leer los registros | resumen, participantes por nombre de práctica y ficha individual |
| [`05-mcp.md`](05-mcp.md) | consultar desde tu asistente | MCP de lectura verificado con llamadas reales |
| [`06-prueba-integral.md`](06-prueba-integral.md) | opcional, para profundizar o diagnosticar | flujo completo nombre → acciones → registro → tablero → MCP |
| [`07-resolucion-de-problemas.md`](07-resolucion-de-problemas.md) | algo falla | primera capa rota y reparación mínima |

El prompt de inicio ya pide el plan; los demás se usan solo cuando esa etapa llega.
