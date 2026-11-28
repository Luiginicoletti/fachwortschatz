import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ManageWorkbench,
  type ManageTabKey,
} from "@/components/manage/manage-workbench";
import { listCategories } from "@/db/repositories/categories.repo";
import { listConcepts } from "@/db/repositories/concepts.repo";
import { listRelations } from "@/db/repositories/relations.repo";
import { listTags } from "@/db/repositories/tags.repo";
import { IS_READ_ONLY } from "@/domain/read-only";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Gerenciar Conhecimento",
  description:
    "Painel CRUD para criar e editar conceitos técnicos, categorias, relações do grafo, tags e importar/exportar a base em JSON ou CSV.",
  openGraph: {
    title: "Gerenciar Conhecimento — Fachwortschatz",
    description:
      "Gerencie conceitos, taxonomia, relações do grafo de conhecimento e importação/exportação validada em JSON e CSV.",
  },
};

const VALID_TABS = new Set<ManageTabKey>([
  "conceitos",
  "categorias",
  "relacoes",
  "tags",
  "io",
]);

interface GerenciarPageProps {
  searchParams: Promise<{ tab?: string }>;
}

export default async function GerenciarPage({
  searchParams,
}: GerenciarPageProps) {
  if (IS_READ_ONLY) notFound();

  const params = await searchParams;
  const rawTab = params.tab?.toLowerCase() as ManageTabKey | undefined;
  const initialTab: ManageTabKey =
    rawTab && VALID_TABS.has(rawTab) ? rawTab : "conceitos";

  const [conceptsResult, categories, relations, tags] = await Promise.all([
    listConcepts({ limit: 500, sort: "alpha" }),
    listCategories(),
    listRelations(),
    listTags(),
  ]);

  return (
    <ManageWorkbench
      initialConcepts={conceptsResult.items}
      initialCategories={categories}
      initialRelations={relations}
      initialTags={tags}
      initialTab={initialTab}
    />
  );
}
