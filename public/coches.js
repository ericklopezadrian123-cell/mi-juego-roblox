// coches.js: "Blox Motor", simulador de conducción con circuito, vueltas y concesionario.
(function () {
  'use strict';
  const ID = 'sim_coches';
  const RX = 150, RZ = 95, ANCHO = 24, LIMITE_X = 200, LIMITE_Z = 145;

  // [id, nombre, precio, color, vel. máx., aceleración, giro]
  const AUTOS = [
    ['auto_colibri', 'Colibrí', 0, 0x38bdf8, 0.75, 0.007, 0.034],
    ['auto_rayo', 'Rayo GT', 300, 0xef4444, 0.95, 0.009, 0.035],
    ['auto_toro', 'Toro 4x4', 500, 0x16a34a, 0.9, 0.012, 0.032],
    ['auto_cometa', 'Cometa', 800, 0xf97316, 1.1, 0.011, 0.037],
    ['auto_fenix', 'Fénix', 1200, 0xfacc15, 1.25, 0.013, 0.039],
    ['auto_halcon', 'Halcón', 1800, 0x8b5cf6, 1.4, 0.015, 0.041],
    ['auto_titan', 'Titán F', 2500, 0x111827, 1.55, 0.017, 0.042],
    ['auto_aurora', 'Aurora X', 4000, 0xf8fafc, 1.75, 0.02, 0.045]
  ];
  const buscar = (id) => AUTOS.find((a) => a[0] === id) || AUTOS[0];
  const kmh = (v) => Math.round(v * 200);

  // Miniatura propia: coche deportivo en el circuito al atardecer
  function miniatura() {
    const rueda = (x) => `<circle cx="${x}" cy="164" r="22" fill="#0b0f19"/><circle cx="${x}" cy="164" r="11" fill="#cbd5e1"/><circle cx="${x}" cy="164" r="4" fill="#475569"/>`;
    let ciudad = '', meta = '';
    [34, 58, 44, 70, 38, 52, 64, 40, 56, 46].forEach((h, i) => {
      ciudad += `<rect x="${i * 41}" y="${122 - h}" width="34" height="${h}" fill="#312e81" opacity=".75"/>`;
      ciudad += `<rect x="${i * 41 + 8}" y="${130 - h}" width="5" height="6" fill="#fde047"/><rect x="${i * 41 + 21}" y="${144 - h}" width="5" height="6" fill="#fde047"/>`;
    });
    for (let i = 0; i < 40; i++) meta += `<rect x="${i * 10}" y="${i % 2 ? 128 : 122}" width="10" height="6" fill="#fff"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220">
      <defs>
        <linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1e1b4b"/><stop offset=".6" stop-color="#db2777"/><stop offset="1" stop-color="#fb923c"/></linearGradient>
        <linearGradient id="p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset=".45" stop-color="#facc15"/><stop offset="1" stop-color="#b45309"/></linearGradient>
      </defs>
      <rect width="400" height="220" fill="url(#c)"/>
      <circle cx="312" cy="78" r="34" fill="#fde047" opacity=".9"/>
      ${ciudad}
      <rect y="122" width="400" height="98" fill="#1f2937"/>
      <rect y="122" width="400" height="12" fill="#111827"/>${meta}
      <path d="M0 196h60M100 196h60M200 196h60M300 196h60" stroke="#fff" stroke-width="5" opacity=".6"/>
      <path d="M10 126h74M26 142h66M6 158h60" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>
      <ellipse cx="222" cy="184" rx="140" ry="9" fill="#000" opacity=".45"/>
      <path d="M92 164V138q4-10 22-12l46-6 34-28q8-6 22-6h38q14 0 26 10l28 24 36 8q14 4 16 18v18z" fill="url(#p)"/>
      <path d="M170 120l30-23q5-4 13-4h20v27zM240 93h14q9 0 17 7l22 20h-53z" fill="#1e3a5f"/>
      <path d="M84 112h40v8H84zM96 120h7v14h-7z" fill="#111827"/>
      <path d="M100 148h244" stroke="#111827" stroke-width="5"/>
      <path d="M340 138l18 5v7l-18-2z" fill="#fef9c3"/><rect x="92" y="138" width="10" height="10" fill="#ef4444"/>
      ${rueda(140)}${rueda(302)}
      <rect x="14" y="14" width="86" height="24" rx="12" fill="#000" opacity=".55"/>
      <text x="57" y="31" fill="#fff" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">COCHES</text>
      <text x="17" y="211" fill="#000" font-family="sans-serif" font-size="24" font-weight="900">BLOX MOTOR</text>
      <text x="16" y="210" fill="#fff" font-family="sans-serif" font-size="24" font-weight="900">BLOX MOTOR</text>
    </svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  const edificios = []; // [x, z] para chocar contra ellos

  const JUEGO = {
    id: ID, title: 'Blox Motor: Simulador', cat: 'COCHES', mode: 'arena', seed: 11,
    c1: '#0f766e', c2: '#0f172a', acc: '#facc15', sky: 0x93c5fd, ground: '#4ade80',
    rating: 'NUEVO · COCHES', desc: 'Conduce en circuito, derrapa, gana Rotbux cada 5 vueltas y compra coches nuevos.',
    goal: 'Completa 3 vueltas → +2 Rotbux'
  };
  JUEGO.cover = miniatura();
  GAMES_CATALOG.unshift(JUEGO);

  let activo = false, elegido = 'auto_colibri', miCoche = null, socket = null;
  let choques = 0, vel = 0, rumbo = 0, punto = 0, vueltas = 0, inicio = 0, mejor = null;
  try { elegido = localStorage.getItem('sb_auto') || elegido; } catch (e) { /* sin almacenamiento */ }

  const mat = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color }, extra));
  function caja(grupo, w, h, d, material, x, y, z) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z);
    m.castShadow = true;
    grupo.add(m);
    return m;
  }

  function crearCoche(id) {
    const a = buscar(id), g = new THREE.Group();
    const pintura = mat(a[3], { metalness: 0.65, roughness: 0.25 });
    const vidrio = mat(0x1e3a5f, { metalness: 0.9, roughness: 0.1 });
    const negro = mat(0x0b0f19, { roughness: 0.8 });
    const luz = mat(0xfef9c3, { emissive: 0xfde047 });
    const freno = mat(0xef4444, { emissive: 0xb91c1c });
    const alto = a[0] === 'auto_toro' ? 0.45 : 0;
    caja(g, 2.7, 0.6, 5.2, pintura, 0, 0.85 + alto, 0);
    caja(g, 2.5, 0.3, 1.5, pintura, 0, 1.25 + alto, 1.7);
    caja(g, 2.2, 0.75, 2.2, vidrio, 0, 1.52 + alto, -0.35);
    caja(g, 2.25, 0.14, 1.7, pintura, 0, 1.95 + alto, -0.45);
    caja(g, 2.8, 0.25, 0.3, negro, 0, 0.68 + alto, 2.65);
    caja(g, 2.8, 0.25, 0.3, negro, 0, 0.68 + alto, -2.65);
    [-0.85, 0.85].forEach((x) => {
      caja(g, 0.6, 0.22, 0.1, luz, x, 1.0 + alto, 2.62);
      caja(g, 0.7, 0.2, 0.1, freno, x, 1.02 + alto, -2.62);
    });
    if (a[2] >= 800 && !alto) {
      caja(g, 2.7, 0.12, 0.65, pintura, 0, 1.65, -2.4);
      [-0.9, 0.9].forEach((x) => caja(g, 0.14, 0.5, 0.2, negro, x, 1.35, -2.4));
    }
    const radio = 0.55 + alto * 0.4;
    const llanta = new THREE.CylinderGeometry(radio, radio, 0.5, 18);
    llanta.rotateZ(Math.PI / 2);
    const rin = new THREE.CylinderGeometry(radio * 0.55, radio * 0.55, 0.54, 6);
    rin.rotateZ(Math.PI / 2);
    g.userData.ruedas = [];
    [[-1.4, 1.65], [1.4, 1.65], [-1.4, -1.65], [1.4, -1.65]].forEach(([x, z]) => {
      const r = new THREE.Group();
      r.add(new THREE.Mesh(llanta, negro), new THREE.Mesh(rin, mat(0xcbd5e1, { metalness: 0.9, roughness: 0.2 })));
      r.position.set(x, radio, z);
      g.add(r);
      g.userData.ruedas.push(r);
    });
    g.userData.id = a[0];
    return g;
  }

  // Cambia el muñeco por el coche (o lo devuelve a la normalidad)
  function vestir(av, id) {
    let c = av.userData.coche;
    if (c && c.userData.id !== id) { av.remove(c); c = null; }
    if (!c && id) { c = crearCoche(id); av.add(c); }
    av.userData.coche = c;
    av.children.forEach((h) => { if (h !== c && !h.isSprite) h.visible = !id; });
    return c;
  }

  // ---------- Interfaz ----------
  const hud = document.createElement('div');
  hud.id = 'cocheHud';
  hud.style.cssText = 'position:fixed;left:50%;top:92px;transform:translateX(-50%);z-index:13;display:none;background:rgba(15,23,42,.88);color:#fff;border-radius:14px;padding:6px 16px;font:900 .95rem sans-serif;text-align:center;white-space:nowrap';
  document.body.appendChild(hud);
  const estilo = document.createElement('style');
  estilo.textContent = '#cocheBtns{display:none;gap:12px;pointer-events:auto}#cocheBtns button{height:66px;padding:0 18px;border-radius:16px;border:1px solid rgba(255,255,255,.3);color:#fff;font-weight:900;touch-action:none}@media (max-width:700px){#cocheBtns button{height:56px;padding:0 10px;font-size:.7rem}}';
  document.head.appendChild(estilo);
  const botones = document.createElement('div');
  botones.id = 'cocheBtns';
  botones.innerHTML = '<button id="btnAutos" style="background:#0f766e">CONCESIONARIO</button><button id="btnDerrape" style="background:#dc2626">DERRAPE</button>';
  document.querySelector('.action-pad').prepend(botones);

  const fichas = AUTOS.map((a) => ({
    id: a[0], nombre: a[1], precio: a[2], icono: '🚗',
    desc: kmh(a[4]) + ' km/h · aceleración ' + Math.round(a[5] * 1000) + '/20'
  }));
  document.getElementById('btnAutos').onclick = () => {
    vel = 0;
    window.abrirTienda('🚗 Concesionario Blox Motor', fichas, {
      enUso: elegido,
      usar: (id) => {
        elegido = id;
        try { localStorage.setItem('sb_auto', id); } catch (e) { /* sin almacenamiento */ }
        if (socket && socket.connected) socket.emit('coche', id);
      }
    });
  };
  let derrape = false;
  const bd = document.getElementById('btnDerrape');
  bd.addEventListener('pointerdown', (e) => { e.preventDefault(); derrape = true; });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => bd.addEventListener(ev, () => (derrape = false)));

  // ---------- Física (la llama game.js en cada cuadro) ----------
  function conducir() {
    if (!ownedItemIds.includes(elegido) && buscar(elegido)[2] > 0) elegido = 'auto_colibri';
    const a = buscar(elegido);
    const turbo = ownedItemIds.includes('pase_turbo') ? 1.15 : 1;
    const gas = keys['KeyW'] || keys['ArrowUp'];
    const atras = keys['KeyS'] || keys['ArrowDown'];
    const giro = window.joy && window.joy.fuerza ? -window.joy.x : (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0);
    const frenoMano = derrape || keys['Space'];
    const e = Math.hypot(myData.x / RX, myData.z / RZ);
    const enPista = Math.abs(e - 1) * ((RX + RZ) / 2) < ANCHO / 2 + 3;
    const tope = a[4] * turbo * (enPista ? 1 : 0.45);

    if (gas) vel += a[5] * turbo;
    else if (atras) vel -= vel > 0 ? 0.025 : a[5];
    else vel *= 0.985;
    if (frenoMano) vel *= 0.975;
    if (vel > tope) vel = Math.max(tope, vel - 0.02);
    vel = Math.max(-0.35, vel);
    if (Math.abs(vel) < 0.003) vel = 0;

    rumbo += giro * a[6] * Math.min(1, Math.abs(vel) * 3) * Math.sign(vel) * (frenoMano ? 1.7 : 1);
    myData.x += Math.sin(rumbo) * vel;
    myData.z += Math.cos(rumbo) * vel;
    if (Math.abs(myData.x) > LIMITE_X || Math.abs(myData.z) > LIMITE_Z) {
      myData.x = Math.max(-LIMITE_X, Math.min(LIMITE_X, myData.x));
      myData.z = Math.max(-LIMITE_Z, Math.min(LIMITE_Z, myData.z));
      if (Math.abs(vel) > 0.15) choques++;
      vel *= -0.3;
    }
    edificios.forEach(([x, z]) => {
      const dx = myData.x - x, dz = myData.z - z;
      if (Math.abs(dx) >= 10 || Math.abs(dz) >= 10) return;
      if (Math.abs(dx) > Math.abs(dz)) myData.x = x + (Math.sign(dx) || 1) * 10;
      else myData.z = z + (Math.sign(dz) || 1) * 10;
      if (Math.abs(vel) > 0.15) choques++;
      vel *= 0.5; // choque
    });
    myData.y = 0; myData.vy = 0; myData.onGround = true; myData.ry = rumbo;

    // la cámara va detrás del coche
    let d = rumbo + Math.PI - camYaw;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    camYaw += d * 0.08;

    const ruedas = miCoche ? miCoche.userData.ruedas : [];
    ruedas.forEach((r) => (r.rotation.x += vel * 1.7));

    // Puntos de control: hay que pasar los 4 en orden para contar la vuelta
    const ang = ((punto + 1) % 4) * Math.PI / 2;
    if (Math.hypot(myData.x - Math.cos(ang) * RX, myData.z - Math.sin(ang) * RZ) < ANCHO) {
      punto = (punto + 1) % 4;
      if (punto === 0) vueltaCompleta();
    }
    window.cocheEstado = { vel, derrape: frenoMano && Math.abs(giro) > 0.2, vueltas, choques }; // para sonidos.js
    hud.textContent = '🏁 ' + kmh(Math.abs(vel)) + ' km/h · Vueltas ' + vueltas + ' · ' +
      ((performance.now() - inicio) / 1000).toFixed(1) + 's' + (mejor ? ' · Mejor ' + mejor.toFixed(1) + 's' : '');
  }

  function vueltaCompleta() {
    const t = (performance.now() - inicio) / 1000;
    inicio = performance.now();
    vueltas++;
    if (!mejor || t < mejor) mejor = t;
    // cada vuelta paga muy poco: 1 Rotbux cada 5 vueltas
    const premio = vueltas % 5 === 0 ? (window.multPremio || 1) : 0;
    robuxCount += premio;
    scoreCount += 50;
    completeQuestIfReady(vueltas);
    updateHudStats();
    document.getElementById('hudMission').textContent = '🏁 Vuelta en ' + t.toFixed(1) + 's' + (premio ? ' · +' + premio + ' Rotbux' : '');
  }

  // ---------- Mapa ----------
  function construir() {
    clearMapObjects();
    createBlock(0, -0.5, 0, LIMITE_X * 2 + 20, 1, LIMITE_Z * 2 + 20, 0x4ade80, true, '#3f9b52');
    const asfalto = mat(0x2b2f36, { roughness: 0.95 });
    const blanco = mat(0xf8fafc), rojo = mat(0xdc2626);
    const N = 96;
    const decor = new THREE.Group();
    for (let i = 0; i < N; i++) {
      const a = i * Math.PI * 2 / N, b = (i + 1) * Math.PI * 2 / N;
      const x1 = Math.cos(a) * RX, z1 = Math.sin(a) * RZ, x2 = Math.cos(b) * RX, z2 = Math.sin(b) * RZ;
      const largo = Math.hypot(x2 - x1, z2 - z1), dir = Math.atan2(x2 - x1, z2 - z1);
      const tramo = new THREE.Group();
      tramo.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2);
      tramo.rotation.y = dir;
      caja(tramo, ANCHO, 0.1, largo + 2.5, asfalto, 0, 0.03 + (i % 2) * 0.004, 0);
      if (i % 2 === 0) caja(tramo, 0.5, 0.05, largo * 0.6, blanco, 0, 0.11, 0);
      [-1, 1].forEach((l) => caja(tramo, 1.4, 0.18, largo, i % 2 ? rojo : blanco, l * (ANCHO / 2), 0.09, 0));
      decor.add(tramo);
    }
    // meta
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) {
      caja(decor, 2, 0.05, 1.5, (i + j) % 2 ? blanco : mat(0x111111), RX - 11 + i * 2, 0.13, j * 1.5 - 0.75);
    }
    const poste = mat(0x475569, { metalness: 0.7 });
    [-1, 1].forEach((l) => caja(decor, 1, 10, 1, poste, RX + l * (ANCHO / 2 + 1), 5, 0));
    caja(decor, ANCHO + 3, 1.6, 0.6, rojo, RX, 10, 0);
    // gradas y edificios
    edificios.length = 0;
    const colores = [0x64748b, 0x0ea5e9, 0xf59e0b, 0x94a3b8, 0x7c3aed];
    for (let i = 0; i < 18; i++) {
      const x = -85 + (i % 6) * 34, z = -40 + Math.floor(i / 6) * 40, h = 8 + (i * 7) % 22;
      edificios.push([x, z]);
      caja(decor, 16, h, 16, mat(colores[i % 5], { roughness: 0.4, metalness: 0.3 }), x, h / 2, z);
      for (let y = 3; y < h - 1; y += 4) caja(decor, 16.2, 1.4, 16.2, mat(0x1e293b, { metalness: 0.9, roughness: 0.15 }), x, y, z);
    }
    scene.add(decor);
    propsObjects.push(decor);
    createClouds();
  }

  function salir() {
    activo = false;
    derrape = false;
    window.conducir = null;
    if (myAvatar) vestir(myAvatar, null);
    miCoche = null;
    hud.style.display = botones.style.display = 'none';
    ['jumpTouch', 'sprintTouch', 'actionTouch'].forEach((i) => (document.getElementById(i).style.display = ''));
    camDistance = 12;
  }

  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    if (activo) salir();
    cargarAntes(id);
    if (id !== ID) return;
    construir();
    activo = true;
    vel = 0; rumbo = 0; punto = 0; vueltas = 0; mejor = null; inicio = performance.now();
    checkpointPos = { x: RX, y: 0, z: 4 };
    respawnPlayer();
    camYaw = Math.PI; camPitch = 0.3; camDistance = 15;
    questLabel = 'Completa 3 vueltas'; questTarget = 3; questReward = 2; questDone = false;
    updateHudStats();
    window.conducir = conducir;
    hud.style.display = 'block';
    botones.style.display = 'flex';
    ['jumpTouch', 'sprintTouch', 'actionTouch'].forEach((i) => (document.getElementById(i).style.display = 'none'));
    document.getElementById('hudMission').textContent = 'Joystick: arriba acelera, abajo frena, a los lados gira · mantén DERRAPE en las curvas';
  };
  document.getElementById('leaveGameBtn').addEventListener('click', salir);

  window.addEventListener('mp-socket', (ev) => {
    socket = ev.detail;
    // al entrar a la sala, avisamos qué coche llevamos
    socket.on('currentPlayers', (all) => {
      if (!activo) return;
      socket.emit('coche', elegido);
      setTimeout(() => Object.keys(all).forEach((id) => {
        const o = (window.mpOthers || {})[id];
        if (o) o.coche = all[id].coche || 'auto_colibri';
      }), 0);
    });
    socket.on('coche', (d) => {
      const o = (window.mpOthers || {})[d.id];
      if (o) o.coche = d.coche;
    });
  });

  const dibujar = renderer.render.bind(renderer);
  renderer.render = function (s, c) {
    if (activo && myAvatar) {
      miCoche = vestir(myAvatar, elegido);
      myAvatar.rotation.y = rumbo;
      const otros = window.mpOthers || {};
      for (const id in otros) vestir(otros[id].av, otros[id].coche || 'auto_colibri');
    }
    dibujar(s, c);
  };

  const total = GAMES_CATALOG.length;
  document.getElementById('navHome').textContent = 'Experiencias (' + total + ')';
  document.getElementById('gameSearch').placeholder = 'Buscar entre ' + total + ' experiencias...';
  const pill = document.createElement('button');
  pill.className = 'pill';
  pill.dataset.cat = 'COCHES';
  pill.textContent = 'Coches';
  pill.onclick = () => {
    document.querySelectorAll('#categoryPills .pill').forEach((x) => x.classList.remove('active'));
    pill.classList.add('active');
    selectedCategory = 'COCHES';
    renderGamesList(document.getElementById('gameSearch').value, selectedCategory);
  };
  document.getElementById('categoryPills').appendChild(pill);
})();
