// Cookie options configured for environment
export const getCookieOptions = () => {
    const match = (process.env.JWT_EXPIRES_IN || '7d').match(/^(\d+)([dhm])$/);
    let maxAge = 7 * 24 * 60 * 60 * 1000;

    if (match) {
        const value = parseInt(match[1], 10);
        const unit = match[2];
        if (unit === 'd') maxAge = value * 24 * 60 * 60 * 1000;
        if (unit === 'h') maxAge = value * 60 * 60 * 1000;
        if (unit === 'm') maxAge = value * 60 * 1000;
    }

    return {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge
    };
};