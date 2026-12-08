// multiplayer.js: conecta tu juego al servidor para ver a otros jugadores y chatear.
// Se carga DESPUÉS de game.js y Lobby.js. No modifica game.js.
(function () {
  if (typeof io === 'undefined') {
    console.warn('socket.io no cargó: el juego sigue en modo solo');
    return;
  }

  let socket = null;
  let currentGameId = null;
  let joined = false;
  const others = {};
  window.mpOthers = others; // lo usa pelea.js
  let last = { x: 1e9, y: 1e9, z: 1e9, ry: 1e9, t: 0 };

  // ---------- Indicador arriba a la derecha ----------
  const hud = document.getElementById('gameHudBar');
  const chip = document.createElement('div');
  chip.className = 'hud-chip';
  chip.id = 'hudPlayers';
  chip.textContent = '🔌 Conectando...';
  hud.appendChild(chip);
  function setChip(t) { chip.textContent = t; }

  // ---------- Chat ----------
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const messagesDiv = document.getElementById('messages');

  function addChatLine(name, color, text, system) {
    const line = document.createElement('div');
    if (system) {
      line.style.opacity = '0.7';
      line.textContent = text;
    } else {
      const s = document.createElement('strong');
      s.style.color = color || '#ffffff';
      s.textContent = name + ': ';
      line.appendChild(s);
      line.appendChild(document.createTextNode(text));
    }
    messagesDiv.appendChild(line);
    while (messagesDiv.children.length > 60) messagesDiv.removeChild(messagesDiv.firstChild);
    messagesDiv.scrollTop = messagesDiv.scrollHeight;
  }

  // Antes de que game.js muestre tu mensaje, también lo mandamos al servidor
  const origSubmit = chatForm.onsubmit;
  chatForm.onsubmit = function (e) {
    const txt = chatInput.value.trim();
    if (txt && socket && socket.connected && joined) socket.emit('chatMessage', txt);
    return origSubmit ? origSubmit.call(this, e) : undefined;
  };

  // ---------- Otros jugadores ----------
  function disposeAvatar(av) {
    av.traverse((c) => {
      if (c.geometry) c.geometry.dispose();
      if (c.material) {
        const mats = Array.isArray(c.material) ? c.material : [c.material];
        mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
      }
    });
  }

  function addOther(p) {
    if (!p || !socket || p.id === socket.id || others[p.id]) return;
    const savedColors = customColors;
    const savedEq = equippedItems;
    let av;
    try {
      customColors = { skin: p.skin || '#fde047', torso: p.color, legs: p.legs || '#1e3a8a' };
      equippedItems = p.eq || savedEq;
      av = createAvatar(p.color, p.name);
    } finally {
      customColors = savedColors;
      equippedItems = savedEq;
    }
    av.position.set(p.x, p.y, p.z);
    av.rotation.y = p.ry || 0;
    others[p.id] = { av, tx: p.x, ty: p.y, tz: p.z, tr: p.ry || 0, lastMove: 0, name: p.name };
  }

  function removeOther(id) {
    const o = others[id];
    if (!o) return;
    scene.remove(o.av);
    disposeAvatar(o.av);
    delete others[id];
  }

  function clearOthers() {
    Object.keys(others).forEach(removeOther);
  }

  // Suaviza el movimiento de los demás jugadores
  let antesTick = performance.now();
  function tick() {
    requestAnimationFrame(tick);
    const now = performance.now();
    if (now - antesTick < 13) return; // como máximo unas 60 veces por segundo
    const pasos = Math.min(4, (now - antesTick) / (1000 / 60));
    antesTick = now;
    const suave = 1 - Math.pow(0.7, pasos);
    for (const id in others) {
      const o = others[id];
      const av = o.av;
      const dx = o.tx - av.position.x;
      const dy = o.ty - av.position.y;
      const dz = o.tz - av.position.z;
      if (Math.hypot(dx, dz) > 40) {
        av.position.set(o.tx, o.ty, o.tz);
      } else {
        av.position.x += dx * suave;
        av.position.y += dy * suave;
        av.position.z += dz * suave;
      }
      let dr = o.tr - av.rotation.y;
      while (dr > Math.PI) dr -= 2 * Math.PI;
      while (dr < -Math.PI) dr += 2 * Math.PI;
      av.rotation.y += dr * suave;
      animateLimbs(av, now - o.lastMove < 200, Math.abs(dy) < 0.25);
    }
  }
  tick();

  // ---------- Conexión ----------
  function sendJoin() {
    if (!socket || !socket.connected || !currentGameId) return;
    clearOthers();
    socket.emit('joinGame', {
      name: playerProfile.name,
      color: playerProfile.color,
      skin: customColors.skin,
      legs: customColors.legs,
      eq: equippedItems,
      gameId: currentGameId,
      duelSize: currentGameId === 'duelos_sheriff' ? (window.duelTeamSize || 1) : 1
    });
    joined = true;
  }

  function ensureSocket() {
    if (socket) return;
    socket = io();
    window.dispatchEvent(new CustomEvent('mp-socket', { detail: socket }));

    socket.on('connect', () => {
      if (currentGameId && inActiveGame) sendJoin();
      else setChip('🟢 Conectado');
    });
    socket.on('disconnect', () => {
      joined = false;
      clearOthers();
      setChip('🔴 Sin conexión · jugando solo');
    });
    socket.on('connect_error', () => setChip('🔴 Sin conexión · jugando solo'));
    socket.on('serverFull', () => setChip('⚠️ Servidores llenos · jugando solo'));

    socket.on('currentPlayers', (all) => {
      Object.keys(all).forEach((id) => addOther(all[id]));
    });
    socket.on('newPlayer', (p) => {
      addOther(p);
      addChatLine('', '', '➕ ' + p.name + ' entró', true);
    });
    socket.on('playerMoved', (p) => {
      const o = others[p.id];
      if (!o) return;
      if (Math.hypot(p.x - o.tx, p.z - o.tz) > 0.02 || Math.abs(p.y - o.ty) > 0.02) {
        o.lastMove = performance.now();
      }
      o.tx = p.x; o.ty = p.y; o.tz = p.z; o.tr = p.ry;
    });
    socket.on('playerDisconnected', (id) => {
      const o = others[id];
      if (o) addChatLine('', '', '➖ ' + o.name + ' salió', true);
      removeOther(id);
    });
    socket.on('chatMessage', (m) => {
      if (m.id === socket.id) return; // tu propio mensaje ya se mostró
      addChatLine((m.plus ? '⭐ ' : '') + window.censura.censurar(m.name), m.color, window.censura.censurar(m.text), false);
    });
    socket.on('roomInfo', (info) => {
      setChip('🟢 ' + info.count + '/' + info.max + ' · ' + info.name);
    });
  }

  // Cuando entras a una experiencia, te unimos a una sala de ESA experiencia
  const origLoad = window.loadGameMap;
  window.loadGameMap = function (gameId) {
    origLoad(gameId);
    currentGameId = gameId;
    ensureSocket();
    if (joined) { socket.emit('leaveGame'); joined = false; }
    setChip(socket.connected ? '🔌 Entrando...' : '🔌 Conectando...');
    if (socket.connected) sendJoin();
  };

  // Al salir al menú, te sales de la sala
  document.getElementById('leaveGameBtn').addEventListener('click', () => {
    if (socket && joined) socket.emit('leaveGame');
    joined = false;
    currentGameId = null;
    clearOthers();
  });

  // Mandamos tu posición 10 veces por segundo (solo si te moviste, o cada 1 s)
  setInterval(() => {
    if (!socket || !socket.connected || !joined || !inActiveGame) return;
    const now = Date.now();
    const changed =
      Math.abs(myData.x - last.x) > 0.02 || Math.abs(myData.y - last.y) > 0.02 ||
      Math.abs(myData.z - last.z) > 0.02 || Math.abs(myData.ry - last.ry) > 0.02;
    if (changed || now - last.t > 1000) {
      socket.emit('playerMovement', { x: myData.x, y: myData.y, z: myData.z, ry: myData.ry });
      last = { x: myData.x, y: myData.y, z: myData.z, ry: myData.ry, t: now };
    }
  }, 100);
})();
