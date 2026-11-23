import type { Metadata } from "next";
import { asc, desc, eq } from "drizzle-orm";
import { PromptBuilderWorkbench } from "@/components/prompt-builder/prompt-builder-workbench";
import type {
  PromptBuilderCatalogItem,
  PromptBuilderCategoryOption,
} from "@/components/prompt-builder/types";
import { db } from "@/db";
import { categories, concepts, promptRecipes } from "@/db/schema";
import type { PromptRecipe } from "@/domain/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Prompt Builder",
  description:
    "Construtor estruturado de instruções técnicas para IA baseado no grafo de conhecimento do Fachwortschatz, com detecção de pré-requisitos e receitas curadas.",
  openGraph: {
    title: "Prompt Builder — Fachwortschatz",
    description:
      "Combine conceitos verificados, detecte pré-requisitos no grafo e gere instruções precisas em Markdown para IAs de engenharia.",
  },
};

interface PromptBuilderPageProps {
  searchParams: Promise<{
    recipe?: string | string[];
    goal?: string | string[];
  }>;
}

function readSingleParam(
  value: string | string[] | undefined,
): string | undefined {
  if (Array.isArray(value)) return value[0]?.trim() || undefined;
  return value?.trim() || undefined;
}

export default async function PromptBuilderPage({
  searchParams,
}: PromptBuilderPageProps) {
  const params = await searchParams;
  const initialRecipeSlug = readSingleParam(params.recipe);
  const initialGoal = readSingleParam(params.goal);

  const [recipeRows, categoryRows, conceptRows] = await Promise.all([
    db.select().from(promptRecipes).orderBy(desc(promptRecipes.createdAt)),
    db
      .select({
        id: categories.id,
        slug: categories.slug,
        name: categories.name,
        accentColor: categories.accentColor,
      })
      .from(categories)
      .orderBy(asc(categories.sortOrder), asc(categories.name)),
    db
      .select({
        id: concepts.id,
        slug: concepts.slug,
        name: concepts.name,
        ptName: concepts.ptName,
        acronym: concepts.acronym,
        categoryId: concepts.categoryId,
        categorySlug: categories.slug,
        categoryName: categories.name,
        categoryAccentColor: categories.accentColor,
        conceptType: concepts.conceptType,
        complexity: concepts.complexity,
        editorialStatus: concepts.editorialStatus,
        summary: concepts.summary,
        technologies: concepts.technologies,
        aiKeywords: concepts.aiKeywords,
      })
      .from(concepts)
      .innerJoin(categories, eq(categories.id, concepts.categoryId))
      .orderBy(asc(categories.sortOrder), asc(concepts.name)),
  ]);

  const recipes: PromptRecipe[] = recipeRows.map((row) => ({
    id: row.id,
    slug: row.slug,
    title: row.title,
    goal: row.goal,
    targetStack: row.targetStack,
    conceptSlugs: row.conceptSlugs ?? [],
    extraConstraints: row.extraConstraints,
    createdAt: row.createdAt.toISOString(),
  }));

  const categoryOptions: PromptBuilderCategoryOption[] = categoryRows;
  const catalog: PromptBuilderCatalogItem[] = conceptRows.map((row) => ({
    ...row,
    technologies: row.technologies ?? [],
    aiKeywords: row.aiKeywords ?? [],
  }));

  return (
    <PromptBuilderWorkbench
      key={`${initialRecipeSlug ?? ""}|${initialGoal ?? ""}`}
      recipes={recipes}
      catalog={catalog}
      categories={categoryOptions}
      initialRecipeSlug={initialRecipeSlug}
      initialGoal={initialGoal}
    />
  );
}
