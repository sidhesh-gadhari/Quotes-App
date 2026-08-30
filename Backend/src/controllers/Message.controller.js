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
    const { receiverId, text, quoteId } = req.body;
    const message = await messageService.createMessage(req.user._id, receiverId, text, quoteId);
    return res.status(201).json(new ApiResponse(201, message, 'Message sent successfully.'));
});

// Retrieve list of users with active messages
export const getActiveChatUsers = asyncHandler(async (req, res) => {
    const users = await messageService.getActiveChatUsers(req.user._id);
    return res.status(200).json(new ApiResponse(200, users, 'Active chat contacts retrieved successfully.'));
});

// Delete/unsend message
export const deleteMessage = asyncHandler(async (req, res) => {
    const { messageId } = req.params;
    const details = await messageService.deleteMessage(messageId, req.user._id);
    
    // Broadcast message unsend event to socket room
    const io = req.app.get('socketio');
    if (io) {
        io.to(details.senderId.toString()).emit('message_deleted', { 
            messageId, 
            senderId: details.senderId, 
            receiverId: details.receiverId 
        });
        io.to(details.receiverId.toString()).emit('message_deleted', { 
            messageId, 
            senderId: details.senderId, 
            receiverId: details.receiverId 
        });
    }
    
    return res.status(200).json(new ApiResponse(200, null, 'Message deleted successfully.'));
});

