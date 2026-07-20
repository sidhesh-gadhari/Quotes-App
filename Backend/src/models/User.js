import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: [true, 'Email address is required.'],
            unique: true,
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
            default: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'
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
            unique: true,
            default: null,
            sparse: true, // Optimizes the index tree by ignoring null entries
            index: true
        },
        role: {
            type: String,
            enum: ['Admin', 'Senior Editor', 'Editor', 'Viewer'],
            default: 'Admin'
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
        }
    },
    {
        timestamps: true,
        versionKey: false
    }
);

const User = mongoose.model('User', userSchema);
export default User;