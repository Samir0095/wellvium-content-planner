import { dashboardController } from "@/controllers/dashboardController";

export async function GET() {
  return dashboardController.summary();
}
