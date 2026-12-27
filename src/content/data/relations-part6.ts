import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_6: SeedRelation[] = [
  {
    "sourceSlug": "particle-system",
    "targetSlug": "gpu-particles",
    "relationType": "prerequisite",
    "description": "Emissão, idade e morte de partículas são a base que a versão em GPU executa em paralelo."
  },
  {
    "sourceSlug": "gpu-particles",
    "targetSlug": "depth-texture",
    "relationType": "used_with",
    "description": "A colisão lê a profundidade da cena para saber se a partícula passou de uma superfície."
  },
  {
    "sourceSlug": "gpu-particles",
    "targetSlug": "soft-particles",
    "relationType": "complementary",
    "description": "Ambas usam a profundidade da cena: uma para quicar, outra para suavizar o corte na interseção."
  },
  {
    "sourceSlug": "gpu-particles",
    "targetSlug": "curl-noise",
    "relationType": "used_with",
    "description": "O curl noise fornece a velocidade que cada partícula amostra para fazer redemoinhos."
  },
  {
    "sourceSlug": "gpu-particles",
    "targetSlug": "indirect-draw",
    "relationType": "used_with",
    "description": "A GPU escreve a contagem de partículas vivas nos argumentos do draw, sem leitura pela CPU."
  },
  {
    "sourceSlug": "particle-system",
    "targetSlug": "node-based-vfx",
    "relationType": "prerequisite",
    "description": "Spawn, vida e integração de partículas são o que cada emissor do grafo configura."
  },
  {
    "sourceSlug": "node-based-vfx",
    "targetSlug": "gpu-particles",
    "relationType": "used_with",
    "description": "O grafo pode compilar a simulação para compute shaders quando o emissor roda na GPU."
  },
  {
    "sourceSlug": "node-based-vfx",
    "targetSlug": "flipbook-textures",
    "relationType": "used_with",
    "description": "O renderer de sprites avança o quadro do flipbook conforme a idade da partícula."
  },
  {
    "sourceSlug": "node-based-vfx",
    "targetSlug": "impact-effects",
    "relationType": "used_with",
    "description": "Cada tipo de impacto dispara um sistema com posição e normal como parâmetros."
  },
  {
    "sourceSlug": "curl-noise",
    "targetSlug": "node-based-vfx",
    "relationType": "complementary",
    "description": "Entra como módulo de força para criar turbulência em fumaça e faíscas."
  },
  {
    "sourceSlug": "texture-atlas",
    "targetSlug": "flipbook-textures",
    "relationType": "prerequisite",
    "description": "O flipbook usa a grade de um atlas em que cada célula é um instante da animação."
  },
  {
    "sourceSlug": "flipbook-textures",
    "targetSlug": "gpu-particles",
    "relationType": "used_with",
    "description": "Cada partícula na GPU calcula seu quadro a partir da própria idade."
  },
  {
    "sourceSlug": "flipbook-textures",
    "targetSlug": "soft-particles",
    "relationType": "used_with",
    "description": "Soft particles suavizam o corte do plano animado onde ele atravessa a geometria."
  },
  {
    "sourceSlug": "flipbook-textures",
    "targetSlug": "smoke-fire-simulation",
    "relationType": "alternative",
    "description": "O flipbook toca um resultado gravado; a simulação calcula e reage em tempo real."
  },
  {
    "sourceSlug": "flipbook-textures",
    "targetSlug": "impact-effects",
    "relationType": "used_with",
    "description": "Poeira, faíscas e explosões de impacto costumam ser flipbooks disparados no ponto de contato."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "soft-particles",
    "relationType": "prerequisite",
    "description": "O fade compara o fragmento com a profundidade da cena lida de uma textura."
  },
  {
    "sourceSlug": "billboards",
    "targetSlug": "soft-particles",
    "relationType": "used_with",
    "description": "Soft particles esconde o corte dos billboards que atravessam a geometria."
  },
  {
    "sourceSlug": "soft-particles",
    "targetSlug": "smoke-fire-simulation",
    "relationType": "used_with",
    "description": "Fumaça em sprites usa o fade para assentar no chão sem linha de corte."
  },
  {
    "sourceSlug": "soft-particles",
    "targetSlug": "volumetric-fog",
    "relationType": "alternative",
    "description": "Névoa volumétrica integra densidade no espaço; sprites suavizados são a opção mais barata."
  },
  {
    "sourceSlug": "advection",
    "targetSlug": "fluid-simulation",
    "relationType": "prerequisite",
    "description": "A advecção é o passo que transporta a velocidade e a densidade pelo próprio campo do fluido."
  },
  {
    "sourceSlug": "fluid-simulation",
    "targetSlug": "gpu-particles",
    "relationType": "used_with",
    "description": "Partículas em GPU guardam e atualizam os elementos de SPH ou FLIP em paralelo."
  },
  {
    "sourceSlug": "fluid-simulation",
    "targetSlug": "smoke-fire-simulation",
    "relationType": "prerequisite",
    "description": "O solver de fluido fornece velocidade, pressão e projeção; fumaça e fogo acrescentam temperatura, densidade e combustível."
  },
  {
    "sourceSlug": "fluid-simulation",
    "targetSlug": "water-foam",
    "relationType": "complementary",
    "description": "A velocidade e a turbulência do solver indicam onde criar espuma na superfície."
  },
  {
    "sourceSlug": "advection",
    "targetSlug": "smoke-fire-simulation",
    "relationType": "prerequisite",
    "description": "A advecção transporta calor, fumaça, combustível e a própria velocidade pela grade."
  },
  {
    "sourceSlug": "smoke-fire-simulation",
    "targetSlug": "curl-noise",
    "relationType": "alternative",
    "description": "Curl noise dá movimento turbulento barato sem resolver pressão, mas sem empuxo nem resposta física."
  },
  {
    "sourceSlug": "smoke-fire-simulation",
    "targetSlug": "gpu-particles",
    "relationType": "complementary",
    "description": "Partículas na GPU leem o campo de velocidade para levar brasas e detalhes finos que a grade não resolve."
  },
  {
    "sourceSlug": "rigid-body-dynamics",
    "targetSlug": "impact-effects",
    "relationType": "prerequisite",
    "description": "O solver de corpos rígidos produz o ponto, a normal e o impulso que o efeito lê."
  },
  {
    "sourceSlug": "impact-effects",
    "targetSlug": "gpu-particles",
    "relationType": "used_with",
    "description": "Faíscas e poeira de cada impacto podem ser simuladas como partículas na GPU."
  },
  {
    "sourceSlug": "impact-effects",
    "targetSlug": "decals",
    "relationType": "used_with",
    "description": "O decal grava a marca do impacto no ponto e na orientação do contato."
  },
  {
    "sourceSlug": "impact-effects",
    "targetSlug": "debris-system",
    "relationType": "complementary",
    "description": "O evento de impacto pede fragmentos, e o sistema de detritos cuida do movimento e do descarte deles."
  },
  {
    "sourceSlug": "impact-effects",
    "targetSlug": "object-pooling",
    "relationType": "used_with",
    "description": "Emissores, decals e vozes de áudio são reaproveitados de um pool a cada batida."
  },
  {
    "sourceSlug": "render-targets",
    "targetSlug": "screen-space-effects",
    "relationType": "prerequisite",
    "description": "O efeito lê a cena a partir de um render target, então é preciso saber criar, redimensionar e liberar um."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "screen-space-effects",
    "relationType": "prerequisite",
    "description": "Os passes de tela cheia e sua ordem formam a base onde a distorção e os overlays entram."
  },
  {
    "sourceSlug": "screen-space-effects",
    "targetSlug": "bloom",
    "relationType": "used_with",
    "description": "A máscara de sujeira na lente é multiplicada pelo bloom, então aparece onde há luz forte."
  },
  {
    "sourceSlug": "screen-space-effects",
    "targetSlug": "impact-effects",
    "relationType": "used_with",
    "description": "A onda de choque dispara no ponto e no instante do impacto, junto com partículas e flash."
  },
  {
    "sourceSlug": "screen-space-effects",
    "targetSlug": "refraction",
    "relationType": "related",
    "description": "A distorção imita refração deslocando UVs do frame, sem traçar o raio pelo material."
  },
  {
    "sourceSlug": "rigid-body-dynamics",
    "targetSlug": "vehicle-physics",
    "relationType": "prerequisite",
    "description": "O chassi integra forças e torques dos pneus como um corpo rígido com massa e tensor de inércia."
  },
  {
    "sourceSlug": "vehicle-physics",
    "targetSlug": "raycast-suspension",
    "relationType": "used_with",
    "description": "O raio de cada roda entrega o ponto de contato e a carga Fz que o modelo de pneu consome."
  },
  {
    "sourceSlug": "vehicle-physics",
    "targetSlug": "fixed-update-loop",
    "relationType": "used_with",
    "description": "O passo fixo, com subpassos, mantém estáveis a rotação da roda e a força do pneu."
  },
  {
    "sourceSlug": "vehicle-physics",
    "targetSlug": "gpu-particles",
    "relationType": "complementary",
    "description": "O escorregamento de cada pneu controla a emissão de fumaça e poeira em partículas."
  },
  {
    "sourceSlug": "verlet-integration",
    "targetSlug": "soft-body-dynamics",
    "relationType": "prerequisite",
    "description": "O PBD segue a ideia de Verlet: guarda posições e tira a velocidade do deslocamento."
  },
  {
    "sourceSlug": "soft-body-dynamics",
    "targetSlug": "cloth-simulation",
    "relationType": "related",
    "description": "Tecido usa os mesmos solvers, com restrições de distância e dobra sobre uma superfície."
  },
  {
    "sourceSlug": "soft-body-dynamics",
    "targetSlug": "rigid-body-dynamics",
    "relationType": "alternative",
    "description": "Quando a deformação não aparece na tela, o corpo rígido resolve o movimento com bem menos custo."
  },
  {
    "sourceSlug": "soft-body-dynamics",
    "targetSlug": "continuous-collision-detection",
    "relationType": "used_with",
    "description": "A detecção contínua impede que vértices rápidos atravessem colisores finos entre dois passos."
  },
  {
    "sourceSlug": "voronoi-fracture",
    "targetSlug": "destruction-system",
    "relationType": "prerequisite",
    "description": "A fratura por Voronoi gera os pedaços que viram nós do grafo de suporte."
  },
  {
    "sourceSlug": "rigid-body-dynamics",
    "targetSlug": "destruction-system",
    "relationType": "prerequisite",
    "description": "Cada ilha solta é simulada como corpo rígido, com massa, impulso e repouso."
  },
  {
    "sourceSlug": "destruction-system",
    "targetSlug": "debris-system",
    "relationType": "used_with",
    "description": "O colapso entrega os fragmentos menores ao sistema de detritos, que controla seu tempo de vida."
  },
  {
    "sourceSlug": "destruction-system",
    "targetSlug": "impact-effects",
    "relationType": "used_with",
    "description": "O mesmo evento de impacto que aplica dano dispara poeira, faíscas e som."
  },
  {
    "sourceSlug": "destruction-system",
    "targetSlug": "soft-body-dynamics",
    "relationType": "alternative",
    "description": "Quando o material deve amassar em vez de partir, a simulação de corpo mole substitui a ruptura de ligações."
  },
  {
    "sourceSlug": "voronoi-diagram",
    "targetSlug": "voronoi-fracture",
    "relationType": "prerequisite",
    "description": "As células do diagrama em 3D viram os fragmentos da malha."
  },
  {
    "sourceSlug": "voronoi-fracture",
    "targetSlug": "rigid-body-dynamics",
    "relationType": "used_with",
    "description": "Cada grupo de fragmentos solto é simulado como um corpo rígido."
  },
  {
    "sourceSlug": "voronoi-fracture",
    "targetSlug": "debris-system",
    "relationType": "complementary",
    "description": "Detritos pequenos preenchem a quebra sem criar mais células físicas."
  },
  {
    "sourceSlug": "object-pooling",
    "targetSlug": "debris-system",
    "relationType": "prerequisite",
    "description": "O pool fixo dá o teto de fragmentos e evita alocar durante o impacto."
  },
  {
    "sourceSlug": "rigid-body-dynamics",
    "targetSlug": "debris-system",
    "relationType": "prerequisite",
    "description": "Voo, colisão e sono dos cacos vêm da simulação de corpos rígidos."
  },
  {
    "sourceSlug": "debris-system",
    "targetSlug": "gpu-particles",
    "relationType": "complementary",
    "description": "Poeira e lascas sem colisão precisa vão para partículas na GPU, poupando corpos rígidos."
  }
];
