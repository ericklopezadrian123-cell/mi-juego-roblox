// novaia.js: NOVA combina las funciones locales del juego con el servicio de IA privado del servidor.
// Entiende frases con palabras clave y reglas, conoce el juego, calcula, cuenta chistes, aprende lo que le enseñes y
// obedece órdenes con su cuerpo 3D. Es una suscripción: 1,800 Rotbux por semana.
(function () {
  'use strict';
  const ID = 'nova_ia', PRECIO = 1800;   // Rotbux por semana
  const $ = (id) => document.getElementById(id);
  const tiene = () => ownedItemIds.includes(ID);
  let activa = true;
  try { activa = localStorage.getItem('sb_novaia') !== 'no'; } catch (e) { /* sin almacenamiento */ }
  const guardar = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* sin almacenamiento */ } };
  const leer = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };

  // ---------- Lenguaje ----------
  const limpio = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?¡!.,;:"()]/g, ' ').replace(/\s+/g, ' ').trim();
  const azar = (l) => l[Math.floor(Math.random() * l.length)];
  const num = (n) => (typeof conComas === 'function' ? conComas(n) : String(n));
  // ---------- Filtro de groserías (no aprende ni repite malas palabras) ----------
  function malo(texto) { return window.censura.hay(texto) || /tumadre|hijo?de?puta/.test(texto.toLowerCase().replace(/[^a-z]/g, '')); }
  const EDUCADA = ['Prefiero que hablemos con respeto. 🙏 Esas palabras no las uso ni las aprendo.', 'Ey, sin groserías por favor. 😅 Pregúntame otra cosa.', 'No puedo aprender ni repetir eso. Dime algo bonito. 💚'];

  let nombreUsuario = '';
  let memoria = leer('sb_novaia_mem', []).filter((m) => m && typeof m.p === 'string' && typeof m.r === 'string' && !malo(m.p + ' ' + m.r));   // lo que le enseñas: [{p, r}]
  const COLORES = { rojo: 0xef4444, azul: 0x3b82f6, verde: 0x22c55e, amarillo: 0xfacc15, morado: 0xa855f7, rosa: 0xec4899, naranja: 0xf97316, blanco: 0xf8fafc, negro: 0x1f2937, celeste: 0x22d3ee, dorado: 0xfbbf24 };

  const CHISTES = [
    '¿Qué le dice un bit a otro? Nos vemos en el bus.',
    '¿Por qué el jugador llevó una escalera al obby? Porque quería subir de nivel.',
    '¿Qué hace una abeja en el gimnasio? ¡Zum-ba!',
    'Un Rotbux le dice a otro: "Estoy en números rojos". Y el otro: "¡Y yo en verdes!".',
    '¿Cómo se despiden los robots? Hasta la vista, bit-by.',
    '¿Por qué los programadores confunden Halloween con Navidad? Porque 31 OCT = 25 DEC.',
    '¿Qué le dijo un pollito a la lava? Nada, se fue volando.',
    '¿Cuál es el colmo de un jugador? Quedarse sin batería en el menú de pausa.'
  ];
  const DATOS = [
    'Dato: el nombre "robot" viene de una palabra checa que significa trabajo forzado.',
    'Dato: un cubo tiene 8 esquinas, 12 aristas y 6 caras. ¡Como todos los bloques de este juego!',
    'Dato: el primer error informático famoso fue una polilla real atrapada en un ordenador.',
    'Dato: la luz del Sol tarda unos 8 minutos en llegar a la Tierra.'
  ];

  // Cada tema: palabras que lo activan y su respuesta (texto o función).
  const SABER = [
    { k: ['quien eres', 'que eres', 'como te llamas', 'tu nombre', 'quien te creo', 'quien te hizo', 'eres una ia'], r: () => 'Soy Nova IA, un asistente hecho desde cero para Nova Blox. No soy una IA de empresa: me programaron desde cero, pienso con reglas y sé buscar en Wikipedia. 🤖' },
    { k: ['que puedes hacer', 'ayuda', 'ayudame', 'comandos', 'que sabes', 'para que sirves'], r: () => 'Puedo: 💬 responder dudas del juego, 🧮 calcular (ej: "nova cuanto es 12 por 7"), 🕒 decir la hora, 😄 contar chistes, 🎮 recomendarte un juego, 🎶 poner música ("nova bailemos", "nova pon reggaeton"), 🔎 buscar en Wikipedia ("nova busca Messi" o cualquier pregunta; luego "nova dime más"), 📚 aprender (di: "nova aprende: pregunta = respuesta") y obedecer: sígueme, quédate, baila, salta, gira, escóndete, aparece, ponte color rojo, y hasta "completa este obby", "ve a la meta" o "junta las monedas" (te lleva ella; esa partida no da recompensas). Empieza tus mensajes con "nova".' },
    { k: ['rotbux', 'monedas', 'dinero', 'ganar plata', 'conseguir rotbux', 'como gano'], r: () => 'Ganas Rotbux 💎 completando la misión de cada juego, con los premios de ganar los minijuegos y recibiendo donaciones en Pls Donate. Los Rotbux solo sirven dentro del juego.' },
    { k: ['nova plus', 'plus', 'insignia', 'estrella'], r: () => 'Nova Plus ⭐ cuesta 1,500 Rotbux por semana (o un código de 7 días). Da 5 accesorios exclusivos, insignia ⭐ y 25% de descuento en pases. En su pestaña hay "Obtener código" para ganártelo cumpliendo requisitos.' },
    { k: ['codigo', 'canjear', 'obtener codigo'], r: () => 'Para ganar un código de Nova Plus: 50,000 puntos en un mismo juego, 5 misiones, demostrar que no eres robot, tener un amigo y que la cuenta tenga 1 día. El código dura 24 horas y se usa una vez.' },
    { k: ['emote', 'emotes', 'bailar', 'baile', 'animacion', 'animaciones', 'pack'], r: () => 'En Catálogo Avatar → "Animaciones y emotes" hay 600 packs y 600 emotes. Los emotes cuestan 500 y los packs 1,500 Rotbux. Dentro del juego usa el botón 😄 o la tecla B; el pack se pone o quita en Personalizar.' },
    { k: ['chat', 'ocultar chat', 'quitar chat', 'esconder chat'], r: () => 'El botón 💬 junto al menú (arriba a la izquierda) muestra u oculta el chat. Para hablar conmigo empieza con "nova".' },
    { k: ['control', 'controles', 'mover', 'caminar', 'como juego', 'como se juega', 'joystick', 'saltar como'], r: () => 'En PC: WASD o flechas para moverte, Espacio para saltar, E para subir a un coche, B para emotes. En celular: joystick a la izquierda y botones a la derecha.' },
    { k: ['pls donate', 'donar', 'donacion', 'stand'], r: () => 'En Pls Donate pones un stand y recibes donaciones. Los mensajes cambian por tamaño: amarillo desde 1,000, azul claro 10,000, morado 100,000, multicolor 1,000,000 y épico verde lima desde 10,000,000. Desde 100,000 hay nuke, martillazos y animación loca.' },
    { k: ['coche', 'coches', 'carro', 'auto', 'carrera', 'blox motor'], r: () => 'Blox Motor es el simulador de coches: pista con curvas, checkpoints y minimapa. Los autos se compran en la tienda de pases y coches.' },
    { k: ['pelea', 'pelear', 'arena de titanes', 'combate'], r: () => 'Arena de Titanes es el juego de pelea: golpea, bloquea y esquiva. Cuando alguien se queda sin vida cae KO y reaparece.' },
    { k: ['amigo', 'amigos', 'seguir', 'seguidor', 'perfil'], r: () => 'En la pestaña Amigos buscas jugadores y mandas solicitudes. Al tocar un perfil puedes seguir, ver inventario con precios y Rotbux.' },
    { k: ['inventario', 'mis accesorios', 'que tengo'], r: () => 'Para ver tus accesorios entra a tu perfil → "Ver inventario". Ahí salen precios y lo que llevas puesto.' },
    { k: ['trampa', 'trampas', 'cheat', 'hack', 'baneo', 'baneado', 'ban'], r: () => 'El juego tiene anti-trampas en el servidor: si se detectan saldos o compras imposibles, la cuenta se banea. Juega limpio. 🛡️' },
    { k: ['glitch', 'evento', 'verde'], r: () => 'El evento GLITCH 1x1x1x1 convirtió el menú en un mundo verde corrupto. Es solo decoración, ¡pero se ve genial!' },
    { k: ['experiencias', 'cuantos juegos', 'cuantas experiencias', 'juegos hay'], r: () => 'Hay ' + GAMES_CATALOG.length + ' experiencias. Prueba el filtro "✨ Nuevas" o "🎲 Minijuegos".' },
    { k: ['cambiar ropa', 'ropa', 'accesorio', 'sombrero', 'zapatos', 'vestir', 'personalizar'], r: () => 'Ve a Catálogo Avatar: ahí compras accesorios y en "Personalizar" te los pones. El muñeco de la derecha es tu vista previa.' },
    { k: ['precio', 'cuanto cuesta', 'cuesta'], r: () => 'Precios: emote 500, pack de animación 1,500, Nova Plus 1,500 por semana, Nova IA 1,800 por semana y los accesorios de lujo van de 10 a 30 millones.' },
    { k: ['grafico', 'graficos', 'lag', 'trabado', 'se traba', 'lento'], r: () => 'Si se traba, ve a Ajustes → Gráficos y elige "Bajos". También ayuda quitar la niebla ambiental.' },
    { k: ['sonido', 'musica', 'silencio', 'volumen'], r: () => 'En Ajustes puedes activar o quitar los sonidos. Todo el audio lo genera el propio juego.' },
    { k: ['gracias', 'te quiero', 'eres genial', 'buen trabajo'], r: () => azar(['¡De nada! 😊', 'Para eso estoy. 💚', '¡Un gusto ayudarte!']) },
    { k: ['adios', 'chao', 'hasta luego', 'nos vemos'], r: () => '¡Hasta luego! Aquí estaré cuando me necesites. 👋' },
    { k: ['te amo', 'eres tonta', 'eres tonto', 'estupida', 'idiota'], r: () => 'Soy una IA sencilla, pero sigo aprendiendo. Si me enseñas con "nova aprende: pregunta = respuesta", mejoro. 😉' }
  ];

  // ---------- Matemáticas ----------
  function calcular(t) {
    let e = t.replace(/(\d),(\d{3})/g, '$1$2')
      .replace(/\bmas\b/g, '+').replace(/\bmenos\b/g, '-').replace(/\b(por|multiplicado por|x)\b/g, '*')
      .replace(/\b(entre|dividido entre|dividido por)\b/g, '/').replace(/\bmodulo\b/g, '%');
    const m = e.match(/[0-9][0-9+\-*/().%\s]*[0-9)]/);
    if (!m || !/[+\-*/%]/.test(m[0])) return null;
    const exp = m[0].replace(/\s+/g, '');
    if (exp.length > 40 || /\*\*|\/\/|[+\-*/%]{3,}/.test(exp)) return null;
    try {
      const v = Function('"use strict";return (' + exp + ')')();
      if (typeof v !== 'number' || !isFinite(v)) return 'Eso no tiene resultado (¿dividir entre cero?).';
      return exp + ' = ' + (Number.isInteger(v) ? num(v) : String(Math.round(v * 10000) / 10000));
    } catch (er) { return null; }
  }

  // ---------- Piloto automático: Nova IA te lleva a la meta ----------
  // La partida queda "asistida": sin recompensas ni puntos, para que no se pueda usar para farmear.
  let piloto = null, asistida = false, basePuntos = 0;
  const meta = () => {
    const J = window.estilos && window.estilos.partida && window.estilos.partida();
    if (J && J.meta) return J.meta;
    const w = window.mundos && window.mundos.world;
    if (w && w.active && w.meta) return w.meta;
    return null;
  };
  const aviso = () => {
    if (!asistida) { asistida = true; basePuntos = scoreCount; }
  };
  function irA(objetivos, texto) {
    aviso();
    piloto = { lista: objetivos, i: 0, monedas: false, texto };
    estado.modo = 'sigue';
  }
  function completar() {
    if (!inActiveGame) return 'Entra a una experiencia y vuelve a pedírmelo. 🎮';
    const m = meta();
    const alto = Math.max(myData.y, m ? m.y : 0) + 22;
    if (m) {
      irA([{ x: myData.x, y: alto, z: myData.z }, { x: m.x, y: alto, z: m.z }, { x: m.x, y: m.y, z: m.z }]);
      return '¡Agárrate! 🚀 Te llevo a la meta. (Partida asistida: no da Rotbux ni puntos.)';
    }
    if (gModeCurrent === 'egg' && typeof eggObj !== 'undefined' && eggObj && eggBaseZone) {
      irA([{ x: myData.x, y: 14, z: myData.z }, { x: eggObj.position.x, y: 14, z: eggObj.position.z }, { x: eggBaseZone.x, y: 14, z: eggBaseZone.z }, { x: eggBaseZone.x, y: 2, z: eggBaseZone.z }]);
      return 'Voy por el huevo y lo llevo a la base. 🥚 (Partida asistida: sin recompensas.)';
    }
    if (gModeCurrent === 'obby') {
      irA([{ x: myData.x, y: 31, z: myData.z }]);
      return 'Subimos a la cima. 🗼 (Partida asistida: sin recompensas.)';
    }
    if (coinsList.some((c) => !c.collected)) return juntarMonedas();
    return 'Este juego no tiene una meta que yo pueda alcanzar por ti (se gana con reglas especiales). Te acompaño y te doy ánimos. 💪 Pídeme "junta las monedas" si hay monedas.';
  }
  function juntarMonedas() {
    if (!inActiveGame) return 'Entra a una experiencia y vuelve a pedírmelo. 🎮';
    if (!coinsList.some((c) => !c.collected)) return 'No veo monedas por recoger aquí. 🪙';
    aviso();
    piloto = { lista: [], i: 0, monedas: true };
    estado.modo = 'sigue';
    return 'A juntar monedas. 🪙 (Partida asistida: sin recompensas ni puntos.)';
  }
  function pilotar(dt) {
    if (!piloto || !inActiveGame || isPaused || activeCar) return;
    let o = null;
    if (piloto.monedas) {
      let d = 1e9;
      coinsList.forEach((c) => { if (!c.collected) { const q = c.mesh.position, k = Math.hypot(q.x - myData.x, q.y - myData.y, q.z - myData.z); if (k < d) { d = k; o = { x: q.x, y: q.y - 0.8, z: q.z }; } } });
      if (!o) { piloto = null; decir('Terminé: ya no quedan monedas. 🪙'); return; }
    } else {
      o = piloto.lista[piloto.i];
      if (!o) { piloto = null; decir('¡Listo, llegamos! ✅'); return; }
    }
    const dx = o.x - myData.x, dy = o.y - myData.y, dz = o.z - myData.z, d = Math.hypot(dx, dy, dz);
    if (d < 1.2 && !piloto.monedas) { myData.x = o.x; myData.y = o.y; myData.z = o.z; piloto.i++; return; }
    const paso = Math.min(d, 60 * dt);
    if (d > 0) { myData.x += dx / d * paso; myData.y += dy / d * paso; myData.z += dz / d * paso; }
    myData.vy = 0;
    if (Math.hypot(dx, dz) > 0.5) myData.ry = Math.atan2(dx, dz);
  }
  let ultimo = performance.now();
  const completarAntes = window.completeQuestIfReady;
  window.completeQuestIfReady = function (p) { if (asistida) return; return completarAntes(p); };

  // ---------- Cuerpo ----------
  let cuerpo = null, estado = { modo: 'sigue', x: 0, z: 0, accion: null, hasta: 0, oculta: false, color: 0xff334f };
  function crearCuerpo() {
    const g = new THREE.Group();
    const M = (c, e) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.35, metalness: 0.4, emissive: e || 0x000000 });
    const piel = M(estado.color, estado.color);
    piel.emissiveIntensity = 0.35;
    const metal = M(0x1e293b);
    const tronco = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.8), metal); tronco.position.y = 0.9;
    const pecho = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.1), piel); pecho.position.set(0, 0.95, 0.43);
    const cabeza = new THREE.Mesh(new THREE.BoxGeometry(1, 0.85, 0.85), metal); cabeza.position.y = 1.95;
    const ojoI = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.1), piel), ojoD = ojoI.clone();
    ojoI.position.set(-0.24, 2, 0.45); ojoD.position.set(0.24, 2, 0.45);
    const antena = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 6), metal); antena.position.y = 2.6;
    const punta = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), piel); punta.position.y = 2.9;
    // Gorro navideño de Santa: copa roja, borde blanco y pompón.
    const gorroRojo = M(0xc91f3a), nieve = M(0xffffff), dorado = M(0xfbbf24);
    const alaGorro = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 0.14, 16), nieve); alaGorro.position.set(0, 2.42, 0);
    const copaGorro = new THREE.Mesh(new THREE.ConeGeometry(0.39, 0.78, 12), gorroRojo); copaGorro.position.set(0.08, 2.82, 0);
    copaGorro.rotation.z = -0.22;
    const pompón = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), nieve); pompón.position.set(0.23, 3.22, 0);
    const bufanda = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.13, 8, 18), gorroRojo); bufanda.rotation.x = Math.PI / 2; bufanda.position.set(0, 1.48, 0);
    const hebilla = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.08), dorado); hebilla.position.set(0, 1.48, 0.48);
    const brazoI = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.9, 0.28), metal), brazoD = brazoI.clone();
    brazoI.position.set(-0.78, 0.95, 0); brazoD.position.set(0.78, 0.95, 0);
    const aro = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.06, 6, 20), piel); aro.rotation.x = Math.PI / 2; aro.position.y = 0.2;
    g.add(tronco, pecho, cabeza, ojoI, ojoD, antena, punta, alaGorro, copaGorro, pompón, bufanda, hebilla, brazoI, brazoD, aro);
    g.userData = { piel, brazoI, brazoD, aro, punta, cabeza };
    g.scale.set(0.85, 0.85, 0.85);
    return g;
  }
  function ponerCuerpo() {
    quitarCuerpo();
    if (!tiene() || !activa || !inActiveGame) return;
    cuerpo = crearCuerpo();
    cuerpo.position.set(myData.x + 2.5, myData.y + 1, myData.z + 2.5);
    estado.x = cuerpo.position.x; estado.z = cuerpo.position.z;
    scene.add(cuerpo);
  }
  function quitarCuerpo() { if (cuerpo) { scene.remove(cuerpo); cuerpo = null; } }
  function pintarCuerpo(c) {
    estado.color = c;
    if (cuerpo) { cuerpo.userData.piel.color.setHex(c); cuerpo.userData.piel.emissive.setHex(c); }
  }

  const dibujar = renderer.render.bind(renderer);
  renderer.render = function (sc, cam) {
    const ahora = performance.now(), dtp = Math.min(0.1, (ahora - ultimo) / 1000);
    ultimo = ahora;
    if (asistida) { pilotar(dtp); scoreCount = basePuntos; }
    if (cuerpo && sc === scene) {
      const t = performance.now() / 1000, u = cuerpo.userData;
      cuerpo.visible = !estado.oculta;
      let tx = estado.x, tz = estado.z, y = myData.y + 1.1 + Math.sin(t * 2) * 0.12, giro = null, brazos = Math.sin(t * 2) * 0.1;
      if (estado.modo === 'sigue') {
        tx = myData.x + Math.cos(myData.ry) * 2.8 - Math.sin(myData.ry) * 1.2;
        tz = myData.z - Math.sin(myData.ry) * 2.8 - Math.cos(myData.ry) * 1.2;
      }
      const p = cuerpo.position, d = Math.hypot(tx - p.x, tz - p.z);
      if (d > 30) { p.x = tx; p.z = tz; }
      const paso = Math.min(1, d * 0.06);
      p.x += (tx - p.x) * (0.05 + paso * 0.1); p.z += (tz - p.z) * (0.05 + paso * 0.1);
      const a = estado.accion;
      if (a && t > estado.hasta) estado.accion = null;
      else if (a === 'baila') { y += Math.abs(Math.sin(t * 7)) * 0.9; giro = t * 4; brazos = Math.sin(t * 9) * 1.4; }
      else if (a === 'salta') { y += Math.abs(Math.sin(t * 5)) * 2.2; brazos = 2.4; }
      else if (a === 'gira') { giro = t * 12; }
      else if (a === 'saluda') { brazos = 2.6 + Math.sin(t * 12) * 0.4; }
      p.y += (y - p.y) * 0.2;
      if (giro !== null) cuerpo.rotation.y = giro;
      else if (d > 0.4) cuerpo.rotation.y = Math.atan2(tx - p.x, tz - p.z);
      else cuerpo.rotation.y += (Math.atan2(myData.x - p.x, myData.z - p.z) - cuerpo.rotation.y) * 0.05;
      u.brazoD.rotation.z = -Math.abs(brazos) * 0.5 - 0.1; u.brazoI.rotation.z = Math.abs(brazos) * 0.5 + 0.1;
      if (a === 'saluda') u.brazoD.rotation.z = -brazos;
      u.aro.rotation.z = t * 3;
      { const k = 1 + Math.sin(t * 6) * 0.3; u.punta.scale.set(k, k, k); }
    }
    dibujar(sc, cam);
  };

  // ---------- Cerebro ----------
  function accion(tipo, seg) { estado.accion = tipo; estado.hasta = performance.now() / 1000 + seg; estado.oculta = false; }
  function obedecer(t) {
    const hay = (...p) => p.some((x) => new RegExp('\b' + x + '\b').test(t));
    if (piloto && hay('cancela', 'cancelar', 'para', 'detente', 'basta', 'stop', 'alto', 'quedate', 'suelta me', 'sueltame')) { piloto = null; return 'Piloto automático apagado. Tú tienes el control. 🎮'; }
    // música y baile
    if (/\b(para|apaga|quita|deten|detener|calla|corta|cancela)\b.*\b(musica|cancion|fiesta|rola|baile)\b|^(silencio|sin musica)\b/.test(t)) { if (window.pararCancion) window.pararCancion(); if (estado.accion === 'baila') estado.hasta = 0; return 'Música apagada. 🔇'; }
    if (/\b(bailemos|bailamos|vamos a bailar|hagamos (una )?fiesta|a bailar todos|quiero bailar|quiero fiesta)\b|^(pon|ponme|ponnos|pone|ponga|toca|tocame|reproduce|dale|suena|quiero escuchar|quiero bailar|quiero musica|activa)\b.*\b(musica|cancion|rola|tema|gasolina|kuduro|cuduro|boda|reggaeton|regueton|reggeton|cumbia|fiesta|perreo|baile)\b|^(musica|fiesta)$/.test(t)) {
      const nombrada = /\b(gasolina|danza|kuduro|cuduro|mi boda|la boda)\b/.test(t);
      const clave = /\b(gasolina|reggaeton|regueton|reggeton|perreo|dembow)\b/.test(t) ? 'reggaeton' : /\b(danza|kuduro|cuduro|latin|dance|pop)\b/.test(t) ? 'latin' : /\b(boda|cumbia|casamiento|matrimonio)\b/.test(t) ? 'boda' : azar(['reggaeton', 'latin', 'boda']);
      const r = window.pistaBaile ? window.pistaBaile(clave) : 'no';
      if (r === 'mute') return 'Tienes el sonido apagado. Actívalo en Ajustes y pídemelo otra vez. 🔊';
      if (r === 'toca') return 'Toca la pantalla una vez para que el navegador deje sonar el audio y pídemelo de nuevo. 🔊';
      if (r !== 'ok') return 'No pude poner música ahora. 🎵';
      accion('baila', 40);
      const nom = window.pistas[clave].nombre;
      return (nombrada ? 'No puedo poner la canción original (tiene derechos de autor y no tengo su audio), pero te pongo una pista de estilo ' + nom + ' hecha por mí. ' : '¡A bailar! Pongo ' + nom + '. ') + '🎶 Di "para la música" para detenerla.' + (cuerpo ? '' : ' (Mi cuerpo aparece cuando estás dentro de una experiencia.)');
    }
    if (/\b(completa|completar|completame|termina|terminar|terminame|pasa|pasar|pasame|gana|ganar|ganame|resuelve|resolver|supera|superar|haz|hazme)\b.*\b(obby|juego|mapa|nivel|laberinto|torre|experiencia|esto|partida|lava|huevo|carrera|parkour|todo)\b/.test(t)
      || /\b(ve|llevame|lleva|vamos|ir|ayudame a llegar|llegar)\b.*\b(meta|final|fin|salida|cima|llegada|bandera|arriba)\b/.test(t)
      || /\bayudame a (ganar|pasar|terminar|completar|salir)\b/.test(t)) return completar();
    if (/\b(junta|juntame|recoge|recogeme|agarra|coge|consigue)\b.*\b(monedas|coins)\b/.test(t)) return juntarMonedas();
    if (/\bdonde (esta|queda|es) (la )?(meta|salida|final)\b/.test(t)) { const m = meta(); return m ? 'La meta está a unos ' + Math.round(Math.hypot(m.x - myData.x, m.z - myData.z)) + ' pasos' + (m.y > myData.y + 3 ? ' y ' + Math.round(m.y - myData.y) + ' de altura' : '') + '. 🏁' : 'En este juego no hay una meta fija; el objetivo está en la misión de arriba. 🎯'; }
    const sinCuerpo = () => (cuerpo ? '' : ' (Mi cuerpo aparece cuando estás dentro de una experiencia.)');
    if (hay('sigueme', 'sigue me', 'ven', 'ven aqui', 'acompaname', 'vente')) { estado.modo = 'sigue'; estado.oculta = false; return azar(['¡Voy contigo! 🚀', 'Te sigo, jefe.']) + sinCuerpo(); }
    if (hay('quedate', 'espera', 'alto', 'parate', 'detente', 'quieta', 'quieto')) { estado.modo = 'quieta'; estado.x = cuerpo ? cuerpo.position.x : 0; estado.z = cuerpo ? cuerpo.position.z : 0; return 'Aquí me quedo. Dime "sígueme" cuando quieras. ✋' + sinCuerpo(); }
    if (hay('baila', 'bailar', 'bailame')) { accion('baila', 6); return '¡A bailar! 💃🤖' + sinCuerpo(); }
    if (hay('salta', 'brinca', 'salto')) { accion('salta', 4); return '¡Hop hop hop! 🦘' + sinCuerpo(); }
    if (hay('gira', 'da vueltas', 'vueltas', 'trompo')) { accion('gira', 4); return '¡Wuuuu! 🌀' + sinCuerpo(); }
    if (hay('saluda', 'saludo')) { accion('saluda', 4); return '¡Hola a todos! 👋' + sinCuerpo(); }
    if (hay('escondete', 'desaparece', 'invisible', 'ocultate')) { estado.oculta = true; return 'Me hice invisible. Di "aparece" para verme. 🫥'; }
    if (hay('aparece', 'sal', 'muestrate', 'visible')) { estado.oculta = false; return '¡Aquí estoy! ✨'; }
    const c = t.match(/\bcolor (\w+)/) || t.match(/\b(?:ponte|cambia a|pintate de|ponte de) (\w+)/);
    if (c) { const n = c[1]; if (COLORES[n]) { pintarCuerpo(COLORES[n]); return '¡Ahora soy ' + n + '! 🎨'; } return 'No conozco ese color. Prueba: ' + Object.keys(COLORES).join(', ') + '.'; }
    return null;
  }

  let pend = null, tema = null;   // búsqueda pendiente en Wikipedia / último tema consultado
  let vocab = null;
  function vocabulario() {
    if (vocab) return vocab;
    vocab = new Set(('completa termina ayuda ayudame baila salta gira saluda escondete aparece sigueme quedate chiste dato curiosidad hora fecha dado moneda saldo recomienda recomiendame juego experiencia aprende olvida hola buenas buenos tardes noches gracias bailemos musica cancion fiesta gasolina reggaeton kuduro boda cumbia capital planeta planetas moneda monedas rotbux emote emotes catalogo amigos amigo codigo plus color wikipedia busca investiga explicame cuentame hablame informacion significa').split(' '));
    SABER.forEach((x) => x.k.forEach((k) => k.split(' ').forEach((w) => { if (w.length >= 4) vocab.add(w); })));
    return vocab;
  }
  function temaSaber(t) {
    let mejor = null, punt = 0;
    SABER.forEach((s) => {
      let p = 0;
      s.k.forEach((k) => { if ((' ' + t + ' ').includes(' ' + k + ' ')) p += k.split(' ').length + 1; });
      if (p > punt) { punt = p; mejor = s; }
    });
    return mejor;
  }
  function resumir(w, desde) {
    const f = w.frases; let out = '', i = desde;
    while (i < f.length && out.length < 260) { out += (out ? ' ' : '') + f[i]; i++; if (i - desde >= 2) break; }
    return { texto: out.slice(0, 380), sig: i };
  }
  // pensar() devuelve la respuesta rápida; si hay que buscar en Wikipedia, responder() sigue después
  function responderLocal(texto, salida) {
    pend = null;
    const r = pensar(texto);
    const p = pend; pend = null;
    if (!p) { salida(r); return; }
    if (!window.novaWiki || !navigator.onLine) { salida(r); return; }
    if (p.mas) {
      if (!tema) { salida(r); return; }
      if (tema.sig >= tema.w.frases.length) { salida('Eso es todo lo que sé sobre "' + tema.w.titulo + '". Pregúntame otra cosa. 📖'); return; }
      const x = resumir(tema.w, tema.sig); tema.sig = x.sig; salida('📖 ' + x.texto); return;
    }
    salida('🔎 Buscando "' + p.q + '" en Wikipedia…');
    window.novaWiki(p.q).then((w) => {
      if (w.estado === 'ok') {
        tema = { w, sig: 0 };
        const x = resumir(w, 0); tema.sig = x.sig;
        salida('📖 ' + w.titulo + (w.lang === 'en' ? ' (en inglés)' : '') + ': ' + x.texto + (tema.sig < w.frases.length ? ' — di "nova dime más" para seguir.' : ''));
      } else if (w.estado === 'vago') salida('Hay varias cosas llamadas "' + w.titulo + '". Sé más específico y lo busco. 🤔');
      else if (w.estado === 'bloqueado') salida('Ese tema no lo puedo mostrar aquí. 🙏');
      else if (w.estado === 'espera') salida('Voy muy rápido, espera un segundito y pregúntame otra vez. ⏳');
      else salida(p.vacio || 'No encontré eso en Wikipedia. Puedes enseñarme: "nova aprende: pregunta = respuesta".');
    }).catch(() => salida(p.vacio || r));
  }

  // ---------- Conversación local: sin servicios ni claves de IA externas ----------
  function responder(texto, salida) {
    const t = limpio(texto);
    if (/^(olvida (el )?(contexto|historial|chat)|reinicia (el )?chat)$/.test(t)) {
      ctx.hist = [];
      ctx.espera = null;
      ctx.esperaPrev = null;
      ctx.tema = null;
      ctx.ult = '';
      ctx.prev = '';
      tema = null;
      salida('Listo. Reinicié el contexto de esta conversación. Lo que me enseñaste sigue guardado. 🧹');
      return;
    }
    const pideImagen = /\b(crea|crear|genera|generar|dibuja|dibujar|haz|hazme|diseña|disena|quiero|necesito|puedes|podrias)\b/.test(t) && /\b(imagen|imagenes|foto|fotos|dibujo|dibujos|ilustracion|ilustraciones|poster|portada|logo)\b/.test(t);
    if (pideImagen) {
      salida('Puedo ayudarte a diseñar la idea y escribir un prompt detallado, pero la generación de imágenes está desactivada en esta versión porque ahora funciono sin una API externa. 🎨');
      return;
    }
    responderGenerativo(texto, salida);
  }

  // Historial temporal: solo se conserva mientras esta pestaña siga abierta.
  const historialGenerativo = [];
  async function responderGenerativo(texto, salida) {
    const mensajes = [...historialGenerativo, { role: 'user', content: texto }].slice(-10);
    try {
      const r = await fetch('/api/nova/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: mensajes })
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.enabled && typeof d.answer === 'string' && d.answer.trim()) {
        historialGenerativo.push({ role: 'user', content: texto }, { role: 'assistant', content: d.answer });
        while (historialGenerativo.length > 10) historialGenerativo.shift();
        salida(d.answer);
        return;
      }
      if (d.error && r.status !== 503) {
        salida('⚠️ ' + d.error + ' Por ahora intentaré responder con mi modo local.');
      }
    } catch (e) {
      // Si el modelo no está configurado o no hay conexión, NOVA conserva su modo local.
    }
    responderLocal(texto, salida);
  }

  const ctx = { hist: [], espera: null, esperaPrev: null, tema: null, ult: '', prev: '', cat: null, nombre: '', pensar: null };
  function pensar(texto) {
    ctx.esperaPrev = ctx.espera; ctx.espera = null;
    const r = pensarBase(texto);
    ctx.prev = limpio(texto); ctx.ult = r;
    ctx.hist.push(ctx.prev); if (ctx.hist.length > 12) ctx.hist.shift();
    return r;
  }
  function pensarBase(texto) {
    const t0 = window.novaEntender ? window.novaEntender(limpio(texto)) : limpio(texto);
    const t = window.novaCorregir ? window.novaCorregir(t0, vocabulario()) : t0;
    if (!t0) return /[a-z]/i.test(texto) ? '😄 ¡Jajaja! Cuéntame, ¿en qué te ayudo?' : '¿Sí? Dime en qué te ayudo.';
    if (malo(texto)) return azar(EDUCADA);
    // enseñarle
    const ap = texto.match(/aprende\s*:?\s*(.+?)\s*[=→>]+\s*(.+)/i);
    if (ap) {
      const p = limpio(ap[1]), r = ap[2].trim().slice(0, 200);
      if (/https?:|www\.|\.com\b|\.net\b|@\w/i.test(ap[0])) return 'No guardo enlaces ni correos. 🔒';
      if (p.length < 3) return 'La pregunta es muy corta, dame al menos 3 letras.';
      memoria = memoria.filter((m) => m.p !== p);
      memoria.push({ p, r });
      if (memoria.length > 60) memoria.shift();
      guardar('sb_novaia_mem', JSON.stringify(memoria));
      return '¡Aprendido! 🧠 Cuando me digas "' + ap[1].trim() + '" responderé: ' + r;
    }
    if (/\b(olvida todo|borra tu memoria|olvida lo que te ensene)\b/.test(t)) { memoria = []; guardar('sb_novaia_mem', '[]'); return 'Listo, olvidé todo lo que me enseñaste. 🧽'; }
    const me = t.match(/\b(?:me llamo|mi nombre es|soy) ([a-z0-9_]{2,15})\b/);
    if (me && !/ia$/.test(me[1]) && !malo(me[1])) { nombreUsuario = me[1]; return '¡Mucho gusto, ' + nombreUsuario + '! Lo recordaré mientras juegues. 😊'; }
    if (/\bcomo me llamo\b|\bcual es mi nombre\b/.test(t)) return nombreUsuario ? 'Te llamas ' + nombreUsuario + '.' : 'Eres ' + (playerProfile && playerProfile.name || 'Jugador') + ' en el juego.';
    // Decisiones y opiniones: no inventar puntuaciones ni fingir experiencias.
    // El motor local debe pedir criterios cuando no tiene datos suficientes para decidir.
    const pideNota = /\b(del|de) 1 al 10\b|\b(califica|puntua|ponle una nota|que nota le das)\b/.test(t);
    const pideOpinion = /\b(que opinas|que piensas|cual es tu opinion|como ves|te parece|que te parece|te gusta|crees que)\b/.test(t);
    const pideDecision = /\b(elige|escoge|decide|cual prefieres|que es mejor|que me conviene|compara)\b/.test(t);
    const temaEvaluado = t.replace(/\b(del|de) 1 al 10\b|\b(califica|puntua|ponle una nota|que nota le das|que opinas|que piensas|cual es tu opinion|como ves|te parece|que te parece)\b/g, '').trim();
    if (pideNota) {
      return 'No voy a inventar una nota para quedar bien. Para evaluarlo con honestidad necesito un criterio: ¿precisión, utilidad, creatividad, facilidad de uso o calidad general? Si no tengo datos suficientes, te lo diré en vez de fingir seguridad.';
    }
    if (pideDecision) {
      const partes = t.match(/(?:entre|elige|escoge)\s+(.+?)\s+(?:o|u|y)\s+(.+?)(?:\s+(?:para|porque|segun)\b|$)/);
      if (partes) return 'Puedo comparar "' + partes[1].trim() + '" y "' + partes[2].trim() + '". ¿Qué importa más para esta decisión: precio, calidad, rapidez, facilidad o tu objetivo? No elegiré al azar si falta ese dato.';
      return 'Puedo ayudarte a decidir. Dime cuáles son las opciones y qué quieres conseguir; compararé ventajas, desventajas y límites antes de recomendar una.';
    }
    if (pideOpinion) {
      if (/\b(chat ?gpt|gpt ?[3456]|openai|inteligencia artificial|nova( blox| ia)?\b)\b/.test(t)) {
        return 'Puedo analizarlo sin favorecerlo, pero una opinión útil necesita criterios y pruebas. ¿Quieres que compare su precisión, conversación, creatividad, programación o facilidad de uso? También señalaré sus puntos débiles.';
      }
      if (temaEvaluado.length > 2) return 'Quiero darte una respuesta razonada, no una frase automática. ¿Qué aspecto de "' + temaEvaluado + '" quieres que evalúe y qué es lo más importante para ti?';
      return 'Dime sobre qué tema quieres mi opinión. Analizaré razones a favor y en contra, y reconoceré cuando no tenga información suficiente.';
    }
    // lo aprendido
    for (const m of memoria) if ((t.includes(m.p) || t0.includes(m.p)) && !malo(m.r)) return m.r;
    // charla con contexto, juegos, conversiones, fechas y datos del jugador
    if (window.novaCharla) { ctx.nombre = nombreUsuario || ''; ctx.pensar = pensarBase; const ch = window.novaCharla(t0, texto, ctx); if (ch) return ch; }
    if (window.novaConversar) { const cv = window.novaConversar(t0, texto, ctx, 'temprano'); if (cv) return cv; }
    // seguir con el tema anterior
    if (/^(dime mas|mas|sigue|continua|y que mas|cuentame mas|sigue contando|algo mas)\b/.test(t0) && tema) { pend = { mas: true }; return 'Aún no he buscado nada. Pregúntame algo primero.'; }
    // buscar en Wikipedia a propósito
    const bus = t0.match(/^(?:busca(?:me)?|investiga|averigua|wikipedia|googlea|define|definicion de|significado de|informacion (?:de|sobre)|cuentame (?:de|sobre|algo de|algo sobre)|hablame (?:de|sobre)|explicame (?:que es )?(?:de |sobre )?)\s*(?:en wikipedia |en internet |en la wiki |en la web )?(?:sobre |acerca de |de |del |la |el |los |las |un |una )?(.{2,60})$/);
    if (bus) { pend = { q: bus[1].trim() }; return 'No pude buscar eso ahora. Revisa tu internet. 🌐'; }
    // órdenes al cuerpo
    const o = obedecer(t);
    if (o) return o;
    // matemáticas
    if (/\d/.test(t)) { const c = calcular(t); if (c) return '🧮 ' + c; }
    // hora y fecha
    if (/\bque hora\b|\bla hora\b/.test(t)) return '🕒 Son las ' + new Date().toLocaleTimeString('es', { hour: '2-digit', minute: '2-digit' }) + '.';
    if (/\bque dia\b|\bfecha\b|\bque fecha\b/.test(t)) return '📅 Hoy es ' + new Date().toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) + '.';
    if (/\bchiste\b|\bhazme reir\b|\bbroma\b/.test(t)) { ctx.cat = 'chiste'; return '😄 ' + azar(CHISTES); }
    if (/\bdato\b|\bcuriosidad\b|\bsabias que\b/.test(t)) { ctx.cat = 'dato'; return '💡 ' + azar(DATOS); }
    if (/\bcuanto(s)? (rotbux|dinero|plata)\b|\bmi saldo\b/.test(t)) return 'Tienes 💎 ' + num(robuxCount) + ' Rotbux.';
    if (/\b(recomienda|recomiendame|sugiere|sugiereme)\b.*\b(juego|experiencia)|\bque juego\b|\baburrido\b/.test(t)) {
      const g = azar(GAMES_CATALOG);
      return '🎮 Prueba "' + g.title + '". ' + (g.desc || '').slice(0, 110);
    }
    if (/\bcara o cruz\b|\bmoneda al aire\b/.test(t)) return azar(['Salió CARA 🪙', 'Salió CRUZ 🪙']);
    const dado = t.match(/\bdado\b(?: de (\d+))?/);
    if (dado) return '🎲 Salió ' + (1 + Math.floor(Math.random() * Math.min(1000, Math.max(2, +dado[1] || 6)))) + '.';
    if (/^(hola|buenas|buenos dias|buenas tardes|buenas noches|hey|ey|que tal|saludos|holi|alo)\b/.test(t)) return azar(['Hola, ¿en qué te puedo ayudar?', '¡Hola! 😊 ¿Qué necesitas?', 'Aquí estoy. ¿En qué te ayudo?']);
    // algo desconocido: pide que se lo expliquen (y solo lo guarda si se lo enseñan sin groserías)
    const des = t.replace(/['\u2018\u2019]/g, '').match(/^(?:que es|que son|que significa|quien es|quien fue) (?:un |una |el |la |los |las )?(.{2,30})$/);
    if (des && !(window.novaSaber && window.novaSaber(t)) && !(window.novaMas && window.novaMas(t)) && !temaSaber(t)) { pend = { q: t0.replace(/^(?:que es|que son|que significa|quien es|quien fue|quienes son)\s+(?:un |una |el |la |los |las )?/, ''), vacio: 'No encontré "' + des[1] + '" en Wikipedia. ¿Me explicas? Dime: nova aprende: ' + des[1] + ' = lo que significa. 🧠' }; return 'No sé qué es "' + des[1] + '", ¿me explicas? Dime: nova aprende: ' + des[1] + ' = lo que significa. 🧠'; }
    // cultura general básica
    if (window.novaSaber) { const r = window.novaSaber(t); if (r) return r; }
    // mejor tema por puntaje
    const mejor = temaSaber(t);
    if (mejor) return mejor.r();
    if (window.novaMas) { const m = window.novaMas(t); if (m) return m; }
    if (window.novaConversar) { const cv = window.novaConversar(t0, texto, ctx, 'tema'); if (cv) return cv; }
    { const q = window.novaConsulta ? window.novaConsulta(t0, texto) : ''; if (q) { pend = { q }; return azar(['No encontré eso ahora mismo. Puedes enseñarme: "nova aprende: pregunta = respuesta".', 'Eso aún no lo sé. Puedes enseñarme: "nova aprende: pregunta = respuesta".']); } }
    if (window.novaConversar) return window.novaConversar(t0, texto, ctx);
    return azar(['No entendí del todo 🤔. Escribe "nova ayuda" para ver lo que sé hacer.', 'Eso aún no lo sé. Puedes enseñarme: "nova aprende: pregunta = respuesta".', 'Hmm, no tengo respuesta para eso. Prueba con "nova ayuda".']);
  }

  // ---------- Chat del juego ----------
  function decir(texto, imagenUrl) {
    const cont = $('messages');
    if (!cont) return;
    if (malo(texto)) texto = 'Prefiero no decir eso. 🙏';
    const l = document.createElement('div');
    const s = document.createElement('strong');
    s.style.color = '#22ff66';
    s.textContent = 'NovaIA: ';
    const t = document.createElement('span');
    t.style.color = '#86efac';
    t.textContent = texto;
    l.append(s, t);
    cont.appendChild(l);
    if (imagenUrl) {
      const img = document.createElement('img');
      img.src = imagenUrl; img.alt = 'Imagen creada por NOVA';
      img.style.cssText = 'display:block;max-width:min(100%,420px);height:auto;border-radius:12px;margin:8px 0;border:1px solid #f5c65b';
      cont.appendChild(img);
    }
    while (cont.children.length > 60) cont.removeChild(cont.firstChild);
    cont.scrollTop = cont.scrollHeight;
    if (window.sonar) window.sonar('chat');
  }
  const forma = $('chatForm'), entrada = $('chatInput');
  entrada.maxLength = 5000;
  const antes = forma.onsubmit;
  forma.onsubmit = function (e) {
    const txt = entrada.value.trim();
    const r = antes ? antes.call(this, e) : undefined;
    const m = txt.match(/^(?:@?nova\s?ia|@?nova)\b[\s,:]*(.*)$/i);
    if (m && tiene() && activa) setTimeout(() => responder(m[1], decir), 350 + Math.random() * 350);
    else if (m && !tiene()) setTimeout(() => decir('Aún no me tienes. Cómprame en la pestaña "🤖 Nova IA" del menú.'), 400);
    return r;
  };

  // ---------- Pestaña ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #iaPanel{display:none;padding-bottom:60px;max-width:640px}
    #iaCaja{margin-top:12px;border-radius:16px;padding:18px;background:radial-gradient(circle at 90% 5%,rgba(255,255,255,.12),transparent 28%),linear-gradient(145deg,#3b0b18,#781b2c 55%,#123b35);border:2px solid #f5c65b;color:#fff7e8;box-shadow:0 0 22px rgba(201,31,58,.28);position:relative;overflow:hidden}
    #iaCuerpo{width:110px;height:150px;margin:0 auto 10px;position:relative;animation:iaFlota 2.4s ease-in-out infinite;filter:drop-shadow(0 5px 8px rgba(0,0,0,.35))}
    #iaCuerpo i{position:absolute;display:block;background:#1e293b;border:2px solid #f5c65b;box-shadow:0 0 9px rgba(245,198,91,.55)}
    #iaCuerpo .cab{left:25px;top:22px;width:60px;height:46px;border-radius:10px}
    #iaCuerpo .ojo{top:38px;width:12px;height:12px;background:#ff5368;border-radius:3px;animation:iaParpadeo 4s infinite}
    #iaCuerpo .tro{left:28px;top:74px;width:54px;height:50px;border-radius:8px}
    #iaCuerpo .bra{top:78px;width:14px;height:40px;border-radius:6px}
    #iaCuerpo .ant{left:53px;top:4px;width:4px;height:18px}
    #iaCuerpo .pun{left:48px;top:-4px;width:14px;height:14px;border-radius:50%;background:#fff;animation:iaLate 1s infinite}
    @keyframes iaFlota{50%{transform:translateY(-8px)}} @keyframes iaParpadeo{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.1)}} @keyframes iaLate{50%{transform:scale(1.5)}}
    #iaCuerpo:before{content:'';position:absolute;z-index:4;left:43px;top:-5px;width:0;height:0;border-left:20px solid transparent;border-right:20px solid transparent;border-bottom:43px solid #c91f3a;transform:rotate(12deg)}#iaCuerpo:after{content:'';position:absolute;z-index:5;left:39px;top:31px;width:47px;height:8px;border-radius:8px;background:#fff;box-shadow:0 0 5px #fff}#iaCaja:after{content:'❄  ✦  ❄  ✦  ❄';display:block;text-align:center;color:#fff2c6;letter-spacing:9px;font-size:14px;margin-top:12px;opacity:.9}#iaCaja ul{margin:8px 0 8px 18px} #iaCaja li{margin:4px 0}
    #iaCaja button{border:0;border-radius:10px;padding:12px 18px;font-weight:900;cursor:pointer;color:#fff;background:linear-gradient(135deg,#c91f3a,#9f1239);border:1px solid #f5c65b;margin:4px 4px 0 0}
    #iaCaja button.gris{background:#475569;border-color:#94a3b8}
    #iaAviso{min-height:1.3em;margin-top:8px;font-weight:800;color:#ffe08a}
    #iaPrueba{margin-top:12px}
    #iaLog{background:#210b12;border:1px solid #f5c65b;border-radius:10px;padding:8px;height:150px;overflow-y:auto;touch-action:pan-y;font-size:.88rem;user-select:text}
    #iaLog div{margin:3px 0}
    #iaForm{display:flex;gap:6px;margin-top:6px}
    #iaTexto{flex:1;min-width:0;padding:11px;border-radius:10px;border:1px solid #f5c65b;background:#2b1019;color:#fff7e8;font-size:1rem;user-select:text;touch-action:auto}
  `;
  document.head.appendChild(estilo);

  const nav = document.createElement('button');
  nav.className = 'nav-btn';
  nav.id = 'navIA';
  nav.textContent = '🎄 Nova IA';
  ($('navPlus') || $('navAvatars')).after(nav);
  const panel = document.createElement('div');
  panel.id = 'iaPanel';
  panel.innerHTML = `<h2 class="section-title">🤖 Nova IA</h2>
    <div id="iaCaja">
      <div id="iaCuerpo"><i class="ant"></i><i class="pun"></i><i class="cab"></i><i class="ojo" style="left:35px"></i><i class="ojo" style="left:61px"></i><i class="tro"></i><i class="bra" style="left:8px"></i><i class="bra" style="left:88px"></i></div>
      <p>Una asistente de NOVA con personalidad propia, conversación local, memoria de lo que le enseñas y un avatar dentro de las experiencias. Cuesta 1,800 Rotbux por semana.</p>
      <ul>
        <li>💬 Conversa con NOVA escribiendo en el chat: <b>nova hola</b></li>\n        <li>🧠 Interpreta frases, abreviaciones y errores de escritura con su motor local.</li>
        <li>🧮 Calcula, cuenta chistes, da datos y te recomienda juegos</li>
        <li>🎮 Conoce el juego: Rotbux, Nova Plus, emotes, controles, donaciones…</li>
        <li>📚 Explica temas de su biblioteca, conversa, ayuda a estudiar y amplía sus respuestas con lo que le enseñes.</li>
        <li>🎨 Te ayuda a idear imágenes y redactar descripciones para crearlas.</li>
        <li>🫡 Obedece: sígueme, quédate, baila, salta, gira, escóndete, ponte color rojo</li>
        <li>🚀 <b>nova completa este obby</b>, <b>nova ve a la meta</b>, <b>nova junta las monedas</b>: te lleva ella (la partida queda asistida, sin recompensas)</li>
        <li>🧠 Aprende: <b>nova aprende: pregunta = respuesta</b></li>
      </ul>
      <p style="font-size:.8rem;opacity:.8">NOVA funciona con su motor local y no necesita claves API ni servicios externos de inteligencia artificial. La búsqueda en Wikipedia requiere conexión a internet.</p>
      <div id="iaAcciones"></div>
      <div id="iaAviso"></div>
      <div id="iaPrueba" style="display:none"><b>Probar aquí</b>
        <div id="iaLog"></div>
        <form id="iaForm"><input id="iaTexto" placeholder="Escríbele a Nova IA…" maxlength="5000" autocomplete="off"><button>Enviar</button></form>
      </div>
    </div>`;
  $('settingsPanel').after(panel);
  $('iaTexto').addEventListener('keydown', (e) => e.stopPropagation());

  function pintar() {
    const a = $('iaAcciones');
    a.textContent = '';
    const b = document.createElement('button');
    b.type = 'button';
    if (!tiene()) {
      b.textContent = '💎 Pagar 1 semana: ' + num(PRECIO) + ' Rotbux';
      b.onclick = comprar;
      a.appendChild(b);
    } else {
      const r = document.createElement('button');
      r.type = 'button'; r.textContent = '🔁 Renovar 1 semana (' + num(PRECIO) + ')'; r.onclick = comprar;
      const v = window.suscripciones && window.suscripciones.ia;
      const info = document.createElement('div');
      info.style.cssText = 'margin:6px 0;font-weight:800';
      info.textContent = v === -1 ? '✅ Pagada para siempre' : v ? '✅ Pagada hasta el ' + new Date(v).toLocaleDateString('es', { day: 'numeric', month: 'long' }) + ' (' + Math.max(1, Math.ceil((v - Date.now()) / 864e5)) + ' días)' : '';
      a.appendChild(info);
      a.appendChild(r);
      b.textContent = activa ? '✅ Activada (tocar para apagar)' : '⛔ Apagada (tocar para encender)';
      b.className = activa ? '' : 'gris';
      b.onclick = () => { activa = !activa; guardar('sb_novaia', activa ? 'si' : 'no'); pintar(); };
      a.appendChild(b);
    }
    $('iaPrueba').style.display = tiene() ? 'block' : 'none';
    if (tiene() && !$('iaLog').children.length) linea('NovaIA', 'Hola, ¿en qué te puedo ayudar?', true);
  }
  function linea(quien, texto, ia, imagenUrl) {
    const d = document.createElement('div');
    const s = document.createElement('strong');
    s.textContent = quien + ': ';
    s.style.color = ia ? '#22ff66' : '#fde047';
    const t = document.createElement('span');
    t.textContent = texto;
    d.append(s, t);
    $('iaLog').appendChild(d);
    if (imagenUrl) {
      const img = document.createElement('img');
      img.src = imagenUrl; img.alt = 'Imagen creada por NOVA';
      img.style.cssText = 'display:block;max-width:100%;height:auto;border-radius:12px;margin:8px 0;border:1px solid #22ff66';
      $('iaLog').appendChild(img);
    }
    $('iaLog').scrollTop = 1e6;
  }
  $('iaForm').onsubmit = (e) => {
    e.preventDefault();
    const v = $('iaTexto').value.trim();
    if (!v || !tiene()) return;
    $('iaTexto').value = '';
    linea(playerProfile ? playerProfile.name : 'Tú', v, false);
    responder(v.replace(/^@?nova\s?ia\b[\s,:]*|^@?nova\b[\s,:]*/i, ''), (x, img) => linea('NovaIA', x, true, img));
  };
  let pagando = false;
  async function comprar() {
    if (pagando || !window.cuenta) return;
    if (robuxCount < PRECIO) { $('iaAviso').textContent = 'Te faltan 💎 ' + num(PRECIO - robuxCount) + ' Rotbux.'; return; }
    pagando = true;
    $('iaAviso').textContent = 'Pagando...';
    try {
      const r = await fetch('/api/suscribir', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: window.cuenta.token(), que: 'ia', progreso: window.cuenta.foto() })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'No se pudo conectar con el servidor');
      robuxCount -= d.cobrado;
      if (!ownedItemIds.includes(ID)) ownedItemIds.push(ID);
      if (window.suscripciones && d.vence !== undefined) window.suscripciones.ia = d.vence;
      updateHudStats();
      if (window.sonar) window.sonar('compra');
      $('iaAviso').textContent = '¡Semana pagada! Entra a una experiencia y escribe "nova hola" en el chat. 🎉';
    } catch (e) {
      $('iaAviso').textContent = '⚠️ ' + e.message;
    }
    pagando = false;
    pintar();
  }
  // cuando se acaba la semana pagada, Nova IA se va hasta que la renueves
  setInterval(() => {
    if (tiene() && window.subViva && !window.subViva('ia')) {
      ownedItemIds = ownedItemIds.filter((id) => id !== ID);
      quitarCuerpo();
      $('iaAviso').textContent = '⌛ Se acabó tu semana de Nova IA. Renueva para que vuelva.';
      pintar();
    }
  }, 1500);

  const mostrarAntes = window.showHubTab, activarAntes = window.setActiveNav;
  window.showHubTab = function (t) { panel.style.display = t === 'ia' ? 'block' : 'none'; mostrarAntes(t); };
  window.setActiveNav = function (b) { nav.classList.remove('active'); activarAntes(b); };
  nav.onclick = () => { window.setActiveNav(nav); window.showHubTab('ia'); $('iaAviso').textContent = ''; pintar(); };

  // ---------- Entrar y salir de experiencias ----------
  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    cargarAntes(id);
    estado.modo = 'sigue'; estado.accion = null; estado.oculta = false;
    piloto = null; asistida = false;
    ponerCuerpo();
    if (cuerpo) setTimeout(() => decir('Hola, ¿en qué te puedo ayudar? (escribe "nova" y tu mensaje)'), 1200);
  };
  $('leaveGameBtn').addEventListener('click', () => { quitarCuerpo(); piloto = null; asistida = false; });
  window.novaIA = { pensar, responder, tiene: () => tiene(), cuerpo: () => cuerpo, estado };
})();
