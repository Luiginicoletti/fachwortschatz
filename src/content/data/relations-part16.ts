import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_16: SeedRelation[] = [
  {
    "sourceSlug": "albedo-base-color",
    "targetSlug": "metalness-roughness-workflow",
    "relationType": "prerequisite",
    "description": "A base color é uma das entradas do fluxo metálico, e seu sentido muda com o mapa metallic."
  },
  {
    "sourceSlug": "albedo-base-color",
    "targetSlug": "fresnel-effect",
    "relationType": "related",
    "description": "Nos metais a base color é o F0, ponto de partida da curva de Fresnel."
  },
  {
    "sourceSlug": "albedo-base-color",
    "targetSlug": "layered-materials",
    "relationType": "used_with",
    "description": "Cada camada traz sua base color, misturada por máscara antes da iluminação."
  },
  {
    "sourceSlug": "albedo-base-color",
    "targetSlug": "vertex-color-blending",
    "relationType": "used_with",
    "description": "A cor de vértice tinge ou mistura base colors sem criar novas texturas."
  },
  {
    "sourceSlug": "normal-mapping",
    "targetSlug": "detail-normal-maps",
    "relationType": "prerequisite",
    "description": "O detail map usa a mesma decodificação e a mesma base tangente do normal mapping."
  },
  {
    "sourceSlug": "tileable-textures",
    "targetSlug": "detail-normal-maps",
    "relationType": "prerequisite",
    "description": "O detail map precisa ladrilhar sem costura porque se repete muitas vezes na superfície."
  },
  {
    "sourceSlug": "detail-normal-maps",
    "targetSlug": "detail-textures",
    "relationType": "related",
    "description": "Detail textures repetem cor ou rugosidade em alta frequência, e aqui a mesma ideia se aplica às normais."
  },
  {
    "sourceSlug": "detail-normal-maps",
    "targetSlug": "mipmapping",
    "relationType": "used_with",
    "description": "Os mips reduzem o serrilhado do detalhe distante, mas encurtam a normal média, que precisa ser renormalizada."
  },
  {
    "sourceSlug": "detail-normal-maps",
    "targetSlug": "specular-anti-aliasing",
    "relationType": "complementary",
    "description": "O antialiasing especular converte a variação de normais finas em rugosidade e reduz a cintilação."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "roughness-maps",
    "relationType": "prerequisite",
    "description": "O GGX explica como a roughness vira alpha e muda o formato do highlight."
  },
  {
    "sourceSlug": "roughness-maps",
    "targetSlug": "metalness-roughness-workflow",
    "relationType": "used_with",
    "description": "No fluxo metalness-roughness, o mapa ocupa o canal G ao lado do metalness no B."
  },
  {
    "sourceSlug": "roughness-maps",
    "targetSlug": "specular-anti-aliasing",
    "relationType": "complementary",
    "description": "O anti-aliasing especular aumenta a roughness onde as normais variam dentro do pixel."
  },
  {
    "sourceSlug": "roughness-maps",
    "targetSlug": "rain-puddles",
    "relationType": "used_with",
    "description": "Poças reduzem a roughness nas áreas molhadas para o reflexo ficar nítido."
  },
  {
    "sourceSlug": "height-maps",
    "targetSlug": "parallax-occlusion-mapping",
    "relationType": "prerequisite",
    "description": "O parallax occlusion marcha um raio sobre o height map para achar o ponto visível."
  },
  {
    "sourceSlug": "height-maps",
    "targetSlug": "displacement-mapping",
    "relationType": "prerequisite",
    "description": "O displacement lê a altura do mapa e move cada vértice ao longo da normal."
  },
  {
    "sourceSlug": "height-maps",
    "targetSlug": "height-based-blending",
    "relationType": "prerequisite",
    "description": "A altura de cada material, lida de um height map, decide qual camada aparece em cada texel."
  },
  {
    "sourceSlug": "height-maps",
    "targetSlug": "normal-mapping",
    "relationType": "related",
    "description": "Um normal map pode ser gerado a partir das derivadas do height map e ilumina o mesmo relevo."
  },
  {
    "sourceSlug": "fresnel-effect",
    "targetSlug": "ggx-microfacet-brdf",
    "relationType": "prerequisite",
    "description": "O termo F do BRDF é o efeito Fresnel, que aumenta o reflexo em ângulos rasantes."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "multi-scatter-energy-compensation",
    "relationType": "prerequisite",
    "description": "A compensação corrige o que o lobo GGX de um bounce perde, e a tabela E é integrada a partir dele."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "image-based-lighting",
    "relationType": "used_with",
    "description": "O mapa de ambiente é pré-filtrado com a distribuição GGX para cada nível de rugosidade."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "anisotropy",
    "relationType": "prerequisite",
    "description": "A anisotropia estende o GGX ao trocar uma rugosidade por duas, at e ab."
  },
  {
    "sourceSlug": "parallax-mapping",
    "targetSlug": "parallax-occlusion-mapping",
    "relationType": "prerequisite",
    "description": "O parallax mapping desloca o UV com uma amostra; o POM troca essa estimativa por uma marcha no height map."
  },
  {
    "sourceSlug": "parallax-occlusion-mapping",
    "targetSlug": "normal-mapping",
    "relationType": "used_with",
    "description": "O POM escolhe o UV visível e o normal map ilumina o relevo nesse ponto."
  },
  {
    "sourceSlug": "parallax-occlusion-mapping",
    "targetSlug": "displacement-mapping",
    "relationType": "alternative",
    "description": "O displacement move vértices e muda a silhueta; o POM só muda o que cada pixel amostra."
  },
  {
    "sourceSlug": "displacement-mapping",
    "targetSlug": "tessellation",
    "relationType": "used_with",
    "description": "A tessellation cria na GPU os vértices que o deslocamento precisa para mostrar detalhe."
  },
  {
    "sourceSlug": "displacement-mapping",
    "targetSlug": "normal-mapping",
    "relationType": "complementary",
    "description": "O deslocamento cuida das formas grandes e o mapa de normais ilumina o detalhe menor que o espaçamento dos vértices."
  },
  {
    "sourceSlug": "vertex-texture-fetch",
    "targetSlug": "displacement-mapping",
    "relationType": "prerequisite",
    "description": "Ler o mapa no vertex shader é o que permite deslocar os vértices na GPU."
  },
  {
    "sourceSlug": "height-maps",
    "targetSlug": "tessellation",
    "relationType": "used_with",
    "description": "O height map é amostrado nos pontos novos para definir o relevo."
  },
  {
    "sourceSlug": "parallax-occlusion-mapping",
    "targetSlug": "tessellation",
    "relationType": "alternative",
    "description": "O parallax occlusion mapping simula profundidade no fragment shader sem criar triângulos, mas mantém a silhueta."
  },
  {
    "sourceSlug": "tessellation",
    "targetSlug": "level-of-detail",
    "relationType": "complementary",
    "description": "Os fatores funcionam como um LOD contínuo dentro do patch; o LOD de malha cuida da redução abaixo da malha base."
  },
  {
    "sourceSlug": "tessellation",
    "targetSlug": "micro-displacement",
    "relationType": "related",
    "description": "O micro-displacement leva a subdivisão a triângulos perto do tamanho do pixel."
  },
  {
    "sourceSlug": "displacement-mapping",
    "targetSlug": "micro-displacement",
    "relationType": "prerequisite",
    "description": "O micro-displacement aplica a ideia de mover vértices por um mapa em densidade de pixel."
  },
  {
    "sourceSlug": "height-maps",
    "targetSlug": "micro-displacement",
    "relationType": "used_with",
    "description": "O height map fornece o valor d de cada microvértice."
  },
  {
    "sourceSlug": "micro-displacement",
    "targetSlug": "parallax-occlusion-mapping",
    "relationType": "alternative",
    "description": "POM simula o relevo no pixel shader sem mudar a silhueta, com menor exigência de hardware."
  },
  {
    "sourceSlug": "micro-displacement",
    "targetSlug": "hardware-ray-tracing",
    "relationType": "used_with",
    "description": "Micromesh reduz o BVH a construir para traçar raios em superfícies densas."
  },
  {
    "sourceSlug": "height-based-blending",
    "targetSlug": "vertex-color-blending",
    "relationType": "used_with",
    "description": "A cor de vértice fornece o peso pintado, e a altura recorta a borda em detalhe de pixel."
  },
  {
    "sourceSlug": "material-blending",
    "targetSlug": "height-based-blending",
    "relationType": "prerequisite",
    "description": "A mistura por máscara é a base; a versão por altura ajusta os pesos com mapas de altura."
  },
  {
    "sourceSlug": "height-based-blending",
    "targetSlug": "rain-puddles",
    "relationType": "used_with",
    "description": "Comparar o nível da água com a altura do piso faz as poças surgirem primeiro nas partes baixas."
  },
  {
    "sourceSlug": "curvature-maps",
    "targetSlug": "edge-wear",
    "relationType": "prerequisite",
    "description": "A curvatura assada indica quais quinas são convexas e recebem o desgaste."
  },
  {
    "sourceSlug": "curvature-maps",
    "targetSlug": "grime-dirt-masks",
    "relationType": "used_with",
    "description": "A parte escura do mapa indica as frestas que acumulam sujeira."
  },
  {
    "sourceSlug": "curvature-maps",
    "targetSlug": "ambient-occlusion",
    "relationType": "complementary",
    "description": "A curvatura lê a forma local e a oclusão mede o bloqueio do entorno. Máscaras de sujeira costumam multiplicar as duas."
  },
  {
    "sourceSlug": "detail-normal-maps",
    "targetSlug": "curvature-maps",
    "relationType": "related",
    "description": "A variação das normais de um normal map permite derivar a curvatura de detalhes que a malha não tem."
  },
  {
    "sourceSlug": "material-blending",
    "targetSlug": "layered-materials",
    "relationType": "prerequisite",
    "description": "A pilha usa a interpolação por máscara para combinar cada par de camadas."
  },
  {
    "sourceSlug": "layered-materials",
    "targetSlug": "height-based-blending",
    "relationType": "used_with",
    "description": "A altura de cada camada define bordas irregulares na transição, como areia entre pedras."
  },
  {
    "sourceSlug": "layered-materials",
    "targetSlug": "clear-coat",
    "relationType": "related",
    "description": "Verniz é o caso de camada óptica sobre uma base, com um segundo lobo especular."
  },
  {
    "sourceSlug": "layered-materials",
    "targetSlug": "weathering",
    "relationType": "used_with",
    "description": "Ferrugem, desgaste e poeira entram como camadas controladas por máscaras."
  },
  {
    "sourceSlug": "layered-materials",
    "targetSlug": "grime-dirt-masks",
    "relationType": "complementary",
    "description": "As máscaras de sujeira decidem onde a camada superior cobre a base."
  },
  {
    "sourceSlug": "vertex-color-blending",
    "targetSlug": "material-blending",
    "relationType": "used_with",
    "description": "As cores de vértice fornecem os pesos da mistura sem textura de máscara."
  },
  {
    "sourceSlug": "detail-normal-maps",
    "targetSlug": "material-blending",
    "relationType": "complementary",
    "description": "Cada camada pode levar detalhe na normal, combinado por um método que preserva o relevo."
  },
  {
    "sourceSlug": "material-blending",
    "targetSlug": "grime-dirt-masks",
    "relationType": "used_with",
    "description": "Máscaras de sujeira definem onde o material sujo substitui o limpo."
  },
  {
    "sourceSlug": "vertex-shader",
    "targetSlug": "vertex-color-blending",
    "relationType": "prerequisite",
    "description": "O vertex shader lê o atributo de cor e o repassa para ser interpolado por fragmento."
  },
  {
    "sourceSlug": "vertex-color-blending",
    "targetSlug": "tileable-textures",
    "relationType": "used_with",
    "description": "As camadas costumam ser texturas tileáveis, e a pintura quebra a repetição visível."
  },
  {
    "sourceSlug": "vertex-color-blending",
    "targetSlug": "mesh-decals",
    "relationType": "alternative",
    "description": "Para detalhes localizados com contorno nítido, o mesh decal evita subdividir a malha para pintar."
  },
  {
    "sourceSlug": "tileable-textures",
    "targetSlug": "detail-textures",
    "relationType": "prerequisite",
    "description": "O detalhe repete muitas vezes, então precisa ser tileável sem emendas."
  },
  {
    "sourceSlug": "detail-textures",
    "targetSlug": "albedo-base-color",
    "relationType": "used_with",
    "description": "O detalhe modula o albedo base em torno do valor neutro."
  },
  {
    "sourceSlug": "detail-textures",
    "targetSlug": "roughness-maps",
    "relationType": "used_with",
    "description": "O detalhe desloca a rugosidade base para variar o brilho de perto."
  },
  {
    "sourceSlug": "mipmapping",
    "targetSlug": "detail-textures",
    "relationType": "prerequisite",
    "description": "Os mipmaps explicam como o detalhe some na distância sem cintilar."
  },
  {
    "sourceSlug": "trim-sheets",
    "targetSlug": "texture-atlas",
    "relationType": "related",
    "description": "Os dois juntam várias imagens em uma textura; o trim sheet organiza faixas que repetem em um eixo."
  },
  {
    "sourceSlug": "trim-sheets",
    "targetSlug": "modular-assets",
    "relationType": "used_with",
    "description": "Peças modulares mapeiam as faces nas mesmas faixas e dividem um material."
  },
  {
    "sourceSlug": "trim-sheets",
    "targetSlug": "tileable-textures",
    "relationType": "complementary",
    "description": "O trim cobre bordas e frisos; a textura tileável cobre as áreas largas, na mesma densidade."
  },
  {
    "sourceSlug": "trim-sheets",
    "targetSlug": "decals",
    "relationType": "complementary",
    "description": "Decals quebram a repetição das faixas com manchas e marcas locais."
  },
  {
    "sourceSlug": "normal-mapping",
    "targetSlug": "trim-sheets",
    "relationType": "prerequisite",
    "description": "Os chanfros da folha vêm do normal map, e girar ou espelhar UVs exige entender o espaço tangente."
  },
  {
    "sourceSlug": "tileable-textures",
    "targetSlug": "texture-bombing",
    "relationType": "prerequisite",
    "description": "O bombing espalha amostras sobre um material base repetido para esconder a grade do tile."
  },
  {
    "sourceSlug": "tileable-textures",
    "targetSlug": "stochastic-texturing",
    "relationType": "prerequisite",
    "description": "A texturização estocástica parte de uma textura repetível e mistura amostras deslocadas para quebrar o período."
  },
  {
    "sourceSlug": "perlin-noise",
    "targetSlug": "tileable-textures",
    "relationType": "used_with",
    "description": "Perlin com a grade em módulo do período gera padrões procedurais que fecham nas bordas."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "clear-coat",
    "relationType": "prerequisite",
    "description": "O lóbulo do verniz é uma segunda BRDF de microfacetas com distribuição GGX."
  },
  {
    "sourceSlug": "fresnel-effect",
    "targetSlug": "clear-coat",
    "relationType": "prerequisite",
    "description": "O Fresnel do verniz decide quanto reflete na camada e quanto sobra para a base."
  },
  {
    "sourceSlug": "clear-coat",
    "targetSlug": "normal-mapping",
    "relationType": "used_with",
    "description": "Verniz e base podem ter normais separadas: trama ou flocos embaixo, superfície lisa ou casca de laranja em cima."
  },
  {
    "sourceSlug": "anisotropy",
    "targetSlug": "roughness-maps",
    "relationType": "used_with",
    "description": "O mapa de rugosidade define o alfa de base, do qual saem at e ab."
  },
  {
    "sourceSlug": "anisotropy",
    "targetSlug": "normal-mapping",
    "relationType": "used_with",
    "description": "Os dois usam a base tangente; a direção anisotrópica deve seguir a normal já perturbada."
  },
  {
    "sourceSlug": "anisotropy",
    "targetSlug": "clear-coat",
    "relationType": "complementary",
    "description": "Um verniz liso sobre metal escovado soma um brilho nítido ao brilho alongado da base."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "sheen",
    "relationType": "prerequisite",
    "description": "O sheen usa a mesma forma de microfacetas, trocando a distribuição GGX pela Charlie."
  },
  {
    "sourceSlug": "sheen",
    "targetSlug": "clear-coat",
    "relationType": "used_with",
    "description": "No glTF, o clear coat fica por cima do sheen quando os dois estão ativos."
  },
  {
    "sourceSlug": "sheen",
    "targetSlug": "detail-normal-maps",
    "relationType": "used_with",
    "description": "O normal map de detalhe dá a trama do tecido e o sheen dá a penugem."
  },
  {
    "sourceSlug": "sheen",
    "targetSlug": "rim-light",
    "relationType": "alternative",
    "description": "O rim light é um contorno artístico mais barato; o sheen responde às luzes da cena."
  },
  {
    "sourceSlug": "fresnel-effect",
    "targetSlug": "thin-film-iridescence",
    "relationType": "prerequisite",
    "description": "A iridescência modifica o termo de Fresnel, então é preciso entender como a refletância varia com o ângulo."
  },
  {
    "sourceSlug": "thin-film-iridescence",
    "targetSlug": "ggx-microfacet-brdf",
    "relationType": "used_with",
    "description": "A cor da película entra como F no BRDF GGX, avaliada no ângulo do vetor médio."
  },
  {
    "sourceSlug": "thin-film-iridescence",
    "targetSlug": "clear-coat",
    "relationType": "related",
    "description": "Os dois somam uma camada sobre a base; só a película fina produz interferência."
  },
  {
    "sourceSlug": "thin-film-iridescence",
    "targetSlug": "layered-materials",
    "relationType": "related",
    "description": "A película é um caso de material em camadas em que as reflexões se somam com fase."
  },
  {
    "sourceSlug": "thin-film-iridescence",
    "targetSlug": "roughness-maps",
    "relationType": "complementary",
    "description": "A rugosidade espalha o reflexo colorido, enquanto a textura de espessura define as faixas de cor."
  },
  {
    "sourceSlug": "multi-scatter-energy-compensation",
    "targetSlug": "image-based-lighting",
    "relationType": "used_with",
    "description": "A forma escalada lê E da mesma LUT de BRDF usada na iluminação por ambiente."
  },
  {
    "sourceSlug": "multi-scatter-energy-compensation",
    "targetSlug": "roughness-maps",
    "relationType": "used_with",
    "description": "A rugosidade lida do mapa indexa a tabela E e define quanta energia repor em cada pixel."
  },
  {
    "sourceSlug": "multi-scatter-energy-compensation",
    "targetSlug": "importance-sampling",
    "relationType": "used_with",
    "description": "A tabela E é gerada offline amostrando as direções conforme a distribuição GGX."
  },
  {
    "sourceSlug": "fresnel-effect",
    "targetSlug": "transmission",
    "relationType": "prerequisite",
    "description": "O Fresnel define quanto reflete em cada ângulo; só o restante pode atravessar."
  },
  {
    "sourceSlug": "transmission",
    "targetSlug": "refraction",
    "relationType": "used_with",
    "description": "A refração dá a direção do raio dentro do vidro, e a transmissão define quanta luz segue e com que cor."
  },
  {
    "sourceSlug": "transmission",
    "targetSlug": "translucency",
    "relationType": "alternative",
    "description": "Transmissão mantém o fundo reconhecível; translucency trata a luz que se espalha e sai difusa."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "transmission",
    "relationType": "prerequisite",
    "description": "A mesma distribuição GGX dos reflexos é usada na BTDF que borra a luz transmitida."
  },
  {
    "sourceSlug": "transmission",
    "targetSlug": "water-droplets-on-glass",
    "relationType": "related",
    "description": "O vidro sob as gotas pode usar transmissão, com as gotas distorcendo o fundo."
  },
  {
    "sourceSlug": "subsurface-scattering",
    "targetSlug": "screen-space-subsurface-scattering",
    "relationType": "prerequisite",
    "description": "A versão em espaço de tela aplica o perfil de difusão como filtro sobre a iluminação difusa."
  },
  {
    "sourceSlug": "subsurface-scattering",
    "targetSlug": "translucency",
    "relationType": "related",
    "description": "A translucidez por espessura aproxima a luz que atravessa partes finas, caso que o perfil plano trata mal."
  },
  {
    "sourceSlug": "subsurface-scattering",
    "targetSlug": "ggx-microfacet-brdf",
    "relationType": "used_with",
    "description": "A pele soma um especular GGX na superfície ao difuso calculado por SSS."
  },
  {
    "sourceSlug": "path-tracing",
    "targetSlug": "subsurface-scattering",
    "relationType": "used_with",
    "description": "O path tracer resolve o SSS com random walk dentro da malha ou amostrando o perfil de difusão."
  },
  {
    "sourceSlug": "subsurface-scattering",
    "targetSlug": "transmission",
    "relationType": "related",
    "description": "Na transmissão a luz cruza o material quase em linha, com refração; no SSS ela se espalha muitas vezes."
  },
  {
    "sourceSlug": "screen-space-subsurface-scattering",
    "targetSlug": "transmission",
    "relationType": "complementary",
    "description": "O blur cuida da luz que sai perto de onde entrou. A luz que atravessa orelhas precisa de um termo à parte com espessura."
  },
  {
    "sourceSlug": "screen-space-subsurface-scattering",
    "targetSlug": "curvature-maps",
    "relationType": "alternative",
    "description": "A pele pré-integrada usa a curvatura para consultar o espalhamento no próprio shader, sem passe de tela."
  },
  {
    "sourceSlug": "screen-space-subsurface-scattering",
    "targetSlug": "importance-sampling",
    "relationType": "used_with",
    "description": "As amostras do disco são distribuídas pela CDF do perfil, com mais leituras perto do centro."
  },
  {
    "sourceSlug": "translucency",
    "targetSlug": "foliage-translucency",
    "relationType": "related",
    "description": "A translucidez de folhagem aplica o mesmo contraluz a folhas e cartões de vegetação."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "translucency",
    "relationType": "used_with",
    "description": "A oclusão de ambiente assada com normais invertidas gera o mapa de espessura."
  },
  {
    "sourceSlug": "texture-bombing",
    "targetSlug": "stochastic-texturing",
    "relationType": "alternative",
    "description": "Ambos escondem a repetição. O bombing espalha elementos distintos; a texturização estocástica mistura trechos deslocados de um material contínuo."
  },
  {
    "sourceSlug": "texture-bombing",
    "targetSlug": "texture-atlas",
    "relationType": "used_with",
    "description": "As variantes de carimbo ficam num atlas e o hash da célula escolhe qual amostrar."
  },
  {
    "sourceSlug": "texture-bombing",
    "targetSlug": "voronoi-diagram",
    "relationType": "related",
    "description": "Ao trocar a prioridade sorteada pela menor distância ao ponto da célula e visitar 9 células, o mesmo laço gera regiões de Voronoi."
  },
  {
    "sourceSlug": "mipmapping",
    "targetSlug": "stochastic-texturing",
    "relationType": "prerequisite",
    "description": "É preciso entender a escolha do nível de mip para passar derivadas corretas às três amostras."
  },
  {
    "sourceSlug": "stochastic-texturing",
    "targetSlug": "terrain-blending",
    "relationType": "used_with",
    "description": "Cada camada do terreno pode usar amostragem estocástica antes da mistura entre materiais, ao custo de mais leituras."
  },
  {
    "sourceSlug": "stochastic-texturing",
    "targetSlug": "detail-normal-maps",
    "relationType": "used_with",
    "description": "O hex tiling varia o normal de detalhe sem repetição, misturando derivadas."
  },
  {
    "sourceSlug": "decals",
    "targetSlug": "deferred-decals",
    "relationType": "prerequisite",
    "description": "A ideia geral de decalque vem antes da versão que escreve nos buffers diferidos."
  },
  {
    "sourceSlug": "decals",
    "targetSlug": "mesh-decals",
    "relationType": "prerequisite",
    "description": "A ideia de decal, somar detalhe local sobre um material, é a base da versão feita com geometria."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "decals",
    "relationType": "prerequisite",
    "description": "Decals em espaço de tela reconstroem a posição da superfície a partir da textura de profundidade."
  },
  {
    "sourceSlug": "decals",
    "targetSlug": "texture-atlas",
    "relationType": "used_with",
    "description": "Várias imagens de decal num atlas reduzem trocas de textura e permitem agrupar desenhos."
  },
  {
    "sourceSlug": "decals",
    "targetSlug": "material-blending",
    "relationType": "alternative",
    "description": "Misturar materiais resolve detalhes que cobrem áreas grandes; o decal serve a marcas locais."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "deferred-decals",
    "relationType": "prerequisite",
    "description": "A posição de cada pixel é reconstruída a partir da profundidade da cena."
  },
  {
    "sourceSlug": "deferred-decals",
    "targetSlug": "mesh-decals",
    "relationType": "alternative",
    "description": "Mesh decals usam geometria própria em vez de uma caixa projetada, e seguem malhas deformadas."
  },
  {
    "sourceSlug": "deferred-decals",
    "targetSlug": "normal-mapping",
    "relationType": "used_with",
    "description": "O decalque mistura sua normal com a da superfície para criar rachaduras e furos."
  },
  {
    "sourceSlug": "deferred-decals",
    "targetSlug": "rain-puddles",
    "relationType": "used_with",
    "description": "Um decalque que escurece o albedo e reduz a rugosidade desenha uma poça local."
  },
  {
    "sourceSlug": "mesh-decals",
    "targetSlug": "trim-sheets",
    "relationType": "used_with",
    "description": "As faixas do decal mapeiam frisos e soldas guardados num trim sheet."
  },
  {
    "sourceSlug": "mesh-decals",
    "targetSlug": "texture-atlas",
    "relationType": "used_with",
    "description": "Um atlas reúne os detalhes e permite um só material para muitos decals."
  },
  {
    "sourceSlug": "mesh-decals",
    "targetSlug": "normal-mapping",
    "relationType": "used_with",
    "description": "O normal map do decal simula parafusos e frestas em relevo sobre polígonos planos."
  },
  {
    "sourceSlug": "edge-wear",
    "targetSlug": "layered-materials",
    "relationType": "used_with",
    "description": "A máscara de desgaste decide onde a camada de baixo aparece sob a de cima."
  },
  {
    "sourceSlug": "edge-wear",
    "targetSlug": "grime-dirt-masks",
    "relationType": "complementary",
    "description": "O desgaste limpa as quinas expostas e a sujeira se acumula nas reentrâncias."
  },
  {
    "sourceSlug": "edge-wear",
    "targetSlug": "weathering",
    "relationType": "related",
    "description": "O desgaste por atrito é um dos efeitos combinados no envelhecimento de um material."
  },
  {
    "sourceSlug": "curvature-maps",
    "targetSlug": "weathering",
    "relationType": "prerequisite",
    "description": "A curvatura separa quinas, que desgastam, de cavidades, que acumulam resíduo."
  },
  {
    "sourceSlug": "weathering",
    "targetSlug": "ambient-occlusion",
    "relationType": "used_with",
    "description": "O ambient occlusion indica áreas abrigadas, onde a sujeira fica e o atrito chega menos."
  },
  {
    "sourceSlug": "weathering",
    "targetSlug": "grime-dirt-masks",
    "relationType": "used_with",
    "description": "As máscaras de sujeira definem onde a camada de resíduo entra no material."
  },
  {
    "sourceSlug": "baked-ao",
    "targetSlug": "grime-dirt-masks",
    "relationType": "prerequisite",
    "description": "A AO assada é a entrada que localiza os cantos fechados onde a máscara acumula sujeira."
  },
  {
    "sourceSlug": "height-maps",
    "targetSlug": "rain-puddles",
    "relationType": "prerequisite",
    "description": "A altura por texel define onde a água se junta primeiro."
  },
  {
    "sourceSlug": "rain-puddles",
    "targetSlug": "water-ripples",
    "relationType": "used_with",
    "description": "As ondulações de gotas perturbam a normal apenas dentro da máscara da poça."
  },
  {
    "sourceSlug": "rain-puddles",
    "targetSlug": "screen-space-reflections",
    "relationType": "used_with",
    "description": "A baixa rugosidade da poça pede reflexos nítidos, que o SSR fornece para o que está na tela."
  },
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "snow-accumulation",
    "relationType": "prerequisite",
    "description": "O teste de exposição ao céu repete o shadow mapping, com o mapa de profundidade renderizado na direção da queda da neve."
  },
  {
    "sourceSlug": "snow-accumulation",
    "targetSlug": "triplanar-mapping",
    "relationType": "used_with",
    "description": "A textura de neve pode ser projetada por triplanar para cobrir pedras e terrenos sem UV dedicada."
  },
  {
    "sourceSlug": "snow-accumulation",
    "targetSlug": "height-based-blending",
    "relationType": "complementary",
    "description": "A altura do material base faz a neve preencher primeiro as frestas, com uma borda irregular."
  },
  {
    "sourceSlug": "snow-accumulation",
    "targetSlug": "displacement-mapping",
    "relationType": "used_with",
    "description": "A máscara de neve controla o deslocamento que dá espessura à camada."
  },
  {
    "sourceSlug": "snow-accumulation",
    "targetSlug": "moss-age-layers",
    "relationType": "related",
    "description": "As duas camadas usam máscaras guiadas pela orientação da superfície para cobrir o material base."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "moss-age-layers",
    "relationType": "used_with",
    "description": "O AO assado indica frestas abrigadas onde a máscara deixa o musgo crescer."
  },
  {
    "sourceSlug": "height-based-blending",
    "targetSlug": "moss-age-layers",
    "relationType": "used_with",
    "description": "A altura do material base faz o musgo preencher primeiro as partes baixas da textura."
  },
  {
    "sourceSlug": "layered-materials",
    "targetSlug": "moss-age-layers",
    "relationType": "prerequisite",
    "description": "O musgo é uma camada a mais; é preciso saber misturar canais PBR por máscara."
  },
  {
    "sourceSlug": "moss-age-layers",
    "targetSlug": "weathering",
    "relationType": "related",
    "description": "O musgo é a parte biológica do envelhecimento e pode compartilhar o mesmo controle de idade."
  },
  {
    "sourceSlug": "perlin-noise",
    "targetSlug": "procedural-materials",
    "relationType": "prerequisite",
    "description": "Somar octaves de ruído Perlin é a base de muitas máscaras de material."
  },
  {
    "sourceSlug": "procedural-materials",
    "targetSlug": "roughness-maps",
    "relationType": "used_with",
    "description": "O grafo gera o mapa de rugosidade a partir das mesmas máscaras da cor."
  },
  {
    "sourceSlug": "procedural-materials",
    "targetSlug": "height-maps",
    "relationType": "used_with",
    "description": "A altura calculada serve para derivar normais e guiar misturas de camadas."
  },
  {
    "sourceSlug": "procedural-materials",
    "targetSlug": "tileable-textures",
    "relationType": "alternative",
    "description": "Em vez de repetir um tile, o padrão é calculado em cada coordenada; o grafo também pode assar tiles."
  },
  {
    "sourceSlug": "procedural-materials",
    "targetSlug": "triplanar-mapping",
    "relationType": "complementary",
    "description": "A projeção triplanar aplica padrões 2D a malhas sem boas UVs."
  }
];
