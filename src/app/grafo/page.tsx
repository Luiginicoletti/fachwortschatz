import type { Metadata } from "next";
import Link from "next/link";
import { X } from "lucide-react";
import { KnowledgeGraphCanvas } from "@/components/graph";
import { CategoryDot } from "@/components/ui/badge";
import { getGraphData } from "@/db/repositories/relations.repo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Knowledge Graph",
  description:
    "Explore visualmente as conexões técnicas, pré-requisitos, técnicas complementares e alternativas no Knowledge Graph interativo da base Fachwortschatz.",
  openGraph: {
    type: "website",
    locale: "pt_BR",
    siteName: "Fachwortschatz",
    title: "Knowledge Graph — Fachwortschatz",
    description:
      "Mapa interativo de relações técnicas, dependências e sinergias entre conceitos de engenharia e computação gráfica.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Knowledge Graph — Fachwortschatz",
    description:
      "Explore pré-requisitos, técnicas complementares e alternativas no Knowledge Graph da Fachwortschatz.",
  },
};

interface GraphPageProps {
  searchParams: Promise<{
    focus?: string | string[];
    category?: string | string[];
  }>;
}

function readSingleParam(value: string | string[] | undefined): string | undefined {
  if (Array.isArray(value)) return value[0]?.trim() || undefined;
  return value?.trim() || undefined;
}

export default async function GraphPage({ searchParams }: GraphPageProps) {
  const params = await searchParams;
  const focusSlug = readSingleParam(params.focus);
  const categorySlug = readSingleParam(params.category);

  const graphData = await getGraphData(
    categorySlug
      ? {
          category: categorySlug,
          ...(focusSlug ? { focusSlug } : {}),
        }
      : {},
  );

  const activeCategory = categorySlug
    ? graphData.categories.find(
        (cat) => cat.slug === categorySlug || cat.id === categorySlug,
      ) ?? null
    : null;

  return (
    <section
      aria-label="Knowledge Graph interativo"
      className="flex flex-col h-[calc(100vh-52px)] w-full overflow-hidden bg-[var(--bg-canvas)]"
    >
      <h1 className="sr-only">Grafo de Conhecimento — Fachwortschatz</h1>
      {activeCategory ? (
        <div className="flex items-center justify-between gap-3 px-4 py-1.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-1)] shrink-0">
          <div className="flex items-center gap-2 min-w-0 text-[12px]">
            <span className="micro-label">Escopo filtrado</span>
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
              ({graphData.nodes.length} nós)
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
            <span>Ver grafo completo</span>
          </Link>
        </div>
      ) : null}

      <div className="flex-1 min-h-0 w-full">
        <KnowledgeGraphCanvas data={graphData} focusSlug={focusSlug} />
      </div>
    </section>
  );
}
