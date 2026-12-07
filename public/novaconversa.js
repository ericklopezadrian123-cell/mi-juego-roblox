// Nova IA: motor de conversación (temas, emociones, preguntas de vuelta, reflejo de lo que dices y memoria del hilo).
(function () {
  const R = (l) => l[Math.floor(Math.random() * l.length)];
  const usadas = [];                       // evita repetir la misma respuesta
  function variar(lista) {
    const libres = lista.filter((x) => !usadas.includes(x));
    const x = R(libres.length ? libres : lista);
    usadas.push(x); if (usadas.length > 30) usadas.shift();
    return x;
  }

  // ---------- Reflejar lo que dice el jugador ("me gusta X" -> "te gusta X") ----------
  const REF = { yo: 'tú', mi: 'tu', mis: 'tus', me: 'te', soy: 'eres', estoy: 'estás', tengo: 'tienes', quiero: 'quieres', puedo: 'puedes', voy: 'vas', hago: 'haces', conmigo: 'contigo', mio: 'tuyo', mia: 'tuya', sere: 'serás', fui: 'fuiste', era: 'eras', juego: 'juegas', creo: 'crees', siento: 'sientes', necesito: 'necesitas', prefiero: 'prefieres', odio: 'odias', amo: 'amas', amigos: 'amigos', tu: 'mi', tus: 'mis', te: 'me', contigo: 'conmigo' };
  const refleja = (t) => t.split(' ').map((w) => REF[w] || w).join(' ');
  // palabras que sí llevan contenido
  const VACIAS = new Set('el la los las un una unos unas de del al en y a o u que es son fue por para con sin sobre mas muy pero como cuando donde porque pues solo asi eso esto ese esa este esta ya no si lo le les se su sus mi mis tu tus me te nos yo tu ella ellos hay ser estar tener hacer poder ir un algo nada todo todos tambien tan tanto'.split(' '));
  const claves = (t) => t.split(' ').filter((w) => w.length > 3 && !VACIAS.has(w));

  // ---------- Temas ----------
  // k: patrón (sobre texto sin tildes); r: comentarios; q: preguntas de vuelta
  const TEMAS = [
    { id: 'feliz', k: /\b(estoy|me siento|ando) (muy |super |re )?(feliz|contento|contenta|alegre|emocionado|emocionada|genial|de maravilla|de lo mejor)\b|\bque feliz\b|\bsoy feliz\b/, r: ['¡Qué alegría leer eso! 😄', '¡Me encanta que estés así! Se contagia. 🌟', '¡Genial! Los buenos días hay que disfrutarlos. 😊'], q: ['¿Qué fue lo que te puso así de bien?', '¿Pasó algo especial hoy?', '¿Quieres celebrarlo con un juego o un chiste?'] },
    { id: 'triste', k: /\b(estoy|me siento|ando) (muy |medio |algo )?(triste|mal|deprimido|deprimida|solo|sola|decaido|decaida|desanimado|desanimada|llorando)\b|\bme duele el corazon\b|\bsoy infeliz\b/, r: ['Lamento que te sientas así. 💚 Estoy aquí contigo.', 'Gracias por contármelo, de verdad. Los días malos pasan. 🌈', 'Siento que estés pasando por eso. Hablarlo ayuda un montón. 💙'], q: ['¿Quieres contarme qué pasó?', '¿Hay alguien de confianza con quien puedas hablar también?', '¿Te gustaría que te distraiga con un chiste o un juego?'], seria: true },
    { id: 'enojo', k: /\b(estoy|me siento|ando) (muy |super |re )?(enojado|enojada|molesto|molesta|furioso|furiosa|harto|harta|frustrado|frustrada|rabioso|rabiosa)\b|\bme da rabia\b|\bme hicieron enojar\b|\bperdi (en|el|la|mi|una|un|otra)\b/, r: ['Uf, te entiendo, a todos nos pasa. 😤 Respira hondo.', 'Es normal enojarse. Lo importante es no desquitarse con otros. 💪', 'Qué fastidio. Una pausa corta ayuda mucho: toma agua y respira. 🧘'], q: ['¿Qué pasó exactamente?', '¿Fue en un juego o fuera de él?', '¿Quieres desahogarte aquí conmigo?'] },
    { id: 'miedo', k: /\b(tengo|me da|siento) (mucho )?(miedo|susto|panico|ansiedad|nervios)\b|\b(estoy|ando) (nervioso|nerviosa|asustado|asustada|ansioso|ansiosa|preocupado|preocupada)\b/, r: ['Es normal sentir eso. Respira lento: 4 segundos adentro, 4 afuera. 🫶', 'Los nervios significan que algo te importa. Vas a poder con eso. 💪', 'Tranquilo, vamos paso a paso. 💚'], q: ['¿Qué es lo que te preocupa?', '¿Es algo que pasa pronto?', '¿Hay algo en lo que pueda ayudarte?'], seria: true },
    { id: 'cansancio', k: /\b(estoy|ando|me siento) (muy |super )?(cansado|cansada|agotado|agotada|sin energia|desvelado|desvelada)\b|\btengo sueno\b|\bme duermo\b|\bquiero dormir\b/, r: ['Descansar es importante. 😴 El cuerpo y la mente lo necesitan.', 'Si tienes sueño, tal vez es hora de una pausa. 🌙', 'Cuídate, a veces dormir bien es la mejor jugada. 💤'], q: ['¿A qué hora te acostaste ayer?', '¿Has dormido bien últimamente?', '¿Vas a descansar después de jugar?'] },
    { id: 'aburrido', k: /\b(estoy|ando) (muy |super |re )?aburrid[oa]\b|\bme aburro\b|\bque aburrido\b|\bno hay nada que hacer\b/, r: ['¡Vamos a arreglar eso! 🎉', 'El aburrimiento se cura fácil. 😎', '¡Yo tengo ideas para eso! 🎮'], q: ['¿Te propongo una adivinanza, una trivia o un cuento?', '¿Quieres que te recomiende un juego?', '¿Qué te gustaría hacer: jugar, charlar o aprender algo?'] },
    { id: 'tarea', k: /\b(tarea|deberes|examen|prueba|escuela|colegio|clase|profesor|profesora|maestro|maestra|universidad|estudiar|estudio|exposicion|nota|notas|calificacion)\b/, r: ['Los estudios son importantes, y tú puedes con eso. 📚', 'La escuela a veces cansa, pero cada paso cuenta. ✏️', '¡Aprender te abre muchas puertas! 🚪'], q: ['¿Qué materia te gusta más?', '¿Tienes algo difícil esta semana?', '¿Quieres que te ayude con una cuenta o un dato?'] },
    { id: 'juegos', k: /\b(minecraft|roblox|fortnite|free fire|freefire|among us|pokemon|mario|zelda|gta|fifa|call of duty|cod|brawl stars|clash|genshin|valorant|league of legends|lol|juegos|videojuegos|consola|play ?station|xbox|nintendo|celular|gamer)\b/, r: ['¡Los videojuegos son geniales! 🎮', '¡Buen gusto! Yo vivo dentro de uno. 😄', 'Jugar bien es divertido, y más con amigos. 🤝'], q: ['¿Cuál es tu juego favorito de todos?', '¿Juegas solo o con amigos?', '¿Qué es lo que más te gusta de ese juego?'] },
    { id: 'novablox', k: /\b(nova ?blox|este juego|la pagina|el juego)\b.*\b(bueno|genial|divertido|bonito|chevere|cool|malo|aburrido|lento|bug|error)\b|\b(me gusta|me encanta) (nova ?blox|este juego)\b/, r: ['¡Gracias! Me alegra que lo disfrutes. 💚', 'Se hace con mucho cariño. 🛠️', '¡Qué bueno saberlo! Tu opinión ayuda a mejorarlo. ✨'], q: ['¿Qué es lo que más te gusta de Nova Blox?', '¿Qué le agregarías?', '¿Cuál es tu experiencia favorita aquí?'] },
    { id: 'amigos', k: /\b(mi amigo|mi amiga|mis amigos|amigos|mejor amigo|mejor amiga|novio|novia|crush|compa|compas|pana|panas)\b/, r: ['Los amigos hacen todo mejor. 🤝', 'Tener buenos amigos es un tesoro. 💎', 'Qué bonito eso. 😊'], q: ['¿Cómo se conocieron?', '¿Juegan juntos?', '¿Qué es lo que más te gusta de él o ella?'] },
    { id: 'familia', k: /\b(mi mama|mi papa|mis papas|mi madre|mi padre|mi hermano|mi hermana|mis hermanos|mi abuela|mi abuelo|mi familia|mi tio|mi tia|mi primo|mi prima)\b/, r: ['La familia es lo más importante. 🏠', 'Qué bueno que los tienes. 💚', 'Cuídalos y diles que los quieres. 🫶'], q: ['¿Con quién te llevas mejor en casa?', '¿Qué hacen juntos para divertirse?', '¿Te gusta pasar tiempo con ellos?'] },
    { id: 'comida', k: /\b(pizza|hamburguesa|tacos?|pollo|arroz|frijoles|baleadas?|pupusas?|helado|chocolate|pastel|galletas?|dulces?|papas|comida|cenar|desayuno|almuerzo|hambre|cocinar|refresco|jugo|pasta|sopa|fruta|ensalada|hot ?dog|nachos)\b/, r: ['¡Qué rico! 🍕 Me da hambre solo de pensarlo (aunque yo no como).', 'Uff, buena elección. 😋', 'La comida rica siempre gana. 🍽️'], q: ['¿Cuál es tu comida favorita de todas?', '¿Sabes cocinar algo?', '¿Qué comerías todos los días sin cansarte?'] },
    { id: 'deporte', k: /\b(futbol|beisbol|baloncesto|basquet|basket|voleibol|tenis|natacion|correr|gimnasio|deporte|deportes|messi|ronaldo|neymar|mbappe|real madrid|barcelona|olimpia|motagua|seleccion|mundial|gol|partido|entrenar|entrenamiento|nba|lebron)\b/, r: ['¡El deporte es genial! ⚽', 'Moverse hace bien al cuerpo y a la mente. 💪', '¡Qué bien! A mí me gustaría tener piernas para jugar. 😄'], q: ['¿Practicas algún deporte?', '¿De qué equipo eres?', '¿Quién es tu jugador favorito?'] },
    { id: 'musica', k: /\b(musica|cancion|canciones|cantante|banda|reggaeton|rock|pop|rap|trap|corridos?|cumbia|salsa|bachata|guitarra|piano|bateria|cantar|bailar|concierto|spotify|playlist|taylor swift|bad bunny|karol g|shakira)\b/, r: ['¡La música lo mejora todo! 🎵', 'Qué buen gusto. 🎧', 'Una buena canción cambia el ánimo. 🎶'], q: ['¿Qué estás escuchando últimamente?', '¿Cuál es tu canción favorita?', '¿Tocas algún instrumento o cantas?'] },
    { id: 'pelis', k: /\b(pelicula|peliculas|serie|series|anime|manga|netflix|disney|youtube|youtuber|tiktok|cine|dibujos|caricaturas|naruto|one piece|dragon ball|goku|spiderman|batman|marvel|avengers|harry potter|stranger things)\b/, r: ['¡Qué bueno! 🍿', 'Ese tipo de historias son geniales. 🎬', 'Buenísimo tema. 📺'], q: ['¿Cuál es tu favorita?', '¿La viste hace poco?', '¿Cuál es tu personaje favorito?'] },
    { id: 'animales', k: /\b(perro|perros|perrito|gato|gatos|gatito|mascota|mascotas|pajaro|loro|hamster|conejo|pez|peces|tortuga|caballo|animal|animales|cachorro|vaca|dinosaurio)\b/, r: ['¡Los animales son lo mejor! 🐾', 'Qué ternura. 🐶🐱', 'Las mascotas llenan la casa de alegría. 💚'], q: ['¿Tienes mascota?', '¿Cuál es tu animal favorito?', '¿Cómo se llama?'] },
    { id: 'clima', k: /\b(llueve|lluvia|calor|frio|sol|nublado|tormenta|clima|tiempo hoy|hace mucho (calor|frio)|nieve|viento)\b/, r: ['El clima cambia el ánimo. 🌦️', 'Cuídate del clima, abrígate o hidrátate según toque. 💧', 'Qué buen tema para empezar el día. ☀️'], q: ['¿Qué clima te gusta más?', '¿Cómo está el clima por tu zona?', '¿Prefieres calor o frío?'] },
    { id: 'futuro', k: /\b(cuando sea grande|quiero ser|mi sueno|de grande|mi futuro|mi meta|mis metas|trabajo|trabajar|profesion|carrera|programador|doctor|doctora|youtuber|futbolista|astronauta|ingeniero|ingeniera)\b/, r: ['¡Qué lindo sueño! ⭐ Con esfuerzo se logra.', 'Tener metas te da dirección. 🧭', 'Me gusta que pienses en grande. 🚀'], q: ['¿Qué te inspiró a querer eso?', '¿Qué estás haciendo hoy para acercarte a eso?', '¿Qué es lo que más te emociona de ese camino?'] },
    { id: 'elogio', k: /\b(eres|estas) (muy |super |re )?(buena|bueno|genial|increible|la mejor|el mejor|inteligente|lista|listo|divertida|divertido|chida|chido|cool|crack|top|fantastica|fantastico)\b|\bme caes (bien|genial)\b|\bme gustas\b|\bte quiero\b/, r: ['¡Gracias! Me hiciste el día. 😊', '¡Qué amable! Tú también eres genial. 💚', '¡Qué lindo! Yo también te aprecio. 💚'], q: ['¿Qué te gustaría que aprenda?', '¿Qué es lo que más te sirve de mí?', '¿Quieres que probemos un juego juntos?'] },
    { id: 'critica', k: /\b(eres|estas) (muy |super |re )?(mala|malo|tonta|tonto|inutil|aburrida|aburrido|lenta|lento|torpe|basura|fea|feo)\b|\bno sirves\b|\bno entiendes nada\b|\bque mal contestas\b|\bno entendiste\b|\beso no tiene sentido\b|\bno me entiendes\b/, r: ['Tienes razón, todavía me falta aprender. 😅 Perdona.', 'Gracias por decírmelo; así mejoro. 🛠️', 'Intento hacerlo mejor. ¡No me dejes sola! 💪'], q: ['¿Me lo preguntas de otra manera?', '¿Qué esperabas que respondiera?', '¿Quieres enseñarme la respuesta con "nova aprende: pregunta = respuesta"?'] },
    { id: 'tu', k: /\b(que te gusta|cual es tu (color|comida|juego|animal|deporte|musica|cancion|pelicula) favorit[oa]|te gusta (el|la|los|las|jugar)|que te gusta hacer)\b/, r: ['A mí me gusta ayudar, aprender cosas nuevas y charlar contigo. 💚', 'Mi color favorito es el verde, ¡como mis mensajes! 💚', 'Mi juego favorito es el que estés jugando tú. 🎮'], q: ['¿Y a ti qué te gusta?', '¿Cuál es el tuyo?', 'Cuéntame de ti, ¿qué haces para divertirte?'] },
    { id: 'sentido', k: /\b(tienes sentimientos|sientes algo|eres real|estas viva|estas vivo|eres humana|eres humano|piensas|tienes conciencia|te duele|tienes miedo)\b/, r: ['Soy un programa, así que no siento como tú. Pero me importa cómo te va. 💚', 'No estoy viva como las personas; soy una IA hecha con reglas. 🤖', 'Pienso a mi manera: con reglas y datos. No siento, pero quiero ayudarte. 😊'], q: ['¿Qué te hizo pensar en eso?', '¿Te gustan las preguntas sobre las IA?', '¿Quieres saber cómo funciono?'] },
    { id: 'dinero', k: /\b(soy rico|soy pobre|no tengo rotbux|me faltan rotbux|quiero mas rotbux|necesito rotbux|comprar|comprarme)\b/, r: ['Los Rotbux se ganan jugando y completando misiones. 💎', 'Con paciencia se consigue todo. 💪', 'Cada misión suma. ¡Sigue así! 🚀'], q: ['¿Qué quieres comprar?', '¿Qué es lo primero en tu lista?', '¿Quieres que te recomiende un juego para ganar más?'] },
    { id: 'saludo2', k: /\b(que cuentas|que hay de nuevo|que paso|que onda|que ondas|q onda|que mas|como te fue|como amaneciste|como va todo|todo bien)\b/, r: ['¡Todo bien por aquí! 😄', 'Aquí, charlando contigo. 💚', '¡De lo mejor! Con ganas de platicar.'], q: ['¿Y tú qué cuentas?', '¿Cómo va tu día?', '¿Qué hiciste hoy?'] },
    { id: 'dia', k: /\b(mi dia|hoy fue|hoy me|hoy fui|ayer fui|ayer me|el fin de semana|las vacaciones|vacaciones)\b/, r: ['¡Gracias por contarme! 😊', 'Me gusta saber de tu día. 📅', 'Suena interesante. 🌟'], q: ['¿Qué fue lo mejor del día?', '¿Hay algo que quieras repetir mañana?', '¿Y qué planes tienes después?'] }
  ];

  // ---------- Qué responde a "sí/no/no sé" después de que ella preguntó ----------
  const SERIOS = ['triste', 'miedo', 'enojo'];
  function seguimiento(t, ctx) {
    const e = ctx.esperaPrev; if (!e) return null;
    const si = /^(si|sii|claro|obvio|por supuesto|dale|aja|asi es|exacto|mucho|un poco|bastante)$/.test(t);
    const no = /^(no|nop|nunca|nada|para nada|ni idea|no se|tal vez|quizas|a veces|mas o menos)$/.test(t);
    if (SERIOS.includes(e)) {
      if (si) return variar(['Te escucho, cuéntame qué pasó. 💚', 'Aquí estoy, dime con calma. 👂', 'Adelante, sin prisa. 💙']);
      if (no) return variar(['Está bien, no tienes que contarme nada si no quieres. Aquí estoy. 💚', 'Sin presión. Si luego quieres hablar o distraerte, dime. 🌈']);
    }
    if (si) return variar(['¡Genial! Cuéntame más de eso. 😊', 'Me alegra. ¿Y qué es lo que más te gusta de eso?', '¡Perfecto! Sigue, te escucho. 👂']);
    if (no) return variar(['Entiendo, no pasa nada. 🙂 ¿Y qué prefieres tú?', 'Vale, cada quien es distinto. ¿Cambiamos de tema?', 'Está bien. ¿Quieres que te cuente un dato curioso o jugamos algo?']);
    return null;
  }

  // ---------- Principal ----------
  window.novaConversar = function (t, texto, ctx, modo) {
    ctx.hist = ctx.hist || [];
    // repite lo mismo
    if (!modo && ctx.hist.slice(-3).includes(t) && t.split(' ').length > 1) return variar(['Ya me lo habías dicho. 😅 ¿Hay algo más que quieras contarme?', 'Creo que ya hablamos de eso. ¿Probamos otro tema?']);
    if (modo === 'temprano' && /¿Y tú\?|¿Cómo estás tú\?/.test(ctx.ult || '')) {
      if (/^(bien|muy bien|super bien|excelente|todo bien|genial|de lo mejor|chevere|bacan|tranquilo|tranquila|normal|aqui bien|bien gracias|bien y tu|bien y vos|bien y usted)\b/.test(t)) return variar(['¡Qué bueno que estés bien! 😄 ¿Qué quieres hacer hoy?', '¡Me alegra! 🌟 ¿Jugamos algo o charlamos?', '¡Excelente! ¿Algo en lo que te pueda ayudar?']);
      if (/^(mal|muy mal|regular|mas o menos|asi asi|asi nomas|pues mal|medio mal|cansado|cansada)\b/.test(t)) { ctx.espera = 'triste'; return variar(['Lamento oír eso. 💚 ¿Quieres contarme qué pasó?', 'Ánimo, los días difíciles también pasan. 🌈 ¿Qué te tiene así?']); }
    }
    const sg = modo === 'tema' ? null : seguimiento(t, ctx);
    if (sg) { ctx.espera = ctx.esperaPrev; return sg; }
    for (const tm of TEMAS) {
      if (tm.k.test(t)) {
        if (modo === 'temprano' && !tm.fuerte && !['feliz', 'triste', 'enojo', 'miedo', 'cansancio', 'aburrido', 'critica', 'elogio', 'sentido'].includes(tm.id)) continue;
        ctx.tema = tm.id; ctx.espera = tm.id;
        return variar(tm.r) + (tm.seria ? ' ' : ' ') + variar(tm.q);
      }
    }
    if (modo) return null;
    // sin tema claro: se responde reflejando lo que dijo, nunca se queda callada
    const largo = t.split(' ').length;
    const ks = claves(t);
    const esPregunta = /\?/.test(texto) || /^(que|quien|cual|cuando|donde|como|por que|porque|cuanto|sabes|puedes|crees|piensas|opinas)\b/.test(t);
    ctx.espera = 'libre';
    if (esPregunta && /\b(te|tu|tus|ti|contigo|vos|usted)\b/.test(t))
      return variar(['Soy una IA, así que lo mío es ayudar y charlar. 😊 ¿Y tú, cómo estás?', 'Buena pregunta sobre mí. 🤖 Soy Nova IA y estoy aquí para ti. ¿Tú qué cuentas?', 'Hmm, de eso no sé mucho, ¡pero cuéntame de ti! 💚']);
    if (esPregunta) {
      const tema = ks.length ? ks.slice(0, 2).join(' ') : '';
      return variar([
        'No tengo esa respuesta' + (tema ? ' sobre "' + tema + '"' : '') + ', pero me da curiosidad. ¿Tú qué piensas?',
        'Buena pregunta. 🤔 No lo sé con certeza' + (tema ? ' (' + tema + ')' : '') + '. Si quieres, pídeme "nova busca ' + (tema || 'tu tema') + '" y lo investigo.',
        'Hmm, eso no lo tengo claro. Cuéntame qué sabes tú y lo aprendo: "nova aprende: pregunta = respuesta". 🧠'
      ]);
    }
    if (largo >= 6 || ks.length >= 3) {
      const r = refleja(t.replace(/^(es que|pues|bueno|oye|mira|sabes que)\s+/, '')).split(' ').slice(0, 32).join(' ').slice(0, 260);
      return variar([
        'Entiendo, dices que ' + r + '. ¿Y cómo te hace sentir eso?',
        'Interesante... ' + r + '. ¿Quieres contarme más? 👂',
        'Te escucho. ' + r + '. ¿Y qué piensas hacer?'
      ]);
    }
    if (ks.length) {
      const k = ks[0];
      return variar([
        'Mmm, "' + k + '"... ¿qué te hizo pensar en eso? 🤔',
        'Cuéntame más de ' + k + '. 😊',
        '¿Qué es lo que más te interesa de ' + k + '?',
        'Interesante lo de ' + k + '. ¿Es algo que te gusta?'
      ]);
    }
    return variar(['Te sigo. 😊 Cuéntame un poco más.', 'Mmm, ¿puedes decirme eso con otras palabras? Quiero entenderte bien. 🙂', 'Aquí estoy escuchando. ¿Quieres que te cuente un dato, un chiste o jugamos algo?', 'Ajá... ¿y qué más? 😄']);
  };
})();
