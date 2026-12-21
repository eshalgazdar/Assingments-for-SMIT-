const socket = io();

const messages = document.getElementById("messages");

const status = document.getElementById("status");

let currentUser = null;


// Display messages
function displayMessage(data) {

    const div = document.createElement("div");

    div.className = "chat-message";

    const name = document.createElement("strong");

    name.textContent = data.username + ": ";

    const message = document.createElement("span");

    message.textContent = data.message;

    const time = document.createElement("div");

    time.className = "chat-time";

    const date = new Date(data.created_at);

    time.textContent = date.toLocaleString();

    div.appendChild(name);

    div.appendChild(message);

    div.appendChild(time);

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;
}


// Display notifications
function displayNotification(message) {

    const p = document.createElement("p");

    p.className = "notification";

    p.textContent = message;

    messages.appendChild(p);

    messages.scrollTop = messages.scrollHeight;
}


// Join Room
function joinRoom() {

    const username = document
        .getElementById("username")
        .value.trim();

    const room = document
        .getElementById("room")
        .value;

    if (!username) {

        alert("Please enter your username.");

        return;
    }

    currentUser = {
        username,
        room
    };

    if (!socket.connected) {

        status.textContent = "Connecting...";

        return;
    }

    socket.emit("joinRoom", currentUser);
}


// Connection
socket.on("connect", () => {

    status.textContent = "Connected";

    if (currentUser) {

        socket.emit("joinRoom", currentUser);
    }

});


socket.on("disconnect", () => {

    status.textContent = "Disconnected";

});


// Room joined
socket.on("joined", (room) => {

    messages.replaceChildren();

    status.textContent = "Joined: " + room;

});


// Previous chat history
socket.on("chatHistory", (history) => {

    messages.replaceChildren();

    history.forEach((data) => {

        displayMessage(data);

    });

});


// Send message
document.getElementById("chatForm")
    .addEventListener("submit", (event) => {

        event.preventDefault();

        const input = document.getElementById("message");

        const message = input.value.trim();

        if (!currentUser || !socket.connected) {

            alert("Please join a room first.");

            return;
        }

        if (message) {

            socket.emit("chatMessage", message);

            input.value = "";
        }

    });


// Receive new messages
socket.on("chatMessage", (data) => {

    displayMessage(data);

});


// Receive notifications
socket.on("notification", (message) => {

    displayNotification(message);

});


// Update online users
socket.on("onlineUsers", (users) => {

    const list = document.getElementById("users");

    list.replaceChildren();

    users.forEach((user) => {

        const li = document.createElement("li");

        li.textContent =
            `🟢 ${user.username} (${user.room})`;

        list.appendChild(li);

    });

});


// Display server errors
socket.on("chatError", (message) => {

    alert(message);

});