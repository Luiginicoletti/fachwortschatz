import { getConceptBySlug } from "@/content/repositories/concepts.repo";
import { getRequestLocale } from "@/i18n/server";
import { handleApiError, jsonError, jsonOk } from "@/app/api/_lib/http";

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
