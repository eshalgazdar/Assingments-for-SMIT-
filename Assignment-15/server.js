require("dotenv").config();

const express = require("express");

const helmet = require("helmet");

const cors = require("cors");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");

const studentRoutes = require("./routes/studentRoutes");

const adminRoutes = require("./routes/adminRoutes");

const app = express();


// SECURITY MIDDLEWARE

app.use(helmet());

app.use(cors({

    origin: (origin, callback) => {

        if (!origin || origin === "http://localhost:3000") {

            return callback(null, true);
        }

        return callback(new Error("Not allowed by CORS"));
    },

    credentials: true
}));

app.use(express.json());


// HOME ROUTE

app.get("/", (req, res) => {

    res.status(200).json({

        message: "Student Portal API is running."
    });
});


// API ROUTES

app.use("/api/auth", authRoutes);

app.use("/api/student", studentRoutes);

app.use("/api/admin", adminRoutes);


// ERROR HANDLING

app.use((err, req, res, next) => {

    if (
        err.name === "MulterError" &&
        err.code === "LIMIT_FILE_SIZE"
    ) {

        return res.status(413).json({

            message: "Image must not be larger than 2 MB."
        });
    }

    if (
        err.message === "Only JPG, JPEG and PNG images are allowed."
    ) {

        return res.status(400).json({

            message: err.message
        });
    }

    if (err.message === "Not allowed by CORS") {

        return res.status(403).json({

            message: err.message
        });
    }

    console.error(err);

    res.status(err.statusCode || 500).json({

        message: err.statusCode
            ? err.message
            : "Internal server error."
    });
});


// START SERVER

const PORT = process.env.PORT || 5000;

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.log("Database connection failed:", error.message);
    });
