import type { Metadata } from "next";
import { ProblemExplorer } from "@/components/explorer/problem-explorer";
import { getDictionary } from "@/i18n";
import { getServerLocale } from "@/i18n/server";
import { localSemanticSearchProvider } from "@/services/search/local-semantic";
import type { SearchResponse } from "@/services/search/provider";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = getDictionary(locale);

  return {
    title: t.explorer.title,
    description: t.explorer.subtitle,
  };
}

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
  const [params, locale] = await Promise.all([searchParams, getServerLocale()]);
  const initialQuery = firstParam(params.q);

  let initialResponse: SearchResponse | null = null;
  if (initialQuery) {
    initialResponse = await localSemanticSearchProvider.search({
      q: initialQuery,
      mode: "problem",
      limit: 16,
      locale,
    });
  }

  return (
    <ProblemExplorer
      key={`${locale}:${initialQuery}`}
      initialQuery={initialQuery}
      initialResponse={initialResponse}
    />
  );
}
