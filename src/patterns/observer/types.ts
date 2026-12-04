import type { ContentStatus, Platform } from "@/lib/constants";

export type DomainEvent =
  | {
      type: "STATUS_CHANGED";
      contentIdeaId: number;
      ideaTitle: string;
      fromStatus: ContentStatus;
      toStatus: ContentStatus;
    }
  | {
      type: "PUBLICATION_PUBLISHED";
      contentIdeaId: number;
      publicationId: number;
      ideaTitle: string;
      platform: Platform;
      publishedUrl: string;
    }
  | {
      type: "DEADLINE_APPROACHING";
      contentIdeaId: number;
      publicationId: number;
      ideaTitle: string;
      platform: Platform;
      scheduledAt: Date;
    }
  | {
      type: "GOAL_ACHIEVED";
      goalId: number;
      goalTitle: string;
      targetCount: number;
      currentCount: number;
    };
