import type { SeedConcept } from "./types";

export const CONCEPTS_PART_11: SeedConcept[] = [
  {
    "slug": "fft-ocean",
    "name": "FFT Ocean",
    "ptName": "Oceano por FFT",
    "acronym": "FFT",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Gera a superfície de um oceano somando milhares de ondas sorteadas de um espectro estatístico e avaliadas de uma vez por uma FFT inversa em uma grade periódica.",
    "technicalExplanation": "A altura é uma soma de senoides: h(x,t) = Σ h̃(k,t)·e^(ik·x), com k = 2πn/L em uma grade N×N. Um espectro (Phillips, JONSWAP) diz quanta energia cada vetor de onda k recebe conforme o vento. Em águas profundas, cada onda gira com ω = √(g·|k|), então ondas longas viajam mais rápido. Para a altura sair real, h̃(k,t) = h̃0(k)·e^(iωt) + conj(h̃0(−k))·e^(−iωt). A soma direta custa O(N⁴) por quadro; a FFT 2D reduz para O(N²·log N). O resultado se repete a cada L metros. O modelo é linear: não há arrebentação nem interação com costa ou objetos.",
    "howItWorks": "1) Uma vez, sorteie para cada k dois números gaussianos e multiplique por √(P(k)/2), gerando h̃0(k). 2) A cada quadro, gire as amplitudes com ω = √(g·|k|). 3) Aplique a FFT inversa 2D para obter a altura. 4) Com mais FFTs, obtenha inclinações (para as normais) e deslocamento horizontal, que afina as cristas. 5) Onde o Jacobiano desse deslocamento fica negativo, a malha se dobra: use como máscara de espuma. Exemplo: com L = 256 m e n = 8, o comprimento de onda é 32 m, ω ≈ 1,39 rad/s e o período ≈ 4,5 s.",
    "problemsSolved": [
      "Como fazer um mar aberto com ondas de muitos tamanhos sem animar cada onda à mão?",
      "Como somar dezenas de milhares de ondas por quadro em tempo real?",
      "Como mudar o mar de calmo para agitado só ajustando o vento?"
    ],
    "whenToUse": [
      "Oceano aberto e profundo visto de navios, praias distantes ou câmera aérea",
      "Cenas em que o estado do mar precisa responder a velocidade e direção do vento",
      "Quando há compute shader ou fragment shader com várias passadas disponíveis na GPU"
    ],
    "whenNotToUse": [
      "Lagos, piscinas ou efeitos pequenos, onde poucas ondas Gerstner ou mapas de normais bastam",
      "Água que precisa reagir a barcos, obstáculos ou personagens",
      "Ondas arrebentando na praia, que exigem outro modelo perto da costa"
    ],
    "advantages": [
      "Milhares de ondas a custo O(N²·log N)",
      "Qualquer quadro é calculado direto do tempo t, sem acumular erro",
      "Altura, normais, deslocamento e espuma saem do mesmo espectro"
    ],
    "limitations": [
      "O padrão se repete a cada L metros e o mosaico aparece em vistas altas; some cascatas com tamanhos L diferentes",
      "Deslocamento horizontal forte faz a superfície atravessar a si mesma nas cristas",
      "Consultar a altura em um ponto (flutuação) exige ler dados da GPU ou recalcular na CPU, e o deslocamento horizontal pede busca iterativa",
      "Teoria linear de águas profundas: sem arrebentação, refração pelo fundo ou esteiras"
    ],
    "applications": [
      "Mar aberto em jogos de navegação",
      "Planos de oceano em filmes, como Titanic e Waterworld",
      "Simuladores marítimos",
      "Fundos oceânicos em visualizações 3D para web com GPU"
    ],
    "technologies": [
      "WebGPU compute shaders",
      "WebGL 2",
      "DirectX 11 compute",
      "GLSL",
      "WGSL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL",
      "HLSL"
    ],
    "codeExample": "// Corte 1D do oceano; em 2D, aplique a mesma FFT às linhas e depois às colunas\nconst N = 64, size = 64, g = 9.81, wind = 8, L = wind * wind / g;\nconst kOf = (i) => (2 * Math.PI * (i < N / 2 ? i : i - N)) / size;\n// Amplitude inicial pela raiz de Phillips, com fase fixa para ser reprodutível\nconst h0 = Array.from({ length: N }, (_, i) => {\n  const k = Math.abs(kOf(i));\n  if (k === 0 || i === N / 2) return [0, 0];\n  const a = 0.01 * Math.sqrt(Math.exp(-1 / (k * L) ** 2) / k ** 4);\n  return [a * Math.cos(i * 12.9898), a * Math.sin(i * 12.9898)];\n});\nfunction ifft(x) {\n  const n = x.length;\n  if (n === 1) return x;\n  const even = ifft(x.filter((_, i) => i % 2 === 0));\n  const odd = ifft(x.filter((_, i) => i % 2 === 1));\n  const out = new Array(n);\n  for (let j = 0; j < n / 2; j++) {\n    const c = Math.cos((2 * Math.PI * j) / n), s = Math.sin((2 * Math.PI * j) / n);\n    const re = c * odd[j][0] - s * odd[j][1], im = c * odd[j][1] + s * odd[j][0];\n    out[j] = [even[j][0] + re, even[j][1] + im];\n    out[j + n / 2] = [even[j][0] - re, even[j][1] - im];\n  }\n  return out;\n}\nfunction heights(t) {\n  return ifft(h0.map(([a, b], i) => {\n    const w = Math.sqrt(g * Math.abs(kOf(i))), c = Math.cos(w * t), s = Math.sin(w * t);\n    const [p, q] = h0[(N - i) % N]; // h0 em -k, usado conjugado\n    return [a * c - b * s + p * c - q * s, a * s + b * c - p * s - q * c];\n  }));\n}\nconst h = heights(2.5);\nconsole.assert(h.every(([, im]) => Math.abs(im) < 1e-9), \"altura deve ser real\");\nconsole.log(h.slice(0, 4).map(([re]) => re.toFixed(3)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um oceano FFT de Tessendorf com grade N=256 e tamanho L=250 m. Entradas: velocidade e direção do vento, tempo. Saídas: textura de altura e de normais. Aceite se a parte imaginária da altura for quase zero e as bordas do patch casarem sem emenda.",
    "aiAdvancedPrompt": "Implemente em compute shaders um oceano FFT com N=256 e 3 cascatas de tamanhos diferentes, sem sobrepor faixas de k. Entradas: vento U (m/s), direção, fetch (m), escala de choppiness λ, tempo. Gere h̃0 uma vez com espectro JONSWAP e espalhamento direcional; por quadro evolua com ω = √(g·|k|) e calcule por FFT inversa altura, deslocamento x/z e derivadas. Saídas: texturas de deslocamento, normais e máscara de espuma pelo Jacobiano. Valide: a FFT contra uma DFT direta em N=8 (erro < 1e-4), altura real e ondas maiores quando U aumenta.",
    "aiKeywords": [
      "Tessendorf",
      "Phillips spectrum",
      "JONSWAP",
      "inverse FFT",
      "dispersion relation",
      "choppy waves",
      "Jacobian foam",
      "spectral ocean",
      "cascades"
    ],
    "aiCaveats": [
      "Mantenha a mesma convenção de índices entre o espectro e a FFT; frequências negativas fora de lugar geram padrão de xadrez ou mar sem sentido",
      "O termo k = 0 divide por zero: zere-o",
      "Use metros, segundos e g = 9,81; a escala de uma FFT inversa que divide por N² muda a altura das ondas",
      "Em GPU, use texturas de ponto flutuante para o espectro e as passadas da FFT"
    ],
    "tags": [
      "água",
      "simulação",
      "gpu",
      "matemática",
      "shaders",
      "procedural"
    ],
    "references": [
      {
        "title": "Simulating Ocean Water (Jerry Tessendorf, course notes)",
        "url": "https://jtessen.people.clemson.edu/reports/papers_files/coursenotes2004.pdf",
        "kind": "paper",
        "sourceName": "Clemson University",
        "verified": true
      },
      {
        "title": "Empirical Directional Wave Spectra for Computer Graphics (Horvath, 2015)",
        "url": "https://cdn.shopify.com/s/files/1/0134/1131/9867/files/EmpiricalDirectionalWaveSpectra_DigiPro2015_Jun20_2015_Optimized.pdf",
        "kind": "paper",
        "sourceName": "DigiPro 2015",
        "verified": true
      },
      {
        "title": "Ocean Surface Simulation (NVIDIA slides, DirectX 11 compute)",
        "url": "https://developer.download.nvidia.com/assets/gamedev/files/sdk/11/OceanCS_Slides.pdf",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "shoreline-waves",
    "name": "Shoreline Waves",
    "ptName": "Ondas de Praia",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Ondas que sentem o fundo perto da praia: desaceleram, encurtam, crescem, quebram e viram uma lâmina de espuma que sobe e desce na areia.",
    "technicalExplanation": "A profundidade h controla a onda. O período T não muda. Pela dispersão linear, ω² = g·k·tanh(k·h): quando h diminui, o número de onda k cresce, o comprimento encurta e a velocidade c = ω/k cai, tendendo a √(g·h) em água rasa. O fluxo de energia se conserva enquanto não há quebra, então H = H0·√(cg0/cg), com cg a velocidade de grupo; em água rasa isso vira H ∝ h^(-1/4). A crista quebra quando H/h chega perto de 0,78, valor de referência que na prática varia com a declividade do fundo. Depois da quebra, a altura fica limitada pela profundidade e o resto vira swash: o vai e vem da água na face da praia. A teoria linear é aproximada perto da quebra.",
    "howItWorks": "1. Obtenha h por ponto, de um mapa de batimetria, e a distância até a costa, de um SDF. 2. Resolva k pela dispersão. 3. Acumule a fase ao longo da direção de propagação, φ = ∫k dx − ω·t, para as cristas se comprimirem sem saltos. 4. Calcule H pelo empolamento e limite a 0,78·h. 5. Onde o limite atua, emita espuma e afine a crista para a frente. 6. Na areia, anime a borda da lâmina como um corpo freado pela gravidade. Exemplo: T = 8 s e H0 = 1 m dão c = 8,9 m/s em h = 10 m e 4,3 m/s em h = 2 m. A onda quebra perto de h = 1,64 m.",
    "problemsSolved": [
      "Como fazer as ondas diminuírem de velocidade e se juntarem ao chegar na praia?",
      "Como decidir onde a onda deve quebrar e gerar espuma?",
      "Como fazer a água avançar e recuar na areia sem um plano fixo cortando o terreno?"
    ],
    "whenToUse": [
      "Cenas com praia visível em que o oceano aberto atravessaria o terreno",
      "Fundo com declive suave e linha de costa conhecida em tempo de autoria ou de carga",
      "Orçamento que não comporta um simulador de fluido para a zona de arrebentação"
    ],
    "whenNotToUse": [
      "Mar aberto ou água funda, onde o fundo não afeta as ondas",
      "Quando a quebra em tubo precisa interagir com corpos: use simulação com partículas ou 3D",
      "Estudos de engenharia costeira, que pedem modelos validados como os de Boussinesq"
    ],
    "advantages": [
      "Custo por vértice baixo, sem estado entre quadros",
      "A batimetria posiciona quebra e espuma sem pintura manual",
      "Parâmetros com significado físico: altura em água funda, período e declive"
    ],
    "limitations": [
      "Um mapa de altura tem um valor por (x, z), então não representa a crista dobrada em tubo",
      "Calcular fase como k(h)·x com k variável distorce o espaçamento das cristas, e o erro cresce com a distância x da origem; é preciso integrar k",
      "H/h cresce sem limite quando h tende a zero: sem um piso em h e um teto em H surgem picos e NaN",
      "Refração e difração em baías e quebra-mares não aparecem sem um campo de direções próprio"
    ],
    "applications": [
      "Praias em jogos de mundo aberto",
      "Ilhas e litorais em simuladores de navegação",
      "Visualizações educativas de processos costeiros",
      "Cenas web com câmera próxima da areia"
    ],
    "aiBasicPrompt": "Implemente ondas de praia em um shader de água. Entradas: mapa de profundidade em metros, período T em segundos e altura H0 em metros. Reduza velocidade e comprimento com a profundidade, limite H a 0,78·h e gere espuma onde o limite atuar. Aceite se a espuma acompanhar o contorno da costa.",
    "aiAdvancedPrompt": "Implemente a zona de arrebentação sobre um heightfield. Entradas: batimetria em metros, SDF da costa, T, H0, gamma (padrão 0,78). Saídas: deslocamento, normal, máscara de espuma e máscara de areia molhada. Resolva ω² = g·k·tanh(k·h) por iteração ou por tabela 1D, com piso em h. Pré-calcule o tempo de percurso até a costa integrando 1/c e use a fase ω·(tempo restante + t). Use H = min(H0·√(cg0/cg), gamma·h). Anime o swash com desaceleração g·sin(beta). Aceite se T for igual em qualquer profundidade, as cristas se aproximarem rumo à praia e não houver NaN em h = 0.",
    "aiKeywords": [
      "wave shoaling",
      "breaking waves",
      "swash",
      "surf zone",
      "dispersion relation",
      "bathymetry",
      "breaker index",
      "shoreline foam"
    ],
    "aiCaveats": [
      "Mantenha metros e segundos: profundidade lida do depth buffer em espaço de visão não é a profundidade vertical da água",
      "O valor 0,78 vem da teoria de onda solitária; não o trate como exato para todo declive",
      "Não troque o período com a profundidade; só comprimento, velocidade e altura mudam",
      "Se a espuma usar textura de histórico, faça ping-pong e libere os render targets ao destruir a cena"
    ],
    "technologies": [
      "GLSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "const g = 9.81, T = 8, H0 = 1, gamma = 0.78;\nconst w = 2 * Math.PI / T;\n\nfunction wave(h) {\n  // Newton em w^2 = g k tanh(kh); T fica constante\n  let k = w / Math.sqrt(g * h);\n  for (let i = 0; i < 20; i++) {\n    const t = Math.tanh(k * h);\n    k -= (g * k * t - w * w) / (g * t + g * k * h * (1 - t * t));\n  }\n  const c = w / k;\n  const cg = 0.5 * c * (1 + 2 * k * h / Math.sinh(2 * k * h));\n  const cg0 = g / (2 * w); // águas profundas\n  const H = H0 * Math.sqrt(cg0 / cg);\n  return { L: 2 * Math.PI / k, c, H, breaking: H > gamma * h };\n}\n\nlet h = 10;\nwhile (!wave(h).breaking) h -= 0.01;\nconsole.assert(h > 1.6 && h < 1.7, \"profundidade de quebra\", h);\nconsole.assert(wave(2).c < wave(10).c, \"a onda deve desacelerar\");\nconsole.log(\"quebra em h =\", h.toFixed(2), \"m, H =\", wave(h).H.toFixed(2), \"m\");",
    "codeLanguage": "javascript",
    "tags": [
      "água",
      "física",
      "simulação",
      "animação",
      "shaders",
      "procedural"
    ],
    "references": [
      {
        "title": "Real-time Breaking Waves for Shallow Water Simulations",
        "url": "https://matthias-research.github.io/pages/publications/breakingWaves.pdf",
        "kind": "paper",
        "sourceName": "Thürey et al.",
        "verified": true
      },
      {
        "title": "Celeris: A GPU-accelerated open source software with a Boussinesq-type wave solver for real-time interactive simulation and visualization",
        "url": "https://arxiv.org/abs/1611.05984",
        "kind": "paper",
        "sourceName": "arXiv",
        "verified": true
      },
      {
        "title": "Breaker index",
        "url": "https://www.coastalwiki.org/traits/Breaker_index",
        "kind": "docs",
        "sourceName": "Coastal Wiki",
        "verified": true
      }
    ]
  },
  {
    "slug": "flow-maps",
    "name": "Flow Maps",
    "ptName": "Mapas de fluxo",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Textura com um vetor 2D por ponto que desloca as UVs ao longo do tempo, fazendo a água contornar pedras e margens com direção e velocidade locais.",
    "technicalExplanation": "O flow map guarda em R e G a velocidade 2D do escoamento, decodificada como f = rg * 2 - 1. O shader não move geometria: ele desloca a coordenada de leitura da textura, uv' = uv - f * força * p. Se p crescesse sem limite, a textura se esticaria até virar borrões. Por isso p = frac(t) reinicia a cada ciclo, e duas amostras defasadas em meio ciclo se revezam com peso w = 1 - |1 - 2p|. Cada camada reinicia quando seu peso é zero, e os dois pesos somam 1. O custo é uma leitura do flow map e duas da textura animada, mais uma de ruído se ele vier em textura separada. O campo é pintado ou gerado antes, então o fluxo não reage a objetos em movimento, a menos que o mapa seja atualizado em tempo de execução.",
    "howItWorks": "1) Ler o flow map nas UVs da superfície e decodificar o vetor. Ex.: R = 0,7 e G = 0,5 dão f ≈ (0,4; 0). 2) Calcular pA = frac(t) e pB = frac(t + 0,5). Com t = 1,25: pA = 0,25 e pB = 0,75. 3) Deslocar as UVs: a fase A anda 0,1 contra o vetor e a fase B anda 0,3, o que faz o desenho parecer seguir o vetor. 4) Somar 0,5 às UVs da fase B para que as camadas não repitam o mesmo trecho. 5) Calcular os pesos: 0,5 e 0,5. 6) Misturar as duas normais com os pesos e normalizar. 7) Somar um ruído de baixa frequência a t para que a superfície não pulse toda ao mesmo tempo.",
    "problemsSolved": [
      "Como fazer a água de um rio contornar pedras sem simular o fluido?",
      "Como dar direção e velocidade diferentes a cada trecho de uma superfície com uma textura só?",
      "Como animar uma textura distorcida para sempre sem ela esticar?"
    ],
    "whenToUse": [
      "Rios, canais e pântanos com escoamento estável em torno de obstáculos fixos",
      "Lava, lodo ou nuvens que seguem caminhos definidos por um artista",
      "Quando o desempenho não comporta uma simulação de fluido por quadro"
    ],
    "whenNotToUse": [
      "A água precisa reagir a personagens ou objetos em movimento",
      "Oceano aberto dominado por ondas com deslocamento de geometria",
      "Padrões com formas nítidas que não toleram a mistura de duas cópias"
    ],
    "advantages": [
      "Controle local de direção e velocidade em uma textura de baixa resolução",
      "Não precisa de vértices extras nem de estado entre quadros",
      "Reaproveita o normal map e o shader de reflexo e refração existentes"
    ],
    "limitations": [
      "O fluxo é só visual: não desloca a geometria nem empurra objetos",
      "A mistura das fases reduz o contraste e pode pulsar ou mostrar imagem dupla",
      "Gradientes fortes no mapa cisalham e esticam a textura",
      "Um mapa lido como sRGB ou com compressão agressiva entorta os vetores"
    ],
    "applications": [
      "Rios e corredeiras em jogos",
      "Guiar o jogador pelo sentido da correnteza, como nos pântanos de Left 4 Dead 2",
      "Detritos flutuando em água suja, como em Portal 2",
      "Lava escorrendo em cenários",
      "Visualização de campos vetoriais 2D"
    ],
    "aiBasicPrompt": "Escreva um shader de água com flow map. Entradas: flowMap (RG), normalMap tileável, tempo, velocidade e força. Use duas fases defasadas em 0,5 com peso triangular. Saída: a normal em tangent space. Verifique que os pesos somam 1.",
    "aiAdvancedPrompt": "Implemente um fragment shader de água com flow map e two-phase blending. Entradas: flowMap linear (RG = direção, sem sRGB), ruído no canal A, normalMap tileável, uTime, uSpeed, uFlowStrength, uTiling e uJump. Passos: f = rg * 2 - 1; t = uTime * uSpeed + ruído; pA = fract(t), pB = fract(t + 0.5); uv = (uv - f * uFlowStrength * p) * uTiling + fase + (t - p) * uJump; pesos 1 - abs(1 - 2p). Escale a inclinação da normal por length(f). Aceite se: pesos somam 1, não há salto visível no reinício e, com uJump = 0, um mapa neutro deixa o desenho sem deriva perceptível.",
    "aiCaveats": [
      "O sinal e os eixos do vetor dependem da convenção de UV da ferramenta que gerou o mapa; teste com um fluxo só em +U e outro só em +V",
      "Importe o flow map como dado linear; a conversão sRGB desloca o zero",
      "Em 8 bits, 0,5 não existe: 128/255 gera uma deriva pequena em água que deveria estar parada",
      "A força é medida em UV antes do tiling; mudar a escala das UVs muda a velocidade em metros"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WebGL",
      "Houdini"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Flow map com duas fases: UVs e pesos em um pixel\nconst frac = (x) => x - Math.floor(x);\nconst decode = (r, g) => [r * 2 - 1, g * 2 - 1];\n\nfunction flowSample(uv, flow, time, strength, phaseOffset) {\n  const p = frac(time + phaseOffset);\n  return {\n    uv: [\n      uv[0] - flow[0] * strength * p + phaseOffset,\n      uv[1] - flow[1] * strength * p + phaseOffset,\n    ],\n    weight: 1 - Math.abs(1 - 2 * p),\n  };\n}\n\nconst flow = decode(0.7, 0.5); // aproximadamente (0.4, 0)\nconst a = flowSample([0.5, 0.5], flow, 1.25, 1, 0);\nconst b = flowSample([0.5, 0.5], flow, 1.25, 1, 0.5);\n\nconsole.assert(Math.abs(a.uv[0] - 0.4) < 1e-9, \"fase A anda 0.1\");\nconsole.assert(Math.abs(b.uv[0] - 0.7) < 1e-9, \"fase B anda 0.3 e soma 0.5\");\nconsole.assert(Math.abs(a.weight + b.weight - 1) < 1e-9, \"pesos somam 1\");\nconsole.log(a, b);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "flow map",
      "two-phase blending",
      "UV distortion",
      "water shader",
      "vector field",
      "normal map",
      "river flow"
    ],
    "tags": [
      "água",
      "shaders",
      "texturas",
      "animação",
      "renderização",
      "materiais"
    ],
    "references": [
      {
        "title": "Water Flow in Portal 2 (SIGGRAPH 2010)",
        "url": "https://www.advances.realtimerendering.com/s2010/Vlachos-Waterflow(SIGGRAPH%202010%20Advanced%20RealTime%20Rendering%20Course).pdf",
        "kind": "paper",
        "sourceName": "Alex Vlachos, Valve",
        "verified": true
      },
      {
        "title": "Texture Distortion",
        "url": "https://catlikecoding.com/unity/tutorials/flow/texture-distortion/",
        "kind": "article",
        "sourceName": "Catlike Coding",
        "verified": true
      }
    ]
  },
  {
    "slug": "refraction",
    "name": "Refraction",
    "ptName": "Refração",
    "categorySlug": "shaders-materiais",
    "conceptType": "fenomeno_fisico",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Desvio da luz ao cruzar a fronteira entre dois meios, como ar e água. Segue a lei de Snell e, em tempo real, costuma ser aproximado distorcendo a imagem da cena vista através da superfície.",
    "technicalExplanation": "A lei de Snell diz que n1 sin θ1 = n2 sin θ2, com os ângulos medidos a partir da normal. O índice de refração é cerca de 1,0 no ar e 1,333 na água. Ao entrar na água o raio se aproxima da normal. Ao sair, ele se afasta, e acima de 48,6° não há transmissão: ocorre reflexão interna total. A fração refletida vem de Fresnel, cerca de 2% em incidência normal. Em screen space não se traça o raio: renderiza-se a cena sem a água em uma textura e lê-se essa textura com UV deslocada pela normal da superfície. O custo é baixo, mas só aparece o que já está na tela, e o deslocamento é uma aproximação visual sem a geometria real do raio.",
    "howItWorks": "1) Renderize os objetos opacos em uma textura de cor e outra de profundidade. 2) Desenhe a água e calcule a UV de tela do fragmento. 3) Some à UV o desvio: uv2 = uv + normal.xz * força. Com normal.x = 0,2 e força = 0,05, a UV anda 0,01, ou 19 pixels em uma largura de 1920. 4) Leia a profundidade em uv2. Se ali houver algo à frente da água, use a uv original. 5) Misture com o reflexo usando Fresnel. Para o raio exato: com 45° no ar, sin θ2 = 0,707 / 1,333 = 0,530, logo θ2 = 32°.",
    "problemsSolved": [
      "Como faço o fundo da piscina parecer torto quando a água se mexe?",
      "Como mostrar o que está submerso sem que a água pareça um vidro plano e parado?"
    ],
    "whenToUse": [
      "Água rasa ou clara em que o fundo e os objetos submersos aparecem",
      "Vidro, gelo e outros materiais transparentes com superfície ondulada",
      "Jogos e visualizações web que não podem pagar ray tracing"
    ],
    "whenNotToUse": [
      "Água opaca, turva ou muito profunda, em que o fundo não aparece",
      "Lentes e óptica de precisão, que exigem traçar os raios pela geometria",
      "Cenas em que o objeto refratado está quase sempre fora da tela"
    ],
    "advantages": [
      "Uma passada de cena opaca e poucas leituras de textura por fragmento",
      "Reage às ondas pela mesma normal usada na iluminação",
      "Funciona com qualquer geometria opaca já desenhada"
    ],
    "limitations": [
      "Não há dados fora da tela: nas bordas o desvio repete ou estica pixels",
      "Sem teste de profundidade, objetos à frente da água vazam para dentro da refração",
      "Transparentes ausentes da textura da cena somem atrás da água",
      "Um deslocamento fixo em UV ignora a espessura da água e distorce demais a linha da margem"
    ],
    "applications": [
      "Lagos, rios e piscinas em jogos",
      "Janelas, garrafas e copos",
      "Visão debaixo d'água olhando para a superfície",
      "Distorção de ar quente e campos de força"
    ],
    "visualDemoKey": "refraction",
    "aiBasicPrompt": "Adicione refração em screen space à água da minha cena. Entradas: textura da cena opaca e normal da superfície. Saída: cor do fundo distorcida pelas ondas, com um uniform de força. Critério: com força 0 o fundo fica idêntico ao original.",
    "aiAdvancedPrompt": "Implemente a refração do shader de água. Entradas: cor e profundidade da cena opaca, normal da superfície, profundidade do fragmento e um uniform de força. Calcule uv2 = uv + normal.xz * força, reduzindo o desvio a zero quando a espessura da água tender a zero (diferença de profundidades linearizadas). Se a profundidade em uv2 estiver à frente da água, use uv. Misture com o reflexo por Schlick com F0 = 0,02. Saída: cor final do fragmento. Critério: nenhum objeto à frente da água aparece na refração, a margem não treme e força 0 reproduz o fundo sem distorção.",
    "aiCaveats": [
      "Confira o espaço da normal: normal.xz vale para água horizontal em mundo, não para qualquer superfície",
      "Compare profundidades linearizadas na mesma unidade, nunca o valor bruto do depth buffer com a distância em metros",
      "Não leia a textura em que você está escrevendo: copie a cena opaca para outro render target",
      "Em refract() do GLSL, I e N são unitários e eta é n1/n2, cerca de 0,75 do ar para a água"
    ],
    "technologies": [
      "GLSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "function refract(i, n, eta) {\n  const d = i[0] * n[0] + i[1] * n[1] + i[2] * n[2];\n  const k = 1 - eta * eta * (1 - d * d);\n  if (k < 0) return null; // total internal reflection\n  const s = eta * d + Math.sqrt(k);\n  return i.map((v, j) => eta * v - s * n[j]);\n}\n\nconst a = Math.PI / 4; // 45 degrees of incidence\nconst up = [0, 1, 0];\nconst t = refract([Math.sin(a), -Math.cos(a), 0], up, 1 / 1.333);\nconst angle = Math.atan2(t[0], -t[1]) * 180 / Math.PI;\nconsole.assert(Math.abs(angle - 32.04) < 0.05, \"Snell air to water\");\n\nconst b = Math.PI / 3; // 60 degrees, from below the surface\nconst down = [0, -1, 0];\nconst out = refract([Math.sin(b), Math.cos(b), 0], down, 1.333);\nconsole.assert(out === null, \"above the 48.6 degree critical angle\");\n\nconsole.log(angle.toFixed(2), out);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "Snell's law",
      "index of refraction",
      "screen-space refraction",
      "total internal reflection",
      "UV distortion",
      "water shader",
      "Fresnel"
    ],
    "tags": [
      "água",
      "óptica",
      "shaders",
      "renderização",
      "materiais"
    ],
    "references": [
      {
        "title": "GPU Gems 2, Chapter 19: Generic Refraction Simulation",
        "url": "https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-19-generic-refraction-simulation",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "Physically Based Rendering 4ed: Specular Reflection and Transmission",
        "url": "https://pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission",
        "kind": "docs",
        "sourceName": "PBR Book",
        "verified": true
      }
    ]
  },
  {
    "slug": "caustics",
    "name": "Caustics",
    "ptName": "Cáusticas",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Padrões de luz concentrada no fundo de piscinas e mares rasos, formados quando a superfície ondulada refrata o sol. Em tempo real, costumam ser aproximados por rasterização.",
    "technicalExplanation": "Cada trecho da superfície funciona como uma lente. A normal da onda define o raio refratado (Snell, ar/água ≈ 1/1,33). Onde raios vizinhos se aproximam, a mesma energia cai em menos área e o fundo clareia. Para uma grade de raios, a intensidade relativa é I = área do triângulo com água plana / área do triângulo refratado. Com sol a pino e ondas suaves, em 1D: I ≈ 1 / |1 + 0,25·d·h''|, com d a profundidade, h'' a curvatura da onda e 0,25 ≈ 1 - 1/1,33. Cristas (h'' < 0) focam e vales espalham. O denominador perto de zero gera as linhas brilhantes, onde a aproximação diverge e precisa de limite. Photon mapping obtém o mesmo efeito offline, acumulando fótons traçados a partir da luz.",
    "howItWorks": "1) Obtenha altura e normal da água (soma de ondas, mapa de altura ou FFT). 2) Desenhe uma grade densa vista da luz; no vertex shader, refrate o raio de sol e ache onde ele atinge o fundo. 3) No fragment shader, compare a área antes e depois com dFdx/dFdy e some o resultado num render target com blend aditivo. 4) Ao sombrear o fundo, projete essa textura e multiplique pela luz direta. Exemplo: ondas de 2 cm de amplitude e 0,5 m de comprimento têm h'' ≈ -3,16 1/m na crista. A 0,8 m de profundidade, I ≈ 1 / (1 - 0,63) ≈ 2,7 em 1D. No vale, I ≈ 0,61.",
    "problemsSolved": [
      "Como fazer aquelas linhas de luz que dançam no fundo da piscina?",
      "Como fazer o fundo do mar raso reagir ao movimento das ondas acima?"
    ],
    "whenToUse": [
      "Piscinas, rios e mar raso com fundo visível e sol direto",
      "Cenas em tempo real em que a luz precisa acompanhar as ondas simuladas",
      "Objetos submersos que devem receber o mesmo padrão do fundo"
    ],
    "whenNotToUse": [
      "Água turva, funda ou sob céu encoberto, em que o padrão quase some",
      "Quando é preciso caustics fisicamente corretas em vidro ou metal curvo; prefira traçado de raios ou photon mapping",
      "Fundo distante da câmera, em que o detalhe vira cintilação"
    ],
    "advantages": [
      "Segue a forma real das ondas quando calculado a partir da superfície",
      "O custo de gerar o padrão depende da grade e da textura de caustics, não da resolução da tela",
      "Uma textura em loop serve como alternativa muito barata"
    ],
    "limitations": [
      "Assume um receptor conhecido (plano ou mapa de profundidade); paredes e objetos sobrepostos exigem passes e sombras extras",
      "Grade ou textura de baixa resolução serrilha e faz as linhas piscarem",
      "Textura em loop não acompanha as ondas e revela repetição"
    ],
    "applications": [
      "Piscinas em jogos e visualização de arquitetura",
      "Recifes e mergulho em jogos",
      "Demos de água interativa em WebGL",
      "Aquários virtuais"
    ],
    "aiBasicPrompt": "Adicione caustics de água ao fundo da minha cena. Entrada: normais da superfície, direção do sol e profundidade. Saída: textura de intensidade projetada no fundo. Critério: com água plana, o fundo fica com intensidade uniforme 1.",
    "aiAdvancedPrompt": "Implemente caustics rasterizadas por razão de áreas. Entradas: mapa de altura da água, direção do sol em espaço de mundo, IOR 1,33, profundidade do fundo plano. Passe 1: grade densa, refrate no vertex shader, calcule área antiga / área nova com dFdx/dFdy no fragment shader e grave em render target float com blend aditivo. Passe 2: projete a textura no fundo e multiplique pela luz direta. Parâmetros: resolução da grade e do target, intensidade máxima. Critério: água plana dá 1; o brilho se concentra sob as cristas em profundidades abaixo do foco.",
    "aiCaveats": [
      "refract do GLSL espera vetores normalizados e eta = 1/1,33 para ar para água; com a normal invertida, o raio refratado sobe e não atinge o fundo",
      "Divisão por área próxima de zero gera NaN ou pixels estourados; limite o denominador",
      "Normais, sol e fundo precisam estar no mesmo espaço e na mesma unidade",
      "Libere render targets ao redimensionar ou destruir a cena"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "webgl-water",
        "ecosystem": "WebGL",
        "url": "https://github.com/evanw/webgl-water"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Superfície: h(x,z) = A·(cos kx + cos kz). Sol a pino, fundo plano em y = -d.\nconst A = 0.02, k = 2 * Math.PI / 0.5, d = 0.8, eta = 1 / 1.33;\n\nfunction hitFloor(x, z) {\n  const y = A * (Math.cos(k * x) + Math.cos(k * z));\n  let nx = A * k * Math.sin(k * x), ny = 1, nz = A * k * Math.sin(k * z);\n  const len = Math.hypot(nx, ny, nz);\n  nx /= len; ny /= len; nz /= len;\n  const cos = ny; // cosseno entre a normal e a direção do sol\n  const f = eta * cos - Math.sqrt(1 - eta * eta * (1 - cos * cos));\n  const tx = f * nx, ty = -eta + f * ny, tz = f * nz; // raio refratado\n  const t = (y + d) / -ty;\n  return [x + tx * t, z + tz * t];\n}\n\nfunction area([a, b, c]) {\n  return Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])) / 2;\n}\n\nfunction intensity(x, z, e = 1e-4) {\n  const tri = [[x, z], [x + e, z], [x, z + e]];\n  return area(tri) / area(tri.map(([px, pz]) => hitFloor(px, pz)));\n}\n\nconst crest = intensity(0, 0), trough = intensity(0.25, 0.25);\nconsole.assert(crest > 8 && crest < 9, 'a crista deve concentrar luz');\nconsole.assert(trough < 0.5, 'o vale deve espalhar luz');\nconsole.log(crest.toFixed(2), trough.toFixed(2));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "water caustics",
      "photon mapping",
      "area ratio caustics",
      "refraction",
      "light map",
      "underwater lighting"
    ],
    "tags": [
      "luz",
      "água",
      "óptica",
      "renderização",
      "shaders"
    ],
    "references": [
      {
        "title": "GPU Gems, Chapter 2: Rendering Water Caustics",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-2-rendering-water-caustics",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "Rendering Realtime Caustics in WebGL",
        "url": "https://medium.com/@evanwallace/rendering-realtime-caustics-in-webgl-2a99a29a0b2c",
        "kind": "article",
        "sourceName": "Evan Wallace",
        "verified": false
      },
      {
        "title": "WebGL Water",
        "url": "https://madebyevan.com/webgl-water",
        "kind": "repo",
        "sourceName": "Evan Wallace",
        "verified": true
      }
    ]
  },
  {
    "slug": "depth-based-water-color",
    "name": "Depth-Based Water Color",
    "ptName": "Cor da água por profundidade",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Calcula a cor da água a partir da distância que a luz percorre nela: o fundo é atenuado por canal RGB (Beer-Lambert) e misturado com a cor espalhada pela água.",
    "technicalExplanation": "Pela lei de Beer-Lambert, a fração do fundo que chega à câmera é T = exp(-sigma * d), calculada por canal. d é o caminho dentro da água, em metros, e sigma é o coeficiente de extinção em 1/m (absorção mais espalhamento). A cor final é fundo * T + corÁgua * (1 - T). Na água pura, a absorção vale cerca de 0,34 em 650 nm, 0,057 em 550 nm e 0,0092 em 450 nm: o vermelho some primeiro. Areia clara sob pouca água fica turquesa e, com mais profundidade, resta a cor espalhada, em geral azul escuro. Em tempo real, d sai da diferença entre a profundidade linear da cena e a da superfície.",
    "howItWorks": "1. Renderize os opacos e guarde cor e profundidade.\n2. No fragmento da água, converta a profundidade da cena para distância linear e subtraia a da superfície.\n3. Divida pelo cosseno entre o raio de visão e o eixo da câmera para obter d ao longo do raio.\n4. Calcule T = exp(-sigma * d) por canal.\n5. Misture: fundo * T + corÁgua * (1 - T).\nExemplo com sigma = (0,34; 0,057; 0,0092): em d = 1 m, T ≈ (0,71; 0,94; 0,99). Em d = 10 m, T ≈ (0,03; 0,57; 0,91).",
    "problemsSolved": [
      "Como fazer a água ficar clara na beira e escura no fundo?",
      "Por que minha água parece um plástico azul de cor uniforme?"
    ],
    "whenToUse": [
      "Oceanos, lagos, rios e piscinas com fundo visível.",
      "Cenas em que a profundidade varia e o jogador precisa lê-la pela cor.",
      "Quando já existe um passe de profundidade dos opacos."
    ],
    "whenNotToUse": [
      "Água opaca ou muito turva, em que o fundo nunca aparece e uma cor fixa basta.",
      "Volumes que exigem raios de luz e espalhamento variável no espaço: use um método volumétrico."
    ],
    "advantages": [
      "Custa poucas leituras de textura e uma exponencial por pixel.",
      "Dá controle físico por canal: sigma define a matiz e a claridade.",
      "Funciona com qualquer relevo de fundo, sem pintar mapas de profundidade."
    ],
    "limitations": [
      "Subtrair valores do depth buffer sem linearizar dá distâncias erradas.",
      "d é medido ao longo da visão: a cor muda com o ângulo da câmera e ignora o caminho do Sol até o fundo.",
      "Com refração, a UV deslocada pode amostrar um objeto à frente da água e gerar halos.",
      "sigma está em 1/m: numa cena em outra unidade a água fica transparente ou preta demais."
    ],
    "applications": [
      "Praias e lagoas tropicais em jogos.",
      "Piscinas e fontes em visualização arquitetônica.",
      "Mapas em que a cor indica onde dá para atravessar.",
      "Oceanos em experiências web 3D."
    ],
    "aiBasicPrompt": "Escreva um fragment shader de água que leia cor e profundidade da cena, calcule d em metros, aplique T = exp(-sigma * d) por canal RGB e retorne fundo * T + corAgua * (1 - T). Com d = 0 a saída deve ser igual ao fundo.",
    "aiAdvancedPrompt": "Implemente cor de água por profundidade. Entradas: textura de cor e de profundidade dos opacos, near, far, UV de tela, normal da água, sigma (vec3, 1/m) e corAgua (vec3 linear). Linearize as duas profundidades, converta a diferença em comprimento ao longo do raio e aplique Beer-Lambert por canal. Some refração deslocando a UV pela normal; se a amostra deslocada estiver à frente da superfície, volte à UV original. Saída em RGB linear. Verifique: d = 0 devolve o fundo; com sigma = (0.34, 0.057, 0.0092) e d = 10, T ≈ (0.03, 0.57, 0.91).",
    "aiCaveats": [
      "Linearize a profundidade conforme a projeção (perspectiva, ortográfica, reversed-Z ou logarítmica).",
      "Faça a mistura em espaço linear; em sRGB os tons intermediários saem errados.",
      "A água não pode ler o mesmo alvo de profundidade em que está escrevendo: copie os opacos antes.",
      "Limite d a um mínimo de zero e trate o céu sem fundo com uma distância máxima."
    ],
    "technologies": [
      "GLSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/#api/en/textures/DepthTexture"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "HLSL"
    ],
    "codeExample": "const sigma = [0.34, 0.0565, 0.0092]; // 1/m, pure water at 650, 550, 450 nm\nconst sand = [0.76, 0.70, 0.50];        // linear RGB behind the water\nconst scatter = [0.00, 0.08, 0.15];     // water body color, set by the artist\n\nfunction waterColor(sceneZ, surfaceZ, cosView) {\n  // eye depths are along the camera axis; divide by cos to get ray length\n  const d = Math.max(sceneZ - surfaceZ, 0) / cosView;\n  return sigma.map((s, i) => {\n    const t = Math.exp(-s * d);\n    return sand[i] * t + scatter[i] * (1 - t);\n  });\n}\n\nconst shallow = waterColor(11, 10, 1);\nconst deep = waterColor(20, 10, 1);\nconsole.assert(Math.abs(shallow[0] - 0.76 * 0.712) < 0.001);\n// 5 m along the axis at cos 0.5 is the same 10 m path\nconsole.assert(Math.abs(waterColor(15, 10, 0.5)[0] - deep[0]) < 1e-9);\nconsole.assert(deep[0] < 0.03 && deep[2] > deep[0]);\nconsole.assert(waterColor(10, 10, 1)[0] === sand[0]);\nconsole.log(shallow, deep);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "Beer-Lambert",
      "absorption coefficient",
      "extinction",
      "scene depth",
      "linear depth",
      "water shader",
      "transmittance"
    ],
    "tags": [
      "água",
      "shaders",
      "óptica",
      "cor",
      "renderização"
    ],
    "references": [
      {
        "title": "Looking Through Water",
        "url": "https://catlikecoding.com/unity/tutorials/flow/looking-through-water/",
        "kind": "article",
        "sourceName": "Catlike Coding",
        "verified": true
      },
      {
        "title": "Single Layer Water Shading Model in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/single-layer-water-shading-model-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Absorption spectrum (380-700nm) of pure water (Pope e Fry, 1997)",
        "url": "https://omlc.org/spectra/water/abs/pope97.html",
        "kind": "article",
        "sourceName": "OMLC",
        "verified": true
      }
    ]
  },
  {
    "slug": "underwater-fog",
    "name": "Underwater Fog",
    "ptName": "Névoa subaquática",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Atenua a cor de cada pixel com a distância dentro da água e soma a luz espalhada pelo meio, com um coeficiente por canal. Objetos distantes perdem vermelho, contraste e brilho.",
    "technicalExplanation": "A água absorve e espalha luz. Cada canal segue I = J·exp(-βD·d) + B·(1 - exp(-βB·d)). J é a cor sem água, d é o caminho em metros dentro da água, B é a cor da água no infinito, βD atenua o sinal direto e βB controla o acúmulo do retroespalhamento. Akkaynak e Treibitz mostraram que βD e βB são diferentes, ao contrário do modelo de névoa atmosférica. Em água oceânica clara o vermelho cai primeiro; em água costeira turva a faixa que mais penetra se desloca para o verde. A turbidez aumenta o espalhamento. A névoa por pixel reduz contraste, mas não borra: o borrão do espalhamento frontal exige um passo separado. O custo é de duas exponenciais por canal.",
    "howItWorks": "1. Reconstrua a posição do fragmento pela profundidade. 2. Calcule d só no trecho submerso: se a câmera ou o ponto está fora da água, corte o raio na superfície. 3. Calcule a transmitância exp(-β·d) por canal. 4. Misture cor e água. Exemplo com β = (0,45; 0,07; 0,04) por metro e d = 5 m: a transmitância é (0,105; 0,705; 0,819). Um cinza 0,8 com água (0,02; 0,2; 0,3) vira (0,102; 0,623; 0,709). 5. Opcionalmente, escureça a luz incidente conforme a profundidade do ponto abaixo da superfície.",
    "problemsSolved": [
      "Como fazer a cena parecer submersa, com o fundo sumindo no azul ou no verde?",
      "Por que objetos vermelhos deveriam perder a cor quando se afastam debaixo d'água?"
    ],
    "whenToUse": [
      "Câmera submersa em jogos, visualizações ou simuladores",
      "Fundo de lago, piscina ou mar visto através da água",
      "Quando a visibilidade precisa variar com o tipo de água"
    ],
    "whenNotToUse": [
      "Quando são necessários feixes de luz e sombras no volume; use fog volumétrico com ray marching",
      "Cenas acima da água sem nenhum trecho submerso no raio"
    ],
    "advantages": [
      "Custo baixo e fixo por pixel",
      "Coeficientes por canal dão a mudança de cor com a distância",
      "Funciona em forward ou como pós-processamento com depth"
    ],
    "limitations": [
      "Supõe água homogênea; sedimento em suspensão localizado não aparece",
      "Não borra a imagem nem gera god rays ou cáusticas",
      "Os coeficientes são por metro: em cena com outra escala a névoa fica densa ou fraca demais",
      "Três canais RGB aproximam uma atenuação que varia com o comprimento de onda"
    ],
    "applications": [
      "Jogos com mergulho",
      "Simuladores de veículos subaquáticos",
      "Dados sintéticos para visão computacional subaquática",
      "Aquários virtuais"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "Depth buffer"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Underwater fog por canal RGB, cores lineares, distancia em metros.\nfunction underwaterFog(color, waterColor, dist, betaD, betaB) {\n  return color.map((c, i) => {\n    const direct = c * Math.exp(-betaD[i] * dist);\n    const back = waterColor[i] * (1 - Math.exp(-betaB[i] * dist));\n    return direct + back;\n  });\n}\n\n// Coeficientes ilustrativos (1/m), nao medidos.\nconst beta = [0.45, 0.07, 0.04];\nconst water = [0.02, 0.2, 0.3];\nconst gray = [0.8, 0.8, 0.8];\n\nconst near = underwaterFog(gray, water, 0, beta, beta);\nconst mid = underwaterFog(gray, water, 5, beta, beta);\nconst far = underwaterFog(gray, water, 1000, beta, beta);\n\nconsole.assert(near.every((v, i) => Math.abs(v - gray[i]) < 1e-9), \"d=0\");\nconsole.assert(Math.abs(mid[0] - 0.102) < 0.001, \"vermelho a 5 m\");\nconsole.assert(Math.abs(far[2] - water[2]) < 1e-9, \"longe\");\nconsole.log(mid.map((v) => v.toFixed(3)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um shader de underwater fog. Entradas: cor linear da cena, distância em metros dentro da água, cor da água e beta RGB. Saída: cor*exp(-beta*d) + água*(1-exp(-beta*d)). Verifique que d=0 devolve a cor original.",
    "aiAdvancedPrompt": "Implemente underwater fog como passe de tela cheia. Entradas: cor HDR linear, depth, matrizes inversas, altura do plano de água, betaD e betaB RGB em 1/m, cor de água B e unidades por metro. Reconstrua a posição, intersecte o raio com o plano e use só o trecho submerso como d. Saída: J*exp(-betaD*d) + B*(1-exp(-betaB*d)), antes do tone mapping. Critérios: d=0 preserva a cor; d muito grande converge para B; câmera cruzando a superfície não aplica névoa ao trecho no ar.",
    "aiKeywords": [
      "turbidity",
      "underwater attenuation",
      "Beer-Lambert",
      "backscatter",
      "transmittance",
      "water absorption"
    ],
    "aiCaveats": [
      "Aplique em espaço linear antes do tone mapping; em sRGB a mistura fica errada",
      "O depth não linear precisa virar posição em view ou world space; para d use a distância ao longo do raio, não z",
      "Superfície transparente que não escreve depth recebe a distância do que está atrás",
      "Converta unidades da cena para metros antes de usar beta"
    ],
    "tags": [
      "água",
      "renderização",
      "shaders",
      "óptica",
      "atmosfera",
      "pós-processamento"
    ],
    "references": [
      {
        "title": "A Revised Underwater Image Formation Model",
        "url": "https://openaccess.thecvf.com/content_cvpr_2018/papers/Akkaynak_A_Revised_Underwater_CVPR_2018_paper.pdf",
        "kind": "paper",
        "sourceName": "CVPR 2018 (Akkaynak, Treibitz)",
        "verified": true
      },
      {
        "title": "Multiple scattering approximation for real-time underwater spectral rendering",
        "url": "https://diglib.eg.org/bitstream/handle/10.2312/stag20221264/119-121.pdf",
        "kind": "paper",
        "sourceName": "STAG 2022 (Monzon et al.), Eurographics Digital Library",
        "verified": true
      }
    ]
  },
  {
    "slug": "water-foam",
    "name": "Water Foam",
    "ptName": "Espuma de água",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Gera espuma, borrifo e bolhas onde a água se agita: cristas que quebram, praias e esteiras. Usa máscaras na superfície ou partículas secundárias.",
    "technicalExplanation": "Água branca é água misturada com ar. Na superfície de oceano, o sinal usual de quebra é o Jacobiano do deslocamento horizontal: J = Jxx*Jzz - Jxz*Jzx, com Jxx = 1 + λ ∂Dx/∂x. J = 1 é água sem deformação, J < 1 indica compressão e J < 0 indica que a malha dobrou sobre si. A espuma nasce onde J cai abaixo de um limiar e precisa de memória: um buffer que decai no tempo. Em fluidos de partículas, Ihmsen et al. geram partículas difusas a partir de ar aprisionado, curvatura de crista e energia cinética, e as classificam como borrifo, espuma ou bolha pelo número de vizinhos de fluido.",
    "howItWorks": "1. Calcule as derivadas do deslocamento horizontal e o Jacobiano. 2. Converta em cobertura: c = clamp((limiar - J) / limiar, 0, 1). 3. Acumule: f = max(f * e^(-Δt/τ), c), em uma textura lida e escrita em alternância. 4. Misture a textura de espuma ao material da água com peso f. Exemplo: onda Gerstner com A = 1 m, k = 0,8 rad/m e λ = 1. Na crista J = 1 - 0,8 = 0,2. Com limiar 0,5, c = 0,6. Com τ = 3 s, depois de 3 s sem nova quebra sobra 0,6 / e ≈ 0,22.",
    "problemsSolved": [
      "Como fazer as ondas ficarem brancas só onde elas quebram?",
      "Como deixar um rastro atrás de um barco que some aos poucos?",
      "Como dar borrifo e bolhas a uma simulação de água que parece lisa demais?"
    ],
    "whenToUse": [
      "Oceano agitado com cristas visíveis, por FFT ou Gerstner.",
      "Contato da água com praia, pedras ou cascos.",
      "Simulação de partículas offline que precisa de detalhe menor que a resolução do fluido."
    ],
    "whenNotToUse": [
      "Lago calmo ou piscina parada, onde não há quebra.",
      "Água vista de tão longe que um tom médio de cobertura basta.",
      "Orçamento sem espaço para um passe extra de textura ou partículas."
    ],
    "advantages": [
      "O Jacobiano reaproveita as derivadas usadas na normal da superfície deslocada.",
      "O buffer com decaimento cria rastros sem partículas.",
      "O método de partículas difusas roda como pós-processo e não altera o fluido."
    ],
    "limitations": [
      "O Jacobiano só detecta compressão horizontal. Com λ = 0 ele fica em 1 e não há espuma.",
      "Espuma de praia e de esteira não vem do Jacobiano e exige máscara de profundidade ou emissor próprio.",
      "Um buffer em espaço de tela ou preso à câmera perde ou arrasta o rastro quando ela se move.",
      "Partículas difusas podem passar de milhões e dominar memória e tempo de render."
    ],
    "applications": [
      "Oceano aberto em jogos",
      "Esteira de embarcações",
      "Arrebentação em praias",
      "Cachoeiras e impactos em efeitos visuais"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "WGSL"
    ],
    "libraries": [
      {
        "name": "SPlisHSPlasH (FoamGenerator)",
        "ecosystem": "C++",
        "url": "https://splishsplash.readthedocs.io/en/latest/FoamGenerator.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Espuma de crista pelo Jacobiano de uma onda Gerstner 1D.\nconst A = 1.0, k = 0.8, lambda = 1.0;   // m, rad/m, choppiness\nconst threshold = 0.5, tau = 3.0;       // limiar e tempo de decaimento (s)\n\n// posição: x = x0 - lambda*A*sin(k*x0); J = dx/dx0\nconst jacobian = (x0) => 1 - lambda * A * k * Math.cos(k * x0);\n\nconst coverage = (J) => Math.min(1, Math.max(0, (threshold - J) / threshold));\n\n// a espuma nova entra na hora; a antiga some aos poucos\nconst step = (foam, J, dt) => Math.max(foam * Math.exp(-dt / tau), coverage(J));\n\nconst crest = jacobian(0);\nconst trough = jacobian(Math.PI / k);\nlet foam = step(0, crest, 1 / 60);\nconsole.assert(Math.abs(foam - 0.6) < 1e-9, \"crista deve cobrir 0.6\");\nconsole.assert(coverage(trough) === 0, \"cavado não gera espuma\");\n\nfor (let i = 0; i < 180; i++) foam = step(foam, trough, 1 / 60);\nconsole.assert(Math.abs(foam - 0.6 * Math.exp(-1)) < 1e-9, \"decaimento de 3 s\");\nconsole.log(crest.toFixed(2), trough.toFixed(2), foam.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione espuma de crista ao shader do meu oceano. Entrada: deslocamento horizontal das ondas. Calcule o Jacobiano, gere cobertura abaixo de um limiar ajustável e faça decair no tempo. Critério: com λ = 0 não aparece espuma.",
    "aiAdvancedPrompt": "Implemente espuma de oceano em GPU. Entradas: derivadas de Dx e Dz em relação à posição de repouso (metro por metro), λ, limiar, τ em segundos e Δt. Saída: textura de cobertura de 0 a 1, em ping-pong, presa à mesma grade periódica das ondas. Use J = Jxx*Jzz - Jxz*Jzx e f = max(f_anterior * exp(-Δt/τ), clamp((limiar - J)/limiar, 0, 1)), com 0 < limiar <= 1. Critérios: o resultado após 3 s é o mesmo a 30 e a 60 fps; com λ = 0 a textura fica zerada; mover a câmera não desloca o rastro.",
    "aiKeywords": [
      "whitecaps",
      "Jacobian foam",
      "whitewater",
      "foam accumulation",
      "spray and bubbles",
      "diffuse particles",
      "ocean rendering"
    ],
    "aiCaveats": [
      "Sem derivadas em unidades coerentes (metro por metro), o limiar muda de sentido ao trocar o tamanho do patch.",
      "Decaimento fixo por quadro faz o rastro durar menos em telas de taxa alta; use exp(-Δt/τ).",
      "Ler e escrever a mesma textura no mesmo passe de render gera erro em WebGL e WebGPU; alterne duas e libere ambas ao destruir a cena."
    ],
    "tags": [
      "água",
      "simulação",
      "partículas",
      "shaders",
      "renderização"
    ],
    "references": [
      {
        "title": "Unified Spray, Foam and Bubbles for Particle-Based Fluids",
        "url": "https://cg.informatik.uni-freiburg.de/publications/2012_CGI_sprayFoamBubbles.pdf",
        "kind": "paper",
        "sourceName": "Ihmsen et al., University of Freiburg",
        "verified": true
      },
      {
        "title": "Real-time Animation and Rendering of Ocean Whitecaps",
        "url": "https://liris.cnrs.fr/Documents/Liris-5812.pdf",
        "kind": "paper",
        "sourceName": "Dupuy e Bruneton, LIRIS",
        "verified": true
      },
      {
        "title": "Simulating Ocean Water",
        "url": "https://jtessen.people.clemson.edu/reports/papers_files/coursenotes2004.pdf",
        "kind": "paper",
        "sourceName": "Jerry Tessendorf, Clemson",
        "verified": true
      }
    ]
  },
  {
    "slug": "water-reflections",
    "name": "Water Reflections",
    "ptName": "Reflexos na Água",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Composição dos reflexos da água: junta céu, espelho planar e SSR numa única cor refletida e a pesa pelo Fresnel contra a luz refratada.",
    "technicalExplanation": "A superfície divide a luz em refletida e transmitida. A cor final é C = F·R + (1-F)·T, em que T vem da refração e da cor por profundidade. F sai da aproximação de Schlick: F = F0 + (1-F0)(1-cosθ)^5, com F0 ≈ 0,02 para ar e água (índice 1,33). Olhando de cima a água reflete cerca de 2%; rasante, tende a 100%. R não vem de uma fonte só. É montado em camadas com peso de confiança: o céu ou mapa de ambiente cobre tudo, um espelho planar acrescenta a cena acima de um plano, e o SSR entra onde o raio acerta algo visível na tela. Cada camada faz R = mix(R, fonte, w), com w entre 0 e 1. Assim os pesos efetivos das camadas somam sempre 1 e nenhuma energia é contada duas vezes.",
    "howItWorks": "1) Calcule a normal da água somando ondas e mapas de normal. 2) Obtenha a direção refletida r = reflect(-v, n). Se r apontar para baixo do horizonte, corrija para cima. 3) Comece R com o céu amostrado em r. 4) Misture o espelho planar, lendo a textura em coordenadas de tela deslocadas pela normal, com o alfa como peso. 5) Misture o SSR pela confiança, que cai perto das bordas da tela e nas falhas de interseção. 6) Calcule F e misture com T. Exemplo: a 60° da normal, cosθ = 0,5 e F = 0,02 + 0,98·0,5^5 ≈ 0,051. A 80°, F ≈ 0,40.",
    "problemsSolved": [
      "Como fazer um lago refletir o céu, as margens e os barcos ao mesmo tempo?",
      "Por que o reflexo da água some ou corta nas bordas da tela?",
      "Por que a água parece um espelho de metal quando vista de cima?"
    ],
    "whenToUse": [
      "Lagos, rios, piscinas e mar em que a câmera vê a água em ângulo baixo",
      "Cenas em que objetos próximos precisam aparecer no reflexo e o céu precisa preencher o resto",
      "Projetos com níveis de qualidade, em que cada fonte pode ser ligada ou desligada"
    ],
    "whenNotToUse": [
      "Água pequena ou distante, em que um mapa de ambiente com Fresnel já basta",
      "Cenas com ray tracing de reflexos disponível no orçamento, que dispensa boa parte das camadas",
      "Poças e chão molhado, que pedem um modelo de superfície molhada"
    ],
    "advantages": [
      "Há sempre uma cor de reserva, então falhas do SSR não viram buracos",
      "O custo se ajusta por fonte: resolução do espelho, passos do SSR, tamanho do mapa",
      "O Fresnel liga reflexo e refração com um único peso físico"
    ],
    "limitations": [
      "O espelho planar renderiza a cena outra vez e só vale para um plano; ondas altas descolam o reflexo",
      "O SSR não enxerga o que está fora da tela, atrás da câmera ou oculto, e a transição para a reserva pode aparecer",
      "Sol presente no mapa de céu e também num brilho especular analítico é somado duas vezes",
      "Normais de alta frequência ao longe geram cintilação se a rugosidade não aumentar com a distância"
    ],
    "applications": [
      "Lagos e rios em jogos de mundo aberto",
      "Oceanos com céu dinâmico",
      "Visualização arquitetônica com piscinas e espelhos d'água",
      "Cenas de água na web com WebGL"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Unity HDRP"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);\n\nfunction fresnelWater(cosTheta, f0 = 0.02) {\n  const c = Math.min(Math.max(cosTheta, 0), 1);\n  return f0 + (1 - f0) * (1 - c) ** 5;\n}\n\nfunction shadeWater({ sky, planar, ssr, transmitted, cosTheta }) {\n  let reflected = sky;\n  reflected = mix(reflected, planar.color, planar.weight);\n  reflected = mix(reflected, ssr.color, ssr.weight);\n  return mix(transmitted, reflected, fresnelWater(cosTheta));\n}\n\nconst color = shadeWater({\n  sky: [0.4, 0.6, 0.9],\n  planar: { color: [0.2, 0.3, 0.1], weight: 1 },\n  ssr: { color: [0.8, 0.1, 0.1], weight: 0.5 },\n  transmitted: [0.0, 0.1, 0.15],\n  cosTheta: 0.5,\n});\n\nconsole.assert(Math.abs(fresnelWater(0.5) - 0.050625) < 1e-9);\nconsole.assert(Math.abs(color[0] - 0.5 * 0.050625) < 1e-9);\nconsole.log(color.map((x) => x.toFixed(4)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente no shader da água a composição de reflexos: céu como base, SSR por cima ponderado pela confiança, e Fresnel de Schlick com F0 = 0,02 contra a cor refratada. Critério: vista de cima mostra o fundo; vista rasante mostra o céu.",
    "aiAdvancedPrompt": "Crie a etapa de reflexo da água. Entradas: normal em espaço de mundo, direção de vista, mapa de ambiente, textura planar com alfa, resultado de SSR (cor e confiança) e cor transmitida. Saída: cor linear HDR. Componha R = céu, depois mix com o planar pelo alfa, depois mix com o SSR pela confiança. Aplique F = 0,02 + 0,98(1-cosθ)^5. Reduza a confiança do SSR nas bordas da tela. Corrija raios que apontem para baixo. Exponha um modo de depuração que pinte cada fonte. Critério: nenhum pixel preto quando o SSR falha, e F ≈ 0,051 a 60° da normal.",
    "aiKeywords": [
      "water surface reflection",
      "fresnel schlick water",
      "planar reflection",
      "screen space reflections",
      "reflection fallback",
      "environment map sky"
    ],
    "aiCaveats": [
      "Confira o espaço da normal: normal em tangente usada como de mundo inclina todo o reflexo",
      "A câmera espelhada precisa cortar o que está abaixo do plano da água, ou objetos submersos aparecem no reflexo",
      "Componha em cor linear HDR e faça o tone mapping depois",
      "Redimensione e libere os render targets do planar e do SSR ao mudar o tamanho da janela"
    ],
    "tags": [
      "água",
      "reflexos",
      "renderização",
      "shaders",
      "óptica"
    ],
    "references": [
      {
        "title": "GPU Gems 2, Chapter 19: Generic Refraction Simulation",
        "url": "https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-19-generic-refraction-simulation",
        "kind": "article",
        "sourceName": "NVIDIA GPU Gems 2",
        "verified": true
      },
      {
        "title": "Reflection in the High Definition Render Pipeline",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@15.0/manual/Reflection-in-HDRP",
        "kind": "docs",
        "sourceName": "Unity HDRP",
        "verified": true
      },
      {
        "title": "GPU Gems, Chapter 1: Effective Water Simulation from Physical Models",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models",
        "kind": "article",
        "sourceName": "NVIDIA GPU Gems",
        "verified": true
      }
    ]
  },
  {
    "slug": "water-ripples",
    "name": "Water Ripples",
    "ptName": "Ondulações na água",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Ondas circulares locais de gotas, esteiras e impactos, simuladas num mapa de alturas com a equação da onda 2D e duas texturas em ping-pong.",
    "technicalExplanation": "A superfície é uma grade de alturas h. A equação da onda diz que a aceleração de cada ponto é proporcional à curvatura local: ∂²h/∂t² = c² ∇²h. Com diferenças finitas: h(t+1) = 2h - h(t-1) + C² (soma dos 4 vizinhos - 4h), com C = c Δt / Δx. O esquema explícito exige C² ≤ 1/2 em 2D; acima disso a altura explode. No limite C² = 1/2 a conta vira soma/2 - h(t-1), a forma clássica popularizada por Hugo Elias. Um fator de amortecimento pouco abaixo de 1 dissipa a energia. Numa grade N×N, propagar custa O(N²) por passo, seja qual for o número de gotas. O modelo move todos os comprimentos de onda quase na mesma velocidade, enquanto ondulações reais são dispersivas.",
    "howItWorks": "1) Guarde os estados atual e anterior em dois buffers float. 2) Some a perturbação (gota, casco, impacto) à altura, com perfil suave de alguns texels. 3) Para cada texel, calcule soma dos 4 vizinhos / 2 - valor anterior e multiplique pelo amortecimento. 4) Grave sobre o buffer anterior e troque os papéis. 5) Derive a normal das diferenças de altura para iluminar e refratar. Exemplo sem amortecimento: um texel com altura 1 e buffer anterior zerado. No passo 1 o centro vai a 0 e os 4 vizinhos a 0,5. No passo 2 o centro fica em 4 × 0,5 / 2 - 1 = 0, as diagonais em 0,5 e os texels a duas casas em linha reta em 0,25.",
    "problemsSolved": [
      "Como fazer a chuva desenhar círculos que se cruzam numa poça?",
      "Como deixar um rastro na água atrás de um barco ou personagem?",
      "Como fazer a água reagir ao clique ou ao toque do usuário?"
    ],
    "whenToUse": [
      "Área limitada e perto da câmera, como piscina, poça ou tanque",
      "Perturbações interativas em posições só conhecidas em tempo de execução",
      "Muitas gotas simultâneas, pois o custo depende da grade"
    ],
    "whenNotToUse": [
      "Oceano aberto, onde FFT ou ondas de Gerstner cobrem a área por menos",
      "Splashes, ondas que quebram ou água que se separa da superfície",
      "Poucos anéis fixos e decorativos, resolvidos com um seno radial no shader"
    ],
    "advantages": [
      "Interferência e reflexão nas bordas surgem da própria atualização",
      "Cada texel lê só vizinhos, o que se ajusta bem à GPU",
      "Custo de propagação por passo igual com uma ou mil gotas"
    ],
    "limitations": [
      "A velocidade em unidades de mundo depende do tamanho do texel e da taxa de passos",
      "Um mapa de alturas não representa ondas que dobram sobre si mesmas",
      "Bordas simples refletem as ondas; mar aberto exige uma faixa de absorção"
    ],
    "applications": [
      "Chuva em poças e lagos",
      "Esteiras de barcos e personagens",
      "Piscinas interativas na web",
      "Impactos de projéteis e pedras na água"
    ],
    "technologies": [
      "WebGL 2",
      "WebGPU",
      "GLSL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "const N = 9, damping = 1.0;\nlet prev = new Float32Array(N * N);\nlet curr = new Float32Array(N * N);\nconst at = (x, y) => y * N + x;\n\n// gota: um único texel elevado no centro\ncurr[at(4, 4)] = 1;\n\nfunction step() {\n  // prev guarda t-1 e recebe t+1 (ping-pong)\n  for (let y = 1; y < N - 1; y++) {\n    for (let x = 1; x < N - 1; x++) {\n      const i = at(x, y);\n      const sum = curr[i - 1] + curr[i + 1] + curr[i - N] + curr[i + N];\n      prev[i] = (sum / 2 - prev[i]) * damping;\n    }\n  }\n  [prev, curr] = [curr, prev];\n}\n\nstep();\nconsole.assert(curr[at(5, 4)] === 0.5 && curr[at(4, 4)] === 0);\nstep();\nconsole.assert(curr[at(6, 4)] === 0.25);\nconsole.assert(curr[at(5, 5)] === 0.5);\nconsole.log(curr[at(4, 4)], curr[at(6, 4)], curr[at(5, 5)]);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente ondulações na água com a equação da onda 2D em duas texturas float 256×256 em ping-pong. Entrada: cliques em coordenadas UV. Saída: superfície iluminada por normais derivadas da altura. Critério: um clique gera um anel que se expande, reflete na borda e se apaga.",
    "aiAdvancedPrompt": "Crie uma simulação de ondulações na GPU. Entradas: lista de gotas (uv, raio, força) e posição de um objeto em movimento. Estado: textura RG float ou half float com altura e velocidade, em dois render targets alternados. Passo: velocidade += (média dos 4 vizinhos - altura) × 2; velocidade × 0,995; altura += velocidade. Use passo de tempo fixo, independente do FPS. Aplique gotas com perfil cosseno de vários texels. Saídas: textura de altura e de normais, com o tamanho do texel em unidades de mundo. Critérios: sem NaN após 10.000 passos, mesma velocidade de onda a 30 e 144 FPS e anel circular visível.",
    "aiKeywords": [
      "ripple simulation",
      "2D wave equation",
      "heightfield water",
      "ping-pong buffer",
      "finite differences",
      "water wake",
      "CFL condition"
    ],
    "aiCaveats": [
      "Ler e escrever a mesma textura no mesmo passe é um feedback loop inválido; alterne dois alvos",
      "Texturas de 8 bits quantizam alturas pequenas e deixam resíduo; use float ou half float, e no WebGL 2 habilite EXT_color_buffer_float",
      "Com C² = 1/2, uma gota de um texel gera padrão xadrez; use um perfil suave",
      "Um passo por frame faz a onda correr mais rápido em telas de 144 Hz; use passo fixo"
    ],
    "tags": [
      "água",
      "simulação",
      "shaders",
      "gpu",
      "animação",
      "física"
    ],
    "references": [
      {
        "title": "WebGL Water: water.js (Evan Wallace)",
        "url": "https://github.com/evanw/webgl-water/blob/master/water.js",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      },
      {
        "title": "WebGL Water (demo)",
        "url": "https://madebyevan.com/webgl-water",
        "kind": "article",
        "sourceName": "Evan Wallace",
        "verified": true
      },
      {
        "title": "2D Ripple Algorithm",
        "url": "https://maciejmatyka.blogspot.com/2018/03/2d-water-algorithm.html",
        "kind": "article",
        "sourceName": "Maciej Matyka",
        "verified": true
      }
    ]
  },
  {
    "slug": "wet-surfaces",
    "name": "Wet Surfaces",
    "ptName": "Superfícies molhadas",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Ajusta o material PBR quando a água encharca seus poros: a cor difusa escurece e a superfície fica mais lisa, na medida da porosidade e do nível de umidade.",
    "technicalExplanation": "Dois valores controlam o efeito: porosidade p (quanto o material absorve) e umidade w (quanta água chegou). A água dentro dos poros torna o espalhamento mais voltado para a frente: a luz sofre mais eventos antes de sair e perde mais energia. Um filme por cima reflete parte dessa luz de volta por reflexão interna total, o que também escurece. Na aproximação de tempo real de Lagarde, o difuso é multiplicado por lerp(1, f, w), com f = lerp(1, 0.2, p) para dielétricos, e a rugosidade cai. Metal e vidro liso não absorvem água: p ≈ 0, a cor difusa não muda. A interface ar-água tem F0 ≈ 0.02, abaixo dos 0.04 de um dielétrico comum: o brilho extra vem da superfície mais lisa, não de um F0 maior.",
    "howItWorks": "1. Calcule w por pixel: máscara pintada, altura acima da linha d'água ou exposição à chuva. 2. Leia p de uma textura ou estime pela rugosidade, zerando em metais. 3. Calcule f = lerp(1, 0.2, p) e multiplique o albedo difuso por lerp(1, f, w). 4. Reduza a rugosidade. Em gloss (1 - rugosidade), Lagarde usa lerp(1, gloss, lerp(1, f, 0.5w)). 5. Ilumine normalmente. Exemplo com p = 0.5, w = 1, albedo 0.5 e rugosidade 0.8: f = 0.6, o albedo vira 0.3; gloss 0.2 vira 1 + (0.2 - 1) × 0.8 = 0.36, ou seja, rugosidade 0.64. Com p = 0, nada muda nesse passo.",
    "problemsSolved": [
      "Como deixar a areia da beira-mar com cara de encharcada onde a onda passou?",
      "Como fazer pedra, concreto ou roupa parecerem molhados sem pintar outra textura?"
    ],
    "whenToUse": [
      "Faixa de praia, margens e objetos que entram e saem da água",
      "Chuva sobre materiais porosos como asfalto, tijolo, terra e madeira crua",
      "Transição animada entre seco e molhado, com secagem gradual"
    ],
    "whenNotToUse": [
      "Poças com lâmina de água visível, que pedem uma camada plana própria",
      "Tecido fino ou papel contra a luz, onde molhar aumenta a transmissão",
      "Cena sempre molhada e estática, em que a textura já pode trazer o resultado"
    ],
    "advantages": [
      "Custo de poucas operações por pixel, sem passe extra",
      "Reaproveita os mapas do material seco",
      "A porosidade faz materiais vizinhos reagirem de formas diferentes à mesma água"
    ],
    "limitations": [
      "O fator 0.2 e o peso 0.5 no brilho são empíricos, não saem de uma simulação óptica",
      "Um fator de escurecimento monocromático ignora o ganho de saturação de cor",
      "Estimar porosidade pela rugosidade erra em materiais ásperos e impermeáveis, como plástico fosco",
      "Máscara por altura em coordenada local se move ou gira junto com o objeto: use espaço de mundo"
    ],
    "applications": [
      "Areia na faixa de espraiamento das ondas",
      "Sistemas de clima em jogos",
      "Cascos, rochas e pilares junto à água",
      "Personagens saindo da água"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "PBR"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const lerp = (a, b, t) => a + (b - a) * t;\nconst clamp01 = (x) => Math.min(1, Math.max(0, x));\n\nfunction wet({ albedo, roughness, porosity, metalness }, level) {\n  const w = clamp01(level);\n  const p = clamp01(porosity) * (1 - clamp01(metalness));\n  const f = lerp(1, 0.2, p);\n  const gloss = lerp(1, 1 - roughness, lerp(1, f, 0.5 * w));\n  return {\n    albedo: albedo.map((c) => c * lerp(1, f, w)),\n    roughness: 1 - gloss,\n  };\n}\n\nconst sand = { albedo: [0.5, 0.4, 0.3], roughness: 0.8, porosity: 0.5, metalness: 0 };\nconst soaked = wet(sand, 1);\nconsole.assert(Math.abs(soaked.albedo[0] - 0.3) < 1e-9, 'albedo');\nconsole.assert(Math.abs(soaked.roughness - 0.64) < 1e-9, 'rugosidade');\nconsole.log(soaked);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione umidade ao meu material PBR. Entradas: albedo linear, rugosidade, porosidade e wetness de 0 a 1. Escureça o difuso e reduza a rugosidade conforme a porosidade. Critério: com wetness = 0 a imagem é idêntica à original.",
    "aiAdvancedPrompt": "Implemente superfícies molhadas no shader PBR. Entradas: albedo linear, rugosidade perceptual, metalness, porosidade e wetness por pixel (0 a 1). Use p = porosidade × (1 - metalness), f = lerp(1, 0.2, p), albedo × lerp(1, f, wetness), gloss = lerp(1, gloss, lerp(1, f, 0.5 × wetness)). Aplique antes da iluminação e não altere o F0. Para a praia, derive wetness da altura em espaço de mundo com faixa suave e secagem por tempo. Critérios: wetness = 0 não muda nada; metal e porosidade 0 mantêm o albedo.",
    "aiKeywords": [
      "wetness",
      "porosity",
      "wet surface shader",
      "albedo darkening",
      "roughness",
      "PBR",
      "shoreline"
    ],
    "aiCaveats": [
      "Aplique o fator no albedo em espaço linear; em sRGB o escurecimento sai errado",
      "O modelo de Lagarde usa gloss; inverter para rugosidade sem converter deixa a superfície molhada mais fosca",
      "Não aumente o F0 para 'dar brilho': a água reflete cerca de 2% em incidência normal",
      "Sem reflexo de ambiente ou luz visível, a queda de rugosidade quase não aparece"
    ],
    "tags": [
      "materiais",
      "shaders",
      "pbr",
      "água",
      "renderização"
    ],
    "references": [
      {
        "title": "Water drop 3b – Physically based wet surfaces",
        "url": "https://seblagarde.wordpress.com/2013/04/14/water-drop-3b-physically-based-wet-surfaces/",
        "kind": "article",
        "sourceName": "Sébastien Lagarde",
        "verified": true
      },
      {
        "title": "Rendering of Wet Materials",
        "url": "https://groups.csail.mit.edu/graphics/pubs/wet_materials_egwr99.pdf",
        "kind": "paper",
        "sourceName": "Jensen, Legakis, Dorsey (EGWR 1999)",
        "verified": true
      }
    ]
  }
];
