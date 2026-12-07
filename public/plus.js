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
  const PRECIO = 1500;                       // Rotbux por semana
  const venceTexto = (v) => (v === -1 ? 'para siempre' : 'hasta el ' + new Date(v).toLocaleDateString('es', { day: 'numeric', month: 'long' }) + ' (' + Math.max(1, Math.ceil((v - Date.now()) / 864e5)) + ' días)');
  window.subViva = (que) => { const s = window.suscripciones; return !s || s[que] === -1 || s[que] > Date.now(); };
  // cuando se acaba la semana pagada, se pierde lo exclusivo hasta renovar
  function caducar() {
    if (!soy() || window.subViva('plus')) return;
    const ids = EXCLUSIVOS.map((e) => e[0]).concat('pase_plus');
    ownedItemIds = ownedItemIds.filter((id) => !ids.includes(id));
    const base = { HAT: 'hat_none', SHIRT: 'shirt_basic', SHOES: 'shoes_none', GEAR: 'gear_none' };
    Object.keys(base).forEach((k) => { if (ids.includes(equippedItems[k])) equippedItems[k] = base[k]; });
    renderShopCatalog(); renderCustomizeControls(); applyAvatarCustomization();
    if (typeof updateHudStats === 'function') updateHudStats();
    aviso.textContent = '⌛ Tu semana de Nova Plus se acabó. Renueva para recuperar tus accesorios.';
  }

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
    #plusFormas{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap}
    .plus-lado{flex:1;min-width:220px;background:rgba(0,0,0,.28);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:10px;justify-content:space-between}
    #plusForm{display:flex;gap:8px;flex-wrap:wrap}
    #comprarPlus,#plusSi,#plusNo{border:0;border-radius:10px;padding:12px 18px;font-weight:900;cursor:pointer;color:#fff;background:#16a34a}
    #plusNo{background:#475569}
    #plusConfirmar{position:fixed;inset:0;z-index:65;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,.75);padding:16px}
    #plusConfirmar>div{background:#111827;color:#fff;border:1px solid #334155;border-radius:16px;padding:20px;max-width:340px;width:100%;text-align:center}
    #plusConfirmar p{margin:12px 0}
    #codigoPlus{flex:1;min-width:120px;padding:12px;border-radius:10px;border:0;font-size:1rem;text-transform:uppercase;user-select:text;touch-action:auto}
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
        <li>💎 Cuesta <b>1,500 Rotbux por semana</b>. Si no la renuevas, se acaba y pierdes los beneficios hasta pagarla otra vez.</li>
      </ul>
      <div id="plusFormas">
        <div class="plus-lado" id="plusLadoCodigo">
          <b>🎟️ Canjear código (7 días gratis)</b>
          <form id="plusForm"><input id="codigoPlus" placeholder="Código" maxlength="20" autocomplete="off"><button>Canjear</button></form>
        </div>
        <div class="plus-lado">
          <b>💎 Pagar con Rotbux</b>
          <button type="button" id="comprarPlus">Pagar 1 semana</button>
        </div>
      </div>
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
      if (window.suscripciones && d.vence !== undefined) window.suscripciones.plus = d.vence;
      activar(d.items);
    } catch (e) {
      aviso.textContent = '⚠️ ' + e.message;
    }
  };

  function activar(items) {
    items.forEach((id) => { if (!ownedItemIds.includes(id)) ownedItemIds.push(id); });
    renderShopCatalog();
    renderCustomizeControls();
    if (socket) socket.emit('revisarPlus');
    pintar();
  }

  // ---------- Comprar con Rotbux ----------
  const miles = (n) => n.toLocaleString('en-US');
  const confirmar = document.createElement('div');
  confirmar.id = 'plusConfirmar';
  confirmar.innerHTML = `<div><b>⭐ Nova Plus</b><p>Vale <b>💎 ${miles(PRECIO)} Rotbux por 7 días</b></p><p id="plusFalta"></p>
    <button type="button" id="plusNo">Cancelar</button> <button type="button" id="plusSi">Pagar</button></div>`;
  document.body.appendChild(confirmar);
  const falta = confirmar.querySelector('#plusFalta');
  const si = confirmar.querySelector('#plusSi');
  panel.querySelector('#comprarPlus').onclick = () => {
    falta.textContent = 'Tienes ' + miles(robuxCount) + ' Rotbux';
    si.disabled = false;
    confirmar.style.display = 'flex';
  };
  confirmar.querySelector('#plusNo').onclick = () => (confirmar.style.display = 'none');
  si.onclick = async () => {
    if (!window.cuenta) return;
    if (robuxCount < PRECIO) { falta.textContent = 'Te faltan ' + miles(PRECIO - robuxCount) + ' Rotbux'; return; }
    si.disabled = true;
    try {
      const r = await fetch('/api/suscribir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: window.cuenta.token(), que: 'plus', progreso: window.cuenta.foto() })
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || 'No se pudo conectar con el servidor');
      robuxCount -= d.cobrado;
      if (window.suscripciones && d.vence !== undefined) window.suscripciones.plus = d.vence;
      updateHudStats();
      confirmar.style.display = 'none';
      activar(d.items);
    } catch (e) {
      falta.textContent = '⚠️ ' + e.message;
      si.disabled = false;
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
    panel.querySelector('#plusLadoCodigo').style.display = si ? 'none' : '';
    panel.querySelector('#comprarPlus').textContent = si ? 'Renovar 1 semana' : 'Pagar 1 semana';
    const v = window.suscripciones && window.suscripciones.plus;
    if (si) aviso.textContent = '✅ Nova Plus activo ' + (v ? venceTexto(v) : '') + '. Tus accesorios están en el Catálogo Avatar.';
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
    caducar();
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
