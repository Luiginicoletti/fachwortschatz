"use client";

import {
  startTransition,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  Check,
  ClipboardCheck,
  Copy,
  LayoutGrid,
  List,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  Tag as TagIcon,
  X,
} from "lucide-react";
import { TagChip } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { EmptyState } from "@/components/ui/empty-state";
import { Select } from "@/components/ui/input";
import { CONCEPT_THEMES, getConceptThemeOrder } from "@/content/data/themes";
import { HOME_ELEMENTS } from "@/components/home/elements";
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
import type { Category, ConceptListItem, Tag } from "@/domain/types";
import { useI18n } from "@/i18n/provider";
import {
  applyLearning,
  useLearningEntries,
  useLearningStore,
} from "@/store/learning.store";
import { formatReview, useReviewStore } from "@/store/review.store";
import { useWorkspaceStore } from "@/store/workspace.store";
import {
  LibraryGridSkeleton,
  LibraryGridView,
  type LibraryGridSection,
} from "./library-grid-view";
import { LibraryListView } from "./library-list-view";
import {
  buildConceptsApiQuery,
  buildLibraryBrowserParams,
  countActiveLibraryFilters,
  LIBRARY_SORT_VALUES,
  parseLibraryParams,
  type LibraryFilters,
  type LibrarySortOption,
  type LibraryViewMode,
} from "./library-types";

const emptySubscribe = () => () => {};

/** A revisão é ferramenta de quem mantém o corpus: não vai para o site publicado. */
const REVIEW_AVAILABLE = process.env.NODE_ENV === "development";

/** Tags de elemento da página inicial: aparecem primeiro, como filtro principal. */
const ELEMENT_BY_TAG = new Map(
  HOME_ELEMENTS.map((element, order) => [
    element.tagSlug,
    { key: element.key, order },
  ]),
);

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function toolbarButtonClass(active: boolean): string {
  return cn(
    "inline-flex items-center gap-1.5 h-9 px-3 rounded-md text-[12.5px] font-medium shrink-0",
    "border transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer",
    active
      ? "bg-[var(--bg-surface-3)] border-[var(--border-strong)] text-[var(--text-primary)]"
      : "bg-[var(--bg-surface-2)] border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
  );
}

/** Pedido de fora da bancada para mostrar só uma tag; `id` distingue repetições. */
export interface LibraryTagRequest {
  id: number;
  tag: string;
}

export interface LibraryWorkbenchProps {
  /** Página que hospeda a bancada: os filtros são gravados na URL dela. */
  basePath: "/" | "/biblioteca";
  initialItems: ConceptListItem[];
  initialTotal: number;
  /** Filtros com que o servidor montou `initialItems`. */
  initialFilters: LibraryFilters;
  /**
   * Presente quando `initialItems` traz só o primeiro tema: quantos conceitos
   * cada tema tem no total. O resto é buscado ao rolar ou filtrar.
   */
  initialThemeCounts?: Record<string, number>;
  tagRequest?: LibraryTagRequest | null;
  categories: Category[];
  tags: Tag[];
}

interface FetchState {
  queryKey: string;
  items: ConceptListItem[];
  total: number;
  error: string | null;
  /** Só o primeiro tema chegou; falta buscar o resto. */
  partial: boolean;
}

/**
 * Lista completa já baixada nesta visita. Ao voltar de um conceito, a página
 * nasce com a altura inteira e o navegador consegue restaurar a rolagem.
 */
const completeLists = new Map<string, Pick<FetchState, "items" | "total">>();

const NO_FILTERS = parseLibraryParams(new URLSearchParams()).filters;

/** Distância do fim da lista em que o restante começa a ser buscado. */
const LOAD_AHEAD_PX = 700;

export function LibraryWorkbench({
  basePath,
  initialItems,
  initialTotal,
  initialFilters: serverFilters,
  initialThemeCounts,
  tagRequest = null,
  categories,
  tags,
}: LibraryWorkbenchProps) {
  const isClient = useIsClient();
  const { locale, t, enums } = useI18n();
  const isEn = locale === "en";

  const promptTray = useWorkspaceStore((state) => state.promptTray);
  const toggleConcept = useWorkspaceStore((state) => state.toggleConcept);

  // Ao voltar de um conceito, a página vem do cache com os filtros de quando foi
  // aberta; a URL é que guarda os filtros em que a pessoa estava.
  const searchParams = useSearchParams();
  const [{ filters: initialFilters, view: initialView }] = useState(() =>
    parseLibraryParams(new URLSearchParams(searchParams.toString())),
  );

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
  const [theme, setTheme] = useState(initialFilters.theme);
  const [showFilters, setShowFilters] = useState(
    Boolean(
      initialFilters.category ||
        initialFilters.type ||
        initialFilters.complexity ||
        initialFilters.mastery ||
        initialFilters.editorial,
    ),
  );
  const [reviewCopied, setReviewCopied] = useState(false);
  const [sort, setSort] = useState<LibrarySortOption>(initialFilters.sort);
  const [view, setView] = useState<LibraryViewMode>(initialView);
  const [showAllTags, setShowAllTags] = useState(false);

  const initialQueryKey = useMemo(
    () => buildConceptsApiQuery(serverFilters, locale),
    [serverFilters, locale],
  );

  const [fetchState, setFetchState] = useState<FetchState>(() => {
    const complete = initialThemeCounts
      ? completeLists.get(initialQueryKey)
      : undefined;
    return {
      queryKey: initialQueryKey,
      items: complete?.items ?? initialItems,
      total: complete?.total ?? initialTotal,
      error: null,
      partial: Boolean(initialThemeCounts) && !complete,
    };
  });
  const [nearEnd, setNearEnd] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const { entries: learningEntries, ready: learningReady } =
    useLearningEntries();
  const toggleFavorite = useLearningStore((state) => state.toggleFavorite);
  const review = useReviewStore();
  const reviewing = REVIEW_AVAILABLE && isClient && review.active;

  const searchInputRef = useRef<HTMLInputElement>(null);
  /** URLs que a própria bancada escreveu e o Next ainda não devolveu. */
  const pendingUrlsRef = useRef<string[]>([]);
  const appliedUrlRef = useRef(searchParams.toString());

  const applyFilters = useCallback((next: LibraryFilters) => {
    setSearchInput(next.q);
    setDebouncedQuery(next.q);
    setCategory(next.category);
    setType(next.type);
    setComplexity(next.complexity);
    setMastery(next.mastery);
    setEditorial(next.editorial);
    setFavorite(next.favorite);
    setTag(next.tag);
    setTheme(next.theme);
    setSort(next.sort);
  }, []);

  const applyUrl = useCallback(
    (query: string) => {
      const next = parseLibraryParams(new URLSearchParams(query));
      applyFilters(next.filters);
      setView(next.view);
    },
    [applyFilters],
  );

  const [handledRequest, setHandledRequest] = useState(tagRequest?.id ?? 0);
  if (tagRequest && tagRequest.id !== handledRequest) {
    setHandledRequest(tagRequest.id);
    applyFilters({ ...NO_FILTERS, tag: tagRequest.tag });
  }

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
      theme,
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
      theme,
      sort,
    ],
  );

  const currentApiQueryKey = useMemo(
    () => buildConceptsApiQuery(effectiveFilters, locale),
    [effectiveFilters, locale],
  );

  // Keep browser URL searchParams synchronized without unmounting/losing input focus
  useEffect(() => {
    const params = buildLibraryBrowserParams(effectiveFilters, view);
    const qs = params.toString();
    const nextUrl = qs ? `${basePath}?${qs}` : basePath;
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      pendingUrlsRef.current.push(qs);
      window.history.replaceState(null, "", nextUrl);
    }
  }, [basePath, effectiveFilters, view]);

  // Um link para esta mesma página (ex.: "Início" no menu) muda a URL sem remontar
  // nada, porque o Next reaproveita a tela. URL que não fomos nós que escrevemos
  // vale como navegação: a lista passa a seguir os filtros dela.
  const urlQuery = searchParams.toString();
  useEffect(() => {
    const pending = pendingUrlsRef.current;
    const position = pending.lastIndexOf(urlQuery);
    if (position >= 0) {
      pending.splice(0, position + 1);
      appliedUrlRef.current = urlQuery;
      return;
    }
    if (urlQuery === appliedUrlRef.current) return;
    appliedUrlRef.current = urlQuery;
    applyUrl(urlQuery);
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [urlQuery, applyUrl]);

  // Domínio, favoritos, tema e revisão são filtrados no cliente: precisam de tudo.
  const hasPersonalFilter = Boolean(mastery) || favorite;
  const needsEverything =
    nearEnd ||
    Boolean(theme) ||
    hasPersonalFilter ||
    reviewing ||
    view === "list";
  const isStale = fetchState.queryKey !== currentApiQueryKey;
  const isLoadingRest = !isStale && fetchState.partial;
  const shouldFetch = isStale || (fetchState.partial && needsEverything);

  useEffect(() => {
    const target = loadMoreRef.current;
    if (!isLoadingRest || !target) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setNearEnd(true);
      },
      { rootMargin: `${LOAD_AHEAD_PX}px 0px` },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [isLoadingRest]);

  // Fetch filtered concepts whenever query key changes
  useEffect(() => {
    if (!shouldFetch) return;

    const controller = new AbortController();

    const runFetch = async () => {
      try {
        let data = completeLists.get(currentApiQueryKey);
        if (!data) {
          const res = await fetch(`/api/concepts?${currentApiQueryKey}`, {
            signal: controller.signal,
            headers: { Accept: "application/json" },
          });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }
          data = (await res.json()) as Pick<FetchState, "items" | "total">;
        }
        if (!controller.signal.aborted) {
          const items = Array.isArray(data.items) ? data.items : [];
          const total = typeof data.total === "number" ? data.total : 0;
          if (initialThemeCounts && currentApiQueryKey === initialQueryKey) {
            completeLists.set(currentApiQueryKey, { items, total });
          }
          const showResult = () =>
            setFetchState({
              queryKey: currentApiQueryKey,
              items,
              total,
              error: null,
              partial: false,
            });
          // Filtro pedido pela pessoa entra na hora; o resto da lista, que ela nem
          // vê ainda, espera a vez para não travar a rolagem.
          if (isStale) showResult();
          else startTransition(showResult);
        }
      } catch {
        if (!controller.signal.aborted) {
          setFetchState((prev) => ({
            ...prev,
            queryKey: currentApiQueryKey,
            error: isEn
              ? "Unable to refresh library results right now."
              : "Não foi possível atualizar os resultados da biblioteca.",
          }));
        }
      }
    };

    void runFetch();

    return () => {
      controller.abort();
    };
  }, [
    shouldFetch,
    isStale,
    retryCount,
    currentApiQueryKey,
    initialQueryKey,
    initialThemeCounts,
    isEn,
  ]);

  const isLoading = shouldFetch;

  // Domínio e favoritos são estado pessoal: aplicados e filtrados no cliente.
  const personalItems = useMemo(() => {
    const overlaid = fetchState.items.map((item) =>
      applyLearning(item, learningEntries),
    );
    if (!hasPersonalFilter) return overlaid;
    return overlaid.filter(
      (item) =>
        (!mastery || item.masteryStatus === mastery) &&
        (!favorite || item.isFavorite),
    );
  }, [fetchState.items, learningEntries, hasPersonalFilter, mastery, favorite]);
  const themeCounts = useMemo(() => {
    if (isLoadingRest && initialThemeCounts) {
      return new Map(Object.entries(initialThemeCounts));
    }
    const counts = new Map<string, number>();
    for (const item of personalItems) {
      if (!item.themeKey) continue;
      counts.set(item.themeKey, (counts.get(item.themeKey) ?? 0) + 1);
    }
    return counts;
  }, [personalItems, isLoadingRest, initialThemeCounts]);
  const themeItems = useMemo(() => {
    const list = theme
      ? personalItems.filter((item) => item.themeKey === theme)
      : personalItems;
    if (sort !== "theme") return list;
    return [...list].sort(
      (a, b) => getConceptThemeOrder(a.slug) - getConceptThemeOrder(b.slug),
    );
  }, [personalItems, theme, sort]);
  const reviewable = useMemo(
    () => themeItems.filter((item) => item.editorialStatus === "em_validacao"),
    [themeItems],
  );
  const showPendingOnly = reviewing && review.pendingOnly;
  const displayItems = useMemo(
    () =>
      showPendingOnly
        ? reviewable.filter((item) => !review.entries[item.slug])
        : themeItems,
    [showPendingOnly, reviewable, review.entries, themeItems],
  );
  const reviewedCount = reviewable.filter(
    (item) => review.entries[item.slug],
  ).length;
  const flaggedCount = reviewable.filter(
    (item) => review.entries[item.slug]?.verdict === "problema",
  ).length;
  const displayTotal = !isLoadingRest
    ? displayItems.length
    : theme
      ? (themeCounts.get(theme) ?? 0)
      : fetchState.total;
  const gridSections = useMemo<LibraryGridSection[]>(() => {
    if (sort !== "theme") {
      return [{ key: "all", title: null, items: displayItems }];
    }
    const sections = CONCEPT_THEMES.map((item) => ({
      key: item.key,
      title: isEn ? item.englishName : item.name,
      items: displayItems.filter((concept) => concept.themeKey === item.key),
    }));
    const untagged = displayItems.filter((concept) => !concept.themeKey);
    return [
      ...sections,
      { key: "other", title: isEn ? "Other" : "Outros", items: untagged },
    ].filter((section) => section.items.length > 0);
  }, [displayItems, sort, isEn]);
  // Antes de montar, o localStorage ainda não foi lido: não é "sem resultados".
  const awaitingPersonalState = hasPersonalFilter && !learningReady;
  const activeFilterCount = countActiveLibraryFilters({
    ...effectiveFilters,
    q: searchInput,
  });

  const traySlugs = useMemo(
    () => new Set(isClient ? promptTray.map((item) => item.slug) : []),
    [isClient, promptTray],
  );

  const clearAllFilters = useCallback(() => {
    applyFilters(NO_FILTERS);
    searchInputRef.current?.focus();
  }, [applyFilters]);

  const handleToggleFavorite = useCallback(
    (concept: ConceptListItem) => {
      toggleFavorite(concept.slug);
    },
    [toggleFavorite],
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

  const handleCopyReview = useCallback(async () => {
    await navigator.clipboard.writeText(formatReview(review.entries));
    setReviewCopied(true);
    window.setTimeout(() => setReviewCopied(false), 1800);
  }, [review.entries]);

  const visibleTags = useMemo(() => {
    const withCount = tags.filter((item) => (item.conceptCount ?? 0) > 0 || item.slug === tag);
    const base = withCount.length > 0 ? withCount : tags;
    const elementTags = base
      .filter((item) => ELEMENT_BY_TAG.has(item.slug))
      .sort(
        (a, b) =>
          (ELEMENT_BY_TAG.get(a.slug)?.order ?? 0) -
          (ELEMENT_BY_TAG.get(b.slug)?.order ?? 0),
      );
    const list = [
      ...elementTags,
      ...base.filter((item) => !ELEMENT_BY_TAG.has(item.slug)),
    ];
    if (showAllTags) return list;
    const sliced = list.slice(0, 14);
    if (tag && !sliced.some((item) => item.slug === tag)) {
      const selected = list.find((item) => item.slug === tag);
      if (selected) sliced.unshift(selected);
    }
    return sliced;
  }, [tags, showAllTags, tag]);

  const activeTag = useMemo(() => {
    const found = tag ? tags.find((item) => item.slug === tag) : undefined;
    if (!found) return null;
    const element = ELEMENT_BY_TAG.get(found.slug);
    return {
      label: element ? t.home.elements[element.key] : found.name || found.slug,
      color: found.color,
    };
  }, [tag, tags, t]);

  const totalTagsPool = useMemo(() => {
    const withCount = tags.filter((item) => (item.conceptCount ?? 0) > 0);
    return withCount.length > 0 ? withCount.length : tags.length;
  }, [tags]);

  return (
    <div className="space-y-4">
      {/* Control Bar: Search + Primary Actions */}
      <section
        aria-label={
          isEn ? "Library search and filters" : "Filtros e busca da biblioteca"
        }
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
                if (nextVal.trim() && !searchInput.trim() && sort === "theme") {
                  setSort("relevance");
                } else if (!nextVal.trim() && sort === "relevance") {
                  setSort("theme");
                }
              }}
              aria-label={t.library.searchPlaceholder}
              placeholder={t.library.searchPlaceholder}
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
                  if (sort === "relevance") setSort("theme");
                  searchInputRef.current?.focus();
                }}
                aria-label={t.common.clear}
                className="absolute right-2 inline-flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface-3)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <X size={13} strokeWidth={1.5} />
              </button>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0 lg:shrink-0">
            <button
              type="button"
              onClick={() => setShowFilters((prev) => !prev)}
              aria-expanded={showFilters}
              aria-controls="library-filters"
              className={toolbarButtonClass(showFilters)}
            >
              <SlidersHorizontal size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.library.moreFilters}</span>
            </button>

            {REVIEW_AVAILABLE ? (
              <button
                type="button"
                onClick={() => {
                  review.toggleActive();
                  setView("grid");
                }}
                aria-pressed={reviewing}
                className={toolbarButtonClass(reviewing)}
              >
                <ClipboardCheck size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>{t.library.review.toggle}</span>
              </button>
            ) : null}

            {/* Favorites Toggle */}
            <button
              type="button"
              onClick={() => setFavorite((prev) => !prev)}
              aria-pressed={favorite}
              className={toolbarButtonClass(favorite)}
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
              <span>{t.dashboard.sections.favorites}</span>
            </button>

            {/* Sort Select */}
            <Select
              aria-label={t.library.filterPlaceholders.sort}
              value={sort}
              onChange={(event) =>
                setSort(event.target.value as LibrarySortOption)
              }
              wrapperClassName="w-[180px] max-w-full shrink-0"
              className="h-9"
            >
              {LIBRARY_SORT_VALUES.map((optionValue) => (
                <option key={optionValue} value={optionValue}>
                  {t.library.filterPlaceholders.sort}:{" "}
                  {t.library.sortOptions[optionValue]}
                </option>
              ))}
            </Select>

            {/* View Mode Toggle */}
            <div
              role="group"
              aria-label={isEn ? "View mode" : "Modo de visualização"}
              className="inline-flex items-center h-9 p-0.5 rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-default)] shrink-0"
            >
              <button
                type="button"
                onClick={() => setView("list")}
                aria-pressed={view === "list"}
                aria-label={t.library.listView}
                title={t.library.listView}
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
                aria-label={t.library.gridView}
                title={t.library.gridView}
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

        {/* Row 2: temas, o filtro principal */}
        <div
          role="group"
          aria-label={t.library.sortOptions.theme}
          className="flex gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0"
        >
          {[
            { key: "", label: t.library.allThemes, count: isLoadingRest ? fetchState.total : personalItems.length },
            ...CONCEPT_THEMES.map((item) => ({
              key: item.key,
              label: isEn ? item.englishName : item.name,
              count: themeCounts.get(item.key) ?? 0,
            })).filter((item) => item.count > 0 || item.key === theme),
          ].map((item) => (
            <button
              key={item.key || "all"}
              type="button"
              onClick={() => setTheme(item.key === theme ? "" : item.key)}
              aria-pressed={theme === item.key}
              className={cn(
                "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-md border px-2.5 text-[12.5px] whitespace-nowrap transition-colors cursor-pointer",
                theme === item.key
                  ? "border-[var(--accent-tech-border)] bg-[var(--accent-tech-soft)] text-[var(--text-primary)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
              )}
            >
              {item.label}
              <span className="font-mono text-[10.5px] tabular-nums text-[var(--text-muted)]">
                {item.count}
              </span>
            </button>
          ))}
        </div>

        {/* Row 3: filtros técnicos e tags, recolhidos por padrão */}
        {showFilters ? (
          <div id="library-filters" className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
              <Select
                aria-label={t.library.filterPlaceholders.category}
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="">{t.library.filterPlaceholders.category}</option>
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
                aria-label={t.library.filterPlaceholders.type}
                value={type}
                onChange={(event) =>
                  setType(event.target.value as ConceptType | "")
                }
              >
                <option value="">{t.library.filterPlaceholders.type}</option>
                {CONCEPT_TYPES.map((conceptType) => (
                  <option key={conceptType} value={conceptType}>
                    {enums.conceptType[conceptType].label}
                  </option>
                ))}
              </Select>

              <Select
                aria-label={t.library.filterPlaceholders.complexity}
                value={complexity}
                onChange={(event) =>
                  setComplexity(event.target.value as ComplexityLevel | "")
                }
              >
                <option value="">{t.library.filterPlaceholders.complexity}</option>
                {COMPLEXITY_LEVELS.map((level) => (
                  <option key={level} value={level}>
                    {enums.complexity[level].label}
                  </option>
                ))}
              </Select>

              <Select
                aria-label={t.library.filterPlaceholders.mastery}
                value={mastery}
                onChange={(event) =>
                  setMastery(event.target.value as MasteryStatus | "")
                }
              >
                <option value="">{t.library.filterPlaceholders.mastery}</option>
                {MASTERY_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {enums.masteryStatus[status].label}
                  </option>
                ))}
              </Select>

              <Select
                aria-label={t.library.filterPlaceholders.editorialStatus}
                value={editorial}
                onChange={(event) =>
                  setEditorial(event.target.value as EditorialStatus | "")
                }
              >
                <option value="">
                  {t.library.filterPlaceholders.editorialStatus}
                </option>
                {EDITORIAL_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {enums.editorialStatus[status].label}
                  </option>
                ))}
              </Select>
            </div>

            {/* Custom Tags Strip */}
            {visibleTags.length > 0 ? (
              <div className="pt-2 border-t border-[var(--border-subtle)] flex items-start gap-2">
                <span className="inline-flex items-center gap-1 h-[22px] font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                  <TagIcon size={11} strokeWidth={1.5} aria-hidden="true" />
                  <span>{t.library.tagsLabel.toLowerCase()}:</span>
                </span>
                <div className="flex flex-wrap items-center gap-1.5 flex-1">
                  {visibleTags.map((tagItem) => {
                    const isSelected = tag === tagItem.slug;
                    const element = ELEMENT_BY_TAG.get(tagItem.slug);
                    const tagLabel = element
                      ? t.home.elements[element.key]
                      : tagItem.name || tagItem.slug;
                    return (
                      <TagChip
                        key={tagItem.id}
                        label={
                          typeof tagItem.conceptCount === "number" &&
                          tagItem.conceptCount > 0
                            ? `${tagLabel} (${tagItem.conceptCount})`
                            : tagLabel
                        }
                        color={tagItem.color}
                        active={isSelected}
                        onClick={() => setTag(isSelected ? "" : tagItem.slug)}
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
                        ? t.library.lessTags.toLowerCase()
                        : `+${totalTagsPool - 14} ${t.common.tags}`}
                    </button>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      {reviewing ? (
        <section
          aria-label={t.library.review.toggle}
          className="sticky top-[60px] z-10 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-2)] px-3.5 py-2.5 text-[12.5px] text-[var(--text-secondary)]"
        >
          <span aria-live="polite">
            <span className="font-mono tabular-nums text-[var(--text-primary)]">
              {reviewedCount}/{reviewable.length}
            </span>{" "}
            {t.library.review.progress}
            {flaggedCount > 0 ? (
              <>
                {" · "}
                <span className="font-mono tabular-nums text-[var(--status-em-validacao)]">
                  {flaggedCount}
                </span>{" "}
                {t.library.review.flagged}
              </>
            ) : null}
          </span>
          <progress
            value={reviewedCount}
            max={Math.max(reviewable.length, 1)}
            aria-label={t.library.review.progress}
            className="h-1.5 min-w-24 flex-1 overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-[var(--bg-surface-3)] [&::-webkit-progress-value]:bg-[var(--status-publicado)] [&::-moz-progress-bar]:bg-[var(--status-publicado)]"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={review.togglePendingOnly}
              aria-pressed={review.pendingOnly}
              className={cn(toolbarButtonClass(review.pendingOnly), "h-8")}
            >
              {t.library.review.pendingOnly}
            </button>
            <button
              type="button"
              onClick={() => void handleCopyReview()}
              className={cn(toolbarButtonClass(false), "h-8")}
            >
              {reviewCopied ? (
                <Check size={13} strokeWidth={2} aria-hidden="true" />
              ) : (
                <Copy size={13} strokeWidth={1.5} aria-hidden="true" />
              )}
              {reviewCopied ? t.library.review.copied : t.library.review.copy}
            </button>
          </div>
        </section>
      ) : null}

      {/* Results Status Strip */}
      <div className="flex items-center justify-between gap-3 flex-wrap text-[12.5px]">
        <div className="flex items-center gap-2 text-[var(--text-secondary)]">
          <span className="font-mono tabular-nums text-[var(--text-primary)] font-medium">
            {displayTotal}
          </span>
          <span>
            {isEn
              ? displayTotal === 1
                ? "concept found"
                : "concepts found"
              : displayTotal === 1
                ? "conceito encontrado"
                : "conceitos encontrados"}
          </span>
          {activeFilterCount > 0 ? (
            <span className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
              {activeFilterCount}{" "}
              {isEn
                ? activeFilterCount === 1
                  ? "active filter"
                  : "active filters"
                : activeFilterCount === 1
                  ? "filtro ativo"
                  : "filtros ativos"}
            </span>
          ) : null}
          {activeTag && !showFilters ? (
            <TagChip
              label={activeTag.label}
              color={activeTag.color}
              active
              onRemove={() => setTag("")}
            />
          ) : null}
        </div>

        {activeFilterCount > 0 ? (
          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
            <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>{t.library.clearFilters}</span>
          </Button>
        ) : null}
      </div>

      {/* Error feedback */}
      {fetchState.error && !isLoadingRest ? (
        <div
          role="alert"
          className="rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-[13px] text-[#F29BA2]"
        >
          {fetchState.error}
        </div>
      ) : null}

      {/* Main Results Surface */}
      {awaitingPersonalState ? (
        <div aria-busy="true" className="min-h-[240px]" />
      ) : displayItems.length === 0 && !isLoading ? (
        <EmptyState
          icon={showPendingOnly && reviewable.length > 0 ? Check : Search}
          title={
            showPendingOnly && reviewable.length > 0
              ? t.library.review.done
              : t.library.emptyState.title
          }
          description={
            showPendingOnly && reviewable.length > 0
              ? t.library.review.doneDescription
              : t.library.emptyState.description
          }
          action={
            activeFilterCount > 0 ? (
              <Button variant="secondary" size="sm" onClick={clearAllFilters}>
                <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>{t.library.emptyState.clearCta}</span>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className={cn(isStale && "opacity-70 transition-opacity")}>
          {view === "grid" ? (
            <LibraryGridView
              sections={gridSections}
              reviewEntries={reviewing ? review.entries : null}
              onToggleFavorite={handleToggleFavorite}
            />
          ) : (
            <LibraryListView
              items={displayItems}
              traySlugs={traySlugs}
              onToggleFavorite={handleToggleFavorite}
              onTogglePromptTray={handleTogglePromptTray}
              onSelectCategory={(slug) => setCategory(slug)}
              onSelectTag={(slug) => setTag(slug)}
            />
          )}
        </div>
      )}

      {/* Enquanto a lista está incompleta: marca o ponto de carregar o resto. */}
      {isLoadingRest && fetchState.error ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-[13px] text-[#F29BA2]"
        >
          {fetchState.error}
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setFetchState((prev) => ({ ...prev, error: null }));
              setNearEnd(true);
              setRetryCount((count) => count + 1);
            }}
          >
            {t.common.retry}
          </Button>
        </div>
      ) : isLoadingRest ? (
        <div ref={loadMoreRef} role="status">
          <span className="sr-only">{t.library.loadingMore}</span>
          <LibraryGridSkeleton />
        </div>
      ) : null}
    </div>
  );
}
