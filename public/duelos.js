// Duelos: Sheriff vs Murderer. Modo arcade original 1 contra 1.
(function () {
  'use strict';
  const ID = 'duelos_sheriff';
  const GAME = {
    id: ID, title: 'Duelos: Sheriff vs Murderer', cat: 'PELEA', mode: 'arena',
    seed: 912, c1: '#0f172a', c2: '#7f1d1d', acc: '#fbbf24',
    sky: 0x93c5fd, ground: '#64748b', rating: 'NUEVO · 1 VS 1',
    desc: 'Duelos rápidos 1 contra 1. Un jugador es Sheriff y otro Murderer; los roles cambian en cada ronda. Gana 3 rondas para llevarte la partida.',
    goal: 'Gana 3 rondas para llevarte la partida'
  };
  GAME.cover = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220"><defs><linearGradient id="g"><stop stop-color="#0f172a"/><stop offset="1" stop-color="#7f1d1d"/></linearGradient></defs><rect width="400" height="220" fill="url(#g)"/><circle cx="105" cy="92" r="45" fill="#2563eb"/><circle cx="295" cy="92" r="45" fill="#dc2626"/><path d="M60 170h280" stroke="#fbbf24" stroke-width="8" stroke-linecap="round"/><text x="200" y="205" text-anchor="middle" font-size="22" font-weight="bold" fill="white">SHERIFF VS MURDERER</text></svg>');
  GAMES_CATALOG.unshift(GAME);

  let active = false, socket = null, role = null;
  let actionReady = true;
  const css = document.createElement('style');
  css.textContent = '#duelPanel{position:fixed;top:62px;left:50%;transform:translateX(-50%);z-index:16;display:none;min-width:220px;max-width:90vw;padding:10px 16px;border:1px solid #ffffff55;border-radius:14px;background:#0f172add;color:#fff;text-align:center;font:800 14px/1.4 system-ui;pointer-events:none}#duelRole{font-size:19px;color:#fbbf24}#duelAction{display:none;min-width:92px;height:58px;padding:0 14px;border:2px solid #ffffff66;border-radius:15px;background:#2563eb;color:white;font-weight:900;touch-action:none}@media(max-width:700px){#duelPanel{top:54px;font-size:12px}#duelRole{font-size:16px}}';
  document.head.appendChild(css);
  const panel = document.createElement('div');
  panel.id = 'duelPanel';
  panel.innerHTML = '<div id="duelRole">DUELOS</div><div id="duelInfo">Buscando rival...</div><div id="duelScore"></div>';
  document.body.appendChild(panel);
  const action = document.createElement('button');
  action.id = 'duelAction'; action.textContent = 'ACCIÓN';
  document.querySelector('.action-pad').prepend(action);

  function say(t) {
    document.getElementById('duelInfo').textContent = t;
    const hud = document.getElementById('hudMission');
    if (hud) hud.textContent = t;
  }
  function scoreText(scores) {
    if (!socket || !scores) return '';
    const other = Object.keys(scores).find((id) => id !== socket.id);
    return 'Marcador: ' + (scores[socket.id] || 0) + ' - ' + (other ? scores[other] || 0 : 0);
  }
  function setRole(data) {
    role = data.role;
    document.getElementById('duelRole').textContent = role === 'sheriff' ? '⭐ SHERIFF' : '🔴 MURDERER';
    document.getElementById('duelRole').style.color = role === 'sheriff' ? '#60a5fa' : '#f87171';
    document.getElementById('duelScore').textContent = scoreText(data.scores);
    action.textContent = role === 'sheriff' ? '¡DETENER!' : '¡ATRAPAR!';
    say('Ronda ' + data.round + ' · Rival: ' + (data.opponent || 'Jugador'));
    checkpointPos = role === 'sheriff' ? { x: -12, y: 2, z: 0 } : { x: 12, y: 2, z: 0 };
    respawnPlayer();
    myData.ry = role === 'sheriff' ? Math.PI / 2 : -Math.PI / 2;
    actionReady = true;
  }
  function buildArena() {
    clearMapObjects();
    scene.background = new THREE.Color(0x93c5fd);
    fog.color = new THREE.Color(0x93c5fd);
    createBlock(0, -0.5, 0, 84, 1, 84, 0x64748b, true, '#64748b');
    createPerimeterWalls(84, 0x1e293b);
    createBlock(0, 1, 0, 12, 2, 12, 0x334155);
    createBlock(-24, 2, -16, 3, 4, 16, 0x2563eb);
    createBlock(24, 2, 16, 3, 4, 16, 0xdc2626);
    createBlock(-24, 2, 16, 3, 4, 16, 0x2563eb);
    createBlock(24, 2, -16, 3, 4, 16, 0xdc2626);
    createClouds();
    checkpointPos = { x: 0, y: 2, z: 0 };
    camDistance = 12;
  }
  function doAction() {
    if (!active || !socket || !socket.connected || !role || !actionReady || isPaused) return;
    const others = window.mpOthers || {};
    let target = null, best = Infinity;
    for (const id in others) {
      const p = others[id].av.position, d = Math.hypot(p.x - myData.x, p.z - myData.z);
      if (d < best) { best = d; target = p; }
    }
    if (target) myData.ry = Math.atan2(target.x - myData.x, target.z - myData.z);
    socket.emit('duelAction', { ry: myData.ry });
    actionReady = false;
    setTimeout(() => { actionReady = true; }, 900);
  }
  action.addEventListener('pointerdown', (e) => { e.preventDefault(); doAction(); });
  window.addEventListener('keydown', (e) => {
    if (e.code === 'KeyF' && !e.repeat && document.activeElement !== document.getElementById('chatInput')) doAction();
  });
  window.addEventListener('mp-socket', (ev) => {
    socket = ev.detail;
    socket.on('duelWaiting', () => {
      if (!active) return;
      panel.style.display = 'block';
      document.getElementById('duelRole').textContent = '⌛ BUSCANDO RIVAL';
      document.getElementById('duelScore').textContent = '';
      say('Esperando a otro jugador...');
    });
    socket.on('duelStart', (data) => {
      if (!active) return;
      panel.style.display = 'block'; action.style.display = 'block'; setRole(data);
    });
    socket.on('duelPositions', (p) => {
      const other = window.mpOthers && window.mpOthers[p.id];
      if (!other) return;
      other.tx = p.x; other.ty = p.y; other.tz = p.z; other.tr = p.ry;
      other.av.position.set(p.x, p.y, p.z);
      other.av.rotation.y = p.ry;
    });
    socket.on('duelRound', (data) => {
      if (!active) return;
      document.getElementById('duelScore').textContent = scoreText(data.scores);
      say(data.winner === socket.id ? '🏆 ¡Ganaste la ronda!' : 'El rival ganó esta ronda');
      action.style.display = 'none';
      setTimeout(() => { if (active && role) action.style.display = 'block'; }, 2900);
    });
    socket.on('duelFinished', (data) => {
      if (!active) return;
      action.style.display = 'none';
      document.getElementById('duelRole').textContent = data.winner === socket.id ? '🏆 ¡VICTORIA!' : 'FIN DE PARTIDA';
      document.getElementById('duelScore').textContent = scoreText(data.scores);
      say(data.winner === socket.id ? '¡Ganaste el duelo! Vuelve al lobby para otra partida.' : 'El rival ganó. ¡Inténtalo de nuevo!');
    });
    socket.on('duelOpponentLeft', () => {
      if (!active) return;
      role = null; action.style.display = 'none';
      document.getElementById('duelRole').textContent = '⌛ RIVAL DESCONECTADO';
      say('Esperando a un nuevo rival...');
    });
  });
  const oldLoad = window.loadGameMap;
  window.loadGameMap = function (id) {
    if (active) leaveMode();
    oldLoad(id);
    if (id !== ID) return;
    active = true; role = null;
    buildArena();
    panel.style.display = 'block'; action.style.display = 'none';
    document.getElementById('duelRole').textContent = '⌛ DUELO 1 VS 1';
    document.getElementById('duelScore').textContent = '';
    say('Buscando rival...');
    document.getElementById('hudQuest').textContent = '🎯 Gana 3 rondas';
  };
  function leaveMode() {
    active = false; role = null; panel.style.display = 'none'; action.style.display = 'none';
  }
  document.getElementById('leaveGameBtn').addEventListener('click', leaveMode);
  const total = GAMES_CATALOG.length;
  document.getElementById('navHome').textContent = 'Experiencias (' + total + ')';
  document.getElementById('gameSearch').placeholder = 'Buscar entre ' + total + ' experiencias...';
  const pill = document.createElement('button');
  pill.className = 'pill'; pill.dataset.cat = 'PELEA'; pill.textContent = 'Duelos';
  pill.onclick = () => {
    document.querySelectorAll('#categoryPills .pill').forEach((x) => x.classList.remove('active'));
    pill.classList.add('active'); selectedCategory = 'PELEA';
    renderGamesList(document.getElementById('gameSearch').value, selectedCategory);
  };
  document.getElementById('categoryPills').appendChild(pill);
})();