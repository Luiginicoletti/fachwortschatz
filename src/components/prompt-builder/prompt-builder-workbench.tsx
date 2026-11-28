"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { BookMarked, RotateCcw, Sliders } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { FieldLabel, Input, Textarea } from "@/components/ui/input";
import type { PromptRecipe } from "@/domain/types";
import { useI18n } from "@/i18n/provider";
import type {
  PromptBuilderMode,
  PromptConceptSuggestion,
} from "@/services/prompt-builder/generator";
import { useWorkspaceStore } from "@/store/workspace.store";
import { ConceptPicker } from "./concept-picker";
import { PromptOutputPanel } from "./prompt-output-panel";
import {
  STACK_PRESETS,
  type PromptBuilderApiResponse,
  type PromptBuilderCatalogItem,
  type PromptBuilderCategoryOption,
} from "./types";

export interface PromptBuilderWorkbenchProps {
  recipes: PromptRecipe[];
  catalog: PromptBuilderCatalogItem[];
  categories: PromptBuilderCategoryOption[];
  initialRecipeSlug?: string;
  initialGoal?: string;
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export function PromptBuilderWorkbench({
  recipes,
  catalog,
  categories,
  initialRecipeSlug,
  initialGoal,
}: PromptBuilderWorkbenchProps) {
  const isClient = useIsClient();
  const { locale, t } = useI18n();

  const stackPresets = useMemo(
    () => [
      ...t.promptBuilder.stackPresets.map((preset, idx) => ({
        id: `preset-${idx}`,
        label: preset.label,
        value: preset.value,
      })),
      {
        id: "custom",
        label: locale === "en" ? "Generic / Custom" : "Genérico / Custom",
        value: "",
      },
    ],
    [locale, t.promptBuilder.stackPresets],
  );

  const modeOptions = useMemo<
    Array<{ value: PromptBuilderMode; label: string; description: string }>
  >(
    () => [
      {
        value: "concise",
        label: t.promptBuilder.detailOptions.concise.label,
        description: t.promptBuilder.detailOptions.concise.description,
      },
      {
        value: "detailed",
        label: t.promptBuilder.detailOptions.detailed.label,
        description: t.promptBuilder.detailOptions.detailed.description,
      },
      {
        value: "architecture",
        label: t.promptBuilder.detailOptions.architecture.label,
        description: t.promptBuilder.detailOptions.architecture.description,
      },
    ],
    [t.promptBuilder.detailOptions],
  );

  const promptTray = useWorkspaceStore((state) => state.promptTray);
  const addConcept = useWorkspaceStore((state) => state.addConcept);
  const removeConcept = useWorkspaceStore((state) => state.removeConcept);
  const toggleConcept = useWorkspaceStore((state) => state.toggleConcept);
  const clearTray = useWorkspaceStore((state) => state.clearTray);

  const initialRecipe = useMemo(
    () =>
      initialRecipeSlug
        ? recipes.find((r) => r.slug === initialRecipeSlug) ?? null
        : null,
    [initialRecipeSlug, recipes],
  );

  const normalizedInitialGoal = initialGoal?.trim() ?? "";

  // Com ?recipe=, o objetivo da receita prevalece sobre ?goal=.
  const [goal, setGoal] = useState(
    () => initialRecipe?.goal || normalizedInitialGoal || "",
  );
  const [targetStack, setTargetStack] = useState(
    () => initialRecipe?.targetStack ?? STACK_PRESETS[0].value,
  );
  const [extraConstraints, setExtraConstraints] = useState(
    () => initialRecipe?.extraConstraints ?? "",
  );
  const [mode, setMode] = useState<PromptBuilderMode>("detailed");
  const [includeCodeExpectations, setIncludeCodeExpectations] = useState(true);
  const [includeCaveats, setIncludeCaveats] = useState(true);

  const [activeRecipeSlug, setActiveRecipeSlug] = useState<string | null>(
    () => initialRecipe?.slug ?? null,
  );
  const [promptText, setPromptText] = useState("");
  const [isManuallyEdited, setIsManuallyEdited] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PromptBuilderApiResponse | null>(null);

  const isManuallyEditedRef = useRef(isManuallyEdited);
  useEffect(() => {
    isManuallyEditedRef.current = isManuallyEdited;
  }, [isManuallyEdited]);

  const appliedInitialRecipeRef = useRef(false);
  const prevLocaleRef = useRef(locale);

  // Quando a lista de receitas muda (troca de idioma), realinha objetivo e
  // restrições da receita ativa com o texto traduzido. É ajuste de estado
  // derivado de prop, feito durante o render em vez de num effect.
  const [syncedRecipes, setSyncedRecipes] = useState(recipes);
  if (syncedRecipes !== recipes) {
    setSyncedRecipes(recipes);
    const currentRecipe = activeRecipeSlug
      ? recipes.find((r) => r.slug === activeRecipeSlug)
      : undefined;
    if (currentRecipe) {
      setGoal(currentRecipe.goal);
      setExtraConstraints(currentRecipe.extraConstraints);
    }
  }

  const catalogBySlug = useMemo(
    () => new Map(catalog.map((item) => [item.slug, item])),
    [catalog],
  );

  // Synced selection from workspace promptTray (filtered to valid catalog slugs)
  const selectedSlugs = useMemo(() => {
    if (!isClient) return [];
    const seen = new Set<string>();
    const valid: string[] = [];
    for (const item of promptTray) {
      if (catalogBySlug.has(item.slug) && !seen.has(item.slug)) {
        seen.add(item.slug);
        valid.push(item.slug);
      }
    }
    return valid;
  }, [isClient, promptTray, catalogBySlug]);

  const applyRecipe = useCallback(
    (recipe: PromptRecipe) => {
      setActiveRecipeSlug(recipe.slug);
      setGoal(recipe.goal);
      setTargetStack(recipe.targetStack);
      setExtraConstraints(recipe.extraConstraints);
      setIsManuallyEdited(false);
      setError(null);

      clearTray();
      for (const slug of recipe.conceptSlugs) {
        const item = catalogBySlug.get(slug);
        if (item) {
          addConcept({
            slug: item.slug,
            name: item.name,
            categoryName: item.categoryName,
            accentColor: item.categoryAccentColor,
          });
        }
      }
    },
    [addConcept, catalogBySlug, clearTray],
  );

  // Sync external workspace tray once on mount if deep-linked with ?recipe=<slug>
  useEffect(() => {
    if (!isClient || !initialRecipe || appliedInitialRecipeRef.current) {
      return;
    }
    appliedInitialRecipeRef.current = true;
    const store = useWorkspaceStore.getState();
    store.clearTray();
    for (const slug of initialRecipe.conceptSlugs) {
      const item = catalogBySlug.get(slug);
      if (item) {
        store.addConcept({
          slug: item.slug,
          name: item.name,
          categoryName: item.categoryName,
          accentColor: item.categoryAccentColor,
        });
      }
    }
  }, [isClient, initialRecipe, catalogBySlug]);

  const handleToggleCatalogItem = useCallback(
    (item: PromptBuilderCatalogItem) => {
      setActiveRecipeSlug(null);
      toggleConcept({
        slug: item.slug,
        name: item.name,
        categoryName: item.categoryName,
        accentColor: item.categoryAccentColor,
      });
    },
    [toggleConcept],
  );

  const handleRemoveSlug = useCallback(
    (slug: string) => {
      setActiveRecipeSlug(null);
      removeConcept(slug);
    },
    [removeConcept],
  );

  const handleClearTray = useCallback(() => {
    setActiveRecipeSlug(null);
    clearTray();
    setResult(null);
    if (!isManuallyEditedRef.current) {
      setPromptText("");
    }
  }, [clearTray]);

  const handleAddSuggestion = useCallback(
    (suggestion: PromptConceptSuggestion) => {
      const catalogItem = catalogBySlug.get(suggestion.slug);
      addConcept({
        slug: suggestion.slug,
        name: catalogItem?.name ?? suggestion.name,
        categoryName: catalogItem?.categoryName ?? suggestion.categoryName,
        accentColor:
          catalogItem?.categoryAccentColor ?? suggestion.categoryAccentColor,
      });
    },
    [addConcept, catalogBySlug],
  );

  const handleAddAllPrerequisites = useCallback(
    (suggestions: PromptConceptSuggestion[]) => {
      for (const suggestion of suggestions) {
        handleAddSuggestion(suggestion);
      }
    },
    [handleAddSuggestion],
  );

  const handleFillDefaultGoal = useCallback(() => {
    const names = selectedSlugs
      .slice(0, 4)
      .map((s) => catalogBySlug.get(s)?.name ?? s);
    if (locale === "en") {
      const suffix =
        selectedSlugs.length > 4
          ? ` and ${selectedSlugs.length - 4} more techniques`
          : "";
      setGoal(
        `Implement a modular architecture combining ${names.join(", ")}${suffix} with configurable parameters, numerical stability, and measurable verification.`,
      );
      return;
    }
    const suffix =
      selectedSlugs.length > 4
        ? ` e mais ${selectedSlugs.length - 4} técnicas`
        : "";
    setGoal(
      `Implementar uma arquitetura modular integrando ${names.join(", ")}${suffix} com parâmetros configuráveis, estabilidade numérica e verificação mensurável.`,
    );
  }, [selectedSlugs, catalogBySlug, locale]);

  const handleResetAll = () => {
    setActiveRecipeSlug(null);
    setGoal("");
    setTargetStack(stackPresets[0]?.value ?? STACK_PRESETS[0].value);
    setExtraConstraints("");
    setMode("detailed");
    setIncludeCodeExpectations(true);
    setIncludeCaveats(true);
    setIsManuallyEdited(false);
    setPromptText("");
    setResult(null);
    setError(null);
    clearTray();
  };

  const goalIsValid = goal.trim().length >= 3;

  const generateNow = useCallback(
    async (signal: AbortSignal, forceOverwrite: boolean) => {
      if (selectedSlugs.length === 0 || goal.trim().length < 3) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const response = await fetch("/api/prompt-builder", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          signal,
          body: JSON.stringify({
            conceptSlugs: selectedSlugs.slice(0, 20),
            goal: goal.trim(),
            targetStack: targetStack.trim(),
            extraConstraints: extraConstraints.trim(),
            mode,
            includeCodeExpectations,
            includeCaveats,
            locale,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(
            typeof data?.error === "string"
              ? data.error
              : locale === "en"
                ? "Unable to generate the technical instruction."
                : "Não foi possível gerar a instrução técnica.",
          );
        }

        const typed = data as PromptBuilderApiResponse;
        setResult(typed);
        if (forceOverwrite || !isManuallyEditedRef.current) {
          setPromptText(typed.prompt);
          if (forceOverwrite) {
            setIsManuallyEdited(false);
          }
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : locale === "en"
              ? "Unexpected error while synthesizing the prompt."
              : "Erro inesperado ao sintetizar a instrução.",
        );
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    },
    [
      selectedSlugs,
      goal,
      targetStack,
      extraConstraints,
      mode,
      includeCodeExpectations,
      includeCaveats,
      locale,
    ],
  );

  const canGenerate = selectedSlugs.length > 0 && goalIsValid;
  const hasAutoGeneratedRef = useRef(false);

  // Live synthesis: fire immediately on initial deep-link (?goal= / ?recipe=) or locale switch,
  // then debounce subsequent edits cleanly
  useEffect(() => {
    const localeChanged = prevLocaleRef.current !== locale;
    prevLocaleRef.current = locale;

    if (!isClient || !canGenerate) return;

    const controller = new AbortController();
    const delayMs =
      localeChanged ||
      (!hasAutoGeneratedRef.current &&
        Boolean(normalizedInitialGoal || initialRecipe))
        ? 0
        : 260;

    const timer = window.setTimeout(() => {
      hasAutoGeneratedRef.current = true;
      void generateNow(controller.signal, false);
    }, delayMs);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [
    isClient,
    canGenerate,
    generateNow,
    normalizedInitialGoal,
    initialRecipe,
    locale,
  ]);

  const displayedPromptText =
    canGenerate || isManuallyEdited ? promptText : "";
  const displayedResult = canGenerate ? result : null;
  const displayedError = canGenerate ? error : null;
  const displayedLoading = canGenerate && isLoading;

  const handleRegenerateFromSelection = () => {
    setIsManuallyEdited(false);
    isManuallyEditedRef.current = false;
    if (result?.prompt) {
      setPromptText(result.prompt);
    }
    const controller = new AbortController();
    void generateNow(controller.signal, true);
  };

  const activePresetId = useMemo(() => {
    const trimmed = targetStack.trim();
    const match = stackPresets.find(
      (preset) => preset.value !== "" && preset.value === trimmed,
    );
    return match ? match.id : "custom";
  }, [stackPresets, targetStack]);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="micro-label mb-1">{t.promptBuilder.eyebrow}</p>
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
            {t.promptBuilder.title}
          </h1>
          <p className="mt-1 text-[13px] leading-[1.55] text-[var(--text-secondary)] max-w-[68ch]">
            {t.promptBuilder.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button variant="ghost" size="sm" onClick={handleResetAll}>
            <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>{t.promptBuilder.clearWorkbench}</span>
          </Button>
        </div>
      </header>

      {/* Curated Recipes Strip */}
      {recipes.length > 0 ? (
        <section
          aria-labelledby="recipes-heading"
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] px-4 py-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <BookMarked
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--text-muted)]"
              />
              <h2
                id="recipes-heading"
                className="micro-label text-[var(--text-secondary)]"
              >
                {t.promptBuilder.recipesTitle}
              </h2>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
              {t.promptBuilder.recipesHint}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {recipes.map((recipe) => {
              const isActive = activeRecipeSlug === recipe.slug;
              return (
                <button
                  key={recipe.id}
                  type="button"
                  onClick={() => applyRecipe(recipe)}
                  aria-pressed={isActive}
                  className={cn(
                    "inline-flex items-center gap-2 h-7 px-2.5 rounded-md text-[12px] border cursor-pointer",
                    "transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                    isActive
                      ? "bg-[var(--accent-tech-soft)] border-[var(--accent-tech-border)] text-[var(--text-primary)] font-medium"
                      : "bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
                  )}
                >
                  <span>{recipe.title}</span>
                  <span className="font-mono text-[10.5px] tabular-nums text-[var(--text-muted)]">
                    {recipe.conceptSlugs.length}
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Main 2-Column Responsive Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Config & Concept Selection (5 cols) */}
        <div className="xl:col-span-5 space-y-5 min-w-0">
          {/* Configuration Form */}
          <section
            aria-labelledby="config-heading"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Sliders
                  size={14}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[var(--text-muted)]"
                />
                <h2
                  id="config-heading"
                  className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
                >
                  {t.promptBuilder.taskSpec}
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {t.promptBuilder.realtime}
              </span>
            </div>

            <div className="p-4 space-y-4">
              {/* Goal */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <FieldLabel htmlFor="pb-goal" required className="mb-0">
                    {t.promptBuilder.goalLabel}
                  </FieldLabel>
                  {selectedSlugs.length > 0 && !goal.trim() ? (
                    <button
                      type="button"
                      onClick={handleFillDefaultGoal}
                      className="text-[11.5px] text-[var(--accent-tech)] hover:underline cursor-pointer"
                    >
                      {locale === "en"
                        ? "Suggest from selection"
                        : "Sugerir da seleção"}
                    </button>
                  ) : null}
                </div>
                <Textarea
                  id="pb-goal"
                  value={goal}
                  onChange={(e) => {
                    setActiveRecipeSlug(null);
                    setGoal(e.target.value);
                  }}
                  placeholder={t.promptBuilder.goalPlaceholder}
                  rows={3}
                />
              </div>

              {/* Target Stack */}
              <div>
                <FieldLabel htmlFor="pb-stack">
                  {t.promptBuilder.stackLabel}
                </FieldLabel>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {stackPresets.map((preset) => {
                    const isSelected = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          setActiveRecipeSlug(null);
                          if (preset.id === "custom") {
                            setTargetStack("");
                          } else {
                            setTargetStack(preset.value);
                          }
                        }}
                        aria-pressed={isSelected}
                        className={cn(
                          "h-6 px-2 rounded text-[11.5px] border cursor-pointer",
                          "transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                          isSelected
                            ? "bg-[var(--accent-tech-soft)] border-[var(--accent-tech-border)] text-[var(--text-primary)]"
                            : "bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
                        )}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
                <Input
                  id="pb-stack"
                  value={targetStack}
                  onChange={(e) => {
                    setActiveRecipeSlug(null);
                    setTargetStack(e.target.value);
                  }}
                  placeholder={t.promptBuilder.stackPlaceholder}
                />
              </div>

              {/* Extra Constraints */}
              <div>
                <FieldLabel htmlFor="pb-constraints">
                  {t.promptBuilder.constraintsLabel}
                </FieldLabel>
                <Textarea
                  id="pb-constraints"
                  value={extraConstraints}
                  onChange={(e) => {
                    setActiveRecipeSlug(null);
                    setExtraConstraints(e.target.value);
                  }}
                  placeholder={t.promptBuilder.constraintsPlaceholder}
                  rows={3}
                />
              </div>

              {/* Mode & Options */}
              <div className="pt-2 border-t border-[var(--border-subtle)] space-y-3">
                <div>
                  <span className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                    {t.promptBuilder.detailLevel}
                  </span>
                  <div
                    className="grid grid-cols-3 gap-1 p-1 rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]"
                    role="radiogroup"
                    aria-label={t.promptBuilder.detailLevel}
                  >
                    {modeOptions.map((option) => {
                      const active = mode === option.value;
                      return (
                        <button
                          key={option.value}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          title={option.description}
                          onClick={() => setMode(option.value)}
                          className={cn(
                            "h-7 rounded text-[12px] font-medium cursor-pointer transition-colors",
                            active
                              ? "bg-[var(--bg-surface-3)] text-[var(--text-primary)] border border-[var(--border-default)]"
                              : "text-[var(--text-muted)] hover:text-[var(--text-secondary)] border border-transparent",
                          )}
                        >
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-[var(--text-secondary)]">
                  <label
                    className="inline-flex items-center gap-2 cursor-pointer select-none"
                    title={t.promptBuilder.toggles.includeCodeExpectationsHint}
                  >
                    <input
                      type="checkbox"
                      checked={includeCodeExpectations}
                      onChange={(e) =>
                        setIncludeCodeExpectations(e.target.checked)
                      }
                      className="h-3.5 w-3.5 rounded border-[var(--border-default)] bg-[var(--bg-surface-2)] accent-[#6BA4FF]"
                    />
                    <span>{t.promptBuilder.toggles.includeCodeExpectations}</span>
                  </label>

                  <label
                    className="inline-flex items-center gap-2 cursor-pointer select-none"
                    title={t.promptBuilder.toggles.includeCaveatsHint}
                  >
                    <input
                      type="checkbox"
                      checked={includeCaveats}
                      onChange={(e) => setIncludeCaveats(e.target.checked)}
                      className="h-3.5 w-3.5 rounded border-[var(--border-default)] bg-[var(--bg-surface-2)] accent-[#6BA4FF]"
                    />
                    <span>{t.promptBuilder.toggles.includeCaveats}</span>
                  </label>
                </div>
              </div>
            </div>
          </section>

          {/* Concept Picker synced with Workspace Tray */}
          <ConceptPicker
            catalog={catalog}
            categories={categories}
            selectedSlugs={selectedSlugs}
            onToggleConcept={handleToggleCatalogItem}
            onRemoveConcept={handleRemoveSlug}
            onClearAll={handleClearTray}
          />
        </div>

        {/* Right Column: Live Editable Output & Synergies (7 cols) */}
        <div className="xl:col-span-7 min-w-0">
          <PromptOutputPanel
            promptText={displayedPromptText}
            onPromptTextChange={(value) => {
              setPromptText(value);
              setIsManuallyEdited(true);
            }}
            isManuallyEdited={isManuallyEdited}
            onRegenerate={handleRegenerateFromSelection}
            isLoading={displayedLoading}
            error={displayedError}
            result={displayedResult}
            selectedCount={selectedSlugs.length}
            goalIsValid={goalIsValid}
            onAddSuggestion={handleAddSuggestion}
            onAddAllPrerequisites={handleAddAllPrerequisites}
            onFillDefaultGoal={handleFillDefaultGoal}
            activeRecipeSlug={activeRecipeSlug}
          />
        </div>
      </div>
    </div>
  );
}
