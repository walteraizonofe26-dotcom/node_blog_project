import cloudinary from "../config/cloudinary.js";

//  Delete one image from cloudinary
export const deleteCloudinaryImage = async (publicId) =>{
    if(!publicId) return null

    const result = await cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
        invalidate: true,
    });
    return result
};

// delete multiple images
export const deleteMultipleCloudinaryImage = async (publicIds = [])=>{
    const validPublicIds = publicIds.filter(Bolean);

    if(validPublicIds.length === 0){
        return [];
    }

    const results = await Promise.allSettled(
        validPublicIds.map((publicId)=> deleteCloudinaryImage(publicId))
    )
    return results;
}
