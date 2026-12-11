const express = require("express");

const authenticateToken = require("../middleware/authMiddleware");

const allowRoles = require("../middleware/roleMiddleware");

const {
    getAllStudents,
    deleteStudent
} = require("../controllers/adminController");

const router = express.Router();


// Only administrators can access these routes.

router.use(
    authenticateToken,
    allowRoles("admin")
);


// VIEW ALL STUDENTS

router.get(
    "/students",
    getAllStudents
);


// DELETE STUDENT

router.delete(
    "/students/:id",
    deleteStudent
);

module.exports = router;