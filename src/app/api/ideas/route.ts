import { ideaController } from "@/controllers/ideaController";

export async function GET(request: Request) {
  return ideaController.list(request);
}

export async function POST(request: Request) {
  return ideaController.create(request);
}
