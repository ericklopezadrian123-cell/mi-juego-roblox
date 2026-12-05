// coches.js: "Blox Motor", simulador de conducción con circuito, vueltas y concesionario.
(function () {
  'use strict';
  const ID = 'sim_coches';
  const ANCHO = 24, LIMITE_X = 330, LIMITE_Z = 255;

  // ---------- Trazado: curvas, eses y horquillas (curva suave que pasa por estos puntos) ----------
  const CONTROL = [
    [260, -60], [262, 60], [235, 150], [170, 185], [110, 140], [60, 92], [0, 120], [-40, 185],
    [-120, 200], [-200, 170], [-206, 104], [-150, 70], [-128, 22], [-170, -20], [-250, -50], [-260, -130],
    [-200, -190], [-110, -170], [-60, -100], [10, -80], [60, -150], [130, -190], [220, -170], [255, -120]
  ];
  const PISTA = [];
  CONTROL.forEach((p1, i) => {
    const n = CONTROL.length;
    const p0 = CONTROL[(i + n - 1) % n], p2 = CONTROL[(i + 1) % n], p3 = CONTROL[(i + 2) % n];
    for (let k = 0; k < 14; k++) {
      const t = k / 14;
      const eje = (j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t +
        (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t);
      PISTA.push([eje(0), eje(1)]);
    }
  });
  const rumboEn = (i) => {
    const a = PISTA[i], b = PISTA[(i + 1) % PISTA.length];
    return Math.atan2(b[0] - a[0], b[1] - a[1]);
  };
  // puntos de control repartidos por la pista (el primero es la meta)
  const CONTROLES = [];
  for (let i = 0; i < 12; i++) CONTROLES.push(PISTA[Math.floor(i * PISTA.length / 12)]);
  const distanciaPista = (x, z) => {
    let menor = Infinity;
    for (let i = 0; i < PISTA.length; i++) {
      const [ax, az] = PISTA[i], [bx, bz] = PISTA[(i + 1) % PISTA.length];
      const dx = bx - ax, dz = bz - az;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz)));
      menor = Math.min(menor, Math.hypot(x - ax - dx * t, z - az - dz * t));
    }
    return menor;
  };
  window.pistaCoches = { puntos: PISTA, controles: CONTROLES, ancho: ANCHO };

  // [id, nombre, precio, color, vel. máx., aceleración, giro]
  const AUTOS = [
    ['auto_colibri', 'Colibrí', 0, 0x38bdf8, 0.75, 0.007, 0.034],
    ['auto_rayo', 'Rayo GT', 1500, 0xef4444, 0.95, 0.009, 0.035],
    ['auto_toro', 'Toro 4x4', 2500, 0x16a34a, 0.9, 0.012, 0.032],
    ['auto_cometa', 'Cometa', 4000, 0xf97316, 1.1, 0.011, 0.037],
    ['auto_fenix', 'Fénix', 6000, 0xfacc15, 1.25, 0.013, 0.039],
    ['auto_halcon', 'Halcón', 9000, 0x8b5cf6, 1.4, 0.015, 0.041],
    ['auto_titan', 'Titán F', 12500, 0x111827, 1.55, 0.017, 0.042],
    ['auto_aurora', 'Aurora X', 20000, 0xf8fafc, 1.75, 0.02, 0.045]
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
    if (a[2] >= 4000 && !alto) {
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
  const texto = document.createElement('div');
  const mapa = document.createElement('canvas');
  mapa.id = 'cocheMapa';
  mapa.width = 264; mapa.height = 204;
  hud.append(texto);
  document.body.appendChild(mapa); // a la derecha, para no tapar los mensajes
  function pintarMapa() {
    const c = mapa.getContext('2d');
    if (!c) return;
    const px = (x) => 132 - x * 0.4, pz = (z) => 102 - z * 0.4; // girado para que coincida con la salida
    c.clearRect(0, 0, 264, 204);
    c.beginPath();
    PISTA.forEach(([x, z], i) => (i ? c.lineTo(px(x), pz(z)) : c.moveTo(px(x), pz(z))));
    c.closePath();
    c.lineWidth = 8;
    c.strokeStyle = '#cbd5e1';
    c.stroke();
    const punto2 = (x, z, color) => { c.fillStyle = color; c.beginPath(); c.arc(px(x), pz(z), 7, 0, Math.PI * 2); c.fill(); };
    punto2(PISTA[0][0], PISTA[0][1], '#ef4444');
    const sig = CONTROLES[(punto + 1) % CONTROLES.length];
    punto2(sig[0], sig[1], '#38bdf8');
    punto2(myData.x, myData.z, '#facc15');
  }
  const estilo = document.createElement('style');
  estilo.textContent = '#cocheMapa{display:none;position:fixed;right:8px;top:42%;z-index:13;width:132px;height:102px;background:rgba(15,23,42,.8);border-radius:12px;pointer-events:none}@media (max-height:450px){#cocheMapa{width:88px;height:68px}}#cocheBtns{display:none;gap:12px;pointer-events:auto}#cocheBtns button{height:66px;padding:0 18px;border-radius:16px;border:1px solid rgba(255,255,255,.3);color:#fff;font-weight:900;touch-action:none}@media (max-width:700px){#cocheBtns button{height:56px;padding:0 10px;font-size:.7rem}}';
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
    const enPista = distanciaPista(myData.x, myData.z) < ANCHO / 2 + 3;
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

    // Puntos de control: hay que pasarlos todos en orden para contar la vuelta (no valen atajos)
    const [cx, cz] = CONTROLES[(punto + 1) % CONTROLES.length];
    if (Math.hypot(myData.x - cx, myData.z - cz) < ANCHO) {
      punto = (punto + 1) % CONTROLES.length;
      if (punto === 0) vueltaCompleta();
    }
    window.cocheEstado = { vel, derrape: frenoMano && Math.abs(giro) > 0.2, vueltas, choques }; // para sonidos.js
    pintarMapa();
    texto.textContent = '🏁 ' + kmh(Math.abs(vel)) + ' km/h · Vueltas ' + vueltas + ' · ' +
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
    const decor = new THREE.Group();
    // la pista es una sola cinta por color: así no traba el celular
    function cinta(material, desde, hasta, y, usar) {
      const v = [], normales = [], caras = [];
      PISTA.forEach((p0, i) => {
        if (usar && !usar(i)) return;
        const base = v.length / 3;
        [i, (i + 1) % PISTA.length].forEach((j) => {
          // dirección promedio en cada punto, para que no queden huecos en las curvas
          const antes = PISTA[(j + PISTA.length - 1) % PISTA.length], despues = PISTA[(j + 1) % PISTA.length];
          let tx = despues[0] - antes[0], tz = despues[1] - antes[1];
          const l = Math.hypot(tx, tz);
          tx /= l; tz /= l;
          [desde, hasta].forEach((o) => {
            v.push(PISTA[j][0] + tz * o, y, PISTA[j][1] - tx * o);
            normales.push(0, 1, 0);
          });
        });
        caras.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      });
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(normales, 3));
      geo.setIndex(caras);
      const m = new THREE.Mesh(geo, material);
      m.receiveShadow = true;
      decor.add(m);
    }
    const medio = ANCHO / 2;
    cinta(asfalto, -medio, medio, 0.12);
    cinta(blanco, -0.25, 0.25, 0.15, (i) => i % 4 < 2);
    [-medio, medio].forEach((o) => {
      cinta(rojo, o - 0.7, o + 0.7, 0.18, (i) => Math.floor(i / 2) % 2 === 0);
      cinta(blanco, o - 0.7, o + 0.7, 0.18, (i) => Math.floor(i / 2) % 2 === 1);
    });
    // meta
    const meta = new THREE.Group();
    meta.position.set(PISTA[0][0], 0, PISTA[0][1]);
    meta.rotation.y = rumboEn(0);
    const negro = mat(0x111111);
    for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) {
      caja(meta, 2, 0.05, 1.5, (i + j) % 2 ? blanco : negro, -11 + i * 2, 0.2, j * 1.5 - 0.75);
    }
    const poste = mat(0x475569, { metalness: 0.7 });
    [-1, 1].forEach((l) => caja(meta, 1, 10, 1, poste, l * (medio + 1), 5, 0));
    caja(meta, ANCHO + 3, 1.6, 0.6, rojo, 0, 10, 0);
    decor.add(meta);
    // edificios y árboles, solo donde no estorban la pista
    edificios.length = 0;
    const paredes = [0x64748b, 0x0ea5e9, 0xf59e0b, 0x94a3b8, 0x7c3aed].map((c) => mat(c, { roughness: 0.4, metalness: 0.3 }));
    const ventana = mat(0x1e293b, { metalness: 0.9, roughness: 0.15 });
    const tronco = mat(0x78350f), hojas = mat(0x15803d);
    let i = 0;
    for (let x = -300; x <= 300; x += 50) for (let z = -225; z <= 225; z += 50) {
      const lejos = distanciaPista(x, z);
      if (lejos < medio + 9) continue;
      i++;
      if (lejos > medio + 18 && i % 3 === 0 && edificios.length < 26) {
        const h = 8 + (i * 7) % 22;
        edificios.push([x, z]);
        caja(decor, 16, h, 16, paredes[i % 5], x, h / 2, z);
        for (let y = 3; y < h - 1; y += 5) caja(decor, 16.2, 1.4, 16.2, ventana, x, y, z);
      } else if (i % 3 === 1) {
        caja(decor, 1.2, 4, 1.2, tronco, x, 2, z);
        caja(decor, 5, 4.5, 5, hojas, x, 6, z);
      }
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
    hud.style.display = botones.style.display = mapa.style.display = 'none';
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
    rumbo = rumboEn(1);
    checkpointPos = { x: PISTA[1][0], y: 0, z: PISTA[1][1] };
    respawnPlayer();
    camYaw = rumbo + Math.PI; camPitch = 0.3; camDistance = 15;
    questLabel = 'Completa 3 vueltas'; questTarget = 3; questReward = 2; questDone = false;
    updateHudStats();
    window.conducir = conducir;
    hud.style.display = mapa.style.display = 'block';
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
