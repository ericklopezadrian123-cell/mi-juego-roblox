// sonidos.js: todos los sonidos y la música se generan aquí mismo (no hay archivos de audio).
// Se usan capas suaves, filtros, eco de sala y compresor para que no suenen a juego retro.
(function () {
  'use strict';
  let activado = true, ctx = null, salida = null, eco = null, ruidoBuf = null;
  try { activado = localStorage.getItem('sb_sonido') !== 'no'; } catch (e) { /* sin almacenamiento */ }

  // el navegador solo deja sonar después de tocar la pantalla
  function despertar() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!ctx) {
      ctx = new AC();
      // compresor al final: sonido parejo y sin chasquidos
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 5;
      comp.connect(ctx.destination);
      salida = ctx.createGain();
      salida.gain.value = 0.85;
      salida.connect(comp);
      // eco de sala (una respuesta generada que se va apagando)
      const sala = ctx.createConvolver();
      const largo = Math.floor(ctx.sampleRate * 1.6);
      const imp = ctx.createBuffer(2, largo, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = imp.getChannelData(c);
        let suave = 0;
        for (let i = 0; i < largo; i++) {
          suave = suave * 0.6 + (Math.random() * 2 - 1) * 0.4;
          d[i] = suave * Math.pow(1 - i / largo, 3);
        }
      }
      sala.buffer = imp;
      eco = ctx.createGain();
      eco.gain.value = 0.55;
      eco.connect(sala);
      sala.connect(salida);
      ruidoBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = ruidoBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  ['pointerdown', 'keydown', 'touchend'].forEach((n) => window.addEventListener(n, despertar, true));

  const listo = () => activado && ctx && ctx.state === 'running' && !document.hidden;

  // volumen con ataque y caída suaves; "sala" = cuánto eco lleva
  function envolver(nodo, t, dur, vol, o) {
    const g = ctx.createGain();
    const ataque = Math.min(o.ataque || 0.008, dur * 0.5);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + ataque);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    nodo.connect(g);
    let fin = g;
    if (o.lado && ctx.createStereoPanner) {
      fin = ctx.createStereoPanner();
      fin.pan.value = o.lado;
      g.connect(fin);
    }
    fin.connect(o.destino || salida);
    if (o.sala) {
      const s = ctx.createGain();
      s.gain.value = o.sala;
      fin.connect(s);
      s.connect(eco);
    }
  }
  // onda redonda que va de f1 a f2
  function voz(f1, f2, dur, vol, o = {}) {
    const t = o.t !== undefined ? o.t : ctx.currentTime + (o.espera || 0);
    const osc = ctx.createOscillator();
    osc.type = o.tipo || 'sine';
    if (o.desafinar) osc.detune.value = o.desafinar;
    osc.frequency.setValueAtTime(f1, t);
    osc.frequency.exponentialRampToValueAtTime(f2, t + dur);
    let fin = osc;
    if (o.corte) {
      fin = ctx.createBiquadFilter();
      fin.type = 'lowpass';
      fin.frequency.value = o.corte;
      osc.connect(fin);
    }
    envolver(fin, t, dur, vol, o);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }
  // aire, golpes y explosiones: ruido con un filtro que se mueve
  function soplo(dur, f1, f2, vol, o = {}) {
    const t = o.t !== undefined ? o.t : ctx.currentTime + (o.espera || 0);
    const s = ctx.createBufferSource();
    s.buffer = ruidoBuf;
    s.loop = true;
    const filtro = ctx.createBiquadFilter();
    filtro.type = o.filtro || 'lowpass';
    filtro.Q.value = o.q || 0.8;
    filtro.frequency.setValueAtTime(f1, t);
    filtro.frequency.exponentialRampToValueAtTime(f2, t + dur);
    s.connect(filtro);
    envolver(filtro, t, dur, vol, o);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.05);
  }
  // campana / marimba: varios armónicos, los agudos se apagan antes
  function campana(f, dur, vol, o = {}) {
    voz(f, f, dur, vol, Object.assign({ sala: 0.5 }, o));
    voz(f * 2.005, f * 2.005, dur * 0.55, vol * 0.35, Object.assign({ sala: 0.4 }, o));
    voz(f * 3.01, f * 3.01, dur * 0.25, vol * 0.15, o);
  }
  const melodia = (lista, paso, dur, vol) => lista.forEach((f, i) => campana(f, dur, vol, { espera: i * paso }));
  // golpe grave con cuerpo
  const bombo = (f, dur, vol, o) => voz(f, f * 0.35, dur, vol, o);

  const SONIDOS = {
    boton: () => { voz(520, 390, 0.07, 0.16); soplo(0.025, 3500, 2500, 0.06, { filtro: 'bandpass' }); },
    salto: () => { soplo(0.22, 400, 2200, 0.13, { filtro: 'bandpass', ataque: 0.05 }); voz(180, 340, 0.16, 0.1, { ataque: 0.03 }); },
    caida: () => { bombo(140, 0.16, 0.35); soplo(0.14, 900, 150, 0.22, { sala: 0.15 }); },
    paso: () => { soplo(0.07, 700 + Math.random() * 300, 180, 0.16); bombo(95, 0.06, 0.08); },
    moneda: () => { campana(1318.5, 0.35, 0.14); campana(1760, 0.55, 0.14, { espera: 0.07 }); },
    mision: () => { melodia([523, 659, 784, 1047], 0.1, 0.8, 0.17); soplo(0.9, 3000, 9000, 0.05, { filtro: 'highpass', ataque: 0.4, sala: 0.6 }); },
    compra: () => { melodia([784, 988, 1568], 0.07, 0.6, 0.16); soplo(0.1, 6000, 8000, 0.07, { filtro: 'highpass' }); },
    punto: () => melodia([659, 880, 1319], 0.09, 0.55, 0.17),
    caer: () => { soplo(0.6, 2600, 200, 0.25, { filtro: 'bandpass', ataque: 0.12, sala: 0.4 }); voz(420, 90, 0.55, 0.12); },
    chat: () => { voz(660, 990, 0.09, 0.14, { sala: 0.2 }); voz(1320, 1320, 0.07, 0.05, { espera: 0.05 }); },
    aviso: () => melodia([740, 988], 0.13, 0.6, 0.18),
    entrar: () => { melodia([392, 523, 659, 784], 0.08, 0.7, 0.13); soplo(0.6, 200, 3000, 0.1, { ataque: 0.3, sala: 0.5 }); },
    golpe: () => soplo(0.14, 500, 2800, 0.25, { filtro: 'bandpass', ataque: 0.04 }),
    impacto: () => { bombo(170, 0.2, 0.55, { sala: 0.2 }); soplo(0.1, 3200, 300, 0.4, { sala: 0.2 }); },
    bloqueo: () => { bombo(120, 0.12, 0.3); campana(420, 0.25, 0.1); soplo(0.05, 2500, 900, 0.18); },
    dash: () => soplo(0.34, 300, 3800, 0.3, { filtro: 'bandpass', ataque: 0.1, sala: 0.25 }),
    ko: () => { bombo(110, 0.9, 0.6, { sala: 0.7 }); soplo(0.8, 2000, 80, 0.3, { sala: 0.6 }); melodia([392, 311, 233], 0.17, 0.7, 0.1); },
    auto: () => { soplo(0.12, 1400, 300, 0.3); bombo(130, 0.14, 0.3, { espera: 0.07 }); },
    choque: () => { bombo(100, 0.45, 0.6, { sala: 0.4 }); soplo(0.45, 4000, 150, 0.5, { sala: 0.35 }); campana(310, 0.3, 0.08); },
    derrape: () => soplo(0.24, 2300, 1700, 0.11, { filtro: 'bandpass', q: 5, ataque: 0.04 }),
    vuelta: () => melodia([880, 1109, 1319, 1760], 0.08, 0.6, 0.15),
    silbido: () => { voz(1700, 320, 1.2, 0.09, { ataque: 0.25, sala: 0.5 }); soplo(1.2, 4000, 500, 0.12, { filtro: 'bandpass', q: 3, ataque: 0.5 }); },
    nuke: () => {
      soplo(0.25, 9000, 1500, 0.55, { sala: 0.4 });
      bombo(95, 2.2, 0.8, { sala: 0.5 });
      soplo(3, 900, 45, 0.7, { ataque: 0.03, sala: 0.7 });
      soplo(2.4, 180, 60, 0.5, { espera: 0.25, ataque: 0.2, sala: 0.5 });
      voz(55, 28, 2.8, 0.4, { ataque: 0.1 });
    },
    aplausos: () => {
      for (let i = 0; i < 140; i++) {
        const t = Math.random() * 3.2;
        soplo(0.05, 900 + Math.random() * 1700, 700, (0.08 + Math.random() * 0.14) * Math.sin(Math.PI * (t + 0.2) / 3.6), { filtro: 'bandpass', q: 1.4, espera: t, lado: Math.random() * 1.6 - 0.8, sala: 0.3 });
      }
      [520, 610, 700].forEach((f, i) => voz(f, f * 1.35, 0.7, 0.035, { tipo: 'triangle', espera: 0.5 + i * 0.3, ataque: 0.15, sala: 0.8, corte: 1500 }));
    },
    martillazo: () => {
      bombo(150, 1, 0.8, { sala: 0.6 });
      soplo(0.7, 3500, 90, 0.6, { sala: 0.6 });
      campana(196, 1.1, 0.14);
      for (let i = 0; i < 8; i++) soplo(0.06, 1800, 600, 0.12, { espera: 0.2 + Math.random() * 0.6, lado: Math.random() * 2 - 1 });
    }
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
    g.gain.value = 0.9;
    g.connect(salida);
    const envio = ctx.createGain();
    envio.gain.value = 0.35;
    g.connect(envio);
    envio.connect(eco);
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const t0 = ctx.currentTime + 0.05, negra = 60 / 112, compas = negra * 4;
    const acordes = [[48, 60, 64, 67, 71], [45, 57, 60, 64, 67], [41, 57, 60, 65, 69], [43, 59, 62, 67, 69]];
    const tema = [[76, 79, 83, 79], [76, 72, 76, 81], [77, 81, 84, 81], [79, 83, 81, 74]];
    for (let c = 0; c < 8; c++) {
      const a = acordes[c % 4], t = t0 + c * compas;
      // colchón de cuerdas: dos ondas un poco desafinadas por nota
      a.slice(1).forEach((m, i) => [-7, 7].forEach((d) => voz(hz(m), hz(m), compas * 1.05, 0.035, { t, tipo: 'sawtooth', desafinar: d, corte: 1300, ataque: 0.35, destino: g, lado: (i - 1.5) * 0.35 })));
      // bajo
      [0, 1.5, 2, 3.5].forEach((p) => voz(hz(a[0]), hz(a[0]), negra * 0.7, 0.22, { t: t + p * negra, tipo: 'triangle', corte: 500, destino: g }));
      // batería suave
      for (let p = 0; p < 4; p++) {
        voz(130, 45, 0.22, 0.4, { t: t + p * negra, destino: g });
        soplo(0.05, 8000, 9000, 0.05, { t: t + (p + 0.5) * negra, filtro: 'highpass', destino: g });
        if (p % 2) soplo(0.17, 2200, 1200, 0.16, { t: t + p * negra, filtro: 'bandpass', destino: g });
      }
      // arpegio y melodía con campanas
      for (let n = 0; n < 8; n++) {
        const f = hz(a[1 + (n % 4)] + 12);
        voz(f, f, negra * 0.5, 0.045, { t: t + n * negra / 2, destino: g, lado: n % 2 ? 0.5 : -0.5 });
      }
      if (c > 1) tema[c % 4].forEach((m, n) => campana(hz(m), negra * 1.4, 0.09, { t: t + n * negra, destino: g, sala: 0 }));
    }
  };

  // ---------- Pistas de baile (hechas aquí, no son canciones comerciales) ----------
  const PISTAS = {
    reggaeton: { nombre: 'Reggaeton', bpm: 94 },
    latin: { nombre: 'Latin Dance', bpm: 128 },
    boda: { nombre: 'Fiesta de Boda', bpm: 96 }
  };
  let pistaId = 0;
  window.pistaBaile = function (clave) {
    const P = PISTAS[clave];
    if (!P) return 'no';
    if (!activado) return 'mute';
    if (!ctx || ctx.state !== 'running') return 'toca';
    window.pararCancion();
    const yo = ++pistaId;
    const g = (cancion = ctx.createGain());
    g.gain.value = 0.8;
    g.connect(salida);
    const envio = ctx.createGain(); envio.gain.value = 0.25; g.connect(envio); envio.connect(eco);
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const st = 60 / P.bpm / 4;                       // un paso (semicorchea)
    const bombo = (t, v = 0.55) => voz(150, 42, 0.22, v, { t, destino: g });
    const caja = (t, v = 0.2) => { soplo(0.14, 3200, 1500, v, { t, filtro: 'bandpass', destino: g }); voz(210, 130, 0.1, v * 0.5, { t, tipo: 'triangle', destino: g }); };
    const hat = (t, v = 0.05) => soplo(0.04, 9000, 9500, v, { t, filtro: 'highpass', destino: g });
    const bajo = (t, m, d, v = 0.3, corte = 420) => voz(hz(m), hz(m), d, v, { t, tipo: 'triangle', corte, destino: g });
    function compas(t0, c) {
      if (clave === 'reggaeton') {
        const raiz = [45, 43, 41, 40][c % 4];          // La menor - Sol - Fa - Mi
        for (let p = 0; p < 16; p++) {
          const t = t0 + p * st;
          if (p % 4 === 0) bombo(t);
          if ([3, 6, 11, 14].includes(p)) caja(t);
          if (p % 2 === 0) hat(t);
        }
        [0, 6, 8, 14].forEach((p, i) => bajo(t0 + p * st, raiz + (i === 3 ? 7 : 0), st * 3, 0.34, 300));
        const nota = [0, 3, 7, 10, 7, 3];
        [0, 3, 6, 10, 12].forEach((p, i) => campana(hz(raiz + 24 + nota[(i + c) % nota.length]), st * 3, 0.075, { t: t0 + p * st, destino: g, sala: 0 }));
      } else if (clave === 'latin') {
        const raiz = [48, 43, 45, 41][c % 4];          // Do - Sol - La menor - Fa
        const acorde = [[0, 4, 7], [0, 4, 7], [0, 3, 7], [0, 4, 7]][c % 4];
        for (let p = 0; p < 16; p++) {
          const t = t0 + p * st;
          if (p % 4 === 0) bombo(t, 0.5);
          if (p === 4 || p === 12) caja(t, 0.17);
          if (p % 4 === 2) soplo(0.09, 8000, 9000, 0.07, { t, filtro: 'highpass', destino: g });
          else if (p % 2 === 0) hat(t, 0.025);
          if (p % 2 === 0) bajo(t, raiz - 12 + (p % 4 === 2 ? 12 : 0), st * 1.6, 0.3, 500);
        }
        [0, 3, 6, 10].forEach((p) => acorde.forEach((m, i) => voz(hz(raiz + 12 + m), hz(raiz + 12 + m), st * 2, 0.04, { t: t0 + p * st, tipo: 'sawtooth', corte: 2200, destino: g, lado: (i - 1) * 0.4 })));
        const mel = [12, 14, 16, 19, 16, 14, 12, 7];
        mel.forEach((m, i) => { if (i % 2 === 0 || c % 2) campana(hz(raiz + 12 + m), st * 2.5, 0.08, { t: t0 + i * 2 * st, destino: g, sala: 0 }); });
      } else {
        const raiz = [43, 48, 50, 43][c % 4];          // Sol - Do - Re - Sol (cumbia)
        for (let p = 0; p < 16; p++) {
          const t = t0 + p * st;
          if (p === 0 || p === 8) bombo(t, 0.5);
          if (p === 4 || p === 12) caja(t, 0.15);
          if ([0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15].includes(p)) soplo(0.05, 6000, 7000, 0.045, { t, filtro: 'highpass', destino: g });   // güiro
        }
        [0, 4, 8, 12].forEach((p, i) => bajo(t0 + p * st, raiz + (i % 2 ? 7 : 0), st * 3, 0.3, 450));
        const pent = [0, 2, 4, 7, 9, 12];
        [0, 2, 4, 6, 8, 10, 12, 14].forEach((p, i) => { const m = raiz + 24 + pent[(i * 2 + c) % pent.length]; voz(hz(m), hz(m), st * 1.8, 0.055, { t: t0 + p * st, tipo: 'sawtooth', corte: 2000, destino: g, ataque: 0.01 }); voz(hz(m), hz(m), st * 1.8, 0.03, { t: t0 + p * st, tipo: 'square', corte: 1500, desafinar: 8, destino: g }); });
      }
    }
    const largo = st * 16;
    function bloque(k, t) {
      if (yo !== pistaId || cancion !== g || k > 30) return;
      for (let c = 0; c < 4; c++) compas(t + c * largo, k * 4 + c);
      setTimeout(() => bloque(k + 1, t + 4 * largo), Math.max(200, (t + 4 * largo - ctx.currentTime - 1) * 1000));
    }
    bloque(0, ctx.currentTime + 0.1);
    return 'ok';
  };
  window.pistas = PISTAS;

  // ---------- Motor de los coches ----------
  let motor = null;
  function rugir(velocidad) {
    if (velocidad === null || !listo()) {
      if (motor) { motor.fuentes.forEach((f) => f.stop()); motor = null; }
      return;
    }
    if (!motor) {
      const filtro = ctx.createBiquadFilter(), g = ctx.createGain();
      filtro.type = 'lowpass';
      g.gain.value = 0.09;
      filtro.connect(g);
      g.connect(salida);
      // tres voces (grave, media y quinta) más el ruido del aire
      const ondas = [[1, 'sawtooth', 0.5], [0.5, 'triangle', 1], [1.51, 'sawtooth', 0.18]].map(([mult, tipo, vol]) => {
        const o = ctx.createOscillator(), v = ctx.createGain();
        o.type = tipo;
        v.gain.value = vol;
        o.connect(v);
        v.connect(filtro);
        o.start();
        return { o, mult };
      });
      const aire = ctx.createBufferSource(), paso = ctx.createBiquadFilter(), va = ctx.createGain();
      aire.buffer = ruidoBuf;
      aire.loop = true;
      paso.type = 'bandpass';
      va.gain.value = 0;
      aire.connect(paso); paso.connect(va); va.connect(salida);
      aire.start();
      motor = { ondas, filtro, paso, va, fuentes: [...ondas.map((x) => x.o), aire] };
    }
    const t = ctx.currentTime;
    motor.ondas.forEach((x) => x.o.frequency.setTargetAtTime((48 + velocidad * 115) * x.mult, t, 0.1));
    motor.filtro.frequency.setTargetAtTime(260 + velocidad * 900, t, 0.1);
    motor.paso.frequency.setTargetAtTime(500 + velocidad * 1200, t, 0.1);
    motor.va.gain.setTargetAtTime(Math.min(0.06, velocidad * 0.05), t, 0.1);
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
