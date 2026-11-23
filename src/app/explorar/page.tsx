import type { Metadata } from "next";
import { ProblemExplorer } from "@/components/explorer/problem-explorer";
import { localSemanticSearchProvider } from "@/services/search/local-semantic";
import type { SearchResponse } from "@/services/search/provider";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "O que você quer construir?",
  description:
    "Descoberta técnica orientada a problemas: descreva o desafio em linguagem natural e mapeie conceitos, técnicas, pré-requisitos do grafo e instruções estruturadas para IA.",
};

interface ExplorarPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0]?.trim() ?? "";
  return value?.trim() ?? "";
}

export default async function ExplorarPage({
  searchParams,
}: ExplorarPageProps) {
  const params = await searchParams;
  const initialQuery = firstParam(params.q);

  let initialResponse: SearchResponse | null = null;
  if (initialQuery) {
    initialResponse = await localSemanticSearchProvider.search({
      q: initialQuery,
      mode: "problem",
      limit: 16,
    });
  }

  return (
    <ProblemExplorer
      key={initialQuery}
      initialQuery={initialQuery}
      initialResponse={initialResponse}
    />
  );
}
