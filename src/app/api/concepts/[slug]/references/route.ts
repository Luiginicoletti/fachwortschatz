import {
  addConceptReference,
  deleteConceptReference,
  isUuid,
} from "@/db/repositories/concepts.repo";
import { createConceptReferenceSchema } from "@/domain/schemas";
import {
  handleApiError,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function POST(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = createConceptReferenceSchema.parse(parsedBody.data);
    const created = await addConceptReference(slug, input);
    if (!created) {
      return jsonError("Conceito não encontrado.", 404);
    }

    return jsonOk(created, 201);
  } catch (error) {
    return handleApiError(error, "concepts/[slug]/references:POST");
  }
}

export async function DELETE(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id")?.trim();

    if (!id || !isUuid(id)) {
      return jsonError("Parâmetro ?id= (UUID) é obrigatório.", 400);
    }

    const deleted = await deleteConceptReference(slug, id);
    if (!deleted) {
      return jsonError("Referência não encontrada para este conceito.", 404);
    }

    return jsonOk({ deleted: true, id });
  } catch (error) {
    return handleApiError(error, "concepts/[slug]/references:DELETE");
  }
}
