import "dotenv/config";

const required = (key, fallback = undefined) => {
    const value = process.env[key] ?? fallback;
    
    if(value === undefined || value === ""){
        throw new Error(`Missing environmental variable: ${key}`)
    }
    return value
}

export const env = {
    isPublicDns: process.env.FORCE_PUBLIC_DNS === "true",
    isProd: process.env.NODE_ENV === "production",
    port: Number.parseInt(process.env.PORT || "7100", 10),
    mongouri: required("MONGO_URI"),
    jwtSecret: required("JWT_SECRET"),
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",

    cloudinaryCloudName: required("CLOUDINARY_CLOUD_NAME"),
    cloudinaryApiKey: required("CLOUDINARY_API_KEY"),
    cloudinaryApiSecret: required("CLOUDINARY_API_SECRET")
};