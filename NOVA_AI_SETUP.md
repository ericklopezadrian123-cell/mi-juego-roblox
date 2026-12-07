# Configuración del cerebro conversacional de NOVA

En Render → servicio web → Environment, configura estas variables:

- `NOVA_AI_API_KEY`: clave privada del proveedor compatible con Chat Completions.
- `NOVA_AI_MODEL`: identificador del modelo disponible en tu proveedor.
- `NOVA_AI_BASE_URL` (opcional): URL completa del endpoint Chat Completions. Si se omite, usa el endpoint estándar de OpenAI.

No pongas la clave en archivos `public/`, HTML ni JavaScript del navegador. No la subas a GitHub.
El modelo puede tener costes y límites propios del proveedor. Configura límites de gasto en la cuenta del proveedor.

La API de NOVA limita cada IP a 12 solicitudes por minuto y cada mensaje a 5.000 caracteres. Las órdenes del avatar y las funciones locales existentes siguen funcionando sin el modelo.
