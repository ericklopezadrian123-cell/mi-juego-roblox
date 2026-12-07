// Nova Language Engine: normalización prudente de español informal y errores frecuentes.
// No envía mensajes a terceros ni afirma entender lo que no reconoce.
(function () {
  'use strict';
  const sinTildes = (s) => String(s || '').toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const reemplazos = [
    [/\bq\b|\bk\b|\bke\b/g, 'que'],
    [/\bxq\b|\bporq\b|\bporke\b/g, 'porque'],
    [/\bpa\b/g, 'para'], [/\bpal\b/g, 'para el'],
    [/\bd\b/g, 'de'], [/\btmb\b|\btambn\b/g, 'tambien'],
    [/\btoy\b/g, 'estoy'], [/\btas\b/g, 'estas'],
    [/\btoi\b/g, 'estoy'], [/\btoy\s+bien\b/g, 'estoy bien'],
    [/\bbn\b/g, 'bien'], [/\bwenas\b/g, 'buenas'],
    [/\bweno\b|\bbuenoa\b/g, 'bueno'], [/\bholi\b|\bholaaa+\b|\bholas\b/g, 'hola'],
    [/\bola\b/g, 'hola'], [/\balo\b/g, 'hola'],
    [/\baki\b/g, 'aqui'], [/\baki\b/g, 'aqui'],
    [/\baver\b/g, 'a ver'], [/\baser\b/g, 'hacer'],
    [/\bsaves\b/g, 'sabes'], [/\bsaver\b/g, 'saber'],
    [/\bnesesito\b|\bnecesitoo+\b/g, 'necesito'],
    [/\bgrasias\b|\bgraciasas\b/g, 'gracias'],
    [/\bporfa\b|\bxfa\b|\bpls\b/g, 'por favor'],
    [/\bntp\b/g, 'no te preocupes'], [/\bno c\b/g, 'no se'],
    [/\bnoce\b|\bnose\b/g, 'no se'], [/\bsiu\b/g, 'si'],
    [/\bke\s+ase\b/g, 'que haces'], [/\bk\s+ases\b/g, 'que haces'],
    [/\bq\s+ases\b/g, 'que haces'], [/\bq\s+onda\b/g, 'que onda'],
    [/\bxd+\b|\blol\b/gi, 'jajaja']
  ];
  const mapa = {
    'aver':'a ver','haber':'haber','aser':'hacer','aserlo':'hacerlo',
    'haora':'ahora','ora':'ahora','aora':'ahora','ayudae':'ayudame',
    'ayudame':'ayudame','nesesito':'necesito','nececita':'necesita',
    'grasias':'gracias','gracia':'gracias','juegoo':'juego','jugeo':'juego',
    'conbersar':'conversar','conversasion':'conversacion','conversas':'conversar',
    'ablar':'hablar','ablame':'hablame','esplikame':'explicame','esplicame':'explicame',
    'informasion':'informacion','imformacion':'informacion','inteligensia':'inteligencia',
    'profecional':'profesional','asistente':'asistente','roblox':'roblox',
    'haci':'asi','asiq':'asi que','tienpo':'tiempo','tiempoo':'tiempo',
    'amijo':'amigo','amija':'amiga','jugardor':'jugador','jugardora':'jugadora',
    'qiero':'quiero','kiero':'quiero','kiere':'quiere','qieres':'quieres',
    'puedeses':'puedes','puedo':'puedo','dijistes':'dijiste','dijistes':'dijiste',
    'hisiste':'hiciste','iciste':'hiciste','bamos':'vamos','bamonos':'vamonos',
    'asta':'hasta','haciendolo':'haciendolo','asta':'hasta','desir':'decir',
    'aserlo':'hacerlo','nesesario':'necesario','nesesaria':'necesaria',
    'escribirlo':'escribirlo','entenderme':'entenderme','grasioso':'gracioso'
  };
  const vocabBase = ('hola buenas dias tardes noches que quien como cuando donde porque para por favor gracias tambien estoy estas esta estan bien mal bueno genial divertido aburrido ayuda ayudame puedes quiero quieres necesito saber sabes entiende entender entenderme hablar conversacion mensaje mensajes texto textos largo largos pequeno pequena jugar juego juegos amigo amiga amigos amigas persona personas robot asistente inteligencia artificial profesional profecional eres soy somos tiene tienes hacen haces dice dices dijo dijeron dije hiciste hacer hecho haber a ver ahora aqui ahi hay alli esto esta ese esa cosa cosas mundo juego jugador jugadora equipo musica cancion baile baila bailamos escuela tarea trabajo proyecto codigo computadora celular internet pagina cuenta usuario nombre mio mia tuyo tuya suyo suya mejor peor mucho mucha muchos muchas poco poca todos todas algo nada alguien nadie siempre nunca ayer hoy manana semana mes ano tiempo momento rato despues antes primero segundo tercero ultimo problema solucion pregunta respuesta explicacion informacion explica explicame cuenta cuentame dime mas sigue continua repetir repite gracias perdon perdona si no tal vez quizas tambien tampoco aunque pero entonces porque cuando mientras donde cual cuales quien quienes cuanto cuantos cuanta cuantas hacer decir poder tener ir venir estar ser querer gustar pensar creer opinar sentir feliz triste cansado cansada emocionado emocionada preocupado preocupada enojado enojada miedo miedo divertido genial genialidad computadora programar programacion desarrollo github repositorio nova blox nova ia rotbux obby parkour meta monedas experiencia experiencias avatar avatares comprar vender ganar perder completar terminar comenzar iniciar cerrar abrir cambiar color rojo azul verde amarillo morado rosa naranja blanco negro celeste grande pequeno pequeno grande rapido lento facil dificil dificilmente correctamente escribir escribiria escribiste escribiendo leyendo leyendo leyendo entendiendo entendi entendio entendiste entiendo comprendo comprendes comprende comprension').split(/\s+/);
  function distanciaUno(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i=0,j=0,d=0;
    while(i<a.length && j<b.length) {
      if(a[i]===b[j]) { i++; j++; continue; }
      if(++d>1) return false;
      if(a.length>b.length) i++; else if(b.length>a.length) j++; else {i++;j++;}
    }
    return d + ((i<a.length || j<b.length)?1:0) <= 1;
  }
  window.novaEntender = function (entrada) {
    let s = sinTildes(entrada).replace(/[^a-z0-9ñ\s']/g, ' ').replace(/\s+/g, ' ').trim();
    for (const [pat, rep] of reemplazos) s = s.replace(pat, rep);
    return s.replace(/\s+/g, ' ').trim();
  };
  window.novaCorregir = function (entrada, vocabulario) {
    const palabras = String(entrada || '').split(/\s+/);
    const conocidos = new Set(vocabBase);
    if (vocabulario && typeof vocabulario.forEach === 'function') vocabulario.forEach(x => conocidos.add(String(x)));
    return palabras.map((w) => {
      if (!w || w.length < 5 || conocidos.has(w) || mapa[w]) return mapa[w] || w;
      const candidatos = [];
      for (const c of conocidos) {
        if (c.length >= 5 && c[0] === w[0] && distanciaUno(w, c)) candidatos.push(c);
        if (candidatos.length > 1) break;
      }
      return candidatos.length === 1 ? candidatos[0] : w;
    }).join(' ');
  };
  window.novaLenguaje = Object.freeze({ version: 1, maxChars: 1200, normalizar: window.novaEntender });
})();
