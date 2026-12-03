const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

// rooms[code] = { creatorSocketId, guestSocketId?, type }
const rooms = {};

function generateCode() {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

io.on('connection', (socket) => {
  console.log('connected:', socket.id);

  socket.on('create-room', (payload = {}) => {
    const type = payload.type === 'call' ? 'call' : 'chat';

    // Clean up any previous rooms this socket owned
    for (const [code, room] of Object.entries(rooms)) {
      if (room.creatorSocketId === socket.id) delete rooms[code];
    }

    let code;
    do { code = generateCode(); } while (rooms[code]);

    rooms[code] = { creatorSocketId: socket.id, type };
    socket.join(code);
    socket.roomCode = code;

    socket.emit('room-created', { code, type });
    console.log(`Room created: ${code} by ${socket.id} [${type}]`);
  });

  socket.on('join-room', ({ code, type } = {}) => {
    code = String(code || '');
    const room = /^\d{4}$/.test(code) ? rooms[code] : null;
    const wantType = type === 'call' ? 'call' : 'chat';

    if (!room) {
      socket.emit('error-message', { message: `Комната с кодом ${code} не найдена. Проверьте код и попробуйте снова.` });
      return;
    }

    if (room.type !== wantType) {
      socket.emit('error-message', {
        message: room.type === 'call'
          ? `Код ${code} создан для голосового звонка. Войдите через "Голосовой звонок".`
          : `Код ${code} создан для текстового чата. Войдите через "Войти по коду".`,
      });
      return;
    }

    if (room.guestSocketId) {
      socket.emit('error-message', { message: `В комнате ${code} уже есть собеседник.` });
      return;
    }

    socket.join(code);
    socket.roomCode = code;
    socket.isGuest = true;
    room.guestSocketId = socket.id;

    io.to(room.creatorSocketId).emit('user-joined', { guestId: socket.id, type: room.type });
    console.log(`Guest ${socket.id} joined room ${code} [${room.type}]`);
  });

  socket.on('signal', ({ to, data } = {}) => {
    // пересылаем сигналы только внутри одной комнаты
    const target = io.sockets.sockets.get(to);
    if (!target || !socket.roomCode || target.roomCode !== socket.roomCode) return;
    target.emit('signal', { from: socket.id, data });
  });

  socket.on('disconnect', () => {
    console.log('disconnected:', socket.id);
    const code = socket.roomCode;
    if (code && rooms[code]) {
      socket.to(code).emit('peer-disconnected');
      delete rooms[code];
      console.log(`Room ${code} deleted`);
    }
  });
});

app.get('/', (req, res) => res.send('mess1d signaling server is running.'));
app.get('/health', (req, res) => {
  res.set('Access-Control-Allow-Origin', '*');
  res.json({ ok: true, rooms: Object.keys(rooms).length });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
