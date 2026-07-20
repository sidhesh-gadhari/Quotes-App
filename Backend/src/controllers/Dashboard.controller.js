import asyncHandler from '../utils/AsyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import * as dashboardService from '../services/Dashboard.service.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
    const data = await dashboardService.getDashboardStats(req.user.ownerId);
    return res.status(200).json(new ApiResponse(200, data, 'Dashboard stats retrieved successfully.'));
});