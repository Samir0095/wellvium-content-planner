import { ConflictError, NotFoundError } from "@/lib/errors";
import { contentIdeaModel } from "@/models/contentIdeaModel";
import { publicationModel } from "@/models/publicationModel";
import {
  parsePositiveIntId,
  validateSchedulePublicationsInput,
  validateUpdatePublicationInput,
} from "@/models/validators";
import { contentEventSubject } from "@/patterns/observer";
import { ContentStateContext } from "@/patterns/state";
import { ideaService } from "@/services/ideaService";
import type { PublicationDTO } from "@/types/domain";

export const publishingService = {
  async listPublications(statusFilter?: string): Promise<PublicationDTO[]> {
    return publicationModel.findAll(statusFilter);
  },

  async schedulePublications(payload: Record<string, unknown>): Promise<PublicationDTO[]> {
    const valid = validateSchedulePublicationsInput(payload);

    const idea = await contentIdeaModel.findById(valid.contentIdeaId);
    if (!idea) {
      throw new NotFoundError(`Content idea #${valid.contentIdeaId} not found.`);
    }

    const existingPlatforms = await publicationModel.findExistingPlatformsForIdea(
      valid.contentIdeaId
    );
    const duplicates = valid.platforms.filter((p) => existingPlatforms.includes(p));
    if (duplicates.length > 0) {
      throw new ConflictError(
        `Publication already scheduled for platform(s): ${duplicates.join(", ")}.`
      );
    }

    return publicationModel.createManyForPlatforms(valid);
  },

  async updatePublication(
    rawId: string | number,
    payload: Record<string, unknown>
  ): Promise<PublicationDTO> {
    const id = parsePositiveIntId(rawId, "publicationId");
    const existing = await publicationModel.findById(id);
    if (!existing) {
      throw new NotFoundError(`Publication #${id} not found.`);
    }

    const valid = validateUpdatePublicationInput(payload);

    if (valid.platform && valid.platform !== existing.platform) {
      const existingPlatforms = await publicationModel.findExistingPlatformsForIdea(
        existing.contentIdeaId
      );
      if (existingPlatforms.includes(valid.platform)) {
        throw new ConflictError(
          `Content idea already has a publication record for ${valid.platform}.`
        );
      }
    }

    if (valid.status === "PUBLISHED") {
      const idea = await contentIdeaModel.findById(existing.contentIdeaId);
      if (!idea) {
        throw new NotFoundError(`Parent content idea #${existing.contentIdeaId} not found.`);
      }

      if (idea.status !== "PUBLISHED") {
        // Validate transition via State Pattern (blocks IDEA/SCRIPTED -> PUBLISHED)
        const stateCtx = new ContentStateContext(idea.status);
        stateCtx.transitionTo("PUBLISHED");
        await ideaService.transitionIdeaStatus(idea.id, "PUBLISHED");
      }
    }

    const updated = await publicationModel.update(id, valid);

    if (valid.status === "PUBLISHED") {
      await contentEventSubject.notify({
        type: "PUBLICATION_PUBLISHED",
        contentIdeaId: updated.contentIdeaId,
        publicationId: updated.id,
        ideaTitle: updated.ideaTitle ?? `Idea #${updated.contentIdeaId}`,
        platform: updated.platform,
        publishedUrl: updated.publishedUrl ?? "",
      });
    }

    return updated;
  },
};
