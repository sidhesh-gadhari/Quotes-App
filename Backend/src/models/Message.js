import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
    {
        senderId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        receiverId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true,
            index: true
        },
        text: {
            type: String,
            required: true
        },
        quoteId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Quote',
            default: null
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Index for query optimization (sorting chronologically per discussion room)
messageSchema.index({ senderId: 1, receiverId: 1, createdAt: 1 });

const Message = mongoose.model('Message', messageSchema);
export default Message;
