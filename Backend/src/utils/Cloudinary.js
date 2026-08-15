import { v2 as cloudinary } from 'cloudinary';
import fs from 'fs';

// Configuration configures Cloudinary SDK using environment variables
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

/**
 * Upload a local file to Cloudinary
 * @param {string} localFilePath - Path to the local file
 * @param {string} resourceType - 'image', 'video', or 'auto'
 * @returns {object|null} Cloudinary upload response or null
 */
export const uploadOnCloudinary = async (localFilePath, resourceType = 'auto') => {
    try {
        if (!localFilePath) return null;

        // Verify that credentials are configured
        if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
            console.warn('[Cloudinary Warning]: Credentials not fully configured in environment.');
            return null;
        }

        // Upload the file on Cloudinary
        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: resourceType,
            folder: 'quotes_cms'
        });

        // Remove the locally saved temporary file
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }

        return response;
    } catch (error) {
        // Cleanup local file if error happens
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        console.error('[Cloudinary Error]: File upload execution failed.', error);
        return null;
    }
};

/**
 * Delete a file from Cloudinary by its public ID
 * @param {string} publicId - The public ID of the Cloudinary asset
 * @param {string} type - The quote type ('Image', 'Video', or 'Text') to determine resource_type
 * @returns {object|null} Cloudinary destroy response or null
 */
export const deleteFromCloudinary = async (publicId, type = 'Image') => {
    try {
        if (!publicId) return null;

        // Verify that credentials are configured
        if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
            console.warn('[Cloudinary Warning]: Credentials not fully configured in environment. Cannot delete.');
            return null;
        }

        // Determine resource type for deletion. Video needs 'video', others default to 'image'
        const resourceType = type?.toLowerCase() === 'video' ? 'video' : 'image';

        const response = await cloudinary.uploader.destroy(publicId, {
            resource_type: resourceType
        });

        console.log(`[Cloudinary Delete]: Successfully requested deletion for publicId: ${publicId}. Response:`, response);
        return response;
    } catch (error) {
        console.error('[Cloudinary Error]: File delete execution failed.', error);
        return null;
    }
};

