import type { DomainEvent } from "./types";

/**
 * Observer interface for in-application domain event subscribers.
 */
export interface ContentObserver {
  update(event: DomainEvent): Promise<void>;
}
