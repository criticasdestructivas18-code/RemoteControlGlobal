const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: true }, maxHttpBufferSize: 1e6 });

app.use(express.static(path.join(__dirname, "public")));
app.get("/health", (_req, res) => res.json({ ok: true }));

const rooms = new Map();

io.on("connection", socket => {
  socket.on("join", ({ room, role }) => {
    if (typeof room !== "string" || !/^[A-Z0-9]{8}$/.test(room)) return;
    if (!["viewer", "sharer"].includes(role)) return;

    let state = rooms.get(room);
    if (!state) {
      state = { viewer: null, sharer: null };
      rooms.set(room, state);
    }
    if (state[role] && state[role] !== socket.id) {
      socket.emit("notice", "Ya existe una persona con ese rol en esta sala.");
      return;
    }
    state[role] = socket.id;
    socket.data.room = room;
    socket.data.role = role;
    socket.join(room);
    socket.emit("joined", { room, role });

    const otherRole = role === "viewer" ? "sharer" : "viewer";
    if (state[otherRole]) {
      io.to(state[otherRole]).emit("peer-ready");
      socket.emit("peer-ready");
    }
  });

  for (const event of ["offer", "answer", "ice"]) {
    socket.on(event, data => {
      const room = socket.data.room;
      if (!room) return;
      const state = rooms.get(room);
      const targetRole = socket.data.role === "viewer" ? "sharer" : "viewer";
      const target = state && state[targetRole];
      if (target) io.to(target).emit(event, data);
    });
  }

  socket.on("disconnect", () => {
    const room = socket.data.room;
    if (!room) return;
    const state = rooms.get(room);
    if (!state) return;
    if (state[socket.data.role] === socket.id) state[socket.data.role] = null;
    socket.to(room).emit("peer-left");
    if (!state.viewer && !state.sharer) rooms.delete(room);
  });
});

const port = process.env.PORT || 3000;
server.listen(port, "0.0.0.0", () => console.log(`Server listening on ${port}`));
