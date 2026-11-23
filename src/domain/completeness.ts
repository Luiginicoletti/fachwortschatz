import type {
  CompletenessFieldKey,
  CompletenessFieldStatus,
  CompletenessGroupKey,
  CompletenessGroupSummary,
  CompletenessReport,
  CompletenessTier,
  ConceptLibrary,
} from "./types";

export interface CompletenessInput {
  ptName?: string | null;
  summary?: string | null;
  technicalExplanation?: string | null;
  howItWorks?: string | null;
  problemsSolved?: string[] | null;
  whenToUse?: string[] | null;
  whenNotToUse?: string[] | null;
  advantages?: string[] | null;
  limitations?: string[] | null;
  applications?: string[] | null;
  technologies?: string[] | null;
  libraries?: ConceptLibrary[] | null;
  languages?: string[] | null;
  codeExample?: string | null;
  codeLanguage?: string | null;
  aiBasicPrompt?: string | null;
  aiAdvancedPrompt?: string | null;
  aiKeywords?: string[] | null;
  aiCaveats?: string[] | null;
  tags?: unknown[] | null;
  tagsCount?: number;
  references?: Array<{ verified?: boolean }> | null;
  referencesCount?: number;
  verifiedReferencesCount?: number;
  relations?: unknown[] | null;
  relationsCount?: number;
}

interface FieldRule {
  key: CompletenessFieldKey;
  label: string;
  group: CompletenessGroupKey;
  weight: number;
  researchHint: string;
  evaluate: (input: CompletenessInput) => { filled: boolean; reason: string };
}

const GROUP_LABELS: Record<CompletenessGroupKey, string> = {
  identificacao: "Identificação",
  conhecimento: "Conhecimento Técnico",
  implementacao: "Implementação & Ecossistema",
  ia: "Instruções para IA",
  curadoria: "Curadoria & Conexões",
};

const GROUP_ORDER: CompletenessGroupKey[] = [
  "identificacao",
  "conhecimento",
  "implementacao",
  "ia",
  "curadoria",
];

function hasText(value: string | null | undefined, minLength = 1): boolean {
  return typeof value === "string" && value.trim().length >= minLength;
}

function countNonEmptyStrings(values: string[] | null | undefined): number {
  if (!Array.isArray(values)) return 0;
  return values.filter((item) => typeof item === "string" && item.trim().length > 0).length;
}

const COMPLETENESS_RULES: FieldRule[] = [
  {
    key: "ptName",
    label: "Equivalente em PT-BR",
    group: "identificacao",
    weight: 1,
    researchHint: "Definir a tradução ou expressão técnica equivalente em português.",
    evaluate: (input) =>
      hasText(input.ptName, 2)
        ? { filled: true, reason: "Termo equivalente em PT-BR preenchido." }
        : { filled: false, reason: "Falta equivalente ou tradução em PT-BR." },
  },
  {
    key: "summary",
    label: "Resumo executivo",
    group: "identificacao",
    weight: 2,
    researchHint: "Escrever uma síntese direta (20+ caracteres) explicando o que é e o valor central.",
    evaluate: (input) =>
      hasText(input.summary, 20)
        ? { filled: true, reason: "Resumo claro e objetivo preenchido." }
        : { filled: false, reason: "Resumo ausente ou curto demais (mín. 20 caracteres)." },
  },
  {
    key: "technicalExplanation",
    label: "Explicação técnica aprofundada",
    group: "conhecimento",
    weight: 2,
    researchHint: "Detalhar os fundamentos conceituais, propriedades e modelo mental técnico.",
    evaluate: (input) =>
      hasText(input.technicalExplanation, 40)
        ? { filled: true, reason: "Explicação técnica detalhada preenchida." }
        : { filled: false, reason: "Falta explicação técnica aprofundada (mín. 40 caracteres)." },
  },
  {
    key: "howItWorks",
    label: "Como funciona",
    group: "conhecimento",
    weight: 2,
    researchHint: "Descrever o mecanismo interno ou fluxo passo a passo de funcionamento.",
    evaluate: (input) =>
      hasText(input.howItWorks, 40)
        ? { filled: true, reason: "Mecanismo de funcionamento documentado." }
        : { filled: false, reason: "Falta detalhar como o conceito funciona internamente." },
  },
  {
    key: "problemsSolved",
    label: "Problemas resolvidos",
    group: "conhecimento",
    weight: 2,
    researchHint: "Listar ao menos 2 problemas concretos de engenharia que este conceito resolve.",
    evaluate: (input) => {
      const count = countNonEmptyStrings(input.problemsSolved);
      return count >= 1
        ? { filled: true, reason: `${count} problema(s) documentado(s).` }
        : { filled: false, reason: "Nenhum problema concreto mapeado." };
    },
  },
  {
    key: "whenToUse",
    label: "Quando usar",
    group: "conhecimento",
    weight: 1,
    researchHint: "Especificar critérios práticos para escolher esta abordagem.",
    evaluate: (input) => {
      const count = countNonEmptyStrings(input.whenToUse);
      return count >= 1
        ? { filled: true, reason: `${count} critério(s) de uso documentado(s).` }
        : { filled: false, reason: "Faltam critérios de quando utilizar." };
    },
  },
  {
    key: "whenNotToUse",
    label: "Quando não usar",
    group: "conhecimento",
    weight: 1,
    researchHint: "Documentar anti-padrões e cenários onde outra técnica é superior.",
    evaluate: (input) => {
      const count = countNonEmptyStrings(input.whenNotToUse);
      return count >= 1
        ? { filled: true, reason: `${count} cenário(s) de contra-indicação documentado(s).` }
        : { filled: false, reason: "Faltam cenários de quando evitar o conceito." };
    },
  },
  {
    key: "advantages",
    label: "Vantagens",
    group: "conhecimento",
    weight: 1,
    researchHint: "Listar ganhos objetivos (performance, qualidade visual, manutenção, etc.).",
    evaluate: (input) => {
      const count = countNonEmptyStrings(input.advantages);
      return count >= 1
        ? { filled: true, reason: `${count} vantagem(ns) registrada(s).` }
        : { filled: false, reason: "Faltam vantagens técnicas registradas." };
    },
  },
  {
    key: "limitations",
    label: "Limitações e trade-offs",
    group: "conhecimento",
    weight: 1,
    researchHint: "Apontar custos computacionais, artefatos conhecidos ou restrições.",
    evaluate: (input) => {
      const count = countNonEmptyStrings(input.limitations);
      return count >= 1
        ? { filled: true, reason: `${count} limitação(ões) documentada(s).` }
        : { filled: false, reason: "Faltam limitações e trade-offs." };
    },
  },
  {
    key: "applications",
    label: "Aplicações práticas",
    group: "conhecimento",
    weight: 1,
    researchHint: "Citar casos de uso reais em produtos, jogos, simulações ou sistemas.",
    evaluate: (input) => {
      const count = countNonEmptyStrings(input.applications);
      return count >= 1
        ? { filled: true, reason: `${count} aplicação(ões) real(is) mapeada(s).` }
        : { filled: false, reason: "Faltam exemplos de aplicações práticas." };
    },
  },
  {
    key: "technologies",
    label: "Tecnologias relacionadas",
    group: "implementacao",
    weight: 1,
    researchHint: "Mapear APIs, engines ou runtimes onde o conceito é aplicado (ex: WebGPU, WebGL2).",
    evaluate: (input) => {
      const count = countNonEmptyStrings(input.technologies);
      return count >= 1
        ? { filled: true, reason: `${count} tecnologia(s) vinculada(s).` }
        : { filled: false, reason: "Nenhuma tecnologia relacionada listada." };
    },
  },
  {
    key: "libraries",
    label: "Bibliotecas e pacotes",
    group: "implementacao",
    weight: 1,
    researchHint: "Adicionar bibliotecas reais com ecossistema e link oficial verificável.",
    evaluate: (input) => {
      const count = Array.isArray(input.libraries)
        ? input.libraries.filter((lib) => hasText(lib?.name) && hasText(lib?.ecosystem)).length
        : 0;
      return count >= 1
        ? { filled: true, reason: `${count} biblioteca(s) real(is) registrada(s).` }
        : { filled: false, reason: "Nenhuma biblioteca de referência cadastrada." };
    },
  },
  {
    key: "languages",
    label: "Linguagens compatíveis",
    group: "implementacao",
    weight: 1,
    researchHint: "Indicar linguagens usuais (ex: TypeScript, GLSL, WGSL, C++, Rust).",
    evaluate: (input) => {
      const count = countNonEmptyStrings(input.languages);
      return count >= 1
        ? { filled: true, reason: `${count} linguagem(ns) mapeada(s).` }
        : { filled: false, reason: "Faltam linguagens compatíveis." };
    },
  },
  {
    key: "codeExample",
    label: "Exemplo de código",
    group: "implementacao",
    weight: 2,
    researchHint: "Incluir um trecho mínimo funcional e idiomático ilustrando o núcleo da técnica.",
    evaluate: (input) =>
      hasText(input.codeExample, 20)
        ? {
            filled: true,
            reason: hasText(input.codeLanguage)
              ? `Exemplo em ${input.codeLanguage?.trim()} preenchido.`
              : "Exemplo de código preenchido.",
          }
        : { filled: false, reason: "Falta exemplo de código mínimo funcional." },
  },
  {
    key: "aiBasicPrompt",
    label: "Prompt básico para IA",
    group: "ia",
    weight: 2,
    researchHint: "Criar uma instrução direta e reutilizável para acionar o conceito com uma IA.",
    evaluate: (input) =>
      hasText(input.aiBasicPrompt, 20)
        ? { filled: true, reason: "Prompt básico estruturado disponível." }
        : { filled: false, reason: "Falta prompt básico para instruir modelos de IA." },
  },
  {
    key: "aiAdvancedPrompt",
    label: "Prompt avançado para IA",
    group: "ia",
    weight: 2,
    researchHint: "Criar instrução detalhada com restrições de arquitetura, parâmetros e critérios de aceite.",
    evaluate: (input) =>
      hasText(input.aiAdvancedPrompt, 40)
        ? { filled: true, reason: "Prompt avançado com especificações técnicas disponível." }
        : { filled: false, reason: "Falta prompt avançado para cenários de produção." },
  },
  {
    key: "aiKeywords",
    label: "Palavras-chave técnicas (IA)",
    group: "ia",
    weight: 1,
    researchHint: "Listar termos técnicos exatos (EN/PT) que aumentam precisão em prompts.",
    evaluate: (input) => {
      const count = countNonEmptyStrings(input.aiKeywords);
      return count >= 1
        ? { filled: true, reason: `${count} palavra(s)-chave para prompts registrada(s).` }
        : { filled: false, reason: "Faltam palavras-chave técnicas para prompts." };
    },
  },
  {
    key: "aiCaveats",
    label: "Cuidados e armadilhas para IA",
    group: "ia",
    weight: 1,
    researchHint: "Documentar erros comuns que LLMs cometem ao implementar este conceito.",
    evaluate: (input) => {
      const count = countNonEmptyStrings(input.aiCaveats);
      return count >= 1
        ? { filled: true, reason: `${count} cuidado(s) de implementação documentado(s).` }
        : { filled: false, reason: "Faltam alertas sobre armadilhas comuns em código gerado por IA." };
    },
  },
  {
    key: "tags",
    label: "Tags de classificação",
    group: "curadoria",
    weight: 1,
    researchHint: "Associar tags transversais para descoberta por domínio e técnica.",
    evaluate: (input) => {
      const count =
        typeof input.tagsCount === "number"
          ? input.tagsCount
          : Array.isArray(input.tags)
            ? input.tags.length
            : 0;
      return count >= 1
        ? { filled: true, reason: `${count} tag(s) associada(s).` }
        : { filled: false, reason: "Nenhuma tag associada ao conceito." };
    },
  },
  {
    key: "references",
    label: "Referências verificáveis",
    group: "curadoria",
    weight: 2,
    researchHint: "Anexar documentação oficial, paper clássico ou repositório de referência verificável.",
    evaluate: (input) => {
      const total =
        typeof input.referencesCount === "number"
          ? input.referencesCount
          : Array.isArray(input.references)
            ? input.references.length
            : 0;
      const verified =
        typeof input.verifiedReferencesCount === "number"
          ? input.verifiedReferencesCount
          : Array.isArray(input.references)
            ? input.references.filter((ref) => Boolean(ref?.verified)).length
            : 0;

      if (total >= 1) {
        return {
          filled: true,
          reason:
            verified > 0
              ? `${total} referência(s) registrada(s) (${verified} verificada(s)).`
              : `${total} referência(s) registrada(s) (aguardando verificação).`,
        };
      }
      return {
        filled: false,
        reason: "Nenhuma fonte técnica verificável anexada.",
      };
    },
  },
  {
    key: "relations",
    label: "Conexões no grafo",
    group: "curadoria",
    weight: 1,
    researchHint: "Conectar pré-requisitos, técnicas complementares ou alternativas no Knowledge Graph.",
    evaluate: (input) => {
      const count =
        typeof input.relationsCount === "number"
          ? input.relationsCount
          : Array.isArray(input.relations)
            ? input.relations.length
            : 0;
      return count >= 1
        ? { filled: true, reason: `${count} relação(ões) mapeada(s) no grafo.` }
        : { filled: false, reason: "Conceito isolado; faltam relações no grafo." };
    },
  },
];

function resolveTier(percentage: number): CompletenessTier {
  if (percentage >= 90) return "completo";
  if (percentage >= 70) return "bom";
  if (percentage >= 40) return "parcial";
  return "incompleto";
}

export function calculateCompleteness(input: CompletenessInput): CompletenessReport {
  let earnedWeight = 0;
  let totalWeight = 0;

  const fields: CompletenessFieldStatus[] = COMPLETENESS_RULES.map((rule) => {
    const { filled, reason } = rule.evaluate(input);
    totalWeight += rule.weight;
    if (filled) {
      earnedWeight += rule.weight;
    }

    return {
      key: rule.key,
      label: rule.label,
      group: rule.group,
      groupLabel: GROUP_LABELS[rule.group],
      weight: rule.weight,
      filled,
      reason,
      researchHint: rule.researchHint,
    };
  });

  const filledFields = fields.filter((field) => field.filled);
  const pendingFields = fields.filter((field) => !field.filled);
  const percentage = totalWeight > 0 ? Math.round((earnedWeight / totalWeight) * 100) : 0;

  const groups: CompletenessGroupSummary[] = GROUP_ORDER.map((groupKey) => {
    const groupFields = fields.filter((f) => f.group === groupKey);
    const groupFilled = groupFields.filter((f) => f.filled);
    const groupTotalWeight = groupFields.reduce((acc, f) => acc + f.weight, 0);
    const groupEarnedWeight = groupFilled.reduce((acc, f) => acc + f.weight, 0);

    return {
      group: groupKey,
      label: GROUP_LABELS[groupKey],
      filledCount: groupFilled.length,
      totalCount: groupFields.length,
      percentage:
        groupTotalWeight > 0
          ? Math.round((groupEarnedWeight / groupTotalWeight) * 100)
          : 0,
    };
  });

  return {
    percentage,
    tier: resolveTier(percentage),
    filledCount: filledFields.length,
    pendingCount: pendingFields.length,
    totalCount: fields.length,
    earnedWeight,
    totalWeight,
    fields,
    filledFields,
    pendingFields,
    groups,
  };
}
