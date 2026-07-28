import Message from '../models/Message.js';
import ApiError from '../utils/ApiError.js';

// Retrieve conversation history between two users sorted chronologically
export const getMessages = async (userA, userB) => {
    return await Message.find({
        $or: [
            { senderId: userA, receiverId: userB },
            { senderId: userB, receiverId: userA }
        ]
    }).sort({ createdAt: 1 });
};

// Store a new chat message
export const createMessage = async (senderId, receiverId, text) => {
    if (!text || !text.trim()) {
        throw new ApiError(400, 'Message text cannot be empty.');
    }
    return await Message.create({ senderId, receiverId, text });
};
