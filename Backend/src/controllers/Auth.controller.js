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
    return res.status(200).json(new ApiResponse(200, userObject, 'Login successful.'));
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
    const redirectUrl = authService.googleLogin();
    return res.redirect(redirectUrl);
});

// Handle Google OAuth callback
export const googleCallback = asyncHandler(async (req, res) => {
    const { code } = req.query;
    const { userObject, accessToken, refreshToken } = await authService.googleCallback(code);
    
    // Set authentication cookies
    res.cookie('accessToken', accessToken, getAccessTokenCookieOptions());
    res.cookie('refreshToken', refreshToken, getRefreshTokenCookieOptions());

    // Redirect to frontend application dashboard
    return res.redirect(`${process.env.FRONTEND_URL}/admin`);
});

// Update password
export const updatePassword = asyncHandler(async (req, res) => {
    await authService.updatePassword(req.user._id, req.body);
    return res.status(200).json(new ApiResponse(200, null, 'Password updated successfully.'));
});