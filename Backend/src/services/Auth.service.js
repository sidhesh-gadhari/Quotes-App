import bcrypt from 'bcrypt';
import crypto from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { sendVerificationEmail } from '../config/Mailer.js';
import { sanitizeString } from '../utils/Helpers.js';
import { generateAccessToken, generateRefreshToken } from '../utils/Token.js';
import { sanitizeUser } from '../utils/SanitizeUser.js';
import { PASSWORD_SALT_ROUNDS } from '../constants/Index.js';
import { deleteFromCloudinary, getPublicIdFromUrl } from '../utils/Cloudinary.js';

const client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID?.trim(),
    process.env.GOOGLE_CLIENT_SECRET?.trim(),
    process.env.GOOGLE_CALLBACK_URL?.trim()
);

// Register a new local user
export const signup = async (signupData) => {
    const { name, email, password, role } = signupData;
    const cleanedName = sanitizeString(name);
    const cleanedEmail = sanitizeString(email).toLowerCase();

    if (!cleanedName || !cleanedEmail || !password) {
        throw new ApiError(400, 'Name, email, and password fields are all required.');
    }

    const existingUser = await User.findOne({ email: cleanedEmail });
    if (existingUser) {
        throw new ApiError(409, 'An account with this email address already exists.');
    }

    if (password.length < 8) {
        throw new ApiError(400, 'Password must be at least 8 characters long.');
    }

    const hashedPassword = await bcrypt.hash(password, PASSWORD_SALT_ROUNDS);
 
    const verificationCode = crypto.randomInt(100000, 1000000).toString();
    const verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
 
    const user = await User.create({
        name: cleanedName,
        email: cleanedEmail,
        password: hashedPassword,
        authProvider: 'local',
        role: role === 'Admin' ? 'Admin' : 'Viewer',
        isVerified: false,
        verificationToken: verificationCode,
        verificationTokenExpires
    });
 
    try {
        await sendVerificationEmail(cleanedEmail, verificationCode);
    } catch (mailError) {
        console.error('Failed to send verification email during signup:', mailError);
    }
 
    return sanitizeUser(user);
};

// Log in a local user
export const login = async (loginCredentials) => {
    const { email, password, role } = loginCredentials;
    const cleanedEmail = sanitizeString(email).toLowerCase();

    if (!cleanedEmail || !password) {
        throw new ApiError(400, 'Email and password are required.');
    }

    const query = { email: cleanedEmail };
    if (role) {
        query.role = role;
    }
    const user = await User.findOne(query);
    if (!user) {
        throw new ApiError(401, 'Invalid email or password.');
    }

    if (user.authProvider !== 'local') {
        throw new ApiError(400, `This email is linked to a Google account. Please use Google Login instead.`);
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new ApiError(401, 'Invalid email or password.');
    }

    const accessToken = generateAccessToken({
        _id: user._id,
        role: user.role,
        ownerId: user.ownerId
    });

    const refreshToken = generateRefreshToken({
        _id: user._id
    });

    return { userObject: sanitizeUser(user), accessToken, refreshToken };
};

// Return the authenticated user
export const getSession = async (currentUserContext) => {
    if (!currentUserContext) {
        throw new ApiError(401, 'Session invalid or user context missing.');
    }
    const user = await User.findById(currentUserContext._id)
        .populate('followers', 'name email avatarUrl role')
        .populate('following', 'name email avatarUrl role');
    return sanitizeUser(user);
};

// Process logout
export const logout = async () => {};

// Generate Google Auth URL
export const googleLogin = (role, mode) => {
    const stateString = `${role || 'Viewer'}:${mode || 'login'}`;
    return client.generateAuthUrl({
        access_type: 'offline',
        scope: [
            'https://www.googleapis.com/auth/userinfo.profile',
            'https://www.googleapis.com/auth/userinfo.email'
        ],
        prompt: 'select_account',
        state: stateString
    });
};

// Handle Google callback identity confirmation
export const googleCallback = async (code, state) => {
    if (!code) {
        throw new ApiError(400, 'Authorization code missing.');
    }

    try {
        const { tokens } = await client.getToken(code);
        client.setCredentials(tokens);

        const ticket = await client.verifyIdToken({
            idToken: tokens.id_token,
            audience: process.env.GOOGLE_CLIENT_ID?.trim()
        });

        const payload = ticket.getPayload();
        
        // Verify Google profile parameters are complete and authentic
        if (!payload || !payload.email || !payload.email_verified) {
            throw new ApiError(401, 'Google account authentication failed or email unverified.');
        }

        const { sub: googleId, email, name, picture } = payload;
        const cleanedEmail = email.toLowerCase();
        
        let targetRole = 'Viewer';
        let mode = 'login';
        if (state) {
            if (state.includes(':')) {
                const parts = state.split(':');
                targetRole = parts[0];
                mode = parts[1];
            } else {
                targetRole = state;
            }
        }

        // Find existing user with matching email
        let user = await User.findOne({ email: cleanedEmail });

        if (mode === 'signup') {
            if (user) {
                throw new ApiError(409, 'An account with this email address already exists.');
            }
            // Create Google account for this target role
            user = await User.create({
                email: cleanedEmail,
                name: name || 'Google User',
                avatarUrl: picture,
                authProvider: 'google',
                googleId,
                role: targetRole,
                isVerified: true
            });
        } else {
            // mode === 'login'
            if (!user) {
                throw new ApiError(404, 'Account does not exist. Please register first.');
            }
            if (user.authProvider === 'local') {
                throw new ApiError(400, 'This email is registered with a password. Please use local login.');
            }
            
            // Check for role mismatch and throw error
            if (user.role !== targetRole) {
                if (user.role === 'Admin') {
                    throw new ApiError(403, 'admin_mismatch');
                } else {
                    throw new ApiError(403, 'viewer_mismatch');
                }
            }

            if (!user.googleId) {
                user.googleId = googleId;
                await user.save();
            }
        }

        // Generate access and refresh tokens
        const accessToken = generateAccessToken({
            _id: user._id,
            role: user.role,
            ownerId: user.ownerId
        });

        const refreshToken = generateRefreshToken({
            _id: user._id
        });

        return { userObject: sanitizeUser(user), accessToken, refreshToken };
    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(401, 'Google authentication handshake failed.');
    }
};

// Update password for local users
export const updatePassword = async (userId, passwordData) => {
    const { currentPassword, newPassword } = passwordData;
    if (!currentPassword || !newPassword) {
        throw new ApiError(400, 'Current password and new password are required.');
    }

    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(404, 'User account not found.');
    }

    if (user.authProvider !== 'local') {
        throw new ApiError(400, 'Google OAuth accounts cannot change passwords.');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
    if (!isPasswordValid) {
        throw new ApiError(400, 'Incorrect current password.');
    }

    if (newPassword.length < 8) {
        throw new ApiError(400, 'New password must be at least 8 characters long.');
    }

    user.password = await bcrypt.hash(newPassword, PASSWORD_SALT_ROUNDS);
    await user.save();
    return true;
};

// Search user by email address
export const searchUserByEmail = async (email) => {
    const cleanedEmail = sanitizeString(email).toLowerCase();
    const user = await User.findOne({ email: cleanedEmail }).select(
        '-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires'
    );
    return user;
};

// Search users by name or email
export const searchUsers = async (queryText, currentUserId) => {
    const filter = {};
    if (currentUserId) {
        filter._id = { $ne: currentUserId };
    }
    if (!queryText || queryText.trim() === '') {
        return await User.find(filter).select(
            '-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires'
        );
    }
    const searchRegex = new RegExp(queryText.trim(), 'i');
    return await User.find({
        ...filter,
        $or: [
            { name: searchRegex },
            { email: searchRegex }
        ]
    }).select(
        '-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires'
    );
};

// Update user profile details
export const updateProfile = async (userId, profileData) => {
    const { name, email, avatarUrl, role } = profileData;
    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(404, 'User account not found.');
    }

    if (name) user.name = sanitizeString(name);
    if (role) user.role = role;
    if (email) {
        const cleanedEmail = sanitizeString(email).toLowerCase();
        const existing = await User.findOne({ email: cleanedEmail, _id: { $ne: userId } });
        if (existing) {
            throw new ApiError(409, 'An account with this email address already exists.');
        }
        user.email = cleanedEmail;
    }
    if (avatarUrl && avatarUrl !== user.avatarUrl) {
        if (user.avatarUrl && user.avatarUrl.includes('res.cloudinary.com')) {
            const oldPublicId = getPublicIdFromUrl(user.avatarUrl);
            if (oldPublicId) {
                deleteFromCloudinary(oldPublicId, 'Image').catch(err => {
                    console.error('Failed to delete old avatar from Cloudinary:', err);
                });
            }
        }
        user.avatarUrl = avatarUrl;
    }

    await user.save();
    return sanitizeUser(user);
};

// Delete user account permanently
export const deleteAccount = async (userId) => {
    const user = await User.findById(userId);
    if (user && user.avatarUrl && user.avatarUrl.includes('res.cloudinary.com')) {
        const publicId = getPublicIdFromUrl(user.avatarUrl);
        if (publicId) {
            await deleteFromCloudinary(publicId, 'Image');
        }
    }
    await User.deleteOne({ _id: userId });
    return true;
};

// Verify user account with the sent token/code
export const verifyAccount = async (userId, verificationToken) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(404, 'User account not found.');
    }
    if (user.isVerified) {
        throw new ApiError(400, 'This account is already verified.');
    }
    if (user.verificationToken !== verificationToken) {
        throw new ApiError(400, 'Invalid verification code.');
    }
    if (user.verificationTokenExpires < new Date()) {
        throw new ApiError(400, 'Verification code has expired. Please request a new one.');
    }

    user.isVerified = true;
    user.verificationToken = null;
    user.verificationTokenExpires = null;
    await user.save();

    return sanitizeUser(user);
};

// Resend verification code
export const resendVerification = async (userId) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(404, 'User account not found.');
    }
    if (user.isVerified) {
        throw new ApiError(400, 'This account is already verified.');
    }

    const verificationCode = crypto.randomInt(100000, 1000000).toString();
    user.verificationToken = verificationCode;
    user.verificationTokenExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    await user.save();

    await sendVerificationEmail(user.email, verificationCode);
    return true;
};

// Get user by ID
export const getUserById = async (userId) => {
    const user = await User.findById(userId)
        .populate('followers', 'name email avatarUrl role')
        .populate('following', 'name email avatarUrl role');
    if (!user) {
        throw new ApiError(404, 'User account not found.');
    }
    return sanitizeUser(user);
};

// Toggle follow/unfollow another user
export const toggleFollowUser = async (currentUserId, targetUserId) => {
    if (currentUserId.toString() === targetUserId.toString()) {
        throw new ApiError(400, 'You cannot follow yourself.');
    }
    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!currentUser || !targetUser) {
        throw new ApiError(404, 'User account not found.');
    }

    if (!currentUser.following) currentUser.following = [];
    if (!targetUser.followers) targetUser.followers = [];

    const followingIndex = currentUser.following.indexOf(targetUserId);
    if (followingIndex === -1) {
        // Follow B
        currentUser.following.push(targetUserId);
        targetUser.followers.push(currentUserId);
    } else {
        // Unfollow B
        currentUser.following.splice(followingIndex, 1);
        const followerIndex = targetUser.followers.indexOf(currentUserId);
        if (followerIndex !== -1) {
            targetUser.followers.splice(followerIndex, 1);
        }
    }

    await currentUser.save();
    await targetUser.save();

    const populatedCurrentUser = await User.findById(currentUserId)
        .populate('followers', 'name email avatarUrl role')
        .populate('following', 'name email avatarUrl role');
    const populatedTargetUser = await User.findById(targetUserId)
        .populate('followers', 'name email avatarUrl role')
        .populate('following', 'name email avatarUrl role');

    return {
        currentUser: sanitizeUser(populatedCurrentUser),
        targetUser: sanitizeUser(populatedTargetUser)
    };
};

// Retrieve mutual friends (mutual follows)
export const getMutualFriends = async (userId) => {
    const user = await User.findById(userId);
    if (!user) {
        throw new ApiError(404, 'User account not found.');
    }
    
    const followers = user.followers || [];
    const following = user.following || [];
    
    // Find intersection of followers and following (mutual follows)
    const mutualIds = following.filter(fId => followers.some(folId => folId.toString() === fId.toString()));
    
    const mutualUsers = await User.find({ _id: { $in: mutualIds } });
    return mutualUsers.map(u => sanitizeUser(u));
};

