import { z } from "zod";
import { updateConceptLearning } from "@/db/repositories/concepts.repo";
import { MASTERY_STATUSES } from "@/domain/enums";
import {
  handleApiError,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

const learningPatchSchema = z.object({
  isFavorite: z.boolean().optional(),
  masteryStatus: z.enum(MASTERY_STATUSES).optional(),
  recordView: z.boolean().optional(),
  incrementView: z.boolean().optional(),
  noteContent: z.string().optional(),
  personalExamples: z.string().optional(),
  note: z
    .object({
      content: z.string().optional(),
      personalExamples: z.string().optional(),
    })
    .optional(),
});

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { slug } = await context.params;
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = learningPatchSchema.parse(parsedBody.data);
    const updated = await updateConceptLearning(slug, input);
    if (!updated) {
      return jsonError("Conceito não encontrado.", 404);
    }

    return jsonOk(updated);
  } catch (error) {
    return handleApiError(error, "concepts/[slug]/learning:PATCH");
  }
}
