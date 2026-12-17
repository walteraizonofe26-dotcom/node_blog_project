import mongoose from "mongoose";
import Post from "../models/post.model.js";
import User from "../models/user.model.js";

import { deleteCloudinaryImage, deleteMultipleCloudinaryImage } from "../utils/cloudinary.utils.js";
import { isPostOwnerOrAdmin } from "../utils/post.utils.js";

const mapUploadedImages = (files = []) => {
    return files.map((file) => ({
        url: file.path,
        publicId: file.filename,
    }));
};


const cleanupUploadedImages = async (files = []) => {

    const publicId = files
        .map((file) => file.filename)
        .filter(Boolean);

    if (!publicId.length) return;

    try {
        await deleteMultipleCloudinaryImage(publicId);
    } catch (error) {
        console.error(
            "failed to clean up loaded post images:",
            error.message
        );
    }
};

const cleanupOldPostImages = async (images = []) => {
    const publicIds = images
        .map((image) => image.publicId)
        .filter(Boolean);

    if (!publicIds.length) return;

    try {
        await deleteMultipleCloudinaryImage(publicIds);
    } catch (error) {
        console.error(
            "failed to clean up loaded post images:",
            error.message
        );
    }
}



const attachAuthorProfiles = async (posts) => {
    const postList = Array.isArray(posts) ? posts : [posts];

    if (!postList.length) {
        return Array.isArray(posts) ? [] : null;
    }

    const authorIds = [
        ...new Set(
            postList
                .map((post) => post.author?._id?.toString())
                .filter(Boolean)
        ),
    ];

    const profiles = await User.find({
        auth: { $in: authorIds },
    })
        .select("auth fullName username profilePicture")
        .lean();

    const profileMap = new Map(
        profiles.map((profile) => [
            profile.auth.toString(),
            profile,
        ])
    );

    const result = postList.map((post) => {
        const plainPost =
            typeof post.toObject === "function"
                ? post.toObject()
                : post;

        const author = plainPost.author;

        if (!author) {
            return {
                ...plainPost,
                author: null,
            };
        }

        const authorId = author._id.toString();

        return {
            ...plainPost,
            author: {
                id: authorId,
                role: author.role,
                profile: profileMap.get(authorId) || null,
            },
        };
    });

    return Array.isArray(posts) ? result : result[0];
};

const isValidId = (id) => mongoose.isValidObjectId(id)

//CREATE POST

export const createPost = async (req, res, next)=> {
    const uploadedFiles = req.files || [];
    try {
        const content = typeof req.body.content === "string" ? req.body.content.trim() : "";
        const images = mapUploadedImages(uploadedFiles);

        if(!content && images.length === 0) {
            await cleanupUploadedImages(uploadedFiles);
            return res.status(400).json({
                success: false,
                message: " A post must contain text or at least one image.",
            })
        }

        const post = new Post({ author: req.user._id, content, images});
        await post.save();

        return res.status(201).json({
            success: true,
            message: " Post created successfully",
            data: post
        })
    } catch (error) {
        await cleanupUploadedImages(uploadedFiles);

        if (error.name === "ValidationError"){
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        next(error);
    }
}

export const getAllPosts = async (req, res, next)=> {
    try {
        const page = Math.max(
            1, Number.parseInt(req.query.page, 10) || 1
        )

        const limit = Math.min(50,Math.max(1, Number.parseInt(req.query.limit, 10) || 10));

        const skip = (page -1) * limit;
        const [posts, totalPosts] = await Promise.all([
            Post.find()
                .sort({ createdAt: -1})
                .skip(skip)
                .limit(limit)
                .populate("author", "role")
                .lean(),
            Post.countDocuments()
        ])
        const postWithAuthors = await attachAuthorProfiles(posts);

        return res.status(200).json({
            success: true,
            message: "Posts retrirved successfully",
            pagination: {
                currentPage: page,
                limit,
                totalPosts,
                totalPages: Math.ceil(totalPosts / limit),
                hasNextPage: page * limit < totalPosts,
                hasPreviousPages: page > 1,
            },
            data: postWithAuthors,
        })
    } catch (error) {
        next(error)
    }
}
export const getPostById = async (req, res, next)=> {
    try {
        const { id } = req.params;

        if(!isValidId(id)){
           return res.status(400).json({
            success: true,
            message: "Invalid post ID",
           });
        };

        const post = await Post.findById(id).populate("author", "role").lean();

        if(!post){
            return res.status(404).json({
                success: false,
                message: "Post not found.",
            })
        }
        const postWithAuthors = await attachAuthorProfiles(post);

        return res.status(200).json({
            success: true,
            message: "Post retrived successfully",
            data: postWithAuthors
        })

        return
    } catch (error) {
        next(error)
    }
}

export const UpdatePost = async (req, res, next)=> {
    const uploadedFiles = req.files || [];
    try {
        const { id } = req.params
        if(!isValidId(id)){
            await cleanupUploadedImages(uploadedFiles);
            return res.status(400).json({
                success: false,
                message: "Invalid post ID.",
            });
        }
        const post = await Post.findById(id);

        if(!post) {
            await cleanupUploadedImages(uploadedFiles);

            return res.status(404).json({
                success: false,
                message: "Post not found.", 
            })
        }
        if(!isPostOwnerOrAdmin(post, req.user)){
            await cleanupUploadedImages(uploadedFiles);

            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this post."
            });
        };

        if(req.body.content !== undefined){
            if(typeof req,body.content !== "string"){
                await cleanupUploadedImages(uploadedFiles);

                return res.status(400).json({
                    success: false,
                    message: "Post content must be a string.",
                });
            }
            post.content = req.body.content.trim()
        }

        if(req.body.commentsEnabled !== undefined){
            const value = req.body.commentsEnabled;

            if( value !== true && value !== false && value !== "true" && value !== "false"){
                await cleanupUploadedImages(uploadedFiles);

                return res.status(400).json({
                    success: false,
                    message: "commentsEnabled must be true or false.",
                });
            }
            post.commentsEnabled = values === true || value === "true";
        }

        const oldImages = [...post.images];

        if(uploadedFiles.length > 0){
            post.images = mapUploadedImages(uploadedFiles);
        }else if (req.body.removeImages === "true"){
            post.images = []
        }

        await post.save();

        const imagesWereReplaceed = uploadedFiles.length > 0 || req.body.removeImages === "true";

        if(imagesWereReplaceed){
            await cleanupOldPostImages(oldImages);
        }

        return res.status(200).json({
            success: true,
            message: "Post updated successfully",
            data: post
        })

    } catch (error) {
        await cleanupUploadedImages(uploadedFiles);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message,
            });
        }
        next(error)
    }
}