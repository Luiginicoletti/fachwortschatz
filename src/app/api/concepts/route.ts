import { z } from "zod";
import {
  createConcept,
  listConcepts,
  type ConceptSortOption,
} from "@/db/repositories/concepts.repo";
import {
  COMPLEXITY_LEVELS,
  CONCEPT_TYPES,
  EDITORIAL_STATUSES,
  MASTERY_STATUSES,
} from "@/domain/enums";
import { createConceptSchema } from "@/domain/schemas";
import { getRequestLocale } from "@/i18n/server";
import { handleApiError, jsonOk, parseJsonBody } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

const conceptsQuerySchema = z.object({
  q: z.string().trim().optional(),
  category: z.string().trim().optional(),
  type: z.enum(CONCEPT_TYPES).optional(),
  complexity: z.enum(COMPLEXITY_LEVELS).optional(),
  mastery: z.enum(MASTERY_STATUSES).optional(),
  editorialStatus: z.enum(EDITORIAL_STATUSES).optional(),
  status: z.enum(EDITORIAL_STATUSES).optional(),
  tag: z.string().trim().optional(),
  favorite: z
    .enum(["true", "false", "1", "0"])
    .transform((v) => v === "true" || v === "1")
    .optional(),
  sort: z
    .enum([
      "relevance",
      "alpha",
      "recent",
      "complexity",
      "name",
      "updated",
      "views",
      "completeness",
    ])
    .optional(),
  limit: z.coerce.number().int().min(1).max(500).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

function pickParam(searchParams: URLSearchParams, key: string): string | undefined {
  const val = searchParams.get(key);
  if (val === null || val.trim() === "") return undefined;
  return val.trim();
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawParams = {
      q: pickParam(searchParams, "q"),
      category: pickParam(searchParams, "category"),
      type: pickParam(searchParams, "type"),
      complexity: pickParam(searchParams, "complexity"),
      mastery: pickParam(searchParams, "mastery"),
      editorialStatus: pickParam(searchParams, "editorialStatus"),
      status: pickParam(searchParams, "status"),
      tag: pickParam(searchParams, "tag"),
      favorite: pickParam(searchParams, "favorite"),
      sort: pickParam(searchParams, "sort"),
      limit: pickParam(searchParams, "limit"),
      offset: pickParam(searchParams, "offset"),
    };

    const parsed = conceptsQuerySchema.parse(rawParams);
    const locale = await getRequestLocale(request);

    const result = await listConcepts({
      q: parsed.q,
      category: parsed.category,
      type: parsed.type,
      complexity: parsed.complexity,
      mastery: parsed.mastery,
      editorialStatus: parsed.editorialStatus ?? parsed.status,
      tag: parsed.tag,
      favorite: parsed.favorite,
      sort: parsed.sort as ConceptSortOption | undefined,
      limit: parsed.limit,
      offset: parsed.offset,
      locale,
    });

    return jsonOk(result);
  } catch (error) {
    return handleApiError(error, "concepts:GET");
  }
}

export async function POST(request: Request) {
  try {
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = createConceptSchema.parse(parsedBody.data);
    const created = await createConcept(input);
    return jsonOk(created, 201);
  } catch (error) {
    return handleApiError(error, "concepts:POST");
  }
}
