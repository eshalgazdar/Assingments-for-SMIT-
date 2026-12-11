const multer = require("multer");

const storage = multer.memoryStorage();

function fileFilter(req, file, callback) {

    const allowedTypes = [
        "image/jpeg",
        "image/png"
    ];

    if (allowedTypes.includes(file.mimetype)) {

        return callback(null, true);
    }

    callback(
        new Error("Only JPG, JPEG and PNG images are allowed.")
    );
}

const upload = multer({

    storage: storage,

    fileFilter: fileFilter,

    limits: {
        fileSize: 2 * 1024 * 1024
    }
});

module.exports = upload;