import type {
  ComplexityLevel,
  ConceptType,
  EditorialStatus,
  MasteryStatus,
  RelationType,
} from "@/domain/enums";
import type { Tag } from "@/domain/types";
import type { Locale } from "@/i18n/types";

export type SearchMode = "all" | "problem";

export interface SearchQuery {
  q: string;
  mode?: SearchMode;
  category?: string;
  complexity?: ComplexityLevel;
  limit?: number;
  locale?: Locale;
}

export interface SearchRelevantRelation {
  relationId: string;
  direction: "outgoing" | "incoming";
  relationType: RelationType;
  description: string;
  relatedConcept: {
    id: string;
    slug: string;
    name: string;
    ptName: string;
    categorySlug: string;
    categoryName: string;
    categoryAccentColor: string;
  };
}

export interface SearchResult {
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
  masteryStatus: MasteryStatus;
  isFavorite: boolean;
  summary: string;
  problemsSolved: string[];
  technologies: string[];
  visualDemoKey: string | null;
  tags: Tag[];
  matchScore: number;
  matchedReason: string;
  matchedFields: string[];
  matchedProblems: string[];
  relevantRelations: SearchRelevantRelation[];
}

export interface SearchResponse {
  query: string;
  normalizedQuery: string;
  mode: SearchMode;
  detectedDomains: string[];
  expandedTerms: string[];
  total: number;
  results: SearchResult[];
}

export interface SearchProvider {
  readonly name: string;
  search(query: SearchQuery): Promise<SearchResponse>;
}

/**
 * Contract prepared for future vector search (pgvector / hybrid RAG).
 * Implementations can generate dense embeddings for concepts and problem queries
 * and combine cosine similarity with the deterministic lexical/domain signals.
 */
export interface EmbeddingProvider {
  readonly name: string;
  readonly model: string;
  readonly dimensions: number;
  isAvailable(): boolean;
  embed(text: string): Promise<number[]>;
  embedBatch(texts: string[]): Promise<number[][]>;
}
