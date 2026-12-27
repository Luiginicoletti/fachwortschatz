import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Network } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { LibraryWorkbench } from "@/components/library/library-workbench";
import {
  LIBRARY_RESULT_LIMIT,
  type LibraryFilters,
  type LibrarySortOption,
  type LibraryViewMode,
} from "@/components/library/library-types";
import { listCategories } from "@/content/repositories/categories.repo";
import { listConcepts } from "@/content/repositories/concepts.repo";
import { listTags } from "@/content/repositories/tags.repo";
import {
  COMPLEXITY_LEVELS,
  CONCEPT_TYPES,
  EDITORIAL_STATUSES,
  MASTERY_STATUSES,
  type ComplexityLevel,
  type ConceptType,
  type EditorialStatus,
  type MasteryStatus,
} from "@/domain/enums";
import { getDictionary } from "@/i18n";
import { getServerLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = getDictionary(locale);

  return {
    title: t.library.title,
    description: t.library.subtitle,
  };
}

interface BibliotecaPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? "";
  return value?.trim() ?? "";
}

function parseEnum<T extends string>(
  raw: string,
  allowed: readonly T[],
): T | "" {
  return (allowed as readonly string[]).includes(raw) ? (raw as T) : "";
}

export default async function BibliotecaPage({
  searchParams,
}: BibliotecaPageProps) {
  const [params, locale] = await Promise.all([searchParams, getServerLocale()]);
  const t = getDictionary(locale);

  const q = firstParam(params.q);
  const category = firstParam(params.category);
  const type = parseEnum<ConceptType>(firstParam(params.type), CONCEPT_TYPES);
  const complexity = parseEnum<ComplexityLevel>(
    firstParam(params.complexity),
    COMPLEXITY_LEVELS,
  );
  const mastery = parseEnum<MasteryStatus>(
    firstParam(params.mastery),
    MASTERY_STATUSES,
  );
  const editorial = parseEnum<EditorialStatus>(
    firstParam(params.editorial) || firstParam(params.editorialStatus),
    EDITORIAL_STATUSES,
  );
  const favoriteRaw = firstParam(params.favorite);
  const favorite = favoriteRaw === "true" || favoriteRaw === "1";
  const tag = firstParam(params.tag);

  const rawSort = firstParam(params.sort);
  const validSorts: readonly LibrarySortOption[] = [
    "relevance",
    "alpha",
    "complexity",
    "recent",
  ];
  const sort: LibrarySortOption = (validSorts as readonly string[]).includes(
    rawSort,
  )
    ? (rawSort as LibrarySortOption)
    : q
      ? "relevance"
      : "theme";

  const view: LibraryViewMode =
    firstParam(params.view) === "list" ? "list" : "grid";

  const initialFilters: LibraryFilters = {
    q,
    category,
    type,
    complexity,
    mastery,
    editorial,
    favorite,
    tag,
    theme: firstParam(params.theme),
    sort,
  };

  const [conceptsResult, categories, tags] = await Promise.all([
    listConcepts(
      {
        q: q || undefined,
        category: category || undefined,
        type: type || undefined,
        complexity: complexity || undefined,
        editorialStatus: editorial || undefined,
        tag: tag || undefined,
        sort: sort === "theme" ? "alpha" : sort,
        limit: LIBRARY_RESULT_LIMIT,
        locale,
      },
      locale,
    ),
    listCategories(locale),
    listTags(),
  ]);

  const workbenchKey = JSON.stringify({ locale, initialFilters, view });

  return (
    <div className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="micro-label mb-1">{t.library.eyebrow}</p>
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
            {t.library.title}
          </h1>
          <p className="mt-1 text-[13.5px] leading-[1.55] text-[var(--text-secondary)] max-w-[68ch]">
            {t.library.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/explorar"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            <Compass size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{t.nav.explorar}</span>
          </Link>
          <Link
            href="/grafo"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <Network size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{t.dashboard.links.openGraph}</span>
          </Link>
        </div>
      </header>

      <LibraryWorkbench
        key={workbenchKey}
        initialItems={conceptsResult.items}
        initialTotal={conceptsResult.total}
        initialFilters={initialFilters}
        initialView={view}
        categories={categories}
        tags={tags}
      />
    </div>
  );
}
