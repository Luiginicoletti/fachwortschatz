import type { SeedConcept } from "./types";

export const CONCEPTS_PART_7: SeedConcept[] = [
  {
    "slug": "msaa",
    "name": "Multisample Anti-Aliasing",
    "ptName": "Anti-aliasing por multiamostragem",
    "acronym": "MSAA",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Anti-aliasing de hardware que testa a cobertura e a profundidade em várias amostras por pixel, mas em geral roda o fragment shader uma vez, e depois faz a média das amostras.",
    "technicalExplanation": "Cada pixel guarda N amostras de cor e profundidade em posições fixas dentro dele. O rasterizador testa o triângulo em cada posição e gera uma máscara de cobertura de N bits. O fragment shader roda uma vez por pixel e por triângulo, e sua cor vai para as amostras cobertas que passam no teste de profundidade e stencil. No fim, o resolve combina as amostras: cor = soma(amostras) / N. O custo de sombreamento cresce só nas arestas, onde vários triângulos dividem o pixel. Memória e banda de cor e profundidade crescem com N: em 1920x1080, com 4 bytes de cor e 4 de profundidade por amostra, 4x ocupa cerca de 66 MB antes de qualquer compressão. SSAA, ao contrário, sombreia todas as amostras. Aliasing que nasce dentro do triângulo, como brilho especular ou recorte por discard, fica como estava.",
    "howItWorks": "1. Crie alvos de cor e profundidade com N amostras e um pipeline com o mesmo N. 2. Para cada triângulo, teste as N posições de cada pixel. 3. Se alguma for coberta, execute o fragment shader uma vez, normalmente com atributos interpolados no centro. 4. Faça o teste de profundidade por amostra e grave a cor nas aprovadas. 5. Resolva para uma textura de 1 amostra. Exemplo com 4x: um triângulo branco cobre 3 amostras de um pixel sobre fundo preto. O resolve dá (1+1+1+0)/4 = 0,75. Sem MSAA o pixel seria 0 ou 1, conforme o centro.",
    "problemsSolved": [
      "Como suavizar as bordas serrilhadas da geometria sem renderizar a cena inteira em resolução maior?",
      "Como reduzir o tremor em arestas finas sem depender do histórico de quadros anteriores?"
    ],
    "whenToUse": [
      "Renderização forward com muitas silhuetas e arestas finas, como CAD, arquitetura e VR",
      "GPUs tile-based, onde o resolve pode ocorrer na memória do tile",
      "Quando a imagem precisa ficar nítida e sem rastros de acumulação temporal"
    ],
    "whenNotToUse": [
      "Deferred shading com G-buffer largo, em que todas as texturas teriam N amostras",
      "O serrilhado dominante vem de shaders, especular ou alpha test",
      "A memória e a banda já limitam o quadro em um desktop ou headset"
    ],
    "advantages": [
      "Sombreia menos que SSAA com o mesmo número de amostras de cobertura",
      "Não usa histórico, então não produz ghosting",
      "Suportado em hardware pelas APIs gráficas atuais"
    ],
    "limitations": [
      "Só trata bordas de geometria e interseções de profundidade; aliasing de textura, especular e discard permanece",
      "Resolver HDR linear antes do tone mapping deixa arestas de alto contraste ainda serrilhadas",
      "Atributos interpolados no centro podem ser extrapolados fora do triângulo em pixels de borda; centroid corrige, mas altera as derivadas",
      "Em GPUs tile-based, salvar o alvo multisample na memória e resolver em um passe separado desperdiça banda"
    ],
    "applications": [
      "Jogos com renderizador forward ou forward+",
      "Aplicações de realidade virtual",
      "Visualizadores de CAD e modelos 3D no navegador",
      "Desenho vetorial e interfaces renderizadas na GPU"
    ],
    "aiBasicPrompt": "Ative MSAA 4x no meu renderizador. Informe a API usada, crie cor e profundidade com 4 amostras, ajuste o pipeline para o mesmo número e resolva antes do pós-processamento. Verifique que uma aresta diagonal exibe tons intermediários.",
    "aiAdvancedPrompt": "Implemente MSAA no meu renderizador. Entradas: API (WebGL2, WebGPU, Vulkan ou D3D), formato de cor, resolução e número de amostras (padrão 4). Saídas: alvos multisample de cor e profundidade, pipelines com a mesma contagem, resolve para textura de 1 amostra e opção para desligar. Em GPU tile-based, resolva no fim do render pass e descarte as amostras. Se houver HDR, avalie tone mapping por amostra antes da média. Critério: capture uma aresta branca sobre preto e confirme com 4x os níveis 0, 0.25, 0.5, 0.75 e 1 em valor linear; reporte memória e tempo de GPU com e sem MSAA.",
    "aiCaveats": [
      "O número de amostras do pipeline e dos anexos precisa ser igual, senão a API rejeita o desenho",
      "Ligar sample shading faz o fragment shader rodar por amostra e aproxima o custo do SSAA",
      "WebGPU fixa as posições das 4 amostras na especificação; em WebGL2 elas dependem do hardware e a API não permite consultá-las",
      "Faça a média em espaço linear; média de valores sRGB codificados escurece as bordas"
    ],
    "technologies": [
      "WebGL2",
      "WebGPU",
      "Vulkan",
      "Direct3D"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL",
      "HLSL"
    ],
    "codeExample": "// MSAA 4x em um pixel: cobertura por amostra, sombreamento uma vez, resolve\nconst samples = [[0.375, 0.125], [0.875, 0.375], [0.125, 0.625], [0.625, 0.875]];\nconst edge = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);\nconst inside = (t, p) => [0, 1, 2].every(i => edge(t[i], t[(i + 1) % 3], p) >= 0);\n\nfunction msaaPixel(triangle, shade, background) {\n  const mask = samples.map(s => inside(triangle, s));\n  const covered = mask.filter(Boolean).length;\n  const color = covered > 0 ? shade(0.5, 0.5) : background; // uma chamada por pixel\n  const stored = mask.map(hit => (hit ? color : background));\n  const resolved = stored.reduce((sum, c) => sum + c, 0) / stored.length;\n  return { covered, resolved };\n}\n\n// a aresta x = 0.75 deixa 3 das 4 amostras dentro do triângulo\nlet calls = 0;\nconst shade = () => { calls++; return 1.0; };\nconst result = msaaPixel([[0.75, -5], [0.75, 5], [-10, 0]], shade, 0.0);\nconsole.assert(result.covered === 3, \"cobertura errada\");\nconsole.assert(result.resolved === 0.75, \"resolve errado\");\nconsole.assert(calls === 1, \"o shader deve rodar uma vez\");\nconsole.log(result, \"chamadas do shader:\", calls);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "MSAA",
      "coverage samples",
      "resolve",
      "coverage mask",
      "sample count",
      "multisample render target",
      "centroid sampling"
    ],
    "tags": [
      "renderização",
      "gpu",
      "pipeline",
      "amostragem",
      "memória"
    ],
    "references": [
      {
        "title": "A Quick Overview of MSAA",
        "url": "https://therealmjp.github.io/posts/msaa-overview",
        "kind": "article",
        "sourceName": "The Danger Zone (MJP)",
        "verified": true
      },
      {
        "title": "Rasterization Rules",
        "url": "https://learn.microsoft.com/en-ie/Windows/Win32/direct3d11/d3d10-graphics-programming-guide-rasterizer-stage-rules",
        "kind": "docs",
        "sourceName": "Microsoft Learn",
        "verified": true
      },
      {
        "title": "MSAA (Multisample anti-aliasing)",
        "url": "https://docs.vulkan.org/samples/latest/samples/performance/msaa/README.html",
        "kind": "docs",
        "sourceName": "Vulkan Samples (Khronos)",
        "verified": true
      }
    ]
  },
  {
    "slug": "fxaa",
    "name": "Fast Approximate Anti-Aliasing",
    "ptName": "Anti-aliasing aproximado rápido",
    "acronym": "FXAA",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "algoritmo",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Passe de pós-processamento que acha bordas pelo contraste de luma na imagem pronta e mistura pixels ao longo delas para suavizar o serrilhado a baixo custo.",
    "technicalExplanation": "FXAA trabalha só sobre a cor final, sem geometria, profundidade ou histórico. Para cada pixel lê a luma do centro e dos vizinhos N, S, L e O e calcula range = max - min. Se range < max(limiarMin, max × limiar), o pixel sai intacto. No FXAA 3.11 os padrões são limiar 0.166 e limiarMin 0.0833. Nos pixels restantes, o algoritmo decide se a borda é horizontal ou vertical, procura as duas pontas dela e desloca a leitura bilinear em menos de um pixel, na direção perpendicular. Como não há amostras novas da geometria, um detalhe menor que um pixel que sumiu na rasterização não volta. O custo cresce com a resolução e com a quantidade de bordas, não com o número de triângulos.",
    "howItWorks": "1. Aplica o passe depois do tone mapping, com a cor em espaço perceptual (não linear).\n2. Grava a luma no alfa, por exemplo sqrt(dot(rgb, (0.299, 0.587, 0.114))) com rgb ainda linear, ou usa o verde como luma.\n3. Testa o contraste local. Com luma entre 0.50 e 0.55, range = 0.05 < max(0.0833, 0.55 × 0.166 ≈ 0.091) e o pixel é ignorado. Entre 0.2 e 1.0, range = 0.8 ≥ 0.166 e o pixel é tratado.\n4. Compara as segundas diferenças do bloco 3×3 para escolher borda horizontal ou vertical.\n5. Caminha ao longo da borda nos dois sentidos até o contraste mudar.\n6. Pela distância até a ponta mais próxima, calcula o deslocamento. Um termo de subpixel trata pontos e linhas finas.\n7. Lê a textura com filtro bilinear na posição deslocada.",
    "problemsSolved": [
      "Como suavizar bordas serrilhadas sem renderizar a cena com mais amostras?",
      "Como reduzir o serrilhado em um renderizador deferred onde o MSAA sai caro?",
      "Como diminuir o efeito de escada em GPUs fracas mexendo só na imagem final?"
    ],
    "whenToUse": [
      "GPU com pouca folga, como mobile e WebGL",
      "Pipeline deferred ou com muitos efeitos, sem MSAA disponível",
      "Quando não há motion vectors nem histórico para TAA"
    ],
    "whenNotToUse": [
      "Cenas com fios, grades ou folhagem que cintilam em movimento",
      "Imagem com texto e HUD já compostos, que ficariam borrados",
      "Quando o orçamento permite SMAA, TAA ou MSAA e a nitidez importa"
    ],
    "advantages": [
      "Um único passe de tela, fácil de encaixar no fim do pipeline",
      "Custo não cresce com o número de triângulos da cena",
      "Também atenua serrilhado criado por shaders e alpha test"
    ],
    "limitations": [
      "Borra texturas de alto contraste e texto, pois contraste de textura parece borda",
      "Não é temporal: cintilação de detalhes subpixel continua entre quadros",
      "Com cor linear ou HDR na entrada, os limiares deixam de corresponder ao que o olho vê",
      "A busca ao longo da borda tem alcance finito, e degraus muito longos ficam parcialmente serrilhados"
    ],
    "applications": [
      "Jogos em hardware modesto",
      "Cenas WebGL e Three.js com pós-processamento",
      "Visualizadores 3D e CAD em tempo real",
      "Opção de qualidade baixa no menu gráfico"
    ],
    "technologies": [
      "WebGL",
      "GLSL",
      "HLSL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "FXAAPass (three.js)",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/FXAAPass.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// Só a detecção e a orientação da borda (passos 3 e 4)\n// Luma do bloco 3x3: escuro em cima, claro embaixo, com um degrau\nconst l = [[0.1, 0.1, 0.1],\n           [0.1, 0.1, 0.9],\n           [0.9, 0.9, 0.9]];\nconst [[nw, n, ne], [w, m, e], [sw, s, se]] = l;\n\nconst max = Math.max(n, s, w, e, m);\nconst min = Math.min(n, s, w, e, m);\nconst range = max - min;\nconst isEdge = range >= Math.max(0.0833, max * 0.166);\n\n// Segundas diferenças indicam a orientação da borda\nconst d = (a, b, c) => Math.abs(a - 2 * b + c);\nconst horz = d(nw, w, sw) + 2 * d(n, m, s) + d(ne, e, se);\nconst vert = d(nw, n, ne) + 2 * d(w, m, e) + d(sw, s, se);\nconst horizontal = horz >= vert;\n\nconsole.assert(isEdge, 'deveria detectar borda');\nconsole.assert(horizontal, 'deveria ser horizontal');\nconsole.log({ range, horz, vert, horizontal });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione FXAA como último passe de pós-processamento, depois do tone mapping. Entrada: textura da cena em cor não linear e o tamanho do texel. Saída: imagem suavizada. Verifique com um liga/desliga que bordas diagonais melhoram.",
    "aiAdvancedPrompt": "Implemente ou integre FXAA 3.11 no pipeline. Entrada: cor LDR não linear com filtro bilinear e luma no alfa (ou verde como luma), mais 1/resolução em pixels do framebuffer. Exponha edgeThreshold (padrão 0.166), edgeThresholdMin (0.0833) e subpix (0.75). Componha texto e HUD depois do passe. Atualize o tamanho do texel no resize, considerando o device pixel ratio. Critérios: áreas planas saem idênticas à entrada, um degrau diagonal ganha tons intermediários e há uma visão de depuração que pinta os pixels detectados como borda.",
    "aiKeywords": [
      "FXAA",
      "luma edge detection",
      "post-process anti-aliasing",
      "screen-space",
      "edge threshold",
      "subpixel aliasing",
      "FXAA 3.11"
    ],
    "aiCaveats": [
      "O texel deve usar a resolução real do framebuffer, com device pixel ratio; em pixels CSS a amostragem sai deslocada",
      "Rodar antes do tone mapping ou em espaço linear quebra a detecção de bordas",
      "O alfa usado para luma conflita com canvas transparente; preserve o alfa original ou use o verde",
      "Ao redimensionar, descarte os render targets antigos para não vazar memória de GPU"
    ],
    "tags": [
      "pós-processamento",
      "renderização",
      "shaders",
      "performance",
      "gpu",
      "web-3d"
    ],
    "references": [
      {
        "title": "FXAA (white paper, Timothy Lottes)",
        "url": "https://developer.download.nvidia.com/assets/gamedev/files/sdk/11/FXAA_WhitePaper.pdf",
        "kind": "paper",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "FXAA 3.11 (código-fonte de Timothy Lottes)",
        "url": "https://gist.github.com/kosua20/0c506b81b3812ac900048059d2383126",
        "kind": "repo",
        "sourceName": "GitHub Gist",
        "verified": true
      },
      {
        "title": "FXAA 3.11 Sample",
        "url": "https://archive.docs.nvidia.com/gameworks/content/gameworkslibrary/graphicssamples/d3d_samples/fxaa311sample.htm",
        "kind": "docs",
        "sourceName": "NVIDIA GameWorks",
        "verified": true
      }
    ]
  },
  {
    "slug": "smaa",
    "name": "Subpixel Morphological Anti-Aliasing",
    "ptName": "Anti-aliasing morfológico subpixel",
    "acronym": "SMAA",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "algoritmo",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Pós-processo que detecta arestas na imagem, reconhece o desenho dos serrilhados e mistura pixels vizinhos pela área que a reta original cobriria.",
    "technicalExplanation": "O SMAA estende o MLAA. A ideia é que o serrilhado forma padrões em L, Z e U ao longo das arestas. Se o padrão é identificado, dá para estimar a reta que o gerou e usar a área coberta em cada pixel como peso de mistura. Numa reta que sobe 1 pixel ao longo de d pixels (d par), o peso do pixel i é |0.5 - (i + 0.5)/d|. O SMAA acrescenta detecção de arestas com adaptação de contraste local, busca de diagonais e tratamento de cantos. O modo 1x usa só a imagem final, então não recupera detalhe menor que um pixel. Para isso há os modos S2x (com MSAA 2x), T2x (com jitter e reprojeção temporal) e 4x (os dois juntos).",
    "howItWorks": "São três passes. 1) Detecção de arestas por luma, cor ou profundidade; no luma, a aresta cai se um contraste vizinho passa de 2 vezes o dela. 2) Pesos de mistura: busca as pontas de cada linha, lê os cruzamentos e consulta a textura pré-calculada de áreas; outra textura acelera a busca. 3) Mistura de vizinhança: cada pixel é interpolado com o vizinho usando esses pesos. Exemplo: num padrão Z com d = 4, os pesos são 0.375 e 0.125 de um lado da aresta, e 0.125 e 0.375 do outro. Um pixel preto com peso 0.375 contra um branco fica com 0.375.",
    "problemsSolved": [
      "Como tirar o serrilhado das bordas sem deixar a textura inteira borrada?",
      "Como suavizar bordas num renderizador deferred, onde o MSAA custa caro?",
      "Como reduzir o cintilar de linhas finas combinando pós-processo com amostras extras?"
    ],
    "whenToUse": [
      "Quando o FXAA borra demais e há orçamento para três passes de tela",
      "Em pipelines deferred ou em engines sem velocity buffer, no modo 1x",
      "Em cenas com texto, arte com contornos ou texturas nítidas que o TAA amoleceria"
    ],
    "whenNotToUse": [
      "Quando o problema principal é cintilação temporal de geometria ou especular subpixel e um TAA já é viável",
      "Em GPUs muito fracas, onde um passe único de FXAA é o que cabe no frame",
      "Quando a imagem já passa por um upscaler temporal que faz o anti-aliasing"
    ],
    "advantages": [
      "Preserva melhor a nitidez que filtros de um passe como o FXAA",
      "Usa stencil para limitar o passe de pesos aos pixels com aresta",
      "Tem presets de qualidade e três fontes de detecção de aresta"
    ],
    "limitations": [
      "O modo 1x não reconstrói fios, cabos ou brilhos menores que um pixel",
      "Precisa de duas texturas auxiliares e de dois render targets intermediários",
      "No T2x, reprojeção ou velocity incorretas geram ghosting",
      "Detecção por profundidade é rápida, mas perde arestas de textura e de sombra"
    ],
    "applications": [
      "Anti-aliasing em jogos com renderização deferred",
      "Opção gráfica intermediária entre FXAA e TAA",
      "Visualizadores 3D e CAD com linhas e contornos nítidos",
      "Injeção de pós-processo em jogos antigos"
    ],
    "technologies": [
      "HLSL",
      "GLSL",
      "WebGL",
      "Direct3D"
    ],
    "libraries": [
      {
        "name": "SMAA (implementação de referência)",
        "ecosystem": "HLSL/GLSL",
        "url": "https://github.com/iryoku/smaa"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Passo 1 (luma edge) com adaptação de contraste local, numa linha de pixels\nconst luma = ([r, g, b]) => 0.2126 * r + 0.7152 * g + 0.0722 * b;\n\nfunction leftEdge(L, x, threshold = 0.1, factor = 2.0) {\n  const at = i => L[Math.min(L.length - 1, Math.max(0, i))];\n  const delta = Math.abs(at(x) - at(x - 1));\n  if (delta < threshold) return false;\n  const right = Math.abs(at(x) - at(x + 1));\n  const leftLeft = Math.abs(at(x - 1) - at(x - 2));\n  return Math.max(delta, right, leftLeft) <= factor * delta;\n}\n\n// Passo 2: área sob a reta que revetoriza um padrão Z de comprimento d\nconst coverage = (i, d) => 0.5 - (i + 0.5) / d;\n\nconst gray = v => luma([v, v, v]);\nconst row = [0.0, 0.0, 0.2, 1.0, 1.0].map(gray);\nconst edges = row.map((_, x) => leftEdge(row, x));\nconsole.assert(!edges[2] && edges[3], 'degrau fraco ao lado do forte é descartado');\n\nconst weights = [0, 1, 2, 3].map(i => coverage(i, 4));\nconsole.assert(weights.join() === '0.375,0.125,-0.125,-0.375');\n\n// Passo 3: mistura com o vizinho do outro lado da aresta\nconst blend = (own, other, a) => own * (1 - a) + other * a;\nconsole.assert(blend(0, 1, weights[0]) === 0.375);\n\nconsole.log({ edges, weights });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione SMAA 1x ao meu renderizador como último passo antes da UI. Entrada: imagem final em LDR com gamma. Saída: imagem suavizada. Use a implementação de referência e mostre um botão de liga e desliga para comparar bordas inclinadas.",
    "aiAdvancedPrompt": "Integre o SMAA 1x em três passes (arestas por luma, pesos, mistura) usando SMAA.hlsl de iryoku/smaa ou um porte fiel. Entradas: cor LDR, areaTex, searchTex e resolução. Parâmetros: threshold 0.1, 16 passos de busca, 8 passos diagonais, corner rounding 25. Leia a cor em espaço gamma na detecção, limpe edgesTex e blendTex a cada frame, use filtro linear com clamp e mascare o passe de pesos com stencil. Critério: exibir edgesTex e blendTex em modo debug, e áreas sem aresta iguais à entrada pixel a pixel.",
    "aiKeywords": [
      "SMAA",
      "morphological AA",
      "MLAA",
      "edge detection",
      "blending weights",
      "area texture",
      "post-process anti-aliasing",
      "SMAA T2x"
    ],
    "aiCaveats": [
      "Ler a cor como sRGB (linearizada) na detecção de arestas por luma ou cor perde bordas nas áreas escuras",
      "areaTex e searchTex precisam vir da mesma versão do shader, sem sRGB e sem mipmaps; inverter o eixo Y quebra os padrões",
      "Coordenadas e resolução erradas em SMAA_RT_METRICS deslocam as buscas, sobretudo após redimensionar a janela",
      "Aplicar o SMAA depois de UI, texto ou film grain altera esses elementos"
    ],
    "tags": [
      "renderização",
      "pós-processamento",
      "shaders",
      "gpu",
      "performance"
    ],
    "references": [
      {
        "title": "SMAA: Enhanced Subpixel Morphological Antialiasing",
        "url": "https://www.iryoku.com/smaa/downloads/SMAA-Enhanced-Subpixel-Morphological-Antialiasing.pdf",
        "kind": "paper",
        "sourceName": "Jimenez et al., Computer Graphics Forum (Eurographics 2012)",
        "verified": true
      },
      {
        "title": "SMAA: código-fonte de referência (SMAA.hlsl)",
        "url": "https://github.com/iryoku/smaa",
        "kind": "repo",
        "sourceName": "iryoku/smaa",
        "verified": true
      },
      {
        "title": "SMAA: página do projeto",
        "url": "https://iryoku.com/smaa/",
        "kind": "article",
        "sourceName": "Jorge Jimenez",
        "verified": true
      }
    ]
  },
  {
    "slug": "taa",
    "name": "Temporal Anti-Aliasing",
    "ptName": "Antisserrilhamento temporal",
    "acronym": "TAA",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Acumula amostras de vários quadros em um buffer de histórico e limita esse histórico pela vizinhança atual para suavizar serrilhado sem deixar rastros.",
    "technicalExplanation": "Cada pixel guarda um histórico e o mistura com o quadro atual por média móvel exponencial: saída = α·atual + (1 − α)·histórico. Com α = 0.1, uma amostra de n quadros atrás pesa 0.1·0.9ⁿ, e a contribuição antiga cai à metade em cerca de 6.6 quadros. Assim o custo de várias amostras por pixel se espalha no tempo. O problema é o histórico velho: oclusões, mudanças de luz e reprojeção errada geram ghosting. A correção usual restringe o histórico às cores plausíveis da vizinhança 3x3 atual, por min e max (clamping ou clipping) ou por média ± γ·desvio padrão (variance clipping). Caixa estreita reduz rastros, mas traz de volta cintilação. Caixa larga estabiliza e deixa mais ghosting.",
    "howItWorks": "1. O quadro é renderizado com um deslocamento subpixel diferente a cada vez. 2. O histórico é lido na posição reprojetada do pixel. 3. A vizinhança 3x3 do quadro atual define um intervalo de cores. 4. O histórico é trazido para dentro desse intervalo. 5. O resultado é misturado com o quadro atual e vira o próximo histórico. Exemplo em cinza: histórico 1.0 (branco que já saiu dali), atual 0.1, vizinhança entre 0 e 0.2. Sem clamp, a saída é 0.1·0.1 + 0.9·1.0 = 0.91. Com clamp, o histórico vira 0.2 e a saída é 0.19.",
    "problemsSolved": [
      "Como reduzir o serrilhado que cintila quando a câmera se move?",
      "Como ter qualidade de várias amostras por pixel pagando cerca de uma por quadro?",
      "Como estabilizar brilhos especulares e efeitos ruidosos entre quadros?"
    ],
    "whenToUse": [
      "Renderizadores deferred, onde MSAA é caro e não trata o aliasing de shading.",
      "Cenas com efeitos estocásticos de poucas amostras, como sombras, oclusão ambiente ou reflexos.",
      "Pipelines que já produzem profundidade e motion vectors."
    ],
    "whenNotToUse": [
      "Interfaces, texto e linhas finas que precisam ficar nítidos, desenhados depois do TAA.",
      "Conteúdo sem motion vectors confiáveis, como muitas camadas transparentes em movimento.",
      "Quando um único quadro precisa estar correto, sem depender de quadros anteriores."
    ],
    "advantages": [
      "Trata serrilhado geométrico e de shading no mesmo passe.",
      "O custo depende da resolução e pouco da quantidade de geometria.",
      "Serve de base para upscaling temporal."
    ],
    "limitations": [
      "Ghosting aparece quando o histórico inválido cabe na caixa da vizinhança, comum em fundos com muito contraste ou textura.",
      "Detalhes menores que um pixel podem ser cortados pelo clamp em alguns quadros e cintilar.",
      "A reamostragem repetida do histórico borra a imagem em movimento.",
      "Em HDR, um pixel muito brilhante domina a média se a mistura for linear sem ponderação ou tonemapping."
    ],
    "applications": [
      "Jogos 3D em tempo real",
      "Motores com renderização deferred",
      "Denoising temporal de efeitos com ray tracing",
      "Visualização arquitetônica interativa"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Vulkan",
      "DirectX 12"
    ],
    "libraries": [
      {
        "name": "three.js TRAANode",
        "ecosystem": "JavaScript / WebGPU",
        "url": "https://threejs.org/docs/pages/TRAANode.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// Um pixel em cinza: variance clipping e acumulação\nfunction resolveTAA(history, current, neighbors, alpha = 0.1, gamma = 1) {\n  const n = neighbors.length;\n  const mean = neighbors.reduce((s, v) => s + v, 0) / n;\n  const meanSq = neighbors.reduce((s, v) => s + v * v, 0) / n;\n  const sigma = Math.sqrt(Math.max(0, meanSq - mean * mean));\n  const lo = mean - gamma * sigma;\n  const hi = mean + gamma * sigma;\n  const clamped = Math.min(hi, Math.max(lo, history));\n  return alpha * current + (1 - alpha) * clamped;\n}\n\nconst hood = [0, 0, 0, 0.1, 0.1, 0.1, 0.2, 0.2, 0.2];\nconst out = resolveTAA(1.0, 0.1, hood);\nconst raw = 0.1 * 0.1 + 0.9 * 1.0;\nconsole.assert(Math.abs(out - 0.1735) < 0.001, 'clamp');\nconsole.log(out.toFixed(4), raw.toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um passe de TAA. Entradas: cor atual com jitter, histórico e motion vectors. Saída: cor resolvida. Misture com α = 0.1 e limite o histórico ao min e max da vizinhança 3x3. Verifique que um objeto em movimento não deixa rastro visível.",
    "aiAdvancedPrompt": "Implemente o resolve de TAA em shader. Entradas: cor HDR com jitter, profundidade, motion vectors em UV e histórico da mesma resolução. Leia o histórico na posição reprojetada pelo motion vector do vizinho 3x3 mais próximo da câmera em profundidade, calcule média e desvio 3x3 em YCoCg e aplique variance clipping com γ = 1. Misture com α = 0.1, ponderando por 1/(1 + luminância). Use a cor atual quando a UV cair fora da tela, no primeiro quadro e após corte de câmera. Saída: cor resolvida e novo histórico em ping-pong. Critérios: borda estática converge, sem NaN, sem rastro após um corte.",
    "aiKeywords": [
      "TAA",
      "history buffer",
      "neighborhood clamping",
      "variance clipping",
      "ghosting",
      "exponential moving average",
      "YCoCg"
    ],
    "aiCaveats": [
      "Ler e escrever o mesmo histórico no passe é inválido: use duas texturas e alterne.",
      "Recrie o histórico ao mudar a resolução e libere as texturas antigas.",
      "Motion vectors devem excluir o jitter e usar a mesma unidade e sinal que o shader espera.",
      "Histórico em 8 bits acumula banding e trava a convergência com α pequeno: use formato de ponto flutuante."
    ],
    "tags": [
      "renderização",
      "pós-processamento",
      "gpu",
      "amostragem",
      "performance"
    ],
    "references": [
      {
        "title": "A Survey of Temporal Antialiasing Techniques",
        "url": "https://research.nvidia.com/labs/rtr/publication/yang2020survey",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "An Excursion in Temporal Supersampling (Marco Salvi, GDC 2016)",
        "url": "https://developer.download.nvidia.com/gameworks/events/GDC2016/msalvi_temporal_supersampling.pdf",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "temporal-reprojection",
    "name": "Temporal Reprojection",
    "ptName": "Reprojeção Temporal",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Acha onde cada ponto visível estava no quadro anterior, usando motion vectors, e reaproveita o valor já calculado ali, desde que a amostra ainda seja válida.",
    "technicalExplanation": "O mesmo ponto de superfície costuma aparecer em quadros seguidos. A reprojeção reversa parte do pixel atual e calcula sua posição anterior: uvAnt = uv - v, com v = uvAtual - uvAnterior. Para geometria estática, v sai da profundidade e das matrizes de câmera dos dois quadros. Objetos móveis e deformados precisam também da transformação ou da pose anterior. O histórico é então misturado: saída = α·atual + (1 - α)·histórico. A reprojeção só alinha os dados. Ela não evita ghosting sozinha: a amostra deve ser testada contra bordas da tela, profundidade, normal ou ID, e a cor costuma ser limitada à vizinhança do quadro atual. Em regiões recém-reveladas (desoclusão) não há histórico válido.",
    "howItWorks": "1. No quadro atual, projete cada vértice com as matrizes atual e anterior, interpole as duas posições, divida por w no fragmento e grave a diferença em UV em um buffer de velocidade. 2. No passe de resolve, leia v no pixel e calcule uvAnt = uv - v. 3. Se uvAnt sair da tela, descarte o histórico. 4. Compare a profundidade esperada no quadro anterior com a gravada nele; se divergirem, houve desoclusão. 5. Amostre a cor anterior com filtro bilinear ou bicúbico e limite ao intervalo dos vizinhos atuais. 6. Misture e guarde para o próximo quadro. Exemplo: histórico 0,8, atual 0,2 e α = 0,1 dão 0,1·0,2 + 0,9·0,8 = 0,74.",
    "problemsSolved": [
      "Como reaproveitar o que já calculei no quadro anterior se a câmera se moveu?",
      "Como juntar várias amostras por pixel sem pagar todas no mesmo quadro?",
      "Como reduzir o ruído de um efeito com poucos raios por pixel?"
    ],
    "whenToUse": [
      "Em TAA e upscaling temporal, para acumular amostras com jitter.",
      "Em denoising de sombras, oclusão ambiente e reflexos ray traced com poucas amostras.",
      "Em shading caro e estável entre quadros, que pode ser guardado em cache."
    ],
    "whenNotToUse": [
      "Quando o sinal muda rápido sem movimento de superfície, como luz piscando ou vídeo em uma tela.",
      "Quando não há velocidade confiável para boa parte da imagem, como em muitas camadas transparentes.",
      "Em capturas de um único quadro ou logo após um corte de câmera."
    ],
    "advantages": [
      "Distribui o custo de amostragem ao longo de vários quadros.",
      "O custo do passe cresce com o número de pixels, não com a complexidade da cena.",
      "Funciona como base comum para anti-aliasing, upscaling e denoising."
    ],
    "limitations": [
      "Desoclusões e bordas da tela não têm histórico, e ali aparece aliasing ou ruído.",
      "Transparências, partículas, reflexos e sombras se movem de forma diferente da superfície que grava o motion vector.",
      "Reamostrar o histórico a cada quadro com filtro bilinear acumula borrão.",
      "Exige buffers de histórico e de velocidade, que ocupam memória e banda."
    ],
    "applications": [
      "Temporal Anti-Aliasing",
      "Upscaling temporal",
      "Denoising de ray tracing em tempo real",
      "Cache de shading entre quadros"
    ],
    "technologies": [
      "WebGL 2",
      "WebGPU",
      "HLSL",
      "GLSL"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// Câmera pinhole olhando +z; u vai de 0 a 1 na tela.\nconst project = (p, cam) => ({\n  u: 0.5 + 0.5 * (p.x - cam.x) / (p.z - cam.z),\n  depth: p.z - cam.z,\n});\n\nfunction reproject(point, curCam, prevCam, history, current, alpha = 0.1) {\n  const cur = project(point, curCam);\n  const prev = project(point, prevCam);\n  const velocity = cur.u - prev.u;\n  const prevU = cur.u - velocity;\n  if (prevU < 0 || prevU >= 1) return { color: current, valid: false };\n  const i = Math.floor(prevU * history.length);\n  const h = history[i];\n  const valid = Math.abs(h.depth - prev.depth) < 0.01 * prev.depth;\n  const color = valid ? alpha * current + (1 - alpha) * h.color : current;\n  return { color, valid, velocity, prevU };\n}\n\nconst point = { x: 0, z: 5 };\nconst before = { x: 0, z: 0 };\nconst now = { x: 1, z: 0 };\nconst same = Array.from({ length: 10 }, () => ({ color: 0.8, depth: 5 }));\nconst occluded = Array.from({ length: 10 }, () => ({ color: 0.8, depth: 2 }));\n\nconst ok = reproject(point, now, before, same, 0.2);\nconst bad = reproject(point, now, before, occluded, 0.2);\nconsole.assert(Math.abs(ok.prevU - 0.5) < 1e-9, 'posição anterior');\nconsole.assert(Math.abs(ok.color - 0.74) < 1e-9, 'mistura');\nconsole.assert(!bad.valid && bad.color === 0.2, 'desoclusão');\nconsole.log(ok, bad);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente reprojeção temporal em um passe de tela cheia. Entradas: cor atual, histórico e velocidade em UV. Saída: cor acumulada com α = 0,1. Descarte o histórico fora da tela. Critério: com câmera e cena paradas, a saída converge sem tremer.",
    "aiAdvancedPrompt": "Implemente um resolve com reprojeção temporal. Entradas: cor HDR atual, histórico, velocidade em UV (atual menos anterior, sem jitter), profundidade atual e anterior, matrizes de câmera dos dois quadros. Calcule uvAnt = uv - v. Rejeite o histórico fora da tela ou quando a profundidade linear esperada divergir da gravada além de um limiar relativo configurável. Limite a cor do histórico ao mínimo e máximo da vizinhança 3x3 atual. Misture com α configurável e use α = 1 em corte de câmera. Exponha uma visualização das desoclusões. Critério: um objeto cruzando a tela não deixa rastro visível.",
    "aiKeywords": [
      "reprojection",
      "disocclusion",
      "motion vectors",
      "history buffer",
      "temporal accumulation",
      "history rejection",
      "neighborhood clamping"
    ],
    "aiCaveats": [
      "Confira a convenção de sinal e a unidade da velocidade (UV, NDC ou pixels) e o sentido do eixo Y; um erro aqui só aparece com movimento.",
      "Remova o jitter das matrizes ao calcular a velocidade, ou a cena parada terá movimento falso.",
      "Compare profundidades no mesmo espaço: a do ponto atual precisa ser expressa no espaço da câmera anterior.",
      "Use dois alvos alternados para o histórico, recrie e invalide ambos ao redimensionar e libere os antigos."
    ],
    "tags": [
      "renderização",
      "pós-processamento",
      "gpu",
      "amostragem",
      "pipeline"
    ],
    "references": [
      {
        "title": "A Survey of Temporal Antialiasing Techniques",
        "url": "https://research.nvidia.com/labs/rtr/publication/yang2020survey",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "Accelerating Real-Time Shading with Reverse Reprojection Caching",
        "url": "https://gfx.cs.princeton.edu/pubs/Nehab_2007_ARS/NehEtAl07.pdf",
        "kind": "paper",
        "sourceName": "Princeton Graphics",
        "verified": true
      }
    ]
  },
  {
    "slug": "subpixel-jitter",
    "name": "Subpixel Jitter",
    "ptName": "Tremor subpixel da câmera",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Desloca a projeção da câmera por uma fração de pixel diferente a cada quadro, para que o acúmulo temporal amostre pontos distintos dentro de cada pixel.",
    "technicalExplanation": "Um quadro comum amostra a cena sempre no centro do pixel, então bordas e detalhes menores que um pixel caem entre amostras. O jitter desloca a imagem projetada por (jx, jy), em pixels, dentro de [-0.5, 0.5]; o ponto amostrado dentro do pixel muda no sentido oposto. Em coordenadas NDC, o deslocamento é (2*jx/largura, -2*jy/altura), na resolução de renderização e com Y da tela para baixo, e entra na matriz de projeção, igual para todas as profundidades. O ganho só aparece quando um passo temporal (TAA ou upscaler) junta os quadros. A sequência Halton de bases 2 e 3 cobre o pixel de forma uniforme. No FSR2, o comprimento sugerido é ceil(8*n²), onde n é a razão entre a largura de exibição e a de renderização.",
    "howItWorks": "1) A cada quadro, avance o índice e volte ao início ao fim do ciclo. 2) Calcule Halton(i, 2) - 0.5 e Halton(i, 3) - 0.5. Para i = 1, 2, 3 isso dá (0, -0.167), (-0.25, 0.167) e (0.25, -0.389). 3) Converta para NDC: com jx = 0.25 e largura 1920, o deslocamento é 0.00026. 4) Aplique o deslocamento como translação depois da projeção (matriz de translação * projeção) e renderize a cena inteira. 5) Entregue o mesmo (jx, jy) ao resolve temporal. 6) Gere motion vectors sem o jitter, ou informe ao resolve que eles o incluem.",
    "problemsSolved": [
      "Como suavizar bordas serrilhadas sem renderizar várias amostras por pixel em cada quadro?",
      "Como recuperar detalhes menores que um pixel ao renderizar em resolução baixa?"
    ],
    "whenToUse": [
      "Ao implementar TAA com buffer de histórico.",
      "Ao integrar upscalers temporais como FSR2.",
      "Em renderizadores que acumulam amostras de uma cena parada ao longo de vários quadros."
    ],
    "whenNotToUse": [
      "Sem nenhum passo temporal depois: a imagem apenas treme.",
      "Em UI, texto e HUD, que devem ser desenhados depois do resolve, sem jitter."
    ],
    "advantages": [
      "Custa quase nada: altera só a matriz de projeção.",
      "Distribui o custo da superamostragem entre vários quadros.",
      "Não muda a geometria nem os materiais."
    ],
    "limitations": [
      "Com histórico rejeitado (desoclusão, movimento rápido), o pixel fica com poucas amostras e mostra serrilhado ou cintilação.",
      "Jitter com sinal ou unidade trocados no resolve borra a imagem ou a faz vibrar.",
      "Renderizar em resolução menor exige mip bias negativo, ou as texturas saem borradas."
    ],
    "applications": [
      "Anti-aliasing temporal em jogos.",
      "Upscaling temporal (FSR2, DLSS, XeSS).",
      "Refinamento progressivo em visualizadores 3D.",
      "Acúmulo de amostras em ray tracing."
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Direct3D 12",
      "Vulkan"
    ],
    "libraries": [
      {
        "name": "FidelityFX FSR2",
        "ecosystem": "C++/HLSL",
        "url": "https://github.com/GPUOpen-Effects/FidelityFX-FSR2"
      }
    ],
    "languages": [
      "JavaScript",
      "C++",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "function halton(i, base) {\n  let f = 1, r = 0;\n  while (i > 0) {\n    f /= base;\n    r += f * (i % base);\n    i = Math.floor(i / base);\n  }\n  return r;\n}\nconst width = 1920, height = 1080;\nconst phases = 8; // ceil(8 * n * n) com n = 1\nfunction jitter(frame) {\n  const i = (frame % phases) + 1;\n  return [halton(i, 2) - 0.5, halton(i, 3) - 0.5]; // em pixels\n}\n// p = [x, y, z, w] em clip space, já projetado\nfunction applyJitter(p, [jx, jy]) {\n  return [p[0] + (2 * jx / width) * p[3], p[1] - (2 * jy / height) * p[3], p[2], p[3]];\n}\nconst screenX = p => (p[0] / p[3] * 0.5 + 0.5) * width;\nconst j = jitter(1);\nfor (const w of [1, 50]) {\n  const p = [0.2 * w, 0, 0, w];\n  const shift = screenX(applyJitter(p, j)) - screenX(p);\n  console.assert(Math.abs(shift - j[0]) < 1e-9, \"deslocamento errado\");\n}\nconsole.log(\"jitter em pixels:\", j);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione subpixel jitter ao meu renderizador: a cada quadro, use Halton(2,3) menos 0.5 (em pixels), aplique na projeção como (2*jx/largura, -2*jy/altura) e valide que um ponto se move exatamente jx pixels na tela.",
    "aiAdvancedPrompt": "Implemente o jitter de um TAA. Entradas: matriz de projeção sem jitter, resolução de renderização e de exibição, índice do quadro. Saídas: matriz com jitter e offset (jx, jy) em pixels. Use Halton(2,3) com ceil(8*n²) fases, n = largura de exibição / largura de renderização. Guarde a matriz sem jitter para os motion vectors e desenhe a UI depois do resolve. Critério: câmera e cena paradas não produzem motion vectors diferentes de zero, e o offset médio do ciclo fica perto de zero.",
    "aiKeywords": [
      "camera jitter",
      "Halton sequence",
      "subpixel offset",
      "projection matrix jitter",
      "temporal supersampling",
      "TAA",
      "jitter phase count"
    ],
    "aiCaveats": [
      "O sinal de Y depende da convenção da API e da textura; teste com um offset fixo.",
      "Não acumule o offset na matriz do quadro anterior: parta sempre da projeção original.",
      "Em ray tracing, o jitter vai na geração do raio: some ao centro do pixel o offset com o sinal oposto ao usado na projeção."
    ],
    "tags": [
      "renderização",
      "amostragem",
      "câmera",
      "pipeline",
      "shaders"
    ],
    "references": [
      {
        "title": "AMD FidelityFX Super Resolution 2 (seção Camera jitter)",
        "url": "https://github.com/GPUOpen-Effects/FidelityFX-FSR2",
        "kind": "repo",
        "sourceName": "GPUOpen",
        "verified": true
      },
      {
        "title": "FidelityFX FSR2 (GPUOpen Manuals)",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/reference_documentation/sdk/effect_components/fidelityfx_fsr2/ffx_fsr2/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      }
    ]
  },
  {
    "slug": "motion-vectors",
    "name": "Motion Vectors",
    "ptName": "Vetores de movimento",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Buffer com um vetor 2D por pixel que diz onde o ponto visível estava no quadro anterior. TAA, upscalers temporais, motion blur e geração de quadros usam esse dado.",
    "technicalExplanation": "Para cada pixel, o vetor é a diferença entre duas projeções do mesmo ponto da superfície: mv = uv_anterior - uv_atual. A posição atual usa as matrizes e a pose deste quadro. A anterior usa as do quadro passado: câmera, matriz do objeto, ossos, morph targets e deslocamento no vertex shader. Câmera e objeto ficam somados no mesmo vetor. O sinal, o eixo Y e a unidade (pixels, UV ou NDC) variam por API e SDK. O jitter subpixel deve ficar fora da conta, para que uma cena parada gere vetor zero. Em geometria estática, o vetor sai da profundidade e das matrizes da câmera. Objetos móveis exigem dados próprios do quadro anterior. O custo é um alvo de dois canais, em geral float de 16 bits, mais o trabalho de transformar vértices duas vezes.",
    "howItWorks": "1. Guarde a view-projection sem jitter e as transformações de cada objeto do quadro anterior. 2. No vertex shader, calcule a posição de clip atual e a anterior. 3. No fragment shader, divida cada uma por w e converta para UV. 4. Grave uv_anterior - uv_atual, multiplicado pela resolução se o consumidor pedir pixels. Exemplo em 1920 de largura: o ponto está em x NDC 0,10 agora e estava em 0,08. Em UV são 0,55 e 0,54. O vetor é -0,01 em UV, ou -19,2 pixels. 5. O consumidor lê o histórico em uv_atual + mv.",
    "problemsSolved": [
      "Como saber onde este pixel estava no quadro anterior?",
      "Como acumular amostras de vários quadros sem deixar rastro quando algo se move?",
      "Como borrar a imagem na direção em que cada objeto se move?"
    ],
    "whenToUse": [
      "Ao implementar TAA ou integrar um upscaler temporal como FSR, XeSS ou DLSS.",
      "Em motion blur que precisa separar o movimento de cada objeto.",
      "Para reaproveitar entre quadros resultados com ruído, como oclusão de ambiente ou reflexos."
    ],
    "whenNotToUse": [
      "Quando cada quadro é independente e só há MSAA, FXAA ou SMAA 1x.",
      "Se o único movimento é o da câmera e a profundidade já basta para reprojetar no próprio passe."
    ],
    "advantages": [
      "Acompanha movimento de câmera, objetos e deformações com o mesmo formato.",
      "É calculado a partir da geometria, sem estimar movimento pela imagem.",
      "Um único buffer atende vários efeitos temporais."
    ],
    "limitations": [
      "Guarda o movimento de uma só superfície por pixel: transparências, partículas, reflexos e sombras se movem de outra forma e deixam rastro.",
      "O vetor não diz se o ponto estava visível antes. Desoclusões precisam de teste de profundidade ou rejeição do histórico.",
      "Texturas animadas e efeitos de shader sem posição anterior geram vetor errado.",
      "Em bordas, o vetor do fundo pode vencer o do objeto. Muitos passes de resolve temporal dilatam o vetor pelo texel mais próximo da câmera."
    ],
    "applications": [
      "Temporal anti-aliasing",
      "Upscaling temporal",
      "Geração de quadros",
      "Motion blur por pixel",
      "Denoising temporal"
    ],
    "aiBasicPrompt": "Adicione um passe de motion vectors ao meu renderizador. Entrada: matrizes atuais e anteriores. Saída: textura RG16F com uv_anterior - uv_atual, sem jitter. Verifique que câmera e cena paradas produzem zero em todos os pixels.",
    "aiAdvancedPrompt": "Implemente um velocity buffer. Entradas: view-projection atual e anterior sem jitter, matriz de modelo, ossos e morph targets anteriores de cada objeto. Saída: RG16F com uv_anterior - uv_atual e uma visualização de depuração. Reconstrua o fundo sem geometria pela rotação da câmera. No primeiro quadro, em teleportes e cortes, iguale o estado anterior ao atual ou marque reset do histórico. Critério: ler o quadro anterior em uv + mv alinha com o atual nas áreas não desocluídas, com erro abaixo de 1 pixel em objetos rígidos, animados e com a câmera girando.",
    "aiCaveats": [
      "Confirme no SDK de destino o sentido do vetor, o eixo Y, a unidade e o fator de escala.",
      "Se as matrizes incluem jitter, o vetor de uma cena parada não é zero. Remova o jitter ou informe o SDK.",
      "Atualize o estado anterior uma vez por quadro, depois de desenhar. Em instâncias, o índice precisa apontar para o mesmo objeto nos dois quadros.",
      "Ao recriar os render targets no resize, libere os antigos e reinicie o histórico."
    ],
    "technologies": [
      "WebGL 2",
      "WebGPU",
      "FidelityFX Super Resolution",
      "Xe Super Sampling"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Vetor atual -> anterior, em pixels, para um ponto do mundo\nconst mul = (m, p) => m.map(r => r[0]*p[0] + r[1]*p[1] + r[2]*p[2] + r[3]*p[3]);\nconst toUv = c => [c[0] / c[3] * 0.5 + 0.5, c[1] / c[3] * 0.5 + 0.5];\n// matrizes view-projection sem jitter (linha a linha)\nconst camera = x => [[1,0,0,-x], [0,1,0,0], [0,0,1,0], [0,0,-1,0]];\n\nfunction motionVector(curVP, prevVP, curPos, prevPos, size) {\n  const cur = toUv(mul(curVP, curPos));\n  const prev = toUv(mul(prevVP, prevPos));\n  return [(prev[0] - cur[0]) * size[0], (prev[1] - cur[1]) * size[1]];\n}\n\nconst size = [1920, 1080];\nconst p = [0, 0, -5, 1];\n// câmera andou 0.1 para a direita: o ponto estático anda para a esquerda na tela\nconst v = motionVector(camera(0.1), camera(0), p, p, size);\nconsole.assert(Math.abs(v[0] - 19.2) < 1e-9 && v[1] === 0, v);\n// objeto que acompanha a câmera fica parado na tela\nconst s = motionVector(camera(0.1), camera(0), [0.1, 0, -5, 1], p, size);\nconsole.assert(Math.abs(s[0]) < 1e-9, s);\nconsole.log(v, s);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "velocity buffer",
      "per-pixel velocity",
      "motion vectors",
      "reprojection",
      "previous view-projection",
      "TAA",
      "temporal upscaling"
    ],
    "tags": [
      "renderização",
      "pipeline",
      "shaders",
      "câmera",
      "pós-processamento",
      "gpu"
    ],
    "references": [
      {
        "title": "GPU Gems 3, Chapter 27: Motion Blur as a Post-Processing Effect",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-27-motion-blur-post-processing-effect",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "AMD FidelityFX Super Resolution 2.3.4",
        "url": "https://gpuopen.com/manuals/fsr_sdk/techniques/super-resolution-temporal/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      },
      {
        "title": "Intel XeSS Super Resolution (XeSS-SR) Developer Guide 2.0",
        "url": "https://www.intel.com/content/www/us/en/developer/articles/technical/xess-sr-developer-guide.html",
        "kind": "docs",
        "sourceName": "Intel",
        "verified": true
      }
    ]
  },
  {
    "slug": "temporal-super-resolution",
    "name": "Temporal Super Resolution",
    "ptName": "Super-resolução temporal",
    "acronym": "TSR",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnologia",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Upscaler temporal nativo do Unreal Engine 5: renderiza em resolução menor com jitter e acumula as amostras de vários frames em um histórico de alta resolução.",
    "technicalExplanation": "Cada frame é renderizado em resolução reduzida, com a grade de amostragem deslocada por um jitter subpixel. Vetores de movimento e profundidade reprojetam o histórico, e o frame atual é somado a ele. Para uma fração de resolução p por eixo, cada frame traz p² amostras por pixel de saída. O tempo para juntar 1 amostra por pixel é 1000 / (p² · fps) ms: a 50% e 60 fps, são 4 frames ou cerca de 67 ms. Onde o histórico deixa de valer (desoclusão, mudança de sombreamento, corte de câmera), ele é rejeitado e a imagem fica temporariamente mais pobre. O TSR roda depois da profundidade de campo, então motion blur e bloom já operam na resolução maior. Não usa hardware de um fabricante específico.",
    "howItWorks": "1. O motor renderiza a cena em uma fração da saída. Ex.: 50% de 3840×2160 dá 1920×1080, ou 2,07 milhões de pixels contra 8,29 milhões. 2. A cada frame o jitter muda a posição das amostras. 3. O TSR usa velocidade e profundidade para buscar no histórico o mesmo ponto de superfície. 4. A rejeição de sombreamento compara o histórico com o frame atual e decide quanto reaproveitar. 5. A amostra nova é acumulada no histórico, que em Epic e Cinematic tem 200% da saída por eixo. 6. O histórico é reduzido para a resolução de saída e segue para o restante do pós-processamento.",
    "problemsSolved": [
      "Como rodar um jogo em 4K sem sombrear os 8 milhões de pixels em todo frame?",
      "Como reduzir o serrilhado e a cintilação de detalhes finos sem perder nitidez?"
    ],
    "whenToUse": [
      "Projetos em Unreal Engine 5 limitados pelo custo de GPU por pixel",
      "Um único caminho de upscaling para PC, Mac e consoles",
      "Junto com resolução dinâmica para segurar a meta de frame rate"
    ],
    "whenNotToUse": [
      "Cenas limitadas por CPU ou geometria, em que reduzir pixels quase não ajuda",
      "Hardware sem Shader Model 5, fora das plataformas suportadas",
      "Capturas de referência que exigem cada pixel sombreado no próprio frame"
    ],
    "advantages": [
      "Menos pixels sombreados por frame",
      "Funciona em GPUs de vários fabricantes",
      "Trata também o anti-aliasing"
    ],
    "limitations": [
      "Objetos sem velocidade correta (translúcidos, animação em material) deixam rastros ou borrões",
      "Desoclusões e cortes de câmera precisam de vários frames para convergir, mais tempo com fps ou resolução baixos",
      "Histórico a 200% custa cerca de 4x mais na atualização e ocupa mais memória",
      "Geometria fina em ângulo rasante pode gerar moiré e cintilação"
    ],
    "applications": [
      "Jogos em 4K a partir de render em 1080p",
      "Resolução dinâmica em PlayStation 5 e Xbox Series S|X",
      "Cenas com Nanite e Lumen em que o custo por pixel domina",
      "Visualização em tempo real e produção virtual"
    ],
    "technologies": [
      "Unreal Engine 5",
      "HLSL compute shaders"
    ],
    "libraries": [
      {
        "name": "Unreal Engine",
        "ecosystem": "C++",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/temporal-super-resolution-in-unreal-engine"
      }
    ],
    "languages": [
      "HLSL",
      "C++"
    ],
    "codeExample": "// Saída com o dobro da largura da entrada. Cena estática em 1D.\nconst scene = [0.1, 0.9, 0.3, 0.7, 0.2, 0.8, 0.4, 0.6];\nconst scale = 2;\nconst history = new Array(scene.length).fill(0);\nconst weight = new Array(scene.length).fill(0);\n\n// O jitter muda qual posição de saída cada pixel de entrada amostra.\nfunction renderLowRes(jitter) {\n  return Array.from({ length: scene.length / scale },\n    (_, i) => ({ x: i * scale + jitter, color: scene[i * scale + jitter] }));\n}\n\nfunction accumulate(samples, maxSamples = 16) {\n  for (const { x, color } of samples) {\n    weight[x] = Math.min(weight[x] + 1, maxSamples);\n    history[x] += (color - history[x]) / weight[x];\n  }\n}\n\naccumulate(renderLowRes(0));\nconsole.assert(history[1] === 0, 'após 1 frame faltam pixels');\naccumulate(renderLowRes(1));\n\nconst error = Math.max(...scene.map((v, i) => Math.abs(v - history[i])));\nconsole.assert(error < 1e-9, 'após 2 frames a saída iguala a cena');\nconsole.log(history, error);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Configure o TSR em um projeto Unreal Engine 5 com saída 4K. Entregue os comandos de console para screen percentage 50%, 58% e 66% e meça com stat GPU o custo do frame em cada um. Critério: tabela com ms de GPU por configuração.",
    "aiAdvancedPrompt": "Diagnostique ghosting e borrões com TSR em um projeto UE5. Entradas: captura da cena, lista de materiais translúcidos e animados, fps alvo e resolução de saída. Use r.TSR.Visualize para localizar rejeição de histórico. Verifique velocidade em translúcidos, a opção Has Pixel Animation e o nó Previous Frame Switch em World Position Offset. Compare r.TSR.History.ScreenPercentage em 100 e 200. Saídas: causa por artefato, correção e custo em ms medido com stat GPU. Critério: rastro ausente no mesmo trajeto de câmera.",
    "aiKeywords": [
      "TSR",
      "temporal upscaling",
      "Unreal Engine 5",
      "history rejection",
      "screen percentage",
      "jitter",
      "motion vectors",
      "ghosting"
    ],
    "aiCaveats": [
      "r.ScreenPercentage define a resolução de render; r.TSR.History.ScreenPercentage define a do histórico, de 100 a 200. São valores diferentes",
      "A porcentagem vale por eixo: 50% significa um quarto dos pixels",
      "Variáveis r.TSR mudam entre versões do motor; confirme na versão do projeto",
      "Material com animação sem velocidade pode ser confundido com cintilação e deixar rastro"
    ],
    "tags": [
      "performance",
      "gpu",
      "renderização",
      "pipeline",
      "amostragem"
    ],
    "references": [
      {
        "title": "Temporal Super Resolution in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/temporal-super-resolution-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Temporal Super Resolution Frequently Asked Questions",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/temporal-super-resolution-frequently-asked-questions-for-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "dlss",
    "name": "Deep Learning Super Sampling",
    "ptName": "Superamostragem por Aprendizado Profundo",
    "acronym": "DLSS",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnologia",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Upscaler da NVIDIA que usa uma rede neural nos Tensor Cores para reconstruir um quadro de alta resolução a partir de quadros menores.",
    "technicalExplanation": "O DLSS Super Resolution é uma reconstrução temporal. O motor renderiza em resolução menor e desloca a câmera em subpixels a cada quadro (jitter). A rede combina cor, profundidade, motion vectors e o histórico para estimar o quadro na resolução de saída. No modo Performance a escala é 2 por eixo, então só 1/4 dos pixels é sombreado: em 4K, 1920x1080. O ganho vem daí, menos o custo fixo da rede, que depende da resolução de saída, do modelo e da GPU. A família DLSS inclui também Ray Reconstruction e Frame Generation, que são recursos separados. Só roda em GPUs NVIDIA RTX.",
    "howItWorks": "1. Escolha o modo: Quality 1,5x, Balanced 1,724x, Performance 2x, Ultra Performance 3x por eixo.\n2. Aplique jitter de Halton na projeção. Fases ≈ 8 × escala²: em 2x, 32 fases.\n3. Renderize cor, profundidade e motion vectors na resolução interna.\n4. Use viés de mip = log2(largura interna / largura de saída) - 1. Em 2x, -2.\n5. Chame o DLSS antes do tone mapping, passando jitter e exposição.\n6. Aplique os pós-efeitos e a interface na resolução de saída.",
    "problemsSolved": [
      "Como rodar um jogo em 4K quando a GPU não dá conta de sombrear todos os pixels?",
      "Como manter ray tracing pesado ligado sem perder a taxa de quadros?",
      "Como reduzir serrilhado e cintilação sem pagar o custo de supersampling?"
    ],
    "whenToUse": [
      "Aplicação em DirectX 11, DirectX 12 ou Vulkan com GPU RTX e custo dominado por sombreamento de pixels.",
      "Renderizador que já tem, ou pode produzir, jitter, profundidade e motion vectors corretos.",
      "DLAA (escala 1x) quando há folga de GPU e o objetivo é só antialiasing."
    ],
    "whenNotToUse": [
      "O gargalo está na CPU ou na geometria: baixar a resolução interna quase não muda o tempo de quadro.",
      "O público usa GPUs AMD, Intel, móveis ou roda no navegador, onde o SDK não está disponível.",
      "A imagem precisa ser reprodutível pixel a pixel, como em medição ou visualização científica."
    ],
    "advantages": [
      "Sombreia uma fração dos pixels de saída.",
      "Faz antialiasing e upscaling na mesma passada.",
      "O modelo pode ser atualizado sem refazer a integração do motor."
    ],
    "limitations": [
      "Motion vectors errados ou ausentes em partículas, água ou animação por shader causam rastros (ghosting).",
      "Geometria fina pode sumir da entrada em baixa resolução e voltar com falhas ou cintilação.",
      "É proprietário, exige hardware RTX e a rede consome tempo de GPU e VRAM, mais em resoluções altas e nos presets mais caros."
    ],
    "applications": [
      "Jogos AAA com ray tracing ou path tracing.",
      "Visualização arquitetônica em tempo real.",
      "Simuladores e realidade virtual em PC.",
      "Viewports de ferramentas 3D baseadas em GPU RTX."
    ],
    "aiBasicPrompt": "Integre DLSS Super Resolution ao meu renderizador. Entradas: cor, profundidade, motion vectors e jitter na resolução interna. Saída: cor na resolução da tela. Exponha os modos de qualidade e valide que câmera parada converge sem tremer.",
    "aiAdvancedPrompt": "Integre o DLSS Super Resolution (NGX ou Streamline) no meu motor DirectX 12 ou Vulkan. Consulte a resolução interna ótima por modo. Gere jitter Halton com 8 × escala² fases, motion vectors em pixels da resolução interna (RG16F ou RG32F), apontando para o quadro anterior, e viés de mip log2(interna/saída) - 1. Avalie antes do tone mapping com exposição correta e sinalize reset em cortes de câmera. Critérios: sem tremor com câmera parada, sem rastro em objetos animados e tempo de GPU medido por modo.",
    "aiCaveats": [
      "Motion vectors em UV ou NDC precisam de escala para pixels; sinal ou eixo Y invertido gera borrão em movimento.",
      "O jitter é informado em pixels da resolução interna, entre -0,5 e 0,5; a convenção errada faz a imagem tremer.",
      "Sem reset do histórico em cortes de câmera ou mudança de cena, o quadro anterior vaza no novo.",
      "Confira na documentação atual os presets e requisitos de GPU: eles mudam entre versões do SDK."
    ],
    "technologies": [
      "DirectX 11",
      "DirectX 12",
      "Vulkan",
      "NVIDIA Tensor Cores"
    ],
    "libraries": [
      {
        "name": "NVIDIA DLSS SDK",
        "ecosystem": "C/C++",
        "url": "https://developer.nvidia.com/rtx/dlss/get-started"
      },
      {
        "name": "Streamline",
        "ecosystem": "C++",
        "url": "https://github.com/NVIDIA-RTX/Streamline/blob/main/docs/ProgrammingGuideDLSS.md"
      }
    ],
    "languages": [
      "C++",
      "HLSL"
    ],
    "codeExample": "// Planeja as entradas do DLSS: resolução interna, fases de jitter e viés de mip.\nconst modos = { quality: 1.5, balanced: 1.724, performance: 2, ultraPerformance: 3 };\n\nfunction planejar(larguraSaida, alturaSaida, modo) {\n  const escala = modos[modo];\n  const largura = Math.round(larguraSaida / escala);\n  const altura = Math.round(alturaSaida / escala);\n  const fases = Math.ceil(8 * escala * escala);\n  const mipBias = Math.log2(largura / larguraSaida) - 1;\n  const fracaoSombreada = (largura * altura) / (larguraSaida * alturaSaida);\n  return { largura, altura, fases, mipBias, fracaoSombreada };\n}\n\nconst p = planejar(3840, 2160, \"performance\");\nconsole.assert(p.largura === 1920 && p.altura === 1080, \"resolução interna\");\nconsole.assert(p.fases === 32, \"fases de jitter\");\nconsole.assert(p.mipBias === -2, \"viés de mip\");\nconsole.assert(p.fracaoSombreada === 0.25, \"um quarto dos pixels\");\nconsole.log(p);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "DLSS",
      "Tensor Cores",
      "neural upscaling",
      "temporal upscaling",
      "motion vectors",
      "jitter",
      "DLAA"
    ],
    "tags": [
      "performance",
      "gpu",
      "ia",
      "renderização",
      "pipeline"
    ],
    "references": [
      {
        "title": "NVIDIA DLSS Super Resolution (version 310.6.0) Programming Guide",
        "url": "https://raw.githubusercontent.com/NVIDIA/DLSS/main/doc/DLSS_Programming_Guide_Release.pdf",
        "kind": "docs",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "NVIDIA DLSS",
        "url": "https://developer.nvidia.com/rtx/dlss/get-started",
        "kind": "docs",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "NVIDIA DLSS 4.5 Delivers Super Resolution Upgrades and New Dynamic Multi Frame Generation",
        "url": "https://developer.nvidia.com/blog/nvidia-dlss-4-5-delivers-super-resolution-upgrades-and-new-dynamic-multi-frame-generation",
        "kind": "article",
        "sourceName": "NVIDIA Technical Blog",
        "verified": true
      }
    ]
  },
  {
    "slug": "xess",
    "name": "Xe Super Sampling",
    "ptName": "Superamostragem Xe",
    "acronym": "XeSS",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnologia",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Upscaler temporal da Intel: uma rede neural reconstrói a imagem na resolução final a partir de quadros menores com jitter, usando XMX ou DP4a.",
    "technicalExplanation": "O jogo renderiza cada quadro com menos pixels e desloca a câmera em uma fração de pixel (jitter). Ao longo do tempo, as amostras cobrem posições diferentes. O XeSS alinha o histórico com motion vectors e uma rede neural decide como combinar histórico e quadro atual. O custo de sombreamento cai com o quadrado do fator: em 2.0x por eixo, sombreia-se 1/4 dos pixels. Em troca, há um custo fixo de inferência que depende da resolução de saída e da GPU. A rede roda em XMX, as unidades matriciais das GPUs Arc, ou em DP4a, produto escalar de 4 inteiros de 8 bits, via shaders HLSL em outras GPUs com Shader Model 6.4. O XeSS substitui o TAA.",
    "howItWorks": "1) Escolha o preset e pergunte ao SDK a resolução de entrada. 2) Aplique jitter à matriz de projeção a cada quadro. 3) Renderize cor, profundidade e motion vectors. 4) Execute o XeSS antes do tone mapping. 5) Aplique pós-processamento e UI na resolução final. Exemplo: saída 2560x1440 em Balanced (2.0x) usa entrada 1280x720. O viés de mip é log2(1280/2560) = -1. A sequência de jitter deve ter pelo menos 8 · 2² = 32 amostras.",
    "problemsSolved": [
      "Como manter a taxa de quadros em 1440p ou 4K sem sombrear todos os pixels?",
      "Como recuperar detalhe fino de um render em baixa resolução sem serrilhado?"
    ],
    "whenToUse": [
      "O jogo é limitado pelo custo por pixel na GPU",
      "O motor já gera jitter, profundidade e motion vectors para TAA",
      "Você quer um upscaler neural que também rode fora de GPUs Intel"
    ],
    "whenNotToUse": [
      "O gargalo está na CPU ou na geometria",
      "O motor não fornece motion vectors confiáveis",
      "O alvo é um navegador com WebGL, sem acesso ao SDK nativo"
    ],
    "advantages": [
      "Reduz o número de pixels sombreados",
      "Inclui anti-aliasing temporal no mesmo passo",
      "Tem modo Native AA (1.0x) para usar só o anti-aliasing"
    ],
    "limitations": [
      "Motion vectors errados ou ausentes em partículas e transparências geram rastros",
      "A inferência tem custo e, em GPU fraca ou fator baixo, o ganho pode sumir",
      "Cortes de câmera exigem resetar o histórico, senão a cena anterior vaza",
      "Os fatores dos presets mudaram no SDK 1.3: valores fixos no código ficam errados"
    ],
    "applications": [
      "Jogos 3D em PC",
      "GPUs integradas e portáteis Intel",
      "Modos de ray tracing com orçamento apertado",
      "Visualização em tempo real em D3D12 ou Vulkan"
    ],
    "technologies": [
      "Direct3D 12",
      "Vulkan",
      "Direct3D 11",
      "HLSL"
    ],
    "libraries": [
      {
        "name": "XeSS SDK",
        "ecosystem": "C++ (D3D12, D3D11, Vulkan)",
        "url": "https://www.intel.com/content/www/us/en/developer/articles/technical/xess-sr-developer-guide.html"
      }
    ],
    "languages": [
      "C++",
      "HLSL"
    ],
    "codeExample": "// Parâmetros que o motor calcula em torno do XeSS\nfunction halton(i, base) {\n  let f = 1, r = 0;\n  while (i > 0) {\n    f /= base;\n    r += f * (i % base);\n    i = Math.floor(i / base);\n  }\n  return r;\n}\nfunction setup(outW, outH, scale) {\n  const inW = Math.round(outW / scale);\n  const inH = Math.round(outH / scale);\n  const mipBias = Math.log2(inW / outW);\n  const phases = Math.ceil(8 * (outW / inW) ** 2);\n  // jitter em pixels de entrada, no intervalo [-0.5, 0.5]\n  const jitter = Array.from({ length: phases }, (_, i) =>\n    [halton(i + 1, 2) - 0.5, halton(i + 1, 3) - 0.5]);\n  return { inW, inH, mipBias, jitter };\n}\nconst s = setup(2560, 1440, 2.0);\nconsole.assert(s.inW === 1280 && s.inH === 720);\nconsole.assert(s.mipBias === -1 && s.jitter.length === 32);\nconsole.assert(s.jitter.every(([x, y]) => Math.abs(x) <= 0.5 && Math.abs(y) <= 0.5));\nconsole.log(s.inW, s.inH, s.mipBias, s.jitter.length);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Integre o XeSS Super Resolution ao meu renderer D3D12 no lugar do TAA. Entradas: cor, profundidade, motion vectors e jitter. Saída: cor na resolução final. Valide com câmera parada e em movimento, sem rastros visíveis.",
    "aiAdvancedPrompt": "Integre o XeSS-SR ao renderer. Obtenha a resolução de entrada pelo SDK para o preset escolhido. Aplique jitter Halton em [-0.5, 0.5] com pelo menos 8 · (largura_saida / largura_entrada)² fases. Entregue motion vectors em pixels, do quadro atual para o anterior, sem jitter. Aplique mip bias log2(entrada / saída). Execute antes do tone mapping, resete o histórico em cortes e deixe a UI depois. Critério: capturas paradas e em movimento sem tremor nem rastro, e tempo de GPU menor que no render nativo.",
    "aiKeywords": [
      "XeSS",
      "XMX",
      "DP4a",
      "temporal upscaling",
      "jitter",
      "motion vectors",
      "mip bias",
      "Intel Arc"
    ],
    "aiCaveats": [
      "Confira a convenção dos motion vectors: unidade, direção do eixo Y e presença de jitter",
      "Não fixe fator, mip bias ou tamanho do jitter por preset: consulte a versão do SDK",
      "Não aplique grão, motion blur ou UI antes do XeSS",
      "Não presuma XMX em GPUs de outros fabricantes; em D3D11, o XeSS só roda em Intel Arc"
    ],
    "tags": [
      "performance",
      "gpu",
      "renderização",
      "ia",
      "amostragem",
      "pipeline"
    ],
    "references": [
      {
        "title": "Intel XeSS Super Resolution (XeSS-SR) Developer Guide",
        "url": "https://www.intel.com/content/www/us/en/developer/articles/technical/xess-sr-developer-guide.html",
        "kind": "docs",
        "sourceName": "Intel",
        "verified": true
      },
      {
        "title": "Intel Xe Super Sampling 3 for Developers",
        "url": "https://www.intel.com/content/www/us/en/developer/topic-technology/gamedev/xess.html",
        "kind": "docs",
        "sourceName": "Intel",
        "verified": true
      }
    ]
  },
  {
    "slug": "fsr",
    "name": "FidelityFX Super Resolution",
    "ptName": "Super Resolução FidelityFX",
    "acronym": "FSR",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnologia",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Upscaler aberto da AMD: renderiza em resolução menor e reconstrói a saída. O FSR 1 é espacial; o FSR 2 em diante acumula quadros anteriores.",
    "technicalExplanation": "O custo por pixel cresce com a resolução: a 2x por eixo, a cena é sombreada com 1/4 dos pixels da saída. O FSR 1 usa só o quadro atual: o EASU reamostra com um filtro Lanczos aproximado, orientado pela direção da borda, e o RCAS aplica nitidez depois. Ele não recupera detalhe ausente na entrada, que precisa chegar com anti-aliasing. O FSR 2 é temporal: a câmera recebe jitter subpixel e o algoritmo reprojeta o histórico com motion vectors e profundidade, somando amostras de vários quadros. O FSR 3 combina upscaling temporal com geração de quadros, e o FSR 4 troca a heurística do upscaler por um modelo de machine learning, com hardware mais restrito.",
    "howItWorks": "1) Renderize em resolução menor: para 3840x2160 no modo Performance (2x), são 1920x1080. 2) FSR 1: depois do anti-aliasing e do tone mapping, o EASU lê 12 texels, estima a direção da borda, estica o kernel e limita o resultado ao mínimo e máximo dos 4 texels mais próximos; o RCAS faz a nitidez num filtro em cruz de 5 amostras. 3) FSR 2+: aplique jitter com ceil(8 × escala²) fases (32 em 2x), envie cor, profundidade e motion vectors, reprojete o histórico, rejeite o que ficou inválido, acumule e aplique nitidez. 4) Desenhe a UI na resolução de saída.",
    "problemsSolved": [
      "Como manter a taxa de quadros em 4K sem sombrear todos os pixels?",
      "Como ampliar uma imagem renderizada pequena sem o borrão do filtro bilinear?",
      "Como fazer upscaling em GPUs de várias marcas sem hardware dedicado de IA?"
    ],
    "whenToUse": [
      "Quando o gargalo é o custo por pixel na GPU",
      "FSR 1 quando o motor não fornece motion vectors nem jitter",
      "FSR 2+ quando o motor entrega cor, profundidade, motion vectors e jitter"
    ],
    "whenNotToUse": [
      "Quando o gargalo é CPU ou vértices: baixar a resolução quase não muda o tempo de quadro",
      "FSR 1 sobre imagem serrilhada ou ruidosa",
      "Quando texto e linhas finas precisam ficar exatos na resolução nativa"
    ],
    "advantages": [
      "Código aberto sob licença MIT nas versões 1 e 2",
      "FSR 1 é um passe de pós-processamento fácil de integrar",
      "FSR 2+ também substitui o anti-aliasing temporal do motor"
    ],
    "limitations": [
      "FSR 1 amplia o serrilhado e o flicker que já existem na entrada",
      "No temporal, motion vectors errados ou ausentes causam ghosting em partículas, transparências e texturas animadas",
      "RCAS gera NaN com entrada negativa e espera cor em [0, 1] no espaço perceptual",
      "O FSR 4 não roda em todo hardware que roda o FSR 1 a 3"
    ],
    "applications": [
      "Jogos de PC e console",
      "Portáteis e GPUs integradas",
      "Resolução dinâmica para segurar o tempo de quadro",
      "Visualização 3D em tempo real em telas de alta densidade"
    ],
    "aiBasicPrompt": "Integre o FSR 1 ao meu renderer. Entrada: cor com anti-aliasing e tone mapping, em sRGB [0, 1]. Saída: resolução da tela. Passes: EASU e depois RCAS, com a UI desenhada por último. Valide comparando capturas com bilinear e nativo.",
    "aiAdvancedPrompt": "Integre um upscaler temporal FSR 2 ou 3 ao meu renderer. Entradas em resolução de render: cor linear, profundidade, motion vectors sem jitter na escala esperada pela API, exposição e máscara reativa para transparências. Aplique jitter na projeção com ceil(8 × escala²) fases e mip bias log2(render/saída) - 1. Zere o histórico em cortes de câmera. Exponha os modos 1.5x, 1.7x e 2x. Critérios: imagem parada converge sem tremer, objetos em movimento não deixam rastro e o tempo de GPU fica abaixo do nativo.",
    "aiKeywords": [
      "FSR",
      "EASU",
      "RCAS",
      "upscaling temporal",
      "upscaling espacial",
      "jitter",
      "motion vectors"
    ],
    "aiCaveats": [
      "Diga qual versão do FSR usar: FSR 1 e FSR 2+ pedem entradas diferentes",
      "Confira sinal e unidade dos motion vectors; motionVectorScale errado borra tudo em movimento",
      "Não rode RCAS sobre HDR linear sem converter para [0, 1]; e aplique grão de filme depois do upscaling"
    ],
    "technologies": [
      "HLSL",
      "GLSL",
      "DirectX 12",
      "Vulkan"
    ],
    "libraries": [
      {
        "name": "FidelityFX-FSR",
        "ecosystem": "HLSL/GLSL",
        "url": "https://github.com/GPUOpen-Effects/FidelityFX-FSR"
      },
      {
        "name": "FidelityFX-FSR2",
        "ecosystem": "C++ / DirectX 12 / Vulkan",
        "url": "https://github.com/GPUOpen-Effects/FidelityFX-FSR2"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Reamostragem 1D: Lanczos2 com o limite de anti-ringing usado pela ideia do EASU\nconst sinc = (x) => (x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x));\nconst lanczos2 = (x) => (Math.abs(x) < 2 ? sinc(x) * sinc(x / 2) : 0);\n\n// p: 4 texels nas posições -1, 0, 1, 2; t: posição entre 0 e 1\nfunction resample(p, t) {\n  let soma = 0;\n  let peso = 0;\n  p.forEach((valor, i) => {\n    const w = lanczos2(t - (i - 1));\n    soma += valor * w;\n    peso += w;\n  });\n  const bruto = soma / peso;\n  const min = Math.min(p[1], p[2]);\n  const max = Math.max(p[1], p[2]);\n  return { bruto, final: Math.min(max, Math.max(min, bruto)) };\n}\n\nconst r = resample([0, 1, 1, 0], 0.5);\nconsole.assert(r.bruto > 1, \"os lobos negativos deveriam passar de 1\");\nconsole.assert(r.final === 1, \"o limite deveria cortar o excesso\");\nconsole.log(r.bruto.toFixed(3), r.final);",
    "codeLanguage": "javascript",
    "tags": [
      "performance",
      "gpu",
      "renderização",
      "pós-processamento",
      "amostragem"
    ],
    "references": [
      {
        "title": "FidelityFX Super Resolution 1.2 (FSR1)",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-spatial/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      },
      {
        "title": "AMD FidelityFX Super Resolution 3.1.6",
        "url": "https://gpuopen.com/manuals/fsr_sdk/techniques/super-resolution-upscaler/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      },
      {
        "title": "GPUOpen-Effects/FidelityFX-FSR: FidelityFX Super Resolution",
        "url": "https://github.com/GPUOpen-Effects/FidelityFX-FSR",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      }
    ]
  },
  {
    "slug": "dynamic-resolution-scaling",
    "name": "Dynamic Resolution Scaling",
    "ptName": "Escala de resolução dinâmica",
    "acronym": "DRS",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Ajusta a resolução interna da cena 3D conforme o tempo de GPU medido, para caber no orçamento do quadro. A imagem é reescalada para a resolução de saída.",
    "technicalExplanation": "DRS é uma malha de controle: a entrada é o tempo de GPU dos quadros anteriores e a saída é a escala s por eixo. O número de pixels é proporcional a s², então, se o custo for todo por pixel, a escala que atinge o alvo é s_novo = s × √(T_alvo / T_gpu). Geometria, sombras e outros custos fixos não encolhem com s, por isso o controlador aproxima o valor em passos. Ele usa uma margem abaixo do orçamento, zona morta para não oscilar, limites mínimo e máximo e queda rápida quando o quadro estoura. Melhorar a taxa de quadros só é possível quando o gargalo está na GPU e depende da resolução. O controle reduz quedas de quadro, mas não garante que elas sumam: a medição chega atrasada e um pico pode passar.",
    "howItWorks": "1) Aloque os alvos de renderização no tamanho máximo. 2) Meça o tempo de GPU com consultas de timer e suavize alguns quadros. 3) Compare com o alvo, por exemplo 15 ms num orçamento de 16,7 ms. 4) Com s = 1,0 e 20 ms medidos, s_novo = √(15 / 20) ≈ 0,87; em 1920×1080 isso dá cerca de 1663×935. 5) Limite o passo: caia rápido, suba devagar e ignore mudanças pequenas. 6) Desenhe a cena num viewport menor do alvo, limite as coordenadas UV à área usada e faça o upscale. 7) Desenhe a interface na resolução nativa.",
    "problemsSolved": [
      "Como manter 60 fps quando explosões e efeitos pesados sobrecarregam a placa de vídeo?",
      "Como fazer o jogo rodar liso em máquinas diferentes sem o jogador mexer nas opções gráficas?"
    ],
    "whenToUse": [
      "O gargalo é o custo por pixel na GPU e a carga varia muito entre cenas.",
      "A taxa de quadros alvo importa mais que a nitidez constante.",
      "O pipeline já tem um passo de upscale, como TAA com reamostragem, FSR ou DLSS."
    ],
    "whenNotToUse": [
      "O jogo está limitado pela CPU ou por vértices: baixar a resolução não recupera tempo.",
      "A saída exige pixels exatos, como capturas, ferramentas de CAD ou arte em pixel.",
      "Não há medição confiável do tempo de GPU na plataforma."
    ],
    "advantages": [
      "Troca nitidez por tempo de quadro só quando a carga sobe.",
      "Mantém a interface nítida, pois ela é desenhada na resolução nativa.",
      "Com viewport, muda de escala sem realocar texturas."
    ],
    "limitations": [
      "Passes que leem o alvo com UV de 0 a 1 amostram a área não usada e vazam cor nas bordas.",
      "O tempo de GPU chega com um ou mais quadros de atraso, então picos curtos estouram o orçamento.",
      "Com vsync, o intervalo entre quadros não mostra a folga da GPU; o controlador precisa de timer de GPU.",
      "Efeitos temporais erram se o histórico e os motion vectors ignorarem que a escala mudou."
    ],
    "applications": [
      "Jogos de console com alvo fixo de 30 ou 60 fps",
      "Aplicações VR, em que quadro perdido causa desconforto",
      "Jogos para celular e notebook sob limite térmico ou de bateria",
      "Visualizadores web 3D em telas de alta densidade"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Direct3D 12",
      "Vulkan",
      "Unreal Engine",
      "Unity HDRP"
    ],
    "libraries": [
      {
        "name": "Unity HDRP",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Dynamic-Resolution.html"
      },
      {
        "name": "Unreal Engine Dynamic Resolution",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/dynamic-resolution-in-unreal-engine"
      }
    ],
    "languages": [
      "JavaScript",
      "C++",
      "C#",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Controlador DRS: tempo de GPU -> escala por eixo\nfunction nextScale(scale, gpuMs, opts) {\n  const { targetMs, min, max, deadZone, maxDown, maxUp } = opts;\n  const error = (gpuMs - targetMs) / targetMs;\n  if (Math.abs(error) < deadZone) return scale;\n  // pixels ~ escala^2, por isso a raiz quadrada\n  const ideal = scale * Math.sqrt(targetMs / gpuMs);\n  const step = Math.max(-maxDown, Math.min(maxUp, ideal - scale));\n  return Math.max(min, Math.min(max, scale + step));\n}\n\nconst opts = { targetMs: 15, min: 0.5, max: 1, deadZone: 0.05, maxDown: 0.15, maxUp: 0.03 };\nlet s = 1;\n// modelo de GPU: 4 ms fixos + 16 ms de custo por pixel (total em escala 1)\nconst gpu = (k) => 4 + 16 * k * k;\nfor (let frame = 0; frame < 20; frame++) s = nextScale(s, gpu(s), opts);\n\n// 20 ms -> alvo 15 ms: um passo deve dar raiz(0,75)\nconsole.assert(Math.abs(nextScale(1, 20, opts) - Math.sqrt(0.75)) < 1e-9, 'escala ideal errada');\nconsole.assert(Math.abs(gpu(s) - 15) / 15 < 0.05, 'fora da zona alvo');\nconsole.log(s.toFixed(3), Math.round(1920 * s), Math.round(1080 * s), gpu(s).toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente dynamic resolution (DRS) no meu renderizador. Entrada: tempo de GPU por quadro e alvo em ms. Saída: escala por eixo entre 0,5 e 1,0 aplicada à cena 3D, com interface em resolução nativa. Critério: sob carga pesada de pixels, o tempo de GPU volta a ficar abaixo do alvo em até 1 segundo.",
    "aiAdvancedPrompt": "Implemente um controlador de DRS. Entradas: tempo de GPU por timer query (assíncrono), alvo com margem abaixo do orçamento, escala mínima e máxima. Calcule a escala ideal com s × √(alvo / medido), use zona morta de cerca de 5%, queda rápida, subida lenta e reação imediata após quadros seguidos acima do orçamento. Aloque os alvos no tamanho máximo e mude só o viewport; ajuste UVs com a razão real em pixels inteiros. Atualize TAA e motion vectors com a escala de cada quadro. Se o timer não existir, mantenha escala fixa. Verifique com um teste de carga artificial que a escala converge sem oscilar e que não há vazamento de cor nas bordas.",
    "aiKeywords": [
      "dynamic resolution",
      "DRS",
      "resolution scale",
      "GPU frame time",
      "render scale",
      "upscaling",
      "frame budget",
      "viewport scaling"
    ],
    "aiCaveats": [
      "Não use o intervalo do requestAnimationFrame como tempo de GPU: com vsync ele fica preso à taxa da tela.",
      "Em WebGL e WebGPU, o timer de GPU é opcional; detecte o suporte antes de depender dele.",
      "A escala é por eixo: 0,5 significa um quarto dos pixels, e não metade.",
      "Redimensionar o canvas ou recriar alvos a cada ajuste causa engasgos; mude o viewport."
    ],
    "tags": [
      "performance",
      "gpu",
      "renderização",
      "pipeline",
      "web-3d"
    ],
    "references": [
      {
        "title": "Dynamic Resolution Rendering",
        "url": "https://www.intel.com/content/dam/develop/external/us/en/documents/dynamicresolutionrendering-183334.pdf",
        "kind": "article",
        "sourceName": "Intel (Doug Binks)",
        "verified": true
      },
      {
        "title": "Dynamic Resolution in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/dynamic-resolution-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Dynamic Resolution (HDRP)",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Dynamic-Resolution.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "frame-generation",
    "name": "Frame Generation",
    "ptName": "Geração de Quadros",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Cria quadros sintéticos entre quadros renderizados, usando fluxo óptico e vetores de movimento. O FPS exibido sobe, mas a resposta ao controle não acompanha.",
    "technicalExplanation": "Na interpolação, o quadro G fica entre os quadros reais N e N+1. Por isso o N+1 precisa estar pronto antes de G aparecer, e é retido para manter o ritmo. Com um quadro gerado e intervalo real T, a tela troca a cada T/2 e o atraso extra é de cerca de T/2 mais o custo de geração. Entrada e simulação continuam na taxa real: 120 FPS exibidos a partir de 60 reais respondem, no máximo, como 60. Vetores de movimento descrevem a geometria. O fluxo óptico, estimado pela imagem, cobre sombras, reflexos e partículas que os vetores não seguem. Ferramentas que reduzem a fila de renderização, como o NVIDIA Reflex, compensam parte do atraso, mas também funcionam sem geração.",
    "howItWorks": "1. O jogo renderiza o quadro N+1 e entrega cor, profundidade e vetores de movimento. 2. O passo de fluxo óptico compara N e N+1. 3. Cada pixel do quadro intermediário busca cor nos dois vizinhos, com meio deslocamento para cada lado. Regiões recém-reveladas existem em só um deles e precisam de máscara ou preenchimento. 4. A HUD é composta à parte para não distorcer. 5. A apresentação mostra G e depois N+1 em intervalos iguais. Exemplo: a 60 FPS reais, T = 16,7 ms e a tela mostra 120 FPS, um quadro a cada 8,3 ms. Se gerar custar 3,3 ms da GPU, a taxa real cai para 50 e a exibida fica em 100.",
    "problemsSolved": [
      "Como deixar o movimento mais fluido em uma tela de 120 Hz ou mais sem renderizar o dobro de quadros?",
      "Como aumentar o FPS exibido quando a CPU limita o jogo?"
    ],
    "whenToUse": [
      "Jogos com câmera suave e taxa real já alta; a AMD recomenda no mínimo 60 FPS antes da interpolação no FSR 3",
      "Telas de alta taxa de atualização, de preferência com taxa variável",
      "Cenas limitadas pela CPU em que a GPU tem folga"
    ],
    "whenNotToUse": [
      "Taxa real baixa; a AMD orienta evitar menos de 30 FPS antes da interpolação",
      "Jogos competitivos em que cada milissegundo de resposta conta",
      "Benchmarks ou metas de desempenho que precisam medir quadros realmente renderizados"
    ],
    "advantages": [
      "Aumenta a fluidez percebida do movimento",
      "Não exige mais trabalho de simulação nem de draw calls por quadro gerado",
      "Aproveita dados que um renderizador temporal já produz"
    ],
    "limitations": [
      "Adiciona latência porque o quadro real é retido",
      "Desoclusões, objetos finos, transparências e texto podem gerar fantasmas ou deformações",
      "Consome tempo de GPU e memória de vídeo, o que pode reduzir a taxa real",
      "Cortes de câmera sem aviso de reset misturam duas cenas diferentes"
    ],
    "applications": [
      "Jogos AAA com ray tracing pesado",
      "Simuladores de voo e jogos limitados pela CPU",
      "Modos de desempenho em PC com monitor de alta taxa",
      "Visualização em tempo real com movimento de câmera contínuo"
    ],
    "technologies": [
      "DLSS Frame Generation",
      "AMD FSR 3",
      "DirectX 12",
      "Optical Flow"
    ],
    "libraries": [
      {
        "name": "AMD FidelityFX SDK",
        "ecosystem": "C++",
        "url": "https://github.com/GPUOpen-LibrariesAndSDKs/FidelityFX-SDK"
      }
    ],
    "languages": [
      "C++",
      "HLSL"
    ],
    "codeExample": "// Modelo 2x: um quadro sintético no meio de dois quadros reais.\nfunction pacing(renderMs, genMs) {\n  const realMs = renderMs + genMs;   // o passo de geração disputa a GPU\n  return {\n    realFps: 1000 / realMs,          // taxa de entrada e simulação\n    shownFps: 2000 / realMs,         // taxa exibida na tela\n    holdMs: realMs / 2 + genMs       // atraso extra aproximado do quadro real\n  };\n}\n// Busca bidirecional no pixel x (1D), com movimento linear em pixels.\nfunction midpoint(prev, next, x, motion) {\n  const a = prev[x - motion / 2];\n  const b = next[x + motion / 2];\n  return (a + b) / 2;\n}\nconst prev = [0, 0, 9, 0, 0, 0, 0];\nconst next = [0, 0, 0, 0, 0, 0, 9];\nconst mid = midpoint(prev, next, 4, 4);\nconsole.assert(mid === 9, \"o objeto deve estar no meio do caminho\");\nconst r = pacing(1000 / 60, 0);\nconsole.assert(Math.round(r.shownFps) === 120);\nconsole.assert(Math.round(r.realFps) === 60);\nconst c = pacing(1000 / 60, 10 / 3);\nconsole.assert(Math.round(c.realFps) === 50 && Math.round(c.shownFps) === 100);\nconsole.log(mid, r, c);\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Explique e implemente um protótipo 2D de interpolação de quadros: entradas são dois quadros e um campo de movimento em pixels; saída é o quadro do meio. Teste com um quadrado que anda 8 px e verifique que ele aparece deslocado 4 px.",
    "aiAdvancedPrompt": "Integre geração de quadros 2x em um renderizador que já produz cor, profundidade e vetores de movimento. Entradas: cor sem HUD, profundidade, vetores na convenção e escala exigidas pelo SDK, matriz de câmera sem jitter e flag de reset em cortes. Saídas: quadro intermediário e apresentação com intervalos iguais, com a HUD composta depois. Critérios verificáveis: registrar separadamente FPS real e exibido, medir latência do clique ao pixel com o recurso ligado e desligado, e revisar quadros gerados em desoclusões, partículas, HUD e cortes de câmera.",
    "aiKeywords": [
      "frame interpolation",
      "optical flow",
      "motion vectors",
      "frame pacing",
      "input latency",
      "disocclusion"
    ],
    "aiCaveats": [
      "Não apresente FPS exibido como FPS renderizado nem como ganho de responsividade",
      "Sinal, escala e espaço dos vetores de movimento errados (pixels ou UV, com ou sem jitter) produzem rastros",
      "Interpolar a HUD junto com a cena deforma textos e miras",
      "Não confunda com upscaling: gerar quadros e aumentar resolução são passos distintos"
    ],
    "tags": [
      "performance",
      "gpu",
      "renderização",
      "animação",
      "pipeline"
    ],
    "references": [
      {
        "title": "FidelityFX Super Resolution 3.1.4 (FSR3) - Upscaling and Frame Generation",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/techniques/super-resolution-interpolation/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      },
      {
        "title": "NVIDIA DLSS 3: AI-Powered Performance Multiplier Boosts Frame Rates By Up To 4X",
        "url": "https://www.nvidia.com/en-au/geforce/news/dlss3-ai-powered-neural-graphics-innovations/",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "AMD FidelityFX Super Resolution 3 (FSR 3)",
        "url": "https://gpuopen.com/fidelityfx-superresolution-3/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      }
    ]
  }
];
