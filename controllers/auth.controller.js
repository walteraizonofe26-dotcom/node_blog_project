import mongoose from "mongoose";
import Auth from "../models/auth.model.js";
import User from "../models/user.model.js";
import Admin from "../models/admin.model.js";
import { generateToken } from "../utils/generateToken.js";

// Register normal user
export const registerUser = async (req, res, next) => {
    const { fullname, email, username, password } = req.body;

    try {
        if (!fullname || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Full name, email and password are required"
            })
        }

        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address"
            })
        };

        if (password.length < 4) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 4 characters"
            })
        };

        const existingAccount = await Auth.findOne({ email: normalizedEmail });
        if (existingAccount) {
            return res.status(400).json({
                success: false,
                message: "An account with this email already exist"
            });
        }

        const session = await mongoose.startSession();
        
        let auth;
        let user;

        try {
            await session.withTransaction(async () => {
                //central auth account
                auth = new Auth({
                    email: normalizedEmail,
                    password,
                    role: "user",
                });

                await auth.save({ session })

                // save user profile
                user = new User({
                    auth: auth._id,
                    fullname: fullname.trim(),
                    username: username?.trim().toLowerCase() || undefined,
                });

                await user.save({ session });
            });

        } finally {
            await session.endSession()
        }

        const token = generateToken(auth._id);

        return res.status(201).json({
            success: true,
            message: "Account created succesfully",
            token,

            user: {
                id: auth._id,
                fullname: user.fullname,
                username: user.username,
                email: auth.email,
                role: auth.role,
                profilePicture: user.profilePicture,
                bannerPicture: user.bannerPicture
            }
        })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Email or username already exists"
            });
        }
        if (error.name === "validationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }
        next(error)
    }
}


// login user or admin
export const login = async (req, res, next) => {
    const { email, password } = req.body;

    try {
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "email and password required"
            })
        }

        const normalizeEmail = email.trim().toLowerCase();
        const auth = await Auth.findOne({ email: normalizeEmail }).select("+password");
        if (!auth) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            })
        }

        if (auth.isBlocked) {
            return res.status(403).json({
                success: false,
                message: "Your account has been blocked. Contact support"
            })
        }

        const isPasswordCorrect = await auth.comparePassword(password);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        let profile;

        if (auth.role === "admin") {
            profile = await Admin.findOne({ auth: auth._id });
        }
        else {
            profile = await User.findOne({ auth: auth._id })
        }

        if (!profile) {
            return res.status(500).json({
                success: false,
                message: "Account profile could not found"
            });
        }

        auth.isOnline = true
        await auth.save()

        const token = generateToken(auth._id);

        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,

            account: {
                id: auth._id,
                email: auth.email,
                role: auth.role,
                isBlocked: auth.isBlocked,
            },
            profile,
        });

    } catch (error) {
        next(error)
    }
}

