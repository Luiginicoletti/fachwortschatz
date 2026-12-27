"use client";

import Image from "next/image";
import Link from "next/link";
import { Check, Flag, ImageOff, Play, Star } from "lucide-react";
import { cn } from "@/components/ui/cn";
import type { ConceptListItem } from "@/domain/types";
import { useI18n } from "@/i18n/provider";
import {
  useReviewStore,
  type ReviewEntries,
  type ReviewEntry,
} from "@/store/review.store";

export interface LibraryGridSection {
  key: string;
  /** Sem título, os cards aparecem em uma grade única. */
  title: string | null;
  items: ConceptListItem[];
}

export interface LibraryGridViewProps {
  sections: LibraryGridSection[];
  /** `null` fora do modo de revisão. */
  reviewEntries: ReviewEntries | null;
  onToggleFavorite: (concept: ConceptListItem) => void;
}

const GRID_CLASS =
  "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-3.5";

/** Ocupa o lugar dos cards que ainda não chegaram. */
export function LibraryGridSkeleton() {
  return (
    <div aria-hidden="true" className={GRID_CLASS}>
      {Array.from({ length: 6 }, (_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)]"
        >
          <div className="aspect-[5/2] animate-pulse bg-[var(--bg-surface-2)]" />
          <div className="space-y-2 px-3.5 pt-3.5 pb-4">
            <div className="h-3.5 w-2/5 rounded bg-[var(--bg-surface-2)]" />
            <div className="h-2.5 w-full rounded bg-[var(--bg-surface-2)]" />
            <div className="h-2.5 w-4/5 rounded bg-[var(--bg-surface-2)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function LibraryGridView({
  sections,
  reviewEntries,
  onToggleFavorite,
}: LibraryGridViewProps) {
  return (
    <div className="space-y-9">
      {sections.map((section, sectionIndex) => (
        <section
          key={section.key}
          aria-label={section.title ?? undefined}
          className="space-y-3"
        >
          {section.title ? (
            <h2 className="flex items-baseline gap-2 text-[17px] font-semibold tracking-[-0.015em] text-[var(--text-primary)]">
              {section.title}
              <span className="font-mono text-[11.5px] font-normal tabular-nums text-[var(--text-muted)]">
                {section.items.length}
              </span>
            </h2>
          ) : null}
          <div className={GRID_CLASS}>
            {section.items.map((concept, index) => (
              <LibraryCard
                key={concept.id}
                concept={concept}
                reviewing={
                  reviewEntries !== null &&
                  concept.editorialStatus === "em_validacao"
                }
                review={reviewEntries?.[concept.slug]}
                eager={sectionIndex === 0 && index < 4}
                onToggleFavorite={onToggleFavorite}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

function LibraryCard({
  concept,
  reviewing,
  review,
  eager,
  onToggleFavorite,
}: {
  concept: ConceptListItem;
  reviewing: boolean;
  /** Primeira linha da página: carrega sem esperar a rolagem. */
  eager: boolean;
  review: ReviewEntry | undefined;
  onToggleFavorite: (concept: ConceptListItem) => void;
}) {
  const { locale, t } = useI18n();
  const isEn = locale === "en";
  const favoriteLabel = concept.isFavorite
    ? isEn
      ? `Remove ${concept.name} from favorites`
      : `Remover ${concept.name} dos favoritos`
    : isEn
      ? `Star ${concept.name}`
      : `Favoritar ${concept.name}`;

  return (
    <article
      className={cn(
        "library-card group relative flex flex-col overflow-hidden rounded-lg border bg-[var(--bg-surface-1)]",
        "transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
        reviewing && review?.verdict === "ok"
          ? "border-[var(--status-publicado)]"
          : reviewing && review?.verdict === "problema"
            ? "border-[var(--status-em-validacao)]"
            : "border-[var(--border-subtle)] hover:border-[var(--border-strong)]",
      )}
    >
      <Link
        href={`/conceitos/${concept.slug}`}
        className="flex-1 rounded-t-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--border-focus)]"
      >
        <div className="relative flex aspect-[5/2] items-center justify-center border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
          {concept.imageSrc ? (
            <Image
              src={concept.imageSrc}
              alt=""
              width={600}
              height={240}
              unoptimized
              loading={eager ? "eager" : "lazy"}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageOff
              size={20}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-[var(--text-muted)]"
            />
          )}
          {concept.visualDemoKey ? (
            <span
              title={t.common.interactiveDemo}
              className="absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/85 px-1.5 py-1 font-mono text-[10.5px] leading-none text-[var(--accent-tech)]"
            >
              <Play size={10} strokeWidth={2} aria-hidden="true" />
              {t.library.interactiveDemo}
            </span>
          ) : null}
        </div>
        <div className="px-3.5 pt-3 pb-3.5">
          <h3 className="text-[14.5px] font-medium tracking-[-0.01em] leading-[1.3] text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
            {concept.name}
          </h3>
          {!isEn && concept.ptName && concept.ptName !== concept.name ? (
            <p className="mt-0.5 truncate text-[12px] text-[var(--text-muted)]">
              {concept.ptName}
            </p>
          ) : null}
          <p className="mt-1.5 line-clamp-3 min-h-[3lh] text-[12.5px] leading-[1.5] text-[var(--text-secondary)]">
            {concept.summary}
          </p>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => onToggleFavorite(concept)}
        aria-pressed={concept.isFavorite}
        aria-label={favoriteLabel}
        title={favoriteLabel}
        className={cn(
          "absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-md cursor-pointer",
          "border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/80 text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
          "transition-opacity focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-100",
          concept.isFavorite ? "opacity-100" : "opacity-0",
        )}
      >
        <Star
          size={13}
          strokeWidth={1.5}
          aria-hidden="true"
          className={
            concept.isFavorite ? "fill-[#E2A83B] text-[#E2A83B]" : undefined
          }
        />
      </button>

      {reviewing ? (
        <ReviewControls concept={concept} review={review} labels={t.library.review} />
      ) : null}
    </article>
  );
}

function ReviewControls({
  concept,
  review,
  labels,
}: {
  concept: ConceptListItem;
  review: ReviewEntry | undefined;
  labels: { ok: string; problem: string; notePlaceholder: string };
}) {
  const toggleVerdict = useReviewStore((state) => state.toggleVerdict);
  const setNote = useReviewStore((state) => state.setNote);
  const buttonClass =
    "inline-flex flex-1 items-center justify-center gap-1.5 h-8 rounded-md border text-[12.5px] font-medium transition-colors cursor-pointer";
  const idleClass =
    "border-[var(--border-default)] bg-[var(--bg-surface-2)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]";

  return (
    <div className="space-y-2 border-t border-[var(--border-subtle)] p-2.5">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => toggleVerdict(concept.slug, "ok")}
          aria-pressed={review?.verdict === "ok"}
          aria-label={`${labels.ok}: ${concept.name}`}
          className={cn(
            buttonClass,
            review?.verdict === "ok"
              ? "border-[var(--status-publicado)] bg-[var(--status-publicado)]/15 text-[var(--text-primary)]"
              : idleClass,
          )}
        >
          <Check size={13} strokeWidth={2} aria-hidden="true" />
          {labels.ok}
        </button>
        <button
          type="button"
          onClick={() => toggleVerdict(concept.slug, "problema")}
          aria-pressed={review?.verdict === "problema"}
          aria-label={`${labels.problem}: ${concept.name}`}
          className={cn(
            buttonClass,
            review?.verdict === "problema"
              ? "border-[var(--status-em-validacao)] bg-[var(--status-em-validacao)]/15 text-[var(--text-primary)]"
              : idleClass,
          )}
        >
          <Flag size={12} strokeWidth={1.75} aria-hidden="true" />
          {labels.problem}
        </button>
      </div>
      {review?.verdict === "problema" ? (
        <input
          type="text"
          value={review.note ?? ""}
          onChange={(event) => setNote(concept.slug, event.target.value)}
          aria-label={`${labels.notePlaceholder} ${concept.name}`}
          placeholder={labels.notePlaceholder}
          className="h-8 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-surface-2)] px-2.5 text-[12.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)] focus:outline-none"
        />
      ) : null}
    </div>
  );
}
