import asyncHandler from "../../utils/Error/asyncHandler.js";
import { ApiResponse } from "../../utils/Error/ApiResponse.js";
import { ApiError } from "../../utils/Error/ApiError.js";
import { notificationService } from "./notification.service.js";

// @desc    Get all notifications for logged-in user
// @route   GET /api/v1/notifications
// @access  Private
export const getNotifications = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const organizationId = req.member.organizationId;

  if (!organizationId) {
    throw new ApiError(403, "Organization context missing");
  }

  const notifications = await notificationService.getUserNotifications(userId, organizationId);

  return res
    .status(200)
    .json(new ApiResponse(200, notifications, "Notifications fetched successfully"));
});

// @desc    Mark notification as read
// @route   PATCH /api/v1/notifications/:id/read
// @access  Private
export const markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const notification = await notificationService.markAsRead(id);

  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }

  return res.status(200).json(new ApiResponse(200, notification, "Notification marked as read"));
});
