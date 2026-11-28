import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUpRight,
  BookOpen,
  Network,
} from "lucide-react";
import {
  CategoryDot,
  ComplexityMeter,
  EditorialStatusBadge,
} from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { FavoritesPanel } from "@/components/dashboard/favorites-panel";
import { MasteryMetric } from "@/components/dashboard/mastery-metric";
import { RecentlyViewedPanel } from "@/components/dashboard/recently-viewed-panel";
import { StudyingNowPanel } from "@/components/dashboard/studying-now-panel";
import { SuggestionsPanel } from "@/components/dashboard/suggestions-panel";
import { QuickProblemBar } from "@/components/dashboard/quick-problem-bar";
import { getDashboardData } from "@/content/repositories/dashboard.repo";
import { getDictionary } from "@/i18n";
import { getServerLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = getDictionary(locale);
  return {
    title: t.nav.painel,
    description: t.dashboard.subtitle,
  };
}

export default async function PainelPage() {
  const locale = await getServerLocale();
  const t = getDictionary(locale);
  const isEn = locale === "en";

  const data = await getDashboardData(locale);
  const pipelineText = t.explorer.pipelineSteps.join(" → ");

  return (
    <div className="space-y-6">
      {/* Compact Technical Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="micro-label mb-1">{t.dashboard.eyebrow}</p>
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
            {t.dashboard.title}
          </h1>
          <p className="mt-1 text-[13px] leading-[1.5] text-[var(--text-secondary)] font-mono">
            {pipelineText}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/biblioteca"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            <BookOpen size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{t.nav.biblioteca}</span>
          </Link>
          <Link
            href="/grafo"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            <Network size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{t.dashboard.links.openGraph}</span>
          </Link>
        </div>
      </header>

      {/* Quick Problem Entry Bar */}
      <QuickProblemBar />

      {/* Compact Single-Line Hairline Tabular Metrics Strip */}
      <section
        aria-label={
          isEn ? "Knowledge base metrics" : "Métricas da base de conhecimento"
        }
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[var(--border-subtle)]"
      >
        <div className="px-4 py-3 flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <p className="micro-label truncate">{t.dashboard.metrics.conceitos}</p>
            <p className="mt-1 font-mono text-[20px] font-semibold leading-none tabular-nums text-[var(--text-primary)]">
              {data.totals.concepts}
            </p>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)] shrink-0">
            {data.totals.published} pub.
          </span>
        </div>

        <div className="px-4 py-3 flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <p className="micro-label truncate">{t.dashboard.metrics.categorias}</p>
            <p className="mt-1 font-mono text-[20px] font-semibold leading-none tabular-nums text-[var(--text-primary)]">
              {data.totals.categories}
            </p>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)] shrink-0">
            {data.totals.tags} {t.common.tags}
          </span>
        </div>

        <div className="px-4 py-3 flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <p className="micro-label truncate">{t.dashboard.metrics.relacoes}</p>
            <p className="mt-1 font-mono text-[20px] font-semibold leading-none tabular-nums text-[var(--text-primary)]">
              {data.totals.relations}
            </p>
          </div>
          <Link
            href="/grafo"
            className="font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--accent-tech)] transition-colors shrink-0"
          >
            {isEn ? "graph →" : "grafo →"}
          </Link>
        </div>

        <MasteryMetric concepts={data.allConcepts} />
      </section>

      {/* Main Asymmetric Workbench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Primary Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* 1. Studying Now (estado pessoal, no cliente) */}
          <StudyingNowPanel concepts={data.allConcepts} />

          {/* 3. Recently Added (Tabular Clean List) */}
          <section
            aria-labelledby="dashboard-recent-heading"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <h2
                  id="dashboard-recent-heading"
                  className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
                >
                  {t.dashboard.sections.recent}
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  {data.recentlyAdded.length}
                </span>
              </div>
              <Link
                href="/biblioteca?sort=recent"
                className="inline-flex items-center gap-1 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                <span>{t.nav.biblioteca}</span>
                <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>

            {data.recentlyAdded.length === 0 ? (
              <div className="px-4 py-6 text-[13px] text-[var(--text-muted)]">
                {t.dashboard.empty.recent}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
                      <th className="py-2 pl-4 pr-3 micro-label font-medium">
                        {t.library.columns.concept}
                      </th>
                      <th className="py-2 px-3 micro-label font-medium hidden sm:table-cell">
                        {t.library.columns.category}
                      </th>
                      <th className="py-2 px-3 micro-label font-medium">
                        {t.library.columns.complexity}
                      </th>
                      <th className="py-2 pl-3 pr-4 micro-label font-medium text-right">
                        {isEn ? "Status" : "Editorial"}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {data.recentlyAdded.map((concept) => (
                      <tr
                        key={concept.id}
                        className="group hover:bg-[var(--bg-surface-2)] transition-colors duration-150"
                      >
                        <td className="py-2.5 pl-4 pr-3 min-w-[200px]">
                          <Link
                            href={`/conceitos/${concept.slug}`}
                            className="block"
                          >
                            <div className="flex items-center gap-2">
                              <CategoryDot
                                color={concept.categoryAccentColor}
                                className="sm:hidden"
                              />
                              <span className="text-[13px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
                                {concept.name}
                              </span>
                              {concept.acronym ? (
                                <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                                  {concept.acronym}
                                </span>
                              ) : null}
                            </div>
                            {!isEn && concept.ptName ? (
                              <span className="block text-[11.5px] text-[var(--text-muted)] truncate max-w-[300px]">
                                {concept.ptName}
                              </span>
                            ) : null}
                          </Link>
                        </td>
                        <td className="py-2.5 px-3 hidden sm:table-cell whitespace-nowrap">
                          <Link
                            href={`/biblioteca?category=${concept.categorySlug}`}
                            className="hover:text-[var(--text-primary)] transition-colors"
                          >
                            <CategoryDot
                              color={concept.categoryAccentColor}
                              label={concept.categoryName}
                            />
                          </Link>
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <ComplexityMeter
                            complexity={concept.complexity}
                            locale={locale}
                          />
                        </td>
                        <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                          <EditorialStatusBadge
                            status={concept.editorialStatus}
                            locale={locale}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 5. Suggested Next Study (estado pessoal, no cliente) */}
          <SuggestionsPanel concepts={data.allConcepts} />
        </div>

        {/* Right Secondary Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6 min-w-0">
          {/* 2. Favorites (Interactive) */}
          <FavoritesPanel concepts={data.allConcepts} />

          {/* 4. Recently Viewed (estado pessoal, no cliente) */}
          <RecentlyViewedPanel concepts={data.allConcepts} />

          {/* 6. Compact Categories Index */}
          <section
            aria-labelledby="dashboard-categories-heading"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
              <h2
                id="dashboard-categories-heading"
                className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
              >
                {t.dashboard.sections.categories}
              </h2>
              <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                {data.categoryCounts.length} {isEn ? "domains" : "domínios"}
              </span>
            </div>

            <ul className="divide-y divide-[var(--border-subtle)]">
              {data.categoryCounts.map((category) => (
                <li key={category.id}>
                  <Link
                    href={`/biblioteca?category=${encodeURIComponent(category.slug)}`}
                    className="group flex items-center justify-between gap-3 px-4 py-2 hover:bg-[var(--bg-surface-2)] transition-colors duration-150"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span
                        className="h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: category.accentColor }}
                        aria-hidden="true"
                      />
                      <span className="text-[12.5px] text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors truncate">
                        {category.name}
                      </span>
                    </span>
                    <span className="font-mono text-[11.5px] tabular-nums text-[var(--text-muted)] group-hover:text-[var(--text-secondary)] shrink-0">
                      {category.conceptCount}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
