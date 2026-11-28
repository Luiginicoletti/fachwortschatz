import { getDashboardData } from "@/content/repositories/dashboard.repo";
import { getRequestLocale } from "@/i18n/server";
import { handleApiError, jsonOk } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const locale = await getRequestLocale(request);
    const data = await getDashboardData(locale);
    return jsonOk(data);
  } catch (error) {
    return handleApiError(error, "dashboard:GET");
  }
}
