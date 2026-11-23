import { asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  conceptReferences,
  conceptRelations,
  concepts,
  conceptTags,
  promptRecipes,
  tags,
} from "@/db/schema";
import { pickTagColor, slugifyTagName } from "@/db/repositories/tags.repo";
import {
  createCategorySchema,
  createPromptRecipeSchema,
  importConceptItemSchema,
  importRelationItemSchema,
  type CreateCategoryInput,
  type CreatePromptRecipeInput,
  type ImportConceptItem,
  type ImportRelationItem,
} from "@/domain/schemas";

export interface ExportBundle {
  version: "1.0";
  exportedAt: string;
  categories: Array<{
    slug: string;
    name: string;
    englishName: string;
    description: string;
    accentColor: string;
    icon: string;
    sortOrder: number;
  }>;
  concepts: ImportConceptItem[];
  relations: ImportRelationItem[];
  recipes: CreatePromptRecipeInput[];
}

export interface ImportRowError {
  section: "categories" | "concepts" | "relations" | "recipes" | "payload";
  row: number;
  identifier: string;
  errors: string[];
}

export interface ParsedImportBundle {
  categories: CreateCategoryInput[];
  concepts: ImportConceptItem[];
  relations: ImportRelationItem[];
  recipes: CreatePromptRecipeInput[];
}

export interface ImportValidationReport {
  format: "json" | "csv";
  valid: ParsedImportBundle;
  errors: ImportRowError[];
  summary: {
    totalRows: number;
    validCount: number;
    errorCount: number;
    bySection: {
      categories: { valid: number; invalid: number };
      concepts: { valid: number; invalid: number };
      relations: { valid: number; invalid: number };
      recipes: { valid: number; invalid: number };
    };
  };
}

export interface ImportExecutionResult {
  dryRun: boolean;
  mode: "upsert" | "skip_existing";
  validation: ImportValidationReport["summary"];
  errors: ImportRowError[];
  warnings: string[];
  applied: {
    categories: { created: number; updated: number; skipped: number };
    concepts: { created: number; updated: number; skipped: number };
    relations: { created: number; updated: number; skipped: number };
    recipes: { created: number; updated: number; skipped: number };
  };
}

// ---------------------------------------------------------------------------
// Export JSON & CSV
// ---------------------------------------------------------------------------

async function buildExportBundle(): Promise<ExportBundle> {
  const [catRows, conceptRows, tagLinks, refRows, relRows, recipeRows] =
    await Promise.all([
      db
        .select()
        .from(categories)
        .orderBy(asc(categories.sortOrder), asc(categories.name)),
      db.select().from(concepts).orderBy(asc(concepts.name)),
      db
        .select({
          conceptId: conceptTags.conceptId,
          tagName: tags.name,
          tagSlug: tags.slug,
        })
        .from(conceptTags)
        .innerJoin(tags, eq(tags.id, conceptTags.tagId))
        .orderBy(asc(tags.name)),
      db.select().from(conceptReferences).orderBy(asc(conceptReferences.title)),
      db.select().from(conceptRelations),
      db.select().from(promptRecipes).orderBy(asc(promptRecipes.title)),
    ]);

  const catSlugById = new Map(catRows.map((c) => [c.id, c.slug]));
  const conceptSlugById = new Map(conceptRows.map((c) => [c.id, c.slug]));

  const tagsByConcept = new Map<string, string[]>();
  for (const link of tagLinks) {
    const list = tagsByConcept.get(link.conceptId) ?? [];
    list.push(link.tagName);
    tagsByConcept.set(link.conceptId, list);
  }

  const refsByConcept = new Map<
    string,
    Array<{
      title: string;
      url: string;
      kind: (typeof refRows)[number]["kind"];
      sourceName: string;
      verified: boolean;
    }>
  >();
  for (const ref of refRows) {
    const list = refsByConcept.get(ref.conceptId) ?? [];
    list.push({
      title: ref.title,
      url: ref.url,
      kind: ref.kind,
      sourceName: ref.sourceName,
      verified: ref.verified,
    });
    refsByConcept.set(ref.conceptId, list);
  }

  const exportedConcepts: ImportConceptItem[] = conceptRows
    .map((c) => {
      const categorySlug = catSlugById.get(c.categoryId);
      if (!categorySlug) return null;
      return {
        slug: c.slug,
        name: c.name,
        ptName: c.ptName,
        acronym: c.acronym,
        categorySlug,
        conceptType: c.conceptType,
        complexity: c.complexity,
        editorialStatus: c.editorialStatus,
        summary: c.summary,
        technicalExplanation: c.technicalExplanation,
        howItWorks: c.howItWorks,
        problemsSolved: c.problemsSolved ?? [],
        whenToUse: c.whenToUse ?? [],
        whenNotToUse: c.whenNotToUse ?? [],
        advantages: c.advantages ?? [],
        limitations: c.limitations ?? [],
        applications: c.applications ?? [],
        technologies: c.technologies ?? [],
        libraries: c.libraries ?? [],
        languages: c.languages ?? [],
        codeExample: c.codeExample,
        codeLanguage: c.codeLanguage,
        visualDemoKey: c.visualDemoKey,
        aiBasicPrompt: c.aiBasicPrompt,
        aiAdvancedPrompt: c.aiAdvancedPrompt,
        aiKeywords: c.aiKeywords ?? [],
        aiCaveats: c.aiCaveats ?? [],
        isFavorite: c.isFavorite,
        masteryStatus: c.masteryStatus,
        tags: tagsByConcept.get(c.id) ?? [],
        references: refsByConcept.get(c.id) ?? [],
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const exportedRelations: ImportRelationItem[] = relRows
    .map((r) => {
      const sourceSlug = conceptSlugById.get(r.sourceConceptId);
      const targetSlug = conceptSlugById.get(r.targetConceptId);
      if (!sourceSlug || !targetSlug) return null;
      return {
        sourceSlug,
        targetSlug,
        relationType: r.relationType,
        description: r.description,
      };
    })
    .filter((item): item is ImportRelationItem => item !== null);

  return {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    categories: catRows.map((cat) => ({
      slug: cat.slug,
      name: cat.name,
      englishName: cat.englishName,
      description: cat.description,
      accentColor: cat.accentColor,
      icon: cat.icon,
      sortOrder: cat.sortOrder,
    })),
    concepts: exportedConcepts,
    relations: exportedRelations,
    recipes: recipeRows.map((recipe) => ({
      slug: recipe.slug,
      title: recipe.title,
      goal: recipe.goal,
      targetStack: recipe.targetStack,
      conceptSlugs: recipe.conceptSlugs ?? [],
      extraConstraints: recipe.extraConstraints,
    })),
  };
}

export async function exportJSON(): Promise<{
  bundle: ExportBundle;
  serialized: string;
}> {
  const bundle = await buildExportBundle();
  return {
    bundle,
    serialized: JSON.stringify(bundle, null, 2),
  };
}

const CSV_COLUMNS = [
  "slug",
  "name",
  "ptName",
  "acronym",
  "categorySlug",
  "conceptType",
  "complexity",
  "editorialStatus",
  "summary",
  "technicalExplanation",
  "howItWorks",
  "problemsSolved",
  "whenToUse",
  "whenNotToUse",
  "advantages",
  "limitations",
  "applications",
  "technologies",
  "languages",
  "aiBasicPrompt",
  "aiAdvancedPrompt",
  "aiKeywords",
  "aiCaveats",
  "tags",
  "masteryStatus",
  "isFavorite",
  "visualDemoKey",
  "codeLanguage",
  "codeExample",
] as const;

function escapeCsvCell(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export async function exportCSV(): Promise<string> {
  const bundle = await buildExportBundle();
  const headerLine = CSV_COLUMNS.join(",");

  const dataLines = bundle.concepts.map((c) => {
    const values: string[] = [
      c.slug,
      c.name,
      c.ptName,
      c.acronym ?? "",
      c.categorySlug,
      c.conceptType,
      c.complexity,
      c.editorialStatus,
      c.summary,
      c.technicalExplanation,
      c.howItWorks,
      c.problemsSolved.join(" | "),
      c.whenToUse.join(" | "),
      c.whenNotToUse.join(" | "),
      c.advantages.join(" | "),
      c.limitations.join(" | "),
      c.applications.join(" | "),
      c.technologies.join(" | "),
      c.languages.join(" | "),
      c.aiBasicPrompt,
      c.aiAdvancedPrompt,
      c.aiKeywords.join(" | "),
      c.aiCaveats.join(" | "),
      c.tags.join(" | "),
      c.masteryStatus ?? "nao_estudado",
      String(Boolean(c.isFavorite)),
      c.visualDemoKey ?? "",
      c.codeLanguage ?? "",
      c.codeExample ?? "",
    ];
    return values.map(escapeCsvCell).join(",");
  });

  return [headerLine, ...dataLines].join("\n");
}

// ---------------------------------------------------------------------------
// Parse & Validate JSON
// ---------------------------------------------------------------------------

function formatZodIssues(
  issues: Array<{ path: ReadonlyArray<PropertyKey>; message: string }>,
): string[] {
  return issues.map((issue) => {
    const path = issue.path.map(String).join(".");
    return path ? `${path}: ${issue.message}` : issue.message;
  });
}

export function parseAndValidateJSON(raw: string): ImportValidationReport {
  const valid: ParsedImportBundle = {
    categories: [],
    concepts: [],
    relations: [],
    recipes: [],
  };
  const errors: ImportRowError[] = [];

  const bySection = {
    categories: { valid: 0, invalid: 0 },
    concepts: { valid: 0, invalid: 0 },
    relations: { valid: 0, invalid: 0 },
    recipes: { valid: 0, invalid: 0 },
  };

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "JSON malformado ou inválido.";
    errors.push({
      section: "payload",
      row: 1,
      identifier: "root",
      errors: [`Erro de sintaxe JSON: ${message}`],
    });
    return {
      format: "json",
      valid,
      errors,
      summary: {
        totalRows: 0,
        validCount: 0,
        errorCount: 1,
        bySection,
      },
    };
  }

  // Support either full bundle object or direct array of concepts
  let rawCategories: unknown[] = [];
  let rawConcepts: unknown[] = [];
  let rawRelations: unknown[] = [];
  let rawRecipes: unknown[] = [];

  if (Array.isArray(parsed)) {
    rawConcepts = parsed;
  } else if (parsed && typeof parsed === "object") {
    const obj = parsed as Record<string, unknown>;
    if (Array.isArray(obj.categories)) rawCategories = obj.categories;
    if (Array.isArray(obj.concepts)) rawConcepts = obj.concepts;
    if (Array.isArray(obj.relations)) rawRelations = obj.relations;
    if (Array.isArray(obj.recipes)) rawRecipes = obj.recipes;

    if (
      !Array.isArray(obj.categories) &&
      !Array.isArray(obj.concepts) &&
      !Array.isArray(obj.relations) &&
      !Array.isArray(obj.recipes)
    ) {
      errors.push({
        section: "payload",
        row: 1,
        identifier: "root",
        errors: [
          "O JSON deve ser um array de conceitos ou um objeto contendo ao menos uma chave entre: categories, concepts, relations, recipes.",
        ],
      });
    }
  } else {
    errors.push({
      section: "payload",
      row: 1,
      identifier: "root",
      errors: ["Raiz JSON deve ser um objeto ou array."],
    });
  }

  rawCategories.forEach((item, index) => {
    const res = createCategorySchema.safeParse(item);
    const identifier =
      item && typeof item === "object" && "slug" in item
        ? String((item as Record<string, unknown>).slug)
        : `category[${index}]`;
    if (res.success) {
      valid.categories.push(res.data);
      bySection.categories.valid += 1;
    } else {
      bySection.categories.invalid += 1;
      errors.push({
        section: "categories",
        row: index + 1,
        identifier,
        errors: formatZodIssues(res.error.issues),
      });
    }
  });

  rawConcepts.forEach((item, index) => {
    const res = importConceptItemSchema.safeParse(item);
    const identifier =
      item && typeof item === "object" && "slug" in item
        ? String((item as Record<string, unknown>).slug)
        : `concept[${index}]`;
    if (res.success) {
      valid.concepts.push(res.data);
      bySection.concepts.valid += 1;
    } else {
      bySection.concepts.invalid += 1;
      errors.push({
        section: "concepts",
        row: index + 1,
        identifier,
        errors: formatZodIssues(res.error.issues),
      });
    }
  });

  rawRelations.forEach((item, index) => {
    const res = importRelationItemSchema.safeParse(item);
    const identifier =
      item &&
      typeof item === "object" &&
      "sourceSlug" in item &&
      "targetSlug" in item
        ? `${String((item as Record<string, unknown>).sourceSlug)} -> ${String((item as Record<string, unknown>).targetSlug)}`
        : `relation[${index}]`;
    if (res.success) {
      valid.relations.push(res.data);
      bySection.relations.valid += 1;
    } else {
      bySection.relations.invalid += 1;
      errors.push({
        section: "relations",
        row: index + 1,
        identifier,
        errors: formatZodIssues(res.error.issues),
      });
    }
  });

  rawRecipes.forEach((item, index) => {
    const res = createPromptRecipeSchema.safeParse(item);
    const identifier =
      item && typeof item === "object" && "slug" in item
        ? String((item as Record<string, unknown>).slug)
        : `recipe[${index}]`;
    if (res.success) {
      valid.recipes.push(res.data);
      bySection.recipes.valid += 1;
    } else {
      bySection.recipes.invalid += 1;
      errors.push({
        section: "recipes",
        row: index + 1,
        identifier,
        errors: formatZodIssues(res.error.issues),
      });
    }
  });

  const totalRows =
    rawCategories.length +
    rawConcepts.length +
    rawRelations.length +
    rawRecipes.length;
  const validCount =
    bySection.categories.valid +
    bySection.concepts.valid +
    bySection.relations.valid +
    bySection.recipes.valid;

  return {
    format: "json",
    valid,
    errors,
    summary: {
      totalRows,
      validCount,
      errorCount: errors.length,
      bySection,
    },
  };
}

// ---------------------------------------------------------------------------
// Parse & Validate CSV (RFC 4180 compliant)
// ---------------------------------------------------------------------------

function parseCsvRows(input: string): string[][] {
  const text = input.replace(/^\uFEFF/, ""); // Strip UTF-8 BOM if present
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          currentField += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentField += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentField);
      currentField = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") i += 1;
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else if (ch === "\n") {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += ch;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((cell) => cell.trim().length > 0));
}

function splitListCell(raw: string | undefined): string[] {
  if (!raw || !raw.trim()) return [];
  const separator = raw.includes("|") ? "|" : ";";
  return raw
    .split(separator)
    .map((part) => part.trim())
    .filter(Boolean);
}

function normalizeHeaderKey(header: string): string {
  return header.trim().replace(/[_-\s]+/g, "").toLowerCase();
}

const CSV_HEADER_MAP: Record<string, string> = {
  slug: "slug",
  name: "name",
  ptname: "ptName",
  acronym: "acronym",
  categoryslug: "categorySlug",
  category: "categorySlug",
  concepttype: "conceptType",
  type: "conceptType",
  complexity: "complexity",
  editorialstatus: "editorialStatus",
  status: "editorialStatus",
  summary: "summary",
  technicalexplanation: "technicalExplanation",
  howitworks: "howItWorks",
  problemssolved: "problemsSolved",
  whentouse: "whenToUse",
  whennottouse: "whenNotToUse",
  advantages: "advantages",
  limitations: "limitations",
  applications: "applications",
  technologies: "technologies",
  languages: "languages",
  aibasicprompt: "aiBasicPrompt",
  aiadvancedprompt: "aiAdvancedPrompt",
  aikeywords: "aiKeywords",
  aicaveats: "aiCaveats",
  tags: "tags",
  masterystatus: "masteryStatus",
  mastery: "masteryStatus",
  isfavorite: "isFavorite",
  favorite: "isFavorite",
  visualdemokey: "visualDemoKey",
  codelanguage: "codeLanguage",
  codeexample: "codeExample",
};

export function parseAndValidateCSV(raw: string): ImportValidationReport {
  const valid: ParsedImportBundle = {
    categories: [],
    concepts: [],
    relations: [],
    recipes: [],
  };
  const errors: ImportRowError[] = [];
  const bySection = {
    categories: { valid: 0, invalid: 0 },
    concepts: { valid: 0, invalid: 0 },
    relations: { valid: 0, invalid: 0 },
    recipes: { valid: 0, invalid: 0 },
  };

  const rows = parseCsvRows(raw);
  if (rows.length < 2) {
    errors.push({
      section: "payload",
      row: 1,
      identifier: "csv",
      errors: [
        "O CSV deve conter uma linha de cabeçalho e ao menos uma linha de dados.",
      ],
    });
    return {
      format: "csv",
      valid,
      errors,
      summary: {
        totalRows: 0,
        validCount: 0,
        errorCount: 1,
        bySection,
      },
    };
  }

  const headers = rows[0].map((h) => CSV_HEADER_MAP[normalizeHeaderKey(h)] ?? h.trim());
  const dataRows = rows.slice(1);

  dataRows.forEach((cells, idx) => {
    const rowNumber = idx + 2; // 1-based including header
    const record: Record<string, string> = {};
    headers.forEach((key, colIdx) => {
      if (key) {
        record[key] = (cells[colIdx] ?? "").trim();
      }
    });

    const isFavRaw = (record.isFavorite ?? "").toLowerCase();
    const isFavorite =
      isFavRaw === "true" || isFavRaw === "1" || isFavRaw === "sim"
        ? true
        : isFavRaw === "false" || isFavRaw === "0" || isFavRaw === "nao"
          ? false
          : undefined;

    const candidate = {
      slug: record.slug ?? "",
      name: record.name ?? "",
      ptName: record.ptName ?? "",
      acronym: record.acronym ? record.acronym : null,
      categorySlug: record.categorySlug ?? "",
      conceptType: record.conceptType || "tecnica",
      complexity: record.complexity || "intermediario",
      editorialStatus: record.editorialStatus || "rascunho",
      summary: record.summary ?? "",
      technicalExplanation: record.technicalExplanation ?? "",
      howItWorks: record.howItWorks ?? "",
      problemsSolved: splitListCell(record.problemsSolved),
      whenToUse: splitListCell(record.whenToUse),
      whenNotToUse: splitListCell(record.whenNotToUse),
      advantages: splitListCell(record.advantages),
      limitations: splitListCell(record.limitations),
      applications: splitListCell(record.applications),
      technologies: splitListCell(record.technologies),
      libraries: [],
      languages: splitListCell(record.languages),
      codeExample: record.codeExample ? record.codeExample : null,
      codeLanguage: record.codeLanguage ? record.codeLanguage : null,
      visualDemoKey: record.visualDemoKey ? record.visualDemoKey : null,
      aiBasicPrompt: record.aiBasicPrompt ?? "",
      aiAdvancedPrompt: record.aiAdvancedPrompt ?? "",
      aiKeywords: splitListCell(record.aiKeywords),
      aiCaveats: splitListCell(record.aiCaveats),
      isFavorite,
      masteryStatus: record.masteryStatus || undefined,
      tags: splitListCell(record.tags),
      references: [],
    };

    const res = importConceptItemSchema.safeParse(candidate);
    const identifier = record.slug || record.name || `linha ${rowNumber}`;

    if (res.success) {
      valid.concepts.push(res.data);
      bySection.concepts.valid += 1;
    } else {
      bySection.concepts.invalid += 1;
      errors.push({
        section: "concepts",
        row: rowNumber,
        identifier,
        errors: formatZodIssues(res.error.issues),
      });
    }
  });

  return {
    format: "csv",
    valid,
    errors,
    summary: {
      totalRows: dataRows.length,
      validCount: bySection.concepts.valid,
      errorCount: errors.length,
      bySection,
    },
  };
}

// ---------------------------------------------------------------------------
// Transactional Upsert / Dry-Run Execution
// ---------------------------------------------------------------------------

export async function executeImport(
  report: ImportValidationReport,
  options: { mode?: "upsert" | "skip_existing"; dryRun?: boolean } = {},
): Promise<ImportExecutionResult> {
  const mode = options.mode ?? "upsert";
  const dryRun = options.dryRun ?? false;
  const warnings: string[] = [];
  const runtimeErrors: ImportRowError[] = [...report.errors];

  const applied = {
    categories: { created: 0, updated: 0, skipped: 0 },
    concepts: { created: 0, updated: 0, skipped: 0 },
    relations: { created: 0, updated: 0, skipped: 0 },
    recipes: { created: 0, updated: 0, skipped: 0 },
  };

  const [existingCats, existingConcepts, existingRecipes] = await Promise.all([
    db.select({ id: categories.id, slug: categories.slug }).from(categories),
    db.select({ id: concepts.id, slug: concepts.slug }).from(concepts),
    db.select({ id: promptRecipes.id, slug: promptRecipes.slug }).from(promptRecipes),
  ]);

  const catSlugToId = new Map(existingCats.map((c) => [c.slug, c.id]));
  const conceptSlugToId = new Map(existingConcepts.map((c) => [c.slug, c.id]));
  const existingRecipeSlugs = new Set(existingRecipes.map((r) => r.slug));

  if (dryRun) {
    const virtualCatSlugs = new Set(catSlugToId.keys());
    const virtualConceptSlugs = new Set(conceptSlugToId.keys());

    for (const cat of report.valid.categories) {
      if (catSlugToId.has(cat.slug)) {
        if (mode === "skip_existing") applied.categories.skipped += 1;
        else applied.categories.updated += 1;
      } else {
        applied.categories.created += 1;
        virtualCatSlugs.add(cat.slug);
      }
    }

    report.valid.concepts.forEach((concept, idx) => {
      if (!virtualCatSlugs.has(concept.categorySlug)) {
        runtimeErrors.push({
          section: "concepts",
          row: idx + 1,
          identifier: concept.slug,
          errors: [
            `Categoria "${concept.categorySlug}" não encontrada no banco nem no arquivo de importação.`,
          ],
        });
        applied.concepts.skipped += 1;
        return;
      }

      if (conceptSlugToId.has(concept.slug)) {
        if (mode === "skip_existing") applied.concepts.skipped += 1;
        else applied.concepts.updated += 1;
      } else {
        applied.concepts.created += 1;
        virtualConceptSlugs.add(concept.slug);
      }
    });

    for (const rel of report.valid.relations) {
      if (
        !virtualConceptSlugs.has(rel.sourceSlug) ||
        !virtualConceptSlugs.has(rel.targetSlug)
      ) {
        warnings.push(
          `Relação ${rel.sourceSlug} -> ${rel.targetSlug} ignorada: um ou ambos os slugs não existem.`,
        );
        applied.relations.skipped += 1;
      } else {
        applied.relations.created += 1;
      }
    }

    for (const recipe of report.valid.recipes) {
      if (existingRecipeSlugs.has(recipe.slug)) {
        if (mode === "skip_existing") applied.recipes.skipped += 1;
        else applied.recipes.updated += 1;
      } else {
        applied.recipes.created += 1;
      }
    }

    return {
      dryRun: true,
      mode,
      validation: report.summary,
      errors: runtimeErrors,
      warnings,
      applied,
    };
  }

  await db.transaction(async (tx) => {
    // 1. Categories
    for (const cat of report.valid.categories) {
      const exists = catSlugToId.has(cat.slug);
      if (exists && mode === "skip_existing") {
        applied.categories.skipped += 1;
        continue;
      }

      const [row] = await tx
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

      catSlugToId.set(row.slug, row.id);
      if (exists) applied.categories.updated += 1;
      else applied.categories.created += 1;
    }

    // 2. Collect all tag slugs needed by valid concepts
    const uniqueTagMap = new Map<string, string>();
    for (const concept of report.valid.concepts) {
      for (const rawTag of concept.tags) {
        const cleaned = rawTag.trim();
        if (!cleaned) continue;
        const slug = slugifyTagName(cleaned);
        if (slug && !uniqueTagMap.has(slug)) {
          uniqueTagMap.set(slug, cleaned);
        }
      }
    }

    const tagIdBySlug = new Map<string, string>();
    if (uniqueTagMap.size > 0) {
      const tagSlugs = Array.from(uniqueTagMap.keys());
      const existingTagRows = await tx
        .select()
        .from(tags)
        .where(inArray(tags.slug, tagSlugs));

      for (const t of existingTagRows) {
        tagIdBySlug.set(t.slug, t.id);
      }

      const missingTagSlugs = tagSlugs.filter((s) => !tagIdBySlug.has(s));
      if (missingTagSlugs.length > 0) {
        const insertedTags = await tx
          .insert(tags)
          .values(
            missingTagSlugs.map((slug) => ({
              slug,
              name: uniqueTagMap.get(slug) ?? slug,
              color: pickTagColor(slug),
            })),
          )
          .onConflictDoNothing()
          .returning();

        for (const t of insertedTags) {
          tagIdBySlug.set(t.slug, t.id);
        }
      }
    }

    // 3. Concepts + tag links + references
    for (let idx = 0; idx < report.valid.concepts.length; idx += 1) {
      const concept = report.valid.concepts[idx];
      const categoryId = catSlugToId.get(concept.categorySlug);
      if (!categoryId) {
        runtimeErrors.push({
          section: "concepts",
          row: idx + 1,
          identifier: concept.slug,
          errors: [
            `Categoria "${concept.categorySlug}" não encontrada; conceito ignorado.`,
          ],
        });
        applied.concepts.skipped += 1;
        continue;
      }

      const exists = conceptSlugToId.has(concept.slug);
      if (exists && mode === "skip_existing") {
        applied.concepts.skipped += 1;
        continue;
      }

      const [row] = await tx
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

      conceptSlugToId.set(row.slug, row.id);
      if (exists) applied.concepts.updated += 1;
      else applied.concepts.created += 1;

      if (concept.tags.length > 0) {
        const tagIds = Array.from(
          new Set(
            concept.tags
              .map((t) => tagIdBySlug.get(slugifyTagName(t)))
              .filter((id): id is string => Boolean(id)),
          ),
        );

        if (tagIds.length > 0) {
          await tx
            .insert(conceptTags)
            .values(tagIds.map((tagId) => ({ conceptId: row.id, tagId })))
            .onConflictDoNothing();
        }
      }

      for (const ref of concept.references) {
        await tx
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
      }
    }

    // 4. Relations
    for (const rel of report.valid.relations) {
      const sourceId = conceptSlugToId.get(rel.sourceSlug);
      const targetId = conceptSlugToId.get(rel.targetSlug);
      if (!sourceId || !targetId) {
        warnings.push(
          `Relação ${rel.sourceSlug} -> ${rel.targetSlug} ignorada: conceito não encontrado.`,
        );
        applied.relations.skipped += 1;
        continue;
      }

      if (mode === "skip_existing") {
        const inserted = await tx
          .insert(conceptRelations)
          .values({
            sourceConceptId: sourceId,
            targetConceptId: targetId,
            relationType: rel.relationType,
            description: rel.description,
          })
          .onConflictDoNothing()
          .returning({ id: conceptRelations.id });

        if (inserted.length > 0) applied.relations.created += 1;
        else applied.relations.skipped += 1;
      } else {
        await tx
          .insert(conceptRelations)
          .values({
            sourceConceptId: sourceId,
            targetConceptId: targetId,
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
        applied.relations.created += 1;
      }
    }

    // 5. Prompt recipes
    for (const recipe of report.valid.recipes) {
      const exists = existingRecipeSlugs.has(recipe.slug);
      if (exists && mode === "skip_existing") {
        applied.recipes.skipped += 1;
        continue;
      }

      await tx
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

      existingRecipeSlugs.add(recipe.slug);
      if (exists) applied.recipes.updated += 1;
      else applied.recipes.created += 1;
    }
  });

  return {
    dryRun: false,
    mode,
    validation: report.summary,
    errors: runtimeErrors,
    warnings,
    applied,
  };
}
