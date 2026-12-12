export type DemoKey =
  | "particle-system"
  | "curl-noise"
  | "advection"
  | "glass-drops"
  | "poisson-disk"
  | "voronoi"
  | "delaunay"
  | "fbm-noise"
  | "spring-damper"
  | "boids"
  | "astar"
  | "gerstner-waves"
  | "sdf-raymarch"
  | "fresnel";

export interface DemoLegendItem {
  label: string;
  color: string;
  shape?: "dot" | "line" | "ring";
}

export interface DemoMetadata {
  key: DemoKey;
  title: string;
  algorithmLabel: string;
  interactionHint: string;
  legend: DemoLegendItem[];
}

export interface DemoComponentProps {
  isPlaying: boolean;
  onPlayingChange: (playing: boolean) => void;
  resetSignal: number;
  reducedMotion: boolean;
  onAvailabilityChange?: (available: boolean) => void;
  onTelemetry?: (items: TelemetryItem[]) => void;
}

export interface TelemetryItem {
  label: string;
  value: string;
}

/**
 * Paleta técnica estrita alinhada a docs/STYLEGUIDE.md.
 * Zero neon decorativo, zero gradientes roxo/indigo.
 */
export const DEMO_PALETTE = {
  bgCanvas: "#090A0D",
  bgCanvasAlt: "#0C0E13",
  surface1: "#0F1116",
  surface2: "#151820",
  surface3: "#1C202B",
  gridMinor: "rgba(255, 255, 255, 0.04)",
  gridMajor: "rgba(255, 255, 255, 0.075)",
  borderSubtle: "rgba(255, 255, 255, 0.08)",
  inkPrimary: "#F1F3F7",
  inkSecondary: "#9CA3B2",
  inkMuted: "#747C8C",
  accentBlue: "#6BA4FF",
  accentBlueSoft: "rgba(107, 164, 255, 0.14)",
  accentBlueLine: "rgba(107, 164, 255, 0.48)",
  accentGreen: "#38B97E",
  accentGreenSoft: "rgba(56, 185, 126, 0.15)",
  accentAmber: "#E2A83B",
  accentAmberSoft: "rgba(226, 168, 59, 0.18)",
  accentRed: "#E06C75",
  accentRedSoft: "rgba(224, 108, 117, 0.16)",
} as const;

export const DEMO_METADATA: Record<DemoKey, DemoMetadata> = {
  "particle-system": {
    key: "particle-system",
    title: "Particle System",
    algorithmLabel: "Emissão · taxa × Δt",
    interactionHint: "Toque para mover o emissor. Zere a emissão e observe as últimas partículas se apagarem.",
    legend: [
      {label: "Emissor", color: DEMO_PALETTE.inkPrimary, shape: "ring"},
      {label: "Recém-emitida", color: "#ffdf95"},
      {label: "Fim da vida", color: "#ed5340"},
    ],
  },
  "curl-noise": {
    key: "curl-noise",
    title: "Curl Noise",
    algorithmLabel: "u = (∂ψ/∂y, −∂ψ/∂x)",
    interactionHint: "Toque para soltar traçadores. Ative os vetores e aumente a frequência para comparar o tamanho dos redemoinhos.",
    legend: [
      {label: "Fluxo", color: "#58c6fb", shape: "line"},
      {label: "Traçadores", color: "#ffbf56"},
    ],
  },
  advection: {
    key: "advection",
    title: "Advection",
    algorithmLabel: "Transporte semi-Lagrangiano",
    interactionHint: "Arraste para pintar. Pause e avance um passo por vez para ver a tinta atravessar as bordas periódicas.",
    legend: [
      {label: "Tinta azul", color: "#36c6ff"},
      {label: "Tinta âmbar", color: "#ff9f46"},
      {label: "Sobreposição", color: DEMO_PALETTE.inkPrimary},
    ],
  },
  "glass-drops": {
    key: "glass-drops",
    title: "Water Droplets on Glass",
    algorithmLabel: "Coalescência · r³ = r₁³ + r₂³",
    interactionHint: "Toque duas vezes no mesmo ponto para juntar gotas. Reduza o raio crítico para fazê-las escorrer.",
    legend: [],
  },
  "poisson-disk": {
    key: "poisson-disk",
    title: "Bridson Poisson Disk Sampling",
    algorithmLabel: "O(n) · grade r/√2 · k=30 candidatos",
    interactionHint: "Clique no canvas para reiniciar a amostragem a partir de um novo ponto semente.",
    legend: [
      { label: "Amostra aceita", color: DEMO_PALETTE.inkPrimary, shape: "dot" },
      { label: "Fronteira ativa", color: DEMO_PALETTE.accentBlue, shape: "dot" },
      { label: "Raio de exclusão", color: DEMO_PALETTE.accentGreen, shape: "ring" },
    ],
  },
  voronoi: {
    key: "voronoi",
    title: "Voronoi Diagram",
    algorithmLabel: "Recorte exato de semiplanos · L₂",
    interactionHint: "Arraste qualquer site para deformar as células ou clique no espaço vazio para adicionar um novo site.",
    legend: [
      { label: "Site gerador", color: DEMO_PALETTE.inkPrimary, shape: "dot" },
      { label: "Centroide", color: DEMO_PALETTE.accentGreen, shape: "dot" },
      { label: "Aresta da célula", color: DEMO_PALETTE.accentBlue, shape: "line" },
    ],
  },
  delaunay: {
    key: "delaunay",
    title: "Delaunay Triangulation",
    algorithmLabel: "Bowyer-Watson 2D · propriedade do circuncírculo vazio",
    interactionHint: "Clique para inserir vértices; passe o cursor sobre um triângulo para inspecionar seu circuncírculo.",
    legend: [
      { label: "Vértice", color: DEMO_PALETTE.inkPrimary, shape: "dot" },
      { label: "Circuncírculo", color: DEMO_PALETTE.accentBlue, shape: "ring" },
      { label: "Circuncentro", color: DEMO_PALETTE.accentAmber, shape: "dot" },
    ],
  },
  "fbm-noise": {
    key: "fbm-noise",
    title: "2D Gradient Noise + fBm",
    algorithmLabel: "Perlin 2D quintic · Marching Squares",
    interactionHint: "Passe o cursor sobre o terreno para ler altitude normalizada; ajuste oitavas e persistência.",
    legend: [
      { label: "Curva principal", color: DEMO_PALETTE.accentBlue, shape: "line" },
      { label: "Cota elevada", color: DEMO_PALETTE.accentGreen, shape: "line" },
      { label: "Iso-nível secundário", color: DEMO_PALETTE.inkSecondary, shape: "line" },
    ],
  },
  "spring-damper": {
    key: "spring-damper",
    title: "Spring-Damper Oscillator",
    algorithmLabel: "m·x'' + c·x' + k·x = 0 · RK4 sub-step",
    interactionHint: "Arraste a massa verticalmente e solte, ou clique no painel para aplicar um impulso.",
    legend: [
      { label: "Deslocamento x(t)", color: DEMO_PALETTE.accentBlue, shape: "line" },
      { label: "Equilíbrio x=0", color: DEMO_PALETTE.inkMuted, shape: "line" },
      { label: "Massa m=1.0", color: DEMO_PALETTE.inkPrimary, shape: "dot" },
    ],
  },
  boids: {
    key: "boids",
    title: "Boids Flocking Simulation",
    algorithmLabel: "Separação · Alinhamento · Coesão",
    interactionHint: "Mova o cursor sobre o canvas para agir como obstáculo ou atrator do cardume.",
    legend: [
      { label: "Agente", color: DEMO_PALETTE.inkPrimary, shape: "dot" },
      { label: "Raio de percepção", color: DEMO_PALETTE.accentBlue, shape: "ring" },
      { label: "Campo do cursor", color: DEMO_PALETTE.accentAmber, shape: "ring" },
    ],
  },
  astar: {
    key: "astar",
    title: "A* Pathfinding",
    algorithmLabel: "f(n) = g(n) + h(n) · grade 2D",
    interactionHint: "Clique e arraste para desenhar ou apagar paredes; arraste os nós S (início) e G (destino).",
    legend: [
      { label: "Caminho ótimo", color: DEMO_PALETTE.accentGreen, shape: "line" },
      { label: "Explorados (closed)", color: DEMO_PALETTE.accentBlue, shape: "dot" },
      { label: "Fronteira (open)", color: DEMO_PALETTE.accentAmber, shape: "dot" },
    ],
  },
  "gerstner-waves": {
    key: "gerstner-waves",
    title: "Gerstner (Trochoidal) Waves",
    algorithmLabel: "Órbitas circulares · dispersão ω = √(gk)",
    interactionHint: "Ajuste amplitude e steepness para observar cristas agudas e o decaimento orbital com a profundidade.",
    legend: [
      { label: "Superfície trocoide", color: DEMO_PALETTE.accentBlue, shape: "line" },
      { label: "Partícula + órbita", color: DEMO_PALETTE.accentGreen, shape: "ring" },
      { label: "Referência senoidal", color: DEMO_PALETTE.inkMuted, shape: "line" },
    ],
  },
  "sdf-raymarch": {
    key: "sdf-raymarch",
    title: "SDF + Sphere Tracing",
    algorithmLabel: "Distância assinada exata · união suave smin",
    interactionHint: "Mova o cursor para direcionar o raio e arraste o emissor O para testar novos ângulos.",
    legend: [
      { label: "Círculo seguro d(p)", color: DEMO_PALETTE.accentBlue, shape: "ring" },
      { label: "Passo do raio", color: DEMO_PALETTE.accentAmber, shape: "dot" },
      { label: "Colisão + normal", color: DEMO_PALETTE.accentGreen, shape: "line" },
    ],
  },
  fresnel: {
    key: "fresnel",
    title: "Schlick Fresnel Reflectance",
    algorithmLabel: "F(θ) = F₀ + (1 − F₀)(1 − cos θ)⁵",
    interactionHint: "Mova o cursor sobre a curva para inspecionar o ângulo rasante θ ou escolha um material base F₀.",
    legend: [
      { label: "Curva F(θ)", color: DEMO_PALETTE.accentBlue, shape: "line" },
      { label: "Ângulo inspecionado", color: DEMO_PALETTE.accentAmber, shape: "dot" },
      { label: "Refletância base F₀", color: DEMO_PALETTE.accentGreen, shape: "line" },
    ],
  },
};

export function isValidDemoKey(key?: string | null): key is DemoKey {
  if (!key) return false;
  return Object.prototype.hasOwnProperty.call(DEMO_METADATA, key);
}
