import asyncHandler from '../utils/AsyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as messageService from '../services/Message.service.js';

// Retrieve conversation history
export const getMessages = asyncHandler(async (req, res) => {
    const { userId } = req.params;
    const messages = await messageService.getMessages(req.user._id, userId);
    return res.status(200).json(new ApiResponse(200, messages, 'Conversation retrieved successfully.'));
});

// Create new message log
export const createMessage = asyncHandler(async (req, res) => {
    const { receiverId, text } = req.body;
    const message = await messageService.createMessage(req.user._id, receiverId, text);
    return res.status(201).json(new ApiResponse(201, message, 'Message sent successfully.'));
});
