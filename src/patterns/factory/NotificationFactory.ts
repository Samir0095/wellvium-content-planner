import { ValidationError } from "@/lib/errors";
import type { CreateNotificationInput } from "@/models/notificationModel";
import type { DomainEvent } from "@/patterns/observer/types";
import { NotificationCreator } from "./NotificationCreator";
import {
  DeadlineApproachingNotificationCreator,
  GoalAchievedNotificationCreator,
  PublicationPublishedNotificationCreator,
  StatusChangedNotificationCreator,
} from "./creators/NotificationCreators";

const CREATOR_REGISTRY: Record<DomainEvent["type"], NotificationCreator> = {
  STATUS_CHANGED: new StatusChangedNotificationCreator(),
  PUBLICATION_PUBLISHED: new PublicationPublishedNotificationCreator(),
  DEADLINE_APPROACHING: new DeadlineApproachingNotificationCreator(),
  GOAL_ACHIEVED: new GoalAchievedNotificationCreator(),
};

/**
 * Factory selecting the appropriate NotificationCreator for a domain event.
 */
export class NotificationFactory {
  public getCreator(eventType: DomainEvent["type"]): NotificationCreator {
    const creator = CREATOR_REGISTRY[eventType];
    if (!creator) {
      throw new ValidationError(`Unsupported domain event type: ${String(eventType)}`);
    }
    return creator;
  }

  public buildPayload(event: DomainEvent): CreateNotificationInput {
    const creator = this.getCreator(event.type);
    return creator.createPayload(event);
  }
}
