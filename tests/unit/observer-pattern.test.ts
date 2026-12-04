import { describe, expect, it, vi } from "vitest";
import {
  ContentEventSubject,
  type ContentObserver,
  type DomainEvent,
} from "@/patterns/observer";

describe("Observer Pattern — ContentEventSubject", () => {
  it("TC-21: subscribes, notifies all registered observers, and stops notifying after unsubscribe", async () => {
    const subject = new ContentEventSubject();
    const receivedA: DomainEvent[] = [];
    const receivedB: DomainEvent[] = [];

    const observerA: ContentObserver = {
      update: vi.fn(async (event) => {
        receivedA.push(event);
      }),
    };
    const observerB: ContentObserver = {
      update: vi.fn(async (event) => {
        receivedB.push(event);
      }),
    };

    subject.subscribe(observerA);
    subject.subscribe(observerB);
    expect(subject.getObserverCount()).toBe(2);

    const event1: DomainEvent = {
      type: "STATUS_CHANGED",
      contentIdeaId: 1,
      ideaTitle: "Deep Sleep Tips",
      fromStatus: "IDEA",
      toStatus: "SCRIPTED",
    };

    await subject.notify(event1);
    expect(receivedA).toHaveLength(1);
    expect(receivedB).toHaveLength(1);

    subject.unsubscribe(observerA);
    expect(subject.getObserverCount()).toBe(1);

    const event2: DomainEvent = {
      type: "PUBLICATION_PUBLISHED",
      contentIdeaId: 1,
      publicationId: 10,
      ideaTitle: "Deep Sleep Tips",
      platform: "YouTube Shorts",
      publishedUrl: "https://youtube.com/shorts/demo",
    };

    await subject.notify(event2);
    expect(receivedA).toHaveLength(1);
    expect(receivedB).toHaveLength(2);
    expect(receivedB[1].type).toBe("PUBLICATION_PUBLISHED");
  });
});
