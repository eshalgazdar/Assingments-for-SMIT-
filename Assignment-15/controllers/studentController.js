const {
    uploadToCloudinary
} = require("../config/cloudinary");


// VIEW OWN PROFILE

function getMyProfile(req, res) {

    res.status(200).json({

        student: {

            id: req.user._id,

            name: req.user.name,

            email: req.user.email,

            course: req.user.course,

            profileImage: req.user.profileImage,

            role: req.user.role,

            createdAt: req.user.createdAt
        }
    });
}


// UPDATE PROFILE PICTURE

async function updateMyProfileImage(req, res, next) {

    try {

        if (!req.file) {

            return res.status(400).json({

                message: "Please attach an image using the profileImage field."
            });
        }

        const uploadedImage = await uploadToCloudinary(
            req.file.buffer
        );

        req.user.profileImage = uploadedImage.secure_url;

        await req.user.save();

        res.status(200).json({

            message: "Profile picture updated successfully.",

            profileImage: req.user.profileImage
        });

    } catch (error) {

        next(error);
    }
}

module.exports = {
    getMyProfile,
    updateMyProfileImage
};