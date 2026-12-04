import { goalController } from "@/controllers/goalController";

export async function GET() {
  return goalController.overview();
}

export async function POST(request: Request) {
  return goalController.create(request);
}
