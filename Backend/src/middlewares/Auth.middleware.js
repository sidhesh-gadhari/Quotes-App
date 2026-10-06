import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/AsyncHandler.js';
import { verifyAccessToken, verifyRefreshToken, generateAccessToken } from '../utils/Token.js';
import { sanitizeUser } from '../utils/SanitizeUser.js';
import { getAccessTokenCookieOptions } from '../utils/Cookie.js';

// Verify user authentication with silent refresh logic
export const isAuth = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    const accessToken = req.cookies?.accessToken || bearerToken;
    const refreshToken = req.cookies?.refreshToken;

    let userId = null;

    if (accessToken) {
        try {
            const decoded = verifyAccessToken(accessToken);
            userId = decoded._id;
        } catch (error) {
            // If access token is expired, we fall back to check the refresh token
            if (!(error instanceof jwt.TokenExpiredError)) {
                // If token is malformed, clear cookies and error out
                res.clearCookie('accessToken', getAccessTokenCookieOptions());
            }
        }
    }

    // If access token was missing or expired, attempt refresh via refresh token
    if (!userId && refreshToken) {
        try {
            const decodedRefresh = verifyRefreshToken(refreshToken);
            userId = decodedRefresh._id;

            // Retrieve user profile to re-verify identity
            const user = await User.findById(userId).select('-password');
            if (user) {
                // Issue a new access token
                const newAccessToken = generateAccessToken({
                    _id: user._id,
                    role: user.role,
                    ownerId: user.ownerId
                });
                res.cookie('accessToken', newAccessToken, getAccessTokenCookieOptions());
                req.user = sanitizeUser(user);
                return next();
            }
        } catch (error) {
            // Refresh token is expired or invalid
        }
    }

    if (userId) {
        const user = await User.findById(userId).select(
            '-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires'
        );
        if (user) {
            req.user = sanitizeUser(user);
            return next();
        }
    }

    throw new ApiError(401, 'Authentication required. Please log in.');
});

// Optional auth verification - sets req.user to null instead of throwing 401
export const isAuthOptional = asyncHandler(async (req, res, next) => {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    const bearerToken = authHeader && authHeader.startsWith('Bearer ') ? authHeader.split(' ')[1] : null;
    const accessToken = req.cookies?.accessToken || bearerToken;
    const refreshToken = req.cookies?.refreshToken;

    let userId = null;

    if (accessToken) {
        try {
            const decoded = verifyAccessToken(accessToken);
            userId = decoded._id;
        } catch (error) {
            if (!(error instanceof jwt.TokenExpiredError)) {
                res.clearCookie('accessToken', getAccessTokenCookieOptions());
            }
        }
    }

    if (!userId && refreshToken) {
        try {
            const decodedRefresh = verifyRefreshToken(refreshToken);
            userId = decodedRefresh._id;

            const user = await User.findById(userId).select('-password');
            if (user) {
                const newAccessToken = generateAccessToken({
                    _id: user._id,
                    role: user.role,
                    ownerId: user.ownerId
                });
                res.cookie('accessToken', newAccessToken, getAccessTokenCookieOptions());
                req.user = sanitizeUser(user);
                return next();
            }
        } catch (error) {
            // Silent ignore
        }
    }

    if (userId) {
        const user = await User.findById(userId).select(
            '-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires'
        );
        if (user) {
            req.user = sanitizeUser(user);
            return next();
        }
    }

    req.user = null;
    next();
});

// Restrict access to verified email account holders only
export const isVerifiedUser = asyncHandler(async (req, res, next) => {
    if (!req.user) {
        throw new ApiError(401, 'Authentication required. Please log in.');
    }
    if (!req.user.isVerified) {
        throw new ApiError(403, 'Email address is not verified. Please verify your account.');
    }
    next();
});