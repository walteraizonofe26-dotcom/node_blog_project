export const isPostOwnerOrAdmin = (post, authUser) => {
    const isAdmin = authUser.role === "admin";

    const isOwner = post.author.toString() ===
        authUser._id.toString();

    return isAdmin || isOwner;
};