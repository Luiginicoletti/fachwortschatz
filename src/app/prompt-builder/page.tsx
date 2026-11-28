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
import {
  getDictionary,
  localizeCategoryName,
  localizeRecipe,
} from "@/i18n";
import { CONCEPTS_EN } from "@/i18n/content-en";
import { getServerLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = getDictionary(locale);

  return {
    title: t.promptBuilder.title,
    description: t.promptBuilder.subtitle,
    openGraph: {
      title: `${t.promptBuilder.title} — Fachwortschatz`,
      description: t.promptBuilder.subtitle,
    },
  };
}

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
  const [params, locale] = await Promise.all([searchParams, getServerLocale()]);
  const initialRecipeSlug = readSingleParam(params.recipe);
  const initialGoal = readSingleParam(params.goal);

  const [recipeRows, categoryRows, conceptRows] = await Promise.all([
    db.select().from(promptRecipes).orderBy(desc(promptRecipes.createdAt)),
    db
      .select({
        id: categories.id,
        slug: categories.slug,
        name: categories.name,
        englishName: categories.englishName,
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
        categoryEnglishName: categories.englishName,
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

  const recipes: PromptRecipe[] = recipeRows.map((row) =>
    localizeRecipe(
      {
        id: row.id,
        slug: row.slug,
        title: row.title,
        goal: row.goal,
        targetStack: row.targetStack,
        conceptSlugs: row.conceptSlugs ?? [],
        extraConstraints: row.extraConstraints,
        createdAt: row.createdAt.toISOString(),
      },
      locale,
    ),
  );

  const categoryOptions: PromptBuilderCategoryOption[] = categoryRows.map(
    (row) => ({
      id: row.id,
      slug: row.slug,
      name: localizeCategoryName(row.slug, row.name, row.englishName, locale),
      accentColor: row.accentColor,
    }),
  );

  const catalog: PromptBuilderCatalogItem[] = conceptRows.map((row) => {
    const enOverlay = locale === "en" ? CONCEPTS_EN[row.slug] : undefined;
    const summary =
      enOverlay?.summary && enOverlay.summary.trim().length > 0
        ? enOverlay.summary
        : row.summary;
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      ptName: row.ptName,
      acronym: row.acronym,
      categoryId: row.categoryId,
      categorySlug: row.categorySlug,
      categoryName: localizeCategoryName(
        row.categorySlug,
        row.categoryName,
        row.categoryEnglishName,
        locale,
      ),
      categoryAccentColor: row.categoryAccentColor,
      conceptType: row.conceptType,
      complexity: row.complexity,
      editorialStatus: row.editorialStatus,
      summary,
      technologies: row.technologies ?? [],
      aiKeywords: row.aiKeywords ?? [],
    };
  });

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
