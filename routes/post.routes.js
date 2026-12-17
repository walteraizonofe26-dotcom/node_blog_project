import express from  "express";
import { createPost, getAllPosts, getPostById, UpdatePost } from "../controllers/post.controller.js";
import { protect } from "../middlewares/auth.middleware.js";
import { uploadPostImage } from "../middlewares/upload.middleware.js"

const router = express.Router();


router.get("/", getAllPosts);
router.get("/:id", getPostById);
router.post("/", protect ,uploadPostImage.array("images",2), createPost);
router.patch("/:id", protect, uploadPostImage.array("images", 2), UpdatePost)




export default router;
