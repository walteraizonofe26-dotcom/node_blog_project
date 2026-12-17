import mongoose from "mongoose";

const mediaSchema = new mongoose.Schema({
    url: {
        type: String,
        default: null,
    },
    publicId: {
        type: String,
        default: null,
    },
},{
    _id: false,
})

const userSchema = new mongoose.Schema({
    auth: {
        type: mongoose.Schema.Types.ObjectId, ref: "Auth", 
        required: true, 
        unique: true,
    },
    fullname: {
        type: String, 
        required: [true, "Full name is required"],
        trim: true,
        maxlength: 100,
    },
    username: {
        type: String,
        trim: true,
        lowercase: true,
        unique: true,
        sparse: true
    },
    bio: {
        type: String,
        trim: true,
        maxlength: 300,
        default: ""
    },
    location: {
        type: String,
        trim: true,
        default: "",
    },
    website: {
        type: String,
        trim: true,
        default: "",
    },

    profilePicture: {
        type: mediaSchema,
        default: ()=>({}),
    },
    bannerPicture: {
        type: mediaSchema,
        default: ()=>({}),
    },
}, {
    timestamps: true
})

const User = mongoose.model("User", userSchema);

export default User;