const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const Student = require("../models/Student");

const {
    uploadToCloudinary
} = require("../config/cloudinary");

const sendWelcomeEmail = require("../config/mailer");


// STUDENT REGISTRATION

async function registerStudent(req, res, next) {

    try {

        const {
            name,
            email,
            password,
            course
        } = req.body;

        if (!req.file) {

            return res.status(400).json({
                message: "A profile picture is required."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const existingStudent = await Student.findOne({
            email: normalizedEmail
        });

        if (existingStudent) {

            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        // Hash password

        const hashedPassword = await bcrypt.hash(
            password,
            10
        );

        // Upload profile picture

        const uploadedImage = await uploadToCloudinary(
            req.file.buffer
        );

        // Create student

        const student = await Student.create({

            name,

            email: normalizedEmail,

            password: hashedPassword,

            course,

            profileImage: uploadedImage.secure_url,

            role: "student"
        });

        // Send welcome email

        let emailSent = true;

        try {

            await sendWelcomeEmail(student);

        } catch (emailError) {

            emailSent = false;

            console.error(
                "Welcome email could not be sent:",
                emailError.message
            );
        }

        res.status(201).json({

            message: "Student registered successfully.",

            emailSent,

            student: {

                id: student._id,

                name: student.name,

                email: student.email,

                course: student.course,

                profileImage: student.profileImage,

                role: student.role
            }
        });

    } catch (error) {

        if (error.code === 11000) {

            return res.status(409).json({
                message: "Email is already registered."
            });
        }

        next(error);
    }
}


// STUDENT LOGIN

async function loginStudent(req, res, next) {

    try {

        const {
            email,
            password
        } = req.body;

        const student = await Student.findOne({

            email: email.toLowerCase().trim()

        }).select("+password");

        if (!student) {

            return res.status(401).json({

                message: "Incorrect email or password."
            });
        }

        // Compare entered password with hashed password

        const passwordMatches = await bcrypt.compare(
            password,
            student.password
        );

        if (!passwordMatches) {

            return res.status(401).json({

                message: "Incorrect email or password."
            });
        }

        // Generate JWT token

        const token = jwt.sign(

            {
                id: student._id,
                role: student.role
            },

            process.env.JWT_SECRET,

            {
                expiresIn: process.env.JWT_EXPIRES_IN || "15m"
            }
        );

        res.status(200).json({

            message: "Login successful.",

            token,

            expiresIn: "15m",

            student: {

                id: student._id,

                name: student.name,

                email: student.email,

                course: student.course,

                profileImage: student.profileImage,

                role: student.role
            }
        });

    } catch (error) {

        next(error);
    }
}

module.exports = {
    registerStudent,
    loginStudent
};