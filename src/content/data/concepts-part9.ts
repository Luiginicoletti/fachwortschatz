import type { SeedConcept } from "./types";

export const CONCEPTS_PART_9: SeedConcept[] = [
  {
    "slug": "foliage-wind-animation",
    "name": "Foliage Wind Animation",
    "ptName": "Animação de vegetação ao vento",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Balança árvores e campos somando movimentos de tronco, galho e folha, com rajadas que atravessam a cena em onda e variam a força do vento.",
    "technicalExplanation": "A planta é tratada como uma hierarquia. O tronco se curva devagar e com grande alcance. Os galhos oscilam em média frequência, cada um com fase própria. As folhas tremem rápido e pouco. No modelo barato, os deslocamentos se somam no vertex shader: p = p0 + tronco + galho + folha. A rajada é um envelope que viaja na direção do vento, g = f(dot(pos, dir) - c*t), onde c é a velocidade da rajada. Assim, um ponto d metros adiante recebe a mesma rajada d/c segundos depois. Deslocar vértices de lado estica a malha. Por isso a curvatura principal devolve cada vértice à distância original do pivô. Um modelo mais fiel encadeia rotações nas juntas, e cada galho herda o movimento do pai. O custo cresce com os níveis simulados, que podem ser reduzidos à distância.",
    "howItWorks": "1. Na malha, grave para cada vértice o peso e a fase de galho e de folha.\n2. Calcule a rajada na posição da planta. Com c = 6 m/s, uma árvore 12 m a favor do vento reage 2 s depois.\n3. Curve o tronco com um peso que cresce com a altura. Com h/H ao quadrado, a meia altura move 1/4 do topo.\n4. Some a oscilação do galho e o tremor da folha.\n5. Restaure o comprimento. Um topo a 8 m empurrado 0,6 m fica a 8,022 m do pivô. Multiplicar por 8/8,022 leva o ponto a (0,598, 7,978).\n6. Longe da câmera, desligue folha e depois galho, com transição gradual.",
    "problemsSolved": [
      "Como fazer uma floresta balançar sem animar esqueleto árvore por árvore?",
      "Como mostrar uma rajada passando pelo campo em vez de tudo se mover junto?",
      "Por que as árvores parecem de borracha quando o vento fica forte?"
    ],
    "whenToUse": [
      "Muitas árvores, arbustos ou tufos instanciados que precisam reagir ao mesmo vento.",
      "Cenas com plantas vistas de perto e de longe, onde o detalhe pode cair com a distância.",
      "Quando rajadas visíveis ajudam a mostrar direção e força do vento."
    ],
    "whenNotToUse": [
      "Quando a planta precisa quebrar, ser cortada ou responder a forças com física exata.",
      "Vegetação tão distante que o balanço não chega a um pixel.",
      "Uma árvore em destaque com animação dirigida por artista, onde ossos dão mais controle."
    ],
    "advantages": [
      "Roda no vertex shader e funciona com instancing.",
      "Cada nível da hierarquia tem amplitude e frequência próprias, fáceis de ajustar.",
      "Fases diferentes evitam que plantas e galhos se movam em uníssono."
    ],
    "limitations": [
      "Somar senos não tem inércia: a planta não continua oscilando depois que a rajada passa.",
      "Sombra, depth prepass e motion vectors precisam do mesmo deslocamento, ou surgem sombras paradas e rastros.",
      "O volume de culling precisa incluir a amplitude máxima, ou copas somem na borda da tela.",
      "Restaurar a distância ao pivô não preserva o tamanho de cada triângulo, e folhas distorcem com curvatura grande."
    ],
    "applications": [
      "Florestas e campos em jogos de mundo aberto.",
      "Visualização arquitetônica com jardins em movimento.",
      "Cenas naturais em WebGL com vegetação instanciada.",
      "Previsualização de clima, da brisa à tempestade."
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "// Vento hierarquico: tronco, galho e folha somados, com rajada viajante.\nconst windDir = [1, 0];          // direcao unitaria no plano XZ\nconst gustSpeed = 6;             // m/s\nconst gustLength = 24;           // m entre rajadas\n\nfunction gust(x, z, t) {\n  const along = x * windDir[0] + z * windDir[1];\n  const phase = (2 * Math.PI * (along - gustSpeed * t)) / gustLength;\n  return 0.5 + 0.5 * Math.sin(phase);   // 0 a 1\n}\n\nfunction sway(v, tree, t) {\n  const g = gust(tree.x, tree.z, t);\n  const h = v.y / tree.height;\n  const trunk = 0.6 * g * h * h;\n  const branch = 0.15 * g * v.branchWeight * Math.sin(2 * t + v.branchPhase);\n  const leaf = 0.03 * v.leafWeight * Math.sin(9 * t + v.leafPhase);\n  const x = v.x + windDir[0] * (trunk + branch + leaf);\n  const z = v.z + windDir[1] * (trunk + branch + leaf);\n  // devolve o vertice a distancia original do pivo, para nao esticar\n  const k = Math.hypot(v.x, v.y, v.z) / Math.hypot(x, v.y, z) || 1;   // || 1: vertice no pivo daria 0/0\n  return [x * k, v.y * k, z * k];\n}\n\nconst tip = { x: 0, y: 8, z: 0, branchWeight: 0, leafWeight: 0, branchPhase: 0, leafPhase: 0 };\nconst p = sway(tip, { x: 6, z: 0, height: 8 }, 0);   // pico da rajada\nconsole.assert(Math.abs(Math.hypot(...p) - 8) < 1e-9, 'comprimento preservado');\nconsole.assert(Math.abs(p[0] - 0.598) < 0.001, 'deslocamento do topo');\nconsole.assert(Math.abs(gust(0, 0, 1) - gust(12, 0, 3)) < 1e-9, 'atraso de 2 s');\nconsole.log(p.map((n) => n.toFixed(3)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva um vertex shader para árvores instanciadas com três camadas de vento: tronco, galho e folha. Entradas: direção, força, tempo e pesos por vértice. Saída: posição deslocada. Critério: com força 0 a malha fica idêntica à original.",
    "aiAdvancedPrompt": "Implemente animação hierárquica de vegetação ao vento para árvores instanciadas. Entradas: direção unitária em espaço de mundo, força, velocidade c e comprimento da rajada, tempo, pivô da instância e, por vértice, peso e fase de galho e de folha. A rajada é g = f(dot(pivo, dir) - c*t). Some curvatura do tronco (cresce com a altura), oscilação do galho e tremor da folha, e restaure a distância ao pivô. Converta o vento para o espaço do objeto quando houver rotação. Aplique o mesmo código na passagem de sombra. Critério: duas árvores separadas por d metros na direção do vento mostram o mesmo envelope com atraso d/c.",
    "aiKeywords": [
      "wind gusts",
      "canopy sway",
      "hierarchical vegetation animation",
      "trunk bending",
      "branch sway",
      "leaf flutter",
      "vertex shader wind",
      "phase offset"
    ],
    "aiCaveats": [
      "Somar o vento de mundo em posição local faz árvores rotacionadas se curvarem para lados diferentes.",
      "Calcular a fase só pela posição do vértice pode rasgar a malha onde folha e galho têm vértices separados.",
      "Multiplicar o tempo por uma frequência que muda com a força do vento causa saltos de fase.",
      "Pesos gravados em vertex color podem ser lidos com conversão de cor ou em outra escala e mudar a amplitude."
    ],
    "tags": [
      "vegetação",
      "animação",
      "shaders",
      "procedural",
      "gpu",
      "web-3d"
    ],
    "references": [
      {
        "title": "GPU Gems 3, Chapter 16: Vegetation Procedural Animation and Shading in Crysis",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-iii-rendering/chapter-16-vegetation-procedural-animation-and-shading-crysis",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "GPU Gems 3, Chapter 6: GPU-Generated Procedural Wind Animations for Trees",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-6-gpu-generated-procedural-wind-animations-trees",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      }
    ]
  },
  {
    "slug": "vertex-wind",
    "name": "Vertex Wind",
    "ptName": "Vento por vértice",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Simula vento na vegetação deslocando vértices no vertex shader com ondas, pesadas por altura e por máscaras pintadas na cor do vértice.",
    "technicalExplanation": "Cada vértice recebe posição final = repouso + flexão principal + tremor de detalhe. Nada é simulado nem guardado entre quadros: o resultado depende do tempo, do vento, da posição e de máscaras, a um custo por vértice. A flexão principal cresce com a altura e zera na base; renormalizar a distância até a origem evita que a planta estique. No detalhe, ondas rápidas movem bordas e galhos, com amplitude multiplicada pela cor do vértice e fase diferente por planta, galho e folha. No método da Crysis (GPU Gems 3), vermelho controla a borda da folha, verde a fase e azul a rigidez, e ondas triangulares suavizadas substituem o seno.",
    "howItWorks": "1. Pinte as máscaras na malha (0 = preso, 1 = solto). 2. Envie ao shader o tempo e um vetor de vento que oscila com fase por planta; se for constante, a flexão fica parada. 3. Calcule o fator de flexão: f = z·escala + 1, f = f², bf = f² − f. Com z = 2 e escala 0,1: f = 1,44 e bf ≈ 0,634. 4. Some vento·bf em XY. Com vento (0,5; 0), o topo (0, 0, 2) vai para x ≈ 0,317. 5. Restaure o comprimento 2: x ≈ 0,313 e z ≈ 1,975. 6. Some o tremor: onda(tempo + fase)·máscara·amplitude na direção da normal. 7. Repita o deslocamento no passe de sombra.",
    "problemsSolved": [
      "Como fazer folhas e galhos balançarem sem animar cada planta com ossos?",
      "Como impedir que o tronco saia do chão enquanto a copa se mexe?",
      "Como evitar que todas as árvores balancem em sincronia?"
    ],
    "whenToUse": [
      "Vegetação densa e instanciada: grama, arbustos, copas",
      "Movimento ambiente que não precisa reagir com física exata",
      "Bandeiras ou cortinas de fundo com bordas presas por máscara"
    ],
    "whenNotToUse": [
      "Galhos que precisam girar em torno do próprio pivô com grande amplitude",
      "Objetos cuja forma deformada a física ou o raycast na CPU precisam conhecer",
      "Movimento com inércia e colisão, como tecido em primeiro plano"
    ],
    "advantages": [
      "Sem ossos nem estado por planta na CPU",
      "Funciona com instancing: a fase sai da posição de cada instância",
      "Custo previsível, proporcional aos vértices processados"
    ],
    "limitations": [
      "O deslocamento não atualiza as normais, e a iluminação fica errada em amplitudes grandes",
      "Sombras, profundidade e vetores de movimento precisam do mesmo deslocamento, senão surgem sombras paradas e rastros",
      "A caixa delimitadora continua em repouso e o culling pode cortar plantas na borda da tela",
      "A escala de flexão depende das unidades e do eixo vertical: valores para metros e Z para cima quebram em centímetros ou Y para cima"
    ],
    "applications": [
      "Florestas e campos em jogos",
      "Visualização arquitetônica com paisagismo",
      "Cenas web com vegetação instanciada",
      "Vegetação de fundo em produção virtual"
    ],
    "technologies": [
      "Vertex shader",
      "GLSL",
      "HLSL",
      "World Position Offset"
    ],
    "libraries": [
      {
        "name": "World Position Offset material functions",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/world-position-offset-material-functions-in-unreal-engine"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Vento no vértice (Z para cima, origem na base da planta)\nconst frac = (x) => x - Math.floor(x);\nconst tri = (x) => Math.abs(frac(x + 0.5) * 2 - 1);\nconst smoothTri = (x) => { const t = tri(x); return t * t * (3 - 2 * t); };\n\n// [wx, wy] já varia no tempo, com fase por planta\nfunction sway([x, y, z], [wx, wy], bendScale) {\n  const length = Math.hypot(x, y, z);\n  if (length === 0) return [0, 0, 0];\n  let bf = z * bendScale + 1;\n  bf *= bf;\n  bf = bf * bf - bf; // zero na base, cresce com a altura\n  const nx = x + wx * bf, ny = y + wy * bf;\n  const k = length / Math.hypot(nx, ny, z);\n  return [nx * k, ny * k, z * k]; // mantém a distância até a origem\n}\n\n// mask vem da cor do vértice: 0 = rígido, 1 = solto\nfunction flutter(pos, normal, mask, time, phase, amplitude) {\n  const wave = smoothTri(time + phase) * 2 - 1;\n  return pos.map((p, i) => p + normal[i] * wave * mask * amplitude);\n}\n\nconst top = sway([0, 0, 2], [0.5, 0], 0.1);\nconsole.assert(Math.abs(top[0] - 0.3129) < 1e-4, 'deslocamento do topo');\nconsole.assert(Math.abs(Math.hypot(...top) - 2) < 1e-9, 'comprimento preservado');\nconst stem = flutter(top, [0, 1, 0], 0, 0.3, 0.2, 0.05);\nconsole.assert(stem[1] === top[1], 'máscara zero não treme');\nconst leaf = flutter(top, [0, 1, 0], 1, 0.3, 0.2, 0.05);\nconsole.log(top.map((v) => v.toFixed(4)), leaf[1].toFixed(4));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva um vertex shader de vento para uma planta. Entradas: posição, cor do vértice como máscara, tempo, vetor de vento. Saída: posição deslocada. Critério: a base fica imóvel, máscara 0 não treme e duas instâncias vizinhas não oscilam em fase.",
    "aiAdvancedPrompt": "Implemente vento em vegetação instanciada no vertex shader. Entradas: posição local, normal, cor do vértice (R borda, G fase, B rigidez do galho), matriz da instância, tempo, vetor de vento em espaço de mundo. Parâmetros: escala de flexão, amplitude e frequência do detalhe, eixo vertical da engine. Aplique flexão principal com comprimento preservado e depois tremor com ondas suavizadas. Converta o vento para o mesmo espaço da posição. Saída: shader do passe de cor e do passe de sombra com a mesma função. Critério: base parada, sombra acompanha a malha, sem sincronia entre instâncias.",
    "aiKeywords": [
      "vertex shader wind",
      "vertex color mask",
      "foliage sway",
      "detail bending",
      "world position offset",
      "phase offset"
    ],
    "aiCaveats": [
      "A IA costuma somar o vento de mundo à posição local: instâncias rotacionadas passam a dobrar para direções diferentes",
      "Confira o eixo vertical e a origem da malha; com pivô no centro, a base também se move",
      "Exija o mesmo deslocamento nos passes de sombra e profundidade e folga nos limites para o culling",
      "Importadores podem converter a cor do vértice de sRGB para linear e alterar os pesos da máscara"
    ],
    "tags": [
      "vegetação",
      "vento",
      "shaders",
      "animação",
      "procedural",
      "gpu"
    ],
    "references": [
      {
        "title": "Vegetation Procedural Animation and Shading in Crysis (GPU Gems 3, cap. 16)",
        "url": "https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch16.html",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "World Position Offset Material Functions in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/world-position-offset-material-functions-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "pivot-painter",
    "name": "Pivot Painter",
    "ptName": "Pivôs hierárquicos em textura",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Grava em texturas o pivô, a orientação e o pai de cada parte de um modelo, para o vertex shader girar galhos e gravetos em torno das próprias bases, sem esqueleto.",
    "technicalExplanation": "Uma planta unida em uma só malha perde a informação de onde cada galho começa. O Pivot Painter, ferramenta da Epic para o 3ds Max e a Unreal, guarda essa informação em texturas: um texel por parte, com posição do pivô, índice do pai e, em outra textura, direção e comprimento. Um canal de UV leva cada vértice ao seu texel. No shader, cada rotação segue p' = P + R·(p - P), com P sendo o pivô. A hierarquia compõe essas rotações: graveto, depois galho, depois tronco. O custo é de algumas leituras de textura e uma rotação por nível, por vértice. A função de folhagem de exemplo da Epic cobre até 4 níveis. Os texels são dados: interpolação, mipmaps, sRGB ou compressão com perdas corrompem pivôs e índices.",
    "howItWorks": "1) No 3ds Max, separe as partes e defina pivô e pai de cada uma. 2) O script grava as texturas e o canal de UV. 3) No vertex shader, o UV leva ao texel da parte e o índice do pai leva ao nível acima. 4) Cada nível calcula um ângulo de vento e gira o vértice em torno do seu pivô de repouso, do filho para a raiz. Exemplo: um vértice em (2,0,3) gira 90° em Z em torno do pivô do graveto (1,0,3) e vai a (1,1,3). Depois gira 90° em torno do pivô do galho (0,0,2) e termina em (-1,1,3).",
    "problemsSolved": [
      "Como fazer cada galho de uma árvore balançar a partir da própria base sem criar ossos?",
      "Como animar muitas plantas no vento sem atualizar a malha na CPU?",
      "Como fazer um graveto acompanhar o galho e ainda ter movimento próprio?"
    ],
    "whenToUse": [
      "Árvores e arbustos vistos de perto, onde o balanço uniforme parece borracha.",
      "Modelos com muitas partes rígidas e hierarquia fixa, instanciados várias vezes.",
      "Projetos na Unreal que podem usar as funções de material do Pivot Painter 2."
    ],
    "whenNotToUse": [
      "Grama e folhagem distante, onde um deslocamento por altura basta.",
      "Quando a resposta depende de colisão ou física com estado, que pede ossos ou simulação.",
      "Malhas que dobram de forma contínua, sem partes com base definida."
    ],
    "advantages": [
      "Movimento hierárquico sem esqueleto nem skinning.",
      "Os dados ficam na GPU e servem a todas as instâncias da malha.",
      "A mesma base de dados aceita outros efeitos, como crescimento ou montagem de peças."
    ],
    "limitations": [
      "Erro de espaço ou de eixos entre o 3ds Max, a engine e a instância faz partes girarem em torno do ponto errado.",
      "Cada nível soma leituras de textura e instruções por vértice, também nos passes de sombra.",
      "O deslocamento no shader não move colisão, e os bounds precisam de folga para evitar culling indevido.",
      "LODs que perdem o canal de UV ou fundem partes quebram a ligação com os texels."
    ],
    "applications": [
      "Vento em árvores e arbustos de cenários abertos.",
      "Crescimento de trepadeiras e plantas por partes.",
      "Montagem e desmontagem animada de objetos com muitas peças.",
      "Reação de galhos a uma força global de rajada."
    ],
    "technologies": [
      "Unreal Engine",
      "3ds Max",
      "Vertex shader",
      "HLSL"
    ],
    "libraries": [
      {
        "name": "Pivot Painter 2 Material Functions",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/painter-tool-2.0-material-functions-in-unreal-engine"
      }
    ],
    "languages": [
      "HLSL",
      "MAXScript"
    ],
    "codeExample": "// Cada elemento guarda pivô de repouso, pai e ângulo (rotação em Z, em graus).\nconst parts = [\n  { pivot: [0, 0, 0], parent: -1, angle: 0 },  // tronco\n  { pivot: [0, 0, 2], parent: 0, angle: 90 },  // galho\n  { pivot: [1, 0, 3], parent: 1, angle: 90 },  // graveto\n];\n\nfunction rotateZ(p, pivot, degrees) {\n  const a = degrees * Math.PI / 180;\n  const x = p[0] - pivot[0];\n  const y = p[1] - pivot[1];\n  return [\n    pivot[0] + x * Math.cos(a) - y * Math.sin(a),\n    pivot[1] + x * Math.sin(a) + y * Math.cos(a),\n    p[2],\n  ];\n}\n\n// Sobe do filho até a raiz usando sempre pivôs da pose de repouso.\nfunction animate(vertex, id) {\n  let p = vertex;\n  for (let i = id; i !== -1; i = parts[i].parent) {\n    p = rotateZ(p, parts[i].pivot, parts[i].angle);\n  }\n  return p;\n}\n\nconst tip = animate([2, 0, 3], 2);\nconsole.assert(Math.abs(tip[0] + 1) < 1e-9 && Math.abs(tip[1] - 1) < 1e-9);\nconsole.log(tip.map((v) => v.toFixed(2)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva um vertex shader que anime uma árvore com pivôs hierárquicos lidos de textura. Entradas: UV do texel da parte, textura de pivô e pai, direção e força do vento, tempo. Saída: posição e normal giradas. Critério: com força 0, a malha fica igual à pose de repouso.",
    "aiAdvancedPrompt": "Implemente a técnica do Pivot Painter com até 4 níveis. Entradas: posição, normal, UV de índice, textura float com pivô em RGB e pai em A, textura de direção e comprimento, vento em espaço de mundo. Leia os texels sem filtragem nem mipmaps. Para cada vértice, monte a cadeia até a raiz e aplique as rotações do filho para a raiz em torno dos pivôs de repouso, levando pivôs para o mundo com a matriz da instância. Gire normais e tangentes junto. Critérios: vértices no pivô de uma parte só se movem pelo efeito dos ancestrais, vento 0 não altera a malha, e o passe de sombra usa a mesma deformação.",
    "aiKeywords": [
      "pivot texture",
      "hierarchical pivots",
      "Pivot Painter 2",
      "vertex shader wind",
      "rotate about axis",
      "world position offset",
      "parent index"
    ],
    "aiCaveats": [
      "Amostrar com filtro bilinear ou mipmaps mistura pivôs e índices de partes vizinhas.",
      "O índice de pai do Pivot Painter 2 pode vir empacotado como float; decodifique antes de usar como inteiro.",
      "Confira unidades (cm na Unreal) e orientação dos eixos entre a ferramenta e a engine.",
      "Girar só a posição deixa a iluminação errada; gire também normais e tangentes."
    ],
    "tags": [
      "shaders",
      "vegetação",
      "animação",
      "texturas",
      "gpu"
    ],
    "references": [
      {
        "title": "Pivot Painter Tool 2.0 in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/pivot-painter-tool-2.0-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Painter Tool 2.0 Material Functions in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/painter-tool-2.0-material-functions-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "grass-interaction",
    "name": "Grass Interaction",
    "ptName": "Interação com grama",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Dobra a grama para longe de jogadores, NPCs e veículos. Usa esferas de colisão no shader ou uma textura de rastro que mantém a marca e se recupera com o tempo.",
    "technicalExplanation": "A raiz fica presa e o deslocamento cresce da base à ponta. Com esferas, cada vértice mede a distância d entre a raiz da lâmina e o centro c e a compara com o raio R: peso = saturate(1 - d/R), direção = normalize(raiz.xz - c.xz). O custo cresce com vértices x atores. Com rastro, os atores são desenhados em um render target alinhado ao mundo (direção e força) e a grama faz uma leitura por vértice, com custo independente do número de atores. A memória persiste entre frames: força = max(anterior - taxa * dt, novo carimbo). Girar a lâmina em vez de só empurrar a ponta evita que ela estique: altura = L cos θ, afastamento = L sin θ.",
    "howItWorks": "1. Defina uma área em XZ que segue a câmera, por exemplo 32 m em 512 texels (6,25 cm por texel). 2. A cada frame, reduza a força guardada em taxa * dt. 3. Carimbe cada ator com direção radial e força 1 - d/R. 4. No vertex shader, converta a raiz do mundo para UV, leia o texel e gire a lâmina por θ = θmax * força. Exemplo: R = 1 m, raiz a 0,25 m do ator, força 0,75; com θmax = 80°, θ = 60°. Uma lâmina de 0,6 m passa a ter 0,30 m de altura e ponta 0,52 m para o lado. Com taxa 0,5 por segundo, 1 s depois de o ator sair a força é 0,25.",
    "problemsSolved": [
      "Como fazer a grama abrir caminho quando o personagem passa?",
      "Como deixar a marca de pneus ou pegadas na vegetação por alguns segundos?"
    ],
    "whenToUse": [
      "Jogos em terceira pessoa em que o personagem atravessa vegetação perto da câmera",
      "Veículos ou criaturas que devem deixar rastro visível",
      "Muitos atores ao mesmo tempo, usando a textura de rastro"
    ],
    "whenNotToUse": [
      "Grama vista de tão longe que a dobra ocupa menos de um pixel",
      "Cartões estáticos sem vértices na altura para curvar",
      "Quando a gameplay precisa de física exata de cada lâmina na CPU"
    ],
    "advantages": [
      "Roda no vertex shader sem simular lâminas na CPU",
      "A textura de rastro dá persistência e recuperação com uma leitura por vértice",
      "Funciona com grama instanciada, pois usa a posição de mundo da raiz"
    ],
    "limitations": [
      "Misturar espaço local e de mundo faz a dobra girar junto com a instância ou aparecer deslocada",
      "Uma textura 2D em XZ não separa alturas: um ator em uma ponte dobra a grama embaixo",
      "A janela que segue a câmera treme se não andar em passos inteiros de texel",
      "Só deslocar em XZ estica a lâmina; sombras e profundidade precisam da mesma deformação"
    ],
    "applications": [
      "Exploração em mundo aberto",
      "Rastros de veículos em campos",
      "Jogos de furtividade em capim alto",
      "Efeitos de impacto e rajadas locais"
    ],
    "aiBasicPrompt": "Implemente grama que se dobra ao redor do jogador no vertex shader. Entradas: posição de mundo do jogador, raio em metros e ângulo máximo. A raiz não se move e a lâmina mantém o comprimento. Aceite: fora do raio o deslocamento é zero.",
    "aiAdvancedPrompt": "Implemente interação de grama com textura de rastro em ping-pong alinhada ao mundo em XZ. Entradas: lista de atores (posição, raio), tamanho da área, resolução, taxa de recuperação por segundo, θmax. Guarde direção e força; atualize com força = max(anterior - taxa*dt, carimbo). Mova a janela em múltiplos de texel e zere texels que entram. No vertex shader use a raiz da instância em mundo, gire por θmax*força e aplique o mesmo nas sombras. Aceite: recuperação total em 1/taxa segundos em 30 e 144 fps, comprimento constante.",
    "aiCaveats": [
      "Sem render target em float ou half float, direções negativas precisam ser remapeadas, e o fundo neutro deixa de ser preto",
      "Ler e escrever a mesma textura no mesmo passe é inválido; alterne dois alvos",
      "Decaimento por frame em vez de por dt muda a duração do rastro conforme o fps",
      "Libere os render targets ao destruir a cena"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WebGL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "const RADIUS = 1.0;            // metros\nconst MAX_ANGLE = 80 * Math.PI / 180;\nconst RECOVERY = 0.5;          // forca perdida por segundo\n\nfunction stamp(root, actor) {\n  const dx = root.x - actor.x, dz = root.z - actor.z;\n  const d = Math.hypot(dx, dz);\n  const strength = Math.max(0, 1 - d / RADIUS);\n  if (d < 1e-5) return { x: 1, z: 0, strength }; // centro: direcao arbitraria\n  return { x: dx / d, z: dz / d, strength };\n}\n\nfunction update(trail, hit, dt) {\n  const faded = Math.max(0, trail.strength - RECOVERY * dt);\n  return hit.strength > faded ? hit : { ...trail, strength: faded };\n}\n\nfunction tip(root, trail, length) {\n  const a = MAX_ANGLE * trail.strength;\n  const s = Math.sin(a) * length;\n  return { x: root.x + trail.x * s, y: Math.cos(a) * length, z: root.z + trail.z * s };\n}\n\nconst root = { x: 0.25, z: 0 };\nlet trail = update({ x: 0, z: 0, strength: 0 }, stamp(root, { x: 0, z: 0 }), 0);\nconst bent = tip(root, trail, 0.6);\nconsole.assert(Math.abs(bent.y - 0.3) < 1e-9, 'angulo de 60 graus');\nconst center = tip({ x: 0, z: 0 }, stamp({ x: 0, z: 0 }, { x: 0, z: 0 }), 0.6);\nconsole.assert(Math.abs(Math.hypot(center.x, center.y, center.z) - 0.6) < 1e-9, 'comprimento no centro');\ntrail = update(trail, stamp(root, { x: 5, z: 0 }), 1.0);\nconsole.assert(Math.abs(trail.strength - 0.25) < 1e-9, 'recuperacao');\nconsole.log(bent, trail);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "grass bending",
      "trail render target",
      "interactive foliage",
      "collision spheres",
      "vertex displacement",
      "grass trampling"
    ],
    "tags": [
      "grama",
      "vegetação",
      "shaders",
      "animação",
      "web-3d",
      "gpu"
    ],
    "references": [
      {
        "title": "Responsive Real-Time Grass Rendering for General 3D Scenes",
        "url": "https://www.cg.tuwien.ac.at/research/publications/2017/JAHRMANN-2017-RRTG/JAHRMANN-2017-RRTG-draft.pdf",
        "kind": "paper",
        "sourceName": "TU Wien",
        "verified": true
      },
      {
        "title": "Creating Interactive Grass in Unreal Engine 4",
        "url": "https://www.kodeco.com/6314-creating-interactive-grass-in-unreal-engine-4",
        "kind": "article",
        "sourceName": "Kodeco",
        "verified": true
      }
    ]
  },
  {
    "slug": "grass-instancing",
    "name": "Grass Instancing",
    "ptName": "Instancing de grama",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Desenha campos de grama repetindo uma lâmina curta por instancing, com o terreno em tiles, culling por tile e densidade que cai com a distância.",
    "technicalExplanation": "Instancing reduz draw calls, mas o custo de vértices continua: lâminas visíveis × vértices por lâmina. O campo é dividido em tiles, cada um com uma caixa envolvente testada contra o frustum. A posição, a altura, o giro e a curvatura saem de um hash do índice da lâmina e das coordenadas do tile, então quase nada fica guardado. Uma forma comum é a curva de Bézier quadrática, P(t) = (1-t)²·P0 + 2(1-t)t·P1 + t²·P2, amostrada no vertex shader. Com a distância, desenha-se uma fração f das lâminas e a largura é multiplicada por 1/f, o que mantém aproximadamente a área coberta. Como referência de memória, 1 milhão de matrizes 4×4 ocupa 64 MB, contra 16 MB para 16 bytes por lâmina.",
    "howItWorks": "1. Divida o terreno em tiles, por exemplo de 8 m × 8 m; a 32 lâminas/m², cada tile tem 2048. 2. A cada frame, descarte os tiles fora do frustum ou além da distância máxima. 3. Pela distância, escolha f: 1 perto, 0,5 no meio, 0,25 longe. 4. Emita um draw instanciado com 2048·f instâncias: 2048, 1024 ou 512. A ordem das lâminas é embaralhada, para que qualquer prefixo cubra o tile por igual. 5. No vertex shader, derive a raiz e os atributos do índice, leia a altura do terreno, monte a curva e aplique o vento, com peso zero na raiz. 6. Faça a transição de f de forma gradual, encolhendo as lâminas que vão sair.",
    "problemsSolved": [
      "Como cobrir um terreno grande com grama sem um draw call por tufo?",
      "Como manter o campo cheio ao longe sem pagar por todas as lâminas?",
      "Como desenhar centenas de milhares de lâminas sem guardar a posição de cada uma?"
    ],
    "whenToUse": [
      "Campos abertos onde a câmera vê muita grama de perto e de longe.",
      "Terrenos descritos por heightmap e mapas de densidade.",
      "Quando cada lâmina precisa reagir ao vento ou a personagens."
    ],
    "whenNotToUse": [
      "Poucos tufos colocados à mão, que um instancing simples já resolve.",
      "Grama vista só de muito longe, onde a textura do terreno basta.",
      "Hardware limitado por vértices ou por overdraw, onde cartões com textura saem mais baratos."
    ],
    "advantages": [
      "Poucos draw calls para muitas lâminas.",
      "Memória baixa, porque a geometria é compartilhada e os atributos são derivados.",
      "O custo ao longe é controlado pela fração f e pelo corte por tile."
    ],
    "limitations": [
      "Lâminas com menos de um pixel cintilam; alargar, usar MSAA ou fundir com a cor do terreno reduz o problema.",
      "O culling por tile ainda processa lâminas fora da tela nos tiles de borda e não trata oclusão.",
      "A caixa do tile precisa incluir a altura das lâminas e o deslocamento do vento, senão tiles somem na borda da tela.",
      "Hash calculado com coordenadas de mundo grandes em float32 perde precisão; use índices inteiros de tile e de lâmina."
    ],
    "applications": [
      "Campos e pradarias em jogos de mundo aberto.",
      "Gramados em visualização de arquitetura e paisagismo.",
      "Plantações e vegetação rasteira em simuladores.",
      "Cenas WebGL ou WebGPU com vegetação densa."
    ],
    "aiBasicPrompt": "Implemente grama instanciada sobre um terreno plano. Entrada: tamanho do campo, tamanho do tile, lâminas por m². Saída: um draw instanciado por tile visível, com lâminas de poucos triângulos e posição derivada do índice. Critério: o número de draws é igual ao de tiles visíveis e o padrão não muda ao mover a câmera.",
    "aiAdvancedPrompt": "Implemente um sistema de grama procedural. Entradas: heightmap, mapa de densidade, tile em metros, lâminas/m², distâncias de LOD. Cada lâmina é uma Bézier quadrática montada no vertex shader, com raiz, altura, giro e curvatura vindos de um hash inteiro de (tile, índice). Faça frustum culling por caixa do tile, incluindo altura e vento. Reduza a fração f com a distância, multiplique a largura por 1/f com limite máximo e faça a transição sem salto. Some vento com peso t² para a raiz ficar fixa. Saída: contadores de tiles visíveis, instâncias e triângulos por frame. Critério: nenhuma lâmina troca de lugar entre frames e os triângulos ao longe caem na proporção de f.",
    "aiCaveats": [
      "A caixa envolvente da geometria base não representa o tile: defina a caixa de cada tile ou o motor vai descartar grama visível.",
      "Hash com Math.random ou com a ordem dos tiles visíveis faz as lâminas trocarem de lugar a cada frame.",
      "Buffers de instância de tiles descarregados precisam ser liberados, ou a memória de GPU cresce.",
      "As normais precisam acompanhar a curvatura e o vento, senão a luz fica errada."
    ],
    "technologies": [
      "WebGL 2",
      "WebGPU",
      "GPU instancing"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Lâmina como Bézier quadrática e densidade por distância.\nconst bezier = (p0, p1, p2, t) =>\n  p0.map((v, i) => (1 - t) ** 2 * v + 2 * (1 - t) * t * p1[i] + t * t * p2[i]);\n\nfunction tileLod(distance, bladesPerTile) {\n  const f = distance < 20 ? 1 : distance < 50 ? 0.5 : 0.25;\n  return { instances: Math.floor(bladesPerTile * f), widthScale: 1 / f };\n}\n\nconst perTile = 8 * 8 * 32;\nconst near = tileLod(10, perTile);\nconst far = tileLod(80, perTile);\nconst mid = bezier([0, 0], [0, 1], [0.4, 0.8], 0.5);\n\nconsole.assert(perTile === 2048 && far.instances === 512);\n// Largura × quantidade se mantém, logo a cobertura aproximada também.\nconsole.assert(near.instances * near.widthScale === far.instances * far.widthScale);\nconsole.assert(Math.abs(mid[0] - 0.1) < 1e-9 && Math.abs(mid[1] - 0.7) < 1e-9);\nconsole.log(near, far, mid);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "grass rendering",
      "blade instancing",
      "procedural grass",
      "Bezier blade",
      "tile culling",
      "distance density LOD"
    ],
    "tags": [
      "grama",
      "vegetação",
      "gpu",
      "performance",
      "procedural",
      "web-3d"
    ],
    "references": [
      {
        "title": "Responsive Real-Time Grass Rendering for General 3D Scenes",
        "url": "https://www.cg.tuwien.ac.at/research/publications/2017/JAHRMANN-2017-RRTG/",
        "kind": "paper",
        "sourceName": "TU Wien",
        "verified": true
      },
      {
        "title": "Advanced Graphics Summit: Procedural Grass in 'Ghost of Tsushima'",
        "url": "https://gdcvault.com/play/1027214/",
        "kind": "video",
        "sourceName": "GDC Vault",
        "verified": true
      },
      {
        "title": "GodotGrass",
        "url": "https://github.com/2Retr0/GodotGrass",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      }
    ]
  },
  {
    "slug": "foliage-translucency",
    "name": "Foliage Translucency",
    "ptName": "Translucidez de folhagem",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Sombreamento de folhas finas pelos dois lados, somando a luz que atravessa a lâmina: a folha contra o sol acende em vez de ficar escura.",
    "technicalExplanation": "A folha é um plano sem volume, mas reflete e transmite luz. O shader soma dois termos. Na frente, a BRDF usual com a normal virada para a câmera (inverta N quando a face for a de trás). No verso, um termo de transmissão que depende da luz oposta à face visível: saturate(dot(-N, L)*w + (1-w)), e de quanto o olho mira a fonte: saturate(dot(V, -L))^p, com L e V apontando para fora da superfície. O resultado é multiplicado por uma cor de transmissão e por um mapa de transmissão (1 = fino, o inverso da espessura), que escurece nervuras grossas e clareia a lâmina fina. Não há simulação de espalhamento dentro do tecido: o custo é de poucas operações por luz. A sombra precisa ser tratada à parte, pois a própria folha não pode bloquear toda a luz que a atravessa.",
    "howItWorks": "1. Desenhe o card sem descartar faces e, na face de trás, inverta a normal. 2. Ilumine a frente normalmente. 3. Calcule a difusa do verso com wrap: saturate(dot(-N, L)*0,6 + 0,4). 4. Calcule o brilho contra o sol: saturate(dot(V, -L))^4. 5. Misture os dois com um peso k: 0 deixa só o brilho, que depende da vista, e 1 deixa só o wrap. 6. Multiplique por cor de transmissão, mapa e luz visível. Exemplo com k = 0,5 e câmera de frente para a folha: sol 60° fora do eixo, atrás da folha, dá wrap 0,7 e brilho 0,5^4 = 0,0625; a mistura é 0,38. Com o sol bem atrás vale 1; com o sol junto da câmera vale 0.",
    "problemsSolved": [
      "Por que minhas folhas ficam pretas quando o sol está atrás delas?",
      "Como faço as folhas brilharem contra o sol sem simular o interior do material?",
      "Por que o verso das folhas aparece iluminado ao contrário?"
    ],
    "whenToUse": [
      "Copas, arbustos e grama vistos contra o sol ou de baixo",
      "Materiais finos em cards de um só polígono, como folhas e pétalas",
      "Cenas com muita vegetação, onde espalhamento subsuperficial completo é caro demais"
    ],
    "whenNotToUse": [
      "Objetos espessos como frutos, troncos ou pele, que pedem subsurface scattering",
      "Vegetação distante que ocupa poucos pixels e já usa impostor com iluminação pré-calculada",
      "Render de referência em que a transmissão precisa conservar energia e ser física"
    ],
    "advantages": [
      "Custa poucas operações por pixel e não exige passe extra",
      "Reaproveita um único plano para os dois lados",
      "O artista controla cor e nervuras por textura"
    ],
    "limitations": [
      "É uma aproximação: somada sem cuidado à difusa, a folha devolve mais energia do que recebe",
      "Se o shadow map sombreia a folha com ela mesma, o termo de verso some justamente contra o sol",
      "Alpha test em mipmaps distantes reduz a cobertura e a copa parece rala",
      "Sem descarte de faces o overdraw cresce em copas densas"
    ],
    "applications": [
      "Árvores e florestas em jogos de mundo aberto",
      "Grama e plantações ao entardecer",
      "Pétalas e folhas em close para cinemáticas",
      "Visualização de paisagismo e arquitetura"
    ],
    "aiBasicPrompt": "Crie um shader de folha de dois lados. Entradas: normal, direção da luz, direção do olho, albedo, cor de transmissão e mapa de espessura. Inverta a normal na face de trás e some um termo de luz transmitida. Critério: com o sol atrás, a folha acende e as nervuras grossas ficam mais escuras que a lâmina.",
    "aiAdvancedPrompt": "Implemente foliage translucency em um material de vegetação com alpha test. Entradas: N, L e V normalizados no mesmo espaço (mundo), L e V apontando para fora da superfície; albedo, cor de transmissão, mapa de transmissão (1 = fino), fator de sombra. Na face de trás, inverta N. Verso = lerp(saturate(dot(V,-L))^p, saturate(dot(-N,L)*0.6+0.4), k), vezes cor, mapa e luz. Exponha p (padrão 4), k (0 a 1) e a intensidade. Aplique a sombra projetada por outros objetos sem anular a transmissão por auto-sombra da própria folha. Critério: luz alinhada com N e V dá verso 0; luz alinhada atrás dá verso 1 antes da cor; um modo de depuração mostra só o termo de verso.",
    "aiCaveats": [
      "Misturar normal em espaço tangente com L em espaço de mundo produz iluminação que ignora a orientação real da folha",
      "Inverter a normal duas vezes (o motor já inverte em material de dois lados) troca frente e verso",
      "A cor de transmissão deve ser lida em sRGB e calculada em linear; o mapa de espessura é dado linear",
      "Confira a convenção do mapa: espessura e transmissão são inversas uma da outra"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "Unreal Engine"
    ],
    "libraries": [
      {
        "name": "Unreal Engine (Two Sided Foliage)",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/shading-models-in-unreal-engine"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL"
    ],
    "codeExample": "const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\nconst sat = (x) => Math.min(1, Math.max(0, x));\nconst neg = (a) => a.map((v) => -v);\n\n// N, L, V: vetores unitários, L e V saindo da superfície\nfunction backShading(N, L, V, viewDep = 0.5, power = 4) {\n  // normal virada para o lado que a câmera vê\n  const n = dot(N, V) < 0 ? neg(N) : N;\n  const wrap = sat(dot(neg(n), L) * 0.6 + 0.4);\n  const glow = Math.pow(sat(dot(V, neg(L))), power);\n  return glow + (wrap - glow) * viewDep;\n}\n\nconst N = [0, 0, 1];\nconst V = [0, 0, 1];\nconst behind = backShading(N, [0, 0, -1], V);\nconst side = backShading(N, [Math.sqrt(0.75), 0, -0.5], V);\nconst front = backShading(N, [0, 0, 1], V);\nconst flipped = backShading(neg(N), [0, 0, -1], V);\nconsole.assert(Math.abs(behind - 1) < 1e-9, \"sol atrás\");\nconsole.assert(Math.abs(side - 0.38125) < 1e-9, \"sol a 60 graus\");\nconsole.assert(front === 0, \"sol na frente\");\nconsole.assert(Math.abs(flipped - behind) < 1e-9, \"face de trás\");\nconsole.log(behind, side.toFixed(3), front);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "foliage translucency",
      "leaf backlighting",
      "two-sided foliage",
      "thin translucency",
      "leaf transmission",
      "thickness map",
      "subsurface color"
    ],
    "tags": [
      "shaders",
      "vegetação",
      "materiais",
      "luz",
      "renderização"
    ],
    "references": [
      {
        "title": "Vegetation Procedural Animation and Shading in Crysis",
        "url": "https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch16.html",
        "kind": "article",
        "sourceName": "NVIDIA GPU Gems 3",
        "verified": true
      },
      {
        "title": "Real-Time Approximations to Subsurface Scattering",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering",
        "kind": "article",
        "sourceName": "NVIDIA GPU Gems",
        "verified": true
      },
      {
        "title": "Shading Models in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/shading-models-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "alpha-to-coverage",
    "name": "Alpha-to-Coverage",
    "ptName": "Alfa para cobertura",
    "acronym": "A2C",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Converte o alfa do fragmento em máscara de cobertura do MSAA, suavizando bordas de folhas e grades recortadas sem ordenar a geometria.",
    "technicalExplanation": "Com MSAA, cada pixel tem N samples com cor e profundidade próprias. Alpha-to-coverage transforma o alfa de saída do fragment shader em uma máscara com cerca de alfa × N bits ligados e faz AND com a cobertura do triângulo. No resolve, a média dos samples vira transparência parcial. Como cada sample faz depth test normal, a ordem de desenho não importa. Em 4x MSAA há só 5 níveis: 0, 25, 50, 75 e 100%. O padrão exato dos bits depende do hardware. Camadas com o mesmo alfa tendem a ocupar os mesmos samples, então duas folhas a 50% continuam cobrindo 50% do pixel, e não 75% como no alpha blending. Sem MSAA não há samples para distribuir e o efeito de suavização some.",
    "howItWorks": "1. Crie o alvo de renderização com MSAA (ex.: 4 samples) e ative A2C no pipeline. 2. No fragment shader, leia o alfa da textura. 3. Para bordas nítidas, reescale em torno do corte: a = (alfa - corte) / fwidth(alfa) + 0.5, limitado a 0..1. 4. A GPU converte a em máscara: com alfa 0.6, corte 0.5 e fwidth 0.4, a = 0.75, ou seja, 3 de 4 samples. 5. Os samples cobertos passam pelo depth test e gravam cor. 6. O resolve faz a média dos 4 samples. Para folhas distantes, gere mipmaps que preservem a fração de texels acima do corte, senão a copa afina.",
    "problemsSolved": [
      "Como tirar o serrilhado das bordas de folhas recortadas com alfa?",
      "Como desenhar milhares de folhas semitransparentes nas bordas sem ordenar triângulos?",
      "Por que a grade ou a cerca pisca e fica em escada quando a câmera se move?"
    ],
    "whenToUse": [
      "Folhagem, grama, cabelo em cartões, cercas e grades recortadas por textura.",
      "Renderização forward que já usa MSAA, como em muitos apps de VR e mobile.",
      "Muitas camadas sobrepostas em que ordenar por profundidade é caro ou falha."
    ],
    "whenNotToUse": [
      "Vidro, fumaça e água, que pedem alpha blending ou transparência independente de ordem.",
      "Pipelines sem MSAA, como deferred com TAA, onde alpha test com dithering ou hashing serve melhor."
    ],
    "advantages": [
      "Não exige ordenar geometria e mantém escrita de profundidade.",
      "Suaviza a borda interna da textura, que o MSAA sozinho não alcança no alpha test.",
      "Custa pouco a mais quando o MSAA já está ligado."
    ],
    "limitations": [
      "Só há N+1 níveis de cobertura, o que gera degraus ou ruído em gradientes largos.",
      "Camadas sobrepostas reutilizam os mesmos samples e não acumulam opacidade.",
      "Mipmaps de alfa comuns reduzem a cobertura à distância e a vegetação some.",
      "Escrever alfa parcial pode interferir no early-Z e o MSAA aumenta memória e banda."
    ],
    "applications": [
      "Copas de árvores e arbustos em jogos.",
      "Campos de grama instanciada.",
      "Cercas, telas e grades em cenas arquitetônicas.",
      "Cabelo e pelos em cartões em avatares de VR."
    ],
    "technologies": [
      "MSAA",
      "WebGL 2",
      "WebGPU",
      "OpenGL",
      "Direct3D"
    ],
    "libraries": [
      {
        "name": "NVIDIA Texture Tools",
        "ecosystem": "C++",
        "url": "https://github.com/castano/nvidia-texture-tools"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// Alpha-to-Coverage em 4x MSAA: alfa vira quantos samples o fragmento cobre.\nconst SAMPLES = 4;\nconst clamp01 = (x) => Math.min(1, Math.max(0, x));\n\n// Estreita a borda para cerca de 1 pixel em torno do corte.\n// fw é fwidth(alpha): quanto o alfa varia entre pixels vizinhos.\nfunction sharpen(alpha, cutoff, fw) {\n  return clamp01((alpha - cutoff) / Math.max(fw, 1e-4) + 0.5);\n}\n\n// Máscara ilustrativa: a GPU real escolhe o padrão de bits.\nfunction coverageMask(alpha) {\n  const n = Math.round(clamp01(alpha) * SAMPLES);\n  return (1 << n) - 1;\n}\n\nconst bits = (m) => m.toString(2).split('1').length - 1;\n\nconst a = sharpen(0.6, 0.5, 0.4); // (0.6 - 0.5) / 0.4 + 0.5 = 0.75\nconst mask = coverageMask(a);\nconsole.assert(bits(mask) === 3, 'esperado 3 de 4 samples');\n\n// Duas folhas com o mesmo alfa usam a mesma máscara: não acumulam.\nconst two = coverageMask(0.5) | coverageMask(0.5);\nconsole.assert(bits(two) === 2, 'cobertura continua em 50%');\n\nconsole.log(a.toFixed(2), bits(mask), bits(two));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Ative alpha-to-coverage no material de folhagem. Entrada: textura RGBA e render target com 4x MSAA. Saída: bordas suavizadas sem alpha blending e com depth write ligado. Critério: captura ampliada de uma borda mostra tons intermediários.",
    "aiAdvancedPrompt": "Implemente alpha-to-coverage para folhagem. Entradas: atlas RGBA, corte de alfa (padrão 0.5), MSAA 4x. No pipeline, ative alphaToCoverage e mantenha depth test e depth write, sem blending. No fragment shader, calcule a = clamp((alfa - corte) / max(fwidth(alfa), 0.0001) + 0.5, 0, 1). Gere cada mip do alfa preservando a fração de texels acima do corte do mip 0. Saídas: shader, configuração do pipeline e script de mips. Critério: a cobertura média a 5 e a 100 m difere menos de 5% e não há serrilhado em escada na borda.",
    "aiKeywords": [
      "A2C",
      "alpha test",
      "alpha-to-coverage",
      "MSAA",
      "coverage mask",
      "foliage",
      "fwidth",
      "mipmap coverage"
    ],
    "aiCaveats": [
      "Sem render target multisample a flag não suaviza nada; confira a contagem de samples.",
      "O alfa de saída precisa ser o alfa real; um discard antes com corte 0.5 apaga os níveis da borda abaixo do corte.",
      "O padrão da máscara varia entre GPUs, então não compare imagens pixel a pixel.",
      "Alfa gravado no alvo pode deixar o canvas transparente; force o canal ou use um canvas opaco."
    ],
    "tags": [
      "vegetação",
      "renderização",
      "shaders",
      "texturas",
      "gpu",
      "performance"
    ],
    "references": [
      {
        "title": "Anti-aliased Alpha Test: The Esoteric Alpha To Coverage",
        "url": "https://bgolus.medium.com/anti-aliased-alpha-test-the-esoteric-alpha-to-coverage-8b177335ae4f",
        "kind": "article",
        "sourceName": "Ben Golus",
        "verified": false
      },
      {
        "title": "Computing Alpha Mipmaps",
        "url": "https://www.ludicon.com/castano/blog/articles/computing-alpha-mipmaps/",
        "kind": "article",
        "sourceName": "Ignacio Castaño",
        "verified": true
      },
      {
        "title": "WebGPU",
        "url": "https://www.w3.org/TR/webgpu/",
        "kind": "docs",
        "sourceName": "W3C",
        "verified": false
      }
    ]
  },
  {
    "slug": "dithered-lod-transition",
    "name": "Dithered LOD Transition",
    "ptName": "Transição de LOD com dithering",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Troca de LOD em que cada pixel é descartado ou mantido por um padrão de ruído em espaço de tela, com os dois níveis se completando e sem usar transparência.",
    "technicalExplanation": "Durante a transição, os dois LODs são desenhados como geometria opaca. Um fator t vai de 0 a 1 e cada pixel tem um limiar n(x,y) em [0,1), vindo de matriz Bayer, blue noise ou hash. O LOD novo mantém o pixel se n < t. O antigo mantém se n >= t. Os testes são complementares: onde as silhuetas coincidem, cada pixel pertence a um único LOD, sem buracos nem sobreposição. O depth continua sendo escrito e não há ordenação de transparentes. O custo é desenhar duas malhas enquanto dura a faixa e usar descarte no fragment shader, que pode limitar o early-z. Em movimento, TAA suaviza o padrão. Sem filtro temporal, o pontilhado fica visível.",
    "howItWorks": "1. Escolha a faixa de distância ou tempo em que os dois LODs coexistem. 2. Calcule t dentro da faixa. Ex.: faixa de 40 m a 50 m, objeto a 42,5 m, t = 0,25. 3. No fragment shader, leia o limiar n pela posição do pixel na tela. Numa matriz Bayer 4x4 há 16 limiares, (i + 0,5)/16. 4. No LOD novo, descarte se n >= t. No antigo, descarte se n < t. 5. Com t = 0,25, cada bloco 4x4 mostra 4 pixels do LOD novo e 12 do antigo. 6. Fora da faixa, desenhe só um LOD, sem descarte.",
    "problemsSolved": [
      "Como evitar que a árvore mude de forma de repente quando a câmera se aproxima?",
      "Como fazer um fade entre dois modelos sem problemas de ordenação de transparência?"
    ],
    "whenToUse": [
      "Vegetação, rochas e props em que a troca de LOD é visível",
      "Pipelines deferred, onde blending alfa é difícil de encaixar",
      "Trocas entre malha e impostor com silhuetas diferentes"
    ],
    "whenNotToUse": [
      "Imagem sem filtro temporal e com pixels grandes, onde o pontilhado incomoda",
      "Cena já limitada por vértices ou draw calls, em que desenhar dois LODs pesa",
      "LODs que o geomorphing ou a geometria virtualizada já resolvem sem salto visível"
    ],
    "advantages": [
      "Mantém geometria opaca, com depth e sombras normais",
      "Não exige ordenar objetos nem buffer extra",
      "Funciona entre malhas com topologias sem correspondência"
    ],
    "limitations": [
      "Na faixa de transição o custo de vértices, draw calls e pixels sobe porque os dois LODs são desenhados",
      "Se os dois LODs usam padrões não complementares, surgem buracos ou pixels disputados",
      "Onde as silhuetas ou profundidades diferem, um LOD pode cobrir o outro e a mistura fica irregular",
      "Com TAA, o padrão pode gerar ruído ou rastro em folhas em movimento"
    ],
    "applications": [
      "Florestas e vegetação instanciada",
      "Props urbanos vistos de longe",
      "Troca para impostor em mundo aberto",
      "Fade de entrada e saída de objetos no streaming"
    ],
    "technologies": [
      "Unity LOD Group",
      "Unreal Engine",
      "GLSL",
      "HLSL"
    ],
    "libraries": [
      {
        "name": "Unity Graphics (SRP Core)",
        "ecosystem": "Unity",
        "url": "https://github.com/Unity-Technologies/Graphics"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Matriz Bayer 4x4: limiar por pixel em [0,1)\nconst bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];\nconst threshold = (x, y) => (bayer[(y % 4) * 4 + (x % 4)] + 0.5) / 16;\n\nconst fadeFactor = (d, start, end) =>\n  Math.min(1, Math.max(0, (d - start) / (end - start)));\n\n// true = o fragmento sobrevive\nconst keep = (x, y, t, isNewLod) =>\n  isNewLod ? threshold(x, y) < t : threshold(x, y) >= t;\n\nconst t = fadeFactor(42.5, 40, 50);\nlet novo = 0, antigo = 0;\nfor (let y = 0; y < 4; y++) {\n  for (let x = 0; x < 4; x++) {\n    const a = keep(x, y, t, true);\n    const b = keep(x, y, t, false);\n    console.assert(a !== b, 'cada pixel pertence a um LOD');\n    if (a) novo++;\n    if (b) antigo++;\n  }\n}\nconsole.assert(novo === 4 && antigo === 12);\nconsole.log(t, novo, antigo);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente crossfade de LOD com dithering no meu shader. Entradas: fator t de 0 a 1 e uma flag que indica LOD novo ou antigo. Saída: descarte por pixel com matriz Bayer 4x4 em coordenadas de tela. Os dois LODs devem usar testes complementares, sem buracos.",
    "aiAdvancedPrompt": "Adicione dithered LOD transition ao renderizador. Entradas: distâncias de início e fim da faixa e os dois LODs de cada objeto. Calcule t na CPU e envie por instância. No fragment shader, use limiar de Bayer ou blue noise por gl_FragCoord e testes complementares. Aplique o mesmo descarte no depth prepass. Defina o padrão das sombras à parte. Fora da faixa, desenhe um LOD sem variante com discard. Verifique com t = 0,25 que 25% dos pixels vêm do LOD novo e que malhas idênticas não mostram buracos.",
    "aiKeywords": [
      "LOD crossfade",
      "screen-door transparency",
      "dithered LOD",
      "unity_LODFade",
      "Bayer matrix",
      "blue noise",
      "alpha test"
    ],
    "aiCaveats": [
      "Use coordenadas de pixel do alvo de render. UV do objeto faz o padrão escalar com a distância",
      "O depth prepass precisa do mesmo descarte, senão o passe de cor com teste de igualdade deixa buracos",
      "Ruído diferente a cada frame pode confundir o TAA e aumentar o granulado",
      "Com t calculado só pela distância, um objeto parado na faixa fica pontilhado o tempo todo. Uma transição por tempo, com duração fixa, evita isso"
    ],
    "tags": [
      "performance",
      "renderização",
      "shaders",
      "vegetação",
      "malhas",
      "gpu"
    ],
    "references": [
      {
        "title": "Unpopping: Solving the Image-Space Blend Problem for Smooth Discrete LOD Transitions",
        "url": "https://www.cg.tuwien.ac.at/research/publications/2007/GIEGL-2007-UNP/",
        "kind": "paper",
        "sourceName": "TU Wien",
        "verified": true
      },
      {
        "title": "Make LOD transitions smooth in LOD Group",
        "url": "https://docs.unity.com/en-us/engine/current/manual/analysis/graphics-performance-profiling/lod/lod-group/lod-transitions-lod-group",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Common.hlsl (LODDitheringTransition)",
        "url": "https://github.com/Unity-Technologies/Graphics/blob/master/Packages/com.unity.render-pipelines.core/ShaderLibrary/Common.hlsl",
        "kind": "repo",
        "sourceName": "Unity Technologies",
        "verified": true
      }
    ]
  },
  {
    "slug": "procedural-scattering",
    "name": "Procedural Scattering",
    "ptName": "Distribuição procedural",
    "categorySlug": "geracao-procedural",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Distribui plantas, árvores e pedras sobre o terreno por regras de altura, inclinação e mapas de densidade, sem posicionar cada uma à mão.",
    "technicalExplanation": "O sistema separa candidatos de aceitação. Primeiro gera pontos bem espaçados, por grade com jitter ou Poisson disk. Depois calcula em cada ponto a densidade final, um valor de 0 a 1: d = máscara_altura × máscara_inclinação × mapa_pintado × ruído. O ponto vira instância se um número pseudoaleatório for menor que d. A inclinação é acos(n.y), com a normal n unitária e o eixo Y para cima. A semente depende da célula, então o mesmo mundo é recriado sem salvar cada posição, inclusive bloco a bloco. O custo cresce com o número de candidatos, área / célula², mesmo onde quase nada é aceito. Regras só de ponto não enxergam vizinhos: distância entre espécies e exclusão em volta de estradas exigem máscaras ou uma etapa extra.",
    "howItWorks": "1. Divide o terreno em células. Com célula de 4 m, 1 km² tem 62.500 candidatos.\n2. Sorteia a posição dentro da célula a partir de um hash das coordenadas. Restrito à metade central, o jitter garante 2 m entre pontos.\n3. Lê altura, normal e máscaras nesse ponto.\n4. Multiplica as regras. Exemplo: altura 1, inclinação 0,5, mapa 0,6 e ruído 1 dão d = 0,3.\n5. Aceita se o sorteio for menor que d. Com d = 0,3 em todo o km², saem cerca de 18.750 instâncias.\n6. Sorteia rotação e escala e envia as matrizes para instancing.",
    "problemsSolved": [
      "Como cobrir quilômetros de terreno com vegetação sem posicionar planta por planta?",
      "Como impedir que árvores apareçam em paredões, debaixo d'água ou acima da linha de neve?",
      "Como recriar a mesma floresta a cada carregamento sem salvar milhões de posições?"
    ],
    "whenToUse": [
      "Mundos abertos ou grandes terrenos com vegetação e detritos repetidos",
      "Terreno que ainda muda durante a produção e precisa redistribuir os objetos",
      "Geração em tempo de execução por blocos ao redor da câmera"
    ],
    "whenNotToUse": [
      "Cenas pequenas ou de composição, em que cada objeto é dirigido pelo artista",
      "Objetos que afetam gameplay e precisam de posição exata e revisada",
      "Layouts com estrutura rígida, como pomares ou mobiliário urbano alinhado a ruas"
    ],
    "advantages": [
      "Guarda regras, sementes e mapas em vez de uma lista de transformações",
      "Mudanças no terreno ou nas regras se propagam para todas as instâncias",
      "Cada célula é independente, o que permite paralelizar e gerar sob demanda"
    ],
    "limitations": [
      "Grade com jitter deixa um padrão visível quando o jitter é pequeno e gera aglomerados quando ele cobre a célula inteira",
      "Misturar metros do mundo com UV do mapa de densidade desloca ou estica a distribuição",
      "Hash com ponto flutuante na GPU pode divergir da CPU e separar o visual da colisão",
      "Espalhar não reduz o custo de desenhar: ainda são necessários instancing, culling e LOD"
    ],
    "applications": [
      "Florestas, arbustos e cobertura de solo em jogos de mundo aberto",
      "Pedras e detritos na base de encostas",
      "Paisagens para visualização de arquitetura",
      "Cenários de simulação e treinamento"
    ],
    "aiBasicPrompt": "Escreva em JavaScript uma função que receba um terreno (altura e normal por x,z), uma semente e o tamanho da célula em metros, e devolva posições de árvores filtradas por altura e inclinação máximas. A mesma semente deve gerar a mesma saída.",
    "aiAdvancedPrompt": "Implemente scattering procedural por blocos para um terreno com eixo Y para cima, em metros. Entradas: heightmap, mapa de densidade 0..1, bounds do bloco, semente, célula, faixa de altura e faixa de inclinação em graus com transição suave. Gere candidatos por grade com jitter, usando hash inteiro das coordenadas globais da célula. Saída: Float32Array de matrizes para instancing, com rotação em Y e escala aleatórias. Verifique: blocos vizinhos sem duplicatas nem falhas, distância mínima respeitada na borda, nenhuma instância fora das faixas e resultado idêntico em duas execuções.",
    "aiCaveats": [
      "Confira se a inclinação está em graus ou radianos e qual eixo da normal aponta para cima",
      "Math.random() sem semente muda a floresta a cada carregamento; use hash da célula",
      "Semear pelo índice da célula dentro do bloco repete o mesmo padrão em todos os blocos",
      "Ao descarregar blocos, libere geometrias e buffers de instância para evitar vazamento"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Unreal Engine"
    ],
    "libraries": [
      {
        "name": "fast_poisson",
        "ecosystem": "Rust",
        "url": "https://github.com/kromey/fast_poisson"
      }
    ],
    "languages": [
      "JavaScript",
      "HLSL",
      "C++"
    ],
    "codeExample": "// Terreno analítico: altura em metros e gradiente exato\nconst height = (x, z) => 20 + 15 * Math.sin(x / 40) * Math.cos(z / 40);\nconst slopeDeg = (x, z) => {\n  const dx = (15 / 40) * Math.cos(x / 40) * Math.cos(z / 40);\n  const dz = -(15 / 40) * Math.sin(x / 40) * Math.sin(z / 40);\n  return Math.atan(Math.hypot(dx, dz)) * 180 / Math.PI;\n};\n// Aleatório determinístico por célula\nconst rand = (i, j, k) => {\n  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1442695041);\n  h = Math.imul(h ^ (h >>> 13), 1274126177);\n  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;\n};\nfunction scatter(size, cell, density) {\n  const out = [];\n  for (let i = 0; i < size / cell; i++) {\n    for (let j = 0; j < size / cell; j++) {\n      // jitter na metade central da célula: distância mínima de cell / 2\n      const x = (i + 0.25 + 0.5 * rand(i, j, 0)) * cell;\n      const z = (j + 0.25 + 0.5 * rand(i, j, 1)) * cell;\n      if (height(x, z) > 30 || slopeDeg(x, z) > 18) continue;\n      if (rand(i, j, 2) < density) out.push({ x, z });\n    }\n  }\n  return out;\n}\nconst trees = scatter(200, 4, 0.6);\nlet min = Infinity;\nfor (const a of trees) for (const b of trees)\n  if (a !== b) min = Math.min(min, Math.hypot(a.x - b.x, a.z - b.z));\nconsole.assert(min >= 2, 'instâncias próximas demais');\nconsole.assert(trees.every(t => height(t.x, t.z) <= 30 && slopeDeg(t.x, t.z) <= 18));\nconsole.log(trees.length, 'árvores, distância mínima', min.toFixed(2), 'm');",
    "codeLanguage": "javascript",
    "visualDemoKey": "poisson-disk",
    "aiKeywords": [
      "rule-based placement",
      "density map",
      "procedural scattering",
      "jittered grid",
      "Poisson disk",
      "slope mask",
      "foliage placement"
    ],
    "tags": [
      "procedural",
      "vegetação",
      "terrenos",
      "amostragem",
      "ruído"
    ],
    "references": [
      {
        "title": "GPU-Based Run-Time Procedural Placement in 'Horizon: Zero Dawn'",
        "url": "https://www.gdcvault.com/play/1024120/GPU-Based-Run-Time-Procedural",
        "kind": "video",
        "sourceName": "GDC Vault, Jaap van Muijden (GDC 2017)",
        "verified": true
      },
      {
        "title": "Procedural Foliage Tool in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/procedural-foliage-tool-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Fast Poisson Disk Sampling in Arbitrary Dimensions",
        "url": "https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf",
        "kind": "paper",
        "sourceName": "Robert Bridson, SIGGRAPH 2007",
        "verified": true
      }
    ]
  },
  {
    "slug": "biome-rules",
    "name": "Biome Rules",
    "ptName": "Regras de Bioma",
    "categorySlug": "geracao-procedural",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Regras que decidem o bioma e as espécies de cada ponto do terreno a partir de clima, altitude, declive, umidade, solo e insolação.",
    "technicalExplanation": "O terreno vira um conjunto de campos amostrados por ponto (x, z): altitude, declive, umidade, temperatura, solo e insolação. Há dois níveis. O primeiro classifica o bioma, muitas vezes com um diagrama de Whittaker discretizado: uma tabela indexada por temperatura média e precipitação anual. O segundo calcula a adequação de cada espécie, por exemplo s = fT(temperatura) · fU(umidade) · fD(declive), com cada f entre 0 e 1. O produto garante o veto: um fator zero exclui a espécie. O valor de s controla a densidade ou a chance de plantio. O custo é O(pontos × espécies). Cortes rígidos criam fronteiras abruptas, por isso se usam faixas graduais e ruído de baixa frequência.",
    "howItWorks": "1) Gere ou importe o heightmap e derive o declive pelo gradiente. 2) Calcule temperatura e umidade. Exemplo: 20 °C ao nível do mar, menos 6,5 °C por km, dá 7 °C a 2000 m. 3) Consulte a tabela de biomas. 4) Para cada espécie do bioma, avalie as curvas. A 7 °C e umidade 0,4, um pinheiro ideal nesses valores recebe 1 e 1. Com declive de 30° numa rampa que cai de 25° a 40°, recebe (40 - 30) / 15 ≈ 0,67. 5) Distribua candidatos, por exemplo com Poisson disk, e aceite cada um com probabilidade s. 6) Resolva a competição: árvores grandes primeiro, depois arbustos e cobertura.",
    "problemsSolved": [
      "Como faço pinheiros aparecerem só na montanha e juncos só perto da água?",
      "Como povoar um mundo aberto sem pintar cada planta à mão?",
      "Como manter a vegetação coerente quando o relevo muda?"
    ],
    "whenToUse": [
      "Terrenos grandes em que a pintura manual não escala",
      "Mundos cujo relevo ainda muda durante a produção",
      "Geração procedural com várias espécies e transições entre climas"
    ],
    "whenNotToUse": [
      "Cenas pequenas ou jardins com composição definida à mão",
      "Níveis em que cada árvore tem função de gameplay ou de enquadramento"
    ],
    "advantages": [
      "Ao alterar o relevo, basta recalcular a distribuição",
      "Poucos parâmetros controlam muitas instâncias",
      "Com semente fixa, o resultado é reproduzível"
    ],
    "limitations": [
      "Declive e altitude dependem de unidades: heightmap normalizado sem escala em metros dá ângulos errados",
      "Limiares rígidos produzem faixas de vegetação que seguem as curvas de nível e trocam o bioma com pequenas mudanças de entrada",
      "Regras estáticas não simulam sucessão, sombra entre plantas nem dispersão de sementes"
    ],
    "applications": [
      "Florestas e campos em jogos de mundo aberto",
      "Ambientes de cinema e animação",
      "Simuladores de voo e de treinamento",
      "Visualização de paisagismo"
    ],
    "aiBasicPrompt": "Escreva uma função JavaScript que receba altitude (m), declive (graus) e umidade (0 a 1) e devolva o bioma e uma densidade de 0 a 1. Use faixas graduais. Teste: declive acima do limite deve dar densidade 0.",
    "aiAdvancedPrompt": "Implemente um sistema de biomas em JavaScript. Entradas: heightmap em metros, tamanho da célula em metros, mapa de umidade 0 a 1, temperatura ao nível do mar, semente e lista de espécies com faixas trapezoidais de temperatura, umidade e declive. Calcule o declive por diferenças centrais, a temperatura com gradiente de 6,5 °C por km e a adequação como produto dos fatores. Saída: lista de instâncias (espécie, x, z), com espaçamento mínimo por espécie. Critério: mesma semente gera a mesma lista, nenhuma instância tem adequação 0 e nenhum par viola o espaçamento.",
    "aiCaveats": [
      "Confirme o eixo vertical e a unidade do heightmap antes de calcular declive",
      "Insolação por orientação da encosta inverte entre os hemisférios norte e sul",
      "Use semente e coordenadas de mundo no ruído, senão surgem costuras entre tiles",
      "Os limiares gerados por IA são ilustrativos e não dados ecológicos"
    ],
    "technologies": [
      "Unreal Engine PCG",
      "Houdini"
    ],
    "libraries": [
      {
        "name": "PCG Biome Core",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-pcg-biome-core-and-sample-plugins-overview-guide-in-unreal-engine"
      }
    ],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "// Faixa trapezoidal: 0 fora de [a,d], 1 em [b,c]\nconst band = (x, [a, b, c, d]) =>\n  Math.max(0, Math.min(1, (x - a) / (b - a), (d - x) / (d - c)));\n\n// Limiares ilustrativos, ajuste por projeto\nconst species = {\n  pinheiro: { temp: [0, 5, 12, 18], moist: [0.1, 0.3, 0.6, 0.8], slope: [25, 40] },\n  carvalho: { temp: [8, 13, 22, 28], moist: [0.3, 0.5, 0.8, 0.9], slope: [15, 30] },\n};\n\nfunction suitability(rule, site) {\n  // gradiente térmico padrão: 6,5 °C a cada 1000 m\n  const temp = site.seaTemp - 0.0065 * site.elevation;\n  const [start, end] = rule.slope;\n  const slopeFit = Math.max(0, Math.min(1, (end - site.slope) / (end - start)));\n  return band(temp, rule.temp) * band(site.moisture, rule.moist) * slopeFit;\n}\n\nconst site = { seaTemp: 20, elevation: 2000, moisture: 0.4, slope: 30 };\nconst scores = Object.entries(species).map(([name, r]) => [name, suitability(r, site)]);\nconsole.assert(Math.abs(scores[0][1] - 2 / 3) < 1e-9, 'pinheiro deve dar 2/3');\nconsole.assert(scores[1][1] === 0, 'carvalho não tolera este local');\nconsole.log(scores);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "biome classification",
      "Whittaker diagram",
      "species suitability",
      "procedural vegetation",
      "slope and elevation mask",
      "moisture map",
      "ecosystem simulation"
    ],
    "tags": [
      "procedural",
      "vegetação",
      "terrenos",
      "ruído",
      "amostragem"
    ],
    "references": [
      {
        "title": "AutoBiomes: procedural generation of multi-biome landscapes",
        "url": "https://cgvr.cs.uni-bremen.de/papers/cgi20/AutoBiomes.pdf",
        "kind": "paper",
        "sourceName": "The Visual Computer",
        "verified": true
      },
      {
        "title": "Realistic Modeling and Rendering of Plant Ecosystems",
        "url": "https://graphics.stanford.edu/papers/ecosys/",
        "kind": "paper",
        "sourceName": "Stanford Graphics, SIGGRAPH 1998",
        "verified": true
      },
      {
        "title": "The Procedural World Generation of Far Cry 5",
        "url": "https://blog.playstation.com/2018/03/22/the-procedural-world-generation-of-far-cry-5/",
        "kind": "article",
        "sourceName": "PlayStation Blog",
        "verified": true
      }
    ]
  },
  {
    "slug": "ground-cover",
    "name": "Ground Cover",
    "ptName": "Cobertura de Solo",
    "categorySlug": "geracao-procedural",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Camada de vegetação baixa e detritos (trevo, samambaia, raízes, folhas caídas) instanciada sobre o terreno para esconder o solo liso e dar densidade ao sub-bosque.",
    "technicalExplanation": "O chão é dividido em camadas (samambaia, trevo, folhas caídas), cada uma com um mapa de densidade entre 0 e 1, derivado de pintura, inclinação, umidade ou material do terreno. Um padrão de limiares no plano do mundo converte densidade em pontos: a célula recebe uma instância quando a densidade supera o limiar. O padrão é determinístico, então o mesmo lugar gera a mesma planta quando a câmera volta. O custo cresce com raio² / espaçamento²: dobrar o raio ou reduzir o espaçamento à metade quadruplica os candidatos. Perto da câmera há geometria; longe, a textura do terreno precisa ter cor parecida. Folhas e frondes recortadas por alfa acumulam overdraw, que costuma pesar tanto quanto a contagem de triângulos.",
    "howItWorks": "1) Gere ou pinte um mapa de densidade por camada. 2) Percorra uma grade ancorada no mundo ao redor da câmera. 3) Compare a densidade acumulada com o limiar da célula para escolher no máximo uma camada. 4) Aplique jitter, rotação e escala a partir de um hash da célula. 5) Assente na altura e na normal do terreno e desenhe com instancing, com culling por blocos. Exemplo: com espaçamento de 0,5 m e raio de 30 m há cerca de π·30²/0,25 ≈ 11.300 células; densidade 0,4 resulta em cerca de 4.500 instâncias.",
    "problemsSolved": [
      "Como fazer o chão da floresta parar de parecer uma textura lisa?",
      "Como cobrir um mapa grande com plantas pequenas sem posicionar uma por uma?"
    ],
    "whenToUse": [
      "Câmera próxima do chão em floresta, campo ou pântano",
      "Terrenos grandes onde a colocação manual não é viável",
      "Transições entre materiais do terreno que precisam de volume para ficar naturais"
    ],
    "whenNotToUse": [
      "Vista aérea distante, em que a textura do terreno já resolve",
      "Hardware sem folga de fill rate para muitas camadas recortadas por alfa",
      "Cena pequena e autoral, em que poucas peças colocadas à mão dão mais controle"
    ],
    "advantages": [
      "Esconde repetição e emendas da textura do terreno",
      "Poucas malhas instanciadas cobrem áreas grandes",
      "Regras e mapas permitem repovoar o mundo quando o terreno muda"
    ],
    "limitations": [
      "Overdraw de cards sobrepostos, pior em ângulo rasante",
      "Pop-in na borda do raio sem fade ou transição de LOD",
      "Plantas flutuam ou afundam se a altura usada difere da malha renderizada",
      "Sombra individual de milhares de instâncias pequenas é cara"
    ],
    "applications": [
      "Sub-bosque de florestas em jogos de mundo aberto",
      "Camada de folhas caídas e raízes ao redor de troncos",
      "Visualização de paisagismo",
      "Cenários de cinema e produção virtual"
    ],
    "aiBasicPrompt": "Crie ground cover sobre um terreno com heightmap: três camadas (samambaia, trevo, folhas caídas) instanciadas ao redor da câmera. Entradas: heightmap e um mapa de densidade por camada. Saída: instâncias assentadas no terreno. Critério: afastar e voltar a câmera reproduz as mesmas posições.",
    "aiAdvancedPrompt": "Implemente ground cover em blocos ancorados no mundo. Entradas: heightmap, normais, mapa de densidade por camada, espaçamento, raio e semente. Selecione no máximo uma camada por célula com densidade acumulada contra um padrão de limiares; derive jitter, rotação e escala de um hash de (célula, semente). Rejeite inclinação acima de um limite. Desenhe com instancing, faça culling por bloco, faça fade por dithering na borda e libere os buffers de blocos descarregados. Critérios: resultado idêntico após ida e volta, memória estável em percurso longo e contagem de instâncias e draw calls exibida.",
    "aiCaveats": [
      "Semear o aleatório pelo índice no buffer muda as plantas quando a câmera anda; use a coordenada inteira da célula no mundo",
      "Confira unidades e eixo vertical ao amostrar o heightmap; o UV do mapa e a posição no mundo precisam coincidir",
      "Atualize o volume envolvente de cada bloco instanciado, ou o culling some com plantas visíveis",
      "Libere buffers e texturas dos blocos que saem do raio"
    ],
    "technologies": [
      "Unreal Engine Landscape Grass",
      "Instancing por GPU",
      "Mapas de densidade"
    ],
    "libraries": [
      {
        "name": "three.js (InstancedMesh)",
        "ecosystem": "npm",
        "url": "https://threejs.org/docs/#api/en/objects/InstancedMesh"
      }
    ],
    "languages": [
      "JavaScript",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Limiares 4x4 (Bayer), repetidos pelo mundo\nconst bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];\n// Fração de células de cada camada; a soma não passa de 1\nconst layers = [['fern', 0.125], ['clover', 0.25], ['leafLitter', 0.5]];\n\nfunction pickLayer(ix, iz) {\n  const cell = (((iz % 4) + 4) % 4) * 4 + (((ix % 4) + 4) % 4);\n  const t = (bayer[cell] + 0.5) / 16;\n  let start = 0;\n  for (const [name, density] of layers) {\n    // teste de dois lados: cada célula recebe no máximo uma camada\n    if (t >= start && t < start + density) return name;\n    start += density;\n  }\n  return 'empty';\n}\n\nconst count = {};\nfor (let iz = -4; iz < 4; iz++) {\n  for (let ix = -4; ix < 4; ix++) {\n    const name = pickLayer(ix, iz);\n    count[name] = (count[name] || 0) + 1;\n  }\n}\nconsole.assert(count.fern === 8 && count.clover === 16);\nconsole.assert(count.leafLitter === 32 && count.empty === 8);\nconsole.log(count);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "ground cover",
      "understory",
      "leaf litter",
      "foliage scattering",
      "density map",
      "instancing",
      "forest floor"
    ],
    "tags": [
      "vegetação",
      "terrenos",
      "procedural",
      "performance",
      "renderização"
    ],
    "references": [
      {
        "title": "GPU-Based Run-Time Procedural Placement in 'Horizon: Zero Dawn' (GDC 2017)",
        "url": "https://www.gdcvault.com/play/1024120/GPU-Based-Run-Time-Procedural",
        "kind": "video",
        "sourceName": "GDC Vault",
        "verified": true
      },
      {
        "title": "Grass Quick Start in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/grass-quick-start-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "rock-debris-scattering",
    "name": "Rock & Debris Scattering",
    "ptName": "Dispersão de rochas e detritos",
    "categorySlug": "geracao-procedural",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Espalha rochas, seixos, troncos e detritos sobre o terreno, com muitas peças pequenas e poucas grandes, agrupadas, inclinadas conforme o solo e parcialmente enterradas.",
    "technicalExplanation": "Cada peça é uma instância com posição, escala, rotação e afundamento calculados por regra. O tamanho segue uma distribuição assimétrica. Um modelo comum é a lei de potência truncada, em que o número de peças maiores que D cai aproximadamente com D^-a. Amostragem inversa: D = (Dmin^-a - u(Dmin^-a - Dmax^-a))^(-1/a), com u em [0,1). A posição vem de máscaras: declive (ângulo entre a normal n e a vertical), proximidade de penhascos e ruído. O agrupamento usa pontos pais (peças grandes) com filhos menores ao redor. O eixo vertical mistura up e n: normalize(lerp(up, n, k)). O enterramento desloca a peça contra n em uma fração da sua altura, o que esconde a junta com o solo e evita pedras flutuando.",
    "howItWorks": "1) Gere pontos candidatos para as peças grandes, com distância mínima entre elas. 2) Filtre por máscara de declive e bioma. 3) Sorteie o diâmetro: com Dmin=0,1 m, Dmax=2 m e a=2, u=0,5 dá 0,14 m, u=0,9 dá 0,31 m e u=0,99 dá 0,90 m. Só cerca de 3,8% passam de 0,5 m. 4) Ao redor de cada pedra grande, crie filhos menores, mais densos perto dela e do lado de baixo da encosta. 5) Sorteie o giro em torno do eixo e incline conforme a normal: k perto de 1 para troncos e lajes, menor para blocos. 6) Enterre uma fração da altura, por exemplo 30%. 7) Remova a vegetação sob a base de cada peça grande e desenhe tudo com instancing.",
    "problemsSolved": [
      "Como cobrir um vale de pedras sem posicionar cada uma à mão?",
      "Por que as pedras que espalhei parecem flutuar e ter todas o mesmo tamanho?"
    ],
    "whenToUse": [
      "Sopés de penhascos, leitos de rio, trilhas e chão de floresta que precisam de muitas peças repetidas.",
      "Mundos grandes em que o terreno muda e a distribuição precisa ser regerada.",
      "Para esconder transições duras entre terreno e rochas grandes."
    ],
    "whenNotToUse": [
      "Composições de destaque perto da câmera, em que cada pedra é posicionada por um artista.",
      "Detritos que precisam cair, rolar ou empilhar em tempo real: use simulação de corpos rígidos.",
      "Cascalho fino visto só de longe, que textura ou normal map resolvem com menos custo."
    ],
    "advantages": [
      "Poucas malhas geram muita variação por escala, rotação e afundamento.",
      "Resultado reproduzível quando a semente e as máscaras são fixas.",
      "Instâncias da mesma malha compartilham geometria e reduzem chamadas de desenho."
    ],
    "limitations": [
      "Sem teste de sobreposição, pedras se atravessam e pilhas parecem impossíveis, pois não há equilíbrio físico.",
      "Alinhar só pela normal de um ponto falha em peças longas: um tronco atravessa o relevo ou fica suspenso nas pontas.",
      "Milhares de peças pequenas pesam em memória, sombras e overdraw se não houver culling e LOD.",
      "Colisão gerada para cada seixo custa caro e prende personagens."
    ],
    "applications": [
      "Campos de tálus sob penhascos em jogos de mundo aberto.",
      "Leitos de rio e margens com seixos.",
      "Troncos caídos e galhos no chão de florestas.",
      "Entulho em cenários de ruína."
    ],
    "technologies": [
      "Instancing em GPU",
      "Heightfields",
      "Máscaras de terreno",
      "LOD"
    ],
    "libraries": [
      {
        "name": "Unreal Engine PCG",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-overview-for-unreal-engine"
      },
      {
        "name": "HeightField Scatter",
        "ecosystem": "Houdini",
        "url": "https://www.sidefx.com/docs/houdini/nodes/sop/heightfield_scatter.html"
      }
    ],
    "languages": [
      "JavaScript",
      "C++",
      "Python"
    ],
    "codeExample": "function stoneSize(u, dMin, dMax, a) {\n  const hi = dMin ** -a;\n  const lo = dMax ** -a;\n  return (hi - u * (hi - lo)) ** (-1 / a);\n}\n\nfunction place(ground, normal, height, buried, align) {\n  const up = [0, 1, 0];\n  const axis = up.map((c, i) => c + (normal[i] - c) * align);\n  const len = Math.hypot(...axis);\n  const dir = axis.map((c) => c / len);\n  const lift = height * (0.5 - buried);\n  const center = ground.map((c, i) => c + normal[i] * lift);\n  return { center, up: dir };\n}\n\nconst d = stoneSize(0.5, 0.1, 2, 2);\nconsole.assert(Math.abs(d - 0.14125) < 1e-4, \"median size\");\n\nconst rock = place([0, 0, 0], [0.6, 0.8, 0], 1, 0.3, 0.5);\nconsole.assert(Math.abs(rock.center[1] - 0.16) < 1e-9, \"buried 30%\");\nconsole.assert(Math.abs(Math.hypot(...rock.up) - 1) < 1e-9, \"unit axis\");\nconsole.log(d.toFixed(3), rock.center, rock.up);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Espalhe pedras sobre um heightfield. Entradas: altura e normal do terreno, semente, 3 malhas. Use muitas pequenas e poucas grandes, enterre 20 a 40% da altura e use instancing. Verifique que nenhuma base fica acima do solo.",
    "aiAdvancedPrompt": "Implemente um scatter determinístico de detritos sobre um heightfield em metros. Entradas: semente, máscara de densidade, declive máximo, Dmin, Dmax, expoente a, malhas com pivô e altura conhecidos. Sorteie D pela lei de potência truncada, coloque as peças grandes com distância mínima e gere filhos menores ao redor, deslocados encosta abaixo. Incline pela normal com fator k por tipo, some giro aleatório e enterre uma fração da altura. Saída: matrizes de instância por malha. Verifique: mesma semente gera o mesmo resultado, D sempre em [Dmin, Dmax] e a fração acima de 0,5 m confere com a fórmula.",
    "aiKeywords": [
      "boulder scattering",
      "size distribution",
      "debris scattering",
      "power law",
      "slope alignment",
      "ground embedding",
      "clustering",
      "instancing"
    ],
    "aiCaveats": [
      "Confira o eixo vertical e a unidade: Unreal usa Z e centímetros, Three.js usa Y por padrão.",
      "O deslocamento de enterramento depende do pivô: pivô na base e pivô no centro pedem contas diferentes.",
      "Aplicar escala não uniforme com rotação na ordem errada distorce a peça. Componha como translação, rotação e escala.",
      "Ao regerar blocos do terreno, use semente por célula e libere os buffers de instância antigos."
    ],
    "tags": [
      "procedural",
      "terrenos",
      "geometria",
      "amostragem",
      "vegetação",
      "performance"
    ],
    "references": [
      {
        "title": "Procedural Generation of Rock Piles using Aperiodic Tiling",
        "url": "https://diglib.eg.org/handle/10.2312/CGF.v28i7pp1801-1809",
        "kind": "paper",
        "sourceName": "Eurographics Digital Library",
        "verified": true
      },
      {
        "title": "HeightField Scatter",
        "url": "https://www.sidefx.com/docs/houdini/nodes/sop/heightfield_scatter.html",
        "kind": "docs",
        "sourceName": "SideFX",
        "verified": true
      },
      {
        "title": "Procedural Content Generation Overview for Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/procedural-content-generation-overview-for-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "terrain-blending",
    "name": "Terrain Blending",
    "ptName": "Mistura de Malha com Terreno",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Suaviza a junção entre um mesh (rocha, tronco) e o terreno, misturando cor e normal do solo na base do objeto conforme a distância até o chão.",
    "technicalExplanation": "Dois meshes que se cruzam mostram uma linha dura porque cor, normal e rugosidade mudam de um pixel para o outro. O shader do objeto calcula um peso w pela proximidade do chão e interpola os atributos até os do terreno. Na via por altura, d = z do pixel - H(x, y), a altura do terreno naquele ponto, e w = 1 - smoothstep(0, largura, d). H e o material do solo vêm de texturas em espaço de mundo, como uma Runtime Virtual Texture, ou de um heightmap. Na via por profundidade, compara-se a profundidade do terreno já desenhado com a do fragmento. É simples, mas mede ao longo do raio de visão: sobre chão plano, 0,1 m de altura vira 0,1 m visto de cima e 0,2 m com a câmera 30 graus acima do horizonte, então a faixa muda com a câmera. Misturar a normal é tão importante quanto misturar a cor.",
    "howItWorks": "1. Desenhe o terreno primeiro e grave altura, cor e normal numa textura vista de cima (ou reutilize o heightmap e as camadas). 2. No shader do objeto, use a posição de mundo XY para ler esses dados. 3. Calcule d = z - H e t = clamp(d / largura, 0, 1). 4. w = 1 - t²(3 - 2t). 5. Interpole cor e rugosidade com w; interpole a normal e renormalize. Exemplo: H = 10,0 m, z = 10,1 m, largura 0,4 m. t = 0,25, w = 0,844. Com albedo 0,5 na rocha e 0,2 no solo, o pixel fica em 0,247.",
    "problemsSolved": [
      "Como faço uma rocha parecer enterrada no chão em vez de pousada em cima dele?",
      "Como tiro a linha dura onde o tronco atravessa o terreno?"
    ],
    "whenToUse": [
      "Rochas, raízes, troncos e ruínas fincados em terreno com material em camadas",
      "Cenas com muitos objetos espalhados, onde pintar cada junção à mão não escala",
      "Terreno editável, em que a junção deve se ajustar sozinha"
    ],
    "whenNotToUse": [
      "Objetos móveis que se afastam do chão e não devem receber o material dele",
      "Junções entre objetos quaisquer onde não há um campo de altura para consultar",
      "Arte estilizada em que o contorno nítido é intencional"
    ],
    "advantages": [
      "Esconde a costura sem modelar nem pintar transições",
      "Funciona com o mesmo asset em vários biomas, pois lê o solo local",
      "A variante por altura não depende do ângulo da câmera"
    ],
    "limitations": [
      "H(x, y) guarda uma altura por ponto: cavernas, saliências e pontes recebem o solo errado",
      "Projeção de cima estica a textura em faces verticais; larguras grandes pedem triplanar",
      "A variante por profundidade varia com o ângulo e falha onde a cópia de profundidade não contém o terreno",
      "Só muda o sombreamento: a geometria e a silhueta continuam se cruzando"
    ],
    "applications": [
      "Rochas e detritos em mundos abertos",
      "Base de árvores em florestas",
      "Estradas e trilhas sobre o terreno",
      "Fundações de construções e ruínas"
    ],
    "aiBasicPrompt": "Adicione terrain blending ao shader do meu mesh de rocha. Entradas: posição de mundo, altura, cor e normal do terreno em texturas vistas de cima, largura de 0,4 m. Saída: cor e normal misturadas. Critério: na base o pixel é igual ao solo e acima de 0,4 m é igual à rocha.",
    "aiAdvancedPrompt": "Implemente mesh-terrain blending por altura no shader do objeto. Entradas: heightmap, albedo, normal e rugosidade do terreno com origem e escala em mundo; atributos do objeto; parâmetros largura (m), ruído da borda e força da normal. Calcule d = z - H(xy), w = 1 - smoothstep(0, largura, d), some ruído em espaço de mundo a d e renormalize a normal. Ofereça um depth blend com dithering como alternativa e documente as diferenças. Saída: shader e um modo de depuração que mostre w. Critério: com ruído zero, w = 1 em d <= 0, w = 0 em d >= largura e resultado idêntico ao girar a câmera.",
    "aiCaveats": [
      "Confira o eixo vertical e as unidades: Y para cima e Z para cima trocam as coordenadas de amostragem",
      "Heightmap em 8 bits cria degraus na faixa; use 16 bits ou float",
      "Cuidado com o meio texel e a escala ao converter XY de mundo em UV, senão a altura desloca em encostas",
      "Depth blend por transparência em rocha opaca traz erros de ordenação; prefira dithering"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "Unreal Engine"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const clamp = (x) => Math.min(1, Math.max(0, x));\nconst mix = (a, b, w) => a + (b - a) * w;\n\n// Peso do solo: 1 no chão, 0 acima da faixa de transição\nfunction groundWeight(z, terrainZ, width) {\n  const t = clamp((z - terrainZ) / width);\n  return 1 - t * t * (3 - 2 * t);\n}\n\nfunction blendNormal(n, g, w) {\n  const v = n.map((c, i) => mix(c, g[i], w));\n  const len = Math.hypot(...v);\n  return v.map((c) => c / len);\n}\n\nconst w = groundWeight(10.1, 10.0, 0.4);\nconst albedo = mix(0.5, 0.2, w);\nconst normal = blendNormal([1, 0, 0], [0, 0, 1], w);\n\nconsole.assert(Math.abs(w - 0.84375) < 1e-9, 'peso');\nconsole.assert(Math.abs(albedo - 0.246875) < 1e-9, 'albedo');\nconsole.assert(Math.abs(Math.hypot(...normal) - 1) < 1e-9, 'normal unitária');\nconsole.assert(Math.abs(normal[2] / normal[0] - w / (1 - w)) < 1e-9, 'direção da normal');\nconsole.log(w.toFixed(3), albedo.toFixed(3), normal.map((c) => c.toFixed(2)));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "mesh-terrain blending",
      "depth blend",
      "height blend",
      "runtime virtual texture",
      "world height",
      "dithering",
      "normal blending"
    ],
    "tags": [
      "terrenos",
      "shaders",
      "materiais",
      "renderização",
      "texturas"
    ],
    "references": [
      {
        "title": "Runtime Virtual Texturing in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/runtime-virtual-texturing-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Runtime Virtual Texturing Quick Start in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/runtimevirtual-texturing-quick-start-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "landscape-layers",
    "name": "Landscape Layers",
    "ptName": "Camadas de terreno",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Pinta um terreno com várias camadas de material, como grama, rocha e areia, usando um mapa de pesos que diz quanto de cada uma aparece em cada ponto.",
    "technicalExplanation": "Cada camada tem seu material repetido em alta frequência (albedo, normal, rugosidade). Um splat map (weight map) cobre o terreno em baixa resolução e guarda um peso de 0 a 1 por camada, uma por canal; uma textura RGBA leva 4. No shader, cor = Σ(wᵢ · cᵢ) / Σwᵢ, em cada pixel. No weight blend os pesos somam 1 e a ordem não importa; no alpha blend cada camada cobre as anteriores. O custo cresce com o número de camadas amostradas no pixel: 4 camadas com 3 texturas cada dão 12 amostras, além do splat map. Por isso os motores limitam ou dividem as camadas: no Unity URP são 4 por passe, e no Unreal cada componente do terreno compila só as camadas que usa.",
    "howItWorks": "1. Cada material é amostrado com UVs repetidas, por exemplo um ladrilho a cada 4 m. 2. O splat map é amostrado com UVs que cobrem o terreno uma única vez. 3. O pincel aumenta o peso de uma camada e reduz os demais para a soma continuar 1. 4. O shader multiplica cada amostra pelo seu peso e soma. Exemplo: pesos 0,5 grama, 0,3 rocha e 0,2 areia, com vermelho 0,10, 0,30 e 0,60, dão 0,05 + 0,09 + 0,12 = 0,26. Pintar +0,4 de rocha leva a rocha a 0,7 e multiplica as outras por 0,3/0,7.",
    "problemsSolved": [
      "Como pintar grama, terra e rocha no mesmo terreno sem criar uma textura única gigante?",
      "Como fazer a passagem entre areia e grama sem uma emenda dura?"
    ],
    "whenToUse": [
      "Terrenos grandes em que o artista pinta onde cada material aparece",
      "Superfícies com poucos materiais repetidos que variam de área para área",
      "Quando regras de altura e inclinação precisam gerar a distribuição dos materiais"
    ],
    "whenNotToUse": [
      "Objetos pequenos com UVs únicas, em que uma textura pintada direto resolve",
      "Terreno de um só material, em que o splat map e o laço de camadas só somam custo"
    ],
    "advantages": [
      "Reaproveita texturas repetidas e guarda só os pesos por posição",
      "A distribuição pode ser repintada sem refazer texturas",
      "Os mesmos pesos podem guiar a vegetação e os sons de passos"
    ],
    "limitations": [
      "A mistura linear entre fotos diferentes gera faixas lavadas; use alturas por camada para recortar a transição",
      "O splat map tem poucos texels por metro, então bordas finas ficam borradas ou em degraus",
      "UVs projetadas de cima esticam em encostas íngremes; triplanar corrige, com até 3 vezes mais amostras",
      "Misturar normais por média suaviza o relevo na transição e encurta o vetor; renormalizar corrige só o comprimento"
    ],
    "applications": [
      "Terrenos de mundo aberto em jogos",
      "Caminhos de terra e trilhas sobre grama",
      "Transição entre praia, campo e montanha",
      "Neve ou lama cobrindo áreas do mapa"
    ],
    "technologies": [
      "Unreal Engine Landscape",
      "Unity Terrain",
      "GLSL",
      "HLSL"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Mistura de 3 camadas em um texel do terreno\nconst layers = [\n  { name: \"grama\", albedo: [0.10, 0.25, 0.05] },\n  { name: \"rocha\", albedo: [0.30, 0.28, 0.26] },\n  { name: \"areia\", albedo: [0.60, 0.50, 0.30] },\n];\nfunction paint(weights, target, amount) {\n  // weight blend: a camada pintada ganha, as outras encolhem na mesma proporção\n  const old = weights[target];\n  const next = Math.min(1, old + amount);\n  const scale = old < 1 ? (1 - next) / (1 - old) : 0;\n  return weights.map((w, i) => (i === target ? next : w * scale));\n}\nfunction blend(weights) {\n  const sum = weights.reduce((a, b) => a + b, 0);\n  return [0, 1, 2].map((c) =>\n    layers.reduce((acc, l, i) => acc + l.albedo[c] * weights[i], 0) / sum\n  );\n}\nconst weights = [0.5, 0.3, 0.2];\nconst color = blend(weights);\nconsole.assert(Math.abs(color[0] - 0.26) < 1e-9, \"vermelho\");\nconsole.assert(Math.abs(color[1] - 0.309) < 1e-9, \"verde\");\nconst painted = paint(weights, 1, 0.4);\nconsole.assert(Math.abs(painted[1] - 0.7) < 1e-9, \"rocha\");\nconsole.assert(Math.abs(painted.reduce((a, b) => a + b) - 1) < 1e-9, \"soma\");\nconsole.log(color, painted);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um shader de terreno que misture grama, rocha e areia com um splat map RGB. Entradas: 3 texturas de albedo repetidas, o splat map e a escala do ladrilho. Saída: cor = soma ponderada dividida pela soma dos pesos. Critério: texel com peso 1 em um canal mostra só aquela camada.",
    "aiAdvancedPrompt": "Implemente landscape layers com 4 camadas. Entradas: splat map RGBA em dados lineares, arrays de albedo (sRGB), normal e ORM, escala de ladrilho em metros por camada e um mapa de altura por camada. Calcule UVs de ladrilho pela posição no mundo e UVs do splat map de 0 a 1 sobre o terreno. Faça height blend com parâmetro de contraste, normalize os pesos, proteja contra soma zero e renormalize a normal final. Saídas: albedo, normal, rugosidade. Critério: pesos somam 1 em todo pixel, não há áreas pretas e um modo de depuração mostra cada canal isolado.",
    "aiKeywords": [
      "splat map",
      "terrain splatting",
      "weight map",
      "texture splatting",
      "paint layers",
      "height blend",
      "alphamap"
    ],
    "aiCaveats": [
      "Carregue o splat map como dado linear; decodificação sRGB distorce os pesos",
      "Trate a soma de pesos zero, senão a divisão gera NaN ou pixels pretos",
      "Conte as texturas por shader: WebGL2 garante apenas 16 unidades no fragment shader, então use texture arrays",
      "UVs de ladrilho e UVs do splat map usam escalas diferentes e não podem ser trocadas"
    ],
    "tags": [
      "terrenos",
      "materiais",
      "texturas",
      "shaders",
      "pbr"
    ],
    "references": [
      {
        "title": "Terrain Texture Compositing by Blending in the Frame-Buffer (Charles Bloom)",
        "url": "http://www.cbloom.com/3d/techdocs/splatting.txt",
        "kind": "article",
        "sourceName": "cbloom.com",
        "verified": true
      },
      {
        "title": "Landscape Materials in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/landscape-materials-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Terrain Layers",
        "url": "https://docs.unity.com/en-us/engine/current/manual/creating-environments/script-terrain/terrain-textures/class-terrain-layer",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  }
];
