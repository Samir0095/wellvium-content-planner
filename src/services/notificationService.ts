import { NotFoundError } from "@/lib/errors";
import { notificationModel } from "@/models/notificationModel";
import { parsePositiveIntId } from "@/models/validators";
import type { NotificationDTO } from "@/types/domain";

export const notificationService = {
  async listNotifications(): Promise<{
    notifications: NotificationDTO[];
    unreadCount: number;
  }> {
    const [notifications, unreadCount] = await Promise.all([
      notificationModel.listRecent(25),
      notificationModel.countUnread(),
    ]);
    return { notifications, unreadCount };
  },

  async markAsRead(rawId: string | number): Promise<NotificationDTO> {
    const id = parsePositiveIntId(rawId, "notificationId");
    const updated = await notificationModel.markAsRead(id);
    if (!updated) {
      throw new NotFoundError(`Notification #${id} not found.`);
    }
    return updated;
  },

  async markAllAsRead(): Promise<void> {
    await notificationModel.markAllAsRead();
  },
};
