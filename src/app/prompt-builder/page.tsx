import type { Metadata } from "next";
import { PromptBuilderWorkbench } from "@/components/prompt-builder/prompt-builder-workbench";
import type {
  PromptBuilderCatalogItem,
  PromptBuilderCategoryOption,
} from "@/components/prompt-builder/types";
import { getCorpus } from "@/content/corpus";
import { listConceptCatalogRows } from "@/content/repositories/concepts.repo";
import { listRecipes } from "@/content/repositories/recipes.repo";
import type { PromptRecipe } from "@/domain/types";
import { getDictionary, localizeCategoryName } from "@/i18n";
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

  const categoryRows = getCorpus().categories;
  const conceptRows = listConceptCatalogRows();
  const recipes: PromptRecipe[] = (await listRecipes(locale)).map((recipe) => ({
    ...recipe,
    createdAt:
      recipe.createdAt instanceof Date
        ? recipe.createdAt.toISOString()
        : recipe.createdAt,
  }));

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
