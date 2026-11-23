"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import {
  LayoutGrid,
  List,
  Loader2,
  RotateCcw,
  Search,
  Star,
  Tag as TagIcon,
  X,
} from "lucide-react";
import { TagChip } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import {
  COMPLEXITY_LEVELS,
  COMPLEXITY_META,
  CONCEPT_TYPES,
  CONCEPT_TYPE_META,
  EDITORIAL_STATUSES,
  EDITORIAL_STATUS_META,
  MASTERY_STATUSES,
  MASTERY_STATUS_META,
  type ComplexityLevel,
  type ConceptType,
  type EditorialStatus,
  type MasteryStatus,
} from "@/domain/enums";
import type { Category, ConceptListItem, Tag } from "@/domain/types";
import { useWorkspaceStore } from "@/store/workspace.store";
import { LibraryGridView } from "./library-grid-view";
import { LibraryListView } from "./library-list-view";
import {
  buildConceptsApiQuery,
  buildLibraryBrowserParams,
  countActiveLibraryFilters,
  LIBRARY_SORT_OPTIONS,
  type LibraryFilters,
  type LibrarySortOption,
  type LibraryViewMode,
} from "./library-types";

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export interface LibraryWorkbenchProps {
  initialItems: ConceptListItem[];
  initialTotal: number;
  initialFilters: LibraryFilters;
  initialView: LibraryViewMode;
  categories: Category[];
  tags: Tag[];
}

interface FetchState {
  queryKey: string;
  items: ConceptListItem[];
  total: number;
  error: string | null;
}

export function LibraryWorkbench({
  initialItems,
  initialTotal,
  initialFilters,
  initialView,
  categories,
  tags,
}: LibraryWorkbenchProps) {
  const isClient = useIsClient();
  const promptTray = useWorkspaceStore((state) => state.promptTray);
  const toggleConcept = useWorkspaceStore((state) => state.toggleConcept);

  const [searchInput, setSearchInput] = useState(initialFilters.q);
  const [debouncedQuery, setDebouncedQuery] = useState(initialFilters.q);
  const [category, setCategory] = useState(initialFilters.category);
  const [type, setType] = useState<ConceptType | "">(initialFilters.type);
  const [complexity, setComplexity] = useState<ComplexityLevel | "">(
    initialFilters.complexity,
  );
  const [mastery, setMastery] = useState<MasteryStatus | "">(
    initialFilters.mastery,
  );
  const [editorial, setEditorial] = useState<EditorialStatus | "">(
    initialFilters.editorial,
  );
  const [favorite, setFavorite] = useState(initialFilters.favorite);
  const [tag, setTag] = useState(initialFilters.tag);
  const [sort, setSort] = useState<LibrarySortOption>(initialFilters.sort);
  const [view, setView] = useState<LibraryViewMode>(initialView);
  const [showAllTags, setShowAllTags] = useState(false);

  const initialQueryKey = useMemo(
    () => buildConceptsApiQuery(initialFilters),
    [initialFilters],
  );

  const [fetchState, setFetchState] = useState<FetchState>({
    queryKey: initialQueryKey,
    items: initialItems,
    total: initialTotal,
    error: null,
  });

  const [pendingFavorites, setPendingFavorites] = useState<
    Record<string, boolean>
  >({});

  const lastFetchedKeyRef = useRef<string>(initialQueryKey);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // 180ms debounce for instant search input
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const effectiveFilters: LibraryFilters = useMemo(
    () => ({
      q: debouncedQuery,
      category,
      type,
      complexity,
      mastery,
      editorial,
      favorite,
      tag,
      sort,
    }),
    [
      debouncedQuery,
      category,
      type,
      complexity,
      mastery,
      editorial,
      favorite,
      tag,
      sort,
    ],
  );

  const currentApiQueryKey = useMemo(
    () => buildConceptsApiQuery(effectiveFilters),
    [effectiveFilters],
  );

  // Keep browser URL searchParams synchronized without unmounting/losing input focus
  useEffect(() => {
    const params = buildLibraryBrowserParams(effectiveFilters, view);
    const qs = params.toString();
    const nextUrl = qs ? `/biblioteca?${qs}` : "/biblioteca";
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [effectiveFilters, view]);

  // Fetch filtered concepts whenever query key changes
  useEffect(() => {
    if (currentApiQueryKey === lastFetchedKeyRef.current) return;

    const controller = new AbortController();

    const runFetch = async () => {
      try {
        const res = await fetch(`/api/concepts?${currentApiQueryKey}`, {
          signal: controller.signal,
          headers: { Accept: "application/json" },
        });
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as {
          items: ConceptListItem[];
          total: number;
        };
        if (!controller.signal.aborted) {
          lastFetchedKeyRef.current = currentApiQueryKey;
          setFetchState({
            queryKey: currentApiQueryKey,
            items: Array.isArray(data.items) ? data.items : [],
            total: typeof data.total === "number" ? data.total : 0,
            error: null,
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setFetchState((prev) => ({
            ...prev,
            queryKey: currentApiQueryKey,
            error:
              err instanceof Error
                ? "Não foi possível atualizar os resultados da biblioteca."
                : "Erro ao consultar conceitos.",
          }));
        }
      }
    };

    void runFetch();

    return () => {
      controller.abort();
    };
  }, [currentApiQueryKey]);

  const isLoading = fetchState.queryKey !== currentApiQueryKey;
  const activeFilterCount = countActiveLibraryFilters({
    ...effectiveFilters,
    q: searchInput,
  });

  const traySlugs = useMemo(
    () => new Set(isClient ? promptTray.map((item) => item.slug) : []),
    [isClient, promptTray],
  );

  const clearAllFilters = useCallback(() => {
    setSearchInput("");
    setDebouncedQuery("");
    setCategory("");
    setType("");
    setComplexity("");
    setMastery("");
    setEditorial("");
    setFavorite(false);
    setTag("");
    setSort("alpha");
    searchInputRef.current?.focus();
  }, []);

  const handleToggleFavorite = useCallback(
    async (concept: ConceptListItem) => {
      if (pendingFavorites[concept.slug]) return;

      const nextFavorite = !concept.isFavorite;
      setPendingFavorites((prev) => ({ ...prev, [concept.slug]: true }));
      setFetchState((prev) => ({
        ...prev,
        items: prev.items.map((item) =>
          item.slug === concept.slug
            ? { ...item, isFavorite: nextFavorite }
            : item,
        ),
      }));

      try {
        const res = await fetch(
          `/api/concepts/${encodeURIComponent(concept.slug)}/learning`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isFavorite: nextFavorite }),
          },
        );
        if (!res.ok) {
          throw new Error("Falha ao salvar favorito");
        }
      } catch {
        setFetchState((prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.slug === concept.slug
              ? { ...item, isFavorite: concept.isFavorite }
              : item,
          ),
        }));
      } finally {
        setPendingFavorites((prev) => {
          const next = { ...prev };
          delete next[concept.slug];
          return next;
        });
      }
    },
    [pendingFavorites],
  );

  const handleTogglePromptTray = useCallback(
    (concept: ConceptListItem) => {
      toggleConcept({
        slug: concept.slug,
        name: concept.name,
        categoryName: concept.categoryName,
        accentColor: concept.categoryAccentColor,
      });
    },
    [toggleConcept],
  );

  const visibleTags = useMemo(() => {
    const withCount = tags.filter((t) => (t.conceptCount ?? 0) > 0 || t.slug === tag);
    const list = withCount.length > 0 ? withCount : tags;
    if (showAllTags) return list;
    const sliced = list.slice(0, 14);
    if (tag && !sliced.some((t) => t.slug === tag)) {
      const selected = list.find((t) => t.slug === tag);
      if (selected) sliced.unshift(selected);
    }
    return sliced;
  }, [tags, showAllTags, tag]);

  const totalTagsPool = useMemo(() => {
    const withCount = tags.filter((t) => (t.conceptCount ?? 0) > 0);
    return withCount.length > 0 ? withCount.length : tags.length;
  }, [tags]);

  return (
    <div className="space-y-4">
      {/* Control Bar: Search + Primary Actions */}
      <section
        aria-label="Filtros e busca da biblioteca"
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-3.5 space-y-3"
      >
        {/* Row 1: Instant Search + Sort + View Toggle */}
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5 min-w-0">
          <div className="relative flex-1 min-w-0 flex items-center">
            {isLoading ? (
              <Loader2
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 text-[var(--accent-tech)] animate-spin"
              />
            ) : (
              <Search
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 text-[var(--text-muted)]"
              />
            )}
            <input
              ref={searchInputRef}
              type="search"
              value={searchInput}
              onChange={(event) => {
                const nextVal = event.target.value;
                setSearchInput(nextVal);
                if (nextVal.trim() && !searchInput.trim() && sort === "alpha") {
                  setSort("relevance");
                }
              }}
              aria-label="Buscar conceitos por nome, tradução, sigla, definição ou problemas resolvidos"
              placeholder="Buscar por nome, tradução PT-BR, sigla, definição ou problema resolvido..."
              className={cn(
                "w-full h-9 pl-9 pr-8 rounded-md",
                "bg-[var(--bg-surface-2)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]",
                "border border-[var(--border-default)]",
                "transition-[border-color,background-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                "hover:border-[var(--border-strong)] focus:outline-none focus:border-[var(--border-focus)]",
              )}
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedQuery("");
                  searchInputRef.current?.focus();
                }}
                aria-label="Limpar termo de busca"
                className="absolute right-2 inline-flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface-3)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <X size={13} strokeWidth={1.5} />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0 lg:shrink-0">
            {/* Favorites Toggle */}
            <button
              type="button"
              onClick={() => setFavorite((prev) => !prev)}
              aria-pressed={favorite}
              className={cn(
                "inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-[12.5px] font-medium shrink-0",
                "border transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer",
                favorite
                  ? "bg-[var(--bg-surface-3)] border-[var(--border-strong)] text-[var(--text-primary)]"
                  : "bg-[var(--bg-surface-2)] border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
              )}
            >
              <Star
                size={13}
                strokeWidth={1.5}
                aria-hidden="true"
                className={
                  favorite
                    ? "fill-[#E2A83B] text-[#E2A83B]"
                    : "text-[var(--text-muted)]"
                }
              />
              <span>Favoritos</span>
            </button>

            {/* Sort Select */}
            <Select
              aria-label="Ordenar conceitos"
              value={sort}
              onChange={(event) =>
                setSort(event.target.value as LibrarySortOption)
              }
              wrapperClassName="w-[164px] max-w-full shrink-0"
              className="h-9"
            >
              {LIBRARY_SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  Ordenar: {option.label}
                </option>
              ))}
            </Select>

            {/* View Mode Toggle */}
            <div
              role="group"
              aria-label="Modo de visualização"
              className="inline-flex items-center h-9 p-0.5 rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-default)] shrink-0"
            >
              <button
                type="button"
                onClick={() => setView("list")}
                aria-pressed={view === "list"}
                aria-label="Visualização em lista tabular"
                title="Lista tabular"
                className={cn(
                  "inline-flex h-7 w-7 items-center justify-center rounded transition-colors cursor-pointer",
                  view === "list"
                    ? "bg-[var(--bg-surface-3)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
                )}
              >
                <List size={15} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setView("grid")}
                aria-pressed={view === "grid"}
                aria-label="Visualização em grid compacto"
                title="Grid compacto"
                className={cn(
                  "inline-flex h-7 w-7 items-center justify-center rounded transition-colors cursor-pointer",
                  view === "grid"
                    ? "bg-[var(--bg-surface-3)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
                )}
              >
                <LayoutGrid size={15} strokeWidth={1.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Row 2: Faceted Filters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
          <Select
            aria-label="Filtrar por categoria"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">Todas as categorias</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
                {typeof cat.conceptCount === "number"
                  ? ` (${cat.conceptCount})`
                  : ""}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filtrar por tipo de conceito"
            value={type}
            onChange={(event) =>
              setType(event.target.value as ConceptType | "")
            }
          >
            <option value="">Todos os tipos</option>
            {CONCEPT_TYPES.map((t) => (
              <option key={t} value={t}>
                {CONCEPT_TYPE_META[t].label}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filtrar por complexidade"
            value={complexity}
            onChange={(event) =>
              setComplexity(event.target.value as ComplexityLevel | "")
            }
          >
            <option value="">Toda complexidade</option>
            {COMPLEXITY_LEVELS.map((level) => (
              <option key={level} value={level}>
                {COMPLEXITY_META[level].label}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filtrar por status de domínio"
            value={mastery}
            onChange={(event) =>
              setMastery(event.target.value as MasteryStatus | "")
            }
          >
            <option value="">Todo domínio</option>
            {MASTERY_STATUSES.map((status) => (
              <option key={status} value={status}>
                {MASTERY_STATUS_META[status].label}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Filtrar por status editorial"
            value={editorial}
            onChange={(event) =>
              setEditorial(event.target.value as EditorialStatus | "")
            }
          >
            <option value="">Todo status editorial</option>
            {EDITORIAL_STATUSES.map((status) => (
              <option key={status} value={status}>
                {EDITORIAL_STATUS_META[status].label}
              </option>
            ))}
          </Select>
        </div>

        {/* Row 3: Custom Tags Strip */}
        {visibleTags.length > 0 ? (
          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-start gap-2">
            <span className="inline-flex items-center gap-1 h-[22px] font-mono text-[11px] text-[var(--text-muted)] shrink-0">
              <TagIcon size={11} strokeWidth={1.5} aria-hidden="true" />
              <span>tags:</span>
            </span>
            <div className="flex flex-wrap items-center gap-1.5 flex-1">
              {visibleTags.map((t) => {
                const isSelected = tag === t.slug;
                return (
                  <TagChip
                    key={t.id}
                    label={
                      typeof t.conceptCount === "number" && t.conceptCount > 0
                        ? `${t.slug} (${t.conceptCount})`
                        : t.slug
                    }
                    color={t.color}
                    active={isSelected}
                    onClick={() => setTag(isSelected ? "" : t.slug)}
                  />
                );
              })}
              {totalTagsPool > 14 ? (
                <button
                  type="button"
                  onClick={() => setShowAllTags((prev) => !prev)}
                  className="font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--text-primary)] px-1.5 h-[22px] cursor-pointer"
                >
                  {showAllTags
                    ? "mostrar menos"
                    : `+${totalTagsPool - 14} tags`}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>

      {/* Results Status Strip */}
      <div className="flex items-center justify-between gap-3 flex-wrap text-[12.5px]">
        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
          <span className="font-mono tabular-nums text-[var(--text-primary)] font-medium">
            {fetchState.total}
          </span>
          <span>
            {fetchState.total === 1
              ? "conceito encontrado"
              : "conceitos encontrados"}
          </span>
          {activeFilterCount > 0 ? (
            <span className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
              {activeFilterCount}{" "}
              {activeFilterCount === 1 ? "filtro ativo" : "filtros ativos"}
            </span>
          ) : null}
        </div>

        {activeFilterCount > 0 ? (
          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
            <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Limpar filtros</span>
          </Button>
        ) : null}
      </div>

      {/* Error feedback */}
      {fetchState.error ? (
        <div
          role="alert"
          className="rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-[13px] text-[#F29BA2]"
        >
          {fetchState.error}
        </div>
      ) : null}

      {/* Main Results Surface */}
      {fetchState.items.length === 0 && !isLoading ? (
        <EmptyState
          icon={Search}
          title="Nenhum conceito corresponde aos filtros aplicados"
          description="Ajuste os critérios de categoria, complexidade, domínio ou remova termos da busca para ampliar o catálogo."
          action={
            activeFilterCount > 0 ? (
              <Button variant="secondary" size="sm" onClick={clearAllFilters}>
                <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>Limpar filtros</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className={cn(isLoading && "opacity-70 transition-opacity")}>
          {view === "grid" ? (
            <LibraryGridView
              items={fetchState.items}
              traySlugs={traySlugs}
              pendingFavorites={pendingFavorites}
              onToggleFavorite={handleToggleFavorite}
              onTogglePromptTray={handleTogglePromptTray}
              onSelectCategory={(slug) => setCategory(slug)}
              onSelectTag={(slug) => setTag(slug)}
            />
          ) : (
            <LibraryListView
              items={fetchState.items}
              traySlugs={traySlugs}
              pendingFavorites={pendingFavorites}
              onToggleFavorite={handleToggleFavorite}
              onTogglePromptTray={handleTogglePromptTray}
              onSelectCategory={(slug) => setCategory(slug)}
              onSelectTag={(slug) => setTag(slug)}
            />
          )}
        </div>
      )}
    </div>
  );
}
