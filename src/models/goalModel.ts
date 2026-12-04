import {
  WELLVIUM_CATEGORIES,
  type ContentCategory,
  type Platform,
} from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import type { PillarBalanceDTO, PublishingGoalDTO } from "@/types/domain";

function toGoalDTO(row: {
  id: number;
  title: string;
  category: string;
  platform: string;
  targetCount: number;
  periodStart: Date;
  periodEnd: Date;
  notes: string;
  createdAt: Date;
  updatedAt: Date;
}): PublishingGoalDTO {
  return {
    id: row.id,
    title: row.title,
    category: row.category as ContentCategory | "ALL",
    platform: row.platform as Platform | "ALL",
    targetCount: row.targetCount,
    periodStart: row.periodStart.toISOString(),
    periodEnd: row.periodEnd.toISOString(),
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const goalModel = {
  async findAll(): Promise<PublishingGoalDTO[]> {
    const rows = await prisma.publishingGoal.findMany({
      orderBy: [{ periodEnd: "asc" }, { createdAt: "desc" }],
    });
    return rows.map(toGoalDTO);
  },

  async findById(id: number): Promise<PublishingGoalDTO | null> {
    const row = await prisma.publishingGoal.findUnique({ where: { id } });
    return row ? toGoalDTO(row) : null;
  },

  async create(input: {
    title: string;
    category: ContentCategory | "ALL";
    platform: Platform | "ALL";
    targetCount: number;
    periodStart: Date;
    periodEnd: Date;
    notes: string;
  }): Promise<PublishingGoalDTO> {
    const row = await prisma.publishingGoal.create({ data: input });
    return toGoalDTO(row);
  },

  async update(
    id: number,
    input: {
      title: string;
      category: ContentCategory | "ALL";
      platform: Platform | "ALL";
      targetCount: number;
      periodStart: Date;
      periodEnd: Date;
      notes: string;
    }
  ): Promise<PublishingGoalDTO> {
    const row = await prisma.publishingGoal.update({
      where: { id },
      data: input,
    });
    return toGoalDTO(row);
  },

  async deleteById(id: number): Promise<void> {
    await prisma.publishingGoal.delete({ where: { id } });
  },

  async countMatchingPublished(goal: PublishingGoalDTO): Promise<number> {
    const start = new Date(goal.periodStart);
    const end = new Date(goal.periodEnd);

    return prisma.publication.count({
      where: {
        status: "PUBLISHED",
        publishedAt: {
          gte: start,
          lte: end,
        },
        ...(goal.platform !== "ALL" ? { platform: goal.platform } : {}),
        ...(goal.category !== "ALL"
          ? { contentIdea: { category: goal.category } }
          : {}),
      },
    });
  },

  async getPillarCounts(): Promise<PillarBalanceDTO[]> {
    const ideas = await prisma.contentIdea.findMany({
      select: {
        category: true,
        publications: {
          where: { status: "PUBLISHED" },
          select: { id: true },
        },
      },
    });

    const buckets = new Map<ContentCategory, { ideas: number; published: number }>();
    for (const cat of WELLVIUM_CATEGORIES) {
      buckets.set(cat, { ideas: 0, published: 0 });
    }

    for (const idea of ideas) {
      const cat = idea.category as ContentCategory;
      const bucket = buckets.get(cat);
      if (bucket) {
        bucket.ideas += 1;
        bucket.published += idea.publications.length;
      }
    }

    return WELLVIUM_CATEGORIES.map((category) => {
      const b = buckets.get(category)!;
      return {
        category,
        totalIdeas: b.ideas,
        publishedVideos: b.published,
      };
    });
  },
};
