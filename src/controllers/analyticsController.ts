import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/controllers/http";
import { analyticsService } from "@/services/analyticsService";

export const analyticsController = {
  async report(request: Request): Promise<NextResponse> {
    try {
      const { searchParams } = new URL(request.url);
      const report = await analyticsService.getAnalyticsReport({
        platform: searchParams.get("platform") ?? undefined,
        from: searchParams.get("from") ?? undefined,
        to: searchParams.get("to") ?? undefined,
      });
      return NextResponse.json(report, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async record(request: Request): Promise<NextResponse> {
    try {
      const body = await parseJsonBody(request);
      const metric = await analyticsService.recordMetric(body);
      return NextResponse.json({ metric }, { status: 201 });
    } catch (error) {
      return handleApiError(error);
    }
  },
};
