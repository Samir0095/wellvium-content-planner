import { notificationController } from "@/controllers/dashboardController";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return notificationController.markRead(id);
}
