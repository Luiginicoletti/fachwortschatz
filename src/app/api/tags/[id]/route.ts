import { isUuid } from "@/db/repositories/concepts.repo";
import { deleteTag, updateTag } from "@/db/repositories/tags.repo";
import { updateTagSchema } from "@/domain/schemas";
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

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isUuid(id)) {
      return jsonError("ID de tag inválido.", 400);
    }

    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = updateTagSchema.parse(parsedBody.data);
    const updated = await updateTag(id, input);
    if (!updated) {
      return jsonError("Tag não encontrada.", 404);
    }
    return jsonOk(updated);
  } catch (error) {
    return handleApiError(error, "tags/[id]:PATCH");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!isUuid(id)) {
      return jsonError("ID de tag inválido.", 400);
    }

    const deleted = await deleteTag(id);
    if (!deleted) {
      return jsonError("Tag não encontrada.", 404);
    }
    return jsonOk({ deleted: true, id });
  } catch (error) {
    return handleApiError(error, "tags/[id]:DELETE");
  }
}
