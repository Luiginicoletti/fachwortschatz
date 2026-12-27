import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_15: SeedRelation[] = [
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "cascaded-shadow-maps",
    "relationType": "prerequisite",
    "description": "CSM repete o passe de profundidade e o teste do shadow mapping em cada fatia do frustum."
  },
  {
    "sourceSlug": "cascaded-shadow-maps",
    "targetSlug": "cascade-blending",
    "relationType": "prerequisite",
    "description": "As divisões e matrizes das cascatas são a base sobre a qual a faixa de mistura é calculada."
  },
  {
    "sourceSlug": "cascaded-shadow-maps",
    "targetSlug": "pcf-soft-shadows",
    "relationType": "used_with",
    "description": "PCF filtra a borda dentro da cascata escolhida, com raio ajustado ao tamanho do texel."
  },
  {
    "sourceSlug": "cascaded-shadow-maps",
    "targetSlug": "shadow-bias",
    "relationType": "used_with",
    "description": "Cada cascata usa um bias proporcional ao seu texel para evitar acne sem descolar a sombra."
  },
  {
    "sourceSlug": "cascaded-shadow-maps",
    "targetSlug": "virtual-shadow-maps",
    "relationType": "alternative",
    "description": "Virtual shadow maps alocam resolução por página sob demanda no lugar de poucas faixas fixas."
  },
  {
    "sourceSlug": "cascade-blending",
    "targetSlug": "pcf-soft-shadows",
    "relationType": "used_with",
    "description": "Cada cascata da faixa é filtrada com PCF e os dois resultados são interpolados."
  },
  {
    "sourceSlug": "cascade-blending",
    "targetSlug": "blue-noise-sampling",
    "relationType": "used_with",
    "description": "Na variante com dithering, o blue noise decide qual cascata cada pixel lê."
  },
  {
    "sourceSlug": "cascade-blending",
    "targetSlug": "taa",
    "relationType": "complementary",
    "description": "O TAA acumula quadros e reduz o granulado deixado pela escolha aleatória de cascata."
  },
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "virtual-shadow-maps",
    "relationType": "prerequisite",
    "description": "VSM mantém o teste de profundidade do shadow mapping e muda como o mapa é armazenado e atualizado."
  },
  {
    "sourceSlug": "virtual-texturing",
    "targetSlug": "virtual-shadow-maps",
    "relationType": "related",
    "description": "As duas usam tabela de páginas e pool físico para manter na memória só o que a tela pede."
  },
  {
    "sourceSlug": "virtual-shadow-maps",
    "targetSlug": "virtual-geometry",
    "relationType": "used_with",
    "description": "Na Unreal, o Nanite desenha com eficiência a geometria densa dentro das páginas de sombra pedidas."
  },
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "pcf-soft-shadows",
    "relationType": "prerequisite",
    "description": "O PCF filtra o teste de profundidade feito sobre o shadow map."
  },
  {
    "sourceSlug": "pcf-soft-shadows",
    "targetSlug": "pcss",
    "relationType": "prerequisite",
    "description": "O PCSS estima o bloqueador e usa PCF com raio variável."
  },
  {
    "sourceSlug": "pcf-soft-shadows",
    "targetSlug": "shadow-bias",
    "relationType": "used_with",
    "description": "Raios maiores de PCF pedem ajuste do bias para evitar acne."
  },
  {
    "sourceSlug": "pcf-soft-shadows",
    "targetSlug": "poisson-disk-sampling",
    "relationType": "used_with",
    "description": "Os offsets em disco de Poisson trocam bandas regulares por ruído."
  },
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "pcss",
    "relationType": "prerequisite",
    "description": "PCSS lê o mesmo mapa de profundidade e substitui o teste de sombra simples."
  },
  {
    "sourceSlug": "pcss",
    "targetSlug": "shadow-bias",
    "relationType": "used_with",
    "description": "O kernel largo exige ajuste de bias para evitar acne sem descolar a sombra."
  },
  {
    "sourceSlug": "pcss",
    "targetSlug": "poisson-disk-sampling",
    "relationType": "used_with",
    "description": "As amostras da busca e do filtro costumam seguir um disco de Poisson rotacionado por pixel."
  },
  {
    "sourceSlug": "pcss",
    "targetSlug": "ray-traced-shadows",
    "relationType": "alternative",
    "description": "Raios até pontos da luz de área dão a penumbra sem a aproximação de planos paralelos, a um custo maior."
  },
  {
    "sourceSlug": "screen-space-shadows",
    "targetSlug": "contact-shadows",
    "relationType": "prerequisite",
    "description": "Contact shadows aplicam o ray march das screen-space shadows com raio curto."
  },
  {
    "sourceSlug": "contact-shadows",
    "targetSlug": "shadow-mapping",
    "relationType": "complementary",
    "description": "O shadow map cobre as sombras amplas e o raio curto preenche o contato."
  },
  {
    "sourceSlug": "contact-shadows",
    "targetSlug": "shadow-bias",
    "relationType": "related",
    "description": "O raio curto ajuda a cobrir o vão que o bias do shadow map abre no contato."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "contact-shadows",
    "relationType": "prerequisite",
    "description": "O ray march lê a profundidade da cena nessa textura."
  },
  {
    "sourceSlug": "contact-shadows",
    "targetSlug": "taa",
    "relationType": "used_with",
    "description": "O jitter do raio por quadro é acumulado pelo TAA, o que reduz o ruído."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "screen-space-shadows",
    "relationType": "prerequisite",
    "description": "O raio lê a textura de depth para saber onde há superfície."
  },
  {
    "sourceSlug": "screen-space-shadows",
    "targetSlug": "cascaded-shadow-maps",
    "relationType": "complementary",
    "description": "As cascatas cobrem a sombra grande do sol; o raio na tela adiciona o detalhe fino."
  },
  {
    "sourceSlug": "screen-space-shadows",
    "targetSlug": "ray-traced-shadows",
    "relationType": "alternative",
    "description": "Ray tracing testa a geometria da cena, inclusive fora da tela, a um custo e requisito de hardware maiores."
  },
  {
    "sourceSlug": "screen-space-shadows",
    "targetSlug": "screen-space-reflections",
    "relationType": "related",
    "description": "Os dois marcham raios no depth buffer e herdam a falta de dados fora da tela."
  },
  {
    "sourceSlug": "signed-distance-field",
    "targetSlug": "distance-field-shadows",
    "relationType": "prerequisite",
    "description": "O campo de distância fornece o tamanho de cada passo e a folga que vira penumbra."
  },
  {
    "sourceSlug": "distance-field-shadows",
    "targetSlug": "cascaded-shadow-maps",
    "relationType": "complementary",
    "description": "Cascatas cobrem o entorno da câmera e o campo de distância assume as sombras distantes."
  },
  {
    "sourceSlug": "distance-field-shadows",
    "targetSlug": "distance-field-ao",
    "relationType": "used_with",
    "description": "Os dois amostram os mesmos campos de distância, um para a luz direta e outro para a oclusão do céu."
  },
  {
    "sourceSlug": "distance-field-shadows",
    "targetSlug": "capsule-shadows",
    "relationType": "complementary",
    "description": "Cápsulas cobrem personagens com esqueleto, que os campos por malha não representam."
  },
  {
    "sourceSlug": "distance-field-shadows",
    "targetSlug": "pcss",
    "relationType": "alternative",
    "description": "PCSS também alarga a penumbra com a distância, mas filtra um shadow map em vez de marchar um campo."
  },
  {
    "sourceSlug": "capsule-shadows",
    "targetSlug": "shadow-mapping",
    "relationType": "alternative",
    "description": "Cápsulas dão sombra suave do personagem sem renderizar a malha do ponto de vista da luz, ao custo da silhueta."
  },
  {
    "sourceSlug": "capsule-shadows",
    "targetSlug": "ambient-occlusion",
    "relationType": "related",
    "description": "Na luz indireta, a cápsula funciona como oclusor analítico que escurece o ambiente sob o personagem."
  },
  {
    "sourceSlug": "capsule-shadows",
    "targetSlug": "contact-shadows",
    "relationType": "complementary",
    "description": "Contact shadows recuperam o detalhe fino perto do contato que as cápsulas não representam."
  },
  {
    "sourceSlug": "capsule-shadows",
    "targetSlug": "light-probes",
    "relationType": "used_with",
    "description": "Os probes dão a luz indireta no ponto, e as cápsulas bloqueiam parte dela na direção dominante."
  },
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "shadow-bias",
    "relationType": "prerequisite",
    "description": "O bias corrige o teste de profundidade do shadow mapping, então é preciso entender o teste antes."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "baked-ao",
    "relationType": "prerequisite",
    "description": "Baked AO calcula este mesmo termo antes da execução e o guarda em textura ou vértice."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "ssao",
    "relationType": "prerequisite",
    "description": "SSAO aproxima este termo em tempo real usando o depth buffer."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "ray-traced-ambient-occlusion",
    "relationType": "prerequisite",
    "description": "A versão com ray tracing estima a integral de visibilidade traçando raios curtos contra a cena."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "specular-occlusion",
    "relationType": "prerequisite",
    "description": "O AO fornece o valor de visibilidade de onde o fator especular é derivado."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "image-based-lighting",
    "relationType": "used_with",
    "description": "O AO atenua a luz difusa do ambiente, que o IBL sozinho aplica sem considerar oclusão local."
  },
  {
    "sourceSlug": "baked-ao",
    "targetSlug": "ssao",
    "relationType": "complementary",
    "description": "O mapa assado cobre o detalhe estático e o SSAO cobre o contato entre objetos que se movem."
  },
  {
    "sourceSlug": "baked-ao",
    "targetSlug": "ray-traced-ambient-occlusion",
    "relationType": "alternative",
    "description": "As duas lançam raios; uma paga antes, a outra a cada quadro e aceita geometria dinâmica."
  },
  {
    "sourceSlug": "baked-ao",
    "targetSlug": "lightmaps",
    "relationType": "related",
    "description": "Os dois gravam dados de iluminação em um UV sem sobreposição; o lightmap guarda luz e o AO guarda só visibilidade."
  },
  {
    "sourceSlug": "baked-ao",
    "targetSlug": "specular-occlusion",
    "relationType": "used_with",
    "description": "O valor assado serve de entrada para estimar a oclusão do reflexo especular indireto."
  },
  {
    "sourceSlug": "specular-occlusion",
    "targetSlug": "image-based-lighting",
    "relationType": "used_with",
    "description": "O fator multiplica o especular que o IBL lê do environment map."
  },
  {
    "sourceSlug": "specular-occlusion",
    "targetSlug": "bent-normals",
    "relationType": "used_with",
    "description": "A bent normal indica a direção aberta e permite testar o reflexo contra ela."
  },
  {
    "sourceSlug": "specular-occlusion",
    "targetSlug": "reflection-probes",
    "relationType": "complementary",
    "description": "Probes não conhecem frestas locais; a oclusão corta o reflexo que vazaria."
  },
  {
    "sourceSlug": "specular-occlusion",
    "targetSlug": "gtao",
    "relationType": "related",
    "description": "O trabalho que apresenta GTAO também propõe GTSO para oclusão especular."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "ssao",
    "relationType": "prerequisite",
    "description": "A profundidade lida de uma textura é a principal entrada para reconstruir posições e testar oclusão."
  },
  {
    "sourceSlug": "ssao",
    "targetSlug": "hbao",
    "relationType": "prerequisite",
    "description": "O SSAO apresenta a ideia de estimar oclusão pelo depth buffer; o HBAO troca os testes de amostras por ângulos de horizonte."
  },
  {
    "sourceSlug": "ssao",
    "targetSlug": "blue-noise-sampling",
    "relationType": "used_with",
    "description": "Ruído azul na rotação do kernel espalha o erro e facilita o blur."
  },
  {
    "sourceSlug": "hbao",
    "targetSlug": "gtao",
    "relationType": "prerequisite",
    "description": "A busca de horizonte do HBAO é a base que o GTAO estende com peso de cosseno e arco analítico."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "hbao",
    "relationType": "prerequisite",
    "description": "A oclusão ambiente define a quantidade que o HBAO aproxima em espaço de tela."
  },
  {
    "sourceSlug": "hbao",
    "targetSlug": "ray-traced-ambient-occlusion",
    "relationType": "alternative",
    "description": "O ray tracing enxerga geometria fora da tela e serve de referência para comparar o HBAO, a um custo maior."
  },
  {
    "sourceSlug": "hbao",
    "targetSlug": "baked-ao",
    "relationType": "complementary",
    "description": "O AO assado cobre a oclusão estática de grande escala; o HBAO acrescenta o contato entre objetos dinâmicos."
  },
  {
    "sourceSlug": "gtao",
    "targetSlug": "ssao",
    "relationType": "alternative",
    "description": "Os dois usam o depth buffer; o SSAO estima oclusão por amostras de pontos e o GTAO integra horizontes."
  },
  {
    "sourceSlug": "gtao",
    "targetSlug": "ray-traced-ambient-occlusion",
    "relationType": "alternative",
    "description": "O AO por ray tracing serve de referência e enxerga geometria fora da tela, a um custo maior."
  },
  {
    "sourceSlug": "gtao",
    "targetSlug": "temporal-reprojection",
    "relationType": "used_with",
    "description": "A rotação das fatias muda a cada frame e a reprojeção acumula as amostras."
  },
  {
    "sourceSlug": "ray-traced-ambient-occlusion",
    "targetSlug": "ssao",
    "relationType": "alternative",
    "description": "SSAO estima a oclusão pelo buffer de profundidade, mais barato; RTAO consulta a geometria 3D."
  },
  {
    "sourceSlug": "ray-traced-ambient-occlusion",
    "targetSlug": "denoising",
    "relationType": "used_with",
    "description": "Com poucos raios por pixel, o filtro de ruído é parte do passe de RTAO."
  },
  {
    "sourceSlug": "importance-sampling",
    "targetSlug": "ray-traced-ambient-occlusion",
    "relationType": "prerequisite",
    "description": "Sortear raios com peso cosseno reduz a estimativa a uma média de visibilidade."
  },
  {
    "sourceSlug": "hardware-ray-tracing",
    "targetSlug": "ray-traced-ambient-occlusion",
    "relationType": "prerequisite",
    "description": "A travessia acelerada por hardware torna viável traçar os raios de AO por quadro."
  },
  {
    "sourceSlug": "signed-distance-field",
    "targetSlug": "distance-field-ao",
    "relationType": "prerequisite",
    "description": "O SDF fornece a distância que define o passo e a visibilidade de cada cone."
  },
  {
    "sourceSlug": "distance-field-ao",
    "targetSlug": "ssao",
    "relationType": "alternative",
    "description": "SSAO é mais barato para contatos pequenos; DFAO alcança metros e vê oclusores fora da tela."
  },
  {
    "sourceSlug": "distance-field-ao",
    "targetSlug": "bent-normals",
    "relationType": "used_with",
    "description": "Os cones produzem a direção menos ocluída, usada para iluminar com o céu."
  },
  {
    "sourceSlug": "normal-mapping",
    "targetSlug": "micro-shadowing",
    "relationType": "prerequisite",
    "description": "A normal do normal map entra no n·l que decide quanto a cavidade escurece."
  },
  {
    "sourceSlug": "ambient-occlusion",
    "targetSlug": "micro-shadowing",
    "relationType": "prerequisite",
    "description": "O valor de AO é convertido na abertura do cone de visibilidade."
  },
  {
    "sourceSlug": "micro-shadowing",
    "targetSlug": "shadow-mapping",
    "relationType": "complementary",
    "description": "O shadow map resolve as sombras da geometria; o micro-shadowing cobre o relevo que só existe nas texturas. Os fatores se multiplicam."
  },
  {
    "sourceSlug": "micro-shadowing",
    "targetSlug": "specular-occlusion",
    "relationType": "related",
    "description": "Os dois reaproveitam o AO como cone: um atenua a luz direta, o outro os reflexos."
  },
  {
    "sourceSlug": "micro-shadowing",
    "targetSlug": "contact-shadows",
    "relationType": "complementary",
    "description": "Contact shadows marcham no depth buffer para contatos pequenos; o micro-shadowing atua abaixo disso, no detalhe do normal map."
  }
];
