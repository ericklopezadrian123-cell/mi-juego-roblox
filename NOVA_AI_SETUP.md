# Configuración de NOVA IA

NOVA usa la API de OpenAI desde el servidor de Render. La clave nunca debe aparecer en archivos `public/`, HTML, JavaScript del navegador ni en GitHub.

## Variables de entorno en Render

En Render → servicio web → Environment, configura:

### Conversación inteligente

- `NOVA_AI_API_KEY`: clave privada de API.
- `NOVA_AI_MODEL` (opcional): modelo de texto habilitado en tu cuenta. Si se omite, el servidor usa `gpt-6.2-sol`.

La conversación utiliza la **Responses API** (`/v1/responses`) y tiene habilitada la herramienta de búsqueda web. El historial enviado por el navegador se limita a los últimos 10 mensajes y cada mensaje a 5.000 caracteres.

### Generación de imágenes

- `NOVA_IMAGE_API_KEY` (opcional): clave privada separada para imágenes. Si se omite, NOVA usa `NOVA_AI_API_KEY`.
- `NOVA_IMAGE_MODEL` (opcional): modelo GPT Image habilitado en tu cuenta. Si se omite, usa `gpt-image-2.5-flare`.

La generación utiliza `/v1/images/generations`, devuelve PNG de 1024 × 1024 y usa calidad media por defecto.

## Cómo probarlo

- Conversación: escribe `nova` seguido de una pregunta o mensaje largo.
- Imagen: escribe, por ejemplo, `nova crea una imagen de una ciudad futurista al atardecer`.

## Seguridad, límites y costos

- Chat: máximo 12 solicitudes por IP cada minuto.
- Imágenes: máximo 3 solicitudes por IP cada 10 minutos.
- Las dos funciones requieren una suscripción activa de NOVA IA.
- La API puede generar cargos. Un adulto responsable debe administrar la cuenta del proveedor, revisar los precios y establecer límites de gasto antes de habilitarla.
- Puede ser necesario completar la verificación de la organización para usar modelos GPT Image.
- No compartas la clave API en chats, capturas, repositorios ni código del navegador.

Las órdenes locales del avatar y las demás funciones de STUDIO BLOX siguen separadas de la API.
