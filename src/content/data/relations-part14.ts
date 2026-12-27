import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_14: SeedRelation[] = [
  {
    "sourceSlug": "screen-space-reflections",
    "targetSlug": "hi-z-ssr",
    "relationType": "prerequisite",
    "description": "O Hi-Z SSR troca a marcha linear do SSR por uma travessia hierárquica."
  },
  {
    "sourceSlug": "hi-z-ssr",
    "targetSlug": "stochastic-ssr",
    "relationType": "used_with",
    "description": "O SSR estocástico sorteia direções pela BRDF e traça cada raio na pirâmide."
  },
  {
    "sourceSlug": "hi-z-ssr",
    "targetSlug": "reflection-fallback-hierarchy",
    "relationType": "used_with",
    "description": "O Hi-Z SSR é a primeira fonte; quando o raio falha, a hierarquia recorre a probes ou ao céu."
  },
  {
    "sourceSlug": "hi-z-ssr",
    "targetSlug": "hi-z-occlusion",
    "relationType": "related",
    "description": "Ambos usam pirâmide de profundidade, mas o culling guarda o valor mais distante e o SSR o mais próximo."
  },
  {
    "sourceSlug": "hi-z-ssr",
    "targetSlug": "planar-reflections",
    "relationType": "alternative",
    "description": "A reflexão planar redesenha a cena e mostra o que está fora da tela, mas só em planos."
  },
  {
    "sourceSlug": "screen-space-reflections",
    "targetSlug": "stochastic-ssr",
    "relationType": "prerequisite",
    "description": "A SSSR parte do ray marching no depth buffer da SSR e acrescenta direções sorteadas e filtragem."
  },
  {
    "sourceSlug": "importance-sampling",
    "targetSlug": "stochastic-ssr",
    "relationType": "prerequisite",
    "description": "Sortear raios pela GGX e dividir pela PDF é importance sampling aplicado ao reflexo."
  },
  {
    "sourceSlug": "stochastic-ssr",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "Com cerca de um raio por pixel, o resultado precisa de filtro espacial e temporal."
  },
  {
    "sourceSlug": "stochastic-ssr",
    "targetSlug": "reflection-fallback-hierarchy",
    "relationType": "used_with",
    "description": "Quando o raio não acha hit na tela, a hierarquia decide qual probe ou environment map usar."
  },
  {
    "sourceSlug": "screen-space-reflections",
    "targetSlug": "hybrid-reflections",
    "relationType": "prerequisite",
    "description": "O primeiro estágio do híbrido é um SSR; é preciso saber onde ele falha."
  },
  {
    "sourceSlug": "hybrid-reflections",
    "targetSlug": "hi-z-ssr",
    "relationType": "used_with",
    "description": "A pirâmide de profundidade acelera a marcha em tela antes do fallback."
  },
  {
    "sourceSlug": "hybrid-reflections",
    "targetSlug": "reflection-fallback-hierarchy",
    "relationType": "related",
    "description": "O híbrido é uma cadeia de fontes: tela, BVH e environment map."
  },
  {
    "sourceSlug": "hybrid-reflections",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "Com poucos raios por pixel em superfícies rugosas, o resultado precisa de filtro."
  },
  {
    "sourceSlug": "reflection-probes",
    "targetSlug": "box-projected-cubemaps",
    "relationType": "used_with",
    "description": "A projeção em caixa corrige a paralaxe da sonda em salas retangulares."
  },
  {
    "sourceSlug": "reflection-probes",
    "targetSlug": "reflection-fallback-hierarchy",
    "relationType": "used_with",
    "description": "Na hierarquia, a sonda responde quando SSR ou raios falham, antes do céu."
  },
  {
    "sourceSlug": "image-based-lighting",
    "targetSlug": "reflection-probes",
    "relationType": "prerequisite",
    "description": "A sonda aplica iluminação por imagem com um cubemap local e mips pré-filtrados."
  },
  {
    "sourceSlug": "reflection-probes",
    "targetSlug": "screen-space-reflections",
    "relationType": "complementary",
    "description": "O SSR traz o detalhe visível na tela e a sonda cobre o que está fora dela."
  },
  {
    "sourceSlug": "reflection-probes",
    "targetSlug": "light-probes",
    "relationType": "related",
    "description": "As duas amostram a cena em pontos: a light probe para luz difusa, a reflection probe para especular."
  },
  {
    "sourceSlug": "box-projected-cubemaps",
    "targetSlug": "reflection-fallback-hierarchy",
    "relationType": "used_with",
    "description": "O cubemap projetado serve de nível local, consultado quando o reflexo em tela falha e antes do ambiente global."
  },
  {
    "sourceSlug": "box-projected-cubemaps",
    "targetSlug": "planar-reflections",
    "relationType": "alternative",
    "description": "Planar reflections renderizam de novo a cena para um plano exato. A caixa aproxima a sala com custo bem menor."
  },
  {
    "sourceSlug": "box-projected-cubemaps",
    "targetSlug": "hi-z-ssr",
    "relationType": "complementary",
    "description": "O SSR resolve o que está visível na tela. O cubemap corrigido preenche os raios que saem dela ou ficam ocultos."
  },
  {
    "sourceSlug": "screen-space-reflections",
    "targetSlug": "reflection-fallback-hierarchy",
    "relationType": "prerequisite",
    "description": "Entender onde o SSR falha explica por que as camadas de reserva existem."
  },
  {
    "sourceSlug": "planar-reflections",
    "targetSlug": "screen-space-reflections",
    "relationType": "alternative",
    "description": "SSR reaproveita a imagem atual e não redesenha a geometria, mas perde o que está fora da tela."
  },
  {
    "sourceSlug": "planar-reflections",
    "targetSlug": "reflection-probes",
    "relationType": "alternative",
    "description": "Probes servem superfícies curvas ou rugosas com um cubemap aproximado; o reflexo planar dá paralaxe correta num plano."
  },
  {
    "sourceSlug": "fresnel-effect",
    "targetSlug": "planar-reflections",
    "relationType": "used_with",
    "description": "O termo de Fresnel define quanto da textura refletida aparece em cada ângulo de visão."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "glossy-reflections",
    "relationType": "prerequisite",
    "description": "A distribuição GGX e a roughness definem a largura do lóbulo que borra o reflexo."
  },
  {
    "sourceSlug": "glossy-reflections",
    "targetSlug": "importance-sampling",
    "relationType": "used_with",
    "description": "Os raios e o pré-filtro do cubemap sorteiam direções conforme a GGX para gastar amostras onde o lóbulo pesa."
  },
  {
    "sourceSlug": "glossy-reflections",
    "targetSlug": "stochastic-ssr",
    "relationType": "used_with",
    "description": "O SSR estocástico produz o reflexo glossy sorteando raios do lóbulo em espaço de tela e filtrando o ruído."
  },
  {
    "sourceSlug": "glossy-reflections",
    "targetSlug": "reflection-probes",
    "relationType": "used_with",
    "description": "O cubemap de cada probe é pré-filtrado em mips para responder à roughness do material."
  },
  {
    "sourceSlug": "glossy-reflections",
    "targetSlug": "specular-highlights",
    "relationType": "related",
    "description": "O brilho especular é o mesmo lóbulo refletindo uma fonte de luz pequena e intensa."
  },
  {
    "sourceSlug": "specular-highlights",
    "targetSlug": "ggx-microfacet-brdf",
    "relationType": "prerequisite",
    "description": "Entender o realce e o lóbulo especular prepara o estudo dos termos D, G e F do GGX."
  },
  {
    "sourceSlug": "specular-highlights",
    "targetSlug": "roughness-maps",
    "relationType": "used_with",
    "description": "O mapa de rugosidade muda a largura e o pico do realce em cada ponto da superfície."
  },
  {
    "sourceSlug": "specular-highlights",
    "targetSlug": "specular-anti-aliasing",
    "relationType": "complementary",
    "description": "O anti-aliasing especular alarga o lóbulo onde o realce ficaria menor que um pixel e cintilaria."
  },
  {
    "sourceSlug": "specular-highlights",
    "targetSlug": "bloom",
    "relationType": "used_with",
    "description": "Realces em HDR passam do limiar do bloom e ganham um halo no pós-processamento."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "specular-anti-aliasing",
    "relationType": "prerequisite",
    "description": "O filtro soma variância ao α² da distribuição GGX."
  },
  {
    "sourceSlug": "specular-anti-aliasing",
    "targetSlug": "normal-mapping",
    "relationType": "used_with",
    "description": "A variância do normal map é convertida em roughness nos mipmaps."
  },
  {
    "sourceSlug": "specular-anti-aliasing",
    "targetSlug": "taa",
    "relationType": "complementary",
    "description": "O filtro reduz o ruído na origem e o TAA acumula o que resta entre quadros."
  }
];
