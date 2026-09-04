import mongoose from 'mongoose';

const quoteSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, 'Quote core content body or title identifier is required.'],
            trim: true
        },
        author: {
            type: String,
            default: 'Unknown',
            trim: true
        },
        category: {
            type: String,
            required: [true, 'Quote category classification tag is required.'],
            enum: ['Inspirational', 'Motivational', 'Life', 'Success', 'Love', 'Romantic', 'Sad', 'Friendship', 'Funny', 'Business', 'Education'],
            index: true
        },
        type: {
            type: String,
            required: [true, 'Quote content type token is required.'],
            enum: ['Text', 'Image', 'Video'],
            default: 'Text',
            index: true
        },
        status: {
            type: String,
            required: [true, 'Workflow publish status state is required.'],
            enum: ['Published', 'Draft', 'Private'],
            default: 'Draft',
            index: true
        },
        visibility: {
            type: String,
            required: [true, 'Access visibility setting flag is required.'],
            enum: ['Public', 'Private'],
            default: 'Public'
        },
        featured: {
            type: Boolean,
            default: false,
            index: true
        },
        // Media upload storage objects mapping Cloudinary assets
        mediaAsset: {
            url: { type: String, default: null },
            publicId: { type: String, default: null },
            format: { type: String, default: null },
            sizeInBytes: { type: Number, default: null }
        },
        // Audit and multi-tenant tracking references
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Owner tenant workspace linkage assignment is required.'],
            index: true
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Creator account reference assignment is required.']
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Modifier account reference assignment is required.']
        },
        likes: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
            default: []
        },
        views: {
            type: Number,
            default: 0
        },
        downloads: {
            type: Number,
            default: 0
        },
        saves: {
            type: Number,
            default: 0
        },
        shares: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Compound Index Optimization for Dashboard Statistics & Advanced Filtering Toolbar
quoteSchema.index({ ownerId: 1, status: 1, type: 1 });
quoteSchema.index({ ownerId: 1, featured: 1 });
quoteSchema.index({ status: 1, visibility: 1, createdAt: -1 });

const Quote = mongoose.model('Quote', quoteSchema);
export default Quote;