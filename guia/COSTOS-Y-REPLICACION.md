# Costos y réplica en cuenta propia

## El docente puede usar su propia cuenta gratuita
La referencia usa Worker, Static Assets y Durable Objects **SQLite**; no necesita plan Paid, un LRS de pago, modelos de API ni claves IA para guardar/consultar eventos. Cloudflare documenta estos recursos en Workers Free con límites; excederlos falla. Usar cuenta propia autorizada y nombre/namespace exclusivo, no la cuenta del profesor. No habilitar servicios facturables ni aceptar cambio de plan para terminar el ejercicio.

Pasos: el agente verifica cuenta/recursos y nombre libre, ejecuta pruebas, despliega la copia autorizada con `npm run deploy`, comprueba URLs HTTPS y conecta `/mcp` en el asistente. El frontend Pages existente puede seguir allí; solo el backend va a Cloudflare. Para quien no tenga proyecto, todo puede publicarse en el Worker propio. Una cuenta de IA gratuita con la función MCP no se descarta de antemano: se prueba la disponibilidad y los permisos concretos.

## Límites de esta referencia
- 300 eventos/día UTC y 3000 totales **por proyecto**; dos demos equivalen a máximo 6000 eventos almacenados. Son límites de aplicación, NO límites de facturación ni de solicitudes HTTP totales.
- POST de eventos máximo 2048 bytes; MCP máximo 8192 bytes; cola de navegador 50 eventos. No cron, no alarmas, no WebSocket persistente, no llamadas a modelos IA de pago.
- Las consultas públicas también consumen recursos; un cupo de eventos no detiene un ataque a la URL. No se promete un presupuesto duro por incluir estos topes. No configurar un límite global de cuenta que pueda interrumpir otros productos.
- SQLite medido localmente con `node test/capacity.mjs`: 100 eventos completos de práctica ocupan 172.032 bytes asignados. Proyección de planificación para 6000 eventos con factor de seguridad 4: 41.287.680 bytes. Es una estimación para este contenido/índices, no límite físico garantizado ni métrica de cuenta remota.

## Publicación de demostración de esta revisión
No se crea una suscripción nueva. Si se usa una cuenta con Workers Paid ya contratada, distinguir suscripción preexistente de gasto incremental: verificar consumo/cuotas y no tocar plan, despliegues, datos o configuración de otros productos. Una prueba controlada se acota a ≤200 solicitudes y ≤100 eventos nuevos en un Worker/DO exclusivos; la exposición pública posterior necesita monitoreo y retirada autorizada.

La revisión obtuvo métricas agregadas de solicitudes, CPU y operaciones SQL. La consulta de almacenamiento de cuenta devolvió cero filas: eso **no** prueba cero bytes ni holgura. Por esta brecha, la nueva URL pública queda pendiente de evidencia de capacidad o autorización explícita del eventual pequeño incremental. No se bloquea por el simple hecho de que el plan existente sea Paid. Ver estado real y coordinación en la tarjeta de revisión.

Fuentes oficiales: https://developers.cloudflare.com/workers/platform/pricing/ y https://developers.cloudflare.com/durable-objects/platform/pricing/ . Tarifas/planes pueden cambiar; verificar al ejecutar. No afirmar gasto cero en una factura que no se ha conciliado.
