import type { ContentStatus } from "@/lib/constants";
import { NotFoundError } from "@/lib/errors";
import { contentIdeaModel, type IdeaQueryFilter } from "@/models/contentIdeaModel";
import {
  parsePositiveIntId,
  validateContentStatus,
  validateCreateIdeaInput,
  validateUpdateIdeaInput,
} from "@/models/validators";
import { contentEventSubject } from "@/patterns/observer";
import { ContentStateContext } from "@/patterns/state";
import type { ContentIdeaDTO } from "@/types/domain";

export const ideaService = {
  async listIdeas(filter: IdeaQueryFilter = {}): Promise<ContentIdeaDTO[]> {
    return contentIdeaModel.findAll(filter);
  },

  async getIdeaById(rawId: string | number): Promise<ContentIdeaDTO> {
    const id = parsePositiveIntId(rawId, "ideaId");
    const idea = await contentIdeaModel.findById(id);
    if (!idea) {
      throw new NotFoundError(`Content idea #${id} not found.`);
    }
    return idea;
  },

  async createIdea(payload: Record<string, unknown>): Promise<ContentIdeaDTO> {
    const valid = validateCreateIdeaInput(payload);
    return contentIdeaModel.create(valid);
  },

  async updateIdea(
    rawId: string | number,
    payload: Record<string, unknown>
  ): Promise<ContentIdeaDTO> {
    const id = parsePositiveIntId(rawId, "ideaId");
    const existing = await contentIdeaModel.findById(id);
    if (!existing) {
      throw new NotFoundError(`Content idea #${id} not found.`);
    }
    const valid = validateUpdateIdeaInput(payload);
    return contentIdeaModel.update(id, valid);
  },

  async transitionIdeaStatus(
    rawId: string | number,
    rawTargetStatus: unknown
  ): Promise<ContentIdeaDTO> {
    const id = parsePositiveIntId(rawId, "ideaId");
    const targetStatus: ContentStatus = validateContentStatus(rawTargetStatus);

    const existing = await contentIdeaModel.findById(id);
    if (!existing) {
      throw new NotFoundError(`Content idea #${id} not found.`);
    }

    const fromStatus = existing.status;
    const context = new ContentStateContext(fromStatus);
    const nextStatus = context.transitionTo(targetStatus);

    const updated = await contentIdeaModel.updateStatus(id, nextStatus);

    await contentEventSubject.notify({
      type: "STATUS_CHANGED",
      contentIdeaId: updated.id,
      ideaTitle: updated.title,
      fromStatus,
      toStatus: nextStatus,
    });

    return updated;
  },

  async deleteIdea(rawId: string | number): Promise<void> {
    const id = parsePositiveIntId(rawId, "ideaId");
    const existing = await contentIdeaModel.findById(id);
    if (!existing) {
      throw new NotFoundError(`Content idea #${id} not found.`);
    }
    await contentIdeaModel.deleteById(id);
  },
};
