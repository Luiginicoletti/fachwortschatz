export const CONCEPT_TYPES = [
  "algoritmo",
  "tecnica",
  "fenomeno_fisico",
  "tecnologia",
  "padrao_arquitetural",
  "metodo_matematico",
  "estrutura_dados",
  "ferramenta",
] as const;

export type ConceptType = (typeof CONCEPT_TYPES)[number];

export const CONCEPT_TYPE_META: Record<
  ConceptType,
  { label: string; shortLabel: string; description: string }
> = {
  algoritmo: {
    label: "Algoritmo",
    shortLabel: "Algoritmo",
    description: "Procedimento computacional passo a passo com complexidade e garantias definidas.",
  },
  tecnica: {
    label: "Técnica",
    shortLabel: "Técnica",
    description: "Abordagem prática de engenharia ou renderização aplicada a um problema específico.",
  },
  fenomeno_fisico: {
    label: "Fenômeno Físico",
    shortLabel: "Física",
    description: "Princípio físico ou óptico modelado computacionalmente.",
  },
  tecnologia: {
    label: "Tecnologia",
    shortLabel: "Tecnologia",
    description: "API, especificação, pipeline ou runtime estabelecido.",
  },
  padrao_arquitetural: {
    label: "Padrão Arquitetural",
    shortLabel: "Padrão",
    description: "Estrutura recorrente para organizar sistemas, dados ou concorrência.",
  },
  metodo_matematico: {
    label: "Método Matemático",
    shortLabel: "Matemática",
    description: "Formulação algébrica, geométrica ou numérica aplicada à computação.",
  },
  estrutura_dados: {
    label: "Estrutura de Dados",
    shortLabel: "Estrutura",
    description: "Organização de dados em memória para consulta, indexação ou particionamento.",
  },
  ferramenta: {
    label: "Ferramenta",
    shortLabel: "Ferramenta",
    description: "Utilitário, engine, compilador ou instrumento de análise e desenvolvimento.",
  },
};

export const COMPLEXITY_LEVELS = [
  "basico",
  "intermediario",
  "avancado",
] as const;

export type ComplexityLevel = (typeof COMPLEXITY_LEVELS)[number];

export const COMPLEXITY_META: Record<
  ComplexityLevel,
  { label: string; level: 1 | 2 | 3; color: string }
> = {
  basico: {
    label: "Básico",
    level: 1,
    color: "#38B97E",
  },
  intermediario: {
    label: "Intermediário",
    level: 2,
    color: "#E2A83B",
  },
  avancado: {
    label: "Avançado",
    level: 3,
    color: "#E06C75",
  },
};

export const EDITORIAL_STATUSES = [
  "rascunho",
  "em_validacao",
  "verificado",
  "publicado",
] as const;

export type EditorialStatus = (typeof EDITORIAL_STATUSES)[number];

export const EDITORIAL_STATUS_META: Record<
  EditorialStatus,
  { label: string; color: string; description: string }
> = {
  rascunho: {
    label: "Rascunho",
    color: "#7D8596",
    description: "Entrada inicial em construção; requer validação técnica.",
  },
  em_validacao: {
    label: "Em Validação",
    color: "#E2A83B",
    description: "Conteúdo preenchido aguardando revisão de referências e precisão.",
  },
  verificado: {
    label: "Verificado",
    color: "#6BA4FF",
    description: "Precisão técnica e referências checadas.",
  },
  publicado: {
    label: "Publicado",
    color: "#38B97E",
    description: "Entrada curada, verificada e pronta para referência e uso em produção.",
  },
};

export const MASTERY_STATUSES = [
  "nao_estudado",
  "quero_aprender",
  "estudando",
  "conheco",
  "implementei",
] as const;

export type MasteryStatus = (typeof MASTERY_STATUSES)[number];

export const MASTERY_STATUS_META: Record<
  MasteryStatus,
  { label: string; color: string; order: number }
> = {
  nao_estudado: {
    label: "Não Estudado",
    color: "#636A78",
    order: 0,
  },
  quero_aprender: {
    label: "Quero Aprender",
    color: "#6BA4FF",
    order: 1,
  },
  estudando: {
    label: "Estudando",
    color: "#E2A83B",
    order: 2,
  },
  conheco: {
    label: "Conheço",
    color: "#38B97E",
    order: 3,
  },
  implementei: {
    label: "Implementei",
    color: "#F1F3F7",
    order: 4,
  },
};

export const RELATION_TYPES = [
  "related",
  "complementary",
  "alternative",
  "prerequisite",
  "used_with",
] as const;

export type RelationType = (typeof RELATION_TYPES)[number];

export const RELATION_TYPE_META: Record<
  RelationType,
  { label: string; inverseLabel: string; color: string; dashed: boolean }
> = {
  prerequisite: {
    label: "Pré-requisito",
    inverseLabel: "Requerido por",
    color: "#E2A83B",
    dashed: false,
  },
  used_with: {
    label: "Usado com",
    inverseLabel: "Usado com",
    color: "#6BA4FF",
    dashed: false,
  },
  complementary: {
    label: "Complementar",
    inverseLabel: "Complementar",
    color: "#38B97E",
    dashed: false,
  },
  alternative: {
    label: "Alternativa",
    inverseLabel: "Alternativa",
    color: "#E06C75",
    dashed: true,
  },
  related: {
    label: "Relacionado",
    inverseLabel: "Relacionado",
    color: "#7D8596",
    dashed: true,
  },
};

export const REFERENCE_KINDS = [
  "docs",
  "article",
  "paper",
  "video",
  "repo",
] as const;

export type ReferenceKind = (typeof REFERENCE_KINDS)[number];

export const REFERENCE_KIND_META: Record<
  ReferenceKind,
  { label: string }
> = {
  docs: { label: "Documentação" },
  article: { label: "Artigo" },
  paper: { label: "Artigo Científico" },
  video: { label: "Vídeo" },
  repo: { label: "Repositório" },
};
