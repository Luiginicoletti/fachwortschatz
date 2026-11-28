import type { Metadata } from "next";
import Link from "next/link";
import { X } from "lucide-react";
import { KnowledgeGraphCanvas } from "@/components/graph";
import { CategoryDot } from "@/components/ui/badge";
import { getGraphData } from "@/content/repositories/relations.repo";
import { getDictionary } from "@/i18n";
import { getServerLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = getDictionary(locale);

  const description =
    locale === "en"
      ? "Visually explore technical connections, prerequisites, complementary techniques, and alternatives in the interactive Fachwortschatz Knowledge Graph."
      : "Explore visualmente as conexões técnicas, pré-requisitos, técnicas complementares e alternativas no Knowledge Graph interativo da base Fachwortschatz.";

  return {
    title: t.nav.grafo,
    description,
    openGraph: {
      type: "website",
      locale: locale === "en" ? "en_US" : "pt_BR",
      siteName: "Fachwortschatz",
      title: `${t.nav.grafo} — Fachwortschatz`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      title: `${t.nav.grafo} — Fachwortschatz`,
      description,
    },
  };
}

interface GraphPageProps {
  searchParams: Promise<{
    focus?: string | string[];
    category?: string | string[];
  }>;
}

function readSingleParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0]?.trim() || undefined;
  return value?.trim() || undefined;
}

export default async function GraphPage({ searchParams }: GraphPageProps) {
  const [params, locale] = await Promise.all([searchParams, getServerLocale()]);
  const t = getDictionary(locale);
  const focusSlug = readSingleParam(params.focus);
  const categorySlug = readSingleParam(params.category);

  const graphData = await getGraphData(
    categorySlug
      ? {
          category: categorySlug,
          ...(focusSlug ? { focusSlug } : {}),
        }
      : {},
    locale,
  );

  const activeCategory = categorySlug
    ? graphData.categories.find(
        (cat) => cat.slug === categorySlug || cat.id === categorySlug,
      ) ?? null
    : null;

  return (
    <section
      aria-label={t.graph.srTitle}
      className="flex flex-col h-[calc(100vh-52px)] w-full overflow-hidden bg-[var(--bg-canvas)]"
    >
      <h1 className="sr-only">
        {t.graph.srTitle} — Fachwortschatz
      </h1>
      {activeCategory ? (
        <div className="flex items-center justify-between gap-3 px-4 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-1)] shrink-0">
          <div className="flex items-center gap-2 min-w-0 text-[12px]">
            <span className="micro-label">
              {locale === "en" ? "Filtered scope" : "Escopo filtrado"}
            </span>
            <span aria-hidden="true" className="text-[var(--text-muted)]">
              /
            </span>
            <CategoryDot
              color={activeCategory.accentColor}
              label={activeCategory.name}
              size="sm"
              className="text-[var(--text-primary)] font-medium"
            />
            <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
              ({graphData.nodes.length} {t.graph.nodesLabel})
            </span>
          </div>

          <Link
            href={
              focusSlug
                ? `/grafo?focus=${encodeURIComponent(focusSlug)}`
                : "/grafo"
            }
            className="inline-flex items-center gap-1 h-6 px-2 rounded text-[11.5px] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)] transition-colors shrink-0"
          >
            <X size={12} strokeWidth={1.5} aria-hidden="true" />
            <span>
              {locale === "en" ? "View full graph" : "Ver grafo completo"}
            </span>
          </Link>
        </div>
      ) : null}

      <div className="flex-1 min-h-0 w-full">
        <KnowledgeGraphCanvas data={graphData} focusSlug={focusSlug} />
      </div>
    </section>
  );
}
