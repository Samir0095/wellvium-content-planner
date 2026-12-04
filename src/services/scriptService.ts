import { ConflictError, NotFoundError } from "@/lib/errors";
import { contentIdeaModel } from "@/models/contentIdeaModel";
import { scriptModel } from "@/models/scriptModel";
import { parsePositiveIntId, validateScriptInput } from "@/models/validators";
import { ideaService } from "@/services/ideaService";
import type { ScriptDTO } from "@/types/domain";

export const scriptService = {
  async listScripts(): Promise<ScriptDTO[]> {
    return scriptModel.findAll();
  },

  async getScriptById(rawId: string | number): Promise<ScriptDTO> {
    const id = parsePositiveIntId(rawId, "scriptId");
    const script = await scriptModel.findById(id);
    if (!script) {
      throw new NotFoundError(`Script #${id} not found.`);
    }
    return script;
  },

  async createScript(payload: Record<string, unknown>): Promise<ScriptDTO> {
    const valid = validateScriptInput(payload, true);
    const ideaId = valid.contentIdeaId!;

    const idea = await contentIdeaModel.findById(ideaId);
    if (!idea) {
      throw new NotFoundError(`Associated content idea #${ideaId} not found.`);
    }

    const existingScript = await scriptModel.findByContentIdeaId(ideaId);
    if (existingScript) {
      throw new ConflictError(
        `Content idea #${ideaId} already has a script (Script #${existingScript.id}). Edit the existing script instead.`
      );
    }

    const created = await scriptModel.create({
      contentIdeaId: ideaId,
      videoTitle: valid.videoTitle,
      content: valid.content,
      visualInstructions: valid.visualInstructions,
      wpmAssumption: valid.wpmAssumption,
    });

    if (idea.status === "IDEA") {
      await ideaService.transitionIdeaStatus(ideaId, "SCRIPTED");
    }

    const refreshed = await scriptModel.findById(created.id);
    return refreshed ?? created;
  },

  async updateScript(
    rawId: string | number,
    payload: Record<string, unknown>
  ): Promise<ScriptDTO> {
    const id = parsePositiveIntId(rawId, "scriptId");
    const existing = await scriptModel.findById(id);
    if (!existing) {
      throw new NotFoundError(`Script #${id} not found.`);
    }

    const valid = validateScriptInput(payload, false);
    return scriptModel.update(id, {
      videoTitle: valid.videoTitle,
      content: valid.content,
      visualInstructions: valid.visualInstructions,
      wpmAssumption: valid.wpmAssumption,
    });
  },
};
