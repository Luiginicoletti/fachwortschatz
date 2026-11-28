import {
  createCategory,
  listCategories,
} from "@/db/repositories/categories.repo";
import { createCategorySchema } from "@/domain/schemas";
import { getRequestLocale } from "@/i18n/server";
import { handleApiError, jsonOk, parseJsonBody } from "@/app/api/_lib/http";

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

export async function POST(request: Request) {
  try {
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = createCategorySchema.parse(parsedBody.data);
    const created = await createCategory(input);
    return jsonOk(created, 201);
  } catch (error) {
    return handleApiError(error, "categories:POST");
  }
}
