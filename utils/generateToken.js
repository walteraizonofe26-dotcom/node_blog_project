import jwt from "jsonwebtoken";
import {env} from "../config/env.js";

export const generateToken = (authId) =>{
    return jwt.sign(
        {sub: authId.toString()},
        env.jwtSecret,
        {expiresIn: env.jwtExpiresIn},
    );
};