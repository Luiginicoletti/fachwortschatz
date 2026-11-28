import { z } from "zod";
import {
  COMPLEXITY_LEVELS,
  CONCEPT_TYPES,
  EDITORIAL_STATUSES,
  MASTERY_STATUSES,
  REFERENCE_KINDS,
  RELATION_TYPES,
} from "./enums";

export const slugSchema = z
  .string()
  .trim()
  .min(2, "Slug deve ter ao menos 2 caracteres.")
  .max(120, "Slug deve ter no máximo 120 caracteres.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug deve conter apenas letras minúsculas, números e hífens.",
  );

export const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, "Cor deve estar no formato hexadecimal (#RRGGBB).");

export const optionalUrlSchema = z
  .string()
  .trim()
  .url("URL inválida.")
  .optional()
  .or(z.literal("").transform(() => undefined));

export const nonEmptyStringArraySchema = z
  .array(z.string().trim().min(1))
  .default([]);

export const conceptLibrarySchema = z.object({
  name: z.string().trim().min(1, "Nome da biblioteca é obrigatório.").max(120),
  ecosystem: z
    .string()
    .trim()
    .min(1, "Ecossistema é obrigatório.")
    .max(80),
  url: optionalUrlSchema,
});

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------

export const createCategorySchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2, "Nome é obrigatório.").max(120),
  englishName: z.string().trim().min(2, "Nome em inglês é obrigatório.").max(120),
  description: z.string().trim().max(1000).default(""),
  accentColor: hexColorSchema.default("#6BA4FF"),
  icon: z.string().trim().min(1).max(60).default("layers"),
  sortOrder: z.number().int().min(0).max(9999).default(0),
});

export const updateCategorySchema = createCategorySchema.partial();

// ---------------------------------------------------------------------------
// Tags
// ---------------------------------------------------------------------------

export const createTagSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(1, "Nome da tag é obrigatório.").max(80),
  color: hexColorSchema.default("#94A3B8"),
});

export const updateTagSchema = createTagSchema.partial();

// ---------------------------------------------------------------------------
// Concept References
// ---------------------------------------------------------------------------

export const createConceptReferenceSchema = z.object({
  title: z.string().trim().min(2, "Título da referência é obrigatório.").max(240),
  url: z.string().trim().url("URL da referência inválida."),
  kind: z.enum(REFERENCE_KINDS).default("docs"),
  sourceName: z.string().trim().max(120).default(""),
  verified: z.boolean().default(false),
});

export const updateConceptReferenceSchema =
  createConceptReferenceSchema.partial();

// ---------------------------------------------------------------------------
// Concepts
// ---------------------------------------------------------------------------

export const createConceptSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2, "Nome técnico é obrigatório.").max(160),
  ptName: z.string().trim().max(160).default(""),
  acronym: z.string().trim().max(32).nullable().optional(),
  categoryId: z.string().uuid("ID de categoria inválido."),
  conceptType: z.enum(CONCEPT_TYPES).default("tecnica"),
  complexity: z.enum(COMPLEXITY_LEVELS).default("intermediario"),
  editorialStatus: z.enum(EDITORIAL_STATUSES).default("rascunho"),
  summary: z.string().trim().max(2000).default(""),
  technicalExplanation: z.string().trim().default(""),
  howItWorks: z.string().trim().default(""),
  problemsSolved: nonEmptyStringArraySchema,
  whenToUse: nonEmptyStringArraySchema,
  whenNotToUse: nonEmptyStringArraySchema,
  advantages: nonEmptyStringArraySchema,
  limitations: nonEmptyStringArraySchema,
  applications: nonEmptyStringArraySchema,
  technologies: nonEmptyStringArraySchema,
  libraries: z.array(conceptLibrarySchema).default([]),
  languages: nonEmptyStringArraySchema,
  codeExample: z.string().nullable().optional(),
  codeLanguage: z.string().trim().max(40).nullable().optional(),
  visualDemoKey: z.string().trim().max(80).nullable().optional(),
  aiBasicPrompt: z.string().trim().default(""),
  aiAdvancedPrompt: z.string().trim().default(""),
  aiKeywords: nonEmptyStringArraySchema,
  aiCaveats: nonEmptyStringArraySchema,
  isFavorite: z.boolean().default(false),
  masteryStatus: z.enum(MASTERY_STATUSES).default("nao_estudado"),
  tagIds: z.array(z.string().uuid()).optional(),
  tagSlugs: z.array(slugSchema).optional(),
  references: z.array(createConceptReferenceSchema).optional(),
});

export const updateConceptSchema = createConceptSchema.partial();

// ---------------------------------------------------------------------------
// Learning & Personal Notes
// ---------------------------------------------------------------------------

export const updateConceptLearningSchema = z.object({
  isFavorite: z.boolean().optional(),
  masteryStatus: z.enum(MASTERY_STATUSES).optional(),
  incrementView: z.boolean().optional(),
  note: z
    .object({
      content: z.string().default(""),
      personalExamples: z.string().default(""),
    })
    .optional(),
});

export const upsertConceptNoteSchema = z.object({
  content: z.string().default(""),
  personalExamples: z.string().default(""),
});

// ---------------------------------------------------------------------------
// Concept Relations
// ---------------------------------------------------------------------------

export const createConceptRelationSchema = z
  .object({
    sourceConceptId: z.string().uuid("ID do conceito de origem inválido."),
    targetConceptId: z.string().uuid("ID do conceito de destino inválido."),
    relationType: z.enum(RELATION_TYPES),
    description: z.string().trim().max(500).default(""),
  })
  .refine((data) => data.sourceConceptId !== data.targetConceptId, {
    message: "Um conceito não pode se relacionar consigo mesmo.",
    path: ["targetConceptId"],
  });

export const updateConceptRelationSchema = z.object({
  relationType: z.enum(RELATION_TYPES).optional(),
  description: z.string().trim().max(500).optional(),
});

// ---------------------------------------------------------------------------
// Prompt Recipes & Prompt Builder
// ---------------------------------------------------------------------------

export const createPromptRecipeSchema = z.object({
  slug: slugSchema,
  title: z.string().trim().min(3, "Título é obrigatório.").max(180),
  goal: z.string().trim().min(5, "Objetivo é obrigatório.").max(2000),
  targetStack: z.string().trim().max(300).default(""),
  conceptSlugs: z
    .array(slugSchema)
    .min(1, "Selecione ao menos um conceito para a receita."),
  extraConstraints: z.string().trim().max(2000).default(""),
});

export const generatePromptSchema = z.object({
  conceptSlugs: z
    .array(slugSchema)
    .min(1, "Selecione ao menos um conceito.")
    .max(20, "Máximo de 20 conceitos por instrução."),
  goal: z.string().trim().min(3, "Descreva o objetivo técnico.").max(2000),
  targetStack: z.string().trim().max(300).default(""),
  extraConstraints: z.string().trim().max(2000).default(""),
  mode: z.enum(["concise", "detailed", "architecture"]).default("detailed"),
  includeCodeExpectations: z.boolean().default(true),
  includeCaveats: z.boolean().default(true),
  locale: z.enum(["pt", "en"]).optional(),
});

// ---------------------------------------------------------------------------
// Query & Search
// ---------------------------------------------------------------------------

export const conceptFilterQuerySchema = z.object({
  q: z.string().trim().optional(),
  category: z.string().trim().optional(),
  type: z.enum(CONCEPT_TYPES).optional(),
  complexity: z.enum(COMPLEXITY_LEVELS).optional(),
  status: z.enum(EDITORIAL_STATUSES).optional(),
  mastery: z.enum(MASTERY_STATUSES).optional(),
  tag: z.string().trim().optional(),
  favorite: z
    .enum(["true", "false"])
    .transform((v) => v === "true")
    .optional(),
  sort: z
    .enum(["name", "updated", "views", "complexity", "completeness"])
    .default("name"),
  limit: z.coerce.number().int().min(1).max(200).default(100),
  offset: z.coerce.number().int().min(0).default(0),
});

export const searchQuerySchema = z.object({
  q: z.string().trim().min(1, "Informe um termo ou problema para buscar."),
  mode: z.enum(["unified", "problem"]).default("unified"),
  category: z.string().trim().optional(),
  complexity: z.enum(COMPLEXITY_LEVELS).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

// ---------------------------------------------------------------------------
// Import / Export
// ---------------------------------------------------------------------------

export const importConceptItemSchema = z.object({
  slug: slugSchema,
  name: z.string().trim().min(2).max(160),
  ptName: z.string().trim().max(160).default(""),
  acronym: z.string().trim().max(32).nullable().optional(),
  categorySlug: slugSchema,
  conceptType: z.enum(CONCEPT_TYPES).default("tecnica"),
  complexity: z.enum(COMPLEXITY_LEVELS).default("intermediario"),
  editorialStatus: z.enum(EDITORIAL_STATUSES).default("rascunho"),
  summary: z.string().trim().default(""),
  technicalExplanation: z.string().trim().default(""),
  howItWorks: z.string().trim().default(""),
  problemsSolved: nonEmptyStringArraySchema,
  whenToUse: nonEmptyStringArraySchema,
  whenNotToUse: nonEmptyStringArraySchema,
  advantages: nonEmptyStringArraySchema,
  limitations: nonEmptyStringArraySchema,
  applications: nonEmptyStringArraySchema,
  technologies: nonEmptyStringArraySchema,
  libraries: z.array(conceptLibrarySchema).default([]),
  languages: nonEmptyStringArraySchema,
  codeExample: z.string().nullable().optional(),
  codeLanguage: z.string().trim().max(40).nullable().optional(),
  visualDemoKey: z.string().trim().max(80).nullable().optional(),
  aiBasicPrompt: z.string().trim().default(""),
  aiAdvancedPrompt: z.string().trim().default(""),
  aiKeywords: nonEmptyStringArraySchema,
  aiCaveats: nonEmptyStringArraySchema,
  isFavorite: z.boolean().optional(),
  masteryStatus: z.enum(MASTERY_STATUSES).optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  references: z.array(createConceptReferenceSchema).default([]),
});

export const importRelationItemSchema = z
  .object({
    sourceSlug: slugSchema,
    targetSlug: slugSchema,
    relationType: z.enum(RELATION_TYPES),
    description: z.string().trim().max(500).default(""),
  })
  .refine((data) => data.sourceSlug !== data.targetSlug, {
    message: "sourceSlug e targetSlug não podem ser iguais.",
    path: ["targetSlug"],
  });

export const importPayloadSchema = z.object({
  mode: z.enum(["upsert", "skip_existing"]).default("upsert"),
  categories: z.array(createCategorySchema).default([]),
  concepts: z.array(importConceptItemSchema).default([]),
  relations: z.array(importRelationItemSchema).default([]),
  recipes: z.array(createPromptRecipeSchema).default([]),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateTagInput = z.infer<typeof createTagSchema>;
export type UpdateTagInput = z.infer<typeof updateTagSchema>;
export type CreateConceptInput = z.infer<typeof createConceptSchema>;
export type UpdateConceptInput = z.infer<typeof updateConceptSchema>;
export type UpdateConceptLearningInput = z.infer<typeof updateConceptLearningSchema>;
export type UpsertConceptNoteInput = z.infer<typeof upsertConceptNoteSchema>;
export type CreateConceptReferenceInput = z.infer<typeof createConceptReferenceSchema>;
export type UpdateConceptReferenceInput = z.infer<typeof updateConceptReferenceSchema>;
export type CreateConceptRelationInput = z.infer<typeof createConceptRelationSchema>;
export type UpdateConceptRelationInput = z.infer<typeof updateConceptRelationSchema>;
export type CreatePromptRecipeInput = z.infer<typeof createPromptRecipeSchema>;
export type GeneratePromptInput = z.infer<typeof generatePromptSchema>;
export type ConceptFilterQuery = z.infer<typeof conceptFilterQuerySchema>;
export type SearchQuery = z.infer<typeof searchQuerySchema>;
export type ImportConceptItem = z.infer<typeof importConceptItemSchema>;
export type ImportRelationItem = z.infer<typeof importRelationItemSchema>;
export type ImportPayload = z.infer<typeof importPayloadSchema>;
