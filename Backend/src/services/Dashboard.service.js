import mongoose from 'mongoose';
import Quote from '../models/Quote.js';

export const getDashboardStats = async (ownerId) => {
    const ownerObjectId = typeof ownerId === 'string' ? new mongoose.Types.ObjectId(ownerId) : ownerId;

    const totalQuotes = await Quote.countDocuments({ ownerId });
    const imageQuotes = await Quote.countDocuments({ ownerId, type: 'Image' });
    const videoQuotes = await Quote.countDocuments({ ownerId, type: 'Video' });
    const textQuotes = await Quote.countDocuments({ ownerId, type: 'Text' });
    
    const uniqueCategories = await Quote.distinct('category', { ownerId });
    const totalCategories = uniqueCategories.length;

    // Calculate total views for this owner's quotes
    const viewsResult = await Quote.aggregate([
        { $match: { ownerId: ownerObjectId } },
        { $group: { _id: null, totalViews: { $sum: '$views' } } }
    ]);
    const totalViews = viewsResult[0]?.totalViews || 0;

    // Calculate start of today (00:00:00.000)
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const totalAddedToday = await Quote.countDocuments({ ownerId, createdAt: { $gte: startOfToday } });
    const imagesAddedToday = await Quote.countDocuments({ ownerId, type: 'Image', createdAt: { $gte: startOfToday } });
    const videosAddedToday = await Quote.countDocuments({ ownerId, type: 'Video', createdAt: { $gte: startOfToday } });
    const textsAddedToday = await Quote.countDocuments({ ownerId, type: 'Text', createdAt: { $gte: startOfToday } });

    const recentQuotes = await Quote.find({ ownerId })
        .sort({ createdAt: -1 })
        .limit(5);

    return {
        stats: {
            totalQuotes,
            imageQuotes,
            videoQuotes,
            textQuotes,
            totalCategories,
            totalAddedToday,
            imagesAddedToday,
            videosAddedToday,
            textsAddedToday,
            totalViews
        },
        recentQuotes
    };
};