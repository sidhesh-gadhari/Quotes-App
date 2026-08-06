import Message from '../models/Message.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';

// Retrieve conversation history between two users sorted chronologically
export const getMessages = async (userA, userB) => {
    return await Message.find({
        $or: [
            { senderId: userA, receiverId: userB },
            { senderId: userB, receiverId: userA }
        ]
    }).sort({ createdAt: 1 })
      .populate({
          path: 'quoteId',
          populate: {
              path: 'createdBy',
              select: 'name avatarUrl role'
          }
      });
};

// Store a new chat message
export const createMessage = async (senderId, receiverId, text, quoteId = null) => {
    if (!text || !text.trim()) {
        throw new ApiError(400, 'Message text cannot be empty.');
    }
    return await Message.create({ senderId, receiverId, text, quoteId });
};

// Retrieve unique list of users whom current user has active messages with
export const getActiveChatUsers = async (currentUserId) => {
    // Find all unique receiverId and senderId from Messages involving currentUserId
    const messages = await Message.find({
        $or: [
            { senderId: currentUserId },
            { receiverId: currentUserId }
        ]
    }).sort({ createdAt: -1 });

    const contactIdsSet = new Set();
    messages.forEach(msg => {
        if (msg.senderId.toString() !== currentUserId.toString()) {
            contactIdsSet.add(msg.senderId.toString());
        }
        if (msg.receiverId.toString() !== currentUserId.toString()) {
            contactIdsSet.add(msg.receiverId.toString());
        }
    });

    const contactIds = Array.from(contactIdsSet);
    
    // Fetch users info
    const users = await User.find({ _id: { $in: contactIds } }).select(
        '-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires'
    );

    // Keep the order of recent chats
    const usersMap = {};
    users.forEach(u => {
        usersMap[u._id.toString()] = u;
    });

    return contactIds.map(id => usersMap[id]).filter(Boolean);
};

