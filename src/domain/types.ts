import type {
  ComplexityLevel,
  ConceptType,
  EditorialStatus,
  MasteryStatus,
  ReferenceKind,
  RelationType,
} from "./enums";

export interface ConceptLibrary {
  name: string;
  ecosystem: string;
  url?: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  englishName: string;
  description: string;
  accentColor: string;
  icon: string;
  sortOrder: number;
  createdAt: Date | string;
  updatedAt: Date | string;
  conceptCount?: number;
}

export interface Tag {
  id: string;
  slug: string;
  name: string;
  color: string;
  conceptCount?: number;
}

export interface ConceptReference {
  id: string;
  conceptId: string;
  title: string;
  url: string;
  kind: ReferenceKind;
  sourceName: string;
  verified: boolean;
}

export interface ConceptNote {
  id: string;
  conceptId: string;
  content: string;
  personalExamples: string;
  updatedAt: Date | string;
}

export interface ConceptRelation {
  id: string;
  sourceConceptId: string;
  targetConceptId: string;
  relationType: RelationType;
  description: string;
}

export interface Concept {
  id: string;
  slug: string;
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
  isFavorite: boolean;
  masteryStatus: MasteryStatus;
  viewCount: number;
  lastViewedAt: Date | string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

export interface ConceptListItem {
  id: string;
  slug: string;
  name: string;
  ptName: string;
  acronym: string | null;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  categoryAccentColor: string;
  conceptType: ConceptType;
  complexity: ComplexityLevel;
  editorialStatus: EditorialStatus;
  summary: string;
  problemsSolved: string[];
  technologies: string[];
  languages: string[];
  visualDemoKey: string | null;
  isFavorite: boolean;
  masteryStatus: MasteryStatus;
  viewCount: number;
  lastViewedAt: Date | string | null;
  updatedAt: Date | string;
  tags: Tag[];
  completenessPercentage: number;
  /** Tema visual da Biblioteca (`src/content/data/themes.ts`). */
  themeKey: string | null;
  /** Ilustração em `public/tecnicas/`; `null` quando ainda não existe. */
  imageSrc: string | null;
}

export interface ConceptRelationNeighbor {
  relationId: string;
  direction: "outgoing" | "incoming";
  relationType: RelationType;
  description: string;
  concept: {
    id: string;
    slug: string;
    name: string;
    ptName: string;
    acronym: string | null;
    conceptType: ConceptType;
    complexity: ComplexityLevel;
    categorySlug: string;
    categoryName: string;
    categoryAccentColor: string;
    summary: string;
  };
}

export interface ConceptDetail extends Concept {
  category: Category;
  tags: Tag[];
  references: ConceptReference[];
  note: ConceptNote | null;
  relations: ConceptRelationNeighbor[];
  completeness: CompletenessReport;
  imageSrc: string | null;
}

export interface PromptRecipe {
  id: string;
  slug: string;
  title: string;
  goal: string;
  targetStack: string;
  conceptSlugs: string[];
  extraConstraints: string;
  createdAt: Date | string;
}

export type CompletenessGroupKey =
  | "identificacao"
  | "conhecimento"
  | "implementacao"
  | "ia"
  | "curadoria";

export type CompletenessFieldKey =
  | "ptName"
  | "summary"
  | "technicalExplanation"
  | "howItWorks"
  | "problemsSolved"
  | "whenToUse"
  | "whenNotToUse"
  | "advantages"
  | "limitations"
  | "applications"
  | "technologies"
  | "libraries"
  | "languages"
  | "codeExample"
  | "aiBasicPrompt"
  | "aiAdvancedPrompt"
  | "aiKeywords"
  | "aiCaveats"
  | "tags"
  | "references"
  | "relations";

export type CompletenessTier =
  | "completo"
  | "bom"
  | "parcial"
  | "incompleto";

export interface CompletenessFieldStatus {
  key: CompletenessFieldKey;
  label: string;
  group: CompletenessGroupKey;
  groupLabel: string;
  weight: number;
  filled: boolean;
  reason: string;
  researchHint: string;
}

export interface CompletenessGroupSummary {
  group: CompletenessGroupKey;
  label: string;
  filledCount: number;
  totalCount: number;
  percentage: number;
}

export interface CompletenessReport {
  percentage: number;
  tier: CompletenessTier;
  filledCount: number;
  pendingCount: number;
  totalCount: number;
  earnedWeight: number;
  totalWeight: number;
  fields: CompletenessFieldStatus[];
  filledFields: CompletenessFieldStatus[];
  pendingFields: CompletenessFieldStatus[];
  groups: CompletenessGroupSummary[];
}

export interface GraphNode {
  id: string;
  slug: string;
  name: string;
  ptName: string;
  acronym: string | null;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  categoryAccentColor: string;
  conceptType: ConceptType;
  complexity: ComplexityLevel;
  masteryStatus: MasteryStatus;
  editorialStatus: EditorialStatus;
  isFavorite: boolean;
  summary: string;
  degree: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  relationType: RelationType;
  description: string;
}

export interface GraphData {
  nodes: GraphNode[];
  edges: GraphEdge[];
}
