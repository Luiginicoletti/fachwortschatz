import {
  countActiveLibraryFilters,
  LIBRARY_RESULT_LIMIT,
  parseLibraryParams,
} from "@/components/library/library-types";
import type { LibraryWorkbenchProps } from "@/components/library/library-workbench";
import { getConceptThemeOrder } from "@/content/data/themes";
import { listCategories } from "@/content/repositories/categories.repo";
import { listConcepts } from "@/content/repositories/concepts.repo";
import { listTags } from "@/content/repositories/tags.repo";
import type { Locale } from "@/i18n";

export type LibrarySearchParams = Record<string, string | string[] | undefined>;

function toUrlSearchParams(params: LibrarySearchParams): URLSearchParams {
  const result = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    const first = Array.isArray(value) ? value[0] : value;
    if (first !== undefined) result.set(key, first);
  }
  return result;
}

export type LoadedLibrary = Pick<
  LibraryWorkbenchProps,
  | "initialItems"
  | "initialTotal"
  | "initialFilters"
  | "initialThemeCounts"
  | "categories"
  | "tags"
> & {
  /**
   * Nova a cada navegação de verdade, para a bancada recomeçar pela URL. Filtrar
   * só reescreve a URL no navegador e não passa por aqui.
   */
  navigationKey: string;
};

/**
 * Estado inicial da Biblioteca a partir da URL. Com `firstThemeOnly` e nenhum
 * filtro, só o primeiro tema vai no HTML; o navegador busca o resto quando a
 * pessoa rola a lista ou filtra.
 */
export async function loadLibrary(
  params: LibrarySearchParams,
  locale: Locale,
  { firstThemeOnly = false }: { firstThemeOnly?: boolean } = {},
): Promise<LoadedLibrary> {
  const { filters, view } = parseLibraryParams(toUrlSearchParams(params));

  const [result, categories, tags] = await Promise.all([
    listConcepts(
      {
        q: filters.q || undefined,
        category: filters.category || undefined,
        type: filters.type || undefined,
        complexity: filters.complexity || undefined,
        editorialStatus: filters.editorial || undefined,
        tag: filters.tag || undefined,
        sort: filters.sort === "theme" ? "alpha" : filters.sort,
        limit: LIBRARY_RESULT_LIMIT,
        locale,
      },
      locale,
    ),
    listCategories(locale),
    listTags(),
  ]);

  const base = {
    initialTotal: result.total,
    initialFilters: filters,
    categories,
    tags,
    navigationKey: crypto.randomUUID(),
  };

  const isDefaultView =
    countActiveLibraryFilters(filters) === 0 &&
    filters.sort === "theme" &&
    view === "grid";
  if (!firstThemeOnly || !isDefaultView) {
    return { ...base, initialItems: result.items };
  }

  const ordered = [...result.items].sort(
    (a, b) => getConceptThemeOrder(a.slug) - getConceptThemeOrder(b.slug),
  );
  const themeCounts: Record<string, number> = {};
  for (const { themeKey } of ordered) {
    if (themeKey) themeCounts[themeKey] = (themeCounts[themeKey] ?? 0) + 1;
  }
  return {
    ...base,
    initialItems: ordered.filter(
      (item) => item.themeKey === ordered[0]?.themeKey,
    ),
    initialThemeCounts: themeCounts,
  };
}
