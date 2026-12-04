import { NextResponse } from "next/server";
import { handleApiError, parseJsonBody } from "@/controllers/http";
import { goalService } from "@/services/goalService";

export const goalController = {
  async overview(): Promise<NextResponse> {
    try {
      const data = await goalService.getGoalsOverview();
      return NextResponse.json(data, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async create(request: Request): Promise<NextResponse> {
    try {
      const body = await parseJsonBody(request);
      const goal = await goalService.createGoal(body);
      return NextResponse.json({ goal }, { status: 201 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async update(request: Request, id: string): Promise<NextResponse> {
    try {
      const body = await parseJsonBody(request);
      const goal = await goalService.updateGoal(id, body);
      return NextResponse.json({ goal }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async remove(id: string): Promise<NextResponse> {
    try {
      await goalService.deleteGoal(id);
      return NextResponse.json({ deleted: true }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },
};
