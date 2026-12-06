// pelea.js: "Arena de Titanes", modo de peleas entre jugadores.
// Se carga DESPUÉS de multiplayer.js. El daño lo decide el servidor (server.js).
(function () {
  'use strict';
  const ID = 'pelea_titanes';
  const LIMITE = 44;

  const JUEGO = {
    id: ID, title: 'Arena de Titanes', cat: 'PELEA', mode: 'arena', seed: 7,
    c1: '#991b1b', c2: '#1e293b', acc: '#facc15', sky: 0xfdba74, ground: '#94a3b8',
    rating: 'NUEVO · PELEA',
    desc: 'Pelea contra otros jugadores: combo de 4 golpes, bloqueo y dash.',
    goal: 'Derriba 3 rivales → +1 Rotbux'
  };
  // ---------- Miniatura: dos titanes chocando puños ----------
  function miniatura() {
    // peleador mirando a la derecha; el de la derecha es el mismo en espejo
    const titan = (cuerpo, sombra, banda) =>
      `<path d="M92 142l-22 38h22l18-34z M118 142l20 38h22l-26-42z" fill="${sombra}"/>` +
      `<path d="M78 78h62l-12 68H90z" fill="${cuerpo}"/>` +
      `<path d="M80 84L56 112l20 20 12-14-8-7 14-17z" fill="${sombra}"/>` +
      `<path d="M128 82l40 10v20l-46-8z" fill="${cuerpo}"/>` +
      `<rect x="162" y="86" width="30" height="30" rx="7" fill="#f1c27d"/>` +
      `<rect x="92" y="42" width="38" height="36" rx="9" fill="#f1c27d"/>` +
      `<path d="M90 52h42v10H90z M90 54l-24-8 6 12-10 8 28-4z" fill="${banda}"/>` +
      `<path d="M112 66l14-3v6l-14 2z" fill="#111827"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220">
      <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#7f1d1d"/><stop offset="1" stop-color="#1e1b4b"/></linearGradient></defs>
      <rect width="400" height="220" fill="url(#g)"/>
      <polygon points="200,20 217,74 268,48 240,96 300,104 242,118 272,165 218,138 200,190 182,138 128,165 158,118 100,104 160,96 132,48 183,74" fill="#facc15"/>
      <circle cx="200" cy="102" r="26" fill="#ffffff"/>
      <g transform="translate(6,0)">${titan('#ef4444', '#991b1b', '#facc15')}</g>
      <g transform="translate(394,0) scale(-1,1)">${titan('#8b5cf6', '#5b21b6', '#22d3ee')}</g>
      <rect y="176" width="400" height="44" fill="#0f172a" opacity="0.75"/>
      <rect x="14" y="14" width="84" height="24" rx="12" fill="rgba(0,0,0,0.55)"/>
      <text x="56" y="31" fill="#ffffff" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">PELEA</text>
      <text x="200" y="206" fill="#ffffff" font-family="sans-serif" font-size="24" font-weight="900" text-anchor="middle">ARENA DE TITANES</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  JUEGO.cover = miniatura();
  GAMES_CATALOG.unshift(JUEGO);

  let activo = false, socket = null;
  let miVida = 100, ko = false, bajas = 0;
  let combo = 0, ultimoGolpe = 0, bloqueando = false, velocidadAntes = 0;
  let dashHasta = 0, dashListo = 0;
  const empuje = { x: 0, z: 0 };
  const vidas = {};   // vida de los rivales
  const poses = {};   // animación de golpe/bloqueo por jugador ('yo' = tú)

  // ---------- Interfaz ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #vidaBox{position:fixed;left:50%;bottom:56px;transform:translateX(-50%);width:240px;height:22px;z-index:13;display:none;background:rgba(15,23,42,.85);border:2px solid rgba(255,255,255,.35);border-radius:999px;overflow:hidden}
    #vidaBarra{height:100%;width:100%;background:#22c55e;transition:width .15s}
    #vidaTxt{position:absolute;inset:0;text-align:center;font:900 .8rem/18px sans-serif;color:#fff;text-shadow:0 1px 2px #000}
    #peleaBtns{display:none;gap:12px;pointer-events:auto}
    #peleaBtns button{width:84px;height:66px;border-radius:16px;border:1px solid rgba(255,255,255,.3);color:#fff;font-weight:900;touch-action:none}
    @media (max-width:700px){#vidaBox{bottom:215px;width:180px}#peleaBtns button{width:66px;height:56px;font-size:.7rem}}
  `;
  document.head.appendChild(estilo);

  const vidaBox = document.createElement('div');
  vidaBox.id = 'vidaBox';
  vidaBox.innerHTML = '<div id="vidaBarra"></div><div id="vidaTxt"></div>';
  document.body.appendChild(vidaBox);

  const botones = document.createElement('div');
  botones.id = 'peleaBtns';
  botones.innerHTML =
    '<button id="btnDash" style="background:#7c3aed">DASH</button>' +
    '<button id="btnBloq" style="background:#475569">BLOQUEO</button>' +
    '<button id="btnGolpe" style="background:#dc2626">GOLPE</button>';
  document.querySelector('.action-pad').prepend(botones);

  const aviso = (t) => { document.getElementById('hudMission').textContent = t; };
  function pintarVida() {
    const b = document.getElementById('vidaBarra');
    b.style.width = miVida + '%';
    b.style.background = miVida > 50 ? '#22c55e' : miVida > 25 ? '#f59e0b' : '#ef4444';
    document.getElementById('vidaTxt').textContent = '❤️ ' + miVida;
  }

  // ---------- Barra de vida sobre los rivales ----------
  function barraRival(av, vida) {
    let s = av.userData.barraVida;
    if (!s) {
      const cv = document.createElement('canvas');
      cv.width = 128; cv.height = 16;
      s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv) }));
      s.position.y = 4.45;
      s.scale.set(2.4, 0.3, 1);
      av.add(s);
      av.userData.barraVida = s;
    }
    if (s.userData.vida === vida) return;
    s.userData.vida = vida;
    const c = s.material.map.image.getContext('2d');
    c.fillStyle = '#111827'; c.fillRect(0, 0, 128, 16);
    c.fillStyle = vida > 50 ? '#22c55e' : vida > 25 ? '#f59e0b' : '#ef4444';
    c.fillRect(2, 2, 124 * vida / 100, 12);
    s.material.map.needsUpdate = true;
  }

  // ---------- Acciones ----------
  const puedo = () => activo && inActiveGame && !isPaused && !ko;

  function rivalCercano(rango) {
    let mejor = null, d = rango;
    const otros = window.mpOthers || {};
    for (const id in otros) {
      const p = otros[id].av.position;
      const dist = Math.hypot(p.x - myData.x, p.z - myData.z);
      if (dist < d && vidas[id] !== 0) { d = dist; mejor = p; }
    }
    return mejor;
  }

  function golpear() {
    const ahora = performance.now();
    if (!puedo() || bloqueando || ahora - ultimoGolpe < 380) return;
    combo = ahora - ultimoGolpe < 900 ? (combo + 1) % 4 : 0;
    ultimoGolpe = ahora;
    const r = rivalCercano(7);   // apunta solo al rival más cercano
    if (r) myData.ry = Math.atan2(r.x - myData.x, r.z - myData.z);
    poses.yo = { golpe: combo, hasta: ahora + 220 };
    if (socket && socket.connected) socket.emit('fightAttack', { combo, ry: myData.ry });
  }

  function bloquear(si) {
    if (si === bloqueando || (si && !puedo())) return;
    bloqueando = si;
    if (si) { velocidadAntes = moveSpeed; moveSpeed *= 0.35; }
    else moveSpeed = velocidadAntes;
    if (socket && socket.connected) socket.emit('fightBlock', si);
  }

  function dash() {
    const ahora = performance.now();
    if (!puedo() || bloqueando || ahora < dashListo) return;
    dashHasta = ahora + 160;
    dashListo = ahora + 1500;
  }

  function boton(id, alBajar, alSubir) {
    const b = document.getElementById(id);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); alBajar(); });
    if (alSubir) ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => b.addEventListener(ev, alSubir));
  }
  boton('btnGolpe', golpear);
  boton('btnBloq', () => bloquear(true), () => bloquear(false));
  boton('btnDash', dash);

  // En PC: J golpe, K bloqueo (mantener), L dash
  window.addEventListener('keydown', (e) => {
    if (document.activeElement === document.getElementById('chatInput') || e.repeat) return;
    if (e.code === 'KeyJ') golpear();
    if (e.code === 'KeyK') bloquear(true);
    if (e.code === 'KeyL') dash();
  });
  window.addEventListener('keyup', (e) => { if (e.code === 'KeyK') bloquear(false); });

  // ---------- Mensajes del servidor ----------
  window.addEventListener('mp-socket', (ev) => {
    socket = ev.detail;
    socket.on('currentPlayers', (all) => {
      Object.keys(all).forEach((id) => { vidas[id] = all[id].hp; });
    });
    socket.on('newPlayer', (p) => { vidas[p.id] = p.hp; });
    socket.on('fightSwing', (s) => { poses[s.id] = { golpe: s.combo, hasta: performance.now() + 220 }; });
    socket.on('fightBlock', (s) => { poses[s.id] = { bloqueo: s.on, hasta: s.on ? Infinity : 0 }; });
    socket.on('fightHit', (h) => {
      if (!activo) return;
      vidas[h.to] = h.hp;
      if (h.to !== socket.id) return;
      miVida = h.hp;
      empuje.x = h.kx; empuje.z = h.kz;
      if (h.ko) myData.vy = 0.22;
      pintarVida();
    });
    socket.on('fightKO', (k) => {
      if (!activo) return;
      if (k.id === socket.id) {
        bloquear(false);
        ko = true;
        aviso('💥 ¡Te derribaron! Vuelves en 3 segundos');
      } else if (k.by === socket.id) {
        bajas++;
        scoreCount += 50;
        completeQuestIfReady(bajas);
        updateHudStats();
        aviso('🏆 ¡Derribaste a un rival! (' + bajas + ')');
      }
    });
    socket.on('fightRespawn', (r) => {
      vidas[r.id] = 100;
      if (!activo || r.id !== socket.id) return;
      ko = false;
      miVida = 100;
      empuje.x = empuje.z = 0;
      pintarVida();
      respawnPlayer();
      aviso('⚔️ ¡A pelear!');
    });
  });

  // ---------- Movimiento y animación (antes de dibujar cada cuadro) ----------
  function posar(av, pose, ahora) {
    if (!pose || ahora > pose.hasta) return;
    const u = av.userData;
    if (pose.bloqueo) {
      u.leftArm.rotation.x = u.rightArm.rotation.x = -Math.PI * 0.65;
    } else if (pose.golpe === 3) {
      u.leftArm.rotation.x = u.rightArm.rotation.x = -Math.PI / 2;
    } else {
      (pose.golpe % 2 ? u.leftArm : u.rightArm).rotation.x = -Math.PI / 2;
    }
  }

  let antes = performance.now();
  const dibujar = renderer.render.bind(renderer);
  renderer.render = function (s, c) {
    const ahora = performance.now();
    const paso = Math.min(3, (ahora - antes) / 16.7);
    antes = ahora;
    if (activo && inActiveGame && myAvatar) {
      if (ko && !isPaused) { Object.keys(keys).forEach((k) => (keys[k] = false)); }
      if (!isPaused) {
        if (ahora < dashHasta) {
          myData.x += Math.sin(myData.ry) * 0.9 * paso;
          myData.z += Math.cos(myData.ry) * 0.9 * paso;
        }
        myData.x += empuje.x * paso; myData.z += empuje.z * paso;
        empuje.x *= Math.pow(0.85, paso); empuje.z *= Math.pow(0.85, paso);
        myData.x = Math.max(-LIMITE, Math.min(LIMITE, myData.x));
        myData.z = Math.max(-LIMITE, Math.min(LIMITE, myData.z));
        myAvatar.position.x = myData.x; myAvatar.position.z = myData.z;
      }
      if (ko || !myAvatar.userData.posando) myAvatar.rotation.x = ko ? -Math.PI / 2 : 0;
      posar(myAvatar, bloqueando ? { bloqueo: true, hasta: Infinity } : poses.yo, ahora);
      const otros = window.mpOthers || {};
      for (const id in otros) {
        const av = otros[id].av;
        const vida = typeof vidas[id] === 'number' ? vidas[id] : 100;
        barraRival(av, vida);
        if (vida === 0 || !av.userData.posando) av.rotation.x = vida === 0 ? -Math.PI / 2 : 0;
        posar(av, poses[id], ahora);
      }
    }
    dibujar(s, c);
  };

  // ---------- Mapa ----------
  function construirArena() {
    clearMapObjects();
    createBlock(0, -0.5, 0, 96, 1, 96, 0x94a3b8, true, '#94a3b8');
    createBlock(0, 0.02, 0, 40, 0.05, 40, 0x7f1d1d);
    createPerimeterWalls(96, 0x1e293b);
    [[-38, -38], [38, -38], [-38, 38], [38, 38]].forEach(([x, z]) => createBlock(x, 6, z, 5, 12, 5, 0xf59e0b));
    createClouds();
  }

  function salirDePelea() {
    bloquear(false);
    activo = false;
    ko = false;
    if (myAvatar) myAvatar.rotation.x = 0;
    vidaBox.style.display = botones.style.display = 'none';
    document.getElementById('actionTouch').style.display = '';
  }

  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    if (activo) salirDePelea();
    cargarAntes(id);
    if (id !== ID) return;
    construirArena();
    activo = true;
    miVida = 100; bajas = 0; combo = 0; empuje.x = empuje.z = 0;
    Object.keys(vidas).forEach((k) => delete vidas[k]);
    checkpointPos = { x: Math.random() * 30 - 15, y: 1, z: Math.random() * 30 - 15 };
    respawnPlayer();
    camDistance = 12;
    questLabel = 'Derriba 3 rivales'; questTarget = 3; questReward = 1; questDone = false;
    updateHudStats();
    pintarVida();
    vidaBox.style.display = 'block';
    botones.style.display = 'flex';
    document.getElementById('actionTouch').style.display = 'none';
    aviso('⚔️ GOLPE para atacar · mantén BLOQUEO · DASH para esquivar');
  };
  document.getElementById('leaveGameBtn').addEventListener('click', salirDePelea);

  // ---------- Lobby: botón de categoría y contadores ----------
  const total = GAMES_CATALOG.length;
  document.getElementById('navHome').textContent = 'Experiencias (' + total + ')';
  document.getElementById('gameSearch').placeholder = 'Buscar entre ' + total + ' experiencias...';
  const pill = document.createElement('button');
  pill.className = 'pill';
  pill.dataset.cat = 'PELEA';
  pill.textContent = 'Pelea';
  pill.onclick = () => {
    document.querySelectorAll('#categoryPills .pill').forEach((x) => x.classList.remove('active'));
    pill.classList.add('active');
    selectedCategory = 'PELEA';
    renderGamesList(document.getElementById('gameSearch').value, selectedCategory);
  };
  document.getElementById('categoryPills').appendChild(pill);
})();
