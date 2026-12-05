// perfil.js: ventana de perfil con el avatar, amigos, seguidores y botón de seguir.
(function () {
  'use strict';
  const estilo = document.createElement('style');
  estilo.textContent = `
    #perfilFondo{position:fixed;inset:0;z-index:55;display:none;align-items:center;justify-content:center;background:rgba(2,6,23,.75);padding:12px;touch-action:auto}
    #perfilCaja{background:#111827;color:#fff;border:1px solid #334155;border-radius:16px;width:100%;max-width:460px;max-height:100%;overflow-y:auto;touch-action:pan-y;padding:14px;text-align:center}
    #perfilTop{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:10px;font-weight:900;font-size:1.15rem}
    #perfilVista{height:260px;border-radius:12px;overflow:hidden;touch-action:none;cursor:grab;background:linear-gradient(#60a5fa,#dbeafe 70%,#94a3b8 70%,#64748b);color:#0f172a}
    #perfilVista canvas{display:block}
    #perfilCifras{display:flex;gap:8px;margin:10px 0}
    #perfilCifras div{flex:1;background:#1f2937;border-radius:10px;padding:8px 4px;font-size:.78rem}
    #perfilCifras b{display:block;font-size:1.3rem}
    #perfilBotones{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:8px 0}
    #perfilCaja button{border:0;border-radius:10px;padding:10px 14px;font-weight:800;color:#fff;background:#2563eb;cursor:pointer}
    #perfilCaja button.gris{background:#475569}#perfilCaja button.verde{background:#16a34a}
    #perfilInventario{display:none;background:#0f172a;border-radius:12px;padding:10px;margin:8px 0}
    #invRejilla{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:6px;margin-top:8px;max-height:230px;overflow-y:auto;touch-action:pan-y}
    #invRejilla div{background:#1f2937;border-radius:10px;padding:8px 4px;font-size:.74rem}
    #invRejilla div.puesto{outline:2px solid #22c55e}
    #invRejilla span{display:block;font-size:1.6rem}
    #invRejilla .inv-precio{display:block;margin-top:4px;color:#fde047}
    #invRejilla small{display:block;color:#4ade80}
    #perfilAmigos{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
    #miPerfilBtn{border:0;border-radius:10px;padding:10px 14px;font-weight:900;color:#fff;background:#2563eb;cursor:pointer;margin-top:10px}
  `;
  document.head.appendChild(estilo);

  const fondo = document.createElement('div');
  fondo.id = 'perfilFondo';
  fondo.innerHTML = `<div id="perfilCaja">
    <div id="perfilTop"><span id="perfilNombre"></span><button type="button" class="gris" id="perfilCerrar">Cerrar</button></div>
    <div id="perfilVista"></div>
    <div id="perfilCifras"></div>
    <p id="perfilInfo"></p>
    <div id="perfilBotones"></div>
    <div id="perfilInventario"></div>
    <h4 id="perfilTituloAmigos"></h4>
    <div id="perfilAmigos"></div>
  </div>`;
  document.body.appendChild(fondo);
  const $ = (id) => document.getElementById(id);

  let datos = null, pedido = 0;
  const cerrar = () => { fondo.style.display = 'none'; datos = null; cerrarInventario(); };
  $('perfilCerrar').onclick = cerrar;

  window.crearVisor($('perfilVista'), () => {
    if (!datos) return null;
    // en tu perfil se ve lo que llevas puesto ahora mismo
    return datos.yo ? { eq: equippedItems, colores: customColors } : datos.avatar;
  });

  async function pedir(ruta, cuerpo) {
    const r = await fetch('/api/' + ruta, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ token: window.cuenta.token() }, cuerpo))
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'No se pudo conectar con el servidor');
    return d;
  }

  function boton(texto, clase, alTocar) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = clase || '';
    b.textContent = texto;
    if (alTocar) b.onclick = () => { b.disabled = true; alTocar(); };
    else b.disabled = true;
    return b;
  }

  async function hacer(ruta, cuerpo) {
    const usuario = datos.usuario;
    try { await pedir(ruta, Object.assign({ usuario }, cuerpo)); } catch (e) { alert(e.message); }
    if (window.actualizarAmigos) window.actualizarAmigos();
    if (datos && datos.usuario === usuario) window.verPerfil(usuario);
  }

  const tituloJuego = (id) => { const g = GAMES_CATALOG.find((x) => x.id === id); return g ? g.title : 'una experiencia'; };

  // ---------- Inventario ----------
  let inventarioDe = null; // de quién está abierto
  function cerrarInventario() {
    inventarioDe = null;
    $('perfilInventario').style.display = 'none';
  }
  async function verInventario() {
    const usuario = datos.usuario, caja = $('perfilInventario');
    if (inventarioDe === usuario) return cerrarInventario();
    inventarioDe = usuario;
    caja.textContent = 'Cargando inventario...';
    caja.style.display = 'block';
    try {
      // el mío es el de ahora mismo; el de los demás, el último que guardaron
      const inv = datos.yo ? { rotbux: robuxCount, items: ownedItemIds, eq: equippedItems } : await pedir('inventario', { usuario });
      if (inventarioDe !== usuario) return;
      const puestos = Object.values(inv.eq || {});
      const cosas = SHOP_ITEMS.filter((it) => inv.items.includes(it.id) && !/_(none|basic)$/.test(it.id));
      cosas.sort((a, b) => puestos.includes(b.id) - puestos.includes(a.id) || b.price - a.price);
      caja.textContent = '';
      const saldo = document.createElement('b');
      saldo.id = 'invRotbux';
      saldo.textContent = '💎 ' + conComas(inv.rotbux) + ' Rotbux · 🎒 ' + cosas.length + ' accesorios';
      const rejilla = document.createElement('div');
      rejilla.id = 'invRejilla';
      cosas.forEach((it) => {
        const c = document.createElement('div');
        const icono = document.createElement('span');
        icono.textContent = it.icon;
        const precio = document.createElement('b');
        precio.className = 'inv-precio';
        precio.textContent = it.plus ? '⭐ Solo Nova Plus' : '💎 ' + conComas(it.price);
        c.append(icono, it.name, precio);
        // en el inventario de otro, te dice si tú ya lo tienes
        if (!datos.yo && ownedItemIds.includes(it.id)) {
          const tuyo = document.createElement('small');
          tuyo.textContent = '✅ Ya lo tienes';
          c.append(tuyo);
        }
        if (puestos.includes(it.id)) { c.className = 'puesto'; c.title = 'Lo lleva puesto'; }
        rejilla.appendChild(c);
      });
      caja.append(saldo, rejilla);
      if (!cosas.length) rejilla.textContent = 'Todavía no tiene accesorios.';
    } catch (e) {
      caja.textContent = '⚠️ ' + e.message;
    }
  }

  function pintar() {
    const d = datos;
    $('perfilNombre').textContent = (d.plus ? '⭐ ' : '') + d.usuario;
    $('perfilCifras').innerHTML = '';
    [[d.amigos.length, 'Amigos'], [d.seguidores, 'Seguidores'], [d.siguiendo, 'Siguiendo']].forEach(([n, t]) => {
      const c = document.createElement('div');
      const b = document.createElement('b');
      b.textContent = n;
      c.append(b, t);
      $('perfilCifras').appendChild(c);
    });
    const info = [];
    if (d.plus) info.push('⭐ Miembro de Nova Plus');
    if (d.creado) info.push('Desde ' + new Date(d.creado).toLocaleDateString('es', { month: 'long', year: 'numeric' }));
    if (d.yo) info.push('💎 ' + conComas(robuxCount) + ' Rotbux', '🎒 ' + ownedItemIds.filter((i) => !/^(pase|auto)_|_(none|basic)$/.test(i)).length + ' accesorios');
    else if (d.relacion === 'amigos') info.push(d.juego ? '🟢 Jugando ' + tituloJuego(d.juego) : d.enLinea ? '🟢 En línea' : '⚪ Desconectado');
    $('perfilInfo').textContent = info.join(' · ');

    const botones = $('perfilBotones');
    botones.textContent = '';
    const ver = boton('🎒 Ver inventario', 'gris', () => { ver.disabled = false; verInventario(); });
    botones.append(ver);
    if (!d.yo) {
      if (d.relacion === 'amigos') botones.append(boton('🤝 Amigo/a', 'verde'));
      else if (d.relacion === 'enviada') botones.append(boton('Solicitud enviada', 'gris'));
      else if (d.relacion === 'recibida') botones.append(boton('✅ Aceptar amistad', 'verde', () => hacer('amistad', { accion: 'aceptar' })));
      else botones.append(boton('➕ Agregar amigo', '', () => hacer('amistad', { accion: 'pedir' })));
      botones.append(d.loSigo
        ? boton('Dejar de seguir', 'gris', () => hacer('seguir', { seguir: false }))
        : boton('🔔 Seguir', '', () => hacer('seguir', { seguir: true })));
    }

    $('perfilTituloAmigos').textContent = d.yo ? 'Mis amigos' : 'Sus amigos';
    const lista = $('perfilAmigos');
    lista.textContent = d.amigos.length ? '' : 'Todavía no hay amigos.';
    d.amigos.forEach((a) => {
      const b = boton((a.plus ? '⭐ ' : '') + a.usuario, 'gris', () => window.verPerfil(a.usuario));
      lista.appendChild(b);
    });
  }

  // sin nombre = mi propio perfil
  window.verPerfil = async function (usuario) {
    if (!window.cuenta) return;
    const este = ++pedido;
    const cambia = !datos || datos.usuario !== usuario;
    fondo.style.display = 'flex';
    if (cambia) {
      datos = null;
      cerrarInventario();
      $('perfilNombre').textContent = 'Cargando...';
      ['perfilCifras', 'perfilInfo', 'perfilBotones', 'perfilTituloAmigos', 'perfilAmigos'].forEach((i) => ($(i).textContent = ''));
    }
    try {
      const d = await pedir('perfil', { usuario });
      if (este !== pedido || fondo.style.display === 'none') return;
      datos = d;
      pintar();
    } catch (e) {
      if (este === pedido) $('perfilInfo').textContent = '⚠️ ' + e.message;
    }
  };

  const mio = document.createElement('button');
  mio.type = 'button';
  mio.id = 'miPerfilBtn';
  mio.textContent = '👤 Mi perfil';
  mio.onclick = () => window.verPerfil();
  $('buscarAmigo').before(mio);

  // tocar tu nombre arriba también abre tu perfil
  const arriba = document.querySelector('.user-badge');
  arriba.style.cursor = 'pointer';
  arriba.onclick = () => window.verPerfil();
})();
