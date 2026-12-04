// amigos.js: sección Amigos del lobby, jugadores en el menú de pausa y etiqueta "Amigo/a".
(function () {
  'use strict';
  const estilo = document.createElement('style');
  estilo.textContent = `
    #friendsPanel{display:none;padding-bottom:60px}
    #friendsPanel h3,#salaJugadores h4{margin:16px 0 8px}
    #buscarAmigo{display:flex;gap:8px;margin-top:12px}
    #buscarAmigo input{flex:1;min-width:0;padding:12px;border-radius:10px;border:1px solid #334155;background:#0d1117;color:#fff;font-size:1rem}
    .am-fila{display:flex;align-items:center;gap:8px;justify-content:space-between;background:#1f2937;color:#fff;border-radius:10px;padding:8px 10px;margin-bottom:6px}
    .am-fila .am-nombre{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;font-weight:800}
    .am-fila small{display:block;font-weight:500;opacity:.7}
    .am-btn{border:0;border-radius:8px;padding:8px 10px;font-weight:800;color:#fff;background:#2563eb;cursor:pointer}
    .am-btn.gris{background:#475569}.am-btn.verde{background:#16a34a}
    .pause-card{max-height:92vh;overflow-y:auto;touch-action:pan-y}
  `;
  document.head.appendChild(estilo);

  let datos = { amigos: [], solicitudes: [], enviadas: [] };
  let socket = null, identificado = false, anunciados = new Set();
  const enSala = {}; // socketId -> { nombre, cuenta, plus }
  const estrella = (u, plus) => (plus ? '⭐ ' : '') + u;
  const igual = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
  const tiene = (lista, u) => lista.some((x) => igual(x.usuario || x, u));
  const esAmigo = (u) => !!u && tiene(datos.amigos, u);
  const token = () => window.cuenta && window.cuenta.token();

  async function pedir(ruta, cuerpo) {
    const r = await fetch('/api/' + ruta, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(Object.assign({ token: token() }, cuerpo))
    });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(d.error || 'No se pudo conectar con el servidor');
    return d;
  }

  // ---------- Pantallas ----------
  const nav = document.createElement('button');
  nav.className = 'nav-btn';
  nav.id = 'navFriends';
  nav.textContent = 'Amigos';
  document.getElementById('navAvatars').after(nav);

  const panel = document.createElement('div');
  panel.id = 'friendsPanel';
  panel.innerHTML = `<h2 class="section-title">Amigos</h2>
    <form id="buscarAmigo"><input id="textoAmigo" placeholder="Buscar jugador (3 letras o más)" maxlength="15" autocomplete="off"><button class="am-btn">Buscar</button></form>
    <p id="avisoAmigos"></p><div id="resultados"></div>
    <h3>Solicitudes recibidas</h3><div id="listaSolicitudes"></div>
    <h3>Mis amigos</h3><div id="listaAmigos"></div>
    <h3>Solicitudes enviadas</h3><div id="listaEnviadas"></div>`;
  document.getElementById('settingsPanel').after(panel);

  const sala = document.createElement('div');
  sala.id = 'salaJugadores';
  document.querySelector('.pause-card').appendChild(sala);

  const $ = (id) => document.getElementById(id);
  const aviso = (t) => { $('avisoAmigos').textContent = t; };

  function boton(texto, clase, alTocar) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'am-btn ' + (clase || '');
    b.textContent = texto;
    if (alTocar) b.onclick = () => alTocar(b);
    else b.disabled = true;
    return b;
  }

  function fila(nombre, detalle, botones, usuario) {
    const d = document.createElement('div');
    d.className = 'am-fila';
    const n = document.createElement('div');
    n.className = 'am-nombre';
    n.textContent = nombre;
    if (detalle) {
      const s = document.createElement('small');
      s.textContent = detalle;
      n.appendChild(s);
    }
    if (usuario) {
      const ver = () => window.verPerfil && window.verPerfil(usuario);
      n.style.cursor = 'pointer';
      n.onclick = ver;
      botones = [boton('👤', 'gris', ver), ...botones];
      botones[0].title = 'Ver perfil';
    }
    d.append(n, ...botones);
    return d;
  }

  async function accion(que, usuario) {
    try {
      await pedir('amistad', { accion: que, usuario });
      aviso('');
    } catch (e) {
      aviso('⚠️ ' + e.message);
      alert(e.message);
    }
    await actualizar();
  }

  // El botón que corresponde según lo que ya hay entre ustedes
  function botonesPara(u) {
    if (esAmigo(u)) return [boton('🤝 Amigo/a', 'verde')];
    if (tiene(datos.solicitudes, u)) return [boton('✅ Aceptar', 'verde', () => accion('aceptar', u))];
    if (tiene(datos.enviadas, u)) return [boton('Solicitud enviada', 'gris')];
    return [boton('➕ Agregar amigo', '', (b) => { b.disabled = true; accion('pedir', u); })];
  }

  function llenar(id, filas, vacio) {
    const c = $(id);
    c.textContent = '';
    if (filas.length) c.append(...filas);
    else c.textContent = vacio;
  }

  const tituloJuego = (id) => { const g = GAMES_CATALOG.find((x) => x.id === id); return g ? g.title : 'una experiencia'; };
  let encontrados = [];

  function pintar() {
    llenar('listaSolicitudes', datos.solicitudes.map((u) => fila(u, 'quiere ser tu amigo/a', [
      boton('Aceptar', 'verde', () => accion('aceptar', u)), boton('Rechazar', 'gris', () => accion('rechazar', u))
    ], u)), 'No tienes solicitudes.');
    llenar('listaAmigos', datos.amigos.map((a) => fila(estrella(a.usuario, a.plus),
      a.juego ? '🟢 Jugando ' + tituloJuego(a.juego) : a.enLinea ? '🟢 En línea' : '⚪ Desconectado', [
        boton('Quitar', 'gris', (b) => {
          if (b.dataset.seguro) return accion('quitar', a.usuario);
          b.dataset.seguro = '1';
          b.textContent = '¿Seguro? Toca otra vez';
        })
      ], a.usuario)), 'Todavía no tienes amigos. ¡Busca a alguien arriba!');
    llenar('listaEnviadas', datos.enviadas.map((u) => fila(u, '', [boton('Cancelar', 'gris', () => accion('cancelar', u))], u)), 'Ninguna.');
    $('resultados').textContent = '';
    $('resultados').append(...encontrados.map((u) => fila(u, '', botonesPara(u), u)));
    nav.textContent = 'Amigos' + (datos.solicitudes.length ? ' 🔴 ' + datos.solicitudes.length : '');
    pintarSala();
    etiquetar();
  }

  function pintarSala() {
    sala.innerHTML = '<h4>Jugadores en la sala</h4>';
    sala.appendChild(fila(estrella(window.cuenta ? window.cuenta.usuario : 'Tú', ownedItemIds.includes('pase_plus')) + ' (tú)', '', []));
    Object.keys(enSala).forEach((id) => {
      if (socket && id === socket.id) return;
      const j = enSala[id];
      sala.appendChild(fila(estrella(j.cuenta || j.nombre, j.plus), j.cuenta ? '' : 'sin cuenta verificada', j.cuenta ? botonesPara(j.cuenta) : [], j.cuenta));
    });
  }

  async function actualizar() {
    if (!token()) return;
    try { datos = Object.assign({ amigos: [], solicitudes: [], enviadas: [] }, await pedir('amigos')); } catch (e) { return; }
    pintar();
  }

  $('buscarAmigo').onsubmit = async (ev) => {
    ev.preventDefault();
    aviso('Buscando...');
    try {
      encontrados = (await pedir('buscar', { texto: $('textoAmigo').value.trim() })).usuarios;
      aviso(encontrados.length ? '' : 'No encontré a nadie con ese nombre.');
    } catch (e) {
      encontrados = [];
      aviso('⚠️ ' + e.message);
    }
    pintar();
  };
  // que escribir el nombre no mueva al personaje
  $('textoAmigo').addEventListener('keydown', (e) => e.stopPropagation());

  // ---------- Pestaña del lobby ----------
  const mostrarAntes = window.showHubTab;
  const activarAntes = window.setActiveNav;
  window.showHubTab = function (t) {
    panel.style.display = t === 'friends' ? 'block' : 'none';
    mostrarAntes(t);
  };
  window.setActiveNav = function (b) {
    nav.classList.remove('active');
    activarAntes(b);
  };
  nav.onclick = () => { window.setActiveNav(nav); window.showHubTab('friends'); actualizar(); };

  const pausaAntes = window.setPauseModal;
  window.setPauseModal = function (abrir) {
    pausaAntes(abrir);
    if (abrir) { pintarSala(); actualizar(); }
  };

  // ---------- Etiqueta "Amigo/a" sobre el personaje ----------
  function crearEtiqueta() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 64;
    const x = c.getContext('2d');
    x.fillStyle = '#16a34a';
    x.fillRect(38, 8, 180, 48);
    x.fillStyle = '#ffffff';
    x.font = 'bold 30px sans-serif';
    x.textAlign = 'center';
    x.fillText('🤝 Amigo/a', 128, 43);
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c) }));
    s.position.y = 4.6;
    s.scale.set(3, 0.75, 1);
    return s;
  }

  window.salaInfo = enSala; // lo usa plus.js
  window.actualizarAmigos = actualizar; // lo usa perfil.js

  function etiquetar() {
    const otros = window.mpOthers || {};
    for (const id in otros) {
      const av = otros[id].av, j = enSala[id];
      const debe = !!j && esAmigo(j.cuenta);
      if (debe && !av.userData.amigo) {
        av.userData.amigo = crearEtiqueta();
        av.add(av.userData.amigo);
      } else if (!debe && av.userData.amigo) {
        av.remove(av.userData.amigo);
        av.userData.amigo = null;
      }
      if (debe && !anunciados.has(id)) {
        anunciados.add(id);
        const linea = document.createElement('div');
        linea.style.color = '#4ade80';
        linea.textContent = '🤝 Tu amigo/a ' + j.cuenta + ' está aquí';
        $('messages').appendChild(linea);
      }
    }
  }

  // ---------- Quién está en la sala ----------
  function anotar(p) { enSala[p.id] = { nombre: p.name, cuenta: p.cuenta || null, plus: !!p.plus }; }
  function vaciar() { Object.keys(enSala).forEach((k) => delete enSala[k]); anunciados = new Set(); }
  // multiplayer.js crea los avatares después de nuestro aviso, por eso esperamos un instante
  const refrescarSala = () => setTimeout(() => { pintarSala(); etiquetar(); }, 0);

  function identificar() {
    if (socket && socket.connected && token()) { socket.emit('identificar', token()); identificado = true; }
  }

  window.addEventListener('mp-socket', (ev) => {
    socket = ev.detail;
    socket.on('connect', identificar);
    if (socket.connected) identificar();
    socket.on('disconnect', () => { identificado = false; vaciar(); refrescarSala(); });
    socket.on('currentPlayers', (all) => { vaciar(); Object.values(all).forEach(anotar); refrescarSala(); actualizar(); });
    socket.on('newPlayer', (p) => { anotar(p); refrescarSala(); });
    socket.on('identidad', (d) => { if (enSala[d.id]) { enSala[d.id].cuenta = d.usuario; enSala[d.id].plus = !!d.plus; } refrescarSala(); });
    socket.on('playerDisconnected', (id) => { delete enSala[id]; anunciados.delete(id); refrescarSala(); });
    socket.on('amistad', actualizar);
  });

  $('leaveGameBtn').addEventListener('click', () => { vaciar(); refrescarSala(); });

  window.addEventListener('sb-cuenta', () => { if (!identificado) identificar(); actualizar(); });
  setInterval(() => { if (!document.hidden) actualizar(); }, 60000);
  pintar();
})();
