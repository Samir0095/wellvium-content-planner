import { beforeEach, describe, expect, it, vi } from "vitest";
import { ValidationError } from "@/lib/errors";

vi.mock("@/models/goalModel", () => ({
  goalModel: {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    deleteById: vi.fn(),
    countMatchingPublished: vi.fn(),
    getPillarCounts: vi.fn(),
  },
}));

vi.mock("@/patterns/observer", () => ({
  contentEventSubject: {
    notify: vi.fn(async () => {}),
  },
}));

import { goalModel } from "@/models/goalModel";
import { contentEventSubject } from "@/patterns/observer";
import { goalService } from "@/services/goalService";

describe("TC-28 & TC-29: Publishing Goals & Pillar Balance Service (TDD with Mocks)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("rejects non-positive targetCount and inverted date ranges", async () => {
    await expect(
      goalService.createGoal({
        title: "Invalid Target",
        category: "ALL",
        platform: "ALL",
        targetCount: 0,
        periodStart: "2026-12-01",
        periodEnd: "2026-12-07",
      })
    ).rejects.toThrow(ValidationError);

    await expect(
      goalService.createGoal({
        title: "Invalid Dates",
        category: "ALL",
        platform: "ALL",
        targetCount: 3,
        periodStart: "2026-12-10",
        periodEnd: "2026-12-01",
      })
    ).rejects.toThrow(ValidationError);
  });

  it("computes goal progress, 5-pillar balance, and emits GOAL_ACHIEVED via Observer", async () => {
    vi.mocked(goalModel.findAll).mockResolvedValue([
      {
        id: 1,
        title: "Weekly Sleep Goal",
        category: "Sleep & Recovery",
        platform: "ALL",
        targetCount: 4,
        periodStart: "2026-12-01T00:00:00.000Z",
        periodEnd: "2026-12-07T23:59:59.999Z",
        notes: "",
        createdAt: "2026-12-01T00:00:00.000Z",
        updatedAt: "2026-12-01T00:00:00.000Z",
      },
      {
        id: 2,
        title: "YouTube Launch Goal",
        category: "ALL",
        platform: "YouTube Shorts",
        targetCount: 2,
        periodStart: "2026-12-01T00:00:00.000Z",
        periodEnd: "2026-12-07T23:59:59.999Z",
        notes: "Consistency sprint",
        createdAt: "2026-12-01T00:00:00.000Z",
        updatedAt: "2026-12-01T00:00:00.000Z",
      },
    ]);

    vi.mocked(goalModel.countMatchingPublished)
      .mockResolvedValueOnce(2) // Goal 1: 2/4 = 50%
      .mockResolvedValueOnce(2); // Goal 2: 2/2 = 100% -> achieved!

    vi.mocked(goalModel.getPillarCounts).mockResolvedValue([
      { category: "Brain Health & Psychology", totalIdeas: 2, publishedVideos: 1 },
      { category: "Human Body & Health Facts", totalIdeas: 1, publishedVideos: 0 },
      { category: "Sleep & Recovery", totalIdeas: 3, publishedVideos: 2 },
      { category: "Nutrition & Fitness", totalIdeas: 1, publishedVideos: 0 },
      { category: "Healthy Habits & Lifestyle", totalIdeas: 1, publishedVideos: 0 },
    ]);

    const overview = await goalService.getGoalsOverview();
    expect(overview.goals).toHaveLength(2);
    expect(overview.goals[0].currentCount).toBe(2);
    expect(overview.goals[0].progressPercentage).toBe(50);
    expect(overview.goals[0].isAchieved).toBe(false);

    expect(overview.goals[1].currentCount).toBe(2);
    expect(overview.goals[1].progressPercentage).toBe(100);
    expect(overview.goals[1].isAchieved).toBe(true);

    expect(overview.pillarBalance).toHaveLength(5);
    expect(contentEventSubject.notify).toHaveBeenCalledTimes(1);
    expect(contentEventSubject.notify).toHaveBeenCalledWith({
      type: "GOAL_ACHIEVED",
      goalId: 2,
      goalTitle: "YouTube Launch Goal",
      targetCount: 2,
      currentCount: 2,
    });
  });
});
