import { notificationModel } from "@/models/notificationModel";
import { NotificationFactory } from "@/patterns/factory";
import type { ContentObserver } from "./ContentObserver";
import type { DomainEvent } from "./types";

/**
 * Concrete Observer that persists local in-app notifications in SQLite.
 * Delegates notification payload instantiation to NotificationFactory (Factory Method).
 */
export class InAppNotificationObserver implements ContentObserver {
  private readonly factory: NotificationFactory;

  constructor(factory = new NotificationFactory()) {
    this.factory = factory;
  }

  public async update(event: DomainEvent): Promise<void> {
    const payload = this.factory.buildPayload(event);

    if (payload.dedupeKey) {
      await notificationModel.createIfNotExistsByDedupeKey({
        ...payload,
        dedupeKey: payload.dedupeKey,
      });
      return;
    }

    await notificationModel.create(payload);
  }
}
