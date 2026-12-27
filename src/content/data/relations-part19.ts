import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_19: SeedRelation[] = [
  {
    "sourceSlug": "global-illumination",
    "targetSlug": "real-time-gi",
    "relationType": "prerequisite",
    "description": "A equação de renderização define o que a GI em tempo real tenta aproximar dentro do orçamento de um quadro."
  },
  {
    "sourceSlug": "global-illumination",
    "targetSlug": "baked-gi",
    "relationType": "prerequisite",
    "description": "Entender o transporte de luz vem antes de pré-calculá-lo e armazená-lo para cenas estáticas."
  },
  {
    "sourceSlug": "path-tracing",
    "targetSlug": "global-illumination",
    "relationType": "used_with",
    "description": "Path tracing resolve a GI por Monte Carlo e serve de referência para comparar aproximações."
  },
  {
    "sourceSlug": "global-illumination",
    "targetSlug": "multi-bounce-indirect",
    "relationType": "prerequisite",
    "description": "A iluminação global define a parcela indireta que os rebotes sucessivos acumulam."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "global-illumination",
    "relationType": "alternative",
    "description": "AO escurece cavidades a um custo baixo, sem calcular a luz que rebate."
  },
  {
    "sourceSlug": "real-time-gi",
    "targetSlug": "baked-gi",
    "relationType": "alternative",
    "description": "O bake calcula o rebote antes e custa pouco em execução; o tempo real aceita mudanças na cena."
  },
  {
    "sourceSlug": "real-time-gi",
    "targetSlug": "ddgi",
    "relationType": "related",
    "description": "DDGI é a família de sondas atualizadas por ray tracing."
  },
  {
    "sourceSlug": "real-time-gi",
    "targetSlug": "lumen-hybrid-gi",
    "relationType": "related",
    "description": "Lumen combina traços de tela, traçado por software ou hardware e um cache de superfície."
  },
  {
    "sourceSlug": "real-time-gi",
    "targetSlug": "ssgi",
    "relationType": "related",
    "description": "SSGI é a opção de tela, também usada para acrescentar detalhe de contato a outros métodos."
  },
  {
    "sourceSlug": "baked-gi",
    "targetSlug": "lightmaps",
    "relationType": "used_with",
    "description": "O bake grava a iluminação nos lightmaps que o shader amostra."
  },
  {
    "sourceSlug": "baked-gi",
    "targetSlug": "light-probes",
    "relationType": "complementary",
    "description": "Probes levam a luz pré-calculada aos objetos móveis que não têm lightmap."
  },
  {
    "sourceSlug": "baked-gi",
    "targetSlug": "multi-bounce-indirect",
    "relationType": "related",
    "description": "O bake offline permite acumular vários rebotes sem custo por frame."
  },
  {
    "sourceSlug": "lightmaps",
    "targetSlug": "light-probes",
    "relationType": "complementary",
    "description": "O lightmap ilumina o cenário fixo e os probes levam a luz pré-calculada aos objetos que se movem."
  },
  {
    "sourceSlug": "texture-atlas",
    "targetSlug": "lightmaps",
    "relationType": "prerequisite",
    "description": "As ilhas de UV de vários objetos são empacotadas em atlas com margem para não vazar na filtragem."
  },
  {
    "sourceSlug": "path-tracing",
    "targetSlug": "lightmaps",
    "relationType": "used_with",
    "description": "O lightmapper traça caminhos a partir de cada texel para somar a luz direta e as rebatidas."
  },
  {
    "sourceSlug": "lightmaps",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "Com poucas amostras por texel o bake sai ruidoso, e o denoise reduz o tempo necessário."
  },
  {
    "sourceSlug": "signed-distance-field",
    "targetSlug": "lumen-hybrid-gi",
    "relationType": "prerequisite",
    "description": "O software ray tracing do Lumen avança o raio por sphere tracing em distance fields."
  },
  {
    "sourceSlug": "lumen-hybrid-gi",
    "targetSlug": "hardware-ray-tracing",
    "relationType": "used_with",
    "description": "O Lumen pode traçar contra triângulos na GPU para mais qualidade e espelhos nítidos."
  },
  {
    "sourceSlug": "lumen-hybrid-gi",
    "targetSlug": "global-illumination",
    "relationType": "related",
    "description": "Lumen é uma implementação de iluminação global dinâmica na Unreal Engine 5."
  },
  {
    "sourceSlug": "lumen-hybrid-gi",
    "targetSlug": "ddgi",
    "relationType": "alternative",
    "description": "DDGI guarda a luz indireta em uma grade de sondas; o Lumen usa surface cache e sondas na tela."
  },
  {
    "sourceSlug": "lumen-hybrid-gi",
    "targetSlug": "screen-space-reflections",
    "relationType": "related",
    "description": "Os screen traces do Lumen usam a mesma ideia do SSR e recorrem à cena quando a tela não basta."
  },
  {
    "sourceSlug": "multi-bounce-indirect",
    "targetSlug": "ddgi",
    "relationType": "used_with",
    "description": "O DDGI sombreia os pontos atingidos com as probes do quadro anterior e assim ganha rebotes ao longo do tempo."
  },
  {
    "sourceSlug": "multi-bounce-indirect",
    "targetSlug": "radiance-cache",
    "relationType": "used_with",
    "description": "O cache guarda a luz já rebatida para o próximo raio reaproveitar."
  },
  {
    "sourceSlug": "multi-bounce-indirect",
    "targetSlug": "color-bleeding",
    "relationType": "related",
    "description": "Cada rebote multiplica a cor do albedo, o que espalha e satura a cor entre superfícies próximas."
  },
  {
    "sourceSlug": "multi-bounce-indirect",
    "targetSlug": "light-leaking-prevention",
    "relationType": "complementary",
    "description": "Sem controle de vazamento, a luz que atravessa paredes volta ao cache e é amplificada pelos rebotes seguintes."
  },
  {
    "sourceSlug": "color-bleeding",
    "targetSlug": "global-illumination",
    "relationType": "related",
    "description": "O color bleeding é um dos sinais visíveis de que a iluminação global está calculando a luz indireta."
  },
  {
    "sourceSlug": "albedo-base-color",
    "targetSlug": "color-bleeding",
    "relationType": "prerequisite",
    "description": "O albedo define qual cor e quanta energia a superfície devolve no rebote."
  },
  {
    "sourceSlug": "lightmaps",
    "targetSlug": "color-bleeding",
    "relationType": "used_with",
    "description": "Lightmaps guardam o tom indireto pré-calculado em cenas estáticas."
  },
  {
    "sourceSlug": "color-bleeding",
    "targetSlug": "light-leaking-prevention",
    "relationType": "related",
    "description": "Armazenamento grosseiro de luz indireta pode levar a cor de um cômodo para o outro através da parede."
  },
  {
    "sourceSlug": "spherical-harmonics",
    "targetSlug": "light-probes",
    "relationType": "prerequisite",
    "description": "Cada probe guarda a luz como coeficientes SH, avaliados na direção da normal."
  },
  {
    "sourceSlug": "light-probes",
    "targetSlug": "irradiance-volumes",
    "relationType": "related",
    "description": "Os dois guardam irradiância em pontos do espaço. O irradiance volume costuma usar uma grade, em vez de tetraedros."
  },
  {
    "sourceSlug": "light-probes",
    "targetSlug": "ddgi",
    "relationType": "related",
    "description": "DDGI atualiza uma grade de probes em execução com ray tracing e trata visibilidade."
  },
  {
    "sourceSlug": "light-probes",
    "targetSlug": "light-leaking-prevention",
    "relationType": "used_with",
    "description": "Testes de visibilidade e posicionamento por sala reduzem o vazamento entre probes."
  },
  {
    "sourceSlug": "spherical-harmonics",
    "targetSlug": "irradiance-volumes",
    "relationType": "prerequisite",
    "description": "Cada probe costuma guardar a irradiância como coeficientes SH, avaliados na normal."
  },
  {
    "sourceSlug": "irradiance-volumes",
    "targetSlug": "lightmaps",
    "relationType": "complementary",
    "description": "Lightmaps iluminam superfícies estáticas e o volume ilumina os objetos que se movem entre elas."
  },
  {
    "sourceSlug": "irradiance-volumes",
    "targetSlug": "ddgi",
    "relationType": "prerequisite",
    "description": "DDGI parte da grade de sondas de irradiância e passa a atualizá-la com raios, somando um teste de visibilidade."
  },
  {
    "sourceSlug": "irradiance-volumes",
    "targetSlug": "light-leaking-prevention",
    "relationType": "prerequisite",
    "description": "A grade de sondas e a interpolação trilinear são onde o vazamento aparece."
  },
  {
    "sourceSlug": "ddgi",
    "targetSlug": "light-leaking-prevention",
    "relationType": "used_with",
    "description": "O teste de Chebyshev, o bias de superfície e a realocação de sondas reduzem vazamentos."
  },
  {
    "sourceSlug": "hardware-ray-tracing",
    "targetSlug": "ddgi",
    "relationType": "used_with",
    "description": "Os raios das sondas são traçados a cada frame pela unidade de ray tracing da GPU."
  },
  {
    "sourceSlug": "ddgi",
    "targetSlug": "surfel-gi",
    "relationType": "alternative",
    "description": "Surfel GI guarda a luz em discos sobre as superfícies; DDGI guarda em uma grade no espaço."
  },
  {
    "sourceSlug": "path-tracing",
    "targetSlug": "radiance-cache",
    "relationType": "prerequisite",
    "description": "O cache guarda amostras de radiância produzidas pelo path tracing e encurta os próprios caminhos."
  },
  {
    "sourceSlug": "radiance-cache",
    "targetSlug": "global-illumination",
    "relationType": "used_with",
    "description": "Fornece a luz indireta de vários ricochetes nos acertos secundários."
  },
  {
    "sourceSlug": "radiance-cache",
    "targetSlug": "ddgi",
    "relationType": "alternative",
    "description": "DDGI guarda irradiância em uma grade de sondas; o radiance cache guarda radiância em células criadas onde os raios acertam."
  },
  {
    "sourceSlug": "radiance-cache",
    "targetSlug": "surfel-gi",
    "relationType": "related",
    "description": "Os dois guardam luz no espaço do mundo, um em células de hash e o outro em discos presos às superfícies."
  },
  {
    "sourceSlug": "radiance-cache",
    "targetSlug": "restir",
    "relationType": "complementary",
    "description": "ReSTIR escolhe melhor as amostras de luz; o cache evita recalcular os ricochetes seguintes."
  },
  {
    "sourceSlug": "global-illumination",
    "targetSlug": "surfel-gi",
    "relationType": "prerequisite",
    "description": "Surfel GI aproxima a parcela difusa indireta da iluminação global."
  },
  {
    "sourceSlug": "hardware-ray-tracing",
    "targetSlug": "surfel-gi",
    "relationType": "prerequisite",
    "description": "Cada surfel coleta luz lançando raios na estrutura de aceleração."
  },
  {
    "sourceSlug": "surfel-gi",
    "targetSlug": "light-leaking-prevention",
    "relationType": "used_with",
    "description": "O teste de profundidade por surfel reduz a luz que atravessa paredes."
  },
  {
    "sourceSlug": "global-illumination",
    "targetSlug": "voxel-gi",
    "relationType": "prerequisite",
    "description": "Entender a luz indireta vem antes de aproximá-la com voxels e cones."
  },
  {
    "sourceSlug": "mipmapping",
    "targetSlug": "voxel-gi",
    "relationType": "prerequisite",
    "description": "O cone lê níveis pré-filtrados do volume, a mesma ideia dos mipmaps em 3D."
  },
  {
    "sourceSlug": "voxel-gi",
    "targetSlug": "ddgi",
    "relationType": "alternative",
    "description": "Ambas dão luz indireta dinâmica; DDGI usa grade de probes atualizada por raios em vez de cones em voxels."
  },
  {
    "sourceSlug": "voxel-gi",
    "targetSlug": "ambient-occlusion",
    "relationType": "used_with",
    "description": "A opacidade acumulada pelos cones gera oclusão ambiente no mesmo traçado."
  },
  {
    "sourceSlug": "voxel-gi",
    "targetSlug": "light-leaking-prevention",
    "relationType": "related",
    "description": "Paredes finas vazam nos mips grosseiros e pedem tratamento específico."
  },
  {
    "sourceSlug": "ssgi",
    "targetSlug": "global-illumination",
    "relationType": "related",
    "description": "SSGI aproxima a iluminação global usando apenas o que está na tela."
  },
  {
    "sourceSlug": "ssgi",
    "targetSlug": "color-bleeding",
    "relationType": "related",
    "description": "O tingimento entre superfícies vizinhas é o efeito mais visível que o SSGI produz."
  },
  {
    "sourceSlug": "ssgi",
    "targetSlug": "ddgi",
    "relationType": "complementary",
    "description": "Probes do DDGI cobrem o que está fora da tela e o SSGI acrescenta detalhe de curto alcance."
  },
  {
    "sourceSlug": "ssao",
    "targetSlug": "ssgi",
    "relationType": "prerequisite",
    "description": "O SSAO ensina a amostrar o depth buffer para testar visibilidade; o SSGI também lê a radiância do que bloqueia."
  },
  {
    "sourceSlug": "ssgi",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "Poucos raios por pixel exigem filtro temporal e espacial antes da composição."
  },
  {
    "sourceSlug": "sky-light",
    "targetSlug": "skylight-occlusion",
    "relationType": "prerequisite",
    "description": "A sky light define a radiância que chega do céu. A oclusão decide quanto dela alcança cada ponto."
  },
  {
    "sourceSlug": "spherical-harmonics",
    "targetSlug": "sky-light",
    "relationType": "used_with",
    "description": "O ambiente do céu é comprimido em poucos coeficientes e consultado pela normal."
  },
  {
    "sourceSlug": "sky-light",
    "targetSlug": "directional-light",
    "relationType": "complementary",
    "description": "A luz direcional faz o sol e suas sombras; a luz do céu preenche o restante."
  },
  {
    "sourceSlug": "physical-sky-atmosphere",
    "targetSlug": "sky-light",
    "relationType": "used_with",
    "description": "O céu simulado pode ser capturado e virar a fonte da luz ambiente."
  },
  {
    "sourceSlug": "sky-light",
    "targetSlug": "image-based-lighting",
    "relationType": "related",
    "description": "A captura do céu é um caso de iluminação por imagem, com o céu como mapa de ambiente."
  },
  {
    "sourceSlug": "skylight-occlusion",
    "targetSlug": "bent-normals",
    "relationType": "used_with",
    "description": "Os mesmos raios que medem a visibilidade geram a bent normal, usada para consultar o céu na direção aberta."
  },
  {
    "sourceSlug": "skylight-occlusion",
    "targetSlug": "distance-field-ao",
    "relationType": "related",
    "description": "No Unreal, o DFAO calcula a oclusão da sky light móvel a partir de distance fields das malhas."
  },
  {
    "sourceSlug": "skylight-occlusion",
    "targetSlug": "ambient-occlusion",
    "relationType": "complementary",
    "description": "O AO cobre o contato em curto alcance. A oclusão do céu cobre tetos e paredes em escala maior."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "bent-normals",
    "relationType": "prerequisite",
    "description": "A bent normal sai do mesmo teste de visibilidade da AO: a AO conta os raios que escapam e a bent normal faz a média das direções deles."
  },
  {
    "sourceSlug": "bent-normals",
    "targetSlug": "gtao",
    "relationType": "used_with",
    "description": "O GTAO pode calcular a bent normal a partir dos mesmos horizontes que usa para a oclusão."
  },
  {
    "sourceSlug": "bent-normals",
    "targetSlug": "image-based-lighting",
    "relationType": "used_with",
    "description": "A consulta difusa ao mapa de ambiente usa a bent normal no lugar da normal."
  },
  {
    "sourceSlug": "fourier-transform",
    "targetSlug": "spherical-harmonics",
    "relationType": "prerequisite",
    "description": "A série de Fourier explica bandas, frequências e truncamento, que SH leva para a esfera."
  },
  {
    "sourceSlug": "spherical-harmonics",
    "targetSlug": "hdri-lighting",
    "relationType": "used_with",
    "description": "O mapa HDRI é a entrada da projeção que gera o termo difuso."
  },
  {
    "sourceSlug": "hdri-lighting",
    "targetSlug": "image-based-lighting",
    "relationType": "used_with",
    "description": "O HDRI é o dado capturado; o IBL o pré-filtra e calcula a integral no shader."
  },
  {
    "sourceSlug": "hdri-lighting",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "A cena iluminada em linear passa por tone mapping antes de ir para a tela."
  },
  {
    "sourceSlug": "photometric-units",
    "targetSlug": "hdri-lighting",
    "relationType": "prerequisite",
    "description": "Entender lux e cd/m2 permite calibrar o panorama com um luxímetro."
  },
  {
    "sourceSlug": "hdri-lighting",
    "targetSlug": "sky-light",
    "relationType": "related",
    "description": "Um sky light pode receber o HDRI como cubemap e aplicá-lo como luz de ambiente da cena."
  },
  {
    "sourceSlug": "directional-light",
    "targetSlug": "cascaded-shadow-maps",
    "relationType": "used_with",
    "description": "As cascatas dividem o frustum para dar resolução de sombra perto da câmera sob a luz do sol."
  },
  {
    "sourceSlug": "directional-light",
    "targetSlug": "analytic-light-types",
    "relationType": "related",
    "description": "Point, spot e area lights têm posição ou tamanho. A direcional descarta os dois."
  },
  {
    "sourceSlug": "photometric-units",
    "targetSlug": "directional-light",
    "relationType": "prerequisite",
    "description": "Entender lux é o que permite dar ao sol uma intensidade física e uma exposição coerente."
  },
  {
    "sourceSlug": "analytic-light-types",
    "targetSlug": "ltc-area-lights",
    "relationType": "prerequisite",
    "description": "LTC calcula em tempo real o sombreamento das luzes poligonais definidas aqui."
  },
  {
    "sourceSlug": "analytic-light-types",
    "targetSlug": "ies-light-profiles",
    "relationType": "prerequisite",
    "description": "O perfil modula a intensidade de uma luz pontual ou spot conforme a direção."
  },
  {
    "sourceSlug": "analytic-light-types",
    "targetSlug": "clustered-shading",
    "relationType": "used_with",
    "description": "O agrupamento em clusters limita quantas luzes locais cada pixel avalia."
  },
  {
    "sourceSlug": "analytic-light-types",
    "targetSlug": "photometric-units",
    "relationType": "used_with",
    "description": "Lúmens, candelas e lux definem a intensidade de cada luz com valores físicos."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "ltc-area-lights",
    "relationType": "prerequisite",
    "description": "O LTC ajusta suas matrizes para reproduzir o lóbulo GGX em cada rugosidade e ângulo."
  },
  {
    "sourceSlug": "ltc-area-lights",
    "targetSlug": "image-based-lighting",
    "relationType": "complementary",
    "description": "O ambiente vem do IBL e os emissores próximos e definidos vêm do LTC."
  },
  {
    "sourceSlug": "ltc-area-lights",
    "targetSlug": "importance-sampling",
    "relationType": "alternative",
    "description": "A integral pode ser estimada por amostragem, com ruído; o LTC a aproxima em forma fechada."
  },
  {
    "sourceSlug": "photometric-units",
    "targetSlug": "ies-light-profiles",
    "relationType": "prerequisite",
    "description": "O perfil é uma tabela em candelas; lúmen e lux permitem conferir o resultado."
  },
  {
    "sourceSlug": "ies-light-profiles",
    "targetSlug": "light-functions-gobos",
    "relationType": "alternative",
    "description": "Os dois moldam o facho: IES usa dados medidos, o gobo projeta um padrão artístico."
  },
  {
    "sourceSlug": "ies-light-profiles",
    "targetSlug": "practical-lights",
    "relationType": "used_with",
    "description": "Abajures e arandelas visíveis na cena ganham o facho coerente com o aparelho."
  },
  {
    "sourceSlug": "analytic-light-types",
    "targetSlug": "light-functions-gobos",
    "relationType": "prerequisite",
    "description": "O tipo de luz define a projeção do cookie: perspectiva no spot, cubemap no point, paralela na direcional."
  },
  {
    "sourceSlug": "light-functions-gobos",
    "targetSlug": "shadow-mapping",
    "relationType": "complementary",
    "description": "O gobo desenha o padrão e o shadow map bloqueia a luz nos objetos da cena; os dois fatores se multiplicam."
  },
  {
    "sourceSlug": "light-functions-gobos",
    "targetSlug": "cloud-shadows",
    "relationType": "used_with",
    "description": "Uma máscara animada na luz direcional é uma forma de projetar sombras de nuvens no terreno."
  },
  {
    "sourceSlug": "light-functions-gobos",
    "targetSlug": "volumetric-fog",
    "relationType": "used_with",
    "description": "A névoa amostra a luz mascarada e revela feixes com o desenho do gobo."
  },
  {
    "sourceSlug": "emissive-lighting",
    "targetSlug": "lumen-hybrid-gi",
    "relationType": "used_with",
    "description": "O Lumen coleta a emissão no Final Gather e ilumina os vizinhos."
  },
  {
    "sourceSlug": "emissive-lighting",
    "targetSlug": "baked-gi",
    "relationType": "used_with",
    "description": "O bake trata a malha emissiva como fonte e grava a luz em lightmaps."
  },
  {
    "sourceSlug": "emissive-lighting",
    "targetSlug": "bloom",
    "relationType": "complementary",
    "description": "Bloom cria o halo ao redor do emissivo, sem iluminar a cena."
  },
  {
    "sourceSlug": "emissive-lighting",
    "targetSlug": "ltc-area-lights",
    "relationType": "alternative",
    "description": "Uma luz de área LTC ilumina em tempo real a partir de um painel sem depender de GI."
  },
  {
    "sourceSlug": "importance-sampling",
    "targetSlug": "light-portals",
    "relationType": "prerequisite",
    "description": "O portal é uma forma de concentrar amostras onde a luz pode chegar e dividir pela pdf."
  },
  {
    "sourceSlug": "light-portals",
    "targetSlug": "path-tracing",
    "relationType": "used_with",
    "description": "O path tracer usa os portais na amostragem direta do céu a cada rebote."
  },
  {
    "sourceSlug": "light-portals",
    "targetSlug": "hdri-lighting",
    "relationType": "used_with",
    "description": "O portal escolhe a direção e o HDRI fornece a radiância que entra pela abertura."
  },
  {
    "sourceSlug": "light-portals",
    "targetSlug": "sky-light",
    "relationType": "related",
    "description": "Os dois tratam a luz do céu; o portal melhora sua amostragem dentro de interiores."
  },
  {
    "sourceSlug": "light-portals",
    "targetSlug": "lightmaps",
    "relationType": "used_with",
    "description": "No bake de salas com janelas, os portais reduzem o ruído gravado no lightmap."
  },
  {
    "sourceSlug": "practical-lights",
    "targetSlug": "motivated-lighting",
    "relationType": "related",
    "description": "A luz motivada pode usar uma prática como justificativa para refletores fora do quadro."
  },
  {
    "sourceSlug": "practical-lights",
    "targetSlug": "emissive-lighting",
    "relationType": "used_with",
    "description": "O material emissivo mostra o brilho da lâmpada e, com GI, também ilumina o entorno."
  },
  {
    "sourceSlug": "analytic-light-types",
    "targetSlug": "practical-lights",
    "relationType": "prerequisite",
    "description": "Point, spot e area lights são o que de fato ilumina ao redor da luminária."
  },
  {
    "sourceSlug": "practical-lights",
    "targetSlug": "photometric-units",
    "relationType": "used_with",
    "description": "Lumens e candela dão à luminária uma intensidade comparável à de uma lâmpada real."
  },
  {
    "sourceSlug": "practical-lights",
    "targetSlug": "color-temperature",
    "relationType": "used_with",
    "description": "A temperatura em kelvin separa o tom quente do abajur do tom frio de janelas ou telas."
  },
  {
    "sourceSlug": "motivated-lighting",
    "targetSlug": "three-point-lighting",
    "relationType": "complementary",
    "description": "A fonte motivadora define de que lado entra a luz principal do esquema de três pontos."
  },
  {
    "sourceSlug": "color-temperature",
    "targetSlug": "motivated-lighting",
    "relationType": "prerequisite",
    "description": "É preciso saber igualar a temperatura de cor para que a luz oculta pareça sair da fonte."
  },
  {
    "sourceSlug": "analytic-light-types",
    "targetSlug": "motivated-lighting",
    "relationType": "used_with",
    "description": "Luzes spot e de área fazem o papel de refletor oculto, com direção e tamanho ajustados à fonte."
  },
  {
    "sourceSlug": "motivated-lighting",
    "targetSlug": "bounce-card-fill-light",
    "relationType": "used_with",
    "description": "O preenchimento levanta as sombras sem criar uma direção nova que contradiga a fonte."
  },
  {
    "sourceSlug": "analytic-light-types",
    "targetSlug": "three-point-lighting",
    "relationType": "prerequisite",
    "description": "Saber como se comportam luzes pontuais, spot e de área permite escolher a fonte de cada função do arranjo."
  },
  {
    "sourceSlug": "three-point-lighting",
    "targetSlug": "rim-light",
    "relationType": "used_with",
    "description": "A contraluz do arranjo é o rim light que recorta o contorno do assunto."
  },
  {
    "sourceSlug": "three-point-lighting",
    "targetSlug": "bounce-card-fill-light",
    "relationType": "used_with",
    "description": "Um rebatedor pode fazer o papel de preenchimento devolvendo a luz principal para o lado da sombra."
  },
  {
    "sourceSlug": "fresnel-effect",
    "targetSlug": "rim-light",
    "relationType": "prerequisite",
    "description": "O termo de rim imita a curva angular de Fresnel, que explica por que bordas rasantes refletem mais."
  },
  {
    "sourceSlug": "rim-light",
    "targetSlug": "directional-light",
    "relationType": "used_with",
    "description": "Uma luz direcional vinda de trás serve de rim físico, e sua direção também pode mascarar o termo do shader."
  },
  {
    "sourceSlug": "rim-light",
    "targetSlug": "bloom",
    "relationType": "used_with",
    "description": "Com valores HDR acima do limiar, o bloom espalha um halo a partir da borda."
  },
  {
    "sourceSlug": "bounce-card-fill-light",
    "targetSlug": "global-illumination",
    "relationType": "related",
    "description": "O bounce card é iluminação indireta posta de propósito: com GI, um plano claro na cena preenche a sombra."
  },
  {
    "sourceSlug": "bounce-card-fill-light",
    "targetSlug": "color-bleeding",
    "relationType": "related",
    "description": "Um card colorido tinge o lado da sombra com sua própria cor."
  },
  {
    "sourceSlug": "bounce-card-fill-light",
    "targetSlug": "rim-light",
    "relationType": "complementary",
    "description": "A fill recupera detalhe na sombra e a rim light separa a silhueta do fundo."
  },
  {
    "sourceSlug": "photometric-units",
    "targetSlug": "bounce-card-fill-light",
    "relationType": "prerequisite",
    "description": "Saber o que são lux e candela permite calcular e medir a razão key/fill."
  },
  {
    "sourceSlug": "color-temperature",
    "targetSlug": "photometric-units",
    "relationType": "used_with",
    "description": "Uma luz física recebe a cor em kelvin e a intensidade em lúmens, lux ou candelas."
  },
  {
    "sourceSlug": "color-temperature",
    "targetSlug": "directional-light",
    "relationType": "used_with",
    "description": "A luz direcional do sol costuma ter a cor definida em kelvin, mais baixa perto do horizonte."
  },
  {
    "sourceSlug": "color-temperature",
    "targetSlug": "three-point-lighting",
    "relationType": "used_with",
    "description": "Contrastar uma luz principal quente com preenchimento ou contraluz frios separa o assunto do fundo."
  },
  {
    "sourceSlug": "tiled-lighting",
    "targetSlug": "clustered-shading",
    "relationType": "prerequisite",
    "description": "Os tiles 2D introduzem as listas de luz por região; os clusters acrescentam a divisão em profundidade."
  },
  {
    "sourceSlug": "clustered-shading",
    "targetSlug": "frustum-culling",
    "relationType": "related",
    "description": "Ambos testam volumes contra planos ou caixas; descartar luzes fora do frustum reduz o trabalho de atribuição."
  },
  {
    "sourceSlug": "clustered-shading",
    "targetSlug": "many-light-sampling",
    "relationType": "alternative",
    "description": "Os clusters somam todas as luzes da célula; a amostragem escolhe poucas e aceita ruído."
  },
  {
    "sourceSlug": "tiled-lighting",
    "targetSlug": "frustum-culling",
    "relationType": "related",
    "description": "Cada tile faz um teste de frustum contra as esferas das luzes."
  },
  {
    "sourceSlug": "tiled-lighting",
    "targetSlug": "depth-texture",
    "relationType": "used_with",
    "description": "O depth buffer fornece zMin e zMax de cada tile."
  },
  {
    "sourceSlug": "tiled-lighting",
    "targetSlug": "many-light-sampling",
    "relationType": "alternative",
    "description": "Amostragem escolhe poucas luzes por pixel e aceita ruído em vez de somar a lista inteira."
  },
  {
    "sourceSlug": "importance-sampling",
    "targetSlug": "many-light-sampling",
    "relationType": "prerequisite",
    "description": "A árvore escolhe luzes em proporção à contribuição estimada e divide pela probabilidade."
  },
  {
    "sourceSlug": "bounding-volume-hierarchy",
    "targetSlug": "many-light-sampling",
    "relationType": "prerequisite",
    "description": "A light BVH é uma BVH sobre as luzes, com potência e cone de orientação em cada nó."
  },
  {
    "sourceSlug": "many-light-sampling",
    "targetSlug": "restir",
    "relationType": "used_with",
    "description": "A árvore gera candidatos melhores, que o ReSTIR reaproveita entre pixels e quadros."
  },
  {
    "sourceSlug": "restir",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "A saída com poucos raios ainda passa por um denoiser."
  },
  {
    "sourceSlug": "restir",
    "targetSlug": "temporal-reprojection",
    "relationType": "used_with",
    "description": "A reprojeção encontra o reservatório do frame anterior."
  },
  {
    "sourceSlug": "restir",
    "targetSlug": "megalights-stochastic",
    "relationType": "alternative",
    "description": "Ambos atacam a luz direta de muitas fontes com orçamento fixo de raios."
  },
  {
    "sourceSlug": "many-light-sampling",
    "targetSlug": "megalights-stochastic",
    "relationType": "prerequisite",
    "description": "Sortear poucas luzes com a probabilidade correta é a base do MegaLights."
  },
  {
    "sourceSlug": "hardware-ray-tracing",
    "targetSlug": "megalights-stochastic",
    "relationType": "prerequisite",
    "description": "Os raios de sombra do MegaLights dependem de ray tracing por hardware."
  },
  {
    "sourceSlug": "megalights-stochastic",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "Um denoiser único reconstrói a luz direta a partir das poucas amostras por pixel."
  },
  {
    "sourceSlug": "megalights-stochastic",
    "targetSlug": "virtual-shadow-maps",
    "relationType": "used_with",
    "description": "Cada luz pode usar Virtual Shadow Maps no lugar do raio, com custo extra por luz."
  },
  {
    "sourceSlug": "light-leaking-prevention",
    "targetSlug": "lightmaps",
    "relationType": "related",
    "description": "Lightmaps também vazam, por texels compartilhados ou dentro da geometria, e pedem padding e dilatação."
  },
  {
    "sourceSlug": "light-leaking-prevention",
    "targetSlug": "skylight-occlusion",
    "relationType": "complementary",
    "description": "A oclusão do céu evita que a luz ambiente externa clareie interiores."
  },
  {
    "sourceSlug": "photometric-units",
    "targetSlug": "physically-based-rendering",
    "relationType": "complementary",
    "description": "Unidades físicas dão escala real às luzes que alimentam as BRDFs do PBR."
  }
];
