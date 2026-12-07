# NOVA IA — modo local

NOVA funciona con código propio dentro del navegador. No necesita una API de OpenAI, una clave API ni saldo de proveedor externo.

## Componentes

- `public/novaia.js`: coordina la conversación, la memoria que el jugador enseña y las acciones del avatar.
- `public/novawiki.js`: normaliza abreviaciones y errores frecuentes; permite consultar Wikipedia cuando hay conexión.
- `public/novasaber.js`: biblioteca local de conocimientos, cálculos, traducciones y datos.
- `public/novacharla.js` y `public/novaconversa.js`: conversación, seguimiento de temas y respuestas sociales.
- `public/novapersonalidad.js`: identidad y estilo de NOVA.

## Enseñarle cosas

En el chat escribe:

`nova aprende: pregunta = respuesta`

NOVA guarda hasta 60 pares de aprendizaje en el almacenamiento local del navegador de ese dispositivo. No es entrenamiento automático de un modelo: son respuestas que el jugador le enseña.

Para reiniciar el contexto de la charla:

`nova olvida contexto`

Para borrar lo que le enseñaron:

`nova olvida todo`

## Límites del modo local

- Responde con reglas, conocimientos escritos y lo que el jugador le enseñe; no tiene razonamiento general ilimitado.
- Wikipedia necesita internet.
- La generación de imágenes no está activa sin conectar un servicio específico de imágenes.
- La memoria de aprendizaje queda en el navegador/dispositivo y no se sincroniza automáticamente entre dispositivos.
- Las acciones del avatar y del juego siguen funcionando localmente.

## Seguridad

No guardes contraseñas, claves API, datos bancarios ni información privada en la memoria de NOVA.