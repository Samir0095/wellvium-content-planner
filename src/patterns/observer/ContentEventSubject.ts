import type { ContentObserver } from "./ContentObserver";
import type { DomainEvent } from "./types";

/**
 * Subject / Publisher in the Observer Pattern.
 * Maintains registered observers and dispatches domain events without
 * coupling business services to notification storage details.
 */
export class ContentEventSubject {
  private readonly observers = new Set<ContentObserver>();

  public subscribe(observer: ContentObserver): void {
    this.observers.add(observer);
  }

  public unsubscribe(observer: ContentObserver): void {
    this.observers.delete(observer);
  }

  public getObserverCount(): number {
    return this.observers.size;
  }

  public async notify(event: DomainEvent): Promise<void> {
    for (const observer of this.observers) {
      await observer.update(event);
    }
  }
}
