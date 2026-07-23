import asyncHandler from '../utils/AsyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as quoteService from '../services/Quote.service.js';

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