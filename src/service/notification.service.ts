import { api } from "@/lib/axios";
import { ApiResponse } from "@/type/auth.type";
import { Notification } from "@/type/notification.type";

export const notificationService = {
  async list() {
    const { data } = await api.get<ApiResponse<Notification[]>>("/notifications");
    return data.data;
  },

  async markAsRead(id: number) {
    const { data } = await api.patch<ApiResponse<{ id: number; isRead: boolean }>>(
      `/notifications/${id}/read`
    );
    return data.data;
  },
};
