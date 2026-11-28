import {
  deleteConcept,
  getConceptBySlug,
  updateConcept,
} from "@/db/repositories/concepts.repo";
import { updateConceptSchema } from "@/domain/schemas";
import { getRequestLocale } from "@/i18n/server";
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

export async function GET(request: Request, context: RouteContext) {
  try {
    const [{ slug }, locale] = await Promise.all([
      context.params,
      getRequestLocale(request),
    ]);
    const concept = await getConceptBySlug(slug, locale);
    if (!concept) {
      return jsonError("Conceito não encontrado.", 404);
    }
    return jsonOk(concept);
  } catch (error) {
    return handleApiError(error, "concepts/[slug]:GET");
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = updateConceptSchema.parse(parsedBody.data);
    const updated = await updateConcept(slug, input);
    if (!updated) {
      return jsonError("Conceito não encontrado.", 404);
    }
    return jsonOk(updated);
  } catch (error) {
    return handleApiError(error, "concepts/[slug]:PATCH");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const deleted = await deleteConcept(slug);
    if (!deleted) {
      return jsonError("Conceito não encontrado.", 404);
    }
    return jsonOk({ deleted: true, slug });
  } catch (error) {
    return handleApiError(error, "concepts/[slug]:DELETE");
  }
}
