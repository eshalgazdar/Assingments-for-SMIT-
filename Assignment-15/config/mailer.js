const nodemailer = require("nodemailer");

async function sendWelcomeEmail(student) {

    const transporter = nodemailer.createTransport({

        host: process.env.SMTP_HOST,

        port: Number(process.env.SMTP_PORT || 587),

        secure: process.env.SMTP_SECURE === "true",

        auth: {

            user: process.env.SMTP_USER,

            pass: process.env.SMTP_PASS

        }
    });

    return transporter.sendMail({

        from: process.env.EMAIL_FROM || process.env.SMTP_USER,

        to: student.email,

        subject: "Welcome to Student Portal",

        text:
            `Hello ${student.name},\n\n` +

            `Welcome to Student Portal. Your account has been created successfully.\n` +

            `Course: ${student.course}\n\n` +

            `Thank you for joining us.\n` +

            `Student Portal Team`
    });
}

module.exports = sendWelcomeEmail;