import { z } from "zod";
import { isUuid } from "@/db/repositories/concepts.repo";
import {
  createRelation,
  listRelations,
} from "@/db/repositories/relations.repo";
import { RELATION_TYPES } from "@/domain/enums";
import { createConceptRelationSchema } from "@/domain/schemas";
import { getRequestLocale } from "@/i18n/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/app/api/_lib/http";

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

    if (parsed.conceptId && !isUuid(parsed.conceptId)) {
      return jsonError("Parâmetro conceptId inválido.", 400);
    }

    const locale = await getRequestLocale(request);
    const items = await listRelations(parsed, locale);
    return jsonOk({ items, total: items.length });
  } catch (error) {
    return handleApiError(error, "relations:GET");
  }
}

export async function POST(request: Request) {
  try {
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = createConceptRelationSchema.parse(parsedBody.data);
    const created = await createRelation(input);
    return jsonOk(created, 201);
  } catch (error) {
    return handleApiError(error, "relations:POST");
  }
}
