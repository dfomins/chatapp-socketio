const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const port = 3000;

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: ["http://localhost:8080"],
    },
});

io.on("connection", (socket) => {
    console.log("User connected: ", socket.id);

    socket.on("send-message", (message, room) => {
        io.to(room).emit("receive-message", socket.id, message);
    });

    socket.on("join-room", (room, callbackMessage) => {
        console.log(`User ${socket.id} joined room ${room}`);
        socket.join(room);
        callbackMessage(`Joined ${room}`);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

server.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});
