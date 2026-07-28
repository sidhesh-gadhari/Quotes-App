import asyncHandler from '../utils/AsyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as quoteService from '../services/Quote.service.js';
import Quote from '../models/Quote.js';

export const getQuotes = asyncHandler(async (req, res) => {
    let quotes;
    if (req.user.role === 'Viewer') {
        quotes = await quoteService.getPublicQuotes();
    } else {
        quotes = await quoteService.getQuotes(req.user.ownerId);
    }
    return res.status(200).json(new ApiResponse(200, quotes, 'Quotes retrieved successfully.'));
});

export const createQuote = asyncHandler(async (req, res) => {
    const quote = await quoteService.createQuote(req.user.ownerId, req.user._id, req.body);
    return res.status(201).json(new ApiResponse(201, quote, 'Quote created successfully.'));
});

export const updateQuote = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const quote = await quoteService.updateQuote(req.user.ownerId, req.user._id, id, req.body);
    return res.status(200).json(new ApiResponse(200, quote, 'Quote updated successfully.'));
});

export const deleteQuote = asyncHandler(async (req, res) => {
    const { id } = req.params;
    await quoteService.deleteQuote(req.user.ownerId, id);
    return res.status(200).json(new ApiResponse(200, null, 'Quote deleted successfully.'));
});

export const uploadMedia = asyncHandler(async (req, res) => {
    if (!req.file) {
        return res.status(400).json(new ApiResponse(400, null, 'No file was uploaded.'));
    }
    const fileUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    return res.status(200).json(new ApiResponse(200, {
        url: fileUrl,
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size
    }, 'File uploaded successfully.'));
});

export const toggleLikeQuote = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const quote = await quoteService.toggleLikeQuote(req.user._id, id);
    return res.status(200).json(new ApiResponse(200, quote, 'Quote like toggled successfully.'));
});

export const toggleSaveQuote = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { category } = req.body;
    const updatedUser = await quoteService.toggleSaveQuote(req.user._id, id, category);
    return res.status(200).json(new ApiResponse(200, updatedUser, 'Quote save status toggled successfully.'));
});

export const incrementViews = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const quote = await Quote.findByIdAndUpdate(
        id,
        { $inc: { views: 1 } },
        { new: true }
    );
    if (!quote) {
        return res.status(404).json(new ApiResponse(404, null, 'Quote not found.'));
    }
    return res.status(200).json(new ApiResponse(200, { views: quote.views }, 'Quote views incremented successfully.'));
});

export const incrementDownloads = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const quote = await Quote.findByIdAndUpdate(
        id,
        { $inc: { downloads: 1 } },
        { new: true }
    );
    if (!quote) {
        return res.status(404).json(new ApiResponse(404, null, 'Quote not found.'));
    }
    return res.status(200).json(new ApiResponse(200, { downloads: quote.downloads }, 'Quote downloads incremented successfully.'));
});

export const incrementShares = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const quote = await Quote.findByIdAndUpdate(
        id,
        { $inc: { shares: 1 } },
        { new: true }
    );
    if (!quote) {
        return res.status(404).json(new ApiResponse(404, null, 'Quote not found.'));
    }
    return res.status(200).json(new ApiResponse(200, { shares: quote.shares }, 'Quote shares incremented successfully.'));
});

export const getPublicQuoteById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const quote = await quoteService.getPublicQuoteById(id);
    return res.status(200).json(new ApiResponse(200, quote, 'Shared quote retrieved successfully.'));
});