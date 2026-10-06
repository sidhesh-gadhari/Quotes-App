import asyncHandler from '../utils/AsyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as authService from '../services/Auth.service.js';
import { getAccessTokenCookieOptions, getRefreshTokenCookieOptions } from '../utils/Cookie.js';

// Local signup
export const signup = asyncHandler(async (req, res) => {
    const newUser = await authService.signup(req.body);
    return res.status(201).json(new ApiResponse(201, newUser, 'User account registered successfully.'));
});

// Local login
export const login = asyncHandler(async (req, res) => {
    const { userObject, accessToken, refreshToken } = await authService.login(req.body);
    res.cookie('accessToken', accessToken, getAccessTokenCookieOptions());
    res.cookie('refreshToken', refreshToken, getRefreshTokenCookieOptions());
    return res.status(200).json(new ApiResponse(200, { ...userObject, token: accessToken }, 'Login successful.'));
});

// Get current session
export const getSession = asyncHandler(async (req, res) => {
    if (!req.user) {
        return res.status(200).json(new ApiResponse(200, null, 'No active session found.'));
    }
    const currentUser = await authService.getSession(req.user);
    return res.status(200).json(new ApiResponse(200, currentUser, 'Session data retrieved successfully.'));
});

// Logout user
export const logout = asyncHandler(async (req, res) => {
    await authService.logout();
    res.clearCookie('accessToken', getAccessTokenCookieOptions());
    res.clearCookie('refreshToken', getRefreshTokenCookieOptions());
    return res.status(200).json(new ApiResponse(200, null, 'Logged out successfully.'));
});

// Redirect to Google Consent Screen
export const googleLogin = asyncHandler(async (req, res) => {
    const { role, mode } = req.query;
    const redirectUrl = authService.googleLogin(role, mode);
    return res.redirect(redirectUrl);
});

// Handle Google OAuth callback
export const googleCallback = asyncHandler(async (req, res) => {
    const { code, state } = req.query;
    try {
        const { userObject, accessToken, refreshToken } = await authService.googleCallback(code, state);
        
        // Set authentication cookies
        res.cookie('accessToken', accessToken, getAccessTokenCookieOptions());
        res.cookie('refreshToken', refreshToken, getRefreshTokenCookieOptions());

        // Redirect to frontend application dashboard with token parameter for robust cross-site auth
        const targetUrl = userObject.role === 'Admin' ? '/admin' : '/quotes';
        return res.redirect(`${process.env.FRONTEND_URL}${targetUrl}?token=${accessToken}`);
    } catch (error) {
        console.error('Google callback error:', error);
        let errorType = 'google_failed';
        if (error.statusCode === 409) {
            errorType = 'email_exists';
        } else if (error.statusCode === 404) {
            errorType = 'account_not_found';
        } else if (error.statusCode === 400 && error.message && error.message.includes('registered with a password')) {
            errorType = 'local_account';
        } else if (error.statusCode === 403) {
            errorType = error.message === 'admin_mismatch' ? 'admin_mismatch' : 'viewer_mismatch';
        }
        return res.redirect(`${process.env.FRONTEND_URL}/login?error=${errorType}`);
    }
});

// Update password
export const updatePassword = asyncHandler(async (req, res) => {
    await authService.updatePassword(req.user._id, req.body);
    return res.status(200).json(new ApiResponse(200, null, 'Password updated successfully.'));
});

// Search user by email address query
export const searchUserByEmail = asyncHandler(async (req, res) => {
    const { email } = req.query;
    if (!email) {
        return res.status(400).json(new ApiResponse(400, null, 'Email query parameter is required.'));
    }
    const user = await authService.searchUserByEmail(email);
    if (!user) {
        return res.status(404).json(new ApiResponse(404, null, 'No user found with the provided email.'));
    }
    return res.status(200).json(new ApiResponse(200, user, 'User found successfully.'));
});

// Search users by query
export const searchUsers = asyncHandler(async (req, res) => {
    const { q } = req.query;
    const users = await authService.searchUsers(q, req.user._id);
    return res.status(200).json(new ApiResponse(200, users, 'Users retrieved successfully.'));
});

// Update user profile details
export const updateProfile = asyncHandler(async (req, res) => {
    const updatedUser = await authService.updateProfile(req.user._id, req.body);
    return res.status(200).json(new ApiResponse(200, updatedUser, 'Profile updated successfully.'));
});

// Delete user account permanently
export const deleteAccount = asyncHandler(async (req, res) => {
    await authService.deleteAccount(req.user._id);
    res.clearCookie('accessToken', getAccessTokenCookieOptions());
    res.clearCookie('refreshToken', getRefreshTokenCookieOptions());
    return res.status(200).json(new ApiResponse(200, null, 'Account deleted successfully.'));
});

// Verify account code controller
export const verifyAccount = asyncHandler(async (req, res) => {
    const { token } = req.body;
    if (!token) {
        return res.status(400).json(new ApiResponse(400, null, 'Verification code is required.'));
    }
    const updatedUser = await authService.verifyAccount(req.user._id, token);
    return res.status(200).json(new ApiResponse(200, updatedUser, 'Account verified successfully.'));
});

// Resend verification code controller
export const resendVerification = asyncHandler(async (req, res) => {
    await authService.resendVerification(req.user._id);
    return res.status(200).json(new ApiResponse(200, null, 'Verification code resent successfully.'));
});

// Retrieve specific user details by ID
export const getUserById = asyncHandler(async (req, res) => {
    const user = await authService.getUserById(req.params.id);
    return res.status(200).json(new ApiResponse(200, user, 'User profile retrieved successfully.'));
});

// Toggle follow/unfollow another user
export const toggleFollowUser = asyncHandler(async (req, res) => {
    const data = await authService.toggleFollowUser(req.user._id, req.params.id);
    return res.status(200).json(new ApiResponse(200, data, 'User follow status toggled.'));
});

// Retrieve mutual friends
export const getMutualFriends = asyncHandler(async (req, res) => {
    const friends = await authService.getMutualFriends(req.user._id);
    return res.status(200).json(new ApiResponse(200, friends, 'Mutual friends retrieved successfully.'));
});


