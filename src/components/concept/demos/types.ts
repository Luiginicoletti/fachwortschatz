/** Demos feitas com a base comum em `labs/`. */
export type LabKey =
  | "pbr-material"
  | "surface-relief"
  | "sdf-shadow"
  | "tone-mapping"
  | "lens"
  | "bloom"
  | "depth-of-field"
  | "atmosphere"
  | "light-shafts"
  | "domain-warping"
  | "iridescence"
  | "clouds"
  | "refraction"
  | "inverse-kinematics"
  | "cloth"
  | "hitstop"
  | "catmull-rom";

export type DemoKey =
  | LabKey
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
  /** Conceito da página: define os ajustes iniciais dos labs compartilhados. */
  conceptSlug?: string;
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
  "pbr-material": {
    key: "pbr-material",
    title: "GGX PBR Material",
    algorithmLabel: "GGX · Smith · Fresnel de Schlick",
    interactionHint: "Mova o cursor para girar a luz. Zere o metal e veja o reflexo perder a cor do material.",
    legend: [],
  },
  "surface-relief": {
    key: "surface-relief",
    title: "Normal, Parallax & POM",
    algorithmLabel: "Espaço tangente · altura → deslocamento",
    interactionHint: "Mova o cursor para arrastar a luz. Troque a técnica com a parede inclinada: ela continua plana, só a luz e a textura mudam.",
    legend: [],
  },
  "sdf-shadow": {
    key: "sdf-shadow",
    title: "SDF Soft Shadows + AO",
    algorithmLabel: "penumbra ≈ min(d / (w·t))",
    interactionHint: "Mova o cursor para mudar o sol. Aumente o tamanho da luz e veja a sombra amolecer longe do objeto.",
    legend: [],
  },
  "tone-mapping": {
    key: "tone-mapping",
    title: "Tone Mapping Operators",
    algorithmLabel: "HDR linear × 2^EV → curva → sRGB",
    interactionHint: "Mova o cursor para deslocar a divisão. Suba a exposição e compare as luzes estouradas dos dois lados.",
    legend: [
      { label: "Sem operador", color: DEMO_PALETTE.inkMuted, shape: "line" },
      { label: "Operador escolhido", color: DEMO_PALETTE.accentBlue, shape: "line" },
    ],
  },
  lens: {
    key: "lens",
    title: "Lens Imperfections",
    algorithmLabel: "r′ = r(1 + k·r²) por comprimento de onda",
    interactionHint: "Mude um controle por vez. Ligue a grade reta para enxergar a distorção nas bordas.",
    legend: [],
  },
  bloom: {
    key: "bloom",
    title: "Bloom",
    algorithmLabel: "Limiar → desfoque separável → soma",
    interactionHint: "Suba o limiar até só o sol brilhar. Ligue “Ver só o bloom” para ver a camada que é somada.",
    legend: [],
  },
  "depth-of-field": {
    key: "depth-of-field",
    title: "Thin Lens Camera",
    algorithmLabel: "Lente fina · 72 raios por pixel",
    interactionHint: "Mova o cursor para focar no objeto apontado. Abra o diafragma (f/1.4) e veja as luzes do fundo virarem discos.",
    legend: [],
  },
  atmosphere: {
    key: "atmosphere",
    title: "Atmospheric Scattering",
    algorithmLabel: "Rayleigh ∝ λ⁻⁴ · Mie g = 0,80",
    interactionHint: "Leve o sol até o horizonte e veja o céu avermelhar. Zere o ar e sobra só a névoa branca.",
    legend: [],
  },
  "light-shafts": {
    key: "light-shafts",
    title: "Volumetric Light Shafts",
    algorithmLabel: "Raymarching · Beer-Lambert · Henyey-Greenstein",
    interactionHint: "Mova o cursor para mudar o sol. Reduza os passos para ver o ruído que aparece quando faltam amostras.",
    legend: [],
  },
  "domain-warping": {
    key: "domain-warping",
    title: "Domain Warping",
    algorithmLabel: "f(p + a·fbm(p + a·fbm(p)))",
    interactionHint: "Compare as camadas de 0 a 2. Passe o cursor para empurrar o padrão.",
    legend: [],
  },
  iridescence: {
    key: "iridescence",
    title: "Thin-Film Interference",
    algorithmLabel: "Δ = 2·n·d·cos θt",
    interactionHint: "Afine o filme até perto de 20 nm: a bolha fica quase preta. Engrosse e as cores se repetem em faixas.",
    legend: [],
  },
  clouds: {
    key: "clouds",
    title: "Volumetric Clouds",
    algorithmLabel: "Raymarching de densidade · Beer-Lambert",
    interactionHint: "Mova o cursor para arrastar o sol. Suba a densidade e veja a base das nuvens escurecer.",
    legend: [],
  },
  refraction: {
    key: "refraction",
    title: "Refraction & Dispersion",
    algorithmLabel: "n₁·sen θ₁ = n₂·sen θ₂",
    interactionHint: "Mova a esfera pela cidade. Com n = 1 ela some; com n maior a imagem se inverte.",
    legend: [],
  },
  "inverse-kinematics": {
    key: "inverse-kinematics",
    title: "FABRIK Inverse Kinematics",
    algorithmLabel: "FABRIK · ponta → base → ponta",
    interactionHint: "Mova o cursor para guiar a ponta. Use 1 iteração e veja o braço atrasar em relação ao alvo.",
    legend: [
      { label: "Alvo alcançado", color: DEMO_PALETTE.accentGreen, shape: "ring" },
      { label: "Fora de alcance", color: DEMO_PALETTE.accentAmber, shape: "ring" },
      { label: "Alcance máximo", color: DEMO_PALETTE.accentBlueLine, shape: "line" },
    ],
  },
  cloth: {
    key: "cloth",
    title: "Verlet Cloth",
    algorithmLabel: "x′ = 2x − xₐₙₜ + a·Δt² · restrições de distância",
    interactionHint: "Arraste o tecido. Puxe com força para arrebentar os fios.",
    legend: [],
  },
  hitstop: {
    key: "hitstop",
    title: "Hit Feedback",
    algorithmLabel: "Pausa do jogo · tremor ∝ trauma²",
    interactionHint: "Clique para golpear. Compare a pausa em 0 e em 110 ms: a animação é a mesma, o peso muda.",
    legend: [],
  },
  "catmull-rom": {
    key: "catmull-rom",
    title: "Catmull-Rom Spline",
    algorithmLabel: "Nós tᵢ₊₁ = tᵢ + |Pᵢ₊₁ − Pᵢ|^α",
    interactionHint: "Arraste os pontos. Aproxime dois deles e veja a versão uniforme formar um laço.",
    legend: [
      { label: "Uniforme α=0", color: DEMO_PALETTE.accentRed, shape: "line" },
      { label: "Centrípeta α=0,5", color: DEMO_PALETTE.accentBlue, shape: "line" },
      { label: "Cordal α=1", color: DEMO_PALETTE.accentAmber, shape: "line" },
      { label: "Ponto em movimento", color: DEMO_PALETTE.accentGreen, shape: "dot" },
    ],
  },
};

export function isValidDemoKey(key?: string | null): key is DemoKey {
  if (!key) return false;
  return Object.prototype.hasOwnProperty.call(DEMO_METADATA, key);
}
