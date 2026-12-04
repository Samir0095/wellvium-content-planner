import { notificationModel } from "@/models/notificationModel";
import type { ContentObserver } from "./ContentObserver";
import type { DomainEvent } from "./types";

/**
 * Concrete Observer that persists local in-app notifications in SQLite.
 * Prevents duplicate deadline reminders using a deterministic dedupeKey.
 */
export class InAppNotificationObserver implements ContentObserver {
  public async update(event: DomainEvent): Promise<void> {
    switch (event.type) {
      case "STATUS_CHANGED": {
        await notificationModel.create({
          contentIdeaId: event.contentIdeaId,
          eventType: event.type,
          title: "Content Lifecycle Updated",
          message: `"${event.ideaTitle}" moved from ${event.fromStatus} to ${event.toStatus}.`,
        });
        return;
      }

      case "PUBLICATION_PUBLISHED": {
        await notificationModel.create({
          contentIdeaId: event.contentIdeaId,
          publicationId: event.publicationId,
          eventType: event.type,
          title: `Published on ${event.platform}`,
          message: `"${event.ideaTitle}" is now marked as published on ${event.platform}.`,
        });
        return;
      }

      case "DEADLINE_APPROACHING": {
        const dayKey = event.scheduledAt.toISOString().slice(0, 10);
        const dedupeKey = `deadline:${event.publicationId}:${dayKey}`;
        await notificationModel.createIfNotExistsByDedupeKey({
          contentIdeaId: event.contentIdeaId,
          publicationId: event.publicationId,
          eventType: event.type,
          dedupeKey,
          title: `Upcoming ${event.platform} Deadline`,
          message: `"${event.ideaTitle}" is scheduled for ${event.platform} on ${event.scheduledAt.toLocaleString("en-US", {
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}.`,
        });
        return;
      }
    }
  }
}
