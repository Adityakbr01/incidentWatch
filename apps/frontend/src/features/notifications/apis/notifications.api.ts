import api from "@/src/lib/api";
import { Notification } from "../types";

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function fetchNotifications(): Promise<Notification[]> {
  const { data } = await api.get<ApiResponse<Notification[]>>("/notifications");
  return data.data || [];
}

export async function markNotificationAsRead(id: string): Promise<void> {
  await api.patch(`/notifications/${id}/read`);
}
