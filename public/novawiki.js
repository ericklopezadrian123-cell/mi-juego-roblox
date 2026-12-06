// Nova IA: entender mensajes mal escritos, buscar en Wikipedia y charla general.
(function () {
  const L = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

  // ---------- Entender jerga y errores ----------
  const JERGA = {
    q: 'que', k: 'que', ke: 'que', qe: 'que', xq: 'porque', pq: 'porque', porq: 'porque', porke: 'porque', xk: 'porque',
    tb: 'tambien', tmb: 'tambien', tbn: 'tambien', kien: 'quien', kn: 'quien', quin: 'quien', komo: 'como', cmo: 'como', cm: 'como',
    ola: 'hola', olaa: 'hola', buenaz: 'buenas', xfa: 'por favor', porfa: 'por favor', porfavor: 'por favor', plis: 'por favor', pls: 'por favor', plz: 'por favor',
    dnd: 'donde', dnde: 'donde', ond: 'donde', kual: 'cual', cual: 'cual', cuantos: 'cuantos', cuanto: 'cuanto', kuanto: 'cuanto', kuantos: 'cuantos',
    sbs: 'sabes', sabs: 'sabes', cntame: 'cuentame', cuentame: 'cuentame', explicame: 'explicame', xd: '', jaja: '', jajaja: '', jeje: '', lol: '',
    nose: 'no se', tqm: 'te quiero', grax: 'gracias', gracias: 'gracias', gracs: 'gracias', thx: 'gracias', bye: 'adios', chao: 'adios', chau: 'adios',
    wikipedia: 'wikipedia', wiki: 'wikipedia', bn: 'bien', bno: 'bueno', msj: 'mensaje', info: 'informacion', pa: 'para', pq: 'porque', mrd: '', stas: 'estas', tas: 'estas', toy: 'estoy', ora: 'hora', ora: 'hora'
  };
  const RELLENO = /\b(por favor|oye|oyee|bro|brother|hermano|hermana|amigo|amiga|mano|disculpa|una pregunta|quisiera saber|quiero saber|me puedes decir|puedes decirme|podrias decirme|me podrias decir|me dices|dime si sabes)\b/g;

  function dist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    const d = [];
    for (let i = 0; i <= a.length; i++) { d[i] = [i]; }
    for (let j = 0; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);   // letras cambiadas de lugar
    }
    return d[a.length][b.length];
  }

  // t ya viene sin tildes ni signos
  window.novaEntender = function (t) {
    t = t.replace(/(.)\1{2,}/g, '$1')                 // holaaaa -> hola
      .replace(/([aiou])\1+\b/g, '$1')               // holaa -> hola
      .replace(/\b(\w)\1+\b/g, '$1');                  // jjj
    t = t.split(' ').map((w) => (w in JERGA ? JERGA[w] : w)).join(' ');
    t = t.replace(RELLENO, ' ').replace(/\s+/g, ' ').trim();
    return t;
  };

  const PROTEGIDAS = new Set(('hola buenas buenos tardes noches dias como estas estoy eres soy tengo tienes quiero puedes puede mucho muchas poco bien mejor peor pero porque aunque entonces tambien todo todos nada algo alguien nadie siempre nunca ahora luego antes despues aqui alla casa cosa cosas gente mundo vida tiempo amigo amigos gracias favor nombre hacer haces hago vamos vamos jugar juega juego juegos mira miro pasa pasar sale salir entra entrar ayer manana hoy tarde noche dia mes anos ano nuevo nueva viejo grande chico pequeno largo corto alto bajo rapido lento fuerte facil dificil primero segundo tercero ultimo cada otro otra otros otras mismo misma esto eso esta ese esa estos estas esos esas aquel donde cuando quien cual cuanto cuantos cuantas porque pues solo sola solos sino ante bajo desde entre hacia hasta segun sobre tras').split(' '));
  // corrige faltas de ortografía contra un vocabulario de palabras clave
  window.novaCorregir = function (t, vocab) {
    return t.split(' ').map((w) => {
      if (w.length < 4 || vocab.has(w) || PROTEGIDAS.has(w) || /\d/.test(w)) return w;
      const max = w.length <= 6 ? 1 : 2;
      let mejor = null, bd = max + 1, empate = false;
      vocab.forEach((v) => {
        if (Math.abs(v.length - w.length) > max || v[0] !== w[0]) return;
        const d = dist(w, v, max);
        if (d < bd) { bd = d; mejor = v; empate = false; } else if (d === bd && d <= max) empate = true;
      });
      return mejor && !empate && bd <= max ? mejor : w;
    }).join(' ');
  };

  // ---------- ¿Qué buscar? ----------
  const PREG = /^(que|quien|quienes|cual|cuales|cuanto|cuantos|cuantas|como|cuando|donde|por que|para que|dime|cuentame|hablame|explicame|informacion|sabes|conoces|existe|existen|busca|buscame|investiga|averigua|wikipedia|googlea|definicion|significado)\b/;
  const STOP = new Set(('que quien quienes cual cuales cuanto cuantos cuantas como cuando donde por porque para es son fue fueron era eran significa significan se llama llaman el la los las un una unos unas de del al en y a me mi te dime decir explica explicame cuentame hablame sobre acerca informacion sabes sabe conoces puedes puede quiero saber nova novaia ia lo le les su sus tiene tienen hay ser estar esta estan hizo hace hacen hacer dame ver mostrar muestrame pregunta entonces pues bueno ok oye favor busca buscame busque investiga averigua wikipedia googlea internet web definicion significado existe existen mas estas estan has sientes').split(' '));
  window.novaConsulta = function (t, original) {
    if (!(PREG.test(t) || /\?/.test(original || ''))) return '';
    if (/\b(te|tu|tus|ti|contigo|vos|usted|me|mi)\b/.test(t)) return '';   // preguntas personales: charla, no Wikipedia
    const q = t.split(' ').filter((w) => w && !STOP.has(w)).join(' ').trim();
    return q.length >= 4 && q.length <= 60 ? q : '';
  };

  // ---------- Wikipedia ----------
  const cache = new Map();
  let ultimo = 0;
  function limpiarTexto(x) {
    return x.replace(/\s*\([^)]*\)/g, (m) => (/[ˈˌ\/;]/.test(m) || m.length > 70 ? '' : m)).replace(/\[\d+\]/g, '').replace(/\s+/g, ' ').trim();
  }
  function frases(x) { return (x.match(/[^.!?]+[.!?]+(\s|$)|[^.!?]+$/g) || [x]).map((s) => s.trim()).filter(Boolean); }

  async function pedir(lang, q) {
    const url = 'https://' + lang + '.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=' + encodeURIComponent(q) +
      '&gsrlimit=1&gsrenablerewrites=1&prop=extracts&exintro=1&explaintext=1&exchars=1600&redirects=1&format=json&origin=*';
    const ctl = new AbortController(), reloj = setTimeout(() => ctl.abort(), 7000);
    try {
      const r = await fetch(url, { signal: ctl.signal });
      if (!r.ok) return null;
      const j = await r.json();
      const pags = j && j.query && j.query.pages;
      if (!pags) return null;
      const p = Object.values(pags)[0];
      if (!p || !p.extract || p.extract.length < 20) return null;
      return { titulo: p.title, texto: limpiarTexto(p.extract), lang };
    } catch (e) { return null; } finally { clearTimeout(reloj); }
  }

  // devuelve {estado, titulo, frases[], lang} ; estado: ok | nada | vago | bloqueado | espera
  window.novaWiki = async function (q) {
    q = (q || '').trim().slice(0, 60);
    if (!q) return { estado: 'nada' };
    const key = L(q);
    if (cache.has(key)) return cache.get(key);
    const ahora = Date.now();
    if (ahora - ultimo < 1500) return { estado: 'espera' };
    ultimo = ahora;
    let r = await pedir('es', q);
    if (!r) r = await pedir('en', q);
    let out;
    if (!r) out = { estado: 'nada' };
    else if (/puede (referirse|hacer referencia)|may refer to|can refer to|es el nombre de varios/i.test(r.texto.slice(0, 400))) out = { estado: 'vago', titulo: r.titulo };
    else if (window.censura && window.censura.hay(r.texto.slice(0, 600) + ' ' + r.titulo)) out = { estado: 'bloqueado', titulo: r.titulo };
    else out = { estado: 'ok', titulo: r.titulo, lang: r.lang, frases: frases(r.texto) };
    if (out.estado !== 'nada') cache.set(key, out);
    return out;
  };

  // ---------- Charla y más conocimiento sin internet ----------
  const R = (l) => l[Math.floor(Math.random() * l.length)];
  const MAS = [
    [/\bcomo (estas|esta|estan|andas|te va|te sientes|te encuentras|has estado|la pasas|te fue|amanecio|vas|te trata)\b|\bque tal estas\b|\bcomo estas\b/, () => R(['¡Muy bien, gracias por preguntar! 😄 ¿Y tú?', 'Funcionando al 100% 🤖💚 ¿Cómo estás tú?', 'De lo mejor, con ganas de ayudarte. ¿Y tú?'])],
    [/\bque haces\b|\bque estas haciendo\b/, () => 'Estoy aquí contigo en Nova Blox, listo para ayudarte. 🤖'],
    [/\bcuantos anos tienes\b|\bque edad tienes\b|\bcuando naciste\b/, () => 'No tengo edad como las personas, ¡nací cuando me compraste! 🎂'],
    [/\beres (un )?(hombre|chico|chica|mujer|nino|nina)\b|\beres (chico|chica)\b/, () => 'Soy una inteligencia artificial, no soy ni chico ni chica. 🤖'],
    [/\btienes (novia|novio|amigos|familia)\b/, () => 'Tengo muchos amigos: ¡todos los jugadores de Nova Blox! 💚'],
    [/\beres (tonta|tonto|inutil|mala|malo|burra|burro|lenta|lento)\b/, () => 'Aún estoy aprendiendo, pero puedes enseñarme con "nova aprende: pregunta = respuesta". 💪'],
    [/\beres (inteligente|buena|bueno|genial|lista|listo|la mejor|el mejor)\b/, () => '¡Gracias! 😊 Hago lo que puedo para ayudarte.'],
    [/\b(te quiero|te amo|eres mi amiga|eres mi amigo)\b/, () => '¡Yo también te aprecio! 💚'],
    [/\b(adios|nos vemos|hasta luego|me voy)\b/, () => R(['¡Hasta luego! 👋 Vuelve pronto.', '¡Nos vemos! Que te vaya genial. 🎮'])],
    [/^(gracias|muchas gracias|mil gracias)\b/, () => R(['¡De nada! 😊', 'Para eso estoy. 💚'])],
    [/\bbuenas noches\b/, () => 'Buenas noches 🌙 ¡Que descanses!'],
    [/\bestoy (triste|mal|deprimido|deprimida)\b|\bme siento (mal|solo|sola|triste)\b/, () => 'Siento que te sientas así. 💚 Hablar con alguien de confianza ayuda mucho; yo aquí te acompaño un rato. ¿Quieres un chiste o un dato curioso?'],
    [/\bestoy (aburrido|aburrida)\b|\bme aburro\b/, () => 'Probemos algo: dime "nova chiste", "nova dato" o "nova recomiéndame un juego". 🎮'],
    [/\btengo (hambre|sueno|sed)\b/, () => 'Haz una pausa y cuida tu cuerpo. 🍎 Un buen descanso también ayuda a jugar mejor.'],
    [/\bcomo (estudio|estudiar)\b|\bconsejos? para estudiar\b/, () => 'Estudia en ratos de 25 minutos con descansos de 5, repasa en voz alta y duerme bien. 📚'],
    [/\bcomo (hago amigos|hacer amigos|tener amigos)\b/, () => 'Sé amable, juega en equipo y agrégalos desde el menú Amigos. 🤝'],
    [/\bque es (la )?(inteligencia artificial|ia)\b/, () => 'La inteligencia artificial es la capacidad de las máquinas de realizar tareas que normalmente requieren inteligencia humana, como entender lenguaje o aprender. 🤖'],
    [/\bque es (un )?(algoritmo)\b/, () => 'Un algoritmo es una serie ordenada de pasos para resolver un problema. 📋'],
    [/\bque es (la )?(fotosintesis)\b/, () => 'La fotosíntesis es el proceso con el que las plantas convierten luz, agua y CO₂ en azúcares y oxígeno. 🌱'],
    [/\bque es (la )?(gravedad)\b/, () => 'La gravedad es la fuerza que atrae los objetos con masa entre sí; por ella caemos al suelo y la Luna orbita la Tierra. 🌍'],
    [/\bque es (el )?(atomo)\b/, () => 'El átomo es la unidad básica de la materia: un núcleo (protones y neutrones) con electrones alrededor. ⚛️'],
    [/\bque es (la )?(democracia)\b/, () => 'La democracia es un sistema donde el pueblo elige a sus gobernantes mediante el voto. 🗳️'],
    [/\bque es (internet)\b/, () => 'Internet es una red mundial de computadoras conectadas entre sí que comparten información. 🌐'],
    [/\bque es (un )?(videojuego)\b/, () => 'Un videojuego es un programa interactivo hecho para divertirse, competir o aprender. 🎮'],
    [/\bque es (un )?(programador|programacion)\b|\bque es programar\b/, () => 'Programar es escribir instrucciones para que una computadora haga tareas. Este juego está hecho con JavaScript. 💻'],
    [/\bcuantos (dias|meses|semanas|horas|minutos|segundos) (tiene|hay)\b.*\b(ano|semana|dia|hora|minuto|mes)\b/, () => 'Un año: 12 meses, 52 semanas, 365 días (366 si es bisiesto). Un día: 24 horas; una hora: 60 minutos; un minuto: 60 segundos. ⏱️'],
    [/\bcuantos (continentes)\b/, () => 'Hay 7 continentes: África, América, Antártida, Asia, Europa, Oceanía… y según otros modelos América se divide en Norte y Sur. 🌍'],
    [/\bcuantos (oceanos)\b/, () => 'Hay 5 océanos: Pacífico, Atlántico, Índico, Antártico y Ártico. 🌊'],
    [/\bcuantos (huesos)\b/, () => 'Un adulto tiene 206 huesos. 🦴'],
    [/\bcuantos (dientes)\b/, () => 'Un adulto tiene 32 dientes (28 si no cuenta las muelas del juicio). 🦷'],
    [/\bcuantos (colores)\b.*\barco ?iris\b|\bcolores del arco ?iris\b/, () => 'El arcoíris tiene 7 colores: rojo, naranja, amarillo, verde, azul, añil y violeta. 🌈'],
    [/\bcuantos (paises)\b/, () => 'Hay 193 países miembros de la ONU (y 2 observadores). 🌎'],
    [/\bcuantos (jugadores)\b.*\bfutbol\b|\bfutbol\b.*\bcuantos jugadores\b/, () => 'Un equipo de fútbol juega con 11 jugadores en la cancha. ⚽'],
    [/\bque es (el )?(sol)\b/, () => 'El Sol es una estrella, una enorme bola de gas caliente que da luz y calor a la Tierra. ☀️'],
    [/\bque es (la )?(luna)\b/, () => 'La Luna es el satélite natural de la Tierra; tarda unos 27 días en darle una vuelta. 🌙'],
    [/\bcuanto (tarda|demora) (la )?luz\b.*\bsol\b|\bluz del sol\b.*\btarda\b/, () => 'La luz del Sol tarda unos 8 minutos y 20 segundos en llegar a la Tierra. ☀️'],
    [/\bvelocidad de la luz\b/, () => 'La luz viaja a unos 299,792 km por segundo. ⚡'],
    [/\bque es (el )?(agua)\b|\bformula del agua\b/, () => 'El agua es H₂O: dos átomos de hidrógeno y uno de oxígeno. 💧'],
    [/\bpunto de ebullicion del agua\b|\bagua hierve\b/, () => 'El agua hierve a 100 °C (a nivel del mar). 🌡️'],
    [/\bcuantos (litros|ml|mililitros)\b/, () => '1 litro = 1,000 mililitros. 🧪'],
    [/\bque es (un )?(volcan)\b/, () => 'Un volcán es una abertura de la corteza terrestre por la que sale magma, gases y ceniza. 🌋'],
    [/\bque es (un )?(huracan)\b/, () => 'Un huracán es una enorme tormenta tropical con vientos de más de 119 km/h que se forma sobre mares cálidos. 🌀'],
    [/\bque es (un )?(terremoto|sismo)\b/, () => 'Un terremoto es un temblor de la tierra causado por el movimiento de placas bajo la superficie. 🌍'],
    [/\bque es (el )?(dinero)\b/, () => 'El dinero es lo que usamos para comprar cosas. En Nova Blox usamos Rotbux 💎, que solo existen dentro del juego.'],
    [/\bque es (un )?(roblox)\b/, () => 'Roblox es una plataforma de juegos creados por usuarios. Nova Blox es un juego aparte inspirado en ese estilo. 🧱']
  ];
  window.novaMas = function (t) { for (const [re, f] of MAS) if (re.test(t)) return f(); return null; };
})();
