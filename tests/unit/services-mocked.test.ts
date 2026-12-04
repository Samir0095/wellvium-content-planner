import { beforeEach, describe, expect, it, vi } from "vitest";
import { ConflictError, NotFoundError } from "@/lib/errors";
import { InvalidStateTransitionError } from "@/patterns/state";

vi.mock("@/models/contentIdeaModel", () => ({
  contentIdeaModel: {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateStatus: vi.fn(),
    deleteById: vi.fn(),
  },
}));

vi.mock("@/models/publicationModel", () => ({
  publicationModel: {
    findAll: vi.fn(),
    findById: vi.fn(),
    findExistingPlatformsForIdea: vi.fn(),
    createManyForPlatforms: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock("@/patterns/observer", () => ({
  contentEventSubject: {
    notify: vi.fn(async () => {}),
  },
}));

import { contentIdeaModel } from "@/models/contentIdeaModel";
import { publicationModel } from "@/models/publicationModel";
import { contentEventSubject } from "@/patterns/observer";
import { ideaService } from "@/services/ideaService";
import { publishingService } from "@/services/publishingService";

describe("TC-27: Isolated Service Unit Tests with Mocked DB & Event Bus", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("transitions idea status via State Pattern and notifies Observer without hitting SQLite", async () => {
    vi.mocked(contentIdeaModel.findById).mockResolvedValue({
      id: 42,
      title: "Mocked Idea",
      description: "",
      category: "Sleep & Recovery",
      priority: "HIGH",
      status: "IDEA",
      allowedNextStatuses: ["SCRIPTED"],
      createdAt: "2026-12-04T00:00:00.000Z",
      updatedAt: "2026-12-04T00:00:00.000Z",
    });

    vi.mocked(contentIdeaModel.updateStatus).mockResolvedValue({
      id: 42,
      title: "Mocked Idea",
      description: "",
      category: "Sleep & Recovery",
      priority: "HIGH",
      status: "SCRIPTED",
      allowedNextStatuses: ["READY_FOR_PUBLISHING"],
      createdAt: "2026-12-04T00:00:00.000Z",
      updatedAt: "2026-12-04T00:00:00.000Z",
    });

    const result = await ideaService.transitionIdeaStatus(42, "SCRIPTED");
    expect(result.status).toBe("SCRIPTED");
    expect(contentIdeaModel.updateStatus).toHaveBeenCalledWith(42, "SCRIPTED");
    expect(contentEventSubject.notify).toHaveBeenCalledWith({
      type: "STATUS_CHANGED",
      contentIdeaId: 42,
      ideaTitle: "Mocked Idea",
      fromStatus: "IDEA",
      toStatus: "SCRIPTED",
    });
  });

  it("throws NotFoundError and InvalidStateTransitionError cleanly using mocked models", async () => {
    vi.mocked(contentIdeaModel.findById).mockResolvedValue(null);
    await expect(ideaService.getIdeaById(99)).rejects.toThrow(NotFoundError);

    vi.mocked(contentIdeaModel.findById).mockResolvedValue({
      id: 5,
      title: "Skip Attempt",
      description: "",
      category: "Nutrition & Fitness",
      priority: "LOW",
      status: "IDEA",
      allowedNextStatuses: ["SCRIPTED"],
      createdAt: "2026-12-04T00:00:00.000Z",
      updatedAt: "2026-12-04T00:00:00.000Z",
    });
    await expect(ideaService.transitionIdeaStatus(5, "PUBLISHED")).rejects.toThrow(
      InvalidStateTransitionError
    );
    expect(contentIdeaModel.updateStatus).not.toHaveBeenCalled();
  });

  it("rejects duplicate platform scheduling using mocked publicationModel", async () => {
    vi.mocked(contentIdeaModel.findById).mockResolvedValue({
      id: 7,
      title: "Cold Plunge",
      description: "",
      category: "Healthy Habits & Lifestyle",
      priority: "MEDIUM",
      status: "READY_FOR_PUBLISHING",
      allowedNextStatuses: ["PUBLISHED"],
      createdAt: "2026-12-04T00:00:00.000Z",
      updatedAt: "2026-12-04T00:00:00.000Z",
    });
    vi.mocked(publicationModel.findExistingPlatformsForIdea).mockResolvedValue([
      "TikTok",
    ]);

    await expect(
      publishingService.schedulePublications({
        contentIdeaId: 7,
        platforms: ["YouTube Shorts", "TikTok"],
        scheduledAt: "2026-12-10T10:00:00.000Z",
      })
    ).rejects.toThrow(ConflictError);
    expect(publicationModel.createManyForPlatforms).not.toHaveBeenCalled();
  });
});
