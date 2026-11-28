"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Download,
  GitBranch,
  Layers,
  Loader2,
  Plus,
  RotateCcw,
  Terminal,
} from "lucide-react";
import { Badge, CategoryDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CopyButton } from "@/components/ui/copy-button";
import { useI18n } from "@/i18n/provider";
import type { PromptConceptSuggestion } from "@/services/prompt-builder/generator";
import type { PromptBuilderApiResponse } from "./types";

export interface PromptOutputPanelProps {
  promptText: string;
  onPromptTextChange: (value: string) => void;
  isManuallyEdited: boolean;
  onRegenerate: () => void;
  isLoading: boolean;
  error: string | null;
  result: PromptBuilderApiResponse | null;
  selectedCount: number;
  goalIsValid: boolean;
  onAddSuggestion: (suggestion: PromptConceptSuggestion) => void;
  onAddAllPrerequisites: (suggestions: PromptConceptSuggestion[]) => void;
  onFillDefaultGoal: () => void;
  activeRecipeSlug: string | null;
}

export function PromptOutputPanel({
  promptText,
  onPromptTextChange,
  isManuallyEdited,
  onRegenerate,
  isLoading,
  error,
  result,
  selectedCount,
  goalIsValid,
  onAddSuggestion,
  onAddAllPrerequisites,
  onFillDefaultGoal,
  activeRecipeSlug,
}: PromptOutputPanelProps) {
  const { locale, t, enums } = useI18n();
  const numberLocale = locale === "en" ? "en-US" : "pt-BR";

  const handleDownloadMarkdown = () => {
    if (!promptText.trim()) return;
    const filename = activeRecipeSlug
      ? `fachwortschatz-prompt-${activeRecipeSlug}.md`
      : `fachwortschatz-prompt-${new Date().toISOString().slice(0, 10)}.md`;

    const blob = new Blob([promptText], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
  };

  const charCount = promptText.length;
  const estimatedTokens = Math.ceil(charCount / 4);
  const missingPrereqs = result?.missingPrerequisites ?? [];
  const complements = result?.recommendedComplements ?? [];
  const activeRelations = result?.activeRelations ?? [];
  const keywords = result?.keywords ?? [];
  const libraries = result?.recommendedLibraries ?? [];

  return (
    <div className="space-y-4">
      {/* Missing Prerequisites Strip (from Graph) */}
      {missingPrereqs.length > 0 ? (
        <section
          aria-labelledby="missing-prereqs-heading"
          className="rounded-lg border border-[rgba(226,168,59,0.28)] bg-[rgba(226,168,59,0.06)] overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-b border-[rgba(226,168,59,0.18)]">
            <div className="flex items-center gap-2 min-w-0">
              <AlertTriangle
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[#E2A83B] shrink-0"
              />
              <h2
                id="missing-prereqs-heading"
                className="text-[12.5px] font-medium text-[var(--text-primary)]"
              >
                {t.promptBuilder.missingPrereqsTitle}
              </h2>
              <span className="font-mono text-[11px] tabular-nums text-[#E2A83B]">
                {missingPrereqs.length}
              </span>
            </div>

            {missingPrereqs.length > 1 ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => onAddAllPrerequisites(missingPrereqs)}
                className="h-6 px-2 text-[11.5px]"
              >
                <Plus size={12} strokeWidth={1.75} aria-hidden="true" />
                <span>{t.promptBuilder.addAllPrereqs}</span>
              </Button>
            ) : null}
          </div>

          <ul className="divide-y divide-[rgba(226,168,59,0.14)]">
            {missingPrereqs.map((prereq) => (
              <li
                key={prereq.slug}
                className="px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <CategoryDot color={prereq.categoryAccentColor} />
                    <Link
                      href={`/conceitos/${prereq.slug}`}
                      className="text-[12.5px] font-medium text-[var(--text-primary)] hover:text-[var(--accent-tech)] transition-colors"
                    >
                      {prereq.name}
                    </Link>
                    <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                      {enums.relationType.prerequisite.inverseLabel.toLowerCase()}{" "}
                      {prereq.requiredByNames.join(", ")}
                    </span>
                  </div>
                  <p className="mt-0.5 pl-3.5 text-[12px] text-[var(--text-secondary)] leading-[1.45]">
                    {prereq.reason}
                  </p>
                </div>

                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onAddSuggestion(prereq)}
                  className="shrink-0 h-7 px-2.5"
                >
                  <Plus size={13} strokeWidth={1.75} aria-hidden="true" />
                  <span>{locale === "en" ? "Add" : "Adicionar"}</span>
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* Main Editable Prompt Output Panel */}
      <section
        aria-labelledby="prompt-editor-heading"
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
      >
        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2.5 min-w-0 flex-wrap">
            <div className="flex items-center gap-2">
              <Terminal
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--accent-tech)] shrink-0"
              />
              <h2
                id="prompt-editor-heading"
                className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
              >
                {t.promptBuilder.outputTitle}
              </h2>
            </div>

            {isLoading ? (
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
                <Loader2 size={12} className="animate-spin" aria-hidden="true" />
                <span>
                  {locale === "en" ? "Synthesizing..." : "Sintetizando..."}
                </span>
              </span>
            ) : isManuallyEdited ? (
              <span className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded bg-[rgba(226,168,59,0.12)] border border-[rgba(226,168,59,0.28)] font-mono text-[11px] text-[#E2A83B]">
                {t.promptBuilder.manualEdit}
              </span>
            ) : promptText ? (
              <span className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] font-mono text-[11px] text-[var(--text-muted)]">
                <span
                  className="h-1.5 w-1.5 rounded-full bg-[#38B97E]"
                  aria-hidden="true"
                />
                <span>{t.promptBuilder.synced}</span>
              </span>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            {isManuallyEdited ? (
              <Button
                variant="secondary"
                size="sm"
                onClick={onRegenerate}
                disabled={isLoading || selectedCount === 0 || !goalIsValid}
              >
                <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>{t.promptBuilder.regenerate}</span>
              </Button>
            ) : null}

            <CopyButton
              text={promptText}
              label={t.promptBuilder.copy}
              copiedLabel={t.common.copied}
              variant="primary"
              size="sm"
              className={!promptText ? "pointer-events-none opacity-45" : undefined}
            />

            <Button
              variant="secondary"
              size="sm"
              onClick={handleDownloadMarkdown}
              disabled={!promptText.trim()}
            >
              <Download size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.promptBuilder.downloadMd}</span>
            </Button>
          </div>
        </div>

        {/* Telemetry Strip */}
        <div className="px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
          <span>
            {selectedCount} {t.promptBuilder.stats.concepts}
          </span>
          <span>
            {activeRelations.length} {t.promptBuilder.stats.relations}
          </span>
          <span>
            {result?.stats.caveatCount ?? 0} {t.promptBuilder.stats.caveats}
          </span>
          <span>
            {charCount.toLocaleString(numberLocale)} {t.promptBuilder.stats.chars}
          </span>
          <span>
            ~{estimatedTokens.toLocaleString(numberLocale)}{" "}
            {t.promptBuilder.stats.tokens}
          </span>
        </div>

        {/* Error banner */}
        {error ? (
          <div
            role="alert"
            className="mx-4 mt-3 px-3 py-2 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] text-[12.5px] text-[#F29BA2]"
          >
            {error}
          </div>
        ) : null}

        {/* Editor or Guidance State */}
        {selectedCount === 0 ? (
          <div className="px-6 py-14 text-center space-y-2">
            <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
              {t.promptBuilder.emptyOutput.title}
            </p>
            <p className="text-[12.5px] text-[var(--text-secondary)] max-w-[48ch] mx-auto leading-[1.55]">
              {t.promptBuilder.emptyOutput.description}
            </p>
          </div>
        ) : !goalIsValid && !promptText ? (
          <div className="px-6 py-14 text-center space-y-3">
            <p className="text-[13.5px] font-medium text-[var(--text-primary)]">
              {locale === "en"
                ? "Describe your technical objective to synthesize the prompt"
                : "Descreva o objetivo técnico para sintetizar o prompt"}
            </p>
            <p className="text-[12.5px] text-[var(--text-secondary)] max-w-[48ch] mx-auto leading-[1.55]">
              {locale === "en"
                ? `You have ${selectedCount} ${selectedCount === 1 ? "concept" : "concepts"} selected. Enter what you want to build in the Objective field or generate a default objective automatically.`
                : `Você já tem ${selectedCount} ${selectedCount === 1 ? "conceito selecionado" : "conceitos selecionados"}. Informe o que deseja construir no campo Objetivo ou gere um objetivo inicial automaticamente.`}
            </p>
            <Button variant="secondary" size="sm" onClick={onFillDefaultGoal}>
              <span>
                {locale === "en"
                  ? "Fill objective from selection"
                  : "Preencher objetivo a partir da seleção"}
              </span>
            </Button>
          </div>
        ) : (
          <div className="p-3">
            <textarea
              value={promptText}
              onChange={(e) => onPromptTextChange(e.target.value)}
              aria-label={t.promptBuilder.outputTitle}
              spellCheck={false}
              className="w-full min-h-[440px] p-3.5 rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-primary)] font-mono text-[12px] leading-[1.65] resize-y focus:outline-none focus:border-[var(--border-focus)]"
              placeholder={
                locale === "en"
                  ? "Your structured technical instruction will be generated here..."
                  : "A instrução técnica estruturada será gerada aqui..."
              }
            />
          </div>
        )}
      </section>

      {/* Synergies & Technical Context Summary Panel */}
      {selectedCount > 0 ? (
        <section
          aria-labelledby="synergies-heading"
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
        >
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <GitBranch
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--text-muted)]"
              />
              <h2
                id="synergies-heading"
                className="text-[13.5px] font-medium text-[var(--text-primary)]"
              >
                {t.promptBuilder.synergiesTitle}
              </h2>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
              {activeRelations.length}{" "}
              {locale === "en"
                ? activeRelations.length === 1
                  ? "connection"
                  : "connections"
                : activeRelations.length === 1
                  ? "conexão"
                  : "conexões"}
            </span>
          </div>

          <div className="p-4 space-y-4">
            {activeRelations.length > 0 ? (
              <ul className="space-y-2">
                {activeRelations.map((rel) => {
                  const meta = enums.relationType[rel.relationType];
                  return (
                    <li
                      key={rel.relationId}
                      className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-3 py-2"
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-[12.5px]">
                        <span className="font-medium text-[var(--text-primary)]">
                          {rel.sourceName}
                        </span>
                        <ArrowRight
                          size={12}
                          strokeWidth={1.5}
                          aria-hidden="true"
                          className="text-[var(--text-muted)]"
                        />
                        <span className="font-medium text-[var(--text-primary)]">
                          {rel.targetName}
                        </span>
                        <span className="ml-auto inline-flex items-center gap-1.5 h-[20px] px-1.5 rounded bg-[var(--bg-surface-3)] border border-[var(--border-subtle)] font-mono text-[10.5px] text-[var(--text-secondary)]">
                          <span
                            className="h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: meta.color }}
                            aria-hidden="true"
                          />
                          <span>{meta.label}</span>
                        </span>
                      </div>
                      {rel.description ? (
                        <p className="mt-1 text-[12px] text-[var(--text-secondary)] leading-[1.45]">
                          {rel.description}
                        </p>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="text-[12.5px] text-[var(--text-secondary)] leading-[1.5]">
                {selectedCount === 1
                  ? locale === "en"
                    ? "Add more concepts to reveal direct relations, prerequisites, and integration contracts mapped in the graph."
                    : "Adicione mais conceitos para revelar relações diretas, pré-requisitos e contratos de integração mapeados no grafo."
                  : locale === "en"
                    ? "No direct graph edges between the selected concepts. The prompt instructs explicit module boundaries and interface contracts."
                    : "Não há arestas diretas cadastradas entre os conceitos selecionados. O prompt instrui o isolamento de fronteiras e contratos explícitos entre camadas."}
              </p>
            )}

            {/* Recommended Complements */}
            {complements.length > 0 ? (
              <div className="pt-3 border-t border-[var(--border-subtle)]">
                <p className="micro-label mb-2">
                  {t.promptBuilder.complementsTitle}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {complements.map((comp) => (
                    <button
                      key={comp.slug}
                      type="button"
                      onClick={() => onAddSuggestion(comp)}
                      title={
                        locale === "en"
                          ? `${comp.reason} (click to add)`
                          : `${comp.reason} (clique para adicionar)`
                      }
                      className="inline-flex items-center gap-1.5 h-[26px] px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[12px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      <CategoryDot color={comp.categoryAccentColor} />
                      <span>{comp.name}</span>
                      <Plus
                        size={11}
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="text-[var(--accent-tech)]"
                      />
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {/* Vocabulary & Libraries */}
            {keywords.length > 0 || libraries.length > 0 ? (
              <div className="pt-3 border-t border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-2 gap-4">
                {keywords.length > 0 ? (
                  <div>
                    <p className="micro-label mb-2">
                      {locale === "en"
                        ? "Injected technical vocabulary"
                        : "Vocabulário técnico injetado"}
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {keywords.slice(0, 14).map((kw) => (
                        <Badge key={kw} variant="default">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ) : null}

                {libraries.length > 0 ? (
                  <div>
                    <p className="micro-label mb-2 flex items-center gap-1.5">
                      <Layers size={11} strokeWidth={1.5} aria-hidden="true" />
                      <span>{t.concept.libraries}</span>
                    </p>
                    <ul className="space-y-1">
                      {libraries.slice(0, 6).map((lib) => (
                        <li
                          key={`${lib.name}-${lib.ecosystem}`}
                          className="flex items-center justify-between gap-2 text-[12px]"
                        >
                          {lib.url ? (
                            <a
                              href={lib.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[var(--text-primary)] hover:text-[var(--accent-tech)] transition-colors truncate"
                            >
                              <span className="truncate">{lib.name}</span>
                              <ArrowUpRight
                                size={11}
                                strokeWidth={1.5}
                                aria-hidden="true"
                                className="shrink-0 text-[var(--text-muted)]"
                              />
                            </a>
                          ) : (
                            <span className="text-[var(--text-primary)] truncate">
                              {lib.name}
                            </span>
                          )}
                          <span className="font-mono text-[10.5px] text-[var(--text-muted)] shrink-0">
                            {lib.ecosystem}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </div>
  );
}
