import { prisma } from "@/lib/prisma";
import type { NotificationDTO } from "@/types/domain";

export interface CreateNotificationInput {
  contentIdeaId?: number | null;
  publicationId?: number | null;
  eventType: string;
  dedupeKey?: string | null;
  title: string;
  message: string;
}

function toNotificationDTO(row: {
  id: number;
  contentIdeaId: number | null;
  publicationId: number | null;
  eventType: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}): NotificationDTO {
  return {
    id: row.id,
    contentIdeaId: row.contentIdeaId,
    publicationId: row.publicationId,
    eventType: row.eventType,
    title: row.title,
    message: row.message,
    isRead: row.isRead,
    createdAt: row.createdAt.toISOString(),
  };
}

export const notificationModel = {
  async create(input: CreateNotificationInput): Promise<NotificationDTO> {
    const row = await prisma.notification.create({
      data: {
        contentIdeaId: input.contentIdeaId ?? null,
        publicationId: input.publicationId ?? null,
        eventType: input.eventType,
        dedupeKey: input.dedupeKey ?? null,
        title: input.title,
        message: input.message,
      },
    });
    return toNotificationDTO(row);
  },

  async createIfNotExistsByDedupeKey(
    input: CreateNotificationInput & { dedupeKey: string }
  ): Promise<NotificationDTO | null> {
    const existing = await prisma.notification.findUnique({
      where: { dedupeKey: input.dedupeKey },
    });
    if (existing) {
      return null;
    }

    const row = await prisma.notification.create({
      data: {
        contentIdeaId: input.contentIdeaId ?? null,
        publicationId: input.publicationId ?? null,
        eventType: input.eventType,
        dedupeKey: input.dedupeKey,
        title: input.title,
        message: input.message,
      },
    });
    return toNotificationDTO(row);
  },

  async listRecent(limit = 20): Promise<NotificationDTO[]> {
    const rows = await prisma.notification.findMany({
      orderBy: { createdAt: "desc" },
      take: limit,
    });
    return rows.map(toNotificationDTO);
  },

  async countUnread(): Promise<number> {
    return prisma.notification.count({
      where: { isRead: false },
    });
  },

  async markAsRead(id: number): Promise<NotificationDTO | null> {
    const existing = await prisma.notification.findUnique({ where: { id } });
    if (!existing) {
      return null;
    }
    const row = await prisma.notification.update({
      where: { id },
      data: { isRead: true },
    });
    return toNotificationDTO(row);
  },

  async markAllAsRead(): Promise<void> {
    await prisma.notification.updateMany({
      where: { isRead: false },
      data: { isRead: true },
    });
  },
};
