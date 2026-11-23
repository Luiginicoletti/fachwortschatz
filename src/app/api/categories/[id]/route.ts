import {
  deleteCategory,
  getCategoryById,
  updateCategory,
} from "@/db/repositories/categories.repo";
import { isUuid } from "@/db/repositories/concepts.repo";
import { updateCategorySchema } from "@/domain/schemas";
import {
  handleApiError,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isUuid(id)) {
      return jsonError("ID de categoria inválido.", 400);
    }

    const category = await getCategoryById(id);
    if (!category) {
      return jsonError("Categoria não encontrada.", 404);
    }
    return jsonOk(category);
  } catch (error) {
    return handleApiError(error, "categories/[id]:GET");
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isUuid(id)) {
      return jsonError("ID de categoria inválido.", 400);
    }

    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = updateCategorySchema.parse(parsedBody.data);
    const updated = await updateCategory(id, input);
    if (!updated) {
      return jsonError("Categoria não encontrada.", 404);
    }

    return jsonOk(updated);
  } catch (error) {
    return handleApiError(error, "categories/[id]:PATCH");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isUuid(id)) {
      return jsonError("ID de categoria inválido.", 400);
    }

    const deleted = await deleteCategory(id);
    if (!deleted) {
      return jsonError("Categoria não encontrada.", 404);
    }

    return jsonOk({ deleted: true, id });
  } catch (error) {
    return handleApiError(error, "categories/[id]:DELETE");
  }
}
