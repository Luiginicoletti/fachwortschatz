import { listCategories } from "@/content/repositories/categories.repo";
import { getRequestLocale } from "@/i18n/server";
import { handleApiError, jsonOk } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const locale = await getRequestLocale(request);
    const items = await listCategories(locale);
    return jsonOk({ items, total: items.length });
  } catch (error) {
    return handleApiError(error, "categories:GET");
  }
}
