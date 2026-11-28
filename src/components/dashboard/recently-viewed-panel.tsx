"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Clock, Compass } from "lucide-react";
import { CategoryDot } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import type { ConceptListItem } from "@/domain/types";
import type { Locale } from "@/i18n";
import { useI18n } from "@/i18n/provider";
import { applyLearning, useLearningEntries } from "@/store/learning.store";
import { byRecentView } from "./personal-order";

export interface RecentlyViewedPanelProps {
  concepts: ConceptListItem[];
}

const LIMIT = 8;

function formatShortDate(
  dateValue: Date | string | null,
  locale: Locale,
): string {
  if (!dateValue) return "—";
  const date = typeof dateValue === "string" ? new Date(dateValue) : dateValue;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "pt-BR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

/** Histórico de leitura do visitante, guardado só neste navegador. */
export function RecentlyViewedPanel({ concepts }: RecentlyViewedPanelProps) {
  const { locale, t } = useI18n();
  const { entries, ready } = useLearningEntries();

  const recentlyViewed = useMemo(
    () =>
      concepts
        .map((concept) => applyLearning(concept, entries))
        .filter((concept) => concept.lastViewedAt)
        .sort(byRecentView(locale))
        .slice(0, LIMIT),
    [concepts, entries, locale],
  );

  return (
    <section
      aria-labelledby="dashboard-history-heading"
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <Clock
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="text-[var(--text-muted)]"
          />
          <h2
            id="dashboard-history-heading"
            className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
          >
            {t.dashboard.sections.history}
          </h2>
        </div>
        <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
          {recentlyViewed.length}
        </span>
      </div>

      {!ready ? (
      <div aria-busy="true" className="min-h-[96px]" />
    ) : recentlyViewed.length === 0 ? (
        <div className="px-4 py-5 space-y-3">
          <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)]">
            {t.dashboard.empty.history}
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/explorar"
              className={buttonVariants({
                variant: "secondary",
                size: "sm",
              })}
            >
              <Compass size={13} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.dashboard.quickSearchCta}</span>
            </Link>
            <Link
              href="/biblioteca"
              className={buttonVariants({
                variant: "ghost",
                size: "sm",
              })}
            >
              <span>{t.nav.biblioteca}</span>
            </Link>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border-subtle)]">
          {recentlyViewed.map((concept) => (
            <li key={concept.id}>
              <Link
                href={`/conceitos/${concept.slug}`}
                className="group flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[var(--bg-surface-2)] transition-colors duration-150"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <CategoryDot color={concept.categoryAccentColor} />
                    <span className="text-[13px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors truncate">
                      {concept.name}
                    </span>
                  </div>
                  <p className="pl-3.5 text-[11.5px] text-[var(--text-muted)] truncate">
                    {concept.categoryName}
                  </p>
                </div>
                <div className="text-right shrink-0 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  <div>{formatShortDate(concept.lastViewedAt, locale)}</div>
                  <div>{concept.viewCount}×</div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
