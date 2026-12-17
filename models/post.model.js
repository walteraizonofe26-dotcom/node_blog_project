import mongoose from "mongoose";

const postImageSchema = new mongoose.Schema({
    url: {
        type: String,
        default: null,
    },
    publicId: {
        type: String,
        default: null,
    }

}, {
    _id: false,
})


const postSchema = new mongoose.Schema({
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
        required: true,
        unique: true,
    },
    content: {
        type: String,
        trim: true,
        maxlength: [5000, "Post content exceed 5,000 characters"],
        default: "",
    },
    images: {
        type: [postImageSchema],
        default: [],
        validate: {
            validator: function (images) {
                return images.length <= 2
            },
            message: "A post cannot contain more than 2 images."
        }
    },
    commentEnabled: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

postSchema.pre("validate", function(){
    const hasContent = Boolean(this.content?.trim());
    const hasImages = this.images?.length > 0;

    if(!hasContent && !hasImages){
        this.invalidate(
            "content",
            "A post must contain text or at least one images"
        )
    }
});

postSchema.index({ author: 1, createdAt: -1 });

postSchema.index({ createdAt: -1 });

const Post = mongoose.model("Post", postSchema);

export default Post;