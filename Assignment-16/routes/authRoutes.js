const express = require("express");

const router = express.Router();

const upload = require("../middleware/uploadMiddleware");

const {
    register,
    verifyEmail,
    login,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");


// Registration
router.post(
    "/register",
    upload.single("profilePicture"),
    register
);


// Email verification
router.get(
    "/verify/:token",
    verifyEmail
);


// Login
router.post(
    "/login",
    login
);


// Forgot password
router.post(
    "/forgot-password",
    forgotPassword
);


// Reset password
router.post(
    "/reset-password/:token",
    resetPassword
);


module.exports = router;