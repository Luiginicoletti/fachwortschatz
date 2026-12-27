import {
  COMPLEXITY_LEVELS,
  CONCEPT_TYPES,
  EDITORIAL_STATUSES,
  MASTERY_STATUSES,
  type ComplexityLevel,
  type ConceptType,
  type EditorialStatus,
  type MasteryStatus,
} from "@/domain/enums";
import type { Locale } from "@/i18n";

export type LibrarySortOption =
  | "theme"
  | "relevance"
  | "alpha"
  | "complexity"
  | "recent";
export type LibraryViewMode = "list" | "grid";

export interface LibraryFilters {
  q: string;
  category: string;
  type: ConceptType | "";
  complexity: ComplexityLevel | "";
  mastery: MasteryStatus | "";
  editorial: EditorialStatus | "";
  favorite: boolean;
  tag: string;
  theme: string;
  sort: LibrarySortOption;
}

export const LIBRARY_SORT_VALUES: readonly LibrarySortOption[] = [
  "theme",
  "relevance",
  "alpha",
  "complexity",
  "recent",
];

export const LIBRARY_SORT_OPTIONS: Array<{
  value: LibrarySortOption;
  label: string;
}> = [
  { value: "theme", label: "Tema" },
  { value: "relevance", label: "Relevância" },
  { value: "alpha", label: "A–Z" },
  { value: "complexity", label: "Complexidade" },
  { value: "recent", label: "Recentes" },
];

function parseEnum<T extends string>(
  raw: string,
  allowed: readonly T[],
): T | "" {
  return (allowed as readonly string[]).includes(raw) ? (raw as T) : "";
}

/** Inverso de `buildLibraryBrowserParams`: lê filtros e visualização da URL. */
export function parseLibraryParams(params: URLSearchParams): {
  filters: LibraryFilters;
  view: LibraryViewMode;
} {
  const read = (key: string) => params.get(key)?.trim() ?? "";
  const q = read("q");
  const favorite = read("favorite");

  return {
    filters: {
      q,
      category: read("category"),
      type: parseEnum(read("type"), CONCEPT_TYPES),
      complexity: parseEnum(read("complexity"), COMPLEXITY_LEVELS),
      mastery: parseEnum(read("mastery"), MASTERY_STATUSES),
      editorial: parseEnum(
        read("editorial") || read("editorialStatus"),
        EDITORIAL_STATUSES,
      ),
      favorite: favorite === "true" || favorite === "1",
      tag: read("tag"),
      theme: read("theme"),
      sort:
        parseEnum(read("sort"), LIBRARY_SORT_VALUES) ||
        (q ? "relevance" : "theme"),
    },
    view: read("view") === "list" ? "list" : "grid",
  };
}

export function buildLibraryBrowserParams(
  filters: LibraryFilters,
  view: LibraryViewMode,
): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.type) params.set("type", filters.type);
  if (filters.complexity) params.set("complexity", filters.complexity);
  if (filters.mastery) params.set("mastery", filters.mastery);
  if (filters.editorial) params.set("editorial", filters.editorial);
  if (filters.favorite) params.set("favorite", "true");
  if (filters.tag) params.set("tag", filters.tag);
  if (filters.theme) params.set("theme", filters.theme);

  const defaultSort: LibrarySortOption = filters.q.trim()
    ? "relevance"
    : "theme";
  if (filters.sort !== defaultSort) {
    params.set("sort", filters.sort);
  }
  if (view === "list") {
    params.set("view", "list");
  }
  return params;
}

/** A Biblioteca não pagina: carrega tudo até o teto aceito por `listConcepts`. */
export const LIBRARY_RESULT_LIMIT = 500;

export function buildConceptsApiQuery(
  filters: LibraryFilters,
  locale?: Locale,
): string {
  const params = new URLSearchParams();
  if (filters.q.trim()) params.set("q", filters.q.trim());
  if (filters.category) params.set("category", filters.category);
  if (filters.type) params.set("type", filters.type);
  if (filters.complexity) params.set("complexity", filters.complexity);
  // `mastery` e `favorite` são estado pessoal (localStorage): o filtro é
  // aplicado no cliente e não faz parte da consulta ao servidor.
  if (filters.editorial) params.set("editorialStatus", filters.editorial);
  if (filters.tag) params.set("tag", filters.tag);
  // O tema é agrupado e filtrado no cliente; o servidor devolve em ordem A–Z.
  params.set("sort", filters.sort === "theme" ? "alpha" : filters.sort);
  params.set("limit", String(LIBRARY_RESULT_LIMIT));
  if (locale) params.set("locale", locale);
  return params.toString();
}

export function countActiveLibraryFilters(filters: LibraryFilters): number {
  let count = 0;
  if (filters.q.trim()) count += 1;
  if (filters.category) count += 1;
  if (filters.type) count += 1;
  if (filters.complexity) count += 1;
  if (filters.mastery) count += 1;
  if (filters.editorial) count += 1;
  if (filters.favorite) count += 1;
  if (filters.tag) count += 1;
  if (filters.theme) count += 1;
  return count;
}
