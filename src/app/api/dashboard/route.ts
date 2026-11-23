import { getDashboardData } from "@/db/repositories/dashboard.repo";
import { handleApiError, jsonOk } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getDashboardData();
    return jsonOk(data);
  } catch (error) {
    return handleApiError(error, "dashboard:GET");
  }
}
