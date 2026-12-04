import { notificationController } from "@/controllers/dashboardController";

export async function GET() {
  return notificationController.list();
}

export async function PATCH() {
  return notificationController.markAllRead();
}
