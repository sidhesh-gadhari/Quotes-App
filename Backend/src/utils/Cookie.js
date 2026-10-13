// Helper to parse expiry strings like '3h', '10d', '15m' to milliseconds
const parseExpiry = (expiryStr, defaultMs) => {
    if (!expiryStr) return defaultMs;
    const match = expiryStr.match(/^(\d+)([dhm])$/);
    if (!match) return defaultMs;

    const value = parseInt(match[1], 10);
    const unit = match[2];
    if (unit === 'd') return value * 24 * 60 * 60 * 1000;
    if (unit === 'h') return value * 60 * 60 * 1000;
    if (unit === 'm') return value * 60 * 1000;
    return defaultMs;
};

// Access token cookie options
export const getAccessTokenCookieOptions = () => {
    const maxAge = parseExpiry(process.env.ACCESS_TOKEN_EXPIRY, 7 * 24 * 60 * 60 * 1000); // Default to 7 days
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge
    };
};

// Refresh token cookie options
export const getRefreshTokenCookieOptions = () => {
    const maxAge = parseExpiry(process.env.REFRESH_TOKEN_EXPIRY, 10 * 24 * 60 * 60 * 1000); // Default to 10 days
    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge
    };
};