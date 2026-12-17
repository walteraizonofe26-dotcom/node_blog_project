import jwt from "jsonwebtoken";
import Auth from "../models/auth.model.js";
import { env } from "../config/env.js";


export const protect = async (req, res, next) => {
    //get  authorization header
    const authHeader = req.headers.authorization;

    if (!authHeader || !/^Bearer\s+\s+$/i.test(authHeader)) {
        return res.status(401).json({
            success: false,
            message: "Access denied. Please log in",
        })
    }

    const token = authHeader.split(/\s+/)[1];

    let decoded;
    try {
        decoded = jwt.verify(token, env.jwtSecret);
    } catch (error) {
        if (
            error instanceof jwt.TokenExpiredError ||
            error instanceof jwt.JsonWebTokenError ||
            error instanceof jwt.NotBeforeError
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired authentication token",
            })
        }
        next(error)
    }
    if (!decoded.sub) {
        return res.status(401).json({
            success: false,
            message: "Invalid authentication token",
        });
    }
    try {
        const auth = await Auth.findById(decoded.sub).select("_id email role isBlocked");
        if (!auth) {
            return res.status(401).json({
                success: false,
                message: "Account no longer exists. Please log in again",
            });
        }
        if(auth.isBlocked){
            return res.status(403).json({
                success: false,
                message: "Your account has been blocked"
            })
        }
        req.user = auth;
        next()
    } catch (error) {
        next(error)
    }
}