// donar.js: "Pls Donate": plaza con fuente, stands, estadísticas y donaciones entre jugadores.
(function () {
  'use strict';
  const ID = 'pls_donate';
  const STANDS = [
    // id, nombre, precio, color principal, color del techo, icono
    ['stand_madera', 'Stand de Madera', 0, 0x92400e, 0xdc2626, '🪵'],
    ['stand_neon', 'Stand Neón', 500, 0x111827, 0x22d3ee, '💡'],
    ['stand_playa', 'Stand Playero', 2000, 0xfde68a, 0x0ea5e9, '🏖️'],
    ['stand_oro', 'Stand de Oro', 10000, 0xeab308, 0xfacc15, '👑'],
    ['stand_galaxia', 'Stand Galaxia', 100000, 0x312e81, 0xa855f7, '🌌']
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
    }
    dibujar(s, c);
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
