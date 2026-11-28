import { asc, count, desc, eq, isNotNull } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  conceptRelations,
  concepts,
  promptRecipes,
  tags,
} from "@/db/schema";
import type { MasteryStatus } from "@/domain/enums";
import type { Category, ConceptListItem, PromptRecipe } from "@/domain/types";
import {
  DEFAULT_LOCALE,
  localizeCategory,
  localizeRecipe,
  type Locale,
} from "@/i18n";
import { hydrateConceptListItems } from "./concepts.repo";

export interface DashboardCategoryBreakdown extends Category {
  conceptCount: number;
  masteredCount: number;
}

export interface DashboardTotals {
  concepts: number;
  categories: number;
  relations: number;
  tags: number;
  mastered: number;
  studying: number;
  favorites: number;
  published: number;
  avgCompleteness: number;
  masteryBreakdown: Record<MasteryStatus, number>;
}

export interface DashboardData {
  totals: DashboardTotals;
  recentlyAdded: ConceptListItem[];
  favorites: ConceptListItem[];
  studyingNow: ConceptListItem[];
  recentlyViewed: ConceptListItem[];
  suggestions: ConceptListItem[];
  categoryCounts: DashboardCategoryBreakdown[];
  recipes: PromptRecipe[];
}

export async function getDashboardData(
  locale: Locale = DEFAULT_LOCALE,
): Promise<DashboardData> {
  const sortLocale = locale === "en" ? "en" : "pt-BR";
  const [
    allConceptRows,
    allCategories,
    relationsCountRows,
    tagsCountRows,
    recipeRows,
  ] = await Promise.all([
    db
      .select({
        concept: concepts,
        category: categories,
      })
      .from(concepts)
      .innerJoin(categories, eq(categories.id, concepts.categoryId))
      .orderBy(desc(concepts.createdAt)),
    db
      .select()
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.name)),
    db.select({ total: count(conceptRelations.id) }).from(conceptRelations),
    db.select({ total: count(tags.id) }).from(tags),
    db
      .select()
      .from(promptRecipes)
      .orderBy(desc(promptRecipes.createdAt))
      .limit(6),
  ]);

  const allHydrated = await hydrateConceptListItems(allConceptRows, locale);

  // Mastery breakdown & totals
  const masteryBreakdown: Record<MasteryStatus, number> = {
    nao_estudado: 0,
    quero_aprender: 0,
    estudando: 0,
    conheco: 0,
    implementei: 0,
  };

  let favoritesCount = 0;
  let publishedCount = 0;
  let completenessSum = 0;

  const conceptCountByCat = new Map<string, number>();
  const masteredCountByCat = new Map<string, number>();

  for (const item of allHydrated) {
    masteryBreakdown[item.masteryStatus] += 1;
    if (item.isFavorite) favoritesCount += 1;
    if (item.editorialStatus === "publicado") publishedCount += 1;
    completenessSum += item.completenessPercentage;

    conceptCountByCat.set(
      item.categoryId,
      (conceptCountByCat.get(item.categoryId) ?? 0) + 1,
    );
    if (
      item.masteryStatus === "conheco" ||
      item.masteryStatus === "implementei"
    ) {
      masteredCountByCat.set(
        item.categoryId,
        (masteredCountByCat.get(item.categoryId) ?? 0) + 1,
      );
    }
  }

  const masteredTotal =
    masteryBreakdown.conheco + masteryBreakdown.implementei;

  const totals: DashboardTotals = {
    concepts: allHydrated.length,
    categories: allCategories.length,
    relations: Number(relationsCountRows[0]?.total ?? 0),
    tags: Number(tagsCountRows[0]?.total ?? 0),
    mastered: masteredTotal,
    studying: masteryBreakdown.estudando,
    favorites: favoritesCount,
    published: publishedCount,
    avgCompleteness:
      allHydrated.length > 0
        ? Math.round(completenessSum / allHydrated.length)
        : 0,
    masteryBreakdown,
  };

  // Recently added (already ordered by concepts.createdAt DESC)
  const recentlyAdded = allHydrated.slice(0, 6);

  // Favorites ordered by updatedAt DESC
  const favorites = allHydrated
    .filter((item) => item.isFavorite)
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, 8);

  // Studying now
  const studyingNow = allHydrated
    .filter((item) => item.masteryStatus === "estudando")
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    )
    .slice(0, 8);

  // Recently viewed (strictly ordered by lastViewedAt DESC)
  const recentlyViewedRows = await db
    .select({
      concept: concepts,
      category: categories,
    })
    .from(concepts)
    .innerJoin(categories, eq(categories.id, concepts.categoryId))
    .where(isNotNull(concepts.lastViewedAt))
    .orderBy(desc(concepts.lastViewedAt))
    .limit(8);

  const hydratedById = new Map(allHydrated.map((item) => [item.id, item]));
  const recentlyViewed = recentlyViewedRows
    .map((r) => hydratedById.get(r.concept.id))
    .filter((item): item is ConceptListItem => item !== undefined);

  // Suggestions: prioritize quero_aprender first, then nao_estudado,
  // preferring higher completeness & category diversity
  const candidatePool = allHydrated
    .filter(
      (item) =>
        item.masteryStatus === "quero_aprender" ||
        item.masteryStatus === "nao_estudado",
    )
    .sort((a, b) => {
      const aPriority = a.masteryStatus === "quero_aprender" ? 2 : 1;
      const bPriority = b.masteryStatus === "quero_aprender" ? 2 : 1;
      if (bPriority !== aPriority) return bPriority - aPriority;

      const aDemo = a.visualDemoKey ? 1 : 0;
      const bDemo = b.visualDemoKey ? 1 : 0;
      if (bDemo !== aDemo) return bDemo - aDemo;

      if (b.completenessPercentage !== a.completenessPercentage) {
        return b.completenessPercentage - a.completenessPercentage;
      }
      return a.name.localeCompare(b.name, sortLocale);
    });

  const suggestions: ConceptListItem[] = [];
  const usedCategoryIds = new Set<string>();

  // First pass: pick diverse categories
  for (const candidate of candidatePool) {
    if (suggestions.length >= 6) break;
    if (!usedCategoryIds.has(candidate.categoryId)) {
      suggestions.push(candidate);
      usedCategoryIds.add(candidate.categoryId);
    }
  }
  // Second pass: fill up to 6 if fewer than 6 unique categories remain
  for (const candidate of candidatePool) {
    if (suggestions.length >= 6) break;
    if (!suggestions.some((s) => s.id === candidate.id)) {
      suggestions.push(candidate);
    }
  }

  const categoryCounts: DashboardCategoryBreakdown[] = allCategories.map(
    (cat) =>
      localizeCategory(
        {
          id: cat.id,
          slug: cat.slug,
          name: cat.name,
          englishName: cat.englishName,
          description: cat.description,
          accentColor: cat.accentColor,
          icon: cat.icon,
          sortOrder: cat.sortOrder,
          createdAt: cat.createdAt,
          updatedAt: cat.updatedAt,
          conceptCount: conceptCountByCat.get(cat.id) ?? 0,
          masteredCount: masteredCountByCat.get(cat.id) ?? 0,
        },
        locale,
      ),
  );

  const recipes: PromptRecipe[] = recipeRows.map((row) =>
    localizeRecipe(
      {
        id: row.id,
        slug: row.slug,
        title: row.title,
        goal: row.goal,
        targetStack: row.targetStack,
        conceptSlugs: row.conceptSlugs ?? [],
        extraConstraints: row.extraConstraints,
        createdAt: row.createdAt,
      },
      locale,
    ),
  );

  return {
    totals,
    recentlyAdded,
    favorites,
    studyingNow,
    recentlyViewed,
    suggestions,
    categoryCounts,
    recipes,
  };
}
