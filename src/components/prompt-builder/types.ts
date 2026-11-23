import type { ComplexityLevel, ConceptType, EditorialStatus } from "@/domain/enums";
import type {
  GeneratedPromptOutput,
  PromptBuilderMode,
} from "@/services/prompt-builder/generator";

export interface PromptBuilderCatalogItem {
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
  technologies: string[];
  aiKeywords: string[];
}

export interface PromptBuilderCategoryOption {
  id: string;
  slug: string;
  name: string;
  accentColor: string;
}

export interface PromptBuilderApiResponse extends GeneratedPromptOutput {
  selectedConcepts: Array<{
    id: string;
    slug: string;
    name: string;
    ptName: string;
    categoryName: string;
    categoryAccentColor: string;
  }>;
  missingSlugs: string[];
}

export interface StackPreset {
  id: string;
  label: string;
  value: string;
}

export const STACK_PRESETS: StackPreset[] = [
  {
    id: "three-ts",
    label: "Three.js + TypeScript",
    value: "TypeScript, Three.js (WebGLRenderer), GLSL",
  },
  {
    id: "r3f",
    label: "React Three Fiber",
    value: "React 19, TypeScript, React Three Fiber, Drei, Three.js",
  },
  {
    id: "webgpu",
    label: "WebGPU + WGSL/TSL",
    value: "TypeScript, Three.js WebGPURenderer, TSL/WGSL, WebGPU",
  },
  {
    id: "glsl",
    label: "GLSL",
    value: "GLSL ES 3.00, WebGL2, TypeScript",
  },
  {
    id: "unity",
    label: "Unity / C#",
    value: "Unity, C#, HLSL / Shader Graph, URP",
  },
  {
    id: "custom",
    label: "Genérico / Custom",
    value: "",
  },
];

export const PROMPT_MODE_OPTIONS: Array<{
  value: PromptBuilderMode;
  label: string;
  description: string;
}> = [
  {
    value: "concise",
    label: "Conciso",
    description: "Diretriz enxuta focada em papel e checklist essencial.",
  },
  {
    value: "detailed",
    label: "Detalhado",
    description: "Inclui mecanismos, critérios de uso e prompts base.",
  },
  {
    value: "architecture",
    label: "Arquitetura",
    description: "Profundidade máxima com diretrizes avançadas e restrições.",
  },
];
