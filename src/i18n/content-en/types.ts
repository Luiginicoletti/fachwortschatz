export interface CategoryTranslationEn {
  name: string;
  description: string;
}

export interface ConceptTranslationEn {
  summary: string;
  technicalExplanation?: string;
  howItWorks?: string;
  problemsSolved: string[];
  whenToUse: string[];
  whenNotToUse: string[];
  advantages: string[];
  limitations: string[];
  applications: string[];
  aiBasicPrompt?: string;
  aiAdvancedPrompt?: string;
  aiCaveats?: string[];
}

export interface RecipeTranslationEn {
  title: string;
  goal: string;
  extraConstraints: string;
}
