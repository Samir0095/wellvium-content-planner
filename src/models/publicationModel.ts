import type { ContentStatus, Platform, PublicationStatus } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import type { PublicationDTO } from "@/types/domain";

function toPublicationDTO(row: {
  id: number;
  contentIdeaId: number;
  platform: string;
  scheduledAt: Date;
  publishedAt: Date | null;
  publishedUrl: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  contentIdea?: { title: string; status: string };
  metrics?: Array<{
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
  }>;
}): PublicationDTO {
  const latest = row.metrics && row.metrics.length > 0 ? row.metrics[0] : null;
  return {
    id: row.id,
    contentIdeaId: row.contentIdeaId,
    ideaTitle: row.contentIdea?.title,
    ideaStatus: row.contentIdea?.status as ContentStatus | undefined,
    platform: row.platform as Platform,
    scheduledAt: row.scheduledAt.toISOString(),
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    publishedUrl: row.publishedUrl,
    status: row.status as PublicationStatus,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    latestMetric: latest
      ? {
          id: latest.id,
          publicationId: latest.publicationId,
          platform: row.platform as Platform,
          videoTitle: row.contentIdea?.title,
          views: latest.views,
          likes: latest.likes,
          comments: latest.comments,
          shares: latest.shares,
          engagementRate: latest.engagementRate,
          recordedAt: latest.recordedAt.toISOString(),
          createdAt: latest.createdAt.toISOString(),
          updatedAt: latest.updatedAt.toISOString(),
        }
      : null,
  };
}

export const publicationModel = {
  async findAll(statusFilter?: string): Promise<PublicationDTO[]> {
    const where: Record<string, unknown> = {};
    if (statusFilter && statusFilter !== "ALL") {
      where.status = statusFilter;
    }

    const rows = await prisma.publication.findMany({
      where,
      include: {
        contentIdea: { select: { title: true, status: true } },
        metrics: { orderBy: { recordedAt: "desc" }, take: 1 },
      },
      orderBy: [{ scheduledAt: "asc" }],
    });
    return rows.map(toPublicationDTO);
  },

  async findById(id: number): Promise<PublicationDTO | null> {
    const row = await prisma.publication.findUnique({
      where: { id },
      include: {
        contentIdea: { select: { title: true, status: true } },
        metrics: { orderBy: { recordedAt: "desc" }, take: 1 },
      },
    });
    return row ? toPublicationDTO(row) : null;
  },

  async findExistingPlatformsForIdea(contentIdeaId: number): Promise<Platform[]> {
    const rows = await prisma.publication.findMany({
      where: { contentIdeaId },
      select: { platform: true },
    });
    return rows.map((r) => r.platform as Platform);
  },

  async createManyForPlatforms(input: {
    contentIdeaId: number;
    platforms: Platform[];
    scheduledAt: Date;
  }): Promise<PublicationDTO[]> {
    const created = await prisma.$transaction(
      input.platforms.map((platform) =>
        prisma.publication.create({
          data: {
            contentIdeaId: input.contentIdeaId,
            platform,
            scheduledAt: input.scheduledAt,
            status: "SCHEDULED",
          },
          include: {
            contentIdea: { select: { title: true, status: true } },
          },
        })
      )
    );
    return created.map(toPublicationDTO);
  },

  async update(
    id: number,
    input: {
      scheduledAt?: Date;
      platform?: Platform;
      status?: PublicationStatus;
      publishedAt?: Date;
      publishedUrl?: string;
    }
  ): Promise<PublicationDTO> {
    const row = await prisma.publication.update({
      where: { id },
      data: input,
      include: {
        contentIdea: { select: { title: true, status: true } },
        metrics: { orderBy: { recordedAt: "desc" }, take: 1 },
      },
    });
    return toPublicationDTO(row);
  },

  async findUpcomingWithinHours(hours: number, referenceDate = new Date()): Promise<PublicationDTO[]> {
    const windowEnd = new Date(referenceDate.getTime() + hours * 60 * 60 * 1000);
    const rows = await prisma.publication.findMany({
      where: {
        status: "SCHEDULED",
        scheduledAt: {
          gte: referenceDate,
          lte: windowEnd,
        },
      },
      include: {
        contentIdea: { select: { title: true, status: true } },
      },
      orderBy: { scheduledAt: "asc" },
    });
    return rows.map(toPublicationDTO);
  },

  async countUpcoming(): Promise<number> {
    return prisma.publication.count({ where: { status: "SCHEDULED" } });
  },

  async countPublished(): Promise<number> {
    return prisma.publication.count({ where: { status: "PUBLISHED" } });
  },
};
