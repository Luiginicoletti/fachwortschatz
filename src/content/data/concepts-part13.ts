import type { SeedConcept } from "./types";

export const CONCEPTS_PART_13: SeedConcept[] = [
  {
    "slug": "hardware-ray-tracing",
    "name": "Hardware Ray Tracing",
    "ptName": "Ray tracing por hardware",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnologia",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Unidades dedicadas da GPU que testam raios contra caixas e triângulos, usadas por APIs como DXR e Vulkan para traçar raios em tempo real.",
    "technicalExplanation": "Um raio é origem + t·direção. Testar todos os triângulos custa O(n) por raio. Com uma BVH, árvore de caixas que envolvem a geometria, o raio descarta ramos inteiros e o custo típico fica perto de O(log n). As unidades de RT aceleram os testes raio-caixa e raio-triângulo. Quanto da travessia da árvore também é fixo em silício varia por fabricante e geração. A aplicação monta a estrutura em dois níveis: BLAS com a geometria e TLAS com instâncias transformadas. O formato interno é opaco e definido pelo driver. O sombreamento continua nos núcleos programáveis. O WebGPU padrão não expõe esse hardware: não há API de estruturas de aceleração nem ray query em WGSL. No navegador, o caminho é percorrer uma BVH própria em compute shader.",
    "howItWorks": "1. O driver constrói uma BLAS por malha e uma TLAS com as instâncias. 2. Um shader emite o raio com origem, direção, tMin e tMax. 3. A travessia testa o raio contra as caixas dos nós e descarta as que não toca. 4. Nas folhas, testa os triângulos e guarda o menor t válido. 5. O shader recebe acerto ou erro e sombreia. Exemplo de carga: 1 raio por pixel em 1920×1080 são 2.073.600 raios por quadro, cerca de 124 milhões por segundo a 60 fps. Sombra e reflexo somam mais raios, por isso se usa poucas amostras e um denoiser.",
    "problemsSolved": [
      "Como calcular sombras e reflexos de objetos que estão fora da tela?",
      "Como lançar milhões de raios por quadro sem gastar todo o tempo de shader procurando interseções?"
    ],
    "whenToUse": [
      "Efeitos que precisam de geometria fora da tela, como reflexos, sombras e iluminação global",
      "Aplicações nativas em D3D12, Vulkan ou Metal com GPU compatível",
      "Consultas de visibilidade em massa, como bake de iluminação"
    ],
    "whenNotToUse": [
      "Aplicações web que dependem só do WebGPU padrão",
      "Alvos com GPUs sem suporte, quando não há um caminho alternativo de renderização",
      "Quando shadow maps ou reflexos em espaço de tela já atendem a cena dentro do orçamento"
    ],
    "advantages": [
      "Testes de interseção muito mais rápidos que a mesma travessia escrita em shader",
      "Alcança geometria que técnicas de espaço de tela não veem",
      "API padronizada em DXR e Vulkan entre fabricantes"
    ],
    "limitations": [
      "Geometria deformada exige atualizar ou reconstruir a BLAS, com custo por quadro e perda de qualidade após muitos refits",
      "Estruturas de aceleração ocupam memória de vídeo além dos buffers de vértices",
      "Raios incoerentes e alpha test com shaders any-hit derrubam o desempenho",
      "Poucas amostras por pixel geram ruído e exigem denoising"
    ],
    "applications": [
      "Reflexos e sombras em jogos",
      "Iluminação global em tempo real",
      "Path tracing interativo em ferramentas 3D",
      "Bake de lightmaps e oclusão ambiente"
    ],
    "technologies": [
      "DirectX Raytracing (DXR)",
      "Vulkan ray tracing",
      "Metal",
      "NVIDIA RT cores"
    ],
    "libraries": [
      {
        "name": "NVIDIA OptiX",
        "ecosystem": "C++/CUDA",
        "url": "https://developer.nvidia.com/rtx/ray-tracing/optix"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Teste raio-caixa (slab), o cálculo que a unidade de RT repete em cada nó da BVH\nfunction rayBox(origin, dir, min, max) {\n  let tNear = 0;\n  let tFar = Infinity;\n  for (let i = 0; i < 3; i++) {\n    const inv = 1 / dir[i];\n    let t0 = (min[i] - origin[i]) * inv;\n    let t1 = (max[i] - origin[i]) * inv;\n    if (inv < 0) [t0, t1] = [t1, t0];\n    tNear = Math.max(tNear, t0);\n    tFar = Math.min(tFar, t1);\n  }\n  return tNear <= tFar ? tNear : null;\n}\n\nconst hit = rayBox([0, 0, 0], [1, 1, 1], [2, 2, 2], [4, 4, 4]);\nconst miss = rayBox([0, 0, 0], [1, 0.1, 0.1], [2, 2, 2], [4, 4, 4]);\nconsole.assert(hit === 2, 'o raio entra na caixa em t = 2');\nconsole.assert(miss === null, 'o raio passa por baixo da caixa');\n\nconst raysPerSecond = 1920 * 1080 * 60;\nconsole.log(hit, miss, raysPerSecond);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione sombras com ray query ao meu renderizador Vulkan ou D3D12. Entradas: malhas, instâncias, posição de mundo por pixel e direção da luz. Saída: máscara de visibilidade. Verifique que um cubo fora da tela ainda projeta sombra.",
    "aiAdvancedPrompt": "Implemente ray tracing por hardware com DXR 1.1 ou VK_KHR_ray_query. Entradas: buffers de vértices e índices, matrizes de instância, G-buffer. Crie uma BLAS por malha, uma TLAS atualizada por quadro e as barreiras entre build e leitura. Detecte o suporte em tempo de execução e mantenha um caminho com shadow map. Parâmetros: tMin contra auto-interseção, tMax, máscara de instância e raios por pixel. Critério: com a TLAS e a matriz corretas, a sombra acompanha o objeto em movimento, a camada de validação não reporta erros e o tempo de GPU do passe é medido por timestamp.",
    "aiKeywords": [
      "RT cores",
      "DXR",
      "Vulkan ray tracing",
      "acceleration structure",
      "BVH",
      "ray query",
      "BLAS",
      "TLAS"
    ],
    "aiCaveats": [
      "Não invente ray tracing no WebGPU: o padrão não expõe o hardware",
      "Confira o layout da matriz de instância (3x4, por linhas, em DXR e Vulkan) antes de culpar o shader",
      "tMin zero pode causar auto-interseção; o valor depende da escala da cena",
      "Buffers scratch e BLAS antigas precisam ser liberados só depois que a GPU terminar de usá-los"
    ],
    "tags": [
      "gpu",
      "ray-tracing",
      "performance",
      "geometria",
      "renderização"
    ],
    "references": [
      {
        "title": "DirectX Raytracing (DXR) Functional Spec",
        "url": "https://microsoft.github.io/DirectX-Specs/d3d/Raytracing.html",
        "kind": "docs",
        "sourceName": "Microsoft",
        "verified": true
      },
      {
        "title": "VK_KHR_ray_tracing_pipeline",
        "url": "https://docs.vulkan.org/refpages/latest/refpages/source/VK_KHR_ray_tracing_pipeline.html",
        "kind": "docs",
        "sourceName": "Khronos",
        "verified": true
      },
      {
        "title": "Hybrid Ray Tracing in Real-Time - Nvidia's Turing Architecture Explored: Inside the GeForce RTX 2080",
        "url": "https://www.tomshardware.com/reviews/nvidia-turing-gpu-architecture-explored,5801-6.html",
        "kind": "article",
        "sourceName": "Tom's Hardware",
        "verified": true
      }
    ]
  },
  {
    "slug": "ray-queries",
    "name": "Ray Queries",
    "ptName": "Consultas de raio (ray tracing inline)",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnologia",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Ray tracing inline: um shader de compute, pixel ou outro estágio percorre a estrutura de aceleração e trata o resultado ali mesmo, sem shader tables.",
    "technicalExplanation": "A ray query é um objeto local do shader que guarda o estado da travessia da TLAS/BLAS: RayQuery em HLSL (DXR 1.1) e rayQueryEXT em GLSL (VK_KHR_ray_query). O shader inicia a consulta, avança a travessia e lê o hit confirmado. Triângulos opacos são confirmados pela própria travessia. Triângulos não opacos e AABBs procedurais voltam como candidatos, e o código decide se aceita. Invariante: ao fim da travessia, sem a flag de aceitar o primeiro hit, o hit confirmado é o mais próximo aceito dentro de [tMin, tMax], mesmo que os candidatos cheguem fora de ordem. Não há ray generation, hit nem miss shaders separados. Em troca, a implementação tem menos liberdade para reordenar o trabalho, e o estado da consulta ocupa bastante memória no shader.",
    "howItWorks": "1) A aplicação constrói BLAS e TLAS e liga a TLAS ao shader. 2) O shader declara a consulta e a inicia com origem, direção, tMin, tMax, máscara e flags (TraceRayInline ou rayQueryInitializeEXT). Nada é percorrido ainda. 3) Um laço chama Proceed ou rayQueryProceedEXT. 4) A cada candidato não opaco, o shader testa, por exemplo, o alfa da textura, e confirma ou ignora. 5) Ao fim, lê o tipo do hit, a distância e os índices. Exemplo: há uma parede opaca em t=9, um furo de folha em t=3 e folha sólida em t=5. O furo é ignorado, a folha é confirmada e o resultado é t=5. Para sombra, a flag de aceitar o primeiro hit encerra a busca em qualquer oclusor.",
    "problemsSolved": [
      "Como lançar um raio de sombra dentro do compute ou pixel shader que já calcula a iluminação?",
      "Como usar ray tracing sem montar um pipeline separado com shader tables?"
    ],
    "whenToUse": [
      "Raios de sombra, oclusão ambiente e visibilidade com pouco trabalho por hit",
      "Efeitos de ray tracing somados a um renderizador de compute ou raster já existente",
      "Poucos materiais ou dados de material acessíveis de forma uniforme pelo shader"
    ],
    "whenNotToUse": [
      "Cenas com muitos shaders de hit complexos e diferentes, em que o pipeline de ray tracing tende a escalar melhor",
      "Alvos sem suporte a DXR Tier 1.1 ou VK_KHR_ray_query"
    ],
    "advantages": [
      "Funciona em vários estágios de shader, inclusive compute e pixel",
      "Dispensa shader tables e shaders dinâmicos",
      "Usa as mesmas estruturas de aceleração do pipeline de ray tracing"
    ],
    "limitations": [
      "O shader escreve a travessia e o tratamento de material: um hit exige buscar vértices, UVs e texturas pelos índices de instância e primitiva",
      "Raios incoerentes geram divergência entre threads, e a implementação tem menos margem para reagrupar o trabalho",
      "O estado da consulta é grande e pode aumentar o uso de registradores e reduzir a ocupação da GPU",
      "Geometria não opaca devolve o controle ao shader a cada candidato e encarece o raio"
    ],
    "applications": [
      "Sombras ray-traced em passes de iluminação deferred",
      "Oclusão ambiente ray-traced",
      "Testes de visibilidade para probes e amostragem de luzes",
      "Reflexos com sombreamento simplificado em compute"
    ],
    "technologies": [
      "DirectX 12 (DXR 1.1)",
      "Vulkan",
      "HLSL Shader Model 6.5",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "DirectX Raytracing (RayQuery)",
        "ecosystem": "Direct3D 12",
        "url": "https://microsoft.github.io/DirectX-Specs/d3d/Raytracing.html"
      },
      {
        "name": "VK_KHR_ray_query",
        "ecosystem": "Vulkan",
        "url": "https://registry.khronos.org/vulkan/specs/1.3-extensions/man/html/VK_KHR_ray_query.html"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Laço de uma ray query: candidatos chegam fora de ordem de distância\nfunction rayQuery(candidates, tMin, tMax, isSolid, firstHit = false) {\n  let committed = null;\n  let tests = 0;\n  for (const c of candidates) {\n    const limit = committed ? committed.t : tMax;\n    if (c.t < tMin || c.t >= limit) continue;\n    if (!c.opaque) {\n      tests++; // equivale ao shader decidindo sobre o candidato\n      if (!isSolid(c)) continue;\n    }\n    committed = c;\n    if (firstHit) break;\n  }\n  return { committed, tests };\n}\n\nconst candidates = [\n  { id: 'parede', t: 9, opaque: true },\n  { id: 'folha-furo', t: 3, opaque: false, alpha: 0.1 },\n  { id: 'folha', t: 5, opaque: false, alpha: 0.9 },\n  { id: 'atrás', t: 7, opaque: false, alpha: 1 },\n];\nconst r = rayQuery(candidates, 0.001, 100, (c) => c.alpha >= 0.5);\nconsole.assert(r.committed.id === 'folha' && r.tests === 2);\nconsole.log(r.committed.id, r.committed.t, r.tests);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva um compute shader Vulkan com GLSL_EXT_ray_query que lê posição e normal de um G-buffer, lança um raio até a luz direcional e grava 0 ou 1 de visibilidade. Use gl_RayFlagsTerminateOnFirstHitEXT. Critério: um cubo sobre um plano projeta sombra sem auto-sombreamento.",
    "aiAdvancedPrompt": "Implemente sombras com ray query inline em HLSL (Shader Model 6.5). Entradas: TLAS, profundidade, normais, direção da luz, textura alfa dos materiais. Saída: textura R8 de visibilidade. Use RayQuery com TraceRayInline e laço Proceed; em candidatos não opacos, busque as UVs pelos índices de instância e primitiva, teste alfa >= 0.5 e só então chame CommitNonOpaqueTriangleHit. Desloque a origem ao longo da normal com epsilon em unidades de mundo. Verifique a capacidade de ray tracing Tier 1.1 antes de criar o pipeline. Critério: folhagem com recorte projeta furos corretos e superfícies iluminadas não têm acne.",
    "aiKeywords": [
      "inline ray tracing",
      "TraceRayInline",
      "rayQueryEXT",
      "RayQuery",
      "VK_KHR_ray_query",
      "DXR 1.1",
      "acceleration structure"
    ],
    "aiCaveats": [
      "Origem, direção e TLAS precisam estar no mesmo espaço; reconstruir a posição em view space e traçar em world space dá hits errados",
      "Sem tMin ou deslocamento pela normal, o raio acerta a própria superfície",
      "Com geometria não opaca, um único Proceed não basta: é preciso o laço e a confirmação explícita do candidato",
      "Não assuma suporte em WebGL ou WebGPU padrão; verifique a API alvo antes de gerar código"
    ],
    "tags": [
      "ray-tracing",
      "gpu",
      "shaders",
      "performance",
      "renderização",
      "sombras"
    ],
    "references": [
      {
        "title": "DirectX Raytracing (DXR) Functional Spec",
        "url": "https://microsoft.github.io/DirectX-Specs/d3d/Raytracing.html",
        "kind": "docs",
        "sourceName": "Microsoft",
        "verified": true
      },
      {
        "title": "DirectX Raytracing (DXR) Tier 1.1",
        "url": "https://devblogs.microsoft.com/directx/dxr-1-1/",
        "kind": "article",
        "sourceName": "DirectX Developer Blog",
        "verified": true
      },
      {
        "title": "VK_KHR_ray_query",
        "url": "https://registry.khronos.org/vulkan/specs/1.3-extensions/man/html/VK_KHR_ray_query.html",
        "kind": "docs",
        "sourceName": "Khronos Vulkan Registry",
        "verified": true
      }
    ]
  },
  {
    "slug": "bounding-volume-hierarchy",
    "name": "Bounding Volume Hierarchy",
    "ptName": "Hierarquia de volumes envolventes",
    "acronym": "BVH",
    "categorySlug": "geometria-matematica-3d",
    "conceptType": "estrutura_dados",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Árvore de caixas aninhadas sobre a geometria. Uma consulta que erra a caixa de um nó descarta de uma vez todos os triângulos abaixo dele.",
    "technicalExplanation": "Cada nó guarda uma caixa (em geral AABB) que contém tudo o que está abaixo; as folhas guardam as primitivas. A BVH divide a lista de objetos, então cada primitiva fica em uma só folha, mas caixas irmãs podem se sobrepor. Uma árvore binária com n folhas tem 2n - 1 nós. A busca visita só caixas atingidas: em cenas bem distribuídas o custo cresce perto de log n, e no pior caso continua linear. A qualidade vem da surface area heuristic (SAH): custo = C_trav + (A_esq/A_pai)·N_esq·C_int + (A_dir/A_pai)·N_dir·C_int. A razão de áreas estima a chance de um raio que atinge o pai atingir o filho.",
    "howItWorks": "1) Calcule a AABB e o centroide de cada primitiva. 2) No nó, agrupe os centroides em faixas (12 no pbrt) e avalie o SAH em cada fronteira. 3) Divida no menor custo ou crie uma folha se ela sair mais barata. 4) Repita nos filhos. 5) Na consulta, desça com uma pilha, visite primeiro o filho mais próximo e pule caixas além do acerto atual. Exemplo: cubos unitários em x = 0, 1, 10 e 11, C_trav = 0,5 e C_int = 1. Cortar 2+2 custa 0,5 + 2·(10/50)·2 = 1,3; cortar 1+3 custa 3,38; uma folha única custa 4.",
    "problemsSolved": [
      "Como testar um raio contra milhões de triângulos sem olhar um por um?",
      "Como descobrir rápido qual parte de uma malha pesada o clique do mouse atingiu?",
      "Como achar pares que podem colidir sem comparar todos com todos?"
    ],
    "whenToUse": [
      "Ray tracing e path tracing sobre malhas com muitos triângulos.",
      "Muitas consultas de raio, distância ou interseção contra a mesma geometria.",
      "Cenas com objetos de tamanhos e densidades muito diferentes."
    ],
    "whenNotToUse": [
      "Poucas dezenas de objetos, em que o laço direto é mais simples e rápido.",
      "Geometria que muda por completo a cada quadro e recebe poucas consultas.",
      "Partículas de tamanho parecido buscando vizinhos em raio fixo: uma grade uniforme costuma bastar."
    ],
    "advantages": [
      "Descarta subárvores inteiras com um único teste de caixa.",
      "Memória limitada, pois cada primitiva aparece em uma só folha.",
      "Aceita refit: atualiza as caixas sem refazer a árvore quando os vértices se movem pouco."
    ],
    "limitations": [
      "Refit mantém a topologia; com deformação grande as caixas se sobrepõem e a consulta fica lenta até reconstruir.",
      "Triângulos longos e diagonais geram caixas quase vazias e muita sobreposição.",
      "A construção com SAH custa CPU e, se feita no carregamento na thread principal, trava a interface.",
      "A árvore fica no espaço local da malha: um raio em espaço de mundo precisa da transformação inversa."
    ],
    "applications": [
      "Aceleração de ray tracing em renderizadores offline e em GPUs com suporte a RT.",
      "Picking e seleção de malhas em editores e visualizadores 3D.",
      "Fase ampla e testes contra malhas em detecção de colisão.",
      "Consultas de ponto mais próximo para gerar SDF."
    ],
    "technologies": [
      "DirectX Raytracing",
      "Vulkan Ray Tracing",
      "OptiX"
    ],
    "libraries": [
      {
        "name": "three-mesh-bvh",
        "ecosystem": "three.js",
        "url": "https://npmjs.com/package/three-mesh-bvh"
      }
    ],
    "languages": [
      "JavaScript",
      "C++",
      "WGSL"
    ],
    "codeExample": "// Caixas 1x1x1 alinhadas no eixo x, dadas pelo x inicial\nconst xs = [0, 1, 10, 11];\n\nfunction area(group) {\n  const w = Math.max(...group) + 1 - Math.min(...group);\n  return 2 * (w * 1 + w * 1 + 1 * 1);\n}\n\nfunction sahCost(left, right, parent) {\n  const traversal = 0.5;\n  const pLeft = area(left) / area(parent);\n  const pRight = area(right) / area(parent);\n  return traversal + pLeft * left.length + pRight * right.length;\n}\n\nlet best = { k: 0, cost: xs.length }; // custo de virar folha\nfor (let k = 1; k < xs.length; k++) {\n  const cost = sahCost(xs.slice(0, k), xs.slice(k), xs);\n  if (cost < best.cost) best = { k, cost };\n}\n\nconsole.assert(best.k === 2, \"o corte deve cair no vão\");\nconsole.assert(Math.abs(best.cost - 1.3) < 1e-9, \"custo esperado 1.3\");\nconsole.log(best);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente uma BVH de AABBs para uma malha indexada (positions, indices) e uma função raycast(origin, dir) que devolva o triângulo mais próximo e a distância t. Compare com a força bruta em 1000 raios aleatórios: os resultados devem ser iguais.",
    "aiAdvancedPrompt": "Construa uma BVH binária com surface area heuristic por bins. Entradas: positions e indices no espaço local da malha, número de bins (padrão 12), C_trav = 0,5, C_int = 1, máximo de triângulos por folha. Saída: nós em array linear (min, max, filho ou intervalo de primitivas) e a permutação dos triângulos. Trate centroides coincidentes sem recursão infinita. A travessia usa pilha, visita o filho mais próximo primeiro e poda por tMax. Inclua refit(). Verifique contra força bruta em 10 mil raios e informe testes de caixa e de triângulo por raio.",
    "aiKeywords": [
      "BVH",
      "surface area heuristic",
      "acceleration structure",
      "AABB",
      "binned SAH",
      "ray traversal",
      "refit"
    ],
    "aiCaveats": [
      "O teste slab com direção zero em um eixo pode produzir NaN quando a origem está na face da caixa; teste esse caso.",
      "Transforme o raio para o espaço local; se normalizar a direção depois de uma escala, converta t de volta para unidades de mundo.",
      "Se a construção reordenar índices ou triângulos, o faceIndex retornado deixa de bater com o original sem um mapa.",
      "Depois de mover vértices, chame refit ou reconstrua; caixas antigas causam acertos perdidos."
    ],
    "tags": [
      "geometria",
      "ray-tracing",
      "performance",
      "colisão",
      "malhas",
      "gpu"
    ],
    "references": [
      {
        "title": "Bounding Volume Hierarchies (PBRT, 4ª edição, seção 7.3)",
        "url": "https://pbr-book.org/4ed/Primitives_and_Intersection_Acceleration/Bounding_Volume_Hierarchies",
        "kind": "docs",
        "sourceName": "Physically Based Rendering",
        "verified": true
      },
      {
        "title": "On fast Construction of SAH-based Bounding Volume Hierarchies (Wald, 2007)",
        "url": "https://www.sci.utah.edu/~wald/Publications/2007/ParallelBVHBuild/fastbuild.pdf",
        "kind": "paper",
        "sourceName": "University of Utah",
        "verified": true
      }
    ]
  },
  {
    "slug": "tlas-blas",
    "name": "TLAS / BLAS",
    "ptName": "Estrutura de aceleração em dois níveis",
    "acronym": "TLAS / BLAS",
    "categorySlug": "performance-gpu",
    "conceptType": "estrutura_dados",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Hierarquia de ray tracing em dois níveis: a BLAS guarda a geometria de um objeto e a TLAS posiciona instâncias dessas BLAS na cena com uma transformação.",
    "technicalExplanation": "A BLAS (bottom-level) é uma estrutura de busca, em geral uma BVH opaca criada pelo driver, sobre triângulos ou caixas em espaço de objeto. A TLAS (top-level) é outra estrutura sobre instâncias. Cada instância aponta para uma BLAS e leva uma matriz 3x4 objeto para mundo, um índice próprio e uma máscara de 8 bits. Ao entrar numa instância, o raio passa pela inversa da matriz: o' = M⁻¹·o, d' = M⁻¹·d (sem a translação em d). Sem normalizar d', o parâmetro t vale igual nos dois espaços. A geometria é guardada uma vez: 1000 cópias de uma malha de 100 mil triângulos usam 1 BLAS e 1000 instâncias, contra 100 milhões de triângulos se tudo fosse achatado.",
    "howItWorks": "1) Construa uma BLAS por malha e compacte as estáticas. 2) Preencha um buffer com um registro por instância (64 bytes no Vulkan). 3) Construa a TLAS sobre esse buffer. 4) A cada quadro, mova objetos rígidos só alterando matrizes e reconstrua a TLAS. 5) Para malhas deformadas, atualize (refit) a BLAS, o que exige a flag ALLOW_UPDATE (DXR e Vulkan) e a mesma topologia. Exemplo: instância com escala 2 e posição x = 10, raio saindo de x = 0 na direção +x. Em espaço de objeto ele sai de x = -5 com direção 0,5. Uma esfera de raio 1 é atingida em t = 8, o mesmo t do mundo, no ponto x = 8.",
    "problemsSolved": [
      "Como fazer ray tracing de uma cena com objetos que se movem sem reconstruir toda a geometria a cada quadro?",
      "Como colocar milhares de cópias de um modelo na cena sem multiplicar a memória?"
    ],
    "whenToUse": [
      "Cenas de ray tracing em DXR, Vulkan ou Metal com objetos rígidos em movimento.",
      "Cenas com muita repetição de malhas, como florestas, cidades e detritos.",
      "Personagens e tecidos deformados, com BLAS própria atualizada por refit."
    ],
    "whenNotToUse": [
      "Projetos só com rasterização, que não consultam raios contra a cena.",
      "Efeitos em espaço de tela que já atendem à qualidade pedida com custo menor."
    ],
    "advantages": [
      "Mover um objeto rígido custa trocar uma matriz e refazer a TLAS, que é pequena perto da geometria.",
      "Instâncias compartilham a mesma BLAS.",
      "Cada BLAS pode ter sua política: compactar, atualizar ou reconstruir."
    ],
    "limitations": [
      "O refit mantém a árvore antiga. Deformações grandes incham as caixas e o traçado fica lento até uma reconstrução.",
      "Uma atualização não pode mudar a contagem de primitivas nem a topologia.",
      "BLAS de instâncias sobrepostas no espaço fazem o raio entrar em várias e pagar a travessia de cada uma.",
      "Em DXR e Vulkan, a matriz de instância é 3x4 em ordem de linhas; em Metal, é 4x3 em ordem de colunas. Copiar na ordem errada posiciona mal os objetos."
    ],
    "applications": [
      "Reflexos, sombras e iluminação global por ray tracing em jogos.",
      "Path tracing de cenas de arquitetura e produto.",
      "Visualização de vegetação e multidões com instâncias.",
      "Consultas de visibilidade com ray queries."
    ],
    "technologies": [
      "DirectX Raytracing",
      "Vulkan Ray Tracing",
      "Metal"
    ],
    "libraries": [
      {
        "name": "NVIDIA nvpro vk_raytracing_tutorial_KHR",
        "ecosystem": "C++ / Vulkan",
        "url": "https://github.com/nvpro-samples/vk_raytracing_tutorial_KHR"
      }
    ],
    "languages": [
      "C++",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// BLAS: esfera de raio 1 na origem do espaço de objeto\nfunction hitBlas(o, d) {\n  const a = d.reduce((s, v) => s + v * v, 0);\n  const b = 2 * o.reduce((s, v, i) => s + v * d[i], 0);\n  const c = o.reduce((s, v) => s + v * v, 0) - 1;\n  const disc = b * b - 4 * a * c;\n  if (disc < 0) return Infinity;\n  const t = (-b - Math.sqrt(disc)) / (2 * a);\n  return t > 0 ? t : Infinity;\n}\n// TLAS: instâncias (escala uniforme + posição) da mesma BLAS\nconst tlas = [\n  { id: 0, s: 2, p: [10, 0, 0] },\n  { id: 1, s: 1, p: [20, 0, 0] },\n];\nfunction trace(o, d) {\n  let best = { id: -1, t: Infinity };\n  for (const { id, s, p } of tlas) {\n    const lo = o.map((v, i) => (v - p[i]) / s);\n    const ld = d.map((v) => v / s); // sem normalizar: t continua o mesmo\n    const t = hitBlas(lo, ld);\n    if (t < best.t) best = { id, t };\n  }\n  return best;\n}\nconst hit = trace([0, 0, 0], [1, 0, 0]);\nconsole.assert(hit.id === 0 && Math.abs(hit.t - 8) < 1e-9);\ntlas[0].p = [10, 5, 0]; // move a instância sem tocar na BLAS\nconst moved = trace([0, 0, 0], [1, 0, 0]);\nconsole.assert(moved.id === 1 && Math.abs(moved.t - 19) < 1e-9);\nconsole.log(hit, moved);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Organize a cena de ray tracing em TLAS e BLAS. Entrada: lista de malhas e de objetos com transformação. Saída: uma BLAS por malha única e uma instância por objeto. Critério: o número de BLAS é igual ao de malhas únicas e mover um objeto não reconstrói nenhuma BLAS.",
    "aiAdvancedPrompt": "Implemente a gestão de estruturas de aceleração em Vulkan ou DXR. Entradas: malhas marcadas como estáticas ou deformáveis e instâncias com matriz objeto para mundo. Regras: BLAS estática com preferência por traçado rápido e compactação; BLAS deformável com ALLOW_UPDATE, refit por quadro e reconstrução quando o deslocamento acumulado passar de um limite configurável; TLAS reconstruída a cada quadro; barreiras entre build de BLAS, build de TLAS e traçado. Saída: tempos de build em GPU e memória por estrutura. Critério: nenhum erro nas camadas de validação e acertos iguais aos de uma cena de referência reconstruída do zero.",
    "aiKeywords": [
      "acceleration structure",
      "BLAS",
      "TLAS",
      "refit",
      "instancing",
      "ray tracing",
      "compaction",
      "DXR",
      "Vulkan"
    ],
    "aiCaveats": [
      "Confira a ordem da matriz: DXR e Vulkan usam 3x4 em ordem de linhas; Metal usa 4x3 em ordem de colunas.",
      "Sem barreira entre o build e o traçado, o raio lê uma estrutura incompleta.",
      "O buffer de scratch não pode ser reutilizado por builds simultâneos na mesma região.",
      "Depois do refit de uma BLAS, atualize ou reconstrua a TLAS, porque os limites da instância mudaram."
    ],
    "tags": [
      "ray-tracing",
      "gpu",
      "performance",
      "geometria",
      "memória"
    ],
    "references": [
      {
        "title": "Acceleration Structures (Vulkan Specification)",
        "url": "https://docs.vulkan.org/spec/latest/chapters/accelstructures.html",
        "kind": "docs",
        "sourceName": "Khronos",
        "verified": true
      },
      {
        "title": "DirectX Raytracing (DXR) Functional Spec",
        "url": "https://microsoft.github.io/DirectX-Specs/d3d/Raytracing.html",
        "kind": "docs",
        "sourceName": "Microsoft",
        "verified": true
      },
      {
        "title": "Best Practices for Using NVIDIA RTX Ray Tracing (Updated)",
        "url": "https://developer.nvidia.com/blog/best-practices-for-using-nvidia-rtx-ray-tracing-updated/",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "ray-traced-global-illumination",
    "name": "Ray-Traced Global Illumination",
    "ptName": "Iluminação global com ray tracing",
    "acronym": "RTGI",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Traça raios contra a geometria da cena para calcular a luz indireta, a que rebate em superfícies antes de chegar ao ponto visível, e acompanha mudanças de luz e de objetos.",
    "technicalExplanation": "A luz que sai de um ponto é Lo = Le + ∫ f · Li · cos(θ) dω sobre o hemisfério. Li vem de outras superfícies, então a equação é recursiva. A integral é estimada por Monte Carlo: a média de f · Li · cos(θ) / pdf. Em superfície difusa com pdf = cos(θ)/π, isso vira albedo · média(Li). O erro cai com 1/√N: metade do ruído pede 4 vezes mais raios. Com poucos raios por pixel, o tempo real reaproveita amostras: acumulação temporal, denoising, reamostragem (ReSTIR GI) ou cache em sondas (DDGI). Traçar raios resolve a visibilidade, mas o custo do sombreamento em cada acerto continua.",
    "howItWorks": "1) O G-buffer dá posição, normal e material do ponto. 2) Sorteiam-se direções no hemisfério e cada raio percorre a BVH. 3) No acerto, calcula-se a luz que sai dali: emissão, luz direta com raio de sombra e, para mais rebotes, outro raio ou um cache. Raio que escapa lê o céu. 4) Tira-se a média e filtra-se o ruído. Exemplo: albedo 0,5 e 4 raios. Dois acertam uma parede de radiância 2 e dois o céu de radiância 1. A média é 1,5 e a saída indireta é 0,5 · 1,5 = 0,75.",
    "problemsSolved": [
      "Como fazer uma parede colorida tingir os objetos ao lado quando a luz muda em tempo de execução?",
      "Como iluminar um interior por onde o sol entra por uma fresta sem espalhar luzes falsas?",
      "Por que o ambiente continua claro dentro de uma sala depois que a porta fecha?"
    ],
    "whenToUse": [
      "Cenas com iluminação ou geometria dinâmicas em que lightmaps não servem",
      "Hardware com ray tracing e orçamento de quadro para denoising",
      "Interiores onde a luz rebatida domina a imagem"
    ],
    "whenNotToUse": [
      "Cena estática em hardware modesto, onde lightmaps entregam o resultado com custo baixo",
      "Alvos sem ray tracing por hardware e sem folga para traçar em compute",
      "Estilos visuais com luz ambiente chapada, em que o rebote não aparece"
    ],
    "advantages": [
      "Responde a luzes e objetos móveis sem bake",
      "A visibilidade por raios inclui geometria fora da tela",
      "Gera color bleeding e oclusão indireta a partir do mesmo cálculo"
    ],
    "limitations": [
      "Com poucos raios o resultado é ruidoso, e o histórico temporal causa ghosting quando a luz muda rápido",
      "Sondas em grade esparsa vazam luz por paredes finas e perdem detalhe de contato",
      "Geometria animada exige atualizar a BVH, com custo de GPU e memória",
      "Raios secundários são incoerentes e causam divergência de shaders e falhas de cache"
    ],
    "applications": [
      "Jogos com ciclo de dia e noite",
      "Visualização arquitetônica interativa",
      "Cenários destrutíveis",
      "Pré-visualização de iluminação em produção virtual"
    ],
    "technologies": [
      "DirectX Raytracing",
      "Vulkan Ray Tracing",
      "G-buffer",
      "Denoising temporal e espacial"
    ],
    "libraries": [
      {
        "name": "RTXGI",
        "ecosystem": "C++ / DirectX 12 / Vulkan",
        "url": "https://github.com/NVIDIAGameWorks/RTXGI-DDGI"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Um ponto difuso no chao, encostado numa parede infinita em x < 0\nconst albedo = 0.5, wallRadiance = 2, skyRadiance = 1;\n\n// direcao no hemisferio (y para cima) com pdf = cos(theta) / PI\nfunction cosineDirection(u1, u2) {\n  const r = Math.sqrt(u1), phi = 2 * Math.PI * u2;\n  return [r * Math.cos(phi), Math.sqrt(1 - u1), r * Math.sin(phi)];\n}\n\n// consulta de raio desta cena: parede de um lado, ceu do outro\nconst trace = (d) => (d[0] < 0 ? wallRadiance : skyRadiance);\n\nfunction indirect(n) {\n  let sum = 0;\n  for (let i = 0; i < n; i++) {\n    for (let j = 0; j < n; j++) {\n      sum += trace(cosineDirection((i + 0.5) / n, (j + 0.5) / n));\n    }\n  }\n  // Lambert com amostragem cosseno: cos e PI se cancelam\n  return albedo * sum / (n * n);\n}\n\nconst result = indirect(64);\nconsole.assert(Math.abs(result - 0.75) < 1e-9, \"esperado 0.75\");\n\n// a media de cos(theta) e 2/3 com pdf cosseno; amostragem uniforme daria 1/2\nlet meanCos = 0;\nfor (let i = 0; i < 64; i++) meanCos += cosineDirection((i + 0.5) / 64, 0)[1] / 64;\nconsole.assert(Math.abs(meanCos - 2 / 3) < 1e-3, \"pdf errada\");\nconsole.log(result);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um passe de iluminação global difusa com ray tracing. Entradas: G-buffer e estrutura de aceleração. Saída: textura de luz indireta, 1 raio por pixel com um rebote. Valide num Cornell box: as faces voltadas às paredes coloridas devem ganhar a cor delas.",
    "aiAdvancedPrompt": "Implemente RTGI difusa em um renderer deferred. Entradas: posição, normal, albedo, motion vectors, TLAS e luzes. Por pixel, trace N raios (parâmetro, padrão 1) com pdf = cos(θ)/π, origem deslocada pela normal, raio de sombra no acerto e céu no miss. Grave a média de Li (irradiância/π), sem o albedo, faça acumulação temporal com rejeição por profundidade e normal, filtre no espaço e multiplique pelo albedo. Saída: textura HDR linear. Critério: com câmera parada e muitos quadros, a média deve se aproximar de uma referência path traced de um rebote, e o furnace test não pode ganhar energia.",
    "aiKeywords": [
      "RTGI",
      "ray traced global illumination",
      "indirect lighting",
      "DDGI",
      "ReSTIR GI",
      "irradiance probes",
      "color bleeding"
    ],
    "aiCaveats": [
      "Dividir ou multiplicar por π duas vezes: com pdf cosseno e BRDF albedo/π, o peso é só o albedo",
      "Origem do raio sem deslocamento causa auto-interseção, e deslocamento grande solta o contato",
      "Somar RTGI ao ambiente constante ou ao IBL difuso conta a mesma luz duas vezes",
      "Acumular em formato LDR ou em espaço sRGB corta valores e erra a média"
    ],
    "tags": [
      "iluminação",
      "ray-tracing",
      "luz",
      "renderização",
      "gpu"
    ],
    "references": [
      {
        "title": "Dynamic Diffuse Global Illumination with Ray-Traced Irradiance Fields",
        "url": "https://research.nvidia.com/publication/2019-05_dynamic-diffuse-global-illumination-ray-traced-irradiance-fields",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "ReSTIR GI: Path Resampling for Real-Time Path Tracing",
        "url": "https://research.nvidia.com/publication/2021-06_restir-gi-path-resampling-real-time-path-tracing",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      }
    ]
  },
  {
    "slug": "ray-traced-reflections",
    "name": "Ray-Traced Reflections",
    "ptName": "Reflexos por Ray Tracing",
    "acronym": "RTR",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Calcula reflexos lançando raios contra a geometria 3D da cena, o que inclui objetos fora da tela. A rugosidade do material define quanto os raios se espalham.",
    "technicalExplanation": "Cada ponto visível do G-buffer lança um raio de reflexão contra uma estrutura de aceleração (BVH). Num espelho, a direção é r = d - 2(d·n)n. Em superfícies rugosas, a direção é sorteada a partir da BRDF, em geral GGX, e a contribuição é dividida pela probabilidade (pdf) da amostra. Com menos de um raio por pixel, o resultado sai ruidoso e precisa de reconstrução espacial, acúmulo temporal e filtro. A SEED, na demo PICA PICA, traçava 1/4 de raio por pixel (meia resolução). O custo cresce com o número de raios, o sombreamento de cada hit e a quantidade de ricochetes. Como o raio consulta a cena, e não a imagem, o hit pode estar fora da câmera ou escondido atrás de outro objeto, desde que o objeto esteja na estrutura de aceleração.",
    "howItWorks": "1. Lê posição, normal e rugosidade do G-buffer. 2. Gera a direção: espelhada se a superfície é lisa, sorteada pela BRDF se é rugosa; descarta ou refaz amostras abaixo do horizonte. 3. Afasta a origem ao longo da normal e traça o raio. 4. No hit, sombreia o material e testa sombras; no miss, lê o céu ou environment map. 5. Se quiser reflexo dentro de reflexo, repete até um limite. 6. Remove o ruído e compõe com a luz direta. Exemplo: em 1920×1080 com meia resolução em cada eixo, são 960×540 = 518.400 raios primários de reflexão por quadro.",
    "problemsSolved": [
      "Como fazer o piso refletir um objeto que está fora da tela?",
      "Por que o reflexo some quando inclino a câmera e como evitar isso?",
      "Como ter reflexos que ficam mais borrados conforme o material é mais áspero?"
    ],
    "whenToUse": [
      "Há hardware com suporte a ray tracing e orçamento de quadro para os raios",
      "Superfícies lisas ou semilisas ocupam área grande: pisos molhados, vidro, carros, metal",
      "Objetos dinâmicos ou fora da tela precisam aparecer no reflexo"
    ],
    "whenNotToUse": [
      "O alvo é mobile ou WebGL sem acesso a ray tracing por hardware",
      "Os materiais são quase todos muito rugosos e probes ou environment maps já bastam",
      "O único reflexo é um espelho plano em cena simples, onde reflexão planar sai mais barata"
    ],
    "advantages": [
      "Mostra geometria fora da tela e ocluída",
      "Profundidade e paralaxe corretas, sem proxies de caixa ou esfera",
      "Respeita normal e rugosidade de superfícies curvas"
    ],
    "limitations": [
      "Poucos raios por pixel geram ruído; o filtro pode borrar detalhe e deixar rastros em movimento",
      "Raios divergentes em superfícies rugosas perdem coerência e ficam mais caros",
      "Origem sem offset causa auto-interseção; offset grande demais solta o reflexo do contato",
      "Com um só ricochete, espelho dentro de espelho fica preto ou usa fallback"
    ],
    "applications": [
      "Pisos molhados e poças em jogos",
      "Pintura de carro e vitrines",
      "Visualização de arquitetura com vidro e mármore polido",
      "Reflexos híbridos, com screen space primeiro e raios onde ele falha"
    ],
    "aiBasicPrompt": "Adicione reflexos ray-traced ao renderizador. Entrada: G-buffer (posição, normal, rugosidade) e BVH da cena. Saída: textura de radiância refletida. Critério: um objeto fora da câmera aparece no piso espelhado.",
    "aiAdvancedPrompt": "Implemente um passe de reflexos ray-traced híbrido. Entradas: G-buffer, motion vectors, estrutura de aceleração, environment map. Parâmetros: escala de resolução (padrão 0.5 por eixo), rugosidade máxima para traçar (acima dela use probes), máximo de ricochetes (1), comprimento máximo do raio. Amostre a BRDF GGX com sequência de baixa discrepância, guarde pdf e distância do hit, reconstrua em resolução cheia, acumule no tempo e filtre. Saída: radiância HDR em espaço linear. Critérios: objeto fora da tela visível no reflexo, sem auto-interseção, e, com filtro e limite de valores extremos desligados, a imagem acumulada com câmera parada converge, nas superfícies traçadas, para uma referência path traced de um ricochete.",
    "aiCaveats": [
      "Confira se origem, normal e BVH estão no mesmo espaço (mundo); normal em view space gera reflexos que giram com a câmera",
      "Objeto fora do frustum removido por culling também precisa continuar na TLAS, senão não aparece no reflexo",
      "Animação com skinning exige atualizar a BLAS, senão o reflexo mostra a pose antiga",
      "Não divida pela pdf sem limitar valores extremos; surgem fireflies. O limite escurece um pouco o resultado, então desligue-o ao comparar com a referência"
    ],
    "technologies": [
      "DirectX Raytracing (DXR)",
      "Vulkan Ray Tracing"
    ],
    "libraries": [
      {
        "name": "AMD FidelityFX Hybrid Reflections",
        "ecosystem": "DirectX 12 / Vulkan",
        "url": "https://gpuopen.com/learn/hybrid-reflections/"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Raio de reflexão: r = d - 2(d·n)n, depois teste contra uma esfera\nconst dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\nconst add = (a, b, s = 1) => a.map((v, i) => v + s * b[i]);\nconst reflect = (d, n) => add(d, n, -2 * dot(d, n));\n\n// Distância até a esfera (dir unitária); Infinity se o raio errar\nfunction hitSphere(o, dir, center, radius) {\n  const oc = add(o, center, -1);\n  const b = dot(oc, dir);\n  const h = b * b - (dot(oc, oc) - radius * radius);\n  if (h < 0) return Infinity;\n  const t = -b - Math.sqrt(h);\n  return t > 0 ? t : Infinity;\n}\n\nconst s = Math.SQRT1_2;\nconst n = [0, 1, 0];               // piso\nconst view = [0, -s, -s];          // da câmera para o piso\nconst r = reflect(view, n);        // [0, s, -s]\nconst origin = add([0, 0, 0], n, 0.001); // afasta da superfície\n// a esfera está fora do alcance da câmera, acima e à frente do ponto\nconst t = hitSphere(origin, r, [0, 5, -5], 1);\n\nconsole.assert(Math.abs(r[1] - s) < 1e-9, \"direção refletida\");\nconsole.assert(Math.abs(t - (5 * Math.SQRT2 - 1)) < 0.01, \"distância do hit\");\nconsole.log(\"hit a\", t.toFixed(3), \"unidades\");",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "RT reflections",
      "ray traced reflections",
      "DXR",
      "GGX importance sampling",
      "hybrid reflections",
      "denoising",
      "BVH"
    ],
    "tags": [
      "ray-tracing",
      "reflexos",
      "renderização",
      "gpu",
      "pbr",
      "materiais"
    ],
    "references": [
      {
        "title": "Hybrid Rendering for Real-Time Ray Tracing (Ray Tracing Gems, cap. 25)",
        "url": "https://media.contentapi.ea.com/content/dam/ea/seed/presentations/2019-ray-tracing-gems-chapter-25-barre-brisebois-et-al.pdf",
        "kind": "article",
        "sourceName": "EA SEED",
        "verified": true
      },
      {
        "title": "AMD FidelityFX Hybrid Stochastic Reflections sample",
        "url": "https://gpuopen.com/learn/hybrid-reflections/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      }
    ]
  },
  {
    "slug": "ray-traced-shadows",
    "name": "Ray-Traced Shadows",
    "ptName": "Sombras por ray tracing",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Sombras calculadas com raios do ponto visível até a luz. Amostrar a área da luz gera penumbras que alargam conforme o bloqueador se afasta do receptor.",
    "technicalExplanation": "A sombra é um teste de visibilidade: do ponto sombreado, um raio segue até um ponto da luz; se qualquer geometria estiver no caminho, aquela amostra está bloqueada. Numa luz de área, a visibilidade é a fração de amostras desbloqueadas, V ≈ (1/N)·Σv, com v igual a 0 ou 1. Multiplicar V pela luz sem sombra é uma aproximação; o estimador sem viés pondera cada amostra pela BRDF, pelos cossenos e pela distância. A largura da penumbra, para luz e bloqueador paralelos ao chão, é L·h/(H−h): L é o tamanho da luz, H a altura dela e h a do bloqueador. O custo cresce com pixels × luzes × N, e o ruído, com amostras independentes, cai só com 1/√N.",
    "howItWorks": "1) Reconstrua a posição e a normal do ponto visível, pelo G-buffer ou pelo raio primário. 2) Sorteie um ponto na luz, com blue noise ou amostragem estratificada. 3) Afaste a origem pela normal para evitar auto-interseção e limite o raio à distância até a amostra. 4) Trace e pare no primeiro hit opaco. 5) Tire a média e filtre no espaço e no tempo. Exemplo em 2D: luz de largura 1 na altura 4 e bloqueador na altura 1 dão penumbra de 1·1/3 ≈ 0,33. Um ponto com 65% da luz visível, testado com 4 amostras, pode retornar 0,75.",
    "problemsSolved": [
      "Como fazer a sombra ficar nítida no contato e suave longe do objeto?",
      "Como obter sombras de uma janela ou painel de luz sem tratá-lo como um ponto?",
      "Como acabar com o serrilhado e o descolamento das sombras sem ajustar resolução de shadow map?"
    ],
    "whenToUse": [
      "Há GPU com ray tracing por hardware e a qualidade das sombras pesa na imagem.",
      "Luzes com tamanho visível, em que a penumbra precisa variar com a distância.",
      "Render offline ou imagem de referência para validar shadow maps."
    ],
    "whenNotToUse": [
      "O alvo inclui celulares ou navegadores sem acesso a ray tracing por hardware.",
      "Muitas luzes grandes com orçamento de menos de um raio por pixel e sem denoiser.",
      "Sombras duras e distantes em que cascaded shadow maps já bastam."
    ],
    "advantages": [
      "Penumbra derivada da geometria e do tamanho da luz.",
      "Não depende da resolução nem da projeção de um shadow map.",
      "O mesmo teste serve para luz pontual, direcional e de área."
    ],
    "limitations": [
      "Com poucas amostras o resultado é ruidoso, e o denoiser pode borrar contatos ou deixar rastro em objetos em movimento.",
      "Origem sem deslocamento causa acne; deslocamento grande, em unidades de cena, solta a sombra do objeto.",
      "Geometria com alpha test exige shader ou loop de candidatos e encarece o raio.",
      "Malhas animadas exigem atualizar a estrutura de aceleração, e geometria ausente dela não projeta sombra."
    ],
    "applications": [
      "Sombras de sol em jogos com DXR ou Vulkan.",
      "Luzes de área em visualização de arquitetura.",
      "Render de produto em path tracers.",
      "Geração de referência para calibrar sombras rasterizadas."
    ],
    "technologies": [
      "DirectX Raytracing",
      "Vulkan Ray Tracing",
      "Metal Ray Tracing"
    ],
    "libraries": [
      {
        "name": "NVIDIA Real-Time Denoisers (SIGMA)",
        "ecosystem": "C++ / D3D12 / Vulkan",
        "url": "https://github.com/NVIDIA-RTX/NRD"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "MSL"
    ],
    "codeExample": "// 2D: luz em x [-0.5, 0.5], y = 4. Bloqueador: x <= 0, y = 1.\nconst lightY = 4, blockerY = 1, width = 1;\n\nfunction blocked(px, lx) {\n  const t = blockerY / lightY; // fração do raio até o bloqueador\n  const x = px + (lx - px) * t;\n  return x <= 0;\n}\n\nfunction visibility(px, n) {\n  let open = 0;\n  for (let i = 0; i < n; i++) {\n    const lx = -width / 2 + width * (i + 0.5) / n; // estratificado\n    if (!blocked(px, lx)) open++;\n  }\n  return open / n;\n}\n\nconst penumbra = width * blockerY / (lightY - blockerY);\nconsole.assert(visibility(-penumbra / 2 - 0.01, 1000) === 0);\nconsole.assert(visibility(penumbra / 2 + 0.01, 1000) === 1);\nconsole.assert(Math.abs(visibility(0.05, 1000) - 0.65) < 0.002);\nconsole.assert(visibility(0.05, 4) === 0.75);\nconsole.log(penumbra.toFixed(3), visibility(0.05, 1000), visibility(0.05, 4));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente sombras por ray tracing para uma luz retangular. Entradas: posição e normal do G-buffer, cantos da luz e estrutura de aceleração. Saída: textura de visibilidade em [0,1], 1 raio por pixel. Aceite se a sombra for nítida no contato e alargar com a distância.",
    "aiAdvancedPrompt": "Escreva um passe de sombras com ray queries para uma luz de área. Entradas: depth, normal, TLAS, retângulo da luz, índice do frame. Parâmetros: N amostras por pixel, offset pela normal em unidades de cena, tMax igual à distância até a amostra menos uma folga. Use blue noise animado, termine no primeiro hit opaco e grave visibilidade e distância até o bloqueador para o denoiser. Verifique: com N alto, a largura da penumbra num plano de teste bate com L·h/(H−h); com luz de tamanho zero a sombra fica dura; nenhuma acne em superfícies planas iluminadas.",
    "aiKeywords": [
      "RT shadows",
      "shadow rays",
      "penumbra",
      "area light",
      "visibility",
      "any hit",
      "denoising",
      "soft shadows"
    ],
    "aiCaveats": [
      "Confira se origem, direção e TLAS estão no mesmo espaço de coordenadas.",
      "tMax além da amostra faz a geometria atrás da luz projetar sombra.",
      "Reutilizar a mesma sequência aleatória em todos os frames impede a acumulação temporal de convergir.",
      "Não aplique a visibilidade à luz ambiente ou indireta."
    ],
    "tags": [
      "sombras",
      "ray-tracing",
      "iluminação",
      "renderização",
      "gpu",
      "amostragem"
    ],
    "references": [
      {
        "title": "Ray Traced Shadows: Maintaining Real-Time Frame Rates",
        "url": "https://boksajak.github.io/files/RTG1_RayTracedShadows.pdf",
        "kind": "paper",
        "sourceName": "Ray Tracing Gems",
        "verified": true
      },
      {
        "title": "Raytraced Shadows in Call of Duty: Modern Warfare",
        "url": "https://www.activision.com/cdn/research/Raytraced_Shadows_in_Call_of_Duty_Modern_Warfare.pdf",
        "kind": "article",
        "sourceName": "Activision Research",
        "verified": true
      },
      {
        "title": "NVIDIA Real-Time Denoisers",
        "url": "https://github.com/NVIDIA-RTX/NRD",
        "kind": "repo",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "ray-traced-translucency",
    "name": "Ray-Traced Translucency",
    "ptName": "Translucidez por Ray Tracing",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Traça raios através de vidro, água e outros dielétricos, calculando refração, reflexão interna e a luz absorvida no caminho dentro do material.",
    "technicalExplanation": "Em cada interface, o raio se divide em uma parte refletida e outra transmitida. A lei de Snell, n1·sin θ1 = n2·sin θ2, dá a nova direção, e a equação de Fresnel dá a fração refletida F (cerca de 0,04 para vidro com n = 1,5 visto de frente). A transmitida vale 1 − F. Ao sair de um meio denso, se (n1/n2)·sin θ1 > 1 não há raio transmitido: é a reflexão interna total. Dentro do meio, Beer-Lambert atenua a luz por canal com T = exp(−σa·d), em que d é a distância percorrida entre as interfaces. Isso cobre materiais claros ou tingidos. Aspecto leitoso exige simular espalhamento no volume, e vidro fosco pede um BSDF de microfacetas com muitas amostras.",
    "howItWorks": "1. O raio atinge a superfície e o sinal de dot(direção, normal) diz se ele entra ou sai. 2. Escolhem-se n1 e n2 e calcula-se F. 3. Se há reflexão interna total, o raio só reflete. 4. Senão, o path tracer sorteia reflexão com probabilidade F ou refração com 1 − F. 5. No trecho interno, multiplica o peso do caminho por exp(−σa·d). Exemplo: com σa = 0,5 por cm e d = 2 cm, passa exp(−1) ≈ 0,37 da luz naquele canal. Em vidro com n = 1,5, o ângulo crítico é asin(1/1,5) ≈ 41,8°. 6. O processo repete até o raio sair da cena ou atingir o limite de bounces.",
    "problemsSolved": [
      "Como renderizar um copo de vidro que distorce o que está atrás dele?",
      "Como fazer um líquido ficar mais escuro e saturado onde é mais espesso?",
      "Como mostrar o que está fora da tela através de um objeto transparente?"
    ],
    "whenToUse": [
      "Vidro, gemas e líquidos em que a distorção e a espessura aparecem em destaque",
      "Cenas com várias camadas transparentes ou objetos fora da tela visíveis por refração",
      "Imagens de referência para validar aproximações em screen space"
    ],
    "whenNotToUse": [
      "Janelas finas e planas, em que mistura alfa ou transmissão sem desvio basta",
      "Orçamento de tempo real sem hardware de ray tracing ou sem margem para vários bounces",
      "Pele, cera e mármore, que dependem de subsurface scattering"
    ],
    "advantages": [
      "Usa a geometria real da cena, inclusive o que a câmera não vê",
      "Trata entrada, saída e reflexão interna total no mesmo laço",
      "A absorção responde à distância percorrida de verdade"
    ],
    "limitations": [
      "Cada interface pode gerar dois raios; sem sorteio ou limite, o custo cresce exponencialmente com a profundidade",
      "Limite de bounces baixo deixa regiões pretas onde há muita reflexão interna",
      "Malhas abertas ou com normais invertidas erram o par n1/n2 e a distância de absorção",
      "Raios de sombra em linha reta não desviam na interface; cáusticas pedem outra técnica"
    ],
    "applications": [
      "Visualização de produtos como garrafas, perfumes e lentes",
      "Joalheria, com múltiplas reflexões internas em gemas",
      "Água e vidro em jogos com ray tracing",
      "Render offline para cinema e arquitetura"
    ],
    "aiBasicPrompt": "Implemente em um path tracer a travessia de vidro: receba direção, normal e IOR; devolva a direção refletida ou refratada usando Fresnel e reflexão interna total. Teste: com IOR 1,5, raios internos acima de 41,8° devem apenas refletir.",
    "aiAdvancedPrompt": "Adicione dielétricos ao path tracer. Entradas: IOR, coeficiente de absorção RGB por unidade de cena, máximo de bounces. Determine entrada ou saída pelo sinal de dot(d, n). Sorteie reflexão com probabilidade F, senão refrate. Aplique exp(−σa·d) só nos trechos internos. Desloque a origem do novo raio para o lado correto da superfície. Saídas: radiância e contagem de caminhos cortados pelo limite. Verifique: IOR 1 e σa = 0 não alteram o fundo; um bloco de 2 unidades com σa = 0,5, visto de frente e sem Fresnel, transmite 0,37.",
    "aiCaveats": [
      "Normalize direção e normal e inverta a normal quando o raio sai do meio",
      "σa é por unidade de comprimento: converta se a cena usa metros e o material foi definido em centímetros",
      "O epsilon da origem deve ir para o lado transmitido na refração; no lado errado o raio reacerta a mesma face",
      "Volumes sobrepostos, como gelo em um copo com bebida, exigem controle de prioridade dos meios"
    ],
    "technologies": [
      "Ray tracing",
      "Path tracing"
    ],
    "libraries": [],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Incidência em 2D; ângulo medido a partir da normal\nfunction interfaceHit(theta, n1, n2) {\n  const sinT = (n1 / n2) * Math.sin(theta);\n  if (sinT > 1) return { tir: true, F: 1 };\n  const cosI = Math.cos(theta);\n  const cosT = Math.sqrt(1 - sinT * sinT);\n  const rs = (n1 * cosI - n2 * cosT) / (n1 * cosI + n2 * cosT);\n  const rp = (n1 * cosT - n2 * cosI) / (n1 * cosT + n2 * cosI);\n  return { tir: false, F: (rs * rs + rp * rp) / 2, thetaT: Math.asin(sinT) };\n}\nconst beer = (sigma, d) => sigma.map((s) => Math.exp(-s * d));\n\nconst entry = interfaceHit(0, 1, 1.5);\nconsole.assert(Math.abs(entry.F - 0.04) < 1e-9);\nconsole.assert(interfaceHit(45 * Math.PI / 180, 1.5, 1).tir);\nconst T = beer([0.5, 0.1, 0.05], 2); // por cm, 2 cm\nconsole.assert(Math.abs(T[0] - 0.3679) < 1e-4);\nconsole.log(entry.F.toFixed(3), T.map((t) => t.toFixed(2)));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "ray-traced refraction",
      "total internal reflection",
      "Snell's law",
      "Fresnel",
      "Beer-Lambert absorption",
      "dielectric BSDF"
    ],
    "tags": [
      "ray-tracing",
      "renderização",
      "óptica",
      "materiais",
      "luz"
    ],
    "references": [
      {
        "title": "Microfacet Models for Refraction through Rough Surfaces",
        "url": "https://www.cs.cornell.edu/~srm/publications/EGSR07-btdf.html",
        "kind": "paper",
        "sourceName": "Cornell / EGSR 2007",
        "verified": true
      },
      {
        "title": "Fresnel Surfaces (CSE168: Rendering Algorithms)",
        "url": "https://cseweb.ucsd.edu/classes/sp17/cse168-a/CSE168_03_Fresnel.pdf",
        "kind": "article",
        "sourceName": "UC San Diego",
        "verified": true
      },
      {
        "title": "Raytracing Reflection, Refraction, Fresnel, Total Internal Reflection, and Beer's Law",
        "url": "https://blog.demofox.org/2017/01/09/raytracing-reflection-refraction-fresnel-total-internal-reflection-and-beers-law/",
        "kind": "article",
        "sourceName": "The blog at the bottom of the sea",
        "verified": true
      }
    ]
  },
  {
    "slug": "ray-traced-caustics",
    "name": "Ray-Traced Caustics",
    "ptName": "Cáusticas com ray tracing",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Traça caminhos de luz que refletem ou refratam em superfícies especulares e acumula onde eles chegam, formando as manchas concentradas vistas sob vidro, água e metal.",
    "technicalExplanation": "Uma cáustica é um caminho luz → uma ou mais superfícies especulares → superfície difusa. Um path tracer que parte da câmera raramente acerta esse caminho com luz pequena, então o resultado é ruído. A solução usual é inverter o sentido: emitir fotons da luz, cada um com uma fração do fluxo, segui-los por reflexão e refração (lei de Snell, Fresnel) e guardar o impacto no primeiro receptor difuso. A irradiância vem da densidade: E ≈ ΣΦ / (π r²), com Φ o fluxo de cada foton e r o raio de coleta. O brilho surge porque a mesma potência cai numa área menor. Raio grande borra o padrão; raio pequeno com poucos fotons granula. Em tempo real, os fotons são desenhados na tela como manchas elípticas e filtrados no tempo.",
    "howItWorks": "1. Da luz, emitir fotons só na direção dos objetos especulares e dividir entre os fotons o fluxo que a luz envia nessas direções. 2. A cada impacto especular, refletir ou refratar e atenuar pelo material. 3. No primeiro impacto difuso após um especular, gravar posição, direção e fluxo. 4. Estimar a irradiância por coleta num raio r ou por splatting da pegada do foton. Exemplo: 50 fotons de 0,002 W num disco de r = 0,05 m somam 0,1 W em 0,00785 m², ou E ≈ 12,7 W/m². 5. Somar à iluminação direta e reduzir ruído com histórico temporal. 6. Emitir mais fotons onde a tela precisa de detalhe.",
    "problemsSolved": [
      "Como faço aparecer o desenho de luz que um copo de vidro projeta na mesa?",
      "Como mostro no fundo da piscina as linhas brilhantes que se mexem com as ondas?",
      "Por que meu path tracer mostra pontos brancos soltos embaixo de uma esfera de vidro em vez de uma mancha de luz?"
    ],
    "whenToUse": [
      "Vidro, água ou metal polido são protagonistas da cena e o padrão de luz ajuda a ler o material.",
      "A luz ou o objeto especular se move e uma textura pré-calculada ficaria errada.",
      "Há GPU com ray tracing e sobra de orçamento de quadro."
    ],
    "whenNotToUse": [
      "A cáustica é um detalhe de fundo: uma textura animada projetada custa muito menos.",
      "A cena é estática e um lightmap assado resolve.",
      "O alvo não tem ray tracing por hardware, como boa parte dos celulares."
    ],
    "advantages": [
      "O padrão segue a geometria, a luz e o índice de refração reais.",
      "Reaproveita a estrutura de aceleração já usada por outros efeitos com ray tracing.",
      "Alcança caminhos que o path tracing a partir da câmera amostra muito mal."
    ],
    "limitations": [
      "A estimativa por densidade tem viés: o raio de coleta troca borrão por granulação.",
      "Fotons espalhados por áreas grandes deixam buracos, e a reprojeção temporal gera rastros quando a água se move rápido.",
      "O custo cresce com o número de fotons, de rebotes e com o overdraw do splatting.",
      "Luzes grandes e superfícies rugosas diluem o padrão, que passa a custar caro para um efeito quase invisível."
    ],
    "applications": [
      "Fundo de piscinas e cenas submarinas em jogos",
      "Renderização de joias, copos e frascos",
      "Visualização de produto e arquitetura com vidro",
      "Estudo de refletores e lentes em projeto óptico visual"
    ],
    "technologies": [
      "DirectX Raytracing (DXR)",
      "Vulkan Ray Tracing",
      "NVIDIA OptiX"
    ],
    "libraries": [],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Fotons verticais entram em vidro por uma calota esférica (2D)\nconst R = 1, n = 1.5, eta = 1 / n, depth = 2.7;\nconst N = 100000, half = 0.5, bins = 100;\nconst floor = new Array(bins).fill(0);\nfunction hitFloor(x0) {\n  const nx = x0 / R, nz = Math.sqrt(1 - nx * nx); // normal\n  const cosI = nz; // raio incidente (0, -1)\n  const k = 1 - eta * eta * (1 - cosI * cosI);\n  const t = eta * cosI - Math.sqrt(k);\n  const dx = t * nx, dz = -eta + t * nz; // lei de Snell vetorial\n  const z0 = nz * R - R;\n  return x0 + dx * ((-depth - z0) / dz);\n}\nfor (let i = 0; i < N; i++) {\n  const x = hitFloor(-half + (2 * half * (i + 0.5)) / N);\n  const b = Math.floor(((x + half) / (2 * half)) * bins);\n  if (b >= 0 && b < bins) floor[b] += 1;\n}\nconst flat = N / bins; // fotons por célula sem refração\nconst peak = Math.max(...floor) / flat;\nconst total = floor.reduce((a, c) => a + c, 0);\nconsole.assert(total === N, \"nenhum foton se perde\");\nconsole.assert(peak > 5, \"a luz deve se concentrar no foco\");\nconsole.log(\"concentração máxima:\", peak.toFixed(1) + \"x\");",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente cáusticas por photon tracing para uma esfera de vidro (índice 1,5) sobre um plano. Entradas: posição e fluxo da luz, número de fotons. Saída: textura de irradiância no plano. Aceite se o ponto focal for mais brilhante que a luz direta sem a esfera.",
    "aiAdvancedPrompt": "Implemente um passe de cáusticas em GPU com photon tracing. Entradas: TLAS, luzes com fluxo em watts, materiais especulares com índice de refração e rugosidade. Parâmetros: fotons por quadro, máximo de rebotes, raio ou pegada do foton, peso do histórico temporal. Emita só em direção aos objetos especulares, aplique Snell e Fresnel, trate reflexão total interna, grave apenas caminhos com ao menos um evento especular e faça splatting com blend aditivo, compensando a área da pegada. Verifique: a energia total no receptor não excede o fluxo emitido, e dobrar os fotons mantém o brilho médio e reduz a variância.",
    "aiKeywords": [
      "photon tracing",
      "photon mapping",
      "caustics",
      "refração",
      "photon differentials",
      "splatting",
      "DXR",
      "transporte de luz especular"
    ],
    "aiCaveats": [
      "Cada foton carrega o fluxo do feixe amostrado dividido pelo número de fotons emitidos. Sem isso o brilho muda com a contagem de fotons.",
      "Somar a cáustica sobre raios de sombra que atravessam o vidro como transparente conta a mesma luz duas vezes.",
      "Origem de raio sem offset causa autointerseção na superfície refratora; o índice deve inverter na saída do vidro.",
      "O raio de coleta está em unidades do mundo: um valor bom em metros falha numa cena em centímetros."
    ],
    "tags": [
      "iluminação",
      "ray-tracing",
      "óptica",
      "renderização",
      "gpu",
      "água"
    ],
    "references": [
      {
        "title": "Real-Time Ray Traced Caustics (Ray Tracing Gems II, cap. 30, preprint)",
        "url": "https://developer.download.nvidia.com/ray-tracing-gems/rtg2-chapter30-preprint.pdf",
        "kind": "paper",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Global Illumination using Photon Maps (Henrik Wann Jensen, 1996)",
        "url": "https://graphics.stanford.edu/~henrik/papers/ewr7/egwr96.pdf",
        "kind": "paper",
        "sourceName": "Stanford Graphics",
        "verified": true
      },
      {
        "title": "Generating Ray-Traced Caustic Effects in Unreal Engine 4, Part 1",
        "url": "https://developer.nvidia.com/blog/generating-ray-traced-caustic-effects-in-unreal-engine-4-part-1/",
        "kind": "article",
        "sourceName": "NVIDIA Technical Blog",
        "verified": true
      }
    ]
  },
  {
    "slug": "importance-sampling",
    "name": "Importance Sampling",
    "ptName": "Amostragem por importância",
    "categorySlug": "matematica-transversal",
    "conceptType": "metodo_matematico",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Sorteia mais amostras onde o integrando contribui mais e divide cada uma pela sua PDF, o que reduz o ruído do Monte Carlo sem mudar o valor esperado.",
    "technicalExplanation": "Monte Carlo estima a integral de f como a média de f(x)/p(x), com x sorteado da densidade p. A média é correta para qualquer p que seja positiva onde f não é zero. O que muda com p é a variância. Quanto mais p se parece com f, menos f(x)/p(x) oscila, e com f ≥ 0 e p proporcional a f a variância é zero. Isso exigiria já saber a integral, então se usa uma aproximação: o lóbulo da BRDF, o cosseno ou a direção das luzes. O erro continua caindo com 1/√N; o ganho está na constante. Uma p ruim, pequena onde f é grande, aumenta a variância e gera pontos muito brilhantes (fireflies).",
    "howItWorks": "1. Escolha uma p parecida com f e fácil de sortear. 2. Gere u uniforme e inverta a CDF para obter x. 3. Some f(x)/p(x) e divida por N. Exemplo: integrar x² em [0,1], que vale 1/3. Com amostras uniformes a variância é 4/45 ≈ 0,089. Com p = 2x, x = √u e cada amostra vale x/2; a variância cai para 1/72 ≈ 0,014, 6,4 vezes menor. No path tracing, luzes e BRDF são duas estratégias. Multiple importance sampling (MIS) pondera cada uma, por exemplo pela heurística de potência: w_a = p_a² / (p_a² + p_b²).",
    "problemsSolved": [
      "Como reduzir o ruído do path tracing sem lançar muito mais raios?",
      "Por que uma luz pequena e forte deixa a imagem cheia de pontos brilhantes?",
      "Como escolher a direção do próximo raio numa superfície brilhante?"
    ],
    "whenToUse": [
      "Integrandos concentrados em poucas regiões, como reflexos de baixa rugosidade ou luzes pequenas",
      "Iluminação por mapa de ambiente HDR com sol ou janelas muito brilhantes",
      "Pré-filtragem de mapas de ambiente para image-based lighting"
    ],
    "whenNotToUse": [
      "Quando a integral tem solução analítica barata, como uma luz pontual em uma superfície",
      "Quando o integrando é quase constante no domínio e a amostragem uniforme já basta",
      "Quando não há como calcular a PDF das amostras geradas"
    ],
    "advantages": [
      "Menos variância com o mesmo número de amostras",
      "Mantém o estimador não enviesado se p cobre todo o suporte de f",
      "MIS combina estratégias sem precisar saber qual é a melhor em cada ponto"
    ],
    "limitations": [
      "PDF em ângulo sólido e PDF em área precisam ser convertidas antes de comparar: p_ω = p_A · r² / |cos θ|",
      "Amostra com p quase zero e f alto produz fireflies; com p igual a zero onde f não é zero, o resultado fica enviesado",
      "Uma p que segue só a BRDF ou só a luz ignora o outro fator e a visibilidade",
      "Montar tabelas de CDF para mapas de ambiente custa memória e precisa ser refeito quando o mapa muda"
    ],
    "applications": [
      "Path tracing offline e em tempo real",
      "Amostragem de BRDF GGX",
      "Amostragem de mapas de ambiente HDR",
      "Iluminação direta com muitas luzes",
      "Pré-cálculo de image-based lighting"
    ],
    "aiBasicPrompt": "Implemente importance sampling ponderado por cosseno no hemisfério. Entradas: normal e dois números uniformes em [0,1). Saídas: direção e PDF = cos θ / π. Verifique que a média de cos θ das amostras fica perto de 2/3.",
    "aiAdvancedPrompt": "Adicione iluminação direta com MIS a um path tracer. Entradas: ponto, normal, BRDF e lista de luzes de área. Em cada vértice, gere uma amostra pela luz e outra pela BRDF, converta as duas PDFs para ângulo sólido e combine com a heurística de potência (β = 2). Não conte a emissão duas vezes e trate BRDF especular perfeita fora do MIS. Critério: com muitas amostras, a média da imagem deve coincidir com a da versão sem MIS, e o MSE com poucas amostras deve ser menor nas cenas de teste.",
    "aiCaveats": [
      "Confira se a PDF usada é a da mesma distribuição que gerou a direção, na mesma medida",
      "Proteja divisões por PDF próxima de zero; fazer clamp do resultado reduz fireflies, mas introduz viés",
      "Verifique se as direções e a normal estão no mesmo espaço, local ou mundo"
    ],
    "technologies": [
      "Path tracing",
      "Monte Carlo"
    ],
    "libraries": [
      {
        "name": "pbrt-v4",
        "ecosystem": "C++",
        "url": "https://github.com/mmp/pbrt-v4"
      }
    ],
    "languages": [
      "C++",
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// Integra f(x) = x*x em [0, 1]. Valor exato: 1/3.\nconst f = (x) => x * x;\nconst uniform = { sample: (u) => u, pdf: () => 1 };\n// pdf 2x: a CDF é x*x, então x = raiz(u).\nconst linear = { sample: (u) => Math.sqrt(u), pdf: (x) => 2 * x };\n\nfunction estimate(strategy, n) {\n  let sum = 0;\n  let sumSq = 0;\n  for (let i = 0; i < n; i++) {\n    const u = (i + 0.5) / n; // u regular, nunca 0 nem 1\n    const x = strategy.sample(u);\n    const w = f(x) / strategy.pdf(x);\n    sum += w;\n    sumSq += w * w;\n  }\n  const mean = sum / n;\n  return { mean, variance: sumSq / n - mean * mean };\n}\n\nconst a = estimate(uniform, 10000);\nconst b = estimate(linear, 10000);\nconsole.assert(Math.abs(a.mean - 1 / 3) < 1e-4);\nconsole.assert(Math.abs(b.mean - 1 / 3) < 1e-4);\nconsole.assert(Math.abs(a.variance / b.variance - 6.4) < 0.05);\nconsole.log(a.variance.toFixed(4), b.variance.toFixed(4));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "importance sampling",
      "PDF",
      "multiple importance sampling",
      "variance reduction",
      "Monte Carlo",
      "inverse CDF",
      "power heuristic",
      "BRDF sampling"
    ],
    "tags": [
      "matemática",
      "amostragem",
      "ray-tracing",
      "renderização",
      "iluminação"
    ],
    "references": [
      {
        "title": "Physically Based Rendering, 4ed: Improving Efficiency",
        "url": "https://pbr-book.org/4ed/Monte_Carlo_Integration/Improving_Efficiency",
        "kind": "docs",
        "sourceName": "pbr-book.org",
        "verified": true
      },
      {
        "title": "Optimally Combining Sampling Techniques for Monte Carlo Rendering (Veach, Guibas, 1995)",
        "url": "https://graphics.stanford.edu/papers/combine/",
        "kind": "paper",
        "sourceName": "Stanford Graphics",
        "verified": true
      }
    ]
  },
  {
    "slug": "blue-noise-sampling",
    "name": "Blue Noise Sampling",
    "ptName": "Amostragem com ruído azul",
    "categorySlug": "matematica-transversal",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Escolhe os números aleatórios de pixels vizinhos para que o erro vire ruído de alta frequência, menos visível e mais fácil de filtrar com poucas amostras.",
    "technicalExplanation": "Blue noise é um sinal com pouca energia nas baixas frequências. Em renderização com 1 amostra por pixel, o sorteio independente (white noise) espalha o erro em todas as frequências e forma manchas. Uma textura blue noise repetida na tela dá valores bem diferentes a pixels vizinhos, e um filtro passa-baixa, como o borrão do denoiser ou o do olho, remove boa parte do erro. O erro de cada pixel não diminui: muda a distribuição dele na imagem. Uma máscara void-and-cluster também mantém a propriedade sob limiar: os pixels com valor < t formam um padrão de pontos bem espaçados para qualquer t. O ganho é maior com poucas amostras e poucas dimensões. Com muitas amostras, sequências de baixa discrepância costumam ser a melhor escolha.",
    "howItWorks": "1) Gere offline uma máscara, por exemplo 64x64, com void-and-cluster: cada pixel ligado espalha energia gaussiana exp(-d²/(2σ²)) com bordas que dão a volta, σ ≈ 1.5. 2) Mova pontos do maior aglomerado para o maior vazio até estabilizar. 3) Numere os pixels pela ordem de remoção e inserção e divida pelo total. 4) No shader, leia a máscara em (x mod 64, y mod 64) e use o valor como número aleatório. Com limiar 0.25, 1024 dos 4096 texels ficam ligados, sem grumos. 5) Para animar, use máscaras espaço-temporais (STBN), que também são blue noise no tempo de cada pixel.",
    "problemsSolved": [
      "Como fazer a imagem com 1 amostra por pixel parecer menos manchada?",
      "Como esconder o banding de um gradiente ou de um raymarching com poucos passos?",
      "Como sortear raios de modo que o denoiser limpe melhor o resultado?"
    ],
    "whenToUse": [
      "Efeitos estocásticos com 1 a poucas amostras por pixel, como sombras suaves e oclusão ambiente",
      "Dithering antes de quantizar cor ou alpha",
      "Jitter do início do raio em volumes e reflexos em screen space"
    ],
    "whenNotToUse": [
      "Renderização de referência com centenas de amostras, onde a convergência pesa mais que o padrão do erro",
      "Integrais de muitas dimensões, como caminhos longos em path tracing",
      "Imagem final ampliada ou comprimida com perdas, o que desfaz o padrão pixel a pixel"
    ],
    "advantages": [
      "Custa uma leitura de textura por valor",
      "O erro fica menos visível com o mesmo número de raios",
      "Melhora a entrada de filtros espaciais e do TAA"
    ],
    "limitations": [
      "A máscara se repete: ladrilhos pequenos mostram padrão periódico",
      "Somar a razão áurea ou deslocar a textura a cada quadro preserva só uma das duas qualidades, a espacial ou a temporal",
      "Pixels em movimento sob TAA perdem o benefício temporal",
      "Gerar a máscara é caro: a versão ingênua cresce com o quadrado do número de texels"
    ],
    "applications": [
      "Sombras ray traced com 1 raio por pixel",
      "Oclusão ambiente e reflexos estocásticos em tempo real",
      "Raymarching de neblina e nuvens",
      "Transparência por dithering e transição de LOD"
    ],
    "aiBasicPrompt": "Troque o sorteio por pixel do meu shader por uma textura blue noise repetida na tela. Entrada: shader atual e textura 64x64 em um canal. Saída: código com leitura sem filtro nem conversão sRGB. Critério: com 1 amostra, o erro após blur 4x4 deve ser menor que com white noise.",
    "aiAdvancedPrompt": "Implemente amostragem com blue noise no meu efeito estocástico. Entradas: shader, resolução, amostras por pixel, dimensões sorteadas e se há TAA. Gere ou carregue máscaras espaço-temporais (STBN) e indexe por (x mod L, y mod L, quadro mod T). Use texelFetch ou filtro nearest, dado linear. Para várias dimensões, use texturas vetoriais ou deslocamentos espaciais distintos e documente a correlação. Saídas: código, alternância entre white e blue noise e captura do erro contra uma referência acumulada. Critério: mesma média da referência após muitos quadros e menor MSE depois de um blur.",
    "aiCaveats": [
      "Filtro bilinear, mipmaps, compressão de textura ou sRGB alteram os valores e destroem o espectro",
      "Coordenadas em UV normalizado fazem a máscara esticar; indexe em pixels inteiros",
      "Reusar o mesmo valor em duas dimensões coloca as amostras numa diagonal",
      "Meia resolução com upscale amplia o ruído e o desloca para frequências baixas"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "SpatiotemporalBlueNoiseSDK",
        "ecosystem": "C++",
        "url": "https://github.com/NVIDIAGameWorks/SpatiotemporalBlueNoiseSDK"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "// Void-and-cluster (Ulichney 1993) num ladrilho toroidal 16x16, sigma 1.5\nconst N = 16, M = N * N, on = new Array(M).fill(false), rank = new Array(M);\nconst energy = new Float64Array(M);\nlet seed = 7;\nconst random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;\nconst d2 = (a, b) => Math.min(Math.abs(a - b), N - Math.abs(a - b)) ** 2;\nfunction toggle(p) {\n  on[p] = !on[p];\n  for (let i = 0; i < M; i++)\n    energy[i] += (on[p] ? 1 : -1) * Math.exp(-(d2(i % N, p % N) + d2(i / N | 0, p / N | 0)) / 4.5);\n}\n// state=true: maior aglomerado; state=false: maior vazio\nconst pick = (state) => energy.reduce((best, e, i) =>\n  on[i] === state && (best < 0 || (state ? e > energy[best] : e < energy[best])) ? i : best, -1);\nlet ones = 0;\nwhile (ones < 26) { const p = random() * M | 0; if (!on[p]) { toggle(p); ones++; } }\nfor (let c = pick(true), v; toggle(c), (v = pick(false)) !== c; c = pick(true)) toggle(v);\ntoggle(pick(false)); // devolve o último ponto retirado\nconst initial = on.slice();\nfor (let r = ones - 1; r >= 0; r--) { const p = pick(true); rank[p] = r; toggle(p); }\ninitial.forEach((v, i) => v && toggle(i));\nfor (let r = ones; r < M; r++) { const p = pick(false); rank[p] = r; toggle(p); }\nconst blue = rank.map((r) => (r + 0.5) / M), white = blue.map(random);\n// Erro de um limiar de 25% visto por um filtro passa-baixa 4x4\nconst error = (mask) => mask.reduce((sum, _, p) => {\n  let hits = 0;\n  for (let k = 0; k < 16; k++)\n    hits += mask[(((p / N | 0) + (k / 4 | 0)) % N) * N + (p + k % 4) % N] < 0.25;\n  return sum + (hits / 16 - 0.25) ** 2 / M;\n}, 0);\nconsole.assert(blue.filter((v) => v < 0.25).length === 64 && error(blue) < error(white) / 2);\nconsole.log({ blue: error(blue), white: error(white) });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "blue noise",
      "void-and-cluster",
      "spatiotemporal blue noise",
      "STBN",
      "dithering",
      "1 spp",
      "sampling"
    ],
    "tags": [
      "amostragem",
      "ruído",
      "renderização",
      "ray-tracing",
      "shaders"
    ],
    "references": [
      {
        "title": "Scalar Spatiotemporal Blue Noise Masks",
        "url": "https://arxiv.org/pdf/2112.09629",
        "kind": "paper",
        "sourceName": "arXiv (Wolfe et al.)",
        "verified": true
      },
      {
        "title": "Rendering in Real Time with Spatiotemporal Blue Noise Textures, Part 1",
        "url": "https://developer.nvidia.com/blog/?p=42450",
        "kind": "article",
        "sourceName": "NVIDIA Developer Blog",
        "verified": true
      },
      {
        "title": "Spatiotemporal Blue Noise Masks",
        "url": "https://research.nvidia.com/publication/2022-07_spatiotemporal-blue-noise-masks",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      }
    ]
  },
  {
    "slug": "denoising",
    "name": "Denoising",
    "ptName": "Remoção de ruído em renderização",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Filtragem que reconstrói uma imagem limpa a partir de um render Monte Carlo com poucas amostras por pixel, usando dados da cena para preservar bordas.",
    "technicalExplanation": "O erro de um estimador Monte Carlo cai com 1/√N: reduzir o ruído à metade exige 4 vezes mais amostras. O denoiser troca essa variância por um pouco de viés ao combinar pixels que provavelmente veem a mesma iluminação. Um filtro edge-aware calcula a saída como soma(h·w·c) / soma(h·w), em que h é o kernel espacial, c é a cor do vizinho e w cai quando cor, normal ou posição diferem do pixel central. Normal e posição vêm do G-buffer e têm muito menos ruído que a cor. Há duas famílias comuns: filtros analíticos, como a à-trous wavelet e o SVGF, que soma acumulação temporal e estimativa de variância, e redes neurais, como o Open Image Denoise, que recebe a cor e, opcionalmente, albedo e normal.",
    "howItWorks": "1. Renderize a cor ruidosa e grave normal, posição e albedo por pixel. 2. Divida a cor pelo albedo para filtrar a iluminação sem borrar a textura. 3. Aplique um kernel 5x5 com pesos 1/16, 1/4, 3/8, 1/4, 1/16 em cada eixo, multiplicados pelos pesos de borda. 4. Repita dobrando o espaçamento (1, 2, 4, 8, 16): 5 passadas de 25 leituras cobrem 125 pixels de largura. 5. Multiplique pelo albedo. Exemplo em 1D: valores 0,2, 0,8, 0,5, 5 e 5, com os dois últimos em outra superfície (peso 0). O centro vale (0,2 + 4·0,8 + 6·0,5) / 11 ≈ 0,58.",
    "problemsSolved": [
      "Como tirar o granulado de um render com path tracing sem esperar milhares de amostras?",
      "Como suavizar o ruído sem borrar contornos e texturas?"
    ],
    "whenToUse": [
      "Path tracing ou efeitos ray traced em tempo real com cerca de 1 amostra por pixel",
      "Renders offline e prévias em que o tempo por quadro é limitado",
      "Bakes de lightmap com poucas amostras"
    ],
    "whenNotToUse": [
      "Imagem de referência para validar um renderizador, que precisa convergir sem viés de filtro",
      "Cenas que já convergem dentro do orçamento de tempo",
      "Ruído que vem de erro numérico ou de bug, que o filtro só esconde"
    ],
    "advantages": [
      "Reduz muito o número de amostras necessário para uma imagem utilizável",
      "Custo depende da resolução e pouco da complexidade da cena",
      "Funciona como etapa separada depois do renderizador"
    ],
    "limitations": [
      "Introduz viés: sombras de contato, cáusticas e detalhes finos podem sumir",
      "Reflexos e transparências enganam os guias, porque normal e profundidade são da primeira superfície",
      "Acumulação temporal com reprojeção errada deixa fantasmas e atraso na luz",
      "Poucas amostras com fireflies viram manchas grandes depois do filtro"
    ],
    "applications": [
      "Path tracing em jogos",
      "Renderização de cinema e animação",
      "Visualização de arquitetura e produto",
      "Baking de lightmaps"
    ],
    "technologies": [
      "Compute shader",
      "G-buffer",
      "Redes neurais"
    ],
    "libraries": [
      {
        "name": "Intel Open Image Denoise",
        "ecosystem": "C++",
        "url": "https://github.com/RenderKit/oidn"
      }
    ],
    "languages": [
      "C++",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Uma passada a-trous em 1D com parada de borda pela profundidade\nconst h = [1 / 16, 1 / 4, 3 / 8, 1 / 4, 1 / 16];\n\nfunction atrous(color, depth, step, sigma) {\n  return color.map((_, p) => {\n    let sum = 0;\n    let norm = 0;\n    for (let k = -2; k <= 2; k++) {\n      const q = p + k * step;\n      if (q < 0 || q >= color.length) continue;\n      const dz = depth[p] - depth[q];\n      const w = h[k + 2] * Math.exp(-(dz * dz) / (sigma * sigma));\n      sum += w * color[q];\n      norm += w;\n    }\n    return sum / norm;\n  });\n}\n\nconst color = [0.2, 0.8, 0.5, 5, 5];\nconst depth = [1, 1, 1, 9, 9];\nconst out = atrous(color, depth, 1, 0.5);\nconsole.assert(Math.abs(out[2] - 6.4 / 11) < 1e-9, \"a borda vazou\");\nconsole.log(out.map((v) => v.toFixed(3)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um denoiser à-trous em compute shader. Entradas: cor HDR ruidosa, normal e profundidade. Saída: cor filtrada em 5 passadas. Verifique que o ruído cai em área plana e que as bordas geométricas continuam nítidas.",
    "aiAdvancedPrompt": "Implemente um denoiser edge-aware com à-trous wavelet. Entradas: radiância HDR linear, albedo, normal em espaço de mundo e posição em mundo. Divida a radiância por max(albedo, 0.001), rode 5 passadas 5x5 com passo 2^i e kernel 1/16, 1/4, 3/8, 1/4, 1/16, pesos exponenciais separados para cor, normal e posição, com sigmas expostos como parâmetros, e multiplique pelo albedo no fim. Use texturas ping-pong. Critério: RMSE contra uma referência convergida menor que o da entrada ruidosa, sem halo visível nas bordas.",
    "aiKeywords": [
      "denoising",
      "edge-aware filter",
      "a-trous wavelet",
      "Monte Carlo noise",
      "G-buffer",
      "albedo demodulation",
      "SVGF"
    ],
    "aiCaveats": [
      "Filtre em HDR linear, antes do tone mapping",
      "O sigma de posição depende da escala da cena: um valor em metros falha em uma cena em centímetros",
      "Não leia e escreva a mesma textura entre passadas, use ping-pong",
      "NaN ou infinito em um pixel se espalha pela vizinhança a cada passada"
    ],
    "tags": [
      "ray-tracing",
      "renderização",
      "pós-processamento",
      "gpu",
      "amostragem"
    ],
    "references": [
      {
        "title": "Edge-Avoiding À-Trous Wavelet Transform for fast Global Illumination Filtering",
        "url": "https://www.uni-ulm.de/fileadmin/website_uni_ulm/iui.inst.100/institut/Papers/atrousGIfilter.pdf",
        "kind": "paper",
        "sourceName": "Universität Ulm",
        "verified": true
      },
      {
        "title": "Spatiotemporal Variance-Guided Filtering: Real-Time Reconstruction for Path-Traced Global Illumination",
        "url": "https://research.nvidia.com/publication/2017-07_spatiotemporal-variance-guided-filtering-real-time-reconstruction-path-traced",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "Intel Open Image Denoise Documentation",
        "url": "https://www.openimagedenoise.org/documentation.html",
        "kind": "docs",
        "sourceName": "Intel Open Image Denoise",
        "verified": true
      }
    ]
  },
  {
    "slug": "svgf",
    "name": "Spatiotemporal Variance-Guided Filtering",
    "ptName": "Filtragem espaço-temporal guiada por variância",
    "acronym": "SVGF",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "algoritmo",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Denoiser para path tracing com cerca de 1 amostra por pixel: acumula quadros reprojetados e filtra mais onde a variância indica mais ruído.",
    "technicalExplanation": "O SVGF separa o albedo da iluminação e trata o ruído só na luz. Cada pixel guarda cor e os momentos da luminância (m1, m2), misturados com o histórico: c = alfa*atual + (1-alfa)*anterior, com alfa = 0.2 no artigo. A variância var = m2 - m1² mede o quanto o pixel ainda oscila. Ela controla um filtro à-trous 5x5 de cinco níveis, com passos que dobram. O peso de cada vizinho é wz*wn*wl: profundidade, normal e luminância. Em wl = exp(-|lp - lq| / (4*sqrt(var) + eps)), var alta aceita vizinhos diferentes e var baixa preserva o detalhe. O custo depende da resolução, pouco da cena: o artigo mede cerca de 10 ms em 1920x1080 numa Titan X Pascal.",
    "howItWorks": "1. Divida a cor pelo albedo do G-buffer. 2. Reprojete cada pixel com vetores de movimento e rejeite o histórico se profundidade, normal ou ID de malha não baterem. 3. Misture cor e momentos. Ex.: m1 = 0.5, m2 = 0.29 e luminância nova 1.0 dão m1 = 0.6, m2 = 0.432 e var = 0.072. 4. Com menos de 4 quadros de histórico, estime a variância numa janela 7x7. 5. Rode cinco passes à-trous, filtrando cor e variância; a variância passa por um Gaussiano 3x3 antes de entrar em wl. 6. A saída do primeiro passe vira o histórico de cor. 7. Multiplique pelo albedo.",
    "problemsSolved": [
      "Como deixar limpa uma imagem de path tracing com só 1 amostra por pixel em tempo real?",
      "Como tirar o ruído sem borrar as bordas dos objetos e as sombras nítidas?",
      "Como fazer a imagem parar de cintilar de um quadro para o outro?"
    ],
    "whenToUse": [
      "Iluminação global, sombras suaves ou oclusão calculadas com poucos raios por pixel",
      "Renderizador com G-buffer sem ruído, com profundidade, normais, IDs de malha e vetores de movimento",
      "Quando você precisa de um denoiser aberto, que possa ler e ajustar, sem rede neural"
    ],
    "whenNotToUse": [
      "Profundidade de campo, motion blur ou transparência estocásticos nos raios primários",
      "Render offline, que pode pagar milhares de amostras por pixel",
      "Quando um denoiser pronto do fornecedor, como o NRD, já cobre o seu sinal e a sua plataforma"
    ],
    "advantages": [
      "Ajusta a força do filtro por pixel a partir da variância medida",
      "Acumulação temporal aumenta o número efetivo de amostras sem traçar mais raios",
      "Usa apenas buffers que um renderizador híbrido costuma ter"
    ],
    "limitations": [
      "Sombras em movimento podem se descolar do objeto, porque o histórico não percebe que a iluminação mudou",
      "Reflexos especulares ruidosos saem borrados, e a variância só de luminância pode borrar a cor",
      "Em regiões muito escuras, com quase nenhuma amostra útil, a variância fica pouco confiável e o ruído pisca",
      "Geometria menor que um pixel no G-buffer faz os pesos rejeitarem os vizinhos, e o ruído permanece"
    ],
    "applications": [
      "Iluminação global por path tracing em jogos",
      "Sombras suaves de luzes de área com ray tracing",
      "Reflexos difusos com poucos raios",
      "Visualização interativa em ferramentas de arquitetura e produto"
    ],
    "technologies": [
      "Ray tracing em GPU",
      "Compute shaders",
      "G-buffer",
      "Vetores de movimento"
    ],
    "libraries": [
      {
        "name": "Falcor",
        "ecosystem": "C++ / GPU",
        "url": "https://github.com/NVIDIAGameWorks/Falcor"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Núcleo do SVGF em um pixel: acumula momentos e calcula o peso de luminância.\nconst alpha = 0.2;\nconst sigmaL = 4;\n\nfunction accumulate(hist, lum) {\n  const mix = (cur, old) => alpha * cur + (1 - alpha) * old;\n  return { m1: mix(lum, hist.m1), m2: mix(lum * lum, hist.m2) };\n}\n\nconst variance = ({ m1, m2 }) => Math.max(0, m2 - m1 * m1);\n\nfunction luminanceWeight(lp, lq, varP) {\n  return Math.exp(-Math.abs(lp - lq) / (sigmaL * Math.sqrt(varP) + 1e-6));\n}\n\nconst moments = accumulate({ m1: 0.5, m2: 0.29 }, 1.0);\nconst noisy = variance(moments);\nconsole.assert(Math.abs(moments.m1 - 0.6) < 1e-9, \"média errada\");\nconsole.assert(Math.abs(noisy - 0.072) < 1e-9, \"variância errada\");\n\nconst wNoisy = luminanceWeight(0.6, 0.8, noisy);\nconst wClean = luminanceWeight(0.6, 0.8, 0.0001);\nconsole.assert(wNoisy > 0.8 && wClean < 0.01, \"peso não segue a variância\");\nconsole.log(noisy.toFixed(3), wNoisy.toFixed(3), wClean.toFixed(4));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um denoiser SVGF em compute shaders. Entradas: cor com 1 amostra por pixel, albedo, profundidade, normais, IDs de malha e vetores de movimento. Saída: cor filtrada. Critério: com a câmera parada, o erro contra uma referência acumulada deve ser menor que o da entrada.",
    "aiAdvancedPrompt": "Implemente SVGF com passes separados. Entradas: iluminação direta e indireta a 1 spp, albedo, profundidade e seu gradiente, normais em espaço de mundo, IDs de malha, vetores de movimento e histórico. Demodule o albedo. Reprojete com teste de consistência por tap. Acumule cor e momentos com alfa = 0.2. Use variância espacial 7x7 quando o histórico tiver menos de 4 quadros. Rode 5 passes à-trous 5x5 com sigma_z = 1, sigma_n = 128, sigma_l = 4. Realimente a saída do primeiro passe. Saída: cor remodulada e mapa de variância. Critério: medir RMSE contra referência, parada e em movimento, e tempo de GPU por passe.",
    "aiKeywords": [
      "SVGF",
      "temporal denoiser",
      "à-trous wavelet",
      "variance estimation",
      "edge-stopping function",
      "temporal accumulation",
      "path tracing 1 spp",
      "albedo demodulation"
    ],
    "aiCaveats": [
      "Profundidade, gradiente e normais precisam estar no mesmo espaço dos dois quadros que você compara; unidade ou espaço errado faz o histórico ser rejeitado em toda a tela",
      "Sem limitar var = m2 - m1² a zero, o erro de ponto flutuante gera raiz de número negativo e NaN, que o histórico espalha",
      "Histórico e momentos precisam de buffers em ponto flutuante alternados a cada quadro e recriados no redimensionamento",
      "Vetores de movimento só de câmera deixam rastros em objetos animados"
    ],
    "tags": [
      "renderização",
      "ray-tracing",
      "iluminação",
      "gpu",
      "pós-processamento"
    ],
    "references": [
      {
        "title": "Spatiotemporal Variance-Guided Filtering: Real-Time Reconstruction for Path-Traced Global Illumination",
        "url": "https://research.nvidia.com/publication/2017-07_spatiotemporal-variance-guided-filtering-real-time-reconstruction-path-traced",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "Spatiotemporal Variance-Guided Filtering: Real-Time Reconstruction for Path-Traced Global Illumination (preprint, PDF)",
        "url": "https://cg.ivd.kit.edu/publications/2017/svgf/svgf_preprint.pdf",
        "kind": "paper",
        "sourceName": "Karlsruhe Institute of Technology",
        "verified": true
      },
      {
        "title": "Edge-Avoiding À-Trous Wavelet Transform for fast Global Illumination Filtering",
        "url": "https://www.uni-ulm.de/fileadmin/website_uni_ulm/iui.inst.100/institut/Papers/atrousGIfilter.pdf",
        "kind": "paper",
        "sourceName": "Ulm University",
        "verified": true
      }
    ]
  },
  {
    "slug": "nrd-denoising",
    "name": "NRD Denoising",
    "ptName": "Remoção de ruído com NVIDIA Real-Time Denoisers",
    "acronym": "NRD",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnologia",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Biblioteca da NVIDIA que remove ruído de ray tracing em tempo real com filtros espaço-temporais: ReBLUR e ReLAX para difuso e especular, SIGMA para sombras.",
    "technicalExplanation": "Com cerca de 1 caminho por pixel, cada pixel é uma estimativa ruidosa. A NRD reduz a variância reaproveitando amostras de quadros anteriores (via motion vectors) e de vizinhos que o G-buffer indica serem da mesma superfície (profundidade, normal, roughness). O ReBLUR usa blur recorrente, o ReLAX é um filtro à-trous e o SIGMA trata só sombras, uma luz por vez. A distância do raio até o hit (hitT) orienta o tratamento do sinal. A cor do material fica fora do filtro: divide-se a radiância pelo albedo antes (no especular, por um BRDF pré-integrado) e multiplica-se depois. A biblioteca é independente de API e só descreve dispatches de compute que a aplicação executa.",
    "howItWorks": "1) O path tracer grava radiância difusa e especular separadas, com hitT. 2) Grava as guias: IN_MV (old = new + MV), IN_NORMAL_ROUGHNESS e IN_VIEWZ. 3) Demodula o material: radiância 0,40 com albedo 0,80 vira 0,50. 4) Empacota com as funções de NRD.hlsli; no ReBLUR o hitT é comprimido. 5) A NRD acumula no tempo e filtra no espaço. 6) A aplicação desempacota e remodula: 0,50 × 0,80 = 0,40. Para sombras, o raio vai do ponto à luz; a distância até o oclusor vira raio de penumbra em SIGMA_FrontEnd_PackPenumbra e entra em IN_PENUMBRA.",
    "problemsSolved": [
      "Como limpar o granulado do ray tracing com um caminho por pixel sem renderizar offline?",
      "Como manter texturas nítidas ao filtrar a iluminação ruidosa?",
      "Como suavizar sombras traçadas com poucas amostras por luz?"
    ],
    "whenToUse": [
      "Path tracing ou efeitos ray traced em tempo real com cerca de 1 amostra por pixel",
      "Engine que entrega motion vectors, normal, roughness e viewZ",
      "Sombras ray traced de sol, lua, spot ou omni (SIGMA)"
    ],
    "whenNotToUse": [
      "Render offline ou imagem parada, em que acumular mais amostras é viável",
      "Renderer sem acesso a G-buffer e motion vectors",
      "Alvo web com WebGL, que não executa os passes de compute da biblioteca"
    ],
    "advantages": [
      "Filtros separados por tipo de sinal: difuso, especular, oclusão e sombra",
      "Independente de API gráfica, com camada de integração opcional baseada em NRI",
      "Custo publicado numa RTX 4080 a 1440p: 2,55 ms no ReBLUR difuso e especular e 0,40 ms no SIGMA"
    ],
    "limitations": [
      "Disoclusões reiniciam o histórico e o ruído reaparece nas áreas recém-visíveis",
      "Fireflies (amostra de alta energia dividida por PDF muito pequeno) viram manchas que o filtro não remove bem",
      "Motion vectors, escala ou espaço de viewZ errados causam ghosting e rejeição de histórico",
      "Texturas de histórico e transitórias consomem memória de GPU que cresce com a resolução"
    ],
    "applications": [
      "Iluminação global ray traced em jogos",
      "Reflexos especulares com roughness variável",
      "Sombras suaves de sol e de luzes locais",
      "Visualização path traced interativa"
    ],
    "technologies": [
      "DirectX 12",
      "Vulkan",
      "HLSL",
      "Compute shaders"
    ],
    "libraries": [
      {
        "name": "NVIDIA Real-Time Denoisers (NRD)",
        "ecosystem": "C++ / HLSL",
        "url": "https://github.com/NVIDIA-RTX/NRD"
      }
    ],
    "languages": [
      "C++",
      "HLSL"
    ],
    "codeExample": "// Demodulação: filtre a iluminação sem o albedo e devolva a textura depois.\nconst albedo = [0.8, 0.1, 0.8, 0.1, 0.8];           // textura nítida\nconst noisyLight = [0.0, 2.0, 1.0, 2.0, 0.0];       // 1 spp ruidoso, média 1\nconst radiance = albedo.map((a, i) => a * noisyLight[i]);\n\nconst blur = (s) => s.map((_, i) => {\n  const w = s.slice(Math.max(0, i - 2), i + 3);\n  return w.reduce((sum, v) => sum + v, 0) / w.length;\n});\n\n// Direto: o filtro mistura textura e ruído.\nconst direct = blur(radiance);\n\n// Com demodulação: divide, filtra, multiplica.\nconst irradiance = radiance.map((v, i) => v / albedo[i]);\nconst demod = blur(irradiance).map((v, i) => v * albedo[i]);\n\n// Referência: textura vezes luz média (1).\nconst error = (s) => s.reduce((e, v, i) => e + Math.abs(v - albedo[i]), 0);\nconsole.assert(Math.abs(demod[2] - 0.8) < 1e-9, \"centro deve recuperar 0.8\");\nconsole.assert(error(demod) < error(direct), \"demodular deve reduzir o erro\");\nconsole.log(direct[2].toFixed(2), demod[2].toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Integre a NRD ao meu path tracer. Entradas: radiância difusa e especular com hitT, motion vectors, normal com roughness e viewZ. Use REBLUR_DIFFUSE_SPECULAR. Saída: os dois sinais filtrados e remodulados. Critério: com câmera parada, a imagem estabiliza sem perder detalhe de textura.",
    "aiAdvancedPrompt": "Integre REBLUR_DIFFUSE_SPECULAR e SIGMA_SHADOW via NRD Integration. Demodule difuso por albedo e especular pelo BRDF pré-integrado (NRD_MaterialFactors). Passe hitT sem o segmento primário e sem dividir por PDF; comprima com REBLUR_FrontEnd_CompressHitDist. IN_MV sem jitter, com old = new + MV. Roughness linear = sqrt(alpha). Ative CommonSettings::enableValidation. Critérios: camada de validação sem jitter suspeito nos motion vectors, sem rastro em objetos móveis e comparação lado a lado com uma referência acumulada.",
    "aiKeywords": [
      "NRD",
      "ReBLUR",
      "ReLAX",
      "SIGMA",
      "denoising espaço-temporal",
      "demodulação de albedo",
      "hit distance",
      "path tracing 1 spp"
    ],
    "aiCaveats": [
      "IN_MV segue old = new + MV e não pode conter jitter; sinal invertido gera ghosting",
      "IN_VIEWZ é o Z em espaço de view, no mesmo espaço das matrizes passadas à NRD, e não o depth não linear",
      "Em hitT, não some os comprimentos de todos os segmentos do caminho nem divida por PDF",
      "Não invente nomes de recursos ou settings: confira NRDDescs.h e NRD.hlsli na versão usada, pois a API muda entre versões"
    ],
    "tags": [
      "renderização",
      "ray-tracing",
      "iluminação",
      "gpu",
      "sombras",
      "reflexos"
    ],
    "references": [
      {
        "title": "NVIDIA Real-Time Denoisers (NRD): repositório e README",
        "url": "https://github.com/NVIDIA-RTX/NRD",
        "kind": "repo",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "NRD Sample",
        "url": "https://github.com/NVIDIA-RTX/NRD-Sample",
        "kind": "repo",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Fast Denoising with Self-Stabilizing Recurrent Blurs (GTC 2020)",
        "url": "https://developer.download.nvidia.com/video/gputechconf/gtc/2020/presentations/s22699-fast-denoising-with-self-stabilizing-recurrent-blurs.pdf",
        "kind": "article",
        "sourceName": "NVIDIA, Dmitry Zhdan",
        "verified": true
      }
    ]
  }
];
