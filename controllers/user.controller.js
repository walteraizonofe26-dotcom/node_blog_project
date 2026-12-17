import User from "../models/user.model.js";

import { deleteCloudinaryImage } from "../utils/cloudinary.utils.js";

// helper function to clean our DB incase of failed operation
const cleanUpNewUpload = async (file) => {
    if (!file?.filename) return

    try {
        await deleteCloudinaryImage(file.filename);
    } catch (error) {
        console.error("Failed to clean up newly uploaded image", error.message)
    }
};

// Clean up previous image after DB update
const cleanOldImage = async (publicId) => {
    if (!publicId) return;

    try {
        const result = await deleteCloudinaryImage(publicId);
        if (result?.result !== "ok" && result?.result !== "not found") {
            console.warn(
                "cloudinary did not confirm the deletion:",
                publicId,
                result
            );
        }
    } catch (error) {
        console.error("Failed to delete old cloudinary image", error.message)
    }
}

// Get user profile
export const getMyProfile = async (req, res, next) => {
    try {
        const profile = await User.findOne({
            auth: req.user._id,
        }).populate("auth", "email role");

        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "User profile not found."
            })
        }
        return res.status(200).json({
            success: true,
            message: "Profile retrieved successfully",
            data: profile
        });
    } catch (error) {
        next(error)
    }
}


export const updateMyProfile = async (req, res, next) => {
    try {
        const allowedFields = ["fullName", "username", "bio", "website", "location"]

        const updates = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Provide at least one profile field to update"
            });
        }

        if (updates.fullName !== undefined && (typeof updates.fullName !== "string" || !updates.fullName.trim())) {
            return res.status(400).json({
                success: false,
                message: "Full name cannot be empty."
            })
        }

        if (updates.username !== undefined) {
            if (typeof updates.username !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "username must be a string.."
                });
            }

            updates.username = updates.username.trim().toLowerCase();

            if (!/^[a-z0-9_]{3,30}$/.test(updates.username)) {
                return res.status(400).json({
                    success: false,
                    message: "user name must contain 3-30 characters are only letters, numbers or underScores"
                });
            }
        }

        const profile = await User.findOne({ auth: req.user._id });
        if (!profile) {
            return res.status(404).json({
                success: false,
                message: "User profile not found"
            })
        }

        Object.assign(profile, update);
        await profile.save()

        res.status(200).json({
            successs: true,
            message: "Profile updated successfully",
            data: profile
        })

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "That user name is already taken"
            })
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            })
        }
        next(error)
    }
}

export const updateProfilePciture = async (req, res, next) => {
    let newFile = req.file;

    try {
        if (!newFile) {
            return res.status(400).json({
                success: false,
                message: "Please upload a profile picture"
            })
        }

        const profile = await User.findOne({ auth: req.user._id });
        if (!profile){
            await cleanUpNewUpload(newFile)

            return res.status(404).json({
                success: false,
                message: "User profile not found"
            })
        }
        const oldPublicId = profile.profilePicture?.publicId;
        profile.profilePicture = {
            url: newFile.path,
            publicId: newFile.filename
        };
        await profile.save();

        await cleanOldImage(oldPublicId);

        res.status(200).json({
            success: true,
            message: "Profile picture updated successfully",
            data: {profilePicture: profile.profilePicture},
        });
    } catch (error) {
        await cleanUpNewUpload(newFile),
        next(error)
    }
}


export const updateBannerPicture = async (req, res, next) => {
    let newFile = req.file;

    try {
        if (!newFile) {
            return res.status(400).json({
                success: false,
                message: "Please upload a Banner picture"
            })
        }

        const profile = await User.findOne({ auth: req.user._id });
        if (!profile){
            await cleanUpNewUpload(newFile)

            return res.status(404).json({
                success: false,
                message: "User profile not found"
            })
        }
        const oldPublicId = profile.bannerPicture?.publicId;
        profile.bannerPicture = {
            url: newFile.path,
            publicId: newFile.filename
        };
        await profile.save();

        await cleanOldImage(oldPublicId);

        res.status(200).json({
            success: true,
            message: "Banner picture updated successfully",
            data: {bannerPicture: profile.bannerPicture},
        });
    } catch (error) {
        await cleanUpNewUpload(newFile),
        next(error)
    }
}