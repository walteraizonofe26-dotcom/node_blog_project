import mongoose from "mongoose";

const adminSchema = new mongoose.Schema({
    auth: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
        required: true,
        unique: true,
    },
    fullname: {
        type: String,
        required: [true, "Admin full name is required"],
        trim: true,
        maxlength: 100,
    },
    department: {
        type: String,
        trim: true,
        default: "Administration",
    },
    designation: {
        type: String,
        trim: true,
        default: "Administrator",
    }
}, {
    timestamps: true,
});

const Admin = mongoose.model("Admin", adminSchema);

export default Admin;