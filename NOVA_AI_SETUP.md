# NOVA IA — modo generativo conectado

NOVA conserva sus funciones del juego y su cerebro local como respaldo. También puede usar un modelo generativo compatible con la API de chat para crear respuestas originales y mantener el contexto de la conversación.

## Configuración privada en Render

En el servicio web de NOVA BLOX, agrega estas variables de entorno (no las escribas en archivos públicos ni en el chat):

- `NOVA_AI_URL`: dirección de chat completions del proveedor compatible. Para Groq: `https://api.groq.com/openai/v1/chat/completions`.
- `NOVA_AI_KEY`: clave privada del proveedor.
- `NOVA_AI_MODEL`: modelo habilitado en la cuenta del proveedor. Valor inicial sugerido: `openai/gpt-oss-20b`.

La clave se usa únicamente en `server.js`; nunca se envía al navegador. No publiques la clave ni la guardes en GitHub. Pide ayuda a tu madre, padre o tutor para cualquier cuenta de proveedor que requiera registro o aceptación de condiciones.

## Funcionamiento

- `POST /api/nova/chat` recibe el historial reciente y consulta el modelo configurado.
- El servidor añade las instrucciones de personalidad y limita el tamaño y la frecuencia de solicitudes.
- `public/novaia.js` conserva hasta 10 mensajes recientes en memoria temporal de la pestaña para dar contexto.
- Si el servicio no está configurado o falla, NOVA vuelve a su cerebro local.
- El modelo genera texto; las acciones del avatar siguen controladas por el código del juego.

## Límites

El servicio externo puede tener límites gratuitos, colas o errores 429. No es ilimitado ni funciona sin internet. El modelo tampoco puede ejecutar por sí solo acciones del juego ni conocer datos privados del jugador.
