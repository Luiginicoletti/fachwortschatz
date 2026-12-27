import type { SeedConcept } from "./types";

export const CONCEPTS_PART_17: SeedConcept[] = [
  {
    "slug": "hlod",
    "name": "Hierarchical Level of Detail",
    "ptName": "Nível de detalhe hierárquico",
    "acronym": "HLOD",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Funde grupos de objetos vizinhos em uma única malha simplificada (proxy) para a vista distante, reduzindo chamadas de desenho e triângulos.",
    "technicalExplanation": "LOD comum troca a malha de cada objeto, mas 1000 objetos distantes continuam custando 1000 itens para testar e desenhar. O HLOD organiza a cena em árvore: cada nó interno guarda um proxy que representa todos os seus descendentes, com geometria fundida e simplificada e, em geral, materiais assados em um só. Cada nó tem um erro geométrico em metros. Projetado na tela: erroPx = erro × alturaPx / (2 × distância × tan(fov/2)). Se erroPx fica dentro do limite, desenha o proxy e ignora a subárvore; senão, desce aos filhos. O desenho é sempre um corte da árvore. O custo extra é memória e disco para os proxies e tempo de build offline, repetido quando o conteúdo muda.",
    "howItWorks": "1. Offline, agrupe objetos próximos (grade, octree ou clusters manuais). 2. Para cada grupo, funda as malhas, simplifique e asse os materiais em um atlas. 3. Guarde o erro geométrico do proxy e repita nos níveis acima. 4. Em execução, percorra a árvore a partir da raiz comparando o erro em pixels com o limite. Exemplo com tela de 1080 px, fov de 60° e limite de 16 px: um bairro com erro de 8 m visto a 1000 m projeta 7,5 px e vira 1 desenho. A 300 m projeta 25 px, então abre em 4 grupos de erro 1 m. A 50 m cada grupo projeta 19 px e abre em 25 prédios, 100 desenhos no total.",
    "problemsSolved": [
      "Como mostrar uma cidade inteira no horizonte sem milhares de chamadas de desenho?",
      "Como manter algo visível onde os objetos originais ainda não foram carregados?"
    ],
    "whenToUse": [
      "Mundos abertos, cidades e plantas industriais com muitos objetos estáticos vistos de longe",
      "Dados geoespaciais grandes demais para a memória, transmitidos por blocos",
      "Cenas em que o LOD por objeto já existe e as chamadas de desenho continuam altas"
    ],
    "whenNotToUse": [
      "Objetos que se movem, abrem ou quebram individualmente",
      "Cenas pequenas, em que a câmera nunca se afasta dos grupos",
      "Muitas cópias da mesma malha que o instancing já desenha em poucas chamadas"
    ],
    "advantages": [
      "Um grupo inteiro vira uma chamada de desenho com um material",
      "Menos nós para testar no culling e na seleção de LOD",
      "O proxy serve de substituto enquanto o conteúdo detalhado não está na memória"
    ],
    "limitations": [
      "O proxy fundido é cortado e sombreado como um bloco: não dá para esconder um só objeto",
      "Instâncias viram geometria duplicada no proxy e os atlas assados ocupam memória e disco",
      "Editar, mover ou destruir um objeto deixa o proxy desatualizado até o novo build",
      "A troca entre proxy e filhos causa salto visível se não houver limite de erro baixo, histerese ou transição"
    ],
    "applications": [
      "Skylines e quarteirões distantes em jogos de mundo aberto",
      "Cidades 3D e fotogrametria em mapas com 3D Tiles",
      "Visualização de plantas industriais e modelos CAD grandes",
      "Representação de células não carregadas em world streaming"
    ],
    "technologies": [
      "Unreal Engine",
      "3D Tiles",
      "CesiumJS"
    ],
    "libraries": [
      {
        "name": "CesiumJS",
        "ecosystem": "JavaScript",
        "url": "https://github.com/CesiumGS/cesium"
      },
      {
        "name": "3DTilesRendererJS",
        "ecosystem": "JavaScript / Three.js",
        "url": "https://github.com/NASA-AMMOS/3DTilesRendererJS"
      }
    ],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "// HLOD: escolhe o corte da árvore pelo erro em pixels\nconst alturaPx = 1080, fov = Math.PI / 3, maxErroPx = 16;\nconst k = alturaPx / (2 * Math.tan(fov / 2));\nconst predio = () => ({ erro: 0, filhos: [] });\nconst grupo = () => ({ erro: 1, filhos: Array.from({ length: 25 }, predio) });\nconst bairro = { erro: 8, filhos: Array.from({ length: 4 }, grupo) };\n\n// devolve o número de malhas desenhadas (uma chamada cada)\nfunction desenhar(no, distancia) {\n  const erroPx = (no.erro * k) / distancia;\n  if (no.filhos.length === 0 || erroPx <= maxErroPx) return 1;\n  return no.filhos.reduce((n, f) => n + desenhar(f, distancia), 0);\n}\n\nconst longe = desenhar(bairro, 1000);\nconst medio = desenhar(bairro, 300);\nconst perto = desenhar(bairro, 50);\nconsole.assert(longe === 1 && medio === 4 && perto === 100);\nconsole.log({ longe, medio, perto });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente HLOD para objetos estáticos: agrupe por células de grade, gere um proxy fundido e simplificado por célula e exiba o proxy ou os originais conforme a distância. Mostre as chamadas de desenho antes e depois.",
    "aiAdvancedPrompt": "Crie um pipeline HLOD. Entradas: lista de malhas estáticas com transformações e materiais, tamanho da célula, altura da tela, fov e erro máximo em pixels. Offline: monte uma quadtree, funda e simplifique cada nó, asse as cores em um atlas e grave o erro geométrico em metros. Em execução: percorra a árvore, calcule o erro em pixels pela distância até o volume envolvente, aplique histerese e só oculte o pai quando todos os filhos estiverem carregados. Verifique: nenhum objeto aparece duas vezes ou some, e a vista distante usa no máximo uma chamada por nó selecionado.",
    "aiKeywords": [
      "HLOD",
      "proxy mesh",
      "3D Tiles",
      "screen-space error",
      "geometric error",
      "mesh merging",
      "World Partition"
    ],
    "aiCaveats": [
      "Aplique a transformação de mundo antes de fundir, incluindo a matriz normal e a inversão de winding em escala negativa",
      "Meça a distância até o volume envolvente do nó; usar o centro atrasa o refinamento de grupos grandes",
      "Mantenha o erro geométrico na mesma unidade da distância, e o do pai maior que o dos filhos",
      "Libere os buffers e texturas dos blocos descarregados para não vazar memória de GPU"
    ],
    "tags": [
      "performance",
      "geometria",
      "malhas",
      "renderização",
      "carregamento",
      "web-3d"
    ],
    "references": [
      {
        "title": "3D Tiles Specification",
        "url": "https://github.com/CesiumGS/3d-tiles/blob/main/specification/README.adoc",
        "kind": "docs",
        "sourceName": "Cesium / OGC",
        "verified": true
      },
      {
        "title": "World Partition - Hierarchical Level of Detail in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-hierarchical-level-of-detail-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "virtual-geometry",
    "name": "Virtual Geometry",
    "ptName": "Geometria virtualizada",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Divide malhas densas em clusters com vários níveis de detalhe e, a cada quadro, carrega e desenha só os necessários para o erro ficar abaixo de um pixel.",
    "technicalExplanation": "A malha vira um DAG de clusters (no Nanite, até 128 triângulos cada). Cada nível agrupa clusters vizinhos, simplifica o grupo com a borda travada e o corta em novos clusters. Os grupos mudam entre níveis, então nenhuma borda fica travada para sempre. Cada nó guarda um erro que só cresce em direção à raiz. Um cluster é desenhado se o erro dele projetado na tela cabe no limite e o erro do pai não cabe: errorPx ≈ erro · H / (2 · d · tan(fov/2)). Como o teste é local e monotônico, a GPU avalia clusters em paralelo e obtém um corte sem frestas. O custo passa a seguir os pixels da tela mais do que os triângulos da cena.",
    "howItWorks": "Offline: a malha é dividida em clusters, depois agrupada, simplificada para cerca de metade e redividida até sobrar a raiz. Exemplo: 4 clusters de 128 (512 triângulos) viram 256 triângulos em 2 clusters. Em execução: a GPU escolhe o corte pelo erro, descarta o que está fora da câmera ou oculto (Hi-Z em duas passagens), rasteriza IDs num visibility buffer (triângulos pequenos por software, em compute) e aplica os materiais depois. Páginas de geometria ausentes são pedidas ao disco. Com erro de 0,01 m, 1080p e fov 60°, a 10 m dá 0,94 px e o nível simplificado serve; a 5 m dá 1,87 px e ele não serve.",
    "problemsSolved": [
      "Como mostrar modelos de milhões de polígonos sem criar cada LOD à mão?",
      "Como evitar o salto visível quando um objeto troca de nível de detalhe?",
      "Como usar cenas cuja geometria não cabe inteira na memória da GPU?"
    ],
    "whenToUse": [
      "Cenas com muitos assets densos, como escaneamentos e esculturas de alta resolução",
      "Mundos grandes em que o mesmo objeto aparece muito perto e muito longe",
      "Motor que já oferece o recurso, como o Nanite no Unreal Engine 5"
    ],
    "whenNotToUse": [
      "Cenas com poucos triângulos, em que o custo fixo do pipeline não se paga",
      "Alvos sem suporte, como renderização forward, VR estéreo ou MSAA no Nanite",
      "Conteúdo translúcido ou com morph targets, que o Nanite não aceita"
    ],
    "advantages": [
      "O detalhe varia dentro do mesmo objeto, sem trocar a malha inteira",
      "O custo de desenho cresce pouco com a densidade dos assets",
      "Só a geometria visível no nível pedido precisa estar na memória"
    ],
    "limitations": [
      "Folhagem, fios e superfícies porosas simplificam mal e geram muito overdraw",
      "Deformação por World Position Offset é limitada e precisa de um deslocamento máximo para o culling",
      "Ray tracing usa por padrão uma malha fallback, que pode divergir da geometria rasterizada",
      "Escrever um renderizador próprio exige simplificador, construção do DAG, streaming e rasterizador"
    ],
    "applications": [
      "Jogos com cenários de fotogrametria",
      "Produção virtual e cinema em tempo real",
      "Visualização de arquitetura e de modelos CAD pesados",
      "Visualização de patrimônio digitalizado"
    ],
    "technologies": [
      "Unreal Engine",
      "Nanite",
      "Vulkan",
      "DirectX 12",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "meshoptimizer",
        "ecosystem": "C/C++",
        "url": "https://github.com/zeux/meshoptimizer"
      }
    ],
    "languages": [
      "C++",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// Erro geométrico (m) projetado em pixels, para câmera perspectiva\nfunction errorPx(error, dist, screenH = 1080, fovY = Math.PI / 3) {\n  return (error * screenH) / (2 * dist * Math.tan(fovY / 2));\n}\n\n// Cada cluster guarda o próprio erro e o erro do grupo que o simplificou\nconst clusters = [\n  { id: 'A', tris: 128, error: 0, parentError: 0.01 },\n  { id: 'B', tris: 128, error: 0, parentError: 0.01 },\n  { id: 'C', tris: 128, error: 0, parentError: 0.01 },\n  { id: 'D', tris: 128, error: 0, parentError: 0.01 },\n  { id: 'E', tris: 128, error: 0.01, parentError: Infinity },\n  { id: 'F', tris: 128, error: 0.01, parentError: Infinity },\n];\n\n// O corte: fino o bastante, mas o pai ainda não é\nfunction selectCut(dist, limitPx = 1) {\n  return clusters.filter((c) =>\n    errorPx(c.parentError, dist) > limitPx && errorPx(c.error, dist) <= limitPx);\n}\n\nconst near = selectCut(5).map((c) => c.id).join('');\nconst far = selectCut(10).map((c) => c.id).join('');\nconsole.assert(near === 'ABCD', 'perto: nível fino');\nconsole.assert(far === 'EF', 'longe: nível simplificado');\nconsole.log(near, far, errorPx(0.01, 10).toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Explique como ativar Nanite nas malhas estáticas do meu projeto Unreal Engine 5. Entrada: lista de assets com contagem de triângulos e material. Saída: quais ativar, quais deixar de fora e por quê. Verifique no modo de visualização do Nanite que os escolhidos não caem na malha fallback.",
    "aiAdvancedPrompt": "Implemente um protótipo de geometria virtualizada. Entradas: malha indexada, limite de erro em pixels (padrão 1), resolução e fov. Offline: clusters de até 128 triângulos, grupos de vizinhos, simplificação para 50% com borda do grupo travada, redivisão e erro monotônico por grupo. Em execução: selecione em compute os clusters com parentError projetado > limite e clusterError projetado <= limite. Saída: DAG serializado e lista de clusters visíveis. Critério: nenhuma fresta em qualquer distância, teste que confirme erro do pai >= erro do filho e contagem de triângulos que caia com a distância.",
    "aiKeywords": [
      "Nanite",
      "virtualized geometry",
      "cluster DAG",
      "screen-space error",
      "meshlet",
      "visibility buffer",
      "geometry streaming",
      "software rasterization"
    ],
    "aiCaveats": [
      "Compare o erro projetado com o limite na mesma unidade: erro em metros precisa da distância, do fov e da altura da tela",
      "Todos os clusters de um grupo precisam usar o mesmo erro e a mesma esfera na decisão, senão surgem frestas",
      "Meça a distância até a esfera envolvente e trate câmera dentro dela para não dividir por zero",
      "A lista de recursos suportados pelo Nanite muda entre versões do Unreal; confira a documentação da versão usada"
    ],
    "tags": [
      "performance",
      "gpu",
      "geometria",
      "malhas",
      "renderização",
      "carregamento",
      "pipeline"
    ],
    "references": [
      {
        "title": "Nanite: A Deep Dive (Karis, Stubbe, Wihlidal, SIGGRAPH 2021)",
        "url": "https://advances.realtimerendering.com/s2021/Karis_Nanite_SIGGRAPH_Advances_2021_final.pdf",
        "kind": "paper",
        "sourceName": "Advances in Real-Time Rendering",
        "verified": true
      },
      {
        "title": "Nanite Virtualized Geometry in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/nanite-virtualized-geometry-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "meshlets",
    "name": "Meshlets & Cluster Culling",
    "ptName": "Meshlets e culling por cluster",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Divide a malha em pequenos grupos de triângulos, cada um com limites próprios, para a GPU descartar os grupos invisíveis antes de rasterizar.",
    "technicalExplanation": "Um meshlet é um bloco com teto de vértices e triângulos (a NVIDIA sugere 64 e 126), com índices locais de 8 bits que apontam para uma lista de vértices. Cada bloco guarda uma esfera envolvente e um cone de normais: eixo médio e cutoff = sin(α), onde α é o maior desvio entre uma normal e o eixo. Com v = centro - câmera e raio r, todos os triângulos estão de costas se dot(v, eixo) ≥ cutoff·|v| + r. A esfera também serve para testes de frustum e de oclusão. O custo do culling cresce com o número de meshlets, e o ganho depende de quantos são rejeitados. Se as normais do bloco divergem 90° ou mais do eixo, o cone não descarta nada.",
    "howItWorks": "1) Offline, agrupe triângulos vizinhos respeitando os limites. Uma malha de 1.000.000 de triângulos gera pelo menos 7.937 meshlets de 126. 2) Calcule esfera e cone de cada um. 3) Em runtime, um task shader ou compute shader testa cada meshlet contra o frustum, o cone e, se houver, o Hi-Z. 4) Só os sobreviventes seguem para o mesh shader ou viram draws indiretos. Exemplo do cone: com α = 30°, cutoff = 0,5. Ignorando o raio, um meshlet com dot(v/|v|, eixo) = 0,7 é descartado, e um com 0,3 é desenhado.",
    "problemsSolved": [
      "Como evitar que a GPU processe as partes de um modelo denso que a câmera não vê?",
      "Como descartar pedaços de um objeto grande quando só parte dele está na tela?"
    ],
    "whenToUse": [
      "Malhas densas e estáticas, como CAD, fotogrametria e cenários com milhões de triângulos.",
      "Pipeline guiado pela GPU, com mesh shaders ou compute e draws indiretos.",
      "Objetos grandes que costumam ficar parcialmente fora da tela ou ocluídos."
    ],
    "whenNotToUse": [
      "Cenas com poucos triângulos, limitadas por pixel shader ou por CPU.",
      "Alvos sem mesh shader nem compute para montar a lista de draws.",
      "Malhas muito deformadas em runtime sem limites atualizados."
    ],
    "advantages": [
      "Culling mais fino que o por objeto.",
      "O culling roda na GPU, sem a CPU percorrer os triângulos.",
      "O mesmo cluster serve de unidade para LOD e streaming."
    ],
    "limitations": [
      "Cone e esfera ficam em espaço de objeto: escala não uniforme ou skinning invalidam o teste se os limites não forem ajustados.",
      "Vértices nas bordas entre meshlets são repetidos e processados mais de uma vez.",
      "Superfícies muito curvas ou ruidosas geram cones largos que quase nunca descartam.",
      "O ganho sobre o pipeline de vértices tradicional não é garantido e varia por GPU."
    ],
    "applications": [
      "Visualização de modelos CAD grandes.",
      "Geometria virtualizada com hierarquia de clusters.",
      "Cenários de jogos com muitos objetos densos.",
      "Visualizadores de scans 3D."
    ],
    "aiBasicPrompt": "Divida uma malha indexada em meshlets de até 64 vértices e 126 triângulos. Entrada: posições e índices. Saída: meshlets com vértices, índices locais, esfera e cone de normais. Critério: cada triângulo aparece exatamente uma vez.",
    "aiAdvancedPrompt": "Implemente culling de meshlets na GPU. Entradas: meshlets gerados com meshoptimizer (máx. 64 vértices, 126 triângulos, cone_weight 0,25), matriz de modelo e câmera. Em compute ou task shader, teste a esfera contra os 6 planos do frustum e o cone com dot(centro - câmera, eixo) ≥ cutoff·distância + raio. Saída: lista compacta de meshlets visíveis e argumentos de draw indireto. Critério: a imagem com culling ligado é igual pixel a pixel à sem culling; exiba a contagem de meshlets descartados por teste.",
    "aiCaveats": [
      "Leve centro e eixo para o mesmo espaço da câmera e multiplique o raio pela maior escala; com escala não uniforme, o cone precisa de tratamento à parte.",
      "Desligue o teste de cone em materiais de dupla face.",
      "Se quantizar eixo e cutoff em 8 bits, arredonde de forma conservadora para não descartar triângulos visíveis.",
      "Índices locais de 8 bits limitam cada meshlet a 256 vértices. No meshoptimizer até a v0.25, o máximo de triângulos precisa ser divisível por 4: use 124 em vez de 126."
    ],
    "technologies": [
      "Mesh shader",
      "Compute shader",
      "DirectX 12",
      "Vulkan"
    ],
    "libraries": [
      {
        "name": "meshoptimizer",
        "ecosystem": "C/C++",
        "url": "https://github.com/zeux/meshoptimizer"
      }
    ],
    "languages": [
      "C++",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "const sub = (a, b) => a.map((v, i) => v - b[i]);\nconst dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);\nconst unit = (a) => a.map((v) => v / Math.hypot(...a));\n\n// Cone de normais: eixo médio e sin(alfa) do maior desvio.\nfunction normalCone(normals) {\n  const axis = unit(normals.reduce((s, n) => s.map((v, i) => v + n[i]), [0, 0, 0]));\n  const minDot = Math.min(...normals.map((n) => dot(n, axis)));\n  const cutoff = minDot <= 0 ? 1 : Math.sqrt(1 - minDot * minDot);\n  return { axis, cutoff, valid: minDot > 0 };\n}\n\n// Teste com esfera envolvente, em espaço de objeto.\nfunction isBackfacing(cone, center, radius, camera) {\n  if (!cone.valid) return false;\n  const view = sub(center, camera);\n  return dot(view, cone.axis) >= cone.cutoff * Math.hypot(...view) + radius;\n}\n\nconst normals = [[0, 0, 1], unit([0.5, 0, 1]), unit([-0.5, 0, 1])];\nconst cone = normalCone(normals);\nconsole.assert(Math.abs(cone.cutoff - Math.sqrt(0.2)) < 1e-9, \"cutoff\");\nconsole.assert(isBackfacing(cone, [0, 0, 0], 1, [0, 0, -10]), \"atrás: descarta\");\nconsole.assert(!isBackfacing(cone, [0, 0, 0], 1, [0, 0, 10]), \"frente: mantém\");\nconsole.log(cone.cutoff.toFixed(3), isBackfacing(cone, [0, 0, 0], 1, [0, 0, -10]));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "meshlet",
      "cluster culling",
      "mesh shader",
      "normal cone",
      "task shader",
      "GPU-driven"
    ],
    "tags": [
      "performance",
      "gpu",
      "geometria",
      "malhas",
      "renderização"
    ],
    "references": [
      {
        "title": "Introduction to Turing Mesh Shaders",
        "url": "https://developer.nvidia.com/blog/introduction-turing-mesh-shaders",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "meshoptimizer",
        "url": "https://github.com/zeux/meshoptimizer",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      }
    ]
  },
  {
    "slug": "mesh-simplification",
    "name": "Mesh Simplification",
    "ptName": "Simplificação de malhas",
    "categorySlug": "geometria-matematica-3d",
    "conceptType": "algoritmo",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Reduz o número de triângulos de uma malha colapsando arestas, na ordem que menos altera a forma. O erro pode incluir UVs, normais e cores.",
    "technicalExplanation": "Um colapso de aresta funde dois vértices; no interior de uma malha manifold, remove um vértice e dois triângulos. A métrica de erro quádrico (Garland e Heckbert, 1997) guarda em cada vértice uma matriz 4x4 Q, a soma de p·pᵀ dos planos p = (a, b, c, d) das faces vizinhas, com normal (a, b, c) unitária. O custo de colocar o vértice em v = (x, y, z, 1) é vᵀQv, a soma dos quadrados das distâncias a esses planos. No colapso, Q = Q1 + Q2, sem rever a malha original. Os pares ficam numa fila de prioridade pelo custo, e o menor sai primeiro. O custo é uma aproximação e não garante a distância máxima até o original. UVs, normais e cores precisam entrar na métrica ou virar restrições, senão a textura distorce.",
    "howItWorks": "1. Calcule Q de cada vértice a partir dos planos das faces. 2. Para cada aresta, some Q1 + Q2 e escolha a posição v de menor vᵀQv: a solução de um sistema 3x3 ou, se ele for singular, uma das pontas ou o ponto médio. 3. Ponha as arestas numa fila por custo. 4. Colapse a mais barata, remova faces degeneradas e recalcule os vizinhos. 5. Pare no número de triângulos ou no erro máximo. Exemplo: com os planos z = 0 (duas vezes) e x = 0, as pontas (0,0,0) e (1,0,0) custam 0 e 1, e o ponto médio custa 0,25. A primeira vence.",
    "problemsSolved": [
      "Como reduzir os triângulos de um modelo escaneado sem perder a silhueta?",
      "Como gerar automaticamente versões leves de um modelo para quando ele está longe?",
      "Como fazer um arquivo 3D pesado carregar e desenhar mais rápido na web?"
    ],
    "whenToUse": [
      "Gerar cadeias de LOD de modelos estáticos no pipeline de assets.",
      "Limpar malhas densas de fotogrametria, scan ou escultura.",
      "Criar proxies para colisão, sombras ou objetos distantes."
    ],
    "whenNotToUse": [
      "Modelos low poly, em que cada aresta define a forma.",
      "Quando é preciso topologia de quads limpa para deformar ou editar: use retopologia.",
      "Por quadro na CPU para malhas grandes: gere os níveis antes."
    ],
    "advantages": [
      "Controla o resultado por contagem de triângulos ou por erro.",
      "Preserva melhor cantos e curvaturas que o agrupamento uniforme de vértices.",
      "Roda offline e não acrescenta custo de cálculo por quadro."
    ],
    "limitations": [
      "Costuras de UV e normais duras duplicam vértices e podem travar a redução antes da meta.",
      "Simplificar partes vizinhas separadamente abre frestas se as bordas não forem travadas.",
      "Folhagem, fios e peças soltas perdem área e somem em níveis baixos.",
      "Pesos de pele e morph targets fora da métrica quebram a deformação."
    ],
    "applications": [
      "LODs de jogos e visualizadores web",
      "Preparação de scans e fotogrametria",
      "Hierarquias de clusters em geometria virtualizada",
      "Otimização de modelos CAD para tempo real"
    ],
    "technologies": [
      "glTF",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "meshoptimizer",
        "ecosystem": "C/C++ e JavaScript (WASM)",
        "url": "https://github.com/zeux/meshoptimizer"
      }
    ],
    "languages": [
      "C++",
      "JavaScript"
    ],
    "codeExample": "// Quadric de um plano ax + by + cz + d = 0 (normal unitária)\nconst quadric = (p) => p.map((a) => p.map((b) => a * b));\nconst add = (A, B) => A.map((row, i) => row.map((v, j) => v + B[i][j]));\nconst sum = (planes) => planes.map(quadric).reduce(add);\n\n// Soma dos quadrados das distâncias de v aos planos: h^T Q h\nfunction error(Q, v) {\n  const h = [...v, 1];\n  return h.reduce((s, a, i) => s + a * h.reduce((t, b, j) => t + Q[i][j] * b, 0), 0);\n}\n\nconst v1 = [0, 0, 0];\nconst v2 = [1, 0, 0];\nconst Q1 = sum([[0, 0, 1, 0], [1, 0, 0, 0]]); // planos z = 0 e x = 0\nconst Q2 = sum([[0, 0, 1, 0]]);               // plano z = 0\nconst Q = add(Q1, Q2);\n\nconst mid = v1.map((a, i) => (a + v2[i]) / 2);\nconst candidates = [v1, v2, mid].map((v) => ({ v, cost: error(Q, v) }));\nconst best = candidates.reduce((a, b) => (b.cost < a.cost ? b : a));\n\nconsole.assert(best.cost === 0 && best.v === v1, \"v1 deveria vencer\");\nconsole.assert(error(Q, mid) === 0.25, \"custo do ponto médio\");\nconsole.assert(error(Q, [0, 0, 1]) === 2, \"Q deve somar z = 0 de Q1 e de Q2\");\nconsole.log(candidates, \"colapsar para\", best.v);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Simplifique esta malha indexada para 25% dos triângulos com colapso de arestas e quadric error metrics. Preserve bordas e costuras de UV. Retorne o novo buffer de índices, a contagem final de triângulos e o erro obtido.",
    "aiAdvancedPrompt": "Gere LODs de 50%, 25% e 10% para uma malha glTF com meshoptimizer. Entrada: posições, índices, normais e UVs. Use meshopt_simplifyWithAttributes com pesos para normais (cerca de 1) e UVs (ajuste pela densidade), target_error relativo por nível e meshopt_SimplifyLockBorder se a malha for um pedaço de um conjunto. Converta o erro para unidades do objeto com meshopt_simplifyScale. Verificação: relate triângulos e erro por nível, falhe se o nível ficar mais de 10% acima da meta e confira que não há índices fora do intervalo nem triângulos degenerados.",
    "aiKeywords": [
      "quadric error metrics",
      "edge collapse",
      "decimation",
      "mesh simplification",
      "LOD",
      "meshoptimizer",
      "UV seams"
    ],
    "aiCaveats": [
      "O target_error do meshoptimizer é relativo à extensão da malha, não está em metros.",
      "A meta de índices pode não ser atingida: leia o tamanho retornado e não assuma a contagem pedida.",
      "Soldar vértices só por posição apaga costuras de UV e normais duras.",
      "Colapsos podem inverter triângulos se a implementação não testar a normal antes e depois."
    ],
    "tags": [
      "geometria",
      "malhas",
      "performance",
      "web-3d",
      "pipeline"
    ],
    "references": [
      {
        "title": "Surface Simplification Using Quadric Error Metrics",
        "url": "https://www.cs.cmu.edu/~garland/quadrics/",
        "kind": "paper",
        "sourceName": "Carnegie Mellon University",
        "verified": true
      },
      {
        "title": "Surface Simplification Using Quadric Error Metrics (PDF)",
        "url": "https://www.cs.princeton.edu/courses/archive/fall06/cos526/papers/garland97.pdf",
        "kind": "paper",
        "sourceName": "Princeton COS 526",
        "verified": true
      },
      {
        "title": "meshoptimizer",
        "url": "https://github.com/zeux/meshoptimizer",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      }
    ]
  },
  {
    "slug": "gpu-driven-rendering",
    "name": "GPU-Driven Rendering",
    "ptName": "Renderização dirigida pela GPU",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "A GPU testa a visibilidade da cena em compute shaders e escreve os próprios comandos de desenho. A CPU deixa de emitir um draw call por objeto.",
    "technicalExplanation": "A cena vive em buffers na GPU: transforms, volumes envolventes, malhas e materiais. Um compute shader lê esses dados, descarta o que não aparece e grava argumentos de desenho indireto, que a API consome sem a CPU ler o resultado. A CPU só atualiza o que mudou e emite poucos comandos, então seu custo deixa de crescer com o número de objetos visíveis. A GPU passa a pagar O(n) de culling por vista. Como um multi-draw não troca texturas entre um desenho e outro, os materiais precisam ser acessados por índice (bindless ou texture arrays) e a geometria precisa caber em buffers compartilhados.",
    "howItWorks": "1. A CPU envia só as mudanças da cena. 2. Um compute shader testa cada instância contra o frustum e, se houver, contra uma pirâmide de profundidade (Hi-Z). 3. Opcionalmente, divide as sobreviventes em clusters e testa cada um. 4. Cada visível reserva uma posição com um contador atômico e grava seu comando. 5. Um draw indireto com contagem lê o buffer. Exemplo: de 10.000 instâncias, se 1.200 passam, o contador termina em 1.200 e só esses comandos são executados.",
    "problemsSolved": [
      "Como desenhar centenas de milhares de objetos sem a CPU virar o gargalo?",
      "Como descartar o que está fora da tela ou escondido sem ler dados de volta da GPU?"
    ],
    "whenToUse": [
      "Cenas com muitos objetos ou clusters em que o tempo de CPU em draw calls domina o frame",
      "Várias vistas por frame, como sombras em cascata, que repetem o culling",
      "Geometria densa que ganha com culling por cluster"
    ],
    "whenNotToUse": [
      "Cenas com poucas centenas de draws, em que instancing e culling na CPU bastam",
      "Alvos sem compute shader ou desenho indireto",
      "Projetos cuja lógica de jogo precisa do resultado de visibilidade na CPU no mesmo frame"
    ],
    "advantages": [
      "Tempo de CPU quase independente da quantidade de objetos visíveis",
      "Culling fino, por cluster ou triângulo, inviável na CPU",
      "Os dados de visibilidade ficam na GPU, sem sincronização de ida e volta"
    ],
    "limitations": [
      "Oclusão com a profundidade do frame anterior falha quando câmera ou objetos se movem; é preciso um segundo passe para recuperar o que reapareceu",
      "Depurar fica difícil: a lista de draws só existe na GPU e um índice errado desenha lixo ou derruba o driver",
      "Sem multi-draw indirect com contagem, sobram comandos com instanceCount zero ou um draw indireto por lote",
      "Transparentes que exigem ordenação não se encaixam bem na lista compactada em paralelo"
    ],
    "applications": [
      "Mundos abertos com muitas instâncias de props e vegetação",
      "Geometria virtualizada baseada em clusters",
      "Multidões e cidades densas",
      "Passes de sombra com muitas vistas"
    ],
    "aiBasicPrompt": "Converta meu renderer para desenho dirigido pela GPU: um compute shader faz frustum culling das instâncias (entrada: transforms e esferas envolventes) e escreve argumentos de desenho indireto. A CPU não pode iterar por objeto. Mostre um contador de instâncias visíveis.",
    "aiAdvancedPrompt": "Implemente um pipeline GPU-driven na minha engine. Entradas: buffers globais de vértices e índices, tabela de malhas, instâncias (matriz, esfera envolvente, meshId, materialId). Passes: frustum culling em compute; oclusão em duas fases com pirâmide de profundidade reduzida com a operação conservadora para a convenção de Z usada; compactação com contador atômico; multi-draw indirect com contagem, ou o fallback suportado pela API. Materiais por índice. Saída: comandos e estatísticas de testados e desenhados. Critério: imagem igual à do renderer sem culling ao mover a câmera, e tempo de CPU estável de 1 mil a 100 mil instâncias.",
    "aiCaveats": [
      "Planos do frustum e esferas precisam estar no mesmo espaço; escala não uniforme exige usar o maior eixo no raio",
      "Zere o contador antes de cada dispatch e insira a barreira entre a escrita no compute e a leitura como argumento indireto",
      "Verifique no alvo o suporte a contagem indireta e a firstInstance diferente de zero; APIs e GPUs variam",
      "Com reversed-Z, a redução do Hi-Z e a comparação se invertem"
    ],
    "technologies": [
      "Vulkan",
      "Direct3D 12",
      "Compute Shaders"
    ],
    "libraries": [
      {
        "name": "Vulkan Samples: Multi-Draw Indirect",
        "ecosystem": "Vulkan",
        "url": "https://docs.vulkan.org/samples/latest/samples/performance/multi_draw_indirect/README.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "C++"
    ],
    "codeExample": "// Simula em CPU o compute shader de culling que escreve os draws indiretos.\nconst planes = [ // normal para dentro (x, y, z) e distancia d\n  [1, 0, 0, 10], [-1, 0, 0, 10], // -10 <= x <= 10\n  [0, 0, -1, 100], [0, 0, 1, -1] // 1 <= z <= 100\n];\nconst meshes = [{ indexCount: 36, firstIndex: 0 }, { indexCount: 600, firstIndex: 36 }];\nconst objects = [ // esfera envolvente em espaco de mundo\n  { c: [0, 0, 5], r: 1, mesh: 0 },\n  { c: [30, 0, 5], r: 1, mesh: 1 },  // fora, a direita\n  { c: [10.5, 0, 50], r: 1, mesh: 1 }, // cruza o plano\n  { c: [0, 0, -5], r: 1, mesh: 0 }   // atras da camera\n];\nconst visible = (o) => planes.every(([x, y, z, d]) =>\n  x * o.c[0] + y * o.c[1] + z * o.c[2] + d >= -o.r);\nconst commands = [];\nobjects.forEach((o, id) => {\n  if (!visible(o)) return;\n  const m = meshes[o.mesh];\n  // no GPU, o indice de escrita vem de um atomicAdd no contador\n  commands.push({ indexCount: m.indexCount, instanceCount: 1,\n    firstIndex: m.firstIndex, baseVertex: 0, firstInstance: id });\n});\nconsole.assert(commands.length === 2);\nconsole.assert(commands.map((c) => c.firstInstance).join() === '0,2');\nconsole.log(commands.length, commands);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "GPU culling",
      "bindless",
      "GPU-driven rendering",
      "multi-draw indirect",
      "compute culling",
      "Hi-Z occlusion"
    ],
    "tags": [
      "performance",
      "gpu",
      "renderização",
      "geometria",
      "pipeline"
    ],
    "references": [
      {
        "title": "GPU-Driven Rendering Pipelines (Haar, Aaltonen, SIGGRAPH 2015)",
        "url": "https://advances.realtimerendering.com/s2015/aaltonenhaar_siggraph2015_combined_final_footer_220dpi.pdf",
        "kind": "paper",
        "sourceName": "Advances in Real-Time Rendering",
        "verified": true
      },
      {
        "title": "GPU Rendering and Multi-Draw Indirect",
        "url": "https://docs.vulkan.org/samples/latest/samples/performance/multi_draw_indirect/README.html",
        "kind": "docs",
        "sourceName": "Vulkan Documentation Project",
        "verified": true
      },
      {
        "title": "Compute based culling",
        "url": "https://vkguide.dev/docs/gpudriven/compute_culling/",
        "kind": "article",
        "sourceName": "Vulkan Guide",
        "verified": true
      }
    ]
  },
  {
    "slug": "indirect-draw",
    "name": "Indirect Draw",
    "ptName": "Desenho Indireto",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "O comando de desenho lê seus argumentos de um buffer na GPU. Assim um compute shader decide quanto desenhar sem devolver o resultado à CPU.",
    "technicalExplanation": "Num draw direto, a CPU passa contagem de índices e de instâncias como argumentos. No indireto, ela grava apenas a chamada, com um buffer e um offset, e a GPU lê os valores na hora de executar. No WebGPU, drawIndexedIndirect lê 5 inteiros de 32 bits (20 bytes): indexCount, instanceCount, firstIndex, baseVertex e firstInstance. drawIndirect lê 4. A CPU continua codificando o passe, escolhendo pipeline e bind groups. O que ela deixa de precisar saber é a quantidade. Multi-draw indirect vai além: uma chamada consome um array de registros, e a variante Count também lê de um buffer quantos registros executar. Isso existe em Vulkan e OpenGL. No WebGPU padrão, cada chamada indireta emite um draw.",
    "howItWorks": "1) Crie um buffer com uso INDIRECT e STORAGE. 2) A cada quadro, zere instanceCount e mantenha indexCount fixo. 3) Um compute shader testa cada instância contra o frustum; para cada visível, faz atomicAdd em instanceCount e grava o id numa lista compacta. 4) No passe de render, drawIndexedIndirect(buffer, 0) usa o total. 5) O vertex shader busca o id na lista por instance_index. Exemplo: com 1000 cubos e 240 visíveis, o registro fica [36, 240, 0, 0, 0] e a GPU desenha 240 × 12 = 2880 triângulos.",
    "problemsSolved": [
      "Como desenhar só o que um compute shader aprovou sem ler o resultado de volta na CPU?",
      "Como desenhar um número de partículas que só a GPU conhece?",
      "Como reduzir o custo de CPU de emitir milhares de draw calls?"
    ],
    "whenToUse": [
      "Culling de instâncias ou meshlets feito em compute shader.",
      "Partículas ou geometria procedural cuja contagem nasce na GPU.",
      "Cenas com muitos draws em API com multi-draw indirect."
    ],
    "whenNotToUse": [
      "A CPU já conhece a contagem e os draws são poucos.",
      "O alvo não tem compute shaders, como WebGL 2.",
      "A esperança é acelerar shading ou overdraw: o indireto não muda o custo por pixel."
    ],
    "advantages": [
      "Evita o readback GPU para CPU e a espera que ele causa.",
      "O mesmo buffer de argumentos é escrito por compute e lido pelo draw.",
      "Com multi-draw, o custo de CPU quase não cresce com o número de draws."
    ],
    "limitations": [
      "Erro nos argumentos é difícil de depurar: a CPU não vê os valores sem copiar o buffer e mapear.",
      "No WebGPU, firstInstance diferente de zero sem a feature indirect-first-instance transforma o draw em no-op, sem erro.",
      "Um draw com instanceCount zero ainda é emitido e tem custo de comando.",
      "Cada malha ou material diferente ainda pede registro próprio e, sem bindless, trocas de estado na CPU."
    ],
    "applications": [
      "Culling de vegetação e multidões instanciadas.",
      "Sistemas de partículas na GPU.",
      "Renderização de meshlets e GPU-driven rendering.",
      "Geração procedural de geometria em compute."
    ],
    "technologies": [
      "WebGPU",
      "Vulkan",
      "OpenGL",
      "Direct3D 12"
    ],
    "libraries": [
      {
        "name": "wgpu",
        "ecosystem": "Rust",
        "url": "https://docs.rs/wgpu/0.16.1/wgpu/util/struct.DrawIndexedIndirect.html"
      },
      {
        "name": "PlayCanvas",
        "ecosystem": "JavaScript",
        "url": "https://developer.playcanvas.com/user-manual/graphics/advanced-rendering/indirect-drawing/"
      }
    ],
    "languages": [
      "JavaScript",
      "WGSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// drawIndexedIndirect: 5 campos de 32 bits (20 bytes)\nconst INDEX_COUNT = 36; // um cubo\nconst radius = 1;\nconst maxX = 10; // plano de corte x <= maxX\nconst centersX = [2, 15, 7, 30, 10.5];\n\nconst args = new Uint32Array([INDEX_COUNT, 0, 0, 0, 0]);\nconst visible = new Uint32Array(centersX.length);\n\n// Na GPU, este laço é um compute shader e o incremento é atomicAdd\ncentersX.forEach((x, id) => {\n  if (x - radius <= maxX) visible[args[1]++] = id;\n});\n\nconst triangles = (args[0] / 3) * args[1];\n\nconsole.assert(args.byteLength === 20, \"layout\");\nconsole.assert(args[1] === 3, \"3 instâncias visíveis\");\nconsole.assert(visible.slice(0, 3).join() === \"0,2,4\", \"ids compactados\");\nconsole.assert(triangles === 36, \"12 triângulos por cubo\");\nconsole.log([...args], [...visible.slice(0, args[1])], triangles);\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente em WebGPU um draw instanciado com drawIndexedIndirect. Um compute shader recebe as posições, faz frustum culling e escreve instanceCount. Verifique copiando o buffer e conferindo a contagem contra um teste em JS.",
    "aiAdvancedPrompt": "Implemente culling na GPU com WebGPU para N instâncias de uma malha. Entradas: storage buffer com esfera envolvente por instância e 6 planos do frustum em espaço de mundo. Saídas: lista compacta de ids visíveis e buffer de 20 bytes com uso INDIRECT | STORAGE | COPY_DST | COPY_SRC. Zere instanceCount a cada quadro antes do dispatch, use atomicAdd para compactar e desenhe com drawIndexedIndirect no offset 0. Mantenha firstInstance em 0. Critério: para uma câmera fixa, o instanceCount lido de volta é igual ao do culling de referência em CPU, sem erros de validação.",
    "aiKeywords": [
      "drawIndirect",
      "multi-draw indirect",
      "drawIndexedIndirect",
      "GPUBufferUsage.INDIRECT",
      "GPU culling",
      "compute shader",
      "atomicAdd"
    ],
    "aiCaveats": [
      "Esquecer de zerar instanceCount acumula o valor de quadros anteriores e estoura a lista de ids.",
      "O offset é em bytes, múltiplo de 4; com vários registros indexados o passo é de 20 bytes.",
      "Planos e esferas precisam estar no mesmo espaço de coordenadas, com o raio multiplicado pela escala da instância.",
      "Não presuma multi-draw no WebGPU padrão: faça um drawIndexedIndirect por registro."
    ],
    "tags": [
      "gpu",
      "performance",
      "renderização",
      "geometria",
      "web-3d"
    ],
    "references": [
      {
        "title": "GPURenderPassEncoder: drawIndexedIndirect() method",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/GPURenderPassEncoder/drawIndexedIndirect",
        "kind": "docs",
        "sourceName": "MDN Web Docs",
        "verified": true
      },
      {
        "title": "GPU Rendering and Multi-Draw Indirect",
        "url": "https://docs.vulkan.org/samples/latest/samples/performance/multi_draw_indirect/README.html",
        "kind": "docs",
        "sourceName": "Vulkan Documentation Project",
        "verified": true
      },
      {
        "title": "glMultiDrawElementsIndirectCount",
        "url": "https://registry.khronos.org/OpenGL-Refpages/gl4/html/glMultiDrawElementsIndirectCount.xhtml",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      }
    ]
  },
  {
    "slug": "hierarchical-instanced-meshes",
    "name": "Hierarchical Instanced Meshes",
    "ptName": "Malhas instanciadas hierárquicas",
    "acronym": "HISM",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Agrupa instâncias de uma mesma malha em uma árvore de clusters, para descartar e escolher LOD por grupo sem testar cada cópia.",
    "technicalExplanation": "O instancing comum desenha muitas cópias em poucas chamadas, mas não diz quais estão visíveis. Aqui uma árvore espacial guarda em cada nó o volume envolvente e um intervalo contíguo do buffer de instâncias. Nó fora do frustum descarta todo o intervalo; nó dentro aceita todo o intervalo; só nó cortado desce. Invariante: o volume do pai contém os dos filhos e cada instância pertence a uma folha. O custo na CPU cresce com os nós visitados, e não com o total de instâncias. O preço é a granularidade: culling e LOD valem para o cluster, então entram instâncias fora da vista. Na Unreal é o componente HISM, indicado para milhares de instâncias que não se movem.",
    "howItWorks": "1) Ordene as instâncias por posição e divida em grupos até cada folha ter poucas. 2) Grave as matrizes na ordem da árvore, para cada nó virar um par início e quantidade. 3) A cada quadro, teste a raiz contra o frustum e a distância máxima. 4) Descarte, aceite ou desça. 5) Escolha o LOD pela distância ou tamanho na tela do cluster e junte intervalos vizinhos do mesmo LOD. 6) Emita um desenho por intervalo. Exemplo: 4096 instâncias, 4 filhos por nó, folhas de 64. Se a vista cobre exatamente o primeiro quarto, bastam 5 testes (raiz e 4 filhos) para aceitar 1024 instâncias, contra 4096 testes um a um.",
    "problemsSolved": [
      "Como desenhar uma floresta com milhares de árvores sem processar as que estão atrás da câmera?",
      "Por que meu InstancedMesh desenha todas as cópias quando só um canto aparece?"
    ],
    "whenToUse": [
      "Milhares de cópias estáticas espalhadas por uma área maior que a vista, como árvores, pedras e postes",
      "Cenas em que o gargalo é o custo de vértices de instâncias fora da tela ou distantes",
      "Hardware em que culling por instância na GPU é caro ou indisponível"
    ],
    "whenNotToUse": [
      "Muitas instâncias se movem, pois a árvore precisa ser atualizada ou reconstruída",
      "Poucas instâncias, ou quase todas sempre visíveis",
      "A cena já usa culling por instância na GPU ou geometria virtualizada como Nanite"
    ],
    "advantages": [
      "Rejeita milhares de instâncias com um único teste",
      "Permite LOD diferente por região mantendo o instancing",
      "Reduz o trabalho de vértices sem criar um objeto por cópia"
    ],
    "limitations": [
      "Cluster parcialmente visível envia também as instâncias fora do frustum",
      "O LOD muda por grupo, o que causa troca visível em bloco quando o cluster é grande",
      "Folhas pequenas demais multiplicam os desenhos e anulam o ganho do instancing",
      "Mover ou remover instâncias desatualiza os volumes e a ordem do buffer"
    ],
    "applications": [
      "Vegetação em terrenos abertos",
      "Rochas e detritos espalhados",
      "Mobiliário urbano repetido",
      "Peças modulares de cenários grandes"
    ],
    "technologies": [
      "Unreal Engine",
      "Three.js",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "@three.ez/instanced-mesh",
        "ecosystem": "npm",
        "url": "https://www.npmjs.com/package/%40three.ez%2Finstanced-mesh"
      }
    ],
    "languages": [
      "JavaScript",
      "TypeScript",
      "C++"
    ],
    "codeExample": "// Árvore 1D sobre instâncias ordenadas: cada nó cobre um intervalo contíguo\nconst xs = Array.from({ length: 4096 }, (_, i) => i + 0.5);\nfunction build(first, end, leafSize) {\n  const node = { first, end, min: xs[first], max: xs[end - 1], children: [] };\n  if (end - first > leafSize) {\n    const step = (end - first) / 4;\n    for (let i = 0; i < 4; i++)\n      node.children.push(build(first + i * step, first + (i + 1) * step, leafSize));\n  }\n  return node;\n}\nlet tests = 0;\nfunction cull(node, lo, hi, out) {\n  tests++;\n  if (node.max < lo || node.min > hi) return out; // fora: descarta a subárvore\n  const inside = node.min >= lo && node.max <= hi;\n  if (inside || node.children.length === 0) {\n    out.push([node.first, node.end - node.first]); // [início, quantidade]\n    return out;\n  }\n  for (const child of node.children) cull(child, lo, hi, out);\n  return out;\n}\nconst ranges = cull(build(0, xs.length, 64), 0, 1024, []);\nconst drawn = ranges.reduce((sum, r) => sum + r[1], 0);\nconsole.assert(drawn === 1024 && tests === 5);\nconsole.log(ranges, drawn, tests);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Agrupe as instâncias desta malha em uma árvore espacial e faça frustum culling por cluster. Entrada: matrizes e bounding sphere da malha. Saída: intervalos visíveis (início, quantidade). Mostre contagem de instâncias desenhadas antes e depois.",
    "aiAdvancedPrompt": "Implemente instancing hierárquico para uma malha estática. Entradas: matrizes em espaço de mundo, AABB local da malha, câmera, distâncias de LOD e tamanho máximo de folha (parâmetro). Construa a árvore uma vez, reordene o buffer para cada nó ser um intervalo contíguo e calcule AABBs considerando rotação e escala. Por quadro, devolva intervalos por LOD, juntando vizinhos. Critérios: nenhuma instância visível pode faltar em comparação com o teste força bruta; registre nós testados, instâncias enviadas e draw calls; nada de alocação por quadro.",
    "aiKeywords": [
      "HISM",
      "instance clusters",
      "cluster tree",
      "frustum culling hierárquico",
      "LOD por cluster",
      "distance culling",
      "instancing"
    ],
    "aiCaveats": [
      "Calcule o volume do nó com a escala e a rotação de cada instância; usar só as posições corta malhas nas bordas",
      "Matrizes e frustum precisam estar no mesmo espaço, incluindo a transformação do objeto pai",
      "Reordenar o buffer muda o índice das instâncias; mantenha uma tabela de remapeamento para picking e atualizações",
      "No WebGL, desenhar um intervalo que não começa em zero exige mover o offset do atributo ou compactar o buffer"
    ],
    "tags": [
      "performance",
      "renderização",
      "geometria",
      "gpu",
      "vegetação",
      "web-3d"
    ],
    "references": [
      {
        "title": "Instanced Static Mesh Component in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/instanced-static-mesh-component-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "InstancedMeshBVH",
        "url": "https://agargaro.github.io/instanced-mesh/api/classes/instancedmeshbvh",
        "kind": "docs",
        "sourceName": "agargaro/instanced-mesh",
        "verified": true
      }
    ]
  },
  {
    "slug": "octahedral-impostors",
    "name": "Octahedral Impostors",
    "ptName": "Impostores octaédricos",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Impostor que guarda vistas de um objeto em um atlas indexado por mapeamento octaédrico e mistura as vistas vizinhas da direção da câmera para evitar saltos.",
    "technicalExplanation": "Uma direção 3D tem só dois graus de liberdade, então cabe em um quadrado. O mapeamento octaédrico divide o vetor por |x|+|y|+|z|, projeta a esfera em um octaedro e dobra a metade inferior nos cantos. Cada ponto de uma grade N x N nesse quadrado vira uma vista pré-renderizada com cor, normal e profundidade. Em execução, a direção do objeto para a câmera, no espaço do objeto, passa pelo mesmo mapeamento e cai em um triângulo da grade; os três vértices são as vistas a misturar, com pesos baricêntricos. A variante hemi-octaédrica cobre só o hemisfério superior e usa o atlas melhor quando ninguém olha por baixo. O custo de geometria é um quad; o custo passa para memória (2048² em RGBA8 são 16 MiB por mapa, sem mips) e para três amostras por mapa em cada pixel.",
    "howItWorks": "1. Offline, calcule a esfera envolvente do objeto. 2. Para cada ponto da grade, decodifique a direção e renderize o objeto em câmera ortográfica, gravando albedo com alfa, normal e profundidade no atlas. 3. Em execução, oriente um quad para a câmera e leve a direção de vista (do objeto para a câmera) para o espaço do objeto. 4. Codifique a direção e ache o triângulo. Exemplo com N = 9: a direção (5, 8, 3) vira uv (0,656; 0,594) e grade (5,25; 4,75). As vistas (5,4), (5,5) e (6,5) recebem pesos 0,25, 0,5 e 0,25. 5. Projete o raio no plano de cada vista para obter as UVs, corrija a paralaxe com a profundidade, misture e ilumine com a normal.",
    "problemsSolved": [
      "Como mostrar milhares de árvores ou prédios distantes sem desenhar a malha de cada um?",
      "Como evitar que um objeto distante representado por imagem salte quando a câmera gira em volta dele?"
    ],
    "whenToUse": [
      "Vegetação, rochas e construções rígidas vistas de longe em grande quantidade.",
      "Último nível de LOD quando a câmera pode orbitar ou voar sobre o objeto."
    ],
    "whenNotToUse": [
      "Objetos que a câmera vê de perto, onde a resolução de cada vista e a mistura aparecem.",
      "Personagens e objetos que deformam ou animam, pois o atlas guarda uma única pose."
    ],
    "advantages": [
      "Cada instância custa poucos triângulos, qualquer que seja a malha original.",
      "A transição entre vistas é contínua, sem a troca brusca do impostor de vista única.",
      "Com normal e profundidade no atlas, o objeto responde à luz e pode escrever profundidade."
    ],
    "limitations": [
      "A mistura de vistas gera imagem dupla em galhos finos e partes que se ocultam, mesmo com correção de paralaxe.",
      "Sem margem entre quadros, os mips misturam vistas vizinhas do atlas.",
      "Atlas com vários mapas ocupa muita memória de textura por tipo de objeto.",
      "Os três acessos por mapa e o overdraw de quads com recorte pesam no fragment shader."
    ],
    "applications": [
      "Florestas em jogos de mundo aberto.",
      "Skylines e quarteirões distantes.",
      "Campos de rochas e detritos.",
      "Proxies de HLOD em visualização de cenas grandes."
    ],
    "aiBasicPrompt": "Crie um impostor octaédrico para a malha dada: gere um atlas de N x N vistas com albedo, alfa e normal, e um shader que misture as 3 vistas vizinhas. Verifique que os pesos somam 1 e que uma órbita completa não mostra saltos.",
    "aiAdvancedPrompt": "Implemente impostores hemi-octaédricos instanciados. Entradas: malha, N, resolução do atlas, margem por quadro. Baker: esfera envolvente, câmera ortográfica por direção decodificada, mapas de albedo+alfa, normal em espaço do objeto e profundidade. Runtime: direção de vista no espaço do objeto (inclua a rotação da instância), triângulo da grade, pesos baricêntricos, projeção do raio no plano de cada vista, paralaxe por profundidade, mesmos três quadros em todo o quad. Critérios: pesos somam 1, mapeamento encode/decode com erro menor que 1e-6, silhueta próxima da malha na distância de troca, sem vazamento entre quadros nos mips.",
    "aiCaveats": [
      "Use a direção de vista no espaço do objeto; sem aplicar a rotação da instância, a vista escolhida fica errada.",
      "Não escolha quadros por vértice: os quatro vértices do quad precisam usar o mesmo trio.",
      "Confira qual eixo é o de cima no mapeamento, pois trocar Y e Z desloca as vistas.",
      "Normais gravadas precisam ser transformadas para o mundo antes de iluminar."
    ],
    "technologies": [
      "WebGL",
      "GLSL",
      "Unity",
      "Godot",
      "Unreal Engine"
    ],
    "libraries": [
      {
        "name": "Godot-Octahedral-Impostors",
        "ecosystem": "Godot",
        "url": "https://github.com/wojtekpil/Godot-Octahedral-Impostors"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Direção do objeto para a câmera (Y para cima) -> 3 vistas do atlas N x N e seus pesos.\nfunction impostorFrames([x, y, z], N) {\n  const s = Math.abs(x) + Math.abs(y) + Math.abs(z);\n  let u = x / s, v = z / s;\n  if (y < 0) { // dobra o hemisfério inferior para os cantos\n    const a = (1 - Math.abs(v)) * (u >= 0 ? 1 : -1);\n    const b = (1 - Math.abs(u)) * (v >= 0 ? 1 : -1);\n    u = a; v = b;\n  }\n  const gx = (u * 0.5 + 0.5) * (N - 1);\n  const gy = (v * 0.5 + 0.5) * (N - 1);\n  const i = Math.min(Math.floor(gx), N - 2);\n  const j = Math.min(Math.floor(gy), N - 2);\n  const fx = gx - i, fy = gy - j;\n  const second = fx > fy ? [i + 1, j] : [i, j + 1];\n  return {\n    frames: [[i, j], second, [i + 1, j + 1]],\n    weights: [1 - Math.max(fx, fy), Math.abs(fx - fy), Math.min(fx, fy)],\n  };\n}\n\nconst r = impostorFrames([5, 8, 3], 9);\nconsole.assert(JSON.stringify(r.frames) === \"[[5,4],[5,5],[6,5]]\");\nconsole.assert(JSON.stringify(r.weights) === \"[0.25,0.5,0.25]\");\nconsole.log(r);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "octahedral mapping",
      "view interpolation",
      "octahedral impostor",
      "hemi-octahedron",
      "impostor atlas",
      "barycentric blending",
      "LOD"
    ],
    "tags": [
      "performance",
      "renderização",
      "shaders",
      "geometria",
      "vegetação",
      "texturas"
    ],
    "references": [
      {
        "title": "Imposter Baking and Rendering",
        "url": "https://arycama.github.io/2024/10/05/Imposters.html",
        "kind": "article",
        "sourceName": "arycama",
        "verified": true
      },
      {
        "title": "A Survey of Efficient Representations for Independent Unit Vectors",
        "url": "https://coburggraphicslab.github.io/publication/Cigolle14SER.html",
        "kind": "paper",
        "sourceName": "JCGT",
        "verified": true
      },
      {
        "title": "Godot Octahedral Impostors",
        "url": "https://github.com/wojtekpil/Godot-Octahedral-Impostors",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      }
    ]
  },
  {
    "slug": "billboards",
    "name": "Billboards",
    "ptName": "Painéis voltados para a câmera",
    "categorySlug": "threejs-web-3d",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Quads texturizados cuja orientação é recalculada a partir da câmera, para representar partículas, ícones, rótulos ou vegetação distante com poucos triângulos.",
    "technicalExplanation": "Um billboard é um quad cuja base (right, up, forward) vem da câmera. Cada vértice vale P = C + x·right + y·up, com C no centro. No alinhado à tela, right e up são as duas primeiras linhas da rotação da matriz de view, iguais para todos os quads. No esférico, forward = normalize(camPos - C), right = normalize(cross(upMundo, forward)) e up = cross(forward, right), uma base por objeto. No cilíndrico, o eixo up fica travado e forward é projetado no plano horizontal. Custo: 4 vértices e 2 triângulos por item; o gasto real costuma ser o preenchimento de pixels transparentes sobrepostos.",
    "howItWorks": "1. Guarde o centro C e os cantos 2D (x, y) do quad. 2. Escolha o modo. 3. Monte right e up. 4. Calcule P = C + x·largura·right + y·altura·up e aplique view e projeção. Exemplo: C = (0,0,0) e câmera em (3,4,0). No esférico, forward = (0.6, 0.8, 0), right = (0, 0, -1) e up = (-0.8, 0.6, 0): o quad inclina cerca de 53° para encarar a câmera. No cilíndrico, forward = (1, 0, 0) e up continua (0, 1, 0): o quad fica em pé.",
    "problemsSolved": [
      "Como mostrar milhares de faíscas ou folhas distantes sem modelar cada uma em 3D?",
      "Como manter um rótulo ou ícone legível de qualquer ângulo da câmera?",
      "Como fazer uma árvore plana girar para o observador sem deitar quando ele olha de cima?"
    ],
    "whenToUse": [
      "Partículas, fumaça, brilhos e halos com simetria aproximada.",
      "Rótulos, marcadores e ícones presos a pontos da cena.",
      "Vegetação ou props distantes, vistos quase na horizontal."
    ],
    "whenNotToUse": [
      "Objetos vistos de perto, onde a falta de paralaxe e volume aparece.",
      "Formas assimétricas que precisam mudar de aparência conforme o ângulo; use impostores com várias capturas.",
      "VR com objetos próximos: a visão estéreo revela o plano."
    ],
    "advantages": [
      "Só 2 triângulos por item.",
      "A orientação pode ser calculada no vertex shader, sem atualizar matrizes na CPU.",
      "Combina bem com instancing e atlas de texturas."
    ],
    "limitations": [
      "A base esférica degenera quando forward fica paralelo ao up do mundo: o cross dá zero e a normalização falha.",
      "Cilíndricos vistos de cima ficam de perfil e somem.",
      "Quads transparentes sobrepostos geram overdraw e exigem ordenação de trás para frente no alpha blending.",
      "O quad corta o chão e outras geometrias em uma linha reta visível."
    ],
    "applications": [
      "Sistemas de partículas em jogos.",
      "Rótulos em visualização de dados e mapas 3D.",
      "Florestas e multidões ao fundo.",
      "Halos de lâmpadas e estrelas."
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "three.js (Sprite e SpriteMaterial)",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/SpriteMaterial.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];\nconst norm = (v) => v.map((x) => x / Math.hypot(...v));\nconst cross = (a, b) => [\n  a[1] * b[2] - a[2] * b[1],\n  a[2] * b[0] - a[0] * b[2],\n  a[0] * b[1] - a[1] * b[0],\n];\n\nfunction billboardBasis(center, camera, cylindrical) {\n  const toCam = sub(camera, center);\n  if (cylindrical) toCam[1] = 0;\n  const forward = norm(toCam);\n  const right = norm(cross([0, 1, 0], forward));\n  const up = cross(forward, right);\n  return { right, up, forward };\n}\n\nconst sphere = billboardBasis([0, 0, 0], [3, 4, 0], false);\nconst cylinder = billboardBasis([0, 0, 0], [3, 4, 0], true);\nconsole.assert(Math.abs(sphere.up[0] + 0.8) < 1e-9);\nconsole.assert(Math.abs(sphere.up[1] - 0.6) < 1e-9);\nconsole.assert(cylinder.up[1] === 1 && cylinder.forward[0] === 1);\nconsole.log(sphere, cylinder);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente billboards em Three.js: receba uma lista de posições e uma textura, crie um Sprite por posição com tamanho em unidades de mundo e confirme que cada um continua de frente ao orbitar a câmera.",
    "aiAdvancedPrompt": "Escreva um vertex shader para billboards instanciados com três modos: alinhado à tela, esférico e cilíndrico em Y. Entradas: centro por instância, tamanho em unidades de mundo, canto do quad, viewMatrix, projectionMatrix e cameraPosition. Saída: gl_Position. Trate o caso de forward paralelo ao up com um eixo reserva. Critério: com a câmera a 80° de elevação, o modo cilíndrico mantém up = (0,1,0) e o esférico mantém dot(forward, direção para a câmera) ≈ 1.",
    "aiKeywords": [
      "camera-facing quad",
      "Sprite",
      "spherical billboard",
      "cylindrical billboard",
      "screen-aligned billboard",
      "view matrix",
      "instancing"
    ],
    "aiCaveats": [
      "Na matriz de view em ordem de colunas do GLSL, right é (V[0][0], V[1][0], V[2][0]) e up é (V[0][1], V[1][1], V[2][1]); ler as colunas inverte a rotação.",
      "Centro e posição da câmera precisam estar no mesmo espaço; se o pai tiver rotação ou escala, converta antes.",
      "O Sprite do Three.js é alinhado à tela, não serve como billboard cilíndrico sem shader próprio.",
      "Com sizeAttenuation false na câmera perspectiva, a escala deixa de representar tamanho no mundo."
    ],
    "tags": [
      "geometria",
      "shaders",
      "renderização",
      "web-3d",
      "partículas",
      "vegetação"
    ],
    "references": [
      {
        "title": "Billboarding Tutorial",
        "url": "https://www.lighthouse3d.com/opengl/billboarding/",
        "kind": "article",
        "sourceName": "Lighthouse3D",
        "verified": true
      },
      {
        "title": "Billboarding, excerpt from Real-Time Rendering 2E",
        "url": "https://flipcode.com/archives/Billboarding-Excerpt_From_iReal-Time_Renderingi_2E.shtml",
        "kind": "article",
        "sourceName": "flipcode",
        "verified": true
      },
      {
        "title": "SpriteMaterial",
        "url": "https://threejs.org/docs/pages/SpriteMaterial.html",
        "kind": "docs",
        "sourceName": "three.js",
        "verified": true
      }
    ]
  },
  {
    "slug": "silhouette-detail",
    "name": "Silhouette Detail",
    "ptName": "Detalhe de silhueta",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Gastar polígonos onde eles mudam o contorno do modelo e deixar o relevo interno para normal maps, para a forma continuar reconhecível com orçamento baixo.",
    "technicalExplanation": "A silhueta é formada pelas arestas entre uma face voltada para a câmera e outra voltada para longe. Ali um erro geométrico aparece contra o fundo. Um normal map muda o sombreamento, mas não muda esse contorno. Para um arco de raio r na tela aproximado por n segmentos num círculo completo, o desvio máximo é e = r * (1 - cos(π / n)). Dobrar n reduz o erro a cerca de um quarto. Como a silhueta depende da vista, um asset estático precisa proteger os contornos das vistas prováveis. Métodos dependentes da vista refinam em tempo de execução onde a normal fica perto de perpendicular à direção de visão.",
    "howItWorks": "1. Defina as distâncias e ângulos em que o objeto será visto. 2. Escolha um erro máximo em pixels. 3. Para cada curva do contorno, calcule os segmentos: n = teto(π / acos(1 - e / r)). Com r = 200 px, 16 segmentos erram 3,84 px, 32 erram 0,96 px, e um limite de 0,5 px pede 45. 4. Remova loops que não mudam o contorno nem a deformação ou o sombreamento. 5. Leve o relevo fino para normal map. 6. Gere os LODs protegendo o contorno e compare a máscara preta de cada LOD com a do original.",
    "problemsSolved": [
      "Por que meu modelo fica com contorno facetado mesmo com um bom normal map?",
      "Onde devo gastar os triângulos para o objeto continuar reconhecível?",
      "Como reduzir polígonos sem o objeto mudar de forma à distância?"
    ],
    "whenToUse": [
      "Props, personagens e peças com curvas que aparecem contra o fundo.",
      "Criação de LODs e retopologia com orçamento fixo de triângulos.",
      "Objetos identificados pela forma, como armas, veículos e árvores."
    ],
    "whenNotToUse": [
      "Superfícies planas ou sempre vistas de frente, em que o relevo interno importa mais.",
      "Pipelines com geometria virtualizada que já refina por erro em pixels e não exige LOD manual."
    ],
    "advantages": [
      "Melhora a forma percebida sem aumentar o total de triângulos.",
      "Evita triângulos pequenos em regiões que um normal map resolve."
    ],
    "limitations": [
      "O contorno muda com a câmera: otimizar para uma vista pode deixar outra facetada.",
      "Loops removidos podem prejudicar a deformação na animação e o sombreamento.",
      "Métricas de erro geométrico sem termo de vista não sabem qual aresta será contorno."
    ],
    "applications": [
      "Modelagem de props para jogos",
      "Cadeias de LOD de personagens e veículos",
      "Modelos 3D para web e celular",
      "Simplificação dependente da vista"
    ],
    "technologies": [
      "LOD",
      "Normal mapping",
      "Progressive meshes"
    ],
    "libraries": [],
    "languages": [
      "JavaScript"
    ],
    "codeExample": "// Segmentos de um círculo para o contorno errar no máximo maxErr pixels\nfunction sagitta(radiusPx, n) {\n  return radiusPx * (1 - Math.cos(Math.PI / n));\n}\n\nfunction segmentsFor(radiusPx, maxErr) {\n  if (maxErr >= radiusPx) return 3;\n  const n = Math.PI / Math.acos(1 - maxErr / radiusPx);\n  return Math.max(3, Math.ceil(n));\n}\n\n// Raio projetado em pixels numa câmera perspectiva\nfunction radiusInPixels(radius, distance, fovY, screenHeight) {\n  return (radius / distance) * (screenHeight / (2 * Math.tan(fovY / 2)));\n}\n\nconst n = segmentsFor(200, 0.5);\nconsole.assert(n === 45, 'esperado 45', n);\nconsole.assert(sagitta(200, n) <= 0.5);\nconsole.assert(sagitta(200, n - 1) > 0.5);\nconst far = radiusInPixels(0.5, 20, Math.PI / 3, 1080);\nconsole.log(n, far.toFixed(1), segmentsFor(far, 0.5));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Reduza este modelo para o orçamento de triângulos informado. Preserve o contorno visto pelas câmeras listadas, passe o relevo interno para normal map e entregue as silhuetas antes e depois de cada vista.",
    "aiAdvancedPrompt": "Entradas: malha de origem, orçamento de triângulos, câmeras (posição, FOV vertical, resolução) e erro máximo de contorno em pixels. Distribua segmentos pelas curvas do contorno usando n = teto(π / acos(1 - e / r)), com r projetado em pixels. Proteja bordas abertas, quinas vivas, costuras de UV e loops de articulação. Simplifique o interior primeiro. Saídas: malha, normal map e relatório por câmera. Critério: renderize máscaras binárias de original e resultado e confirme que a distância máxima entre os contornos não passa de e e que os triângulos cabem no orçamento.",
    "aiKeywords": [
      "silhouette preservation",
      "contour polygon density",
      "silhouette edges",
      "screen-space error",
      "view-dependent LOD",
      "low poly optimization"
    ],
    "aiCaveats": [
      "Verificar só a vista frontal esconde facetas em perfil e de cima.",
      "O erro em pixels depende da resolução e do FOV: um valor em unidades do mundo não garante o mesmo resultado.",
      "Displacement aplicado só no pixel, como parallax mapping comum, não recorta o contorno."
    ],
    "tags": [
      "geometria",
      "malhas",
      "performance",
      "renderização",
      "web-3d"
    ],
    "references": [
      {
        "title": "Silhouette Clipping",
        "url": "https://hhoppe.com/silclip.pdf",
        "kind": "paper",
        "sourceName": "Sander, Gu, Gortler, Hoppe, Snyder (SIGGRAPH 2000)",
        "verified": true
      },
      {
        "title": "View-dependent refinement of progressive meshes",
        "url": "https://hhoppe.com/proj/vdrpm/",
        "kind": "paper",
        "sourceName": "Hugues Hoppe (SIGGRAPH 1997)",
        "verified": true
      }
    ]
  },
  {
    "slug": "bevel-chamfer",
    "name": "Bevel & Chamfer",
    "ptName": "Chanfro e arredondamento de arestas",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Troca arestas vivas por uma faixa chanfrada ou arredondada, para que as normais mudem aos poucos e a borda capture brilho especular.",
    "technicalExplanation": "Numa aresta viva a normal salta de uma face para a outra. A faixa com normais intermediárias tem área quase nula, então o reflexo da luz raramente aparece ali. O chamfer corta a aresta com uma face plana. O bevel com vários segmentos aproxima um arco. Para um arco de raio r entre faces cujas normais diferem em θ, o recuo em cada face é d = r·tan(θ/2). Em 90 graus, d = r e o chanfro plano tem largura r·√2. O custo cresce com os segmentos: numa caixa com cantos divididos em n² triângulos, o total é 12 + 24n + 8n², ou seja, 12 sem bevel, 44 com n = 1 e 156 com n = 3.",
    "howItWorks": "1) Escolha as arestas, em geral as que passam de um limite de ângulo. 2) Recue cada face vizinha pela distância d. 3) Ligue as duas novas bordas com uma faixa de 1 ou mais segmentos e feche os cantos. 4) Ajuste as normais, por suavização ou por normais ponderadas, para as faces grandes continuarem planas. Exemplo: raio de 1 cm, aresta a 2 m, câmera com FOV vertical de 50 graus e 1080 px de altura. Um pixel cobre cerca de 1,7 mm e a faixa plana de 1,41 cm, vista de frente, ocupa perto de 8 px. A 20 m ela fica menor que 1 px e tende a cintilar.",
    "problemsSolved": [
      "Por que meu cubo parece de plástico digital, sem nenhum brilho nas quinas?",
      "Como faço um objeto duro parecer que foi fabricado, com bordas que refletem a luz?"
    ],
    "whenToUse": [
      "Props de superfície dura vistos de perto, como móveis, máquinas e armas",
      "Malhas high poly que servem de fonte para bake de normal map",
      "Arestas que desenham a silhueta e precisam parecer arredondadas"
    ],
    "whenNotToUse": [
      "Objetos distantes em que a faixa ocupa menos de um pixel",
      "Instâncias em massa com orçamento apertado de vértices",
      "Arestas que precisam encaixar sem fresta visível, como módulos colados face a face"
    ],
    "advantages": [
      "Cria uma linha de brilho que acompanha a luz e a câmera",
      "Melhora a leitura da forma sem textura extra",
      "Muda a silhueta, o que um normal map não faz"
    ],
    "limitations": [
      "Multiplica triângulos e vértices: a caixa de 12 triângulos passa a 44 com um único segmento",
      "Com largura maior que a geometria suporta, as faces se cruzam; limite o valor ou use clamp",
      "Escala não uniforme no objeto, se não aplicada, deixa a largura diferente em cada eixo",
      "Faixas finas geram triângulos estreitos e aliasing especular à distância"
    ],
    "applications": [
      "Hard surface para jogos e visualização de produto",
      "Visualização de arquitetura e mobiliário",
      "Peças mecânicas vindas de CAD",
      "Bake de high poly para low poly"
    ],
    "technologies": [
      "Blender",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "RoundedBoxGeometry (addon do Three.js)",
        "ecosystem": "javascript",
        "url": "https://threejs.org/docs/pages/RoundedBoxGeometry.html"
      }
    ],
    "languages": [
      "JavaScript",
      "Python"
    ],
    "codeExample": "// Perfil de bevel entre duas faces cujas normais diferem em theta; a aresta viva fica na origem\nfunction bevelProfile(radius, segments, theta = Math.PI / 2) {\n  const setback = radius * Math.tan(theta / 2);\n  const points = [];\n  for (let i = 0; i <= segments; i++) {\n    const a = (theta * i) / segments;\n    const normal = [Math.cos(a), Math.sin(a)];\n    const position = [radius * (normal[0] - 1), radius * normal[1] - setback];\n    points.push({ position, normal });\n  }\n  return { setback, points };\n}\n// Caixa com n segmentos e cantos em n*n triângulos\nconst boxTriangles = (n) => 12 + 24 * n + 8 * n * n;\n\nconst { setback, points } = bevelProfile(0.01, 3);\nconst first = points[0].position;\nconst last = points[points.length - 1].position;\nconst width = Math.hypot(last[0] - first[0], last[1] - first[1]);\nconsole.assert(Math.abs(setback - 0.01) < 1e-12, \"recuo de 1 cm\");\nconst oblique = bevelProfile(0.01, 3, Math.PI / 3);\nfor (const p of [oblique.points[0], oblique.points[3]]) {\n  console.assert(Math.abs(Math.hypot(...p.position) - oblique.setback) < 1e-12, \"recuo igual nas duas faces\");\n}\nconsole.assert(Math.abs(width - 0.01 * Math.SQRT2) < 1e-12, \"largura do chanfro\");\nconsole.assert(boxTriangles(1) === 44, \"cubo chanfrado\");\nconsole.log(width.toFixed(4), boxTriangles(1), boxTriangles(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Substitua as caixas de arestas vivas da cena por RoundedBoxGeometry do Three.js, com raio em unidades da cena e 2 segmentos. Mantenha as dimensões externas e informe o número de triângulos antes e depois.",
    "aiAdvancedPrompt": "Gere uma função que receba largura, altura, profundidade, raio em metros e número de segmentos e devolva uma BufferGeometry de caixa arredondada com posições, normais e UVs. Mantenha o raio abaixo da metade da menor dimensão. As faces planas devem ter normais constantes e as faixas, normais do arco, sem emendas visíveis. Valide que a caixa envolvente mantém as dimensões pedidas, que toda normal tem comprimento 1 e que não há triângulos de área zero. Informe os triângulos para 1, 2 e 4 segmentos.",
    "aiKeywords": [
      "bevel",
      "chamfer",
      "rounded edge",
      "fillet",
      "hard surface",
      "specular highlight",
      "harden normals"
    ],
    "aiCaveats": [
      "O raio está em unidades da cena: 0.01 é 1 cm só se a unidade for o metro",
      "Aplique a escala antes do bevel ou a largura fica distorcida",
      "Se trocar geometrias em tempo de execução, chame dispose() na antiga",
      "Suavizar todas as normais sem ponderar faz as faces planas parecerem infladas"
    ],
    "tags": [
      "geometria",
      "malhas",
      "renderização",
      "pbr",
      "reflexos"
    ],
    "references": [
      {
        "title": "Bevel Modifier",
        "url": "https://docs.blender.org/manual/en/latest/modeling/modifiers/generate/bevel.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      },
      {
        "title": "RoundedBoxGeometry",
        "url": "https://threejs.org/docs/pages/RoundedBoxGeometry.html",
        "kind": "docs",
        "sourceName": "three.js docs",
        "verified": true
      }
    ]
  },
  {
    "slug": "weighted-normals",
    "name": "Weighted Normals",
    "ptName": "Normais ponderadas",
    "categorySlug": "geometria-matematica-3d",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Calcula a normal de cada vértice como média ponderada das normais das faces vizinhas, por área ou ângulo, para que faces planas grandes não fiquem com gradientes de sombra.",
    "technicalExplanation": "A normal de vértice é n = normalize(Σ wᵢ·nᵢ), com nᵢ unitária por face incidente. A escolha de wᵢ define o sombreamento. Peso igual depende de como a malha foi triangulada. Peso por área faz as faces grandes dominarem: em um chanfro estreito, a normal nos vértices fica quase igual à da face plana vizinha, então a face plana sombreia plana e a curva se concentra no chanfro. Peso pelo ângulo do canto não muda quando uma face é subdividida no mesmo plano. Em triângulos, o produto vetorial e1×e2 sem normalizar já tem comprimento igual ao dobro da área, logo somá-lo equivale a ponderar por área. A posição dos vértices e a contagem de triângulos não mudam.",
    "howItWorks": "1. Para cada face, calcule a normal unitária e a área. 2. Em cada vértice, ou em cada grupo separado por arestas duras, some wᵢ·nᵢ das faces incidentes. 3. Normalize a soma e grave como normal customizada. Exemplo: um vértice toca uma face plana de área 10 com normal (0,0,1) e um chanfro de área 1 com normal (0.707,0,0.707). Com peso igual, a normal inclina 22,5° em relação à face plana. Com peso por área, a soma é (0.707, 0, 10.707) e a inclinação cai para cerca de 3,8°.",
    "problemsSolved": [
      "Por que as faces planas do meu modelo com chanfro aparecem com manchas e gradientes de sombra?",
      "Como fazer bordas arredondadas parecerem suaves em um modelo low poly sem adicionar loops de suporte?"
    ],
    "whenToUse": [
      "Modelos hard surface com chanfros estreitos ao lado de faces planas grandes.",
      "Props e módulos de arquitetura para tempo real em que loops extras custam triângulos demais.",
      "Ao gerar ou editar malhas por código e precisar recalcular normais estáveis."
    ],
    "whenNotToUse": [
      "Superfícies orgânicas com triângulos de tamanhos muito diferentes, onde o peso por área puxa a normal para os maiores.",
      "Arestas que devem ser vivas: use normais separadas por vértice duplicado ou aresta marcada como dura."
    ],
    "advantages": [
      "Melhora o sombreamento sem mover vértices nem adicionar triângulos.",
      "O custo é pago na criação do asset ou no carregamento; o shader lê a normal como qualquer outra.",
      "Uma passada linear sobre as faces basta."
    ],
    "limitations": [
      "Recalcular normais no motor ou na importação apaga as normais customizadas.",
      "Um normal map assado com outras normais de vértice ou outra base tangente mostra manchas; asse depois de definir as normais.",
      "Deformação por skinning ou morph muda áreas e ângulos, e as normais gravadas deixam de refletir os pesos originais."
    ],
    "applications": [
      "Armas, veículos e props hard surface em jogos.",
      "Kits modulares de arquitetura.",
      "Peças mecânicas em visualização de produto na web.",
      "Malhas procedurais com chanfro gerado por código."
    ],
    "technologies": [
      "Blender",
      "glTF"
    ],
    "libraries": [
      {
        "name": "Blender Weighted Normal Modifier",
        "ecosystem": "Blender",
        "url": "https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/weighted_normal.html"
      }
    ],
    "languages": [
      "JavaScript",
      "Python"
    ],
    "codeExample": "const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];\nconst cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];\nconst unit = (v) => v.map((x) => x / Math.hypot(...v));\n\nfunction areaWeightedNormals(positions, triangles) {\n  const sums = positions.map(() => [0, 0, 0]);\n  for (const [i, j, k] of triangles) {\n    // comprimento do produto vetorial = 2 x área\n    const n = cross(sub(positions[j], positions[i]), sub(positions[k], positions[i]));\n    for (const v of [i, j, k]) {\n      for (let c = 0; c < 3; c++) sums[v][c] += n[c];\n    }\n  }\n  return sums.map(unit);\n}\n\n// face plana grande (área 5) e face inclinada pequena, aresta comum 0-1\nconst positions = [[0, 0, 0], [0, 1, 0], [-10, 0, 0], [0.5, 0, -0.5]];\nconst triangles = [[0, 1, 2], [1, 0, 3]];\nconst n = areaWeightedNormals(positions, triangles)[0];\nconst tilt = (Math.acos(n[2]) * 180) / Math.PI;\nconsole.assert(tilt > 2 && tilt < 4, 'a face grande deve dominar');\nconsole.log(n, tilt.toFixed(2) + ' graus');",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva uma função que receba posições e índices de triângulos e devolva normais de vértice ponderadas por área. Some o produto vetorial sem normalizar e normalize só no fim. Teste: um cubo com vértices separados por face deve devolver as normais dos eixos.",
    "aiAdvancedPrompt": "Implemente normais ponderadas para uma malha indexada. Entradas: posições, índices, modo (area, angle, area_angle) e ângulo de aresta dura em graus. Saída: posições, índices e normais, duplicando vértices onde o ângulo entre faces adjacentes passar do limite. Ignore triângulos degenerados e não gere NaN quando a soma for zero. Verifique: toda normal tem comprimento 1 com erro menor que 1e-6; no modo angle, subdividir uma face no mesmo plano não altera as normais; no modo area, um chanfro estreito mantém as normais das faces grandes a poucos graus da normal da face.",
    "aiKeywords": [
      "face-weighted normals",
      "area-weighted normals",
      "angle-weighted normals",
      "vertex normals",
      "custom split normals",
      "hard surface",
      "bevel shading"
    ],
    "aiCaveats": [
      "Normalizar a normal de cada face antes de somar remove o peso por área.",
      "Vértices duplicados por UV ou material somam só parte das faces e criam costura; agrupe por posição sem juntar arestas duras.",
      "Com escala não uniforme, transforme normais pela matriz normal (inversa transposta) e normalize de novo.",
      "Em BufferGeometry não indexada, computeVertexNormals do Three.js devolve normais planas por triângulo."
    ],
    "tags": [
      "geometria",
      "malhas",
      "renderização",
      "materiais",
      "pipeline"
    ],
    "references": [
      {
        "title": "Weighted Normal Modifier - Blender Manual",
        "url": "https://docs.blender.org/manual/en/latest/modeling/modifiers/normals/weighted_normal.html",
        "kind": "docs",
        "sourceName": "Blender",
        "verified": true
      },
      {
        "title": "Weights for Computing Vertex Normals from Facet Normals (Nelson Max, 1999), registro bibliográfico",
        "url": "https://ftp.math.utah.edu/pub/tex/bib/idx/jgraphtools/4/2/1-6.html",
        "kind": "paper",
        "sourceName": "Journal of Graphics Tools",
        "verified": true
      },
      {
        "title": "Computing Vertex Normals by Weighting",
        "url": "https://help.autodesk.com/cloudhelp/2017/ENU/Max-SDK/files/GUID-0FCB4578-77F8-4F05-99CD-349E85F13639.htm",
        "kind": "docs",
        "sourceName": "Autodesk 3ds Max SDK",
        "verified": true
      }
    ]
  },
  {
    "slug": "smoothing-groups",
    "name": "Smoothing Groups",
    "ptName": "Grupos de suavização",
    "categorySlug": "geometria-matematica-3d",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Marcam quais faces vizinhas compartilham normais de vértice. Onde os grupos se separam, a iluminação mostra uma aresta dura; onde coincidem, a superfície parece lisa.",
    "technicalExplanation": "A iluminação usa a normal de cada canto de face, interpolada dentro do triângulo. No 3ds Max, cada face guarda uma máscara de 32 bits. Duas faces que tocam um vértice se suavizam quando (a & b) != 0. A normal do canto é a soma normalizada das normais das faces desse conjunto. Sem bit comum, o mesmo ponto recebe normais diferentes (split normals). A posição não muda, mas o buffer da GPU precisa duplicar o vértice, porque cada vértice carrega uma só normal. Um cubo de 8 posições com todas as arestas duras vira 24 vértices e segue com 12 triângulos. No formato OBJ, a linha s número abre um grupo e s off ou s 0 o desliga.",
    "howItWorks": "1. Calcule a normal de cada face por produto vetorial. 2. Em cada vértice, junte as faces que compartilham grupo. 3. Some as normais de cada conjunto e normalize. 4. Crie um vértice de GPU para cada normal distinta. Exemplo: no canto de um cubo, as faces +X e +Y estão no grupo 1 e a face +Z no grupo 2. +X e +Y recebem (0.707, 0.707, 0). +Z mantém (0, 0, 1). O canto vira 2 vértices. Uma alternativa automática é o crease angle: a aresta fica dura quando o ângulo entre as normais das faces passa de um limite, como 30°.",
    "problemsSolved": [
      "Por que meu cubo parece inflado e com manchas de sombra nos cantos?",
      "Como deixar um cilindro liso na lateral e com borda nítida na tampa sem adicionar polígonos?",
      "Por que o modelo exportado aparece todo facetado no motor?"
    ],
    "whenToUse": [
      "Modelos hard-surface com superfícies curvas e quinas na mesma malha",
      "Arquitetura e peças mecânicas low-poly sem normal map",
      "Importação de formatos ou ferramentas que usam grupos, como OBJ e 3ds Max"
    ],
    "whenNotToUse": [
      "Malhas orgânicas sem quinas, onde um único grupo resolve",
      "Quinas que precisam de brilho arredondado: use bevel com weighted normals",
      "Estilo totalmente facetado, que pode usar flat shading no shader"
    ],
    "advantages": [
      "Controla a aparência das arestas sem mover nem criar faces",
      "Custo nulo no fragment shader, pois só altera as normais exportadas",
      "Uma máscara de bits é compacta e barata de testar"
    ],
    "limitations": [
      "Cada aresta dura duplica vértices no buffer da GPU e reduz o reaproveitamento do cache de vértices",
      "Não altera a silhueta: um cilindro com poucos lados continua poligonal no contorno",
      "Máscaras sobrepostas podem unir faces por transitividade, e cada ferramenta trata isso a seu modo",
      "No OBJ, normais explícitas (vn) prevalecem sobre os grupos, e importadores podem ignorar a linha s"
    ],
    "applications": [
      "Props hard-surface em jogos",
      "Visualização arquitetônica",
      "Peças CAD convertidas em malha",
      "Pipelines de exportação para motores de jogo"
    ],
    "technologies": [
      "Wavefront OBJ",
      "3ds Max"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "// Triângulos de um canto de cubo; o vértice 0 é comum aos três.\nconst faces = [\n  { n: [1, 0, 0], group: 1 },\n  { n: [0, 1, 0], group: 1 },\n  { n: [0, 0, 1], group: 2 }, // grupo diferente: aresta dura\n];\n\nconst normalize = (v) => {\n  const len = Math.hypot(...v);\n  return v.map((c) => c / len);\n};\n\n// Soma só as faces que compartilham algum bit com a face pedida.\n// Não trata a união transitiva de grupos sobrepostos.\nfunction cornerNormal(face) {\n  const sum = [0, 0, 0];\n  for (const other of faces) {\n    if (other !== face && (face.group & other.group) === 0) continue;\n    for (let i = 0; i < 3; i++) sum[i] += other.n[i];\n  }\n  return normalize(sum);\n}\n\nconst normals = faces.map(cornerNormal);\nconst unique = new Set(normals.map((n) => n.join(\",\")));\n\nconsole.assert(Math.abs(normals[0][0] - Math.SQRT1_2) < 1e-9);\nconsole.assert(normals[2][2] === 1);\nconsole.assert(unique.size === 2);\nconsole.log(\"normais no vértice 0:\", [...unique]);\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva uma função que receba posições, triângulos e um grupo de suavização por triângulo e devolva posições e normais por vértice, duplicando vértices nas arestas duras. Verifique: um cubo com um grupo por lado gera 24 vértices.",
    "aiAdvancedPrompt": "Implemente a geração de normais com smoothing groups em máscara de 32 bits. Entradas: positions (Float32Array), indices (Uint32Array), groups (Uint32Array, um por triângulo). Em cada posição, una as faces cujas máscaras se sobrepõem, inclusive por transitividade; máscara 0 fica isolada. Pondere cada face pelo ângulo do canto e normalize. Saídas: positions, normals, indices e um mapa do vértice novo para o original. Testes: cubo com seis grupos distintos gera 24 vértices; com um grupo gera 8; área zero não produz NaN.",
    "aiKeywords": [
      "hard edges",
      "split normals",
      "crease angle",
      "vertex normals",
      "flat shading",
      "smooth shading",
      "bitmask"
    ],
    "aiCaveats": [
      "Triângulos degenerados geram normal nula e NaN ao normalizar",
      "Soldar vértices só por posição depois do cálculo desfaz as arestas duras",
      "Escala não uniforme exige transformar normais pela matriz inversa transposta",
      "Em normal maps, mudar as arestas duras depois do bake exige refazer o bake"
    ],
    "tags": [
      "geometria",
      "malhas",
      "shaders",
      "renderização",
      "pipeline"
    ],
    "references": [
      {
        "title": "Computing Vertex Normals",
        "url": "https://help.autodesk.com/cloudhelp/2022/ENU/Max-Developer-Help/3ds_max_sdk_features/modeling/meshes/computing_vertex_normals.html",
        "kind": "docs",
        "sourceName": "Autodesk",
        "verified": true
      },
      {
        "title": "Object Files (.obj)",
        "url": "https://paulbourke.net/dataformats/obj/",
        "kind": "docs",
        "sourceName": "Paul Bourke",
        "verified": true
      }
    ]
  },
  {
    "slug": "kitbashing",
    "name": "Kitbashing",
    "ptName": "Montagem com kit de peças",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Montar um modelo novo combinando peças 3D prontas: painéis, canos, parafusos e módulos são posicionados, escalados e unificados em vez de modelados do zero.",
    "technicalExplanation": "Kitbashing é composição. Cada peça colocada é uma referência a uma malha mais uma transformação (posição, rotação, escala). Enquanto as referências são preservadas, a memória de geometria cresce com o número de malhas únicas, e os triângulos processados crescem com o número de cópias. Com instancing, cópias da mesma malha e material saem em uma draw call. Unir tudo em uma malha só reduz objetos, mas duplica os vértices de cada cópia e prejudica o culling por peça. Peças que se interpenetram continuam sendo cascas separadas: há faces escondidas que custam rasterização e espaço de UV, e não há topologia contínua. O nome vem do modelismo, onde se juntam peças de kits plásticos diferentes. O resultado convence quando escala, densidade de texel, chanfros e materiais são coerentes.",
    "howItWorks": "1. Reúna um kit com unidade, pivô e densidade de texel padronizados.\n2. Faça o blockout da forma grande com volumes simples.\n3. Substitua os volumes por peças grandes, depois médias, depois detalhes.\n4. Unifique materiais e esconda junções com peças de borda ou decals.\n5. Decida a saída: manter instâncias, unir malhas ou fazer remesh e bake em um low poly.\nExemplo: 200 peças no total, cópias de 8 malhas de 500 triângulos, um material por malha. A cena desenha 100.000 triângulos, armazena 4.000 únicos e, com instancing, usa 8 draw calls no lugar de 200.",
    "problemsSolved": [
      "Como criar um prédio ou nave cheia de detalhes sem modelar cada parafuso?",
      "Como testar várias silhuetas de um conceito em poucas horas?",
      "Como montar muitas variações de cenário com poucos assets?"
    ],
    "whenToUse": [
      "Arte conceitual e blockout que precisam de várias iterações rápidas",
      "Superfícies duras com detalhe repetitivo: ficção científica, indústria, arquitetura",
      "Cenários em que as mesmas peças podem ser instanciadas"
    ],
    "whenNotToUse": [
      "Formas orgânicas contínuas que vão deformar em animação",
      "Impressão 3D ou simulação sem antes unir as peças em um sólido fechado",
      "Objeto herói visto de perto, onde junções e repetição aparecem"
    ],
    "advantages": [
      "Reduz o tempo de modelagem, UV e textura, pois a peça já vem pronta",
      "Mantém edição não destrutiva: trocar ou mover uma peça é imediato",
      "Repetição de malhas permite instancing"
    ],
    "limitations": [
      "Interpenetrações geram faces ocultas, overdraw e sombras de contato erradas no bake",
      "Espelhar com escala negativa inverte a orientação dos triângulos ao aplicar a transformação",
      "Escala não uniforme deforma chanfros e altera a densidade de texel",
      "Peças de origens diferentes trazem unidades, eixos e materiais incompatíveis, o que aumenta draw calls"
    ],
    "applications": [
      "Cenários modulares de jogos",
      "Arte conceitual de veículos, robôs e cidades",
      "Set dressing em cinema e animação",
      "Modelismo físico e miniaturas"
    ],
    "aiBasicPrompt": "Monte um posto industrial de ficção científica usando só as peças do kit listado. Entrada: nomes das malhas e dimensões em metros. Saída: lista de instâncias com malha, posição, rotação e escala uniforme. Critério: nenhuma peça flutuando e no máximo 3 materiais.",
    "aiAdvancedPrompt": "Escreva um montador de kitbashing. Entradas: catálogo de peças (malha, caixa envolvente, sockets com posição e normal, material), volume de blockout e semente. Saída: lista de instâncias agrupadas por malha e material, com matriz 4x4. Regras: encaixar socket em socket com normais opostas, escala uniforme entre 0,8 e 1,2, rejeitar sobreposição de caixas acima de 10% do menor volume, preencher peças grandes antes das pequenas. Espelhamentos usam uma malha espelhada própria. Critérios: mesma semente gera a mesma saída e o número de grupos é igual ao número de pares malha e material usados.",
    "aiCaveats": [
      "O agente pode inventar nomes de peças; valide cada referência contra o catálogo",
      "Peças posicionadas só pela origem ficam flutuando se o pivô não for padronizado; use caixas ou sockets",
      "Confira unidades e eixo vertical: um kit em centímetros e Z para cima sai 100 vezes maior e deitado numa cena em metros e Y para cima",
      "A licença do kit pode restringir redistribuição ou uso com IA"
    ],
    "technologies": [
      "Blender",
      "Unreal Engine",
      "Unity"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "Python"
    ],
    "codeExample": "// Peças do kit: id da malha e número de triângulos\nconst kit = { painel: 500, cano: 300, caixa: 120 };\n// Montagem: malha, posição x e escala x (-1 espelha a peça)\nconst scene = [\n  { mesh: 'painel', x: 0, sx: 1 },\n  { mesh: 'painel', x: 2, sx: -1 },\n  { mesh: 'cano', x: 1, sx: 1 },\n  { mesh: 'cano', x: 3, sx: 1 },\n  { mesh: 'caixa', x: 1, sx: 1 },\n];\nconst unique = [...new Set(scene.map((p) => p.mesh))];\nconst drawn = scene.reduce((s, p) => s + kit[p.mesh], 0);\nconst stored = unique.reduce((s, m) => s + kit[m], 0);\n// Área com sinal de um triângulo após a transformação (x, y)\nconst tri = [[0, 0], [1, 0], [0, 1]];\nfunction signedArea({ x, sx }) {\n  const [a, b, c] = tri.map(([u, v]) => [u * sx + x, v]);\n  return ((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;\n}\nconst flipped = scene.filter((p) => signedArea(p) < 0);\n\nconsole.assert(drawn === 1720 && stored === 920, 'contagem de triângulos');\nconsole.assert(flipped.length === 1, 'só a peça espelhada inverte');\nconsole.log({ drawn, stored, grupos: unique.length, inverterFaces: flipped.length });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "kitbash",
      "asset reuse",
      "modular kit",
      "hard surface",
      "set dressing",
      "instancing"
    ],
    "tags": [
      "geometria",
      "malhas",
      "pipeline",
      "procedural",
      "performance"
    ],
    "references": [
      {
        "title": "Kitbashing",
        "url": "https://en.wikipedia.org/wiki/Kitbashing",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": true
      },
      {
        "title": "Realizing rapid conceptual design with kitbashing",
        "url": "https://unity.com/blog/games/realizing-rapid-conceptual-design-with-kitbashing",
        "kind": "article",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Instanced Static Mesh Component in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/instanced-static-mesh-component-in-unreal-engine?lang=en-US",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "modular-assets",
    "name": "Modular Assets",
    "ptName": "Assets modulares",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Kit de peças intercambiáveis, com medidas e pivôs padronizados, que se encaixam numa grade para montar muitos ambientes diferentes.",
    "technicalExplanation": "Um kit modular é um sistema de peças com um contrato comum. Cada peça cabe num footprint, uma caixa cujos lados são múltiplos de uma célula base, e só encosta na borda onde se conecta a outra. O pivô fica sempre no mesmo lugar (por exemplo, o centro da base), então posição = k × passo de snap preserva o encaixe, assim como rotações de 90° em peças de base quadrada. Footprints múltiplos entre si fecham: 512 combina com 256, mas 384 ao lado de 256 gera sobras ou sobreposições. A memória cresce com o número de peças únicas e a variedade vem das combinações. Repetir a mesma malha permite usar instancing, e peças separadas podem ser descartadas por culling.",
    "howItWorks": "1. Escolha a célula, por exemplo 256 unidades, a partir do personagem, das portas e da altura do piso. 2. Teste o kit com blocos cinza antes da arte final. 3. Modele parede, canto, piso, porta e fim de corredor dentro do footprint, com bordas que coincidam e o pivô combinado. 4. Monte o nível com snap, muitas vezes em meia célula (128). Uma sala de 512 com a borda esquerda em x = 0 termina em x = 512, onde começa o corredor, sem fresta. 5. Varie com decals, materiais, props e mistura de kits.",
    "problemsSolved": [
      "Como montar muitos níveis ou prédios sem modelar cada ambiente do zero?",
      "Como evitar frestas e sobreposições quando junto paredes e pisos?",
      "Como uma equipe pequena de arte consegue abastecer vários level designers?"
    ],
    "whenToUse": [
      "Interiores, masmorras, cidades e bases com estrutura repetida",
      "Projetos em que o layout muda muito durante a produção",
      "Geração procedural de níveis a partir de peças com regras de conexão"
    ],
    "whenNotToUse": [
      "Paisagens orgânicas e formas únicas, em que a grade fica visível",
      "Cena única ou peça de destaque, em que o custo do kit não se paga",
      "Câmera próxima de um marco que precisa de silhueta própria"
    ],
    "advantages": [
      "Poucas malhas e materiais geram muitos layouts",
      "Correção numa peça se propaga para todas as cópias",
      "Blocagem e iteração rápidas, com snap"
    ],
    "limitations": [
      "Repetição visível cansa o jogador, sobretudo em detalhes chamativos",
      "Mudar pivô ou footprint tarde obriga a corrigir muitas instâncias já posicionadas",
      "Muitas peças separadas aumentam draw calls se não houver instancing ou agrupamento",
      "Juntas podem mostrar costuras de normais, iluminação assada ou z-fighting em faces coplanares"
    ],
    "applications": [
      "Masmorras e interiores em RPGs",
      "Fachadas e quarteirões de cidades",
      "Corredores de estações e naves em jogos de ficção científica",
      "Configuradores de ambientes e arquitetura na web"
    ],
    "technologies": [
      "Unreal Engine",
      "Grid snapping",
      "GPU instancing"
    ],
    "libraries": [
      {
        "name": "Three.js InstancedMesh",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/InstancedMesh.html"
      }
    ],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "const CELL = 256; // lado da célula, em unidades da engine\nconst SNAP = CELL / 2;\nconst snap = v => Math.round(v / SNAP) * SNAP;\n\n// Cada peça declara largura e profundidade do footprint\nconst kit = { sala: [512, 512], corredor: [256, 256], torto: [384, 256] };\nconst fitsGrid = ([w, d]) => w % CELL === 0 && d % CELL === 0;\n\n// x e z marcam o canto mínimo do footprint já girado, não o centro\nfunction place(name, x, z, quarterTurns) {\n  const [w, d] = kit[name];\n  const odd = quarterTurns % 2 !== 0;\n  return { name, x: snap(x), z: snap(z), w: odd ? d : w, d: odd ? w : d };\n}\n\nconst sala = place('sala', 3, -2, 0);\nconst corredor = place('corredor', 509.7, 130, 1);\n\n// A borda direita da sala encontra a borda esquerda do corredor\nconst gap = corredor.x - (sala.x + sala.w);\nconsole.assert(sala.x === 0 && corredor.x === 512 && corredor.z === 128);\nconsole.assert(gap === 0, 'fresta entre peças');\nconsole.assert(fitsGrid(kit.sala) && !fitsGrid(kit.torto));\nconsole.log({ sala, corredor, gap });\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um kit modular com parede, canto, piso e porta. Célula de 256 unidades, pivô no centro da base, rotações de 90°. Entregue uma tabela com nome e footprint de cada peça e um teste que monte uma sala 2×2 sem frestas nem sobreposições.",
    "aiAdvancedPrompt": "Implemente um montador de níveis modular. Entradas: catálogo de peças (id, footprint em células, sockets por borda, malha) e lista de colocações (id, célula x/z, rotação em múltiplos de 90°). Saídas: matrizes por instância agrupadas por id e relatório de erros. Use célula de 256 unidades e pivô no centro da base. Rejeite sobreposição de células e sockets vizinhos incompatíveis. Critério: num layout de teste com 20 peças, zero sobreposições, zero sockets incompatíveis, posições exatas na grade e um draw call por par de malha e material.",
    "aiKeywords": [
      "modular kit",
      "grid snapping",
      "footprint",
      "pivot placement",
      "level design",
      "sockets",
      "environment art",
      "instancing"
    ],
    "aiCaveats": [
      "Confira unidade e eixo vertical: metros com Y para cima e centímetros com Z para cima quebram o encaixe",
      "Girar 90° uma peça com footprint retangular troca largura e profundidade em torno do pivô e pode tirá-la da grade",
      "Não acumule posições em float; guarde índices inteiros de célula e converta no final",
      "Escalar uma peça para tapar fresta distorce a densidade de texels e desalinha o resto do kit"
    ],
    "tags": [
      "arquitetura",
      "geometria",
      "malhas",
      "pipeline",
      "performance",
      "procedural"
    ],
    "references": [
      {
        "title": "Skyrim's Modular Approach to Level Design",
        "url": "https://gamedeveloper.com/design/skyrim-s-modular-approach-to-level-design",
        "kind": "article",
        "sourceName": "Game Developer",
        "verified": true
      },
      {
        "title": "Designing and Building Worlds in Unreal Engine for Maya Users",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/designing-and-building-worlds-in-unreal-engine-for-maya-users?lang=en-US",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "occlusion-culling",
    "name": "Occlusion Culling",
    "ptName": "Descarte por oclusão",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Evita desenhar objetos que estão totalmente escondidos atrás de outros mais próximos, testando a visibilidade antes de gastar vértices e pixels.",
    "technicalExplanation": "O depth buffer já resolve a visibilidade por pixel, mas só depois que a GPU processou os vértices do objeto. O occlusion culling decide antes, por objeto, usando um volume envolvente (caixa ou esfera). Se todo o volume projetado está atrás da profundidade dos oclusores, o objeto é descartado. O teste precisa ser conservador: na dúvida, desenha. Um falso visível custa tempo; um falso oculto abre um buraco na imagem. Só compensa quando o custo do teste é menor que o trabalho evitado. As formas comuns são occlusion queries na GPU, pirâmide de profundidade (Hi-Z), rasterização de oclusores na CPU e conjunto potencialmente visível (PVS) pré-calculado por região da câmera.",
    "howItWorks": "1. Escolha oclusores grandes, como paredes, prédios e terreno. 2. Grave a profundidade deles. 3. Projete o volume envolvente de cada candidato e obtenha o retângulo na tela e o ponto mais próximo. 4. Compare: se o ponto mais próximo do candidato está atrás do oclusor em todos os pixels do retângulo, descarte. Exemplo: uma parede a 10 m cobre as colunas 2 a 7. Uma caixa a 25 m nas colunas 3 a 6 é descartada. Outra a 25 m nas colunas 6 a 9 é desenhada, porque as colunas 8 e 9 estão livres. Com occlusion queries, o resultado chega em um quadro posterior, então se reaproveita a visibilidade anterior.",
    "problemsSolved": [
      "Por que a cena fica lenta se quase tudo está escondido atrás das paredes?",
      "Como deixar de desenhar salas e prédios que a câmera não consegue ver?"
    ],
    "whenToUse": [
      "Interiores, cidades e cânions, onde poucos objetos aparecem a cada quadro.",
      "Objetos escondidos caros em vértices, draw calls ou shaders.",
      "Cenas estáticas em que um PVS pode ser calculado antes."
    ],
    "whenNotToUse": [
      "Campo aberto ou vista aérea, onde quase nada se esconde.",
      "Cenas pequenas, em que o teste custa mais que desenhar."
    ],
    "advantages": [
      "Reduz draw calls, vértices e pixels de objetos que não aparecem.",
      "Com teste conservador e dados do quadro atual, não altera a imagem final."
    ],
    "limitations": [
      "Resultados de queries atrasam e objetos revelados podem surgir um ou mais quadros depois.",
      "Esperar o resultado da query no mesmo quadro trava a CPU ou a GPU.",
      "Caixas envolventes folgadas fazem objetos escondidos passarem como visíveis.",
      "PVS pré-calculado não acompanha portas e paredes que se movem ou são destruídas."
    ],
    "applications": [
      "Jogos em interiores com salas e corredores.",
      "Visualização de cidades no nível da rua.",
      "Navegação em modelos CAD e BIM com muitas peças internas.",
      "Renderização guiada pela GPU, com teste por instância ou cluster."
    ],
    "aiBasicPrompt": "Adicione occlusion culling à minha cena. Entrada: lista de objetos com caixa envolvente e câmera. Saída: lista dos visíveis. Aplique frustum culling antes, seja conservador e mostre quantos draw calls foram poupados. A imagem deve ser igual com o culling ligado e desligado.",
    "aiAdvancedPrompt": "Implemente occlusion culling com occlusion queries em WebGL 2. Entradas: objetos com AABB, câmera e depth buffer. Use ANY_SAMPLES_PASSED_CONSERVATIVE, desenhe primeiro os visíveis do quadro anterior de perto para longe, também com query, e teste as caixas dos ocultos sem escrever cor nem profundidade. Leia resultados só quando QUERY_RESULT_AVAILABLE for verdadeiro, sem bloquear. Trate como visível o objeto novo ou cuja caixa cruza o near plane. Libere as queries de objetos removidos. Critério: nenhum objeto visível some por mais de poucos quadros e o painel mostra draw calls e tempo de quadro com e sem culling.",
    "aiCaveats": [
      "Comparar profundidade linear com profundidade do depth buffer, que é não linear, descarta objetos errados.",
      "Uma caixa que cruza o near plane pode retornar zero amostras com a câmera dentro dela.",
      "Criar uma query nova a cada quadro sem deleteQuery acumula memória de GPU até a coleta de lixo.",
      "Objetos fora da tela ainda precisam de frustum culling."
    ],
    "technologies": [
      "WebGL 2",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "WebGL 2 Query API",
        "ecosystem": "Web",
        "url": "https://developer.mozilla.org/docs/Web/API/WebGL2RenderingContext/beginQuery"
      }
    ],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "// Depth buffer 1D: 10 colunas, profundidade em metros\nconst depth = new Array(10).fill(Infinity);\n\nfunction drawOccluder(x0, x1, z) {\n  for (let x = x0; x <= x1; x++) depth[x] = Math.min(depth[x], z);\n}\n\n// x0..x1: colunas cobertas pela caixa; zNear: seu ponto mais próximo\nfunction isOccluded(x0, x1, zNear) {\n  for (let x = x0; x <= x1; x++) {\n    if (zNear <= depth[x]) return false;\n  }\n  return true;\n}\n\ndrawOccluder(2, 7, 10);\nconst hidden = isOccluded(3, 6, 25);\nconst partial = isOccluded(6, 9, 25);\nconst front = isOccluded(3, 6, 5);\n\nconsole.assert(hidden === true, 'atrás da parede');\nconsole.assert(partial === false, 'colunas 8 e 9 livres');\nconsole.assert(front === false, 'na frente da parede');\nconsole.log({ hidden, partial, front });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "occlusion query",
      "potentially visible set",
      "occlusion culling",
      "occluder",
      "Hi-Z",
      "bounding box",
      "visibility determination"
    ],
    "tags": [
      "performance",
      "renderização",
      "gpu",
      "geometria",
      "web-3d"
    ],
    "references": [
      {
        "title": "Chapter 6. Hardware Occlusion Queries Made Useful",
        "url": "https://developer.nvidia.com/gpugems/GPUGems2/gpugems2_chapter06.html",
        "kind": "article",
        "sourceName": "NVIDIA GPU Gems 2",
        "verified": true
      },
      {
        "title": "A Survey of Visibility for Walkthrough Applications",
        "url": "https://www.sci.utah.edu/~csilva/papers/tvcg2003bcr.pdf",
        "kind": "paper",
        "sourceName": "IEEE TVCG",
        "verified": true
      },
      {
        "title": "WebGL2RenderingContext: beginQuery() method",
        "url": "https://developer.mozilla.org/docs/Web/API/WebGL2RenderingContext/beginQuery",
        "kind": "docs",
        "sourceName": "MDN",
        "verified": true
      }
    ]
  },
  {
    "slug": "hi-z-occlusion",
    "name": "Hi-Z Occlusion Culling",
    "ptName": "Culling de oclusão com Z hierárquico",
    "acronym": "HZB",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Descarta na GPU o que está escondido, comparando a caixa de cada objeto com uma pirâmide que guarda a maior profundidade de cada região da tela.",
    "technicalExplanation": "A pirâmide Z (HZB) é uma cadeia de mips do depth buffer. Cada texel guarda a profundidade mais distante dos texels que cobre no nível anterior: max com profundidade padrão, min com reverse-Z. O invariante é conservador: se o ponto mais próximo de um objeto está atrás desse valor em toda a área que ele ocupa, nenhum pixel dele passaria no teste de profundidade. Para um retângulo de w x h pixels, o nível ceil(log2(max(w, h))) limita a leitura a no máximo 2x2 texels, custo constante por objeto. O erro possível é desenhar algo escondido. Essa garantia só vale se a profundidade lida corresponde à câmera e à cena testadas.",
    "howItWorks": "1) Reduza o depth buffer nível a nível, em blocos 2x2, até formar a pirâmide. 2) Projete a caixa envolvente e obtenha o retângulo na tela e a profundidade mais próxima. 3) Escolha o nível: um retângulo de 37x20 pixels usa ceil(log2 37) = 6, com texels de 64 pixels. 4) Leia os texels cobertos e pegue o maior. Se o objeto está em 0,45 e o maior é 0,30, descarte; se um texel vê o céu (1,0), desenhe. Na versão em duas fases, a primeira testa contra a pirâmide do quadro anterior e desenha o que passa. A segunda reconstrói a pirâmide, testa de novo os rejeitados e desenha os que apareceram.",
    "problemsSolved": [
      "Como parar de desenhar milhares de objetos que estão atrás de paredes ou morros?",
      "Como testar visibilidade na GPU sem esperar a resposta voltar para a CPU?",
      "Como descartar geometria escondida em cena dinâmica sem pré-calcular visibilidade?"
    ],
    "whenToUse": [
      "Cenas com muita sobreposição, como cidades, interiores e vegetação densa",
      "Pipelines em que um compute shader monta os argumentos de draw indireto",
      "Muitas instâncias ou meshlets com custo alto de vértices"
    ],
    "whenNotToUse": [
      "Vistas abertas ou de cima, em que quase nada esconde nada",
      "Cenas com poucos objetos, em que montar a pirâmide custa mais do que desenhar",
      "APIs sem compute shader e draw indireto, como WebGL 2"
    ],
    "advantages": [
      "Não exige oclusores modelados à mão nem pré-cálculo",
      "O teste lê poucos texels, qualquer que seja o tamanho do objeto na tela",
      "Roda na GPU e alimenta o draw indireto sem leitura pela CPU"
    ],
    "limitations": [
      "A pirâmide do quadro anterior, usada sozinha, faz objetos recém-revelados sumirem por um quadro quando a câmera ou o oclusor se move",
      "Um furo pequeno no oclusor leva a distância máxima para os níveis altos e reduz o descarte",
      "Caixas que cruzam o plano near não projetam um retângulo válido e precisam ser tratadas como visíveis",
      "Em resolução ímpar, reduzir só blocos 2x2 perde a última linha ou coluna e pode descartar objeto visível"
    ],
    "applications": [
      "Culling de instâncias e clusters em renderizadores dirigidos pela GPU",
      "Cidades e interiores em jogos",
      "Passes de sombra, com uma pirâmide do ponto de vista da luz",
      "Visualização de modelos CAD e BIM com muitas peças internas"
    ],
    "technologies": [
      "WebGPU",
      "Vulkan",
      "Direct3D 12",
      "Compute shaders"
    ],
    "libraries": [],
    "languages": [
      "WGSL",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "// Profundidade padrão: 0 = perto, 1 = longe.\nfunction reduce(src, size) {\n  const n = size / 2;\n  const dst = new Float32Array(n * n);\n  for (let y = 0; y < n; y++)\n    for (let x = 0; x < n; x++) {\n      const i = 2 * y * size + 2 * x;\n      dst[y * n + x] = Math.max(src[i], src[i + 1], src[i + size], src[i + size + 1]);\n    }\n  return dst;\n}\nfunction buildPyramid(depth, size) {\n  const mips = [{ data: depth, size }];\n  for (let s = size; s > 1; s /= 2)\n    mips.push({ data: reduce(mips.at(-1).data, s), size: s / 2 });\n  return mips;\n}\n// Retângulo em pixels, limites inclusivos; nearZ é o ponto mais próximo do objeto.\nfunction isOccluded(mips, x0, y0, x1, y1, nearZ) {\n  const level = Math.ceil(Math.log2(Math.max(x1 - x0 + 1, y1 - y0 + 1)));\n  const { data, size } = mips[level];\n  const t = 2 ** level;\n  let far = 0;\n  for (let y = Math.floor(y0 / t); y <= Math.floor(y1 / t); y++)\n    for (let x = Math.floor(x0 / t); x <= Math.floor(x1 / t); x++)\n      far = Math.max(far, data[y * size + x]);\n  return nearZ > far;\n}\n// Parede em z = 0.3 com um furo para o céu no pixel (7, 7).\nconst depth = new Float32Array(64).fill(0.3);\ndepth[63] = 1;\nconst mips = buildPyramid(depth, 8);\nconsole.assert(isOccluded(mips, 1, 1, 3, 3, 0.45) === true);\nconsole.assert(isOccluded(mips, 5, 5, 7, 7, 0.45) === false);\nconsole.log(\"ok\");",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente Hi-Z occlusion culling em WebGPU: entrada são o depth buffer e as caixas dos objetos; saída é uma flag de visibilidade por objeto. Aceite se um cubo atrás de uma parede for descartado e um cubo ao lado dela continuar desenhado.",
    "aiAdvancedPrompt": "Implemente culling de oclusão em duas fases em WebGPU. Entradas: caixas em espaço de mundo, matrizes de view e projeção, buffer de argumentos indiretos. Gere a pirâmide em compute, com max (ou min se usar reverse-Z), incluindo as bordas de dimensões ímpares. Fase 1: frustum e teste contra a pirâmide anterior, com a câmera anterior; desenhe os aprovados. Fase 2: reconstrua a pirâmide, reteste os rejeitados e desenhe os aprovados. Trate caixas que cruzam o near como visíveis. Aceite se a imagem for idêntica com o culling ligado e desligado, inclusive com a câmera girando rápido, e se o contador de instâncias cair atrás de oclusores.",
    "aiKeywords": [
      "hierarchical Z-buffer",
      "HZB",
      "two-pass occlusion",
      "depth pyramid",
      "GPU culling",
      "conservative culling",
      "reverse-Z"
    ],
    "aiCaveats": [
      "Confira a convenção de profundidade: com reverse-Z a redução vira min e a comparação se inverte",
      "Teste contra a pirâmide anterior usando as matrizes anteriores, senão o retângulo cai no lugar errado",
      "Arredonde o retângulo para fora e limite à tela; truncar as bordas descarta objetos visíveis",
      "Não filtre a pirâmide com interpolação linear: leia texels exatos"
    ],
    "tags": [
      "performance",
      "gpu",
      "renderização",
      "geometria",
      "pipeline"
    ],
    "references": [
      {
        "title": "Hierarchical Z-Buffer Visibility",
        "url": "https://www.cs.princeton.edu/courses/archive/spring01/cs598b/papers/greene93.pdf",
        "kind": "paper",
        "sourceName": "Greene, Kass, Miller (SIGGRAPH 1993)",
        "verified": true
      },
      {
        "title": "GPU-Driven Rendering Pipelines",
        "url": "https://advances.realtimerendering.com/s2015/aaltonenhaar_siggraph2015_combined_final_footer_220dpi.pdf",
        "kind": "article",
        "sourceName": "Haar, Aaltonen (SIGGRAPH 2015)",
        "verified": true
      },
      {
        "title": "Hierarchical-Z map based occlusion culling",
        "url": "http://rastergrid.com/blog/2010/10/hierarchical-z-map-based-occlusion-culling/",
        "kind": "article",
        "sourceName": "RasterGrid",
        "verified": true
      }
    ]
  },
  {
    "slug": "distance-culling",
    "name": "Distance Culling",
    "ptName": "Descarte por distância",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Deixa de desenhar objetos além de um limite de distância da câmera ou pequenos demais na tela, para poupar draw calls e vértices onde quase nada seria visto.",
    "technicalExplanation": "Cada objeto é testado pela distância d entre a câmera e o centro da sua esfera envolvente. No limite fixo, descarta se d > dmax. No critério de tamanho na tela, estima o diâmetro projetado: px ≈ r·H / (d·tan(fov/2)), com r o raio, H a altura do viewport em pixels e fov o ângulo vertical. Descarta se px < pmin. O corte fica em dc = r·H / (tan(fov/2)·pmin), então objetos grandes sobrevivem mais longe. O teste custa O(n) por frame, compara quadrados sem raiz e pode rodar na CPU ou em compute shader. Ele ignora o que está atrás da câmera ou oculto: isso é trabalho de frustum culling e occlusion culling.",
    "howItWorks": "1) Guarde centro e raio de cada objeto em espaço de mundo. 2) Defina o limite por classe: distância máxima, pixels mínimos ou ambos. 3) A cada frame, calcule d² até a câmera. 4) Descarte o que passar do limite e envie o restante para desenho. 5) Use dois limites (some em 100 m, volta em 95 m) para não piscar na borda. Exemplo: H = 1080, fov = 60°, r = 0,5 m e pmin = 2 px dão dc ≈ 468 m. Uma pedra de raio 5 m só sairia perto de 4,7 km.",
    "problemsSolved": [
      "Como parar de gastar draw calls com pedrinhas e props que mal aparecem ao longe?",
      "Como manter o FPS em um mundo aberto cheio de objetos pequenos?"
    ],
    "whenToUse": [
      "Cenas amplas com muitos detalhes pequenos, como detritos, plantas e props",
      "Quando neblina, relevo ou a resolução já escondem o que está longe",
      "Como primeiro filtro barato antes de testes de oclusão mais caros"
    ],
    "whenNotToUse": [
      "Marcos visuais, silhuetas do horizonte e objetos que o jogo precisa mostrar",
      "Interiores pequenos, onde quase tudo está dentro do limite",
      "Quando o sumiço é visível e um LOD ou impostor resolve melhor"
    ],
    "advantages": [
      "Implementação curta e teste muito barato por objeto",
      "Remove o objeto inteiro: draw call, vértices e fragmentos",
      "Ajustável por categoria e por nível de qualidade"
    ],
    "limitations": [
      "Objetos surgem ou somem de repente (popping) sem fade; a histerese só evita que pisquem na borda",
      "Distância fixa ignora fov e resolução: com zoom de luneta, objetos grandes na tela somem",
      "Medir pela origem do modelo corta cedo objetos longos como muros e pontes",
      "Em um lote instanciado, um teste por lote não separa as instâncias"
    ],
    "applications": [
      "Detritos, pedras e vegetação rasteira em mundos abertos",
      "Props internos vistos de fora de um prédio",
      "Partículas e decalques distantes",
      "Perfis de qualidade em WebGL e mobile"
    ],
    "technologies": [
      "Unreal Engine",
      "Unity",
      "Three.js",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Unreal Engine Cull Distance Volume",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/cull-distance-volumes-in-unreal-engine"
      },
      {
        "name": "Camera.layerCullDistances",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/ScriptReference/Camera-layerCullDistances.html"
      }
    ],
    "languages": [
      "JavaScript",
      "C#",
      "C++",
      "WGSL"
    ],
    "codeExample": "const screenH = 1080;                 // altura do viewport em pixels\nconst fovY = (60 * Math.PI) / 180;    // fov vertical\nconst k = screenH / Math.tan(fovY / 2);\n\n// diâmetro projetado em pixels de uma esfera de raio r à distância d\nconst pixels = (r, d) => (r * k) / d;\n\nfunction visible(obj, cam, maxDist, minPx) {\n  const dx = obj.x - cam.x, dy = obj.y - cam.y, dz = obj.z - cam.z;\n  const d2 = dx * dx + dy * dy + dz * dz;\n  if (d2 > maxDist * maxDist) return false;   // limite absoluto\n  const rk = obj.r * k;\n  return rk * rk >= minPx * minPx * d2;       // tamanho na tela, sem sqrt\n}\n\nconst cam = { x: 0, y: 0, z: 0 };\nconst rock = (z, r) => ({ x: 0, y: 0, z, r });\nconst cut = (0.5 * k) / 2;                    // onde a pedra cai para 2 px\n\nconsole.assert(Math.abs(cut - 467.65) < 0.01, \"distância de corte\");\nconsole.assert(visible(rock(-460, 0.5), cam, 1000, 2), \"460 m: desenha\");\nconsole.assert(!visible(rock(-480, 0.5), cam, 1000, 2), \"480 m: descarta\");\nconsole.assert(visible(rock(-480, 5), cam, 1000, 2), \"objeto grande fica\");\nconsole.log(cut.toFixed(1), pixels(0.5, 100).toFixed(1));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione distance culling à minha cena: receba a lista de objetos (centro e raio em mundo) e a câmera, oculte os que passam de maxDistance e use histerese de 5% para evitar piscadas. Verifique que a contagem de draw calls cai ao afastar a câmera.",
    "aiAdvancedPrompt": "Implemente distance culling com critério de tamanho na tela. Entradas: esfera envolvente em mundo de cada objeto ou instância, posição da câmera, fov vertical em radianos, altura do viewport em pixels físicos, minPixels e maxDistance por categoria. Calcule px ≈ r·H/(d·tan(fov/2)), compare quadrados e aplique histerese entre sumir e voltar. Teste cada instância, não só o lote. Saídas: lista visível e contadores. Aceite: com H=1080, fov=60°, r=0,5 e minPixels=2, o corte fica em 468 unidades, e marcos marcados como permanentes nunca somem.",
    "aiKeywords": [
      "distance culling",
      "draw distance",
      "screen-size culling",
      "cull distance",
      "bounding sphere",
      "hysteresis",
      "popping"
    ],
    "aiCaveats": [
      "Atualize o limite quando fov ou resolução mudarem; use pixels do framebuffer, não pixels CSS",
      "Raio local precisa ser multiplicado pela escala do objeto antes do teste",
      "Sombras e reflexos podem precisar de limite próprio, senão somem junto ou ficam órfãos",
      "Ocultar o objeto não libera memória: geometria e texturas continuam carregadas"
    ],
    "tags": [
      "performance",
      "geometria",
      "renderização",
      "web-3d",
      "gpu"
    ],
    "references": [
      {
        "title": "Cull Distance Volumes in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/cull-distance-volumes-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Camera.layerCullDistances",
        "url": "https://docs.unity3d.com/ScriptReference/Camera-layerCullDistances.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "world-streaming",
    "name": "World Streaming",
    "ptName": "Streaming de mundo",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Carrega e descarrega pedaços do mundo conforme o jogador se move, para que só a região próxima ocupe memória, mesmo em mapas muito maiores que a RAM disponível.",
    "technicalExplanation": "O mundo é dividido em células no disco. Uma fonte de streaming (jogador ou câmera) define quais devem estar residentes. Com células de lado s e raio de carga R, o número médio de células que tocam o círculo é 1 + 4R/s + π(R/s)². Para s = 128 m e R = 256 m, dá cerca de 21,6. A memória cresce com esse número vezes o peso de cada célula, e não com o tamanho do mapa. O prazo é o outro limite: a célula precisa estar pronta antes de ficar visível. Com velocidade v e latência t de leitura, descompressão e ativação, o raio de carga precisa de folga de pelo menos v·t além da distância visível. A 30 m/s e 2 s, são 60 m. Um raio de descarga maior que o de carga (histerese) evita recarregar a mesma célula quando o jogador anda na borda.",
    "howItWorks": "1. No build, os objetos são distribuídos em células de uma grade e cada célula vira um pacote. 2. A cada atualização, calcula-se a distância da fonte ao ponto mais próximo de cada célula vizinha. 3. Células a até R entram numa fila de carga, ordenada por distância e direção do movimento. 4. Leitura e descompressão rodam fora da thread principal; a criação de objetos e o envio à GPU são fatiados em vários quadros. 5. Células além do raio de descarga liberam memória de CPU e GPU. Ao longe, um HLOD ocupa o lugar. Exemplo: s = 128 m, R = 256 m, jogador no centro de uma célula: 21 células carregadas, pois os 4 cantos do bloco 5×5 ficam a cerca de 272 m.",
    "problemsSolved": [
      "Como fazer um mapa enorme caber na memória do aparelho?",
      "Como tirar as telas de carregamento entre áreas do jogo?",
      "Como evitar que o jogo abra só depois de baixar ou ler o mundo inteiro?"
    ],
    "whenToUse": [
      "O mundo completo não cabe no orçamento de memória ou demora demais para carregar de uma vez.",
      "O jogador percorre o espaço de forma contínua e vê só uma parte dele a cada momento.",
      "Uma cena web grande precisa mostrar a primeira área antes de baixar o resto."
    ],
    "whenNotToUse": [
      "A cena inteira cabe com folga na memória: uma carga única é mais simples e não engasga.",
      "O jogo se divide em fases curtas com transições naturais, onde a troca de nível basta.",
      "O jogador se teleporta o tempo todo sem aviso, e não há tempo para pré-carregar o destino."
    ],
    "advantages": [
      "A memória residente depende do raio e da densidade local, não do tamanho do mapa.",
      "O início é mais rápido, porque só a vizinhança é carregada.",
      "A equipe pode trabalhar em partes separadas do mundo."
    ],
    "limitations": [
      "Se o jogador andar mais rápido que a leitura, surgem buracos, objetos que aparecem de repente ou chão sem colisão.",
      "Criar objetos, compilar shaders e enviar texturas na thread principal causa picos de quadro, mesmo com a leitura assíncrona.",
      "Descarregar sem liberar geometrias, texturas e buffers da GPU faz a memória crescer a cada volta pelo mapa.",
      "Referências entre células e estado alterado pelo jogador se perdem se não forem guardados fora da célula."
    ],
    "applications": [
      "Jogos de mundo aberto",
      "Simuladores de voo e direção",
      "Visualização de cidades e globos 3D na web",
      "Mundos persistentes multijogador",
      "Passeios virtuais por grandes instalações"
    ],
    "technologies": [
      "Unreal Engine World Partition",
      "Unity Addressables",
      "Web Workers",
      "HLOD"
    ],
    "libraries": [
      {
        "name": "Unity Addressables",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.addressables@2.8/manual/LoadingScenes.html"
      }
    ],
    "languages": [
      "C++",
      "C#",
      "JavaScript"
    ],
    "codeExample": "const CELL = 128, LOAD = 256, UNLOAD = 320; // metros\n\n// Distância no plano do jogador ao ponto mais próximo da célula (i, j)\nfunction distToCell(px, pz, i, j) {\n  const dx = Math.max(i * CELL - px, 0, px - (i + 1) * CELL);\n  const dz = Math.max(j * CELL - pz, 0, pz - (j + 1) * CELL);\n  return Math.hypot(dx, dz);\n}\n\nfunction update(loaded, px, pz) {\n  const ci = Math.floor(px / CELL), cj = Math.floor(pz / CELL);\n  const r = Math.ceil(LOAD / CELL);\n  for (let i = ci - r; i <= ci + r; i++)\n    for (let j = cj - r; j <= cj + r; j++)\n      if (distToCell(px, pz, i, j) <= LOAD) loaded.add(`${i},${j}`);\n  for (const key of loaded) {\n    const [i, j] = key.split(',').map(Number);\n    if (distToCell(px, pz, i, j) > UNLOAD) loaded.delete(key);\n  }\n  return loaded;\n}\n\nconst cells = update(new Set(), 64, 64);\nconsole.assert(cells.size === 21, 'esperado: 21 células');\nupdate(cells, 129, 64); // cruzou a borda\nconsole.assert(cells.has('-2,0'), 'histerese mantém a célula de trás');\nconsole.log(cells.size, 'células carregadas');",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente world streaming em grade 2D: entradas são a posição do jogador, o lado da célula, o raio de carga e um raio de descarga maior; saída são as listas de células a carregar e descarregar. Verifique que andar de um lado para o outro numa borda não recarrega células.",
    "aiAdvancedPrompt": "Crie um gerenciador de world streaming. Entradas: posição e velocidade da fonte, lado da célula, raios de carga e descarga, máximo de cargas simultâneas e orçamento de ativação por quadro em ms. Priorize por distância e direção do movimento, cancele pedidos que saíram do raio, faça leitura e decodificação em worker e libere os recursos de GPU ao descarregar. Saída: estados por célula (ausente, carregando, pronta, visível). Critério: num percurso fixo na velocidade máxima, nenhuma célula dentro da distância visível fica sem estar pronta, e a memória volta ao valor inicial ao repetir o percurso.",
    "aiKeywords": [
      "level streaming",
      "world partition",
      "chunk loading",
      "asset streaming",
      "grid cells",
      "loading range",
      "hysteresis",
      "open world"
    ],
    "aiCaveats": [
      "Confira as unidades: na Unreal as distâncias são em centímetros, e o código de exemplo usa metros.",
      "Medir do centro da célula em vez do ponto mais próximo descarrega células que o jogador ainda alcança.",
      "Em coordenadas negativas use Math.floor para achar a célula; truncar junta duas células na origem.",
      "Longe da origem, float32 perde precisão (cerca de 8 mm a 100 km em metros); use origem flutuante."
    ],
    "tags": [
      "performance",
      "terrenos",
      "carregamento",
      "memória",
      "web-3d",
      "pipeline"
    ],
    "references": [
      {
        "title": "World Partition in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/world-partition-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Zen of Streaming: Building and Loading 'Ghost of Tsushima'",
        "url": "https://gdcvault.com/play/1027205/contactUs",
        "kind": "video",
        "sourceName": "GDC Vault",
        "verified": true
      },
      {
        "title": "Streaming in Sunset Overdrive's Open World",
        "url": "https://gdcvault.com/play/1022268/contactUs",
        "kind": "video",
        "sourceName": "GDC Vault",
        "verified": true
      }
    ]
  },
  {
    "slug": "virtual-texturing",
    "name": "Virtual Texturing",
    "ptName": "Texturização virtual",
    "acronym": "VT",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Divide texturas enormes e seus mips em páginas fixas e mantém na GPU só as que os pixels visíveis amostram, traduzindo endereços por uma tabela de páginas.",
    "technicalExplanation": "É memória virtual aplicada a texturas. Cada mip é cortado em páginas de tamanho fixo. Um cache físico, uma textura sempre residente, guarda as páginas carregadas em slots. A tabela de páginas traduz (página virtual, mip) para um slot: físico = slot × tamanho_do_slot + borda + fração_na_página × área_útil. A borda replica texels vizinhos para a filtragem não invadir outra página. A memória de vídeo fica limitada pelo tamanho do cache, mais a tabela, e não pelo tamanho da textura. O custo é uma leitura extra por amostra e a latência: a CPU só descobre o que falta depois que um frame foi renderizado.",
    "howItWorks": "1. Um passo de feedback grava, por pixel, a página e o mip desejados, em geral em resolução reduzida. 2. A CPU lê o buffer, remove repetições e pede as páginas ausentes. 3. Elas são lidas, convertidas e copiadas para slots, descartando as menos usadas (LRU). 4. A tabela é atualizada. Página ausente aponta para um mip mais grosso já residente. Exemplo: grade de 1024×1024 páginas, área útil 120, borda 4, slot 128. Em uv (0,3; 0,7) a página é (307, 716) e a fração (0,2; 0,8). No slot (5, 2), o texel físico é (668, 356).",
    "problemsSolved": [
      "Como usar um terreno com textura única de 100 mil pixels de lado sem estourar a memória de vídeo?",
      "Como dar textura exclusiva a cada superfície do cenário sem repetir padrões?",
      "Como carregar só o pedaço da textura que a câmera realmente vê?"
    ],
    "whenToUse": [
      "Mundos grandes com muita textura única, cujo total excede o orçamento de VRAM.",
      "Ativos com texturas muito grandes em que só uma parte aparece por vez.",
      "Projetos com disco rápido e pipeline que já gera páginas com bordas."
    ],
    "whenNotToUse": [
      "Cenas cujas texturas cabem com folga na memória de vídeo.",
      "Jogos com poucas texturas repetidas, em que o custo extra por amostra não se paga.",
      "Alvos em que não dá para ler o feedback de volta sem travar a GPU."
    ],
    "advantages": [
      "O uso de memória segue o que está na tela, com teto definido pelo cache.",
      "Carrega por página, sem trazer um mip inteiro por causa de um canto visível.",
      "Várias texturas compartilham o mesmo cache físico."
    ],
    "limitations": [
      "Páginas chegam atrasadas e a textura aparece borrada ou salta em cortes de câmera e giros rápidos.",
      "Filtragem anisotrópica fica limitada pela largura da borda, e bordas maiores gastam mais memória.",
      "Cada amostra exige ao menos duas leituras de textura e cálculo de endereço.",
      "Cache pequeno para a cena causa troca contínua de páginas (thrashing)."
    ],
    "applications": [
      "Terrenos de mundo aberto com pintura única.",
      "Lightmaps e texturas de cenário em motores de jogo.",
      "Visualização de imagens de satélite e mapas muito grandes.",
      "Personagens e props com conjuntos de texturas de alta resolução."
    ],
    "technologies": [
      "Unreal Engine",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Unreal Engine Streaming Virtual Texturing",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/streaming-virtual-texturing-in-unreal-engine"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// grade de 1024x1024 páginas no mip 0; slot = 120 úteis + 4 de borda por lado\nconst PAYLOAD = 120, BORDER = 4, SLOT = PAYLOAD + 2 * BORDER;\nconst pageTable = new Map([['8:1,2', [0, 0]], ['0:307,716', [5, 2]]]);\n\nfunction translate(u, v, mip) {\n  // sobe para mips mais grossos até achar uma página residente\n  for (let m = mip; m <= 10; m++) {\n    const pages = 1024 >> m;\n    const x = u * pages, y = v * pages;\n    const px = Math.floor(x), py = Math.floor(y);\n    const slot = pageTable.get(`${m}:${px},${py}`);\n    if (!slot) continue;\n    return {\n      mip: m,\n      x: slot[0] * SLOT + BORDER + (x - px) * PAYLOAD,\n      y: slot[1] * SLOT + BORDER + (y - py) * PAYLOAD,\n    };\n  }\n  return null;\n}\n\nconst hit = translate(0.3, 0.7, 0);\nconsole.assert(Math.abs(hit.x - 668) < 1e-6 && Math.abs(hit.y - 356) < 1e-6);\nconst fallback = translate(0.3, 0.7, 2);\nconsole.assert(fallback.mip === 8);\nconsole.log(hit, fallback);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente a tradução de endereço de virtual texturing. Entradas: uv, mip, tabela de páginas, área útil e borda. Saída: texel no cache físico e mip usado. Se a página faltar, caia para um mip mais grosso. Teste: slot (5,2), área 120, borda 4, uv (0,3; 0,7) em 1024 páginas deve dar (668, 356).",
    "aiAdvancedPrompt": "Implemente virtual texturing em software com WebGL2 ou WebGPU. Entradas: textura pré-cortada em páginas por mip com borda, tamanho da página, tamanho do cache e máximo de uploads por frame. Gere um passo de feedback em resolução reduzida com página e mip, leia de forma assíncrona, deduplique, priorize mips grossos e páginas com mais pixels, faça LRU e mantenha o mip raiz sempre residente. Calcule o mip pelas derivadas do uv virtual. Aceite: nenhum texel vazio, sem costuras entre páginas, VRAM constante ao mover a câmera e um modo de depuração que colore o mip residente.",
    "aiKeywords": [
      "virtual texturing",
      "megatexture",
      "sparse texture",
      "page table",
      "feedback buffer",
      "texture paging",
      "LRU cache",
      "tile streaming"
    ],
    "aiCaveats": [
      "Calcule derivadas e mip a partir do uv virtual. As derivadas do uv físico saltam na fronteira das páginas.",
      "Coordenadas de 8 bits na tabela só endereçam 256 slots por eixo, e float de baixa precisão erra o texel em texturas grandes.",
      "Leitura síncrona do feedback trava o pipeline. Use cópia assíncrona e aceite alguns frames de atraso.",
      "Comprima cada página com a borda incluída e alinhada a blocos de 4×4."
    ],
    "tags": [
      "texturas",
      "memória",
      "gpu",
      "performance",
      "carregamento",
      "renderização"
    ],
    "references": [
      {
        "title": "Sparse Virtual Textures",
        "url": "https://silverspaceship.com/src/svt",
        "kind": "article",
        "sourceName": "Sean Barrett",
        "verified": true
      },
      {
        "title": "Software Virtual Textures",
        "url": "https://www.quaddicted.com/webarchive/mrelusive.com_20170131/publications/papers/Software-Virtual-Textures.pdf",
        "kind": "paper",
        "sourceName": "J.M.P. van Waveren",
        "verified": true
      },
      {
        "title": "Streaming Virtual Texturing in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/streaming-virtual-texturing-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "runtime-virtual-texturing",
    "name": "Runtime Virtual Texturing",
    "ptName": "Texturização virtual em tempo de execução",
    "acronym": "RVT",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "A GPU compõe material do terreno, estradas e decalques em páginas de uma textura virtual, só onde a câmera precisa, e reaproveita o resultado nos quadros seguintes.",
    "technicalExplanation": "A RVT é um cache de sombreamento endereçado pela posição no mundo. Uma textura virtual enorme é dividida em páginas com mips; só as necessárias ocupam um pool físico, e uma tabela de páginas traduz o endereço virtual para o físico. As páginas não vêm do disco: a GPU as renderiza numa projeção ortográfica, somando camadas do terreno, splines e decalques. O custo pesado é pago uma vez por página, e o pixel de tela faz apenas a consulta à tabela e a amostragem. O invariante: o conteúdo gravado não pode depender da câmera, e toda mudança na fonte exige invalidar as páginas afetadas. Exemplo de escala: 4096 m a 32 texels/m dão 131072 texels de lado, ou 1024 x 1024 páginas de 128 texels no mip 0.",
    "howItWorks": "1. Um volume define a área do mundo coberta. 2. O sombreamento gera feedback com as páginas e mips pedidos. 3. Páginas ausentes entram numa fila, com um limite de atualizações por quadro. 4. A GPU compõe cada página e grava cor, normal e rugosidade no pool, descartando páginas sem uso. 5. A tabela de páginas passa a apontar para o novo bloco; até lá, usa-se um mip mais grosseiro. Exemplo: a 32 texels/m, uma página de 128 texels cobre 4 m; o ponto (10 m, 6 m) cai na página (2, 1) do mip 0. No mip 1 ela cobre 8 m e o mesmo ponto cai em (1, 0).",
    "problemsSolved": [
      "Como deixar um terreno com muitas camadas de material sem pagar todas as amostras em cada pixel a cada quadro?",
      "Como fazer pedras e estradas se misturarem com o chão sem uma emenda visível?",
      "Como cobrir um mapa grande de decalques sem redesenhar todos a cada quadro?"
    ],
    "whenToUse": [
      "Terrenos grandes com materiais de várias camadas que mudam pouco",
      "Muitos decalques, splines e marcas fixas sobre o solo",
      "Objetos estáticos que precisam ler a cor e a altura do terreno para se misturar a ele"
    ],
    "whenNotToUse": [
      "Conteúdo animado a cada quadro, como malhas com esqueleto ou ondas",
      "Efeitos que dependem da câmera, como reflexo especular já calculado",
      "Cenas pequenas com materiais baratos, em que o pool e a tabela custam mais do que economizam"
    ],
    "advantages": [
      "O custo do material por pixel quase não cresce com o número de camadas compostas",
      "A memória de texels depende do pool físico, e não da área do mundo; só a tabela de páginas cresce com a área",
      "Não exige armazenar em disco a textura composta de toda a área"
    ],
    "limitations": [
      "A projeção é plana no eixo vertical do volume: penhascos e faces verticais saem esticados",
      "Após um corte de câmera ou teleporte, as páginas chegam aos poucos e o chão aparece borrado",
      "Pool pequeno provoca descarte e recomposição contínua das mesmas páginas",
      "Compressão em tempo de execução gera artefatos em normais e gradientes suaves"
    ],
    "applications": [
      "Paisagens de mundo aberto",
      "Estradas, trilhas e rios integrados ao terreno",
      "Mistura da base de rochas e construções com o solo",
      "Marcas persistentes como crateras e pegadas estáticas"
    ],
    "technologies": [
      "Unreal Engine",
      "Frostbite",
      "GPU"
    ],
    "libraries": [
      {
        "name": "Unreal Engine Runtime Virtual Texturing",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/runtime-virtual-texturing-in-unreal-engine"
      }
    ],
    "languages": [
      "HLSL",
      "C++"
    ],
    "codeExample": "// Cache de páginas de uma RVT: 4096 m a 32 texels/m, páginas de 128 texels.\nconst pageMeters = 128 / 32; // 4 m por página no mip 0\nconst pool = new Map(); // chave \"mip:x:y\" -> frame do último uso\nconst capacity = 3;\nlet bakes = 0;\n\nfunction request(wx, wz, mip, frame) {\n  const size = pageMeters * 2 ** mip;\n  const key = `${mip}:${Math.floor(wx / size)}:${Math.floor(wz / size)}`;\n  if (!pool.has(key)) {\n    if (pool.size === capacity) {\n      const oldest = [...pool].sort((a, b) => a[1] - b[1])[0][0];\n      pool.delete(oldest);\n    }\n    bakes++; // aqui a GPU comporia as camadas e os decalques\n  }\n  pool.set(key, frame);\n  return key;\n}\n\n// Um decalque novo num ponto descarta as páginas de todos os mips que o cobrem.\nfunction invalidate(wx, wz) {\n  for (let mip = 0; mip <= 10; mip++) {\n    const size = pageMeters * 2 ** mip;\n    pool.delete(`${mip}:${Math.floor(wx / size)}:${Math.floor(wz / size)}`);\n  }\n}\n\nconsole.assert(request(10, 6, 0, 1) === '0:2:1', 'endereço da página');\nrequest(11, 7, 0, 2); // mesma página: reaproveita\nconsole.assert(bakes === 1, 'acerto no cache não recompõe');\ninvalidate(10, 6);\nrequest(10, 6, 0, 3);\nconsole.assert(bakes === 2, 'página invalidada é recomposta');\nconsole.log('páginas compostas:', bakes);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um cache de páginas RVT para um terreno. Entradas: área em metros, texels por metro, tamanho da página e capacidade do pool. Saída: endereço da página por posição e mip. Verifique que duas leituras na mesma página compõem uma única vez.",
    "aiAdvancedPrompt": "Projete uma RVT para terreno. Entradas: limites do volume, texels por metro, página com borda para filtragem, pool físico e máximo de páginas compostas por quadro. Saídas: passe de feedback, tabela de páginas com mips, composição ortográfica na GPU de camadas e decalques, descarte LRU e invalidação por retângulo no mundo. Mantenha residente o mip mais grosseiro como reserva. Critérios: nenhum texel inválido na tela, sem emendas entre páginas, um decalque novo aparece em todos os mips e um teleporte converge sem estourar o limite por quadro.",
    "aiKeywords": [
      "RVT",
      "procedural virtual texture",
      "page table",
      "feedback buffer",
      "physical page pool",
      "terrain shading cache",
      "landscape blending"
    ],
    "aiCaveats": [
      "Converta mundo para UV da RVT com a origem, a rotação e a escala do volume; trocar os eixos espelha o terreno",
      "Invalide as páginas de todos os mips tocados pela mudança, incluindo a borda",
      "Sem borda nas páginas, o filtro bilinear ou anisotrópico vaza texels de vizinhas do atlas",
      "Libere pool, tabela e buffers de feedback ao trocar de nível"
    ],
    "tags": [
      "performance",
      "texturas",
      "terrenos",
      "gpu",
      "memória",
      "materiais"
    ],
    "references": [
      {
        "title": "Runtime Virtual Texturing in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/runtime-virtual-texturing-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Terrain in Battlefield 3: A Modern, Complete and Scalable System",
        "url": "https://media.contentapi.ea.com/content/dam/eacom/frostbite/files/gdc12-terrain-in-battlefield3.pdf",
        "kind": "paper",
        "sourceName": "EA DICE, GDC 2012",
        "verified": true
      }
    ]
  },
  {
    "slug": "mipmapping",
    "name": "Mipmapping",
    "ptName": "Mipmapping",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Cadeia de versões reduzidas e pré-filtradas de uma textura. A GPU amostra o nível compatível com o tamanho do pixel e reduz aliasing e leituras dispersas.",
    "technicalExplanation": "Quando a textura é vista de longe, um pixel cobre muitos texels, e ler um só ou quatro deles gera cintilação e moiré. O mipmap faz a média antes: o nível 0 é o original e cada nível seguinte tem metade da largura e da altura, até 1x1. A GPU estima quantos texels um passo de um pixel atravessa (rho), pelas derivadas das UV na tela, e usa lambda = log2(rho). A cadeia completa tem floor(log2(maior lado)) + 1 níveis e ocupa cerca de 4/3 da memória do nível 0. A banda cai porque pixels vizinhos passam a ler texels vizinhos, o que aproveita o cache.",
    "howItWorks": "1. Gera-se a cadeia: cada texel do nível seguinte filtra uma região do anterior, por exemplo a média de um bloco 2x2. 2. No shader, a GPU compara as UV de pixels vizinhos. 3. Converte a diferença para texels e toma rho como o maior dos dois passos (x e y). 4. Calcula lambda = log2(rho). Numa textura 1024x1024, rho = 4 dá lambda 2, o nível de 256x256. 5. Com rho = 6, lambda ≈ 2,585: o filtro trilinear faz uma amostra bilinear no nível 2 e outra no nível 3 e mistura com peso 0,585 para o nível 3.",
    "problemsSolved": [
      "Por que o piso ou a parede distante cintila quando a câmera se move?",
      "Como evitar padrões de moiré em texturas vistas de longe?",
      "Como parar de desperdiçar banda lendo uma textura 4K para um objeto de poucos pixels?"
    ],
    "whenToUse": [
      "Texturas de superfícies 3D vistas a distâncias variadas",
      "Terrenos, pisos e paredes que se afastam até o horizonte",
      "Cenas em que o cache de textura e a banda da GPU pesam"
    ],
    "whenNotToUse": [
      "Interface e texto desenhados sempre na resolução nativa, um texel por pixel",
      "Texturas de consulta ou de dados, em que a média entre texels altera o significado",
      "Render targets lidos pixel a pixel no mesmo tamanho"
    ],
    "advantages": [
      "Reduz aliasing de minificação com custo fixo por amostra",
      "Melhora a localidade de cache e reduz a banda lida",
      "Tem suporte nativo no hardware de textura"
    ],
    "limitations": [
      "A cadeia completa ocupa cerca de 33% a mais de memória",
      "Em ângulos rasantes o nível segue o eixo mais comprimido e a textura borra; filtragem anisotrópica reduz o problema",
      "Em atlas, os níveis menores misturam texels de ladrilhos vizinhos se não houver margem",
      "A média de normais encurta o vetor e perde a rugosidade do detalhe"
    ],
    "applications": [
      "Materiais de jogos e visualizadores 3D",
      "Terrenos e mapas com grande distância de visão",
      "Streaming de textura, que carrega primeiro os níveis menores",
      "Pirâmides de imagem usadas em efeitos como bloom"
    ],
    "technologies": [
      "WebGPU",
      "WebGL",
      "OpenGL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Nível de mip a partir das derivadas das UV (em coordenadas 0..1)\nfunction mipLevel(size, dx, dy) {\n  const lenX = Math.hypot(dx[0] * size, dx[1] * size);\n  const lenY = Math.hypot(dy[0] * size, dy[1] * size);\n  const rho = Math.max(lenX, lenY);\n  const maxLevel = Math.floor(Math.log2(size));\n  return Math.min(Math.max(Math.log2(rho), 0), maxLevel);\n}\n\nconst size = 1024;\nconst lambda = mipLevel(size, [6 / size, 0], [0, 2 / size]);\nconst low = Math.floor(lambda);\nconst blend = lambda - low;\n\nlet texels = 0;\nfor (let s = size; s >= 1; s /= 2) texels += s * s;\n\nconsole.assert(low === 2 && Math.abs(blend - 0.585) < 0.001);\nconsole.assert(texels === 1398101);\nconsole.log(lambda.toFixed(3), low, blend.toFixed(3), (texels / size ** 2).toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Ative mipmaps nas texturas desta cena 3D. Gere a cadeia completa até 1x1 e use filtro trilinear na minificação. Não altere texturas de dados. Verifique que uma superfície distante para de cintilar com a câmera em movimento.",
    "aiAdvancedPrompt": "Audite o pipeline de texturas. Entrada: lista de texturas com tamanho, formato e uso (cor, normal, dado, atlas). Para cada uma, decida se há mipmaps, gere floor(log2(maior lado)) + 1 níveis, filtre cores sRGB em espaço linear, renormalize normais e adicione margem em atlas. Em WebGPU, gere os níveis por passes próprios. Saída: código alterado e tabela de memória antes e depois. Critério: a memória com mips fica perto de 4/3 da base, e uma vista de depuração que colore cada nível mostra níveis maiores ao longe.",
    "aiKeywords": [
      "mipmap",
      "trilinear filtering",
      "texture minification",
      "level of detail",
      "mip chain",
      "anisotropic filtering",
      "texture aliasing"
    ],
    "aiCaveats": [
      "Calcular a média direto sobre valores sRGB escurece os níveis menores: converta para linear antes",
      "rho se mede em texels: esquecer de multiplicar as UV pelo tamanho da textura dá o nível errado",
      "Derivadas saltam em costuras de UV e em fract() no shader, o que cria linhas borradas: passe gradientes explícitos",
      "Criar a textura com mipLevelCount maior que 1 em WebGPU não preenche os níveis: o código precisa gerá-los"
    ],
    "tags": [
      "texturas",
      "performance",
      "gpu",
      "amostragem",
      "renderização"
    ],
    "references": [
      {
        "title": "Pyramidal parametrics (Lance Williams, SIGGRAPH 1983)",
        "url": "https://history.siggraph.org/?p=106019",
        "kind": "paper",
        "sourceName": "ACM SIGGRAPH History Archives",
        "verified": true
      },
      {
        "title": "Mipmapping and Anisotropic Filtering",
        "url": "https://shi-yan.github.io/webgpuunleashed/Basics/mipmapping_and_anisotropic_filtering.html",
        "kind": "article",
        "sourceName": "WebGPU Unleashed",
        "verified": true
      },
      {
        "title": "GPU Gems, capítulo 25: Fast Filter-Width Estimates with Texture Maps",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-iv-image-processing/chapter-25-fast-filter-width-estimates-texture-maps",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "texture-streaming",
    "name": "Texture Streaming",
    "ptName": "Streaming de texturas",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Mantém na memória da GPU só os níveis de mip que a câmera precisa, carregando os maiores sob demanda e descartando os que sobram dentro de um orçamento fixo.",
    "technicalExplanation": "Cada textura tem uma cadeia de mips, e cada nível tem 1/4 dos texels do anterior. O nível 0 concentra cerca de 3/4 da memória: em BC7 (1 byte por texel), 4096² ocupa 16 MiB no nível 0 e cerca de 21,3 MiB na cadeia toda. O streamer estima quantos pixels a textura cobre na tela e calcula o mip desejado: max(0, floor(log2(lado_da_textura / pixels))). Residência é o conjunto de níveis presentes na GPU agora. Os níveis pequenos ficam sempre residentes, então há algo para amostrar enquanto os grandes chegam. Quando a soma dos pedidos passa do orçamento (pool), o sistema reduz a resolução das texturas menos prioritárias.",
    "howItWorks": "1) Carregue primeiro os mips pequenos de cada textura. 2) Para cada objeto visível, projete o tamanho na tela. Um objeto de 2 m a 4 m, com FOV vertical de 60° em 1080p, cobre cerca de 468 px. Com textura 4096 aplicada uma vez, log2(4096/468) ≈ 3,13, então basta o mip 3 (512², cerca de 0,33 MiB com os níveis menores). 3) Ordene os pedidos por prioridade e encaixe no orçamento. 4) Leia os níveis de forma assíncrona e envie à GPU. 5) Libere os níveis que deixaram de ser necessários, com folga para não recarregar a cada quadro.",
    "problemsSolved": [
      "Como usar muitas texturas 4K sem estourar a memória de vídeo?",
      "Como abrir a cena logo, sem esperar todas as texturas baixarem em resolução máxima?",
      "Como evitar gastar memória com detalhe de objetos distantes?"
    ],
    "whenToUse": [
      "Cenas grandes em que o total de texturas passa da memória disponível.",
      "Aplicações web ou jogos em que o tempo até a primeira imagem importa.",
      "Câmera que se desloca e muda quais objetos precisam de detalhe."
    ],
    "whenNotToUse": [
      "Cena pequena cujas texturas cabem com folga na memória e carregam rápido.",
      "Interface, fontes e texturas de dados, que precisam estar completas desde o primeiro uso.",
      "Cortes de câmera instantâneos sem pré-carregamento, em que o borrão seria visível."
    ],
    "advantages": [
      "O consumo de memória passa a depender do que está visível e tem um teto.",
      "A primeira imagem aparece cedo, com texturas em baixa resolução.",
      "O mesmo conteúdo roda em hardware fraco ao reduzir o orçamento."
    ],
    "limitations": [
      "A textura aparece borrada e depois salta para nítida quando o disco ou a rede atrasam.",
      "O pedido baseado em distância erra com UV repetido, UV esticado ou escala não uniforme se a densidade de texels não for considerada.",
      "Em WebGL2, mudar TEXTURE_BASE_LEVEL restringe a amostragem, mas não devolve a memória de uma textura criada com texStorage2D. Para liberar é preciso recriar a textura.",
      "Orçamento pequeno demais faz níveis entrarem e saírem sem parar."
    ],
    "applications": [
      "Jogos de mundo aberto.",
      "Visualizadores web de produtos e arquitetura com glTF e KTX2.",
      "Globos e mapas 3D.",
      "Passeios virtuais em scans de alta resolução."
    ],
    "aiBasicPrompt": "Implemente mip streaming para as texturas da cena: entregue KTX2 com todos os mips, carregue primeiro os pequenos e peça os maiores conforme o tamanho do objeto na tela. Respeite um orçamento de memória em MB e mostre os bytes residentes.",
    "aiAdvancedPrompt": "Crie um gerenciador de residência de mips. Entradas: lista de texturas KTX2 (lado, bytes e offset por nível), bounding sphere e densidade de UV dos objetos, câmera, altura da viewport e orçamento em MB. Saída por quadro: nível mais alto residente por textura e fila de cargas priorizada por pixels na tela. Mantenha sempre residentes os níveis até 64 px, limite os bytes enviados por quadro, aplique histerese de um nível para descartar e libere a textura antiga na GPU. Critério: bytes residentes nunca passam do orçamento, contando as duas cópias durante a troca, e uma câmera parada não gera novas cargas.",
    "aiKeywords": [
      "texture streaming",
      "mip streaming",
      "KTX2",
      "residency",
      "memory budget",
      "mip bias",
      "streaming pool"
    ],
    "aiCaveats": [
      "O índice de níveis do KTX2 é listado a partir do nível 0, mas os dados no arquivo vêm do menor para o maior. Leia pelos offsets do índice.",
      "Transcodificar Basis Universal custa CPU; faça em worker e limite quantos uploads ocorrem por quadro.",
      "Conte bytes por bloco de compressão (16 bytes por bloco 4x4 em BC7 ou ASTC 4x4), não largura x altura x 4.",
      "Ao trocar uma textura, chame dispose ou destroy na antiga, senão a memória só cresce."
    ],
    "technologies": [
      "WebGL2",
      "WebGPU",
      "KTX2",
      "Basis Universal"
    ],
    "libraries": [
      {
        "name": "libktx (KTX-Software)",
        "ecosystem": "C/C++",
        "url": "https://github.khronos.org/KTX-Software/libktx/"
      }
    ],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "// Mip desejado por textura e corte até caber no orçamento (BC7: blocos 4x4 de 16 bytes)\nconst chainBytes = (size, mip) => {\n  let total = 0;\n  for (let s = Math.max(1, size >> mip); ; s >>= 1) {\n    total += Math.ceil(s / 4) ** 2 * 16;\n    if (s === 1) return total;\n  }\n};\nconst screenPixels = (meters, dist, fovY, height) =>\n  (meters * height) / (2 * dist * Math.tan(fovY / 2));\nconst wantedMip = (size, px) => Math.max(0, Math.floor(Math.log2(size / px)));\n\nconst textures = [\n  { name: 'rocha', size: 4096, px: screenPixels(2, 4, Math.PI / 3, 1080) },\n  { name: 'porta', size: 2048, px: 1500 },\n];\nfor (const t of textures) t.mip = wantedMip(t.size, t.px);\n\nconst budget = 2 * 1024 * 1024;\nconst used = () => textures.reduce((sum, t) => sum + chainBytes(t.size, t.mip), 0);\nwhile (used() > budget) {\n  // corta o nível de topo mais caro\n  const big = textures.reduce((a, b) =>\n    chainBytes(a.size, a.mip) > chainBytes(b.size, b.mip) ? a : b);\n  big.mip++;\n}\nconsole.assert(textures[0].mip === 3 && textures[1].mip === 1, 'mips inesperados');\nconsole.log(textures.map((t) => t.name + ': mip ' + t.mip).join(', '), used(), 'bytes');",
    "codeLanguage": "javascript",
    "tags": [
      "performance",
      "texturas",
      "memória",
      "carregamento",
      "web-3d",
      "gpu"
    ],
    "references": [
      {
        "title": "Texture Streaming Overview for Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/texture-streaming-overview-for-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Optimizing GPU texture memory with mipmap streaming",
        "url": "https://docs.unity3d.com/Manual/TextureStreaming.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "KTX File Format Specification, Version 2.0",
        "url": "https://registry.khronos.org/KTX/specs/2.0/ktxspec.v2.html",
        "kind": "docs",
        "sourceName": "Khronos",
        "verified": true
      }
    ]
  }
];
