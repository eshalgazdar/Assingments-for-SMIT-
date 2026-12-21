
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mysql = require("mysql2/promise");
const path = require("path");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve frontend files
app.use(express.static(path.join(__dirname, "public")));

// MySQL database connection
const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT || 3306),
    waitForConnections: true,
    connectionLimit: 10
});

// Store connected users
const users = new Map();

// Update online users in a specific room
function updateUsers(room) {
    const onlineUsers = [...users.values()]
        .filter(user => user.room === room);

    io.to(room).emit("onlineUsers", onlineUsers);
}

// Socket.IO connection
io.on("connection", (socket) => {

    console.log("Connected:", socket.id);

    // Join chat room
    socket.on("joinRoom", async (data) => {

        try {
            if (!data || typeof data.username !== "string") {
                return;
            }

            const username = data.username.trim().slice(0, 50);
            const room = data.room;

            if (!username) {
                return;
            }

            if (!["Class A", "Class B"].includes(room)) {
                return;
            }

            // Leave previous room if already joined
            const oldUser = users.get(socket.id);

            if (oldUser) {

                socket.leave(oldUser.room);

                socket.to(oldUser.room).emit(
                    "notification",
                    `${oldUser.username} left the room`
                );

                updateUsers(oldUser.room);
            }

            // Join selected room
            socket.join(room);

            users.set(socket.id, {
                username,
                room
            });

            // Retrieve previous messages from database
            const [history] = await db.execute(
                `SELECT username, message, room, created_at
                 FROM messages
                 WHERE room = ?
                 ORDER BY created_at DESC, id DESC
                 LIMIT 100`,
                [room]
            );

            // Display history in chronological order
            socket.emit("joined", room);

            socket.emit("chatHistory", history.reverse());

            // Notify other users in the room
            socket.to(room).emit(
                "notification",
                `${username} joined ${room}`
            );

            // Update online users
            updateUsers(room);

        } catch (error) {

            console.error("Room error:", error);

            socket.emit(
                "chatError",
                "Unable to join room."
            );
        }
    });


    // Receive and save chat messages
    socket.on("chatMessage", async (message) => {

        try {

            const user = users.get(socket.id);

            if (!user || typeof message !== "string") {
                return;
            }

            message = message.trim().slice(0, 500);

            if (!message) {
                return;
            }

            // Store message in MySQL
            const [result] = await db.execute(
                `INSERT INTO messages
                (username, message, room)
                VALUES (?, ?, ?)`,
                [user.username, message, user.room]
            );

            // Broadcast saved message to the room
            io.to(user.room).emit("chatMessage", {
                id: result.insertId,
                username: user.username,
                message: message,
                room: user.room,
                created_at: new Date().toISOString()
            });

        } catch (error) {

            console.error("Message error:", error);

            socket.emit(
                "chatError",
                "Message could not be saved."
            );
        }
    });


    // Disconnect user
    socket.on("disconnect", () => {

        const user = users.get(socket.id);

        if (user) {

            users.delete(socket.id);

            // Notify remaining room members
            socket.to(user.room).emit(
                "notification",
                `${user.username} went offline`
            );

            // Update online users
            updateUsers(user.room);
        }

        console.log("Disconnected:", socket.id);
    });

});


// Start server after database connection
async function startServer() {

    try {

        await db.query("SELECT 1");

        console.log("MySQL connected successfully!");

        const PORT = process.env.PORT || 3000;

        server.listen(PORT, () => {

            console.log(
                `Server running at http://localhost:${PORT}`
            );

        });

    } catch (error) {

        console.error(
            "Database connection failed:",
            error.message
        );

        process.exit(1);
    }
}

startServer();
