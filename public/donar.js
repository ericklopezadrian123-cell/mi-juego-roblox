// donar.js: "Pls Donate": plaza con fuente, stands, estadísticas y donaciones entre jugadores.
(function () {
  'use strict';
  const ID = 'pls_donate';
  const STANDS = [
    // id, nombre, precio, color principal, color del techo, icono
    ['stand_madera', 'Stand de Madera', 0, 0x92400e, 0xdc2626, '🪵'],
    ['stand_neon', 'Stand Neón', 2500, 0x111827, 0x22d3ee, '💡'],
    ['stand_playa', 'Stand Playero', 10000, 0xfde68a, 0x0ea5e9, '🏖️'],
    ['stand_oro', 'Stand de Oro', 50000, 0xeab308, 0xfacc15, '👑'],
    ['stand_galaxia', 'Stand Galaxia', 500000, 0x312e81, 0xa855f7, '🌌']
  ];
  const buscar = (id) => STANDS.find((s) => s[0] === id) || STANDS[0];
  const MONTOS = [5, 50, 100, 1000, 10000, 100000, 1000000, 10000000];

  // ---------- Catálogo ----------
  function miniatura() {
    let monedas = '';
    [[40, 50], [80, 96], [330, 44], [360, 100], [296, 78], [112, 40]].forEach(([x, y]) => {
      monedas += `<circle cx="${x}" cy="${y}" r="13" fill="#facc15" stroke="#a16207" stroke-width="3"/><path d="M${x} ${y - 6}l6 6-6 6-6-6z" fill="#a16207"/>`;
    });
    let toldo = '';
    for (let i = 0; i < 7; i++) toldo += `<path d="M${122 + i * 22} 62h22v22q-11 12-22 0z" fill="${i % 2 ? '#fff' : '#ef4444'}"/>`;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220">
      <defs><linearGradient id="f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#16a34a"/><stop offset="1" stop-color="#064e3b"/></linearGradient></defs>
      <rect width="400" height="220" fill="url(#f)"/>${monedas}
      <path d="M132 80h8v86h-8zM260 80h8v86h-8z" fill="#78350f"/>${toldo}
      <rect x="118" y="128" width="164" height="46" rx="5" fill="#b45309"/>
      <rect x="146" y="137" width="108" height="28" rx="5" fill="#fef3c7"/>
      <text x="200" y="157" fill="#166534" font-family="sans-serif" font-size="17" font-weight="900" text-anchor="middle">DONA 💎</text>
      <rect x="14" y="14" width="78" height="24" rx="12" fill="#000" opacity=".55"/>
      <text x="53" y="31" fill="#fff" font-family="sans-serif" font-size="12" font-weight="bold" text-anchor="middle">SOCIAL</text>
      <text x="17" y="207" fill="#000" font-family="sans-serif" font-size="25" font-weight="900">PLS DONATE</text>
      <text x="16" y="206" fill="#fff" font-family="sans-serif" font-size="25" font-weight="900">PLS DONATE</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  const JUEGO = {
    id: ID, title: 'Pls Donate', cat: 'SOCIAL', mode: 'arena', seed: 23, c1: '#16a34a', c2: '#064e3b', acc: '#facc15',
    sky: 0x93c5fd, ground: '#4ade80', rating: 'NUEVO · SOCIAL', cover: miniatura(),
    desc: 'Pon tu stand en la plaza, recibe donaciones de Rotbux y dona a otros jugadores.',
    goal: 'Dona o recibe Rotbux del juego'
  };
  GAMES_CATALOG.unshift(JUEGO);

  // ---------- Interfaz ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    .pd{display:none;position:fixed;color:#fff;font-family:inherit}
    #pdStats{right:10px;top:96px;z-index:14;background:rgba(15,23,42,.85);border-radius:12px;padding:8px;font-size:.72rem;max-width:250px;max-height:38vh;overflow-y:auto;touch-action:pan-y;pointer-events:auto}
    #pdStats table{border-collapse:collapse}#pdStats td,#pdStats th{padding:2px 6px;text-align:right;white-space:nowrap}
    #pdStats td:first-child,#pdStats th:first-child{text-align:left;max-width:90px;overflow:hidden;text-overflow:ellipsis}
    #pdBotones{left:50%;transform:translateX(-50%);bottom:190px;z-index:15;gap:8px;flex-direction:column;align-items:center}
    #pdBotones button,#pdCaja button{border:0;border-radius:999px;padding:12px 18px;font-weight:900;color:#fff;background:#16a34a;pointer-events:auto;cursor:pointer;white-space:nowrap}
    #pdTienda{background:#0ea5e9!important}
    #pdFondo{position:fixed;inset:0;z-index:58;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,.75);padding:14px}
    #pdCaja{background:#111827;color:#fff;border:1px solid #334155;border-radius:16px;padding:16px;max-width:380px;width:100%;max-height:100%;overflow-y:auto;touch-action:pan-y;text-align:center}
    #pdMontos{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0}
    #pdOtro{width:100%;padding:11px;border-radius:10px;border:0;margin-bottom:8px;font-size:1rem;user-select:text;touch-action:auto}
    #pdCerrar{background:#475569!important}
    #pdAnuncios{position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:57;display:flex;flex-direction:column;align-items:center;gap:6px;width:min(94vw,560px);pointer-events:none}
    .pd-msg{border-radius:14px;padding:10px 18px;font-weight:900;text-align:center;color:#111827;background:#e5e7eb;box-shadow:0 6px 20px rgba(0,0,0,.4);animation:pdEntra .35s ease-out}
    .pd-amarillo{background:#fde047}
    .pd-celeste{background:#7dd3fc;font-size:1.05rem}
    .pd-morado{background:#d8b4fe;font-size:1.15rem}
    .pd-multi{font-size:1.3rem;border:3px solid #fff;background:linear-gradient(90deg,#f87171,#facc15,#4ade80,#38bdf8,#c084fc,#f87171);background-size:300% 100%;animation:pdColores 2s linear infinite,pdLatido .7s ease-in-out infinite alternate}
    .pd-epico{font-size:1.5rem;background:#a3e635;border:5px double #365314;box-shadow:0 0 25px 8px #a3e635,0 0 70px 25px rgba(163,230,53,.6);animation:pdLatido .45s ease-in-out infinite alternate}
    #pdFiesta{position:fixed;inset:0;z-index:56;pointer-events:none;overflow:hidden;display:none;box-shadow:inset 0 0 90px 30px rgba(163,230,53,.85)}
    #pdFiesta span{position:absolute;top:-40px;animation:pdCae linear infinite}
    #pdEfectos{position:fixed;inset:0;z-index:13;pointer-events:none;overflow:hidden}
    .pd-destello{position:absolute;inset:0;opacity:0;animation:pdDestello .85s ease-out}
    .pd-aplauso{position:absolute;bottom:-60px;opacity:0;animation:pdSube 2.4s ease-out forwards}
    .pd-titulo{position:absolute;left:0;right:0;bottom:36%;text-align:center;font-weight:900;color:#fff;animation:pdTitulo 4.6s ease-out forwards;text-shadow:0 3px 0 #000,0 0 18px var(--c)}
    .pd-titulo small{display:block;font-size:clamp(.9rem,3.5vw,1.3rem)}
    .pd-titulo b{display:block;font-size:clamp(2rem,9vw,4.4rem);line-height:1.1;color:var(--c);-webkit-text-stroke:1.5px #111}
    .pd-cine{position:absolute;left:0;right:0;height:8vh;background:#000;animation:pdCine 4.6s ease forwards}
    .pd-pum{position:absolute;left:50%;top:36%;font-size:clamp(3rem,15vw,7rem);font-weight:900;font-style:italic;color:#fde047;-webkit-text-stroke:3px #7c2d12;white-space:nowrap;animation:pdPum .9s ease-out forwards}
    .pd-alerta{position:absolute;inset:0;box-shadow:inset 0 0 80px 28px #ef4444;animation:pdAlerta .4s ease-in-out 5 alternate both}
    .pd-alerta::after{content:'☢ ¡NUKE EN CAMINO! ☢';position:absolute;left:50%;top:30%;transform:translateX(-50%);white-space:nowrap;background:#facc15;color:#111;font-weight:900;font-size:clamp(.9rem,4.5vw,1.6rem);padding:6px 14px;border:3px solid #111;border-radius:6px}
    @keyframes pdTitulo{0%{transform:scale(3);opacity:0}10%{transform:scale(.92);opacity:1}16%,85%{transform:scale(1);opacity:1}100%{transform:translateY(-30px);opacity:0}}
    @keyframes pdCine{0%,100%{transform:scaleY(0)}10%,88%{transform:scaleY(1)}}
    @keyframes pdPum{0%{transform:translate(-50%,0) scale(.2) rotate(-12deg)}35%{transform:translate(-50%,0) scale(1.25) rotate(-7deg)}70%{opacity:1}100%{transform:translate(-50%,0) scale(1) rotate(-7deg);opacity:0}}
    @keyframes pdAlerta{from{opacity:.25}to{opacity:1}}
    @keyframes pdDestello{15%{opacity:.75}100%{opacity:0}}
    @keyframes pdSube{15%{opacity:1}100%{transform:translateY(-65vh) rotate(20deg);opacity:0}}
    @keyframes pdEntra{from{transform:scale(.4);opacity:0}}
    @keyframes pdColores{to{background-position:300% 0}}
    @keyframes pdLatido{to{transform:scale(1.07)}}
    @keyframes pdCae{to{transform:translateY(110vh) rotate(360deg)}}
    @media (max-width:640px){#pdStats{top:150px;font-size:.62rem;max-width:190px}#pdAnuncios{top:110px}}
    @media (max-height:450px){#pdStats{top:60px;max-height:30vh}#pdBotones{bottom:20px}}
  `;
  document.head.appendChild(estilo);
  function crear(id, html, clase) {
    const d = document.createElement('div');
    d.id = id;
    if (clase) d.className = clase;
    d.innerHTML = html || '';
    document.body.appendChild(d);
    return d;
  }
  const stats = crear('pdStats', '', 'pd');
  const botones = crear('pdBotones', '<button type="button" id="pdDonar"></button><button type="button" id="pdTienda">🛍️ Stands</button>', 'pd');
  const fondo = crear('pdFondo', `<div id="pdCaja"><b id="pdTitulo"></b><p id="pdSaldo"></p><div id="pdMontos"></div>
    <input id="pdOtro" type="number" min="1" inputmode="numeric" placeholder="Otra cantidad"><button type="button" id="pdEnviar">Donar esa cantidad</button>
    <p id="pdAviso"></p><button type="button" id="pdCerrar">Cerrar</button></div>`);
  const anuncios = crear('pdAnuncios');
  const fiesta = crear('pdFiesta');
  const $ = (id) => document.getElementById(id);

  let activo = false, socket = null, miStand = 'stand_madera', miLugar, cercano = null, enviando = false;
  const jugadores = {}; // socketId -> { cuenta, nombre, stand, lugar, donado, recibido }
  const puestos = {};   // socketId -> grupo 3D
  try { miStand = localStorage.getItem('sb_stand') || miStand; } catch (e) { /* sin almacenamiento */ }

  // ---------- 3D ----------
  const mat = (color, extra) => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.5 }, extra));
  function pieza(g, geo, material, x, y, z) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  }
  const caja = (g, w, h, d, m, x, y, z) => pieza(g, new THREE.BoxGeometry(w, h, d), m, x, y, z);

  function cartel(texto, abajo, ancho, alto) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#fef3c7';
    x.fillRect(0, 0, 512, 128);
    x.fillStyle = '#111827';
    x.textAlign = 'center';
    x.font = 'bold 54px sans-serif';
    x.fillText(texto, 256, 60, 490);
    x.fillStyle = '#15803d';
    x.font = 'bold 36px sans-serif';
    x.fillText(abajo, 256, 108, 490);
    return new THREE.Mesh(new THREE.PlaneGeometry(ancho, alto), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }));
  }

  // lugar n de 20, en círculo alrededor de la fuente y mirando al centro
  function sitio(n) {
    const a = (n % 20) * Math.PI / 10 + Math.PI / 20;
    return { x: Math.sin(a) * 36, z: Math.cos(a) * 36, ry: a + Math.PI };
  }

  function crearStand(id, nombre, lugar) {
    const s = buscar(id), g = new THREE.Group();
    const brillo = id === 'stand_neon' || id === 'stand_galaxia';
    const base = mat(s[3], id === 'stand_oro' ? { metalness: 0.8, roughness: 0.25 } : {});
    const techo = mat(s[4], brillo ? { emissive: s[4], emissiveIntensity: 0.6 } : {});
    caja(g, 5, 1.5, 1.6, base, 0, 0.75, 1);
    caja(g, 5.4, 0.2, 1.9, techo, 0, 1.58, 1);
    [-2.4, 2.4].forEach((x) => caja(g, 0.25, 4.2, 0.25, base, x, 2.1, 0));
    for (let i = 0; i < 6; i++) caja(g, 0.95, 0.3, 3, i % 2 ? mat(0xffffff) : techo, -2.4 + i * 0.96, 4.35, 0.5);
    const letrero = cartel(nombre, '💎 ¡Dona aquí!', 4.4, 1.1);
    letrero.position.set(0, 3.4, 0.15);
    g.add(letrero);
    if (id === 'stand_oro') [-2, 2].forEach((x) => pieza(g, new THREE.ConeGeometry(0.4, 0.9, 5), techo, x, 5, 0.5));
    if (id === 'stand_galaxia') [-1.6, 0, 1.6].forEach((x) => pieza(g, new THREE.SphereGeometry(0.28, 10, 8), mat(0xf0abfc, { emissive: 0xd946ef }), x, 5, 0.5));
    if (id === 'stand_playa') pieza(g, new THREE.SphereGeometry(0.55, 12, 10), mat(0xef4444), 3.2, 0.55, 1);
    const p = sitio(lugar);
    g.position.set(p.x, 0, p.z);
    g.rotation.y = p.ry;
    g.userData.clave = id + '|' + nombre + '|' + lugar;
    return g;
  }

  let gotas = [];
  function construir() {
    clearMapObjects();
    createBlock(0, -0.5, 0, 110, 1, 110, 0x4ade80, true, '#57a85f');
    createPerimeterWalls(110, 0x166534);
    const g = new THREE.Group();
    pieza(g, new THREE.CylinderGeometry(30, 30, 0.1, 40), mat(0xd6d3d1), 0, 0.05, 0);
    const piedra = mat(0x94a3b8), agua = mat(0x38bdf8, { metalness: 0.3, roughness: 0.1, emissive: 0x0c4a6e });
    pieza(g, new THREE.CylinderGeometry(7, 7.4, 1.1, 32), piedra, 0, 0.55, 0);
    pieza(g, new THREE.CylinderGeometry(6.3, 6.3, 0.15, 32), agua, 0, 1.12, 0);
    pieza(g, new THREE.CylinderGeometry(0.9, 1.2, 3.4, 16), piedra, 0, 2.5, 0);
    pieza(g, new THREE.CylinderGeometry(2.6, 1.4, 0.6, 24), piedra, 0, 4.4, 0);
    pieza(g, new THREE.CylinderGeometry(2.3, 2.3, 0.12, 24), agua, 0, 4.75, 0);
    pieza(g, new THREE.CylinderGeometry(0.35, 0.5, 1.6, 10), piedra, 0, 5.5, 0);
    gotas = [];
    const gota = new THREE.SphereGeometry(0.17, 6, 5);
    for (let i = 0; i < 70; i++) {
      const m = pieza(g, gota, agua, 0, 6, 0);
      m.userData = { angulo: i * 2.399, fase: (i % 14) / 14 };
      gotas.push(m);
    }
    // tienda de stands (detrás de los puestos)
    caja(g, 16, 7, 6, mat(0x7c3aed), 0, 3.5, -49);
    caja(g, 17, 0.8, 7, mat(0xfacc15), 0, 7.4, -49);
    caja(g, 3, 4, 0.2, mat(0x1e1b4b), 0, 2, -45.9);
    const letrero = cartel('TIENDA DE STANDS', 'toca 🛍️ Stands', 11, 2.75);
    letrero.position.set(0, 5.6, -45.8);
    g.add(letrero);
    // árboles y bancas
    const tronco = mat(0x78350f), hojas = mat(0x15803d);
    [[-46, -46], [46, -46], [-46, 46], [46, 46], [-48, 0], [48, 0], [0, 48]].forEach(([x, z]) => {
      pieza(g, new THREE.CylinderGeometry(0.6, 0.8, 4, 8), tronco, x, 2, z);
      pieza(g, new THREE.SphereGeometry(3, 12, 10), hojas, x, 5.5, z);
    });
    [[0, 14], [0, -14], [14, 0], [-14, 0]].forEach(([x, z]) => {
      caja(g, x ? 1.2 : 5, 0.35, x ? 5 : 1.2, tronco, x, 0.9, z);
    });
    scene.add(g);
    propsObjects.push(g);
    createClouds();
  }

  function quitarStands() {
    Object.keys(puestos).forEach((id) => { scene.remove(puestos[id]); delete puestos[id]; });
  }

  function ponerStands() {
    const vivos = {};
    Object.keys(jugadores).forEach((id) => {
      const j = jugadores[id];
      if (j.lugar === undefined || !j.stand) return;
      vivos[id] = true;
      const nombre = j.cuenta || j.nombre;
      const clave = j.stand + '|' + nombre + '|' + j.lugar;
      if (puestos[id] && puestos[id].userData.clave === clave) return;
      if (puestos[id]) scene.remove(puestos[id]);
      puestos[id] = crearStand(j.stand, nombre, j.lugar);
      scene.add(puestos[id]);
    });
    Object.keys(puestos).forEach((id) => { if (!vivos[id]) { scene.remove(puestos[id]); delete puestos[id]; } });
  }

  // ---------- Estadísticas ----------
  function pintarStats() {
    stats.innerHTML = '<table><tr><th>📊 Jugador</th><th>Donó</th><th>Recibió</th></tr></table>';
    const tabla = stats.firstChild;
    Object.values(jugadores).sort((a, b) => (b.recibido || 0) - (a.recibido || 0)).forEach((j) => {
      const tr = tabla.insertRow();
      [(j.plus ? '⭐ ' : '') + (j.cuenta || j.nombre), conComas(j.donado || 0), conComas(j.recibido || 0)]
        .forEach((t) => (tr.insertCell().textContent = t));
    });
  }

  // ---------- Animaciones de donaciones grandes ----------
  const efectos = [];
  let temblor = 0;
  const capa = crear('pdEfectos');
  const sonido = (n) => { if (window.sonar) window.sonar(n); };
  const sacudir = (fuerza) => (temblor = Math.max(temblor, fuerza));
  const entre = (v) => Math.max(0, Math.min(1, v));

  function liberar(o) {
    scene.remove(o);
    o.traverse((x) => {
      if (x.geometry && x.geometry.dispose) x.geometry.dispose();
      [].concat(x.material || []).forEach((m) => { if (m.map && m.map.dispose) m.map.dispose(); if (m.dispose) m.dispose(); });
    });
  }
  // un efecto dura "dur" segundos y empieza después de "espera"
  function efecto(grupo, dur, espera, paso) {
    grupo.visible = false;
    scene.add(grupo);
    efectos.push({ grupo, dur, paso, inicio: performance.now() + espera * 1000 });
  }
  function quitarEfectos() {
    efectos.splice(0).forEach((e) => liberar(e.grupo));
    capa.textContent = '';
    temblor = 0;
  }
  const luz = (color, opacity) => new THREE.MeshBasicMaterial({ color, transparent: true, opacity: opacity === undefined ? 1 : opacity });

  function destello(color) {
    const d = document.createElement('div');
    d.className = 'pd-destello';
    d.style.background = color;
    capa.appendChild(d);
    setTimeout(() => d.remove(), 900);
  }
  function aplaudir() {
    sonido('aplausos');
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('span');
      s.className = 'pd-aplauso';
      s.textContent = '👏';
      s.style.cssText = `left:${(i * 53) % 94}%;font-size:${28 + (i % 4) * 9}px;animation-delay:${(i % 9) * 0.22}s`;
      capa.appendChild(s);
      setTimeout(() => s.remove(), 4500);
    }
  }

  function enCapa(clase, html, ms) {
    const d = document.createElement('div');
    d.className = clase;
    if (html) d.innerHTML = html;
    capa.appendChild(d);
    setTimeout(() => d.remove(), ms);
    return d;
  }
  // letrero grande de cine: quién donó, a quién y cuánto (el número sube solo)
  function titulo(d, color) {
    capa.querySelectorAll('.pd-titulo,.pd-cine').forEach((x) => x.remove());
    const arriba = enCapa('pd-cine', '', 4600), abajo = enCapa('pd-cine', '', 4600);
    arriba.style.top = '0';
    abajo.style.bottom = '0';
    const t = enCapa('pd-titulo', '<small></small><b></b>', 4600);
    t.style.setProperty('--c', color);
    t.querySelector('small').textContent = d.de + ' ➜ ' + d.para;
    const numero = t.querySelector('b'), inicio = performance.now();
    const subir = () => {
      const k = entre((performance.now() - inicio) / 1400);
      numero.textContent = '💎 ' + conComas(Math.round(d.cantidad * (1 - Math.pow(1 - k, 3))));
      if (k < 1 && t.isConnected) setTimeout(subir, 40);
    };
    subir();
  }
  const pum = (texto) => { enCapa('pd-pum', '', 950).textContent = texto; };

  // fuente de monedas que saltan, giran y rebotan
  function monedas(p, cuantas, espera) {
    const g = new THREE.Group();
    const oro = luz(0xfacc15), canto = new THREE.CylinderGeometry(0.55, 0.55, 0.14, 14);
    const lista = [];
    for (let i = 0; i < cuantas; i++) lista.push(pieza(g, canto, oro, p.x, -2, p.z));
    let sono = false;
    efecto(g, 3.4, espera, (t) => {
      if (!sono) { sono = true; sonido('moneda'); onda(p, 0xfde047, 0); }
      oro.opacity = entre((3.4 - t) / 0.6);
      lista.forEach((m, i) => {
        const u = t - (i % 12) * 0.07;
        if (u < 0) return;
        const a = i * 2.399, v = 2 + (i % 7), sube = 14 + (i % 5) * 2;
        let y = 0.5 + sube * u - 14 * u * u;
        if (y < 0.4) { const r = u - sube / 14; y = 0.4 + Math.max(0, 5 * r - 14 * r * r); }
        m.position.set(p.x + Math.cos(a) * v * u, y, p.z + Math.sin(a) * v * u);
        m.rotation.x = u * 9 + i;
        m.rotation.z = u * 5;
      });
    });
  }

  // columna de luz que baja del cielo, con aros que suben
  function columna(p, color, dur, espera) {
    const g = new THREE.Group();
    const fuera = luz(color, 0.28), dentro = luz(0xffffff, 0.6);
    const a = pieza(g, new THREE.CylinderGeometry(4, 4, 60, 18), fuera, p.x, 30, p.z);
    const b = pieza(g, new THREE.CylinderGeometry(1.3, 1.3, 60, 12), dentro, p.x, 30, p.z);
    const aros = [0, 1, 2, 3].map(() => {
      const aro = pieza(g, new THREE.TorusGeometry(4.6, 0.18, 8, 36), luz(color, 0.9), p.x, 0, p.z);
      aro.rotation.x = Math.PI / 2;
      return aro;
    });
    efecto(g, dur, espera, (t) => {
      const k = entre(t / 0.25) * entre((dur - t) / 0.5);
      const late = 1 + Math.sin(t * 14) * 0.08;
      a.scale.set(k * late, 1, k * late);
      b.scale.set(k, 1, k);
      aros.forEach((aro, i) => {
        const f = (t * 0.8 + i / 4) % 1;
        aro.position.y = f * 22;
        aro.material.opacity = k * (1 - f);
      });
    });
  }

  // chispas y brasas que salen disparadas
  function chispas(p, color, cuantas, fuerza, espera) {
    const g = new THREE.Group();
    const m = luz(color), cubo = new THREE.BoxGeometry(0.3, 0.3, 0.3), lista = [];
    for (let i = 0; i < cuantas; i++) lista.push(pieza(g, cubo, m, p.x, 0.5, p.z));
    efecto(g, 2.2, espera, (t) => {
      m.opacity = entre((2.2 - t) / 0.8);
      lista.forEach((c, i) => {
        const a = i * 2.399, v = fuerza * (0.35 + (i % 7) / 9), sube = fuerza * (0.6 + (i % 5) / 6);
        c.position.set(p.x + Math.cos(a) * v * t, Math.max(0.2, 0.5 + sube * t - 14 * t * t), p.z + Math.sin(a) * v * t);
        c.rotation.x = c.rotation.y = t * 8 + i;
      });
    });
  }

  // punto delante de la cámara, para que la animación siempre se vea
  function delante() {
    let x = myData.x - camera.position.x, z = myData.z - camera.position.z;
    const largo = Math.hypot(x, z);
    if (largo < 0.1) { x = 0; z = -1; } else { x /= largo; z /= largo; }
    const dentro = (v) => Math.max(-45, Math.min(45, v));
    return { x: dentro(myData.x + x * 28), z: dentro(myData.z + z * 28) };
  }

  function onda(p, color, espera) {
    const g = new THREE.Group();
    const m = luz(color);
    const aro = pieza(g, new THREE.TorusGeometry(1, 0.12, 8, 40), m, p.x, 0.5, p.z);
    aro.rotation.x = Math.PI / 2;
    efecto(g, 1.4, espera, (t) => {
      const s = 1 + t * 22;
      aro.scale.set(s, s, 1);
      m.opacity = entre(1 - t / 1.4);
    });
  }

  function nuke(p, espera) {
    const g = new THREE.Group();
    const bomba = new THREE.Group();
    const metal = mat(0x334155, { metalness: 0.7 }), amarillo = mat(0xfacc15);
    pieza(bomba, new THREE.CylinderGeometry(1.3, 1.3, 4, 14), metal, 0, 0, 0);
    pieza(bomba, new THREE.SphereGeometry(1.3, 14, 10), metal, 0, -2, 0);
    pieza(bomba, new THREE.CylinderGeometry(1.34, 1.34, 0.6, 14), amarillo, 0, 0, 0);
    caja(bomba, 3.4, 1.2, 0.2, amarillo, 0, 2.4, 0);
    caja(bomba, 0.2, 1.2, 3.4, amarillo, 0, 2.4, 0);
    g.add(bomba);
    const hongo = new THREE.Group();
    const humo = luz(0xfb923c, 0.95), fuego = luz(0xfef08a, 0.95);
    pieza(hongo, new THREE.CylinderGeometry(2, 3.4, 12, 16), humo, 0, 6, 0);
    pieza(hongo, new THREE.SphereGeometry(5, 18, 12), humo, 0, 14, 0);
    [0, 1, 2, 3, 4, 5].forEach((i) => pieza(hongo, new THREE.SphereGeometry(2.8, 12, 10), humo, Math.sin(i) * 5, 13, Math.cos(i) * 5));
    pieza(hongo, new THREE.SphereGeometry(3.4, 14, 10), fuego, 0, 2, 0);
    hongo.visible = false;
    g.add(hongo);
    // nubes que ruedan alrededor del tallo y el aro de humo de arriba
    const gris = luz(0x57534e, 0.9), nubes = [];
    for (let i = 0; i < 14; i++) nubes.push(pieza(g, new THREE.SphereGeometry(2.2, 10, 8), gris, 0, -9, 0));
    const aroHumo = pieza(g, new THREE.TorusGeometry(7, 1.1, 10, 30), humo, 0, -9, 0);
    aroHumo.rotation.x = Math.PI / 2;
    g.position.set(p.x, 0, p.z);
    let cayendo = false, exploto = false;
    efecto(g, 5.5, espera, (t) => {
      if (!cayendo) { cayendo = true; sonido('silbido'); enCapa('pd-alerta', '', 2000); }
      bomba.rotation.y = t * 6;
      if (t < 1.2) { bomba.position.y = 55 - 53 * (t / 1.2) * (t / 1.2); return; }
      if (!exploto) {
        exploto = true;
        bomba.visible = false;
        hongo.visible = true;
        sonido('nuke');
        destello('#fff7ed');
        sacudir(1.4);
        onda(p, 0xfdba74, 0);
        onda(p, 0xffffff, 0.25);
        onda(p, 0xef4444, 0.55);
        chispas(p, 0xf97316, 40, 22, 0);
        chispas(p, 0x44403c, 24, 16, 0.1);
        pum('¡BOOOM!');
      }
      if (t < 4.5) sacudir(0.25);
      const u = t - 1.2;
      nubes.forEach((n, i) => {
        const a = i * Math.PI / 7, r = 4 + entre(u / 2) * (6 + (i % 3) * 2);
        n.position.set(Math.cos(a) * r, 1.5 + Math.sin(u * 2 + i) * 0.7 + (i % 3), Math.sin(a) * r);
        const q = entre(u / 0.5) * (1 + u * 0.15);
        n.scale.set(q, q, q);
      });
      gris.opacity = 0.9 * entre((5.5 - t) / 1.5);
      aroHumo.position.y = 6 + u * 3.2;
      aroHumo.scale.set(0.3 + entre(u / 2.5), 0.3 + entre(u / 2.5), 1);
      aroHumo.rotation.z = u;
      const k = entre((t - 1.2) / 1.6);
      const s = 0.2 + 0.8 * (1 - (1 - k) * (1 - k));
      hongo.scale.set(s, s, s);
      hongo.position.y = entre((t - 3) / 2.5) * 5;
      humo.opacity = fuego.opacity = 0.95 * entre((5.5 - t) / 1.8);
    });
  }

  // copia gigante del personaje que donó
  function gigante(nombre, look) {
    const colores = customColors, puesto = equippedItems;
    const l = look || {};
    try {
      customColors = { skin: l.skin || '#fde047', torso: l.color || '#00a2ff', legs: l.legs || '#1e3a8a' };
      equippedItems = l.eq || puesto;
      return createAvatar(l.color || '#00a2ff', nombre);
    } finally {
      customColors = colores;
      equippedItems = puesto;
    }
  }

  function martillazo(p, nombre, look, espera, escala) {
    const g = new THREE.Group();
    const av = gigante(nombre, look);
    scene.remove(av);
    g.add(av);
    const mango = new THREE.Group();
    pieza(mango, new THREE.CylinderGeometry(0.14, 0.14, 3.2, 10), mat(0x92400e), 0, 1.6, 0);
    caja(mango, 1.9, 1, 1.1, mat(0x64748b, { metalness: 0.8, roughness: 0.3 }), 0, 3.3, 0);
    mango.position.set(0, 1.9, 0.6);
    av.add(mango);
    av.position.set(p.x, 0, p.z);
    const ry = Math.atan2(camera.position.x - p.x, camera.position.z - p.z) - 0.7;
    av.rotation.y = ry;
    // el martillo cae delante del personaje
    const golpe = { x: p.x + Math.sin(ry) * 3.3 * escala, z: p.z + Math.cos(ry) * 3.3 * escala };
    const piedras = [], grietas = [];
    const roca = mat(0x78716c), negro = mat(0x1c1917);
    for (let i = 0; i < 22; i++) {
      const m = caja(g, 0.9, 0.9, 0.9, roca, golpe.x, -3, golpe.z);
      piedras.push(m);
    }
    for (let i = 0; i < 9; i++) {
      const a = i * 0.7, largo = 7 + (i % 3) * 3;
      const m = caja(g, 0.35, 0.08, largo, negro, golpe.x + Math.sin(a) * largo / 2, 0.16, golpe.z + Math.cos(a) * largo / 2);
      m.rotation.y = a;
      m.visible = false;
      grietas.push(m);
    }
    const golpes = [1.7, 3.6, 5.2];
    let dados = 0, bajo = false;
    columna(p, 0xc084fc, 6.5, espera);
    efecto(g, 6.5, espera, (t) => {
      const s = escala * Math.max(0.01, entre(t / 0.6) * entre((6.5 - t) / 0.5));
      av.scale.set(s, s, s);
      // llega cayendo del cielo
      av.position.y = t < 0.6 ? 40 * (1 - t / 0.6) * (1 - t / 0.6) : 0;
      if (!bajo && t >= 0.6) { bajo = true; sacudir(1.2); onda(p, 0xc084fc, 0); chispas(p, 0xa8a29e, 26, 14, 0); }
      // sube el martillo despacio y lo baja de golpe
      const siguiente = golpes.find((x) => t < x + 0.35);
      let giro = -0.5;
      if (siguiente !== undefined) {
        const falta = siguiente - t;
        if (falta <= 0) giro = 2.13;
        else if (falta < 0.18) giro = -0.5 + 2.63 * (1 - falta / 0.18);
        else if (t > golpes[0] + 0.35) giro = -0.5 + 2.63 * entre((falta - 0.18) / 1.1);
      }
      mango.rotation.x = giro;
      if (dados < golpes.length && t >= golpes[dados]) {
        dados++;
        sonido('martillazo');
        sacudir(2);
        destello('#fef3c7');
        onda(golpe, 0xffffff, 0);
        onda(golpe, 0xc084fc, 0.18);
        chispas(golpe, 0xfde047, 34, 20, 0);
        pum(['¡PUM!', '¡CRAAACK!', '¡KABOOM!'][dados - 1]);
        grietas.forEach((m) => (m.visible = true));
      }
      if (dados) {
        const d = t - golpes[dados - 1];
        piedras.forEach((m, i) => {
          const a = i * 2.4, v = 6 + (i % 5) * 2.5;
          m.position.set(golpe.x + Math.sin(a) * v * d, Math.max(-3, 0.5 + (9 + (i % 4) * 4) * d - 18 * d * d), golpe.z + Math.cos(a) * v * d);
          m.rotation.x = m.rotation.z = d * (4 + (i % 3));
        });
      }
    });
  }

  function fuegos(p, color, espera) {
    const g = new THREE.Group();
    const m = luz(color), chispas = [];
    const bola = new THREE.SphereGeometry(0.4, 6, 5);
    for (let i = 0; i < 26; i++) chispas.push(pieza(g, bola, m, p.x, p.y, p.z));
    let sono = false;
    efecto(g, 1.8, espera, (t) => {
      if (!sono) { sono = true; sonido('punto'); }
      chispas.forEach((c, i) => {
        const a = i * 2.399, h = 1 - (i + 0.5) / 13, r = Math.sqrt(Math.max(0, 1 - h * h)), d = 11 * (1 - Math.pow(1 - entre(t / 1.8), 3));
        c.position.set(p.x + Math.cos(a) * r * d, p.y + h * d - 2 * t * t, p.z + Math.sin(a) * r * d);
      });
      m.opacity = entre((1.8 - t) / 0.9);
    });
  }

  // la animación LOCA: gigante volando, lluvia de gemas, rayos de colores, nukes, fuegos y martillazo
  function locura(p, d) {
    quitarEfectos();
    const colores = [0xa3e635, 0xf472b6, 0x38bdf8, 0xfacc15, 0xc084fc, 0xfb7185];

    const g = new THREE.Group();
    const av = gigante(d.de, d.look);
    scene.remove(av);
    g.add(av);
    const rayos = new THREE.Group();
    colores.forEach((c, i) => {
      const a = i * Math.PI / 3;
      pieza(rayos, new THREE.CylinderGeometry(0.5, 0.5, 60, 8), luz(c, 0.55), Math.sin(a) * 13, 30, Math.cos(a) * 13);
    });
    rayos.position.set(p.x, 0, p.z);
    g.add(rayos);
    const gema = new THREE.OctahedronGeometry(0.9);
    const lluvia = [];
    for (let i = 0; i < 90; i++) lluvia.push(pieza(g, gema, luz(colores[i % 6]), 0, -5, 0));
    efecto(g, 11.5, 0, (t) => {
      const fin = entre((11.5 - t) / 0.8);
      const s = Math.max(0.01, 3.5 * entre(t / 1) * fin);
      av.scale.set(s, s, s);
      av.position.set(p.x, entre(t / 3) * 7 + Math.sin(t * 3), p.z);
      av.rotation.y = t * t * 0.7;
      rayos.rotation.y = t * 1.5;
      rayos.scale.set(fin, 1, fin);
      lluvia.forEach((m, i) => {
        const a = i * 2.399 + t * 0.6, r = 5 + (i * 7) % 34;
        const y = 45 - ((t * (14 + (i % 5) * 3) + i * 11) % 46);
        m.position.set(p.x + Math.cos(a) * r, y, p.z + Math.sin(a) * r);
        m.rotation.y = t * 5 + i;
        const k = 0.4 + 0.6 * fin;
        m.scale.set(k, k, k);
      });
    });
    for (let i = 0; i < 12; i++) {
      fuegos({ x: p.x + Math.sin(i * 2.4) * 16, y: 14 + (i % 3) * 5, z: p.z + Math.cos(i * 2.4) * 16 }, colores[i % 6], 0.8 + i * 0.8);
    }
    [[-18, 8, 1.5], [18, -6, 3.5], [0, -18, 5.5]].forEach(([x, z, espera]) => nuke({ x: p.x + x, z: p.z + z }, espera));
    martillazo({ x: p.x, z: p.z }, d.de, d.look, 6.5, 5);
    columna(p, 0xa3e635, 6.4, 0);
    [0, 2.2, 4.4, 8].forEach((e) => monedas(p, 60, e));
    chispas(p, 0xa3e635, 50, 24, 0.5);
    aplaudir();
    setTimeout(() => { if (activo) aplaudir(); }, 7000);
  }

  function animar(d) {
    const n = d.cantidad;
    if (n < 1000) return;
    const p = delante();
    if (n >= 10000000) {
      locura(p, d);
      titulo(d, '#a3e635');
      return;
    }
    if (efectos.length > 12) return; // muchas a la vez trabarían el juego
    // donaciones chicas: fuente de monedas
    if (n < 100000) return monedas(p, n >= 10000 ? 50 : 22, 0);
    titulo(d, '#d8b4fe');
    if (n >= 1000000) {
      monedas(p, 40, 1.7);
      return martillazo(p, d.de, d.look, 0, 4);
    }
    nuke(p, 0);
    monedas(p, 30, 3);
    setTimeout(() => { if (activo) aplaudir(); }, 2200);
  }

  function avanzarEfectos() {
    const ahora = performance.now();
    for (let i = efectos.length - 1; i >= 0; i--) {
      const e = efectos[i];
      const t = (ahora - e.inicio) / 1000;
      if (t < 0) continue;
      if (t >= e.dur) {
        efectos.splice(i, 1);
        liberar(e.grupo);
        continue;
      }
      e.grupo.visible = true;
      e.paso(t);
    }
  }

  // ---------- Anuncios ----------
  const nivel = (n) => n >= 10000000 ? 'pd-epico' : n >= 1000000 ? 'pd-multi' : n >= 100000 ? 'pd-morado'
    : n >= 10000 ? 'pd-celeste' : n >= 1000 ? 'pd-amarillo' : '';
  let finFiesta = null;

  function apagarFiesta() {
    clearTimeout(finFiesta);
    fiesta.style.display = 'none';
    fiesta.textContent = '';
    if (window.pararCancion) window.pararCancion();
  }

  function anunciar(d) {
    const clase = nivel(d.cantidad);
    const m = document.createElement('div');
    m.className = 'pd-msg ' + clase;
    m.textContent = (clase === 'pd-epico' ? '👑💚 ¡DONACIÓN ÉPICA! 💚👑 ' : clase === 'pd-multi' ? '🎉 ' : '💎 ') +
      d.de + ' le donó ' + conComas(d.cantidad) + ' Rotbux a ' + d.para;
    anuncios.prepend(m);
    while (anuncios.children.length > 4) anuncios.lastChild.remove();
    setTimeout(() => m.remove(), clase === 'pd-epico' ? 12000 : clase === 'pd-multi' ? 8000 : 5000);
    if (clase === 'pd-epico') {
      apagarFiesta();
      for (let i = 0; i < 40; i++) {
        const s = document.createElement('span');
        s.textContent = ['💎', '✨', '👑', '💚', '⭐'][i % 5];
        s.style.cssText = `left:${(i * 37) % 100}%;font-size:${16 + (i % 4) * 8}px;animation-duration:${2 + (i % 5) * 0.5}s;animation-delay:${(i % 10) * 0.25}s`;
        fiesta.appendChild(s);
      }
      fiesta.style.display = 'block';
      if (window.cancionEpica) window.cancionEpica();
      finFiesta = setTimeout(apagarFiesta, 12000);
    } else if (window.sonar) {
      window.sonar(clase === 'pd-multi' ? 'mision' : 'compra');
    }
    animar(d);
  }

  // ---------- Donar ----------
  let destino = null;
  const cerrar = () => (fondo.style.display = 'none');
  $('pdCerrar').onclick = cerrar;
  $('pdOtro').addEventListener('keydown', (e) => e.stopPropagation());

  function abrirDonar(usuario) {
    destino = usuario;
    Object.keys(keys).forEach((k) => (keys[k] = false));
    $('pdTitulo').textContent = 'Donar a ' + usuario;
    $('pdSaldo').textContent = 'Tienes 💎 ' + conComas(robuxCount) + ' Rotbux';
    $('pdAviso').textContent = '';
    $('pdOtro').value = '';
    const montos = $('pdMontos');
    montos.textContent = '';
    MONTOS.forEach((n) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = '💎 ' + conComas(n);
      // pide un segundo toque para no donar sin querer
      b.onclick = () => {
        if (b.dataset.seguro) return donar(n);
        montos.querySelectorAll('button').forEach((x) => { delete x.dataset.seguro; x.textContent = '💎 ' + conComas(Number(x.dataset.n)); });
        b.dataset.seguro = '1';
        b.textContent = '¿Donar ' + conComas(n) + '? Toca otra vez';
      };
      b.dataset.n = n;
      montos.appendChild(b);
    });
    fondo.style.display = 'flex';
  }

  async function donar(cantidad) {
    if (enviando || !window.cuenta) return;
    const aviso = $('pdAviso');
    if (!Number.isInteger(cantidad) || cantidad < 1) { aviso.textContent = 'Escribe una cantidad válida'; return; }
    if (cantidad > robuxCount) { aviso.textContent = 'Te faltan ' + conComas(cantidad - robuxCount) + ' Rotbux'; return; }
    enviando = true;
    aviso.textContent = 'Enviando...';
    try {
      const r = await fetch('/api/donar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: window.cuenta.token(), para: destino, cantidad, progreso: window.cuenta.foto() })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'No se pudo conectar con el servidor');
      robuxCount -= d.cantidad;
      updateHudStats();
      cerrar();
    } catch (e) {
      aviso.textContent = '⚠️ ' + e.message;
    }
    enviando = false;
  }
  $('pdEnviar').onclick = () => {
    const n = Math.floor(Number($('pdOtro').value));
    const b = $('pdEnviar');
    if (b.dataset.n === String(n)) { delete b.dataset.n; b.textContent = 'Donar esa cantidad'; return donar(n); }
    if (!(n >= 1)) { $('pdAviso').textContent = 'Escribe una cantidad válida'; return; }
    b.dataset.n = String(n);
    b.textContent = '¿Donar ' + conComas(n) + '? Toca otra vez';
  };
  $('pdDonar').onclick = () => { if (cercano) abrirDonar(cercano); };
  window.addEventListener('keydown', (e) => {
    if (activo && e.code === 'KeyE' && cercano && e.target.tagName !== 'INPUT' && fondo.style.display !== 'flex') abrirDonar(cercano);
  });

  // ---------- Tienda de stands ----------
  function avisarStand() {
    if (socket && socket.connected && activo) socket.emit('stand', miStand);
  }
  $('pdTienda').onclick = () => {
    window.abrirTienda('🛍️ Tienda de Stands', STANDS.map((s) => ({ id: s[0], nombre: s[1], precio: s[2], icono: s[5], desc: s[2] ? 'Tu puesto en la plaza' : 'Gratis' })), {
      enUso: miStand,
      usar: (id) => {
        miStand = id;
        try { localStorage.setItem('sb_stand', id); } catch (e) { /* sin almacenamiento */ }
        avisarStand();
      }
    });
  };

  // ---------- Cada cuadro ----------
  const dibujar = renderer.render.bind(renderer);
  renderer.render = function (s, c) {
    if (activo) {
      const t = performance.now() / 1300;
      gotas.forEach((m) => {
        const f = (t + m.userData.fase) % 1;
        const r = 0.2 + f * 4.8;
        m.position.set(Math.cos(m.userData.angulo) * r, 6.2 + f * 3.2 - f * f * 8.2, Math.sin(m.userData.angulo) * r);
      });
      ponerStands();
      cercano = null;
      let menor = 6.5;
      Object.keys(jugadores).forEach((id) => {
        const j = jugadores[id];
        if (!j.cuenta || j.lugar === undefined || (socket && id === socket.id)) return;
        const p = sitio(j.lugar);
        const d = Math.hypot(myData.x - p.x, myData.z - p.z);
        if (d < menor) { menor = d; cercano = j.cuenta; }
      });
      const b = $('pdDonar');
      b.style.display = cercano ? '' : 'none';
      if (cercano && b.dataset.a !== cercano) { b.dataset.a = cercano; b.textContent = '💸 Donar a ' + cercano; }
      avanzarEfectos();
    }
    // temblor de cámara solo para este cuadro
    if (temblor > 0.02) {
      const x = c.position.x, y = c.position.y;
      c.position.x += (Math.random() - 0.5) * temblor;
      c.position.y += (Math.random() - 0.5) * temblor;
      dibujar(s, c);
      c.position.x = x;
      c.position.y = y;
      temblor *= 0.94;
    } else {
      dibujar(s, c);
    }
  };

  // ---------- Entrar y salir ----------
  function salir() {
    activo = false;
    quitarStands();
    Object.keys(jugadores).forEach((k) => delete jugadores[k]);
    miLugar = undefined;
    stats.style.display = botones.style.display = 'none';
    anuncios.textContent = '';
    apagarFiesta();
    quitarEfectos();
    cerrar();
    $('hudQuest').style.display = '';
  }
  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    if (activo) salir();
    cargarAntes(id);
    if (id !== ID) return;
    construir();
    activo = true;
    checkpointPos = { x: 0, y: 1, z: 20 };
    respawnPlayer();
    questTarget = 1e9; questReward = 0; questDone = false;
    updateHudStats();
    $('hudQuest').style.display = 'none';
    stats.style.display = 'block';
    botones.style.display = 'flex';
    pintarStats();
    $('hudMission').textContent = 'Acércate al stand de alguien para donar · 🛍️ cambia tu stand';
  };
  $('leaveGameBtn').addEventListener('click', salir);

  // ---------- Multijugador ----------
  window.addEventListener('mp-socket', (ev) => {
    socket = ev.detail;
    const anotar = (p) => {
      jugadores[p.id] = { nombre: p.name, cuenta: p.cuenta || null, plus: !!p.plus, stand: p.stand, lugar: p.lugar, donado: p.donado || 0, recibido: p.recibido || 0 };
    };
    socket.on('currentPlayers', (all) => {
      if (!activo) return;
      Object.keys(jugadores).forEach((k) => delete jugadores[k]);
      Object.values(all).forEach(anotar);
      avisarStand();
      pintarStats();
    });
    socket.on('newPlayer', (p) => { if (activo) { anotar(p); pintarStats(); } });
    socket.on('identidad', (d) => {
      const j = jugadores[d.id];
      if (!j) return;
      Object.assign(j, { cuenta: d.usuario, plus: !!d.plus, donado: d.donado || 0, recibido: d.recibido || 0 });
      pintarStats();
    });
    socket.on('stand', (d) => {
      const j = jugadores[d.id];
      if (!j) return;
      j.stand = d.stand;
      j.lugar = d.lugar;
      if (d.id === socket.id) miLugar = d.lugar;
    });
    socket.on('playerDisconnected', (id) => { delete jugadores[id]; if (activo) pintarStats(); });
    socket.on('donacion', (d) => {
      if (!activo) return;
      Object.values(jugadores).forEach((j) => {
        if (j.cuenta === d.de) Object.assign(j, d.statsDe);
        if (j.cuenta === d.para) Object.assign(j, d.statsPara);
      });
      pintarStats();
      anunciar(d);
    });
    // me donaron: sumo los Rotbux a mi saldo
    socket.on('regalado', (d) => { robuxCount += d.cantidad; updateHudStats(); });
  });

  const total = GAMES_CATALOG.length;
  $('navHome').textContent = 'Experiencias (' + total + ')';
  $('gameSearch').placeholder = 'Buscar entre ' + total + ' experiencias...';
  const pill = document.createElement('button');
  pill.className = 'pill';
  pill.dataset.cat = 'SOCIAL';
  pill.textContent = 'Social';
  pill.onclick = () => {
    document.querySelectorAll('#categoryPills .pill').forEach((x) => x.classList.remove('active'));
    pill.classList.add('active');
    selectedCategory = 'SOCIAL';
    renderGamesList($('gameSearch').value, selectedCategory);
  };
  $('categoryPills').appendChild(pill);
})();
