import type { ContentCategory, ContentStatus, Priority } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { ContentStateContext } from "@/patterns/state";
import type { ContentIdeaDTO } from "@/types/domain";

export interface IdeaQueryFilter {
  search?: string;
  category?: string;
  status?: string;
}

function toContentIdeaDTO(row: {
  id: number;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  script?: { id: number } | null;
  _count?: { publications: number };
}): ContentIdeaDTO {
  const status = row.status as ContentStatus;
  const context = new ContentStateContext(status);

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category as ContentCategory,
    priority: row.priority as Priority,
    status,
    allowedNextStatuses: context.getAllowedTransitions(),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
    hasScript: row.script !== undefined ? Boolean(row.script) : undefined,
    publicationCount: row._count?.publications,
  };
}

export const contentIdeaModel = {
  async findAll(filter: IdeaQueryFilter = {}): Promise<ContentIdeaDTO[]> {
    const where: Record<string, unknown> = {};
    if (filter.category && filter.category !== "ALL") {
      where.category = filter.category;
    }
    if (filter.status && filter.status !== "ALL") {
      where.status = filter.status;
    }
    if (filter.search && filter.search.trim().length > 0) {
      where.title = {
        contains: filter.search.trim(),
      };
    }

    const rows = await prisma.contentIdea.findMany({
      where,
      include: {
        script: { select: { id: true } },
        _count: { select: { publications: true } },
      },
      orderBy: { createdAt: "desc" },
    });

    return rows.map(toContentIdeaDTO);
  },

  async findById(id: number): Promise<ContentIdeaDTO | null> {
    const row = await prisma.contentIdea.findUnique({
      where: { id },
      include: {
        script: { select: { id: true } },
        _count: { select: { publications: true } },
      },
    });
    return row ? toContentIdeaDTO(row) : null;
  },

  async create(input: {
    title: string;
    description: string;
    category: ContentCategory;
    priority: Priority;
  }): Promise<ContentIdeaDTO> {
    const row = await prisma.contentIdea.create({
      data: {
        title: input.title,
        description: input.description,
        category: input.category,
        priority: input.priority,
        status: "IDEA",
      },
      include: {
        script: { select: { id: true } },
        _count: { select: { publications: true } },
      },
    });
    return toContentIdeaDTO(row);
  },

  async update(
    id: number,
    input: {
      title?: string;
      description?: string;
      category?: ContentCategory;
      priority?: Priority;
    }
  ): Promise<ContentIdeaDTO> {
    const row = await prisma.contentIdea.update({
      where: { id },
      data: input,
      include: {
        script: { select: { id: true } },
        _count: { select: { publications: true } },
      },
    });
    return toContentIdeaDTO(row);
  },

  async updateStatus(id: number, status: ContentStatus): Promise<ContentIdeaDTO> {
    const row = await prisma.contentIdea.update({
      where: { id },
      data: { status },
      include: {
        script: { select: { id: true } },
        _count: { select: { publications: true } },
      },
    });
    return toContentIdeaDTO(row);
  },

  async deleteById(id: number): Promise<void> {
    await prisma.contentIdea.delete({ where: { id } });
  },

  async countAll(): Promise<number> {
    return prisma.contentIdea.count();
  },

  async findRecent(limit = 5): Promise<ContentIdeaDTO[]> {
    const rows = await prisma.contentIdea.findMany({
      orderBy: { updatedAt: "desc" },
      take: limit,
      include: {
        script: { select: { id: true } },
        _count: { select: { publications: true } },
      },
    });
    return rows.map(toContentIdeaDTO);
  },
};
