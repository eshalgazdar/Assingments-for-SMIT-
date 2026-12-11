const jwt = require("jsonwebtoken");

const Student = require("../models/Student");

async function authenticateToken(req, res, next) {

    try {

        const authorization = req.headers.authorization;

        if (!authorization ||
            !authorization.startsWith("Bearer ")) {

            return res.status(401).json({
                message: "Access token is required."
            });
        }

        const token = authorization.split(" ")[1];

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        const user = await Student.findById(decoded.id);

        if (!user) {

            return res.status(401).json({
                message: "User account no longer exists."
            });
        }

        req.user = user;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired access token."
        });
    }
}

module.exports = authenticateToken;