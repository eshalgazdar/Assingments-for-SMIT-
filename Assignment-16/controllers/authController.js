
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const User = require("../models/user");
const cloudinary = require("../config/cloudinary");
const { sendEmail } = require("../config/mailer");

// Generate random token
const generateToken = () => {
    return crypto.randomBytes(32).toString("hex");
};

// Hash token
const hashToken = (token) => {
    return crypto
        .createHash("sha256")
        .update(token)
        .digest("hex");
};

// Upload profile picture to Cloudinary
const uploadImage = (buffer) => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder: "assignment16-profiles" },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result.secure_url);
                }
            }
        );

        stream.end(buffer);
    });
};

// REGISTER USER
const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password || !req.file) {
            return res.status(400).json({
                message: "Name, email, password and profile picture are required"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const userEmail = email.toLowerCase().trim();

        const existingUser = await User.findOne({
            email: userEmail
        });

        if (existingUser) {
            return res.status(409).json({
                message: "Email already registered"
            });
        }

        const profilePicture = await uploadImage(req.file.buffer);

        const hashedPassword = await bcrypt.hash(password, 12);

        const verificationToken = generateToken();

        const user = await User.create({
            name,
            email: userEmail,
            password: hashedPassword,
            profilePicture,
            isVerified: false,
            verificationTokenHash: hashToken(verificationToken),
            verificationTokenExpiry: Date.now() + 15 * 60 * 1000
        });

       const verificationLink =
    `${process.env.APP_BASE_URL}/api/auth/verify/${verificationToken}`;

        await sendEmail({
            to: userEmail,
            subject: "Verify Your Email",
            html: `
                <h2>Email Verification</h2>
                <p>Hello ${name},</p>
                <p>Please click the link below to verify your account:</p>
                <a href="${verificationLink}">Verify Email</a>
                <p>This link expires in 15 minutes.</p>
            `
        });

        return res.status(201).json({
            message: "Registration successful. Check your email to verify your account.",
            userId: user._id
        });

    } catch (error) {
        console.error("Registration error:", error);

        return res.status(500).json({
            message: "Registration failed",
            error: error.message
        });
    }
};

// VERIFY EMAIL
const verifyEmail = async (req, res) => {
    try {
        const tokenHash = hashToken(req.params.token);

        const user = await User.findOne({
            verificationTokenHash: tokenHash,
            verificationTokenExpiry: { $gt: Date.now() },
            isVerified: false
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired verification link"
            });
        }

        user.isVerified = true;
        user.verificationTokenHash = undefined;
        user.verificationTokenExpiry = undefined;

        await user.save();

        return res.status(200).json({
            message: "Email verified successfully"
        });

    } catch (error) {
        console.error("Verification error:", error);

        return res.status(500).json({
            message: "Email verification failed"
        });
    }
};

// LOGIN USER
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!user) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        if (!user.isVerified) {
            return res.status(403).json({
                message: "Please verify your email first"
            });
        }

        const passwordMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!passwordMatch) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        return res.status(200).json({
            message: "Login successful",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                profilePicture: user.profilePicture,
                isVerified: user.isVerified
            }
        });

    } catch (error) {
        console.error("Login error:", error);

        return res.status(500).json({
            message: "Login failed"
        });
    }
};

// FORGOT PASSWORD
const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                message: "Email is required"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (user) {
            const resetToken = generateToken();

            user.resetTokenHash = hashToken(resetToken);
            user.resetTokenExpiry = Date.now() + 15 * 60 * 1000;

            await user.save();

            const resetLink =
                `${process.env.APP_BASE_URL}/api/auth/reset-password/${resetToken}`;

            await sendEmail({
                to: user.email,
                subject: "Password Reset",
                html: `
                    <h2>Password Reset</h2>
                    <p>Click the link below to reset your password:</p>
                    <a href="${resetLink}">Reset Password</a>
                    <p>This link expires in 15 minutes.</p>
                `
            });
        }

        return res.status(200).json({
            message: "If the account exists, a password reset email has been sent."
        });

    } catch (error) {
        console.error("Forgot password error:", error);

        return res.status(500).json({
            message: "Password reset request failed"
        });
    }
};

// RESET PASSWORD
const resetPassword = async (req, res) => {
    try {
        const { newPassword } = req.body;
        const tokenHash = hashToken(req.params.token);

        if (!newPassword) {
            return res.status(400).json({
                message: "New password is required"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                message: "Password must contain at least 8 characters"
            });
        }

        const user = await User.findOne({
            resetTokenHash: tokenHash,
            resetTokenExpiry: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({
                message: "Invalid or expired reset link"
            });
        }

        user.password = await bcrypt.hash(newPassword, 12);

        user.resetTokenHash = undefined;
        user.resetTokenExpiry = undefined;

        await user.save();

        return res.status(200).json({
            message: "Password reset successfully"
        });

    } catch (error) {
        console.error("Reset password error:", error);

        return res.status(500).json({
            message: "Password reset failed"
        });
    }
};

// EXPORT FUNCTIONS
module.exports = {
    register,
    verifyEmail,
    login,
    forgotPassword,
    resetPassword
};
