// tienda.js: ventana de tienda y pases de juego. Todo se paga con Rotbux del juego.
(function () {
  'use strict';
  const estilo = document.createElement('style');
  estilo.textContent = `
    #tiendaFondo{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,.75);padding:16px}
    #tiendaCaja{background:#111827;color:#fff;border-radius:16px;width:100%;max-width:720px;max-height:100%;display:flex;flex-direction:column;border:1px solid #334155}
    #tiendaTop{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:14px 16px;font-weight:900}
    #tiendaLista{overflow-y:auto;touch-action:pan-y;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:10px;padding:0 16px 16px}
    .t-carta{background:#1f2937;border-radius:12px;padding:12px;text-align:center;display:flex;flex-direction:column;gap:6px}
    .t-carta button,#tiendaCerrar{border:0;border-radius:10px;padding:10px;font-weight:900;color:#fff;background:#2563eb}
    .btn-tienda{border:0;border-radius:999px;padding:8px 14px;font-weight:900;color:#111827;background:#facc15;pointer-events:auto}
  `;
  document.head.appendChild(estilo);

  const fondo = document.createElement('div');
  fondo.id = 'tiendaFondo';
  fondo.innerHTML = '<div id="tiendaCaja"><div id="tiendaTop"><span id="tiendaTitulo"></span><span id="tiendaSaldo"></span><button id="tiendaCerrar">Cerrar</button></div><div id="tiendaLista"></div></div>';
  document.body.appendChild(fondo);
  document.getElementById('tiendaCerrar').onclick = () => (fondo.style.display = 'none');

  // items: [{id, nombre, desc, precio, icono}]
  window.abrirTienda = function (titulo, items, opciones) {
    opciones = opciones || {};
    Object.keys(keys).forEach((k) => (keys[k] = false));
    document.getElementById('tiendaTitulo').textContent = titulo;
    document.getElementById('tiendaSaldo').textContent = '💎 ' + conComas(robuxCount) + ' Rotbux';
    const lista = document.getElementById('tiendaLista');
    lista.innerHTML = '';
    items.forEach((it) => {
      const tiene = it.precio === 0 || ownedItemIds.includes(it.id);
      const enUso = opciones.enUso === it.id;
      const carta = document.createElement('div');
      carta.className = 't-carta';
      carta.innerHTML = `<div style="font-size:2rem">${it.icono}</div><b>${it.nombre}</b><small>${it.desc}</small><button></button>`;
      const b = carta.querySelector('button');
      b.textContent = !tiene ? 'Comprar (' + conComas(it.precio) + ')' : opciones.usar ? (enUso ? 'En uso' : 'Usar') : 'Activo ✅';
      if (tiene && (!opciones.usar || enUso)) b.style.background = '#475569';
      b.onclick = () => {
        if (!tiene) {
          if (robuxCount < it.precio) { b.textContent = 'Te faltan ' + conComas(it.precio - robuxCount); return; }
          robuxCount -= it.precio;
          ownedItemIds.push(it.id);
          updateHudStats();
        }
        if (opciones.usar) opciones.usar(it.id);
        if (opciones.alCambiar) opciones.alCambiar();
        window.abrirTienda(titulo, items, Object.assign({}, opciones, opciones.usar ? { enUso: it.id } : {}));
      };
      lista.appendChild(carta);
    });
    fondo.style.display = 'flex';
  };

  // ---------- Pases de juego ----------
  const PASES = [
    { id: 'pase_velocidad', icono: '⚡', nombre: 'Súper Velocidad', desc: 'Caminas 30% más rápido', precio: 2000 },
    { id: 'pase_salto', icono: '🦘', nombre: 'Súper Salto', desc: 'Saltas más alto', precio: 2500 },
    { id: 'pase_iman', icono: '🧲', nombre: 'Imán de Monedas', desc: 'Recoges monedas desde más lejos', precio: 3000 },
    { id: 'pase_doble', icono: '💰', nombre: 'Premio Doble', desc: 'Las misiones y vueltas pagan el doble', precio: 4000 },
    { id: 'pase_turbo', icono: '🏎️', nombre: 'Motor Turbo', desc: 'En el simulador tu coche corre 15% más', precio: 3500 }
  ];
  let juego = null;
  const tiene = (id) => ownedItemIds.includes(id);

  function efectos() {
    const justo = juego === 'pelea_titanes'; // en las peleas nadie lleva ventaja
    window.multVelocidad = !justo && tiene('pase_velocidad') ? 1.3 : 1;
    window.multSalto = !justo && tiene('pase_salto') ? 1.25 : 1;
    window.radioMoneda = tiene('pase_iman') ? 5 : 1.9;
    window.multPremio = tiene('pase_doble') ? 2 : 1;
  }
  // con Nova Plus los pases cuestan 25% menos
  const lista = () => !tiene('pase_plus') ? PASES : PASES.map((p) => Object.assign({}, p, {
    precio: Math.round(p.precio * 0.75), desc: p.desc + ' · ⭐ antes ' + conComas(p.precio)
  }));
  const abrir = () => window.abrirTienda('🎟️ Pases de juego', lista(), { alCambiar: efectos });

  function botonPases(donde) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn-tienda';
    b.textContent = '🎟️ Pases';
    b.onclick = abrir;
    donde.prepend(b);
  }
  botonPases(document.getElementById('gameHudBar'));
  botonPases(document.querySelector('.topbar-right'));

  const cargarAntes = window.loadGameMap;
  window.loadGameMap = function (id) {
    juego = id;
    efectos();
    cargarAntes(id);
  };
  setInterval(efectos, 1000); // por si la cuenta cargó pases
})();
