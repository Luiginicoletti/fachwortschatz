"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import {
  CategoryDot,
  ComplexityMeter,
  MasteryBadge,
} from "@/components/ui/badge";
import type { ConceptListItem } from "@/domain/types";
import { useI18n } from "@/i18n/provider";
import { applyLearning, useLearningEntries } from "@/store/learning.store";
import { PromptTrayAction } from "./prompt-tray-action";

export interface SuggestionsPanelProps {
  concepts: ConceptListItem[];
}

const LIMIT = 6;

/**
 * Próximos estudos sugeridos: prioriza "quero aprender", depois "não
 * estudado", preferindo demos, completude e diversidade de categorias.
 */
function pickSuggestions(
  concepts: ConceptListItem[],
  sortLocale: string,
): ConceptListItem[] {
  const pool = concepts
    .filter(
      (item) =>
        item.masteryStatus === "quero_aprender" ||
        item.masteryStatus === "nao_estudado",
    )
    .sort((a, b) => {
      const aPriority = a.masteryStatus === "quero_aprender" ? 2 : 1;
      const bPriority = b.masteryStatus === "quero_aprender" ? 2 : 1;
      if (bPriority !== aPriority) return bPriority - aPriority;
      const aDemo = a.visualDemoKey ? 1 : 0;
      const bDemo = b.visualDemoKey ? 1 : 0;
      if (bDemo !== aDemo) return bDemo - aDemo;
      if (b.completenessPercentage !== a.completenessPercentage) {
        return b.completenessPercentage - a.completenessPercentage;
      }
      return a.name.localeCompare(b.name, sortLocale);
    });

  const picked: ConceptListItem[] = [];
  const usedCategories = new Set<string>();
  for (const candidate of pool) {
    if (picked.length >= LIMIT) break;
    if (!usedCategories.has(candidate.categoryId)) {
      picked.push(candidate);
      usedCategories.add(candidate.categoryId);
    }
  }
  for (const candidate of pool) {
    if (picked.length >= LIMIT) break;
    if (!picked.some((item) => item.slug === candidate.slug)) {
      picked.push(candidate);
    }
  }
  return picked;
}

export function SuggestionsPanel({ concepts }: SuggestionsPanelProps) {
  const { locale, t } = useI18n();
  const isEn = locale === "en";
  const { entries } = useLearningEntries();

  const suggestions = useMemo(
    () =>
      pickSuggestions(
        concepts.map((concept) => applyLearning(concept, entries)),
        isEn ? "en" : "pt-BR",
      ),
    [concepts, entries, isEn],
  );

  return (
    <section
      aria-labelledby="dashboard-suggestions-heading"
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
        <div className="min-w-0">
          <h2
            id="dashboard-suggestions-heading"
            className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
          >
            {t.dashboard.sections.suggestions}
          </h2>
          <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
            {isEn
              ? "Unstudied concepts selected for domain diversity"
              : "Conceitos ainda não estudados selecionados por diversidade de domínio"}
          </p>
        </div>
        <Link
          href="/biblioteca?mastery=nao_estudado"
          className="inline-flex items-center gap-1 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0"
        >
          <span>{isEn ? "View queue" : "Ver fila"}</span>
          <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>

      {suggestions.length === 0 ? (
        <div className="px-4 py-6 text-[13px] text-[var(--text-muted)]">
          {t.dashboard.empty.suggestions}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 border-collapse">
          {suggestions.map((concept, idx) => (
            <article
              key={concept.id}
              className={[
                "p-4 flex flex-col justify-between gap-3 hover:bg-[var(--bg-surface-2)] transition-colors duration-150",
                idx >= 2
                  ? "sm:border-t sm:border-[var(--border-subtle)]"
                  : "",
                idx % 2 === 1
                  ? "sm:border-l sm:border-[var(--border-subtle)]"
                  : "",
              ].join(" ")}
            >
              <div className="space-y-1.5 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <CategoryDot
                    color={concept.categoryAccentColor}
                    label={concept.categoryName}
                  />
                  <ComplexityMeter
                    complexity={concept.complexity}
                    showLabel={false}
                    locale={locale}
                  />
                </div>

                <Link
                  href={`/conceitos/${concept.slug}`}
                  className="group block"
                >
                  <h3 className="text-[14px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors leading-[1.35]">
                    {concept.name}
                    {concept.acronym ? (
                      <span className="ml-1.5 font-mono text-[11px] font-normal text-[var(--text-muted)]">
                        {concept.acronym}
                      </span>
                    ) : null}
                  </h3>
                  {!isEn && concept.ptName ? (
                    <p className="text-[12px] text-[var(--text-muted)] truncate">
                      {concept.ptName}
                    </p>
                  ) : null}
                </Link>

                <p className="text-[12.5px] leading-[1.5] text-[var(--text-secondary)] line-clamp-2">
                  {concept.summary}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <MasteryBadge
                  status={concept.masteryStatus}
                  locale={locale}
                />
                <PromptTrayAction
                  slug={concept.slug}
                  name={concept.name}
                  categoryName={concept.categoryName}
                  accentColor={concept.categoryAccentColor}
                  compact
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
