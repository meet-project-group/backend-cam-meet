import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());

const server = http.createServer(app);

// Socket.io para señalización WebRTC
const io = new Server(server, {
  cors: { origin: "*" }
});

io.on("connection", (socket) => {
  console.log("🎥 Video socket connected:", socket.id);

  // Un usuario entra a la sala de videollamada
  socket.on("join-video-room", ({ roomId, peerId }) => {
    socket.join(roomId);
    console.log(`📌 User ${peerId} joined video room ${roomId}`);

    // Avisar a los demás que alguien se conectó
    socket.to(roomId).emit("user-connected", { peerId });

    // Manejar desconexión
    socket.on("disconnect", () => {
      console.log(`❌ User ${peerId} left video room ${roomId}`);
      socket.to(roomId).emit("user-disconnected", peerId);
    });
  });
});

// Puerto dinámico o local
const PORT = process.env.PORT || 3005;

server.listen(PORT, () => {
  console.log(`🚀 Video Socket Server running on port ${PORT}`);
});
