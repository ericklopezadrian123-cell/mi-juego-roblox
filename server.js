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

// ---------- Salas ----------
const MAX_POR_SALA = 20; // cambia este número cuando quieras
const rooms = {};        // { 'sala-1': { players: {} }, ... }
let contadorSalas = 0;
const lastChat = {};

function buscarSala() {
  for (const id in rooms) {
    if (Object.keys(rooms[id].players).length < MAX_POR_SALA) return id;
  }

  contadorSalas++;
  const nuevaId = 'sala-' + contadorSalas;
  rooms[nuevaId] = { players: {} };
  console.log('Sala creada:', nuevaId);
  return nuevaId;
}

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
    if (socket.data.room) return; // ya entró
    if (!profile || typeof profile !== 'object') profile = {};

    const roomId = buscarSala();
    socket.data.room = roomId;
    socket.join(roomId);

    const jugador = {
      id: socket.id,
      name: cleanName(profile.name),
      color: cleanColor(profile.color),
      x: 0,
      y: 2,
      z: 0,
      ry: 0
    };

    rooms[roomId].players[socket.id] = jugador;

    // Solo ve a los de su sala
    socket.emit('currentPlayers', rooms[roomId].players);
    socket.to(roomId).emit('newPlayer', jugador);
    console.log(jugador.name, 'entró a', roomId);
  });

  socket.on('playerMovement', (data) => {
    const roomId = socket.data.room;
    if (!roomId || !data || typeof data !== 'object') return;

    const p = rooms[roomId] && rooms[roomId].players[socket.id];
    if (!p) return;

    if (!isNum(data.x) || !isNum(data.y) || !isNum(data.z) || !isNum(data.ry)) return;

    p.x = data.x;
    p.y = data.y;
    p.z = data.z;
    p.ry = data.ry;

    socket.to(roomId).emit('playerMoved', p);
  });

  socket.on('chatMessage', (text) => {
    const roomId = socket.data.room;
    const p = roomId && rooms[roomId] && rooms[roomId].players[socket.id];

    if (!p || typeof text !== 'string') return;

    const msg = text.trim().slice(0, 200);
    if (!msg) return;

    const ahora = Date.now();
    if (lastChat[socket.id] && ahora - lastChat[socket.id] < 500) return;
    lastChat[socket.id] = ahora;

    io.to(roomId).emit('chatMessage', {
      name: p.name,
      color: p.color,
      text: msg
    });
  });

  socket.on('disconnect', () => {
    console.log('Jugador desconectado:', socket.id);

    const roomId = socket.data.room;

    if (roomId && rooms[roomId]) {
      delete rooms[roomId].players[socket.id];

      io.to(roomId).emit('playerDisconnected', socket.id);

      // borra la sala si quedó vacía
      if (Object.keys(rooms[roomId].players).length === 0) {
        delete rooms[roomId];
        console.log('Sala borrada:', roomId);
      }
    }

    delete lastChat[socket.id];
  });
});

const PORT = process.env.PORT || 4000;

server.listen(PORT, () => {
  console.log(`Servidor multijugador corriendo en el puerto ${PORT}`);
});
