import {
  createCategory,
  listCategories,
} from "@/db/repositories/categories.repo";
import { createCategorySchema } from "@/domain/schemas";
import { handleApiError, jsonOk, parseJsonBody } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await listCategories();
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
