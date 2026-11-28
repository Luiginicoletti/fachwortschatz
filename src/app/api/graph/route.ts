import { z } from "zod";
import { getGraphData } from "@/content/repositories/relations.repo";
import { RELATION_TYPES, type RelationType } from "@/domain/enums";
import { getRequestLocale } from "@/i18n/server";
import { handleApiError, jsonOk } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

const graphQuerySchema = z.object({
  category: z.string().trim().optional(),
  focus: z.string().trim().optional(),
  depth: z.coerce.number().int().min(0).max(6).optional(),
  relationType: z.string().trim().optional(),
});

function pickParam(searchParams: URLSearchParams, key: string): string | undefined {
  const val = searchParams.get(key);
  if (val === null || val.trim() === "") return undefined;
  return val.trim();
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = graphQuerySchema.parse({
      category: pickParam(searchParams, "category"),
      focus: pickParam(searchParams, "focus"),
      depth: pickParam(searchParams, "depth"),
      relationType: pickParam(searchParams, "relationType"),
    });

    let relationTypes: RelationType[] | undefined;
    if (parsed.relationType) {
      const validSet = new Set<string>(RELATION_TYPES);
      const selected = parsed.relationType
        .split(",")
        .map((s) => s.trim())
        .filter((s): s is RelationType => validSet.has(s));
      if (selected.length > 0) {
        relationTypes = selected;
      }
    }

    const locale = await getRequestLocale(request);
    const data = await getGraphData({
      category: parsed.category,
      focusSlug: parsed.focus,
      depth: parsed.depth,
      relationTypes,
      locale,
    });

    return jsonOk(data);
  } catch (error) {
    return handleApiError(error, "graph:GET");
  }
}
