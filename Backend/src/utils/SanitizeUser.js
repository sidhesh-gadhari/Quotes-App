/**
 * Remove sensitive fields from a user document or object
 */
export const sanitizeUser = (user) => {
    if (!user) return null;

    const userObject = typeof user.toObject === 'function' ? user.toObject() : { ...user };

    delete userObject.password;
    delete userObject.verificationToken;
    delete userObject.verificationTokenExpires;
    delete userObject.passwordResetToken;
    delete userObject.passwordResetExpires;

    return userObject;
};