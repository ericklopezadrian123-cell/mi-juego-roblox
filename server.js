const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(express.static(path.join(__dirname, 'public')));

const players = {};
const lastChat = {}; // para frenar el spam del chat

// ---------- Ayudas de validación ----------
function isNum(n) {
  return typeof n === 'number' && Number.isFinite(n);
}

function cleanName(name) {
  if (typeof name !== 'string') return 'Jugador';
  const limpio = name.replace(/[<>&"'`]/g, '').trim().slice(0, 16);
  return limpio || 'Jugador';
}

function cleanColor(color) {
  return typeof color === 'string' && /^#[0-9a-fA-F]{6}$/.test(color)
    ? color
    : '#00a2ff';
}

// ---------- Conexiones ----------
io.on('connection', (socket) => {
  console.log('Jugador conectado:', socket.id);

  socket.on('joinGame', (profile) => {
    if (players[socket.id]) return;
    if (!profile || typeof profile !== 'object') profile = {};

    players[socket.id] = {
      id: socket.id,
      name: cleanName(profile.name),
      color: cleanColor(profile.color),
      x: 0,
      y: 2,
      z: 0,
      ry: 0
    };

    socket.emit('currentPlayers', players);
    socket.broadcast.emit('newPlayer', players[socket.id]);
  });

  socket.on('playerMovement', (data) => {
    const p = players[socket.id];
    if (!p || !data || typeof data !== 'object') return;
    if (!isNum(data.x) || !isNum(data.y) || !isNum(data.z) || !isNum(data.ry)) return;

    p.x = data.x;
    p.y = data.y;
    p.z = data.z;
    p.ry = data.ry;

    socket.broadcast.emit('playerMoved', p);
  });

  socket.on('chatMessage', (text) => {
    const p = players[socket.id];
    if (!p || typeof text !== 'string') return;

    const msg = text.trim().slice(0, 200);
    if (!msg) return;

    // máximo 1 mensaje cada 500 ms por jugador
    const ahora = Date.now();
    if (lastChat[socket.id] && ahora - lastChat[socket.id] < 500) return;
    lastChat[socket.id] = ahora;

    io.emit('chatMessage', {
      name: p.name,
      color: p.color,
      text: msg
    });
  });

  socket.on('disconnect', () => {
    console.log('Jugador desconectado:', socket.id);

    delete players[socket.id];
    delete lastChat[socket.id];

    io.emit('playerDisconnected', socket.id);
  });
});

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`Servidor multijugador corriendo en el puerto ${PORT}`);
});
