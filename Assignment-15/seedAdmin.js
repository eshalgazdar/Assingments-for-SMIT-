require("dotenv").config();

const mongoose = require("mongoose");

const bcrypt = require("bcrypt");

const Student = require("./models/Student");

async function createAdmin() {

    try {

        const required = [
            "MONGODB_URI",
            "ADMIN_NAME",
            "ADMIN_EMAIL",
            "ADMIN_PASSWORD",
            "ADMIN_COURSE"
        ];

        const missing = required.filter(
            (key) => !process.env[key]
        );

        if (missing.length) {

            throw new Error(
                `Missing .env values: ${missing.join(", ")}`
            );
        }

        await mongoose.connect(process.env.MONGODB_URI);

        const email = process.env.ADMIN_EMAIL.toLowerCase().trim();

        const existing = await Student.findOne({ email });

        if (existing) {

            console.log(
                "An account with this admin email already exists."
            );

            return;
        }

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            10
        );

        await Student.create({

            name: process.env.ADMIN_NAME,

            email: email,

            password: hashedPassword,

            course: process.env.ADMIN_COURSE,

            profileImage:
                "https://res.cloudinary.com/demo/image/upload/sample.jpg",

            role: "admin"
        });

        console.log("Admin account created successfully.");

    } catch (error) {

        console.error(
            "Could not create admin:",
            error.message
        );

        process.exitCode = 1;

    } finally {

        await mongoose.disconnect();
    }
}

createAdmin();