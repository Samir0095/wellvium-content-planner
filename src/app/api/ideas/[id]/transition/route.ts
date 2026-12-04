import { ideaController } from "@/controllers/ideaController";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  return ideaController.transition(request, id);
}
