import { getCorpus } from "@/content/corpus";
import type { PromptRecipe } from "@/domain/types";
import { DEFAULT_LOCALE, localizeRecipe, type Locale } from "@/i18n";

/** Receitas de prompt do corpus, na ordem em que foram escritas. */
export async function listRecipes(
  locale: Locale = DEFAULT_LOCALE,
): Promise<PromptRecipe[]> {
  return getCorpus().recipes.map((row) =>
    localizeRecipe(
      {
        id: row.id,
        slug: row.slug,
        title: row.title,
        goal: row.goal,
        targetStack: row.targetStack,
        conceptSlugs: row.conceptSlugs,
        extraConstraints: row.extraConstraints,
        createdAt: row.createdAt,
      },
      locale,
    ),
  );
}
