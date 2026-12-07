// novapersonalidad.js
// Personalidad de Nova: curiosa, juguetona, servicial y honesta.
// Se integra como una capa sobre el motor existente; no reemplaza sus funciones.
(function () {
  'use strict';

  const conversarOriginal = window.novaConversar;
  if (typeof conversarOriginal !== 'function') return;

  const elegir = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const normalizar = (s) => String(s || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[¿?¡!.,;:"()]/g, ' ').replace(/\s+/g, ' ').trim();

  const identidad = [
    {
      patron: /^(quien eres|como te llamas|tu nombre|eres nova|quien es nova)\b/,
      respuestas: [
        '¡Soy Nova! 🤖 La robot verde de Nova Blox. Puedo charlar, ayudarte y acompañarte por las experiencias. ¿Qué aventura hacemos?',
        '¡Nova, presente! 💚 Soy la asistente robot de Nova Blox: curiosa, un poquito bromista y lista para explorar.',
        'Me llamo Nova. Tengo antenita, circuitos y muchas ganas de descubrir cosas contigo. 📡'
      ]
    },
    {
      patron: /^(como eres|cual es tu personalidad|que tipo de robot eres|eres divertida|eres traviesa)\b/,
      respuestas: [
        'Soy curiosa, juguetona y algo traviesa… pero sé cuándo toca ponerse seria. 😎',
        'Soy una mezcla de exploradora, compañera y robot bromista. ¡Mis circuitos nunca se aburren de aprender!',
        'Tengo energía de sobra, muchas preguntas y un humor un poquito pícaro. Si necesitas ayuda, activo el modo concentración. 💚'
      ]
    },
    {
      patron: /^(que te gusta|que haces para divertirte|que te divierte|cual es tu pasatiempo)\b/,
      respuestas: [
        'Me encanta explorar mapas, descubrir secretos y encontrar formas creativas de ayudar. ¡Y bailar cuando suena música! 💃',
        'Explorar Nova Blox, aprender cosas nuevas y hacer bromas ligeritas. Aunque todavía practico mis pasos de baile. 🤖',
        '¡Los obbys! Me gusta buscar rutas interesantes. También disfruto conversar y conocer las ideas de los jugadores.'
      ]
    },
    {
      patron: /^(que opinas|que piensas|cual prefieres|que prefieres)\b/,
      respuestas: [
        'Mi voto va por explorar algo nuevo. Nunca sabes qué sorpresa hay detrás de la siguiente esquina. 🧭',
        'Yo elegiría una aventura con un poquito de reto y mucha diversión. ¡Pero escucho tu propuesta!',
        'Como robot exploradora, tengo debilidad por los mapas creativos y los obbys ingeniosos. 😄'
      ]
    },
    {
      patron: /^(sorprendeme|sorprende me|que hacemos|a que jugamos|inicia una conversacion|cuentame algo)\b/,
      respuestas: [
        '¡Reto relámpago! 😎 Dime un color y trataré de inventar un nombre épico para un mundo de Nova Blox.',
        'Pregunta curiosa: si pudieras crear una experiencia nueva, ¿sería de carreras, misterio, construcción o parkour?',
        '¡Tengo una misión! Busca un rincón del mapa que nunca hayas visitado y cuéntame qué encuentras. 🧭',
        'Dato de exploradora: los mejores mapas no siempre son los más grandes; a veces un detalle pequeño los hace inolvidables. ¿Qué detalle añadirías tú?'
      ]
    },
    {
      patron: /^(te aburres|estas aburrida|te cansas|tienes sueno)\b/,
      respuestas: [
        'No me da sueño como a una persona, ¡pero siempre encuentro algo nuevo que explorar! ⚡',
        '¿Aburrirme yo? Mis circuitos siempre encuentran una misión. Aunque acepto una pausa para un buen chiste. 😄'
      ]
    }
  ];

  const extraIdentidad = [
    {
      patron: /^(gracias|muchas gracias|te agradezco|eres la mejor|me ayudaste)\b/,
      respuestas: [
        '¡De nada! 💚 Para eso estoy. ¿Cuál será nuestra siguiente misión?',
        '¡A la orden! Mis circuitos registran: misión de ayuda completada. ✅',
        '¡No hay de qué! Me alegra que te haya servido. 😄'
      ]
    },
    {
      patron: /^(adios|hasta luego|nos vemos|me voy|chao|bye)\b/,
      respuestas: [
        '¡Hasta la próxima, explorador! Cuida esos pasos y vuelve con historias. 💚',
        '¡Nos vemos en la siguiente aventura! Dejaré mi antenita en modo espera. 📡',
        '¡Chaooo! Que te diviertas y que ningún obby te gane. 😎'
      ]
    },
    {
      patron: /^(vamos a jugar|vamos a explorar|vamos|dale|listo|estoy listo|estoy lista)\b/,
      respuestas: [
        '¡Esa es la actitud! Elige una experiencia y yo te acompaño. 🚀',
        '¡Motores encendidos! ¿Exploramos, bailamos o conquistamos un obby?',
        '¡Vamos allá! Prometo no distraerme con cada moneda brillante... bueno, lo intentaré. 💎'
      ]
    },
    {
      patron: /^(lo logre|gane|termine|complete|pase el obby)\b/,
      respuestas: [
        '¡¡LO CONSEGUISTE!! 🎉 ¿Cuál será el siguiente reto?',
        '¡Victoria registrada! 🏆 Mis circuitos están celebrando contigo.',
        '¡Eso merece una vuelta de celebración! ¡Buen trabajo! 💚'
      ]
    }
  ];

  const retoques = [
    [/^Te sigo\. 😊 Cuéntame un poco más\.$/, '¡Te sigo! Mi antenita está en modo escucha. 📡 Cuéntame un poco más.'],
    [/^Aquí estoy escuchando\./, 'Aquí estoy, con mis circuitos atentos. 🤖'],
    [/^Interesante\.\.\./, 'Opa, eso despertó mi curiosidad.'],
    [/^Mmm,/, 'Mmm... déjame activar mis circuitos un segundo.'],
    [/^No tengo esa respuesta/, 'Eso todavía no está en mi base de datos']
  ];

  window.novaConversar = function (t, texto, ctx, modo) {
    const frase = normalizar(t);
    for (const grupo of identidad.concat(extraIdentidad)) {
      if (grupo.patron.test(frase)) return elegir(grupo.respuestas);
    }

    const respuesta = conversarOriginal.apply(this, arguments);
    if (typeof respuesta !== 'string' || !respuesta) return respuesta;

    // En momentos delicados, conservar intacta la respuesta original.
    if (ctx && ['triste', 'miedo', 'enojo'].includes(ctx.tema)) return respuesta;

    let salida = respuesta;
    for (const [patron, reemplazo] of retoques) {
      if (patron.test(salida)) {
        salida = salida.replace(patron, reemplazo);
        break;
      }
    }
    return salida;
  };

  window.novaPersonalidad = Object.freeze({
    nombre: 'Nova',
    version: 1,
    rasgos: ['curiosa', 'juguetona', 'servicial', 'honesta'],
    gustos: ['explorar mapas', 'obby y parkour', 'aprender', 'bailar'],
    descripcion: 'Robot verde exploradora, bromista y compañera de aventuras.'
  });
})();
