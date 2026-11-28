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

export interface LibraryListViewProps {
  items: ConceptListItem[];
  traySlugs: Set<string>;
  pendingFavorites: Record<string, boolean>;
  onToggleFavorite: (concept: ConceptListItem) => void;
  onTogglePromptTray: (concept: ConceptListItem) => void;
  onSelectCategory: (categorySlug: string) => void;
  onSelectTag: (tagSlug: string) => void;
}

export function LibraryListView({
  items,
  traySlugs,
  pendingFavorites,
  onToggleFavorite,
  onTogglePromptTray,
  onSelectCategory,
  onSelectTag,
}: LibraryListViewProps) {
  const { locale, t, enums } = useI18n();
  const isEn = locale === "en";

  return (
    <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-left border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
              <th
                className="py-2.5 pl-3 pr-1 w-10"
                aria-label={t.concept.favorite}
              />
              <th className="py-2.5 px-2.5 micro-label font-medium">
                {t.library.columns.concept}
              </th>
              <th className="py-2.5 px-2.5 micro-label font-medium hidden md:table-cell w-[156px]">
                {t.library.columns.category}
              </th>
              <th className="py-2.5 px-2.5 micro-label font-medium hidden xl:table-cell w-[96px]">
                {t.library.columns.type}
              </th>
              <th className="py-2.5 px-2.5 micro-label font-medium hidden sm:table-cell w-[116px]">
                {t.library.columns.complexity}
              </th>
              <th className="py-2.5 px-2.5 micro-label font-medium hidden lg:table-cell w-[132px]">
                {t.library.columns.mastery}
              </th>
              <th className="py-2.5 px-2.5 micro-label font-medium hidden xl:table-cell w-[120px]">
                {isEn ? "Status" : "Editorial"}
              </th>
              <th className="py-2.5 pl-2 pr-3.5 micro-label font-medium text-right w-[104px]">
                Prompt
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {items.map((concept) => {
              const inTray = traySlugs.has(concept.slug);
              const isFavPending = Boolean(pendingFavorites[concept.slug]);
              const typeMeta = enums.conceptType[concept.conceptType];

              return (
                <tr
                  key={concept.id}
                  className="group hover:bg-[var(--bg-surface-2)] transition-colors duration-150"
                >
                  {/* Inline Favorite */}
                  <td className="py-3 pl-3 pr-1 align-top">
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
                      className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface-3)] hover:text-[var(--text-primary)] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Star
                        size={14}
                        strokeWidth={1.5}
                        className={
                          concept.isFavorite
                            ? "fill-[#E2A83B] text-[#E2A83B]"
                            : "text-[var(--text-muted)]"
                        }
                      />
                    </button>
                    )}
                  </td>

                  {/* Name, translation, summary & tags */}
                  <td className="py-3 px-2.5 align-top">
                    <Link
                      href={`/conceitos/${concept.slug}`}
                      className="block min-w-0 focus-visible:outline-2 focus-visible:outline-[var(--border-focus)] rounded"
                    >
                      <div className="flex items-center gap-2 flex-wrap">
                        <CategoryDot
                          color={concept.categoryAccentColor}
                          className="md:hidden"
                        />
                        <span className="text-[13.5px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
                          {concept.name}
                        </span>
                        {concept.acronym ? (
                          <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--bg-surface-3)] border border-[var(--border-subtle)] text-[var(--text-secondary)] leading-none">
                            {concept.acronym}
                          </span>
                        ) : null}
                        {concept.visualDemoKey ? (
                          <span
                            title={t.common.interactiveDemo}
                            className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--accent-tech)]"
                          >
                            <Play size={10} strokeWidth={2} aria-hidden="true" />
                            <span>{t.library.interactiveDemo.toLowerCase()}</span>
                          </span>
                        ) : null}
                      </div>

                      {!isEn && concept.ptName ? (
                        <p className="mt-0.5 text-[12px] text-[var(--text-muted)] truncate">
                          {concept.ptName}
                        </p>
                      ) : null}

                      <p className="mt-1 text-[12.5px] leading-[1.45] text-[var(--text-secondary)] line-clamp-1">
                        {concept.summary}
                      </p>
                    </Link>

                    {concept.tags.length > 0 ? (
                      <div className="mt-1.5 flex flex-wrap items-center gap-1">
                        {concept.tags.slice(0, 4).map((tag) => (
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
                  </td>

                  {/* Category */}
                  <td className="py-3 px-2.5 align-top hidden md:table-cell">
                    <button
                      type="button"
                      onClick={() => onSelectCategory(concept.categorySlug)}
                      title={concept.categoryName}
                      className="flex items-center max-w-full text-left hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                    >
                      <CategoryDot
                        color={concept.categoryAccentColor}
                        label={concept.categoryName}
                      />
                    </button>
                  </td>

                  {/* Type */}
                  <td className="py-3 px-2.5 align-top hidden xl:table-cell whitespace-nowrap">
                    <span className="font-mono text-[11.5px] text-[var(--text-secondary)]">
                      {typeMeta.shortLabel}
                    </span>
                  </td>

                  {/* Complexity */}
                  <td className="py-3 px-2.5 align-top hidden sm:table-cell whitespace-nowrap">
                    <ComplexityMeter complexity={concept.complexity} />
                  </td>

                  {/* Mastery */}
                  <td className="py-3 px-2.5 align-top hidden lg:table-cell whitespace-nowrap">
                    <MasteryBadge status={concept.masteryStatus} />
                  </td>

                  {/* Editorial */}
                  <td className="py-3 px-2.5 align-top hidden xl:table-cell whitespace-nowrap">
                    <EditorialStatusBadge status={concept.editorialStatus} />
                  </td>

                  {/* Prompt Builder Tray Action */}
                  <td className="py-3 pl-2 pr-3.5 align-top text-right whitespace-nowrap">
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
                        "inline-flex items-center justify-center gap-1 h-7 px-2 rounded font-mono text-[11px] leading-none",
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
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
