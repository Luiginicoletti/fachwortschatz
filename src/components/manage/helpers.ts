export function slugifyText(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

export function parseLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function parseCommaOrLineList(raw: string): string[] {
  return raw
    .split(/[\r\n,]+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

export function extractApiError(payload: unknown, fallback: string): string {
  if (!payload || typeof payload !== "object") return fallback;
  const obj = payload as Record<string, unknown>;
  const baseMessage =
    typeof obj.error === "string" && obj.error.trim() ? obj.error : fallback;

  if (Array.isArray(obj.details) && obj.details.length > 0) {
    const first = obj.details[0] as Record<string, unknown> | undefined;
    if (first && typeof first.message === "string") {
      const path =
        typeof first.path === "string" && first.path ? `${first.path}: ` : "";
      return `${baseMessage} (${path}${first.message})`;
    }
  }

  return baseMessage;
}

export const CATEGORY_COLOR_PALETTE = [
  "#6BA4FF",
  "#38B97E",
  "#C084FC",
  "#E2A83B",
  "#F07178",
  "#38BDF8",
  "#FB923C",
  "#F472B6",
  "#A3E635",
  "#D4A373",
  "#2DD4BF",
  "#94A3B8",
  "#818CF8",
  "#E5C07B",
] as const;

export const CATEGORY_ICON_OPTIONS = [
  "Layers",
  "Boxes",
  "Mountain",
  "Sparkles",
  "Sun",
  "Atom",
  "Waves",
  "Activity",
  "Cpu",
  "BrainCircuit",
  "Volume2",
  "Network",
  "Globe",
  "Sigma",
  "Code2",
  "Compass",
  "Database",
  "FileCode2",
  "GitBranch",
  "Terminal",
  "Wrench",
] as const;

export function buildJsonTemplate(sampleCategorySlug = "geometria-matematica-3d"): string {
  const template = {
    version: "1.0",
    exportedAt: new Date().toISOString(),
    categories: [],
    concepts: [
      {
        slug: "exemplo-bvh-spatial-index",
        name: "Bounding Volume Hierarchy",
        ptName: "Hierarquia de Volumes Envolventes",
        acronym: "BVH",
        categorySlug: sampleCategorySlug,
        conceptType: "estrutura_dados",
        complexity: "intermediario",
        editorialStatus: "rascunho",
        summary:
          "Árvore hierárquica de volumes envolventes (geralmente AABBs) para acelerar consultas espaciais como raycasting e detecção de colisão.",
        technicalExplanation:
          "Organiza primitivas geométricas em uma árvore binária onde cada nó armazena o volume envolvente mínimo dos filhos, reduzindo consultas de O(n) para O(log n) no caso médio.",
        howItWorks:
          "Subdivide o conjunto de primitivas usando heurísticas como Surface Area Heuristic (SAH) e descarta subárvores inteiras cujo volume não intersecta o raio ou consulta.",
        problemsSolved: [
          "Raycasting lento em malhas com dezenas de milhares de triângulos",
          "Broad-phase de colisão em cenas 3D densas",
        ],
        whenToUse: [
          "Consultas repetidas de raio ou proximidade em geometria estática ou semi-estática",
        ],
        whenNotToUse: [
          "Poucas primitivas (< 100) onde o custo de travessia excede o teste linear",
        ],
        advantages: [
          "Travessia rápida com boa localidade de cache em layout linearizado",
        ],
        limitations: [
          "Reconstrução custosa quando todas as primitivas deformam a cada frame",
        ],
        applications: [
          "Raytracing",
          "Picking 3D em cenas complexas",
          "Broad-phase de motores de física",
        ],
        technologies: ["Three.js", "WebGL", "WebGPU"],
        libraries: [
          {
            name: "three-mesh-bvh",
            ecosystem: "JavaScript / Three.js",
            url: "https://github.com/gkjohnson/three-mesh-bvh",
          },
        ],
        languages: ["TypeScript", "C++", "WGSL"],
        codeExample: null,
        codeLanguage: "ts",
        visualDemoKey: null,
        aiBasicPrompt:
          "Implemente uma BVH binária baseada em AABB para acelerar raycasting em uma malha indexada.",
        aiAdvancedPrompt:
          "Projete uma BVH linearizada (LBVH/SAH) em TypedArrays com travessia iterativa sem recursão e benchmark contra raycast linear.",
        aiKeywords: ["BVH", "AABB", "SAH", "ray-box intersection", "spatial indexing"],
        aiCaveats: [
          "Evitar alocação de objetos por nó durante a travessia de raios no loop de renderização.",
        ],
        tags: ["espacial", "raycasting", "otimizacao"],
        references: [
          {
            title: "Physically Based Rendering — Bounding Volume Hierarchies",
            url: "https://pbr-book.org/4ed/Primitives_and_Intersection_Acceleration/Bounding_Volume_Hierarchies",
            kind: "docs",
            sourceName: "PBRT 4th Ed.",
            verified: true,
          },
        ],
      },
    ],
    relations: [],
    recipes: [],
  };

  return JSON.stringify(template, null, 2);
}

export function buildCsvTemplate(sampleCategorySlug = "geometria-matematica-3d"): string {
  const header = [
    "slug",
    "name",
    "ptName",
    "acronym",
    "categorySlug",
    "conceptType",
    "complexity",
    "editorialStatus",
    "summary",
    "technicalExplanation",
    "howItWorks",
    "problemsSolved",
    "whenToUse",
    "whenNotToUse",
    "advantages",
    "limitations",
    "applications",
    "technologies",
    "languages",
    "aiBasicPrompt",
    "aiAdvancedPrompt",
    "aiKeywords",
    "aiCaveats",
    "tags",
  ].join(",");

  const sampleRow = [
    "exemplo-bvh-spatial-index",
    '"Bounding Volume Hierarchy"',
    '"Hierarquia de Volumes Envolventes"',
    "BVH",
    sampleCategorySlug,
    "estrutura_dados",
    "intermediario",
    "rascunho",
    '"Árvore hierárquica de volumes envolventes para acelerar raycasting e colisões."',
    '"Organiza primitivas em árvore de AABBs reduzindo consultas espaciais para O(log n)."',
    '"Particiona primitivas via SAH e descarta subárvores sem interseção."',
    '"Raycasting lento em malhas densas | Broad-phase de colisão"',
    '"Cenas estáticas ou semi-estáticas com muitas primitivas"',
    '"Geometrias triviais com menos de 100 triângulos"',
    '"Travessia rápida em layout linearizado"',
    '"Reconstrução cara para malhas totalmente deformáveis"',
    '"Raytracing | Picking 3D | Física"',
    '"Three.js | WebGPU"',
    '"TypeScript | C++"',
    '"Implemente uma BVH de AABBs para acelerar raycasting."',
    '"Implemente travessia iterativa sem alocações por frame com benchmark."',
    '"BVH | AABB | SAH | spatial indexing"',
    '"Não alocar vetores temporários dentro da travessia de nós."',
    '"espacial | raycasting | otimizacao"',
  ].join(",");

  return `${header}\n${sampleRow}\n`;
}

export function triggerTextDownload(
  content: string,
  filename: string,
  mimeType: string,
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
