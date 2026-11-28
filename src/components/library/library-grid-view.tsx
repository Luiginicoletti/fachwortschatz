"use client";

import Link from "next/link";
import { Check, Play, Plus, Star } from "lucide-react";
import { IS_READ_ONLY } from "@/domain/read-only";
import {
  CategoryDot,
  ComplexityMeter,
  EditorialStatusBadge,
  MasteryBadge,
} from "@/components/ui/badge";
import { cn } from "@/components/ui/cn";
import type { ConceptListItem } from "@/domain/types";
import { useI18n } from "@/i18n/provider";

export interface LibraryGridViewProps {
  items: ConceptListItem[];
  traySlugs: Set<string>;
  pendingFavorites: Record<string, boolean>;
  onToggleFavorite: (concept: ConceptListItem) => void;
  onTogglePromptTray: (concept: ConceptListItem) => void;
  onSelectCategory: (categorySlug: string) => void;
  onSelectTag: (tagSlug: string) => void;
}

export function LibraryGridView({
  items,
  traySlugs,
  pendingFavorites,
  onToggleFavorite,
  onTogglePromptTray,
  onSelectCategory,
  onSelectTag,
}: LibraryGridViewProps) {
  const { locale, t, enums } = useI18n();
  const isEn = locale === "en";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
      {items.map((concept) => {
        const inTray = traySlugs.has(concept.slug);
        const isFavPending = Boolean(pendingFavorites[concept.slug]);
        const typeMeta = enums.conceptType[concept.conceptType];

        return (
          <article
            key={concept.id}
            className="flex flex-col justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4 hover:border-[var(--border-default)] hover:bg-[var(--bg-surface-2)] transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]"
          >
            <div className="space-y-2.5 min-w-0">
              {/* Top metadata row */}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectCategory(concept.categorySlug)}
                  className="min-w-0 text-left hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <CategoryDot
                    color={concept.categoryAccentColor}
                    label={concept.categoryName}
                  />
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                    {typeMeta.shortLabel}
                  </span>
                  {IS_READ_ONLY ? null : (
                    <button
                    type="button"
                    onClick={() => onToggleFavorite(concept)}
                    disabled={isFavPending}
                    aria-pressed={concept.isFavorite}
                    aria-label={
                      concept.isFavorite
                        ? isEn
                          ? `Remove ${concept.name} from favorites`
                          : `Remover ${concept.name} dos favoritos`
                        : isEn
                          ? `Star ${concept.name}`
                          : `Favoritar ${concept.name}`
                    }
                    className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface-3)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Star
                      size={13}
                      strokeWidth={1.5}
                      className={
                        concept.isFavorite
                          ? "fill-[#E2A83B] text-[#E2A83B]"
                          : "text-[var(--text-muted)]"
                      }
                    />
                  </button>
                  )}
                </div>
              </div>

              {/* Title + PT translation (PT mode only) */}
              <Link
                href={`/conceitos/${concept.slug}`}
                className="group block focus-visible:outline-2 focus-visible:outline-[var(--border-focus)] rounded"
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  <h3 className="text-[14.5px] font-medium tracking-[-0.01em] text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors leading-[1.3]">
                    {concept.name}
                  </h3>
                  {concept.acronym ? (
                    <span className="font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-[var(--bg-surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)] leading-none">
                      {concept.acronym}
                    </span>
                  ) : null}
                  {concept.visualDemoKey ? (
                    <span
                      title={t.common.interactiveDemo}
                      className="inline-flex items-center gap-0.5 font-mono text-[10.5px] text-[var(--accent-tech)]"
                    >
                      <Play size={10} strokeWidth={2} aria-hidden="true" />
                    </span>
                  ) : null}
                </div>
                {!isEn && concept.ptName ? (
                  <p className="mt-0.5 text-[12px] text-[var(--text-muted)] truncate">
                    {concept.ptName}
                  </p>
                ) : null}
                <p className="mt-2 text-[12.5px] leading-[1.5] text-[var(--text-secondary)] line-clamp-2">
                  {concept.summary}
                </p>
              </Link>

              {/* Tags */}
              {concept.tags.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1">
                  {concept.tags.slice(0, 3).map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => onSelectTag(tag.slug)}
                      className="font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      #{tag.slug}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Footer */}
            <div className="pt-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                <ComplexityMeter
                  complexity={concept.complexity}
                  showLabel={false}
                />
                <MasteryBadge status={concept.masteryStatus} />
                <EditorialStatusBadge status={concept.editorialStatus} />
              </div>

              <button
                type="button"
                onClick={() => onTogglePromptTray(concept)}
                aria-pressed={inTray}
                aria-label={
                  inTray
                    ? isEn
                      ? `Remove ${concept.name} from Prompt Builder tray`
                      : `Remover ${concept.name} da bandeja do Prompt Builder`
                    : isEn
                      ? `Add ${concept.name} to Prompt Builder tray`
                      : `Adicionar ${concept.name} à bandeja do Prompt Builder`
                }
                className={cn(
                  "inline-flex items-center justify-center gap-1 h-7 px-2 rounded font-mono text-[11px] leading-none shrink-0",
                  "border transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer",
                  inTray
                    ? "bg-[var(--accent-tech-soft)] border-[var(--accent-tech-border)] text-[var(--accent-tech)]"
                    : "bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
                )}
              >
                {inTray ? (
                  <Check size={11} strokeWidth={2} aria-hidden="true" />
                ) : (
                  <Plus size={11} strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>
                  {inTray ? (isEn ? t.library.inTray : "Bandeja") : "Prompt"}
                </span>
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
