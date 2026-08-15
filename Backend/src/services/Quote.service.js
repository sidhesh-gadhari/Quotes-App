import Quote from '../models/Quote.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { sanitizeUser } from '../utils/SanitizeUser.js';
import { deleteFromCloudinary } from '../utils/Cloudinary.js';

export const getQuotes = async (ownerId) => {
    return await Quote.find({ ownerId }).populate('createdBy', 'name email avatarUrl role').sort({ createdAt: -1 });
};

export const getPublicQuotes = async () => {
    return await Quote.find({ status: 'Published', visibility: 'Public' }).populate('createdBy', 'name email avatarUrl role').sort({ createdAt: -1 });
};

export const createQuote = async (ownerId, userId, quoteData) => {
    const { title, author, category, type, status, visibility, featured, mediaAsset } = quoteData;

    if (!title || !category) {
        throw new ApiError(400, 'Title and Category are required fields.');
    }

    const quote = await Quote.create({
        title,
        author: author || 'Unknown',
        category,
        type: type || 'Text',
        status: status || 'Draft',
        visibility: visibility || 'Public',
        featured: !!featured,
        mediaAsset: mediaAsset || { url: null, publicId: null, format: null, sizeInBytes: null },
        ownerId,
        createdBy: userId,
        updatedBy: userId
    });

    return quote;
};

export const updateQuote = async (ownerId, userId, quoteId, updateData) => {
    const quote = await Quote.findOne({ _id: quoteId, ownerId });
    if (!quote) {
        throw new ApiError(404, 'Quote not found or access denied.');
    }

    // Check if mediaAsset is being updated/changed
    if (updateData.mediaAsset !== undefined) {
        const oldPublicId = quote.mediaAsset?.publicId;
        const newPublicId = updateData.mediaAsset?.publicId;

        // If there was an old public ID and it is different from the new one, delete it from Cloudinary
        if (oldPublicId && oldPublicId !== newPublicId) {
            await deleteFromCloudinary(oldPublicId, quote.type);
        }
    }

    const fieldsToUpdate = ['title', 'author', 'category', 'type', 'status', 'visibility', 'featured', 'mediaAsset'];
    fieldsToUpdate.forEach((field) => {
        if (updateData[field] !== undefined) {
            quote[field] = updateData[field];
        }
    });

    quote.updatedBy = userId;
    await quote.save();
    return quote;
};

export const deleteQuote = async (ownerId, quoteId) => {
    const quote = await Quote.findOne({ _id: quoteId, ownerId });
    if (!quote) {
        throw new ApiError(404, 'Quote not found or access denied.');
    }

    // Delete from Cloudinary if mediaAsset exists and has publicId
    if (quote.mediaAsset && quote.mediaAsset.publicId) {
        await deleteFromCloudinary(quote.mediaAsset.publicId, quote.type);
    }

    await quote.deleteOne();
    return true;
};

export const toggleLikeQuote = async (userId, quoteId) => {
    const quote = await Quote.findById(quoteId);
    if (!quote) {
        throw new ApiError(404, 'Quote not found.');
    }
    if (!quote.likes) {
        quote.likes = [];
    }
    const index = quote.likes.indexOf(userId);
    if (index === -1) {
        quote.likes.push(userId);
        // Logical constraint: views must be at least equal to likes count
        if (quote.views < quote.likes.length) {
            quote.views = quote.likes.length;
        }
    } else {
        quote.likes.splice(index, 1);
    }
    await quote.save();
    return quote;
};

export const toggleSaveQuote = async (userId, quoteId, category) => {
    const quote = await Quote.findById(quoteId);
    if (!quote) {
        throw new ApiError(404, 'Quote not found.');
    }
    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(404, 'User not found.');
    }
    if (!user.savedQuotes) {
        user.savedQuotes = [];
    }
    const savedIndex = user.savedQuotes.findIndex(sq => sq.quoteId.toString() === quoteId.toString());
    if (savedIndex === -1) {
        const saveCategory = category || quote.type || 'Text';
        user.savedQuotes.push({ quoteId, category: saveCategory });
        quote.saves = (quote.saves || 0) + 1;
        // Logical constraint: views must be at least equal to saves count
        if (quote.views < quote.saves) {
            quote.views = quote.saves;
        }
    } else {
        user.savedQuotes.splice(savedIndex, 1);
        quote.saves = Math.max(0, (quote.saves || 0) - 1);
    }
    await quote.save();
    await user.save();
    return sanitizeUser(user);
};

export const getPublicQuoteById = async (quoteId) => {
    const quote = await Quote.findById(quoteId).populate('createdBy', 'name email avatarUrl role');
    if (!quote) {
        throw new ApiError(404, 'Quote not found.');
    }
    if (quote.status !== 'Published' || quote.visibility !== 'Public') {
        throw new ApiError(403, 'This quote is private or not published.');
    }
    return quote;
};