import { scriptController } from "@/controllers/scriptController";

export async function GET() {
  return scriptController.list();
}

export async function POST(request: Request) {
  return scriptController.create(request);
}
