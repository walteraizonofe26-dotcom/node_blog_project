import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const authSchema = new mongoose.Schema({
    email: {
        type: String, required: [true, "Email address is required"],
        unique: true, lowercase: true, trim: true, index: true
    },
    password: {
        type: String,
        select: false,
        required: [true, "Password is required"],
        minlength: [4, "Password must be at least 4 characters"],
    },
    role: {
        type: String,
        enum: ["user", "author", "admin"],
        default: "user",
        required: true,
    },
    isBlocked: {
        type: Boolean,
        default: false
    },
    blockedAt: {
        type: Date,
        default: null,
    },
    blockReason: {
        type: String,
        default: null,
    },
    isOnline: {
        type: Boolean,
        default: false,
    }

}, {
    timestamps: true
})

authSchema.pre("save", async function () {
    if (!this.isModified("password")) return;

    const salt = await bcrypt.genSalt(12)

    this.password = await bcrypt.hash(this.password, salt);
})

authSchema.methods.comparePassword = async function (enteredPassword) {
    return bcrypt.compare(enteredPassword, this.password);
}

const Auth = mongoose.model("Auth", authSchema);
export default Auth;