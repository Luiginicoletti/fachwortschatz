import { getCorpus, listConceptsWithCategory } from "@/content/corpus";
import type { Category, ConceptListItem, PromptRecipe } from "@/domain/types";
import { DEFAULT_LOCALE, type Locale } from "@/i18n";
import { listCategories } from "./categories.repo";
import { hydrateConceptListItems } from "./concepts.repo";
import { listRecipes } from "./recipes.repo";

export interface DashboardCategoryBreakdown extends Category {
  conceptCount: number;
}

export interface DashboardTotals {
  concepts: number;
  categories: number;
  relations: number;
  tags: number;
  published: number;
  avgCompleteness: number;
}

/**
 * Dados do corpus para o painel. Tudo o que é pessoal (estudando, favoritos,
 * histórico, sugestões, dominados) é calculado no cliente a partir de
 * `allConcepts` e do estado guardado no navegador.
 */
export interface DashboardData {
  totals: DashboardTotals;
  allConcepts: ConceptListItem[];
  recentlyAdded: ConceptListItem[];
  categoryCounts: DashboardCategoryBreakdown[];
  recipes: PromptRecipe[];
}

export async function getDashboardData(
  locale: Locale = DEFAULT_LOCALE,
): Promise<DashboardData> {
  const corpus = getCorpus();
  const rows = listConceptsWithCategory();
  const allConcepts = hydrateConceptListItems(rows, locale);
  const orderById = new Map(rows.map((r) => [r.concept.id, r.concept.order]));

  let published = 0;
  let completenessSum = 0;
  for (const item of allConcepts) {
    if (item.editorialStatus === "publicado") published += 1;
    completenessSum += item.completenessPercentage;
  }

  const recentlyAdded = [...allConcepts]
    .sort((a, b) => (orderById.get(b.id) ?? 0) - (orderById.get(a.id) ?? 0))
    .slice(0, 6);

  const categories = await listCategories(locale);
  const recipes = await listRecipes(locale);

  return {
    totals: {
      concepts: allConcepts.length,
      categories: categories.length,
      relations: corpus.relations.length,
      tags: corpus.tags.length,
      published,
      avgCompleteness:
        allConcepts.length > 0
          ? Math.round(completenessSum / allConcepts.length)
          : 0,
    },
    allConcepts,
    recentlyAdded,
    categoryCounts: categories.map((category) => ({
      ...category,
      conceptCount: category.conceptCount ?? 0,
    })),
    recipes: recipes.slice(0, 6),
  };
}
