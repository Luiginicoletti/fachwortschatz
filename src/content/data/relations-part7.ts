import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_7: SeedRelation[] = [
  {
    "sourceSlug": "anti-aliasing",
    "targetSlug": "msaa",
    "relationType": "prerequisite",
    "description": "Entender aliasing por subamostragem explica por que MSAA testa várias posições por pixel."
  },
  {
    "sourceSlug": "msaa",
    "targetSlug": "alpha-to-coverage",
    "relationType": "prerequisite",
    "description": "A2C escreve na máscara de samples que o MSAA cria; sem MSAA não há o que cobrir."
  },
  {
    "sourceSlug": "msaa",
    "targetSlug": "taa",
    "relationType": "alternative",
    "description": "MSAA amostra várias posições no mesmo quadro; TAA acumula amostras ao longo de quadros."
  },
  {
    "sourceSlug": "msaa",
    "targetSlug": "fxaa",
    "relationType": "alternative",
    "description": "FXAA filtra a imagem final e custa menos memória; MSAA usa cobertura real da geometria."
  },
  {
    "sourceSlug": "msaa",
    "targetSlug": "specular-anti-aliasing",
    "relationType": "complementary",
    "description": "Specular anti-aliasing trata o cintilar dentro do triângulo, que o MSAA não alcança."
  },
  {
    "sourceSlug": "fxaa",
    "targetSlug": "smaa",
    "relationType": "alternative",
    "description": "Os dois são passes sobre a imagem final. O SMAA reconstrói padrões de borda e preserva mais nitidez, com mais passes."
  },
  {
    "sourceSlug": "fxaa",
    "targetSlug": "taa",
    "relationType": "alternative",
    "description": "O TAA acumula quadros e reduz cintilação. O FXAA age em um quadro só e não precisa de motion vectors."
  },
  {
    "sourceSlug": "tone-mapping",
    "targetSlug": "fxaa",
    "relationType": "used_with",
    "description": "O FXAA roda depois do tone mapping, sobre cor LDR não linear, para os limiares de luma funcionarem."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "fxaa",
    "relationType": "prerequisite",
    "description": "O FXAA é um passe de tela inteira que lê a textura da cena, a base do pós-processamento."
  },
  {
    "sourceSlug": "smaa",
    "targetSlug": "msaa",
    "relationType": "complementary",
    "description": "Os modos S2x e 4x rodam o SMAA sobre amostras de MSAA 2x para recuperar detalhe subpixel."
  },
  {
    "sourceSlug": "smaa",
    "targetSlug": "temporal-reprojection",
    "relationType": "used_with",
    "description": "O SMAA T2x reprojeta o frame anterior para combinar as duas amostras sem tanto ghosting."
  },
  {
    "sourceSlug": "smaa",
    "targetSlug": "subpixel-jitter",
    "relationType": "used_with",
    "description": "No T2x, a câmera alterna dois deslocamentos subpixel e o passe de pesos usa os índices correspondentes."
  },
  {
    "sourceSlug": "smaa",
    "targetSlug": "taa",
    "relationType": "alternative",
    "description": "O TAA acumula muitos frames e reduz mais a cintilação; o SMAA 1x trabalha num frame só e não deixa rastro."
  },
  {
    "sourceSlug": "subpixel-jitter",
    "targetSlug": "taa",
    "relationType": "prerequisite",
    "description": "O jitter faz cada quadro amostrar um ponto diferente do pixel, e o TAA acumula essas amostras."
  },
  {
    "sourceSlug": "temporal-reprojection",
    "targetSlug": "taa",
    "relationType": "prerequisite",
    "description": "A reprojeção encontra no histórico o mesmo ponto da superfície antes da mistura."
  },
  {
    "sourceSlug": "taa",
    "targetSlug": "temporal-super-resolution",
    "relationType": "prerequisite",
    "description": "O upscaling temporal estende a acumulação do TAA para uma saída de resolução maior."
  },
  {
    "sourceSlug": "motion-vectors",
    "targetSlug": "temporal-reprojection",
    "relationType": "prerequisite",
    "description": "Os motion vectors dizem de qual posição do histórico cada pixel deve ler."
  },
  {
    "sourceSlug": "temporal-reprojection",
    "targetSlug": "temporal-super-resolution",
    "relationType": "used_with",
    "description": "O upscaling temporal reprojeta o histórico para juntar amostras em resolução maior."
  },
  {
    "sourceSlug": "temporal-reprojection",
    "targetSlug": "svgf",
    "relationType": "prerequisite",
    "description": "O SVGF reprojeta cor e momentos do quadro anterior antes de misturar com o atual."
  },
  {
    "sourceSlug": "subpixel-jitter",
    "targetSlug": "temporal-super-resolution",
    "relationType": "prerequisite",
    "description": "O jitter dá a cada frame posições de amostra novas, que o TSR acumula em uma grade maior."
  },
  {
    "sourceSlug": "subpixel-jitter",
    "targetSlug": "motion-vectors",
    "relationType": "used_with",
    "description": "Os motion vectors devem excluir o jitter, ou o resolve precisa removê-lo antes de reprojetar."
  },
  {
    "sourceSlug": "subpixel-jitter",
    "targetSlug": "msaa",
    "relationType": "alternative",
    "description": "O MSAA tira várias amostras de cobertura no mesmo quadro; o jitter as espalha no tempo."
  },
  {
    "sourceSlug": "subpixel-jitter",
    "targetSlug": "mipmapping",
    "relationType": "related",
    "description": "Com jitter e upscaling, um mip bias negativo preserva o detalhe das texturas."
  },
  {
    "sourceSlug": "motion-vectors",
    "targetSlug": "taa",
    "relationType": "used_with",
    "description": "O TAA lê o histórico na posição indicada pelo vetor e o mistura com o quadro atual."
  },
  {
    "sourceSlug": "motion-vectors",
    "targetSlug": "temporal-super-resolution",
    "relationType": "prerequisite",
    "description": "O upscaler temporal precisa dos vetores para acumular amostras sobre a mesma superfície."
  },
  {
    "sourceSlug": "motion-vectors",
    "targetSlug": "motion-blur",
    "relationType": "used_with",
    "description": "O motion blur amostra a imagem ao longo da direção e do comprimento do vetor."
  },
  {
    "sourceSlug": "temporal-super-resolution",
    "targetSlug": "dlss",
    "relationType": "alternative",
    "description": "Ambos fazem upscaling temporal; o DLSS usa rede neural em GPUs NVIDIA RTX."
  },
  {
    "sourceSlug": "temporal-super-resolution",
    "targetSlug": "dynamic-resolution-scaling",
    "relationType": "used_with",
    "description": "A resolução dinâmica varia o render interno e o TSR mantém a saída fixa."
  },
  {
    "sourceSlug": "motion-vectors",
    "targetSlug": "dlss",
    "relationType": "prerequisite",
    "description": "O DLSS usa motion vectors para reprojetar o histórico; erros neles viram rastros."
  },
  {
    "sourceSlug": "subpixel-jitter",
    "targetSlug": "dlss",
    "relationType": "prerequisite",
    "description": "O jitter faz cada quadro amostrar posições diferentes, que o DLSS acumula em mais detalhe."
  },
  {
    "sourceSlug": "dlss",
    "targetSlug": "taa",
    "relationType": "alternative",
    "description": "O DLSS, ou DLAA em 1x, substitui o passe de TAA e troca heurísticas de histórico por uma rede treinada."
  },
  {
    "sourceSlug": "dlss",
    "targetSlug": "fsr",
    "relationType": "alternative",
    "description": "Ambos fazem upscaling; o FSR até a versão 3.1 roda em GPUs de vários fabricantes, e o FSR 4 exige GPUs AMD compatíveis."
  },
  {
    "sourceSlug": "dlss",
    "targetSlug": "frame-generation",
    "relationType": "used_with",
    "description": "O DLSS SR reconstrói cada quadro renderizado e a geração de quadros insere quadros entre eles."
  },
  {
    "sourceSlug": "subpixel-jitter",
    "targetSlug": "xess",
    "relationType": "prerequisite",
    "description": "O XeSS depende do jitter para obter amostras em posições diferentes a cada quadro."
  },
  {
    "sourceSlug": "motion-vectors",
    "targetSlug": "xess",
    "relationType": "prerequisite",
    "description": "Os motion vectors alinham o histórico antes de a rede combiná-lo com o quadro atual."
  },
  {
    "sourceSlug": "xess",
    "targetSlug": "taa",
    "relationType": "alternative",
    "description": "O XeSS ocupa o lugar do TAA no pipeline e usa entradas parecidas."
  },
  {
    "sourceSlug": "xess",
    "targetSlug": "dlss",
    "relationType": "alternative",
    "description": "Os dois são upscalers temporais com rede neural; o DLSS exige GPU NVIDIA RTX."
  },
  {
    "sourceSlug": "xess",
    "targetSlug": "fsr",
    "relationType": "alternative",
    "description": "Um motor com as mesmas entradas pode oferecer XeSS e FSR como opções."
  },
  {
    "sourceSlug": "temporal-reprojection",
    "targetSlug": "fsr",
    "relationType": "prerequisite",
    "description": "O FSR 2+ reprojeta o histórico para somar amostras de quadros anteriores."
  },
  {
    "sourceSlug": "fsr",
    "targetSlug": "motion-vectors",
    "relationType": "used_with",
    "description": "A partir do FSR 2, o motor precisa enviar motion vectors para localizar cada pixel no histórico."
  },
  {
    "sourceSlug": "fsr",
    "targetSlug": "subpixel-jitter",
    "relationType": "used_with",
    "description": "O jitter da câmera dá ao FSR 2+ posições de amostra novas a cada quadro."
  },
  {
    "sourceSlug": "fsr",
    "targetSlug": "dynamic-resolution-scaling",
    "relationType": "used_with",
    "description": "A resolução de render varia com a carga e o FSR amplia para uma saída fixa."
  },
  {
    "sourceSlug": "render-targets",
    "targetSlug": "dynamic-resolution-scaling",
    "relationType": "prerequisite",
    "description": "O DRS desenha a cena num viewport menor de um alvo fora da tela e depois o amostra no upscale."
  },
  {
    "sourceSlug": "dynamic-resolution-scaling",
    "targetSlug": "adaptive-quality",
    "relationType": "related",
    "description": "A resolução é um dos botões da qualidade adaptativa, com efeito direto no custo por pixel."
  },
  {
    "sourceSlug": "dynamic-resolution-scaling",
    "targetSlug": "taa",
    "relationType": "used_with",
    "description": "O TAA suaviza a troca de escala, desde que o histórico considere a resolução de cada quadro."
  },
  {
    "sourceSlug": "motion-vectors",
    "targetSlug": "frame-generation",
    "relationType": "prerequisite",
    "description": "Os vetores de movimento indicam para onde cada pixel da geometria vai entre os dois quadros reais."
  },
  {
    "sourceSlug": "frame-generation",
    "targetSlug": "fsr",
    "relationType": "used_with",
    "description": "O FSR 3 combina upscaling temporal com um passo de interpolação de quadros."
  },
  {
    "sourceSlug": "frame-generation",
    "targetSlug": "temporal-super-resolution",
    "relationType": "complementary",
    "description": "A super-resolução reduz o custo de cada quadro real e a geração multiplica os quadros exibidos."
  },
  {
    "sourceSlug": "frame-generation",
    "targetSlug": "temporal-reprojection",
    "relationType": "related",
    "description": "Ambos deslocam pixels com vetores de movimento; a reprojeção acumula histórico, a geração cria um quadro novo."
  }
];
