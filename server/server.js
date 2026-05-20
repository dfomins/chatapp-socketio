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

const rooms = new Map();

function generateRoomId(length = 5) {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    let roomId = "";

    for (let i = 0; i < length; i++) {
        roomId += chars.charAt(Math.floor(Math.random() * chars.length));
    }

    return roomId;
}

function createUniqueRoomId() {
    let roomId;

    do {
        roomId = generateRoomId();
    } while (rooms.has(roomId));

    return roomId;
}

function getRoomMembers(roomId) {
    const roomData = rooms.get(roomId);

    if (!roomData) return [];

    return Array.from(roomData.members).map((socketId) => ({
        id: socketId,
        isCreator: socketId === roomData.creatorId,
    }));
}

function emitRoomMembers(roomId) {
    io.to(roomId).emit("room-members-updated", {
        roomId,
        members: getRoomMembers(roomId),
    });
}

io.on("connection", (socket) => {
    console.log("User connected: ", socket.id);

    socket.on("send-message", (message, room) => {
        console.log(`User ${socket.id} sends message`);
        console.log(room);
        if (room === "") {
            io.emit("receive-message", socket.id, message);
        } else {
            io.to(room).emit("receive-message", socket.id, message);
        }
    });

    socket.on("create-room", (name, callback) => {
        const roomId = createUniqueRoomId();

        rooms.set(roomId, {
            creatorId: socket.id,
            members: new Map([[socket.id, name]]),
        });

        socket.join(roomId);

        console.log(`User ${socket.id}, ${name} created room: ${roomId}`);

        callback({
            success: true,
            roomId,
            creatorId: socket.id,
        });

        emitRoomMembers(roomId);
    });

    socket.on("join-room", (room, name, callback) => {
        roomId = room?.trim().toUpperCase();

        const roomData = rooms.get(roomId);

        if (!roomData) {
            callback({
                success: false,
                message: `Room ${roomId} does not exist`,
            });
            return;
        }

        socket.join(roomId);

        roomData.members.add(socket.id);

        console.log(`User ${socket.id} joined room ${roomId}`);

        callback({
            success: true,
            message: `Joined ${roomId}`,
            roomId: roomId,
            creatorId: roomData.creatorId,
        });

        emitRoomMembers(roomId);
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);

        for (const [roomId, roomData] of rooms.entries()) {
            if (!roomData.members.has(socket.id)) continue;

            roomData.members.delete(socket.id);

            if (roomData.members.size === 0) {
                rooms.delete(roomId);
                continue;
            }

            if (roomData.creatorId === socket.id) {
                roomData.creatorId = Array.from(roomData.members)[0];
            }

            emitRoomMembers(roomId);
        }
    });
});

server.listen(port, () => {
    console.log(`Server is listening on port ${port}`);
});
