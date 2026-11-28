import {
  getConceptsBySlugs,
  listConceptCatalogRows,
} from "@/content/repositories/concepts.repo";
import { listRecipes } from "@/content/repositories/recipes.repo";
import { generatePromptSchema } from "@/domain/schemas";
import { localizeCategoryName } from "@/i18n";
import { CONCEPTS_EN } from "@/i18n/content-en";
import { getRequestLocale } from "@/i18n/server";
import { generateStructuredPrompt } from "@/services/prompt-builder/generator";
import {
  handleApiError,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const locale = await getRequestLocale(request);
    const recipes = await listRecipes(locale);
    const conceptRows = listConceptCatalogRows();

    const localizedConcepts = conceptRows.map(
      ({ categoryEnglishName, ...row }) => {
        const enOverlay = locale === "en" ? CONCEPTS_EN[row.slug] : undefined;
        return {
          ...row,
          categoryName: localizeCategoryName(
            row.categorySlug,
            row.categoryName,
            categoryEnglishName,
            locale,
          ),
          summary:
            enOverlay?.summary && enOverlay.summary.trim().length > 0
              ? enOverlay.summary
              : row.summary,
        };
      },
    );

    return jsonOk({
      recipes,
      concepts: localizedConcepts,
    });
  } catch (error) {
    return handleApiError(error, "prompt-builder:GET");
  }
}

export async function POST(request: Request) {
  try {
    const parsedBody = await parseJsonBody(request);
    if (!parsedBody.ok) return parsedBody.response;

    const input = generatePromptSchema.parse(parsedBody.data);
    const locale = input.locale ?? (await getRequestLocale(request));
    const loadedConcepts = await getConceptsBySlugs(input.conceptSlugs, locale);

    if (loadedConcepts.length === 0) {
      return jsonError(
        locale === "en"
          ? "None of the requested concepts were found in the corpus."
          : "Nenhum dos conceitos informados foi encontrado na base.",
        404,
      );
    }

    const foundSlugs = new Set(loadedConcepts.map((c) => c.slug));
    const missingSlugs = input.conceptSlugs.filter((s) => !foundSlugs.has(s));

    const generated = generateStructuredPrompt({
      goal: input.goal,
      targetStack: input.targetStack,
      concepts: loadedConcepts,
      extraConstraints: input.extraConstraints,
      mode: input.mode,
      includeCodeExpectations: input.includeCodeExpectations,
      includeCaveats: input.includeCaveats,
      locale,
    });

    return jsonOk({
      ...generated,
      selectedConcepts: loadedConcepts.map((c) => ({
        id: c.id,
        slug: c.slug,
        name: c.name,
        ptName: c.ptName,
        categoryName: c.category.name,
        categoryAccentColor: c.category.accentColor,
      })),
      missingSlugs,
    });
  } catch (error) {
    return handleApiError(error, "prompt-builder:POST");
  }
}
