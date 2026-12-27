import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_12: SeedRelation[] = [
  {
    "sourceSlug": "rayleigh-scattering",
    "targetSlug": "physical-sky-atmosphere",
    "relationType": "prerequisite",
    "description": "O coeficiente de Rayleigh, maior no azul, é a base da cor do céu no modelo."
  },
  {
    "sourceSlug": "mie-scattering",
    "targetSlug": "physical-sky-atmosphere",
    "relationType": "prerequisite",
    "description": "A fase de Mie, voltada para a frente, gera o halo ao redor do sol e a bruma."
  },
  {
    "sourceSlug": "physical-sky-atmosphere",
    "targetSlug": "aerial-perspective",
    "relationType": "used_with",
    "description": "As mesmas LUTs tingem montanhas distantes para combinarem com o céu."
  },
  {
    "sourceSlug": "physical-sky-atmosphere",
    "targetSlug": "volumetric-clouds",
    "relationType": "complementary",
    "description": "As nuvens recebem a cor do sol pela transmitância e a luz ambiente do céu."
  },
  {
    "sourceSlug": "physical-sky-atmosphere",
    "targetSlug": "sky-dome",
    "relationType": "alternative",
    "description": "O domo com textura ou gradiente é mais barato, mas não reage sozinho ao ângulo do sol."
  },
  {
    "sourceSlug": "rayleigh-scattering",
    "targetSlug": "mie-scattering",
    "relationType": "complementary",
    "description": "Rayleigh cobre as moléculas e Mie os aerossóis; o shader soma os dois no mesmo raio."
  },
  {
    "sourceSlug": "rayleigh-scattering",
    "targetSlug": "aerial-perspective",
    "relationType": "prerequisite",
    "description": "A integral de Rayleigh até a superfície dá o tom azulado dos objetos distantes."
  },
  {
    "sourceSlug": "rayleigh-scattering",
    "targetSlug": "sky-light",
    "relationType": "related",
    "description": "A luz do céu que preenche as sombras é azulada por causa desse espalhamento."
  },
  {
    "sourceSlug": "mie-scattering",
    "targetSlug": "volumetric-fog",
    "relationType": "prerequisite",
    "description": "O espalhamento por gotas e poeira explica o forte lobo para a frente que o g da fase aproxima."
  },
  {
    "sourceSlug": "mie-scattering",
    "targetSlug": "dust-haze",
    "relationType": "prerequisite",
    "description": "O espalhamento de Mie explica o halo frontal e a cor pouco seletiva dos aerossóis."
  },
  {
    "sourceSlug": "mie-scattering",
    "targetSlug": "aerial-perspective",
    "relationType": "prerequisite",
    "description": "A fase Mie explica o halo claro e a névoa mais forte na direção do sol."
  },
  {
    "sourceSlug": "aerial-perspective",
    "targetSlug": "height-fog",
    "relationType": "complementary",
    "description": "A perspectiva aérea cobre quilômetros de ar limpo e o height fog adiciona uma camada densa perto do chão."
  },
  {
    "sourceSlug": "aerial-perspective",
    "targetSlug": "froxel-fog",
    "relationType": "related",
    "description": "As duas guardam espalhamento e transmitância em uma textura 3D alinhada ao frustum."
  },
  {
    "sourceSlug": "height-fog",
    "targetSlug": "exponential-height-fog",
    "relationType": "prerequisite",
    "description": "A névoa por altura define a ideia de densidade variável em y; a versão exponencial escolhe uma curva que pode ser integrada em forma fechada."
  },
  {
    "sourceSlug": "height-fog",
    "targetSlug": "volumetric-fog",
    "relationType": "alternative",
    "description": "A forma analítica é barata; a volumétrica entra quando a névoa precisa receber luz e sombra locais."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "height-fog",
    "relationType": "prerequisite",
    "description": "No pós-processamento, a profundidade permite reconstruir a posição do ponto usada na integral."
  },
  {
    "sourceSlug": "exponential-height-fog",
    "targetSlug": "volumetric-fog",
    "relationType": "alternative",
    "description": "A forma analítica é barata e sem sombras; a volumétrica amostra o meio e aceita luzes e sombras."
  },
  {
    "sourceSlug": "exponential-height-fog",
    "targetSlug": "froxel-fog",
    "relationType": "used_with",
    "description": "A mesma curva de altura preenche a densidade dos froxels, e a integral analítica pode cobrir a distância além da grade."
  },
  {
    "sourceSlug": "exponential-height-fog",
    "targetSlug": "aerial-perspective",
    "relationType": "related",
    "description": "Ambas atenuam a cena com a distância; a perspectiva aérea deriva a cor do espalhamento atmosférico."
  },
  {
    "sourceSlug": "volumetric-fog",
    "targetSlug": "froxel-fog",
    "relationType": "prerequisite",
    "description": "Espalhamento, extinção e transmitância são o que cada froxel calcula e acumula."
  },
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "volumetric-fog",
    "relationType": "used_with",
    "description": "Cada amostra do raio consulta o shadow map para decidir se a fonte a ilumina, o que forma os fachos."
  },
  {
    "sourceSlug": "god-rays",
    "targetSlug": "volumetric-fog",
    "relationType": "alternative",
    "description": "God rays em pós-processamento borra a imagem a partir da posição da luz na tela, sem integrar o meio."
  },
  {
    "sourceSlug": "froxel-fog",
    "targetSlug": "cascaded-shadow-maps",
    "relationType": "used_with",
    "description": "Cada froxel consulta a cascata do sol para saber se está na sombra, o que forma os feixes de luz."
  },
  {
    "sourceSlug": "froxel-fog",
    "targetSlug": "temporal-reprojection",
    "relationType": "used_with",
    "description": "O volume anterior é reprojetado e misturado ao atual para esconder a baixa amostragem."
  },
  {
    "sourceSlug": "froxel-fog",
    "targetSlug": "clustered-shading",
    "relationType": "complementary",
    "description": "As duas dividem o frustum em células; a lista de luzes por cluster pode alimentar a iluminação da névoa."
  },
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "god-rays",
    "relationType": "prerequisite",
    "description": "O ray march lê o shadow map em cada passo para saber se o ponto do ar recebe luz."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "god-rays",
    "relationType": "prerequisite",
    "description": "O blur radial e a composição dos feixes são passes em tela cheia."
  },
  {
    "sourceSlug": "god-rays",
    "targetSlug": "crepuscular-rays",
    "relationType": "related",
    "description": "Crepuscular rays é o fenômeno atmosférico que a técnica reproduz na tela."
  },
  {
    "sourceSlug": "mie-scattering",
    "targetSlug": "god-rays",
    "relationType": "used_with",
    "description": "A função de fase voltada para a frente deixa os feixes mais fortes quando se olha na direção da luz."
  },
  {
    "sourceSlug": "mie-scattering",
    "targetSlug": "crepuscular-rays",
    "relationType": "prerequisite",
    "description": "O espalhamento por aerossóis, forte para a frente, explica por que os feixes ficam visíveis e brilham mais perto do Sol."
  },
  {
    "sourceSlug": "crepuscular-rays",
    "targetSlug": "cloud-shadows",
    "relationType": "related",
    "description": "A sombra das nuvens no ar separa os feixes claros dos escuros; a mesma máscara pode sombrear o chão."
  },
  {
    "sourceSlug": "crepuscular-rays",
    "targetSlug": "volumetric-fog",
    "relationType": "used_with",
    "description": "A névoa volumétrica com sombras produz os feixes em 3D, inclusive com o Sol fora da tela."
  },
  {
    "sourceSlug": "perlin-noise",
    "targetSlug": "volumetric-clouds",
    "relationType": "prerequisite",
    "description": "O ruído Perlin é a base do Perlin-Worley que dá forma à densidade da nuvem."
  },
  {
    "sourceSlug": "volumetric-clouds",
    "targetSlug": "temporal-reprojection",
    "relationType": "used_with",
    "description": "A marcha atualiza parte dos pixels por quadro e reaproveita o resto do histórico."
  },
  {
    "sourceSlug": "volumetric-clouds",
    "targetSlug": "cloud-shadows",
    "relationType": "used_with",
    "description": "A transmitância da densidade em direção ao sol gera a sombra das nuvens no terreno."
  },
  {
    "sourceSlug": "volumetric-clouds",
    "targetSlug": "mie-scattering",
    "relationType": "related",
    "description": "Gotas de nuvem espalham no regime de Mie, aproximado no shader por Henyey-Greenstein."
  },
  {
    "sourceSlug": "volumetric-clouds",
    "targetSlug": "volumetric-fog",
    "relationType": "complementary",
    "description": "As duas integram meio participante. A névoa cobre o volume perto da câmera e as nuvens uma camada distante."
  },
  {
    "sourceSlug": "cloud-shadows",
    "targetSlug": "wind-system",
    "relationType": "used_with",
    "description": "O vetor de vento desloca as nuvens e o padrão de sombra juntos."
  },
  {
    "sourceSlug": "cloud-shadows",
    "targetSlug": "shadow-mapping",
    "relationType": "complementary",
    "description": "O shadow map resolve a oclusão da geometria e o mapa de nuvens atenua o mesmo sol; os dois fatores se multiplicam."
  },
  {
    "sourceSlug": "cloud-shadows",
    "targetSlug": "god-rays",
    "relationType": "used_with",
    "description": "Amostrar o mapa de nuvens ao longo do raio da câmera recorta feixes de luz na névoa."
  },
  {
    "sourceSlug": "sky-dome",
    "targetSlug": "star-field",
    "relationType": "used_with",
    "description": "As estrelas são uma camada do céu, centrada na câmera, que aparece quando o gradiente escurece."
  },
  {
    "sourceSlug": "sky-dome",
    "targetSlug": "volumetric-clouds",
    "relationType": "alternative",
    "description": "O dome pinta nuvens sem profundidade; nuvens volumétricas custam mais e permitem paralaxe e travessia."
  },
  {
    "sourceSlug": "sky-dome",
    "targetSlug": "aerial-perspective",
    "relationType": "complementary",
    "description": "O terreno distante precisa convergir para a cor do céu no horizonte para não haver linha de corte."
  },
  {
    "sourceSlug": "star-field",
    "targetSlug": "physical-sky-atmosphere",
    "relationType": "used_with",
    "description": "A atmosfera atenua e avermelha as estrelas perto do horizonte e as apaga de dia com o brilho do céu."
  },
  {
    "sourceSlug": "star-field",
    "targetSlug": "moonlight",
    "relationType": "complementary",
    "description": "As duas compõem a noite, e uma Lua clara deve reduzir a visibilidade das estrelas fracas."
  },
  {
    "sourceSlug": "star-field",
    "targetSlug": "bloom",
    "relationType": "used_with",
    "description": "O bloom sobre o buffer HDR faz as estrelas mais brilhantes parecerem maiores sem inflar os pontos."
  },
  {
    "sourceSlug": "color-temperature",
    "targetSlug": "star-field",
    "relationType": "prerequisite",
    "description": "Converter temperatura em RGB explica por que uma estrela sai azulada e outra alaranjada."
  },
  {
    "sourceSlug": "moonlight",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "O deslocamento Purkinje entra no HDR antes da curva de tone mapping."
  },
  {
    "sourceSlug": "moonlight",
    "targetSlug": "physical-sky-atmosphere",
    "relationType": "used_with",
    "description": "A Lua serve como segunda fonte direcional para o modelo de céu, com intensidade muito menor que a do Sol."
  },
  {
    "sourceSlug": "moonlight",
    "targetSlug": "day-night-cycle",
    "relationType": "used_with",
    "description": "O ciclo passa a luz principal do Sol para a Lua e ajusta a exposição na transição."
  },
  {
    "sourceSlug": "color-temperature",
    "targetSlug": "moonlight",
    "relationType": "prerequisite",
    "description": "Ajuda a separar a cor física do luar da aparência azulada percebida."
  },
  {
    "sourceSlug": "weather-system",
    "targetSlug": "rain-snow-particles",
    "relationType": "used_with",
    "description": "O sistema define a taxa e o tipo de precipitação que as partículas emitem."
  },
  {
    "sourceSlug": "weather-system",
    "targetSlug": "wind-system",
    "relationType": "used_with",
    "description": "A força e a direção do vento vêm do estado do clima e movem chuva, nuvens e vegetação."
  },
  {
    "sourceSlug": "weather-system",
    "targetSlug": "volumetric-clouds",
    "relationType": "used_with",
    "description": "A cobertura e a densidade das nuvens são parâmetros interpolados pelo sistema."
  },
  {
    "sourceSlug": "weather-system",
    "targetSlug": "height-fog",
    "relationType": "used_with",
    "description": "A densidade da neblina muda junto com a transição de clima."
  },
  {
    "sourceSlug": "weather-system",
    "targetSlug": "physical-sky-atmosphere",
    "relationType": "complementary",
    "description": "O modelo de céu calcula a cor e a luz; o sistema de clima ajusta seus parâmetros ao longo do tempo."
  },
  {
    "sourceSlug": "particle-system",
    "targetSlug": "rain-snow-particles",
    "relationType": "prerequisite",
    "description": "Emissão, tempo de vida e atualização de partículas são a base da chuva e da neve."
  },
  {
    "sourceSlug": "rain-snow-particles",
    "targetSlug": "gpu-particles",
    "relationType": "used_with",
    "description": "Atualizar as gotas na GPU permite chuva densa sem enviar posições pela CPU a cada quadro."
  },
  {
    "sourceSlug": "rain-snow-particles",
    "targetSlug": "rain-puddles",
    "relationType": "complementary",
    "description": "A queda e os respingos ficam no sistema de partículas; a poça e as ondulações ficam no material do chão."
  },
  {
    "sourceSlug": "rain-snow-particles",
    "targetSlug": "snow-accumulation",
    "relationType": "complementary",
    "description": "Os flocos mostram a nevasca e o acúmulo cobre as superfícies, controlados pela mesma intensidade."
  },
  {
    "sourceSlug": "wind-system",
    "targetSlug": "particle-system",
    "relationType": "used_with",
    "description": "A atualização das partículas amostra o vento na posição de cada uma e aplica arrasto."
  },
  {
    "sourceSlug": "wind-system",
    "targetSlug": "volumetric-clouds",
    "relationType": "used_with",
    "description": "O deslocamento das texturas de densidade das nuvens usa o mesmo vetor de vento da cena."
  },
  {
    "sourceSlug": "curl-noise",
    "targetSlug": "wind-system",
    "relationType": "complementary",
    "description": "Curl noise soma turbulência sem divergência ao vento base, útil para fumaça e poeira."
  },
  {
    "sourceSlug": "dust-haze",
    "targetSlug": "aerial-perspective",
    "relationType": "used_with",
    "description": "A carga de aerossol define quanto contraste a perspectiva aérea tira de objetos distantes."
  },
  {
    "sourceSlug": "dust-haze",
    "targetSlug": "physical-sky-atmosphere",
    "relationType": "used_with",
    "description": "O céu físico inclui uma camada de aerossóis que controla a névoa no horizonte."
  },
  {
    "sourceSlug": "dust-haze",
    "targetSlug": "exponential-height-fog",
    "relationType": "related",
    "description": "Os dois usam densidade que decai com a altura; a névoa exponencial serve de implementação barata."
  },
  {
    "sourceSlug": "dust-haze",
    "targetSlug": "volumetric-fog",
    "relationType": "complementary",
    "description": "A névoa volumétrica adiciona sombras e variação local que a fórmula homogênea não cobre."
  },
  {
    "sourceSlug": "render-targets",
    "targetSlug": "heat-shimmer",
    "relationType": "prerequisite",
    "description": "A cena precisa estar em uma textura para ser lida com UVs deslocadas."
  },
  {
    "sourceSlug": "heat-shimmer",
    "targetSlug": "depth-texture",
    "relationType": "used_with",
    "description": "A profundidade impede que objetos à frente do ar quente sejam distorcidos."
  },
  {
    "sourceSlug": "heat-shimmer",
    "targetSlug": "refraction",
    "relationType": "related",
    "description": "Os dois deslocam a leitura do fundo; no calor o desvio vem de ruído no ar."
  },
  {
    "sourceSlug": "heat-shimmer",
    "targetSlug": "post-processing",
    "relationType": "used_with",
    "description": "A ondulação costuma entrar como passada de tela antes dos efeitos finais."
  },
  {
    "sourceSlug": "perlin-noise",
    "targetSlug": "heat-shimmer",
    "relationType": "used_with",
    "description": "O ruído contínuo gera o campo de deslocamento que rola para cima."
  }
];
