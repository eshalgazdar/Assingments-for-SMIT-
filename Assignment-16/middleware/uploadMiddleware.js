const multer = require("multer");
const storage = multer.memoryStorage();
const fileFilter = (req, file, callback) => {
    const allowedTypes = ["image/jpeg", "image/png"];
    if (!allowedTypes.includes(file.mimetype)) {
        const error = new Error(
            "Only JPG, JPEG and PNG images are allowed"
        );
        error.statusCode = 400;
        return callback(error);
    }
    callback(null, true);
};
const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 2 * 1024 * 1024
    }
});
module.exports = upload;