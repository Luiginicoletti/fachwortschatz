import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_9: SeedRelation[] = [
  {
    "sourceSlug": "vertex-wind",
    "targetSlug": "foliage-wind-animation",
    "relationType": "prerequisite",
    "description": "O deslocamento por vértice é a base sobre a qual se somam tronco, galho e folha."
  },
  {
    "sourceSlug": "wind-system",
    "targetSlug": "foliage-wind-animation",
    "relationType": "prerequisite",
    "description": "A animação de folhagem lê direção e rajadas do campo para decidir quanto cada planta verga."
  },
  {
    "sourceSlug": "foliage-wind-animation",
    "targetSlug": "pivot-painter",
    "relationType": "used_with",
    "description": "O Pivot Painter grava pivôs e hierarquia na malha para girar cada galho em torno da própria base."
  },
  {
    "sourceSlug": "foliage-wind-animation",
    "targetSlug": "grass-interaction",
    "relationType": "complementary",
    "description": "O vento move a vegetação inteira e a interação acrescenta a curvatura local onde um personagem passa."
  },
  {
    "sourceSlug": "foliage-wind-animation",
    "targetSlug": "grass-instancing",
    "relationType": "used_with",
    "description": "O instancing desenha muitos tufos e a posição de cada instância define quando a rajada chega."
  },
  {
    "sourceSlug": "vertex-shader",
    "targetSlug": "vertex-wind",
    "relationType": "prerequisite",
    "description": "O deslocamento do vento é escrito no estágio de vertex shader."
  },
  {
    "sourceSlug": "vertex-wind",
    "targetSlug": "pivot-painter",
    "relationType": "prerequisite",
    "description": "Deslocar vértices pelo vento no shader é a base; os pivôs trocam o deslocamento único por rotações por parte."
  },
  {
    "sourceSlug": "vertex-wind",
    "targetSlug": "grass-instancing",
    "relationType": "used_with",
    "description": "Lâminas instanciadas usam o mesmo shader, com fase tirada da posição de cada instância."
  },
  {
    "sourceSlug": "vertex-wind",
    "targetSlug": "grass-interaction",
    "relationType": "used_with",
    "description": "A dobra causada por personagens é somada ao balanço do vento no mesmo vertex shader."
  },
  {
    "sourceSlug": "wind-system",
    "targetSlug": "pivot-painter",
    "relationType": "used_with",
    "description": "O sistema de vento fornece direção, força e rajadas que definem o ângulo de cada nível."
  },
  {
    "sourceSlug": "pivot-painter",
    "targetSlug": "gpu-instancing",
    "relationType": "complementary",
    "description": "As instâncias compartilham as texturas de pivô e variam a fase do vento pela posição de cada uma."
  },
  {
    "sourceSlug": "render-targets",
    "targetSlug": "grass-interaction",
    "relationType": "prerequisite",
    "description": "O rastro é uma textura escrita em um passe e lida pelo vertex shader da grama no seguinte."
  },
  {
    "sourceSlug": "grass-interaction",
    "targetSlug": "grass-instancing",
    "relationType": "used_with",
    "description": "A posição de mundo de cada instância indica qual texel do rastro a lâmina lê."
  },
  {
    "sourceSlug": "gpu-instancing",
    "targetSlug": "grass-instancing",
    "relationType": "prerequisite",
    "description": "O draw instanciado é a base para repetir a lâmina em cada tile."
  },
  {
    "sourceSlug": "grass-instancing",
    "targetSlug": "frustum-culling",
    "relationType": "used_with",
    "description": "Cada tile tem uma caixa testada contra o frustum antes do draw."
  },
  {
    "sourceSlug": "grass-instancing",
    "targetSlug": "distance-culling",
    "relationType": "used_with",
    "description": "Tiles além da distância máxima saem e a cor do terreno assume."
  },
  {
    "sourceSlug": "grass-instancing",
    "targetSlug": "alpha-to-coverage",
    "relationType": "complementary",
    "description": "Suaviza bordas de lâminas recortadas por alpha quando há MSAA."
  },
  {
    "sourceSlug": "foliage-translucency",
    "targetSlug": "subsurface-scattering",
    "relationType": "alternative",
    "description": "Para folhas finas, o termo de transmissão substitui o espalhamento completo, que serve a volumes espessos."
  },
  {
    "sourceSlug": "foliage-translucency",
    "targetSlug": "alpha-to-coverage",
    "relationType": "used_with",
    "description": "O recorte do card de folha usa alpha-to-coverage para suavizar a borda enquanto o shader calcula a transmissão."
  },
  {
    "sourceSlug": "foliage-translucency",
    "targetSlug": "foliage-wind-animation",
    "relationType": "complementary",
    "description": "O vento move as folhas e a transmissão muda com a nova orientação, desde que a normal seja deformada junto."
  },
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "foliage-translucency",
    "relationType": "used_with",
    "description": "O fator de sombra modula a transmissão e precisa de ajuste para a folha não se auto-sombrear por inteiro."
  },
  {
    "sourceSlug": "alpha-to-coverage",
    "targetSlug": "mipmapping",
    "relationType": "used_with",
    "description": "Os mips do alfa precisam preservar cobertura para a folhagem não afinar à distância."
  },
  {
    "sourceSlug": "alpha-to-coverage",
    "targetSlug": "dithered-lod-transition",
    "relationType": "related",
    "description": "Os dois simulam transparência parcial sem blending: um por samples, outro por padrão de pixels."
  },
  {
    "sourceSlug": "dithered-lod-transition",
    "targetSlug": "billboard-impostor",
    "relationType": "used_with",
    "description": "O crossfade esconde a troca da malha pelo impostor, cujas silhuetas diferem."
  },
  {
    "sourceSlug": "dithered-lod-transition",
    "targetSlug": "taa",
    "relationType": "complementary",
    "description": "O acúmulo temporal do TAA suaviza o pontilhado da transição."
  },
  {
    "sourceSlug": "dithered-lod-transition",
    "targetSlug": "grass-instancing",
    "relationType": "used_with",
    "description": "O descarte por pixel permite reduzir a grama distante sem que tufos sumam de repente."
  },
  {
    "sourceSlug": "poisson-disk-sampling",
    "targetSlug": "procedural-scattering",
    "relationType": "prerequisite",
    "description": "Poisson disk gera os candidatos com distância mínima que o scattering depois filtra pelas regras."
  },
  {
    "sourceSlug": "procedural-scattering",
    "targetSlug": "grass-instancing",
    "relationType": "used_with",
    "description": "As posições aceitas viram matrizes de instância para desenhar a vegetação."
  },
  {
    "sourceSlug": "procedural-scattering",
    "targetSlug": "biome-rules",
    "relationType": "used_with",
    "description": "As regras de bioma escolhem as espécies e densidades que o scattering aplica em cada região."
  },
  {
    "sourceSlug": "perlin-noise",
    "targetSlug": "procedural-scattering",
    "relationType": "used_with",
    "description": "O ruído modula o mapa de densidade para formar clareiras e agrupamentos."
  },
  {
    "sourceSlug": "procedural-scattering",
    "targetSlug": "rock-debris-scattering",
    "relationType": "prerequisite",
    "description": "A dispersão de rochas especializa o scatter geral com regras de tamanho, declive e enterramento."
  },
  {
    "sourceSlug": "biome-rules",
    "targetSlug": "poisson-disk-sampling",
    "relationType": "used_with",
    "description": "Poisson disk gera candidatos com distância mínima, filtrados pela adequação."
  },
  {
    "sourceSlug": "perlin-noise",
    "targetSlug": "biome-rules",
    "relationType": "used_with",
    "description": "O ruído perturba umidade e limiares para quebrar fronteiras abruptas."
  },
  {
    "sourceSlug": "biome-rules",
    "targetSlug": "ground-cover",
    "relationType": "used_with",
    "description": "O bioma escolhe quais plantas baixas e detritos cobrem o solo em cada área."
  },
  {
    "sourceSlug": "biome-rules",
    "targetSlug": "landscape-layers",
    "relationType": "complementary",
    "description": "Os mesmos mapas de altitude, declive e umidade pintam as camadas do terreno."
  },
  {
    "sourceSlug": "procedural-scattering",
    "targetSlug": "ground-cover",
    "relationType": "prerequisite",
    "description": "A distribuição de pontos por regras é a base para posicionar cada camada do chão."
  },
  {
    "sourceSlug": "ground-cover",
    "targetSlug": "terrain-blending",
    "relationType": "complementary",
    "description": "Misturar a cor do terreno na base das malhas reduz a emenda entre planta e solo."
  },
  {
    "sourceSlug": "ground-cover",
    "targetSlug": "dithered-lod-transition",
    "relationType": "used_with",
    "description": "O fade por dithering esconde o surgimento das instâncias na borda do raio."
  },
  {
    "sourceSlug": "ground-cover",
    "targetSlug": "grass-instancing",
    "relationType": "related",
    "description": "Os dois usam instancing ao redor da câmera; o ground cover mistura várias malhas e detritos além das lâminas de grama."
  },
  {
    "sourceSlug": "rock-debris-scattering",
    "targetSlug": "poisson-disk-sampling",
    "relationType": "used_with",
    "description": "A distância mínima entre pontos evita que as peças grandes se atravessem."
  },
  {
    "sourceSlug": "rock-debris-scattering",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "Cada malha de pedra é desenhada muitas vezes com uma matriz por instância."
  },
  {
    "sourceSlug": "rock-debris-scattering",
    "targetSlug": "ground-cover",
    "relationType": "complementary",
    "description": "A base das pedras grandes mascara a vegetação rasteira, que pode adensar ao redor delas."
  },
  {
    "sourceSlug": "rock-debris-scattering",
    "targetSlug": "terrain-blending",
    "relationType": "complementary",
    "description": "A mistura com o material do terreno suaviza a linha de contato da pedra enterrada."
  },
  {
    "sourceSlug": "runtime-virtual-texturing",
    "targetSlug": "terrain-blending",
    "relationType": "used_with",
    "description": "A RVT guarda cor, normal e altura do terreno que o shader do objeto lê na base."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "terrain-blending",
    "relationType": "prerequisite",
    "description": "A variante por profundidade depende de ler a profundidade do terreno já desenhado."
  },
  {
    "sourceSlug": "terrain-blending",
    "targetSlug": "landscape-layers",
    "relationType": "used_with",
    "description": "O objeto reproduz o resultado das camadas do terreno no ponto onde toca o chão."
  },
  {
    "sourceSlug": "terrain-blending",
    "targetSlug": "triplanar-mapping",
    "relationType": "used_with",
    "description": "Triplanar evita que o material do solo estique nas faces verticais do objeto."
  },
  {
    "sourceSlug": "landscape-layers",
    "targetSlug": "height-based-blending",
    "relationType": "used_with",
    "description": "Um mapa de altura por camada recorta a transição que os pesos sozinhos deixam lavada."
  },
  {
    "sourceSlug": "triplanar-mapping",
    "targetSlug": "landscape-layers",
    "relationType": "complementary",
    "description": "Nas encostas, a projeção triplanar evita que a textura da camada estique."
  },
  {
    "sourceSlug": "landscape-layers",
    "targetSlug": "runtime-virtual-texturing",
    "relationType": "used_with",
    "description": "O resultado das camadas pode ser gravado em uma textura virtual e reaproveitado, sem repetir a mistura a cada pixel."
  }
];
