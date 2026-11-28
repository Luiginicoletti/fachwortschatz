import { getCorpus, type CategoryRow } from "@/content/corpus";
import type { Category } from "@/domain/types";
import { DEFAULT_LOCALE, localizeCategory, type Locale } from "@/i18n";

function mapCategory(
  row: CategoryRow,
  conceptCount = 0,
  locale: Locale = DEFAULT_LOCALE,
): Category {
  return localizeCategory(
    {
      id: row.id,
      slug: row.slug,
      name: row.name,
      englishName: row.englishName,
      description: row.description,
      accentColor: row.accentColor,
      icon: row.icon,
      sortOrder: row.sortOrder,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      conceptCount,
    },
    locale,
  );
}

function countConceptsByCategory(): Map<string, number> {
  const counts = new Map<string, number>();
  for (const concept of getCorpus().concepts) {
    counts.set(concept.categoryId, (counts.get(concept.categoryId) ?? 0) + 1);
  }
  return counts;
}

export async function listCategories(
  locale: Locale = DEFAULT_LOCALE,
): Promise<Category[]> {
  const counts = countConceptsByCategory();
  return getCorpus().categories.map((row) =>
    mapCategory(row, counts.get(row.id) ?? 0, locale),
  );
}

export async function getCategoryBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<Category | null> {
  const row = getCorpus().categoryById.get(slug);
  if (!row) return null;
  return mapCategory(row, countConceptsByCategory().get(row.id) ?? 0, locale);
}
