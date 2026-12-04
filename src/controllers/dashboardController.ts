import { NextResponse } from "next/server";
import { handleApiError } from "@/controllers/http";
import { dashboardService } from "@/services/dashboardService";
import { notificationService } from "@/services/notificationService";

export const dashboardController = {
  async summary(): Promise<NextResponse> {
    try {
      const data = await dashboardService.getDashboardSummary();
      return NextResponse.json(data, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },
};

export const notificationController = {
  async list(): Promise<NextResponse> {
    try {
      const data = await notificationService.listNotifications();
      return NextResponse.json(data, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async markRead(id: string): Promise<NextResponse> {
    try {
      const notification = await notificationService.markAsRead(id);
      return NextResponse.json({ notification }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },

  async markAllRead(): Promise<NextResponse> {
    try {
      await notificationService.markAllAsRead();
      return NextResponse.json({ updated: true }, { status: 200 });
    } catch (error) {
      return handleApiError(error);
    }
  },
};
