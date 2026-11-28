import { z } from "zod";
import { COMPLEXITY_LEVELS } from "@/domain/enums";
import { getRequestLocale } from "@/i18n/server";
import { localSemanticSearchProvider } from "@/services/search/local-semantic";
import type { SearchMode } from "@/services/search/provider";
import { handleApiError, jsonOk } from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

const searchApiQuerySchema = z.object({
  q: z.string().trim().min(1, "Informe o parâmetro ?q= para pesquisar."),
  mode: z.enum(["all", "problem", "unified"]).default("all"),
  category: z.string().trim().optional(),
  complexity: z.enum(COMPLEXITY_LEVELS).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

function pickParam(searchParams: URLSearchParams, key: string): string | undefined {
  const val = searchParams.get(key);
  if (val === null || val.trim() === "") return undefined;
  return val.trim();
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const parsed = searchApiQuerySchema.parse({
      q: pickParam(searchParams, "q") ?? "",
      mode: pickParam(searchParams, "mode") ?? "all",
      category: pickParam(searchParams, "category"),
      complexity: pickParam(searchParams, "complexity"),
      limit: pickParam(searchParams, "limit"),
    });

    const normalizedMode: SearchMode =
      parsed.mode === "problem" ? "problem" : "all";
    const locale = await getRequestLocale(request);

    const response = await localSemanticSearchProvider.search({
      q: parsed.q,
      mode: normalizedMode,
      category: parsed.category,
      complexity: parsed.complexity,
      limit: parsed.limit,
      locale,
    });

    return jsonOk(response);
  } catch (error) {
    return handleApiError(error, "search:GET");
  }
}
