import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/controllers/http";
import { scriptService } from "@/services/scriptService";

export const scriptController = {
  async list(): Promise<NextResponse> {
    try {
      const scripts = await scriptService.listScripts();
      return NextResponse.json({ scripts }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async create(request: Request): Promise<NextResponse> {
    try {
      const body = await parseJsonBody(request);
      const script = await scriptService.createScript(body);
      return NextResponse.json({ script }, { status: 201 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async getById(id: string): Promise<NextResponse> {
    try {
      const script = await scriptService.getScriptById(id);
      return NextResponse.json({ script }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async update(request: Request, id: string): Promise<NextResponse> {
    try {
      const body = await parseJsonBody(request);
      const script = await scriptService.updateScript(id, body);
      return NextResponse.json({ script }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },
};
