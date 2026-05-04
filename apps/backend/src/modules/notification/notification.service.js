import { Notification } from "./notification.model.js";

export const notificationService = {
  createNotification: async (data) => {
    console.log("Saving Notification Data:", data);
    if (!data.userId || !data.organizationId) {
      throw new Error("userId and organizationId are required");
    }
    return await Notification.create(data);
  },

  getUserNotifications: async (userId, organizationId) => {
    console.log("Fetching Notifications for:", { userId, organizationId });
    return await Notification.find({ userId, organizationId }).sort({ createdAt: -1 });
  },

  markAsRead: async (notificationId) => {
    return await Notification.findByIdAndUpdate(notificationId, { isRead: true }, { new: true });
  },
};
