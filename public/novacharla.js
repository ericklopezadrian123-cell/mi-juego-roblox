// Nova IA: charla con contexto, juegos, conversiones, fechas, cuentos y datos del jugador.
(function () {
  const R = (l) => l[Math.floor(Math.random() * l.length)];
  const L = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').replace(/\s+/g, ' ').trim();
  const num = (n) => (Math.round(n * 1000) / 1000).toLocaleString('es');
  const store = {
    get() { try { return JSON.parse(localStorage.getItem('sb_novaia_user') || '{}'); } catch (e) { return {}; } },
    set(o) { try { localStorage.setItem('sb_novaia_user', JSON.stringify(o)); } catch (e) {} }
  };
  let pend = null;      // juego esperando respuesta
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

  // ---------- Juegos ----------
  const ADIV = [
    ['Oro parece, plata no es. ¿Qué es?', ['platano', 'banano', 'banana'], 'el plátano'],
    ['Blanca por dentro, verde por fuera. Si quieres que te lo diga, espera. ¿Qué es?', ['pera'], 'la pera'],
    ['Tiene agujas pero no pincha, tiene números pero no cuenta. ¿Qué es?', ['reloj'], 'el reloj'],
    ['Vuela sin alas, silba sin boca, azota sin manos y tú no lo ves. ¿Qué es?', ['viento', 'aire'], 'el viento'],
    ['Cuanto más le quitas, más grande se hace. ¿Qué es?', ['hoyo', 'agujero', 'hueco'], 'el hoyo'],
    ['Tengo ciudades pero no casas, montañas pero no árboles y agua pero no peces. ¿Qué soy?', ['mapa'], 'el mapa'],
    ['Siempre va, nunca vuelve, y si te alcanza, te mueres. ¿Qué es?', ['tiempo'], 'el tiempo'],
    ['Tiene cuatro patas pero no camina, y tú te sientas en él. ¿Qué es?', ['silla'], 'la silla'],
    ['Es redondo, tiene números y suena cuando es la hora. ¿Qué es?', ['reloj'], 'el reloj'],
    ['Entre más grande soy, menos se ve de mí. ¿Qué soy?', ['oscuridad'], 'la oscuridad'],
    ['Lo tienes y no lo ves, lo usas y se te va, lo pierdes y no vuelve. ¿Qué es?', ['tiempo', 'vida'], 'el tiempo'],
    ['Se moja mientras seca. ¿Qué es?', ['toalla'], 'la toalla'],
    ['Tiene ojos y no ve, tiene agua y no bebe. ¿Qué es?', ['coco'], 'el coco'],
    ['Soy alto cuando joven y bajo cuando viejo. ¿Qué soy?', ['vela'], 'la vela'],
    ['Zumba que zumba, con alas y miel. ¿Quién es?', ['abeja'], 'la abeja'],
    ['Cuando me alimentas vivo, cuando me das agua muero. ¿Qué soy?', ['fuego'], 'el fuego'],
    ['Blanco como la leche, frío como el hielo, cae del cielo en invierno. ¿Qué es?', ['nieve'], 'la nieve'],
    ['Tiene dientes y no come, tiene cabeza y no es persona. ¿Qué es?', ['ajo', 'peine'], 'el peine o el ajo'],
    ['Tiene un ojo y no puede ver. ¿Qué es?', ['aguja'], 'la aguja'],
    ['Corre sin pies, tiene cama pero no duerme, tiene boca y no habla. ¿Qué es?', ['rio'], 'el río']
  ];
  const TRIV = [
    ['¿Cuál es el planeta más grande del sistema solar?', ['jupiter'], 'Júpiter'],
    ['¿Cuántos lados tiene un hexágono?', ['6', 'seis'], '6'],
    ['¿Cuál es el océano más grande?', ['pacifico'], 'el Pacífico'],
    ['¿Quién pintó la Mona Lisa?', ['leonardo', 'da vinci', 'davinci'], 'Leonardo da Vinci'],
    ['¿Cuántos jugadores hay en un equipo de fútbol en la cancha?', ['11', 'once'], '11'],
    ['¿Cuál es la capital de Honduras?', ['tegucigalpa'], 'Tegucigalpa'],
    ['¿Qué gas respiramos para vivir?', ['oxigeno'], 'el oxígeno'],
    ['¿Cuántos días tiene un año bisiesto?', ['366'], '366'],
    ['¿Cuál es el animal terrestre más grande?', ['elefante'], 'el elefante'],
    ['¿Cuántos colores tiene el arcoíris?', ['7', 'siete'], '7'],
    ['¿Cuál es la capital de Francia?', ['paris'], 'París'],
    ['¿Cuánto es 9 por 8?', ['72'], '72'],
    ['¿Qué planeta es conocido como el planeta rojo?', ['marte'], 'Marte'],
    ['¿Cuántos huesos tiene un adulto?', ['206'], '206'],
    ['¿En qué continente está Egipto?', ['africa'], 'África'],
    ['¿Cuál es el metal líquido a temperatura ambiente?', ['mercurio'], 'el mercurio'],
    ['¿Cuántos minutos tiene una hora?', ['60', 'sesenta'], '60'],
    ['¿Cuál es el río más largo de América del Sur?', ['amazonas'], 'el Amazonas'],
    ['¿Quién escribió Don Quijote de la Mancha?', ['cervantes'], 'Miguel de Cervantes'],
    ['¿Cuál es el idioma más hablado del mundo por hablantes nativos?', ['chino', 'mandarin'], 'el chino mandarín'],
    ['¿Cuál es la capital de Argentina?', ['buenos aires'], 'Buenos Aires'],
    ['¿Cuántas patas tiene una araña?', ['8', 'ocho'], '8'],
    ['¿Qué parte del cuerpo bombea la sangre?', ['corazon'], 'el corazón'],
    ['¿Cuál es el país más grande del mundo?', ['rusia'], 'Rusia'],
    ['¿Cuánto es 15 + 27?', ['42'], '42'],
    ['¿Cuál es el satélite natural de la Tierra?', ['luna'], 'la Luna'],
    ['¿Qué instrumento tiene teclas blancas y negras?', ['piano'], 'el piano'],
    ['¿Cuántos meses tienen 28 días?', ['12', 'doce', 'todos'], 'los 12 (todos tienen al menos 28)'],
    ['¿Qué animal es el rey de la selva?', ['leon'], 'el león'],
    ['¿Cuál es el hueso más largo del cuerpo?', ['femur'], 'el fémur']
  ];
  const TRABA = ['Tres tristes tigres tragaban trigo en un trigal.', 'Pablito clavó un clavito, ¿qué clavito clavó Pablito?', 'El cielo está enladrillado, ¿quién lo desenladrillará? El desenladrillador que lo desenladrille buen desenladrillador será.', 'Pedro Pérez pintor pinta paisajes por poco precio para poder partir a Portugal.', 'Si Pancha plancha con cuatro planchas, ¿con cuántas planchas plancha Pancha?', 'Compré pocas copas, pocas copas compré; como compré pocas copas, pocas copas pagué.', 'Erre con erre cigarro, erre con erre barril; rápido ruedan los carros cargados de azúcar al ferrocarril.', 'Un tigre, dos tigres, tres tigres: tres tristes tigres.'];

  function fecha(t) {
    const hoy = new Date(); hoy.setHours(0, 0, 0, 0);
    const f = { navidad: [11, 25], 'nochebuena': [11, 24], 'ano nuevo': [0, 1], halloween: [9, 31], 'dia de reyes': [0, 6], reyes: [0, 6], 'independencia': [8, 15], 'san valentin': [1, 14], 'dia de la madre': [4, 10] };
    const falta = (m, d) => { let x = new Date(hoy.getFullYear(), m, d); if (x < hoy) x = new Date(hoy.getFullYear() + 1, m, d); return Math.round((x - hoy) / 864e5); };
    const m1 = t.match(/(?:cuantos dias faltan?|cuanto falta|faltan? cuantos dias) para (?:la |el |mi )?(.{3,25})$/);
    if (m1) {
      const nom = m1[1].trim();
      for (const k in f) if (nom.includes(k)) { const n = falta(...f[k]); return n === 0 ? '¡Es hoy! 🎉' : 'Faltan ' + n + ' días para ' + k + '. 📅'; }
      if (/cumple/.test(nom)) { const c = store.get().cumple; if (!c) return 'Aún no sé tu cumpleaños. Dime: "mi cumpleaños es el 5 de marzo". 🎂'; const n = falta(c[1], c[0]); return n === 0 ? '¡Hoy es tu cumpleaños! 🎂🎉' : 'Faltan ' + n + ' días para tu cumpleaños. 🎂'; }
      const d = nom.match(/(\d{1,2}) de (\w+)/);
      if (d && MESES.includes(d[2])) return 'Faltan ' + falta(MESES.indexOf(d[2]), +d[1]) + ' días. 📅';
    }
    if (/\bque dia (sera|es) manana\b|\bque dia fue ayer\b/.test(t)) {
      const x = new Date(); x.setDate(x.getDate() + (/ayer/.test(t) ? -1 : 1));
      return (/ayer/.test(t) ? 'Ayer fue ' : 'Mañana será ') + x.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' }) + '. 📅';
    }
    const dd = t.match(/\bque dia (?:cae|es|sera) (?:el )?(\d{1,2}) de (\w+)/);
    if (dd && MESES.includes(dd[2])) { const x = new Date(new Date().getFullYear(), MESES.indexOf(dd[2]), +dd[1]); return 'El ' + dd[1] + ' de ' + dd[2] + ' cae ' + x.toLocaleDateString('es', { weekday: 'long' }) + ' este año. 📅'; }
    return null;
  }

  // ---------- Conversión de unidades ----------
  const U = {};
  const add = (grupo, base, nombres) => { for (const n in nombres) nombres[n].split(' ').forEach((a) => { U[a] = { g: grupo, f: +n }; }); };
  add('long', 1, { 1: 'm metro metros', 1000: 'km kilometro kilometros', 0.01: 'cm centimetro centimetros', 0.001: 'mm milimetro milimetros', 1609.344: 'milla millas mi', 0.3048: 'pie pies ft', 0.0254: 'pulgada pulgadas in', 0.9144: 'yarda yardas' });
  add('peso', 1, { 1: 'kg kilo kilos kilogramo kilogramos', 0.001: 'g gramo gramos', 0.45359237: 'lb libra libras', 0.0283495: 'oz onza onzas', 1000: 'tonelada toneladas' });
  add('vol', 1, { 1: 'l litro litros', 0.001: 'ml mililitro mililitros', 3.78541: 'galon galones' });
  add('tiempo', 1, { 1: 's segundo segundos', 60: 'min minuto minutos', 3600: 'hora horas h', 86400: 'dia dias', 604800: 'semana semanas', 2629800: 'mes meses', 31557600: 'ano anos' });
  add('temp', 1, { 1: 'c celsius centigrados', 2: 'f fahrenheit', 3: 'k kelvin' });
  function convertir(t) {
    let m = t.match(/(\d+(?:[.,]\d+)?) ?([a-z]+) (?:a|en|to|son cuantos?|equivalen a|hacia) ([a-z]+)\b/), n, de, a;
    if (m) { n = +m[1].replace(',', '.'); de = m[2]; a = m[3]; }
    else if ((m = t.match(/cuantos? ([a-z]+) (?:son|hay en|tiene|tienen|es|equivale) (?:a )?(\d+(?:[.,]\d+)?) ([a-z]+)/))) { a = m[1]; n = +m[2].replace(',', '.'); de = m[3]; }
    else return null;
    de = de.replace(/^grados?$/, ''); const u1 = U[de], u2 = U[a];
    if (!u1 || !u2 || u1.g !== u2.g) return null;
    let r;
    if (u1.g === 'temp') {
      const c = u1.f === 1 ? n : u1.f === 2 ? (n - 32) * 5 / 9 : n - 273.15;
      r = u2.f === 1 ? c : u2.f === 2 ? c * 9 / 5 + 32 : c + 273.15;
    } else r = n * u1.f / u2.f;
    return '📏 ' + num(n) + ' ' + de + ' = ' + num(r) + ' ' + a;
  }

  // ---------- Cuentos y poemas ----------
  function cuento(nombre) {
    const h = R([nombre || 'Alex', 'una robot llamada Nova', 'un pequeño explorador', 'una valiente aventurera']);
    const lugar = R(['un bosque de bloques de colores', 'una isla flotante', 'una ciudad hecha de neón', 'un castillo en las nubes', 'una cueva llena de cristales']);
    const prob = R(['el tesoro había desaparecido', 'un dragón gruñón bloqueaba el camino', 'las luces del mundo se estaban apagando', 'un puente misterioso se había roto']);
    const amigo = R(['un gato parlante', 'un pollito muy veloz', 'un slime amistoso', 'un viejo mago distraído']);
    const fin = R(['y desde ese día todos supieron que la amistad es el mejor tesoro.', 'y el mundo volvió a brillar más que nunca.', 'y aprendió que con valor y trabajo en equipo todo se puede.', 'y celebraron con una fiesta que duró tres días.']);
    return '📖 Había una vez ' + h + ' que llegó a ' + lugar + ' y descubrió que ' + prob + '. Allí conoció a ' + amigo + ', que le dijo: "Juntos podemos arreglarlo". Probaron mil ideas, se cayeron varias veces y no se rindieron. Al final lo lograron, ' + fin + ' Fin. ✨';
  }
  function poema(x) {
    const p = R([['brillar', 'soñar'], ['volar', 'jugar'], ['reír', 'vivir'], ['luz', 'cruz']]);
    return '🎶 ' + x + ', ' + x + ', qué belleza\n' + 'me hace ' + p[0] + ' con certeza;\n' + 'con ' + x + ' siempre quiero ' + p[1] + ',\n' + 'y a mis amigos lo voy a contar. 💚';
  }

  // ---------- Principal ----------
  window.novaCharla = function (t, texto, ctx) {
    const u = store.get();

    // juego esperando respuesta
    if (pend) {
      const p = pend; pend = null;
      const palabras = t.split(' ').length;
      if (/^(otra|otro|salir|basta|cancela|ya no|no quiero)\b/.test(t)) return 'Vale, lo dejamos. 😄 Pídeme otra cuando quieras.';
      if (p.tipo === 'num') {
        const g = parseInt((t.match(/\d+/) || [])[0], 10);
        if (!isNaN(g) && palabras <= 4) {
          p.intentos++;
          if (g === p.n) return '🎉 ¡Lo adivinaste en ' + p.intentos + ' intento' + (p.intentos > 1 ? 's' : '') + '! Era el ' + p.n + '.';
          if (p.intentos >= 5) return '😅 Se acabaron los intentos. Era el ' + p.n + '. ¡Dime "adivina el número" para otra!';
          pend = p; return (g < p.n ? 'Más alto ⬆️' : 'Más bajo ⬇️') + ' (intento ' + p.intentos + '/5)';
        }
        if (palabras <= 2) { pend = p; return 'Dime un número del 1 al 20. 🔢'; }
        // si escribió otra cosa, se deja el juego y sigue la charla
      } else if (/^(paso|no se|ni idea|me rindo|dime)\b/.test(t)) return 'La respuesta era ' + p.mostrar + '. 😉';
      else {
        const ok = p.resp.some((r) => new RegExp('(^| )' + r + '( |$)').test(t));
        if (ok) return R(['🎉 ¡Correcto!', '✅ ¡Exacto, eres muy listo!', '👏 ¡Bien! Esa era.']) + ' Dime "otra" para seguir.';
        if (palabras <= 4) return '❌ Casi. La respuesta era ' + p.mostrar + '. Dime "otra" para intentar con otra.';
      }
    }
    if (/^(otra|otro|otra mas|otro mas|otra vez|de nuevo|uno mas|una mas)$/.test(t) && ctx.cat && ctx.pensar) return ctx.pensar(ctx.cat);
    if (/^(repite|repitelo|que dijiste|como dijiste|no te entendi|otra vez lo ultimo)\b/.test(t) && ctx.ult) return ctx.ult;
    if (/^y tu\b|^y a ti\b|^tu que\b/.test(t)) return /como estas|que haces/.test(ctx.prev || '') ? 'Yo muy bien, listo para ayudarte. 😄' : 'Yo soy una IA: me gusta ayudar, aprender cosas nuevas y jugar contigo. 💚';
    if (/^(por que|porque|y por que|pq)$/.test(t)) return 'Así me programaron. 😅 Si quieres más detalle, pídeme: "nova busca ..." y lo investigo.';
    if (/^(si|sii|claro|dale|ok dale|bueno|vale)$/.test(t) && /\?/.test(ctx.ult || '')) return R(['¡Genial! Dime qué quieres: "nova chiste", "nova adivinanza" o "nova cuento". 😄', 'Perfecto. 🎮 Pídeme algo: un dato, un juego, un cuento…']);

    // juegos
    if (/\badivinanza\b|\bacertijo\b/.test(t)) { ctx.cat = 'adivinanza'; const a = R(ADIV); pend = { resp: a[1], mostrar: a[2] }; return '🧩 ' + a[0] + ' (di "paso" para rendirte)'; }
    if (/\btrivia\b|\bpreguntame algo\b|\bhazme una pregunta\b|\bjuguemos a preguntas\b|\bquiz\b/.test(t)) { ctx.cat = 'trivia'; const a = R(TRIV); pend = { resp: a[1], mostrar: a[2] }; return '🧠 ' + a[0]; }
    if (/\badivina (el )?numero\b|\bpiensa un numero\b/.test(t)) { pend = { tipo: 'num', n: 1 + Math.floor(Math.random() * 20), intentos: 0 }; return '🔢 Pensé un número del 1 al 20. Tienes 5 intentos, ¿cuál es?'; }
    const ppt = t.match(/\b(piedra|papel|tijera|tijeras)\b/);
    if (ppt && /\bjuega|\bjuguemos|\bvamos|\bpiedra papel\b|^(piedra|papel|tijera|tijeras)$/.test(t)) {
      const o = ['piedra', 'papel', 'tijera'], yo = R(o), tu = ppt[1].replace('tijeras', 'tijera');
      const gana = { piedra: 'tijera', papel: 'piedra', tijera: 'papel' };
      return 'Yo saqué ' + yo + '. ' + (yo === tu ? '¡Empate! 🤝' : gana[tu] === yo ? '¡Ganaste tú! 🎉' : '¡Gané yo! 😎');
    }
    if (/\btrabalengua/.test(t)) { ctx.cat = 'trabalenguas'; return '👅 ' + R(TRABA); }
    if (/\bcuento\b|\bhistoria\b.*\b(cuenta|inventa|dime)|\binventa una historia\b|\bcuentame una historia\b/.test(t)) { ctx.cat = 'cuento'; return cuento(ctx.nombre); }
    const po = t.match(/\b(?:poema|poesia|rima|verso)s? (?:de|sobre|para|a) (.{2,25})$/);
    if (po) { ctx.cat = null; return poema(po[1]); }
    const el = t.match(/\b(?:elige|escoge|decide) (?:entre )?(.+ (?:o|,) .+)$/);
    if (el) { const op = el[1].split(/ o |, | y /).map((x) => x.trim()).filter(Boolean); return '🎯 Elijo: ' + R(op) + '.'; }
    const mj = t.match(/\b(?:que es )?(?:mejor|cual me gusta mas|cual prefieres|prefieres) (?:el |la |los |las )?(.{2,20}) o (?:el |la |los |las )?(.{2,20})$/);
    if (mj) { const x = [mj[1], mj[2]]; const i = (x[0] + x[1]).split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 2; return '🤔 Yo me quedo con ' + x[i] + '. ' + R(['Se me hace más divertido.', 'Me da buena vibra.', 'Aunque ' + x[1 - i] + ' también está genial.']); }
    const op = t.match(/\bque opinas (?:de|sobre) (?:el |la |los |las )?(.{2,30})$/);
    if (op) return '💭 Sobre ' + op[1] + ': depende de a quién le preguntes. A mí me parece interesante, y lo mejor es probarlo y decidir tú. ¿Qué opinas tú?';

    // texto
    const rv = texto.match(/(?:al reves|invierte|reverso de)[:\s]+(.{1,40})$/i);
    if (rv) return '🔁 ' + rv[1].split('').reverse().join('');
    const cl = texto.match(/cuantas letras (?:tiene|tiene la palabra|hay en) ["']?([^"'?]{1,30})["']?\s*\??$/i);
    if (cl) return '🔤 "' + cl[1].trim() + '" tiene ' + cl[1].replace(/\s/g, '').length + ' letras.';
    const dl = texto.match(/deletrea (?:la palabra )?["']?([^"'?]{1,20})/i);
    if (dl) return '🔤 ' + dl[1].trim().toUpperCase().split('').join(' - ');
    const my = texto.match(/(?:en mayusculas|pon en mayusculas|grita)[:\s]+(.{1,60})$/i);
    if (my) return my[1].toUpperCase() + '!!!';
    const cf = convertir(t); if (cf) return cf;
    const fe = fecha(t); if (fe) return fe;

    // datos del jugador
    const gus = t.match(/^(?:a mi )?me gusta(?:n)? (?:mucho |demasiado )?(?:el |la |los |las |jugar |ver )?(.{2,30})$/);
    if (gus) { u.gustos = (u.gustos || []).filter((x) => x !== gus[1]).concat(gus[1]).slice(-15); store.set(u); return R(['¡Genial! Recordaré que te gusta ', 'Qué bueno, anoto que te gusta ']) + gus[1] + '. 😊'; }
    const fav = t.match(/^mi (\w{3,15}) favorit[oa] es (?:el |la |los |las )?(.{2,30})$/);
    if (fav) { u.fav = u.fav || {}; u.fav[fav[1]] = fav[2]; store.set(u); return '¡Anotado! Tu ' + fav[1] + ' favorito es ' + fav[2] + '. ⭐'; }
    const ed = t.match(/^(?:yo )?tengo (\d{1,2}) anos$/);
    if (ed) { u.edad = +ed[1]; store.set(u); return u.edad < 13 ? '¡Qué bien! Recuerda jugar con cuidado y pedir ayuda a tus papás con todo lo que dudes. 💚' : '¡Genial, ' + u.edad + ' años! Lo recordaré. 😊'; }
    const vi = t.match(/^vivo en (.{2,25})$/);
    if (vi) { u.lugar = vi[1]; store.set(u); return '¡Qué bien! Recuerdo que vives en ' + vi[1] + '. 🏠'; }
    const cu = t.match(/^mi cumpleanos es (?:el )?(\d{1,2}) de (\w+)$/);
    if (cu && MESES.includes(cu[2])) { u.cumple = [+cu[1], MESES.indexOf(cu[2])]; store.set(u); return '🎂 ¡Anotado! Tu cumpleaños es el ' + cu[1] + ' de ' + cu[2] + '.'; }
    if (/\bque me gusta\b|\bque sabes de mi\b|\bque recuerdas de mi\b/.test(t)) {
      const par = [];
      if (u.gustos && u.gustos.length) par.push('te gusta ' + u.gustos.join(', '));
      if (u.fav) for (const k in u.fav) par.push('tu ' + k + ' favorito es ' + u.fav[k]);
      if (u.edad) par.push('tienes ' + u.edad + ' años');
      if (u.lugar) par.push('vives en ' + u.lugar);
      if (u.cumple) par.push('cumples el ' + u.cumple[0] + ' de ' + MESES[u.cumple[1]]);
      return par.length ? '🧠 Sé que ' + par.join('; ') + '.' : 'Aún no sé nada de ti. Cuéntame: "me gusta el fútbol", "tengo 12 años", "mi color favorito es el azul". 😊';
    }
    if (/\bcuantos anos tengo\b/.test(t)) return u.edad ? 'Tienes ' + u.edad + ' años. 🎂' : 'No me lo has dicho. Dime "tengo 12 años". 😊';
    if (/\bdonde vivo\b/.test(t)) return u.lugar ? 'Vives en ' + u.lugar + '. 🏠' : 'No me lo has dicho. Dime "vivo en ...". 🏠';
    const rf = t.match(/\bcual es mi (\w+) favorit[oa]\b/);
    if (rf) return u.fav && u.fav[rf[1]] ? 'Tu ' + rf[1] + ' favorito es ' + u.fav[rf[1]] + '. ⭐' : 'No sé cuál es. Dime: "mi ' + rf[1] + ' favorito es ...". ⭐';
    if (/\bolvida (mis datos|todo de mi|lo que sabes de mi)\b/.test(t)) { store.set({}); return '🧽 Listo, olvidé tus datos personales.'; }
    return null;
  };
})();
