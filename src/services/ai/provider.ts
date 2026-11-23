import type { ConceptDetail } from "@/domain/types";

export interface AIEnhancePromptInput {
  basePrompt: string;
  goal: string;
  targetStack: string;
  concepts: ConceptDetail[];
}

export interface AIEnhancePromptResult {
  enhancedPrompt: string;
  provider: string;
  usedLLM: boolean;
  notes?: string;
}

export interface AISuggestConceptsInput {
  problemStatement: string;
  availableConceptSlugs: string[];
  limit?: number;
}

export interface AISuggestConceptsResult {
  suggestions: Array<{
    slug: string;
    confidence: number;
    rationale: string;
  }>;
  provider: string;
  usedLLM: boolean;
}

export interface AIConceptEnrichmentInput {
  concept: ConceptDetail;
  missingFields: string[];
}

export interface AIConceptEnrichmentResult {
  drafts: Record<string, unknown>;
  provider: string;
  usedLLM: boolean;
  notes?: string;
}

/**
 * Extension point prepared for future LLM / RAG providers
 * (e.g., Gemini, OpenAI, Anthropic, or local Ollama).
 */
export interface AIProvider {
  readonly name: string;
  readonly configured: boolean;
  isAvailable(): boolean;
  enhancePrompt(input: AIEnhancePromptInput): Promise<AIEnhancePromptResult>;
  suggestConceptsForProblem(
    input: AISuggestConceptsInput,
  ): Promise<AISuggestConceptsResult>;
  draftConceptEnrichment(
    input: AIConceptEnrichmentInput,
  ): Promise<AIConceptEnrichmentResult>;
}

export class NoopAIProvider implements AIProvider {
  readonly name = "noop";
  readonly configured = false;

  isAvailable(): boolean {
    return false;
  }

  async enhancePrompt(
    input: AIEnhancePromptInput,
  ): Promise<AIEnhancePromptResult> {
    return {
      enhancedPrompt: input.basePrompt,
      provider: this.name,
      usedLLM: false,
      notes:
        "Nenhum provedor de LLM externo configurado; retornando o prompt determinístico estruturado.",
    };
  }

  async suggestConceptsForProblem(
    input: AISuggestConceptsInput,
  ): Promise<AISuggestConceptsResult> {
    void input;
    return {
      suggestions: [],
      provider: this.name,
      usedLLM: false,
    };
  }

  async draftConceptEnrichment(
    input: AIConceptEnrichmentInput,
  ): Promise<AIConceptEnrichmentResult> {
    void input;
    return {
      drafts: {},
      provider: this.name,
      usedLLM: false,
      notes:
        "Configure um AIProvider com chave de API para gerar rascunhos assistidos de curadoria.",
    };
  }
}

let activeAIProvider: AIProvider = new NoopAIProvider();

export function getAIProvider(): AIProvider {
  return activeAIProvider;
}

export function setAIProvider(provider: AIProvider): void {
  activeAIProvider = provider;
}
