import { z } from "zod";
import { listRelations } from "@/content/repositories/relations.repo";
import { RELATION_TYPES } from "@/domain/enums";
import { getRequestLocale } from "@/i18n/server";
import { handleApiError, jsonOk } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

const relationQuerySchema = z.object({
  conceptId: z.string().trim().optional(),
  conceptSlug: z.string().trim().optional(),
  relationType: z.enum(RELATION_TYPES).optional(),
});

function pickParam(searchParams: URLSearchParams, key: string): string | undefined {
  const val = searchParams.get(key);
  if (val === null || val.trim() === "") return undefined;
  return val.trim();
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = relationQuerySchema.parse({
      conceptId: pickParam(searchParams, "conceptId"),
      conceptSlug: pickParam(searchParams, "conceptSlug"),
      relationType: pickParam(searchParams, "relationType"),
    });

    const locale = await getRequestLocale(request);
    const items = await listRelations(parsed, locale);
    return jsonOk({ items, total: items.length });
  } catch (error) {
    return handleApiError(error, "relations:GET");
  }
}
