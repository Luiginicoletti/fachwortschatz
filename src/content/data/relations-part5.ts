import type { SeedRelation } from "./types";

/** Relações do lote de desempenho e carregamento; prerequisite: source é conhecimento prévio para target. */
export const SEED_RELATIONS_PART_5: SeedRelation[] = [
  {
    "sourceSlug": "adaptive-quality",
    "targetSlug": "device-pixel-ratio",
    "relationType": "used_with",
    "description": "A razão de pixels costuma ser o primeiro parâmetro de cada nível de qualidade, por alterar o custo de todos os passes sem recarregar recursos."
  },
  {
    "sourceSlug": "adaptive-quality",
    "targetSlug": "level-of-detail",
    "relationType": "complementary",
    "description": "Níveis de qualidade ajustam o orçamento global da cena; LOD escolhe a representação de cada objeto dentro desse orçamento."
  },
  {
    "sourceSlug": "adaptive-quality",
    "targetSlug": "shadow-mapping",
    "relationType": "used_with",
    "description": "Resolução do mapa de sombras e número de luzes que projetam sombra são parâmetros típicos de um nível de qualidade."
  },
  {
    "sourceSlug": "adaptive-quality",
    "targetSlug": "post-processing",
    "relationType": "used_with",
    "description": "Níveis mais baixos podem desligar passes de tela cheia ou reduzir a resolução deles; a troca deve preservar a aparência geral."
  },
  {
    "sourceSlug": "adaptive-quality",
    "targetSlug": "on-demand-rendering",
    "relationType": "related",
    "description": "Com renderização sob demanda não há fluxo contínuo de quadros; o fps medido só é válido enquanto a cena está de fato animando."
  },
  {
    "sourceSlug": "device-pixel-ratio",
    "targetSlug": "anti-aliasing",
    "relationType": "complementary",
    "description": "Um DPR alto funciona como superamostragem e reduz serrilhado; ao baixá-lo, um filtro de antialiasing compensa parte da perda."
  },
  {
    "sourceSlug": "device-pixel-ratio",
    "targetSlug": "render-targets",
    "relationType": "used_with",
    "description": "Render targets de tela cheia são dimensionados em pixels físicos e precisam acompanhar o drawing buffer quando o DPR muda."
  },
  {
    "sourceSlug": "device-pixel-ratio",
    "targetSlug": "post-processing",
    "relationType": "related",
    "description": "O custo de cada passe de tela cheia é proporcional ao número de pixels, que cresce com o quadrado do DPR."
  },
  {
    "sourceSlug": "device-pixel-ratio",
    "targetSlug": "on-demand-rendering",
    "relationType": "complementary",
    "description": "Um reduz o trabalho por quadro, o outro reduz a quantidade de quadros; juntos diminuem consumo de GPU e de energia."
  },
  {
    "sourceSlug": "vertex-shader",
    "targetSlug": "shader-warm-up",
    "relationType": "prerequisite",
    "description": "Entender os estágios programáveis e como um programa é compilado e vinculado precede a decisão de quando compilá-lo."
  },
  {
    "sourceSlug": "shader-warm-up",
    "targetSlug": "placeholder-textures",
    "relationType": "complementary",
    "description": "Texturas de reserva mantêm válidas as variantes já aquecidas quando as imagens reais chegam; sem elas, o aquecimento seria refeito."
  },
  {
    "sourceSlug": "shader-warm-up",
    "targetSlug": "progressive-loading",
    "relationType": "used_with",
    "description": "Cada estágio de carga deve ter seus programas compilados antes do fade de entrada, para que a transição não coincida com uma travada."
  },
  {
    "sourceSlug": "shader-warm-up",
    "targetSlug": "webgpu",
    "relationType": "related",
    "description": "WebGPU cria pipelines de forma explícita e oferece variante assíncrona de criação; o problema de antecipar a compilação é o mesmo."
  },
  {
    "sourceSlug": "shader-warm-up",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "Malhas instanciadas usam variantes próprias de programa; elas precisam estar na cena aquecida para não compilar na primeira aparição."
  },
  {
    "sourceSlug": "placeholder-textures",
    "targetSlug": "progressive-loading",
    "relationType": "used_with",
    "description": "A textura de reserva sustenta o material enquanto o recurso real carrega; o fade encobre a diferença entre os dois estados."
  },
  {
    "sourceSlug": "placeholder-textures",
    "targetSlug": "texture-atlas",
    "relationType": "used_with",
    "description": "Um atlas carregado depois pode substituir a reserva de 1×1 sem alterar coordenadas de textura nem a variante do shader."
  },
  {
    "sourceSlug": "placeholder-textures",
    "targetSlug": "normal-mapping",
    "relationType": "used_with",
    "description": "A reserva de um mapa de normais precisa codificar a normal neutra (128, 128, 255), ou a iluminação muda enquanto o mapa real não chega."
  },
  {
    "sourceSlug": "placeholder-textures",
    "targetSlug": "metalness-roughness-workflow",
    "relationType": "used_with",
    "description": "Cada canal do fluxo metalness-roughness pede um valor neutro próprio na reserva, coerente com os fatores escalares do material."
  },
  {
    "sourceSlug": "progressive-loading",
    "targetSlug": "web-worker",
    "relationType": "used_with",
    "description": "Geração e decodificação pesadas podem seguir em um worker enquanto a primeira versão da cena já é exibida."
  },
  {
    "sourceSlug": "progressive-loading",
    "targetSlug": "level-of-detail",
    "relationType": "related",
    "description": "Ambos trocam representações com transição suave; a carga progressiva é guiada pela disponibilidade do recurso, o LOD pela importância visual."
  },
  {
    "sourceSlug": "progressive-loading",
    "targetSlug": "gltf-glb",
    "relationType": "used_with",
    "description": "Assets glTF podem ser divididos por prioridade e carregados em estágios, com os secundários entrando depois do primeiro quadro."
  },
  {
    "sourceSlug": "progressive-loading",
    "targetSlug": "on-demand-rendering",
    "relationType": "related",
    "description": "Durante um fade a cena precisa ser invalidada a cada quadro; ao terminar, a renderização sob demanda pode voltar a repousar."
  },
  {
    "sourceSlug": "leva",
    "targetSlug": "adaptive-quality",
    "relationType": "used_with",
    "description": "Expor limiares e parâmetros de cada nível em um painel permite calibrar os perfis observando o fps no aparelho real."
  },
  {
    "sourceSlug": "leva",
    "targetSlug": "post-processing",
    "relationType": "used_with",
    "description": "Intensidade, limiar e raio dos efeitos de tela cheia são ajustados por tentativa visual, caso típico de painel de controles."
  },
  {
    "sourceSlug": "leva",
    "targetSlug": "procedural-generation",
    "relationType": "used_with",
    "description": "Os parâmetros de um gerador procedural podem ser ligados a controles para regenerar o modelo e avaliar o resultado de imediato."
  },
  {
    "sourceSlug": "leva",
    "targetSlug": "day-night-cycle",
    "relationType": "used_with",
    "description": "Um controle de hora do dia permite inspecionar sombras, céu e exposição em qualquer instante do ciclo sem esperar o tempo passar."
  },
  {
    "sourceSlug": "leva",
    "targetSlug": "on-demand-rendering",
    "relationType": "related",
    "description": "Com renderização sob demanda, cada alteração no painel precisa invalidar o quadro, ou o novo valor não aparece na tela."
  },
  {
    "sourceSlug": "water-droplets-on-glass",
    "targetSlug": "particle-system",
    "relationType": "used_with",
    "description": "Cada partícula carrega raio, posição e velocidade desde o impacto no vidro."
  },
  {
    "sourceSlug": "water-droplets-on-glass",
    "targetSlug": "signed-distance-field",
    "relationType": "used_with",
    "description": "O contorno une uma calota a um filete que cresce com a velocidade."
  },
  {
    "sourceSlug": "water-droplets-on-glass",
    "targetSlug": "fresnel-effect",
    "relationType": "used_with",
    "description": "A reflexão aumenta na borda da gota, onde a superfície fica rasante."
  },
  {
    "sourceSlug": "water-droplets-on-glass",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "Cada instância recebe a posição, o raio e a deformação de uma gota."
  }
];
