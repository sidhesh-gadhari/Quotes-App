import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: [true, 'Email address is required.'],
            trim: true,
            lowercase: true,
            index: true
        },
        password: {
            type: String,
            // Enforces requirement strictly for local accounts, but leaves it optional for federated identities
            required: [
                function () {
                    return this.authProvider === 'local';
                },
                'Password is required for traditional registration workflows.'
            ]
        },
        name: {
            type: String,
            required: [true, 'Display name tracking field is required.'],
            trim: true
        },
        avatarUrl: {
            type: String,
            default: '/Mikey.jpg'
        },
        authProvider: {
            type: String,
            required: [true, 'Authentication strategy type identification is required.'],
            enum: ['local', 'google'],
            default: 'local',
            index: true
        },
        googleId: {
            type: String,
            default: null,
            sparse: true, // Optimizes the index tree by ignoring null entries
            index: true
        },
        role: {
            type: String,
            enum: ['Admin', 'Senior Editor', 'Editor', 'Viewer'],
            default: 'Viewer'
        },
        isVerified: {
            type: Boolean,
            default: function () {
                // Google accounts are inherently pre-verified via Google's ecosystem
                return this.authProvider === 'google';
            }
        },
        verificationToken: {
            type: String,
            default: null
        },
        verificationTokenExpires: {
            type: Date,
            default: null
        },
        passwordResetToken: {
            type: String,
            default: null
        },
        passwordResetExpires: {
            type: Date,
            default: null
        },
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: function () {
                return this._id;
            },
            index: true
        },
        savedQuotes: {
            type: [
                {
                    quoteId: { type: mongoose.Schema.Types.ObjectId, ref: 'Quote', required: true },
                    category: { type: String, enum: ['Text', 'Image', 'Video'], required: true },
                    savedAt: { type: Date, default: Date.now }
                }
            ],
            default: []
        },
        followers: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
            default: []
        },
        following: {
            type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
            default: []
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

// Define compound unique indexes to isolate account roles for identical emails/google credentials
userSchema.index({ email: 1, role: 1 }, { unique: true });
userSchema.index({ googleId: 1, role: 1 }, { 
    unique: true, 
    sparse: true,
    partialFilterExpression: { googleId: { $type: "string" } } 
});

const User = mongoose.model('User', userSchema);
export default User;