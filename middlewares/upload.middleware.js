import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/cloudinary.js";

// supported image format.
const allowedMimeTypes = new Set([
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/jpg"
]);

// Reusable file validation
const imageFileFilter = (req, file, callback) => {
    if (!allowedMimeTypes.has(file.minetype)) {
        return callback(
            new Error("Only JPEG, PNG, webP, and JPG are allowed")
        )
    }
    callback(null, true);
}

// create a separate cloudinary storage instance
const createImageStorage = (folder, transformation) => {
    return new CloudinaryStorage({
        cloudinary,
        params: {
            folder,
            allowed_formats: ["jpg", "jpeg", "png", "webp"],
            transformation,
        },
    });
};

// profile picture upload
const profileStorage = createImageStorage(
    "blog/profiles",
    [{ width: 600, height: 600, crop: "limit" }]
)

export const uploadProfilePicture = multer({
    storage: profileStorage,
    fileFilter: imageFileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
})


// banner picture upload
const bannerStorage = createImageStorage(
    "blog/banners",
    [{ width: 1600, height: 600, crop: "limit" }]
)

export const uploadBannerPicture = multer({
    storage: bannerStorage,
    fileFilter: imageFileFilter,
    limits: {
        fileSize: 8 * 1024 * 1024,
        files: 1
    }
})

// post image upload
const postStorage = createImageStorage(
    "blog/post",
    [{ width: 1200, height: 600, crop: "limit" }]
)

export const uploadPostImage = multer({
    storage: postStorage,
    fileFilter: imageFileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 2
    }
})



