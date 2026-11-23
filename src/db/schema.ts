import { relations, sql } from "drizzle-orm";
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import {
  COMPLEXITY_LEVELS,
  CONCEPT_TYPES,
  EDITORIAL_STATUSES,
  MASTERY_STATUSES,
  REFERENCE_KINDS,
  RELATION_TYPES,
} from "../domain/enums";
import type { ConceptLibrary } from "../domain/types";

// ---------------------------------------------------------------------------
// PostgreSQL Enums
// ---------------------------------------------------------------------------

export const conceptTypeEnum = pgEnum("concept_type", CONCEPT_TYPES);
export const complexityLevelEnum = pgEnum("complexity_level", COMPLEXITY_LEVELS);
export const editorialStatusEnum = pgEnum("editorial_status", EDITORIAL_STATUSES);
export const masteryStatusEnum = pgEnum("mastery_status", MASTERY_STATUSES);
export const relationTypeEnum = pgEnum("relation_type", RELATION_TYPES);
export const referenceKindEnum = pgEnum("reference_kind", REFERENCE_KINDS);

// ---------------------------------------------------------------------------
// 1. categories
// ---------------------------------------------------------------------------

export const categories = pgTable(
  "categories",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    englishName: text("english_name").notNull(),
    description: text("description").notNull().default(""),
    accentColor: text("accent_color").notNull().default("#6BA4FF"),
    icon: text("icon").notNull().default("layers"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("categories_sort_order_idx").on(table.sortOrder)],
);

// ---------------------------------------------------------------------------
// 2. concepts
// ---------------------------------------------------------------------------

export const concepts = pgTable(
  "concepts",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    ptName: text("pt_name").notNull().default(""),
    acronym: text("acronym"),
    categoryId: uuid("category_id")
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    conceptType: conceptTypeEnum("concept_type").notNull().default("tecnica"),
    complexity: complexityLevelEnum("complexity")
      .notNull()
      .default("intermediario"),
    editorialStatus: editorialStatusEnum("editorial_status")
      .notNull()
      .default("rascunho"),

    // Knowledge
    summary: text("summary").notNull().default(""),
    technicalExplanation: text("technical_explanation").notNull().default(""),
    howItWorks: text("how_it_works").notNull().default(""),
    problemsSolved: jsonb("problems_solved")
      .$type<string[]>()
      .notNull()
      .default([]),
    whenToUse: jsonb("when_to_use").$type<string[]>().notNull().default([]),
    whenNotToUse: jsonb("when_not_to_use")
      .$type<string[]>()
      .notNull()
      .default([]),
    advantages: jsonb("advantages").$type<string[]>().notNull().default([]),
    limitations: jsonb("limitations").$type<string[]>().notNull().default([]),
    applications: jsonb("applications").$type<string[]>().notNull().default([]),

    // Developer context
    technologies: jsonb("technologies").$type<string[]>().notNull().default([]),
    libraries: jsonb("libraries")
      .$type<ConceptLibrary[]>()
      .notNull()
      .default([]),
    languages: jsonb("languages").$type<string[]>().notNull().default([]),
    codeExample: text("code_example"),
    codeLanguage: text("code_language"),
    visualDemoKey: text("visual_demo_key"),

    // AI application
    aiBasicPrompt: text("ai_basic_prompt").notNull().default(""),
    aiAdvancedPrompt: text("ai_advanced_prompt").notNull().default(""),
    aiKeywords: jsonb("ai_keywords").$type<string[]>().notNull().default([]),
    aiCaveats: jsonb("ai_caveats").$type<string[]>().notNull().default([]),

    // Learning & local telemetry
    isFavorite: boolean("is_favorite").notNull().default(false),
    masteryStatus: masteryStatusEnum("mastery_status")
      .notNull()
      .default("nao_estudado"),
    viewCount: integer("view_count").notNull().default(0),
    lastViewedAt: timestamp("last_viewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("concepts_category_id_idx").on(table.categoryId),
    index("concepts_concept_type_idx").on(table.conceptType),
    index("concepts_complexity_idx").on(table.complexity),
    index("concepts_editorial_status_idx").on(table.editorialStatus),
    index("concepts_mastery_status_idx").on(table.masteryStatus),
    index("concepts_is_favorite_idx").on(table.isFavorite),
    index("concepts_view_count_idx").on(table.viewCount),
    index("concepts_updated_at_idx").on(table.updatedAt),
  ],
);

// ---------------------------------------------------------------------------
// 3. tags
// ---------------------------------------------------------------------------

export const tags = pgTable("tags", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  color: text("color").notNull().default("#94A3B8"),
});

// ---------------------------------------------------------------------------
// 4. concept_tags (M:N join table)
// ---------------------------------------------------------------------------

export const conceptTags = pgTable(
  "concept_tags",
  {
    conceptId: uuid("concept_id")
      .notNull()
      .references(() => concepts.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => tags.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.conceptId, table.tagId] }),
    index("concept_tags_tag_id_idx").on(table.tagId),
  ],
);

// ---------------------------------------------------------------------------
// 5. concept_relations (directed typed graph edges)
// ---------------------------------------------------------------------------

export const conceptRelations = pgTable(
  "concept_relations",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    sourceConceptId: uuid("source_concept_id")
      .notNull()
      .references(() => concepts.id, { onDelete: "cascade" }),
    targetConceptId: uuid("target_concept_id")
      .notNull()
      .references(() => concepts.id, { onDelete: "cascade" }),
    relationType: relationTypeEnum("relation_type").notNull(),
    description: text("description").notNull().default(""),
  },
  (table) => [
    uniqueIndex("concept_relations_source_target_type_uidx").on(
      table.sourceConceptId,
      table.targetConceptId,
      table.relationType,
    ),
    index("concept_relations_source_idx").on(table.sourceConceptId),
    index("concept_relations_target_idx").on(table.targetConceptId),
    index("concept_relations_type_idx").on(table.relationType),
    check(
      "concept_relations_no_self_loop",
      sql`${table.sourceConceptId} <> ${table.targetConceptId}`,
    ),
  ],
);

// ---------------------------------------------------------------------------
// 6. concept_references
// ---------------------------------------------------------------------------

export const conceptReferences = pgTable(
  "concept_references",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    conceptId: uuid("concept_id")
      .notNull()
      .references(() => concepts.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    url: text("url").notNull(),
    kind: referenceKindEnum("kind").notNull().default("docs"),
    sourceName: text("source_name").notNull().default(""),
    verified: boolean("verified").notNull().default(false),
  },
  (table) => [
    index("concept_references_concept_id_idx").on(table.conceptId),
    uniqueIndex("concept_references_concept_url_uidx").on(
      table.conceptId,
      table.url,
    ),
  ],
);

// ---------------------------------------------------------------------------
// 7. concept_notes
// ---------------------------------------------------------------------------

export const conceptNotes = pgTable("concept_notes", {
  id: uuid("id").defaultRandom().primaryKey(),
  conceptId: uuid("concept_id")
    .notNull()
    .unique()
    .references(() => concepts.id, { onDelete: "cascade" }),
  content: text("content").notNull().default(""),
  personalExamples: text("personal_examples").notNull().default(""),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// ---------------------------------------------------------------------------
// 8. prompt_recipes
// ---------------------------------------------------------------------------

export const promptRecipes = pgTable(
  "prompt_recipes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull().unique(),
    title: text("title").notNull(),
    goal: text("goal").notNull(),
    targetStack: text("target_stack").notNull().default(""),
    conceptSlugs: jsonb("concept_slugs").$type<string[]>().notNull().default([]),
    extraConstraints: text("extra_constraints").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("prompt_recipes_created_at_idx").on(table.createdAt)],
);

// ---------------------------------------------------------------------------
// Drizzle Relations
// ---------------------------------------------------------------------------

export const categoriesRelations = relations(categories, ({ many }) => ({
  concepts: many(concepts),
}));

export const conceptsRelations = relations(concepts, ({ one, many }) => ({
  category: one(categories, {
    fields: [concepts.categoryId],
    references: [categories.id],
  }),
  conceptTags: many(conceptTags),
  references: many(conceptReferences),
  note: one(conceptNotes, {
    fields: [concepts.id],
    references: [conceptNotes.conceptId],
  }),
  outgoingRelations: many(conceptRelations, {
    relationName: "sourceConcept",
  }),
  incomingRelations: many(conceptRelations, {
    relationName: "targetConcept",
  }),
}));

export const tagsRelations = relations(tags, ({ many }) => ({
  conceptTags: many(conceptTags),
}));

export const conceptTagsRelations = relations(conceptTags, ({ one }) => ({
  concept: one(concepts, {
    fields: [conceptTags.conceptId],
    references: [concepts.id],
  }),
  tag: one(tags, {
    fields: [conceptTags.tagId],
    references: [tags.id],
  }),
}));

export const conceptRelationsRelations = relations(
  conceptRelations,
  ({ one }) => ({
    sourceConcept: one(concepts, {
      fields: [conceptRelations.sourceConceptId],
      references: [concepts.id],
      relationName: "sourceConcept",
    }),
    targetConcept: one(concepts, {
      fields: [conceptRelations.targetConceptId],
      references: [concepts.id],
      relationName: "targetConcept",
    }),
  }),
);

export const conceptReferencesRelations = relations(
  conceptReferences,
  ({ one }) => ({
    concept: one(concepts, {
      fields: [conceptReferences.conceptId],
      references: [concepts.id],
    }),
  }),
);

export const conceptNotesRelations = relations(conceptNotes, ({ one }) => ({
  concept: one(concepts, {
    fields: [conceptNotes.conceptId],
    references: [concepts.id],
  }),
}));

// ---------------------------------------------------------------------------
// Row Type Exports
// ---------------------------------------------------------------------------

export type CategoryRow = typeof categories.$inferSelect;
export type NewCategoryRow = typeof categories.$inferInsert;
export type ConceptRow = typeof concepts.$inferSelect;
export type NewConceptRow = typeof concepts.$inferInsert;
export type TagRow = typeof tags.$inferSelect;
export type NewTagRow = typeof tags.$inferInsert;
export type ConceptRelationRow = typeof conceptRelations.$inferSelect;
export type ConceptReferenceRow = typeof conceptReferences.$inferSelect;
export type ConceptNoteRow = typeof conceptNotes.$inferSelect;
export type PromptRecipeRow = typeof promptRecipes.$inferSelect;
