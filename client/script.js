const socket = io("http://localhost:3000");

const roomIdElement = document.querySelector("#roomid");
const playersList = document.querySelector("#players-list");

const messageOutput = document.querySelector("#output");

const roomInput = document.querySelector("#room-input");
const nameInput = document.querySelector("#name-input");
const joinRoomButton = document.querySelector("#join-room-button");
const leaveRoomButton = document.querySelector("#leave-room-button");

let currentRoom = "";

socket.on("connect", () => {
    console.log("Connected:", socket.id);

    if (currentRoom === "") {
        roomIdElement.innerHTML = "None";
    } else {
        roomIdElement.innerHTML = currentRoom;
    }
    displayMessage(`Connected with ID: ${socket.id}`);
});

socket.on("receive-message", (sender, message) => {
    displayMessage(`${sender}: ${message}`);
});

socket.on("room-members-updated", ({ roomId, members }) => {
    playersList.innerHTML = "";

    members.forEach((member) => {
        const li = document.createElement("li");

        li.textContent = member.isCreator ? `${member.id} (Dealer)` : member.id;

        playersList.appendChild(li);
    });
});

function createRoom() {
    const name = nameInput.value.trim();

    if (name === "") {
        displayMessage("Enter name!");
        return;
    }

    socket.emit("create-room", name, (response) => {
        if (!response.success) {
            displayMessage(response.Message);
            return;
        }

        currentRoom = response.roomId;
        roomIdElement.innerHTML = currentRoom;

        playersList.innerHTML += `<li>${response.creatorId} (Dealer)</li>`;

        displayMessage(`Created and joined room ${currentRoom}`);

        roomInput.value = currentRoom;
        joinRoomButton.style.display = "none";
        leaveRoomButton.style.display = "block";
        roomInput.disabled = true;
    });
}

function joinRoom(roomId = null) {
    const room = roomId?.trim().toUpperCase() || roomInput.value.trim().toUpperCase();

    if (!room) return;

    socket.emit("join-room", room, (response) => {
        displayMessage(response.message);

        if (response.success) {
            currentRoom = response.roomId;
            document.querySelector("#roomid").textContent = currentRoom;
            playersList.innerHTML += `<li>${socket.id} (Dealer)</li>`;

            joinRoomButton.style.display = "none";
            leaveRoomButton.style.display = "block";
            roomInput.disabled = true;
        }
    });
}

function placeBet(bet) {
    if (!currentRoom) {
        displayMessage("Join or create a room first");
        return;
    }

    message = `placing bet: ${bet}`;

    socket.emit("send-message", message, currentRoom);
}

function displayMessage(message) {
    messageOutput.innerHTML += `<p>${message}</p>`;
}
