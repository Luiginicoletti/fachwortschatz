"use client";

import { IS_READ_ONLY } from "@/domain/read-only";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Star } from "lucide-react";
import { CategoryDot } from "@/components/ui/badge";
import { cn } from "@/components/ui/cn";
import type { ConceptListItem } from "@/domain/types";
import { useI18n } from "@/i18n/provider";
import { PromptTrayAction } from "./prompt-tray-action";

export interface FavoritesPanelProps {
  initialFavorites: ConceptListItem[];
}

export function FavoritesPanel({ initialFavorites }: FavoritesPanelProps) {
  const { locale, t } = useI18n();
  const isEn = locale === "en";
  const [items, setItems] = useState<ConceptListItem[]>(initialFavorites);
  const [pendingSlugs, setPendingSlugs] = useState<Record<string, boolean>>({});

  const toggleFavorite = async (concept: ConceptListItem) => {
    if (pendingSlugs[concept.slug]) return;

    const nextValue = !concept.isFavorite;
    setItems((prev) =>
      prev.map((item) =>
        item.slug === concept.slug ? { ...item, isFavorite: nextValue } : item,
      ),
    );
    setPendingSlugs((prev) => ({ ...prev, [concept.slug]: true }));

    try {
      const res = await fetch(
        `/api/concepts/${encodeURIComponent(concept.slug)}/learning`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isFavorite: nextValue }),
        },
      );
      if (!res.ok) {
        throw new Error("Failed to update favorite");
      }
    } catch {
      // Rollback optimistic update on failure
      setItems((prev) =>
        prev.map((item) =>
          item.slug === concept.slug
            ? { ...item, isFavorite: concept.isFavorite }
            : item,
        ),
      );
    } finally {
      setPendingSlugs((prev) => {
        const next = { ...prev };
        delete next[concept.slug];
        return next;
      });
    }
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

      {items.length === 0 ? (
        <div className="px-4 py-6 text-[13px] text-[var(--text-muted)]">
          {t.dashboard.empty.favorites}
        </div>
      ) : (
        <ul className="divide-y divide-[var(--border-subtle)]">
          {items.map((item) => {
            const isPending = Boolean(pendingSlugs[item.slug]);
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
                  {IS_READ_ONLY ? null : (
                    <button
                    type="button"
                    onClick={() => toggleFavorite(item)}
                    disabled={isPending}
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
                    className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface-3)] hover:text-[var(--text-primary)] transition-colors shrink-0 cursor-pointer disabled:opacity-50"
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
                  )}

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
