import { ValidationError } from "@/lib/errors";
import type { CreateNotificationInput } from "@/models/notificationModel";
import type { DomainEvent } from "@/patterns/observer/types";
import { NotificationCreator } from "../NotificationCreator";

export class StatusChangedNotificationCreator extends NotificationCreator {
  public createPayload(event: DomainEvent): CreateNotificationInput {
    if (event.type !== "STATUS_CHANGED") {
      throw new ValidationError("Expected STATUS_CHANGED event.");
    }
    return {
      contentIdeaId: event.contentIdeaId,
      eventType: event.type,
      title: "Content Lifecycle Updated",
      message: `"${event.ideaTitle}" moved from ${event.fromStatus} to ${event.toStatus}.`,
    };
  }
}

export class PublicationPublishedNotificationCreator extends NotificationCreator {
  public createPayload(event: DomainEvent): CreateNotificationInput {
    if (event.type !== "PUBLICATION_PUBLISHED") {
      throw new ValidationError("Expected PUBLICATION_PUBLISHED event.");
    }
    return {
      contentIdeaId: event.contentIdeaId,
      publicationId: event.publicationId,
      eventType: event.type,
      title: `Published on ${event.platform}`,
      message: `"${event.ideaTitle}" is now marked as published on ${event.platform}.`,
    };
  }
}

export class DeadlineApproachingNotificationCreator extends NotificationCreator {
  public createPayload(event: DomainEvent): CreateNotificationInput {
    if (event.type !== "DEADLINE_APPROACHING") {
      throw new ValidationError("Expected DEADLINE_APPROACHING event.");
    }
    const dayKey = event.scheduledAt.toISOString().slice(0, 10);
    return {
      contentIdeaId: event.contentIdeaId,
      publicationId: event.publicationId,
      eventType: event.type,
      dedupeKey: `deadline:${event.publicationId}:${dayKey}`,
      title: `Upcoming ${event.platform} Deadline`,
      message: `"${event.ideaTitle}" is scheduled for ${event.platform} on ${event.scheduledAt.toLocaleString(
        "en-US",
        {
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        }
      )}.`,
    };
  }
}

export class GoalAchievedNotificationCreator extends NotificationCreator {
  public createPayload(event: DomainEvent): CreateNotificationInput {
    if (event.type !== "GOAL_ACHIEVED") {
      throw new ValidationError("Expected GOAL_ACHIEVED event.");
    }
    return {
      eventType: event.type,
      dedupeKey: `goal:${event.goalId}`,
      title: "Publishing Goal Achieved",
      message: `Goal "${event.goalTitle}" reached ${event.currentCount}/${event.targetCount} published videos.`,
    };
  }
}
