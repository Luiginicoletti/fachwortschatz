import type {
  ComplexityLevel,
  ConceptType,
  EditorialStatus,
  MasteryStatus,
} from "@/domain/enums";
import type { Locale } from "@/i18n";

export type LibrarySortOption = "relevance" | "alpha" | "complexity" | "recent";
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
  sort: LibrarySortOption;
}

export const LIBRARY_SORT_VALUES: readonly LibrarySortOption[] = [
  "relevance",
  "alpha",
  "complexity",
  "recent",
];

export const LIBRARY_SORT_OPTIONS: Array<{
  value: LibrarySortOption;
  label: string;
}> = [
  { value: "relevance", label: "Relevância" },
  { value: "alpha", label: "A–Z" },
  { value: "complexity", label: "Complexidade" },
  { value: "recent", label: "Recentes" },
];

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

  const defaultSort: LibrarySortOption = filters.q.trim()
    ? "relevance"
    : "alpha";
  if (filters.sort !== defaultSort) {
    params.set("sort", filters.sort);
  }
  if (view === "grid") {
    params.set("view", "grid");
  }
  return params;
}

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
  params.set("sort", filters.sort);
  params.set("limit", "250");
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
  return count;
}
