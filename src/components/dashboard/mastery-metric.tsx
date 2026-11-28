"use client";

import { useMemo } from "react";
import type { ConceptListItem } from "@/domain/types";
import { useI18n } from "@/i18n/provider";
import { useLearningEntries } from "@/store/learning.store";

export interface MasteryMetricProps {
  concepts: ConceptListItem[];
}

/** Quantos conceitos o visitante marcou como "Conheço" ou "Implementei". */
export function MasteryMetric({ concepts }: MasteryMetricProps) {
  const { t } = useI18n();
  const { entries } = useLearningEntries();

  const mastered = useMemo(
    () =>
      concepts.filter((concept) => {
        const mastery = entries[concept.slug]?.mastery;
        return mastery === "conheco" || mastery === "implementei";
      }).length,
    [concepts, entries],
  );
  const masteryRate =
    concepts.length > 0 ? Math.round((mastered / concepts.length) * 100) : 0;

  return (
    <div className="px-4 py-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="micro-label truncate">{t.dashboard.metrics.dominados}</p>
        <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)] shrink-0">
          {masteryRate}%
        </span>
      </div>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className="font-mono text-[20px] font-semibold leading-none tabular-nums text-[var(--text-primary)]">
          {mastered}
          <span className="text-[12px] font-normal text-[var(--text-muted)]">
            /{concepts.length}
          </span>
        </p>
        <div
          className="flex-1 max-w-[96px] h-1.5 rounded-full bg-[var(--bg-surface-3)] overflow-hidden"
          aria-hidden="true"
        >
          <div
            className="h-full bg-[#38B97E]"
            style={{ width: `${masteryRate}%` }}
          />
        </div>
      </div>
    </div>
  );
}
