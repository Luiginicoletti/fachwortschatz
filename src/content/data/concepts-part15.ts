import type { SeedConcept } from "./types";

export const CONCEPTS_PART_15: SeedConcept[] = [
  {
    "slug": "cascaded-shadow-maps",
    "name": "Cascaded Shadow Maps",
    "ptName": "Mapas de sombra em cascata",
    "acronym": "CSM",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Divide o frustum da câmera em faixas de profundidade e dá a cada uma seu próprio shadow map, com mais texels por metro perto do observador.",
    "technicalExplanation": "Com um único shadow map para uma cena grande, muitos pixels próximos caem no mesmo texel e a borda da sombra vira blocos (aliasing de perspectiva). CSM corta o frustum em m fatias por planos paralelos ao near e ajusta uma projeção de luz a cada uma. A fatia próxima cobre pouca área, então seus texels são pequenos no mundo. Os cortes combinam duas séries, para i de 0 a m: log_i = n·(f/n)^(i/m) e uni_i = n + (f - n)·i/m. O corte prático é C_i = λ·log_i + (1 - λ)·uni_i. λ = 1 favorece o perto, λ = 0 reparte em partes iguais. O custo cresce com m: cada cascata é um passe de profundidade que redesenha os projetores de sombra, além da memória de m mapas. A técnica não resolve o aliasing de projeção em superfícies quase paralelas à luz.",
    "howItWorks": "1. Calcule os cortes. Com n = 1, f = 100, m = 4 e λ = 0,5, os limites são 1, 14,5, 30,3, 53,4 e 100.\n2. Para cada fatia, leve os 8 cantos ao espaço da luz e monte uma projeção ortográfica que os envolva. Estenda o near para incluir projetores fora da fatia.\n3. Para evitar cintilação, mantenha o tamanho da projeção constante e mova seus limites em passos de um texel: largura / resolução.\n4. Renderize um mapa de profundidade por cascata.\n5. No shader, escolha a cascata pela profundidade do pixel em view space, projete com a matriz dela e faça o teste de sombra.",
    "problemsSolved": [
      "Como ter sombra do sol nítida perto do personagem em um cenário com quilômetros?",
      "Por que minha sombra direcional fica serrilhada em blocos quando a câmera chega perto?"
    ],
    "whenToUse": [
      "Luz direcional (sol) em cena externa ou com grande distância de visão",
      "Câmera em perspectiva em que o mesmo quadro mostra sombras perto e longe",
      "Quando um único shadow map exigiria resolução inviável"
    ],
    "whenNotToUse": [
      "Cena pequena e delimitada em que um shadow map ajustado já dá boa definição",
      "Orçamento de draw calls no limite, pois cada cascata redesenha projetores",
      "Luz pontual local, que pede cube map ou atlas em vez de fatias da câmera"
    ],
    "advantages": [
      "Concentra resolução onde a tela precisa dela",
      "Funciona com rasterização comum e aceita PCF ou outros filtros",
      "Número, distância e resolução das cascatas são ajustáveis por plataforma"
    ],
    "limitations": [
      "Há salto visível de nitidez na fronteira entre cascatas se não houver transição",
      "Bordas cintilam quando a projeção muda de tamanho ou se move em frações de texel",
      "Cada cascata precisa de bias próprio, porque o tamanho do texel no mundo muda",
      "Projetores entre a luz e a fatia somem se o near da luz for justo demais"
    ],
    "applications": [
      "Sol em jogos de mundo aberto",
      "Simuladores de voo e direção",
      "Visualização arquitetônica e urbana ao ar livre",
      "Visualizadores de terreno na web"
    ],
    "aiBasicPrompt": "Implemente cascaded shadow maps para uma luz direcional no meu renderizador. Entradas: câmera, direção da luz, m = 4, resolução 2048, λ = 0,5. Saída: matrizes por cascata e shader que escolhe a cascata. Critério: um modo de depuração colore cada cascata e as cores mudam nas distâncias calculadas.",
    "aiAdvancedPrompt": "Implemente CSM estável para luz direcional. Entradas: near, far de sombra (menor que o da câmera), m, resolução, λ, direção da luz e AABB dos projetores. Calcule cortes pelo esquema prático. Para cada fatia, envolva os cantos em uma esfera, monte a projeção ortográfica com largura igual ao diâmetro e arredonde o centro em múltiplos de diâmetro/resolução no espaço da luz. Estenda o near pelo AABB dos projetores. Escale o bias pelo tamanho do texel de cada cascata. Saídas: matrizes, limites e shader com PCF e mistura na fronteira. Critério: com a câmera girando e andando, bordas de sombras estáticas não cintilam.",
    "aiCaveats": [
      "Compare a profundidade no mesmo espaço dos cortes: z linear em view space, positivo, e não o valor do depth buffer",
      "O z em NDC vai de -1 a 1 no WebGL e de 0 a 1 no WebGPU, o que muda a matriz de projeção e a conversão antes da comparação",
      "O arredondamento por texel falha se a projeção mudar de tamanho a cada quadro",
      "Descarte os render targets antigos ao mudar resolução ou número de cascatas para não vazar memória de GPU"
    ],
    "technologies": [
      "WebGL 2",
      "WebGPU",
      "Direct3D 11"
    ],
    "libraries": [
      {
        "name": "three.js CSM",
        "ecosystem": "npm",
        "url": "https://threejs.org/docs/pages/CSM.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "function cascadeSplits(near, far, count, lambda) {\n  const splits = [];\n  for (let i = 0; i <= count; i++) {\n    const t = i / count;\n    const log = near * Math.pow(far / near, t);\n    const uni = near + (far - near) * t;\n    splits.push(lambda * log + (1 - lambda) * uni);\n  }\n  return splits;\n}\n\nfunction selectCascade(viewDepth, splits) {\n  for (let i = 1; i < splits.length; i++) {\n    if (viewDepth <= splits[i]) return i - 1;\n  }\n  return -1; // além da distância de sombra\n}\n\nconst splits = cascadeSplits(1, 100, 4, 0.5);\nconsole.assert(Math.abs(splits[1] - 14.456) < 0.01, \"primeiro corte\");\nconsole.assert(Math.abs(cascadeSplits(1, 100, 4, 1)[1] - 3.162) < 0.01, \"lambda invertido\");\nconsole.assert(selectCascade(20, splits) === 1, \"cascata errada\");\nconsole.log(splits.map((v) => v.toFixed(1)).join(\" \"));\n",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "CSM",
      "parallel-split shadow maps",
      "PSSM",
      "practical split scheme",
      "texel snapping",
      "directional light shadows"
    ],
    "tags": [
      "sombras",
      "renderização",
      "iluminação",
      "web-3d",
      "performance"
    ],
    "references": [
      {
        "title": "Cascaded Shadow Maps",
        "url": "https://learn.microsoft.com/en-us/windows/win32/dxtecharts/cascaded-shadow-maps",
        "kind": "docs",
        "sourceName": "Microsoft Learn",
        "verified": true
      },
      {
        "title": "Parallel-Split Shadow Maps on Programmable GPUs",
        "url": "https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch10.html",
        "kind": "article",
        "sourceName": "GPU Gems 3, NVIDIA",
        "verified": true
      },
      {
        "title": "Common Techniques to Improve Shadow Depth Maps",
        "url": "https://learn.microsoft.com/en-us/windows/win32/dxtecharts/common-techniques-to-improve-shadow-depth-maps",
        "kind": "docs",
        "sourceName": "Microsoft Learn",
        "verified": true
      }
    ]
  },
  {
    "slug": "cascade-blending",
    "name": "Cascade Blending",
    "ptName": "Mesclagem entre cascatas",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Numa faixa antes do fim de cada cascata, mistura a visibilidade dela com a da seguinte para esconder a emenda causada pela troca de resolução da sombra.",
    "technicalExplanation": "Cascatas vizinhas cobrem áreas diferentes, então o texel muda de tamanho na divisão e a sombra troca de nitidez numa linha visível. Perto do fim da cascata i, o shader calcula t = saturate((d - início) / largura), em que d é a profundidade de view e início = fim - largura. O resultado é V = (1 - t)·V_i + t·V_i+1, misturando visibilidades já comparadas, nunca profundidades. A cascata i+1 precisa cobrir a faixa inteira. Só os pixels da faixa amostram duas cascatas, o que dobra o custo do filtro neles. A variante com dithering escolhe uma única cascata por pixel, i+1 quando ruído < t: mantém uma amostragem e troca a emenda por granulado.",
    "howItWorks": "1) Selecione a cascata i pela profundidade de view do pixel. 2) Calcule início = fim - largura; antes dele, amostre só a cascata i. 3) Dentro da faixa, projete o pixel nas matrizes de i e i+1, aplique o bias de cada uma e filtre as duas. 4) Interpole as visibilidades por t. Exemplo: a cascata vai de 10 a 30 m e a faixa é 20% dos 20 m, ou seja 4 m, começando em 26 m. Em d = 29 m, t = 0,75. Com V_i = 0,8 e V_i+1 = 0,4, V = 0,25·0,8 + 0,75·0,4 = 0,5. No dithering, cerca de 75% dos pixels nessa profundidade usam i+1.",
    "problemsSolved": [
      "Por que aparece uma linha no chão onde a sombra muda de nitidez?",
      "Como esconder a borda entre sombras de perto e de longe sem filtrar duas vezes a tela toda?"
    ],
    "whenToUse": [
      "Sombras em cascata com emenda visível em superfícies amplas, como chão e paredes.",
      "Câmera em movimento, em que a linha da divisão desliza pela cena.",
      "Pipelines com TAA, que acumulam o granulado da variante com dithering."
    ],
    "whenNotToUse": [
      "A emenda não aparece porque as cascatas têm densidade de texels parecida ou a divisão fica fora de vista.",
      "O orçamento de GPU não comporta a segunda amostragem e o ruído do dithering é inaceitável.",
      "A cena usa um único shadow map."
    ],
    "advantages": [
      "Remove a linha dura na troca de resolução.",
      "O custo extra fica restrito aos pixels da faixa.",
      "A largura da faixa é um controle direto entre suavidade e custo."
    ],
    "limitations": [
      "Não aumenta a resolução: a sombra ainda perde definição, só que de forma gradual.",
      "Faixa larga aumenta os pixels com duas amostragens e reduz o trecho em que a cascata fina é usada sozinha.",
      "Se a cascata i+1 não cobre a faixa, a amostra cai fora do mapa e surge luz ou sombra falsa.",
      "Dithering sem acumulação temporal fica visível como pontilhado."
    ],
    "applications": [
      "Sombra do sol em jogos de mundo aberto.",
      "Visualização arquitetônica com pisos extensos.",
      "Cenas web 3D com luz direcional e poucas cascatas.",
      "Simuladores de voo e direção."
    ],
    "technologies": [
      "HLSL",
      "GLSL",
      "WGSL"
    ],
    "libraries": [],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// cascata: de 10 m a 30 m, faixa = 20% do comprimento\nfunction blendWeight(depth, near, far, fraction) {\n  const width = (far - near) * fraction;\n  const t = (depth - (far - width)) / width;\n  return Math.min(1, Math.max(0, t));\n}\n\nfunction blendVisibility(vNear, vFar, t) {\n  return vNear + (vFar - vNear) * t;\n}\n\n// variante com dithering: uma cascata por pixel\nfunction pickCascade(index, t, noise) {\n  return noise < t ? index + 1 : index;\n}\n\nconst t = blendWeight(29, 10, 30, 0.2);\nconst v = blendVisibility(0.8, 0.4, t);\nconsole.assert(Math.abs(t - 0.75) < 1e-9, 'peso');\nconsole.assert(Math.abs(v - 0.5) < 1e-9, 'visibilidade');\n\nlet next = 0;\nfor (let i = 0; i < 1000; i++) next += pickCascade(0, t, (i + 0.5) / 1000);\nconsole.assert(next === 750, 'proporção do dithering');\nconsole.log({ t, v, fracaoProxima: next / 1000 });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione mesclagem entre cascatas ao meu shader de sombras. Entradas: profundidade de view, limites das cascatas e uma fração de faixa. Saída: visibilidade de 0 a 1. Só amostre duas cascatas dentro da faixa. Verifique que não há degrau visível na divisão.",
    "aiAdvancedPrompt": "Implemente cascade blending no shader de CSM. Entradas: profundidade de view, fim de cada cascata, matrizes, bias por cascata e fração de faixa (comece em 0.1). Na faixa, calcule t com saturate, amostre i e i+1 com o mesmo raio de filtro em unidades de mundo e interpole as visibilidades. Na última cascata, faça fade para visibilidade 1. Inclua um modo dithered que escolhe uma cascata por pixel com blue noise variando por frame quando houver TAA. Adicione uma vista de depuração que pinte índice e t, e confirme que V é contínua em cada divisão.",
    "aiKeywords": [
      "cascade transition",
      "dithered cascade blend",
      "cascade seam",
      "shadow cascades",
      "CSM",
      "blend band"
    ],
    "aiCaveats": [
      "Cada cascata exige sua própria matriz e seu próprio bias; reutilizar os da cascata i na i+1 cria acne ou sombra deslocada.",
      "A faixa usa a mesma métrica da seleção: misturar profundidade de view com distância radial desloca a emenda.",
      "Amostrar texturas com mip dentro de desvio divergente quebra as derivadas; calcule-as antes ou passe gradientes explícitos.",
      "O ruído precisa vir da posição do pixel; ruído preso ao mundo ou fixo no tempo deixa um padrão parado sob TAA."
    ],
    "tags": [
      "sombras",
      "renderização",
      "shaders",
      "iluminação",
      "performance"
    ],
    "references": [
      {
        "title": "Cascaded Shadow Maps",
        "url": "https://learn.microsoft.com/en-us/windows/win32/dxtecharts/cascaded-shadow-maps",
        "kind": "docs",
        "sourceName": "Microsoft Learn",
        "verified": true
      },
      {
        "title": "A Sampling of Shadow Techniques",
        "url": "https://therealmjp.github.io/posts/shadow-maps",
        "kind": "article",
        "sourceName": "MJP",
        "verified": true
      }
    ]
  },
  {
    "slug": "virtual-shadow-maps",
    "name": "Virtual Shadow Maps",
    "ptName": "Mapas de sombra virtuais",
    "acronym": "VSM",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Shadow map de resolução virtual muito alta, dividido em páginas que só são alocadas e desenhadas onde os pixels visíveis precisam e reaproveitadas entre quadros.",
    "technicalExplanation": "Aplica a ideia de memória virtual ao shadow mapping. Na Unreal Engine 5, cada mapa tem 16384 x 16384 texels virtuais, cortados em páginas de 128 x 128, ou seja, 128 x 128 = 16384 páginas. Uma tabela de páginas traduz o endereço virtual para um pool físico compartilhado por todas as luzes. A memória e o custo crescem com o número de páginas pedidas e redesenhadas, e não com a resolução virtual. Luzes direcionais usam um clipmap: níveis com a mesma resolução, cada um cobrindo o dobro do raio do anterior (por padrão, níveis 6 a 22, de 64 cm a cerca de 40 km). Páginas que não mudaram ficam em cache. Mover ou girar a luz invalida todas as páginas dela; mover um objeto invalida as que os seus bounds cobrem.",
    "howItWorks": "1) A partir do depth buffer, cada pixel visível é projetado no espaço da luz e marca a página e o nível de que precisa. 2) Páginas marcadas que não estão no cache recebem um bloco do pool físico. 3) Só essas páginas são rasterizadas. 4) No sombreamento, a tabela de páginas leva o pixel ao texel físico e compara as profundidades. Exemplo: um ponto a 700 cm cai no nível 10, de raio 1024 cm. O nível tem 2048 cm de largura, cada página cobre 16 cm e cada texel, 0,125 cm. Se nada mudar no quadro seguinte, a página é reutilizada sem redesenho.",
    "problemsSolved": [
      "Como ter sombras nítidas de perto e ainda presentes a quilômetros sem um shadow map gigante na memória?",
      "Como evitar redesenhar as sombras da cena inteira a cada quadro quando quase nada se move?",
      "Como reduzir o serrilhado e as trocas visíveis de qualidade entre cascatas em um mundo aberto?"
    ],
    "whenToUse": [
      "Cenas grandes com geometria densa, em especial com Nanite na Unreal Engine 5.",
      "Mundos em que a maior parte da geometria e das luzes fica parada entre quadros.",
      "Plataformas com GPU atual, como PS5, Xbox Series e PC com DirectX 12."
    ],
    "whenNotToUse": [
      "Mobile, web ou hardware antigo, onde cascaded shadow maps custa menos e é mais previsível.",
      "Cenas com muita geometria sem Nanite, que sai bem mais cara para desenhar nas páginas.",
      "Cenas em que a luz gira o tempo todo ou quase tudo se deforma, pois o cache rende pouco."
    ],
    "advantages": [
      "Densidade de texels próxima à dos pixels na tela, de perto e de longe.",
      "Memória e desenho proporcionais às páginas visíveis.",
      "Cache entre quadros reduz o custo em cenas estáveis."
    ],
    "limitations": [
      "Se as páginas pedidas excedem o pool físico, surgem artefatos; é preciso aumentar o pool, baixar a resolução ou ter menos luzes com sombra.",
      "World Position Offset e Pixel Depth Offset em materiais invalidam páginas a cada quadro, como em vegetação ao vento.",
      "Bounds pequenos demais cortam sombras; grandes demais invalidam páginas sem necessidade.",
      "Luz rasante e luzes locais muito grandes podem esgotar a resolução virtual."
    ],
    "applications": [
      "Jogos de mundo aberto com sol dinâmico",
      "Visualização arquitetônica em grande escala",
      "Produção virtual e cinematics em tempo real",
      "Cenas com assets de milhões de polígonos"
    ],
    "technologies": [
      "Unreal Engine 5",
      "Nanite",
      "DirectX 12"
    ],
    "libraries": [
      {
        "name": "Unreal Engine",
        "ecosystem": "C++",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/virtual-shadow-maps-in-unreal-engine"
      }
    ],
    "languages": [
      "C++",
      "HLSL"
    ],
    "codeExample": "const PAGES = 128; // 16384 texels / 128 texels por página\n// Nível do clipmap pela distância à câmera (raio do nível L = 2^L cm)\nconst levelFor = (distCm) => Math.min(22, Math.max(6, Math.ceil(Math.log2(distCm))));\nconst pageSize = (level) => (2 * 2 ** level) / PAGES; // lado da página em cm\n// Coordenadas no plano da luz, em cm, presas ao mundo\nfunction pageKey(p, cam) {\n  const level = levelFor(Math.hypot(p.x - cam.x, p.y - cam.y));\n  const size = pageSize(level);\n  return level + ':' + Math.floor(p.x / size) + ':' + Math.floor(p.y / size);\n}\nconst cache = new Set();\nfunction frame(visible, cam) {\n  const needed = new Set(visible.map((p) => pageKey(p, cam)));\n  const render = [...needed].filter((k) => !cache.has(k));\n  render.forEach((k) => cache.add(k));\n  return { needed: needed.size, rendered: render.length };\n}\nconst cam = { x: 0, y: 0 };\nconst points = [{ x: 700, y: 0 }, { x: 701, y: 1 }, { x: 3000, y: 0 }];\nconst first = frame(points, cam);\nconst second = frame(points, cam);\nconsole.assert(levelFor(700) === 10 && pageSize(10) === 16);\nconsole.assert(first.needed === 2 && first.rendered === 2);\nconsole.assert(second.rendered === 0);\nconsole.log(first, second);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Explique por que minha cena na Unreal Engine 5 gasta muito em Virtual Shadow Maps. Entrada: descrição das luzes, meshes e materiais. Saída: causas prováveis e como confirmar cada uma na visualização Cached Page, onde verde é página em cache e vermelho é página redesenhada.",
    "aiAdvancedPrompt": "Implemente em JavaScript um simulador de paginação de shadow map para luz direcional. Entradas: pontos visíveis no plano da luz (cm), posição da câmera, níveis de clipmap 6 a 22, mapa de 16384 texels, páginas de 128, tamanho do pool e AABBs de objetos que se moveram. Saídas por quadro: páginas pedidas, reaproveitadas, redesenhadas, invalidadas e sem espaço no pool. Critério: com cena parada o segundo quadro redesenha zero páginas, e mover um objeto invalida somente as páginas que seus bounds antigo e novo cobrem.",
    "aiKeywords": [
      "VSM",
      "clipmap",
      "shadow page cache",
      "virtual shadow maps",
      "page table",
      "sparse shadow map",
      "Nanite",
      "SMRT"
    ],
    "aiCaveats": [
      "Na Unreal, os ajustes Shadow Bias e Slope Bias por luz não valem para VSM; use r.Shadow.Virtual.NormalBias.",
      "As coordenadas das páginas precisam ficar presas ao mundo no espaço da luz; presas à câmera, todo movimento invalida o cache.",
      "As unidades da Unreal são centímetros; calcular níveis em metros desloca a escolha em cerca de 7 níveis.",
      "Para depurar o cache, compare com r.Shadow.Virtual.Cache 0."
    ],
    "tags": [
      "sombras",
      "iluminação",
      "renderização",
      "gpu",
      "memória",
      "performance"
    ],
    "references": [
      {
        "title": "Virtual Shadow Maps in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/virtual-shadow-maps-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "pcf-soft-shadows",
    "name": "Percentage-Closer Filtering",
    "ptName": "Filtragem percentage-closer",
    "acronym": "PCF",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Compara a profundidade do ponto com vários texels vizinhos do shadow map e faz a média dos resultados, o que suaviza o serrilhado da borda da sombra.",
    "technicalExplanation": "Um shadow map guarda a profundidade do oclusor mais próximo da luz. Filtrar essas profundidades antes da comparação dá um valor sem sentido geométrico e um resultado ainda binário. O PCF inverte a ordem: compara cada texel com a profundidade do receptor e filtra os zeros e uns. A visibilidade é v = Σ wᵢ·[d_receptor - bias ≤ dᵢ], com Σ wᵢ = 1. A largura da transição depende do raio do kernel e do tamanho do texel no mundo, e não da distância entre oclusor e receptor. O custo cresce com o número de amostras: um kernel N×N faz N² leituras por pixel. Com filtro linear, samplers de comparação em GPU costumam comparar 4 texels e interpolar os resultados bilinearmente em uma única leitura.",
    "howItWorks": "1. Projete o ponto visível no espaço da luz e obtenha uv e profundidade.\n2. Escolha os deslocamentos ao redor de uv, em múltiplos do texel: grade ou disco de Poisson.\n3. Em cada amostra, compare a profundidade do receptor, menos o bias, com a armazenada.\n4. Faça a média e multiplique a luz direta por ela.\nExemplo: receptor em 0.50, kernel 3×3, 3 texels com 0.30 e 6 com 0.50. Passam 6 de 9, então v ≈ 0.67. A média das profundidades seria 0.433 e daria sombra total.",
    "problemsSolved": [
      "Como tirar o serrilhado em escada da borda das sombras em tempo real?",
      "Por que ligar filtro linear na textura de profundidade não suaviza a sombra?",
      "Como deixar a borda da sombra suave com um custo que eu controlo?"
    ],
    "whenToUse": [
      "Sombras por shadow map em que a borda serrilhada aparece na câmera",
      "Luzes em que uma penumbra de largura fixa é aceitável",
      "Como filtro de cada cascata em cenas abertas"
    ],
    "whenNotToUse": [
      "A sombra precisa ser nítida no contato e abrir com a distância: use PCSS",
      "Penumbras muito largas, que exigem amostras demais e mostram bandas ou ruído",
      "Sombras ray traced, que já amostram a área da luz"
    ],
    "advantages": [
      "Simples de implementar sobre um shadow map existente",
      "Aproveita samplers de comparação da GPU",
      "Qualidade e custo ajustados pelo número e raio das amostras"
    ],
    "limitations": [
      "Penumbra de largura uniforme, sem endurecimento no contato",
      "Kernel grande aumenta acne e exige mais bias, o que descola a sombra do objeto",
      "Não aceita mipmaps pré-filtrados, porque a comparação depende da profundidade de cada pixel",
      "Em cascatas, o mesmo raio em texels vira larguras diferentes no mundo e a emenda aparece"
    ],
    "applications": [
      "Sombra do sol em jogos",
      "Visualização de arquitetura em tempo real",
      "Configuradores de produto na web",
      "Filtro base dentro de PCSS e cascaded shadow maps"
    ],
    "aiBasicPrompt": "Adicione PCF 3×3 ao meu shader de shadow map. Entrada: textura de profundidade, coordenada no espaço da luz e tamanho do texel. Saída: visibilidade entre 0 e 1. Compare cada amostra antes da média. Verifique: borda com valores intermediários e interior com 0 ou 1.",
    "aiAdvancedPrompt": "Implemente PCF no passe de iluminação. Entradas: shadow map, matriz da luz, normal, resolução do mapa e raio do filtro em unidades de mundo. Converta o raio para texels por cascata. Use sampler de comparação e 16 amostras em disco de Poisson com rotação por pixel. Combine bias constante, inclinado e deslocamento pela normal. Trate amostras fora do mapa como iluminadas. Saída: visibilidade de 0 a 1. Verifique sem acne em piso rasante, sem sombra descolada no contato e largura de borda igual entre cascatas.",
    "aiCaveats": [
      "Fazer média das profundidades antes de comparar não é PCF e mantém a borda dura",
      "Offsets em uv precisam ser divididos pela resolução do mapa; em pixels da tela o raio fica errado",
      "Confira o sentido da comparação em APIs com reverse-Z",
      "O bias calibrado para 1 amostra costuma falhar com raio maior"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Direct3D"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// PCF 3x3: compara cada texel e só depois tira a média\nconst map = [\n  [0.3, 0.5, 0.5],\n  [0.3, 0.5, 0.5],\n  [0.3, 0.5, 0.5],\n];\nconst receiver = 0.5; // profundidade do ponto vista pela luz\nconst bias = 0.005;\n\nfunction pcf(depthMap, x, y, radius) {\n  let lit = 0;\n  let total = 0;\n  for (let j = -radius; j <= radius; j++) {\n    for (let i = -radius; i <= radius; i++) {\n      const stored = depthMap[y + j][x + i];\n      lit += receiver - bias <= stored ? 1 : 0;\n      total++;\n    }\n  }\n  return lit / total;\n}\n\nconst visibility = pcf(map, 1, 1, 1);\nconst mean = map.flat().reduce((a, b) => a + b, 0) / 9;\nconsole.assert(Math.abs(visibility - 6 / 9) < 1e-9, \"6 de 9 texels iluminados\");\nconsole.assert(receiver - bias > mean, \"média das profundidades daria sombra total\");\nconsole.log(visibility.toFixed(2), mean.toFixed(3));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "PCF",
      "shadow filtering",
      "percentage-closer filtering",
      "shadow map",
      "comparison sampler",
      "shadow antialiasing",
      "Poisson disk"
    ],
    "tags": [
      "sombras",
      "renderização",
      "iluminação",
      "shaders",
      "amostragem"
    ],
    "references": [
      {
        "title": "Rendering Antialiased Shadows with Depth Maps",
        "url": "https://history.siggraph.org/?p=116085",
        "kind": "paper",
        "sourceName": "ACM SIGGRAPH History",
        "verified": true
      },
      {
        "title": "GPU Gems, Chapter 11: Shadow Map Antialiasing",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-ii-lighting-and-shadows/chapter-11-shadow-map-antialiasing",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "pcss",
    "name": "Percentage-Closer Soft Shadows",
    "ptName": "Sombras Suaves por Percentage-Closer",
    "acronym": "PCSS",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Sombra de mapa de sombras com borda variável: mede a distância do bloqueador e alarga o filtro PCF, dando contato nítido e sombra difusa longe do objeto.",
    "technicalExplanation": "PCSS estende o shadow mapping com PCF. A borda suave vem de uma luz com área, e sua largura cresce com a distância entre bloqueador e receptor. Supondo luz, bloqueador e receptor paralelos, triângulos semelhantes dão w = (dReceiver - dBlocker) * wLight / dBlocker, com distâncias lineares medidas a partir da luz. O PCF usa um kernel proporcional a w: perto do contato w tende a zero e a sombra endurece. O custo por pixel é a soma das amostras da busca e do filtro; o artigo original usou 36 e 64. É uma aproximação: um único mapa, visto do centro da luz, não enxerga o que outras partes da luz veriam, e a média dos bloqueadores trata todos como um só plano.",
    "howItWorks": "1) Renderize o mapa de sombras a partir do centro da luz. 2) Busca de bloqueadores: numa região que depende do tamanho da luz e da distância do receptor, faça a média só das profundidades menores que a do receptor. Sem nenhuma, o ponto está iluminado. 3) Penumbra: com luz de largura 2, bloqueador a 4 e receptor a 6, w = (6 - 4) * 2 / 4 = 1. Com o bloqueador a 5,8, w ≈ 0,07. 4) Converta w para coordenadas UV do mapa. 5) Faça PCF com um kernel dessa largura: a fração de amostras que passam no teste é a visibilidade da luz.",
    "problemsSolved": [
      "Como fazer a sombra ficar nítida no pé do objeto e borrada na ponta?",
      "Como simular a sombra de uma luz grande sem renderizar vários mapas de sombra?"
    ],
    "whenToUse": [
      "Sombras de sol ou luz de área em que o endurecimento no contato importa",
      "Projeto que já usa shadow mapping com PCF e tem folga de GPU para mais leituras de textura",
      "Cenas dinâmicas, sem pré-processamento da geometria"
    ],
    "whenNotToUse": [
      "GPU móvel ou orçamento de fragment shader apertado",
      "Sombras de borda dura ou uniforme, em que PCF de raio fixo basta",
      "Quando se exige penumbra fisicamente correta: use ray tracing"
    ],
    "advantages": [
      "Usa um único mapa de sombras",
      "Independe da complexidade da geometria e não exige pré-processamento",
      "Troca apenas a consulta de sombra no shader"
    ],
    "limitations": [
      "Poucas amostras com kernel largo geram ruído ou faixas, que pedem rotação por pixel e filtro temporal",
      "A média de bloqueadores a profundidades muito diferentes erra a largura e causa halos e vazamento de luz",
      "Kernel largo aumenta acne de sombra, porque o receptor inclinado fica mais fundo que os texels vizinhos",
      "A busca e o filtro custam mais quanto maior a luz"
    ],
    "applications": [
      "Sombras de personagens e objetos em jogos",
      "Visualização de arquitetura com sol",
      "Visualizadores de produto na web",
      "Ferramentas DCC e CAD com prévia em tempo real"
    ],
    "aiBasicPrompt": "Implemente PCSS em GLSL sobre meu shadow mapping: busca de bloqueadores, estimativa de penumbra e PCF de raio variável. Entradas: mapa de sombras, coordenada no espaço da luz e tamanho da luz. Saída: visibilidade de 0 a 1. Aceite se a sombra for nítida no contato e alargar com a distância.",
    "aiAdvancedPrompt": "Escreva a função pcssVisibility(shadowMap, uv, zReceiver, lightSizeUV, nearPlane) em GLSL. Linearize as profundidades antes de w = (zR - zB) * wLight / zB. Calcule o raio de busca pelo tamanho da luz e por (zR - nearPlane) / zR. Use amostras em disco de Poisson com rotação por pixel, contagens separadas para busca e PCF, e retorno antecipado quando não houver bloqueador. Exponha o bias. Entregue uma visão de depuração com a largura da penumbra e verifique que ela vale 0 no contato e cresce com a distância entre bloqueador e receptor.",
    "aiCaveats": [
      "Profundidade de projeção em perspectiva não é linear: converta antes de aplicar a fórmula",
      "O tamanho da luz precisa passar de unidades do mundo para UV do mapa; em cascatas, a escala muda a cada cascata",
      "Luz direcional não tem posição: a fórmula com divisão por dBlocker precisa ser trocada por um ângulo aparente, w = (zR - zB) * tan(ângulo)",
      "Sampler de comparação devolve só o resultado do teste; a busca precisa ler a profundidade crua"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Direct3D",
      "OpenGL"
    ],
    "libraries": [
      {
        "name": "@react-three/drei (SoftShadows)",
        "ecosystem": "npm",
        "url": "https://drei.docs.pmnd.rs/shaders/soft-shadows"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Modelo 1D: cada texel guarda a profundidade linear vista pela luz\nconst map = Array.from({ length: 101 }, (_, i) => (i < 50 ? 4 : 10));\nconst texel = 0.01; // largura do texel, medida no plano near\nconst lightSize = 2, near = 1, bias = 0.01;\n\nfunction window1D(center, width) {\n  const r = Math.max(1, Math.round(width / 2 / texel));\n  return map.slice(Math.max(0, center - r), center + r + 1);\n}\n\nfunction pcss(x, dReceiver) {\n  // 1. busca de bloqueadores\n  const search = lightSize * (dReceiver - near) / dReceiver;\n  const blockers = window1D(x, search).filter(d => d < dReceiver - bias);\n  if (blockers.length === 0) return { light: 1, penumbra: 0 };\n  // 2. estimativa da penumbra\n  const dBlocker = blockers.reduce((a, b) => a + b, 0) / blockers.length;\n  const penumbra = (dReceiver - dBlocker) * lightSize / dBlocker;\n  // 3. projeta a largura no plano near (o do mapa) e faz PCF\n  const taps = window1D(x, penumbra * near / dReceiver);\n  const lit = taps.filter(d => d >= dReceiver - bias).length;\n  return { light: lit / taps.length, penumbra };\n}\n\nconst edge = pcss(50, 6);\nconsole.assert(Math.abs(edge.penumbra - 1) < 1e-9, 'penumbra = 1');\nconsole.assert(Math.abs(edge.light - 9 / 17) < 1e-9, 'borda parcial');\nconsole.assert(pcss(50, 4.2).penumbra < edge.penumbra, 'endurece no contato');\nconsole.assert(pcss(20, 6).light === 0 && pcss(80, 6).light === 1, 'umbra e luz');\nconsole.log(edge);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "PCSS",
      "blocker search",
      "penumbra estimation",
      "contact hardening",
      "variable PCF",
      "shadow mapping",
      "soft shadows"
    ],
    "tags": [
      "sombras",
      "renderização",
      "shaders",
      "iluminação",
      "gpu",
      "amostragem"
    ],
    "references": [
      {
        "title": "Percentage-Closer Soft Shadows (Randima Fernando, SIGGRAPH 2005 sketch)",
        "url": "https://developer.download.nvidia.com/shaderlibrary/docs/shadow_PCSS.pdf",
        "kind": "paper",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Percentage-Closer Soft Shadows (NVIDIA SDK 10.5)",
        "url": "https://developer.download.nvidia.com/SDK/10.5/direct3d/Source/PercentageCloserSoftShadows/doc/PercentageCloserSoftShadows.pdf",
        "kind": "docs",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "contact-shadows",
    "name": "Contact Shadows",
    "ptName": "Sombras de contato",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Sombras curtas calculadas por ray marching no depth buffer, do pixel rumo à luz, para recuperar o contato fino que o shadow map perde.",
    "technicalExplanation": "É o uso curto e local das screen-space shadows. Para cada pixel e cada luz habilitada, um raio de alcance limitado anda rumo à luz e compara sua profundidade com a do depth buffer. Se o raio passa atrás de uma superfície, dentro de uma espessura assumida, o pixel está ocluído. O custo cresce com pixels × amostras × luzes. O número de amostras é fixo, então o espaço entre elas é comprimento / N: alongar o raio gera falhas e ruído. O depth buffer guarda só a superfície visível, sem a espessura real e sem o que está fora da tela. Por isso o resultado complementa o shadow map e não o substitui.",
    "howItWorks": "1) Reconstrua a posição do pixel a partir da profundidade. 2) Dê um passo curto na direção da luz e projete o ponto na tela. 3) Calcule d = profundidade do raio - profundidade da cena. 4) Se bias < d < espessura, marque sombra e pare. 5) Combine com o shadow map, por exemplo pelo mínimo das visibilidades. Exemplo: o chão está a 10, uma pedra a 9.8, e o raio se aproxima da câmera 0.05 por passo. No passo 1 ele está a 9.95 sobre o chão (d = -0.05). No passo 2 está a 9.9 sobre a pedra (d = 0.1): com bias 0.01 e espessura 0.3, há sombra.",
    "problemsSolved": [
      "Por que meus objetos parecem flutuar mesmo com a sombra ligada?",
      "Como sombrear pedrinhas, dobras e frestas que somem no shadow map?"
    ],
    "whenToUse": [
      "Para fechar o vão entre objeto e chão deixado pelo bias do shadow map.",
      "Em detalhes pequenos sob uma luz principal, com o depth buffer já disponível.",
      "Para geometria que não é desenhada no shadow map mas escreve profundidade."
    ],
    "whenNotToUse": [
      "Para sombras longas ou de oclusores fora da tela.",
      "Quando o shadow map ou o virtual shadow map já resolve o contato com nitidez.",
      "Em muitas luzes sobrepostas com orçamento de GPU apertado."
    ],
    "advantages": [
      "Detalhe na resolução da tela, sem aumentar o shadow map.",
      "Custo independente da contagem de triângulos, além do depth buffer.",
      "Reduz a aparência de objeto flutuando."
    ],
    "limitations": [
      "Oclusores fora da tela ou escondidos não projetam sombra, e ela pode sumir ao mover a câmera.",
      "A espessura é um palpite: alta demais cria halos, baixa demais deixa furos.",
      "Bias baixo gera auto-sombra; bias alto descola a sombra do objeto.",
      "Poucas amostras em raio longo produzem ruído e falhas."
    ],
    "applications": [
      "Pés de personagens e rodas sobre o chão",
      "Grama, cascalho e detritos",
      "Botões, costuras e dobras em roupas e armaduras",
      "Objetos apoiados em mesas e prateleiras"
    ],
    "technologies": [
      "Unreal Engine",
      "Unity HDRP"
    ],
    "libraries": [
      {
        "name": "Unity HDRP Contact Shadows",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Override-Contact-Shadows.html"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Profundidade por pixel (maior = mais longe): chão em 10, pedra em 9.8.\nconst depth = Array(24).fill(10);\ndepth.fill(9.8, 12, 15);\n\nfunction contactShadow(x, steps, opts = {}) {\n  const { stepX = 1, stepZ = -0.05, bias = 0.01, thickness = 0.3 } = opts;\n  let rayX = x;\n  let rayZ = depth[x];\n  for (let i = 0; i < steps; i++) {\n    rayX += stepX;\n    rayZ += stepZ; // o raio anda rumo à luz\n    if (rayX < 0 || rayX >= depth.length) break; // fora da tela\n    const behind = rayZ - depth[rayX];\n    if (behind > bias && behind < thickness) return 0; // ocluído\n  }\n  return 1; // iluminado\n}\n\nconsole.assert(contactShadow(10, 4) === 0, 'junto da pedra: sombra');\nconsole.assert(contactShadow(4, 4) === 1, 'longe da pedra: luz');\nconsole.assert(contactShadow(9, 2) === 1, 'raio curto não alcança');\nconsole.log([8, 9, 10, 11].map(x => contactShadow(x, 4)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione contact shadows à luz direcional: ray march curto no depth buffer, rumo à luz, combinado com o shadow map. Exponha comprimento, amostras e espessura. Aceite se o contato de um cubo com o chão não tiver vão.",
    "aiAdvancedPrompt": "Implemente um passe de contact shadows. Entradas: depth buffer, matrizes de projeção e inversa, direção da luz em view space. Saída: máscara de visibilidade de um canal. Parâmetros: comprimento em unidades de mundo, número de amostras, bias, espessura. Aplique jitter por pixel no início do raio, pare no primeiro hit e nas bordas da tela. Combine com o shadow map por min, só na luz direta. Aceite se: um cubo apoiado não mostrar vão; comprimento 0 reproduzir a imagem original; não houver auto-sombra no chão plano; o custo do passe for medido em ms.",
    "aiKeywords": [
      "short-range shadows",
      "contact shadows",
      "screen-space ray marching",
      "depth buffer",
      "thickness",
      "peter panning"
    ],
    "aiCaveats": [
      "Raio, posição e direção da luz precisam estar no mesmo espaço; misturar world e view space desloca a sombra.",
      "Compare profundidade linear; com depth não linear ou reversed-Z, bias e espessura mudam de sentido.",
      "O comprimento pode ser fração da tela ou unidade de mundo; no Unreal o padrão é em screen space.",
      "Não aplique a máscara sobre a luz ambiente ou indireta."
    ],
    "tags": [
      "sombras",
      "iluminação",
      "renderização",
      "gpu",
      "performance"
    ],
    "references": [
      {
        "title": "Contact Shadows in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/contact-shadows-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Use contact shadows (HDRP)",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Override-Contact-Shadows.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Inside Bend: Screen Space Shadows",
        "url": "https://www.bendstudio.com/blog/inside-bend-screen-space-shadows/",
        "kind": "article",
        "sourceName": "Bend Studio",
        "verified": true
      }
    ]
  },
  {
    "slug": "screen-space-shadows",
    "name": "Screen-Space Shadows",
    "ptName": "Sombras em espaço de tela",
    "acronym": "SSS",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Marcha um raio no depth buffer, de cada pixel visível em direção à luz, e escurece o pixel quando uma superfície na tela bloqueia o caminho. Complementa o shadow map em detalhes finos.",
    "technicalExplanation": "O depth buffer funciona como um mapa de alturas visto pela câmera. Para cada pixel, reconstrói-se a posição P e testa-se o segmento P + t·L, com L apontando para a luz. Cada amostra é projetada na tela e comparada com a profundidade guardada ali. Com profundidade linear crescendo para longe, há oclusão quando bias < z_raio - z_cena < espessura. A espessura é uma suposição: o buffer só guarda a face da frente e não diz onde o objeto termina. O custo é de até largura × altura × N leituras: 1920 × 1080 com N = 16 dá cerca de 33 milhões por luz. Não depende da contagem de triângulos, mas só conhece o que está na tela. Por isso costuma cobrir distâncias curtas ou detalhes que o shadow map perde, e o resultado é combinado com ele pelo mínimo das visibilidades.",
    "howItWorks": "1. Renderize o depth e reconstrua a posição de cada pixel. 2. Avance N passos em direção à luz, até um comprimento máximo. 3. Projete cada amostra e leia o depth naquele ponto. 4. Se o raio ficou atrás da superfície, dentro da espessura, marque sombra e pare. 5. Combine com o shadow map e filtre o ruído. Exemplo: chão com profundidade 10, caixa com 8 nos pixels 6 e 7, raio que sobe 0,5 por pixel. Saindo do pixel 3, no terceiro passo o raio está em 8,5 no pixel 6, ou seja, 0,5 atrás da caixa: sombra.",
    "problemsSolved": [
      "Como recuperar sombras finas que somem no shadow map, como em pedrinhas, folhas e dobras?",
      "Como fazer objetos parecerem apoiados no chão sem aumentar a resolução das sombras?"
    ],
    "whenToUse": [
      "Há um depth buffer disponível e o shadow map não resolve o detalhe pequeno.",
      "Uma luz dominante, como o sol, precisa de contato nítido entre objeto e chão.",
      "Há relevo ou vegetação distante que ficaria chapado fora do alcance do shadow map."
    ],
    "whenNotToUse": [
      "A sombra precisa vir de objetos fora da tela ou atrás da câmera.",
      "O orçamento de fill rate é curto, como em GPUs móveis com muitas luzes."
    ],
    "advantages": [
      "Captura detalhe na escala de pixels sem renderizar a cena de novo do ponto de vista da luz.",
      "Funciona com geometria animada ou deformada que escreveu no depth, sem estrutura extra."
    ],
    "limitations": [
      "Oclusores fora da tela ou escondidos atrás de outra superfície não existem para o raio, e a sombra some quando a câmera se move.",
      "A espessura fixa erra: alta demais cria halos atrás de objetos finos, baixa demais deixa luz vazar.",
      "Passos longos pulam objetos finos e geram bandas; com N fixo, raios mais longos ficam mais ruidosos.",
      "A precisão do depth longe da câmera causa auto-sombra quando o bias não acompanha a distância."
    ],
    "applications": [
      "Sombras de contato de personagens e props.",
      "Detalhe de sombra do sol em terrenos e vegetação.",
      "Sombras pequenas em materiais com relevo que escrevem depth.",
      "Reforço de luzes locais que têm shadow map de baixa resolução."
    ],
    "aiBasicPrompt": "Escreva um passe de screen-space shadows. Entradas: depth buffer, matrizes de projeção e direção da luz. Saída: máscara de visibilidade de 0 a 1. Use 16 passos, comprimento máximo, espessura e bias como uniforms. Teste: uma caixa sobre um plano deve sombrear o lado oposto à luz.",
    "aiAdvancedPrompt": "Implemente screen-space shadows em um passe após o depth pre-pass. Entradas: depth, matriz de projeção e sua inversa, direção da luz em view space. Parâmetros: passos (8 a 32), comprimento do raio em unidades do mundo, espessura, bias proporcional à profundidade e jitter por pixel. Compare profundidades lineares, nunca o valor não linear do buffer. Encerre o raio ao sair da tela e retorne iluminado. Saída: visibilidade combinada com o shadow map por min(). Verifique: caixa sobre plano gera sombra contínua; plano sem oclusor não mostra acne em ângulo rasante; uma visão de debug mostra só a máscara.",
    "aiCaveats": [
      "A luz precisa estar no mesmo espaço da posição reconstruída. Direção em world space com posição em view space faz a sombra girar com a câmera.",
      "A convenção do depth (reversed-Z, faixa de NDC, view Z negativo) muda o sinal da comparação.",
      "Bias e espessura em unidades do mundo dependem da escala da cena.",
      "Jitter sem filtro temporal ou espacial deixa ruído visível na sombra."
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "WGSL"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "WGSL",
      "HLSL"
    ],
    "codeExample": "// Câmera ortográfica: x em pixels, profundidade linear em unidades de view.\nconst depth = new Array(12).fill(10); // chão\ndepth[6] = depth[7] = 8;              // caixa mais perto da câmera\n\n// Direção até a luz: +1 pixel e -0.5 de profundidade por passo.\nfunction visibility(px, { steps = 8, dx = 1, dz = -0.5, bias = 0.01, thickness = 1.2 } = {}) {\n  const z0 = depth[px];\n  for (let i = 1; i <= steps; i++) {\n    const x = Math.round(px + dx * i);\n    if (x < 0 || x >= depth.length) break; // fora da tela: sem informação\n    const behind = z0 + dz * i - depth[x]; // > 0: raio atrás da superfície\n    if (behind > bias && behind < thickness) return 0;\n  }\n  return 1;\n}\n\nconst row = depth.map((_, px) => visibility(px));\nconsole.assert(row[3] === 0, \"pixel 3 deve estar na sombra da caixa\");\nconsole.assert(row[1] === 1, \"o raio do pixel 1 passa na frente da caixa\");\nconsole.assert(visibility(3, { steps: 2 }) === 1, \"raio curto não alcança a caixa\");\nconsole.log(row.join(\"\"));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "SSS shadows",
      "depth buffer ray march",
      "screen-space shadows",
      "contact shadows",
      "thickness",
      "shadow mask"
    ],
    "tags": [
      "sombras",
      "renderização",
      "shaders",
      "iluminação",
      "gpu"
    ],
    "references": [
      {
        "title": "Inside Bend: Screen Space Shadows",
        "url": "https://www.bendstudio.com/blog/inside-bend-screen-space-shadows/",
        "kind": "article",
        "sourceName": "Bend Studio",
        "verified": true
      },
      {
        "title": "Contact Shadows in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/contact-shadows-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "distance-field-shadows",
    "name": "Distance Field Shadows",
    "ptName": "Sombras por campo de distância",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Sombras calculadas marchando um raio até a luz por um campo de distância com sinal (SDF). A menor razão entre folga e distância percorrida define quanta luz chega ao ponto.",
    "technicalExplanation": "Um SDF devolve, para qualquer ponto, a distância até a superfície mais próxima. Do ponto sombreado sai um raio até a luz, que avança exatamente essa distância a cada passo (sphere tracing). Se a distância chega perto de zero, há oclusão total. Se o raio passa raspando, a razão h/t (folga sobre distância percorrida) aproxima quanto de um cone voltado para a luz ficou livre. A visibilidade é o mínimo de k·h/t, limitado entre 0 e 1. O k vale cerca de 1/tan(θ), com θ o raio angular da luz: k alto dá borda dura. O custo cresce com pixels, luzes e passos, e não depende de resolução de shadow map. A precisão depende do campo: voxels grandes perdem peças finas e arredondam quinas.",
    "howItWorks": "1. Parta do ponto sombreado com um pequeno deslocamento tMin, para não colidir com a própria superfície. 2. Avalie h = SDF(origem + direção·t). 3. Se h for quase zero, retorne 0. 4. Atualize res = min(res, k·h/t). 5. Some h a t e repita até passar de tMax ou do limite de passos. Exemplo com k = 8: as amostras seguidas (t; h) = (1; 1), (2; 0,1) e (2,1; 0,14) dão 8, 0,4 e 0,53. O mínimo é 0,4, então o ponto recebe 40% da luz. Em engines, o SDF costuma vir de texturas 3D geradas offline por malha.",
    "problemsSolved": [
      "Como ter sombras suaves que ficam nítidas no contato e borram com a distância?",
      "Como sombrear objetos distantes sem acrescentar mais cascatas de shadow map?",
      "Como fazer sombras em uma cena procedural que não tem triângulos?"
    ],
    "whenToUse": [
      "Cenas descritas por SDF em ray marching.",
      "Sombras de meio e longo alcance, com cascaded shadow maps perto da câmera.",
      "Luzes de área em cenários com geometria quase toda rígida."
    ],
    "whenNotToUse": [
      "Personagens com skinning ou vegetação muito deformada por vertex shader.",
      "Geometria fina, como grades, fios e folhas, abaixo do tamanho do voxel.",
      "Projetos sem memória para texturas 3D ou sem orçamento de GPU para marchar por pixel."
    ],
    "advantages": [
      "Penumbra ao custo aproximado de um único raio por pixel e por luz.",
      "Nitidez controlada por um parâmetro ligado ao tamanho da luz.",
      "Alcança longe sem renderizar a geometria de novo do ponto de vista da luz."
    ],
    "limitations": [
      "Um SDF offline não acompanha skinning nem World Position Offset, o que gera sombras erradas e auto-sombreamento.",
      "Escala não uniforme distorce as distâncias e o raio pode atravessar o oclusor.",
      "O k·h/t é uma aproximação do cone: só olha a menor razão e pode mostrar faixas entre passos.",
      "Raios rasantes avançam em passos minúsculos e estouram o limite de iterações."
    ],
    "applications": [
      "Sombras distantes de árvores e construções em mundos abertos.",
      "Cenas de Shadertoy e demos procedurais.",
      "Luzes de área suaves em cenários estáticos.",
      "Sombreamento de terrenos definidos por campo de altura ou SDF."
    ],
    "technologies": [
      "Unreal Engine",
      "GLSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "const sdSphere = (p, c, r) =>\n  Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;\n\n// ro: ponto sombreado, rd: direção unitária até a luz\nfunction softShadow(map, ro, rd, k, tMin = 0.02, tMax = 20) {\n  let res = 1;\n  let t = tMin;\n  for (let i = 0; i < 128 && t < tMax; i++) {\n    const h = map(ro.map((v, j) => v + rd[j] * t));\n    if (h < 0.001) return 0; // o raio bateu no oclusor\n    res = Math.min(res, (k * h) / t);\n    t += h;\n  }\n  return res;\n}\n\nconst beside = p => sdSphere(p, [1.2, 3, 0], 1);\nconst above = p => sdSphere(p, [0, 3, 0], 1);\nconst up = [0, 1, 0];\n\nconst soft = softShadow(beside, [0, 0, 0], up, 4);\nconst sharp = softShadow(beside, [0, 0, 0], up, 32);\nconst umbra = softShadow(above, [0, 0, 0], up, 4);\n\nconsole.assert(umbra === 0, \"esfera no caminho gera umbra\");\nconsole.assert(soft > 0 && soft < 1, \"raio que passa perto gera penumbra\");\nconsole.assert(sharp === 1, \"k alto estreita a penumbra\");\nconsole.log({ umbra, soft, sharp });",
    "codeLanguage": "javascript",
    "visualDemoKey": "sdf-shadow",
    "aiBasicPrompt": "Adicione sombras suaves a um ray marcher SDF. Entradas: função map(p), ponto, direção unitária da luz e k. Saída: visibilidade de 0 a 1. Critério: oclusor no caminho retorna 0 e raio livre retorna 1.",
    "aiAdvancedPrompt": "Implemente em GLSL softShadow(ro, rd, tMin, tMax, k) por sphere tracing sobre map(p), com res = min(res, k*h/t), saída antecipada quando h < epsilon e limite de passos configurável. Parta de ro = p + n*bias. Expresse ro, rd e o SDF no mesmo espaço e unidade. Se o SDF tiver escala não uniforme, multiplique o passo por um fator conservador. Entregue um modo de depuração que colore o número de passos. Critério: borda nítida no contato, penumbra que alarga com a distância do oclusor e nenhuma auto-sombra em um plano isolado.",
    "aiKeywords": [
      "SDF soft shadows",
      "cone tracing",
      "sphere tracing",
      "ray marching",
      "penumbra",
      "mesh distance fields"
    ],
    "aiCaveats": [
      "Raio em espaço de mundo com SDF em espaço local exige converter também as distâncias pela escala.",
      "Sem bias ou tMin, a superfície se sombreia no primeiro passo.",
      "União suave, deslocamento e ruído podem fazer o SDF superestimar a distância e o raio pular oclusores.",
      "Clampar o passo mínimo alto demais faz atravessar peças finas."
    ],
    "tags": [
      "sombras",
      "ray-tracing",
      "renderização",
      "shaders",
      "iluminação",
      "gpu"
    ],
    "references": [
      {
        "title": "Soft shadows in raymarched SDFs",
        "url": "https://iquilezles.org/articles/rmshadows/",
        "kind": "article",
        "sourceName": "Inigo Quilez",
        "verified": true
      },
      {
        "title": "Distance Field Soft Shadows in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/distance-field-soft-shadows-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Mesh Distance Fields in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/mesh-distance-fields-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "capsule-shadows",
    "name": "Capsule Shadows",
    "ptName": "Sombras por cápsulas",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Sombra suave e barata de personagens: cápsulas presas aos ossos substituem a malha, e o shader calcula por fórmula quanto cada uma bloqueia a luz.",
    "technicalExplanation": "Cada parte do corpo vira uma cápsula: um segmento entre dois pontos mais um raio, movido pelo esqueleto. Para cada pixel receptor, o shader avalia a distância até essas formas, sem renderizar a malha em um shadow map. Na luz direta, compara a menor distância d entre o raio até a luz e o segmento com o raio r; a penumbra cresce com a distância t até o oclusor, com meia largura w ≈ t·tan(θ), onde θ é o raio angular da luz. Na luz indireta, estima a fração do hemisfério bloqueada, ponderada pelo cosseno; para uma esfera acima do horizonte, oclusão ≈ cos(φ)·(r/dist)². O custo cresce com pixels cobertos × cápsulas avaliadas, por isso se usa culling por tiles e, muitas vezes, meia resolução com upsample guiado pela profundidade.",
    "howItWorks": "1) Monte de poucas cápsulas e esferas presas aos ossos. 2) A cada quadro, atualize as extremidades em espaço de mundo. 3) Para cada tile da tela, liste as cápsulas cuja área de influência o alcança. 4) Em cada pixel, ache os pontos mais próximos entre o raio da luz e o segmento. 5) Converta em visibilidade: clamp(0,5 + (d − r)/(2w)), aproximação válida enquanto w ≤ r. Exemplo: d = 0,30, r = 0,25, t = 1 e tan(θ) = 0,1 dão w = 0,1 e visibilidade 0,75. 6) Multiplique as visibilidades das cápsulas e aplique à iluminação.",
    "problemsSolved": [
      "Como fazer o personagem parecer apoiado no chão quando está em uma área iluminada só por luz indireta?",
      "Como ter sombra bem suave de muitos personagens sem renderizar as malhas em shadow maps?"
    ],
    "whenToUse": [
      "Personagens animados sobre iluminação assada ou probes, onde falta sombra direcional dinâmica.",
      "Luzes com área grande, em que a penumbra larga esconde a forma simplificada.",
      "Cenas com orçamento de GPU apertado para sombras de malhas esqueléticas."
    ],
    "whenNotToUse": [
      "Quando a silhueta precisa ser nítida, como sob sol forte e de perto.",
      "Para objetos que cápsulas aproximam mal, como capas, armas largas e folhagem."
    ],
    "advantages": [
      "A penumbra sai da fórmula, sem várias amostras de filtragem.",
      "Acompanha a animação atualizando só as extremidades de cada cápsula.",
      "O mesmo proxy serve para luz direta e para oclusão da luz indireta."
    ],
    "limitations": [
      "A forma segue as cápsulas: dedos, roupas soltas e acessórios somem da sombra.",
      "O próprio personagem fica dentro das cápsulas e pode escurecer demais; é preciso excluir ou limitar a auto-sombra.",
      "Multiplicar visibilidades escurece em excesso onde cápsulas se sobrepõem, como nas juntas; a rampa linear também escurece demais quando w > r.",
      "No Unreal, a sombra direta por cápsulas não é renderizada para luzes que usam Virtual Shadow Maps."
    ],
    "applications": [
      "Personagens em interiores com lightmaps em jogos.",
      "Sombra indireta de NPCs sob luz de céu.",
      "Sombra suave de avatares em cenas em tempo real.",
      "Oclusão de contato entre pés e chão."
    ],
    "aiBasicPrompt": "Implemente capsule shadows em um fragment shader. Entradas: posição do pixel em mundo, direção unitária da luz, raio angular da luz e um array de cápsulas (a, b, raio). Saída: visibilidade de 0 a 1. Aceite: cápsula fora do caminho da luz retorna 1 e a penumbra alarga com a distância.",
    "aiAdvancedPrompt": "Adicione capsule shadows a um renderer com personagens animados. Entradas: matrizes dos ossos, lista de cápsulas por osso, G-buffer de profundidade e normal, direção e raio angular da luz dominante. Atualize as extremidades em espaço de mundo por quadro, faça culling por tiles com raio de influência máximo, calcule em meia resolução e faça upsample guiado pela profundidade. Combine visibilidades por multiplicação com um piso configurável. Saída: máscara de sombra e tempo de GPU por número de cápsulas. Aceite: máscara sem costura entre tiles e igual a 1 fora do raio de influência.",
    "aiCaveats": [
      "Cápsulas e posição do pixel precisam estar no mesmo espaço; escala não uniforme do osso deforma o raio.",
      "O raio deve usar a mesma unidade da cena; centímetros e metros misturados apagam ou estouram a sombra.",
      "Trate segmento de comprimento zero e raio paralelo ao segmento para evitar divisão por zero.",
      "Sem limite de alcance, todo pixel testa toda cápsula e o custo explode com a multidão."
    ],
    "technologies": [
      "Unreal Engine",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "CapsuleOcclusion",
        "ecosystem": "Unity",
        "url": "https://github.com/unitycoder/CapsuleOcclusion"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL"
    ],
    "codeExample": "const sub = (a, b) => a.map((v, i) => v - b[i]);\nconst dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];\nconst clamp = x => Math.min(1, Math.max(0, x));\n\n// Visibilidade da luz em p, com uma cápsula [a, b] de raio r.\n// L é unitário e aponta para a luz; tanA é a tangente do raio angular da luz (válido se t * tanA <= r).\nfunction capsuleShadow(p, L, a, b, r, tanA) {\n  const e = sub(b, a), w = sub(a, p);\n  const eL = dot(e, L), ee = dot(e, e), we = dot(w, e), wL = dot(w, L);\n  const den = ee - eL * eL;\n  let s = den > 1e-8 ? clamp((wL * eL - we) / den) : 0;\n  const t = Math.max(wL + s * eL, 1e-4); // distância ao longo do raio\n  s = clamp((t * eL - we) / Math.max(ee, 1e-8)); // ponto do segmento mais próximo\n  const q = w.map((v, i) => v + s * e[i] - t * L[i]);\n  const d = Math.sqrt(dot(q, q));\n  return clamp(0.5 + (d - r) / (2 * t * tanA));\n}\n\nconst v = capsuleShadow([0, 0, 0], [0, 1, 0],\n  [0.3, 1, -0.5], [0.3, 1, 0.5], 0.25, 0.1);\nconsole.assert(Math.abs(v - 0.75) < 1e-9, v);\nconsole.log(v.toFixed(2));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "capsule shadows",
      "capsule occlusion",
      "analytic occluder",
      "soft character shadows",
      "indirect shadow",
      "ambient occlusion analítica"
    ],
    "tags": [
      "sombras",
      "iluminação",
      "renderização",
      "animação",
      "performance"
    ],
    "references": [
      {
        "title": "Capsule Shadows Overview in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/capsule-shadows-overview-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Lighting technology of The Last of Us",
        "url": "https://history.siggraph.org/learning/lighting-technology-of-the-last-of-us-by-iwanicki",
        "kind": "paper",
        "sourceName": "ACM SIGGRAPH History Archives",
        "verified": true
      },
      {
        "title": "Sphere ambient occlusion",
        "url": "https://iquilezles.org/articles/sphereao/",
        "kind": "article",
        "sourceName": "Inigo Quilez",
        "verified": true
      }
    ]
  },
  {
    "slug": "shadow-bias",
    "name": "Shadow Bias",
    "ptName": "Bias de Sombra",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Folga de profundidade no teste do shadow map para a superfície não sombrear a si mesma, sem descolar a sombra do objeto que a projeta.",
    "technicalExplanation": "O shadow map guarda uma única profundidade por texel, medida no centro. A superfície inclinada em relação à luz varia de profundidade dentro desse texel, então parte dos fragmentos fica atrás do valor gravado e se sombreia (shadow acne). O erro máximo num eixo é cerca de (s/2)·tan θ, com s = tamanho do texel no mundo e θ = ângulo entre a normal e a luz. O bias tem uma parte constante, para precisão numérica, e uma proporcional à inclinação. No Direct3D com buffer UNORM: bias = DepthBias·r + SlopeScaledDepthBias·MaxDepthSlope, onde r é o menor passo do formato. DepthBiasClamp limita o resultado em ângulos rasantes. Bias demais cria peter panning: oclusores mais finos ou próximos que a folga deixam de sombrear.",
    "howItWorks": "1. Renderize o mapa do ponto de vista da luz com near e far justos, para não desperdiçar precisão. 2. Aplique o bias no estado de rasterização desse passe ou na comparação no shader. 3. Some o termo constante ao termo proporcional à inclinação e aplique o clamp. 4. Compare a profundidade do receptor com a gravada. Exemplo: frustum de 20 m em 2048 texels dá s ≈ 9,8 mm. A 60°, (s/2)·tan 60° ≈ 8,5 mm. Um bias fixo de 2 mm ainda deixa acne. A 80° o mesmo cálculo dá 27,7 mm, e a sombra já pode se soltar do pé do objeto. Com filtro PCF largo, as amostras vizinhas ficam mais longe e pedem mais folga.",
    "problemsSolved": [
      "Por que minha superfície iluminada aparece cheia de listras escuras ou moiré?",
      "Por que a sombra parece flutuar, separada do pé do objeto?",
      "Como ajustar a sombra para chão plano e paredes rasantes ao mesmo tempo?"
    ],
    "whenToUse": [
      "Em qualquer renderizador com shadow mapping, direcional, spot ou point light",
      "Quando a acne piora em superfícies quase paralelas à direção da luz",
      "Ao usar cascatas, em que cada uma tem texel de tamanho diferente e pede ajuste próprio"
    ],
    "whenNotToUse": [
      "Em sombras por ray tracing, que não usam shadow map; ali o problema é a origem do raio",
      "Para esconder aliasing ou serrilhado, que pede mais resolução, melhor frustum ou filtragem"
    ],
    "advantages": [
      "Custo quase nulo: uma soma no rasterizador ou no shader",
      "O termo por inclinação dá mais folga só onde a superfície precisa",
      "Suportado no estado de rasterização das APIs gráficas"
    ],
    "limitations": [
      "Não existe valor único: muda com escala da cena, resolução, distância near/far e raio do filtro",
      "O termo constante depende do formato do depth buffer; em float ele escala com o expoente da profundidade da primitiva",
      "Em ângulos rasantes tan θ cresce sem limite e, sem clamp, a sombra some ou se desloca",
      "Folga maior que a espessura ou a distância do oclusor apaga a sombra de contato"
    ],
    "applications": [
      "Sombras do sol em terrenos e cenas abertas",
      "Personagens sobre o chão, onde peter panning é visível",
      "Visualização arquitetônica com paredes iluminadas de raspão",
      "Cascaded shadow maps em jogos e visualizadores web"
    ],
    "aiBasicPrompt": "Corrija shadow acne e peter panning no meu shadow mapping. Entrada: shaders, formato do depth buffer, resolução do mapa e frustum da luz. Aplique bias constante mais slope-scaled com clamp. Saída: código e valores usados. Critério: chão sem listras e sombra tocando a base de um cubo.",
    "aiAdvancedPrompt": "Audite o bias do meu shadow mapping. Entradas: API, formato do depth (UNORM ou float, reversed-Z ou não), resolução, extensão do frustum e near/far por cascata, raio do PCF. Calcule o texel em unidades de mundo, s = largura / resolução, e derive o bias pela inclinação, da ordem de (s/2)·tan θ, ampliado pelo raio do filtro, com clamp. Converta para unidades do buffer e confira o sinal. Saída: parâmetros por cascata e uma visualização de depuração. Critério: esfera e plano sem acne de 0° a 80° e vão na base de um cubo menor que 2 texels.",
    "aiCaveats": [
      "O bias em metros precisa ser convertido para o intervalo de profundidade do mapa; o mesmo número muda de efeito quando near/far mudam",
      "Com reversed-Z o sinal do bias e a comparação se invertem",
      "Unidades de depthBias do estado de rasterização não são metros nem têm o mesmo efeito em todo formato",
      "Um valor ajustado numa cascata pode gerar acne ou peter panning em outra"
    ],
    "technologies": [
      "Direct3D",
      "OpenGL",
      "Vulkan",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "HLSL",
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Plano inclinado visto pela luz: profundidade = x * tan(angulo)\nconst texel = 20 / 2048;                  // frustum de 20 m, mapa de 2048\nconst slope = Math.tan(60 * Math.PI / 180);\n\nfunction acneRatio(bias, samples = 1000) {\n  let shadowed = 0;\n  for (let i = 0; i < samples; i++) {\n    const x = ((i + 0.5) / samples) * texel;\n    const receiver = x * slope;\n    const stored = (texel / 2) * slope;   // gravado no centro do texel\n    if (receiver - bias > stored) shadowed++;\n  }\n  return shadowed / samples;\n}\n\nconst constantBias = 0.002;               // metros\nconst slopeBias = (texel / 2) * slope;    // erro máximo dentro do texel\n\nconsole.assert(acneRatio(0) === 0.5, \"sem bias, metade vira acne\");\nconsole.assert(acneRatio(constantBias) > 0.2, \"constante pequeno não basta\");\nconsole.assert(acneRatio(slopeBias) === 0, \"slope-scaled remove a acne\");\nconsole.log(acneRatio(0), acneRatio(constantBias), slopeBias.toFixed(5));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "slope-scaled bias",
      "shadow acne",
      "peter panning",
      "depth bias",
      "shadow mapping",
      "depth bias clamp"
    ],
    "tags": [
      "sombras",
      "renderização",
      "shaders",
      "iluminação",
      "gpu"
    ],
    "references": [
      {
        "title": "Common Techniques to Improve Shadow Depth Maps",
        "url": "https://learn.microsoft.com/en-us/windows/win32/dxtecharts/common-techniques-to-improve-shadow-depth-maps",
        "kind": "article",
        "sourceName": "Microsoft Learn",
        "verified": true
      },
      {
        "title": "Depth Bias",
        "url": "https://learn.microsoft.com/en-us/windows/desktop/direct3d11/d3d10-graphics-programming-guide-output-merger-stage-depth-bias",
        "kind": "docs",
        "sourceName": "Microsoft Learn",
        "verified": true
      }
    ]
  },
  {
    "slug": "ambient-occlusion",
    "name": "Ambient Occlusion",
    "ptName": "Oclusão de ambiente",
    "acronym": "AO",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Estima quanto do hemisfério acima de cada ponto está livre de geometria próxima e usa esse valor para escurecer a luz ambiente em quinas, frestas e contatos.",
    "technicalExplanation": "AO é um escalar de acessibilidade por ponto da superfície: AO(p, n) = (1/π) ∫ V(p, ω) max(0, n·ω) dω, com a integral no hemisfério da normal n. V vale 0 se o raio na direção ω encontra geometria até uma distância máxima, e 1 caso contrário. AO = 1 é totalmente aberto e AO = 0 é totalmente fechado. O termo depende só da geometria, sem posição nem cor das luzes. Por isso é uma aproximação da iluminação indireta: assume luz ambiente igual em todas as direções e ignora os rebotes. Multiplique por AO a parcela ambiente ou indireta difusa. A luz direta já tem sua visibilidade resolvida por sombras.",
    "howItWorks": "Para cada ponto visível ou texel: 1) pegue posição e normal; 2) gere direções no hemisfério, com densidade proporcional ao cosseno; 3) teste em cada direção se há geometria até o raio máximo; 4) divida os raios livres pelo total. Com 64 raios e 16 bloqueados, AO = 48/64 = 0,75. Com ambiente 0,4 e albedo 0,5, a parcela ambiente cai de 0,20 para 0,15. O cálculo pode ser feito antes e guardado em textura ou vértice, ou em tempo real no espaço de tela, em campos de distância ou com ray tracing.",
    "problemsSolved": [
      "Por que os objetos parecem flutuar e sem volume quando só há luz ambiente constante?",
      "Como escurecer frestas e quinas sem posicionar luzes à mão?",
      "Como dar noção de contato entre objetos sem simular iluminação global?"
    ],
    "whenToUse": [
      "Cenas com luz difusa ampla, como céu nublado, interiores ou iluminação por imagem",
      "Renderização com termo ambiente ou probes que não captam oclusão de detalhe pequeno",
      "Visualização de modelos, CAD ou escaneamentos em que a forma precisa ficar legível"
    ],
    "whenNotToUse": [
      "Quando o lightmap ou o path tracer já calcula a visibilidade da luz indireta, porque o escurecimento entra duas vezes",
      "Como substituto de sombras de luz direta, que dependem da direção da luz",
      "Em visual chapado e sem sombreamento, em que o gradiente destoa"
    ],
    "advantages": [
      "Melhora a leitura de forma e contato com um único escalar por ponto",
      "Independe das luzes, então pode ser pré-calculado para geometria estática",
      "Funciona com qualquer modelo de material que separe a parcela ambiente"
    ],
    "limitations": [
      "Não transporta cor nem energia: perde rebotes e pode escurecer demais cavidades claras",
      "O raio máximo está em unidades de cena: grande demais escurece salas fechadas inteiras, pequeno demais só marca as quinas",
      "Poucas amostras geram ruído ou faixas e pedem filtro, que pode borrar o detalhe",
      "AO pré-calculado não acompanha objetos que se movem"
    ],
    "applications": [
      "Jogos e motores em tempo real",
      "Bake de texturas para assets PBR",
      "Renderização offline e produção de filmes",
      "Visualização arquitetônica e de produto",
      "Inspeção de modelos CAD e malhas escaneadas"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Blender",
      "Unreal Engine"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL",
      "HLSL"
    ],
    "codeExample": "// AO no chão, perto de uma parede infinita no plano x = d. Normal = +z.\nfunction ambientOcclusion(d, maxDist, n = 64) {\n  let open = 0;\n  for (let i = 0; i < n; i++) {\n    for (let j = 0; j < n; j++) {\n      // Amostragem estratificada com peso de cosseno no hemisfério\n      const r = Math.sqrt((i + 0.5) / n);\n      const phi = (2 * Math.PI * (j + 0.5)) / n;\n      const dirX = r * Math.cos(phi);\n      // O raio bate na parede se avança em x e chega antes de maxDist\n      const hit = dirX > 0 && d / dirX <= maxDist;\n      if (!hit) open++;\n    }\n  }\n  return open / (n * n);\n}\n\nconst corner = ambientOcclusion(0, 1);\nconst near = ambientOcclusion(0.5, 1);\nconst far = ambientOcclusion(2, 1);\nconsole.assert(Math.abs(corner - 0.5) < 0.01, \"quina reta deve dar 0.5\");\nconsole.assert(near > corner && near < 1, \"afastar clareia\");\nconsole.assert(far === 1, \"fora do raio não oclui\");\nconsole.log({ corner, near, far });",
    "codeLanguage": "javascript",
    "visualDemoKey": "sdf-shadow",
    "aiBasicPrompt": "Adicione ambient occlusion (AO) ao meu renderizador. Entrada: cena, posições e normais. Saída: fator de 0 a 1 por pixel, aplicado só à luz ambiente, com controle de raio e intensidade. Critério: quinas escurecem, superfícies abertas ficam em 1.",
    "aiAdvancedPrompt": "Implemente AO (accessibility) para minha cena. Antes, informe se a geometria é estática ou dinâmica e escolha entre bake, espaço de tela ou ray tracing, justificando. Entradas: posição e normal no mesmo espaço de coordenadas, raio máximo em unidades de cena, número de amostras e intensidade. Use amostragem com peso de cosseno e viés na origem para evitar auto-oclusão. Saída: textura de AO em espaço linear e um modo de depuração que mostre só o AO. Aplique apenas à parcela ambiente e indireta difusa. Critério: plano aberto ≈ 1,0; ponto na base de uma parede alta ≈ 0,5; geometria além do raio não altera o valor.",
    "aiKeywords": [
      "AO",
      "accessibility",
      "ambient occlusion",
      "visibilidade no hemisfério",
      "raio de oclusão",
      "amostragem por cosseno",
      "bent normal"
    ],
    "aiCaveats": [
      "Não multiplique a cor final inteira por AO: luz direta, emissivo e reflexos especulares precisam de tratamento próprio",
      "A textura de AO é dado linear: não a leia como sRGB",
      "Confira a convenção: alguns códigos guardam oclusão (1 = fechado) em vez de acessibilidade (1 = aberto)",
      "Raio e viés dependem da escala da cena; valores em metros quebram em cenas modeladas em centímetros"
    ],
    "tags": [
      "iluminação",
      "sombras",
      "renderização",
      "geometria",
      "amostragem"
    ],
    "references": [
      {
        "title": "GPU Gems, Chapter 17: Ambient Occlusion",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-17-ambient-occlusion",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Ambient Occlusion Volumes",
        "url": "https://research.nvidia.com/sites/default/files/pubs/2010-06_Ambient-Occlusion-Volumes/McGuire10AOV.pdf",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "Ambient Occlusion Fields",
        "url": "https://users.aalto.fi/~laines9/publications/kontkanen2005i3d_paper.pdf",
        "kind": "paper",
        "sourceName": "Aalto University",
        "verified": true
      }
    ]
  },
  {
    "slug": "baked-ao",
    "name": "Baked Ambient Occlusion",
    "ptName": "Oclusão ambiente pré-calculada",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Calcula offline quanto da luz ambiente chega a cada ponto da malha e guarda o valor em textura ou nos vértices para leitura barata em tempo real.",
    "technicalExplanation": "A oclusão ambiente em um ponto p de normal n é a fração do hemisfério visível, ponderada pelo cosseno: AO(p) = (1/π) ∫ V(p,ω) (n·ω) dω. V vale 1 se o raio escapa e 0 se bate em geometria, em geral até uma distância máxima. O baking resolve essa integral antes da execução, com raios, e grava um número entre 0 e 1 por texel ou por vértice. Em execução o custo é uma leitura. O valor atenua a luz indireta, não a luz direta. A invariante é a geometria: o dado só vale enquanto o que oclui continua na mesma posição relativa. Ele não depende da câmera nem da direção das luzes.",
    "howItWorks": "1. Prepare um UV sem sobreposição, ou use atributos de vértice. 2. Para cada texel, recupere posição e normal na superfície. 3. Lance raios no hemisfério com densidade proporcional ao cosseno. 4. AO = raios livres / total. Com 64 raios e 16 bloqueados, AO = 48/64 = 0,75. 5. Dilate as bordas das ilhas UV para o filtro e os mipmaps não puxarem o fundo. 6. No shader, multiplique a luz indireta: com indireta 0,8, AO 0,75 e força 1, o resultado é 0,6.",
    "problemsSolved": [
      "Como escurecer frestas e cantos de um modelo sem pagar esse cálculo a cada quadro?",
      "Por que meu objeto parece chapado e flutuando quando só recebe luz ambiente?"
    ],
    "whenToUse": [
      "Geometria estática ou rígida, como cenários, props e peças de um mesmo objeto",
      "Hardware fraco, como mobile e web, sem orçamento para AO em tela",
      "Detalhe de um modelo high-poly transferido para a textura do low-poly"
    ],
    "whenNotToUse": [
      "Oclusão entre objetos que se movem um em relação ao outro",
      "Malhas com deformação forte, como articulações de personagens",
      "Cenas geradas ou editadas em execução, sem etapa offline"
    ],
    "advantages": [
      "Custo em execução de uma leitura de textura ou atributo",
      "Qualidade de ray tracing offline, sem ruído temporal nem artefatos de tela",
      "Inclui oclusores fora da tela e atrás da câmera"
    ],
    "limitations": [
      "Não reage a movimento: a mancha fica no lugar depois que o oclusor sai",
      "UVs sobrepostas ou espelhadas fazem pontos diferentes dividirem o mesmo valor",
      "Por vértice, a resolução é a da malha e detalhes menores que um triângulo somem",
      "Margem curta entre ilhas UV gera costuras escuras ou claras nos mipmaps"
    ],
    "applications": [
      "Materiais PBR de assets para jogos",
      "Visualização de produtos na web",
      "Cenários arquitetônicos estáticos",
      "Modelos estilizados e de terreno com AO por vértice"
    ],
    "technologies": [
      "glTF 2.0",
      "Blender Cycles"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "// AO no ponto (0,0,0), normal +Z, sob uma esfera em (0,0,d)\nfunction bakeAO(d, radius, n) {\n  let visible = 0;\n  for (let i = 0; i < n; i++) {\n    for (let j = 0; j < n; j++) {\n      // amostra estratificada com peso de cosseno no hemisfério\n      const u1 = (i + 0.5) / n;\n      const phi = (2 * Math.PI * (j + 0.5)) / n;\n      const s = Math.sqrt(u1);\n      const dir = [s * Math.cos(phi), s * Math.sin(phi), Math.sqrt(1 - u1)];\n      // interseção raio-esfera\n      const b = dir[2] * d;\n      const hit = b * b - (d * d - radius * radius) >= 0;\n      if (!hit) visible++;\n    }\n  }\n  return visible / (n * n);\n}\n\nconst ao = bakeAO(2, 1, 64);\nconst texel = Math.round(ao * 255);\n// valor analítico: 1 - (radius / d)^2 = 0.75\nconsole.assert(Math.abs(ao - 0.75) < 0.01, ao);\nconsole.log('AO', ao, 'texel', texel);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Gere o bake de AO desta malha estática em uma textura 1024x1024 usando o segundo UV sem sobreposição. Aplique o mapa só na luz indireta. Verifique que cantos internos ficam mais escuros que faces abertas.",
    "aiAdvancedPrompt": "Implemente um baker de AO. Entradas: malha com posições, normais e UV sem sobreposição, resolução, número de raios por texel, distância máxima e margem em texels. Use amostragem com peso de cosseno, BVH e um deslocamento da origem na normal para evitar autointerseção. Saída: textura linear em tons de cinza com margem dilatada. Critério: um plano isolado dá 1,0; um ponto a distância 2 do centro de uma esfera de raio 1, alinhado à normal, dá 0,75 com erro menor que 0,01.",
    "aiKeywords": [
      "AO map",
      "AO baking",
      "occlusionTexture",
      "lightmap UV",
      "vertex AO",
      "indirect lighting"
    ],
    "aiCaveats": [
      "O mapa de AO é dado linear: não carregue como sRGB",
      "No glTF a oclusão fica no canal R; em textura ORM não leia G ou B",
      "Não multiplique o AO na luz direta nem o grave no base color",
      "A distância máxima usa unidades da cena: mudar a escala do modelo muda o resultado"
    ],
    "tags": [
      "iluminação",
      "materiais",
      "pbr",
      "texturas",
      "performance",
      "geometria"
    ],
    "references": [
      {
        "title": "Render Baking (Blender Manual)",
        "url": "https://docs.blender.org/manual/en/4.5/render/cycles/baking.html",
        "kind": "docs",
        "sourceName": "Blender",
        "verified": true
      },
      {
        "title": "glTF 2.0 (Blender Manual)",
        "url": "https://docs.blender.org/manual/en/4.3/addons/import_export/scene_gltf2.html",
        "kind": "docs",
        "sourceName": "Blender",
        "verified": true
      },
      {
        "title": "Class OcclusionTextureInfo (glTFast)",
        "url": "https://docs.unity3d.com/Packages/com.unity.cloud.gltfast@5.2/api/GLTFast.Schema.OcclusionTextureInfo.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "specular-occlusion",
    "name": "Specular Occlusion",
    "ptName": "Oclusão especular",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Atenua o reflexo especular do ambiente onde a geometria próxima bloqueia a direção refletida, como frestas e cantos.",
    "technicalExplanation": "O reflexo por image-based lighting lê o ambiente na direção refletida sem saber se há geometria no caminho. Frestas acabam refletindo o céu. A oclusão especular estima um fator em [0,1] para esse termo indireto. O AO comum mede o hemisfério para luz difusa, enquanto o especular depende do olhar e da rugosidade. A aproximação empírica de Lagarde é so = clamp((NoV + ao)^(2^(-16·r - 1)) - 1 + ao, 0, 1), onde NoV é o cosseno entre normal e vista e r é a rugosidade (alpha no Filament, perceptual no Three.js). Com r alta o resultado tende a ao. Com r baixa a oclusão pesa menos de frente e mais em ângulo rasante. Métodos como GTSO usam a bent normal para considerar a direção do espaço aberto.",
    "howItWorks": "1) Leia o AO (mapa assado ou de tela), a rugosidade r e NoV. 2) Calcule o expoente e = 2^(-16·r - 1). 3) Calcule so = clamp((NoV + ao)^e - 1 + ao, 0, 1). 4) Multiplique por so apenas o especular indireto. Exemplo com ao = 0,5: para r = 1 o expoente é quase 0 e so ≈ 0,50. Para r = 0 o expoente é 0,5: de frente (NoV = 1), so = √1,5 - 0,5 ≈ 0,72; rasante (NoV = 0,1), so = √0,6 - 0,5 ≈ 0,27. Com ao = 1 o fator é 1. A luz direta continua por conta dos mapas de sombra.",
    "problemsSolved": [
      "Por que as frestas do meu modelo brilham como se vissem o céu?",
      "Como evitar que o environment map vaze reflexo para dentro de cavidades?"
    ],
    "whenToUse": [
      "Materiais PBR com IBL ou reflection probes e AO disponível",
      "Modelos com sulcos, juntas e cavidades de baixa rugosidade",
      "Quando o orçamento não permite traçar raios na direção refletida"
    ],
    "whenNotToUse": [
      "Quando o reflexo já vem de ray tracing com visibilidade correta",
      "Para sombrear luz direta, que pede mapas de sombra",
      "Cenas só com superfícies convexas e sem AO"
    ],
    "advantages": [
      "Custa poucas operações por pixel",
      "Reaproveita o AO que o pipeline já calcula",
      "Reduz vazamento de luz em cavidades"
    ],
    "limitations": [
      "A fórmula de Lagarde é empírica e não tem base física",
      "O AO escalar não diz qual lado está bloqueado, então pode escurecer um reflexo que sai pela abertura",
      "Erros do AO de tela, como halos e ruído, aparecem ampliados em superfícies lisas"
    ],
    "applications": [
      "Armas, veículos e máquinas com painéis e parafusos",
      "Personagens: boca, narinas e dobras de roupa",
      "Interiores iluminados por reflection probes",
      "Visualizadores de produto na web"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++ / Android / WebGL",
        "url": "https://github.com/google/filament"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Oclusão especular empírica de Lagarde\nconst clamp01 = (x) => Math.min(Math.max(x, 0), 1);\n\nfunction specularOcclusion(NoV, ao, roughness) {\n  const exponent = 2 ** (-16 * roughness - 1);\n  return clamp01((NoV + ao) ** exponent - 1 + ao);\n}\n\nconst ao = 0.5;\nconst rugoso = specularOcclusion(1, ao, 1);\nconst lisoFrente = specularOcclusion(1, ao, 0);\nconst lisoRasante = specularOcclusion(0.1, ao, 0);\n\nconsole.assert(Math.abs(rugoso - ao) < 0.001, 'rugoso deve ficar perto do AO');\nconsole.assert(Math.abs(lisoFrente - (Math.sqrt(1.5) - 0.5)) < 1e-9, 'valor de frente');\nconsole.assert(lisoRasante < lisoFrente, 'rasante oclui mais');\nconsole.assert(specularOcclusion(0.3, 1, 0.4) === 1, 'sem AO não há oclusão');\n\nconsole.log(rugoso.toFixed(3), lisoFrente.toFixed(3), lisoRasante.toFixed(3));\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione oclusão especular ao meu shader PBR. Entradas: AO, rugosidade e NoV. Aplique o fator de Lagarde só no especular do ambiente. Critério: com AO = 1 a imagem não muda.",
    "aiAdvancedPrompt": "Implemente oclusão especular no fragment shader PBR. Entradas: ao em [0,1], roughness perceptual em [0,1] (convenção do Three.js), N e V normalizados no mesmo espaço. Calcule NoV = max(dot(N,V), 0) e so = clamp(pow(NoV + ao, exp2(-16*roughness - 1)) - 1 + ao, 0, 1). Multiplique so no especular indireto (IBL e probes), sem tocar na luz direta nem no difuso. Exponha um modo de depuração que mostre so. Critérios: so = 1 quando ao = 1; com roughness = 1, so difere de ao por menos de 0,001.",
    "aiKeywords": [
      "specular occlusion",
      "reflection occlusion",
      "ambient occlusion",
      "image-based lighting",
      "bent normal",
      "GTSO",
      "roughness",
      "light leaking"
    ],
    "aiCaveats": [
      "Confirme se a rugosidade usada é a perceptual ou o alpha (perceptual ao quadrado); trocar muda o resultado",
      "N e V precisam estar no mesmo espaço de coordenadas e normalizados",
      "O mapa de AO é dado linear; decodificar como sRGB escurece demais",
      "Não aplique o fator na luz direta, que já tem sombra própria"
    ],
    "tags": [
      "pbr",
      "iluminação",
      "reflexos",
      "shaders",
      "sombras",
      "materiais"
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
        "title": "Practical Realtime Strategies for Accurate Indirect Occlusion",
        "url": "https://research.activision.com/publications/archives/atvi-tr-16-01practical-realtime-strategies-for-accurate-indirect-occlusion",
        "kind": "paper",
        "sourceName": "Activision Research",
        "verified": true
      }
    ]
  },
  {
    "slug": "ssao",
    "name": "Screen-Space Ambient Occlusion",
    "ptName": "Oclusão de Ambiente em Espaço de Tela",
    "acronym": "SSAO",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Estima, a partir do depth buffer, quanto a geometria vizinha bloqueia a luz ambiente em cada pixel e escurece cantos, frestas e pontos de contato.",
    "technicalExplanation": "O depth buffer funciona como um mapa parcial da cena. Para cada pixel, reconstrói-se a posição P em view space e testam-se N pontos s_i ao redor dela. Cada ponto é projetado na tela: se a superfície gravada ali está na frente dele, conta como oclusor. AO = 1 - soma(oculto_i × peso_i) / N. A versão da Crytek (2007) amostrava uma esfera, e metade dos pontos caía dentro de paredes planas, que ficavam cinzentas. A versão com hemisfério orientado pela normal evita isso. O custo cresce com pixels × N e quase não depende do número de triângulos. O resultado é uma heurística: só enxerga o que está na tela e só a camada mais próxima. O fator deve atenuar a luz indireta, não a direta.",
    "howItWorks": "1. Renderize profundidade e normais. 2. Gere um kernel de pontos no hemisfério, mais densos perto da origem. 3. Reconstrua P e gire o kernel em torno da normal com um ruído 4×4. 4. Para cada amostra s = P + raio × k_i, projete s e leia a profundidade da cena. 5. Se a cena está na frente de s além do bias, some um peso de range check: smoothstep(0, 1, raio / |P.z - z_cena|). 6. AO = 1 - soma / N. 7. Borre para remover o ruído. Exemplo: com N = 16 e 6 amostras ocultas de peso 1, AO = 1 - 6/16 = 0,625.",
    "problemsSolved": [
      "Como escurecer cantos e frestas sem assar lightmaps?",
      "Por que os objetos parecem flutuar sobre o chão sob luz ambiente?",
      "Como obter sombra de contato suave em cena dinâmica?"
    ],
    "whenToUse": [
      "Cenas com geometria móvel ou procedural, onde AO assado não serve",
      "Pipelines que já têm depth buffer e normais disponíveis",
      "Quando há poucos milissegundos para oclusão e uma aproximação basta"
    ],
    "whenNotToUse": [
      "Cena estática com lightmaps que já incluem oclusão",
      "Quando é preciso oclusão fiel de objetos fora da tela ou escondidos",
      "GPU móvel sem folga de fill rate"
    ],
    "advantages": [
      "Funciona com cena dinâmica sem pré-processamento",
      "Custo ligado à resolução e ao número de amostras",
      "Entra como passe de pós-processamento"
    ],
    "limitations": [
      "Oclusores fora da tela ou atrás de outra superfície são ignorados, e a sombra muda com a câmera",
      "Poucas amostras geram ruído e banding; o blur sem critério de profundidade vaza pelas bordas",
      "Sem range check surgem halos escuros ao redor de objetos em primeiro plano",
      "Raio e bias estão em unidades da cena e precisam de ajuste quando a escala muda"
    ],
    "applications": [
      "Jogos com renderização deferred",
      "Visualizadores de arquitetura e CAD",
      "Configuradores de produto na web",
      "Prévia de iluminação em editores 3D"
    ],
    "technologies": [
      "WebGL2",
      "WebGPU",
      "OpenGL"
    ],
    "libraries": [
      {
        "name": "SSAONode (three.js, WebGPURenderer)",
        "ecosystem": "three.js",
        "url": "https://threejs.org/docs/pages/SSAONode.html"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// View space: camera at the origin looking down -Z. Surface normal is +Z.\nconst N = 32, radius = 0.5, bias = 0.025;\nconst kernel = Array.from({ length: N }, (_, i) => {\n  const z = (i + 0.5) / N, r = Math.sqrt(1 - z * z), phi = i * 2.39996;\n  const k = 0.1 + 0.9 * (i / N) ** 2; // denser near the origin\n  return [r * Math.cos(phi) * k, r * Math.sin(phi) * k, z * k];\n});\nconst smooth = t => { t = Math.min(Math.max(t, 0), 1); return t * t * (3 - 2 * t); };\nfunction ssao(p, sceneZ) {\n  let occlusion = 0;\n  for (const [x, y, z] of kernel) {\n    const s = [p[0] + x * radius, p[1] + y * radius, p[2] + z * radius];\n    const d = sceneZ(s[0] / -s[2], s[1] / -s[2]); // depth buffer lookup\n    if (d >= s[2] + bias) occlusion += smooth(radius / Math.abs(p[2] - d));\n  }\n  return 1 - occlusion / N;\n}\nconst p = [0, 0, -5];\nconst flat = ssao(p, () => -5);\nconst corner = ssao(p, u => (u > 0.01 ? -4.7 : -5));\nconst farObject = ssao(p, u => (u > 0.01 ? -1 : -5));\nconsole.assert(flat === 1 && corner < 0.9 && farObject > corner);\nconsole.log(flat, corner.toFixed(3), farObject.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente SSAO como passe de pós-processamento. Entradas: depth buffer, normais em view space e matriz de projeção. Saída: textura de AO em [0,1]. Use kernel hemisférico, raio, bias e blur. Critério: um plano isolado deve resultar em AO ≈ 1.",
    "aiAdvancedPrompt": "Implemente SSAO com hemisphere kernel. Entradas: profundidade, normais em view space, projeção e sua inversa. Parâmetros expostos: número de amostras (comece com 16), raio em unidades da cena, bias, intensidade. Reconstrua a posição a partir da profundidade, gire o kernel por pixel com ruído 4×4, aplique range check e um blur que respeite bordas de profundidade. Aplique o AO só à luz indireta. Saídas: textura de AO e modo de depuração que a exibe sozinha. Critérios: plano isolado dá AO ≈ 1, a base de uma caixa sobre o chão escurece e um objeto distante à frente não cria halo.",
    "aiKeywords": [
      "SSAO",
      "hemisphere kernel",
      "depth buffer",
      "range check",
      "view space",
      "ambient occlusion",
      "bilateral blur"
    ],
    "aiCaveats": [
      "Profundidade do buffer é não linear: converta para view space antes de comparar",
      "Misturar normais de world space com posições de view space gera oclusão que gira com a câmera",
      "Recrie os render targets no resize e libere os antigos para não vazar memória de GPU",
      "Multiplicar o AO na cor final escurece também a luz direta"
    ],
    "tags": [
      "renderização",
      "iluminação",
      "sombras",
      "pós-processamento",
      "shaders",
      "performance"
    ],
    "references": [
      {
        "title": "LearnOpenGL: SSAO",
        "url": "https://learnopengl.com/Advanced-Lighting/SSAO",
        "kind": "article",
        "sourceName": "LearnOpenGL",
        "verified": true
      },
      {
        "title": "Finding Next Gen: CryEngine 2 (course notes)",
        "url": "https://www.advances.realtimerendering.com/s2007/Mittring-Finding_NextGen_CryEngine2(Siggraph07%20Course%20Notes).pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2007, Crytek",
        "verified": true
      }
    ]
  },
  {
    "slug": "hbao",
    "name": "Horizon-Based Ambient Occlusion",
    "ptName": "Oclusão Ambiente Baseada em Horizonte",
    "acronym": "HBAO",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "algoritmo",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Oclusão ambiente em espaço de tela que marcha pelo depth buffer em várias direções e usa o ângulo do horizonte para estimar quanto cada ponto está encoberto.",
    "technicalExplanation": "O depth buffer é tratado como um campo de alturas visto pela câmera. Para cada pixel P e cada direção θ na tela, procura-se o horizonte: a maior elevação h(θ) entre P e as amostras dentro de um raio R. A elevação é medida contra o plano XY do espaço de visão, e t(θ) é a elevação do plano tangente, obtido da normal. A oclusão da direção é sin h(θ) - sin t(θ), e o valor final é a média das direções. Uma atenuação W(r) = 1 - r², com r = distância/R, evita saltos quando um oclusor entra no raio. Um bias angular eleva t e descarta a oclusão falsa de malhas pouco tesseladas. O custo é proporcional a pixels × direções × passos. Só existe o que está na tela e na primeira camada de profundidade.",
    "howItWorks": "1. Reconstrói P no espaço de visão a partir da profundidade e da projeção. 2. Projeta o raio R na tela. 3. Gira as direções por um ângulo aleatório por pixel e sorteia o deslocamento das amostras. 4. Em cada direção, parte do ângulo tangente mais o bias e marcha. Quando uma amostra sobe o horizonte, soma W(r) vezes o ganho de oclusão. Exemplo com t = 0, R = 1: uma amostra em d = 0,4 e altura 0,4 dá h = 45°, sin h = 0,707, r² = 0,32, contribuição 0,68 × 0,707 ≈ 0,481. Com outras 3 direções planas, AO ≈ 0,120 e visibilidade ≈ 0,880. 5. Aplica um blur bilateral que respeita bordas de profundidade.",
    "problemsSolved": [
      "Como escurecer cantos e frestas em uma cena dinâmica sem assar lightmaps?",
      "Como obter uma oclusão de tela que distinga uma parede próxima de uma superfície plana?",
      "Como dar noção de contato entre objetos usando só a profundidade do frame?"
    ],
    "whenToUse": [
      "Cenas dinâmicas em que o AO assado não acompanha objetos que se movem",
      "Pipelines que já têm depth buffer linearizável e orçamento para um passe de tela e um blur",
      "Quando o SSAO por amostras em hemisfério mostra ruído ou excesso de escurecimento"
    ],
    "whenNotToUse": [
      "Quando oclusores fora da tela ou atrás de outros objetos precisam contar",
      "Em GPUs móveis sem folga de fill rate e leitura de textura",
      "Quando o AO precisa se aproximar de uma referência ray traced; avalie GTAO ou AO por ray tracing"
    ],
    "advantages": [
      "Usa a geometria da profundidade de forma direcional, com integral definida pelos ângulos de horizonte",
      "Funciona com cenas dinâmicas sem pré-processamento",
      "Qualidade ajustável por direções, passos, raio e resolução"
    ],
    "limitations": [
      "Halos e oclusão ausente: o depth buffer guarda uma camada e nada fora do frustum",
      "Raio grande com número fixo de amostras pula oclusores finos e gera ruído",
      "Normais interpoladas e baixa tesselação criam oclusão falsa; o bias que corrige também apaga detalhe raso",
      "Meia resolução reduz o custo, mas pode cintilar e vazar nas bordas sem upsample guiado por profundidade"
    ],
    "applications": [
      "Jogos 3D com renderização deferred ou com pré-passe de profundidade",
      "Visualizadores de CAD e modelos para revelar forma e encaixes",
      "Visualização arquitetônica em tempo real",
      "Nuvens de pontos e malhas densas sem iluminação assada"
    ],
    "technologies": [
      "Direct3D 11",
      "OpenGL",
      "WebGL 2",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "NVIDIA HBAO+",
        "ecosystem": "DirectX 11 / OpenGL",
        "url": "https://archive.docs.nvidia.com/gameworks/content/gameworkslibrary/visualfx/hbao/product.html"
      },
      {
        "name": "nvpro-samples gl_ssao",
        "ecosystem": "OpenGL",
        "url": "https://github.com/nvpro-samples/gl_ssao"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// Altura z cresce em direção à câmera. Ponto P na origem, raio R.\nfunction directionAO(samples, tangent, R, bias) {\n  const t = tangent + bias;\n  let horizon = t, ao = 0, prev = 0;\n  for (const { d, z } of samples) {\n    const r = Math.hypot(d, z) / R;\n    const h = Math.atan2(z, d);\n    if (r >= 1 || h <= horizon) continue;\n    horizon = h;\n    const current = Math.sin(h) - Math.sin(t);\n    ao += (1 - r * r) * (current - prev);\n    prev = current;\n  }\n  return ao;\n}\n\nconst wall = [{ d: 0.2, z: 0 }, { d: 0.4, z: 0.4 }, { d: 0.6, z: 0.3 }];\nconst flat = [{ d: 0.2, z: 0 }, { d: 0.4, z: 0 }];\nconst dirs = [wall, flat, flat, flat];\nconst occlusion = dirs.reduce((s, x) => s + directionAO(x, 0, 1, 0), 0) / dirs.length;\nconsole.assert(Math.abs(directionAO(wall, 0, 1, 0) - 0.4808) < 1e-3, 'parede');\nconsole.assert(Math.abs(occlusion - 0.1202) < 1e-3, 'média');\nconsole.log('visibilidade', (1 - occlusion).toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente HBAO como passe de tela. Entradas: depth, normais em espaço de visão e matriz de projeção. Saída: textura de visibilidade 0 a 1. Exponha raio, direções, passos e bias. Critério: um plano sem oclusores retorna 1 e um canto interno retorna menos que 1.",
    "aiAdvancedPrompt": "Implemente HBAO no pipeline atual. Entradas: depth, normais de face em espaço de visão, projeção. Reconstrua posições em espaço de visão, projete o raio R (em unidades da cena) para pixels, gire 8 direções com ruído por pixel e marche 4 a 8 passos com jitter. Acumule (1 - r²) × ganho de sin h - sin t, com bias angular configurável. Aplique blur bilateral separável por profundidade e use o resultado só na luz indireta. Saída: visibilidade 0 a 1 e modo de debug. Critérios: plano inclinado fica em 1, sem escurecer; o efeito mantém o mesmo tamanho em unidades da cena quando a câmera se afasta; medir tempo de GPU em 1080p.",
    "aiKeywords": [
      "HBAO",
      "HBAO+",
      "horizon angle",
      "horizon-based occlusion",
      "screen-space ambient occlusion",
      "depth buffer",
      "bilateral blur"
    ],
    "aiCaveats": [
      "Confira o sinal de z do espaço de visão; em OpenGL a câmera olha para -Z e o horizonte sai invertido se isso for ignorado",
      "Profundidade não linear precisa ser convertida antes de medir ângulos e distâncias",
      "O raio está em unidades da cena; sem escala correta o efeito some ou cobre tudo",
      "HBAO+ é a variante da NVIDIA com amostragem intercalada e estimador diferente; não chame uma implementação própria de HBAO+"
    ],
    "tags": [
      "iluminação",
      "sombras",
      "pós-processamento",
      "renderização",
      "gpu",
      "shaders"
    ],
    "references": [
      {
        "title": "Image-Space Horizon-Based Ambient Occlusion (slides, SIGGRAPH 2008)",
        "url": "https://developer.download.nvidia.cn/presentations/2008/SIGGRAPH/HBAO_SIG08b.pdf",
        "kind": "paper",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "NVIDIA HBAO+ documentation",
        "url": "https://archive.docs.nvidia.com/gameworks/content/gameworkslibrary/visualfx/hbao/product.html",
        "kind": "docs",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Image-space horizon-based ambient occlusion (SIGGRAPH History Archives)",
        "url": "https://history.siggraph.org/learning/image-space-horizon-based-ambient-occlusion-by-bavoil-sainz-and-dimitrov/",
        "kind": "article",
        "sourceName": "ACM SIGGRAPH",
        "verified": true
      }
    ]
  },
  {
    "slug": "gtao",
    "name": "Ground Truth Ambient Occlusion",
    "ptName": "Oclusão de ambiente com referência em ground truth",
    "acronym": "GTAO",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "algoritmo",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Oclusão de ambiente em screen space que acha ângulos de horizonte no depth buffer e resolve a integral com peso de cosseno de forma analítica.",
    "technicalExplanation": "O depth buffer é tratado como um campo de alturas visto pela câmera. A integral de visibilidade, ponderada pelo cosseno, é dividida em fatias que giram em torno do vetor de vista. Em cada fatia bastam dois ângulos de horizonte h1 e h2, com sinal, e o ângulo γ da normal projetada no plano da fatia. O arco interno tem solução fechada: a(h) = (cos γ + 2h sin γ - cos(2h - γ))/4. A visibilidade é a média, entre as fatias, de |n projetada| × (a(h1) + a(h2)). Com altura correta e amostras suficientes, o resultado converge para o AO por ray tracing do mesmo campo de alturas. O que a câmera não vê fica de fora. Um polinômio cúbico em AO e albedo recupera parte da luz de múltiplos rebotes que o AO simples apaga.",
    "howItWorks": "1. Reconstrua a posição em view space a partir da profundidade. 2. Para cada fatia, projete a normal no plano e meça γ. 3. Caminhe pelos dois lados na tela e guarde o maior ângulo de elevação de cada um. 4. Limite h1 e h2 ao hemisfério da normal e aplique a fórmula do arco. 5. Faça a média das fatias, depois filtre no espaço e acumule no tempo. Exemplo: com γ = 0 e horizontes a 60° do vetor de vista, cada arco vale (1 - cos 120°)/4 = 0,375 e a visibilidade é 0,75. Com albedo 0,5 e AO 0,5, o ajuste de rebotes devolve cerca de 0,68.",
    "problemsSolved": [
      "Como escurecer cantos e frestas em tempo real sem o excesso do SSAO e perto do resultado de ray tracing?",
      "Como evitar que o AO deixe cantos de superfícies claras escuros demais?"
    ],
    "whenToUse": [
      "Há depth buffer e normais, e o AO precisa valer para objetos dinâmicos.",
      "O orçamento permite um passe de compute ou fragment com filtro espacial e temporal."
    ],
    "whenNotToUse": [
      "A cena é estática e o AO assado em lightmap ou textura já basta.",
      "A oclusão vem de objetos fora da tela ou muito distantes."
    ],
    "advantages": [
      "A integral interna é analítica, então o custo está nas leituras de profundidade.",
      "Segue o ray tracing com mais fidelidade que estimativas empíricas de SSAO.",
      "O ajuste de rebotes custa poucas operações e usa o albedo do pixel."
    ],
    "limitations": [
      "Só enxerga a camada visível de profundidade: oclusores fora da tela ou escondidos somem e aparecem quando a câmera se move.",
      "O depth buffer não informa espessura: folhas e postes ocluem demais ou geram halos, e a heurística de espessura só atenua isso.",
      "Poucas fatias geram ruído, e a acumulação temporal deixa rastros em objetos em movimento se a rejeição de histórico falhar.",
      "O ajuste de rebotes supõe que os vizinhos têm o mesmo albedo do pixel."
    ],
    "applications": [
      "AO dinâmico em jogos 3D.",
      "Oclusão especular (GTSO) para reflexos de probes.",
      "Bent normals para consultar a luz ambiente na direção menos ocluída.",
      "Visualizadores de produto e de arquitetura em tempo real."
    ],
    "technologies": [
      "compute shader",
      "depth buffer",
      "HLSL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "XeGTAO",
        "ecosystem": "DirectX 12 / HLSL (repositório arquivado)",
        "url": "https://github.com/GameTechDev/XeGTAO"
      },
      {
        "name": "GTAONode",
        "ecosystem": "three.js",
        "url": "https://threejs.org/docs/pages/GTAONode.html"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Ângulos em radianos, medidos a partir do vetor de vista; h1 <= 0 <= h2\nfunction arc(h, gamma) {\n  return (Math.cos(gamma) + 2 * h * Math.sin(gamma) - Math.cos(2 * h - gamma)) / 4;\n}\nfunction sliceVisibility(h1, h2, gamma, projLen = 1) {\n  h1 = gamma + Math.max(h1 - gamma, -Math.PI / 2);\n  h2 = gamma + Math.min(h2 - gamma, Math.PI / 2);\n  return projLen * (arc(h1, gamma) + arc(h2, gamma));\n}\nfunction multiBounce(ao, albedo) {\n  const a = 2.0404 * albedo - 0.3324;\n  const b = 4.7951 * albedo - 0.6417;\n  const c = 2.7552 * albedo + 0.6903;\n  return Math.max(ao, ((a * ao - b) * ao + c) * ao);\n}\nconst h = Math.PI / 3;\nconst ao = sliceVisibility(-h, h, 0);\nconsole.assert(Math.abs(ao - 0.75) < 1e-9, \"arco analítico\");\n// Normal inclinada: confere a fórmula contra a soma numérica de cos(t - γ)|sen t|\nlet ref = 0;\nfor (let i = 0, n = 20000; i < n; i++) {\n  const t = -0.8 + (1.8 * (i + 0.5)) / n;\n  ref += (Math.cos(t - 0.4) * Math.abs(Math.sin(t)) * 1.8) / n;\n}\nconsole.assert(Math.abs(sliceVisibility(-0.8, 1, 0.4) - ref) < 1e-6, \"arco com γ ≠ 0\");\nconst lit = multiBounce(0.5, 0.5);\nconsole.assert(Math.abs(lit - 0.681) < 1e-3, \"múltiplos rebotes\");\nconsole.log(ao.toFixed(3), lit.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um passe GTAO que receba depth linear e normais em view space e devolva visibilidade em [0,1]. Use 2 fatias e 2 amostras por lado. Critério: um plano sem oclusores deve dar média próxima de 1.",
    "aiAdvancedPrompt": "Implemente GTAO em compute. Entradas: depth, normais em view space, matriz de projeção, raio em unidades de mundo, número de fatias e de passos. Gere mips de profundidade, ache h1 e h2 por fatia, limite ao hemisfério da normal projetada, use o arco analítico ponderado por cosseno, aplique atenuação no fim do raio e filtro espacial que respeite profundidade, com rotação por frame e reprojeção temporal. Saída: visibilidade em [0,1] e, opcional, o ajuste cúbico de rebotes com albedo. Critério: plano aberto ≈ 1 e comparação lado a lado com AO por ray tracing da mesma cena.",
    "aiKeywords": [
      "GTAO",
      "XeGTAO",
      "multi-bounce AO",
      "horizon angles",
      "screen-space ambient occlusion",
      "cosine-weighted visibility"
    ],
    "aiCaveats": [
      "Confira o sinal de z e das normais em view space: misturar convenções inverte o horizonte ou escurece planos abertos.",
      "O raio é em unidades de mundo; converta para pixels pela profundidade e limite o máximo para não estourar o cache.",
      "Aplique o AO na luz indireta. Multiplicar também a luz direta escurece duas vezes as áreas com sombra.",
      "Profundidade em 16 bits perde precisão a longa distância e pode gerar auto-oclusão em planos."
    ],
    "tags": [
      "renderização",
      "iluminação",
      "shaders",
      "gpu",
      "performance"
    ],
    "references": [
      {
        "title": "Practical Real-Time Strategies for Accurate Indirect Occlusion",
        "url": "https://research.activision.com/publications/archives/practical-real-time-strategies-for-accurate-indirect-occlusion",
        "kind": "paper",
        "sourceName": "Activision Research",
        "verified": true
      },
      {
        "title": "Practical Realtime Strategies for Accurate Indirect Occlusion (PDF)",
        "url": "https://www.iryoku.com/downloads/Practical-Realtime-Strategies-for-Accurate-Indirect-Occlusion.pdf",
        "kind": "paper",
        "sourceName": "Jorge Jimenez",
        "verified": true
      },
      {
        "title": "XeGTAO",
        "url": "https://github.com/GameTechDev/XeGTAO",
        "kind": "repo",
        "sourceName": "GameTechDev",
        "verified": true
      }
    ]
  },
  {
    "slug": "ray-traced-ambient-occlusion",
    "name": "Ray-Traced Ambient Occlusion",
    "ptName": "Oclusão Ambiente por Ray Tracing",
    "acronym": "RTAO",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Calcula a oclusão ambiente lançando raios no hemisfério de cada ponto contra a geometria 3D. Alcança o que está fora da tela, mas o resultado cru tem ruído.",
    "technicalExplanation": "A oclusão ambiente é a fração do hemisfério, ponderada pelo cosseno, que fica livre em volta de um ponto: A = (1/π) ∫ V(ω) cos θ dω, onde V vale 0 se o raio acerta algo até a distância máxima e 1 caso contrário. A integral é estimada por Monte Carlo. Se as direções são sorteadas com densidade cos θ / π, o cosseno e o π se cancelam e a estimativa vira a média de V. O erro cai com 1/√N: reduzir o ruído à metade exige 4 vezes mais raios. Em tempo real usam-se poucos raios por pixel, seguidos de filtragem espacial e temporal. O custo cresce com pixels × raios e com a travessia da estrutura de aceleração.",
    "howItWorks": "1. Para cada pixel, obtenha posição e normal da superfície. 2. Afaste a origem um pouco ao longo da normal para o raio não acertar a própria superfície. 3. Sorteie direções no hemisfério com peso cosseno. 4. Lance cada raio até a distância máxima; qualquer acerto basta, sem buscar o mais próximo. 5. Divida os raios livres pelo total: com 8 raios e 2 acertos, o resultado é 6/8 = 0,75. 6. Filtre o ruído usando vizinhos com profundidade e normal parecidas e o histórico de quadros anteriores. 7. Aplique o fator à luz indireta.",
    "problemsSolved": [
      "Como escurecer cantos e frestas sem que a sombra suma quando o oclusor sai da tela?",
      "Como gerar oclusão ambiente correta para objetos que se movem, sem pré-calcular texturas?"
    ],
    "whenToUse": [
      "Renderizador com ray tracing por hardware e estrutura de aceleração já montada para outros efeitos",
      "Cenas dinâmicas em que artefatos de espaço de tela são visíveis",
      "Referência para comparar SSAO, HBAO ou GTAO"
    ],
    "whenNotToUse": [
      "Alvo sem ray tracing em GPU ou com orçamento de quadro apertado",
      "Cena estática em que AO pré-calculada em textura atende",
      "Quando a iluminação global por path tracing já calcula a oclusão da luz indireta"
    ],
    "advantages": [
      "Considera geometria fora da tela e atrás de outros objetos",
      "Funciona com cenas dinâmicas sem pré-cálculo",
      "Converge para a integral de referência quando há mais amostras"
    ],
    "limitations": [
      "Poucos raios por pixel geram ruído de Monte Carlo; o filtro pode borrar contatos finos ou deixar rastros em objetos móveis",
      "Só enxerga o que está na estrutura de aceleração: deformações não atualizadas ou recortes por alfa ignorados dão oclusão errada",
      "Origem mal afastada causa auto-interseção; afastamento grande demais apaga o contato",
      "A distância máxima é medida em unidades do mundo e precisa ser ajustada à escala da cena"
    ],
    "applications": [
      "Jogos com ray tracing em PC e consoles",
      "Visualização de arquitetura",
      "Pré-visualização de modelos em ferramentas 3D",
      "Geração de mapas de AO em bake"
    ],
    "aiBasicPrompt": "Implemente RTAO: entradas são posição, normal e a cena com estrutura de aceleração; saída é visibilidade de 0 a 1 por pixel. Use raios com peso cosseno e distância máxima configurável. Verifique que um plano aberto resulta em 1.",
    "aiAdvancedPrompt": "Implemente um passe de RTAO em GPU. Entradas: G-buffer de profundidade, normal e vetores de movimento, além da estrutura de aceleração. Saída: textura de visibilidade em [0,1]. Parâmetros: raios por pixel, distância máxima em unidades do mundo e afastamento da origem pela normal. Use amostragem cosseno com sequência que varia por pixel e quadro, encerre no primeiro acerto e aplique filtro temporal com rejeição de histórico mais filtro espacial guiado por profundidade e normal. Critérios: plano aberto dá 1; teto a h=0,5 com distância máxima 1 converge para 0,25; o erro cru cai com 1/√N.",
    "aiCaveats": [
      "Posição, normal e raios precisam estar no mesmo espaço de coordenadas; converta o G-buffer para o espaço da cena antes de traçar",
      "Repetir a mesma semente a cada quadro impede a acumulação temporal de reduzir o ruído",
      "Multiplicar a AO na luz direta escurece áreas iluminadas; aplique na luz indireta",
      "Atualize a estrutura de aceleração quando a geometria se mover ou deformar"
    ],
    "technologies": [
      "DirectX Raytracing",
      "Vulkan Ray Tracing"
    ],
    "libraries": [
      {
        "name": "NVIDIA Real-Time Denoisers (NRD)",
        "ecosystem": "C++",
        "url": "https://github.com/NVIDIA-RTX/NRD"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Cena: teto plano na altura h acima do ponto; normal = +z\nfunction cosineDir(u1, u2) {\n  const r = Math.sqrt(u1), phi = 2 * Math.PI * u2;\n  return [r * Math.cos(phi), r * Math.sin(phi), Math.sqrt(1 - u1)];\n}\nconst hitsCeiling = (dir, h, maxDist) => h / dir[2] <= maxDist;\n\nfunction ambientVisibility(h, maxDist, n) {\n  let visible = 0;\n  for (let i = 0; i < n; i++) {\n    const u1 = (i + 0.5) / n;\n    const u2 = (i * 0.618034) % 1;\n    if (!hitsCeiling(cosineDir(u1, u2), h, maxDist)) visible++;\n  }\n  return visible / n;\n}\n\nconst ao = ambientVisibility(0.5, 1.0, 1000);\n// Valor analítico com peso cosseno: (h / maxDist)^2 = 0.25\nconsole.assert(Math.abs(ao - 0.25) < 0.002, \"esperado 0.25\");\nconsole.assert(ambientVisibility(2, 1, 100) === 1, \"fora do raio não oclui\");\nconsole.log(\"visibilidade:\", ao);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "RTAO",
      "ray traced ambient occlusion",
      "cosine-weighted sampling",
      "Monte Carlo",
      "denoising",
      "acceleration structure",
      "any-hit"
    ],
    "tags": [
      "ray-tracing",
      "iluminação",
      "sombras",
      "renderização",
      "gpu",
      "amostragem"
    ],
    "references": [
      {
        "title": "Two Methods for Fast Ray-Cast Ambient Occlusion",
        "url": "https://users.aalto.fi/~laines9/publications/laine2010egsr_paper.pdf",
        "kind": "paper",
        "sourceName": "Laine e Karras, EGSR 2010",
        "verified": true
      },
      {
        "title": "Ray-Traced Ambient Occlusion (HDRP)",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Ray-Traced-Ambient-Occlusion.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "distance-field-ao",
    "name": "Distance Field Ambient Occlusion",
    "ptName": "Oclusão ambiente por campo de distância",
    "acronym": "DFAO",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Calcula a oclusão do céu traçando poucos cones contra campos de distância com sinal da cena. Alcança metros e enxerga oclusores que estão fora da tela.",
    "technicalExplanation": "Um campo de distância com sinal (SDF) informa, em qualquer ponto, a distância até a superfície mais próxima. Ao marchar por um eixo, o raio do cone na distância t é t·tan(θ). A visibilidade do cone é o mínimo, ao longo do caminho, de clamp(d / (t·tan θ), 0, 1), onde d é o valor do SDF. É uma aproximação barata, sem pré-filtragem. Alguns cones cobrem o hemisfério da normal. A média deles dá a oclusão, e a soma das direções pesada pela visibilidade dá a bent normal. O custo cresce com pixels, cones, passos e objetos sobrepostos. Por isso a implementação da Unreal calcula em resolução reduzida, filtra no tempo e usa um SDF global para os trechos distantes.",
    "howItWorks": "1. Cada malha rígida ganha um SDF gerado offline. 2. Para cada pixel em baixa resolução, orientam-se cones pela normal (9 na apresentação de Wright). 3. Cada cone avança pelo eixo com passo igual à distância lida no SDF, até a distância máxima. 4. Guarda-se a menor razão d / raio do cone. Exemplo: tan θ = 0,5 e t = 2 m dão raio de 1 m; se a superfície mais próxima está a 0,5 m, a visibilidade fica no máximo em 0,5. 5. Os cones são combinados, filtrados, ampliados e aplicados à luz do céu.",
    "problemsSolved": [
      "Como escurecer cantos e vãos grandes iluminados pelo céu sem assar lightmaps?",
      "Como fazer um objeto fora da tela continuar bloqueando a luz ambiente?"
    ],
    "whenToUse": [
      "Cenas externas dinâmicas com luz de céu e oclusores de médio alcance",
      "Iluminação que muda em tempo de execução, o que impede usar AO assado",
      "Engines que já mantêm SDFs de malha para sombras ou colisão"
    ],
    "whenNotToUse": [
      "Cenas dominadas por personagens com skinning ou malhas deformáveis",
      "Hardware sem folga de GPU e memória para texturas 3D",
      "Detalhe de contato muito fino, em que SSAO ou GTAO resolvem melhor"
    ],
    "advantages": [
      "Não depende do que está visível no depth buffer",
      "Funciona com objetos rígidos que se movem e luz que muda",
      "Gera bent normal, útil para a luz difusa e especular do céu"
    ],
    "limitations": [
      "O SDF tem resolução limitada: quinas arredondam e paredes finas perdem precisão",
      "Skinning, deformação e animação por vértice não aparecem no campo pré-calculado",
      "Na implementação de 2015, escala não uniforme da instância não era suportada",
      "Texturas 3D ocupam memória de GPU; Wright cita cerca de 300 MB por nível como uso típico"
    ],
    "applications": [
      "Luz de céu em mundos abertos",
      "Interiores e arquitetura com iluminação dinâmica",
      "Oclusão especular de reflexos do céu",
      "Vegetação instanciada em grande escala"
    ],
    "technologies": [
      "Unreal Engine",
      "Compute shaders",
      "Texturas 3D"
    ],
    "libraries": [],
    "languages": [
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Um cone contra o SDF de uma esfera, em metros\nconst sphere = (p, c, r) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]) - r;\nconst scene = (p) => sphere(p, [1.5, 2, 0], 1);\n\nfunction coneVisibility(origin, dir, tanHalf, maxDist) {\n  let visibility = 1;\n  let t = 0.1; // bias contra auto-oclusão\n  for (let i = 0; i < 64 && t < maxDist; i++) {\n    const p = origin.map((o, k) => o + dir[k] * t);\n    const d = scene(p);\n    visibility = Math.min(visibility, Math.max(d / (t * tanHalf), 0));\n    if (visibility === 0) break;\n    t += Math.max(d, 0.05);\n  }\n  return visibility;\n}\n\nconst v = coneVisibility([0, 0, 0], [0, 1, 0], 0.5, 10);\nconsole.assert(v > 0.45 && v < 0.5, v);\nconsole.log(v.toFixed(3));",
    "codeLanguage": "javascript",
    "visualDemoKey": "sdf-shadow",
    "aiBasicPrompt": "Implemente DFAO em um fragment shader sobre um SDF analítico. Entradas: posição e normal. Trace cones no hemisfério da normal e devolva AO entre 0 e 1. Um plano sem oclusores deve retornar 1.",
    "aiAdvancedPrompt": "Implemente um passe de DFAO em compute. Entradas: depth, normais, SDFs de malhas rígidas com suas matrizes e um SDF global em clipmaps. Saídas: AO e bent normal. Parâmetros: número de cones, meia abertura, distância máxima, bias em metros e distância de troca para o SDF global. Calcule em resolução reduzida, acumule no tempo com rejeição por profundidade e amplie com filtro bilateral. Critérios: plano isolado retorna 1; um oclusor fora da tela continua escurecendo; trate corretamente a escala entre espaço local e de mundo.",
    "aiKeywords": [
      "DFAO",
      "cone-traced occlusion",
      "signed distance field",
      "sphere tracing",
      "bent normal",
      "sky occlusion",
      "global distance field"
    ],
    "aiCaveats": [
      "O SDF amostrado em espaço local precisa ser convertido para unidades de mundo pela escala da instância",
      "Sem bias ao longo do raio, a superfície oclui a si mesma",
      "Cones muito largos causam oclusão excessiva com objetos pequenos perto do eixo",
      "Acúmulo temporal deixa oclusão atrasada atrás de objetos em movimento"
    ],
    "tags": [
      "iluminação",
      "sombras",
      "renderização",
      "gpu",
      "ray-tracing"
    ],
    "references": [
      {
        "title": "Dynamic Occlusion with Signed Distance Fields (Daniel Wright, SIGGRAPH 2015)",
        "url": "https://advances.realtimerendering.com/s2015/DynamicOcclusionWithSignedDistanceFields.pdf",
        "kind": "paper",
        "sourceName": "Advances in Real-Time Rendering",
        "verified": true
      },
      {
        "title": "Distance Field Ambient Occlusion in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/distance-field-ambient-occlusion-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "micro-shadowing",
    "name": "Micro-Shadowing",
    "ptName": "Micro-sombreamento",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Escurece a luz direta nas frestas de um normal map usando o mapa de oclusão ambiente e o ângulo n·l, sem criar geometria nem traçar raios.",
    "technicalExplanation": "O normal map inclina a normal, mas não diz se um sulco vizinho tapa a luz. O micro-shadowing trata o AO (V, de 0 a 1) como um cone de visibilidade em torno da normal. Na ponderação por cosseno, V = sin²θ, então cos²θ = 1 - V, com θ igual à metade da abertura. Luz dentro do cone ilumina por completo. Fora dele, um corte seco gera manchas escuras, por isso as notas de Call of Duty: WWII usam uma queda suave: vis = saturate((n·l)² / (1 - AO)). O fator multiplica a luz direta junto com a sombra do shadow map. O custo é de poucas operações por pixel e por luz. É uma aproximação: AO e normal não informam em que direção está o obstáculo, então o resultado não depende do azimute da luz e não projeta a silhueta de um relevo sobre outro.",
    "howItWorks": "1. Leia no material o AO do pixel e a normal já perturbada pelo normal map.\n2. Calcule n·l com a direção da luz e limite a zero.\n3. Calcule vis = saturate((n·l)² / (1 - AO)). Se AO = 1, use vis = 1.\n4. Multiplique a radiância direta por vis e pela sombra do shadow map. A luz indireta segue com o AO dela.\nExemplo: AO = 0,5 dá cos θ ≈ 0,707 (cone de 45°). Com n·l = 0,8 o pixel está dentro do cone e vis = 1. Com n·l = 0,5, vis = 0,25 / 0,5 = 0,5. O efeito aparece mais com luz rasante, perto do terminador.",
    "problemsSolved": [
      "Por que as frestas do meu tijolo continuam claras sob o sol, mesmo com normal map?",
      "Como dar sombra a poros e trincas pequenas demais para o shadow map?",
      "Como fazer o AO pesar na luz direta sem pintá-lo no albedo?"
    ],
    "whenToUse": [
      "Materiais com normal map e AO que descrevem o mesmo relevo, como pedra, tijolo, couro e tecido",
      "Cenas com sol rasante, em que o relevo precisa de contraste",
      "Detalhe menor que um texel do shadow map e sem orçamento para ray marching"
    ],
    "whenNotToUse": [
      "O relevo precisa projetar sombra com forma e direção: use parallax occlusion mapping com auto-sombra ou geometria",
      "O AO foi pintado à mão sem relação com o normal map",
      "A cena é iluminada quase só por luz indireta, que o fator não altera"
    ],
    "advantages": [
      "Poucas operações por pixel, sem passe nem textura extra quando o AO já existe",
      "Recupera contraste nas cavidades onde o shadow map não tem resolução",
      "Funciona com luz móvel, pois só depende de n·l e do AO"
    ],
    "limitations": [
      "Ignora o azimute: duas luzes com o mesmo n·l escurecem igual, mesmo que só uma esteja tapada",
      "AO que inclui oclusão da malha inteira ou do cenário escurece áreas grandes e soma com o shadow map",
      "Mipmaps tiram média do AO e da normal, então o sombreamento muda com a distância"
    ],
    "applications": [
      "Muros, rochas e solo em jogos com sol dinâmico",
      "Cenários de Uncharted 4, com uma curva de queda própria",
      "Rugas e poros em roupas e personagens",
      "Materiais escaneados com AO coerente com o normal map"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "Unity HDRP",
      "PBR"
    ],
    "libraries": [
      {
        "name": "Unity HDRP (Micro Shadows)",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.1/manual/Override-Micro-Shadows.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// vis = saturate((n.l)^2 / (1 - AO))\nfunction microShadow(ao, nDotL) {\n  const l = Math.max(nDotL, 0);\n  const cos2 = 1 - ao; // cos² do meio-ângulo do cone\n  if (cos2 <= 0) return l > 0 ? 1 : 0; // sem oclusão\n  return Math.min((l * l) / cos2, 1);\n}\n\n// Difuso direto de Lambert: só a luz direta é atenuada\nfunction direct(albedo, ao, nDotL, sunShadow) {\n  const l = Math.max(nDotL, 0);\n  return (albedo / Math.PI) * l * sunShadow * microShadow(ao, nDotL);\n}\n\nconsole.assert(Math.abs(microShadow(0.5, 0.5) - 0.5) < 1e-9);\nconsole.assert(microShadow(0.5, 0.8) === 1);\nconsole.assert(Math.abs(microShadow(0.75, 0.25) - 0.25) < 1e-9);\nconsole.assert(microShadow(1, 0.1) === 1);\nconsole.log(direct(0.8, 0.5, 0.5, 1).toFixed(4));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione micro-shadowing ao meu shader PBR. Entradas: AO do material, normal do normal map e direção da luz. Calcule vis = saturate((n·l)² / (1 - AO)) e multiplique só a luz direta. Trate AO = 1 sem dividir por zero. Mostre antes e depois.",
    "aiAdvancedPrompt": "Implemente micro-shadowing no fragment shader. Entradas: AO linear em [0,1], normal perturbada N e L no mesmo espaço, sombra do shadow map. Saída: radiância direta = BRDF * max(N·L,0) * shadow * vis, com vis = saturate(max(N·L,0)² / max(1 - AO, 1e-4)). Aplique por luz, não altere a parte indireta e exponha uma opacidade de 0 a 1 que interpola entre 1 e vis. Critérios: com AO = 1 a imagem é igual à original; com AO = 0,5 e N·L = 0,5, vis = 0,5; um modo de debug exibe vis em tons de cinza.",
    "aiKeywords": [
      "micro shadows",
      "AO-derived shadowing",
      "micro-shadowing",
      "ambient occlusion",
      "normal map",
      "cone de visibilidade",
      "luz direta"
    ],
    "aiCaveats": [
      "N e L precisam estar no mesmo espaço (tangente ou mundo); misturar os dois desloca as sombras",
      "O AO é dado linear: ler a textura como sRGB muda a abertura do cone",
      "Aplicar vis também no indireto conta a oclusão duas vezes",
      "Sem proteção, AO = 1 divide por zero e pode gerar NaN quando N·L = 0"
    ],
    "tags": [
      "shaders",
      "materiais",
      "sombras",
      "pbr",
      "iluminação"
    ],
    "references": [
      {
        "title": "Material Advances in Call of Duty: WWII (course notes)",
        "url": "https://realtimerendering.com/advances/s2018/MaterialAdvancesInWWII-course_notes.pdf",
        "kind": "paper",
        "sourceName": "Danny Chan, SIGGRAPH 2018",
        "verified": true
      },
      {
        "title": "The Technical Art of Uncharted 4",
        "url": "https://www.advances.realtimerendering.com/other/2016/naughty_dog/NaughtyDog_TechArt_Final.pdf",
        "kind": "article",
        "sourceName": "Naughty Dog, SIGGRAPH 2016",
        "verified": true
      },
      {
        "title": "Micro Shadows",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.1/manual/Override-Micro-Shadows.html",
        "kind": "docs",
        "sourceName": "Unity HDRP",
        "verified": true
      }
    ]
  }
];
