import type { SeedConcept } from "./types";

export const CONCEPTS_PART_10: SeedConcept[] = [
  {
    "slug": "hdr-rendering",
    "name": "HDR Rendering",
    "ptName": "Renderização em alto alcance dinâmico",
    "acronym": "HDR",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Calcula a imagem em valores lineares que podem passar de 1, guarda em buffer float e só no fim aplica exposição e tone mapping para a tela.",
    "technicalExplanation": "O buffer de cena é scene-referred: cada pixel guarda uma quantidade linear proporcional à luz, sem teto em 1. Um alvo de 8 bits corta tudo acima de 1 e perde a diferença entre uma parede branca e o sol. Não são necessários 32 bits por canal. Em tempo real o comum é RGBA16F (8 bytes por pixel, máximo 65504) ou R11G11B10F (4 bytes, sem alfa e sem negativos, máximo 65024 em R e G e 64512 em B). Em 1920×1080 isso dá cerca de 16,6 MB ou 8,3 MB, contra 33,2 MB em RGBA32F. A saída segue a ordem: cor linear × exposição, tone mapping, codificação de transferência (sRGB em tela SDR). HDR de renderização é independente de monitor HDR.",
    "howItWorks": "1. Carregue texturas de cor como sRGB para que cheguem lineares ao shader. 2. Renderize a cena em um alvo RGBA16F ou R11G11B10F. 3. Rode no buffer linear os efeitos que dependem de energia, como bloom. 4. Multiplique pela exposição. 5. Aplique a curva de tone mapping. 6. Codifique para a tela. Exemplo com exposição 0,25 e Reinhard x/(1+x): luminância 4 vira 1 e depois 0,5; luminância 16 vira 4 e depois 0,8. Em um alvo de 8 bits as duas teriam sido cortadas em 1 e sairiam iguais.",
    "problemsSolved": [
      "Por que o céu e as lâmpadas viram manchas brancas sem detalhe na minha cena?",
      "Como escurecer a exposição e recuperar o que estava estourado?",
      "Por que o bloom pega paredes brancas junto com as fontes de luz?"
    ],
    "whenToUse": [
      "Cenas com sol, emissivos ou interiores e exteriores no mesmo quadro",
      "Pipelines com bloom, exposição automática, motion blur ou profundidade de campo",
      "Iluminação PBR com intensidades em unidades físicas"
    ],
    "whenNotToUse": [
      "Interface, arte 2D chapada ou estilo unlit em que nenhum valor passa de 1",
      "GPUs muito limitadas onde o passe extra e o buffer maior estouram o orçamento"
    ],
    "advantages": [
      "Preserva a diferença de intensidade entre destaques",
      "Permite mudar exposição e curva sem recalcular a iluminação",
      "Bloom e desfoques trabalham sobre a energia real das fontes"
    ],
    "limitations": [
      "RGBA16F dobra a memória e a banda em relação a RGBA8",
      "Acima de 65504 o half float estoura; unidades físicas como lux do sol exigem pré-exposição",
      "R11G11B10F não tem alfa nem sinal e o canal azul tem menos precisão, o que pode gerar banding com desvio de tom",
      "Um único pixel Inf ou NaN se espalha em quadrados ou manchas no bloom"
    ],
    "applications": [
      "Jogos 3D com iluminação PBR",
      "Visualização de arquitetura com janelas e luz solar",
      "Configuradores de produto com reflexos fortes",
      "Produção virtual e composição de CGI"
    ],
    "technologies": [
      "WebGL 2",
      "WebGPU",
      "OpenGL",
      "Vulkan"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++ / Android / Web",
        "url": "https://google.github.io/filament/main/filament.html"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Luminâncias lineares da cena (relativas a branco = 1)\nconst scene = [0.05, 1, 4, 16];\nconst exposure = 0.25;\n\nconst srgb = (x) =>\n  x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055;\nconst reinhard = (x) => x / (1 + x);\nconst to8bit = (x) => Math.round(Math.min(Math.max(x, 0), 1) * 255);\n\n// Alvo de 8 bits: corta em 1 antes da exposição\nconst ldr = scene.map((v) => Math.min(v, 1) * exposure);\n// Alvo float: guarda o valor, expõe e só então comprime\nconst hdr = scene.map((v) => reinhard(v * exposure));\n\nconst ldrOut = ldr.map((v) => to8bit(srgb(v)));\nconst hdrOut = hdr.map((v) => to8bit(srgb(v)));\n\nconsole.assert(ldrOut[1] === ldrOut[3], \"LDR perde o destaque\");\nconsole.assert(hdrOut[1] < hdrOut[2] && hdrOut[2] < hdrOut[3]);\nconsole.assert(Math.abs(hdr[2] - 0.5) < 1e-9);\nconsole.assert(Math.abs(hdr[3] - 0.8) < 1e-9);\n\nconsole.log({ ldrOut, hdrOut });",
    "codeLanguage": "javascript",
    "visualDemoKey": "tone-mapping",
    "aiBasicPrompt": "Converta meu renderizador para HDR: desenhe a cena em um alvo RGBA16F linear e adicione um passe final com exposição, tone mapping e codificação sRGB. Verifique que um emissivo 16 e uma parede 1 saem com valores diferentes na tela.",
    "aiAdvancedPrompt": "Implemente um pipeline HDR scene-referred. Entradas: cena, exposição em stops (EV) e formato (RGBA16F ou R11G11B10F, com checagem de suporte a renderizar nele). Saídas: buffer linear e imagem final sRGB. Ordem: iluminação linear, bloom, exposição 2^EV, tone mapping, sRGB uma única vez. Aplique pré-exposição se as luzes usarem unidades físicas. Descarte NaN e Inf antes do bloom. Critérios: um pixel de valor 16 é lido como maior que 1 no buffer de cena; reduzir 2 stops aumenta na tela a diferença entre 4 e 16; a interface é desenhada depois do tone mapping e mantém suas cores.",
    "aiKeywords": [
      "high dynamic range",
      "scene-referred",
      "linear color space",
      "RGBA16F",
      "R11G11B10F",
      "tone mapping",
      "exposure",
      "floating-point framebuffer"
    ],
    "aiCaveats": [
      "No WebGL 2, renderizar em R11F_G11F_B10F ou RGBA32F exige a extensão EXT_color_buffer_float; para RGBA16F basta ela ou EXT_color_buffer_half_float",
      "Sem decodificar texturas sRGB para linear, a conta de luz sai errada mesmo em buffer float",
      "Aplicar sRGB ou tone mapping duas vezes lava a imagem",
      "R11G11B10F zera valores negativos e não guarda alfa; não o use em passes que dependem disso"
    ],
    "tags": [
      "hdr",
      "renderização",
      "iluminação",
      "pós-processamento",
      "cor",
      "pipeline"
    ],
    "references": [
      {
        "title": "LearnOpenGL: HDR",
        "url": "https://learnopengl.com/Advanced-Lighting/HDR",
        "kind": "article",
        "sourceName": "LearnOpenGL",
        "verified": true
      },
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/main/filament.html",
        "kind": "docs",
        "sourceName": "Google",
        "verified": true
      },
      {
        "title": "Small float formats: R11G11B10F precision",
        "url": "https://bartwronski.com/2017/04/02/small-float-formats-r11g11b10f-precision/",
        "kind": "article",
        "sourceName": "Bart Wronski",
        "verified": true
      }
    ]
  },
  {
    "slug": "aces",
    "name": "Academy Color Encoding System",
    "ptName": "Sistema de Codificação de Cores da Academia",
    "acronym": "ACES",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnologia",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Padrão da Academia para gerenciar cor: converte câmeras e CG para espaços comuns lineares e gera a imagem de cada tela por uma transformação de saída.",
    "technicalExplanation": "ACES separa a cena da tela. Os valores são scene-referred: proporcionais à luz da cena e podem passar de 1. O intercâmbio usa ACES2065-1, linear com primárias AP0. Render e composição usam ACEScg, linear com primárias AP1, e a gradação costuma usar ACEScct, logarítmico em AP1. A Input Transform (antigo IDT) leva o sinal da câmera para ACES2065-1. A Output Transform leva ACES para uma tela específica: renderização (tom e gamut) e depois codificação da tela. No ACES 1 isso era RRT + ODT, com tone mapping nos canais RGB em AP1. O ACES 2 aplica a escala de tom só na luminosidade J de um modelo de aparência de cor (JMh) e comprime croma e gamut em etapas separadas.",
    "howItWorks": "1. Cada fonte entra pela sua Input Transform; texturas sRGB são linearizadas e convertidas para AP1. 2. Luz e composição acontecem em ACEScg linear. 3. A gradação opera sobre os dados da cena, antes da saída. 4. A Output Transform do monitor, projetor ou HDR gera o sinal final. Exemplo: passar de AP0 para AP1 é uma matriz 3x3. O pixel AP0 (0,5; 0,2; 0,1) vira cerca de (0,657; 0,187; 0,103) em ACEScg. O cinza (0,18; 0,18; 0,18) não muda, porque cada linha da matriz soma 1 e os dois espaços têm o mesmo branco.",
    "problemsSolved": [
      "Como fazer renders 3D e filmagens de câmeras diferentes combinarem na mesma composição?",
      "Como entregar o mesmo filme para SDR e HDR sem refazer a gradação do zero?"
    ],
    "whenToUse": [
      "Produções que misturam várias câmeras, CG e VFX entre estúdios diferentes",
      "Entrega para várias telas, como SDR, cinema e HDR",
      "Arquivamento de um master independente da tela"
    ],
    "whenNotToUse": [
      "Interfaces e cores de marca que precisam sair na tela com o valor sRGB exato",
      "Projetos web simples com uma só fonte e saída sRGB, em que um tone mapping único basta"
    ],
    "advantages": [
      "Um espaço de trabalho comum para fontes diferentes",
      "Gamut de trabalho amplo, que guarda cores saturadas fora do sRGB",
      "Trocar de tela exige trocar a transformação de saída e manter a cena"
    ],
    "limitations": [
      "Textura ou cor sRGB usada como se fosse ACEScg sai com saturação e matiz errados",
      "A Output Transform muda contraste e saturação: um hex sRGB de entrada não reaparece igual na tela",
      "ACES 1 e ACES 2 geram imagens diferentes; projeto e LUTs precisam fixar a versão",
      "Curvas ACES de uma linha usadas em tempo real são aproximações e não reproduzem a Output Transform completa"
    ],
    "applications": [
      "Pipelines de cinema e séries",
      "Render e composição de VFX",
      "Gradação de cor com entregas SDR e HDR",
      "Arquivamento de masters"
    ],
    "technologies": [
      "OpenColorIO",
      "ACEScg",
      "ACEScct",
      "OpenEXR"
    ],
    "libraries": [
      {
        "name": "OpenColorIO",
        "ecosystem": "C++/Python",
        "url": "https://opencolorio.readthedocs.io/en/main/configurations/aces_cg.html"
      }
    ],
    "languages": [
      "C++",
      "Python",
      "GLSL"
    ],
    "codeExample": "// ACES2065-1 (AP0, linear) para ACEScg (AP1, linear)\nconst AP0_TO_AP1 = [\n  [ 1.4514393161, -0.2365107469, -0.2149285693],\n  [-0.0765537734,  1.1762296998, -0.0996759264],\n  [ 0.0083161484, -0.0060324498,  0.9977163014],\n];\n\nfunction toACEScg(rgb) {\n  return AP0_TO_AP1.map((row) =>\n    row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2]);\n}\n\nconst gray = toACEScg([0.18, 0.18, 0.18]);\nconsole.assert(gray.every((v) => Math.abs(v - 0.18) < 1e-6));\n\nconst px = toACEScg([0.5, 0.2, 0.1]);\nconsole.assert(Math.abs(px[0] - 0.657) < 0.001);\nconsole.assert(Math.abs(px[1] - 0.187) < 0.001);\nconsole.assert(Math.abs(px[2] - 0.103) < 0.001);\nconsole.log(px.map((v) => v.toFixed(3)));",
    "codeLanguage": "javascript",
    "visualDemoKey": "tone-mapping",
    "aiBasicPrompt": "Configure meu projeto de render para ACES: texturas de cor convertidas de sRGB para ACEScg, iluminação em ACEScg linear e Output Transform sRGB no final. Entregue a lista de espaços de cor por entrada e confirme que texturas de dados não são convertidas.",
    "aiAdvancedPrompt": "Monte um pipeline ACES com OpenColorIO usando uma config ACES oficial. Entradas: tipo e espaço de cor de cada textura, filmagem e render, e as telas de destino. Saídas: tabela de conversão por entrada, ACEScg como espaço de trabalho, um display e view por tela e a versão do ACES fixada. Não converta normal, roughness nem máscaras. Verifique: cinza 0,18 em ACES2065-1 continua 0,18 em ACEScg, e a Output Transform é aplicada uma única vez, sem outro tone mapping ou gamma depois.",
    "aiKeywords": [
      "ACES",
      "ACEScg",
      "RRT",
      "ODT",
      "ACES2065-1",
      "ACEScct",
      "Output Transform",
      "OpenColorIO"
    ],
    "aiCaveats": [
      "Confirme as primárias: AP0 é para intercâmbio e AP1 é para render e gradação; trocar as duas altera a cor",
      "Não aplique gamma sRGB ou tone mapping depois da Output Transform, que já codifica para a tela",
      "RRT e ODT são nomes do ACES 1; em configs ACES 2 procure Output Transform, display e view",
      "Guarde os buffers intermediários em ponto flutuante; 8 bits corta valores acima de 1"
    ],
    "tags": [
      "cor",
      "renderização",
      "hdr",
      "cinematografia",
      "pipeline",
      "pós-processamento"
    ],
    "references": [
      {
        "title": "ACES Documentation: System Overview",
        "url": "https://docs.acescentral.com/background/overview/",
        "kind": "docs",
        "sourceName": "ACESCentral",
        "verified": true
      },
      {
        "title": "ACES Documentation: Output Transforms",
        "url": "https://docs.acescentral.com/system-components/output-transforms/",
        "kind": "docs",
        "sourceName": "ACESCentral",
        "verified": true
      },
      {
        "title": "ACES Documentation: ACEScg Specification",
        "url": "https://docs.acescentral.com/encodings/acescg/",
        "kind": "docs",
        "sourceName": "ACESCentral",
        "verified": true
      }
    ]
  },
  {
    "slug": "filmic-tone-curve",
    "name": "Filmic Tone Curve",
    "ptName": "Curva tonal fílmica",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Curva em S com toe, trecho quase linear e shoulder que leva a cor HDR à faixa de saída, imitando a resposta do filme: sombras densas e altas luzes que comprimem aos poucos.",
    "technicalExplanation": "A curva recebe cor linear já exposta e trata três regiões. O toe, perto do preto, tem inclinação menor que a do meio e adensa as sombras. O trecho quase linear define o contraste dos tons médios. O shoulder reduz a inclinação perto do branco para comprimir as altas luzes. Na versão de Hable usada em Uncharted 2, f(x) = (x(Ax+CB)+DE) / (x(Ax+B)+DF) - E/F, e a saída é f(x)/f(W), com W o ponto branco. A controla o shoulder, B e C o trecho linear, D, E e F o toe. A curva deve ser crescente, levar 0 a 0 e W a 1. Depois dela vem a codificação sRGB, salvo se a curva já embutir a gama.",
    "howItWorks": "1. Multiplique a cor linear pela exposição. 2. Escolha os pontos de junção e o branco: toe até (0,2; 0,1), reta até (0,6; 0,7), W = 1,2. 3. A reta tem inclinação m = 1,5. 4. O toe é uma potência y0·(x/x0)^n com n = m·x0/y0 = 3, então x = 0,1 sai 0,0125. 5. O shoulder é a potência espelhada a partir de (W, 1), com expoente 3, então x = 0,9 sai 0,9625. 6. Aplique a curva em R, G e B e codifique para a tela.",
    "problemsSolved": [
      "Como evitar que céu e lâmpadas virem manchas brancas chapadas no meu render?",
      "Como dar pretos densos e contraste de cinema sem cortar o detalhe das sombras?",
      "Como ajustar as sombras sem mexer nas altas luzes?"
    ],
    "whenToUse": [
      "Render HDR em tela SDR com direção de arte que pede controle separado de sombras e altas luzes.",
      "Jogo ou visualização em que o contraste padrão do operador pronto não serve.",
      "Curva assada em uma LUT junto com a gradação de cor."
    ],
    "whenNotToUse": [
      "Visualização de dados ou de cores de produto que precisam sair iguais à entrada.",
      "Pipeline que já entrega a imagem por ACES ou AgX, pois uma segunda curva comprime duas vezes.",
      "Imagem que já está em SDR e codificada em gama."
    ],
    "advantages": [
      "Toe e shoulder podem ser ajustados sem redesenhar a curva inteira.",
      "Custo baixo: poucas operações por canal, ou uma leitura de LUT.",
      "A versão em trechos de potência tem inversa analítica por trecho."
    ],
    "limitations": [
      "Aplicada por canal, muda o matiz e a saturação de cores intensas.",
      "Os parâmetros racionais de Hable são acoplados: mexer em um altera mais de uma região.",
      "Tudo acima de W é cortado, e a exposição errada joga a cena inteira no toe ou no shoulder."
    ],
    "applications": [
      "Pós-processamento de jogos.",
      "Visualização arquitetônica em tempo real.",
      "Cinemáticas e modo foto.",
      "Geração de LUTs de exibição."
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "libraries": [
      {
        "name": "Unity Core RP (HableCurve)",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.core@17.0/api/UnityEngine.Rendering.HableCurve.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Curva em três trechos: toe, reta e shoulder (sem overshoot).\nconst x0 = 0.2, y0 = 0.1; // fim do toe\nconst x1 = 0.6, y1 = 0.7; // início do shoulder\nconst W = 1.2;            // ponto branco\nconst m = (y1 - y0) / (x1 - x0);    // inclinação da reta\nconst toeExp = (m * x0) / y0;       // iguala a inclinação em x0\nconst shExp = (m * (W - x1)) / (1 - y1); // e em x1\n\nfunction filmic(x) {\n  if (x <= 0) return 0;\n  if (x < x0) return y0 * Math.pow(x / x0, toeExp);\n  if (x <= x1) return y0 + m * (x - x0);\n  if (x >= W) return 1;\n  return 1 - (1 - y1) * Math.pow((W - x) / (W - x1), shExp);\n}\n\nconsole.assert(Math.abs(filmic(0.1) - 0.0125) < 1e-9, \"toe\");\nconsole.assert(Math.abs(filmic(0.4) - 0.4) < 1e-9, \"reta\");\nconsole.assert(Math.abs(filmic(0.9) - 0.9625) < 1e-9, \"shoulder\");\nconsole.log([0.1, 0.4, 0.9, 1.2].map((x) => filmic(x).toFixed(4)));",
    "codeLanguage": "javascript",
    "visualDemoKey": "tone-mapping",
    "aiBasicPrompt": "Implemente a curva fílmica de Hable em um shader: entrada em cor HDR linear e exposição, saída linear em 0 a 1 com f(x)/f(W) e W = 11,2. Verifique que preto sai 0 e que W sai 1.",
    "aiAdvancedPrompt": "Crie um passe de tone mapping com curva fílmica em três trechos (toe, reta, shoulder). Entradas: textura HDR linear, exposição em EV, x0, y0, x1, y1 e W. Saída: cor SDR. Calcule os expoentes das potências para que valor e inclinação coincidam nas junções, aplique por canal e faça a codificação sRGB uma única vez no fim. Gere uma LUT 1D opcional com amostragem mais densa perto do preto. Aceite se a curva for monotônica em 1024 amostras, f(0) = 0, f(W) = 1 e a diferença de inclinação nas junções for menor que 0,01.",
    "aiKeywords": [
      "toe and shoulder",
      "S-curve",
      "Hable",
      "filmic tonemapping",
      "Uncharted 2",
      "white point",
      "highlight roll-off"
    ],
    "aiCaveats": [
      "A curva espera cor linear; aplicada depois da gama sRGB, esmaga as sombras.",
      "A curva de Hable com A a F sai linear e pede codificação sRGB; a de Hejl e Burgess-Dawson já embute a gama. Não troque uma pela outra sem rever esse passo.",
      "Sem limitar a entrada em W, a potência do shoulder recebe base negativa e pode gerar NaN no shader."
    ],
    "tags": [
      "pós-processamento",
      "hdr",
      "cor",
      "shaders",
      "renderização",
      "cinematografia"
    ],
    "references": [
      {
        "title": "Filmic Tonemapping with Piecewise Power Curves",
        "url": "https://filmicworlds.com/blog/filmic-tonemapping-with-piecewise-power-curves/",
        "kind": "article",
        "sourceName": "Filmic Worlds (John Hable)",
        "verified": true
      },
      {
        "title": "A Closer Look At Tone Mapping",
        "url": "https://therealmjp.github.io/posts/a-closer-look-at-tone-mapping",
        "kind": "article",
        "sourceName": "The Danger Zone (MJP)",
        "verified": true
      },
      {
        "title": "Class HableCurve",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.core@17.0/api/UnityEngine.Rendering.HableCurve.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "agx",
    "name": "AgX Tone Mapping",
    "ptName": "Mapeamento de tons AgX",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Transformação de exibição que comprime HDR com curva sigmoide em escala log e leva cores muito expostas em direção ao branco.",
    "technicalExplanation": "AgX, criado por Troy Sobotka, converte cor linear de cena em cor de tela em três ideias. Uma matriz de entrada (inset) aproxima os primários do cinza. Cada canal passa por log2 numa janela fixa e depois por uma curva sigmoide. Uma matriz de saída (outset) devolve parte da saturação. Na versão do three.js, x = clamp((log2(v) + 12.47393) / 16.5, 0, 1), o que cobre 16.5 stops, de -10 a +6.5 em torno do cinza 0.18. Como o inset dá aos três canais algum valor mesmo numa cor pura, todos sobem na curva com a exposição e a cor converge para o branco. O custo é fixo por pixel: poucas matrizes, um log2, um polinômio e uma potência.",
    "howItWorks": "1) Aplique a exposição e converta para Rec.2020 linear. 2) Multiplique pela matriz inset. 3) Aplique log2 e normalize para 0..1. 4) Aplique a sigmoide (no three.js, um polinômio de grau 6). 5) Opcionalmente aplique um look (slope, power, saturação). 6) Aplique a matriz outset, eleve a 2.2 e volte para sRGB linear. Exemplo: o cinza 0.18 vira x ≈ 0.606 e sai da curva em ≈ 0.497. Em Rec.2020, antes da volta para sRGB, um vermelho puro (1, 0, 0) sai perto de (0.62, 0.14, 0.10). Com 64 vezes mais luz, sai perto de (1.00, 0.94, 0.92).",
    "problemsSolved": [
      "Como evitar que luzes coloridas muito fortes virem manchas chapadas de cor saturada?",
      "Como mostrar numa tela comum uma cena com sol, fogo e sombras sem estourar os realces?",
      "Como fazer o render do navegador ficar parecido com o view transform do Blender?"
    ],
    "whenToUse": [
      "Cenas HDR com emissivos coloridos, neon, fogo ou céu muito intenso.",
      "Pipelines que precisam de aparência próxima ao Blender 4.0 ou superior.",
      "Render fotorrealista em que realces devem perder saturação aos poucos."
    ],
    "whenNotToUse": [
      "Interface, texto ou cores de marca que precisam sair com o valor exato.",
      "Saída HDR em monitor compatível usando a versão do three.js, que só produz LDR.",
      "Arte estilizada que depende de primários saturados mesmo sob luz forte."
    ],
    "advantages": [
      "Realces caminham para o branco de forma gradual, sem cortes bruscos de cor.",
      "Custo constante por pixel, adequado a um passe final em GPU.",
      "É o view transform padrão do Blender desde a versão 4.0, o que facilita alinhar DCC e engine."
    ],
    "limitations": [
      "A imagem sai com menos contraste e saturação que em curvas como ACES, e costuma pedir um look ou color grading.",
      "As versões em shader são aproximações: three.js e Blender não produzem pixels idênticos.",
      "Valores acima de 6.5 stops sobre o cinza médio são cortados na entrada da curva.",
      "A versão do three.js resolve cores fora do gamut sRGB com um clamp simples."
    ],
    "applications": [
      "Render final de jogos e visualizadores web 3D.",
      "Visualização de produtos com luzes de estúdio fortes.",
      "Cenas com fogo, explosões e letreiros luminosos.",
      "Pré-visualização de assets criados no Blender."
    ],
    "technologies": [
      "WebGL",
      "GLSL",
      "Blender",
      "OpenColorIO"
    ],
    "libraries": [
      {
        "name": "three.js",
        "ecosystem": "npm",
        "url": "https://github.com/mrdoob/three.js"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Matrizes e polinômio do AgXToneMapping do three.js (entrada e saída em Rec.2020 linear)\nconst inset = [[0.856627, 0.095121, 0.048252], [0.137319, 0.761242, 0.101439], [0.111898, 0.076799, 0.811302]];\nconst outset = [[1.127101, -0.110607, -0.016494], [-0.14133, 1.157824, -0.016494], [-0.14133, -0.110607, 1.251936]];\nconst mul = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);\nconst sigmoid = x => 15.5 * x ** 6 - 40.14 * x ** 5 + 31.96 * x ** 4\n  - 6.868 * x ** 3 + 0.4298 * x ** 2 + 0.1191 * x - 0.00232;\n// log2 em uma janela de 16,5 stops, normalizado para 0..1\nconst encode = v => Math.min(1, Math.max(0, (Math.log2(Math.max(v, 1e-10)) + 12.47393) / 16.5));\nfunction agx(rgb) {\n  const curved = mul(inset, rgb).map(v => sigmoid(encode(v)));\n  return mul(outset, curved).map(v => Math.min(1, Math.max(0, v) ** 2.2));\n}\nconst low = agx([1, 0, 0]);\nconst high = agx([64, 0, 0]);\nconsole.assert(high[1] > 0.9 && low[1] < 0.2, \"o vermelho deve ir para o branco\");\nconsole.log(low, high);",
    "codeLanguage": "javascript",
    "visualDemoKey": "tone-mapping",
    "aiBasicPrompt": "Ative o tone mapping AgX no passe final do meu renderizador. Entrada: cor HDR linear. Saída: cor LDR, com a conversão para sRGB feita uma única vez. Exponha a exposição como parâmetro. Verifique que um emissivo vermelho fica quase branco ao aumentar a exposição.",
    "aiAdvancedPrompt": "Implemente AgX como fragment shader final. Entrada: textura HDR em sRGB linear e um uniform de exposição. Ordem: exposição, conversão para Rec.2020 linear, matriz inset, log2 limitado a [-12.47393, 4.026069] e normalizado, sigmoide, matriz outset, pow 2.2, volta para sRGB linear, clamp e codificação sRGB. Use as matrizes do AgXToneMapping do three.js e respeite a ordem column-major do GLSL. Critérios: cinza 0.18 sai da sigmoide perto de 0.497; cinza de entrada sai neutro; vermelho (64, 0, 0) em Rec.2020 sai com G e B acima de 0.9.",
    "aiKeywords": [
      "AgX",
      "highlight desaturation",
      "tone mapping",
      "view transform",
      "sigmoid curve",
      "HDR to LDR",
      "inset matrix",
      "Rec.2020"
    ],
    "aiCaveats": [
      "Matrizes em GLSL são column-major. Copiar as linhas como colunas tinge os neutros.",
      "A entrada precisa ser linear. Textura ou buffer já em sRGB gera imagem lavada.",
      "Não aplique gamma duas vezes: o pow 2.2 do AgX devolve valores lineares antes da codificação sRGB da saída.",
      "Não empilhe AgX com outro tone mapper no mesmo pipeline."
    ],
    "tags": [
      "renderização",
      "hdr",
      "pós-processamento",
      "cor",
      "shaders",
      "iluminação"
    ],
    "references": [
      {
        "title": "three.js tonemapping_pars_fragment.glsl.js",
        "url": "https://github.com/mrdoob/three.js/blob/dev/src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js",
        "kind": "repo",
        "sourceName": "three.js",
        "verified": true
      },
      {
        "title": "AgX, por Troy Sobotka",
        "url": "https://github.com/sobotka/AgX",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      },
      {
        "title": "Blender 4.0: Color Management",
        "url": "https://developer.blender.org/docs/release_notes/4.0/color_management/",
        "kind": "docs",
        "sourceName": "Blender",
        "verified": true
      }
    ]
  },
  {
    "slug": "color-grading",
    "name": "Color Grading",
    "ptName": "Correção de cor criativa",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Ajuste artístico da cor de uma imagem, por faixas tonais ou canais, para dar clima e unidade visual, com controles como lift, gamma, gain, offset e saturação.",
    "technicalExplanation": "É uma função aplicada a cada pixel. No padrão ASC CDL, cada canal RGB passa por out = (in × slope + offset)^power, e depois a saturação mistura o resultado com a luma: out = Y + sat × (c − Y), com Y = 0.2126R + 0.7152G + 0.0722B (Rec. 709). Slope escala a partir do preto, offset desloca toda a faixa e power curva os meios-tons sem mover 0 e 1. Lift, gamma e gain são a interface parecida dos coloristas: atuam mais em sombras, meios-tons e altas luzes, mas as faixas se sobrepõem e a fórmula varia entre programas. O resultado depende do espaço de cor em que a conta é feita (linear, log ou sRGB).",
    "howItWorks": "1) Defina o espaço de trabalho, em geral log ou o sinal já preparado para exibição. 2) Multiplique cada canal pelo slope e some o offset. 3) Limite a 0-1 e eleve ao power. 4) Calcule a luma e aplique a saturação. Exemplo: in = 0.5, slope 1.2, offset 0.05 e power 1.1 dão 0.65 e depois cerca de 0.623. Saturação 0.5 sobre (0.6, 0.4, 0.2), com Y ≈ 0.428, leva o vermelho a 0.514. Em tempo real, a cadeia costuma ser gravada numa LUT 3D.",
    "problemsSolved": [
      "Como dar à minha cena um clima frio, quente ou desbotado sem repintar texturas nem mudar as luzes?",
      "Como fazer planos ou fases diferentes parecerem parte da mesma obra?",
      "Como levar o mesmo ajuste de cor de um programa para outro?"
    ],
    "whenToUse": [
      "Definir o clima de uma cena, filme ou fase de jogo",
      "Igualar planos depois de corrigir exposição e balanço de branco",
      "Trocar decisões de cor entre set, edição e finalização"
    ],
    "whenNotToUse": [
      "Para consertar exposição ou balanço de branco errados, que devem ser corrigidos antes",
      "Quando a cor precisa ser fiel, como em catálogo de produto ou visualização de dados",
      "Para isolar um objeto ou uma região, que pede máscara ou correção secundária"
    ],
    "advantages": [
      "Muda o visual sem alterar assets nem iluminação",
      "Custo baixo por pixel, fixo quando vira uma LUT",
      "Parâmetros do ASC CDL são dez números portáteis"
    ],
    "limitations": [
      "Os mesmos valores dão resultados diferentes em linear, log e sRGB",
      "O clamp em 0-1 do CDL v1.2 corta valores HDR acima de 1",
      "Empurrar sombras ou saturação gera banding e ruído em fontes de 8 bits",
      "O CDL é global: não faz máscaras, curvas por matiz nem seleção de cor"
    ],
    "applications": [
      "Finalização de cinema e vídeo",
      "Pós-processamento de jogos",
      "Predefinições de fotografia",
      "Pré-visualização de cor no set de filmagem"
    ],
    "technologies": [
      "ASC CDL",
      "LUT 3D",
      "Shaders de pós-processamento"
    ],
    "libraries": [
      {
        "name": "OpenColorIO",
        "ecosystem": "C++/Python",
        "url": "https://opencolorio.org/"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const luma = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;\nconst clamp01 = (v) => Math.min(1, Math.max(0, v));\n\n// ASC CDL: slope, offset e power por canal; depois saturação\nfunction cdl(rgb, { slope, offset, power, saturation }) {\n  const sop = rgb.map((v, i) => clamp01(v * slope[i] + offset[i]) ** power[i]);\n  const y = luma(sop);\n  return sop.map((v) => clamp01(y + saturation * (v - y)));\n}\n\nconst neutral = { slope: [1, 1, 1], offset: [0, 0, 0], power: [1, 1, 1], saturation: 1 };\nconst same = cdl([0.6, 0.4, 0.2], neutral);\nconsole.assert(Math.abs(same[0] - 0.6) < 1e-9);\n\nconst half = cdl([0.6, 0.4, 0.2], { ...neutral, saturation: 0.5 });\nconsole.assert(Math.abs(half[0] - 0.51404) < 1e-5);\n\nconst warm = cdl([0.5, 0.5, 0.5], { slope: [1.2, 1, 0.9], offset: [0.05, 0, 0], power: [1.1, 1, 1], saturation: 1 });\nconsole.assert(Math.abs(warm[0] - 0.62259) < 1e-4); // (0.5 × 1.2 + 0.05)^1.1\nconsole.assert(warm[1] === 0.5 && Math.abs(warm[2] - 0.45) < 1e-9);\nconsole.log(half, warm);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um color grading ASC CDL em shader: entrada RGB, parâmetros slope, offset, power (vec3) e saturation (float), saída RGB. Com valores neutros (1, 0, 1, 1) a imagem deve sair idêntica.",
    "aiAdvancedPrompt": "Implemente um passe de color grading em tempo real. Entrada: textura da cena e parâmetros ASC CDL (slope, offset, power por canal, saturation). Documente em qual espaço de cor o grade opera e converta explicitamente antes e depois. Ordem por canal: in × slope + offset, clamp 0-1, pow, depois saturação com pesos Rec. 709. Opção de gravar o resultado numa LUT 3D e amostrar com o ajuste de meio texel. Verifique: parâmetros neutros não alteram pixels em 0-1, saturation 0 gera cinza e a diferença entre LUT e cálculo direto fica abaixo de 2/255.",
    "aiKeywords": [
      "color grading",
      "lift gamma gain",
      "ASC CDL",
      "slope offset power",
      "saturation",
      "LUT 3D",
      "colorista",
      "look"
    ],
    "aiCaveats": [
      "Informe o espaço de cor de entrada; sem isso o agente aplica o grade em linear HDR e o clamp corta as altas luzes",
      "pow de base negativa retorna NaN em shader; limite antes de elevar",
      "Lift, gamma e gain não têm fórmula única; não presuma que os valores de um programa valem em outro",
      "Aplicar a conversão sRGB duas vezes deixa a imagem lavada"
    ],
    "tags": [
      "cor",
      "pós-processamento",
      "cinematografia",
      "shaders",
      "renderização"
    ],
    "references": [
      {
        "title": "ASC CDL",
        "url": "https://en.wikipedia.org/wiki/ASC_CDL",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": true
      },
      {
        "title": "ASC_CDL",
        "url": "https://help.autodesk.com/cloudhelp/2025/ENU/Flame-ColourManagement/files/Autodesk-Colour-Management/Autodesk-CTF-File-Format-Version/Operator-Elements/GUID-8591FA2F-FC79-4C2A-8D46-64F6F43C17F9.html",
        "kind": "docs",
        "sourceName": "Autodesk",
        "verified": true
      },
      {
        "title": "Lift Gamma Gain",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@12.1/manual/Post-Processing-Lift-Gamma-Gain.html",
        "kind": "docs",
        "sourceName": "Unity HDRP",
        "verified": true
      }
    ]
  },
  {
    "slug": "color-lut",
    "name": "Color Lookup Table",
    "ptName": "Tabela de consulta de cor",
    "acronym": "LUT",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Tabela 3D que troca cada cor RGB por outra já calculada. Serve para aplicar um grade ou look complexo com uma leitura de textura por pixel.",
    "technicalExplanation": "Uma 3D LUT guarda a saída de uma função cor → cor em uma grade de N x N x N pontos sobre o cubo RGB. Para uma entrada c em [0,1], a posição na grade é c * (N - 1) e o resultado vem da interpolação dos vizinhos: trilinear usa 8 pontos, tetraédrica usa 4. Com N = 33 são 35937 entradas, cerca de 140 KB em RGBA8, e o custo por pixel independe de quantos ajustes foram gravados nela. A tabela vale só para o domínio e o espaço de cor em que foi criada. Ela não faz operações que dependem de vizinhos ou da posição na tela, como blur ou vinheta.",
    "howItWorks": "1) Gere a imagem identidade com todas as cores da grade. 2) Aplique o grade nela e salve como .cube ou textura 3D. 3) No shader, leve a cor ao espaço que a LUT espera. 4) Ajuste a coordenada ao centro dos texels: uvw = c * (N - 1) / N + 0.5 / N. 5) Leia a textura. Exemplo com N = 33 e entrada (0,40; 0,70; 0,20): a posição é (12,8; 22,4; 6,4), a célula é (12, 22, 6) e as frações são (0,8; 0,4; 0,4). Na tetraédrica os pesos de c000, c100, c110 e c111 são 0,2; 0,4; 0; 0,4.",
    "problemsSolved": [
      "Como levar o visual feito no editor de cor para dentro do jogo?",
      "Como aplicar muitos ajustes de cor sem pagar por cada um em todo pixel?"
    ],
    "whenToUse": [
      "Grade definido por artista em ferramenta externa e reproduzido em tempo real",
      "Troca ou mistura de looks por cena, clima ou estado do jogo",
      "Conversão de cor cara ou sem fórmula simples, medida e gravada em tabela"
    ],
    "whenNotToUse": [
      "Ajuste simples como exposição ou ganho, que uma multiplicação resolve",
      "Correção que depende da posição na tela ou dos pixels vizinhos",
      "Transformação com saltos bruscos, que a grade esparsa não representa"
    ],
    "advantages": [
      "Custo por pixel constante para qualquer complexidade de grade",
      "O artista muda o look trocando um arquivo, sem alterar shader",
      "Captura misturas entre canais que curvas 1D por canal não fazem"
    ],
    "limitations": [
      "Entradas fora do domínio são cortadas; HDR linear precisa de uma curva shaper (log, por exemplo) antes da leitura",
      "Sem o ajuste de meio texel, os extremos da tabela ficam deslocados e pretos e brancos mudam",
      "LUT criada em sRGB e aplicada em valores lineares produz contraste e cores errados",
      "Grade pequena ou de 8 bits pode gerar banding em gradientes"
    ],
    "applications": [
      "Color grading em jogos e visualizadores 3D",
      "Prévia de look em set e em monitores de câmera",
      "Conversão entre espaços de cor em composição e finalização",
      "Filtros de cor em apps de foto e vídeo"
    ],
    "aiBasicPrompt": "Adicione um passe de pós-processamento que aplica um arquivo .cube como textura 3D. Entradas: imagem já em sRGB e a LUT. Aplique o ajuste de meio texel e um parâmetro de intensidade de 0 a 1. Com a LUT identidade, a saída deve diferir da entrada em no máximo 1/255.",
    "aiAdvancedPrompt": "Implemente color grading por 3D LUT. Entradas: cor da cena, arquivo .cube (LUT_3D_SIZE, DOMAIN_MIN, DOMAIN_MAX, vermelho variando mais rápido), intensidade 0-1 e o espaço de cor esperado pela LUT. Saída: cor no espaço de destino. Faça o passe após o tone mapping quando a LUT for display-referred. Implemente trilinear por hardware e tetraédrica no shader com texelFetch, selecionáveis. Valide: identidade com erro máximo de 1/255, os 8 cantos do cubo iguais aos da tabela e o resultado de 100 cores comparado a uma referência em CPU.",
    "aiCaveats": [
      "Declare em qual espaço a LUT foi feita; o arquivo .cube não informa primárias nem curva de transferência",
      "No .cube o vermelho varia mais rápido; no formato CLF é o azul, então um leitor trocado inverte canais",
      "A filtragem linear da GPU em textura 3D é trilinear; a tetraédrica exige leituras sem filtro no shader",
      "Libere a textura anterior ao trocar de LUT para não vazar memória de GPU"
    ],
    "technologies": [
      "GLSL",
      "WebGL 2",
      "arquivo .cube"
    ],
    "libraries": [
      {
        "name": "colour",
        "ecosystem": "Python",
        "url": "https://colour.readthedocs.io/en/develop/_modules/colour/io/luts/iridas_cube.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "Python"
    ],
    "codeExample": "// LUT 3D N x N x N, ordem .cube: vermelho varia mais rápido\nconst N = 17;\nconst grade = ([r, g, b]) => [r * 0.9 + 0.05, g, Math.max(r, g, b)];\nconst lut = [];\nfor (let b = 0; b < N; b++)\n  for (let g = 0; g < N; g++)\n    for (let r = 0; r < N; r++)\n      lut.push(grade([r, g, b].map(i => i / (N - 1))));\n\nfunction sample(color) {\n  const p = color.map(c => Math.min(Math.max(c, 0), 1) * (N - 1));\n  const i = p.map(v => Math.min(Math.floor(v), N - 2));\n  const f = p.map((v, k) => v - i[k]);\n  const stride = [1, N, N * N];\n  let index = i[0] + N * i[1] + N * N * i[2];\n  let previous = lut[index];\n  const out = [...previous];\n  // tetraedro: anda pelos eixos da maior fração para a menor\n  for (const axis of [0, 1, 2].sort((a, b) => f[b] - f[a])) {\n    index += stride[axis];\n    const next = lut[index];\n    for (let k = 0; k < 3; k++) out[k] += f[axis] * (next[k] - previous[k]);\n    previous = next;\n  }\n  return out;\n}\n\n// max() só sai exato se a ordem dos eixos estiver certa\nconst input = [0.4, 0.43, 0.41];\nconst result = sample(input);\nconst expected = grade(input);\nconsole.assert(result.every((v, k) => Math.abs(v - expected[k]) < 1e-9), 'erro', result);\nconsole.log(result.map(v => v.toFixed(3)).join(' '));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "LUT",
      "3D LUT",
      "tetrahedral interpolation",
      "trilinear interpolation",
      ".cube",
      "color grading",
      "shaper LUT"
    ],
    "tags": [
      "cor",
      "pós-processamento",
      "renderização",
      "shaders",
      "cinematografia"
    ],
    "references": [
      {
        "title": "GPU Gems 2, Chapter 24: Using Lookup Tables to Accelerate Color Transformations",
        "url": "https://developer.nvidia.com/gpugems/gpugems2/part-iii-high-quality-rendering/chapter-24-using-lookup-tables-accelerate-color",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Cube LUT Specification 1.0",
        "url": "https://web.archive.org/web/20210203041623/https://wwwimages2.adobe.com/content/dam/acom/en/products/speedgrade/cc/pdfs/cube-lut-specification-1.0.pdf",
        "kind": "docs",
        "sourceName": "Adobe (Internet Archive)",
        "verified": false
      },
      {
        "title": "Common LUT Format (CLF) Specification",
        "url": "https://docs.acescentral.com/clf/specification/",
        "kind": "docs",
        "sourceName": "ACES",
        "verified": true
      }
    ]
  },
  {
    "slug": "auto-exposure",
    "name": "Auto Exposure",
    "ptName": "Exposição automática",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Mede a luminância do quadro HDR e ajusta a exposição ao longo do tempo, imitando a adaptação do olho quando se passa do escuro para o claro e vice-versa.",
    "technicalExplanation": "A exposição é um fator que multiplica a cor HDR linear antes do tone mapping. A forma simples é exposição = 0.18 / L_adaptada, em que 0.18 é o cinza médio desejado. A medição usa a média de log2 da luminância, pois a média aritmética é dominada por poucos pixels muito brilhantes. Um histograma de log-luminância permite ainda descartar percentis escuros e claros. A adaptação é um filtro exponencial com estado entre quadros: atual += (alvo - atual) * (1 - exp(-dt * velocidade)). Usar dt torna o resultado independente da taxa de quadros. Velocidades diferentes para clarear e escurecer e limites mínimo e máximo de EV controlam o comportamento.",
    "howItWorks": "1. Calcule a luminância de cada pixel do buffer HDR (em geral reduzido). 2. Distribua log2(L) em um histograma, por exemplo com 256 bins em compute shader. 3. Ignore os percentis extremos e tire a média do restante. 4. Aproxime o valor adaptado do alvo. 5. Aplique a exposição antes do tone mapping. Exemplo: a cena salta de L = 1 para L = 16, ou seja, de 0 para 4 EV relativos. Com velocidade ln 2 por segundo, após 1 s o valor é 2 EV (L = 4, exposição 0.045). Após 2 s é 3 EV (L = 8, exposição 0.0225). O alvo final é 0.01125.",
    "problemsSolved": [
      "Como fazer a tela clarear aos poucos quando o jogador entra em uma caverna?",
      "Como manter legíveis um interior escuro e depois um exterior ensolarado sem ajustar a exposição à mão?"
    ],
    "whenToUse": [
      "Cenas HDR em que a câmera transita entre ambientes com luminâncias muito diferentes",
      "Mundos com ciclo de dia e noite ou iluminação que muda em tempo de execução",
      "Experiências em que o ofuscamento e a adaptação fazem parte da sensação"
    ],
    "whenNotToUse": [
      "Visualizadores de produto e ferramentas em que a cor precisa ficar estável",
      "Cenas de iluminação fixa e luminância parecida em todos os ângulos, nas quais um valor manual dá o mesmo resultado sem custo",
      "Capturas e testes visuais que exigem quadros reproduzíveis sem histórico"
    ],
    "advantages": [
      "Dispensa ajuste manual por ambiente",
      "O histograma com percentis resiste a sóis, lâmpadas e áreas pretas",
      "Velocidades de adaptação e limites de EV dão controle artístico"
    ],
    "limitations": [
      "Uma cena de neve ou de noite é puxada para o cinza médio sem compensação de exposição ou limites de EV",
      "Um valor único por quadro não resolve janela clara e sala escura na mesma imagem",
      "O estado temporal precisa ser reiniciado em cortes de câmera e teleportes, senão a transição aparece",
      "Ler o resultado de volta na CPU no mesmo quadro trava o pipeline"
    ],
    "applications": [
      "Jogos em primeira pessoa com transições entre interior e exterior",
      "Simuladores de direção com entrada e saída de túneis",
      "Mundos abertos com ciclo de dia e noite",
      "Passeios arquitetônicos em tempo real"
    ],
    "technologies": [
      "WebGPU",
      "Compute shaders",
      "Unreal Engine",
      "Unity"
    ],
    "libraries": [
      {
        "name": "Unity Post Processing Stack",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.postprocessing@3.4/manual/Auto-Exposure.html"
      }
    ],
    "languages": [
      "WGSL",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "// Luminâncias HDR lineares: sombra, meio-tom e um sol pequeno\nconst pixels = [...Array(60).fill(0.5), ...Array(38).fill(2), 5000, 5000];\nconst MIN = -8, MAX = 16, BINS = 256;\nconst hist = new Array(BINS).fill(0);\nfor (const L of pixels) {\n  const t = (Math.log2(Math.max(L, 1e-4)) - MIN) / (MAX - MIN);\n  hist[Math.min(BINS - 1, Math.max(0, Math.floor(t * BINS)))]++;\n}\n// Média em log2, descartando os extremos por percentil\nfunction meteredEV(lowPct, highPct) {\n  const lo = pixels.length * lowPct, hi = pixels.length * highPct;\n  let seen = 0, sum = 0, weight = 0;\n  for (let i = 0; i < BINS; i++) {\n    const n = Math.max(0, Math.min(seen + hist[i], hi) - Math.max(seen, lo));\n    sum += n * (MIN + ((i + 0.5) / BINS) * (MAX - MIN));\n    weight += n;\n    seen += hist[i];\n  }\n  return sum / weight;\n}\nconst adapt = (cur, target, dt, speed) => cur + (target - cur) * (1 - Math.exp(-dt * speed));\nconst target = meteredEV(0.1, 0.95);\nlet ev = target - 4; // o olhar vinha de um ambiente 4 stops mais escuro\nfor (let f = 0; f < 60; f++) ev = adapt(ev, target, 1 / 60, Math.LN2);\nconsole.assert(Math.abs(target - ev - 2) < 1e-9, \"1 s deve cortar a diferença pela metade\");\n// Sem o sol restam 50 pixels em -1 EV e 35 em +1 EV\nconst expected = (50 * -1 + 35 * 1) / 85;\nconst binWidth = (MAX - MIN) / BINS;\nconsole.assert(Math.abs(target - expected) < binWidth, \"o sol não pode puxar a medição\");\nconsole.assert(Math.abs(meteredEV(0, 1) - expected) > binWidth, \"sem percentis o sol desloca a média\");\nconsole.log(\"exposição:\", 0.18 / 2 ** ev);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente exposição automática no meu renderizador HDR. Entrada: cor linear e dt em segundos. Saída: fator de exposição aplicado antes do tone mapping. Critério: ao trocar uma cena escura por uma clara, o brilho converge de forma suave e igual a 30 e 144 fps.",
    "aiAdvancedPrompt": "Implemente auto exposure por histograma em compute shader. Entradas: textura HDR linear, dt, minEV, maxEV, percentis baixo e alto, velocidades de subida e descida, compensação em EV. Saída: exposição em um storage buffer lido pelo passe de tone mapping, sem readback na CPU. Use 256 bins de log2 da luminância, zere o histograma a cada quadro, separe o bin de preto, adapte com 1 - exp(-dt * velocidade) e permita reset em cortes. Critério: com luminância uniforme L e sem compensação, a saída antes da curva é 0.18 com erro menor que a largura de um bin.",
    "aiKeywords": [
      "eye adaptation",
      "luminance histogram",
      "auto exposure",
      "log-average luminance",
      "exposure compensation",
      "HDR tone mapping",
      "compute shader"
    ],
    "aiCaveats": [
      "Meça a cor HDR linear antes do tone mapping e da conversão para sRGB",
      "Com pré-exposição, divida a luminância medida pelo fator usado no quadro, senão o laço oscila",
      "Proteja log2 contra zero e NaN, que contaminam o estado adaptado para sempre",
      "Não misture luminância em cd/m² com valores relativos ao converter para EV100"
    ],
    "tags": [
      "pós-processamento",
      "hdr",
      "câmera",
      "renderização",
      "iluminação",
      "shaders"
    ],
    "references": [
      {
        "title": "Automatic Exposure Using a Luminance Histogram",
        "url": "https://bruop.github.io/exposure",
        "kind": "article",
        "sourceName": "bruop.github.io",
        "verified": true
      },
      {
        "title": "Auto Exposure in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/auto-exposure-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Auto Exposure, Unity Post Processing",
        "url": "https://docs.unity3d.com/Packages/com.unity.postprocessing@3.4/manual/Auto-Exposure.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "ev100-exposure",
    "name": "EV100 Exposure",
    "ptName": "Exposição em EV100",
    "acronym": "EV100",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Escala logarítmica de exposição referida a ISO 100. Resume abertura, obturador e ISO em um número e converte a luminância da cena no multiplicador da imagem HDR.",
    "technicalExplanation": "EV100 = log2(N²/t · 100/S), com N o f-number, t o tempo em segundos e S o ISO. Cada unidade é um stop: o dobro ou a metade da luz. O valor descreve a exposição escolhida, e a fotometria o liga à cena. Para um fotômetro de luz refletida, EV100 = log2(L · 100/K), com L em cd/m² e K = 12,5. No modelo por saturação usado no Filament, a maior luminância que não estoura é Lmax = 1,2 · 2^EV100, e a cor linear é multiplicada por 1/Lmax antes do tone mapping. EV100 alto escurece a imagem. O ISO altera o EV100, mas o par abertura e obturador ainda decide desfoque de campo e de movimento.",
    "howItWorks": "1. Obtenha o EV100 pelos ajustes da câmera ou pela luminância média medida. Em f/16, 1/125 s e ISO 100: log2(256 · 125) = log2(32000) ≈ 14,97.\n2. Aplique a compensação: EV100 - EC. EC = +1 dobra o brilho.\n3. Calcule Lmax = 1,2 · 2^EV100 = 38400 cd/m².\n4. Multiplique cada pixel linear por 1/38400. Um pixel de 4096 cd/m² vira cerca de 0,107.\n5. Passe o resultado pelo tone mapping e converta para o espaço da tela.",
    "problemsSolved": [
      "Como usar sol e lâmpadas com intensidades reais sem a tela ficar toda branca?",
      "Como reproduzir no render o brilho de uma foto tirada com certa abertura, obturador e ISO?",
      "Como comparar em um único número se duas configurações de câmera deixam a imagem igualmente clara?"
    ],
    "whenToUse": [
      "Cenas com luzes em unidades fotométricas (lux, lumen, cd/m²).",
      "Transições entre interior e exterior, em que o brilho varia por muitos stops.",
      "Integração com material filmado, repetindo os ajustes da câmera real."
    ],
    "whenNotToUse": [
      "Cenas estilizadas com intensidades arbitrárias, em que um multiplicador de exposição basta.",
      "Interfaces e sprites unlit, que já estão na faixa de exibição."
    ],
    "advantages": [
      "Usa a mesma escala de fotógrafos e fotômetros.",
      "Somar ou subtrair 1 tem efeito previsível de um stop.",
      "Separa a intensidade física das luzes do ajuste de brilho da imagem."
    ],
    "limitations": [
      "Luzes sem unidade física geram imagem preta ou estourada com um EV100 realista.",
      "K varia por fabricante (12,5 ou 14) e o fator 1,2 vem de um modelo de sensor; motores diferentes podem divergir no brilho.",
      "Luminâncias altas podem estourar buffers half float se a exposição só for aplicada no pós-processamento.",
      "A medição pela média da cena erra em cenas dominadas por preto ou branco."
    ],
    "applications": [
      "Câmera física em motores de jogos.",
      "Alvo e limites da autoexposição.",
      "Previsualização de cinema e efeitos visuais.",
      "Visualização arquitetônica com luz solar medida."
    ],
    "technologies": [
      "Filament",
      "Godot",
      "HDR",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++/Android/Web",
        "url": "https://google.github.io/filament/main/filament.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Exposure value at ISO 100 from the camera settings (N = f-number, t = seconds)\nfunction ev100FromCamera(N, t, iso) {\n  return Math.log2((N * N) / t * (100 / iso));\n}\n\n// EV100 a reflected-light meter would pick for an average luminance in cd/m2\nfunction ev100FromLuminance(L, K = 12.5) {\n  return Math.log2(L * 100 / K);\n}\n\n// Multiplier for linear HDR color (saturation-based, 1.2 factor)\nfunction exposureScale(ev100, compensation = 0) {\n  return 1 / (1.2 * Math.pow(2, ev100 - compensation));\n}\n\nconst sunny = ev100FromCamera(16, 1 / 125, 100);\nconsole.assert(Math.abs(sunny - 14.966) < 0.001, \"Sunny 16 EV100\");\nconsole.assert(Math.abs(ev100FromLuminance(4096) - 15) < 1e-9, \"meter\");\n\nconst scale = exposureScale(sunny);\nconsole.assert(Math.abs(1 / scale - 38400) < 1e-6, \"max luminance\");\nconsole.assert(Math.abs(exposureScale(sunny, 1) / scale - 2) < 1e-9, \"+1 EC\");\n\nconsole.log(sunny.toFixed(2), (4096 * scale).toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente uma função que receba f-number, obturador em segundos e ISO, calcule o EV100 e devolva o multiplicador 1/(1,2 · 2^EV100) para a cor HDR linear. Teste f/16, 1/125, ISO 100: EV100 ≈ 14,97.",
    "aiAdvancedPrompt": "Adicione exposição física ao renderizador. Entradas: N, t em segundos, ISO, compensação EC em stops e luzes em lux ou cd/m². Calcule EV100 = log2(N²/t · 100/S) - EC e multiplique a cor linear por 1/(1,2 · 2^EV100) antes do tone mapping, uma única vez. Se usar alvo half float, aplique a exposição no shader de iluminação para evitar infinito. Saída: função na CPU, uniform e trecho GLSL. Verifique: f/16, 1/125, ISO 100 dá multiplicador ≈ 2,604e-5; dobrar o ISO ou EC = +1 dobra o brilho.",
    "aiKeywords": [
      "EV100",
      "exposure value",
      "physical camera",
      "photometric units",
      "ISO 100",
      "exposure compensation",
      "luminance"
    ],
    "aiCaveats": [
      "O sinal é fácil de inverter: EV100 maior escurece, ISO maior reduz o EV100 e EC positivo clareia.",
      "t é o tempo em segundos (1/125), e não o denominador 125.",
      "Aplicar a exposição na iluminação e de novo no pós escurece a imagem duas vezes.",
      "A constante C de fotômetro de luz incidente (lux) é outra; não use K = 12,5 com iluminância."
    ],
    "tags": [
      "iluminação",
      "câmera",
      "hdr",
      "pbr",
      "pós-processamento",
      "luz"
    ],
    "references": [
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/main/filament.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      },
      {
        "title": "Physical light and camera units",
        "url": "https://docs.godotengine.org/en/stable/tutorials/3d/physical_light_and_camera_units.html",
        "kind": "docs",
        "sourceName": "Godot Engine",
        "verified": true
      }
    ]
  },
  {
    "slug": "local-exposure",
    "name": "Local Exposure",
    "ptName": "Exposição local",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Ajusta a exposição por região da imagem HDR: reduz o contraste entre áreas claras e escuras e mantém o detalhe fino, antes do tone mapping.",
    "technicalExplanation": "A luminância em escala logarítmica é separada em duas camadas: L = log2(Y) = B + D. A base B é uma versão suavizada que respeita bordas, obtida com filtro bilateral ou bilateral grid. O detalhe é D = L - B. Só a base é comprimida em torno do cinza médio, M = log2(0,18): L' = M + (B - M) · c + D · s, com c próprio para altas luzes e para sombras e s = 1 para preservar o detalhe. O resultado vira um ganho por pixel, g = 2^(L' - L), aplicado ao RGB linear. Um desfoque comum no lugar do bilateral vaza luz através de bordas fortes e cria halos. A exposição global continua decidindo o nível médio; a local reduz a faixa dinâmica que a curva de tons precisa acomodar.",
    "howItWorks": "1. Calcule a luminância linear e tire o log2. 2. Construa a base: no bilateral grid, espalhe os pixels numa grade 3D (x, y, luminância), desfoque e leia de volta. 3. Separe o detalhe. 4. Comprima a base em torno do cinza médio. 5. Some o detalhe e converta em ganho. Exemplo em stops relativos ao cinza: base +4, detalhe +0,5 e c = 0,6 dão 4 · 0,6 + 0,5 = 2,9. O pixel estava em 4,5, então o ganho é 2^-1,6 ≈ 0,33. Numa sombra com base -5, detalhe -0,2 e c = 0,8, sai -4,2 contra -5,2: ganho 2.",
    "problemsSolved": [
      "Como ver o interior de uma sala e a paisagem pela janela na mesma imagem?",
      "Por que ajustar a exposição sempre estoura o céu ou apaga as sombras?",
      "Como comprimir o contraste sem deixar a imagem chapada?"
    ],
    "whenToUse": [
      "Cenas com interior e exterior visíveis juntos ou sol forte com sombra profunda.",
      "Iluminação fisicamente correta em que a exposição global não cobre a faixa da cena.",
      "Saída SDR que precisa manter textura nas altas luzes e nas sombras."
    ],
    "whenNotToUse": [
      "Cenas de baixa faixa dinâmica, em que a curva de tons global já basta.",
      "Quando o contraste duro é intenção artística, como silhuetas.",
      "Orçamento de GPU apertado em aparelhos fracos, sem folga para passes extras."
    ],
    "advantages": [
      "Preserva textura onde a compressão global achataria.",
      "Permite controlar altas luzes e sombras separadamente.",
      "A base pode ser calculada em baixa resolução, o que reduz o custo."
    ],
    "limitations": [
      "Em bordas fortes, surgem halos se a base vazar de um lado para o outro, e inversão de gradiente se ela ficar mais nítida que a imagem original.",
      "Compressão forte, com c muito abaixo de 1, deixa a imagem chapada e artificial.",
      "O bilateral por força bruta custa o número de pixels vezes a área do núcleo e é inviável em tempo real com raios grandes.",
      "A base em baixa resolução pode cintilar quando pequenas fontes de luz se movem."
    ],
    "applications": [
      "Jogos com transição entre interiores escuros e exteriores ensolarados.",
      "Visualização arquitetônica com janelas.",
      "Exibição de fotografias HDR em telas SDR.",
      "Câmeras computacionais de celular."
    ],
    "technologies": [
      "Unreal Engine",
      "HDR",
      "Compute shaders"
    ],
    "libraries": [
      {
        "name": "Unreal Engine Local Exposure",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/auto-exposure-in-unreal-engine"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Sinal 1D em stops relativos ao cinza médio (0 = 0.18)\nconst stops = [-5.2, -4.8, -5.2, -4.8, 4.2, 3.8, 4.2, 3.8];\n\nfunction bilateral(x, i, sigmaS = 2, sigmaR = 1) {\n  let sum = 0, total = 0;\n  for (let j = 0; j < x.length; j++) {\n    const ds = (i - j) / sigmaS;\n    const dr = (x[i] - x[j]) / sigmaR;\n    const w = Math.exp(-0.5 * (ds * ds + dr * dr));\n    sum += w * x[j];\n    total += w;\n  }\n  return sum / total;\n}\n\nfunction localExposure(x, highlight = 0.6, shadow = 0.8, detail = 1) {\n  return x.map((v, i) => {\n    const base = bilateral(x, i);\n    const c = base > 0 ? highlight : shadow;\n    return base * c + (v - base) * detail;\n  });\n}\n\nconst out = localExposure(stops);\nconst gain = out.map((v, i) => 2 ** (v - stops[i]));\nconst range = (a) => Math.max(...a) - Math.min(...a);\n\nconsole.assert(range(out) < range(stops) - 2, \"a faixa total deve cair\");\nconsole.assert(Math.abs((out[4] - out[5]) - 0.4) < 0.1, \"o detalhe deve ficar\");\nconsole.assert(gain[0] > 1 && gain[4] < 1, \"sombra sobe, alta luz desce\");\nconsole.log(range(stops).toFixed(2), range(out).toFixed(2), gain.map((g) => g.toFixed(2)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente local exposure como passe de pós-processamento em HDR linear, antes do tone mapping. Separe base e detalhe em log2 da luminância com filtro que respeite bordas. Verifique que com contrastes iguais a 1 a saída é idêntica à entrada.",
    "aiAdvancedPrompt": "Crie um passe de local exposure para HDR linear. Entradas: textura RGB, exposição global e parâmetros highlightContrast (padrão 0,8), shadowContrast (0,8), detailStrength (1) e cinza médio (0,18). Calcule log2 da luminância, monte um bilateral grid (x, y, luminância) em compute shader, desfoque, leia a base por interpolação trilinear e comprima só a base em torno do cinza. Aplique o ganho 2^(L' - L) ao RGB. Saída: textura HDR. Critérios: identidade com parâmetros 1, sem halo visível numa borda de 8 stops, proteção contra log de zero e custo medido em ms.",
    "aiKeywords": [
      "local tone mapping",
      "bilateral grid",
      "local exposure",
      "bilateral filter",
      "base detail decomposition",
      "log luminance",
      "dynamic range compression"
    ],
    "aiCaveats": [
      "Trabalhe em luminância linear antes da curva de tons; aplicar sobre sRGB já codificado dá ganho errado.",
      "Proteja o log2 com um mínimo positivo, senão pixels pretos geram -Infinity e NaN.",
      "Multiplique o RGB pelo ganho; comprimir cada canal separado altera o matiz.",
      "Aplique a exposição global antes de definir o cinza médio, ou a divisão entre sombra e alta luz fica deslocada."
    ],
    "tags": [
      "pós-processamento",
      "hdr",
      "iluminação",
      "renderização",
      "gpu"
    ],
    "references": [
      {
        "title": "Auto Exposure in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/auto-exposure-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Fast Bilateral Filtering for the Display of High-Dynamic-Range Images",
        "url": "https://people.csail.mit.edu/fredo/PUBLI/Siggraph2002/",
        "kind": "paper",
        "sourceName": "MIT CSAIL (Durand e Dorsey, SIGGRAPH 2002)",
        "verified": true
      }
    ]
  },
  {
    "slug": "lens-flare",
    "name": "Lens Flare",
    "ptName": "Reflexo de lente",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "fenomeno_fisico",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Manchas, anéis e raios que uma fonte muito brilhante cria na imagem por reflexões internas, espalhamento e difração dentro da lente.",
    "technicalExplanation": "Em uma lente real, parte da luz reflete nas superfícies de vidro em vez de atravessá-las. Um caminho com duas reflexões volta a seguir para o sensor e forma um ghost. Com n interfaces há n(n-1)/2 pares possíveis. Vidro com índice 1,5 sem revestimento reflete cerca de 4% por superfície em incidência normal, então um ghost carrega perto de 0,04² = 0,16% da luz antes de se espalhar pela área. Por isso só fontes muito intensas em HDR o tornam visível. A abertura recorta a forma dos ghosts e sua difração gera o starburst. Há dois caminhos de render: traçar raios pela prescrição da lente (Hullin et al., 2011) ou aproximar em screen space, amostrando as partes brilhantes da própria imagem espelhadas pelo centro.",
    "howItWorks": "Versão screen-space: 1) reduza a imagem HDR e subtraia um limiar, max(c - t, 0). 2) Espelhe a UV: uv = 1 - p. 3) Some amostras ao longo do vetor até o centro: uv + i * (0,5 - uv) * espaçamento. 4) Some um halo em anel, desfoque e componha de forma aditiva em HDR, antes do tone mapping. Exemplo em 1 eixo: fonte em x = 0,7 e espaçamento 0,25 geram ghosts em 0,30, 0,23 e 0,10, todos do lado oposto ao da fonte.",
    "problemsSolved": [
      "Como fazer o sol ou um farol parecer intenso demais para a câmera?",
      "Como criar aquelas bolas e anéis de luz que aparecem em filmagens contra o sol?"
    ],
    "whenToUse": [
      "Cenas com sol, faróis ou refletores em que a câmera faz parte da linguagem visual",
      "Cinemáticas e renders que imitam uma lente específica",
      "Jogos que precisam de um flare barato derivado do buffer HDR já existente"
    ],
    "whenNotToUse": [
      "Visão em primeira pessoa que deve parecer o olho humano",
      "Interfaces, visualização técnica ou cenas em que a leitura dos pixels importa",
      "Fontes fora da tela que precisam gerar flare, se você só tem a versão screen-space"
    ],
    "advantages": [
      "A versão screen-space custa poucas passadas em baixa resolução e não depende do número de objetos",
      "Fontes brilhantes da imagem geram flare sem marcação manual",
      "Reforça a sensação de brilho além do que o display consegue mostrar"
    ],
    "limitations": [
      "Screen-space só enxerga o que está no frame: o flare some de repente quando a fonte sai da tela",
      "Limiar baixo faz céu branco e reflexos especulares virarem ghosts",
      "Amostrar fora do intervalo 0 a 1 repete ou estica bordas se não houver peso ou clamp",
      "O traçado físico exige a prescrição da lente e seu custo cresce com o número de ghosts"
    ],
    "applications": [
      "Sol e faróis em jogos de corrida",
      "Cinemáticas e composição de VFX",
      "Simulação de lentes fotográficas",
      "Luzes de palco e refletores"
    ],
    "aiBasicPrompt": "Implemente um lens flare screen-space sobre um buffer HDR linear: limiar, 4 ghosts espelhados pelo centro e composição aditiva antes do tone mapping. Entrada: textura da cena. Saída: textura com flare. Critério: uma fonte à direita gera ghosts à esquerda.",
    "aiAdvancedPrompt": "Crie um passe de lens flare screen-space. Entradas: cor HDR linear e resolução. Saída: HDR com o flare somado. Passos: downsample para meia resolução, max(c - threshold, 0), ghosts por uv espelhada com count, spacing e peso que zera na borda, halo com raio corrigido pelo aspecto, desfoque gaussiano separável e composição aditiva antes do tone mapping. Exponha threshold, count, spacing, raio e intensidade. Aceite se: intensidade 0 devolve a imagem original, um ponto em x = 0,7 com spacing 0,25 gera ghosts em 0,30, 0,23 e 0,10, e o halo fica circular em 16:9.",
    "aiCaveats": [
      "Aplicar depois do tone mapping perde a diferença entre branco e fonte intensa",
      "O halo sai elíptico se a distância ao centro ignorar a razão de aspecto",
      "Alvos intermediários em 8 bits cortam valores acima de 1 e não deixam nada passar de um limiar HDR",
      "Recrie e libere os render targets no resize para não vazar memória de GPU"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "Unity HDRP Screen Space Lens Flare",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.1/manual/shared/lens-flare/reference-screen-space-lens-flare.html"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Ghosts em screen space, em 1 eixo (coordenada de 0 a 1).\nconst threshold = (c, t) => Math.max(c - t, 0);\n\nfunction ghostPass(scene, p, count, spacing, t) {\n  const uv = 1 - p; // espelha em torno do centro\n  const step = (0.5 - uv) * spacing;\n  let sum = 0;\n  for (let i = 0; i < count; i++) {\n    const s = uv + step * i;\n    if (s < 0 || s > 1) continue;\n    const edge = Math.max(0, 1 - Math.abs(s - 0.5) / 0.75);\n    sum += threshold(scene(s), t) * edge;\n  }\n  return sum;\n}\n\n// Fonte HDR de valor 6 em x = 0.7\nconst scene = (x) => (Math.abs(x - 0.7) < 0.01 ? 6 : 0.2);\n\n// Posição de cada ghost: p = 0.5 - 0.2 / (1 - i * spacing)\nfor (const p of [0.3, 0.5 - 0.2 / 0.75, 0.1]) {\n  console.assert(ghostPass(scene, p, 3, 0.25, 5) > 0.7, \"ghost ausente\", p);\n}\nconsole.assert(ghostPass(scene, 0.7, 3, 0.25, 5) === 0, \"sem ghost sobre a fonte\");\nconsole.log(ghostPass(scene, 0.3, 3, 0.25, 5).toFixed(3));\n",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "lens flare",
      "ghosts",
      "screen-space lens flare",
      "halo",
      "starburst",
      "lens reflections",
      "HDR threshold"
    ],
    "tags": [
      "pós-processamento",
      "câmera",
      "óptica",
      "hdr",
      "cinematografia"
    ],
    "references": [
      {
        "title": "Physically-based real-time lens flare rendering",
        "url": "https://history.siggraph.org/?p=114695",
        "kind": "paper",
        "sourceName": "ACM SIGGRAPH History Archives",
        "verified": true
      },
      {
        "title": "Screen Space Lens Flare",
        "url": "https://john-chapman.github.io/2017/11/05/pseudo-lens-flare.html",
        "kind": "article",
        "sourceName": "John Chapman",
        "verified": true
      },
      {
        "title": "Screen Space Lens Flare reference",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.1/manual/shared/lens-flare/reference-screen-space-lens-flare.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "anamorphic-flare",
    "name": "Anamorphic Flare",
    "ptName": "Flare anamórfico",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Risco horizontal que atravessa fontes muito brilhantes, imitando o flare de lentes de cinema anamórficas. Em tempo real, sai de um bloom borrado só na horizontal.",
    "technicalExplanation": "Lentes anamórficas usam elementos cilíndricos, curvos em um só eixo, para comprimir a imagem na largura. Luz forte refletida e espalhada nessas superfícies se abre em um único eixo e forma um risco, em geral horizontal. A cor depende da lente e dos revestimentos; o azul é comum, mas não é regra. Em render, o efeito é um filtro separado em uma direção: isola o que passa do limiar no buffer HDR, borra apenas em x, tinge e soma à imagem. Uma forma barata é a pirâmide que reduz só a largura: cada nível dobra o alcance do filtro, e todos os níveis de redução juntos custam menos que um buffer do tamanho do primeiro. É uma aproximação artística: não simula o caminho dos raios na lente nem conserva energia.",
    "howItWorks": "1. Reduza a altura à metade e aplique o limiar: br = max(r, g, b); c = c * max(0, br - T) / br. Com T = 1, um pixel com br = 8 vira br = 7. 2. Reduza só a largura, várias vezes, com um filtro horizontal. No KinoStreak, 1920 px passam por 960, 480, 240, 120, 60, 30 e 15. 3. Suba a pirâmide interpolando: saída = lerp(nível fino, nível largo, stretch). Stretch perto de 1 favorece os níveis largos e alonga o risco. 4. Multiplique pela cor e pela intensidade e some à imagem HDR original, antes do tone mapping.",
    "problemsSolved": [
      "Como criar aquele risco azul horizontal de filme de ficção científica em faróis e lâmpadas?",
      "Como esticar o brilho de uma luz só para os lados sem borrar a tela inteira?"
    ],
    "whenToUse": [
      "Cenas com estética de cinema e poucas fontes pequenas e muito intensas, como faróis, neons e lasers",
      "Cutscenes e modos de foto que imitam uma câmera com lente anamórfica",
      "Pipelines que já têm um buffer HDR e uma etapa de bloom"
    ],
    "whenNotToUse": [
      "Cenas com muitas áreas claras, como neve ou céu diurno, onde os riscos cobrem a imagem",
      "Visual que imita o olho humano ou lentes esféricas, sem esse artefato",
      "Interfaces e jogos em que o risco esconde alvos ou texto"
    ],
    "advantages": [
      "Custo ligado à resolução do buffer, sem depender do número de luzes",
      "Controle direto de limiar, comprimento, cor e intensidade",
      "Funciona com qualquer fonte brilhante, inclusive reflexos especulares"
    ],
    "limitations": [
      "Trabalha em espaço de tela: a luz que sai do quadro ou fica oculta perde o risco de uma vez",
      "Pontos brilhantes de um pixel fazem o risco piscar com a câmera em movimento",
      "Em buffer LDR o limiar não separa uma lâmpada de uma parede branca",
      "A pirâmide com poucas amostras pode mostrar degraus em riscos longos"
    ],
    "applications": [
      "Faróis e lanternas em cenas noturnas",
      "Letreiros neon e cidades cyberpunk",
      "Motores de naves e armas de energia",
      "Cinemáticas e renders de produto com visual de cinema"
    ],
    "technologies": [
      "Pós-processamento",
      "HDR",
      "Fragment shaders",
      "Unity"
    ],
    "libraries": [
      {
        "name": "Kino/Streak",
        "ecosystem": "Unity",
        "url": "https://github.com/keijiro/KinoStreak"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Uma linha da imagem em HDR: fundo escuro e uma lâmpada no centro\nconst row = new Array(256).fill(0.2);\nrow[128] = 200;\nconst threshold = 1, stretch = 0.75, intensity = 0.5;\n\n// Prefiltro: só passa o que excede o limiar\nconst bright = row.map(v => v * Math.max(0, v - threshold) / Math.max(v, 1e-5));\n\n// Lê a linha em uma posição de 0 a 1, com interpolação linear\nconst sample = (a, u) => {\n  const x = Math.min(a.length - 1, Math.max(0, u * a.length - 0.5));\n  const i = Math.floor(x), j = Math.min(a.length - 1, i + 1);\n  return a[i] + (a[j] - a[i]) * (x - i);\n};\n\n// Pirâmide que reduz só a largura, com 6 amostras horizontais\nconst levels = [bright];\nwhile (levels.at(-1).length > 16) {\n  const src = levels.at(-1);\n  levels.push(Array.from({ length: src.length / 2 }, (_, i) => [-5, -3, -1, 1, 3, 5]\n    .reduce((sum, k) => sum + sample(src, (i + 0.5) / (src.length / 2) + k * 1.25 / src.length), 0) / 6));\n}\n\n// Amplia do nível mais estreito para o mais largo, misturando com stretch\nlet streak = levels.pop();\nwhile (levels.length > 1) {\n  const hi = levels.pop();\n  streak = hi.map((v, i) => v + (sample(streak, (i + 0.5) / hi.length) - v) * stretch);\n}\nconst out = row.map((v, i) => v + intensity * sample(streak, (i + 0.5) / row.length));\n\nconsole.assert(out[168] > row[168], \"o risco deve alcançar 40 pixels ao lado\");\nconsole.assert(out[128] > out[168], \"o centro continua mais brilhante\");\nconsole.log(out[128].toFixed(2), out[168].toFixed(2));\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um flare anamórfico como pós-processamento: receba o buffer HDR, isole pixels acima de um limiar, borre só na horizontal, tinja de azul e some antes do tone mapping. Critério: um ponto brilhante gera um risco horizontal sem alargamento vertical visível.",
    "aiAdvancedPrompt": "Crie um passe de anamorphic streak. Entradas: cor HDR linear, threshold, stretch (0 a 1), tint e intensity. Saída: cor HDR com o risco somado. Faça um prefiltro em meia altura com br = max(r,g,b) e c *= max(0, br - threshold) / max(br, 1e-5). Monte uma pirâmide que reduz só a largura até cerca de 16 px e amplie combinando os níveis com lerp por stretch. Reutilize e libere os render targets a cada frame. Critérios: com intensity 0 a saída é igual à entrada; um único ponto brilhante produz risco horizontal simétrico; nada abaixo do limiar gera risco; redimensionar a tela não vaza memória.",
    "aiKeywords": [
      "anamorphic streak",
      "horizontal streak",
      "anamorphic lens flare",
      "threshold prefilter",
      "horizontal blur",
      "downsample pyramid",
      "HDR post-processing"
    ],
    "aiCaveats": [
      "Aplique em HDR linear antes do tone mapping; depois dele o limiar perde o sentido",
      "O passo do filtro é medido em texels do nível de origem; usar o tamanho da tela quebra o comprimento do risco",
      "Com número fixo de níveis, o risco mantém os pixels e encurta em relação à tela em 4K; parar a pirâmide em uma largura fixa, como 16 px, preserva a proporção",
      "Libere os render targets temporários e recrie ao redimensionar, senão há vazamento na GPU"
    ],
    "tags": [
      "pós-processamento",
      "óptica",
      "hdr",
      "cinematografia",
      "câmera",
      "shaders"
    ],
    "references": [
      {
        "title": "Kino/Streak: anamorphic lens flare effect for Unity",
        "url": "https://github.com/keijiro/KinoStreak",
        "kind": "repo",
        "sourceName": "Keijiro Takahashi",
        "verified": true
      },
      {
        "title": "Real Lens Flares: 11 - Anamorphic Lenses",
        "url": "https://help.maxon.net/rg/en-us/Content/html/11-Real-Lens-Flares_anamorphic.html",
        "kind": "docs",
        "sourceName": "Maxon",
        "verified": true
      },
      {
        "title": "Bloom (High Definition Render Pipeline)",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Post-Processing-Bloom.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "depth-of-field",
    "name": "Depth of Field",
    "ptName": "Profundidade de campo",
    "acronym": "DoF",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Desfoca o que está fora do plano de foco. O tamanho do borrão de cada pixel vem da sua distância, da distância de foco, da focal e da abertura da lente.",
    "technicalExplanation": "Uma lente foca um único plano. Um ponto fora dele vira um disco no sensor, o círculo de confusão (CoC). Na lente fina, com todas as medidas na mesma unidade: c = A · |d − S| / d · f / (S − f), onde A = f / N é o diâmetro da abertura, N o número f, f a focal, S a distância de foco e d a profundidade do ponto. O CoC é zero em d = S. Atrás do foco ele tende ao limite A · f / (S − f). Na frente cresce sem limite quando d se aproxima de zero. O sinal de d − S separa campo próximo e distante, que se ocluem de modos diferentes: o borrão próximo avança sobre fundo nítido, e o borrão distante não pode puxar cor de objetos em foco. O formato do disco é o bokeh.",
    "howItWorks": "1) Converta o depth buffer em profundidade linear, medida no eixo da câmera. 2) Calcule o CoC com sinal e converta de milímetros para pixels: c · largura da imagem / largura do sensor. Com f = 50 mm, f/2, foco a 2 m, sensor de 36 mm e 1920 px: a 4 m o diâmetro é 0,32 mm ≈ 17 px; a 1 m é 0,64 mm ≈ 34 px. 3) Reduza a cor para meia resolução, guardando o CoC. 4) Borre separadamente o campo distante e o próximo, amostrando um disco proporcional ao CoC. 5) Dilate o CoC próximo e calcule sua opacidade, para a borda se espalhar. 6) Componha sobre a imagem nítida: primeiro o distante, depois o próximo.",
    "problemsSolved": [
      "Como desfocar o fundo para destacar o personagem, como em uma foto de retrato?",
      "Como mudar o foco de um objeto para outro durante uma cena?",
      "Por que meu desfoque deixa um contorno nítido em volta de objetos desfocados na frente?"
    ],
    "whenToUse": [
      "Cutscenes, modo foto e visualização de produto, onde a direção do olhar importa.",
      "Render que precisa imitar uma câmera com focal, abertura e distância de foco.",
      "Miras e inspeção de itens, para isolar o plano de interesse."
    ],
    "whenNotToUse": [
      "Gameplay em que o jogador precisa ler a cena inteira e o foco automático pode errar o alvo.",
      "VR, onde o usuário olha para qualquer ponto e o desfoque não segue o olhar sem rastreamento ocular.",
      "Orçamento de GPU apertado, como mobile de entrada."
    ],
    "advantages": [
      "Guia o olhar e dá noção de escala e profundidade.",
      "Controlado por parâmetros de câmera conhecidos por fotógrafos.",
      "Como pós-processo, o custo depende da resolução e do raio de borrão, pouco da geometria."
    ],
    "limitations": [
      "Há uma só profundidade por pixel: vidro, partículas e volumes recebem o CoC errado.",
      "A tela não guarda o que está atrás de um objeto próximo, então a borda desfocada usa cor inventada a partir dos vizinhos.",
      "O custo cresce com o raio; poucas amostras em raios grandes geram anéis e ruído.",
      "Usar o valor não linear do depth buffer como distância dá um foco errado."
    ],
    "applications": [
      "Cinemáticas e modo foto em jogos.",
      "Configuradores e visualizadores 3D de produtos.",
      "Render para filme e arquitetura.",
      "Efeito miniatura (tilt-shift aproximado) em vistas aéreas."
    ],
    "visualDemoKey": "depth-of-field",
    "aiBasicPrompt": "Implemente depth of field como pós-processo. Entradas: cor HDR, depth buffer, distância de foco, focal, número f e largura do sensor. Saída: imagem desfocada antes do tone mapping. Critério: objetos na distância de foco ficam idênticos à entrada.",
    "aiAdvancedPrompt": "Implemente DoF com CoC de lente fina e sinal (negativo na frente do foco). Entradas: cor HDR linear, depth, near/far da câmera, foco S, focal f, número N, largura do sensor e raio máximo em pixels. Linearize o depth, calcule o CoC em pixels, reduza para meia resolução, borre campos próximo e distante em passes separados com amostragem em disco, dilate o CoC próximo e componha em resolução cheia. Critérios: CoC igual a 0 em d = S; sem halo de objeto nítido sobre o fundo desfocado; borda próxima desfocada se espalha sobre fundo em foco; view de depuração do CoC.",
    "aiCaveats": [
      "Mantenha f, S e d na mesma unidade; focal em mm com cena em metros dá CoC absurdo.",
      "A fórmula dá diâmetro; o kernel costuma pedir raio, que é a metade.",
      "Converta o CoC para pixels da resolução em que o borrão roda, senão meia resolução dobra o efeito.",
      "Libere os render targets intermediários ao redimensionar."
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "HLSL",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "FidelityFX Depth of Field",
        "ecosystem": "AMD FidelityFX SDK",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/techniques/depth-of-field/"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// CoC com sinal (lente fina), em pixels. Distâncias em mm.\nfunction cocPixels(d, S, f, N, sensorW, imageW) {\n  const A = f / N; // diâmetro da abertura\n  const cMm = A * ((d - S) / d) * (f / (S - f));\n  return (cMm / sensorW) * imageW; // negativo = campo próximo\n}\n\nconst coc = d => cocPixels(d, 2000, 50, 2, 36, 1920);\n\nconsole.assert(coc(2000) === 0, \"plano de foco deve ser nítido\");\nconsole.assert(Math.abs(coc(4000) - 17.09) < 0.01, \"a 4 m: ~17 px\");\nconsole.assert(Math.abs(coc(1000) + 34.19) < 0.01, \"a 1 m: ~-34 px\");\nconsole.assert(coc(1e12) < 34.2, \"o campo distante tem limite\");\n\nfor (const d of [500, 1000, 2000, 4000, 20000]) {\n  const c = coc(d);\n  const campo = c < 0 ? \"próximo\" : c > 0 ? \"distante\" : \"foco\";\n  console.log(d / 1000, \"m\", c.toFixed(1), \"px\", campo);\n}",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "DoF",
      "circle of confusion",
      "bokeh",
      "thin lens",
      "near field blur",
      "far field blur",
      "focus distance",
      "f-number"
    ],
    "tags": [
      "pós-processamento",
      "câmera",
      "óptica",
      "renderização",
      "cinematografia",
      "gpu"
    ],
    "references": [
      {
        "title": "GPU Gems 3, Chapter 28: Practical Post-Process Depth of Field",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-28-practical-post-process-depth-field",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "GPU Gems, Chapter 23: Depth of Field: A Survey of Techniques",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-iv-image-processing/chapter-23-depth-field-survey-techniques",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "FidelityFX Depth of Field",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/techniques/depth-of-field/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      }
    ]
  },
  {
    "slug": "bokeh",
    "name": "Bokeh",
    "ptName": "Bokeh",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "fenomeno_fisico",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Aparência dos pontos de luz fora de foco: a forma segue a abertura da lente e o tamanho segue o círculo de confusão de cada profundidade.",
    "technicalExplanation": "Um ponto fora do plano de foco vira no sensor uma imagem da abertura. Para lente fina, com focal f, número f N, foco em S e ponto a distância d, o diâmetro do círculo de confusão é c = (f/N) · f/(S − f) · |d − S| / d. A forma vem do diafragma: n lâminas retas desenham um polígono de n lados, e lâminas curvas ou abertura máxima se aproximam do círculo. A energia do ponto se espalha pela área, então o brilho por pixel é proporcional a 1/c². Por isso o efeito precisa de cor HDR linear: só fontes muito acima do branco continuam visíveis depois de espalhadas. Lentes reais ainda cortam o disco nas bordas do quadro (formato de olho de gato).",
    "howItWorks": "1. Ler a profundidade do pixel e calcular c. Exemplo: f = 50 mm, N = 2, foco a 2 m e luz a 10 m dão c ≈ 0,513 mm. Num sensor de 36 mm e imagem de 1920 px, são cerca de 27 px de diâmetro.\n2. Gerar um kernel com a forma da abertura (disco ou polígono) e escalar pelo raio c/2.\n3. Espalhar a cor de cada ponto sobre essa forma (scatter, com sprites) ou coletar vizinhos dentro dela (gather).\n4. Tratar primeiro plano e fundo em camadas para evitar vazamento nas silhuetas.\n5. Compor em HDR linear e só depois aplicar o tone mapping.",
    "problemsSolved": [
      "Como fazer as luzes desfocadas do fundo virarem discos ou hexágonos como numa foto?",
      "Por que meu desfoque parece uma névoa gaussiana e apaga os pontos brilhantes?"
    ],
    "whenToUse": [
      "Cinemáticas, modo foto e renders de produto com luzes pequenas e intensas fora de foco.",
      "Quando o 3D precisa combinar com filmagem de uma lente específica."
    ],
    "whenNotToUse": [
      "Cenas sem pontos de alto contraste, onde um blur de disco simples é quase indistinguível.",
      "Orçamento de GPU apertado ou jogabilidade que exige a cena toda nítida."
    ],
    "advantages": [
      "Dirige o olhar ao assunto e dá aparência fotográfica.",
      "A forma, a rotação e o número de lâminas viram controles de direção de arte."
    ],
    "limitations": [
      "O custo de gather cresce com a área do raio: dobrar o raio pede cerca de 4 vezes mais amostras para a mesma densidade.",
      "Poucas amostras deixam anéis e pontilhado dentro do disco; meia resolução reduz o custo e serrilha a borda.",
      "Em pós-processamento não há cor atrás dos objetos, o que gera halos e vazamento nas bordas.",
      "Transparências sem profundidade própria recebem o desfoque do que está atrás."
    ],
    "applications": [
      "Modo foto e cutscenes em jogos.",
      "Renderizadores offline com lente fina ou modelo de lente.",
      "Composição de VFX para casar CG com filmagem.",
      "Visualização de produtos e joias."
    ],
    "visualDemoKey": "depth-of-field",
    "aiBasicPrompt": "Adicione bokeh ao meu depth of field. Entradas: cor HDR linear e profundidade. Saída: cor desfocada antes do tone mapping. Parâmetros: lâminas (0 = disco, 6 = hexágono), rotação e raio máximo em pixels. Critério: um ponto emissivo fora de foco aparece como hexágono de bordas definidas.",
    "aiAdvancedPrompt": "Implemente um passe de bokeh em meia resolução. Entradas: cor HDR linear, profundidade linear em metros, focal e largura do sensor em mm, número f e distância de foco. Calcule o CoC com sinal pela fórmula da lente fina e converta para pixels. Separe primeiro plano e fundo, colete amostras num polígono de n lâminas com rotação configurável e raio máximo, e componha com a imagem nítida pelo CoC. Critério: com 50 mm, f/2, foco a 2 m, luz a 10 m, sensor de 36 mm e 1920 px de largura, o diâmetro medido é de 27 px ± 2, e a energia total do ponto se conserva dentro de 5%.",
    "aiCaveats": [
      "Profundidade do z-buffer precisa ser linearizada e estar na mesma unidade da distância de foco.",
      "c é diâmetro em mm no sensor: converta para pixels da resolução do passe e divida por 2 para obter o raio.",
      "Aplicar depois do tone mapping ou em buffer LDR apaga os discos.",
      "Targets de meia resolução precisam ser redimensionados e liberados no resize."
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Blender Cycles"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Lente fina: unidades em mm\nconst f = 50, N = 2, S = 2000, d = 10000;\nconst c = (f / N) * (f / (S - f)) * Math.abs(d - S) / d;\nconst radiusPx = (c / 36) * 1920 / 2;\n\n// Raio da borda de um polígono de n lâminas no ângulo a (1 nos vértices)\nfunction edge(a, n, rot = 0) {\n  const sector = (2 * Math.PI) / n;\n  const local = (((a - rot) % sector) + sector) % sector;\n  return Math.cos(sector / 2) / Math.cos(local - sector / 2);\n}\n\n// Espalha a energia de um ponto pelos pixels dentro do hexágono\nconst R = Math.round(radiusPx), inside = [];\nfor (let y = -R; y <= R; y++) {\n  for (let x = -R; x <= R; x++) {\n    if (Math.hypot(x, y) <= radiusPx * edge(Math.atan2(y, x), 6)) inside.push([x, y]);\n  }\n}\nconst energy = 500, perPixel = energy / inside.length;\n\nconsole.assert(Math.abs(c - 0.5128) < 0.001, \"CoC\");\nconst hexArea = (3 * Math.sqrt(3) / 2) * radiusPx ** 2;\nconsole.assert(Math.abs(inside.length / hexArea - 1) < 0.05, \"área do hexágono\");\nconsole.log(c.toFixed(3), (2 * radiusPx).toFixed(1), inside.length, perPixel.toFixed(2));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "aperture blades",
      "bokeh shape",
      "circle of confusion",
      "depth of field",
      "thin lens",
      "HDR highlights"
    ],
    "tags": [
      "câmera",
      "óptica",
      "pós-processamento",
      "renderização",
      "hdr"
    ],
    "references": [
      {
        "title": "Practical Post-Process Depth of Field (GPU Gems 3, ch. 28)",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-28-practical-post-process-depth-field",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Cameras (Blender Manual)",
        "url": "https://docs.blender.org/manual/en/4.5/render/cameras.html",
        "kind": "docs",
        "sourceName": "Blender",
        "verified": true
      },
      {
        "title": "Projective Camera Models (PBRT 4ed)",
        "url": "https://pbr-book.org/4ed/Cameras_and_Film/Projective_Camera_Models",
        "kind": "docs",
        "sourceName": "Physically Based Rendering",
        "verified": true
      }
    ]
  },
  {
    "slug": "motion-blur",
    "name": "Motion Blur",
    "ptName": "Desfoque de movimento",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Imita o tempo de exposição de uma câmera: borra cada pixel ao longo do caminho que ele percorreu na tela enquanto o obturador estava aberto.",
    "technicalExplanation": "Uma câmera real integra a luz enquanto o obturador está aberto. O ângulo do obturador define a fração do quadro exposta: t = (ângulo / 360) / fps. A 24 fps, 180° dá 1/48 s. Em tempo real, um pós-processo aproxima essa integral com N amostras ao longo da velocidade de tela v: cor = média de C(uv + v × s × ângulo/360), com s em [-0,5, 0,5]. Para o movimento da câmera, v sai da profundidade: reconstrói-se a posição no mundo, projeta-se com a matriz view-projection do quadro anterior e subtrai-se. Rotação pura desloca pixels sem depender da distância; translação gera deslocamento proporcional a 1/z. O custo cresce com pixels × N.",
    "howItWorks": "1. Leia a profundidade do pixel. 2. Volte à posição no mundo com a inversa da view-projection atual. 3. Projete essa posição com a matriz anterior. 4. v = posição atual - anterior, em UV. 5. Multiplique por ângulo/360 e limite o comprimento máximo. 6. Tire a média de N amostras de cor ao longo de v. Exemplo: largura 1920, FOV horizontal 90°, distância focal de 960 px. A câmera anda 0,1 m para o lado num quadro. Um ponto central a 4 m se desloca 24 px; com 180°, o rastro tem 12 px. A 40 m, só 1,2 px.",
    "problemsSolved": [
      "Como fazer um giro rápido de câmera parecer filmado, sem a imagem saltar de quadro em quadro?",
      "Como passar sensação de velocidade em um jogo de corrida ou voo?",
      "Como igualar o render ao rastro de uma filmagem feita com obturador de 180°?"
    ],
    "whenToUse": [
      "Cinemáticas e visuais que imitam filme a 24 ou 30 fps",
      "Jogos em que a velocidade da câmera precisa ser percebida",
      "Composição de CG sobre filmagem com rastro visível"
    ],
    "whenNotToUse": [
      "VR e AR, onde o borrão ligado à cabeça incomoda",
      "Jogos competitivos em que o jogador precisa ler alvos durante o giro",
      "Ferramentas, visualização técnica e capturas que exigem nitidez"
    ],
    "advantages": [
      "Um único passe de tela, com custo independente do número de triângulos",
      "Reaproveita profundidade e matrizes de câmera",
      "O ângulo do obturador dá um controle que não muda de sentido com o fps"
    ],
    "limitations": [
      "Velocidade só de câmera trata objetos móveis como parados e borra errado o que acompanha a câmera",
      "A média só enxerga o que está no quadro atual: áreas encobertas e fora da tela faltam e criam halos ou bordas esticadas",
      "Poucas amostras em rastros longos mostram cópias repetidas",
      "Um corte ou teletransporte gera uma velocidade enorme se a matriz anterior não for reiniciada"
    ],
    "applications": [
      "Jogos de corrida",
      "Cinemáticas em tempo real",
      "Produção virtual",
      "Composição de efeitos visuais"
    ],
    "technologies": [
      "Unity Post Processing",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Unity Post Processing",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.postprocessing@3.2/manual/Motion-Blur.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// Câmera pinhole: blur de pontos estáticos causado só pela câmera (1D)\nconst width = 1920, hfov = Math.PI / 2;\nconst f = width / 2 / Math.tan(hfov / 2); // distância focal em pixels\n\n// p no espaço da câmera atual; a câmera andou dx para a direita no último quadro\nfunction previousPixelX(x, z, dx) {\n  return width / 2 + f * (x + dx) / z;\n}\n\nfunction blurPixels(x, z, dx, shutterAngle) {\n  const current = width / 2 + f * x / z;\n  const velocity = current - previousPixelX(x, z, dx); // px por quadro\n  return velocity * (shutterAngle / 360);\n}\n\n// Média de N amostras centradas no pixel, ao longo do rastro v (em pixels)\nfunction motionBlur(row, v, samples) {\n  return row.map((_, x) => {\n    let sum = 0;\n    for (let i = 0; i < samples; i++) {\n      const s = (i + 0.5) / samples - 0.5; // s em [-0,5, 0,5]\n      const px = Math.floor(x + 0.5 + v * s);\n      sum += row[Math.min(row.length - 1, Math.max(0, px))];\n    }\n    return sum / samples;\n  });\n}\n\nconst near = blurPixels(0, 4, 0.1, 180);\nconst far = blurPixels(0, 40, 0.1, 180);\nconsole.assert(Math.abs(near + 12) < 1e-9, \"perto: 12 px para a esquerda\");\nconsole.assert(Math.abs(far + 1.2) < 1e-9, \"longe: 1,2 px para a esquerda\");\n\nconst row = Array(101).fill(0);\nrow[50] = 1; // linha clara de 1 px\nconst blurred = motionBlur(row, near, 48);\nconsole.assert(Math.abs(blurred[50] - 1 / 12) < 1e-9, \"a luz se divide por 12 px\");\nconsole.assert(Math.abs(blurred.reduce((a, b) => a + b) - 1) < 1e-9, \"energia preservada\");\nconst still = motionBlur(row, blurPixels(0, 4, 0, 180), 48);\nconsole.assert(still.every((c, x) => c === row[x]), \"câmera parada não altera a imagem\");\n\nconst exposure = (180 / 360) / 24; // segundos a 24 fps\nconsole.assert(Math.abs(exposure - 1 / 48) < 1e-12);\nconsole.log(Math.abs(near).toFixed(1), Math.abs(far).toFixed(1), exposure.toFixed(4));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente motion blur de câmera como pós-processo. Entradas: cor, profundidade, view-projection atual e anterior. Parâmetros: shutter angle (padrão 180°) e número de amostras. Critério: com a câmera parada, a saída é igual à entrada.",
    "aiAdvancedPrompt": "Escreva um passe de camera motion blur. Entradas: cor HDR linear, profundidade, inversa da view-projection atual e view-projection anterior, sem jitter. Para cada pixel, reconstrua a posição no mundo, reprojete, calcule v em UV, multiplique por shutterAngle/360 e limite a um máximo em pixels. Faça a média de N amostras centradas no pixel, antes do tone mapping. Trate a convenção de profundidade (0..1 ou -1..1, reversed-Z) e zere v em cortes de câmera. Saída: cor borrada. Critérios: câmera parada não altera a imagem; dobrar o ângulo dobra o rastro; uma rotação pura gera o mesmo v para objetos próximos e distantes no mesmo pixel.",
    "aiKeywords": [
      "shutter angle",
      "camera motion blur",
      "velocity buffer",
      "reprojection",
      "exposure time",
      "screen-space blur"
    ],
    "aiCaveats": [
      "Confirme a faixa de profundidade e o eixo Y de UV da API; um sinal errado borra com a câmera parada ou na direção errada",
      "Matrizes com jitter de TAA produzem velocidade falsa",
      "Defina v por quadro e escale pelo ângulo; um valor fixo em pixels muda a exposição quando o fps varia",
      "Faça a média em cor linear HDR; depois do tone mapping as luzes fortes perdem o rastro"
    ],
    "tags": [
      "pós-processamento",
      "câmera",
      "renderização",
      "cinematografia",
      "shaders"
    ],
    "references": [
      {
        "title": "GPU Gems 3, Chapter 27: Motion Blur as a Post-Processing Effect",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-27-motion-blur-post-processing-effect",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Motion Blur (Post Processing package manual)",
        "url": "https://docs.unity3d.com/Packages/com.unity.postprocessing@3.2/manual/Motion-Blur.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "A Fast and Stable Feature-Aware Motion Blur Filter",
        "url": "https://research.nvidia.com/publication/2013-11_fast-and-stable-feature-aware-motion-blur-filter",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      }
    ]
  },
  {
    "slug": "per-object-motion-blur",
    "name": "Per-Object Motion Blur",
    "ptName": "Desfoque de movimento por objeto",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Pós-processo que borra cada objeto em movimento na direção da sua velocidade em tela, lida de um buffer de vetores por pixel que considera o objeto além da câmera.",
    "technicalExplanation": "Cada vértice é projetado duas vezes: com as matrizes atuais (P, V, M) e com as do frame anterior. A diferença em NDC, convertida para pixels, é a velocidade daquele ponto na tela. Guardar o M anterior de cada objeto (e a pose anterior em malhas com skinning) é o que captura movimento próprio; só com profundidade e câmera, tudo parece estático no mundo. O borrão tem comprimento v × (tempo de obturador / tempo de frame): obturador de 180° dá 0,5. Um gather só com a velocidade do pixel não espalha o objeto para fora da silhueta. McGuire et al. resolvem isso com a maior velocidade por tile de k×k pixels (TileMax) e entre os 3×3 tiles vizinhos (NeighborMax), com k igual ao raio máximo do borrão.",
    "howItWorks": "1) Grave um buffer de velocidade: um objeto que anda 0,05 em NDC numa tela de 1920 px move 0,05 × 960 = 48 px. 2) Aplique o obturador: com 0,5, o borrão mede 24 px, ou 12 px para cada lado. 3) Limite a meia velocidade ao raio k, por exemplo 20 px. 4) TileMax guarda o vetor mais longo de cada tile 20×20. 5) NeighborMax escolhe o maior entre 3×3 tiles. 6) Cada pixel amostra a cor ao longo desse vetor e pesa as amostras por profundidade e velocidade, para o fundo não vazar sobre um objeto nítido à frente. Tiles com velocidade quase zero saem sem borrar.",
    "problemsSolved": [
      "Como borrar um carro que passa rápido sem borrar o cenário parado?",
      "Por que as rodas e os braços do personagem ficam nítidos quando a câmera está parada e só eles se movem?",
      "Como fazer o rastro de um objeto rápido ultrapassar a borda dele sem renderizar vários subframes?"
    ],
    "whenToUse": [
      "Cenas com veículos, golpes, projéteis ou rotores que se movem rápido em relação à câmera",
      "Render com estética de cinema a 24 ou 30 fps",
      "Pipeline que já gera motion vectors para TAA ou upscaling temporal"
    ],
    "whenNotToUse": [
      "Jogos competitivos ou VR, onde o borrão atrapalha a leitura e o conforto",
      "Render offline que pode acumular várias amostras no tempo e obter o resultado correto",
      "Cena em que só a câmera se move: a reprojeção por profundidade já basta"
    ],
    "advantages": [
      "Separa o movimento de cada objeto do movimento da câmera",
      "Custo de amostragem depende da resolução e do número de taps, pouco da geometria",
      "TileMax e NeighborMax permitem pular regiões paradas"
    ],
    "limitations": [
      "O frame não contém o que está atrás do objeto, então o fundo revelado nas bordas é estimado",
      "Um vetor linear por pixel erra em rotações rápidas, como hélices, que descrevem arcos",
      "Uma só velocidade dominante por vizinhança falha quando objetos se cruzam em direções diferentes",
      "Transparências e deslocamento de vértices no shader saem errados se não gravarem a própria velocidade anterior"
    ],
    "applications": [
      "Jogos de corrida e ação",
      "Cinemáticas em tempo real",
      "Visualização de produto com peças giratórias",
      "Composição com passe de vetores em efeitos visuais"
    ],
    "technologies": [
      "WebGL2",
      "WebGPU",
      "Unity HDRP",
      "Buffer de velocidade"
    ],
    "libraries": [
      {
        "name": "Unity HDRP",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Motion-Vectors.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Velocidade por objeto, TileMax e NeighborMax em uma grade\nconst W = 1920, shutter = 0.5, K = 20;\nconst toPixels = (ndc) => ndc * W / 2;\n// ndc = x / w do mesmo vértice, com a matriz MVP atual e a anterior\nfunction halfVelocity(cur, prev) {\n  let x = toPixels(cur[0] / cur[1] - prev[0] / prev[1]) * shutter / 2;\n  return Math.sign(x) * Math.min(Math.abs(x), K);\n}\nconst longest = (list) =>\n  list.reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);\nfunction tileMax(pixels, size) {\n  const tiles = [];\n  for (let i = 0; i < pixels.length; i += size)\n    tiles.push(longest(pixels.slice(i, i + size)));\n  return tiles;\n}\nconst neighborMax = (t) =>\n  t.map((_, i) => longest(t.slice(Math.max(0, i - 1), i + 2)));\n\nconst v = halfVelocity([0.55, 1], [0.5, 1]);\nconsole.assert(Math.abs(v - 12) < 1e-9);\nconst pixels = new Array(80).fill(0);\npixels[45] = v; // um objeto em movimento no terceiro tile\nconst result = neighborMax(tileMax(pixels, K));\nconsole.assert(result[0] === 0 && result[1] === v && result[3] === v);\nconsole.log(v, result);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente motion blur por objeto. Entradas: cor, profundidade e buffer de velocidade em pixels. Parâmetros: obturador (0 a 1) e número de amostras. Saída: cor borrada. Critério: com a câmera parada, só o objeto em movimento borra.",
    "aiAdvancedPrompt": "Implemente motion blur por objeto no estilo McGuire et al. (2012). Entradas: cor HDR linear, profundidade linear e velocidade obtida das matrizes MVP atual e anterior, sem jitter. Parâmetros: obturador, raio máximo k em pixels e número ímpar de amostras. Passes: TileMax com tiles k×k, NeighborMax 3×3 e reconstrução com pesos por profundidade e velocidade. Saída: cor HDR. Verifique: objeto parado diante de fundo móvel continua nítido; objeto rápido espalha além da silhueta; velocidade zero devolve a imagem de entrada; mostre uma visualização de depuração de cada buffer.",
    "aiKeywords": [
      "velocity-based blur",
      "tile max velocity",
      "neighbor max",
      "velocity buffer",
      "motion vectors",
      "shutter angle",
      "reconstruction filter"
    ],
    "aiCaveats": [
      "Atualize a matriz anterior de cada objeto depois do frame; em teleporte ou spawn, iguale-a à atual para evitar um rastro pela tela",
      "Remova o jitter do TAA antes de calcular a velocidade, senão a imagem parada borra",
      "Confira a unidade do buffer (NDC, UV ou pixels) e o sinal do eixo Y",
      "Em formato de 8 bits a velocidade precisa de escala e viés, e movimentos pequenos quantizam para zero"
    ],
    "tags": [
      "pós-processamento",
      "renderização",
      "câmera",
      "animação",
      "shaders",
      "gpu"
    ],
    "references": [
      {
        "title": "A Fast and Stable Feature-Aware Motion Blur Filter",
        "url": "https://research.nvidia.com/sites/default/files/pubs/2013-11_A-Fast-and/Guertin2013MotionBlur-small.pdf",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "Motion Blur D3D Advanced Sample",
        "url": "https://docs.nvidia.com/gameworks/content/gameworkslibrary/graphicssamples/d3d_samples/motionblurd3dadvancedsample.htm",
        "kind": "docs",
        "sourceName": "NVIDIA GameWorks",
        "verified": true
      },
      {
        "title": "Motion vectors in HDRP",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Motion-Vectors.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "camera-shake",
    "name": "Camera Shake",
    "ptName": "Tremor de Câmera",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Soma à câmera pequenos desvios de rotação e posição, guiados por ruído suave, para transmitir impacto, explosão ou o balanço de quem filma com a câmera na mão.",
    "technicalExplanation": "A câmera base continua controlada pelo jogo ou pela animação. O tremor é um offset calculado a cada quadro e somado só na renderização, sem acumular no estado. Cada eixo lê um ruído suave n_i(t) em [-1, 1] com semente própria: offset_i = máximo_i · s · n_i(t·f), com f em Hz. No modelo de trauma, eventos somam a um valor T limitado a [0, 1], T decai com o tempo e a intensidade é s = T² (ou T³), o que separa bem impactos fracos de fortes. Para o efeito de câmera na mão, s fica constante e baixo, com camadas de frequência baixa, média e alta. Em cena 3D a rotação convence mais que a translação, que perto de paredes pode atravessar a geometria. O custo é de poucas amostras de ruído por quadro.",
    "howItWorks": "1) Cada impacto faz T = min(1, T + valor). 2) A cada quadro, T = max(0, T - decaimento·dt). 3) Calcula s = T². 4) Amostra um ruído por eixo em t·f. 5) Multiplica pelo ângulo ou distância máxima e soma à pose base antes de montar a view matrix. Exemplo: um impacto de 0,5 seguido de outro de 0,3 dá T = 0,8 e s = 0,64. Com roll máximo de 10°, o limite do momento é 6,4°. Com T = 0,4 o limite cai para 1,6°, um quarto. Com decaimento de 1 por segundo, T = 0,8 chega a zero em 0,8 s.",
    "problemsSolved": [
      "Como fazer uma explosão ou um golpe parecer pesado na tela?",
      "Como dar a uma câmera virtual o jeito de filmagem feita na mão?",
      "Como somar vários impactos seguidos sem a tela tremer sem controle?"
    ],
    "whenToUse": [
      "Impactos, explosões, disparos e passos pesados que o jogador precisa sentir",
      "Cutscenes e planos que imitam documentário ou câmera na mão",
      "Sinalizar dano ou perigo próximo, com intensidade ligada à distância"
    ],
    "whenNotToUse": [
      "Em VR, onde mover a visão sem o movimento da cabeça causa enjoo",
      "Enquanto o jogador precisa mirar com precisão ou ler texto",
      "Em produtos sem opção de reduzir movimento para pessoas sensíveis"
    ],
    "advantages": [
      "Custa poucas amostras de ruído por quadro",
      "Não altera a lógica de câmera, pois é uma camada somada no fim",
      "Um único valor de trauma controla todos os eixos e acumula eventos"
    ],
    "limitations": [
      "Sortear valores novos a cada quadro muda o resultado conforme o FPS e parece vibração elétrica",
      "Frequência alta demais para a taxa de quadros é mal amostrada e fica picotada",
      "A translação pode levar o near plane para dentro de paredes",
      "O mesmo ângulo parece muito mais forte com FOV estreito ou lente tele"
    ],
    "applications": [
      "Explosões e danos em jogos de ação",
      "Recuo e disparo de armas",
      "Cutscenes com aparência de câmera na mão",
      "Passagem de veículos pesados e terremotos"
    ],
    "technologies": [
      "Unity Cinemachine"
    ],
    "libraries": [
      {
        "name": "Cinemachine",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineBasicMultiChannelPerlin.html"
      }
    ],
    "languages": [
      "JavaScript",
      "C#"
    ],
    "codeExample": "// ruído de valor 1D suave em [-1, 1], determinístico por semente\nconst hash = (i, seed) => {\n  const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;\n  return (s - Math.floor(s)) * 2 - 1;\n};\nconst noise = (x, seed) => {\n  const i = Math.floor(x), f = x - i;\n  const u = f * f * (3 - 2 * f);\n  return hash(i, seed) * (1 - u) + hash(i + 1, seed) * u;\n};\n\n// devolve offsets a somar na câmera só na renderização\nfunction shake(trauma, time, hz = 12) {\n  const s = trauma * trauma;\n  return {\n    yaw: 5 * s * noise(time * hz, 1), // graus\n    pitch: 5 * s * noise(time * hz, 2),\n    roll: 10 * s * noise(time * hz, 3),\n    x: 0.2 * s * noise(time * hz, 4), // metros\n    y: 0.2 * s * noise(time * hz, 5),\n  };\n}\n\nlet trauma = Math.min(1, 0.5 + 0.3); // dois impactos\nconst full = shake(trauma, 0.37);\nconst half = shake(trauma / 2, 0.37);\nconsole.assert(Math.abs(half.roll - full.roll / 4) < 1e-9);\ntrauma = Math.max(0, trauma - 1.0 * 0.5); // decai 1 por segundo\nconsole.assert(Math.abs(trauma - 0.3) < 1e-9);\nconsole.log(full.roll.toFixed(2), shake(0, 0.37).roll === 0);",
    "codeLanguage": "javascript",
    "visualDemoKey": "hitstop",
    "aiBasicPrompt": "Implemente camera shake com trauma em [0, 1]: addTrauma(valor), decaimento linear por segundo, intensidade = trauma², ruído suave com semente por eixo. Aplique como offset na renderização. Com trauma 0, a câmera deve ser idêntica à base.",
    "aiAdvancedPrompt": "Crie um sistema de camera shake. Entradas: pose base, dt, tempo, eventos de impacto com valor e posição. Parâmetros: ângulo máximo por eixo em graus, deslocamento máximo em unidades do mundo, frequência em Hz, decaimento por segundo, raio de atenuação, escala de acessibilidade de 0 a 1. Saída: offsets de yaw, pitch, roll e posição no espaço local da câmera, sem gravar na pose base. Inclua um modo handheld contínuo com três camadas de frequência. Verifique: trauma 0 não altera a pose, metade do trauma dá um quarto da amplitude, mesmo tempo gera mesmo resultado a 30 e 144 FPS.",
    "aiKeywords": [
      "camera shake",
      "trauma shake",
      "handheld camera",
      "perlin noise",
      "screen shake",
      "game feel"
    ],
    "aiCaveats": [
      "Não escreva o offset de volta na pose base: ele acumula e a câmera deriva",
      "Aplique o deslocamento no espaço local da câmera, ou a direção do tremor muda conforme o olhar",
      "Converta graus para radianos quando a API pedir",
      "Indexe o ruído pelo tempo acumulado, e não pela contagem de quadros"
    ],
    "tags": [
      "câmera",
      "animação",
      "game-feel",
      "ruído",
      "ux"
    ],
    "references": [
      {
        "title": "Noise Settings Asset (Cinemachine)",
        "url": "https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineNoiseProfiles.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Cinemachine Basic Multi Channel Perlin component",
        "url": "https://docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachineBasicMultiChannelPerlin.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Video: Sprucing up cameras with math (palestra GDC de Squirrel Eiserloh)",
        "url": "https://gamedeveloper.com/programming/video-sprucing-up-cameras-with-math",
        "kind": "article",
        "sourceName": "Game Developer",
        "verified": true
      }
    ]
  },
  {
    "slug": "chromatic-aberration",
    "name": "Chromatic Aberration",
    "ptName": "Aberração cromática",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Franjas coloridas em bordas de alto contraste, causadas pela dispersão na lente. No render, é imitada lendo R, G e B em posições levemente diferentes.",
    "technicalExplanation": "O índice de refração do vidro varia com o comprimento de onda, então cada cor foca de um jeito. Na aberração axial, o foco muda em profundidade e a franja pode surgir até no centro. Na lateral, a ampliação muda com a cor: a franja é zero no eixo óptico e cresce em direção às bordas. O pós-processamento costuma imitar só a lateral. Para cada canal c, lê a imagem em uvc = centro + (uv - centro) · (1 + kc), com k diferente em R e B e kG = 0. O custo básico é de três leituras de textura por pixel. Variantes suaves usam mais amostras ao longo do deslocamento e as pesam por uma LUT espectral.",
    "howItWorks": "1. Calcule o vetor d do centro da tela até o pixel. 2. Escale d por canal: 1 + k para o vermelho, 1 para o verde, 1 - k para o azul. 3. Leia a cena nas três posições e monte a cor com um canal de cada leitura. Exemplo: em uma tela de 1920 px de largura, com k = 0,004, a borda direita tem d.x = 0,5. A leitura do vermelho se desloca 0,002 em UV, ou 3,84 px, e a do azul o mesmo no sentido oposto. A separação total entre R e B é de 7,68 px. No centro ela é zero.",
    "problemsSolved": [
      "Como deixar o render com cara de imagem captada por uma lente real?",
      "Como criar franjas de cor nas bordas da tela em um impacto, dano ou falha visual?"
    ],
    "whenToUse": [
      "Estética de fotografia ou cinema, com intensidade baixa",
      "Efeitos curtos de impacto, atordoamento ou interferência",
      "Casar elementos 3D com uma filmagem que já tem franjas"
    ],
    "whenNotToUse": [
      "Texto, interface e leitura de dados, que perdem nitidez",
      "Imagens técnicas em que a cor de cada pixel precisa ser fiel",
      "VR, onde o compositor já pré-compensa a aberração das lentes do headset"
    ],
    "advantages": [
      "Implementação curta, em um único passe de tela",
      "Não precisa de profundidade nem de vetores de movimento",
      "Intensidade fácil de animar em tempo real"
    ],
    "limitations": [
      "Com só três amostras, deslocamentos grandes viram cópias separadas em vermelho e azul em vez de um gradiente",
      "Deslocamento fixo em UV muda de tamanho em pixels com a resolução",
      "Perto da borda, a leitura sai do intervalo 0-1 e repete ou estica pixels conforme o modo de wrap",
      "Não reproduz a aberração axial, que depende da distância ao plano de foco"
    ],
    "applications": [
      "Pós-processamento em jogos",
      "Composição de efeitos visuais",
      "Simulação de câmera e lente",
      "Feedback de dano na tela"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "Unity"
    ],
    "libraries": [
      {
        "name": "Unity Post Processing",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.postprocessing@3.4/manual/Chromatic-Aberration.html"
      },
      {
        "name": "AMD FidelityFX Lens",
        "ecosystem": "C++/HLSL",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/techniques/lens/"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Aberração lateral: cada canal usa uma ampliação um pouco diferente\nfunction channelUV(u, v, k) {\n  const dx = u - 0.5;\n  const dy = v - 0.5;\n  return [0.5 + dx * (1 + k), 0.5 + dy * (1 + k)];\n}\n\nfunction sampleUVs(u, v, strength) {\n  return {\n    r: channelUV(u, v, strength),\n    g: [u, v],\n    b: channelUV(u, v, -strength),\n  };\n}\n\nconst width = 1920;\nconst edge = sampleUVs(1.0, 0.5, 0.004);\nconst center = sampleUVs(0.5, 0.5, 0.004);\nconst fringePx = (edge.r[0] - edge.b[0]) * width;\n\nconsole.assert(Math.abs(fringePx - 7.68) < 1e-9, \"franja na borda\");\nconsole.assert(center.r[0] === center.b[0], \"centro sem franja\");\nconsole.log(\"Separação R-B na borda:\", fringePx.toFixed(2), \"px\");",
    "codeLanguage": "javascript",
    "visualDemoKey": "lens",
    "aiBasicPrompt": "Crie um shader de pós-processamento de aberração cromática radial. Entrada: textura da cena e uniform strength. Saída: cor com R e B lidos em escalas opostas a partir do centro. Com strength = 0 a imagem deve sair idêntica.",
    "aiAdvancedPrompt": "Implemente um passe de aberração cromática lateral. Entradas: textura da cena, resolução, strength definido como fração da meia largura, e número de amostras N de 3 a 16. Distribua as N amostras ao longo de d = uv - centro, entre escalas 1 - strength e 1 + strength, pese cada uma por uma curva espectral e normalize os pesos por canal. Use clamp na amostragem. Critérios: uma cena branca uniforme permanece branca, o centro não muda, strength = 0 devolve a imagem original e a franja na borda mede strength × largura pixels entre os extremos.",
    "aiKeywords": [
      "color fringing",
      "dispersion",
      "lateral chromatic aberration",
      "radial offset",
      "spectral LUT",
      "post-processing shader"
    ],
    "aiCaveats": [
      "Aplicar o mesmo deslocamento em toda a tela ignora que a franja lateral é zero no centro",
      "Se não normalizar os pesos espectrais por canal, a imagem muda de cor mesmo em áreas planas",
      "Calcular d em UV sem pensar no aspecto muda o formato do falloff se ele depender do raio",
      "Ler e escrever no mesmo render target no passe causa feedback loop no WebGL"
    ],
    "tags": [
      "pós-processamento",
      "câmera",
      "óptica",
      "shaders",
      "cor"
    ],
    "references": [
      {
        "title": "Chromatic aberration",
        "url": "https://en.wikipedia.org/wiki/Chromatic_aberration",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": true
      },
      {
        "title": "Chromatic Aberration",
        "url": "https://docs.unity3d.com/Packages/com.unity.postprocessing@3.4/manual/Chromatic-Aberration.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "FidelityFX Lens",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/techniques/lens/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      }
    ]
  },
  {
    "slug": "vignette",
    "name": "Vignette",
    "ptName": "Vinheta",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Escurecimento gradual da imagem em direção aos cantos, que imita a queda de luz na periferia de uma lente. Em render, é um fator radial multiplicado na cor.",
    "technicalExplanation": "Cada pixel recebe um fator que vale 1 no centro e cai com a distância até ele: saída = cor × fator. A queda natural de uma lente ideal segue a lei cos⁴: E(θ) = E(0) × cos⁴θ, onde θ é o ângulo fora do eixo. Com r = distância no sensor até o centro e f = distância focal, com foco no infinito, tan θ = r/f e o fator é 1/(1 + (r/f)²)². Lentes curtas escurecem mais os cantos. Lentes reais fogem dessa lei, porque somam bloqueio pelo corpo da lente (vinheta óptica) e por parasol ou filtro (vinheta mecânica). Muitos efeitos artísticos trocam a física por um smoothstep sobre o raio, com intensidade e suavidade livres. Como é luz a menos, a multiplicação deve ocorrer em cor linear.",
    "howItWorks": "1) Converta a UV do pixel em posição relativa ao centro. 2) Corrija pela proporção da tela, para escolher entre um círculo e uma elipse. 3) Calcule o fator pelo cos⁴ ou por uma curva sobre o raio. 4) Misture: fator = 1 + (fator - 1) × intensidade. 5) Multiplique o RGB linear antes do tone mapping. Exemplo: sensor de 36 × 24 mm, canto a 21,63 mm do centro. Com f = 24 mm, (r/f)² ≈ 0,8125 e o fator ≈ 0,304, perda de 1,72 stop. Com f = 50 mm, o fator ≈ 0,710, perda de 0,50 stop.",
    "problemsSolved": [
      "Como faço o olhar ir para o centro da cena sem mexer na iluminação?",
      "Como deixo um render com cara de foto tirada por uma lente de verdade?",
      "Como removo os cantos escuros de fotos antes de juntar um panorama?"
    ],
    "whenToUse": [
      "Câmeras cinematográficas ou fotorrealistas que simulam uma lente",
      "Guiar a atenção em cenas, cutscenes ou visualizadores de produto",
      "Indicar estado em jogos, como dano ou foco, com cor e intensidade animadas"
    ],
    "whenNotToUse": [
      "Interfaces, texto e HUD, que perdem contraste nos cantos",
      "Imagens usadas para medição ou comparação de cor",
      "Sobre vídeo que já traz a vinheta da lente original, pois o efeito dobra"
    ],
    "advantages": [
      "Custo de poucas operações por pixel, sem amostrar vizinhos",
      "Pode entrar no mesmo passe de outros efeitos de cor",
      "O modelo cos⁴ se ajusta sozinho à distância focal e ao sensor"
    ],
    "limitations": [
      "Aplicada em valores sRGB, a mesma fórmula gera outra queda de luz",
      "Em 8 bits, o degradê suave pode mostrar faixas (banding) sem dithering",
      "Calculada sobre a UV sem correção de proporção, vira elipse em telas largas",
      "O cos⁴ descreve uma lente ideal e não reproduz a vinheta óptica de uma lente específica"
    ],
    "applications": [
      "Pós-processamento em jogos e motores 3D",
      "Simulação de câmera física em render",
      "Correção de fotos e costura de panoramas",
      "Calibração de câmeras em visão computacional"
    ],
    "technologies": [
      "GLSL",
      "WGSL",
      "HLSL"
    ],
    "libraries": [
      {
        "name": "Unity URP Vignette",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@16.0/manual/post-processing-vignette.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Fator cos^4 de um pixel. u e v vão de -1 a 1 sobre o sensor (mm).\nfunction vignette(u, v, focal, width = 36, height = 24, strength = 1) {\n  const x = u * width / 2;\n  const y = v * height / 2;\n  const tan2 = (x * x + y * y) / (focal * focal);\n  const cos4 = 1 / ((1 + tan2) * (1 + tan2));\n  return 1 + (cos4 - 1) * strength;\n}\n\n// A cor precisa estar em espaço linear.\nfunction apply(rgb, factor) {\n  return rgb.map((c) => c * factor);\n}\n\nconst wide = vignette(1, 1, 24);\nconst normal = vignette(1, 1, 50);\nconsole.assert(vignette(0, 0, 24) === 1, \"centro sem perda\");\nconsole.assert(Math.abs(wide - 0.304) < 0.001, \"canto em 24 mm\");\nconsole.assert(Math.abs(normal - 0.710) < 0.001, \"canto em 50 mm\");\nconsole.log(apply([1, 0.5, 0.25], wide), -Math.log2(wide), \"stops\");",
    "codeLanguage": "javascript",
    "visualDemoKey": "lens",
    "aiBasicPrompt": "Crie um passe de vinheta em fragment shader. Entradas: textura HDR linear, intensidade de 0 a 1 e proporção da tela. Saída: cor linear escurecida nos cantos, com forma circular. Verifique que o centro fica igual à entrada e que intensidade 0 não muda nada.",
    "aiAdvancedPrompt": "Implemente vinheta física em um fragment shader, no passe HDR antes do tone mapping. Entradas: textura linear, largura e altura do sensor em mm, distância focal em mm e intensidade de 0 a 1. Converta a UV em posição no sensor, calcule fator = 1/(1 + (r/f)²)² e misture com 1 pela intensidade. Saída: RGB linear e alpha preservado. Critérios: centro com fator 1; em sensor 36 × 24 mm, o canto dá cerca de 0,304 com 24 mm e 0,710 com 50 mm; o resultado não muda com a resolução.",
    "aiKeywords": [
      "vignette",
      "cos4 falloff",
      "lens falloff",
      "natural vignetting",
      "radial falloff",
      "post-processing"
    ],
    "aiCaveats": [
      "Confira o espaço de cor: a multiplicação deve ser em linear, antes da conversão para sRGB",
      "Não misture unidades: raio no sensor e distância focal precisam estar ambos em mm",
      "A UV vai de 0 a 1: subtraia 0,5 e escale pelo sensor, senão o centro fica no canto",
      "smoothstep com edge0 maior ou igual a edge1 tem resultado indefinido em GLSL"
    ],
    "tags": [
      "pós-processamento",
      "câmera",
      "óptica",
      "luz",
      "shaders"
    ],
    "references": [
      {
        "title": "Mount and aperture vignetting",
        "url": "https://www.opto-e.com/en/basics/vignetting",
        "kind": "article",
        "sourceName": "Opto Engineering",
        "verified": true
      },
      {
        "title": "Vignette and Exposure Calibration and Compensation",
        "url": "https://grail.cs.washington.edu/projects/vignette/vign.iccv05.pdf",
        "kind": "paper",
        "sourceName": "Goldman e Chen, ICCV 2005",
        "verified": true
      },
      {
        "title": "Vignette (Universal Render Pipeline)",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@16.0/manual/post-processing-vignette.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "film-grain",
    "name": "Film Grain",
    "ptName": "Granulação de filme",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Ruído animado, modulado pela luminância, que imita o grão de filme de haletos de prata. Entra no pós-processamento, em geral depois do tone mapping.",
    "technicalExplanation": "No filme, a imagem é formada por grãos de tamanho e posição aleatórios. A textura vem da própria imagem, e não de uma camada sobreposta. Newson et al. modelam isso com um modelo booleano: discos com centros sorteados por um processo de Poisson. Para um tom u entre 0 e 1 e discos de raio r, a densidade é λ = ln(1/(1-u)) / (π r²). Num ponto, a cobertura vale 0 ou 1, com variância u(1-u): zero no preto e no branco, máxima no meio. Em tempo real, usa-se a aproximação saída = cor + intensidade * w(L) * n, em que n é ruído de média zero, L é a luminância e w é a curva de resposta. O custo é uma passada em tela cheia, O(pixels).",
    "howItWorks": "1. Aplique tone mapping e color grading.\n2. Gere um ruído n em [-0,5; 0,5] por célula de grão, com semente que muda a cada quadro.\n3. Calcule a luminância L do pixel.\n4. Calcule o peso, por exemplo w = 2√(L(1-L)).\n5. Some intensidade * w * n à cor e limite a [0, 1].\nExemplo com intensidade 0,04 e n = 0,5: em L = 0,5, w = 1 e a saída é 0,52. Em L = 0,1, w = 0,6 e a saída é 0,112.",
    "problemsSolved": [
      "Como faço meu render parecer filmado em película?",
      "Como quebrar o aspecto liso e digital de uma imagem gerada por computador?"
    ],
    "whenToUse": [
      "Direção de arte que pede aparência de filme analógico",
      "Compor CGI sobre material filmado que já tem grão",
      "Restaurar o grão removido por redução de ruído ou compressão"
    ],
    "whenNotToUse": [
      "Texto pequeno, interfaces e visualização de dados, onde o ruído reduz a legibilidade",
      "Vídeo com bitrate baixo, porque o ruído novo a cada quadro é caro de codificar",
      "Quando o único objetivo é esconder banding: basta dithering com amplitude de cerca de 1 nível de quantização"
    ],
    "advantages": [
      "Custo fixo por pixel, independente da cena",
      "Dá textura a gradientes e superfícies lisas",
      "A curva de resposta controla onde o grão aparece"
    ],
    "limitations": [
      "Ruído somado por pixel muda de tamanho aparente com a resolução: defina o grão em relação à altura da imagem",
      "Se entrar antes de TAA ou upscaling temporal, o histórico borra o grão ou deixa rastros",
      "O corte em [0, 1] desloca a média perto do preto e do branco quando o peso não cai a zero",
      "O modelo físico usa simulação de Monte Carlo por pixel e é muito mais caro que somar ruído"
    ],
    "applications": [
      "Pós-processamento de jogos",
      "Composição de VFX com plates filmadas",
      "Correção de cor e finalização de vídeo",
      "Filtros de foto com estilo analógico"
    ],
    "visualDemoKey": "lens",
    "aiBasicPrompt": "Escreva um fragment shader de film grain que recebe a imagem já com tone mapping, o índice do quadro e uma intensidade. Some ruído de média zero pesado pela luminância. Critério: com intensidade 0 a saída é igual à entrada, e a média de um cinza 0,5 não muda mais que 1/255.",
    "aiAdvancedPrompt": "Implemente uma passada de film grain depois do tone mapping e do TAA. Entradas: cor em espaço de exibição, resolução, índice do quadro, intensidade, tamanho do grão relativo à altura da imagem e expoente da curva de resposta. Calcule L com pesos Rec. 709, gere ruído por célula de grão com hash inteiro e semente por quadro, e aplique w(L) = (4L(1-L))^expoente. Saída: cor limitada a [0, 1]. Verifique: intensidade 0 é identidade, o grão ocupa a mesma fração da tela em 1080p e 4K, e o desvio padrão medido em cinza 0,5 é maior que em 0,05 e 0,95.",
    "aiCaveats": [
      "Semente baseada em tempo em float perde precisão após sessões longas: use o índice do quadro como inteiro",
      "Hash com sin() em GLSL varia entre GPUs e pode mostrar padrões",
      "Aplicar em HDR linear antes do tone mapping muda a força do grão com a exposição",
      "Somar ruído não reproduz o modelo físico de grãos, só a aparência aproximada"
    ],
    "technologies": [
      "GLSL",
      "WebGL",
      "Unity"
    ],
    "libraries": [
      {
        "name": "Unity URP Film Grain",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Manual/urp/Post-Processing-Film-Grain.html"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Grao em um pixel: ruido com media zero, pesado pela luminancia\nfunction hash(x, y, frame) {\n  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(frame, 1274126177);\n  h = Math.imul(h ^ (h >>> 13), 1103515245);\n  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;\n}\n\n// 1 nos meios-tons, 0 no preto e no branco\nconst weight = (l) => 2 * Math.sqrt(l * (1 - l));\n\nfunction grain(value, noise, intensity) {\n  const out = value + intensity * weight(value) * noise;\n  return Math.min(1, Math.max(0, out));\n}\n\nconsole.assert(Math.abs(grain(0.5, 0.5, 0.04) - 0.52) < 1e-9);\nconsole.assert(Math.abs(grain(0.1, 0.5, 0.04) - 0.112) < 1e-9);\nconsole.assert(grain(0, 0.5, 0.04) === 0);\n\nlet sum = 0;\nconst n = 10000;\nfor (let i = 0; i < n; i++) sum += grain(0.5, hash(i % 100, Math.floor(i / 100), 1) - 0.5, 0.04);\nconsole.assert(Math.abs(sum / n - 0.5) < 0.001);\nconsole.log(grain(0.5, 0.5, 0.04), grain(0.1, 0.5, 0.04), sum / n);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "film grain",
      "photographic grain",
      "dithering noise",
      "silver halide",
      "luminance response",
      "post-processing"
    ],
    "tags": [
      "pós-processamento",
      "shaders",
      "ruído",
      "cinematografia",
      "renderização"
    ],
    "references": [
      {
        "title": "Realistic Film Grain Rendering",
        "url": "https://ipol.im/pub/art/2017/192",
        "kind": "paper",
        "sourceName": "IPOL",
        "verified": true
      },
      {
        "title": "Film Grain",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@15.0/manual/Post-Processing-Film-Grain.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "lens-distortion",
    "name": "Lens Distortion",
    "ptName": "Distorção de lente",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Curva a imagem em barril ou almofada deslocando cada ponto em função da distância ao centro. Serve para imitar lentes ou para corrigir fotos de câmeras reais.",
    "technicalExplanation": "Com coordenadas centradas no eixo óptico e divididas pela distância focal em pixels, o modelo de Brown-Conrady calcula xd = x·(1 + k1·r² + k2·r⁴ + k3·r⁶), mais termos tangenciais p1 e p2 para lentes descentradas; yd é análogo. No sentido ideal para distorcido, k1 < 0 dá barril e k1 > 0 dá almofada. Um shader percorre os pixels de saída e calcula de onde ler, então aplica o mapa ao contrário: ali um k positivo na coordenada de leitura produz barril. A inversa não tem fórmula simples no caso geral e costuma ser obtida por iteração. O raio distorcido precisa crescer com r, senão a imagem dobra sobre si mesma. Com apenas k1 = -0,2, isso ocorre a partir de r ≈ 1,29.",
    "howItWorks": "1. Converta o UV em coordenadas centradas e corrija o aspect ratio, para o raio ser circular.\n2. Calcule r² = x² + y².\n3. Multiplique a coordenada por s = 1 + k1·r² + k2·r⁴. Nesta leitura, k1 > 0 dá barril.\n4. Volte para UV e leia a textura da cena nesse ponto.\n5. Trate leituras fora de [0,1] com zoom, recorte ou renderização com margem.\nExemplo no sentido ideal para distorcido: com k1 = -0,2, um ponto ideal em r = 0,5 vai para 0,475 e um em r = 1 vai para 0,8. Para desfazer 0,475, itere r = rd / (1 + k1·r²) a partir de rd: 0,4974, 0,4997, 0,5000.",
    "problemsSolved": [
      "Como faço meu render parecer filmado com uma grande angular ou uma GoPro?",
      "Por que as linhas retas da minha foto aparecem curvas e como endireito?",
      "Como alinho objetos 3D sobre o vídeo de uma câmera real?"
    ],
    "whenToUse": [
      "Imitar lentes em cinemática, câmera de segurança, mira ou visor",
      "Compor CG sobre filmagem com lente calibrada",
      "Pré-distorcer a imagem para compensar a óptica de um visor de realidade virtual"
    ],
    "whenNotToUse": [
      "Interfaces e texto que precisam ficar nítidos e retos",
      "Olho de peixe perto de 180°, que pede modelo baseado no ângulo do raio",
      "Cenas em que a mira ou o clique precisam coincidir com a tela e você não vai distorcer as coordenadas junto"
    ],
    "advantages": [
      "Custa uma leitura de textura por pixel em um passe de tela cheia",
      "Poucos coeficientes, que podem vir de calibração real",
      "Um único parâmetro k1 já cobre o efeito artístico básico"
    ],
    "limitations": [
      "A reamostragem borra onde a imagem é ampliada",
      "Gerar barril ou corrigir almofada deixa bordas sem dados, que exigem zoom ou margem renderizada",
      "Coeficientes calibrados valem para um zoom e foco, e a normalização precisa ser a mesma da calibração",
      "Fora da faixa calibrada o polinômio pode dobrar a imagem"
    ],
    "applications": [
      "Pós-processamento em jogos",
      "Efeitos visuais e matchmove",
      "Realidade aumentada",
      "Visão computacional e fotogrametria",
      "Visores de realidade virtual"
    ],
    "visualDemoKey": "lens",
    "aiBasicPrompt": "Escreva um fragment shader de distorção de lente. Entradas: textura da cena, resolução e k (-0,3 a 0,3). Centre o UV com altura de -0,5 a 0,5, corrija o aspect ratio, leia em uv_centrado·(1 + k·r²) e devolva a cor. Com k = 0 a saída deve ser idêntica à entrada; k > 0 deve gerar barril.",
    "aiAdvancedPrompt": "Implemente distorção Brown-Conrady (k1, k2, p1, p2, k3) como passe de tela cheia. Entradas: cena em HDR, fx, fy, cx, cy em pixels e os coeficientes no sentido ideal para distorcido. Como o shader parte do pixel distorcido, inverta o modelo por iteração com número configurável de passos, ou gere um mapa de UV uma vez e reutilize. Calcule o zoom mínimo que elimina bordas vazias. Saída: imagem e função CPU que distorce pontos para UI e picking. Critério: distorcer e depois inverter uma grade de pontos retorna à origem com erro menor que 0,1 pixel.",
    "aiCaveats": [
      "O sinal de k se inverte entre distorcer pontos e calcular a coordenada de leitura no shader",
      "Coeficientes do OpenCV usam coordenadas divididas por fx e fy, não UV de 0 a 1",
      "A ordem no vetor do OpenCV é k1, k2, p1, p2, k3",
      "A iteração de ponto fixo pode divergir com distorção forte ou longe do centro"
    ],
    "technologies": [
      "GLSL",
      "WebGL",
      "WebGPU",
      "OpenCV"
    ],
    "libraries": [
      {
        "name": "OpenCV",
        "ecosystem": "C++/Python",
        "url": "https://docs.opencv.org/4.10.0/d9/d0c/group__calib3d.html"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript",
      "Python",
      "C++"
    ],
    "codeExample": "const k1 = -0.2; // negativo: barril (ideal -> distorcido)\nconst k2 = 0;\n\nfunction distort(x, y) {\n  const r2 = x * x + y * y;\n  const s = 1 + k1 * r2 + k2 * r2 * r2;\n  return [x * s, y * s];\n}\n\nfunction undistort(xd, yd, steps = 8) {\n  let x = xd, y = yd;\n  for (let i = 0; i < steps; i++) {\n    const r2 = x * x + y * y;\n    const s = 1 + k1 * r2 + k2 * r2 * r2;\n    x = xd / s;\n    y = yd / s;\n  }\n  return [x, y];\n}\n\nconst d = distort(0.3, 0.4); // r = 0.5\nconsole.assert(Math.abs(Math.hypot(...d) - 0.475) < 1e-12);\nconst u = undistort(...d);\nconsole.assert(Math.hypot(u[0] - 0.3, u[1] - 0.4) < 1e-6);\nconsole.log(d, u);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "barrel distortion",
      "pincushion",
      "Brown-Conrady",
      "radial distortion",
      "tangential distortion",
      "undistort",
      "camera calibration"
    ],
    "tags": [
      "pós-processamento",
      "câmera",
      "óptica",
      "shaders",
      "geometria"
    ],
    "references": [
      {
        "title": "Precise Radial Un-distortion of Images (Mallon, Whelan)",
        "url": "https://doras.dcu.ie/4641/1/icpr_2004a.pdf",
        "kind": "paper",
        "sourceName": "DCU DORAS (ICPR 2004)",
        "verified": true
      },
      {
        "title": "Neural Camera Models",
        "url": "https://arxiv.org/pdf/2208.12903",
        "kind": "paper",
        "sourceName": "arXiv",
        "verified": true
      }
    ]
  },
  {
    "slug": "sharpening",
    "name": "Sharpening",
    "ptName": "Realce de Nitidez",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Filtro que aumenta o contraste local nas bordas para a imagem parecer mais nítida, usado depois de TAA ou upscaling. Não recupera detalhe que se perdeu.",
    "technicalExplanation": "O filtro compara cada pixel com sua vizinhança e soma a diferença de volta. No unsharp mask: saída = original + quantidade × (original − desfocada). Isso amplifica altas frequências, inclusive ruído, e cria halos quando o ganho é alto. O CAS da AMD usa um núcleo em cruz com peso negativo w nos 4 vizinhos: saída = (e + w·(b+d+f+h)) / (1 + 4w). O peso vem do contraste local: A = √(min(mn, 1−mx) / mx), com mn e mx da vizinhança, e w = −A / lerp(8, 5, nitidez). Onde o contraste já é alto ou o sinal está perto de 0 ou 1, A cai e o realce diminui. O custo é fixo por pixel e não depende de histórico.",
    "howItWorks": "1. Rode depois do tone mapping, com cor linear entre 0 e 1. 2. Leia o pixel e seus vizinhos. 3. Meça mínimo e máximo locais. 4. Calcule o peso negativo. 5. Combine, normalize e limite a saída. Exemplo CAS, canal único: e = 0,6, vizinhos 0,4, 0,4, 0,6 e 0,6, nitidez 0. mn = 0,4, mx = 0,6, A = √(0,4/0,6) ≈ 0,816, w = −A/8 ≈ −0,102. Saída = (0,6 − 0,102×2,0) / (1 − 0,408) ≈ 0,669. O lado claro da borda ficou mais claro.",
    "problemsSolved": [
      "Como deixar a imagem menos borrada depois do anti-aliasing temporal?",
      "Como compensar a suavidade de renderizar em resolução menor e ampliar?"
    ],
    "whenToUse": [
      "Depois de TAA, que suaviza detalhes ao acumular quadros",
      "Depois de um upscaler espacial ou de resolução dinâmica",
      "Em cenas com texturas finas vistas a uma distância média"
    ],
    "whenNotToUse": [
      "Em imagem com ruído ou granulação forte, que o filtro amplifica",
      "Quando o upscaler já aplica sua própria passada de nitidez",
      "Para consertar desfoque grande de foco ou de movimento"
    ],
    "advantages": [
      "Passada única sobre a imagem, sem histórico nem vetores de movimento",
      "A variante adaptativa ao contraste reduz o clipping em bordas fortes",
      "O usuário pode regular a intensidade em um único controle"
    ],
    "limitations": [
      "Intensidade alta gera halos claros e escuros nas bordas",
      "Amplifica ruído, serrilhado residual e cintilação",
      "Aplicado em HDR sem limite, pixels muito brilhantes produzem anéis e valores negativos",
      "Não reconstrói informação perdida na amostragem"
    ],
    "applications": [
      "Passada final de jogos com TAA",
      "Saída de upscaling espacial, como o RCAS do FSR 1",
      "Revelação e exportação de fotos",
      "Visualização em tempo real no navegador"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WGSL",
      "compute shader"
    ],
    "libraries": [
      {
        "name": "FidelityFX CAS",
        "ecosystem": "HLSL/GLSL",
        "url": "https://github.com/GPUOpen-Effects/FidelityFX-CAS"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Borda 1D: unsharp mask contra o peso adaptativo do CAS\nconst sinal = [0.4, 0.4, 0.4, 0.6, 0.6, 0.6];\nconst em = (v, i) => v[Math.max(0, Math.min(v.length - 1, i))];\n\nfunction unsharp(v, amount) {\n  return v.map((x, i) => {\n    const blur = (em(v, i - 1) + 2 * x + em(v, i + 1)) / 4;\n    return x + amount * (x - blur);\n  });\n}\n\n// centro e, vizinhos em cruz b d f h, valores lineares em [0, 1]\nfunction cas(e, [b, d, f, h], sharpness) {\n  const mn = Math.min(b, d, e, f, h);\n  const mx = Math.max(b, d, e, f, h);\n  const amp = Math.sqrt(Math.min(1, Math.min(mn, 1 - mx) / Math.max(mx, 1e-5)));\n  const w = -amp / (8 - 3 * sharpness);\n  const out = (e + w * (b + d + f + h)) / (1 + 4 * w);\n  return Math.min(1, Math.max(0, out));\n}\n\nconst u = unsharp(sinal, 1);\nconsole.assert(Math.abs(u[2] - 0.35) < 1e-9 && Math.abs(u[3] - 0.65) < 1e-9);\nconst c = cas(0.6, [0.4, 0.4, 0.6, 0.6], 0);\nconsole.assert(Math.abs(c - 0.669) < 0.001);\nconsole.assert(cas(0.6, [0, 0, 1, 1], 1) === 0.6); // sem folga, sem realce\nconsole.log(u.map((x) => x.toFixed(2)).join(\" \"), c.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva um shader de pós-processamento de nitidez com unsharp mask 3×3. Entrada: textura de cor em [0,1] e uniform amount. Saída: cor com alfa preservado e limitada a [0,1]. Com amount = 0 a saída deve ser idêntica à entrada.",
    "aiAdvancedPrompt": "Implemente uma passada de contrast adaptive sharpening (CAS) sem upscaling. Entrada: textura linear em [0,1] após tone mapping e uniform sharpness em [0,1]. Para cada pixel, leia o centro e os 4 vizinhos em cruz por texelFetch, com coordenadas limitadas às bordas da textura, calcule mn e mx, A = sqrt(clamp(min(mn, 1−mx)/mx, 0, 1)) com proteção para mx = 0, w = −A/mix(8, 5, sharpness), saída = clamp((e + w·soma)/(1 + 4w), 0, 1). Converta para sRGB só depois. Verifique: área lisa fica inalterada e não surgem NaN em pixels pretos.",
    "aiKeywords": [
      "unsharp mask",
      "CAS",
      "contrast adaptive sharpening",
      "RCAS",
      "sharpening shader",
      "TAA blur",
      "halo artifacts",
      "post-processing"
    ],
    "aiCaveats": [
      "CAS espera entrada linear; em sRGB ou gamma 2.2 o filtro funciona mal",
      "Trate mx = 0 antes de dividir, ou pixels pretos geram NaN",
      "Coloque o film grain depois da nitidez, senão o filtro amplifica o grão",
      "Use o tamanho do texel da textura de entrada, não o do canvas em pixels CSS"
    ],
    "tags": [
      "pós-processamento",
      "renderização",
      "shaders",
      "gpu",
      "web-3d"
    ],
    "references": [
      {
        "title": "AMD FidelityFX Contrast Adaptive Sharpening (CAS)",
        "url": "https://gpuopen.com/fidelityfx-cas/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      },
      {
        "title": "ffx_cas.h, FidelityFX CAS",
        "url": "https://github.com/GPUOpen-Effects/FidelityFX-CAS/blob/master/ffx-cas/ffx_cas.h",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      },
      {
        "title": "Unsharp Filter",
        "url": "https://homepages.inf.ed.ac.uk/rbf/HIPR2/unsharp.htm",
        "kind": "article",
        "sourceName": "HIPR2, University of Edinburgh",
        "verified": true
      }
    ]
  },
  {
    "slug": "physical-camera",
    "name": "Physical Camera",
    "ptName": "Câmera física",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Define a exposição da imagem com os controles de uma câmera real: abertura em f-stops, tempo de obturador em segundos e sensibilidade ISO.",
    "technicalExplanation": "A cena é calculada em unidades fotométricas, com luminância L em cd/m². A câmera converte três ajustes em um número: EV100 = log2(N²/t × 100/S), com N o f-number, t o tempo em segundos e S o ISO. Na calibração por saturação usada pelo Filament, a luminância que satura o sensor é Lmax = 1,2 × 2^EV100, e o pixel recebe L / Lmax antes do tone mapping. Cada 1 EV (um stop) dobra ou divide por dois a luz. Como N entra ao quadrado, um stop de abertura multiplica N por √2. Os mesmos ajustes também alimentam efeitos: N controla a profundidade de campo, t o motion blur e S o ruído, se o motor ligar essas relações.",
    "howItWorks": "1. Ilumine a cena com intensidades em unidades físicas. 2. Leia N, t e S. 3. Calcule EV100. Com f/16, 1/100 s e ISO 100: log2(256 × 100) ≈ 14,64. 4. Obtenha o fator 1 / (1,2 × 2^EV100), aqui ≈ 1/30720. 5. Multiplique a cor HDR linear pelo fator: 4000 cd/m² vira ≈ 0,130. 6. Aplique tone mapping e converta para o espaço de saída. Trocar para f/8 e 1/400 s mantém o EV100 e o brilho, mas reduz a profundidade de campo.",
    "problemsSolved": [
      "Como usar na cena 3D os mesmos ajustes que um fotógrafo usaria no set?",
      "Como manter sol e lâmpadas com intensidades reais sem a imagem estourar ou ficar preta?",
      "Como clarear a imagem em exatamente um stop sem mexer nas luzes?"
    ],
    "whenToUse": [
      "Cenas com luzes em lux, lumens ou candelas.",
      "Visualização de arquitetura ou produto que precisa casar com fotos reais.",
      "Cinemáticas em que o artista pensa em abertura, obturador e ISO."
    ],
    "whenNotToUse": [
      "Jogos estilizados com luzes em valores arbitrários, onde um multiplicador de exposição basta.",
      "Cenas que mudam muito de brilho sem controle do artista: prefira exposição automática."
    ],
    "advantages": [
      "Valores de luz e de câmera podem vir de tabelas e fotos de referência.",
      "A iluminação fica fixa enquanto se ajusta só a câmera.",
      "Os mesmos parâmetros podem dirigir exposição, desfoque de foco e de movimento."
    ],
    "limitations": [
      "Luzes sem unidades físicas com EV100 perto de 14 resultam em tela quase preta.",
      "Valores como o do sol em um alvo de meia precisão (16 bits) podem estourar; aplique a exposição antes de gravar o buffer.",
      "O ruído de ISO alto não aparece sozinho: precisa de um passe de grain.",
      "A calibração varia entre motores (constantes de lente e medidor), então o mesmo EV100 pode dar brilhos diferentes."
    ],
    "applications": [
      "Visualização arquitetônica com sol e céu físicos.",
      "Configuradores e render de produto.",
      "Cinemáticas e produção virtual.",
      "Modo foto em jogos."
    ],
    "technologies": [
      "Filament",
      "Godot",
      "PBR",
      "HDR"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++ / Android / WebGL",
        "url": "https://github.com/google/filament"
      },
      {
        "name": "Godot CameraAttributesPhysical",
        "ecosystem": "Godot",
        "url": "https://docs.godotengine.org/en/stable/classes/class_cameraattributesphysical.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "C++"
    ],
    "codeExample": "const ev100 = (n, t, iso) => Math.log2((n * n / t) * (100 / iso));\n// fator que leva luminancia (cd/m2) para o intervalo do sensor\nconst exposure = ev => 1 / (1.2 * Math.pow(2, ev));\n\n// regra Sunny 16: f/16, 1/100 s, ISO 100\nconst sunny = ev100(16, 1 / 100, 100);\nconsole.assert(Math.abs(sunny - 14.644) < 0.001, \"EV100 de sol\");\n\n// abrir 2 stops (f/8) e encurtar o obturador 2 stops mantem o EV\nconst same = ev100(8, 1 / 400, 100);\nconsole.assert(Math.abs(same - sunny) < 1e-9, \"reciprocidade\");\n\n// dobrar o ISO dobra o fator de exposicao\nconst ratio = exposure(ev100(16, 1 / 100, 200)) / exposure(sunny);\nconsole.assert(Math.abs(ratio - 2) < 1e-9, \"ISO\");\n\nconst grayCard = 4000; // cd/m2\nconst pixel = grayCard * exposure(sunny);\nconsole.log(sunny.toFixed(2), pixel.toFixed(3));",
    "codeLanguage": "javascript",
    "visualDemoKey": "depth-of-field",
    "aiBasicPrompt": "Implemente exposição de câmera física: entradas f-number, tempo de obturador em segundos e ISO; saída um fator que multiplica a cor HDR linear antes do tone mapping. Teste: dobrar o ISO dobra o fator.",
    "aiAdvancedPrompt": "Adicione uma câmera física ao meu renderizador. Entradas: N (f-number), t (segundos), S (ISO) e compensação EC em stops. Calcule EV100 = log2(N²/t × 100/S) - EC e exposure = 1 / (1,2 × 2^EV100). Aplique no HDR linear antes de bloom e tone mapping, ou na própria iluminação se o alvo for de 16 bits. Liste quais luzes estão em unidades físicas e converta as demais. Verifique: f/16, 1/100 s, ISO 100 dá EV100 ≈ 14,64; f/8 a 1/400 s dá a mesma imagem.",
    "aiKeywords": [
      "exposure triangle",
      "f-number",
      "ISO",
      "EV100",
      "shutter speed",
      "aperture",
      "photometric units",
      "exposure compensation"
    ],
    "aiCaveats": [
      "t é em segundos: 1/125 s é 0,008, e passar 125 inverte o resultado.",
      "Aplicar a exposição duas vezes (na luz e no pós) escurece a imagem.",
      "A exposição vem em espaço linear, nunca depois da conversão para sRGB.",
      "No Godot, exposure_shutter_speed é o inverso do tempo (100 significa 1/100 s)."
    ],
    "tags": [
      "câmera",
      "renderização",
      "hdr",
      "luz",
      "pbr",
      "pós-processamento"
    ],
    "references": [
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/Filament.md.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      },
      {
        "title": "Moving Frostbite to PBR",
        "url": "https://blog.selfshadow.com/publications/s2014-shading-course/frostbite/s2014_pbs_frostbite_slides.pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2014 (Lagarde, de Rousiers)",
        "verified": true
      },
      {
        "title": "CameraAttributesPhysical",
        "url": "https://docs.godotengine.org/en/stable/classes/class_cameraattributesphysical.html",
        "kind": "docs",
        "sourceName": "Godot Engine",
        "verified": true
      }
    ]
  },
  {
    "slug": "cine-camera",
    "name": "Cine Camera",
    "ptName": "Câmera de cinema virtual",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Câmera virtual descrita como uma de cinema: gate do sensor em mm, lente, squeeze anamórfico, proporção de quadro e ângulo de obturador definem enquadramento e rastro de movimento.",
    "technicalExplanation": "Os parâmetros de set viram duas saídas do renderizador: a projeção e o tempo de exposição. O gate w x h (filmback) e a focal f, em mm, dão o campo de visão: hFOV = 2·atan(w·s / (2f)) e vFOV = 2·atan(h / (2f)), com s = squeeze da lente anamórfica (1 em lente esférica). A imagem desqueezada tem proporção (w·s)/h. Se ela difere da proporção de saída, é preciso escolher entre cortar, adicionar barras ou mostrar mais cena. O obturador em ângulo é uma fração do quadro: t = (ângulo / 360) / fps. A 180° e 24 fps, t = 1/48 s, e o motion blur cobre metade do deslocamento entre dois quadros. Mudar o fps mantém essa fração. O ângulo não altera o FOV, e w e h precisam estar na mesma unidade de f.",
    "howItWorks": "1. Escolha o gate, por exemplo 24 x 20 mm, a focal de 50 mm e squeeze 2. 2. A largura efetiva é 24 · 2 = 48 mm, e a proporção é 48/20 = 2,40:1. 3. hFOV = 2·atan(48/100) ≈ 51,3° e vFOV = 2·atan(20/100) ≈ 22,6°. 4. Monte a matriz de projeção com o vFOV e a proporção 2,40. 5. Em uma tela 16:9 de 1920 x 1080, preserve o quadro com 1920 x 800 e barras de 140 px em cima e embaixo. 6. Com 180° a 24 fps, a exposição é 1/48 s. Um objeto que anda 40 px por quadro deixa um rastro de 20 px.",
    "problemsSolved": [
      "Como faço o enquadramento da minha cena 3D bater com o da câmera usada na filmagem real?",
      "Como dou ao meu render o formato largo e o rastro de movimento de um filme?"
    ],
    "whenToUse": [
      "Cinemáticas, previs e animações em que o diretor pensa em lentes e formatos de cinema",
      "Composição de CG sobre filmagem real, com o mesmo gate, focal e obturador",
      "Produção virtual, quando a câmera do motor precisa espelhar a câmera do set"
    ],
    "whenNotToUse": [
      "Câmera de gameplay ou de viewer em que um FOV direto é mais claro para ajustar",
      "Vistas ortográficas, CAD e interfaces, que não têm lente nem exposição",
      "Alvos sem motion blur nem formato fixo, em que o ângulo de obturador não muda nada"
    ],
    "advantages": [
      "Usa os mesmos números do boletim de câmera, sem converter FOV à mão",
      "O ângulo de obturador mantém o blur proporcional quando o fps muda",
      "Presets de gate e lente deixam os planos consistentes entre si"
    ],
    "limitations": [
      "Trocar o gate mantendo a focal muda o FOV e desfaz enquadramentos já aprovados",
      "Squeeze no FOV só alarga o campo. Bokeh oval, flare horizontal e respiração da lente são efeitos separados",
      "A projeção pinhole não inclui distorção de lente, que precisa de um passe próprio para casar com a filmagem",
      "Proporção diferente da saída exige corte ou barras, e a interface pode ficar fora da área visível"
    ],
    "applications": [
      "Sequências cinemáticas em motores de jogo",
      "Previs e layout de filmes",
      "Integração de VFX com match-move",
      "Produção virtual com parede de LED"
    ],
    "aiBasicPrompt": "Implemente uma função que receba largura e altura do sensor (mm), focal (mm), squeeze anamórfico, fps e ângulo de obturador, e devolva hFOV, vFOV, proporção e tempo de exposição. Teste: 24, 20, 50, 2, 24, 180 deve dar 51,3°, 22,6°, 2,40 e 1/48 s.",
    "aiAdvancedPrompt": "Crie uma cine camera sobre a câmera de perspectiva do projeto. Entradas: gate w x h em mm, focal, squeeze s, fps, ângulo de obturador e tamanho da viewport em px. Calcule vFOV = 2·atan(h/(2f)) e proporção = w·s/h. Atualize a matriz de projeção só quando um valor mudar. Ajuste o viewport com letterbox ou pillarbox, sem esticar. Passe ao motion blur a fração ângulo/360 como escala dos vetores de velocidade. Verifique: com 24 x 20 mm, 50 mm e s = 2 em 1920 x 1080, a área útil é 1920 x 800; um objeto a 40 px por quadro borra 20 px a 180°.",
    "aiCaveats": [
      "A proporção da projeção deve ser a do viewport. Se forem diferentes, a imagem estica; se ambas usarem a da janela, o enquadramento do gate se perde",
      "APIs de câmera divergem entre FOV vertical e horizontal, e entre graus e radianos",
      "Não aplique o squeeze duas vezes: uma no FOV e outra escalando a imagem final",
      "Se o passe de blur já usa o tempo de quadro medido, a escala ângulo/360 não deve ser multiplicada de novo por dt"
    ],
    "technologies": [
      "Unreal Engine Cine Camera Actor",
      "Unity Physical Camera"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C++",
      "C#"
    ],
    "codeExample": "function cineCamera({ w, h, f, squeeze, fps, angle }) {\n  const toDeg = 180 / Math.PI;\n  const width = w * squeeze; // largura desqueezada em mm\n  return {\n    hFov: 2 * Math.atan(width / (2 * f)) * toDeg,\n    vFov: 2 * Math.atan(h / (2 * f)) * toDeg,\n    aspect: width / h,\n    exposure: angle / 360 / fps, // segundos\n  };\n}\n\nconst cam = cineCamera({ w: 24, h: 20, f: 50, squeeze: 2, fps: 24, angle: 180 });\nconsole.assert(Math.abs(cam.hFov - 51.28) < 0.01, \"hFov\");\nconsole.assert(Math.abs(cam.vFov - 22.62) < 0.01, \"vFov\");\nconsole.assert(Math.abs(cam.exposure - 1 / 48) < 1e-12, \"exposure\");\n\nconst frameHeight = Math.round(1920 / cam.aspect);\nconsole.assert(frameHeight === 800, \"letterbox\");\nconsole.log(cam, \"barra:\", (1080 - frameHeight) / 2, \"px\");",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "filmback",
      "anamorphic squeeze",
      "180-degree shutter",
      "shutter angle",
      "gate fit",
      "aspect ratio",
      "focal length"
    ],
    "tags": [
      "câmera",
      "cinematografia",
      "renderização",
      "pós-processamento",
      "óptica"
    ],
    "references": [
      {
        "title": "Cinematic Cameras in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/cinematic-cameras-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Physical Camera Inspector window reference for URP",
        "url": "https://docs.unity.com/en-us/engine/current/manual/cameras/urp/camera-components-reference/physical-camera-reference",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Shutter Angles & Creative Control",
        "url": "https://www.red.com/red-101/shutter-angle-tutorial",
        "kind": "article",
        "sourceName": "RED Digital Cinema",
        "verified": true
      }
    ]
  },
  {
    "slug": "focal-length-sensor-size",
    "name": "Focal Length & Sensor Size",
    "ptName": "Distância focal e tamanho do sensor",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "metodo_matematico",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Distância focal e tamanho do sensor definem juntos o campo de visão. A compressão de perspectiva depende da distância da câmera ao assunto, não da lente.",
    "technicalExplanation": "No modelo pinhole com foco no infinito, o campo de visão é fov = 2·atan(s / (2f)), onde s é a largura, altura ou diagonal do sensor e f é a focal, ambos em mm. O que importa é a razão s/f. O crop factor é a diagonal do full frame (43,3 mm) dividida pela diagonal do sensor; f × crop dá a focal com o mesmo ângulo diagonal em full frame. A perspectiva depende só da posição da câmera: dois objetos de mesmo tamanho real separados por g, com o primeiro a distância d, aparecem com tamanho relativo d / (d + g). Com d grande a razão tende a 1 e o fundo parece colado. A teleobjetiva parece comprimir porque exige que a câmera se afaste para manter o enquadramento.",
    "howItWorks": "1. Escolha o eixo: horizontal, vertical ou diagonal, e use a medida do sensor nesse eixo. 2. Calcule fov = 2·atan(s / (2f)). Com sensor 36×24 mm e f = 50 mm: 39,6° na horizontal e 27,0° na vertical. 3. Converta para graus ou radianos conforme a API e reconstrua a matriz de projeção. 4. Para manter o assunto do mesmo tamanho ao trocar a focal, escale a distância na mesma proporção: de 50 para 100 mm, dobre a distância (dolly zoom). Um objeto 2 m atrás do assunto passa de 2/(2+2) = 0,50 do tamanho relativo para 4/(4+2) = 0,67.",
    "problemsSolved": [
      "Como faço a câmera virtual enquadrar igual a uma lente de 35 mm real?",
      "Por que a mesma lente de 50 mm parece mais fechada em um sensor menor?",
      "Como faço o fundo parecer mais perto do personagem sem mudar o tamanho dele na tela?"
    ],
    "whenToUse": [
      "Casar render 3D com filmagem ou foto real",
      "Expor controles de câmera em mm para artistas ou diretores de fotografia",
      "Animar dolly zoom mantendo o assunto com o mesmo tamanho"
    ],
    "whenNotToUse": [
      "Projeção ortográfica, como em CAD ou jogos isométricos",
      "Lentes fisheye ou ângulos perto de 180°, em que o modelo pinhole falha",
      "Headsets de VR, onde o campo de visão vem do dispositivo"
    ],
    "advantages": [
      "Vocabulário igual ao de fotografia e cinema",
      "Uma única expressão com atan, calculada uma vez por mudança",
      "Permite comparar sensores diferentes por focal equivalente"
    ],
    "limitations": [
      "Sensor e render com proporções diferentes exigem decidir qual eixo cortar; misturar fov horizontal com vertical muda o enquadramento",
      "Focar perto aumenta a distância efetiva da imagem e estreita o ângulo (focus breathing), o que a fórmula ignora",
      "A focal nominal não inclui distorção da lente, que altera o ângulo nas bordas"
    ],
    "applications": [
      "Câmeras cinematográficas em engines",
      "Match move e composição de CGI sobre vídeo",
      "Visualização de arquitetura",
      "Modo foto em jogos"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "Three.js PerspectiveCamera",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/PerspectiveCamera.html"
      }
    ],
    "languages": [
      "JavaScript"
    ],
    "codeExample": "const sensor = { w: 36, h: 24 }; // mm\nconst fov = (size, f) => 2 * Math.atan(size / (2 * f)) * 180 / Math.PI;\n\n// fator de corte pela diagonal\nconst crop = (w, h) => Math.hypot(36, 24) / Math.hypot(w, h);\n\n// tamanho relativo de um objeto 'gap' metros atrás do assunto\nconst relative = (d, gap) => d / (d + gap);\n\nconst h50 = fov(sensor.w, 50);\nconst v50 = fov(sensor.h, 50);\nconsole.assert(Math.abs(h50 - 39.6) < 0.05, 'fov horizontal');\nconsole.assert(Math.abs(v50 - 27.0) < 0.05, 'fov vertical');\n\n// dolly zoom: dobra a focal e a distância\nconst near = relative(2, 2);\nconst far = relative(4, 2);\nconsole.assert(near === 0.5 && far > near, 'compressao');\n\nconsole.log(h50.toFixed(1), v50.toFixed(1), crop(23.6, 15.7).toFixed(2), far.toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva uma função que receba a focal em mm e a altura do sensor em mm e devolva o fov vertical em graus. Aplique em uma câmera perspectiva e atualize a matriz de projeção. Teste: 24 mm de altura com 50 mm dá cerca de 27,0°.",
    "aiAdvancedPrompt": "Implemente um controle de câmera em mm. Entradas: focal (mm), largura e altura do sensor (mm), aspect do viewport, modo de encaixe (cortar ou encaixar) e posição do assunto. Saídas: fov vertical em graus, crop factor pela diagonal e matriz de projeção atualizada. Adicione um dolly zoom que mova a câmera com d2 = d1 × tan(fov1/2) / tan(fov2/2). Critérios: 36×24 mm com 50 mm dá 39,6° horizontal e 27,0° vertical; no dolly zoom a altura em pixels do assunto varia menos de 1 px; documente a unidade de cada variável.",
    "aiKeywords": [
      "field of view",
      "crop factor",
      "focal length",
      "sensor size",
      "perspective compression",
      "dolly zoom",
      "35mm equivalent",
      "pinhole camera"
    ],
    "aiCaveats": [
      "PerspectiveCamera.fov no Three.js é vertical e em graus; não passe o ângulo horizontal nem radianos",
      "No Three.js, filmGauge vale 35 por padrão e se refere à maior dimensão do quadro; setFocalLength não reproduz sozinho um sensor 36×24",
      "Sensor e focal em mm; a distância ao assunto está em unidades da cena, não misture",
      "Não aumente a focal para comprimir a perspectiva sem afastar a câmera: isso só recorta a imagem"
    ],
    "tags": [
      "câmera",
      "óptica",
      "matemática",
      "cinematografia",
      "renderização"
    ],
    "references": [
      {
        "title": "Practical Optics 2 - Notes on Lenses and Elastic Formats",
        "url": "https://theasc.com/blog/the-film-book/practical-optics-angles-of-view-and-sensor-size",
        "kind": "article",
        "sourceName": "American Society of Cinematographers",
        "verified": true
      },
      {
        "title": "PerspectiveCamera",
        "url": "https://threejs.org/docs/pages/PerspectiveCamera.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      },
      {
        "title": "Understanding Sensor Crop Factors",
        "url": "https://www.red.com/red-101/sensor-crop-factors",
        "kind": "docs",
        "sourceName": "RED",
        "verified": true
      }
    ]
  },
  {
    "slug": "white-balance",
    "name": "White Balance",
    "ptName": "Balanço de Branco",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Correção que remove a dominante de cor da iluminação para que um objeto branco saia neutro. Usa adaptação cromática do branco da cena para o branco da saída.",
    "technicalExplanation": "White balance é adaptação cromática no modelo de von Kries: converte a cor para um espaço parecido com as respostas dos cones, multiplica cada canal por um ganho e volta. Com a matriz M (Bradford é a escolha comum), o branco de origem Ws e o de destino Wd em XYZ: A = inv(M) · diag((M·Wd)/(M·Ws)) · M. A invariante é A·Ws = Wd. A matriz opera sobre luz linear e pode ser calculada uma vez por quadro, com custo de um produto 3x3 por pixel. Temperature desloca o branco no eixo azul-amarelo e tint no eixo verde-magenta. A correção é global: com duas fontes de cores diferentes, só uma fica neutra.",
    "howItWorks": "1) Estime ou escolha o branco da iluminação, em xy ou Kelvin mais tint. 2) Converta-o para XYZ com Y = 1. 3) Leve origem e destino para LMS com a matriz Bradford. 4) Divida destino por origem, canal a canal. 5) Componha a matriz, incluindo RGB linear para XYZ e a volta. 6) Aplique por pixel antes do tone mapping. Exemplo: de luz incandescente (A: 1,0985; 1; 0,3558) para D65 (0,9505; 1; 1,0888), os ganhos Bradford são cerca de 0,79, 1,15 e 3,20. O azul sobe muito porque a fonte tem pouco azul.",
    "problemsSolved": [
      "Por que o papel branco fica laranja nas fotos tiradas sob lâmpada incandescente?",
      "Como tirar o tom azulado ou esverdeado da imagem sem estragar as outras cores?",
      "Como fazer capturas sob luzes diferentes parecerem da mesma cena?"
    ],
    "whenToUse": [
      "Corrigir foto, vídeo ou textura capturada sob luz com dominante de cor",
      "Ajustar temperature e tint no pós-processamento antes do color grading",
      "Converter cores entre espaços com pontos brancos diferentes, como D50 e D65"
    ],
    "whenNotToUse": [
      "Quando a dominante é intencional, como um pôr do sol ou um interior à luz de velas",
      "Quando a cena mistura fontes muito diferentes e precisa de correção por região"
    ],
    "advantages": [
      "Custa uma matriz 3x3 por pixel",
      "Leva o branco de origem exatamente ao branco de destino",
      "Separa a neutralização da luz das decisões de estilo do grading"
    ],
    "limitations": [
      "Aplicar os ganhos em sRGB com gamma, em vez de luz linear, desvia os tons médios e as cores saturadas",
      "Não recupera canal estourado no sensor ou na textura",
      "Ganhos altos amplificam o ruído, sobretudo no azul sob luz quente",
      "Uma matriz global não neutraliza duas iluminações ao mesmo tempo"
    ],
    "applications": [
      "Câmeras digitais e revelação de RAW",
      "Volume de pós-processamento em engines como Unity",
      "Conversão entre perfis de cor D50 e D65",
      "Preparação de fotos para fotogrametria e texturas"
    ],
    "technologies": [
      "Unity URP",
      "Unity HDRP"
    ],
    "libraries": [
      {
        "name": "spacesXYZ",
        "ecosystem": "R",
        "url": "https://cran.r-project.org/web/packages/spacesXYZ/vignettes/adaptation.html"
      }
    ],
    "languages": [
      "JavaScript",
      "HLSL",
      "R"
    ],
    "codeExample": "const M = [[0.8951, 0.2664, -0.1614], [-0.7502, 1.7135, 0.0367], [0.0389, -0.0685, 1.0296]];\nconst mul = (m, v) => m.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);\nfunction solve(m, b) { // Gauss-Jordan\n  const a = m.map((r, i) => [...r, b[i]]);\n  for (let i = 0; i < 3; i++) {\n    a[i] = a[i].map((x, _, r) => x / r[i]);\n    for (let k = 0; k < 3; k++) {\n      if (k !== i) a[k] = a[k].map((x, j) => x - a[k][i] * a[i][j]);\n    }\n  }\n  return a.map(r => r[3]);\n}\nfunction adapt(xyz, src, dst) {\n  const s = mul(M, src), d = mul(M, dst);\n  const lms = mul(M, xyz).map((v, i) => v * d[i] / s[i]);\n  return solve(M, lms);\n}\nconst A = [1.0985, 1.0, 0.35585];\nconst D65 = [0.95047, 1.0, 1.08883];\nconst out = adapt(A, A, D65);\nconsole.assert(out.every((v, i) => Math.abs(v - D65[i]) < 1e-9));\nconsole.log(out.map(v => v.toFixed(4)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente white balance com adaptação cromática Bradford. Entrada: cor em RGB linear e o branco da cena em xy. Saída: RGB linear adaptado para D65. Critério: a cor do branco da cena sai com R = G = B, com erro menor que 0,001.",
    "aiAdvancedPrompt": "Crie um passe de white balance para pós-processamento HDR. Entradas: textura RGB linear com primárias sRGB, branco da cena em xy (ou temperature e tint convertidos para xy) e destino D65. Na CPU, componha uma única matriz 3x3: RGB para XYZ, Bradford, ganhos diagonais, inversa de Bradford, XYZ para RGB. No shader, aplique a matriz antes do tone mapping, sem gamma. Saída: textura HDR. Critérios: origem D65 gera a identidade com erro menor que 0,001; o branco de origem sai neutro; a matriz só é recalculada quando os parâmetros mudam.",
    "aiKeywords": [
      "chromatic adaptation",
      "Bradford",
      "von Kries",
      "white point",
      "LMS",
      "temperature and tint",
      "D65"
    ],
    "aiCaveats": [
      "Verifique o espaço da entrada: decodifique sRGB para linear antes da matriz",
      "As matrizes RGB para XYZ dependem das primárias; não use a de sRGB em dados ACEScg",
      "O branco informado é o da luz a neutralizar; trocar origem e destino inverte a correção",
      "A matriz pode gerar componentes negativos em cores saturadas; trate antes de pow ou log"
    ],
    "tags": [
      "cor",
      "pós-processamento",
      "câmera",
      "iluminação",
      "pipeline"
    ],
    "references": [
      {
        "title": "Chromatic Adaptation (spacesXYZ vignette)",
        "url": "https://cran.r-project.org/web/packages/spacesXYZ/vignettes/adaptation.html",
        "kind": "docs",
        "sourceName": "CRAN",
        "verified": true
      },
      {
        "title": "Spectral Sharpening and the Bradford Transform (Finlayson e Süsstrunk)",
        "url": "https://infoscience.epfl.ch/record/34077/files/FinlaysonS00.pdf?version=1",
        "kind": "paper",
        "sourceName": "EPFL Infoscience",
        "verified": true
      },
      {
        "title": "White Balance (Unity HDRP)",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.3/manual/Post-Processing-White-Balance.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  }
];
