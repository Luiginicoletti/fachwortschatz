import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  Network,
} from "lucide-react";
import {
  CategoryDot,
  ComplexityMeter,
  EditorialStatusBadge,
  MasteryBadge,
} from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { FavoritesPanel } from "@/components/dashboard/favorites-panel";
import { PromptTrayAction } from "@/components/dashboard/prompt-tray-action";
import { QuickProblemBar } from "@/components/dashboard/quick-problem-bar";
import { getDashboardData } from "@/db/repositories/dashboard.repo";
import { MASTERY_STATUS_META } from "@/domain/enums";

export const dynamic = "force-dynamic";

function resolveBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

function formatShortDate(dateValue: Date | string | null): string {
  if (!dateValue) return "—";
  const date = typeof dateValue === "string" ? new Date(dateValue) : dateValue;
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  const baseUrl = resolveBaseUrl();

  const masteryRate =
    data.totals.concepts > 0
      ? Math.round((data.totals.mastered / data.totals.concepts) * 100)
      : 0;

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Fachwortschatz",
    url: baseUrl,
    description:
      "Base de conhecimento técnico interconectada: Problema → Conceito → Técnica → Implementação → Instrução para IA.",
    inLanguage: "pt-BR",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/explorar?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <div className="space-y-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />

      {/* Compact Technical Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="micro-label mb-1">Base de Conhecimento Técnico</p>
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
            Visão Geral
          </h1>
          <p className="mt-1 text-[13px] leading-[1.5] text-[var(--text-secondary)] font-mono">
            Problema → Conceito → Técnica → Implementação → Instrução para IA
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/biblioteca"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            <BookOpen size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Biblioteca</span>
          </Link>
          <Link
            href="/grafo"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            <Network size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>Abrir Grafo</span>
          </Link>
        </div>
      </header>

      {/* Quick Problem Entry Bar */}
      <QuickProblemBar />

      {/* Compact Single-Line Hairline Tabular Metrics Strip */}
      <section
        aria-label="Métricas da base de conhecimento"
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-[var(--border-subtle)]"
      >
        <div className="px-4 py-3 flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <p className="micro-label truncate">Conceitos cadastrados</p>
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
            <p className="micro-label truncate">Categorias</p>
            <p className="mt-1 font-mono text-[20px] font-semibold leading-none tabular-nums text-[var(--text-primary)]">
              {data.totals.categories}
            </p>
          </div>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)] shrink-0">
            {data.totals.tags} tags
          </span>
        </div>

        <div className="px-4 py-3 flex items-baseline justify-between gap-3">
          <div className="min-w-0">
            <p className="micro-label truncate">Relações no grafo</p>
            <p className="mt-1 font-mono text-[20px] font-semibold leading-none tabular-nums text-[var(--text-primary)]">
              {data.totals.relations}
            </p>
          </div>
          <Link
            href="/grafo"
            className="font-mono text-[11px] text-[var(--text-muted)] hover:text-[var(--accent-tech)] transition-colors shrink-0"
          >
            grafo →
          </Link>
        </div>

        <div className="px-4 py-3">
          <div className="flex items-baseline justify-between gap-2">
            <p className="micro-label truncate">Dominados / Implementados</p>
            <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)] shrink-0">
              {masteryRate}%
            </span>
          </div>
          <div className="mt-1 flex items-center justify-between gap-3">
            <p className="font-mono text-[20px] font-semibold leading-none tabular-nums text-[var(--text-primary)]">
              {data.totals.mastered}
              <span className="text-[12px] font-normal text-[var(--text-muted)]">
                /{data.totals.concepts}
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
      </section>

      {/* Main Asymmetric Workbench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Primary Column (8 cols) */}
        <div className="lg:col-span-8 space-y-6 min-w-0">
          {/* 1. Estudando agora */}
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
                  Estudando agora
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  {data.studyingNow.length}
                </span>
              </div>
              <Link
                href="/biblioteca?mastery=estudando"
                className="inline-flex items-center gap-1 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                <span>Filtrar fila</span>
                <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>

            {data.studyingNow.length === 0 ? (
              <div className="px-4 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[13px] text-[var(--text-muted)]">
                <span>
                  Nenhum conceito marcado com status &ldquo;Estudando&rdquo; no
                  momento.
                </span>
                <Link
                  href="/biblioteca"
                  className="inline-flex items-center gap-1 text-[12.5px] text-[var(--accent-tech)] hover:underline shrink-0"
                >
                  <span>Escolher na Biblioteca</span>
                  <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)]">
                {data.studyingNow.map((concept) => {
                  const masteryStep =
                    MASTERY_STATUS_META[concept.masteryStatus].order + 1;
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
                            {concept.ptName} · {concept.categoryName}
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4 pl-3.5 sm:pl-0 shrink-0">
                          <ComplexityMeter
                            complexity={concept.complexity}
                            showLabel={false}
                          />

                          {/* Mastery 5-step indicator */}
                          <div
                            className="flex items-center gap-2"
                            title={`Domínio: ${MASTERY_STATUS_META[concept.masteryStatus].label} (${masteryStep}/5)`}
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
                                        ? MASTERY_STATUS_META[
                                            concept.masteryStatus
                                          ].color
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

          {/* 3. Adicionados recentemente (Tabular Clean List) */}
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
                  Adicionados recentemente
                </h2>
                <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  {data.recentlyAdded.length}
                </span>
              </div>
              <Link
                href="/biblioteca?sort=recent"
                className="inline-flex items-center gap-1 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              >
                <span>Biblioteca</span>
                <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>

            {data.recentlyAdded.length === 0 ? (
              <div className="px-4 py-6 text-[13px] text-[var(--text-muted)]">
                Nenhum conceito cadastrado na base.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
                      <th className="py-2 pl-4 pr-3 micro-label font-medium">
                        Conceito
                      </th>
                      <th className="py-2 px-3 micro-label font-medium hidden sm:table-cell">
                        Categoria
                      </th>
                      <th className="py-2 px-3 micro-label font-medium">
                        Complexidade
                      </th>
                      <th className="py-2 pl-3 pr-4 micro-label font-medium text-right">
                        Editorial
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
                            {concept.ptName ? (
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
                          <ComplexityMeter complexity={concept.complexity} />
                        </td>
                        <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                          <EditorialStatusBadge
                            status={concept.editorialStatus}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* 5. Sugestões de novos conhecimentos */}
          <section
            aria-labelledby="dashboard-suggestions-heading"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
              <div className="min-w-0">
                <h2
                  id="dashboard-suggestions-heading"
                  className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
                >
                  Sugestões de novos conhecimentos
                </h2>
                <p className="text-[12px] text-[var(--text-muted)] mt-0.5">
                  Conceitos ainda não estudados selecionados por diversidade de
                  domínio
                </p>
              </div>
              <Link
                href="/biblioteca?mastery=nao_estudado"
                className="inline-flex items-center gap-1 text-[12px] text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors shrink-0"
              >
                <span>Ver fila</span>
                <ArrowUpRight size={13} strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>

            {data.suggestions.length === 0 ? (
              <div className="px-4 py-6 text-[13px] text-[var(--text-muted)]">
                Todos os conceitos cadastrados já estão em andamento ou
                dominados.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 border-collapse">
                {data.suggestions.map((concept, idx) => (
                  <article
                    key={concept.id}
                    className={[
                      "p-4 flex flex-col justify-between gap-3 hover:bg-[var(--bg-surface-2)] transition-colors duration-150",
                      idx >= 2
                        ? "sm:border-t sm:border-[var(--border-subtle)]"
                        : "",
                      idx % 2 === 1
                        ? "sm:border-l sm:border-[var(--border-subtle)]"
                        : "",
                    ].join(" ")}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <CategoryDot
                          color={concept.categoryAccentColor}
                          label={concept.categoryName}
                        />
                        <ComplexityMeter
                          complexity={concept.complexity}
                          showLabel={false}
                        />
                      </div>

                      <Link
                        href={`/conceitos/${concept.slug}`}
                        className="group block"
                      >
                        <h3 className="text-[14px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors leading-[1.35]">
                          {concept.name}
                          {concept.acronym ? (
                            <span className="ml-1.5 font-mono text-[11px] font-normal text-[var(--text-muted)]">
                              {concept.acronym}
                            </span>
                          ) : null}
                        </h3>
                        {concept.ptName ? (
                          <p className="text-[12px] text-[var(--text-muted)] truncate">
                            {concept.ptName}
                          </p>
                        ) : null}
                      </Link>

                      <p className="text-[12.5px] leading-[1.5] text-[var(--text-secondary)] line-clamp-2">
                        {concept.summary}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <MasteryBadge status={concept.masteryStatus} />
                      <PromptTrayAction
                        slug={concept.slug}
                        name={concept.name}
                        categoryName={concept.categoryName}
                        accentColor={concept.categoryAccentColor}
                        compact
                      />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Secondary Column (4 cols) */}
        <div className="lg:col-span-4 space-y-6 min-w-0">
          {/* 2. Favoritos (Interactive) */}
          <FavoritesPanel initialFavorites={data.favorites} />

          {/* 4. Histórico visualizado recentemente */}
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
                  Visualizados recentemente
                </h2>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                {data.recentlyViewed.length}
              </span>
            </div>

            {data.recentlyViewed.length === 0 ? (
              <div className="px-4 py-5 space-y-3">
                <p className="text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                  Seu histórico de leitura ainda está vazio. Comece por um
                  problema prático ou navegue pelo catálogo.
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
                    <span>Explorar</span>
                  </Link>
                  <Link
                    href="/biblioteca"
                    className={buttonVariants({
                      variant: "ghost",
                      size: "sm",
                    })}
                  >
                    <span>Biblioteca</span>
                  </Link>
                </div>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border-subtle)]">
                {data.recentlyViewed.map((concept) => (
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
                        <div>{formatShortDate(concept.lastViewedAt)}</div>
                        <div>{concept.viewCount}×</div>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* 6. Índice compacto de Categorias (14 categorias) */}
          <section
            aria-labelledby="dashboard-categories-heading"
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
              <h2
                id="dashboard-categories-heading"
                className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
              >
                Índice de Categorias
              </h2>
              <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                {data.categoryCounts.length} domínios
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
