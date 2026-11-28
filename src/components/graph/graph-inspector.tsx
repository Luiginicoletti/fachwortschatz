"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Crosshair,
  Expand,
  GitBranch,
  Plus,
  X,
} from "lucide-react";
import { Badge, CategoryDot } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { useI18n } from "@/i18n/provider";
import { DEFAULT_MASTERY, useLearningEntries } from "@/store/learning.store";
import { useWorkspaceStore } from "@/store/workspace.store";
import type {
  GraphDepthFilter,
  GraphInspectorRelationGroup,
  GraphNodeData,
  GraphRelationGroupKey,
} from "./types";

export interface GraphInspectorProps {
  node: GraphNodeData | null;
  relationGroups: GraphInspectorRelationGroup[];
  depth: GraphDepthFilter;
  highlightPrerequisites: boolean;
  prerequisiteChainCount: number;
  compact?: boolean;
  onClose: () => void;
  onSelectNode: (nodeId: string) => void;
  onFocusNeighborhood: () => void;
  onExpandOneLevel: () => void;
  onToggleHighlightPrerequisites: () => void;
}

export function GraphInspector({
  node,
  relationGroups,
  depth,
  highlightPrerequisites,
  prerequisiteChainCount,
  compact = false,
  onClose,
  onSelectNode,
  onFocusNeighborhood,
  onExpandOneLevel,
  onToggleHighlightPrerequisites,
}: GraphInspectorProps) {
  const { locale, t, enums } = useI18n();
  const promptTray = useWorkspaceStore((state) => state.promptTray);
  const toggleConcept = useWorkspaceStore((state) => state.toggleConcept);
  const { entries: learningEntries } = useLearningEntries();

  if (!node) return null;

  // Domínio é estado pessoal do visitante (localStorage), não do corpus.
  const masteryStatus = learningEntries[node.slug]?.mastery ?? DEFAULT_MASTERY;

  const isInPromptBuilder = promptTray.some((item) => item.slug === node.slug);
  const conceptTypeMeta = enums.conceptType[node.conceptType];
  const complexityMeta = enums.complexity[node.complexity];
  const editorialMeta = enums.editorialStatus[node.editorialStatus];
  const masteryMeta = enums.masteryStatus[masteryStatus];
  const isImplemented = masteryStatus === "implementei";
  const topProblems = (node.problemsSolved ?? []).slice(0, 2);
  const totalRelations = relationGroups.reduce(
    (sum, group) => sum + group.items.length,
    0,
  );
  const canExpandFurther = depth !== "all";

  const depthLabel =
    depth === "all"
      ? t.graph.depthOptions.all
      : depth === 1
        ? t.graph.depthOptions.depth1
        : depth === 2
          ? t.graph.depthOptions.depth2
          : t.graph.depthOptions.depth3;

  const nextExpandLabel =
    depth === 1
      ? `${t.graph.inspector.expand1Hop} (2)`
      : depth === 2
        ? `${t.graph.inspector.expand1Hop} (3)`
        : depth === 3
          ? locale === "en"
            ? "+ Expand to all"
            : "+ Expandir para todos"
          : t.graph.inspector.expand1Hop;

  const getRelationGroupLabel = (key: GraphRelationGroupKey): string => {
    switch (key) {
      case "prerequisites":
        return enums.relationType.prerequisite.label;
      case "unlocks":
        return locale === "en" ? "Unlocks" : "Desbloqueia";
      case "complementary":
        return enums.relationType.complementary.label;
      case "used_with":
        return enums.relationType.used_with.label;
      case "alternative":
        return enums.relationType.alternative.label;
      case "related":
        return enums.relationType.related.label;
    }
  };

  const handleTogglePromptBuilder = () => {
    toggleConcept({
      slug: node.slug,
      name: node.name,
      categoryName: node.categoryName,
      accentColor: node.categoryAccentColor,
    });
  };

  const showPtSubtitle =
    Boolean(node.ptName) &&
    node.ptName.trim().toLowerCase() !== node.name.trim().toLowerCase();

  return (
    <>
      {/* Backdrop discreto apenas no drawer mobile */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-30 bg-[rgba(6,7,10,0.62)] lg:hidden",
          compact && "absolute lg:block lg:bg-transparent lg:pointer-events-none",
        )}
      />

      <aside
        aria-label={
          locale === "en"
            ? `Concept inspector for ${node.name}`
            : `Inspetor do conceito ${node.name}`
        }
        className={cn(
          "flex flex-col bg-[#0F1116] text-[var(--text-primary)]",
          "border-l border-[var(--border-subtle)]",
          compact
            ? "absolute inset-y-0 right-0 z-40 w-[min(330px,92%)] border-l border-[var(--border-default)] shadow-[0_8px_28px_rgba(0,0,0,0.45)]"
            : "fixed inset-x-0 bottom-0 z-40 max-h-[80dvh] rounded-t-lg border-t border-l-0 border-[var(--border-default)] lg:static lg:inset-auto lg:z-20 lg:h-full lg:max-h-none lg:w-[360px] lg:shrink-0 lg:rounded-none lg:border-t-0 lg:border-l lg:border-[var(--border-subtle)]",
        )}
      >
        {/* Indicador de alça discreto para mobile */}
        {!compact ? (
          <div className="flex justify-center pt-2 pb-0.5 lg:hidden" aria-hidden="true">
            <span className="h-1 w-9 rounded-full bg-[rgba(255,255,255,0.16)]" />
          </div>
        ) : null}

        {/* Cabeçalho do inspetor */}
        <div className="flex items-start justify-between gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <CategoryDot
                color={node.categoryAccentColor}
                label={node.categoryName}
                size="sm"
              />
              <span className="text-[11px] font-mono text-[var(--text-muted)]">
                · {conceptTypeMeta.shortLabel}
              </span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-[16px] font-semibold tracking-[-0.02em] leading-[1.25] text-[var(--text-primary)] break-words">
                {node.name}
              </h2>
              {node.acronym ? (
                <Badge variant="default" className="uppercase">
                  {node.acronym}
                </Badge>
              ) : null}
            </div>

            {showPtSubtitle ? (
              locale === "en" ? (
                <p className="font-mono text-[11px] leading-[1.35] text-[var(--text-muted)]">
                  pt-BR: {node.ptName}
                </p>
              ) : (
                <p className="text-[12.5px] leading-[1.4] text-[var(--text-secondary)]">
                  {node.ptName}
                </p>
              )
            ) : null}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            aria-label={t.common.close}
            className="h-7 w-7 shrink-0"
          >
            <X size={15} strokeWidth={1.5} />
          </Button>
        </div>

        {/* Corpo rolável */}
        <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-4">
          {/* Metadados técnicos: Complexidade, Status Editorial, Domínio */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)]"
              aria-label={`${t.concept.complexity}: ${complexityMeta.label}`}
              title={`${t.concept.complexity}: ${complexityMeta.label}`}
            >
              <span
                className="inline-flex items-end gap-[2px] h-3.5"
                aria-hidden="true"
              >
                {[1, 2, 3].map((step, index) => (
                  <span
                    key={step}
                    className={cn(
                      "w-[3px] rounded-[1px]",
                      index === 0 ? "h-1.5" : index === 1 ? "h-2.5" : "h-3.5",
                    )}
                    style={{
                      backgroundColor:
                        step <= complexityMeta.level
                          ? complexityMeta.color
                          : "rgba(255, 255, 255, 0.12)",
                    }}
                  />
                ))}
              </span>
              <span className="leading-none text-[12px]">
                {complexityMeta.label}
              </span>
            </span>

            <span
              title={editorialMeta.description}
              className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-secondary)] leading-none whitespace-nowrap"
            >
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: editorialMeta.color }}
                aria-hidden="true"
              />
              <span>{editorialMeta.label}</span>
            </span>

            <span
              className={cn(
                "inline-flex items-center gap-1.5 h-[22px] px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[11px] font-medium leading-none whitespace-nowrap",
                isImplemented
                  ? "text-[var(--text-primary)] border-[var(--border-default)]"
                  : "text-[var(--text-secondary)]",
              )}
            >
              {isImplemented ? (
                <span
                  className="inline-flex items-center justify-center h-3 w-3 rounded-full bg-[#F1F3F7] text-[#090A0D] shrink-0"
                  aria-hidden="true"
                >
                  <Check size={9} strokeWidth={2.5} />
                </span>
              ) : (
                <span
                  className="h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: masteryMeta.color }}
                  aria-hidden="true"
                />
              )}
              <span>{masteryMeta.label}</span>
            </span>
          </div>

          {/* Resumo conciso */}
          {node.summary ? (
            <section aria-label={t.graph.inspector.summary}>
              <p className="micro-label mb-1.5">{t.graph.inspector.summary}</p>
              <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                {node.summary}
              </p>
            </section>
          ) : null}

          {/* Problemas que resolve (top 2) */}
          {topProblems.length > 0 ? (
            <section aria-label={t.graph.inspector.problems}>
              <p className="micro-label mb-1.5">{t.graph.inspector.problems}</p>
              <ul className="space-y-1.5">
                {topProblems.map((problem, index) => (
                  <li
                    key={`${node.id}-problem-${index}`}
                    className="flex items-start gap-2 text-[12.5px] leading-[1.45] text-[var(--text-secondary)] bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] rounded px-2.5 py-1.5"
                  >
                    <span
                      className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums mt-[2px] shrink-0"
                      aria-hidden="true"
                    >
                      0{index + 1}
                    </span>
                    <span>{problem}</span>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* Ações de foco e expansão progressiva */}
          <section
            aria-label={t.graph.inspector.neighborhood}
            className="rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] p-2.5 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="micro-label">
                {t.graph.inspector.neighborhood}
              </span>
              <span className="font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                {depthLabel}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              <Button
                variant="secondary"
                size="sm"
                onClick={onFocusNeighborhood}
                aria-pressed={depth === 1}
                className={cn(
                  "w-full justify-start text-[11.5px]",
                  depth === 1 &&
                    "border-[var(--accent-tech-border)] bg-[var(--accent-tech-soft)] text-[var(--text-primary)]",
                )}
              >
                <Crosshair size={13} strokeWidth={1.5} className="shrink-0" />
                <span className="truncate">{t.graph.inspector.focus1Hop}</span>
              </Button>

              <Button
                variant="secondary"
                size="sm"
                onClick={onExpandOneLevel}
                disabled={!canExpandFurther}
                title={
                  canExpandFurther
                    ? locale === "en"
                      ? "Expand one hop of connections from this concept"
                      : "Expandir um nível de conexões a partir deste conceito"
                    : locale === "en"
                      ? "All graph levels are already visible"
                      : "Todos os níveis do grafo já estão visíveis"
                }
                className="w-full justify-start text-[11.5px]"
              >
                <Expand size={13} strokeWidth={1.5} className="shrink-0" />
                <span className="truncate">{nextExpandLabel}</span>
              </Button>
            </div>

            <button
              type="button"
              onClick={onToggleHighlightPrerequisites}
              aria-pressed={highlightPrerequisites}
              className={cn(
                "w-full flex items-center justify-between gap-2 h-7 px-2.5 rounded text-[11.5px] border transition-[background-color,border-color,color] duration-150 cursor-pointer",
                highlightPrerequisites
                  ? "bg-[rgba(226,168,59,0.12)] border-[rgba(226,168,59,0.38)] text-[#F1F3F7]"
                  : "bg-transparent border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]",
              )}
            >
              <span className="inline-flex items-center gap-1.5 min-w-0">
                <GitBranch
                  size={13}
                  strokeWidth={1.5}
                  className={cn(
                    "shrink-0",
                    highlightPrerequisites
                      ? "text-[#E2A83B]"
                      : "text-[var(--text-muted)]",
                  )}
                />
                <span className="truncate">
                  {t.graph.inspector.highlightChain}
                </span>
              </span>
              <span className="font-mono text-[10.5px] tabular-nums text-[var(--text-muted)] shrink-0">
                {prerequisiteChainCount}
              </span>
            </button>
          </section>

          {/* Relações agrupadas por tipo */}
          <section
            aria-label={t.graph.inspector.relations}
            className="space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="micro-label">{t.graph.inspector.relations}</p>
              <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                {totalRelations}{" "}
                {locale === "en"
                  ? totalRelations === 1
                    ? "connection"
                    : "connections"
                  : totalRelations === 1
                    ? "conexão"
                    : "conexões"}
              </span>
            </div>

            {relationGroups.length === 0 ? (
              <p className="text-[12.5px] text-[var(--text-muted)] py-2 border border-dashed border-[var(--border-subtle)] rounded px-3">
                {t.graph.inspector.noRelations}
              </p>
            ) : (
              <div className="space-y-3">
                {relationGroups.map((group) => (
                  <div key={group.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 px-0.5">
                      <span className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.06em] text-[var(--text-secondary)]">
                        <span
                          aria-hidden="true"
                          className="inline-block w-3 shrink-0"
                          style={{
                            borderTopWidth: "1.5px",
                            borderTopStyle: group.dashed ? "dashed" : "solid",
                            borderTopColor: group.color,
                          }}
                        />
                        {getRelationGroupLabel(group.key)}
                      </span>
                      <span className="font-mono text-[10.5px] text-[var(--text-muted)] tabular-nums">
                        {group.items.length}
                      </span>
                    </div>

                    <ul className="divide-y divide-[var(--border-subtle)] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)]/60 overflow-hidden">
                      {group.items.map((item) => (
                        <li key={`${group.key}-${item.edgeId}`}>
                          <button
                            type="button"
                            onClick={() => onSelectNode(item.node.id)}
                            className="w-full text-left px-2.5 py-2 flex items-start justify-between gap-2 hover:bg-[var(--bg-surface-3)] transition-colors duration-150 cursor-pointer group"
                          >
                            <div className="min-w-0 space-y-0.5">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <CategoryDot
                                  color={item.node.categoryAccentColor}
                                  size="sm"
                                />
                                <span className="text-[12.5px] font-medium text-[var(--text-primary)] truncate">
                                  {item.node.name}
                                </span>
                                {!item.isVisibleInGraph ? (
                                  <span className="font-mono text-[9.5px] text-[var(--text-muted)] border border-[var(--border-subtle)] rounded px-1 py-0.5 leading-none shrink-0">
                                    {locale === "en"
                                      ? "filtered out"
                                      : "fora do filtro"}
                                  </span>
                                ) : null}
                              </div>
                              {item.description ? (
                                <p className="text-[11.5px] leading-[1.4] text-[var(--text-muted)] line-clamp-2 pl-3">
                                  {item.description}
                                </p>
                              ) : locale === "pt" &&
                                item.node.ptName &&
                                item.node.ptName !== item.node.name ? (
                                <p className="text-[11.5px] leading-[1.4] text-[var(--text-muted)] truncate pl-3">
                                  {item.node.ptName}
                                </p>
                              ) : null}
                            </div>
                            <ArrowRight
                              size={13}
                              strokeWidth={1.5}
                              aria-hidden="true"
                              className="shrink-0 mt-0.5 text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors"
                            />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Rodapé de ações primárias */}
        <div className="p-3.5 border-t border-[var(--border-subtle)] bg-[#0F1116] flex flex-col gap-2">
          <Button
            variant="secondary"
            size="md"
            onClick={handleTogglePromptBuilder}
            aria-pressed={isInPromptBuilder}
            className={cn(
              "w-full justify-center",
              isInPromptBuilder &&
                "border-[var(--accent-tech-border)] bg-[var(--accent-tech-soft)] text-[var(--text-primary)] hover:bg-[rgba(107,164,255,0.18)]",
            )}
          >
            {isInPromptBuilder ? (
              <>
                <Check size={14} strokeWidth={1.75} className="text-[#6BA4FF]" />
                <span>{t.graph.inspector.inPromptTray}</span>
              </>
            ) : (
              <>
                <Plus size={14} strokeWidth={1.75} />
                <span>{t.graph.inspector.addToPrompt}</span>
              </>
            )}
          </Button>

          <Link
            href={`/conceitos/${node.slug}`}
            className={buttonVariants({
              variant: "primary",
              size: "md",
              className: "w-full justify-center",
            })}
          >
            <span>{t.graph.inspector.openFullPage}</span>
            <ArrowUpRight size={14} strokeWidth={1.75} />
          </Link>
        </div>
      </aside>
    </>
  );
}
