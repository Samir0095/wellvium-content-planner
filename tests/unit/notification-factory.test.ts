import { describe, expect, it } from "vitest";
import { ValidationError } from "@/lib/errors";
import { NotificationFactory } from "@/patterns/factory";
import type { DomainEvent } from "@/patterns/observer";

describe("Factory Method Pattern — NotificationFactory (TDD)", () => {
  it("TC-25: builds concrete notification payloads for all four domain event types", () => {
    const factory = new NotificationFactory();

    const statusPayload = factory.buildPayload({
      type: "STATUS_CHANGED",
      contentIdeaId: 1,
      ideaTitle: "Deep Sleep Protocol",
      fromStatus: "IDEA",
      toStatus: "SCRIPTED",
    });
    expect(statusPayload.eventType).toBe("STATUS_CHANGED");
    expect(statusPayload.title).toBe("Content Lifecycle Updated");
    expect(statusPayload.message).toContain("IDEA to SCRIPTED");
    expect(statusPayload.dedupeKey).toBeUndefined();

    const pubPayload = factory.buildPayload({
      type: "PUBLICATION_PUBLISHED",
      contentIdeaId: 1,
      publicationId: 7,
      ideaTitle: "Deep Sleep Protocol",
      platform: "YouTube Shorts",
      publishedUrl: "https://youtube.com/shorts/abc",
    });
    expect(pubPayload.eventType).toBe("PUBLICATION_PUBLISHED");
    expect(pubPayload.title).toBe("Published on YouTube Shorts");
    expect(pubPayload.publicationId).toBe(7);

    const deadlineDate = new Date("2026-12-05T14:30:00.000Z");
    const deadlinePayload = factory.buildPayload({
      type: "DEADLINE_APPROACHING",
      contentIdeaId: 1,
      publicationId: 7,
      ideaTitle: "Deep Sleep Protocol",
      platform: "Instagram Reels",
      scheduledAt: deadlineDate,
    });
    expect(deadlinePayload.eventType).toBe("DEADLINE_APPROACHING");
    expect(deadlinePayload.dedupeKey).toBe("deadline:7:2026-12-05");

    const goalPayload = factory.buildPayload({
      type: "GOAL_ACHIEVED",
      goalId: 3,
      goalTitle: "Weekly Sleep Videos",
      targetCount: 4,
      currentCount: 4,
    });
    expect(goalPayload.eventType).toBe("GOAL_ACHIEVED");
    expect(goalPayload.title).toBe("Publishing Goal Achieved");
    expect(goalPayload.dedupeKey).toBe("goal:3");
    expect(goalPayload.message).toContain("4/4");
  });

  it("TC-26: throws ValidationError when given an unsupported domain event type", () => {
    const factory = new NotificationFactory();
    expect(() =>
      factory.buildPayload({ type: "UNKNOWN_EVENT" } as unknown as DomainEvent)
    ).toThrow(ValidationError);
  });
});
