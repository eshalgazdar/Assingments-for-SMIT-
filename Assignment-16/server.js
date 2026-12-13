require("dotenv").config();
console.log("APP BASE URL:", process.env.APP_BASE_URL);

const express = require("express");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.status(200).json({
        message: "Assignment 16 Secure Account Recovery API is running"
    });
});

app.use("/api/auth", authRoutes);

// Handle Multer upload errors and other errors.
app.use((error, req, res, next) => {
    if (error.code === "LIMIT_FILE_SIZE") {
        return res.status(413).json({
            message: "Image size must not exceed 2 MB"
        });
    }

    if (error.name === "MulterError") {
        return res.status(400).json({ message: error.message });
    }

    const status = error.statusCode || 500;
    return res.status(status).json({
        message: error.statusCode ? error.message : "Internal server error"
    });
});

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    await connectDB();

    app.listen(PORT, () => {
        console.log(`Server running at http://localhost:${PORT}`);
    });
};

startServer();
