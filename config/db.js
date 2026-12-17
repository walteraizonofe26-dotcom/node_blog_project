import dns from "node:dns";
import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDB() {
    mongoose.set("strictQuery", true);

    mongoose.connection.on("connected", () => {
        console.log("✅ Connected to blog_project secure database");
    })

    mongoose.connection.on("error", (err) => {
        console.error("✖️ MongoDB error:", err.message);
    })

    mongoose.connection.on("disconnected", () => {
        console.warn("⚠️ Disconnected from blog_project Database")
    })

    const options = {
        autoIndex: !env.isProd,
        maxPoolSize: 50,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000
    };

    try {
        if (!env.isProd && env.isPublicDns) {
            dns.setServers(["8.8.8.8", "8.8.4.4."]);
        }

        await mongoose.connect(env.mongouri, options);
    } catch (err) {
        console.error("Critical: Failed to connect to MongoDB:", err.message)
        throw err
    }
}