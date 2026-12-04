import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/controllers/http";
import { ideaService } from "@/services/ideaService";

export const ideaController = {
  async list(request: Request): Promise<NextResponse> {
    try {
      const { searchParams } = new URL(request.url);
      const ideas = await ideaService.listIdeas({
        search: searchParams.get("search") ?? undefined,
        category: searchParams.get("category") ?? undefined,
        status: searchParams.get("status") ?? undefined,
      });
      return NextResponse.json({ ideas }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async create(request: Request): Promise<NextResponse> {
    try {
      const body = await parseJsonBody(request);
      const idea = await ideaService.createIdea(body);
      return NextResponse.json({ idea }, { status: 201 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getById(id: string): Promise<NextResponse> {
    try {
      const idea = await ideaService.getIdeaById(id);
      return NextResponse.json({ idea }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async update(request: Request, id: string): Promise<NextResponse> {
    try {
      const body = await parseJsonBody(request);
      const idea = await ideaService.updateIdea(id, body);
      return NextResponse.json({ idea }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async transition(request: Request, id: string): Promise<NextResponse> {
    try {
      const body = await parseJsonBody(request);
      const idea = await ideaService.transitionIdeaStatus(id, body.targetStatus);
      return NextResponse.json({ idea }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async remove(id: string): Promise<NextResponse> {
    try {
      await ideaService.deleteIdea(id);
      return NextResponse.json({ deleted: true }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },
};
