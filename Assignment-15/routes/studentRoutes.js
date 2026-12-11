const express = require("express");

const authenticateToken = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

const {
    getMyProfile,
    updateMyProfileImage
} = require("../controllers/studentController");

const router = express.Router();


// VIEW PROFILE

router.get(
    "/profile",
    authenticateToken,
    getMyProfile
);


// UPDATE PROFILE PICTURE

router.patch(
    "/profile-image",
    authenticateToken,
    upload.single("profileImage"),
    updateMyProfileImage
);

module.exports = router;