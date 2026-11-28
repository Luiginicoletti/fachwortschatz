import type {
  ComplexityLevel,
  ConceptType,
  EditorialStatus,
  MasteryStatus,
  ReferenceKind,
  RelationType,
} from "@/domain/enums";
import type { ConceptLibrary } from "@/domain/types";
import {
  SEED_CATEGORIES,
  SEED_CONCEPTS,
  SEED_RECIPES,
  SEED_RELATIONS,
} from "./data";

/**
 * Corpus em memória. Os arquivos de `data/` são a única fonte de verdade:
 * não há banco de dados. Este módulo os transforma, uma vez por processo, em
 * "tabelas" imutáveis e índices usados pelos repositórios.
 *
 * Identificadores são os próprios slugs (estáveis entre deploys). O estado
 * pessoal do visitante (domínio, favoritos, notas, visualizações) não vive
 * aqui: fica no localStorage do navegador (`src/store/learning.store.ts`).
 */

/** Data de referência do conteúdo; não há carimbo por registro sem banco. */
export const CORPUS_REVISION_DATE = new Date("2026-11-28T00:00:00.000Z");

const TAG_COLOR_PALETTE = [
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

export function slugifyTagName(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function pickTagColor(slug: string): string {
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return TAG_COLOR_PALETTE[hash % TAG_COLOR_PALETTE.length];
}

export interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  englishName: string;
  description: string;
  accentColor: string;
  icon: string;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface TagRow {
  id: string;
  slug: string;
  name: string;
  color: string;
}

export interface ConceptRow {
  id: string;
  slug: string;
  /** Posição no corpus: conceitos adicionados depois têm ordem maior. */
  order: number;
  name: string;
  ptName: string;
  acronym: string | null;
  categoryId: string;
  conceptType: ConceptType;
  complexity: ComplexityLevel;
  editorialStatus: EditorialStatus;
  summary: string;
  technicalExplanation: string;
  howItWorks: string;
  problemsSolved: string[];
  whenToUse: string[];
  whenNotToUse: string[];
  advantages: string[];
  limitations: string[];
  applications: string[];
  technologies: string[];
  libraries: ConceptLibrary[];
  languages: string[];
  codeExample: string | null;
  codeLanguage: string | null;
  visualDemoKey: string | null;
  aiBasicPrompt: string;
  aiAdvancedPrompt: string;
  aiKeywords: string[];
  aiCaveats: string[];
  /** Sempre neutros no servidor; o valor real vem do navegador do visitante. */
  isFavorite: boolean;
  masteryStatus: MasteryStatus;
  viewCount: number;
  lastViewedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface ConceptReferenceRow {
  id: string;
  conceptId: string;
  title: string;
  url: string;
  kind: ReferenceKind;
  sourceName: string;
  verified: boolean;
}

export interface ConceptRelationRow {
  id: string;
  sourceConceptId: string;
  targetConceptId: string;
  relationType: RelationType;
  description: string;
}

export interface PromptRecipeRow {
  id: string;
  slug: string;
  title: string;
  goal: string;
  targetStack: string;
  conceptSlugs: string[];
  extraConstraints: string;
  createdAt: Date;
}

export interface ConceptWithCategory {
  concept: ConceptRow;
  category: CategoryRow;
}

export interface Corpus {
  categories: CategoryRow[];
  categoryById: Map<string, CategoryRow>;
  tags: TagRow[];
  tagById: Map<string, TagRow>;
  concepts: ConceptRow[];
  conceptById: Map<string, ConceptRow>;
  tagsByConcept: Map<string, TagRow[]>;
  conceptIdsByTag: Map<string, string[]>;
  referencesByConcept: Map<string, ConceptReferenceRow[]>;
  relations: ConceptRelationRow[];
  relationsByConcept: Map<string, ConceptRelationRow[]>;
  recipes: PromptRecipeRow[];
}

export interface CorpusIssue {
  kind:
    | "duplicate-category"
    | "duplicate-concept"
    | "unknown-category"
    | "unknown-relation-endpoint"
    | "self-relation"
    | "duplicate-relation"
    | "unknown-recipe-concept";
  message: string;
}

function pushTo<K, V>(map: Map<K, V[]>, key: K, value: V): void {
  const list = map.get(key);
  if (list) list.push(value);
  else map.set(key, [value]);
}

/** Monta o corpus e devolve também os problemas de integridade encontrados. */
export function buildCorpus(): { corpus: Corpus; issues: CorpusIssue[] } {
  const issues: CorpusIssue[] = [];

  const categories: CategoryRow[] = [];
  const categoryById = new Map<string, CategoryRow>();
  for (const seed of SEED_CATEGORIES) {
    if (categoryById.has(seed.slug)) {
      issues.push({
        kind: "duplicate-category",
        message: `Categoria duplicada: "${seed.slug}".`,
      });
      continue;
    }
    const row: CategoryRow = {
      id: seed.slug,
      slug: seed.slug,
      name: seed.name,
      englishName: seed.englishName,
      description: seed.description,
      accentColor: seed.accentColor,
      icon: seed.icon,
      sortOrder: seed.sortOrder,
      createdAt: CORPUS_REVISION_DATE,
      updatedAt: CORPUS_REVISION_DATE,
    };
    categories.push(row);
    categoryById.set(row.id, row);
  }
  categories.sort((a, b) => a.sortOrder - b.sortOrder);

  const tagById = new Map<string, TagRow>();
  const concepts: ConceptRow[] = [];
  const conceptById = new Map<string, ConceptRow>();
  const tagsByConcept = new Map<string, TagRow[]>();
  const conceptIdsByTag = new Map<string, string[]>();
  const referencesByConcept = new Map<string, ConceptReferenceRow[]>();

  SEED_CONCEPTS.forEach((seed, order) => {
    if (conceptById.has(seed.slug)) {
      issues.push({
        kind: "duplicate-concept",
        message: `Conceito duplicado: "${seed.slug}".`,
      });
      return;
    }
    if (!categoryById.has(seed.categorySlug)) {
      issues.push({
        kind: "unknown-category",
        message: `Conceito "${seed.slug}" usa a categoria inexistente "${seed.categorySlug}".`,
      });
      return;
    }

    const row: ConceptRow = {
      id: seed.slug,
      slug: seed.slug,
      order,
      name: seed.name,
      ptName: seed.ptName,
      acronym: seed.acronym ?? null,
      categoryId: seed.categorySlug,
      conceptType: seed.conceptType,
      complexity: seed.complexity,
      editorialStatus: seed.editorialStatus,
      summary: seed.summary,
      technicalExplanation: seed.technicalExplanation,
      howItWorks: seed.howItWorks,
      problemsSolved: seed.problemsSolved,
      whenToUse: seed.whenToUse,
      whenNotToUse: seed.whenNotToUse,
      advantages: seed.advantages,
      limitations: seed.limitations,
      applications: seed.applications,
      technologies: seed.technologies,
      libraries: seed.libraries,
      languages: seed.languages,
      codeExample: seed.codeExample ?? null,
      codeLanguage: seed.codeLanguage ?? null,
      visualDemoKey: seed.visualDemoKey ?? null,
      aiBasicPrompt: seed.aiBasicPrompt,
      aiAdvancedPrompt: seed.aiAdvancedPrompt,
      aiKeywords: seed.aiKeywords,
      aiCaveats: seed.aiCaveats,
      isFavorite: false,
      masteryStatus: "nao_estudado",
      viewCount: 0,
      lastViewedAt: null,
      createdAt: CORPUS_REVISION_DATE,
      updatedAt: CORPUS_REVISION_DATE,
    };
    concepts.push(row);
    conceptById.set(row.id, row);

    const conceptTags: TagRow[] = [];
    for (const rawTag of seed.tags) {
      const name = rawTag.trim();
      const slug = slugifyTagName(name);
      if (!slug || conceptTags.some((tag) => tag.slug === slug)) continue;
      let tag = tagById.get(slug);
      if (!tag) {
        tag = { id: slug, slug, name, color: pickTagColor(slug) };
        tagById.set(slug, tag);
      }
      conceptTags.push(tag);
      pushTo(conceptIdsByTag, slug, row.id);
    }
    tagsByConcept.set(row.id, conceptTags);

    referencesByConcept.set(
      row.id,
      seed.references.map((reference, index) => ({
        id: `${row.id}#${index}`,
        conceptId: row.id,
        title: reference.title,
        url: reference.url,
        kind: reference.kind,
        sourceName: reference.sourceName,
        verified: reference.verified,
      })),
    );
  });

  const relations: ConceptRelationRow[] = [];
  const relationsByConcept = new Map<string, ConceptRelationRow[]>();
  const seenRelations = new Set<string>();
  for (const seed of SEED_RELATIONS) {
    const id = `${seed.sourceSlug}::${seed.relationType}::${seed.targetSlug}`;
    if (seed.sourceSlug === seed.targetSlug) {
      issues.push({
        kind: "self-relation",
        message: `Relação de "${seed.sourceSlug}" consigo mesmo.`,
      });
      continue;
    }
    if (
      !conceptById.has(seed.sourceSlug) ||
      !conceptById.has(seed.targetSlug)
    ) {
      issues.push({
        kind: "unknown-relation-endpoint",
        message: `Relação ${id} aponta para conceito inexistente.`,
      });
      continue;
    }
    if (seenRelations.has(id)) {
      issues.push({
        kind: "duplicate-relation",
        message: `Relação duplicada: ${id}.`,
      });
      continue;
    }
    seenRelations.add(id);

    const row: ConceptRelationRow = {
      id,
      sourceConceptId: seed.sourceSlug,
      targetConceptId: seed.targetSlug,
      relationType: seed.relationType,
      description: seed.description,
    };
    relations.push(row);
    pushTo(relationsByConcept, row.sourceConceptId, row);
    pushTo(relationsByConcept, row.targetConceptId, row);
  }

  const recipes: PromptRecipeRow[] = SEED_RECIPES.map((seed) => {
    for (const slug of seed.conceptSlugs) {
      if (!conceptById.has(slug)) {
        issues.push({
          kind: "unknown-recipe-concept",
          message: `Receita "${seed.slug}" cita o conceito inexistente "${slug}".`,
        });
      }
    }
    return {
      id: seed.slug,
      slug: seed.slug,
      title: seed.title,
      goal: seed.goal,
      targetStack: seed.targetStack,
      conceptSlugs: seed.conceptSlugs,
      extraConstraints: seed.extraConstraints,
      createdAt: CORPUS_REVISION_DATE,
    };
  });

  const tags = Array.from(tagById.values()).sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR"),
  );
  for (const list of tagsByConcept.values()) {
    list.sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }

  return {
    corpus: {
      categories,
      categoryById,
      tags,
      tagById,
      concepts,
      conceptById,
      tagsByConcept,
      conceptIdsByTag,
      referencesByConcept,
      relations,
      relationsByConcept,
      recipes,
    },
    issues,
  };
}

let cached: Corpus | null = null;

/** Corpus compartilhado pelo processo (montado na primeira leitura). */
export function getCorpus(): Corpus {
  if (!cached) cached = buildCorpus().corpus;
  return cached;
}

/** Conceitos com sua categoria, em ordem alfabética de nome. */
export function listConceptsWithCategory(): ConceptWithCategory[] {
  const corpus = getCorpus();
  return corpus.concepts
    .map((concept) => ({
      concept,
      category: corpus.categoryById.get(concept.categoryId)!,
    }))
    .sort((a, b) => a.concept.name.localeCompare(b.concept.name));
}
