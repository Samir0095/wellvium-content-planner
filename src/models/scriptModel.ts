import type { ContentStatus } from "@/lib/constants";
import { prisma } from "@/lib/prisma";
import { computeScriptMetrics } from "@/services/scriptMetrics";
import type { ScriptDTO } from "@/types/domain";

function toScriptDTO(row: {
  id: number;
  contentIdeaId: number;
  videoTitle: string;
  content: string;
  visualInstructions: string;
  wpmAssumption: number;
  createdAt: Date;
  updatedAt: Date;
  contentIdea?: { title: string; status: string };
}): ScriptDTO {
  const metrics = computeScriptMetrics(row.content, row.wpmAssumption);
  return {
    id: row.id,
    contentIdeaId: row.contentIdeaId,
    ideaTitle: row.contentIdea?.title,
    ideaStatus: row.contentIdea?.status as ContentStatus | undefined,
    videoTitle: row.videoTitle,
    content: row.content,
    visualInstructions: row.visualInstructions,
    wpmAssumption: row.wpmAssumption,
    wordCount: metrics.wordCount,
    estimatedDurationSeconds: metrics.estimatedDurationSeconds,
    estimatedDurationFormatted: metrics.estimatedDurationFormatted,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export const scriptModel = {
  async findAll(): Promise<ScriptDTO[]> {
    const rows = await prisma.script.findMany({
      include: { contentIdea: { select: { title: true, status: true } } },
      orderBy: { updatedAt: "desc" },
    });
    return rows.map(toScriptDTO);
  },

  async findById(id: number): Promise<ScriptDTO | null> {
    const row = await prisma.script.findUnique({
      where: { id },
      include: { contentIdea: { select: { title: true, status: true } } },
    });
    return row ? toScriptDTO(row) : null;
  },

  async findByContentIdeaId(contentIdeaId: number): Promise<ScriptDTO | null> {
    const row = await prisma.script.findUnique({
      where: { contentIdeaId },
      include: { contentIdea: { select: { title: true, status: true } } },
    });
    return row ? toScriptDTO(row) : null;
  },

  async create(input: {
    contentIdeaId: number;
    videoTitle: string;
    content: string;
    visualInstructions: string;
    wpmAssumption: number;
  }): Promise<ScriptDTO> {
    const row = await prisma.script.create({
      data: input,
      include: { contentIdea: { select: { title: true, status: true } } },
    });
    return toScriptDTO(row);
  },

  async update(
    id: number,
    input: {
      videoTitle: string;
      content: string;
      visualInstructions: string;
      wpmAssumption: number;
    }
  ): Promise<ScriptDTO> {
    const row = await prisma.script.update({
      where: { id },
      data: input,
      include: { contentIdea: { select: { title: true, status: true } } },
    });
    return toScriptDTO(row);
  },

  async countAll(): Promise<number> {
    return prisma.script.count();
  },
};
