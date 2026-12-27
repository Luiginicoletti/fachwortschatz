import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_11: SeedRelation[] = [
  {
    "sourceSlug": "fast-fourier-transform",
    "targetSlug": "fft-ocean",
    "relationType": "prerequisite",
    "description": "A FFT inversa 2D transforma o espectro de ondas na grade de alturas a cada quadro."
  },
  {
    "sourceSlug": "fft-ocean",
    "targetSlug": "gerstner-waves",
    "relationType": "alternative",
    "description": "Gerstner soma poucas ondas escolhidas à mão no vertex shader; o oceano FFT soma milhares tiradas de um espectro."
  },
  {
    "sourceSlug": "fft-ocean",
    "targetSlug": "water-foam",
    "relationType": "prerequisite",
    "description": "O deslocamento horizontal do oceano FFT fornece as derivadas do Jacobiano usado na espuma."
  },
  {
    "sourceSlug": "fft-ocean",
    "targetSlug": "water-reflections",
    "relationType": "used_with",
    "description": "As normais derivadas do espectro orientam o reflexo do céu e o termo de Fresnel na superfície."
  },
  {
    "sourceSlug": "gerstner-waves",
    "targetSlug": "shoreline-waves",
    "relationType": "prerequisite",
    "description": "A soma de ondas com comprimento e velocidade é a base que a zona rasa modifica pela profundidade."
  },
  {
    "sourceSlug": "shoreline-waves",
    "targetSlug": "water-foam",
    "relationType": "used_with",
    "description": "O ponto de quebra e o swash geram a máscara que a espuma renderiza."
  },
  {
    "sourceSlug": "shoreline-waves",
    "targetSlug": "fft-ocean",
    "relationType": "complementary",
    "description": "O FFT cobre o mar aberto e é atenuado onde as ondas de praia assumem."
  },
  {
    "sourceSlug": "shoreline-waves",
    "targetSlug": "signed-distance-field",
    "relationType": "used_with",
    "description": "O SDF da costa dá a distância e a direção de chegada das cristas."
  },
  {
    "sourceSlug": "shoreline-waves",
    "targetSlug": "wet-surfaces",
    "relationType": "used_with",
    "description": "O alcance do swash marca a areia que deve escurecer e brilhar e secar aos poucos."
  },
  {
    "sourceSlug": "normal-mapping",
    "targetSlug": "flow-maps",
    "relationType": "prerequisite",
    "description": "O flow map costuma distorcer um normal map, então é preciso entender como ele altera a iluminação."
  },
  {
    "sourceSlug": "flow-maps",
    "targetSlug": "advection",
    "relationType": "related",
    "description": "O deslocamento de UV imita a advecção de um campo estável, sem guardar estado entre quadros."
  },
  {
    "sourceSlug": "flow-maps",
    "targetSlug": "water-foam",
    "relationType": "used_with",
    "description": "O mesmo vetor move a textura de espuma ao redor de pedras e margens."
  },
  {
    "sourceSlug": "flow-maps",
    "targetSlug": "refraction",
    "relationType": "used_with",
    "description": "A normal animada pelo fluxo também desloca a refração do fundo."
  },
  {
    "sourceSlug": "flow-maps",
    "targetSlug": "curl-noise",
    "relationType": "complementary",
    "description": "Curl noise gera redemoinhos sem fontes nem sumidouros para preencher o mapa."
  },
  {
    "sourceSlug": "refraction",
    "targetSlug": "fresnel-effect",
    "relationType": "used_with",
    "description": "Fresnel define quanto de cada pixel da água mostra a refração e quanto mostra o reflexo."
  },
  {
    "sourceSlug": "refraction",
    "targetSlug": "water-reflections",
    "relationType": "complementary",
    "description": "O shader de água combina a imagem refratada de baixo com a refletida de cima."
  },
  {
    "sourceSlug": "refraction",
    "targetSlug": "depth-based-water-color",
    "relationType": "used_with",
    "description": "A mesma textura de profundidade mede a espessura, que tinge a cor refratada e atenua o desvio na margem."
  },
  {
    "sourceSlug": "refraction",
    "targetSlug": "water-ripples",
    "relationType": "used_with",
    "description": "As normais das ondulações são o que desloca a UV e faz o fundo tremer."
  },
  {
    "sourceSlug": "refraction",
    "targetSlug": "caustics",
    "relationType": "prerequisite",
    "description": "A lei de Snell define para onde cada raio de sol vai depois de cruzar a superfície."
  },
  {
    "sourceSlug": "caustics",
    "targetSlug": "ray-traced-caustics",
    "relationType": "prerequisite",
    "description": "O fenômeno da luz concentrada é o que esta técnica calcula com raios."
  },
  {
    "sourceSlug": "caustics",
    "targetSlug": "gerstner-waves",
    "relationType": "used_with",
    "description": "As normais das ondas Gerstner alimentam a refração que gera o padrão no fundo."
  },
  {
    "sourceSlug": "caustics",
    "targetSlug": "water-ripples",
    "relationType": "used_with",
    "description": "O mapa de altura das ondulações faz as caustics reagirem a toques e objetos."
  },
  {
    "sourceSlug": "caustics",
    "targetSlug": "depth-based-water-color",
    "relationType": "complementary",
    "description": "A cor por profundidade atenua o fundo iluminado pelas caustics e dá noção de volume."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "depth-based-water-color",
    "relationType": "prerequisite",
    "description": "A distância dentro da água sai da textura de profundidade dos opacos."
  },
  {
    "sourceSlug": "depth-based-water-color",
    "targetSlug": "underwater-fog",
    "relationType": "related",
    "description": "Os dois atenuam a luz com uma exponencial da distância: um visto de cima, outro com a câmera submersa."
  },
  {
    "sourceSlug": "depth-based-water-color",
    "targetSlug": "water-foam",
    "relationType": "complementary",
    "description": "A mesma diferença de profundidade que escurece a água marca a faixa rasa onde surge espuma."
  },
  {
    "sourceSlug": "underwater-fog",
    "targetSlug": "caustics",
    "relationType": "used_with",
    "description": "As cáusticas iluminam o fundo e depois o fog atenua esse resultado conforme a distância até a câmera."
  },
  {
    "sourceSlug": "underwater-fog",
    "targetSlug": "god-rays",
    "relationType": "used_with",
    "description": "Os god rays somam feixes de luz que a fórmula homogênea do fog não produz."
  },
  {
    "sourceSlug": "underwater-fog",
    "targetSlug": "volumetric-fog",
    "relationType": "alternative",
    "description": "O fog volumétrico integra o meio ao longo do raio e aceita densidade e sombras variáveis, com custo maior."
  },
  {
    "sourceSlug": "water-foam",
    "targetSlug": "gerstner-waves",
    "relationType": "used_with",
    "description": "Ondas Gerstner comprimem as cristas e permitem calcular o Jacobiano em fórmula fechada."
  },
  {
    "sourceSlug": "water-foam",
    "targetSlug": "gpu-particles",
    "relationType": "used_with",
    "description": "Borrifo e bolhas podem ser emitidos e atualizados como partículas na GPU."
  },
  {
    "sourceSlug": "fresnel-effect",
    "targetSlug": "water-reflections",
    "relationType": "prerequisite",
    "description": "O Fresnel define quanto da cor final vem do reflexo em cada ângulo de vista."
  },
  {
    "sourceSlug": "water-reflections",
    "targetSlug": "screen-space-reflections",
    "relationType": "used_with",
    "description": "O SSR fornece a camada de objetos visíveis na tela, com peso de confiança."
  },
  {
    "sourceSlug": "water-reflections",
    "targetSlug": "planar-reflections",
    "relationType": "used_with",
    "description": "O espelho planar cobre a cena acima de um lago plano, inclusive o que o SSR não vê."
  },
  {
    "sourceSlug": "water-reflections",
    "targetSlug": "reflection-fallback-hierarchy",
    "relationType": "related",
    "description": "A composição na água aplica a ordem de reservas: SSR, espelho ou sonda, e céu."
  },
  {
    "sourceSlug": "render-targets",
    "targetSlug": "water-ripples",
    "relationType": "prerequisite",
    "description": "A simulação alterna dois render targets para ler um estado e gravar o próximo."
  },
  {
    "sourceSlug": "water-ripples",
    "targetSlug": "gerstner-waves",
    "relationType": "complementary",
    "description": "Gerstner faz a ondulação ampla e a simulação soma os anéis locais de interação."
  },
  {
    "sourceSlug": "wet-surfaces",
    "targetSlug": "rain-puddles",
    "relationType": "complementary",
    "description": "A umidade encharca o material poroso; as poças acrescentam a lâmina de água nas partes baixas."
  },
  {
    "sourceSlug": "metalness-roughness-workflow",
    "targetSlug": "wet-surfaces",
    "relationType": "prerequisite",
    "description": "O efeito altera albedo e rugosidade e usa metalness para saber o que não absorve água."
  },
  {
    "sourceSlug": "wet-surfaces",
    "targetSlug": "water-droplets-on-glass",
    "relationType": "related",
    "description": "Em vidro, que não absorve, a água aparece como gotas que refratam, sem escurecer o material."
  }
];
