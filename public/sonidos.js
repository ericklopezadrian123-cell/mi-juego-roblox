// sonidos.js: todos los sonidos se generan aquí mismo (no hay archivos de audio).
(function () {
  'use strict';
  let activado = true, ctx = null, salida = null, ruidoBuf = null;
  try { activado = localStorage.getItem('sb_sonido') !== 'no'; } catch (e) { /* sin almacenamiento */ }

  // el navegador solo deja sonar después de tocar la pantalla
  function despertar() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      salida = ctx.createGain();
      salida.gain.value = 0.5;
      salida.connect(ctx.destination);
      ruidoBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const d = ruidoBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  ['pointerdown', 'keydown', 'touchend'].forEach((n) => window.addEventListener(n, despertar, true));

  const listo = () => activado && ctx && ctx.state === 'running' && !document.hidden;

  function envolver(nodo, cuando, dur, vol) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, cuando);
    g.gain.exponentialRampToValueAtTime(vol, cuando + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, cuando + dur);
    nodo.connect(g);
    g.connect(salida);
  }
  // nota que va de f1 a f2
  function tono(f1, f2, dur, tipo, vol, espera) {
    const t = ctx.currentTime + (espera || 0);
    const o = ctx.createOscillator();
    o.type = tipo || 'sine';
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    envolver(o, t, dur, vol || 0.2);
    o.start(t);
    o.stop(t + dur + 0.02);
  }
  function ruido(dur, frecuencia, vol, espera) {
    const t = ctx.currentTime + (espera || 0);
    const s = ctx.createBufferSource();
    s.buffer = ruidoBuf;
    const filtro = ctx.createBiquadFilter();
    filtro.type = 'bandpass';
    filtro.frequency.value = frecuencia;
    s.connect(filtro);
    envolver(filtro, t, dur, vol);
    s.start(t);
    s.stop(t + dur + 0.02);
  }
  const notas = (lista, tipo, vol, paso) => lista.forEach((f, i) => tono(f, f, paso * 1.8, tipo, vol, i * paso));

  const SONIDOS = {
    boton: () => tono(620, 480, 0.06, 'triangle', 0.15),
    salto: () => tono(260, 620, 0.18, 'square', 0.09),
    caida: () => { ruido(0.12, 220, 0.5); tono(130, 60, 0.12, 'sine', 0.25); },
    paso: () => ruido(0.05, 500 + Math.random() * 250, 0.18),
    moneda: () => { tono(988, 988, 0.07, 'square', 0.1); tono(1319, 1319, 0.2, 'square', 0.1, 0.07); },
    mision: () => notas([523, 659, 784, 1047], 'triangle', 0.25, 0.11),
    compra: () => notas([784, 1047, 1568], 'sine', 0.25, 0.08),
    punto: () => notas([659, 784, 659, 1047], 'square', 0.1, 0.1),
    caer: () => tono(500, 70, 0.5, 'sawtooth', 0.12),
    chat: () => tono(880, 1180, 0.08, 'sine', 0.15),
    aviso: () => notas([740, 988], 'sine', 0.25, 0.12),
    entrar: () => notas([392, 523, 659], 'triangle', 0.2, 0.09),
    golpe: () => ruido(0.1, 1400, 0.3),
    impacto: () => { ruido(0.14, 350, 0.7); tono(160, 50, 0.14, 'square', 0.15); },
    bloqueo: () => tono(300, 180, 0.12, 'square', 0.12),
    dash: () => ruido(0.28, 900, 0.35),
    ko: () => notas([392, 311, 233, 155], 'sawtooth', 0.12, 0.14),
    auto: () => { ruido(0.1, 300, 0.4); tono(200, 90, 0.15, 'triangle', 0.2, 0.08); },
    choque: () => { ruido(0.3, 180, 0.9); ruido(0.15, 2500, 0.2); },
    derrape: () => ruido(0.2, 2100, 0.12),
    vuelta: () => notas([880, 880, 1319], 'square', 0.12, 0.12),
    silbido: () => tono(1800, 300, 1.2, 'sine', 0.12),
    nuke: () => { ruido(0.9, 90, 1); ruido(1.8, 180, 0.8, 0.1); tono(110, 28, 2, 'sawtooth', 0.35); ruido(0.4, 900, 0.3); },
    aplausos: () => { for (let i = 0; i < 90; i++) ruido(0.05, 900 + Math.random() * 1600, 0.12 + Math.random() * 0.2, Math.random() * 3); },
    martillazo: () => { ruido(0.5, 130, 1); tono(180, 35, 0.7, 'square', 0.25); tono(900, 700, 0.15, 'triangle', 0.2); }
  };
  const ultimo = {};
  window.sonar = function (nombre) {
    if (!listo() || !SONIDOS[nombre]) return;
    if (performance.now() - (ultimo[nombre] || 0) < 70) return;
    ultimo[nombre] = performance.now();
    SONIDOS[nombre]();
  };
  const sonar = window.sonar;

  // ---------- Canción para las donaciones gigantes (melodía propia) ----------
  let cancion = null;
  window.pararCancion = function () {
    if (cancion) cancion.disconnect();
    cancion = null;
  };
  window.cancionEpica = function () {
    if (!listo()) return;
    window.pararCancion();
    const g = (cancion = ctx.createGain());
    g.connect(salida);
    const nota = (f, cuando, dur, tipo, vol) => {
      const o = ctx.createOscillator(), v = ctx.createGain();
      o.type = tipo;
      o.frequency.value = f;
      v.gain.setValueAtTime(0.0001, cuando);
      v.gain.exponentialRampToValueAtTime(vol, cuando + 0.02);
      v.gain.exponentialRampToValueAtTime(0.0001, cuando + dur);
      o.connect(v);
      v.connect(g);
      o.start(cuando);
      o.stop(cuando + dur + 0.05);
    };
    const t0 = ctx.currentTime + 0.05, paso = 0.18;
    const acordes = [[262, 330, 392], [220, 262, 330], [175, 220, 262], [196, 247, 294]];
    const melodia = [0, 1, 2, 1, 2, 0, 2, 1];
    for (let vuelta = 0; vuelta < 8; vuelta++) {
      const a = acordes[vuelta % 4], inicio = t0 + vuelta * paso * 8;
      nota(a[0] / 2, inicio, paso * 8, 'triangle', 0.3);
      a.forEach((f) => nota(f, inicio, paso * 7, 'sine', 0.08));
      melodia.forEach((n, i) => nota(a[n] * (i > 3 ? 4 : 2), inicio + i * paso, paso * 1.6, 'square', 0.05));
      [0, 4].forEach((i) => nota(70, inicio + i * paso, 0.15, 'sine', 0.5));
    }
  };

  // ---------- Motor de los coches ----------
  let motor = null;
  function rugir(velocidad) {
    if (velocidad === null || !listo()) {
      if (motor) { motor.o.stop(); motor = null; }
      return;
    }
    if (!motor) {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth';
      f.type = 'lowpass';
      f.frequency.value = 420;
      g.gain.value = 0.07;
      o.connect(f); f.connect(g); g.connect(salida);
      o.start();
      motor = { o };
    }
    motor.o.frequency.setTargetAtTime(45 + velocidad * 130, ctx.currentTime, 0.08);
  }

  // ---------- Escuchar lo que pasa en el juego ----------
  let antes = null, proximoPaso = 0;
  function revisar() {
    if (!inActiveGame || isPaused || !myAvatar) { antes = null; rugir(null); return; }
    const ahora = performance.now();
    const coche = window.conducir ? window.cocheEstado : null;
    const s = {
      x: myData.x, z: myData.z, vy: myData.vy, suelo: myData.onGround, monedas: coinsCount,
      mision: questDone, huevo: !!hasEgg, puntos: scoreCount, auto: activeCar,
      cosas: ownedItemIds.length, vueltas: coche ? coche.vueltas : 0, choques: coche ? coche.choques : 0
    };
    if (antes) {
      const avance = Math.hypot(s.x - antes.x, s.z - antes.z);
      const teletransporte = avance > 12;
      if (!window.conducir && !s.auto) {
        if (s.vy > 0.18 && antes.vy <= 0.18) sonar('salto');
        if (s.suelo && !antes.suelo && antes.vy < -0.17) sonar('caida');
        if (s.suelo && !teletransporte && avance > 0.03 && ahora > proximoPaso) {
          sonar('paso');
          proximoPaso = ahora + (isSprinting ? 230 : 320);
        }
      }
      if (s.monedas > antes.monedas && !(antes.huevo && !s.huevo)) sonar('moneda');
      if (s.mision && !antes.mision) sonar('mision');
      if (s.huevo && !antes.huevo) sonar('aviso');
      if (antes.huevo && !s.huevo && s.puntos > antes.puntos) sonar('punto');
      if (s.auto !== antes.auto) sonar('auto');
      if (s.vueltas > antes.vueltas) sonar('vuelta');
      if (s.choques > antes.choques) sonar('choque');
      if (coche && coche.derrape && Math.abs(coche.vel) > 0.3) sonar('derrape');
    }
    if (coche) rugir(Math.abs(coche.vel));
    else if (s.auto) rugir(antes && Math.hypot(s.x - antes.x, s.z - antes.z) > 0.05 ? 0.9 : 0.1);
    else rugir(null);
    antes = s;
  }
  setInterval(revisar, 33);

  // compras (también las del catálogo, con el juego cerrado)
  let compradas = null;
  setInterval(() => {
    const n = ownedItemIds.length;
    if (compradas !== null && n > compradas && n - compradas < 6) sonar('compra');
    compradas = n;
  }, 150);

  // caer a la lava o al vacío
  const reaparecerAntes = window.respawnPlayer;
  let entrada = 0;
  window.respawnPlayer = function () {
    if (inActiveGame && performance.now() - entrada > 1000) sonar('caer');
    antes = null;
    reaparecerAntes();
  };
  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    entrada = performance.now();
    antes = null;
    cargarAntes(id);
    entrada = performance.now();
    sonar('entrar');
  };

  // botones
  document.addEventListener('click', (e) => {
    if (e.target.closest('button, .game-card, .nav-btn, .pill')) { despertar(); sonar('boton'); }
  }, true);

  // chat
  new MutationObserver((cambios) => {
    if (cambios.some((c) => c.addedNodes.length)) sonar('chat');
  }).observe(document.getElementById('messages'), { childList: true });

  // peleas
  const tocar = (id, nombre) => {
    const b = document.getElementById(id);
    if (b) b.addEventListener('pointerdown', () => sonar(nombre));
  };
  const botones = document.querySelectorAll('#peleaBtns button');
  botones.forEach((b) => b.addEventListener('pointerdown', () => {
    const t = b.textContent.toUpperCase();
    sonar(t.includes('DASH') ? 'dash' : t.includes('BLOQ') ? 'bloqueo' : 'golpe');
  }));
  window.addEventListener('keydown', (e) => {
    if (e.repeat || !document.getElementById('peleaBtns').offsetParent || e.target.tagName === 'INPUT') return;
    const n = { KeyJ: 'golpe', KeyK: 'bloqueo', KeyL: 'dash' }[e.code];
    if (n) sonar(n);
  });
  tocar('btnDerrape', 'derrape');

  window.addEventListener('mp-socket', (ev) => {
    const s = ev.detail;
    s.on('fightSwing', (d) => { if (d.id !== s.id) sonar('golpe'); });
    s.on('fightHit', () => sonar('impacto'));
    s.on('fightKO', () => sonar('ko'));
    s.on('newPlayer', () => sonar('aviso'));
    s.on('amistad', () => sonar('aviso'));
  });

  // ---------- Ajustes ----------
  const fila = document.createElement('div');
  fila.className = 'setting-item';
  fila.innerHTML = '<label>Sonidos</label><select id="selSonido"><option value="si">Activados</option><option value="no">Apagados</option></select>';
  document.getElementById('settingsPanel').appendChild(fila);
  const sel = fila.querySelector('select');
  sel.value = activado ? 'si' : 'no';

  // botón rápido en el menú de pausa
  const rapido = document.createElement('button');
  rapido.type = 'button';
  rapido.id = 'btnSonido';
  rapido.style.cssText = 'border:0;border-radius:10px;padding:10px 14px;margin-top:10px;font-weight:900;color:#fff;background:#475569';
  document.querySelector('.pause-card').insertBefore(rapido, document.getElementById('salaJugadores'));

  function cambiar(si) {
    activado = si;
    try { localStorage.setItem('sb_sonido', si ? 'si' : 'no'); } catch (e) { /* sin almacenamiento */ }
    sel.value = si ? 'si' : 'no';
    rapido.textContent = si ? '🔊 Sonidos: sí' : '🔇 Sonidos: no';
    if (!si) { rugir(null); window.pararCancion(); }
  }
  sel.onchange = () => cambiar(sel.value === 'si');
  rapido.onclick = () => cambiar(!activado);
  cambiar(activado);
})();
