import asyncHandler from '../utils/AsyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as settingsService from '../services/Settings.service.js';

export const getSettings = asyncHandler(async (req, res) => {
    const settings = await settingsService.getSettingsByOwner(req.user.ownerId);
    return res.status(200).json(new ApiResponse(200, settings, 'Settings retrieved successfully.'));
});

export const updateSettings = asyncHandler(async (req, res) => {
    const settings = await settingsService.updateSettingsByOwner(req.user.ownerId, req.body);
    return res.status(200).json(new ApiResponse(200, settings, 'Settings updated successfully.'));
});