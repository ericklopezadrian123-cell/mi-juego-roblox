// plus.js: membresía Nova Plus (se activa con código): 5 accesorios, insignia ⭐ y descuento en pases.
(function () {
  'use strict';
  const EXCLUSIVOS = [
    ['hat_plus_corona', 'HAT', 'Sombrero', 'Corona de Diamante', '💎', '#67e8f9', 'plus_corona'],
    ['hat_plus_halo', 'HAT', 'Sombrero', 'Halo Arcoíris', '🌈', '#f472b6', 'plus_halo'],
    ['shirt_plus_galaxia', 'SHIRT', 'Ropa', 'Traje Galaxia', '🌌', '#312e81', 'plus_galaxia'],
    ['shoes_plus_fuego', 'SHOES', 'Zapatos', 'Botas de Fuego', '🔥', '#dc2626', 'plus_fuego'],
    ['gear_plus_alas', 'GEAR', 'Accesorio', 'Alas de Luz', '✨', '#fde68a', 'plus_alas']
  ];
  EXCLUSIVOS.forEach(([id, type, catLabel, name, icon, color, style]) => {
    SHOP_ITEMS.push({ id, type, catLabel, name: name + ' ⭐', price: 0, color, icon, style, plus: true });
  });
  const soy = () => ownedItemIds.includes('pase_plus');

  // ---------- Formas de los accesorios exclusivos ----------
  const armarAntes = window.buildCosmeticMeshes;
  window.buildCosmeticMeshes = function (avatar) {
    armarAntes(avatar);
    const g = avatar.userData.cosmeticsGroup;
    function pieza(geo, color, x, y, z, brillo) {
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, emissive: brillo || 0x000000, metalness: 0.5, roughness: 0.25 }));
      m.position.set(x, y, z);
      g.add(m);
      return m;
    }
    const caja = (w, h, d, color, x, y, z, brillo) => pieza(new THREE.BoxGeometry(w, h, d), color, x, y, z, brillo);
    const hat = getItemById(equippedItems.HAT).style;
    if (hat === 'plus_corona') {
      caja(0.92, 0.18, 0.92, 0xfacc15, 0, 3.14, 0);
      [[-0.36, 0.36], [0.36, 0.36], [-0.36, -0.36], [0.36, -0.36]].forEach(([x, z]) =>
        pieza(new THREE.ConeGeometry(0.14, 0.38, 4), 0x67e8f9, x, 3.42, z, 0x0e7490));
      pieza(new THREE.ConeGeometry(0.2, 0.6, 4), 0x67e8f9, 0, 3.53, 0, 0x0e7490);
    } else if (hat === 'plus_halo') {
      [0xef4444, 0xfacc15, 0x22c55e, 0x3b82f6].forEach((color, i) =>
        pieza(new THREE.TorusGeometry(0.6 - i * 0.09, 0.045, 8, 28), color, 0, 3.34 + i * 0.04, 0, color).rotation.x = Math.PI / 2);
    }
    if (getItemById(equippedItems.SHIRT).style === 'plus_galaxia') {
      [[-0.35, 1.9], [0.3, 1.7], [-0.1, 1.45], [0.4, 1.15], [-0.4, 1.05], [0.05, 2.0]].forEach(([x, y], i) =>
        caja(0.09, 0.09, 0.7, i % 2 ? 0xf0abfc : 0xffffff, x, y, 0, i % 2 ? 0xa21caf : 0x94a3b8));
    }
    if (getItemById(equippedItems.SHOES).style === 'plus_fuego') {
      [-0.32, 0.32].forEach((x) => {
        caja(0.58, 0.34, 0.84, 0x7f1d1d, x, 0.17, 0.12);
        caja(0.62, 0.12, 0.88, 0xf97316, x, 0.1, 0.12, 0xc2410c);
        pieza(new THREE.ConeGeometry(0.14, 0.4, 6), 0xfacc15, x, 0.45, -0.32, 0xea580c);
      });
    }
    if (getItemById(equippedItems.GEAR).style === 'plus_alas') {
      [-1, 1].forEach((l) => [0, 1, 2].forEach((i) => {
        caja(1.5 - i * 0.28, 0.22, 0.08, 0xfef3c7, l * (1.15 - i * 0.1), 2.2 - i * 0.34, -0.46, 0xca8a04).rotation.z = l * (0.45 - i * 0.12);
      }));
    }
  };

  // ---------- Catálogo: los exclusivos no se compran con Rotbux ----------
  const catalogoAntes = window.renderShopCatalog;
  window.renderShopCatalog = function () {
    catalogoAntes();
    const lista = SHOP_ITEMS.filter((it) => selectedShopType === 'ALL' || it.type === selectedShopType);
    const cartas = document.getElementById('shopGrid').children;
    lista.forEach((item, i) => {
      if (!item.plus || !cartas[i]) return;
      cartas[i].querySelector('.item-price').textContent = '⭐ Exclusivo Nova Plus';
      if (ownedItemIds.includes(item.id)) return;
      const b = cartas[i].querySelector('.item-btn');
      b.textContent = 'Solo con Nova Plus';
      b.onclick = () => nav.onclick();
    });
  };

  // ---------- Apartado Nova Plus ----------
  const estilo = document.createElement('style');
  estilo.textContent = `
    #plusPanel{display:none;padding-bottom:60px;max-width:620px}
    #plusCaja{background:linear-gradient(135deg,#1e1b4b,#6d28d9);color:#fff;border-radius:16px;padding:18px;margin-top:12px}
    #plusCaja li{margin:6px 0 6px 18px}
    #plusForm{display:flex;gap:8px;margin-top:14px;flex-wrap:wrap}
    #codigoPlus{flex:1;min-width:160px;padding:12px;border-radius:10px;border:0;font-size:1rem;text-transform:uppercase;user-select:text;touch-action:auto}
    #plusForm button{border:0;border-radius:10px;padding:12px 18px;font-weight:900;background:#facc15;color:#111827;cursor:pointer}
  `;
  document.head.appendChild(estilo);

  const nav = document.createElement('button');
  nav.className = 'nav-btn';
  nav.id = 'navPlus';
  nav.textContent = '⭐ Nova Plus';
  document.getElementById('navAvatars').after(nav);

  const panel = document.createElement('div');
  panel.id = 'plusPanel';
  panel.innerHTML = `<h2 class="section-title">⭐ Nova Plus</h2>
    <div id="plusCaja">
      <b>Beneficios</b>
      <ul>
        <li>5 accesorios exclusivos: ${EXCLUSIVOS.map((e) => e[4] + ' ' + e[3]).join(', ')}</li>
        <li>Insignia ⭐ al lado de tu nombre, en el menú y dentro de los juegos</li>
        <li>25% de descuento en los pases</li>
      </ul>
      <form id="plusForm"><input id="codigoPlus" placeholder="Escribe tu código" maxlength="40" autocomplete="off"><button>Canjear</button></form>
      <p id="plusAviso"></p>
    </div>`;
  document.getElementById('settingsPanel').after(panel);
  const form = panel.querySelector('#plusForm');
  const aviso = panel.querySelector('#plusAviso');
  panel.querySelector('#codigoPlus').addEventListener('keydown', (e) => e.stopPropagation());

  const mostrarAntes = window.showHubTab;
  const activarAntes = window.setActiveNav;
  window.showHubTab = function (t) {
    panel.style.display = t === 'plus' ? 'block' : 'none';
    mostrarAntes(t);
  };
  window.setActiveNav = function (b) {
    nav.classList.remove('active');
    activarAntes(b);
  };
  nav.onclick = () => { window.setActiveNav(nav); window.showHubTab('plus'); pintar(); };

  let socket = null;
  window.addEventListener('mp-socket', (ev) => (socket = ev.detail));

  form.onsubmit = async (ev) => {
    ev.preventDefault();
    if (!window.cuenta) return;
    aviso.textContent = 'Revisando código...';
    try {
      const r = await fetch('/api/canjear', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: window.cuenta.token(), codigo: panel.querySelector('#codigoPlus').value })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'No se pudo conectar con el servidor');
      d.items.forEach((id) => { if (!ownedItemIds.includes(id)) ownedItemIds.push(id); });
      renderShopCatalog();
      renderCustomizeControls();
      if (socket) socket.emit('revisarPlus');
      pintar();
    } catch (e) {
      aviso.textContent = '⚠️ ' + e.message;
    }
  };

  // ---------- Insignia ----------
  // Vuelve a dibujar la etiqueta del nombre con la ⭐ al lado
  function ponerInsignia(av, nombre) {
    const etiqueta = av.children.find((h) => h.isSprite && h.position.y === 3.85);
    if (!etiqueta) return;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = 'rgba(76,29,149,0.85)';
    x.fillRect(0, 10, 256, 44);
    x.fillStyle = '#fde047';
    x.font = 'bold 26px sans-serif';
    x.textAlign = 'center';
    x.fillText('⭐ ' + nombre, 128, 42, 248);
    etiqueta.material.map = new THREE.CanvasTexture(c);
    etiqueta.material.needsUpdate = true;
    av.userData.insignia = true;
  }

  const nombreHub = document.getElementById('hudPlayerName');
  const estrellaHub = document.createElement('b');
  estrellaHub.id = 'miInsignia';
  estrellaHub.textContent = '⭐';
  estrellaHub.title = 'Nova Plus';
  nombreHub.before(estrellaHub);

  function pintar() {
    const si = soy();
    estrellaHub.style.display = si ? '' : 'none';
    form.style.display = si ? 'none' : 'flex';
    if (si) aviso.textContent = '✅ Ya tienes Nova Plus. Tus accesorios están en el Catálogo Avatar.';
    else if (aviso.textContent.startsWith('✅')) aviso.textContent = '';
  }

  // tus propios mensajes del chat también llevan la ⭐
  const chat = document.getElementById('chatForm');
  const enviarAntes = chat.onsubmit;
  chat.onsubmit = function (e) {
    const caja = document.getElementById('messages');
    const antes = caja.lastElementChild;
    const r = enviarAntes.call(this, e);
    const linea = caja.lastElementChild;
    if (soy() && linea !== antes && linea.firstElementChild) linea.firstElementChild.prepend('⭐ ');
    return r;
  };

  setInterval(() => {
    pintar();
    if (typeof myAvatar !== 'undefined' && myAvatar && soy() && !myAvatar.userData.insignia) {
      ponerInsignia(myAvatar, playerProfile.name);
    }
    const otros = window.mpOthers || {}, sala = window.salaInfo || {};
    for (const id in otros) {
      const j = sala[id];
      if (j && j.plus && !otros[id].av.userData.insignia) ponerInsignia(otros[id].av, j.cuenta || j.nombre);
    }
  }, 700);
  pintar();
})();
