export type ConceptType =
  | "algoritmo"
  | "tecnica"
  | "fenomeno_fisico"
  | "tecnologia"
  | "padrao_arquitetural"
  | "metodo_matematico"
  | "estrutura_dados"
  | "ferramenta";

export type ComplexityLevel = "basico" | "intermediario" | "avancado";

export type EditorialStatus =
  | "rascunho"
  | "em_validacao"
  | "verificado"
  | "publicado";

export type MasteryStatus =
  | "nao_estudado"
  | "quero_aprender"
  | "estudando"
  | "conheco"
  | "implementei";

export type RelationType =
  | "related"
  | "complementary"
  | "alternative"
  | "prerequisite"
  | "used_with";

export type ReferenceKind = "docs" | "article" | "paper" | "video" | "repo";

export interface SeedCategory {
  slug: string;
  name: string;
  englishName: string;
  description: string;
  accentColor: string;
  icon: string;
  sortOrder: number;
}

export interface SeedLibrary {
  name: string;
  ecosystem: string;
  url?: string;
}

export interface SeedReference {
  title: string;
  url: string;
  kind: ReferenceKind;
  sourceName: string;
  verified: boolean;
}

export interface SeedConcept {
  slug: string;
  name: string;
  ptName: string;
  acronym?: string;
  categorySlug: string;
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
  libraries: SeedLibrary[];
  languages: string[];
  codeExample?: string;
  codeLanguage?: string;
  visualDemoKey?: string;
  aiBasicPrompt: string;
  aiAdvancedPrompt: string;
  aiKeywords: string[];
  aiCaveats: string[];
  tags: string[];
  references: SeedReference[];
  masteryStatus?: MasteryStatus;
  isFavorite?: boolean;
}

export interface SeedRelation {
  sourceSlug: string;
  targetSlug: string;
  relationType: RelationType;
  description: string;
}

export interface SeedPromptRecipe {
  slug: string;
  title: string;
  goal: string;
  targetStack: string;
  conceptSlugs: string[];
  extraConstraints: string;
}
