import type { SeedRelation } from "./types";

/** prerequisite: source é conhecimento prévio para target; demais tipos têm a direção registrada nesta curadoria. */
export const SEED_RELATIONS_PART_4: SeedRelation[] = [
  {
    "sourceSlug": "day-night-cycle",
    "targetSlug": "shadow-mapping",
    "relationType": "used_with",
    "description": "A direção calculada do sol orienta a câmera de sombra; quando a hora muda, o volume de sombra precisa ser reajustado e o mapa, renderizado de novo."
  },
  {
    "sourceSlug": "day-night-cycle",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "Sol direto e luar diferem em ordens de grandeza; a exposição aplicada antes da curva tonal precisa variar com a hora para manter a imagem legível."
  },
  {
    "sourceSlug": "image-based-lighting",
    "targetSlug": "day-night-cycle",
    "relationType": "complementary",
    "description": "Um ambiente HDR capturado representa um único horário; um ciclo contínuo exige regenerar, interpolar ou escalar a iluminação de ambiente conforme o sol se move."
  },
  {
    "sourceSlug": "day-night-cycle",
    "targetSlug": "bloom",
    "relationType": "used_with",
    "description": "À noite, refletores e superfícies emissivas ultrapassam o limiar com a exposição mais alta, e o halo passa a comunicar a intensidade das fontes artificiais."
  },
  {
    "sourceSlug": "day-night-cycle",
    "targetSlug": "leva",
    "relationType": "used_with",
    "description": "Hora, data e coordenadas expostas num painel de controles permitem inspecionar a iluminação em qualquer instante sem alterar código."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "shadow-mapping",
    "relationType": "prerequisite",
    "description": "O mapa de sombras é uma textura de profundidade renderizada pela luz; faixa near–far, precisão e modo de comparação determinam os artefatos."
  },
  {
    "sourceSlug": "render-targets",
    "targetSlug": "shadow-mapping",
    "relationType": "prerequisite",
    "description": "O passe de profundidade da luz escreve num alvo fora da tela, cuja resolução define a densidade de texels da sombra."
  },
  {
    "sourceSlug": "frustum-culling",
    "targetSlug": "shadow-mapping",
    "relationType": "related",
    "description": "O descarte pelo frustum da câmera não vale para o passe de sombra: oclusores fora do quadro devem ser testados contra o volume da luz para não perder sombras visíveis."
  },
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "adaptive-quality",
    "relationType": "used_with",
    "description": "Resolução do mapa, número de amostras de PCF e frequência de atualização da sombra são parâmetros naturais para níveis de qualidade."
  },
  {
    "sourceSlug": "shadow-mapping",
    "targetSlug": "path-tracing",
    "relationType": "alternative",
    "description": "Path tracing resolve visibilidade da luz por raios e produz penumbra correta, a um custo muito maior que a comparação de profundidade."
  },
  {
    "sourceSlug": "panini-projection",
    "targetSlug": "post-processing",
    "relationType": "used_with",
    "description": "A forma mais simples de aplicar a projeção é um passe de tela cheia que reamostra a imagem retilinear pelo mapeamento inverso."
  },
  {
    "sourceSlug": "panini-projection",
    "targetSlug": "vertex-shader",
    "relationType": "used_with",
    "description": "Reprojetar posições no vertex shader evita a perda de resolução da reamostragem, mas exige malhas suficientemente subdivididas."
  },
  {
    "sourceSlug": "panini-projection",
    "targetSlug": "frustum-culling",
    "relationType": "related",
    "description": "Com a projeção alterada, o volume de descarte precisa cobrir o campo de visão efetivamente exibido, que não coincide com o da matriz de projeção original."
  },
  {
    "sourceSlug": "panini-projection",
    "targetSlug": "raycasting",
    "relationType": "related",
    "description": "Coordenadas do ponteiro precisam passar pelo mapeamento inverso da projeção antes de gerar o raio de seleção."
  },
  {
    "sourceSlug": "render-targets",
    "targetSlug": "post-processing",
    "relationType": "prerequisite",
    "description": "A cadeia de passes lê e escreve em alvos fora da tela alternados; formato, tamanho e descarte desses alvos são a base do compositor."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "bloom",
    "relationType": "prerequisite",
    "description": "Bloom é uma sequência de passes de tela cheia; entender alvos intermediários e ordem de passes vem antes de configurá-lo."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "anti-aliasing",
    "relationType": "used_with",
    "description": "Ao renderizar fora da tela, o antialiasing do canvas deixa de valer: a cadeia precisa de alvo multiamostrado ou de um passe FXAA no fim."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "Com compositor, o mapeamento tonal sai do renderer e passa a ser um passe de saída, depois dos efeitos que operam em radiância linear."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "post-processing",
    "relationType": "used_with",
    "description": "Passes como névoa por distância reconstroem a posição de cada pixel a partir da profundidade gravada junto com a cor da cena."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "device-pixel-ratio",
    "relationType": "related",
    "description": "O custo de cada passe cresce com o número de pixels do alvo; reduzir a resolução de render barateia toda a cadeia de uma vez."
  },
  {
    "sourceSlug": "bloom",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "O halo é somado em radiância linear HDR; o mapeamento tonal vem depois e comprime cena e halo juntos."
  },
  {
    "sourceSlug": "bloom",
    "targetSlug": "particle-system",
    "relationType": "used_with",
    "description": "Partículas emissivas de fogo e faíscas com valores acima do limiar ganham halo sem geometria ou sprites adicionais."
  },
  {
    "sourceSlug": "bloom",
    "targetSlug": "adaptive-quality",
    "relationType": "related",
    "description": "Número de níveis e resolução da cadeia de desfoque podem cair em níveis de qualidade mais baixos, ou o efeito pode ser desligado."
  },
  {
    "sourceSlug": "anti-aliasing",
    "targetSlug": "device-pixel-ratio",
    "relationType": "complementary",
    "description": "Renderizar com mais pixels por pixel CSS é supersampling; em telas densas, parte do serrilhado some e o AA pode ser mais leve."
  },
  {
    "sourceSlug": "anti-aliasing",
    "targetSlug": "tone-mapping",
    "relationType": "related",
    "description": "FXAA deve rodar depois do mapeamento tonal, em luma perceptual; a resolução de MSAA em HDR linear pode manter serrilhado em bordas muito contrastadas."
  },
  {
    "sourceSlug": "anti-aliasing",
    "targetSlug": "adaptive-quality",
    "relationType": "used_with",
    "description": "A escolha entre MSAA, FXAA ou nenhum antialiasing é uma decisão típica por nível de qualidade do dispositivo."
  },
  {
    "sourceSlug": "fourier-transform",
    "targetSlug": "anti-aliasing",
    "relationType": "related",
    "description": "Serrilhado é o rebatimento de frequências acima do limite de amostragem; a análise espectral explica por que filtrar ou amostrar mais reduz o artefato."
  }
];
