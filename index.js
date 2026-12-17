import express from "express";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import authRoutes from "./routes/auth.routes.js";
import postRoutes from "./routes/post.routes.js";
import userRoutes from "./routes/user.routes.js"
import multer from "multer";

const app = express();
app.use(express.json({ limit: "1mb" }))
app.use(express.urlencoded({ extended: true }))

//Routes
app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "Blog API is running"
    })
});

app.use("/api/auth", authRoutes) //http://localhost:5000/api/auth/register
app.use("/api/user", userRoutes)  //http://localhost:5000/api/user/me
app.use("/api/posts", postRoutes) //http://localhost:5000/api/posts

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`
    })
});

// Global error handler
app.use((error, req, res, next) => {
    console.error("Application Error:", error);

    // multer specific errors
    if (error instanceof multer.MulterError) {
        const messages = {
            LIMIT_FILE_SIZE: "Uploaded file is too large",
            LIMIT_FILE_COUNT: "Too many files uploaded",
            LIMIT_UNEXPECTED_FILE: "Unexpected file field or too many files",
        }

        return res.status(400).json({
            success: false,
            message: messages[error.code] || error.message,
        })
    }

    if (error.message === "Only JPEG, PNG, webP, and JPG are allowed.") {
        return res.status(400).json({
            success: false,
            message: error.message
        })
    }

    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body"
        })
    }

    return res.status(error.statusCode || 500).json({
        success: false,
        message: error.statusCode && error.statusCode < 500
            ? error.message
            : "Internal server error"
    })

})

//start server
const startServer = async () => {
    try {
        await connectDB()
        app.listen(env.port, () => {
            console.log(`Server running on http://localhost:${env.port}`)
        });
    } catch (error) {
        console.error("Application startup failed:", error.message)
        process.exit(1)
    }
};

startServer()