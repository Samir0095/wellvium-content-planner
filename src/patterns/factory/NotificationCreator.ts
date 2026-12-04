import type { CreateNotificationInput } from "@/models/notificationModel";
import type { DomainEvent } from "@/patterns/observer/types";

/**
 * Abstract Creator in the Factory Method Pattern (Creational).
 * Concrete subclasses encapsulate payload construction for one domain event type.
 */
export abstract class NotificationCreator {
  public abstract createPayload(event: DomainEvent): CreateNotificationInput;
}
