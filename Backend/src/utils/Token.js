import jwt from 'jsonwebtoken';

// Generate an access token
export const generateAccessToken = (payload) => {
    return jwt.sign(
        payload,
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// Verify an access token
export const verifyAccessToken = (token) => {
    return jwt.verify(token, process.env.JWT_SECRET);
};