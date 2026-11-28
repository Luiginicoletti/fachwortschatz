"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CategoryDot, ComplexityMeter } from "@/components/ui/badge";
import type { ConceptListItem } from "@/domain/types";
import { useI18n } from "@/i18n/provider";
import { applyLearning, useLearningEntries } from "@/store/learning.store";
import { byRecentView } from "./personal-order";

export interface StudyingNowPanelProps {
  concepts: ConceptListItem[];
}

const LIMIT = 8;

/** Conceitos que o visitante marcou como "Estudando" (estado local). */
export function StudyingNowPanel({ concepts }: StudyingNowPanelProps) {
  const { locale, t, enums } = useI18n();
  const isEn = locale === "en";
  const { entries, ready } = useLearningEntries();

  const studying = useMemo(
    () =>
      concepts
        .map((concept) => applyLearning(concept, entries))
        .filter((concept) => concept.masteryStatus === "estudando")
        .sort(byRecentView(locale))
        .slice(0, LIMIT),
    [concepts, entries, locale],
  );

  return (
    <section
      aria-labelledby="dashboard-studying-heading"
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2 min-w-0">
          <h2
            id="dashboard-studying-heading"
            className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
          >
            {t.dashboard.sections.studying}
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {studying.length}
          </span>
        </div>
        <Link
          href="/biblioteca?mastery=estudando"
          className="inline-flex items-center gap-1 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <span>{isEn ? "Filter queue" : "Filtrar fila"}</span>
          <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>

      {!ready ? (
      <div aria-busy="true" className="min-h-[72px]" />
    ) : studying.length === 0 ? (
        <div className="px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] text-[var(--text-muted)]">
          <span>{t.dashboard.empty.studying}</span>
          <Link
            href="/biblioteca"
            className="inline-flex items-center gap-1 text-[12.5px] text-[var(--accent-tech)] hover:underline shrink-0"
          >
            <span>{t.dashboard.links.viewLibrary}</span>
            <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border-subtle)]">
          {studying.map((concept) => {
            const masteryMeta =
              enums.masteryStatus[concept.masteryStatus];
            const masteryStep = masteryMeta.order + 1;
            return (
              <li key={concept.id}>
                <Link
                  href={`/conceitos/${concept.slug}`}
                  className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 hover:bg-[var(--bg-surface-2)] transition-colors duration-150"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <CategoryDot color={concept.categoryAccentColor} />
                      <span className="text-[13.5px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors truncate">
                        {concept.name}
                      </span>
                      {concept.acronym ? (
                        <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                          {concept.acronym}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 pl-3.5 text-[12px] text-[var(--text-muted)] truncate">
                      {isEn
                        ? concept.categoryName
                        : concept.ptName
                          ? `${concept.ptName} · ${concept.categoryName}`
                          : concept.categoryName}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pl-3.5 sm:pl-0 shrink-0">
                    <ComplexityMeter
                      complexity={concept.complexity}
                      showLabel={false}
                      locale={locale}
                    />

                    {/* Mastery 5-step indicator */}
                    <div
                      className="flex items-center gap-2"
                      title={`${t.library.columns.mastery}: ${masteryMeta.label} (${masteryStep}/5)`}
                    >
                      <div
                        className="flex items-center gap-0.5"
                        aria-hidden="true"
                      >
                        {[1, 2, 3, 4, 5].map((step) => (
                          <span
                            key={step}
                            className="h-1.5 w-3 rounded-[1px]"
                            style={{
                              backgroundColor:
                                step <= masteryStep
                                  ? masteryMeta.color
                                  : "rgba(255, 255, 255, 0.1)",
                            }}
                          />
                        ))}
                      </div>
                      <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                        {concept.completenessPercentage}%
                      </span>
                    </div>

                    <ArrowRight
                      size={14}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors"
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
