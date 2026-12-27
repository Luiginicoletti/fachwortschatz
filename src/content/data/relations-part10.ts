import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_10: SeedRelation[] = [
  {
    "sourceSlug": "render-targets",
    "targetSlug": "hdr-rendering",
    "relationType": "prerequisite",
    "description": "O buffer de cena HDR é um render target com formato float."
  },
  {
    "sourceSlug": "hdr-rendering",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "O tone mapping comprime o buffer HDR para o intervalo da tela."
  },
  {
    "sourceSlug": "hdr-rendering",
    "targetSlug": "bloom",
    "relationType": "used_with",
    "description": "O bloom extrai do buffer HDR as fontes que passam muito de 1."
  },
  {
    "sourceSlug": "hdr-rendering",
    "targetSlug": "auto-exposure",
    "relationType": "prerequisite",
    "description": "A medição precisa de um buffer HDR linear com valores acima de 1."
  },
  {
    "sourceSlug": "tone-mapping",
    "targetSlug": "aces",
    "relationType": "prerequisite",
    "description": "Entender tone mapping é a base para saber o que a Output Transform faz com valores acima de 1."
  },
  {
    "sourceSlug": "aces",
    "targetSlug": "hdr-rendering",
    "relationType": "used_with",
    "description": "O render HDR em ACEScg gera os valores de cena que a Output Transform leva à tela."
  },
  {
    "sourceSlug": "aces",
    "targetSlug": "agx",
    "relationType": "alternative",
    "description": "Os dois levam valores de cena à tela, com curvas e tratamento de cor saturada diferentes."
  },
  {
    "sourceSlug": "aces",
    "targetSlug": "color-grading",
    "relationType": "used_with",
    "description": "A gradação em ACEScct acontece antes da Output Transform, sobre dados de cena."
  },
  {
    "sourceSlug": "aces",
    "targetSlug": "color-lut",
    "relationType": "related",
    "description": "Uma LUT pode aproximar a Output Transform, desde que se conheça seu espaço de entrada e a versão do ACES."
  },
  {
    "sourceSlug": "tone-mapping",
    "targetSlug": "filmic-tone-curve",
    "relationType": "prerequisite",
    "description": "A curva fílmica é uma escolha de operador de tone mapping."
  },
  {
    "sourceSlug": "filmic-tone-curve",
    "targetSlug": "aces",
    "relationType": "alternative",
    "description": "O ACES traz uma transformação de exibição padronizada no lugar de uma curva ajustada à mão."
  },
  {
    "sourceSlug": "filmic-tone-curve",
    "targetSlug": "agx",
    "relationType": "alternative",
    "description": "O AgX também comprime HDR com curva em S e trata de outro modo as cores saturadas."
  },
  {
    "sourceSlug": "filmic-tone-curve",
    "targetSlug": "color-lut",
    "relationType": "used_with",
    "description": "A curva e a gradação podem ser assadas em uma LUT lida no passe final."
  },
  {
    "sourceSlug": "auto-exposure",
    "targetSlug": "filmic-tone-curve",
    "relationType": "used_with",
    "description": "A exposição automática posiciona a cena na curva antes do mapeamento."
  },
  {
    "sourceSlug": "tone-mapping",
    "targetSlug": "agx",
    "relationType": "prerequisite",
    "description": "AgX é um caso de tone mapping; entender a compressão de HDR para LDR vem antes."
  },
  {
    "sourceSlug": "hdr-rendering",
    "targetSlug": "agx",
    "relationType": "used_with",
    "description": "O buffer HDR linear é a entrada do AgX no passe final."
  },
  {
    "sourceSlug": "agx",
    "targetSlug": "color-grading",
    "relationType": "used_with",
    "description": "Um grade ou look depois da curva devolve contraste e saturação ao AgX."
  },
  {
    "sourceSlug": "color-grading",
    "targetSlug": "color-lut",
    "relationType": "prerequisite",
    "description": "O grade define os ajustes de cor que a LUT grava e reproduz."
  },
  {
    "sourceSlug": "color-grading",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "O grade fica antes ou depois do tone mapping, e a posição muda a faixa de valores que os controles recebem."
  },
  {
    "sourceSlug": "white-balance",
    "targetSlug": "color-grading",
    "relationType": "prerequisite",
    "description": "Neutralize o balanço de branco antes de criar o look, para o mesmo grade servir a vários planos."
  },
  {
    "sourceSlug": "color-lut",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "Uma LUT display-referred entra depois do tone mapping, que leva o HDR à faixa da tabela."
  },
  {
    "sourceSlug": "color-lut",
    "targetSlug": "agx",
    "relationType": "related",
    "description": "AgX pode ser distribuído e aplicado como LUT 3D com uma codificação log na entrada."
  },
  {
    "sourceSlug": "auto-exposure",
    "targetSlug": "aces",
    "relationType": "used_with",
    "description": "A exposição escala a cor antes de ela entrar na transformação ACES."
  },
  {
    "sourceSlug": "auto-exposure",
    "targetSlug": "ev100-exposure",
    "relationType": "related",
    "description": "EV100 dá unidades fotográficas para a luminância medida e para os limites de exposição."
  },
  {
    "sourceSlug": "auto-exposure",
    "targetSlug": "local-exposure",
    "relationType": "complementary",
    "description": "A exposição automática define o nível global e a local corrige regiões que ainda estouram ou escurecem."
  },
  {
    "sourceSlug": "auto-exposure",
    "targetSlug": "bloom",
    "relationType": "used_with",
    "description": "Aplicar a mesma exposição antes do limiar do bloom mantém o halo coerente durante a adaptação."
  },
  {
    "sourceSlug": "photometric-units",
    "targetSlug": "ev100-exposure",
    "relationType": "prerequisite",
    "description": "Lux e cd/m² dão escala às luzes; o EV100 converte essa escala em brilho de tela."
  },
  {
    "sourceSlug": "ev100-exposure",
    "targetSlug": "physical-camera",
    "relationType": "prerequisite",
    "description": "O EV100 é o número que resume abertura, obturador e ISO da câmera."
  },
  {
    "sourceSlug": "ev100-exposure",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "A exposição escala a cor HDR antes de o tone mapping comprimir a faixa."
  },
  {
    "sourceSlug": "tone-mapping",
    "targetSlug": "local-exposure",
    "relationType": "prerequisite",
    "description": "A local exposure estende o tone mapping: entender a curva global mostra o que a compressão por região acrescenta."
  },
  {
    "sourceSlug": "hdr-rendering",
    "targetSlug": "local-exposure",
    "relationType": "prerequisite",
    "description": "O passe precisa de cor linear em HDR para separar e comprimir a faixa dinâmica."
  },
  {
    "sourceSlug": "local-exposure",
    "targetSlug": "filmic-tone-curve",
    "relationType": "used_with",
    "description": "A local reduz a faixa da cena antes de a curva fílmica mapear para a tela."
  },
  {
    "sourceSlug": "hdr-rendering",
    "targetSlug": "lens-flare",
    "relationType": "prerequisite",
    "description": "O buffer HDR separa fontes intensas de superfícies brancas, o que o limiar do flare precisa."
  },
  {
    "sourceSlug": "lens-flare",
    "targetSlug": "bloom",
    "relationType": "used_with",
    "description": "Os dois partem das áreas brilhantes e podem compartilhar a cadeia de downsample."
  },
  {
    "sourceSlug": "lens-flare",
    "targetSlug": "anamorphic-flare",
    "relationType": "related",
    "description": "O anamórfico é a variante que estica o flare em uma faixa horizontal."
  },
  {
    "sourceSlug": "lens-flare",
    "targetSlug": "chromatic-aberration",
    "relationType": "used_with",
    "description": "Separar levemente os canais nos ghosts imita a dispersão da lente."
  },
  {
    "sourceSlug": "hdr-rendering",
    "targetSlug": "anamorphic-flare",
    "relationType": "prerequisite",
    "description": "O limiar do risco precisa de valores acima de 1 preservados no buffer HDR."
  },
  {
    "sourceSlug": "bloom",
    "targetSlug": "anamorphic-flare",
    "relationType": "prerequisite",
    "description": "O risco reaproveita a cadeia do bloom (limiar, redução e ampliação), restrita ao eixo horizontal."
  },
  {
    "sourceSlug": "anamorphic-flare",
    "targetSlug": "bokeh",
    "relationType": "used_with",
    "description": "Para um visual anamórfico, o risco costuma vir junto de bokeh oval na vertical."
  },
  {
    "sourceSlug": "focal-length-sensor-size",
    "targetSlug": "depth-of-field",
    "relationType": "prerequisite",
    "description": "Focal e tamanho do sensor entram no cálculo do CoC e na conversão para pixels."
  },
  {
    "sourceSlug": "depth-of-field",
    "targetSlug": "bokeh",
    "relationType": "prerequisite",
    "description": "O depth of field define o círculo de confusão de cada pixel; o bokeh define a forma desse disco."
  },
  {
    "sourceSlug": "depth-of-field",
    "targetSlug": "physical-camera",
    "relationType": "used_with",
    "description": "A câmera física fornece abertura, focal e distância de foco ao passe de DoF."
  },
  {
    "sourceSlug": "depth-of-field",
    "targetSlug": "motion-blur",
    "relationType": "complementary",
    "description": "Os dois borram a imagem como uma câmera real e precisam de ordem definida na cadeia de pós-processo."
  },
  {
    "sourceSlug": "bokeh",
    "targetSlug": "hdr-rendering",
    "relationType": "used_with",
    "description": "Os discos só continuam brilhantes se o desfoque operar em cor HDR linear."
  },
  {
    "sourceSlug": "bokeh",
    "targetSlug": "physical-camera",
    "relationType": "used_with",
    "description": "Focal, número f e lâminas da câmera física fornecem o tamanho e a forma do bokeh."
  },
  {
    "sourceSlug": "bokeh",
    "targetSlug": "vignette",
    "relationType": "related",
    "description": "A vinhetagem óptica, além de escurecer os cantos, corta os discos em formato de olho de gato."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "motion-blur",
    "relationType": "prerequisite",
    "description": "A profundidade permite reconstruir a posição de cada pixel para calcular a velocidade causada pela câmera."
  },
  {
    "sourceSlug": "motion-blur",
    "targetSlug": "per-object-motion-blur",
    "relationType": "complementary",
    "description": "O blur de câmera cobre o cenário parado; o por objeto acrescenta o movimento próprio de cada malha."
  },
  {
    "sourceSlug": "motion-blur",
    "targetSlug": "physical-camera",
    "relationType": "related",
    "description": "O ângulo do obturador e o fps definem o tempo de exposição que a câmera física usa."
  },
  {
    "sourceSlug": "motion-vectors",
    "targetSlug": "per-object-motion-blur",
    "relationType": "prerequisite",
    "description": "O filtro lê a velocidade de cada pixel do buffer de motion vectors."
  },
  {
    "sourceSlug": "per-object-motion-blur",
    "targetSlug": "taa",
    "relationType": "used_with",
    "description": "Os dois consomem o mesmo buffer de velocidade; o blur costuma rodar sobre a imagem já estabilizada."
  },
  {
    "sourceSlug": "per-object-motion-blur",
    "targetSlug": "depth-of-field",
    "relationType": "complementary",
    "description": "Os dois simulam efeitos de câmera, um no tempo e outro na abertura, e usam a profundidade para tratar bordas."
  },
  {
    "sourceSlug": "perlin-noise",
    "targetSlug": "camera-shake",
    "relationType": "prerequisite",
    "description": "O ruído de Perlin gera os offsets contínuos que evitam saltos entre quadros."
  },
  {
    "sourceSlug": "camera-shake",
    "targetSlug": "spring-damper-system",
    "relationType": "complementary",
    "description": "A mola trata o coice na direção do impacto e o ruído acrescenta a vibração ao redor."
  },
  {
    "sourceSlug": "camera-shake",
    "targetSlug": "hitstop",
    "relationType": "used_with",
    "description": "No golpe, a pausa curta e o tremor disparam juntos para dar peso ao contato."
  },
  {
    "sourceSlug": "camera-shake",
    "targetSlug": "motion-blur",
    "relationType": "related",
    "description": "O tremor rápido gera velocidade de tela e o motion blur pode borrar a imagem inteira."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "chromatic-aberration",
    "relationType": "prerequisite",
    "description": "A aberração cromática é um passe que lê a imagem da cena já renderizada."
  },
  {
    "sourceSlug": "refraction",
    "targetSlug": "chromatic-aberration",
    "relationType": "prerequisite",
    "description": "A refração com índice que varia por comprimento de onda explica a origem das franjas."
  },
  {
    "sourceSlug": "chromatic-aberration",
    "targetSlug": "lens-distortion",
    "relationType": "used_with",
    "description": "Ambas remapeiam UVs a partir do centro e podem dividir o mesmo passe, com uma escala por canal."
  },
  {
    "sourceSlug": "chromatic-aberration",
    "targetSlug": "vignette",
    "relationType": "used_with",
    "description": "As duas crescem em direção às bordas e juntas imitam as falhas de uma lente."
  },
  {
    "sourceSlug": "chromatic-aberration",
    "targetSlug": "sharpening",
    "relationType": "related",
    "description": "A nitidez aplicada depois realça as bordas coloridas, por isso a ordem dos passes importa."
  },
  {
    "sourceSlug": "vignette",
    "targetSlug": "physical-camera",
    "relationType": "used_with",
    "description": "A câmera física fornece distância focal e sensor, que definem a queda cos⁴."
  },
  {
    "sourceSlug": "vignette",
    "targetSlug": "lens-distortion",
    "relationType": "complementary",
    "description": "Os dois simulam ou corrigem defeitos radiais da lente e costumam ser calibrados juntos."
  },
  {
    "sourceSlug": "vignette",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "A vinheta física entra no HDR linear antes do tone mapping, que comprime o resultado."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "vignette",
    "relationType": "prerequisite",
    "description": "A vinheta é um passe de tela cheia, então depende de entender a cadeia de pós-processamento."
  },
  {
    "sourceSlug": "tone-mapping",
    "targetSlug": "film-grain",
    "relationType": "used_with",
    "description": "O grão costuma entrar depois do tone mapping, para que sua força não mude com a exposição."
  },
  {
    "sourceSlug": "film-grain",
    "targetSlug": "color-grading",
    "relationType": "used_with",
    "description": "Os dois definem o visual de filme; o grão entra depois da cor para não ser alterado por ela."
  },
  {
    "sourceSlug": "film-grain",
    "targetSlug": "taa",
    "relationType": "related",
    "description": "O grão deve ser somado depois do TAA, senão o acúmulo temporal o borra."
  },
  {
    "sourceSlug": "film-grain",
    "targetSlug": "blue-noise-sampling",
    "relationType": "complementary",
    "description": "Blue noise distribui o ruído sem aglomerados e serve de fonte para grão fino ou dithering."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "lens-distortion",
    "relationType": "prerequisite",
    "description": "A distorção é um passe de tela cheia que relê a imagem da cena em UVs deslocados."
  },
  {
    "sourceSlug": "lens-distortion",
    "targetSlug": "focal-length-sensor-size",
    "relationType": "related",
    "description": "A distância focal define o campo de visão e a normalização das coordenadas; grandes angulares tendem a mostrar mais barril."
  },
  {
    "sourceSlug": "lens-distortion",
    "targetSlug": "physical-camera",
    "relationType": "complementary",
    "description": "A câmera física modela exposição e enquadramento; a distorção acrescenta a curvatura que a projeção pinhole não tem."
  },
  {
    "sourceSlug": "taa",
    "targetSlug": "sharpening",
    "relationType": "used_with",
    "description": "A nitidez costuma vir depois do TAA para compensar a suavização do acúmulo temporal."
  },
  {
    "sourceSlug": "sharpening",
    "targetSlug": "fsr",
    "relationType": "used_with",
    "description": "O FSR 1 termina com o RCAS, uma passada de nitidez derivada do CAS."
  },
  {
    "sourceSlug": "tone-mapping",
    "targetSlug": "sharpening",
    "relationType": "prerequisite",
    "description": "O CAS precisa de entrada entre 0 e 1, por isso vem depois do tone mapping."
  },
  {
    "sourceSlug": "sharpening",
    "targetSlug": "film-grain",
    "relationType": "related",
    "description": "O grão deve ser aplicado depois da nitidez para não ser amplificado."
  },
  {
    "sourceSlug": "physical-camera",
    "targetSlug": "auto-exposure",
    "relationType": "alternative",
    "description": "A exposição automática mede a cena e escolhe o EV no lugar dos ajustes manuais."
  },
  {
    "sourceSlug": "hdr-rendering",
    "targetSlug": "physical-camera",
    "relationType": "prerequisite",
    "description": "A exposição opera sobre valores HDR lineares antes do tone mapping."
  },
  {
    "sourceSlug": "focal-length-sensor-size",
    "targetSlug": "cine-camera",
    "relationType": "prerequisite",
    "description": "A relação entre focal e tamanho do sensor define o FOV que a cine camera calcula."
  },
  {
    "sourceSlug": "cine-camera",
    "targetSlug": "physical-camera",
    "relationType": "related",
    "description": "A physical camera trata também de abertura, ISO e exposição. A cine camera acrescenta formato de quadro, squeeze e ângulo de obturador."
  },
  {
    "sourceSlug": "cine-camera",
    "targetSlug": "motion-blur",
    "relationType": "used_with",
    "description": "O ângulo de obturador dividido por 360 escala o comprimento do blur."
  },
  {
    "sourceSlug": "cine-camera",
    "targetSlug": "anamorphic-flare",
    "relationType": "used_with",
    "description": "O flare horizontal completa o visual anamórfico que o squeeze no FOV não produz sozinho."
  },
  {
    "sourceSlug": "cine-camera",
    "targetSlug": "depth-of-field",
    "relationType": "used_with",
    "description": "A focal e o gate da cine camera alimentam o cálculo do círculo de confusão, junto com abertura e foco."
  },
  {
    "sourceSlug": "focal-length-sensor-size",
    "targetSlug": "physical-camera",
    "relationType": "prerequisite",
    "description": "A câmera física usa focal e sensor para derivar o campo de visão antes de tratar exposição."
  },
  {
    "sourceSlug": "color-temperature",
    "targetSlug": "white-balance",
    "relationType": "prerequisite",
    "description": "A escala Kelvin descreve a cor da luz que o white balance precisa neutralizar."
  },
  {
    "sourceSlug": "white-balance",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "A matriz de adaptação é aplicada na cor linear HDR antes da curva de tone mapping."
  },
  {
    "sourceSlug": "white-balance",
    "targetSlug": "auto-exposure",
    "relationType": "complementary",
    "description": "A exposição automática acerta o nível de brilho e o white balance acerta a dominante de cor."
  }
];
