import bcrypt from 'bcrypt';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import { sanitizeString } from '../utils/Helpers.js';
import { generateAccessToken } from '../utils/Token.js';
import { sanitizeUser } from '../utils/SanitizeUser.js';
import { PASSWORD_SALT_ROUNDS } from '../constants/Index.js';

const client = new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_CALLBACK_URL
);

// Register a new local user
export const signup = async (signupData) => {
    const { name, email, password } = signupData;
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

    const user = await User.create({
        name: cleanedName,
        email: cleanedEmail,
        password: hashedPassword,
        authProvider: 'local'
    });

    return sanitizeUser(user);
};

// Log in a local user
export const login = async (loginCredentials) => {
    const { email, password } = loginCredentials;
    const cleanedEmail = sanitizeString(email).toLowerCase();

    if (!cleanedEmail || !password) {
        throw new ApiError(400, 'Email and password are required.');
    }

    const user = await User.findOne({ email: cleanedEmail });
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

    const token = generateAccessToken({
        _id: user._id,
        role: user.role,
        ownerId: user.ownerId
    });

    return { userObject: sanitizeUser(user), token };
};

// Return the authenticated user
export const getSession = async (currentUserContext) => {
    if (!currentUserContext) {
        throw new ApiError(401, 'Session invalid or user context missing.');
    }
    return currentUserContext;
};

// Process logout
export const logout = async () => {};

// Generate Google Auth URL
export const googleLogin = () => {
    return client.generateAuthUrl({
        access_type: 'offline',
        scope: [
            'https://www.googleapis.com/auth/userinfo.profile',
            'https://www.googleapis.com/auth/userinfo.email'
        ],
        prompt: 'select_account'
    });
};

// Handle Google callback identity confirmation
export const googleCallback = async (code) => {
    if (!code) {
        throw new ApiError(400, 'Authorization code missing.');
    }

    try {
        const { tokens } = await client.getToken(code);
        client.setCredentials(tokens);

        const ticket = await client.verifyIdToken({
            idToken: tokens.id_token,
            audience: process.env.GOOGLE_CLIENT_ID
        });

        const payload = ticket.getPayload();
        
        // Verify Google profile parameters are complete and authentic
        if (!payload || !payload.email || !payload.email_verified) {
            throw new ApiError(401, 'Google account authentication failed or email unverified.');
        }

        const { sub: googleId, email, name, picture } = payload;
        const cleanedEmail = email.toLowerCase();

        // Find existing user
        let user = await User.findOne({ email: cleanedEmail });

        if (user) {
            if (user.authProvider === 'local') {
                throw new ApiError(400, 'This email is registered with a password. Please use local login.');
            }
            if (!user.googleId) {
                user.googleId = googleId;
                await user.save();
            }
        } else {
            // Create Google account
            user = await User.create({
                email: cleanedEmail,
                name: name || 'Google User',
                avatarUrl: picture,
                authProvider: 'google',
                googleId,
                isVerified: true
            });
        }

        // Generate access token
        const token = generateAccessToken({
            _id: user._id,
            role: user.role,
            ownerId: user.ownerId
        });

        return { userObject: sanitizeUser(user), token };
    } catch (error) {
        if (error instanceof ApiError) throw error;
        throw new ApiError(401, 'Google authentication handshake failed.');
    }
};