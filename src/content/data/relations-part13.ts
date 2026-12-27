import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_13: SeedRelation[] = [
  {
    "sourceSlug": "bounding-volume-hierarchy",
    "targetSlug": "hardware-ray-tracing",
    "relationType": "prerequisite",
    "description": "A travessia de uma BVH é o trabalho que o hardware acelera."
  },
  {
    "sourceSlug": "hardware-ray-tracing",
    "targetSlug": "tlas-blas",
    "relationType": "used_with",
    "description": "A geometria chega ao hardware organizada em BLAS e instanciada em uma TLAS."
  },
  {
    "sourceSlug": "hardware-ray-tracing",
    "targetSlug": "ray-queries",
    "relationType": "prerequisite",
    "description": "A consulta inline usa o suporte de ray tracing da GPU e do driver exposto pela API."
  },
  {
    "sourceSlug": "hardware-ray-tracing",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "O orçamento de raios é baixo, e o denoiser reconstrói a imagem ruidosa."
  },
  {
    "sourceSlug": "hardware-ray-tracing",
    "targetSlug": "path-tracing",
    "relationType": "used_with",
    "description": "Path tracing interativo usa essas unidades para testar cada rebote."
  },
  {
    "sourceSlug": "tlas-blas",
    "targetSlug": "ray-queries",
    "relationType": "prerequisite",
    "description": "A ray query percorre uma TLAS que referencia BLAS; sem elas montadas não há o que consultar."
  },
  {
    "sourceSlug": "ray-queries",
    "targetSlug": "ray-traced-shadows",
    "relationType": "used_with",
    "description": "Um raio de sombra só precisa saber se há oclusor, caso simples para a consulta inline no passe de luz."
  },
  {
    "sourceSlug": "ray-queries",
    "targetSlug": "ray-traced-ambient-occlusion",
    "relationType": "used_with",
    "description": "Raios curtos de oclusão podem ser lançados direto do compute, com tMax igual ao raio de oclusão."
  },
  {
    "sourceSlug": "ray-queries",
    "targetSlug": "denoising",
    "relationType": "complementary",
    "description": "Com poucos raios por pixel, o resultado da consulta sai ruidoso e precisa de um filtro depois."
  },
  {
    "sourceSlug": "bounding-volume-hierarchy",
    "targetSlug": "tlas-blas",
    "relationType": "prerequisite",
    "description": "TLAS e BLAS são BVHs em dois níveis: uma sobre instâncias e outra sobre a geometria."
  },
  {
    "sourceSlug": "bounding-volume-hierarchy",
    "targetSlug": "raycasting",
    "relationType": "used_with",
    "description": "A BVH reduz o raycast contra uma malha densa a poucos testes de caixa e de triângulo."
  },
  {
    "sourceSlug": "bounding-volume-hierarchy",
    "targetSlug": "path-tracing",
    "relationType": "used_with",
    "description": "Cada quique do caminho dispara uma consulta de interseção, que a BVH acelera."
  },
  {
    "sourceSlug": "bounding-volume-hierarchy",
    "targetSlug": "frustum-culling",
    "relationType": "complementary",
    "description": "A mesma hierarquia de caixas permite descartar grupos inteiros fora do frustum."
  },
  {
    "sourceSlug": "tlas-blas",
    "targetSlug": "gpu-instancing",
    "relationType": "related",
    "description": "Os dois reutilizam uma malha com várias transformações, um no ray tracing e outro no draw call."
  },
  {
    "sourceSlug": "path-tracing",
    "targetSlug": "ray-traced-global-illumination",
    "relationType": "prerequisite",
    "description": "A RTGI em tempo real usa o estimador do path tracing com poucos raios e rebotes."
  },
  {
    "sourceSlug": "bounding-volume-hierarchy",
    "targetSlug": "ray-traced-global-illumination",
    "relationType": "prerequisite",
    "description": "Cada raio indireto depende da BVH para achar o acerto sem testar todos os triângulos."
  },
  {
    "sourceSlug": "ray-traced-global-illumination",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "O denoiser transforma a estimativa de poucos raios por pixel em uma imagem estável."
  },
  {
    "sourceSlug": "ray-traced-global-illumination",
    "targetSlug": "restir",
    "relationType": "used_with",
    "description": "ReSTIR GI reaproveita caminhos indiretos entre pixels e quadros."
  },
  {
    "sourceSlug": "ray-traced-global-illumination",
    "targetSlug": "lightmaps",
    "relationType": "alternative",
    "description": "Lightmaps pré-calculam a luz indireta de cenas estáticas, sem raios em tempo de execução."
  },
  {
    "sourceSlug": "bounding-volume-hierarchy",
    "targetSlug": "ray-traced-reflections",
    "relationType": "prerequisite",
    "description": "O raio de reflexão percorre a BVH para achar o ponto atingido sem testar todos os triângulos."
  },
  {
    "sourceSlug": "screen-space-reflections",
    "targetSlug": "ray-traced-reflections",
    "relationType": "alternative",
    "description": "SSR marcha no depth buffer e é mais barato, mas perde o que está fora da tela."
  },
  {
    "sourceSlug": "ray-traced-reflections",
    "targetSlug": "importance-sampling",
    "relationType": "used_with",
    "description": "Amostrar a BRDF concentra os poucos raios nas direções que mais contribuem."
  },
  {
    "sourceSlug": "ray-traced-reflections",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "O passe traça poucos raios e depende do denoiser para chegar a uma imagem estável."
  },
  {
    "sourceSlug": "ray-traced-reflections",
    "targetSlug": "hybrid-reflections",
    "relationType": "related",
    "description": "O esquema híbrido tenta screen space primeiro e usa ray tracing onde ele falha."
  },
  {
    "sourceSlug": "bounding-volume-hierarchy",
    "targetSlug": "ray-traced-shadows",
    "relationType": "prerequisite",
    "description": "Cada raio de sombra percorre a BVH para achar um bloqueador sem testar todos os triângulos."
  },
  {
    "sourceSlug": "ray-traced-shadows",
    "targetSlug": "shadow-mapping",
    "relationType": "alternative",
    "description": "O shadow map consulta uma profundidade rasterizada da luz; o raio testa a geometria direto, com custo maior por pixel."
  },
  {
    "sourceSlug": "ray-traced-shadows",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "Com cerca de um raio por pixel, o denoiser reconstrói a penumbra a partir do sinal ruidoso."
  },
  {
    "sourceSlug": "ray-traced-shadows",
    "targetSlug": "blue-noise-sampling",
    "relationType": "used_with",
    "description": "Blue noise escolhe os pontos na luz e espalha o erro em alta frequência, mais fácil de filtrar."
  },
  {
    "sourceSlug": "refraction",
    "targetSlug": "ray-traced-translucency",
    "relationType": "prerequisite",
    "description": "A lei de Snell define para onde o raio segue em cada interface."
  },
  {
    "sourceSlug": "fresnel-effect",
    "targetSlug": "ray-traced-translucency",
    "relationType": "prerequisite",
    "description": "Fresnel dá a proporção entre o raio refletido e o refratado."
  },
  {
    "sourceSlug": "ray-traced-translucency",
    "targetSlug": "ray-traced-caustics",
    "relationType": "complementary",
    "description": "A translucidez mostra o que se vê através do vidro; as cáusticas tratam a luz que ele concentra nas superfícies."
  },
  {
    "sourceSlug": "ray-traced-translucency",
    "targetSlug": "ray-traced-reflections",
    "relationType": "used_with",
    "description": "A reflexão externa e a interna do dielétrico usam o mesmo traçado de raios refletidos."
  },
  {
    "sourceSlug": "ray-traced-translucency",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "O sorteio entre reflexão e refração gera ruído com poucas amostras, que o denoiser reduz."
  },
  {
    "sourceSlug": "hardware-ray-tracing",
    "targetSlug": "ray-traced-caustics",
    "relationType": "prerequisite",
    "description": "Os fotons são traçados na GPU usando o hardware de interseção e a estrutura de aceleração."
  },
  {
    "sourceSlug": "ray-traced-caustics",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "Com poucos fotons o padrão granula, e um filtro espacial ou temporal o estabiliza."
  },
  {
    "sourceSlug": "monte-carlo-simulation",
    "targetSlug": "importance-sampling",
    "relationType": "prerequisite",
    "description": "O estimador de Monte Carlo é a base: importance sampling muda a distribuição dos sorteios e corrige com a PDF."
  },
  {
    "sourceSlug": "importance-sampling",
    "targetSlug": "path-tracing",
    "relationType": "used_with",
    "description": "Cada rebote do path tracer sorteia a direção pela BRDF ou pelas luzes e divide pela PDF."
  },
  {
    "sourceSlug": "importance-sampling",
    "targetSlug": "ggx-microfacet-brdf",
    "relationType": "used_with",
    "description": "Em superfícies GGX, sorteia-se a normal da microfaceta para concentrar raios no lóbulo especular."
  },
  {
    "sourceSlug": "importance-sampling",
    "targetSlug": "restir",
    "relationType": "prerequisite",
    "description": "ReSTIR reamostra candidatos por importância e reaproveita reservatórios entre pixels e quadros."
  },
  {
    "sourceSlug": "importance-sampling",
    "targetSlug": "blue-noise-sampling",
    "relationType": "complementary",
    "description": "Importance sampling decide a densidade das amostras; blue noise distribui o erro restante na tela de forma menos visível."
  },
  {
    "sourceSlug": "blue-noise-sampling",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "O erro em alta frequência é removido com menos borrão pelo filtro."
  },
  {
    "sourceSlug": "blue-noise-sampling",
    "targetSlug": "taa",
    "relationType": "used_with",
    "description": "Máscaras espaço-temporais dão ao TAA amostras que convergem melhor em pixels parados."
  },
  {
    "sourceSlug": "blue-noise-sampling",
    "targetSlug": "poisson-disk-sampling",
    "relationType": "related",
    "description": "Os dois evitam aglomerados; Poisson disk gera pontos com distância mínima, a máscara gera valores por pixel."
  },
  {
    "sourceSlug": "path-tracing",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "O path tracing gera a imagem ruidosa que o denoiser reconstrói."
  },
  {
    "sourceSlug": "denoising",
    "targetSlug": "svgf",
    "relationType": "prerequisite",
    "description": "O SVGF parte do filtro à-trous com paradas de borda e o guia pela variância."
  },
  {
    "sourceSlug": "denoising",
    "targetSlug": "nrd-denoising",
    "relationType": "prerequisite",
    "description": "Entender redução de ruído por reuso de amostras vem antes de configurar as entradas da NRD."
  },
  {
    "sourceSlug": "denoising",
    "targetSlug": "importance-sampling",
    "relationType": "complementary",
    "description": "A amostragem por importância reduz a variância na origem e deixa menos trabalho para o filtro."
  },
  {
    "sourceSlug": "motion-vectors",
    "targetSlug": "svgf",
    "relationType": "used_with",
    "description": "Os vetores de movimento dizem onde buscar o histórico de cada pixel."
  },
  {
    "sourceSlug": "path-tracing",
    "targetSlug": "svgf",
    "relationType": "used_with",
    "description": "O path tracer entrega a imagem ruidosa de 1 amostra que o SVGF reconstrói."
  },
  {
    "sourceSlug": "svgf",
    "targetSlug": "nrd-denoising",
    "relationType": "alternative",
    "description": "O NRD é uma biblioteca pronta de denoisers para o mesmo problema de poucos raios por pixel."
  },
  {
    "sourceSlug": "motion-vectors",
    "targetSlug": "nrd-denoising",
    "relationType": "prerequisite",
    "description": "A NRD lê IN_MV para buscar o histórico do pixel no quadro anterior."
  },
  {
    "sourceSlug": "nrd-denoising",
    "targetSlug": "ray-traced-shadows",
    "relationType": "used_with",
    "description": "O SIGMA filtra a visibilidade ruidosa dos raios de sombra usando a distância até o oclusor."
  },
  {
    "sourceSlug": "nrd-denoising",
    "targetSlug": "ray-traced-reflections",
    "relationType": "used_with",
    "description": "ReBLUR e ReLAX limpam o sinal especular dos reflexos, guiados por roughness e hit distance."
  }
];
