const mongoose = require("mongoose");
const userSchema = new mongoose.Schema({

    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },
    password: {
        type: String,
        required: true,
        select: false
    },
    profilePicture: {
        type: String,
        required: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    verificationTokenHash: {
        type: String,
        select: false
    },
    verificationTokenExpiry: {
        type: Date,
        select: false
    },
    resetTokenHash: {
        type: String,
        select: false
    },
    resetTokenExpiry: {
        type: Date,
        select: false
    }
}, {
    timestamps: true
});
module.exports = mongoose.model("User", userSchema);