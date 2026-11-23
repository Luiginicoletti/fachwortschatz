import "dotenv/config";
import { db, pool } from "./index";
import {
  categories,
  conceptReferences,
  conceptRelations,
  concepts,
  conceptTags,
  promptRecipes,
  tags,
} from "./schema";
import {
  SEED_CATEGORIES,
  SEED_CONCEPTS,
  SEED_RECIPES,
  SEED_RELATIONS,
} from "./seed-data/index";

const TAG_PALETTE = [
  "#6BA4FF",
  "#38B97E",
  "#C084FC",
  "#E2A83B",
  "#F07178",
  "#38BDF8",
  "#FB923C",
  "#2DD4BF",
  "#94A3B8",
  "#818CF8",
] as const;

function slugifyTag(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function pickTagColor(slug: string): string {
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return TAG_PALETTE[hash % TAG_PALETTE.length];
}

async function seed(): Promise<void> {
  const startedAt = Date.now();
  console.log("[seed] Starting idempotent seed for Fachwortschatz...");

  // 1. Upsert categories
  const categoryIdBySlug = new Map<string, string>();
  for (const cat of SEED_CATEGORIES) {
    const [row] = await db
      .insert(categories)
      .values({
        slug: cat.slug,
        name: cat.name,
        englishName: cat.englishName,
        description: cat.description,
        accentColor: cat.accentColor,
        icon: cat.icon,
        sortOrder: cat.sortOrder,
      })
      .onConflictDoUpdate({
        target: categories.slug,
        set: {
          name: cat.name,
          englishName: cat.englishName,
          description: cat.description,
          accentColor: cat.accentColor,
          icon: cat.icon,
          sortOrder: cat.sortOrder,
          updatedAt: new Date(),
        },
      })
      .returning({ id: categories.id, slug: categories.slug });

    categoryIdBySlug.set(row.slug, row.id);
  }
  console.log(`[seed] Categories upserted: ${categoryIdBySlug.size}`);

  // 2. Collect and upsert unique tags across all concepts
  const uniqueTags = new Map<string, string>();
  for (const concept of SEED_CONCEPTS) {
    for (const rawTag of concept.tags) {
      const cleaned = rawTag.trim();
      if (!cleaned) continue;
      const slug = slugifyTag(cleaned);
      if (slug && !uniqueTags.has(slug)) {
        uniqueTags.set(slug, cleaned);
      }
    }
  }

  const tagIdBySlug = new Map<string, string>();
  for (const [slug, name] of uniqueTags.entries()) {
    const [row] = await db
      .insert(tags)
      .values({
        slug,
        name,
        color: pickTagColor(slug),
      })
      .onConflictDoUpdate({
        target: tags.slug,
        set: { name },
      })
      .returning({ id: tags.id, slug: tags.slug });

    tagIdBySlug.set(row.slug, row.id);
  }
  console.log(`[seed] Tags upserted: ${tagIdBySlug.size}`);

  // 3. Upsert concepts, tags link, and references
  const conceptIdBySlug = new Map<string, string>();
  let totalTagLinks = 0;
  let totalReferences = 0;

  for (const concept of SEED_CONCEPTS) {
    const categoryId = categoryIdBySlug.get(concept.categorySlug);
    if (!categoryId) {
      throw new Error(
        `[seed] Unknown categorySlug "${concept.categorySlug}" for concept "${concept.slug}".`,
      );
    }

    const [row] = await db
      .insert(concepts)
      .values({
        slug: concept.slug,
        name: concept.name,
        ptName: concept.ptName,
        acronym: concept.acronym ?? null,
        categoryId,
        conceptType: concept.conceptType,
        complexity: concept.complexity,
        editorialStatus: concept.editorialStatus,
        summary: concept.summary,
        technicalExplanation: concept.technicalExplanation,
        howItWorks: concept.howItWorks,
        problemsSolved: concept.problemsSolved,
        whenToUse: concept.whenToUse,
        whenNotToUse: concept.whenNotToUse,
        advantages: concept.advantages,
        limitations: concept.limitations,
        applications: concept.applications,
        technologies: concept.technologies,
        libraries: concept.libraries,
        languages: concept.languages,
        codeExample: concept.codeExample ?? null,
        codeLanguage: concept.codeLanguage ?? null,
        visualDemoKey: concept.visualDemoKey ?? null,
        aiBasicPrompt: concept.aiBasicPrompt,
        aiAdvancedPrompt: concept.aiAdvancedPrompt,
        aiKeywords: concept.aiKeywords,
        aiCaveats: concept.aiCaveats,
        isFavorite: concept.isFavorite ?? false,
        masteryStatus: concept.masteryStatus ?? "nao_estudado",
      })
      .onConflictDoUpdate({
        target: concepts.slug,
        set: {
          name: concept.name,
          ptName: concept.ptName,
          acronym: concept.acronym ?? null,
          categoryId,
          conceptType: concept.conceptType,
          complexity: concept.complexity,
          editorialStatus: concept.editorialStatus,
          summary: concept.summary,
          technicalExplanation: concept.technicalExplanation,
          howItWorks: concept.howItWorks,
          problemsSolved: concept.problemsSolved,
          whenToUse: concept.whenToUse,
          whenNotToUse: concept.whenNotToUse,
          advantages: concept.advantages,
          limitations: concept.limitations,
          applications: concept.applications,
          technologies: concept.technologies,
          libraries: concept.libraries,
          languages: concept.languages,
          codeExample: concept.codeExample ?? null,
          codeLanguage: concept.codeLanguage ?? null,
          visualDemoKey: concept.visualDemoKey ?? null,
          aiBasicPrompt: concept.aiBasicPrompt,
          aiAdvancedPrompt: concept.aiAdvancedPrompt,
          aiKeywords: concept.aiKeywords,
          aiCaveats: concept.aiCaveats,
          updatedAt: new Date(),
        },
      })
      .returning({ id: concepts.id, slug: concepts.slug });

    conceptIdBySlug.set(row.slug, row.id);

    // Concept <-> Tag links
    const seenTagSlugs = new Set<string>();
    for (const rawTag of concept.tags) {
      const slug = slugifyTag(rawTag.trim());
      if (!slug || seenTagSlugs.has(slug)) continue;
      seenTagSlugs.add(slug);

      const tagId = tagIdBySlug.get(slug);
      if (!tagId) continue;

      await db
        .insert(conceptTags)
        .values({ conceptId: row.id, tagId })
        .onConflictDoNothing();
      totalTagLinks += 1;
    }

    // Concept references
    for (const ref of concept.references) {
      await db
        .insert(conceptReferences)
        .values({
          conceptId: row.id,
          title: ref.title,
          url: ref.url,
          kind: ref.kind,
          sourceName: ref.sourceName,
          verified: ref.verified,
        })
        .onConflictDoUpdate({
          target: [conceptReferences.conceptId, conceptReferences.url],
          set: {
            title: ref.title,
            kind: ref.kind,
            sourceName: ref.sourceName,
            verified: ref.verified,
          },
        });
      totalReferences += 1;
    }
  }
  console.log(
    `[seed] Concepts upserted: ${conceptIdBySlug.size} (${totalTagLinks} tag links, ${totalReferences} references)`,
  );

  // 4. Upsert relations
  let relationsUpserted = 0;
  let relationsSkipped = 0;

  for (const rel of SEED_RELATIONS) {
    if (rel.sourceSlug === rel.targetSlug) {
      relationsSkipped += 1;
      continue;
    }

    const sourceConceptId = conceptIdBySlug.get(rel.sourceSlug);
    const targetConceptId = conceptIdBySlug.get(rel.targetSlug);

    if (!sourceConceptId || !targetConceptId) {
      console.warn(
        `[seed] Skipping relation (${rel.sourceSlug} -> ${rel.targetSlug}): missing concept slug.`,
      );
      relationsSkipped += 1;
      continue;
    }

    await db
      .insert(conceptRelations)
      .values({
        sourceConceptId,
        targetConceptId,
        relationType: rel.relationType,
        description: rel.description,
      })
      .onConflictDoUpdate({
        target: [
          conceptRelations.sourceConceptId,
          conceptRelations.targetConceptId,
          conceptRelations.relationType,
        ],
        set: {
          description: rel.description,
        },
      });
    relationsUpserted += 1;
  }
  console.log(
    `[seed] Relations upserted: ${relationsUpserted}${relationsSkipped > 0 ? ` (${relationsSkipped} skipped)` : ""}`,
  );

  // 5. Upsert prompt recipes
  let recipesUpserted = 0;
  for (const recipe of SEED_RECIPES) {
    await db
      .insert(promptRecipes)
      .values({
        slug: recipe.slug,
        title: recipe.title,
        goal: recipe.goal,
        targetStack: recipe.targetStack,
        conceptSlugs: recipe.conceptSlugs,
        extraConstraints: recipe.extraConstraints,
      })
      .onConflictDoUpdate({
        target: promptRecipes.slug,
        set: {
          title: recipe.title,
          goal: recipe.goal,
          targetStack: recipe.targetStack,
          conceptSlugs: recipe.conceptSlugs,
          extraConstraints: recipe.extraConstraints,
        },
      });
    recipesUpserted += 1;
  }
  console.log(`[seed] Prompt recipes upserted: ${recipesUpserted}`);

  const elapsedMs = Date.now() - startedAt;
  console.log(`[seed] Completed successfully in ${elapsedMs}ms.`);
}

seed()
  .catch((error) => {
    console.error("[seed] Failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
