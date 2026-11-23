import { isUuid } from "@/db/repositories/concepts.repo";
import { deleteRelation } from "@/db/repositories/relations.repo";
import { handleApiError, jsonError, jsonOk } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isUuid(id)) {
      return jsonError("ID de relação inválido.", 400);
    }

    const deleted = await deleteRelation(id);
    if (!deleted) {
      return jsonError("Relação não encontrada.", 404);
    }

    return jsonOk({ deleted: true, id });
  } catch (error) {
    return handleApiError(error, "relations/[id]:DELETE");
  }
}
