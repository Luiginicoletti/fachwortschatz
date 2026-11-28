import { and, asc, eq, inArray, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  conceptRelations,
  concepts,
  conceptTags,
  tags,
  type CategoryRow,
  type ConceptRow,
} from "@/db/schema";
import { isUuid } from "@/db/repositories/concepts.repo";
import type { Tag } from "@/domain/types";
import {
  DEFAULT_LOCALE,
  localizeCategoryName,
  localizeRelationDescription,
  type Locale,
} from "@/i18n";
import { CATEGORIES_EN, CONCEPTS_EN } from "@/i18n/content-en";
import type {
  SearchMode,
  SearchProvider,
  SearchQuery,
  SearchRelevantRelation,
  SearchResponse,
  SearchResult,
} from "./provider";

interface DomainSynonymRule {
  id: string;
  label: string;
  labelEn: string;
  triggers: string[];
  boostSlugs: string[];
  boostTerms: string[];
}

const STOP_WORDS = new Set([
  // PT-BR
  "a",
  "ao",
  "aos",
  "as",
  "com",
  "como",
  "criar",
  "construir",
  "da",
  "das",
  "de",
  "desenvolver",
  "do",
  "dos",
  "e",
  "em",
  "entre",
  "esta",
  "este",
  "eu",
  "fazer",
  "gerar",
  "implementar",
  "mais",
  "mas",
  "meu",
  "minha",
  "muito",
  "na",
  "nas",
  "no",
  "nos",
  "o",
  "os",
  "ou",
  "para",
  "pelo",
  "pela",
  "por",
  "preciso",
  "qual",
  "quais",
  "quando",
  "que",
  "quero",
  "sem",
  "ser",
  "simular",
  "sistema",
  "sobre",
  "tecnica",
  "tecnicas",
  "ter",
  "um",
  "uma",
  "umas",
  "uns",
  "usar",
  // EN
  "a",
  "an",
  "and",
  "are",
  "build",
  "can",
  "create",
  "do",
  "for",
  "from",
  "how",
  "i",
  "in",
  "into",
  "is",
  "make",
  "my",
  "of",
  "on",
  "or",
  "render",
  "simulate",
  "that",
  "the",
  "this",
  "to",
  "use",
  "using",
  "want",
  "with",
  "without",
]);

const SHORT_TECHNICAL_TOKENS = new Set([
  "3d",
  "2d",
  "ai",
  "ia",
  "ik",
  "fk",
  "uv",
  "a*",
]);

const DOMAIN_SYNONYM_RULES: DomainSynonymRule[] = [
  {
    id: "vegetacao-distribuicao",
    label: "Vegetação e Distribuição Espacial",
    labelEn: "Vegetation & Spatial Distribution",
    triggers: [
      "arvore",
      "arvores",
      "vegetacao",
      "floresta",
      "mata",
      "planta",
      "plantas",
      "grama",
      "pedra",
      "pedras",
      "rocha",
      "rochas",
      "espalhar",
      "distribuir",
      "aglomeracao",
      "sobrepor",
      "tree",
      "trees",
      "foliage",
      "forest",
      "vegetation",
      "scatter",
      "placement",
    ],
    boostSlugs: [
      "poisson-disk-sampling",
      "gpu-instancing",
      "level-of-detail",
      "frustum-culling",
      "perlin-noise",
    ],
    boostTerms: [
      "poisson",
      "l-system",
      "instancing",
      "blue noise",
      "bridson",
      "lod",
      "espacamento",
    ],
  },
  {
    id: "agua-oceano-fluidos",
    label: "Água, Oceano e Superfícies Líquidas",
    labelEn: "Water, Ocean & Liquid Surfaces",
    triggers: [
      "agua",
      "oceano",
      "mar",
      "lago",
      "rio",
      "piscina",
      "onda",
      "ondas",
      "espuma",
      "caustica",
      "causticas",
      "caustics",
      "liquido",
      "fluido",
      "fluidos",
      "water",
      "ocean",
      "sea",
      "pool",
      "wave",
      "waves",
      "fluid",
      "foam",
      "refracao",
    ],
    boostSlugs: [
      "gerstner-waves",
      "fresnel-effect",
      "screen-space-reflections",
      "fast-fourier-transform",
      "advection",
      "curl-noise",
      "depth-texture",
      "render-targets",
      "vertex-shader",
      "image-based-lighting",
    ],
    boostTerms: [
      "gerstner",
      "caustics",
      "fresnel",
      "ssr",
      "fft",
      "advection",
      "refraction",
      "ondas",
      "reflexao",
    ],
  },
  {
    id: "terreno-montanha-erosao",
    label: "Terreno Procedural, Relevo e Erosão",
    labelEn: "Procedural Terrain, Elevation & Erosion",
    triggers: [
      "terreno",
      "montanha",
      "montanhas",
      "relevo",
      "ilha",
      "mapa",
      "erosao",
      "vale",
      "encosta",
      "altura",
      "penhasco",
      "bioma",
      "heightmap",
      "terrain",
      "mountain",
      "mountains",
      "landscape",
      "erosion",
      "cliff",
      "procedural",
      "noise",
      "ruido",
    ],
    boostSlugs: [
      "fractal-brownian-motion",
      "perlin-noise",
      "hydraulic-erosion",
      "delaunay-triangulation",
      "domain-warping",
      "triplanar-mapping",
      "poisson-disk-sampling",
      "voronoi-diagram",
    ],
    boostTerms: [
      "fbm",
      "perlin",
      "hydraulic",
      "delaunay",
      "triplanar",
      "warping",
      "oitavas",
      "sedimento",
    ],
  },
  {
    id: "veiculo-suspensao-pneu",
    label: "Veículos, Suspensão e Dinâmica Automotiva",
    labelEn: "Vehicles, Suspension & Automotive Dynamics",
    triggers: [
      "carro",
      "carros",
      "veiculo",
      "veiculos",
      "automovel",
      "suspensao",
      "pneu",
      "pneus",
      "roda",
      "rodas",
      "mola",
      "amortecedor",
      "chassi",
      "offroad",
      "off-road",
      "4x4",
      "dirigir",
      "car",
      "vehicle",
      "suspension",
      "tire",
      "wheel",
      "chassis",
      "pacejka",
    ],
    boostSlugs: [
      "spring-damper-system",
      "raycast-suspension",
      "rigid-body-dynamics",
      "continuous-collision-detection",
      "raycasting",
      "fixed-update-loop",
    ],
    boostTerms: [
      "spring-damper",
      "pacejka",
      "rigid-body",
      "raycast",
      "suspension",
      "amortecimento",
      "hooke",
    ],
  },
  {
    id: "destruicao-fratura",
    label: "Destruição, Quebra e Fratura Geométrica",
    labelEn: "Destruction, Shattering & Geometric Fracture",
    triggers: [
      "destruicao",
      "destruir",
      "quebra",
      "quebrar",
      "fratura",
      "estilhacar",
      "rachar",
      "rachadura",
      "fragmento",
      "fragmentos",
      "pedacos",
      "destruction",
      "fracture",
      "shatter",
      "break",
      "crack",
      "voronoi",
    ],
    boostSlugs: [
      "voronoi-diagram",
      "delaunay-triangulation",
      "rigid-body-dynamics",
      "signed-distance-field",
    ],
    boostTerms: [
      "voronoi-fracturing",
      "voronoi",
      "fracture",
      "celulas",
      "tesselacao",
    ],
  },
  {
    id: "cardume-comportamento-coletivo",
    label: "Cardumes, Bandos e Comportamento Coletivo",
    labelEn: "Flocking, Swarms & Collective Behavior",
    triggers: [
      "peixe",
      "peixes",
      "cardume",
      "bando",
      "passaro",
      "passaros",
      "grupo",
      "multidao",
      "enxame",
      "coletivo",
      "rebanho",
      "fish",
      "flock",
      "flocking",
      "swarm",
      "crowd",
      "school",
      "boids",
      "agent",
    ],
    boostSlugs: [
      "boids-algorithm",
      "steering-behaviors",
      "gpu-instancing",
      "finite-state-machine",
      "data-oriented-design",
    ],
    boostTerms: [
      "boids",
      "steering",
      "flow-field",
      "coesao",
      "separacao",
      "alinhamento",
    ],
  },
  {
    id: "performance-fps-escala",
    label: "Performance, 60 FPS e Renderização em Larga Escala",
    labelEn: "Performance, 60 FPS & Large-Scale Rendering",
    triggers: [
      "fps",
      "60fps",
      "performance",
      "desempenho",
      "otimizacao",
      "otimizar",
      "milhares",
      "milhoes",
      "muitos",
      "lento",
      "travando",
      "gargalo",
      "draw",
      "calls",
      "drawcall",
      "drawcalls",
      "gpu",
      "memoria",
      "gc",
      "lag",
      "optimize",
      "thousands",
      "culling",
      "batching",
      "compute",
    ],
    boostSlugs: [
      "gpu-instancing",
      "level-of-detail",
      "frustum-culling",
      "webgpu",
      "data-oriented-design",
      "entity-component-system",
      "object-pooling",
      "on-demand-rendering",
    ],
    boostTerms: [
      "instancing",
      "lod",
      "compute",
      "culling",
      "batching",
      "pooling",
      "cache",
      "ecs",
    ],
  },
  {
    id: "iluminacao-materiais-pbr",
    label: "Iluminação, Reflexos e Materiais PBR",
    labelEn: "Lighting, Reflections & PBR Materials",
    triggers: [
      "luz",
      "iluminacao",
      "reflexo",
      "reflexos",
      "espelho",
      "vidro",
      "metal",
      "verniz",
      "material",
      "materiais",
      "textura",
      "texturas",
      "pbr",
      "realista",
      "fotorealista",
      "hdri",
      "exposicao",
      "cores",
      "lighting",
      "reflection",
      "reflections",
      "material",
      "shader",
      "roughness",
      "metalness",
      "clearcoat",
      "estetica",
      "cinematografico",
    ],
    boostSlugs: [
      "physically-based-rendering",
      "metalness-roughness-workflow",
      "image-based-lighting",
      "screen-space-reflections",
      "path-tracing",
      "tone-mapping",
      "fresnel-effect",
      "normal-mapping",
      "parallax-mapping",
      "triplanar-mapping",
    ],
    boostTerms: [
      "pbr",
      "ibl",
      "ssr",
      "hdri",
      "brdf",
      "tone mapping",
      "normal map",
      "fresnel",
    ],
  },
  {
    id: "ia-pathfinding-agentes",
    label: "Navegação, Pathfinding e Decisão de IA",
    labelEn: "Navigation, Pathfinding & AI Decision-Making",
    triggers: [
      "caminho",
      "rota",
      "navegacao",
      "labirinto",
      "inimigo",
      "inimigos",
      "npc",
      "npcs",
      "agente",
      "agentes",
      "decisao",
      "patrulha",
      "perseguir",
      "fugir",
      "pathfinding",
      "navigation",
      "enemy",
      "decision",
      "grafo",
      "heuristica",
    ],
    boostSlugs: [
      "a-star-pathfinding",
      "dijkstra-algorithm",
      "finite-state-machine",
      "behavior-tree",
      "steering-behaviors",
    ],
    boostTerms: [
      "a-star",
      "dijkstra",
      "fsm",
      "behavior tree",
      "pathfinding",
      "heuristica",
    ],
  },
  {
    id: "audio-espacial-acustica",
    label: "Áudio Espacial e Acústica 3D",
    labelEn: "Spatial Audio & 3D Acoustics",
    triggers: [
      "som",
      "sons",
      "audio",
      "eco",
      "reverb",
      "reverberacao",
      "parede",
      "obstaculo",
      "motor",
      "espacial",
      "binaural",
      "acustica",
      "sound",
      "occlusion",
      "attenuation",
      "acoustics",
      "hrtf",
    ],
    boostSlugs: [
      "spatial-audio",
      "distance-attenuation",
      "audio-occlusion",
      "convolution-reverb",
      "fast-fourier-transform",
    ],
    boostTerms: [
      "hrtf",
      "binaural",
      "occlusion",
      "reverb",
      "attenuation",
      "web audio",
    ],
  },
  {
    id: "animacao-camera-trajetorias",
    label: "Animação Articulada e Trajetórias de Câmera",
    labelEn: "Articulated Animation & Camera Trajectories",
    triggers: [
      "animacao",
      "personagem",
      "braco",
      "perna",
      "pe",
      "mao",
      "esqueleto",
      "junta",
      "articulacao",
      "camera",
      "curva",
      "trajetoria",
      "trilho",
      "suave",
      "animation",
      "character",
      "limb",
      "skeleton",
      "spline",
      "cinematic",
      "ik",
    ],
    boostSlugs: [
      "inverse-kinematics",
      "catmull-rom-spline",
      "fixed-update-loop",
    ],
    boostTerms: ["ik", "fabrik", "spline", "catmull-rom", "trajetoria"],
  },
  {
    id: "particulas-efeitos-atmosfericos",
    label: "Partículas, Fumaça, Poeira e Turbulência",
    labelEn: "Particles, Smoke, Dust & Turbulence",
    triggers: [
      "particula",
      "particulas",
      "fumaca",
      "fogo",
      "poeira",
      "chuva",
      "neve",
      "vento",
      "turbulencia",
      "explosao",
      "smoke",
      "fire",
      "dust",
      "particles",
      "turbulence",
      "vortex",
    ],
    boostSlugs: [
      "particle-system",
      "curl-noise",
      "advection",
      "object-pooling",
      "gpu-instancing",
      "webgpu",
    ],
    boostTerms: ["particles", "curl noise", "advection", "emitter", "turbulencia"],
  },
  {
    id: "fisica-colisao-estabilidade",
    label: "Física de Corpos Rígidos, Colisão e Estabilidade",
    labelEn: "Rigid-Body Physics, Collision & Stability",
    triggers: [
      "fisica",
      "colisao",
      "colisoes",
      "atravessar",
      "tunelamento",
      "gravidade",
      "forca",
      "torque",
      "timestep",
      "projetil",
      "bala",
      "physics",
      "collision",
      "tunneling",
      "gravity",
      "rigidbody",
    ],
    boostSlugs: [
      "rigid-body-dynamics",
      "continuous-collision-detection",
      "fixed-update-loop",
      "spring-damper-system",
      "raycasting",
    ],
    boostTerms: ["ccd", "rigid body", "fixed timestep", "substep", "colisao"],
  },
  {
    id: "web3d-interacao-assets",
    label: "Web 3D, Three.js, Picking e Pós-processamento",
    labelEn: "Web 3D, Three.js, Picking & Post-Processing",
    triggers: [
      "threejs",
      "three",
      "webgl",
      "webgpu",
      "modelo",
      "modelos",
      "glb",
      "gltf",
      "clicar",
      "mouse",
      "selecionar",
      "cursor",
      "pos-processamento",
      "postprocessing",
      "bloom",
      "profundidade",
      "picking",
      "canvas",
      "browser",
      "navegador",
    ],
    boostSlugs: [
      "gltf-glb",
      "raycasting",
      "render-targets",
      "depth-texture",
      "on-demand-rendering",
      "webgpu",
      "vertex-shader",
    ],
    boostTerms: ["gltf", "raycast", "fbo", "render target", "depth", "three.js"],
  },
  {
    id: "matematica-espectral-otimizacao",
    label: "Análise Espectral, Monte Carlo e Otimização",
    labelEn: "Spectral Analysis, Monte Carlo & Optimization",
    triggers: [
      "frequencia",
      "espectro",
      "sinal",
      "probabilidade",
      "aleatorio",
      "amostragem",
      "integral",
      "minimo",
      "gradiente",
      "otimizacao",
      "spectrum",
      "frequency",
      "sampling",
      "monte",
      "carlo",
      "gradient",
      "fourier",
    ],
    boostSlugs: [
      "fast-fourier-transform",
      "fourier-transform",
      "monte-carlo-simulation",
      "gradient-descent",
      "poisson-disk-sampling",
    ],
    boostTerms: ["fft", "dft", "monte carlo", "gradient descent", "espectro"],
  },
];

export function normalizeText(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}*+-]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokenizeQuery(raw: string): string[] {
  const normalized = normalizeText(raw);
  if (!normalized) return [];

  const tokens = normalized.split(" ").filter((token) => {
    if (!token) return false;
    if (SHORT_TECHNICAL_TOKENS.has(token)) return true;
    if (token.length < 3) return false;
    return !STOP_WORDS.has(token);
  });

  // Fallback: if all tokens were stop words, keep non-empty normalized tokens >= 2 chars
  if (tokens.length === 0) {
    return normalized.split(" ").filter((token) => token.length >= 2);
  }

  return Array.from(new Set(tokens));
}

function tokenMatchesText(text: string, token: string): boolean {
  if (!text || !token) return false;
  if (text.includes(token)) return true;
  // Mild Portuguese/English plural stem fallback (e.g. arvores -> arvore, ondas -> onda)
  if (token.length >= 5 && token.endsWith("s")) {
    const stem = token.slice(0, -1);
    if (text.includes(stem)) return true;
  }
  return false;
}

function detectMatchingDomains(
  normalizedQuery: string,
  tokens: string[],
): DomainSynonymRule[] {
  const matched: DomainSynonymRule[] = [];

  for (const rule of DOMAIN_SYNONYM_RULES) {
    const hit = rule.triggers.some((trigger) => {
      if (trigger.includes("-") || trigger.includes(" ")) {
        return normalizedQuery.includes(trigger);
      }
      return tokens.some(
        (token) =>
          token === trigger ||
          (token.length >= 4 &&
            trigger.length >= 4 &&
            (token.startsWith(trigger) || trigger.startsWith(token))),
      );
    });

    if (hit) {
      matched.push(rule);
    }
  }

  return matched;
}

interface CandidateConcept {
  concept: ConceptRow;
  category: CategoryRow;
  tags: Tag[];
}

const MATCHED_FIELD_LABELS: Record<Locale, Record<string, string>> = {
  pt: {
    name: "nome",
    ptName: "nome PT-BR",
    summary: "resumo",
    aiKeywords: "palavras-chave IA",
    semanticDomain: "domínio semântico",
    problemsSolved: "problemas resolvidos",
    whenToUse: "quando usar",
    applications: "aplicações",
    tags: "tags",
    technologies: "tecnologias",
    category: "categoria",
    technicalExplanation: "explicação técnica",
    technicalSynonym: "sinônimo técnico",
  },
  en: {
    name: "name",
    ptName: "PT-BR name",
    summary: "summary",
    aiKeywords: "AI keywords",
    semanticDomain: "semantic domain",
    problemsSolved: "problems solved",
    whenToUse: "when to use",
    applications: "applications",
    tags: "tags",
    technologies: "technologies",
    category: "category",
    technicalExplanation: "technical explanation",
    technicalSynonym: "technical synonym",
  },
};

export class LocalSemanticSearchProvider implements SearchProvider {
  readonly name = "local-semantic-pt-en";

  async search(query: SearchQuery): Promise<SearchResponse> {
    const locale: Locale = query.locale ?? DEFAULT_LOCALE;
    const isEn = locale === "en";
    const sortLocale = isEn ? "en" : "pt-BR";
    const fieldLabels = MATCHED_FIELD_LABELS[locale];
    const domainLabelOf = (domain: DomainSynonymRule) =>
      isEn ? domain.labelEn : domain.label;

    const rawQuery = query.q.trim();
    const mode: SearchMode = query.mode === "problem" ? "problem" : "all";
    const limit = Math.min(Math.max(query.limit ?? 20, 1), 50);
    const normalizedQuery = normalizeText(rawQuery);
    const tokens = tokenizeQuery(rawQuery);

    if (!normalizedQuery) {
      return {
        query: rawQuery,
        normalizedQuery: "",
        mode,
        detectedDomains: [],
        expandedTerms: [],
        total: 0,
        results: [],
      };
    }

    const matchedDomains = detectMatchingDomains(normalizedQuery, tokens);
    const expandedTermsSet = new Set<string>();
    const slugBoostMap = new Map<string, DomainSynonymRule[]>();

    for (const domain of matchedDomains) {
      for (const term of domain.boostTerms) {
        expandedTermsSet.add(normalizeText(term));
      }
      for (const slug of domain.boostSlugs) {
        const list = slugBoostMap.get(slug) ?? [];
        list.push(domain);
        slugBoostMap.set(slug, list);
      }
    }

    const expandedTerms = Array.from(expandedTermsSet);

    // Fetch concepts with optional category/complexity pre-filtering
    const conditions: SQL[] = [];
    if (query.category) {
      if (isUuid(query.category)) {
        conditions.push(eq(concepts.categoryId, query.category));
      } else {
        conditions.push(eq(categories.slug, query.category));
      }
    }
    if (query.complexity) {
      conditions.push(eq(concepts.complexity, query.complexity));
    }

    const rows = await db
      .select({
        concept: concepts,
        category: categories,
      })
      .from(concepts)
      .innerJoin(categories, eq(categories.id, concepts.categoryId))
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(asc(concepts.name));

    if (rows.length === 0) {
      return {
        query: rawQuery,
        normalizedQuery,
        mode,
        detectedDomains: matchedDomains.map(domainLabelOf),
        expandedTerms,
        total: 0,
        results: [],
      };
    }

    const conceptIds = rows.map((r) => r.concept.id);
    const tagLinks = await db
      .select({
        conceptId: conceptTags.conceptId,
        tag: tags,
      })
      .from(conceptTags)
      .innerJoin(tags, eq(tags.id, conceptTags.tagId))
      .where(inArray(conceptTags.conceptId, conceptIds))
      .orderBy(asc(tags.name));

    const tagsByConcept = new Map<string, Tag[]>();
    for (const link of tagLinks) {
      const list = tagsByConcept.get(link.conceptId) ?? [];
      list.push({
        id: link.tag.id,
        slug: link.tag.slug,
        name: link.tag.name,
        color: link.tag.color,
      });
      tagsByConcept.set(link.conceptId, list);
    }

    const candidates: CandidateConcept[] = rows.map((row) => ({
      concept: row.concept,
      category: row.category,
      tags: tagsByConcept.get(row.concept.id) ?? [],
    }));

    const isProblemMode = mode === "problem";

    const scored: Array<{
      candidate: CandidateConcept;
      rawScore: number;
      matchedFields: string[];
      matchedProblems: string[];
      matchedDomainsForConcept: DomainSynonymRule[];
      exactNameMatch: boolean;
    }> = [];

    for (const candidate of candidates) {
      const { concept, category, tags: conceptTagList } = candidate;
      const enOverlay = CONCEPTS_EN[concept.slug];
      const catEnOverlay = CATEGORIES_EN[category.slug];

      const normName = normalizeText(concept.name);
      const normPtName = normalizeText(concept.ptName);
      const normAcronym = normalizeText(concept.acronym ?? "");
      const normSlug = normalizeText(concept.slug.replace(/-/g, " "));
      const normSummary = normalizeText(
        `${concept.summary} ${enOverlay?.summary ?? ""}`,
      );
      const normTech = normalizeText(
        `${concept.technicalExplanation} ${enOverlay?.technicalExplanation ?? ""}`,
      );
      const normHow = normalizeText(
        `${concept.howItWorks} ${enOverlay?.howItWorks ?? ""}`,
      );
      const normWhenToUse = normalizeText(
        [...(concept.whenToUse ?? []), ...(enOverlay?.whenToUse ?? [])].join(" "),
      );
      const normApps = normalizeText(
        [...(concept.applications ?? []), ...(enOverlay?.applications ?? [])].join(
          " ",
        ),
      );
      const normTechnologies = normalizeText(
        (concept.technologies ?? []).join(" "),
      );
      const normKeywords = normalizeText((concept.aiKeywords ?? []).join(" "));
      const normTags = normalizeText(
        conceptTagList.map((t) => `${t.name} ${t.slug}`).join(" "),
      );
      const normCategory = normalizeText(
        `${category.name} ${category.englishName} ${catEnOverlay?.name ?? ""} ${category.slug}`,
      );

      let rawScore = 0;
      const matchedFieldsSet = new Set<string>();
      let exactNameMatch = false;

      // 1. Direct phrase matches
      if (
        normName === normalizedQuery ||
        normAcronym === normalizedQuery ||
        normSlug === normalizedQuery
      ) {
        rawScore += isProblemMode ? 90 : 160;
        exactNameMatch = true;
        matchedFieldsSet.add(fieldLabels.name);
      } else if (
        normName.includes(normalizedQuery) ||
        normPtName.includes(normalizedQuery)
      ) {
        rawScore += isProblemMode ? 55 : 95;
        matchedFieldsSet.add(fieldLabels.name);
      }

      if (normSummary.includes(normalizedQuery)) {
        rawScore += isProblemMode ? 45 : 40;
        matchedFieldsSet.add(fieldLabels.summary);
      }

      if (normKeywords.includes(normalizedQuery)) {
        rawScore += 35;
        matchedFieldsSet.add(fieldLabels.aiKeywords);
      }

      // 2. Domain / problem synonym rules boost
      const domainMatches = slugBoostMap.get(concept.slug) ?? [];
      if (domainMatches.length > 0) {
        // Position in boostSlugs gives slightly higher boost to primary techniques
        let domainScore = 0;
        for (const domain of domainMatches) {
          const rankIdx = domain.boostSlugs.indexOf(concept.slug);
          const rankWeight = Math.max(18, 48 - rankIdx * 5);
          domainScore += isProblemMode ? rankWeight * 1.45 : rankWeight;
        }
        rawScore += domainScore;
        matchedFieldsSet.add(fieldLabels.semanticDomain);
      }

      // 3. Problems solved matching (individually ranked across PT + EN)
      const ptProblems = concept.problemsSolved ?? [];
      const enProblems = enOverlay?.problemsSolved ?? [];
      const displayProblems =
        isEn && enProblems.length > 0 ? enProblems : ptProblems;
      const problemPairCount = Math.max(ptProblems.length, enProblems.length);

      const matchedProblemsScored: Array<{ problem: string; score: number }> =
        [];
      for (let idx = 0; idx < problemPairCount; idx += 1) {
        const ptText = ptProblems[idx] ?? "";
        const enText = enProblems[idx] ?? "";
        const displayText =
          (isEn ? enText || ptText : ptText || enText).trim();
        if (!displayText) continue;

        const normProblem = normalizeText(`${ptText} ${enText}`);
        let pScore = 0;

        if (normProblem.includes(normalizedQuery)) {
          pScore += 40;
        }

        for (const token of tokens) {
          if (tokenMatchesText(normProblem, token)) {
            pScore += isProblemMode ? 18 : 12;
          }
        }

        for (const term of expandedTerms) {
          if (term.length >= 3 && normProblem.includes(term)) {
            pScore += isProblemMode ? 10 : 6;
          }
        }

        if (pScore > 0) {
          matchedProblemsScored.push({ problem: displayText, score: pScore });
        }
      }

      if (matchedProblemsScored.length > 0) {
        matchedProblemsScored.sort((a, b) => b.score - a.score);
        const totalProblemBoost = Math.min(
          isProblemMode ? 120 : 80,
          matchedProblemsScored.reduce((acc, p) => acc + p.score, 0),
        );
        rawScore += totalProblemBoost;
        matchedFieldsSet.add(fieldLabels.problemsSolved);
      }

      // 4. Token-by-token weighted scoring across fields
      let matchedTokenCount = 0;
      for (const token of tokens) {
        let tokenHit = false;

        if (tokenMatchesText(normName, token) || normAcronym === token) {
          rawScore += isProblemMode ? 16 : 32;
          matchedFieldsSet.add(fieldLabels.name);
          tokenHit = true;
        }
        if (tokenMatchesText(normPtName, token)) {
          rawScore += isProblemMode ? 14 : 24;
          matchedFieldsSet.add(fieldLabels.ptName);
          tokenHit = true;
        }
        if (tokenMatchesText(normSlug, token)) {
          rawScore += isProblemMode ? 12 : 18;
          tokenHit = true;
        }
        if (tokenMatchesText(normWhenToUse, token)) {
          rawScore += isProblemMode ? 20 : 10;
          matchedFieldsSet.add(fieldLabels.whenToUse);
          tokenHit = true;
        }
        if (tokenMatchesText(normApps, token)) {
          rawScore += isProblemMode ? 18 : 10;
          matchedFieldsSet.add(fieldLabels.applications);
          tokenHit = true;
        }
        if (tokenMatchesText(normSummary, token)) {
          rawScore += isProblemMode ? 16 : 14;
          matchedFieldsSet.add(fieldLabels.summary);
          tokenHit = true;
        }
        if (tokenMatchesText(normKeywords, token)) {
          rawScore += 14;
          matchedFieldsSet.add(fieldLabels.aiKeywords);
          tokenHit = true;
        }
        if (tokenMatchesText(normTags, token)) {
          rawScore += 14;
          matchedFieldsSet.add(fieldLabels.tags);
          tokenHit = true;
        }
        if (tokenMatchesText(normTechnologies, token)) {
          rawScore += 12;
          matchedFieldsSet.add(fieldLabels.technologies);
          tokenHit = true;
        }
        if (tokenMatchesText(normCategory, token)) {
          rawScore += 8;
          matchedFieldsSet.add(fieldLabels.category);
          tokenHit = true;
        }
        if (
          tokenMatchesText(normTech, token) ||
          tokenMatchesText(normHow, token)
        ) {
          rawScore += 6;
          matchedFieldsSet.add(fieldLabels.technicalExplanation);
          tokenHit = true;
        }

        if (tokenHit) matchedTokenCount += 1;
      }

      // Bonus for multi-token coverage
      if (tokens.length > 1 && matchedTokenCount > 1) {
        const coverage = matchedTokenCount / tokens.length;
        rawScore += Math.round(coverage * (isProblemMode ? 35 : 28));
      }

      // 5. Expanded synonym terms scoring across concept text
      for (const term of expandedTerms) {
        if (term.length < 3) continue;
        if (normName.includes(term) || normSlug.includes(term)) {
          rawScore += isProblemMode ? 22 : 16;
          matchedFieldsSet.add(fieldLabels.technicalSynonym);
        } else if (normKeywords.includes(term) || normTags.includes(term)) {
          rawScore += isProblemMode ? 14 : 10;
          matchedFieldsSet.add(fieldLabels.technicalSynonym);
        } else if (normSummary.includes(term) || normTech.includes(term)) {
          rawScore += isProblemMode ? 8 : 5;
        }
      }

      if (rawScore > 0) {
        // Fallback: if domain matched but no specific problem string matched directly,
        // surface the concept's top problems so the UI always explains practical utility
        const matchedProblems =
          matchedProblemsScored.length > 0
            ? matchedProblemsScored.slice(0, 3).map((p) => p.problem)
            : domainMatches.length > 0
              ? displayProblems.slice(0, 2)
              : [];

        scored.push({
          candidate,
          rawScore,
          matchedFields: Array.from(matchedFieldsSet),
          matchedProblems,
          matchedDomainsForConcept: domainMatches,
          exactNameMatch,
        });
      }
    }

    scored.sort((a, b) => {
      if (b.rawScore !== a.rawScore) return b.rawScore - a.rawScore;
      return a.candidate.concept.name.localeCompare(
        b.candidate.concept.name,
        sortLocale,
      );
    });

    const total = scored.length;
    const topSlice = scored.slice(0, limit);
    const maxRawScore = topSlice[0]?.rawScore ?? 1;

    // Fetch relevant relations for the top returned results in a single batch
    const topIds = topSlice.map((entry) => entry.candidate.concept.id);
    const relationsByConcept = new Map<string, SearchRelevantRelation[]>();

    if (topIds.length > 0) {
      const relRows = await db
        .select()
        .from(conceptRelations)
        .where(
          or(
            inArray(conceptRelations.sourceConceptId, topIds),
            inArray(conceptRelations.targetConceptId, topIds),
          ),
        );

      const neighborIds = new Set<string>();
      for (const rel of relRows) {
        neighborIds.add(rel.sourceConceptId);
        neighborIds.add(rel.targetConceptId);
      }

      const neighborRows =
        neighborIds.size > 0
          ? await db
              .select({
                id: concepts.id,
                slug: concepts.slug,
                name: concepts.name,
                ptName: concepts.ptName,
                categorySlug: categories.slug,
                categoryName: categories.name,
                categoryEnglishName: categories.englishName,
                categoryAccentColor: categories.accentColor,
              })
              .from(concepts)
              .innerJoin(categories, eq(categories.id, concepts.categoryId))
              .where(inArray(concepts.id, Array.from(neighborIds)))
          : [];

      const neighborMap = new Map(neighborRows.map((n) => [n.id, n]));
      const topIdSet = new Set(topIds);
      const relationPriority = [
        "prerequisite",
        "used_with",
        "complementary",
        "alternative",
        "related",
      ];

      for (const rel of relRows) {
        const sourceRow = neighborMap.get(rel.sourceConceptId);
        const targetRow = neighborMap.get(rel.targetConceptId);
        const localizedDescription =
          sourceRow && targetRow
            ? localizeRelationDescription(
                sourceRow.slug,
                targetRow.slug,
                rel.relationType,
                rel.description,
                locale,
                rel.id,
              )
            : rel.description;

        if (topIdSet.has(rel.sourceConceptId) && targetRow) {
          const list = relationsByConcept.get(rel.sourceConceptId) ?? [];
          list.push({
            relationId: rel.id,
            direction: "outgoing",
            relationType: rel.relationType,
            description: localizedDescription,
            relatedConcept: {
              id: targetRow.id,
              slug: targetRow.slug,
              name: targetRow.name,
              ptName: targetRow.ptName,
              categorySlug: targetRow.categorySlug,
              categoryName: localizeCategoryName(
                targetRow.categorySlug,
                targetRow.categoryName,
                targetRow.categoryEnglishName,
                locale,
              ),
              categoryAccentColor: targetRow.categoryAccentColor,
            },
          });
          relationsByConcept.set(rel.sourceConceptId, list);
        }
        if (topIdSet.has(rel.targetConceptId) && sourceRow) {
          const list = relationsByConcept.get(rel.targetConceptId) ?? [];
          list.push({
            relationId: rel.id,
            direction: "incoming",
            relationType: rel.relationType,
            description: localizedDescription,
            relatedConcept: {
              id: sourceRow.id,
              slug: sourceRow.slug,
              name: sourceRow.name,
              ptName: sourceRow.ptName,
              categorySlug: sourceRow.categorySlug,
              categoryName: localizeCategoryName(
                sourceRow.categorySlug,
                sourceRow.categoryName,
                sourceRow.categoryEnglishName,
                locale,
              ),
              categoryAccentColor: sourceRow.categoryAccentColor,
            },
          });
          relationsByConcept.set(rel.targetConceptId, list);
        }
      }

      for (const [conceptId, list] of relationsByConcept.entries()) {
        list.sort((a, b) => {
          const diff =
            relationPriority.indexOf(a.relationType) -
            relationPriority.indexOf(b.relationType);
          if (diff !== 0) return diff;
          return a.relatedConcept.name.localeCompare(
            b.relatedConcept.name,
            sortLocale,
          );
        });
        relationsByConcept.set(conceptId, list.slice(0, 4));
      }
    }

    const results: SearchResult[] = topSlice.map((entry) => {
      const { concept, category, tags: conceptTagsList } = entry.candidate;
      const enOverlay = CONCEPTS_EN[concept.slug];
      const normalizedScore = Math.min(
        100,
        Math.max(10, Math.round((entry.rawScore / maxRawScore) * 100)),
      );

      const reasonParts: string[] = [];
      if (entry.exactNameMatch) {
        reasonParts.push(
          isEn
            ? "Exact technical term match"
            : "Correspondência exata de termo técnico",
        );
      }
      if (entry.matchedDomainsForConcept.length > 0) {
        const domainLabels = entry.matchedDomainsForConcept
          .map(domainLabelOf)
          .slice(0, 2)
          .join(isEn ? " and " : " e ");
        reasonParts.push(
          isEn
            ? `Mapped to ${domainLabels}`
            : `Mapeado para o problema de ${domainLabels}`,
        );
      }
      if (entry.matchedProblems.length > 0) {
        const count = entry.matchedProblems.length;
        reasonParts.push(
          isEn
            ? `Directly solves ${count} related ${count === 1 ? "problem" : "problems"}`
            : `Resolve diretamente ${count} problema(s) relacionado(s)`,
        );
      }
      if (reasonParts.length === 0 && entry.matchedFields.length > 0) {
        reasonParts.push(
          isEn
            ? `Matched in ${entry.matchedFields.slice(0, 3).join(", ")}`
            : `Correspondência em ${entry.matchedFields.slice(0, 3).join(", ")}`,
        );
      }

      const localizedSummary =
        isEn && enOverlay?.summary && enOverlay.summary.trim().length > 0
          ? enOverlay.summary
          : concept.summary;
      const localizedProblems =
        isEn &&
        enOverlay?.problemsSolved &&
        enOverlay.problemsSolved.length > 0
          ? enOverlay.problemsSolved
          : concept.problemsSolved ?? [];

      return {
        id: concept.id,
        slug: concept.slug,
        name: concept.name,
        ptName: concept.ptName,
        acronym: concept.acronym,
        categoryId: concept.categoryId,
        categorySlug: category.slug,
        categoryName: localizeCategoryName(
          category.slug,
          category.name,
          category.englishName,
          locale,
        ),
        categoryAccentColor: category.accentColor,
        conceptType: concept.conceptType,
        complexity: concept.complexity,
        editorialStatus: concept.editorialStatus,
        masteryStatus: concept.masteryStatus,
        isFavorite: concept.isFavorite,
        summary: localizedSummary,
        problemsSolved: localizedProblems,
        technologies: concept.technologies ?? [],
        visualDemoKey: concept.visualDemoKey,
        tags: conceptTagsList,
        matchScore: normalizedScore,
        matchedReason: reasonParts.join(" · "),
        matchedFields: entry.matchedFields,
        matchedProblems: entry.matchedProblems,
        relevantRelations: relationsByConcept.get(concept.id) ?? [],
      };
    });

    return {
      query: rawQuery,
      normalizedQuery,
      mode,
      detectedDomains: matchedDomains.map(domainLabelOf),
      expandedTerms,
      total,
      results,
    };
  }
}

export const localSemanticSearchProvider = new LocalSemanticSearchProvider();
