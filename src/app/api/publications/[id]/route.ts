import { publishingController } from "@/controllers/publishingController";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return publishingController.update(request, id);
}
