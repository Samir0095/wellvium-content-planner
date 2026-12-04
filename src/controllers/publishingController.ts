import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/controllers/http";
import { publishingService } from "@/services/publishingService";

export const publishingController = {
  async list(request: Request): Promise<NextResponse> {
    try {
      const { searchParams } = new URL(request.url);
      const publications = await publishingService.listPublications(
        searchParams.get("status") ?? undefined
      );
      return NextResponse.json({ publications }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async schedule(request: Request): Promise<NextResponse> {
    try {
      const body = await parseJsonBody(request);
      const publications = await publishingService.schedulePublications(body);
      return NextResponse.json({ publications }, { status: 201 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async update(request: Request, id: string): Promise<NextResponse> {
    try {
      const body = await parseJsonBody(request);
      const publication = await publishingService.updatePublication(id, body);
      return NextResponse.json({ publication }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },
};
