"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  Cpu,
  GitBranch,
  Layers,
  Loader2,
  Play,
  Plus,
  Search,
  Terminal,
  X,
} from "lucide-react";
import {
  Badge,
  CategoryDot,
  ComplexityMeter,
  EditorialStatusBadge,
  MasteryBadge,
} from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { EmptyState } from "@/components/ui/empty-state";
import { useI18n } from "@/i18n/provider";
import type { SearchResponse, SearchResult } from "@/services/search/provider";
import { DEFAULT_MASTERY, useLearningEntries } from "@/store/learning.store";
import { useWorkspaceStore } from "@/store/workspace.store";

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export interface ProblemExplorerProps {
  initialQuery: string;
  initialResponse: SearchResponse | null;
}

interface ExplorerFetchState {
  fetchKey: string;
  response: SearchResponse | null;
  error: string | null;
}

export function ProblemExplorer({
  initialQuery,
  initialResponse,
}: ProblemExplorerProps) {
  const router = useRouter();
  const isClient = useIsClient();
  const { locale, t, enums } = useI18n();
  const { entries: learningEntries } = useLearningEntries();
  const isEn = locale === "en";

  const promptTray = useWorkspaceStore((state) => state.promptTray);
  const addConcept = useWorkspaceStore((state) => state.addConcept);
  const toggleConcept = useWorkspaceStore((state) => state.toggleConcept);

  const initialTrimmed = initialQuery.trim();
  const initialFetchKey = initialTrimmed ? `${locale}:${initialTrimmed}` : "";

  const [inputValue, setInputValue] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialTrimmed);
  const [fetchState, setFetchState] = useState<ExplorerFetchState>({
    fetchKey: initialFetchKey,
    response: initialResponse,
    error: null,
  });
  const [selectionOverride, setSelectionOverride] = useState<{
    query: string;
    slugs: string[];
  } | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const lastFetchedKeyRef = useRef<string>(initialFetchKey);

  // Immediate focus on search field on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Debounced natural-language search when user types
  useEffect(() => {
    const trimmed = inputValue.trim();
    const timer = window.setTimeout(() => {
      setActiveQuery(trimmed);
    }, 240);
    return () => window.clearTimeout(timer);
  }, [inputValue]);

  // Synchronize ?q= in browser URL without reloading
  useEffect(() => {
    const nextUrl = activeQuery
      ? `/explorar?q=${encodeURIComponent(activeQuery)}`
      : "/explorar";
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.replaceState(null, "", nextUrl);
    }
  }, [activeQuery]);

  const activeFetchKey = activeQuery ? `${locale}:${activeQuery}` : "";

  // Query /api/search?mode=problem&q=...&locale=... whenever activeQuery or locale changes
  useEffect(() => {
    if (!activeQuery) {
      lastFetchedKeyRef.current = "";
      return;
    }

    if (activeFetchKey === lastFetchedKeyRef.current) return;

    const controller = new AbortController();

    const runSearch = async () => {
      try {
        const res = await fetch(
          `/api/search?mode=problem&q=${encodeURIComponent(activeQuery)}&limit=16&locale=${locale}`,
          {
            signal: controller.signal,
            headers: { Accept: "application/json" },
          },
        );
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data = (await res.json()) as SearchResponse;
        if (!controller.signal.aborted) {
          lastFetchedKeyRef.current = activeFetchKey;
          setFetchState({
            fetchKey: activeFetchKey,
            response: data,
            error: null,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setFetchState({
            fetchKey: activeFetchKey,
            response: null,
            error: isEn
              ? "Unable to run semantic search right now. Please try again."
              : "Não foi possível executar a busca semântica agora. Tente novamente.",
          });
        }
      }
    };

    void runSearch();

    return () => {
      controller.abort();
    };
  }, [activeQuery, activeFetchKey, locale, isEn]);

  const isLoading = Boolean(activeQuery) && fetchState.fetchKey !== activeFetchKey;
  const activeResponse =
    activeQuery && fetchState.fetchKey === activeFetchKey
      ? fetchState.response
      : null;
  const activeError =
    activeQuery && fetchState.fetchKey === activeFetchKey
      ? fetchState.error
      : null;

  const results = useMemo(
    () => activeResponse?.results ?? [],
    [activeResponse],
  );

  // Derived selection set: defaults to top 5 ranked concepts for the current query
  const selectedSlugs = useMemo(() => {
    if (!activeQuery || results.length === 0) return [];
    if (selectionOverride && selectionOverride.query === activeQuery) {
      const validSlugs = new Set(results.map((r) => r.slug));
      return selectionOverride.slugs.filter((slug) => validSlugs.has(slug));
    }
    return results.slice(0, 5).map((r) => r.slug);
  }, [activeQuery, results, selectionOverride]);

  const selectedSlugSet = useMemo(
    () => new Set(selectedSlugs),
    [selectedSlugs],
  );

  const traySlugs = useMemo(
    () => new Set(isClient ? promptTray.map((item) => item.slug) : []),
    [isClient, promptTray],
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setActiveQuery(inputValue.trim());
  };

  const handleSelectScenario = (scenarioQuery: string) => {
    setInputValue(scenarioQuery);
    setActiveQuery(scenarioQuery);
    inputRef.current?.focus();
  };

  const toggleResultInSelection = useCallback(
    (slug: string) => {
      if (!activeQuery) return;
      const current = new Set(selectedSlugs);
      if (current.has(slug)) {
        current.delete(slug);
      } else {
        current.add(slug);
      }
      setSelectionOverride({
        query: activeQuery,
        slugs: Array.from(current),
      });
    },
    [activeQuery, selectedSlugs],
  );

  const handleBuildPromptWithResults = useCallback(() => {
    if (results.length === 0) return;

    const chosen =
      selectedSlugs.length > 0
        ? results.filter((r) => selectedSlugSet.has(r.slug))
        : results.slice(0, 5);

    for (const item of chosen) {
      addConcept({
        slug: item.slug,
        name: item.name,
        categoryName: item.categoryName,
        accentColor: item.categoryAccentColor,
      });
    }

    const targetUrl = activeQuery
      ? `/prompt-builder?goal=${encodeURIComponent(activeQuery)}`
      : "/prompt-builder";
    router.push(targetUrl);
  }, [
    results,
    selectedSlugs.length,
    selectedSlugSet,
    addConcept,
    activeQuery,
    router,
  ]);

  const handleToggleTray = useCallback(
    (item: SearchResult) => {
      toggleConcept({
        slug: item.slug,
        name: item.name,
        categoryName: item.categoryName,
        accentColor: item.categoryAccentColor,
      });
    },
    [toggleConcept],
  );

  return (
    <div className="space-y-6">
      {/* Header + Technical Pipeline Strip */}
      <header className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <p className="micro-label mb-1">{t.explorer.eyebrow}</p>
            <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
              {t.explorer.title}
            </h1>
          </div>
          <Link
            href="/biblioteca"
            className="inline-flex items-center gap-1 text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0"
          >
            <span>
              {isEn ? "Browse full catalog" : "Navegar catálogo completo"}
            </span>
            <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>

        {/* Crisp Engineering Flow Bar */}
        <ol
          aria-label={
            isEn ? "Technical resolution flow" : "Fluxo de resolução técnica"
          }
          className="flex flex-wrap items-center gap-1.5 text-[11.5px] font-mono text-[var(--text-muted)]"
        >
          {t.explorer.pipelineSteps.map((step, idx) => (
            <li key={step} className="inline-flex items-center gap-1.5">
              <span
                className={cn(
                  "px-2 py-0.5 rounded border",
                  idx === 0
                    ? "bg-[var(--bg-surface-2)] border-[var(--border-default)] text-[var(--text-primary)]"
                    : "bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)]",
                )}
              >
                {step}
              </span>
              {idx < t.explorer.pipelineSteps.length - 1 ? (
                <ArrowRight
                  size={11}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[var(--text-muted)] opacity-60"
                />
              ) : null}
            </li>
          ))}
        </ol>
      </header>

      {/* Primary Natural-Language Problem Input */}
      <section
        aria-label={
          isEn
            ? "Describe your engineering problem"
            : "Descreva o problema de engenharia"
        }
        className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-1)] p-4 space-y-4"
      >
        <form
          onSubmit={handleSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
        >
          <div className="relative flex-1 flex items-center">
            {isLoading ? (
              <Loader2
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 text-[var(--accent-tech)] animate-spin"
              />
            ) : (
              <Compass
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 text-[var(--text-muted)]"
              />
            )}
            <input
              ref={inputRef}
              type="search"
              value={inputValue}
              onChange={(event) => setInputValue(event.target.value)}
              aria-label={t.explorer.subtitle}
              placeholder={t.explorer.placeholder}
              className={cn(
                "w-full h-10 pl-9 pr-9 rounded-md",
                "bg-[var(--bg-surface-2)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]",
                "border border-[var(--border-default)]",
                "transition-[border-color,background-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                "hover:border-[var(--border-strong)] focus:outline-none focus:border-[var(--border-focus)]",
              )}
            />
            {inputValue ? (
              <button
                type="button"
                onClick={() => {
                  setInputValue("");
                  setActiveQuery("");
                  setSelectionOverride(null);
                  inputRef.current?.focus();
                }}
                aria-label={t.explorer.clearSearch}
                className="absolute right-2 inline-flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface-3)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
              >
                <X size={14} strokeWidth={1.5} />
              </button>
            ) : null}
          </div>

          <Button
            type="submit"
            variant="primary"
            className="h-10 px-4 shrink-0"
          >
            <Search size={14} strokeWidth={1.75} aria-hidden="true" />
            <span>{t.explorer.cta}</span>
          </Button>
        </form>

        {/* 6 Curated Engineering Scenarios */}
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="micro-label">{t.explorer.curatedTitle}</p>
            <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
              {t.explorer.curatedScenarios.length}{" "}
              {isEn ? "scenarios" : "cenários"}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {t.explorer.curatedScenarios.map((scenario) => {
              const isCurrent =
                activeQuery.toLowerCase() === scenario.query.toLowerCase();
              return (
                <button
                  key={scenario.id}
                  type="button"
                  onClick={() => handleSelectScenario(scenario.query)}
                  aria-pressed={isCurrent}
                  className={cn(
                    "group text-left rounded-md border p-2.5",
                    "transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer",
                    isCurrent
                      ? "bg-[var(--bg-surface-3)] border-[var(--border-strong)]"
                      : "bg-[var(--bg-surface-2)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-3)]",
                  )}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-[var(--text-muted)]">
                      {scenario.category}
                    </span>
                    <ArrowRight
                      size={12}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className={cn(
                        "transition-colors",
                        isCurrent
                          ? "text-[var(--accent-tech)]"
                          : "text-[var(--text-muted)] group-hover:text-[var(--text-primary)]",
                      )}
                    />
                  </div>
                  <p className="text-[13px] font-medium text-[var(--text-primary)] leading-[1.35]">
                    {scenario.title}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-[var(--text-muted)] truncate">
                    {scenario.tags.join(", ")}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Error State */}
      {activeError ? (
        <div
          role="alert"
          className="rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-4 py-3 text-[13px] text-[#F29BA2]"
        >
          {activeError}
        </div>
      ) : null}

      {/* Ranked Results Area */}
      {activeQuery ? (
        <section
          aria-label={isEn ? "Ranked results" : "Resultados ranqueados"}
          className="space-y-4"
        >
          {/* Action & Semantic Context Strip */}
          <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[12px] font-medium tabular-nums text-[var(--text-primary)]">
                  {isLoading
                    ? t.explorer.searching
                    : `${activeResponse?.total ?? 0} ${t.explorer.resultsCount}`}
                </span>
                {activeResponse?.detectedDomains.map((domain) => (
                  <Badge key={domain} variant="accent">
                    {domain}
                  </Badge>
                ))}
              </div>

              {activeResponse && activeResponse.expandedTerms.length > 0 ? (
                <p className="text-[12px] text-[var(--text-muted)] font-mono truncate">
                  {t.explorer.expandedTerms.toLowerCase()}:{" "}
                  <span className="text-[var(--text-secondary)]">
                    {activeResponse.expandedTerms.slice(0, 8).join(" · ")}
                  </span>
                </p>
              ) : (
                <p className="text-[12px] text-[var(--text-muted)]">
                  {isEn
                    ? "Ranked by solved problems match, bilingual PT/EN technical synonyms, and knowledge graph relations."
                    : "Ranqueado por aderência aos problemas resolvidos, sinônimos técnicos PT/EN e relações no grafo."}
                </p>
              )}
            </div>

            {results.length > 0 ? (
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <Button
                  variant="primary"
                  size="md"
                  onClick={handleBuildPromptWithResults}
                  className="h-9"
                >
                  <Terminal size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>
                    {t.explorer.buildPromptCta} (
                    {selectedSlugs.length || Math.min(5, results.length)})
                  </span>
                </Button>
              </div>
            ) : null}
          </div>

          {/* Results List */}
          {!isLoading && results.length === 0 ? (
            <EmptyState
              icon={Compass}
              title={t.explorer.emptyState.noResultsTitle}
              description={t.explorer.emptyState.noResultsDesc}
            />
          ) : (
            <div
              className={cn(
                "space-y-3",
                isLoading && "opacity-65 transition-opacity",
              )}
            >
              {results.map((result, index) => {
                const isSelectedForPrompt = selectedSlugSet.has(result.slug);
                const isInTray = traySlugs.has(result.slug);
                const typeMeta = enums.conceptType[result.conceptType];

                return (
                  <article
                    key={result.id}
                    className={cn(
                      "rounded-lg border bg-[var(--bg-surface-1)] overflow-hidden transition-colors duration-150",
                      isSelectedForPrompt
                        ? "border-[var(--border-default)]"
                        : "border-[var(--border-subtle)]",
                    )}
                  >
                    {/* Card Header */}
                    <div className="p-4 flex flex-col md:flex-row md:items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        {/* Rank + Selection Checkbox */}
                        <div className="flex flex-col items-center gap-1.5 pt-0.5 shrink-0">
                          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                            #{String(index + 1).padStart(2, "0")}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleResultInSelection(result.slug)}
                            aria-pressed={isSelectedForPrompt}
                            aria-label={
                              isSelectedForPrompt
                                ? isEn
                                  ? `Remove ${result.name} from Prompt Builder selection`
                                  : `Remover ${result.name} do conjunto para o Prompt Builder`
                                : isEn
                                  ? `Include ${result.name} in Prompt Builder selection`
                                  : `Incluir ${result.name} no conjunto para o Prompt Builder`
                            }
                            title={
                              isSelectedForPrompt
                                ? isEn
                                  ? "Included in prompt selection"
                                  : "Incluído no conjunto de prompt"
                                : isEn
                                  ? "Include in prompt selection"
                                  : "Incluir no conjunto de prompt"
                            }
                            className={cn(
                              "inline-flex h-5 w-5 items-center justify-center rounded border transition-colors cursor-pointer",
                              isSelectedForPrompt
                                ? "bg-[#F1F3F7] border-[#F1F3F7] text-[#090A0D]"
                                : "bg-[var(--bg-surface-2)] border-[var(--border-default)] text-transparent hover:border-[var(--border-strong)]",
                            )}
                          >
                            <Check size={12} strokeWidth={2.5} />
                          </button>
                        </div>

                        {/* Title, Category & Summary */}
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center gap-2 flex-wrap">
                            <CategoryDot
                              color={result.categoryAccentColor}
                              label={result.categoryName}
                            />
                            <span
                              className="text-[var(--text-muted)]"
                              aria-hidden="true"
                            >
                              ·
                            </span>
                            <span className="font-mono text-[11px] text-[var(--text-muted)]">
                              {typeMeta.shortLabel}
                            </span>
                            <ComplexityMeter
                              complexity={result.complexity}
                              showLabel
                            />
                            {result.visualDemoKey ? (
                              <span className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--accent-tech)]">
                                <Play
                                  size={10}
                                  strokeWidth={2}
                                  aria-hidden="true"
                                />
                                <span>{t.common.interactiveDemo.toLowerCase()}</span>
                              </span>
                            ) : null}
                          </div>

                          <div className="flex items-baseline gap-2 flex-wrap">
                            <Link
                              href={`/conceitos/${result.slug}`}
                              className="text-[16px] font-semibold tracking-[-0.015em] text-[var(--text-primary)] hover:text-[var(--accent-tech)] transition-colors"
                            >
                              {result.name}
                            </Link>
                            {result.acronym ? (
                              <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)]">
                                {result.acronym}
                              </span>
                            ) : null}
                            {!isEn && result.ptName ? (
                              <span className="text-[13px] text-[var(--text-muted)]">
                                — {result.ptName}
                              </span>
                            ) : null}
                          </div>

                          <p className="text-[13.5px] leading-[1.55] text-[var(--text-secondary)] max-w-[78ch]">
                            {result.summary}
                          </p>
                        </div>
                      </div>

                      {/* Right Metrics & Actions */}
                      <div className="flex md:flex-col items-center md:items-end justify-between gap-2 shrink-0 pl-8 md:pl-0">
                        <div className="flex items-center gap-2">
                          <div
                            className="flex items-center gap-1.5 px-2 h-6 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]"
                            title={
                              isEn
                                ? "Local semantic relevance score for this problem"
                                : "Aderência semântica local para o problema descrito"
                            }
                          >
                            <span className="font-mono text-[11px] tabular-nums text-[var(--text-primary)] font-medium">
                              {result.matchScore}%
                            </span>
                            <span className="font-mono text-[10px] text-[var(--text-muted)]">
                              match
                            </span>
                          </div>
                          <MasteryBadge
                            status={
                              learningEntries[result.slug]?.mastery ??
                              DEFAULT_MASTERY
                            }
                          />
                          <EditorialStatusBadge
                            status={result.editorialStatus}
                            className="hidden sm:inline-flex"
                          />
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleToggleTray(result)}
                            aria-pressed={isInTray}
                            className={cn(
                              "inline-flex items-center gap-1 h-7 px-2 rounded font-mono text-[11px] leading-none border transition-colors cursor-pointer",
                              isInTray
                                ? "bg-[var(--accent-tech-soft)] border-[var(--accent-tech-border)] text-[var(--accent-tech)]"
                                : "bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
                            )}
                          >
                            {isInTray ? (
                              <Check
                                size={11}
                                strokeWidth={2}
                                aria-hidden="true"
                              />
                            ) : (
                              <Plus
                                size={11}
                                strokeWidth={1.75}
                                aria-hidden="true"
                              />
                            )}
                            <span>
                              {isInTray ? t.explorer.inPromptTray : "Prompt"}
                            </span>
                          </button>

                          <Link
                            href={`/conceitos/${result.slug}`}
                            className="inline-flex items-center gap-1 h-7 px-2.5 rounded border border-[var(--border-default)] bg-[var(--bg-surface-2)] text-[12px] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-3)] transition-colors"
                          >
                            <span>{t.common.open}</span>
                            <ArrowUpRight
                              size={12}
                              strokeWidth={1.5}
                              aria-hidden="true"
                            />
                          </Link>
                        </div>
                      </div>
                    </div>

                    {/* Why it solves the problem (matchedReason + matchedProblems) */}
                    <div className="px-4 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-2)]/60 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-[12px]">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.06em] text-[var(--accent-tech)]">
                          <Layers
                            size={12}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                          <span>{t.explorer.whyItSolves}</span>
                        </span>
                        <span className="text-[var(--text-secondary)]">
                          {result.matchedReason ||
                            (isEn
                              ? "Technique aligned with the described engineering problem."
                              : "Técnica aderente ao escopo do problema descrito.")}
                        </span>
                      </div>

                      {result.matchedProblems.length > 0 ? (
                        <ul className="grid grid-cols-1 md:grid-cols-2 gap-1.5 pl-1">
                          {result.matchedProblems.map((problem) => (
                            <li
                              key={problem}
                              className="flex items-start gap-2 text-[12.5px] leading-[1.45] text-[var(--text-primary)]"
                            >
                              <span
                                className="mt-[7px] h-1 w-1 rounded-full bg-[var(--accent-tech)] shrink-0"
                                aria-hidden="true"
                              />
                              <span>{problem}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>

                    {/* Recommended Relation Chain */}
                    {result.relevantRelations.length > 0 ? (
                      <div className="px-4 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-1)] flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                          <GitBranch
                            size={12}
                            strokeWidth={1.5}
                            aria-hidden="true"
                          />
                          <span>{t.explorer.recommendedChain}:</span>
                        </span>

                        {result.relevantRelations.map((rel) => {
                          const relMeta = enums.relationType[rel.relationType];
                          const relLabel =
                            rel.direction === "incoming"
                              ? relMeta.inverseLabel
                              : relMeta.label;
                          return (
                            <Link
                              key={rel.relationId}
                              href={`/conceitos/${rel.relatedConcept.slug}`}
                              title={
                                rel.description ||
                                `${relLabel}: ${rel.relatedConcept.name}`
                              }
                              className="group inline-flex items-center gap-1.5 h-6 px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] transition-colors text-[11.5px]"
                            >
                              <span
                                className="h-1.5 w-1.5 rounded-full shrink-0"
                                style={{ backgroundColor: relMeta.color }}
                                aria-hidden="true"
                              />
                              <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                                {relLabel}:
                              </span>
                              <span className="text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
                                {rel.relatedConcept.name}
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      ) : (
        <section
          aria-label={
            isEn
              ? "How to use the problem explorer"
              : "Como usar o explorador de problemas"
          }
          className="rounded-lg border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-1)] px-5 py-7 text-center"
        >
          <p className="text-[14px] font-medium text-[var(--text-primary)]">
            {t.explorer.emptyState.title}
          </p>
          <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--text-secondary)] max-w-[58ch] mx-auto">
            {t.explorer.emptyState.description}
          </p>
        </section>
      )}

      {/* Discrete Architectural Extensibility Note */}
      <footer className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-4 py-3 flex items-start gap-3">
        <Cpu
          size={15}
          strokeWidth={1.5}
          aria-hidden="true"
          className="mt-0.5 text-[var(--text-muted)] shrink-0"
        />
        <div className="text-[12px] leading-[1.55] text-[var(--text-muted)]">
          <span className="font-medium text-[var(--text-secondary)]">
            {isEn
              ? "Extensible search architecture:"
              : "Arquitetura extensível de busca:"}
          </span>{" "}
          {t.explorer.ragNote}
        </div>
      </footer>
    </div>
  );
}
