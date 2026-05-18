const socket = io("http://localhost:3000");

const messageInput = document.querySelector("#message");
const messageOutput = document.querySelector("#output");
const roomInput = document.querySelector("#room");

let currentRoom = "";

socket.on("connect", () => {
    console.log("Connected:", socket.id);
    displayMessage(`Connected with ID: ${socket.id}`);
});

socket.on("receive-message", (sender, message) => {
    displayMessage(`${sender}: ${message}`);
});

messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        sendMessage();
    }
});

function joinRoom() {
    currentRoom = roomInput.value.trim();
    if (currentRoom === "") return;

    socket.emit("join-room", currentRoom, (callbackMessage) => {
        displayMessage(callbackMessage);
    });
}

function sendMessage() {
    const message = messageInput.value;
    if (message.trim() === "") return;
    if (currentRoom === "") {
        displayMessage("Join a room first");
        return;
    }

    messageInput.value = "";

    // displayMessage(message);
    socket.emit("send-message", message, currentRoom);
}

function displayMessage(message) {
    messageOutput.innerHTML += `<p>${message}</p>`;
}
