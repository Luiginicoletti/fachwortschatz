"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { CategoryDot } from "@/components/ui/badge";
import { cn } from "@/components/ui/cn";
import type { ConceptListItem } from "@/domain/types";
import { useI18n } from "@/i18n/provider";
import {
  applyLearning,
  useLearningEntries,
  useLearningStore,
} from "@/store/learning.store";
import { byRecentView } from "./personal-order";
import { PromptTrayAction } from "./prompt-tray-action";

export interface FavoritesPanelProps {
  concepts: ConceptListItem[];
}

const LIMIT = 8;

/** Favoritos do visitante, guardados só neste navegador. */
export function FavoritesPanel({ concepts }: FavoritesPanelProps) {
  const { locale, t } = useI18n();
  const isEn = locale === "en";
  const { entries, ready } = useLearningEntries();
  const setFavorite = useLearningStore((state) => state.setFavorite);

  // Itens desfavoritados nesta visita continuam na lista (esmaecidos) para
  // que o clique possa ser desfeito.
  const [keptSlugs, setKeptSlugs] = useState<ReadonlySet<string>>(new Set());

  const items = useMemo(
    () =>
      concepts
        .map((concept) => applyLearning(concept, entries))
        .filter((concept) => concept.isFavorite || keptSlugs.has(concept.slug))
        .sort(byRecentView(locale))
        .slice(0, LIMIT),
    [concepts, entries, keptSlugs, locale],
  );

  const toggleFavorite = (concept: ConceptListItem) => {
    if (concept.isFavorite) {
      setKeptSlugs((prev) => new Set(prev).add(concept.slug));
    }
    setFavorite(concept.slug, !concept.isFavorite);
  };

  const activeCount = items.filter((item) => item.isFavorite).length;

  return (
    <section
      aria-labelledby="dashboard-favorites-heading"
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
    >
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2 min-w-0">
          <h2
            id="dashboard-favorites-heading"
            className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
          >
            {t.dashboard.sections.favorites}
          </h2>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            {activeCount}
          </span>
        </div>
        <Link
          href="/biblioteca?favorite=true"
          className="inline-flex items-center gap-1 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
        >
          <span>{t.common.viewAll}</span>
          <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
        </Link>
      </div>

      {!ready ? (
        <div aria-busy="true" className="min-h-[72px]" />
      ) : items.length === 0 ? (
        <div className="px-4 py-6 text-[13px] text-[var(--text-muted)]">
          {t.dashboard.empty.favorites}
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border-subtle)]">
          {items.map((item) => {
            return (
              <li
                key={item.id}
                className={cn(
                  "flex items-center justify-between gap-2 px-4 py-2.5",
                  "hover:bg-[var(--bg-surface-2)] transition-colors duration-150",
                  !item.isFavorite && "opacity-60",
                )}
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(item)}
                    aria-pressed={item.isFavorite}
                    aria-label={
                      item.isFavorite
                        ? isEn
                          ? `Remove ${item.name} from favorites`
                          : `Remover ${item.name} dos favoritos`
                        : isEn
                          ? `Star ${item.name} as favorite`
                          : `Marcar ${item.name} como favorito`
                    }
                    className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface-3)] hover:text-[var(--text-primary)] transition-colors shrink-0 cursor-pointer"
                  >
                    <Star
                      size={13}
                      strokeWidth={1.5}
                      className={
                        item.isFavorite
                          ? "fill-[#E2A83B] text-[#E2A83B]"
                          : "text-[var(--text-muted)]"
                      }
                    />
                  </button>

                  <Link
                    href={`/conceitos/${item.slug}`}
                    className="min-w-0 flex-1 group"
                  >
                    <div className="flex items-center gap-1.5 min-w-0">
                      <CategoryDot color={item.categoryAccentColor} />
                      <span className="text-[13px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors truncate">
                        {item.name}
                      </span>
                      {item.acronym ? (
                        <span className="font-mono text-[10.5px] text-[var(--text-muted)] shrink-0">
                          {item.acronym}
                        </span>
                      ) : null}
                    </div>
                    {isEn ? (
                      <p className="pl-3 text-[11.5px] text-[var(--text-muted)] truncate">
                        {item.categoryName}
                      </p>
                    ) : item.ptName ? (
                      <p className="pl-3 text-[11.5px] text-[var(--text-muted)] truncate">
                        {item.ptName}
                      </p>
                    ) : null}
                  </Link>
                </div>

                <PromptTrayAction
                  slug={item.slug}
                  name={item.name}
                  categoryName={item.categoryName}
                  accentColor={item.categoryAccentColor}
                  compact
                />
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
