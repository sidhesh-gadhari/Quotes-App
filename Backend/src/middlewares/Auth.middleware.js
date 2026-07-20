import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/AsyncHandler.js';
import { verifyAccessToken } from '../utils/Token.js';
import { sanitizeUser } from '../utils/SanitizeUser.js';

// Verify user authentication via secure cookie token
export const isAuth = asyncHandler(async (req, res, next) => {
    const token = req.cookies[process.env.COOKIE_NAME];

    if (!token) {
        throw new ApiError(401, 'Authentication required. Please log in.');
    }

    let decoded;

    // Catch only JWT verification failures
    try {
        decoded = verifyAccessToken(token);
    } catch (error) {
        if (error instanceof jwt.TokenExpiredError) {
            throw new ApiError(401, 'Session expired. Please log in again.');
        }
        throw new ApiError(401, 'Invalid authentication token.');
    }

    // Exclude sensitive fields from the database query
    const user = await User.findById(decoded._id).select(
        '-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires'
    );
    
    if (!user) {
        throw new ApiError(401, 'User account no longer exists.');
    }

    // Attach sanitized profile information
    req.user = sanitizeUser(user);
    
    next();
});