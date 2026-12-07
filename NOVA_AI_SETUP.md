# Configuración de los dos servicios de NOVA

En Render → servicio web → Environment, configura las variables:

## Conversación inteligente

- `NOVA_AI_API_KEY`: clave privada de OpenAI.
- `NOVA_AI_MODEL`: modelo de texto disponible en tu cuenta y compatible con Chat Completions.
- `NOVA_AI_BASE_URL` (opcional): URL completa del endpoint Chat Completions. Si se omite, usa el endpoint estándar de OpenAI.

## Generación de imágenes

- `NOVA_IMAGE_MODEL` (opcional): modelo de imágenes. Si se omite, NOVA usa `gpt-image-2.6-flare`.
- `NOVA_IMAGE_API_KEY` (opcional): clave privada de OpenAI para imágenes. Si se omite, NOVA intenta usar `NOVA_AI_API_KEY`.
- La generación de imágenes usa el endpoint oficial `/v1/images/generations`.

## Cómo usarlo

- Conversación: escribe `nova` seguido de tu mensaje.
- Imagen: escribe, por ejemplo, `nova crea una imagen de una ciudad futurista al atardecer`.
- NOVA devuelve la imagen dentro del chat. La salida se genera como PNG de 1024 × 1024.

## Seguridad y límites

No pongas la clave en archivos `public/`, HTML ni JavaScript del navegador. No la subas a GitHub.
La API de chat limita cada IP a 12 consultas por minuto. La generación de imágenes limita cada IP a 3 solicitudes cada 10 minutos y cada descripción a 1.200 caracteres.
Las dos funciones requieren una suscripción activa de NOVA IA. El uso de la API puede generar cargos; un adulto debe gestionar la cuenta del proveedor, revisar precios y configurar límites de gasto antes de activar las funciones.
Las órdenes del avatar y las funciones locales existentes siguen funcionando sin los servicios externos.
