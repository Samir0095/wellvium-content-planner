import { publishingController } from "@/controllers/publishingController";

export async function GET(request: Request) {
  return publishingController.list(request);
}

export async function POST(request: Request) {
  return publishingController.schedule(request);
}
