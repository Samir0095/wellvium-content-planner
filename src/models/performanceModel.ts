import type { Platform } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import type { PerformanceMetricDTO } from "@/types/domain";

export interface AnalyticsFilter {
  platform?: string;
  from?: Date;
  to?: Date;
}

function toMetricDTO(row: {
  id: number;
  publicationId: number;
  views: number;
  likes: number;
  comments: number;
  shares: number;
  engagementRate: number;
  recordedAt: Date;
  createdAt: Date;
  updatedAt: Date;
  publication?: {
    platform: string;
    contentIdea?: { title: string };
  };
}): PerformanceMetricDTO {
  return {
    id: row.id,
    publicationId: row.publicationId,
    platform: row.publication?.platform as Platform | undefined,
    videoTitle: row.publication?.contentIdea?.title,
    views: row.views,
    likes: row.likes,
    comments: row.comments,
    shares: row.shares,
    engagementRate: row.engagementRate,
    recordedAt: row.recordedAt.toISOString(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const performanceModel = {
  async findAllFiltered(filter: AnalyticsFilter = {}): Promise<PerformanceMetricDTO[]> {
    const where: Record<string, unknown> = {};

    if (filter.platform && filter.platform !== "ALL") {
      where.publication = { platform: filter.platform };
    }

    if (filter.from || filter.to) {
      where.recordedAt = {
        ...(filter.from ? { gte: filter.from } : {}),
        ...(filter.to ? { lte: filter.to } : {}),
      };
    }

    const rows = await prisma.performanceMetric.findMany({
      where,
      include: {
        publication: {
          select: {
            platform: true,
            contentIdea: { select: { title: true } },
          },
        },
      },
      orderBy: { recordedAt: "desc" },
    });

    return rows.map(toMetricDTO);
  },

  async create(input: {
    publicationId: number;
    views: number;
    likes: number;
    comments: number;
    shares: number;
    engagementRate: number;
    recordedAt: Date;
  }): Promise<PerformanceMetricDTO> {
    const row = await prisma.performanceMetric.create({
      data: input,
      include: {
        publication: {
          select: {
            platform: true,
            contentIdea: { select: { title: true } },
          },
        },
      },
    });
    return toMetricDTO(row);
  },
};
