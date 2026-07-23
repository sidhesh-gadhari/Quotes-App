import Quote from '../models/Quote.js';
import ApiError from '../utils/ApiError.js';

export const getQuotes = async (ownerId) => {
    return await Quote.find({ ownerId }).sort({ createdAt: -1 });
};

export const getPublicQuotes = async () => {
    return await Quote.find({ status: 'Published', visibility: 'Public' }).sort({ createdAt: -1 });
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
    const result = await Quote.deleteOne({ _id: quoteId, ownerId });
    if (result.deletedCount === 0) {
        throw new ApiError(404, 'Quote not found or access denied.');
    }
    return true;
};