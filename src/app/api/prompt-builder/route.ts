import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, concepts, promptRecipes } from "@/db/schema";
import { getConceptsBySlugs } from "@/db/repositories/concepts.repo";
import { generatePromptSchema } from "@/domain/schemas";
import type { PromptRecipe } from "@/domain/types";
import { generateStructuredPrompt } from "@/services/prompt-builder/generator";
import {
  handleApiError,
  jsonError,
  jsonOk,
  parseJsonBody,
} from "@/app/api/_lib/http";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [recipeRows, conceptRows] = await Promise.all([
      db.select().from(promptRecipes).orderBy(desc(promptRecipes.createdAt)),
      db
        .select({
          id: concepts.id,
          slug: concepts.slug,
          name: concepts.name,
          ptName: concepts.ptName,
          acronym: concepts.acronym,
          categoryId: concepts.categoryId,
          categorySlug: categories.slug,
          categoryName: categories.name,
          categoryAccentColor: categories.accentColor,
          conceptType: concepts.conceptType,
          complexity: concepts.complexity,
          editorialStatus: concepts.editorialStatus,
          masteryStatus: concepts.masteryStatus,
          isFavorite: concepts.isFavorite,
          summary: concepts.summary,
          technologies: concepts.technologies,
          aiKeywords: concepts.aiKeywords,
        })
        .from(concepts)
        .innerJoin(categories, eq(categories.id, concepts.categoryId))
        .orderBy(asc(categories.sortOrder), asc(concepts.name)),
    ]);

    const recipes: PromptRecipe[] = recipeRows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      goal: row.goal,
      targetStack: row.targetStack,
      conceptSlugs: row.conceptSlugs ?? [],
      extraConstraints: row.extraConstraints,
      createdAt: row.createdAt,
    }));

    return jsonOk({
      recipes,
      concepts: conceptRows,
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
    const loadedConcepts = await getConceptsBySlugs(input.conceptSlugs);

    if (loadedConcepts.length === 0) {
      return jsonError(
        "Nenhum dos conceitos informados foi encontrado na base.",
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
