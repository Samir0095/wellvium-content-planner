import { analyticsController } from "@/controllers/analyticsController";

export async function GET(request: Request) {
  return analyticsController.report(request);
}

export async function POST(request: Request) {
  return analyticsController.record(request);
}
