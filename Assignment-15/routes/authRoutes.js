const express = require("express");

const {
    body
} = require("express-validator");

const rateLimit = require("express-rate-limit");

const {
    registerStudent,
    loginStudent
} = require("../controllers/authController");

const upload = require("../middleware/uploadMiddleware");

const checkValidation = require("../middleware/validationMiddleware");

const router = express.Router();


// LOGIN RATE LIMIT

const loginLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 5,

    standardHeaders: "draft-7",

    legacyHeaders: false,

    message: {
        message: "Too many login attempts. Try again after 15 minutes."
    }
});


// REGISTRATION VALIDATION

const registrationRules = [

    body("name")
        .trim()
        .isLength({ min: 2 })
        .withMessage("Name must contain at least 2 characters."),

    body("email")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email address."),

    body("password")
        .isLength({ min: 8 })
        .withMessage("Password must contain at least 8 characters."),

    body("course")
        .trim()
        .notEmpty()
        .withMessage("Course is required.")
];


// LOGIN VALIDATION

const loginRules = [

    body("email")
        .trim()
        .isEmail()
        .withMessage("Enter a valid email address."),

    body("password")
        .notEmpty()
        .withMessage("Password is required.")
];


// REGISTRATION ROUTE

router.post(
    "/register",
    upload.single("profileImage"),
    registrationRules,
    checkValidation,
    registerStudent
);


// LOGIN ROUTE

router.post(
    "/login",
    loginLimiter,
    loginRules,
    checkValidation,
    loginStudent
);

module.exports = router;