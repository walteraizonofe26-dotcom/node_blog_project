import express from "express";
import { getMyProfile, updateMyProfile, updateProfilePciture, updateBannerPicture } from "../controllers/user.controller.js";
import { protect } from "../middlewares/auth.middleware.js"
import { uploadProfilePicture, uploadBannerPicture } from "../middlewares/upload.middleware.js"

const router = express.Router()

router.get("/me", protect, getMyProfile)
router.patch("/me", protect, updateMyProfile)
router.patch("/me/profile-picture", protect, uploadProfilePicture.single("profilePicture"), updateProfilePciture)
router.patch("/me/banner-picture", protect, uploadBannerPicture.single("bannerPicture"), updateBannerPicture)


export default router