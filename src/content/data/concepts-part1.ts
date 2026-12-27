import type { SeedConcept } from "./types";

/** Exemplos mínimos completos: executar como módulo JavaScript; notas no próprio código delimitam o escopo. */
export const CONCEPTS_PART_1: SeedConcept[] = [
  {
    "slug": "poisson-disk-sampling",
    "name": "Poisson Disk Sampling",
    "ptName": "Amostragem por discos de Poisson",
    "categorySlug": "geometria-matematica-3d",
    "conceptType": "algoritmo",
    "complexity": "intermediario",
    "summary": "Distribui amostras com distância mínima entre pares, evitando tanto agrupamentos aleatórios quanto a regularidade visível de uma grade.",
    "technicalExplanation": "No domínio euclidiano, exige-se ||pi-pj|| ≥ r para quaisquer amostras distintas. O algoritmo de Bridson mantém uma lista ativa e testa candidatos em uma coroa de raios r e 2r; uma grade com célula r/√d acelera a rejeição por vizinhança. A distribuição obtida tem características de blue noise, mas distância mínima sozinha não prova maximalidade nem uniformidade espectral.",
    "howItWorks": "Escolha uma semente inicial, gere candidatos ao redor de pontos ativos e aceite apenas os que pertencem ao domínio e respeitam o raio de exclusão. Remova da lista o ponto que esgotou suas tentativas. O exemplo implementa rejeição global para uma quantidade limitada: garante separação, mas não é Bridson nem garante preencher o domínio.",
    "problemsSolved": [
      "Como distribuir árvores naturalmente sem aglomerações artificiais?",
      "Como impedir que pedras se sobreponham em um terreno procedural?"
    ],
    "whenToUse": [
      "Vegetação com espaçamento mínimo em unidades do mundo.",
      "Amostras para malhas e pontos de interesse sem alinhamento em grade."
    ],
    "whenNotToUse": [
      "Quando é obrigatório obter exatamente N pontos em área incompatível com o raio.",
      "Quando densidade altamente variável exige uma métrica espacial específica."
    ],
    "advantages": [
      "Controle direto do afastamento mínimo.",
      "Ausência de linhas de grade perceptíveis."
    ],
    "limitations": [
      "O raio limita a quantidade viável de amostras.",
      "A versão simples de rejeição degrada em domínios densos; Bridson requer uma grade auxiliar."
    ],
    "applications": [
      "Distribuição de vegetação",
      "Posicionamento de pedras e recursos"
    ],
    "technologies": [
      "Three.js",
      "Geração procedural"
    ],
    "libraries": [
      {
        "name": "poisson-disk-sampling",
        "url": "https://github.com/kchapelier/poisson-disk-sampling",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: rejeição determinística; não é a implementação acelerada de Bridson.\nlet state = 42;\nconst random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 2 ** 32);\nfunction sample(width, height, radius, target, attempts = 10000) {\n  const points = [];\n  for (let n = 0; n < attempts && points.length < target; n++) {\n    const p = [random() * width, random() * height];\n    if (points.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) >= radius)) points.push(p);\n  }\n  return points; // Verifique length: o domínio pode não comportar target.\n}\nconst points = sample(40, 40, 3, 50);\nconst valid = points.every((p, i) => points.slice(i + 1).every(q => Math.hypot(p[0]-q[0], p[1]-q[1]) >= 3));\nif (!valid || points.length !== 50) throw new Error(\"Separação ou quantidade inválida\");\nconsole.log({count: points.length, valid});",
    "visualDemoKey": "poisson-disk",
    "aiKeywords": [
      "blue noise",
      "Bridson",
      "minimum distance",
      "sampling"
    ],
    "aiCaveats": [
      "Não chamar uma grade com jitter de Poisson disk sem verificar separação.",
      "Não prometer quantidade exata nem preenchimento maximal com número finito de tentativas."
    ],
    "tags": [
      "geometria",
      "vegetação",
      "amostragem",
      "determinismo",
      "grama"
    ],
    "references": [
      {
        "title": "Fast Poisson Disk Sampling in Arbitrary Dimensions",
        "url": "https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph07-poissondisk.pdf",
        "kind": "paper",
        "sourceName": "Robert Bridson / SIGGRAPH",
        "verified": true
      }
    ],
    "isFavorite": true,
    "masteryStatus": "implementei",
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "aiBasicPrompt": "Use Poisson Disk Sampling para responder ao problema: Como distribuir árvores naturalmente sem aglomerações artificiais? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Poisson Disk Sampling no contexto de distribuição de vegetação. Use semente reproduzível, raio em metros e domínio delimitado. Compare rejeição simples com Bridson; reporte quantidade obtida, tentativas e menor distância entre pares. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "voronoi-diagram",
    "name": "Voronoi Diagram",
    "ptName": "Diagrama de Voronoi",
    "categorySlug": "geometria-matematica-3d",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "summary": "Particiona um domínio em células cujos pontos estão mais próximos de um sítio do que de qualquer outro, segundo uma métrica definida.",
    "technicalExplanation": "Na métrica euclidiana, a célula de um sítio é a interseção dos semiplanos definidos pelas mediatrizes com todos os outros sítios. Em 2D suas arestas são segmentos ou raios; células da envoltória são ilimitadas até serem recortadas. O dual combinatório é a triangulação de Delaunay em posição geral; sítios cocirculares exigem tratamento de degenerescências.",
    "howItWorks": "Associe a cada posição o índice do sítio de menor distância. Para geometria vetorial, construa células recortadas por um domínio; para uma textura, calcule o sítio mais próximo por texel. O exemplo rasteriza rótulos, sem construir os polígonos das células.",
    "problemsSolved": [
      "Como dividir um mapa em regiões de influência do ponto de recurso mais próximo?",
      "Como criar padrões celulares para rochas e rachaduras?"
    ],
    "whenToUse": [
      "Partições espaciais por proximidade.",
      "Texturas celulares e atribuição de territórios."
    ],
    "whenNotToUse": [
      "Quando rios ou estradas devem bloquear a proximidade euclidiana.",
      "Quando as fronteiras precisam seguir uma direção artística independente dos sítios."
    ],
    "advantages": [
      "Definição geométrica simples de pertencimento.",
      "Conexão direta com vizinhança Delaunay."
    ],
    "limitations": [
      "Resultado depende da métrica e da posição dos sítios.",
      "Construção robusta precisa tratar empates, duplicatas e células ilimitadas."
    ],
    "applications": [
      "Mapas de influência",
      "Texturas celulares"
    ],
    "technologies": [
      "Canvas 2D",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "d3-delaunay",
        "url": "https://github.com/d3/d3-delaunay",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: rótulos de Voronoi em uma grade de centros de texels.\nconst sites = [[1, 1], [6, 1], [3, 4]];\nfunction nearest(x, y) {\n  let winner = -1, best = Infinity;\n  sites.forEach(([sx, sy], i) => {\n    const d2 = (x - sx) ** 2 + (y - sy) ** 2;\n    if (d2 < best) { best = d2; winner = i; }\n  });\n  return winner; // Empate resolvido pelo menor índice.\n}\nconst labels = Array.from({length: 5}, (_, y) =>\n  Array.from({length: 8}, (_, x) => nearest(x + 0.5, y + 0.5)));\nif (nearest(1, 1) !== 0 || nearest(6, 1) !== 1) throw new Error(\"Sítio não pertence à própria célula\");\nconsole.log(labels.map(row => row.join(\" \")).join(\"\\n\"));",
    "visualDemoKey": "voronoi",
    "aiKeywords": [
      "nearest site",
      "cell",
      "distance metric",
      "Voronoi"
    ],
    "aiCaveats": [
      "Não apresentar a partição como simulação de fratura física.",
      "O dual só é uma triangulação única sem degenerescências apropriadas."
    ],
    "tags": [
      "geometria",
      "proximidade",
      "mapas"
    ],
    "references": [
      {
        "title": "d3-delaunay: Voronoi diagrams",
        "url": "https://d3js.org/d3-delaunay/voronoi",
        "kind": "docs",
        "sourceName": "D3",
        "verified": true
      }
    ],
    "masteryStatus": "conheco",
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Voronoi Diagram para responder ao problema: Como dividir um mapa em regiões de influência do ponto de recurso mais próximo? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Voronoi Diagram no contexto de mapas de influência. Declare a métrica e a regra de empate. Recorte células pelo domínio e trate sítios repetidos; compare a atribuição raster com células poligonais. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "delaunay-triangulation",
    "name": "Delaunay Triangulation",
    "ptName": "Triangulação de Delaunay",
    "categorySlug": "geometria-matematica-3d",
    "conceptType": "metodo_matematico",
    "complexity": "avancado",
    "summary": "Triangula pontos respeitando a condição de círculo circunscrito vazio, útil para interpolar superfícies a partir de amostras irregulares.",
    "technicalExplanation": "Em 2D, nenhum sítio deve estar estritamente no interior do círculo circunscrito de um triângulo Delaunay. Entre triangulações de um mesmo conjunto em posição geral, maximiza o menor ângulo; isso não impede triângulos finos impostos pelos próprios pontos. Uma triangulação 2,5D calcula conectividade no plano XZ e associa alturas aos vértices. Restrições de contorno exigem Delaunay restrita ou recorte explícito.",
    "howItWorks": "Algoritmos incrementais localizam a região afetada por um novo ponto e restauram a propriedade por trocas de arestas ou reconstrução da cavidade. Bibliotecas robustas usam testes de orientação e incírculo. O exemplo usa Delaunator para gerar conectividade 2D e verifica círculos vazios no conjunto de amostras; a tolerância didática não substitui predicados robustos.",
    "problemsSolved": [
      "Como criar uma malha de terreno a partir de medições espalhadas?",
      "Como conectar pontos sem escolher manualmente cada triângulo?"
    ],
    "whenToUse": [
      "Interpolação de alturas sobre pontos irregulares.",
      "Malhas planares sem restrições ou com triangulador restrito apropriado."
    ],
    "whenNotToUse": [
      "Superfícies com cavernas ou múltiplas alturas no mesmo XZ.",
      "Quando apenas conectividade Delaunay precisa preservar estradas sem restrições adicionais."
    ],
    "advantages": [
      "Critério local verificável por incírculo.",
      "Melhora os ângulos em relação a triangulações arbitrárias do mesmo conjunto."
    ],
    "limitations": [
      "Pontos mal distribuídos ainda produzem elementos ruins.",
      "Predicados ingênuos em ponto flutuante falham perto de degenerescências."
    ],
    "applications": [
      "Reconstrução de terrenos 2,5D",
      "Interpolação espacial"
    ],
    "technologies": [
      "BufferGeometry",
      "GIS"
    ],
    "libraries": [
      {
        "name": "Delaunator",
        "url": "https://github.com/mapbox/delaunator",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js ESM, dependência: delaunator. Triangulação real seguida de verificação didática.\nimport Delaunator from \"delaunator\";\nconst points=[[0,0],[4,0],[4,3],[0,3],[1,1],[2.7,1.6],[0.8,2.4]];\nconst {triangles}=Delaunator.from(points);\nfunction circle([ax,ay],[bx,by],[cx,cy]) {\n  const d=2*(ax*(by-cy)+bx*(cy-ay)+cx*(ay-by));\n  if(Math.abs(d)<1e-12)throw new Error(\"Triângulo degenerado\");\n  const aa=ax*ax+ay*ay,bb=bx*bx+by*by,cc=cx*cx+cy*cy;\n  const x=(aa*(by-cy)+bb*(cy-ay)+cc*(ay-by))/d;\n  const y=(aa*(cx-bx)+bb*(ax-cx)+cc*(bx-ax))/d;\n  return {x,y,r2:(x-ax)**2+(y-ay)**2};\n}\nfor(let t=0;t<triangles.length;t+=3) {\n  const ids=Array.from(triangles.slice(t,t+3)),c=circle(...ids.map(i=>points[i]));\n  points.forEach(([x,y],i)=>{\n    if(!ids.includes(i)&&(x-c.x)**2+(y-c.y)**2<c.r2-1e-10)throw new Error(\"Círculo não vazio\");\n  });\n}\nif(triangles.length!==24)throw new Error(\"Contagem inesperada para estes sete pontos\");\nconsole.log({triangleCount:triangles.length/3,indices:Array.from(triangles)});",
    "visualDemoKey": "delaunay",
    "aiKeywords": [
      "empty circumcircle",
      "triangulation",
      "incircle predicate",
      "2.5D"
    ],
    "aiCaveats": [
      "Não prometer eliminação de todo triângulo fino.",
      "Não confundir triangulação plana com tetraedrização volumétrica."
    ],
    "tags": [
      "geometria",
      "malhas",
      "terrenos"
    ],
    "references": [
      {
        "title": "Delaunator: fast 2D Delaunay triangulation",
        "url": "https://github.com/mapbox/delaunator",
        "kind": "repo",
        "sourceName": "Mapbox",
        "verified": true
      }
    ],
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Delaunay Triangulation para responder ao problema: Como criar uma malha de terreno a partir de medições espalhadas? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Delaunay Triangulation no contexto de reconstrução de terrenos 2,5d. Use Delaunator ou d3-delaunay para conectividade XZ, preserve índices e altura Y. Valide orientação, índices, duplicatas e circuncírculos; explique os limites de testes com tolerância. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "signed-distance-field",
    "name": "Signed Distance Field",
    "ptName": "Campo de distância assinada",
    "acronym": "SDF",
    "categorySlug": "geometria-matematica-3d",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "summary": "Representa uma superfície como o conjunto de nível zero de uma função que mede a distância assinada até sua fronteira.",
    "technicalExplanation": "Adotando valores negativos no interior, a esfera de raio r e centro c tem d(p)=||p-c||−r. Um SDF euclidiano exato satisfaz ||∇d||=1 onde é diferenciável. União por min e interseção por max preservam sinal e fronteiras de operações CSG, mas não produzem sempre distância exata no domínio inteiro. Sphere tracing precisa de distâncias conservadoras ou de um limite de Lipschitz para evitar atravessar superfícies.",
    "howItWorks": "Avalie a função no ponto desejado para classificar interior, exterior e proximidade da superfície. Estime normais por gradiente e combine primitivas para modelagem implícita. O exemplo realiza sphere tracing de uma esfera, com direção normalizada, tolerância e limite de passos.",
    "problemsSolved": [
      "Como representar uma forma suave sem armazenar triângulos?",
      "Como calcular proximidade e normal para uma superfície implícita?"
    ],
    "whenToUse": [
      "Modelagem procedural e operações CSG simples.",
      "Interseções de raios com distâncias conservadoras."
    ],
    "whenNotToUse": [
      "Quando deformações arbitrárias destroem a garantia da distância sem correção.",
      "Quando a malha explícita é necessária para exportação imediata e não há extrator de superfície."
    ],
    "advantages": [
      "Combina primitivas com operações escalares.",
      "Permite consultas de distância e normais sem topologia explícita."
    ],
    "limitations": [
      "Transformações não uniformes exigem ajuste do limite de distância.",
      "Custo de avaliação cresce com a árvore de operações e com os passos do raio."
    ],
    "applications": [
      "Modelagem implícita",
      "Ray marching de superfícies"
    ],
    "technologies": [
      "GLSL",
      "WGSL",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "LYGIA",
        "url": "https://github.com/patriciogonzalezvivo/lygia",
        "ecosystem": "GLSL / WGSL"
      }
    ],
    "codeExample": "// Node.js: sphere tracing de uma esfera unitária centrada na origem.\nconst sdf = ([x, y, z]) => Math.hypot(x, y, z) - 1;\nfunction trace(origin, direction) {\n  const length = Math.hypot(...direction);\n  if (!length) throw new Error(\"Direção nula\");\n  const ray = direction.map(v => v / length);\n  let t = 0;\n  for (let step = 0; step < 128 && t <= 20; step++) {\n    const p = origin.map((v, i) => v + ray[i] * t);\n    const d = sdf(p);\n    if (Math.abs(d) < 1e-5) return {hit: true, t, p};\n    t += Math.abs(d); // Seguro aqui porque sdf é distância exata.\n  }\n  return {hit: false, t};\n}\nconst result = trace([0, 0, 3], [0, 0, -1]);\nif (!result.hit || Math.abs(result.t - 2) > 1e-4) throw new Error(\"Interseção incorreta\");\nconsole.log(result);",
    "visualDemoKey": "sdf-raymarch",
    "aiKeywords": [
      "distance function",
      "sphere tracing",
      "implicit surface",
      "CSG"
    ],
    "aiCaveats": [
      "Não usar qualquer campo de densidade como comprimento seguro de passo.",
      "Explicitar sinal, escala e normalização da direção do raio."
    ],
    "tags": [
      "geometria",
      "sdf",
      "shaders"
    ],
    "references": [
      {
        "title": "Sphere Tracing: A Geometric Method for the Antialiased Ray Tracing of Implicit Surfaces",
        "url": "https://graphics.stanford.edu/courses/cs348b-20-spring-content/uploads/hart.pdf",
        "kind": "paper",
        "sourceName": "John C. Hart",
        "verified": true
      },
      {
        "title": "Distance functions",
        "url": "https://iquilezles.org/articles/distfunctions/",
        "kind": "article",
        "sourceName": "Inigo Quilez",
        "verified": true
      }
    ],
    "isFavorite": true,
    "masteryStatus": "estudando",
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL",
      "WGSL"
    ],
    "aiBasicPrompt": "Use Signed Distance Field para responder ao problema: Como representar uma forma suave sem armazenar triângulos? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Signed Distance Field no contexto de modelagem implícita. Implemente primitivas de esfera e caixa, normais por diferenças centrais e sphere tracing com limites. Distingua SDF exato, estimador conservador e campo escalar arbitrário. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "perlin-noise",
    "name": "Perlin Noise",
    "ptName": "Ruído de Perlin",
    "categorySlug": "geracao-procedural",
    "conceptType": "algoritmo",
    "complexity": "intermediario",
    "summary": "Ruído de gradientes pseudoaleatórios interpolados continuamente, usado como campo espacial coerente.",
    "technicalExplanation": "Cada vértice de uma grade recebe um gradiente determinístico; produtos escalares com deslocamentos locais são interpolados. A versão Improved Noise usa fade(t)=6t⁵−15t⁴+10t³, cujas duas primeiras derivadas se anulam nas extremidades. O resultado não é ruído branco nem simulação de erosão; uma implementação com tabela de permutação de 256 entradas costuma repetir a cada 256 células por eixo.",
    "howItWorks": "Localize a célula, calcule contribuições nos cantos e misture-as pela curva fade. O exemplo implementa a variante 1D com hash de inteiros, sem dependência externa; o ruído é zero nas coordenadas inteiras.",
    "problemsSolved": [
      "Como variar a altura de um terreno sem saltos aleatórios entre vértices?",
      "Como animar uma oscilação irregular e contínua?"
    ],
    "whenToUse": [
      "Campos coerentes de altura, densidade ou deslocamento.",
      "Entrada básica para composição em oitavas."
    ],
    "whenNotToUse": [
      "Quando o objetivo é amostragem independente sem correlação.",
      "Quando se espera que ruído isolado gere canais de drenagem fisicamente consistentes."
    ],
    "advantages": [
      "Avaliação local determinística.",
      "Controle espacial por escala das coordenadas."
    ],
    "limitations": [
      "Pode revelar anisotropia da grade.",
      "Faixa e normalização dependem da implementação e da dimensão."
    ],
    "applications": [
      "Campos de altura",
      "Movimento procedural"
    ],
    "technologies": [
      "Three.js",
      "GLSL",
      "WGSL"
    ],
    "libraries": [
      {
        "name": "Three.js ImprovedNoise",
        "url": "https://github.com/mrdoob/three.js/blob/dev/examples/jsm/math/ImprovedNoise.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: Perlin 1D com gradientes +1 ou -1 e hash determinístico.\nconst fade = t => t*t*t*(t*(t*6-15)+10);\nfunction gradient(i) {\n  let h = Math.imul(i ^ 42, 0x45d9f3b);\n  h ^= h >>> 16;\n  return (h & 1) ? 1 : -1;\n}\nfunction noise(x) {\n  const i = Math.floor(x), t = x-i, u = fade(t);\n  const a = gradient(i)*t, b = gradient(i+1)*(t-1);\n  return a+(b-a)*u;\n}\nconst epsilon = 1e-6;\nif (noise(3) !== 0 || Math.abs(noise(3-epsilon)-noise(3+epsilon)) > 1e-4) throw new Error(\"Descontinuidade\");\nconsole.log(Array.from({length: 8}, (_, i) => noise(i*0.17)));",
    "visualDemoKey": "fbm-noise",
    "aiKeywords": [
      "gradient noise",
      "fade",
      "coherent noise",
      "seed"
    ],
    "aiCaveats": [
      "Não chamar interpolação de valores aleatórios de Perlin sem distinguir value noise.",
      "Não tratar a variante 1D como implementação completa de Improved Noise 3D."
    ],
    "tags": [
      "ruído",
      "procedural",
      "terrenos",
      "grama"
    ],
    "references": [
      {
        "title": "Improved Noise reference implementation",
        "url": "https://mrl.cs.nyu.edu/~perlin/noise/",
        "kind": "article",
        "sourceName": "Ken Perlin / NYU",
        "verified": true
      }
    ],
    "masteryStatus": "conheco",
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL",
      "WGSL"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Perlin Noise para responder ao problema: Como variar a altura de um terreno sem saltos aleatórios entre vértices? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Perlin Noise no contexto de campos de altura. Use ruído de gradientes genuíno, semente documentada e escala em unidades do mundo. Valide continuidade nas fronteiras de células e não amostre apenas coordenadas inteiras. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "fractal-brownian-motion",
    "name": "Fractal Brownian Motion",
    "ptName": "Movimento browniano fracionário em síntese procedural",
    "acronym": "fBm",
    "categorySlug": "geracao-procedural",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "summary": "Em computação gráfica, soma um número finito de oitavas de ruído com frequências crescentes e amplitudes decrescentes para produzir detalhe multiescala.",
    "technicalExplanation": "Uma síntese comum é Σ aᵢ n(fᵢp), com fᵢ₊₁=λfᵢ e aᵢ₊₁=gaᵢ; λ é lacunaridade e g é ganho. Para aproximações autossimilares usa-se g=λ⁻ᴴ. Essa construção finita, usualmente chamada fBm em gráficos, não é automaticamente uma realização exata do processo gaussiano matemático de mesmo nome.",
    "howItWorks": "Amostre a mesma função em escalas distintas, pese cada oitava e normalize pela soma de amplitudes se for desejável uma escala estável. Limite frequências abaixo da resolução espacial disponível para evitar aliasing.",
    "problemsSolved": [
      "Como combinar montanhas grandes com pequenos detalhes no terreno?",
      "Como controlar rugosidade sem desenhar manualmente cada escala?"
    ],
    "whenToUse": [
      "Texturas e terrenos com variação em várias escalas.",
      "Máscaras de nuvens e materiais procedurais."
    ],
    "whenNotToUse": [
      "Quando conservação de massa ou bacias hidrográficas são requisitos.",
      "Quando a frequência mais alta excede a resolução da malha ou do pixel."
    ],
    "advantages": [
      "Parâmetros separados para frequência e amplitude.",
      "Complexidade cresce linearmente com o número de oitavas."
    ],
    "limitations": [
      "Oitavas demais aumentam custo e aliasing.",
      "Autossimilaridade não reproduz toda estrutura geológica."
    ],
    "applications": [
      "Síntese de terrenos multiescala",
      "Nuvens procedurais"
    ],
    "technologies": [
      "GLSL",
      "WGSL",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "Three.js ImprovedNoise",
        "url": "https://github.com/mrdoob/three.js/blob/dev/examples/jsm/math/ImprovedNoise.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: composição fBm sobre Perlin 1D; núcleo autocontido.\nconst fade = t => t*t*t*(t*(t*6-15)+10);\nconst grad = i => ((Math.imul(i^17, 0x45d9f3b) >>> 9)&1) ? 1 : -1;\nfunction noise(x) {\n  const i = Math.floor(x), t = x-i;\n  const a = grad(i)*t, b = grad(i+1)*(t-1);\n  return a+(b-a)*fade(t);\n}\nfunction fbm(x, octaves=5, lacunarity=2, gain=0.5) {\n  let total=0, amplitude=1, frequency=1, weight=0;\n  for (let i=0; i<octaves; i++) {\n    total += amplitude*noise(x*frequency);\n    weight += amplitude; amplitude *= gain; frequency *= lacunarity;\n  }\n  return weight ? total/weight : 0;\n}\nconst values = [0.13, 0.57, 1.21].map(x => fbm(x));\nif (!values.every(Number.isFinite) || fbm(1, 0)!==0) throw new Error(\"Valor inválido\");\nconsole.log(values);",
    "visualDemoKey": "fbm-noise",
    "aiKeywords": [
      "octaves",
      "lacunarity",
      "gain",
      "fractal noise"
    ],
    "aiCaveats": [
      "Não confundir síntese procedural finita com processo estocástico exato.",
      "A soma de amplitudes só fornece limite se a função base tiver amplitude limitada conhecida."
    ],
    "tags": [
      "ruído",
      "fractais",
      "terrenos"
    ],
    "references": [
      {
        "title": "Fractal Brownian Motion",
        "url": "https://thebookofshaders.com/13/",
        "kind": "article",
        "sourceName": "The Book of Shaders",
        "verified": true
      }
    ],
    "isFavorite": true,
    "masteryStatus": "implementei",
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL",
      "WGSL"
    ],
    "aiBasicPrompt": "Use Fractal Brownian Motion para responder ao problema: Como combinar montanhas grandes com pequenos detalhes no terreno? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Fractal Brownian Motion no contexto de síntese de terrenos multiescala. Exponha oitavas, lacunaridade, ganho e escala. Normalize explicitamente e reduza oitavas conforme footprint de pixel ou espaçamento da malha; compare espectro e tempo de avaliação. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "domain-warping",
    "name": "Domain Warping",
    "ptName": "Distorção do domínio",
    "categorySlug": "geracao-procedural",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Distorce as coordenadas de entrada de um campo procedural com outro campo, criando curvas e estruturas menos alinhadas.",
    "technicalExplanation": "A composição f(p+Aq(p)) altera o domínio, enquanto somar Aq(p) à saída apenas altera valores. q precisa ter componentes pouco correlacionadas para deslocar cada eixo. A derivada da composição contém o Jacobiano de q; grandes amplitudes podem dobrar o domínio e amplificar frequências, causando aliasing e invalidando limites de distância de um SDF.",
    "howItWorks": "Avalie dois ou três campos com deslocamentos distintos, forme um vetor de deslocamento e amostre o campo final nas coordenadas deformadas. O exemplo mostra a operação com campos analíticos periódicos para isolar a composição.",
    "problemsSolved": [
      "Como reduzir o aspecto de grade em texturas procedurais?",
      "Como formar veios curvos de mármore com campos contínuos?"
    ],
    "whenToUse": [
      "Veios, padrões de nuvens e variação de biomas.",
      "Transformação artística de campos de ruído."
    ],
    "whenNotToUse": [
      "Quando uma deformação precisa preservar distâncias ou volume.",
      "Em SDFs usados por sphere tracing sem limitar derivadas."
    ],
    "advantages": [
      "Produz estruturas complexas com campos simples.",
      "Permite controle separado de escala e intensidade da distorção."
    ],
    "limitations": [
      "Aumenta o número de avaliações do campo.",
      "Intensidade excessiva pode gerar dobras e frequências subamostradas."
    ],
    "applications": [
      "Mármore procedural",
      "Máscaras de terreno"
    ],
    "technologies": [
      "GLSL",
      "WGSL"
    ],
    "libraries": [
      {
        "name": "LYGIA",
        "url": "https://github.com/patriciogonzalezvivo/lygia",
        "ecosystem": "GLSL / WGSL"
      }
    ],
    "codeExample": "// Node.js: distorção de coordenadas com campos senoidais, sem alegar Perlin.\nconst base = (x, y) => Math.sin(x)*Math.cos(y);\nfunction warped(x, y, amplitude) {\n  const qx = base(x*0.7+5.2, y*0.7+1.3);\n  const qy = base(x*0.7+8.3, y*0.7+2.8);\n  return base(x+amplitude*qx, y+amplitude*qy);\n}\nif (warped(0.4, 0.8, 0)!==base(0.4,0.8)) throw new Error(\"Warp nulo incorreto\");\nconsole.log([0, 0.5, 2].map(a => warped(0.4, 0.8, a)));",
    "visualDemoKey": "domain-warping",
    "aiKeywords": [
      "coordinate distortion",
      "warp",
      "Jacobian",
      "procedural texture"
    ],
    "aiCaveats": [
      "Não declarar o campo resultante como distância exata.",
      "Não usar o mesmo escalar para todos os eixos sem assumir a correlação."
    ],
    "tags": [
      "procedural",
      "texturas",
      "ruído",
      "fogo",
      "terrenos"
    ],
    "references": [
      {
        "title": "Fractal Brownian Motion — Domain Warping",
        "url": "https://thebookofshaders.com/13/",
        "kind": "article",
        "sourceName": "The Book of Shaders",
        "verified": true
      }
    ],
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL",
      "WGSL"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Domain Warping para responder ao problema: Como reduzir o aspecto de grade em texturas procedurais? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Domain Warping no contexto de mármore procedural. Separe deslocamento do domínio e soma de amplitudes. Exponha escala e força, use campos decorrelacionados por eixo e estime aliasing após a composição. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "hydraulic-erosion",
    "name": "Hydraulic Erosion",
    "ptName": "Erosão hidráulica",
    "categorySlug": "geracao-procedural",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "publicado",
    "summary": "Modela remoção, transporte e deposição de sedimentos pela água para formar canais e vales em campos de altura.",
    "technicalExplanation": "Modelos de grade mantêm altura do solo, lâmina de água, vazão e sedimento por célula; modelos de gotas acompanham trajetórias e capacidade de transporte aproximada. A erosão deve remover material do solo e adicioná-lo ao sedimento; deposição realiza a transferência inversa. Fluxos nas fronteiras e evaporação precisam de contabilidade explícita. Esses modelos visuais simplificados não equivalem a uma solução geotécnica calibrada.",
    "howItWorks": "Injete chuva, calcule transporte guiado pelo gradiente, limite a remoção pela disponibilidade de material e deposite quando a capacidade diminuir. Pendência editorial: escolher e reproduzir um solver de referência com balanço de massa e teste de fronteira; não há exemplo de código validado nesta entrada.",
    "problemsSolved": [
      "Como formar canais de drenagem além do relevo obtido por ruído?",
      "Como acumular sedimento em regiões de baixa energia do escoamento?"
    ],
    "whenToUse": [
      "Pré-processamento de terrenos com vales e depósitos.",
      "Experimentos de paisagem com parâmetros visuais controlados."
    ],
    "whenNotToUse": [
      "Previsão de risco geológico sem validação física.",
      "Atualização em tempo real de grandes terrenos sem orçamento medido."
    ],
    "advantages": [
      "Acopla detalhes do relevo ao escoamento.",
      "Gera estruturas direcionais ausentes em ruído isolado."
    ],
    "limitations": [
      "Sensível ao passo espacial, temporal e às fronteiras.",
      "Calibração e comparação numérica do exemplo ainda pendentes."
    ],
    "applications": [
      "Escultura procedural de terrenos",
      "Estudos visuais de drenagem"
    ],
    "technologies": [
      "Compute shaders",
      "Heightfields"
    ],
    "libraries": [
      {
        "name": "Terrain Erosion GPU",
        "url": "https://github.com/bshishov/UnityTerrainErosionGPU",
        "ecosystem": "Unity / HLSL"
      }
    ],
    "codeExample": "// Erosão por gotas em uma grade. Alturas em metros; a massa total é conservada.\nconst SIZE = 48;\nlet seed = 3;\nconst random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);\nconst at = (x, y) => y * SIZE + x;\n// Encosta com ondulações: alta em y = 0, baixa em y = 47.\nconst height = Float64Array.from({ length: SIZE * SIZE }, (_, i) => {\n  const x = i % SIZE, y = Math.floor(i / SIZE);\n  return 20 - 0.4 * y + 0.6 * Math.sin(x * 0.7) + 0.05 * random();\n});\nconst before = height.slice();\nfunction droplet({ capacity = 0.6, erosion = 0.3, deposition = 0.3, evaporation = 0.03 } = {}) {\n  let x = Math.floor(random() * SIZE), y = Math.floor(random() * SIZE);\n  let water = 1, sediment = 0;\n  for (let step = 0; step < 80; step++) {\n    // Desce para o vizinho mais baixo.\n    let nx = x, ny = y;\n    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {\n      const cx = x + dx, cy = y + dy;\n      if (cx < 0 || cy < 0 || cx >= SIZE || cy >= SIZE) continue;\n      if (height[at(cx, cy)] < height[at(nx, ny)]) { nx = cx; ny = cy; }\n    }\n    const drop = height[at(x, y)] - height[at(nx, ny)];\n    if (drop <= 0) break; // fundo de um poço\n    const limit = capacity * drop * water;\n    const change = sediment < limit\n      ? Math.min((limit - sediment) * erosion, drop / 2) // nunca cava abaixo do vizinho\n      : -(sediment - limit) * deposition;\n    height[at(x, y)] -= change;\n    sediment += change;\n    water *= 1 - evaporation;\n    x = nx; y = ny;\n  }\n  height[at(x, y)] += sediment; // solta o que ainda carregava\n}\nfor (let i = 0; i < 4000; i++) droplet();\nconst total = a => a.reduce((s, v) => s + v, 0);\nconst drift = Math.abs(total(height) - total(before));\nconst deepest = Math.max(...before.map((v, i) => v - height[i]));\nif (drift > 1e-6 || deepest <= 0 || !height.every(Number.isFinite)) throw new Error('Erosão inválida');\nconsole.log({ massDrift: drift.toExponential(1), deepestCut: deepest.toFixed(2) });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "sediment transport",
      "heightfield",
      "erosion",
      "deposition"
    ],
    "aiCaveats": [
      "Não substituir calibração por uma aparência convincente.",
      "Não esconder perda de massa por clamp arbitrário de altura."
    ],
    "tags": [
      "terrenos",
      "erosão"
    ],
    "references": [
      {
        "title": "Fast Hydraulic and Thermal Erosion on GPU",
        "url": "https://old.cescg.org/CESCG-2011/papers/TUBudapest-Jako-Balazs.pdf",
        "kind": "paper",
        "sourceName": "Balázs Jákó / CESCG",
        "verified": true
      }
    ],
    "masteryStatus": "quero_aprender",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Hydraulic Erosion para responder ao problema: Como formar canais de drenagem além do relevo obtido por ruído? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Hydraulic Erosion no contexto de escultura procedural de terrenos. Escolha explicitamente gotas ou grade, faça contabilidade de água e solo e documente fronteiras. Entregue regressão de conservação, estabilidade e escala; sinalize que esta entrada está em validação. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "fresnel-effect",
    "name": "Fresnel Effect",
    "ptName": "Efeito Fresnel",
    "categorySlug": "shaders-materiais",
    "conceptType": "fenomeno_fisico",
    "complexity": "intermediario",
    "summary": "A fração de luz refletida por uma interface depende do ângulo de incidência, dos índices ópticos e da polarização.",
    "technicalExplanation": "Para dielétricos não absorventes em incidência normal, F0=((n1−n2)/(n1+n2))². A aproximação de Schlick F=F0+(1−F0)(1−cosθ)⁵ é frequente em BRDFs de tempo real. Em microfacetas usa-se o ângulo com a normal da microfaceta, usualmente representada pelo halfway vector. Metais exigem comportamento espectral e índice complexo; um rim light artístico não é uma solução geral das equações de Fresnel.",
    "howItWorks": "Calcule F0 para o par de meios e avalie a refletância angular. Em uma interface lisa vista pela câmera, cosθ pode vir de N·V; combine reflexão e transmissão com balanço energético em vez de somar brilho arbitrário.",
    "problemsSolved": [
      "Como fazer a água refletir mais em ângulos rasantes?",
      "Como diferenciar reflexão frontal e lateral em vidro?"
    ],
    "whenToUse": [
      "Água, vidro e BRDFs de microfacetas.",
      "Separação aproximada entre luz refletida e transmitida."
    ],
    "whenNotToUse": [
      "Como substituto isolado de toda a iluminação de um material.",
      "Schlick escalar para metais coloridos sem parametrização apropriada."
    ],
    "advantages": [
      "Aproximação angular barata.",
      "F0 relaciona aparência aos meios físicos."
    ],
    "limitations": [
      "Schlick não trata todos os casos de polarização ou reflexão interna total.",
      "Normal de superfície e normal da microfaceta não são intercambiáveis em toda BRDF."
    ],
    "applications": [
      "Superfícies de água",
      "Vidro e verniz"
    ],
    "technologies": [
      "GLSL",
      "WGSL",
      "PBR"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: Schlick para uma interface ar-água, sem polarização.\nfunction f0(n1, n2) { return ((n1-n2)/(n1+n2))**2; }\nfunction schlick(cosTheta, reflectance) {\n  const c = Math.max(0, Math.min(1, cosTheta));\n  return reflectance+(1-reflectance)*(1-c)**5;\n}\nconst water = f0(1, 1.333);\nif (Math.abs(schlick(1, water)-water)>1e-12 || schlick(0, water)!==1) throw new Error(\"Extremos incorretos\");\nconsole.log({normal: schlick(1, water), grazing: schlick(0.1, water)});",
    "visualDemoKey": "fresnel",
    "aiKeywords": [
      "Schlick",
      "reflectance",
      "IOR",
      "microfacet"
    ],
    "aiCaveats": [
      "Não somar uma segunda reflexão Fresnel se o material PBR já a calcula.",
      "Não chamar um contorno emissivo de reflexão fisicamente correta."
    ],
    "tags": [
      "óptica",
      "água",
      "pbr"
    ],
    "references": [
      {
        "title": "Specular Reflection and Transmission",
        "url": "https://pbr-book.org/4ed/Reflection_Models/Specular_Reflection_and_Transmission",
        "kind": "article",
        "sourceName": "Physically Based Rendering",
        "verified": true
      }
    ],
    "masteryStatus": "estudando",
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL",
      "WGSL"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Fresnel Effect para responder ao problema: Como fazer a água refletir mais em ângulos rasantes? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Fresnel Effect no contexto de superfícies de água. Declare índices de refração e use Schlick com vetores normalizados. Especifique se o cosseno é N·V para interface lisa ou V·H para microfacetas; verifique limites angulares e balanço de energia. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "triplanar-mapping",
    "name": "Triplanar Mapping",
    "ptName": "Mapeamento triplanar",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Combina projeções de textura em três planos ortogonais, ponderadas pela orientação da superfície, para reduzir dependência de UVs.",
    "technicalExplanation": "As projeções usam yz, xz e xy e pesos proporcionais a |Nx|ᵖ, |Ny|ᵖ e |Nz|ᵖ, normalizados pela soma. P controla a nitidez da transição. Posição e normal devem estar no mesmo espaço; usar coordenadas mundiais mantém escala comum entre objetos, mas pode fazer a textura deslizar em objetos móveis. Normal maps requerem reorientação das bases antes da mistura.",
    "howItWorks": "Avalie a textura nos três pares de coordenadas e combine os valores pelos pesos da normal. O exemplo usa uma textura analítica de xadrez e uma normal válida, implementando a mistura sem depender de GPU.",
    "problemsSolved": [
      "Como texturizar paredes íngremes de terreno sem esticar UVs?",
      "Como manter a escala de uma textura em malhas geradas em tempo de execução?"
    ],
    "whenToUse": [
      "Terrenos e rochas com UVs difíceis.",
      "Materiais procedurais com escala em espaço mundial."
    ],
    "whenNotToUse": [
      "Logotipos ou padrões que precisam de orientação UV exata.",
      "Malhas móveis que não podem apresentar deslizamento com projeção mundial."
    ],
    "advantages": [
      "Dispensa unwrap em muitos casos.",
      "Evita alongamento extremo de uma única projeção."
    ],
    "limitations": [
      "Tipicamente usa três amostras por mapa.",
      "Pode borrar transições e exige cuidado extra com normal maps."
    ],
    "applications": [
      "Texturização de terrenos",
      "Rochas procedurais"
    ],
    "technologies": [
      "GLSL",
      "WGSL",
      "TSL"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: mistura triplanar de uma textura escalar analítica.\nconst checker = (u, v) => ((Math.floor(u)+Math.floor(v)) & 1) ? 0.2 : 0.8;\nfunction triplanar([x,y,z], normal, sharpness=4) {\n  const weights = normal.map(v => Math.abs(v)**sharpness);\n  const total = weights.reduce((a,b) => a+b, 0);\n  if (!total) throw new Error(\"Normal nula\");\n  const samples = [checker(y,z), checker(x,z), checker(x,y)];\n  return samples.reduce((sum, c, i) => sum+c*weights[i]/total, 0);\n}\nif (triplanar([0.2,1.2,0.2], [0,1,0])!==checker(0.2,0.2)) throw new Error(\"Projeção Y inválida\");\nconsole.log(triplanar([0.2,1.2,0.2], [1,1,0]));",
    "aiKeywords": [
      "projection",
      "world space",
      "blend weights",
      "UV"
    ],
    "aiCaveats": [
      "Não misturar diretamente normais tangentes de três bases distintas.",
      "Projeção triplanar não remove repetição da textura."
    ],
    "tags": [
      "shaders",
      "texturas",
      "terrenos"
    ],
    "references": [
      {
        "title": "GPU Gems 3 — Generating Complex Procedural Terrains Using the GPU",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-1-generating-complex-procedural-terrains-using-gpu",
        "kind": "article",
        "sourceName": "NVIDIA / Ryan Geiss",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL",
      "WGSL"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Triplanar Mapping para responder ao problema: Como texturizar paredes íngremes de terreno sem esticar UVs? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Triplanar Mapping no contexto de texturização de terrenos. Use posição e normal no mesmo espaço, escala física e pesos normalizados. Compare projeção local e mundial; se houver normal map, reoriente cada amostra antes de misturar. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "parallax-mapping",
    "name": "Parallax Mapping",
    "ptName": "Mapeamento de paralaxe",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Desloca coordenadas de textura conforme a direção de visão e um mapa de altura para sugerir relevo sem alterar a malha.",
    "technicalExplanation": "Em uma aproximação de camada única, o deslocamento UV é proporcional a Vxy/Vz em espaço tangente e à altura amostrada. O sinal depende de o mapa representar altura ou profundidade. Diferentemente de displacement, não altera silhueta ou colisão; a divisão por Vz fica mal condicionada em ângulos rasantes. POM adiciona busca por camadas e refinamento da interseção, com custo maior.",
    "howItWorks": "Construa a base tangente, transforme a direção para a câmera e desloque UVs com uma escala limitada. O exemplo fixa a convenção de profundidade positiva para dentro e aplica um limite de denominador; não inclui auto-oclusão.",
    "problemsSolved": [
      "Como sugerir relevo em tijolos sem adicionar polígonos?",
      "Como dar profundidade aparente a sulcos em uma superfície plana?"
    ],
    "whenToUse": [
      "Detalhes pequenos em superfícies relativamente planas.",
      "Materiais em que a silhueta não precisa mudar."
    ],
    "whenNotToUse": [
      "Rochas vistas de perfil ou relevo que participa de colisões.",
      "Ângulos rasantes com grandes amplitudes e sem controle de artefatos."
    ],
    "advantages": [
      "Adiciona profundidade aparente com custo reduzido.",
      "Reutiliza mapas de altura existentes."
    ],
    "limitations": [
      "Não modifica geometria, sombra real ou silhueta.",
      "Pode expor UVs fora do domínio e distorcer em ângulos rasantes."
    ],
    "applications": [
      "Paredes de tijolos",
      "Sulcos e pavimentos"
    ],
    "technologies": [
      "GLSL",
      "WebGL"
    ],
    "libraries": [
      {
        "name": "LearnOpenGL examples",
        "url": "https://github.com/JoeyDeVries/LearnOpenGL",
        "ecosystem": "OpenGL / C++"
      }
    ],
    "codeExample": "// Node.js: offset mapping de uma camada; profundidade positiva para dentro.\nfunction parallax(uv, viewTangent, depth, scale=0.04) {\n  const [vx,vy,vz] = viewTangent;\n  const denominator = Math.max(vz, 0.15);\n  return [uv[0]-vx/denominator*depth*scale, uv[1]-vy/denominator*depth*scale];\n}\nconst original=[0.5,0.5];\nconst frontal=parallax(original,[0,0,1],0.8);\nif (frontal[0]!==0.5 || frontal[1]!==0.5) throw new Error(\"Visão frontal deslocada\");\nconsole.log({frontal, oblique:parallax(original,[0.6,0,0.8],0.8)});",
    "visualDemoKey": "surface-relief",
    "aiKeywords": [
      "height map",
      "tangent space",
      "UV offset",
      "POM"
    ],
    "aiCaveats": [
      "Não prometer mudança de silhueta ou colisão.",
      "Não chamar offset de uma amostra de Parallax Occlusion Mapping."
    ],
    "tags": [
      "shaders",
      "relevo",
      "texturas"
    ],
    "references": [
      {
        "title": "Parallax Mapping",
        "url": "https://learnopengl.com/Advanced-Lighting/Parallax-Mapping",
        "kind": "article",
        "sourceName": "Joey de Vries / LearnOpenGL",
        "verified": true
      }
    ],
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Parallax Mapping para responder ao problema: Como sugerir relevo em tijolos sem adicionar polígonos? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Parallax Mapping no contexto de paredes de tijolos. Declare a convenção altura/profundidade e a base TBN. Entregue offset mapping primeiro; compare depois POM com orçamento de camadas, limites de UV e tratamento de ângulos rasantes. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "vertex-shader",
    "name": "Vertex Shader",
    "ptName": "Shader de vértices",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnologia",
    "complexity": "basico",
    "summary": "Estágio programável da GPU que calcula a posição em clip space e atributos a interpolar para a rasterização.",
    "technicalExplanation": "Em uma transformação convencional, pclip=P·V·M·plocal. A divisão por w ocorre após o estágio de vértices, não deve ser antecipada de forma incompatível com o clipping. Deformar posições sem atualizar normais gera iluminação incoerente; deformar só na GPU deixa bounding volumes e consultas de CPU desatualizados. Um fragment shader trata fragmentos candidatos e não equivale simplesmente a um programa por pixel final.",
    "howItWorks": "Leia atributos, deforme em um espaço declarado e projete para clip space. O exemplo cria um ShaderMaterial WebGL completo com onda no eixo Y, normal analítica e transformação de cor de saída. A construção é executável sem renderer; compilar e observar o resultado exige um contexto WebGLRenderer e uma malha com segmentos suficientes.",
    "problemsSolved": [
      "Como animar ondulação sem reenviar todos os vértices a cada quadro?",
      "Como preservar normais coerentes ao deformar uma superfície?"
    ],
    "whenToUse": [
      "Vento em vegetação e ondas de malhas.",
      "Transformações e atributos por vértice."
    ],
    "whenNotToUse": [
      "Criação de nova topologia em um estágio que apenas processa vértices existentes.",
      "Quando a CPU precisa da geometria deformada e não há espelho do cálculo."
    ],
    "advantages": [
      "Paraleliza transformações na GPU.",
      "Reduz tráfego de atualizações de posição pela CPU."
    ],
    "limitations": [
      "Detalhes de deformação dependem da tesselação.",
      "Exige sincronizar normais, limites e consultas quando necessário."
    ],
    "applications": [
      "Deformação de superfícies",
      "Vento em vegetação"
    ],
    "technologies": [
      "GLSL",
      "WGSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js ESM, dependência: three. Use o shader em um plano XZ. Construção headless; sem renderização GPU.\nimport {ShaderMaterial} from \"three\";\nconst material=new ShaderMaterial({\n  uniforms:{time:{value:1}},\n  vertexShader:`\n    uniform float time;\n    varying vec3 vNormalView;\n    void main() {\n      vec3 p=position;\n      float phase=2.0*p.x-1.5*time;\n      p.y+=0.2*sin(phase);\n      vec3 n=normalize(vec3(-0.4*cos(phase),1.0,0.0));\n      vNormalView=normalize(normalMatrix*n);\n      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);\n    }\n  `,\n  fragmentShader:`\n    varying vec3 vNormalView;\n    void main() {\n      vec3 n=normalize(vNormalView);\n      float light=0.2+0.8*max(dot(n,normalize(vec3(0.5,1.0,1.0))),0.0);\n      gl_FragColor=vec4(vec3(0.1,0.4,0.6)*light,1.0);\n      #include <tonemapping_fragment>\n      #include <colorspace_fragment>\n    }\n  `\n});\nconst phase=2*0.3-1.5*material.uniforms.time.value;\nconst normal=[-0.4*Math.cos(phase),1,0],length=Math.hypot(...normal);\nif(!material.vertexShader.includes(\"gl_Position\")||Math.abs(Math.hypot(...normal.map(x=>x/length))-1)>1e-12)throw new Error(\"Configuração inválida\");\nconsole.log({time:material.uniforms.time.value,normal:normal.map(x=>x/length)});\nmaterial.dispose();",
    "aiKeywords": [
      "clip space",
      "MVP",
      "vertex attributes",
      "deformation"
    ],
    "aiCaveats": [
      "ShaderMaterial de GLSL pertence ao WebGLRenderer; não assumir compatibilidade direta com WebGPURenderer.",
      "Um shader não altera automaticamente colisores da CPU."
    ],
    "tags": [
      "gpu",
      "shaders",
      "animação",
      "grama"
    ],
    "references": [
      {
        "title": "ShaderMaterial",
        "url": "https://threejs.org/docs/pages/ShaderMaterial.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL",
      "WGSL"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Vertex Shader para responder ao problema: Como animar ondulação sem reenviar todos os vértices a cada quadro? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Vertex Shader no contexto de deformação de superfícies. Declare espaços local, mundial, view e clip; apresente primeiro um núcleo matemático testável e depois a integração GLSL ou WGSL. Atualize normais e bounding volumes para a amplitude máxima. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "image-based-lighting",
    "name": "Image-Based Lighting",
    "ptName": "Iluminação baseada em imagens",
    "acronym": "IBL",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Estima a luz incidente de várias direções usando um ambiente radiométrico, frequentemente uma imagem HDR.",
    "technicalExplanation": "A equação de renderização integra radiância incidente vezes BRDF e cosseno sobre o hemisfério. IBL usa um mapa direcional como aproximação dessa radiância. Pré-filtragem por rugosidade e uma LUT de integração especular permitem aproximações em tempo real. Um ambiente distante não contém paralaxe local nem resolve oclusão geométrica; definir apenas o background não necessariamente ilumina os materiais.",
    "howItWorks": "Converta o ambiente para uma representação amostrável, pré-filtre para a BRDF e atribua-o à iluminação da cena. O exemplo integra uma irradiância hemisférica por quadratura de ângulo sólido para um ambiente uniforme, verificando E=πL.",
    "problemsSolved": [
      "Como dar reflexos coerentes de um estúdio em metal e verniz?",
      "Como iluminar um objeto com informação de um panorama HDR?"
    ],
    "whenToUse": [
      "Visualização de produtos com ambiente distante.",
      "Iluminação ambiente e reflexos em materiais PBR."
    ],
    "whenNotToUse": [
      "Quando se exige paralaxe precisa de objetos próximos no reflexo.",
      "Como substituto de todas as sombras locais de contato."
    ],
    "advantages": [
      "Captura iluminação complexa em uma imagem.",
      "Pré-filtragem amortiza a integração por pixel."
    ],
    "limitations": [
      "Ambiente distante ignora variação espacial.",
      "HDRI mal orientado ou com exposição errada distorce o material."
    ],
    "applications": [
      "Iluminação de produtos",
      "Ambientes HDR"
    ],
    "technologies": [
      "Three.js",
      "HDR",
      "PMREM"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: quadratura determinística de irradiância difusa de um ambiente uniforme.\nconst radiance=2, nTheta=128, nPhi=256;\nconst dt=(Math.PI/2)/nTheta, dp=2*Math.PI/nPhi;\nlet irradiance=0;\nfor (let i=0;i<nTheta;i++) {\n  const theta=(i+0.5)*dt;\n  for (let j=0;j<nPhi;j++) irradiance+=radiance*Math.cos(theta)*Math.sin(theta)*dt*dp;\n}\nif (Math.abs(irradiance-Math.PI*radiance)>0.001) throw new Error(\"Integral incorreta\");\nconsole.log({irradiance, expected:Math.PI*radiance});",
    "aiKeywords": [
      "environment map",
      "irradiance",
      "PMREM",
      "HDRI"
    ],
    "aiCaveats": [
      "Não aplicar gamma em dados de radiância linear antes da integração.",
      "Pré-filtragem precisa corresponder ao modelo especular usado."
    ],
    "tags": [
      "iluminação",
      "pbr",
      "ambiente",
      "luz"
    ],
    "references": [
      {
        "title": "PMREMGenerator",
        "url": "https://threejs.org/docs/pages/PMREMGenerator.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "masteryStatus": "conheco",
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Image-Based Lighting para responder ao problema: Como dar reflexos coerentes de um estúdio em metal e verniz? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Image-Based Lighting no contexto de iluminação de produtos. Use radiância linear HDR, orientação explícita e PMREM adequado ao renderer. Compare ambiente uniforme com E=πL e separe background, iluminação e sombras locais. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "tone-mapping",
    "name": "Tone Mapping",
    "ptName": "Mapeamento tonal",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "summary": "Comprime luminâncias de uma cena HDR para a faixa de apresentação do dispositivo preservando uma aparência controlada.",
    "technicalExplanation": "Exposição escala valores scene-linear antes da curva tonal. Uma curva simples de Reinhard usa x/(1+x), mantendo valores não negativos abaixo de 1. O mapeamento tonal e a função de transferência de saída, como sRGB, são etapas distintas; aplicá-los duas vezes reduz contraste ou altera cor. Curvas aplicadas por canal podem modificar saturação e matiz.",
    "howItWorks": "Acumule luz em espaço linear, aplique exposição e uma curva escolhida, e converta para o espaço de apresentação uma única vez. O exemplo mostra Reinhard e codificação sRGB explicitamente, sem confundi-los com uma implementação ACES.",
    "problemsSolved": [
      "Como exibir reflexos muito brilhantes sem cortar todos para branco?",
      "Como ajustar exposição preservando detalhes nos médios tons?"
    ],
    "whenToUse": [
      "Renderização HDR exibida em tela SDR.",
      "Comparação de exposições e controle de altas luzes."
    ],
    "whenNotToUse": [
      "Em texturas de dados como normais, profundidade e roughness.",
      "Sobre uma imagem já mapeada, sem conhecer seu espaço de cor."
    ],
    "advantages": [
      "Comprime ampla faixa dinâmica.",
      "Oferece controle de exposição consistente."
    ],
    "limitations": [
      "Não recupera informação já saturada.",
      "Curvas diferentes alteram contraste e aparência de materiais."
    ],
    "applications": [
      "Apresentação de cenas HDR",
      "Pós-processamento"
    ],
    "technologies": [
      "Three.js",
      "Linear-sRGB"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: exemplo SDR com Reinhard por canal e transferência sRGB.\nconst reinhard = x => x/(1+x);\nconst toSRGB = x => x<=0.0031308 ? 12.92*x : 1.055*x**(1/2.4)-0.055;\nfunction display(hdr, exposure=1) {\n  return hdr.map(x => toSRGB(reinhard(Math.max(0,x*exposure))));\n}\nconst rgb=display([0.18,2,10]);\nif (!rgb.every(x => x>=0 && x<=1) || reinhard(0)!==0) throw new Error(\"Faixa inválida\");\nconsole.log(rgb);",
    "visualDemoKey": "tone-mapping",
    "aiKeywords": [
      "exposure",
      "HDR",
      "Reinhard",
      "output transform"
    ],
    "aiCaveats": [
      "Tone mapping não é correção gamma.",
      "Uma curva filmic aproximada não equivale ao pipeline ACES completo."
    ],
    "tags": [
      "renderização",
      "cor",
      "hdr",
      "fogo",
      "luz"
    ],
    "references": [
      {
        "title": "Tone mapping functions — Three.js implementation",
        "url": "https://github.com/mrdoob/three.js/blob/dev/src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js",
        "kind": "repo",
        "sourceName": "Three.js",
        "verified": true
      },
      {
        "title": "Color Management",
        "url": "https://threejs.org/manual/pages/color-management.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Tone Mapping para responder ao problema: Como exibir reflexos muito brilhantes sem cortar todos para branco? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Tone Mapping no contexto de apresentação de cenas hdr. Declare scene-linear e output color space, aplique exposição antes da curva e uma única transferência de saída. Teste preto, cinza médio e altas luzes; identifique a curva pelo nome real. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "screen-space-reflections",
    "name": "Screen Space Reflections",
    "ptName": "Reflexos em espaço de tela",
    "acronym": "SSR",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "publicado",
    "summary": "Reconstrói reflexos procurando interseções de raios refletidos em buffers de profundidade e cor da imagem atual.",
    "technicalExplanation": "A posição reconstruída e a normal definem um raio refletido, que é projetado e comparado à profundidade da cena. A espessura aproximada e o tamanho do passo afetam vazamentos e perdas de interseções. A técnica só conhece superfícies representadas nos buffers; não pode recuperar objetos fora da tela ou escondidos atrás da primeira camada. Histórico temporal reduz ruído, mas pode gerar ghosting.",
    "howItWorks": "Renderize profundidade, normais e cor, percorra o raio em espaço adequado e combine o resultado por confiança com um fallback de ambiente. Pendência: validar um passe com reconstrução de profundidade, resize e câmera em movimento; exemplo executável ainda não aprovado.",
    "problemsSolved": [
      "Como refletir elementos dinâmicos visíveis na tela sem ray tracing completo?",
      "Como melhorar reflexos de um piso usando buffers já renderizados?"
    ],
    "whenToUse": [
      "Reflexos suplementares com fallback para ambiente.",
      "Superfícies lisas onde as limitações de visibilidade são aceitáveis."
    ],
    "whenNotToUse": [
      "Espelhos que precisam mostrar conteúdo fora da câmera.",
      "Como única fonte de reflexão em uma apresentação com enquadramentos variados."
    ],
    "advantages": [
      "Reutiliza buffers da imagem.",
      "Inclui objetos dinâmicos presentes no enquadramento."
    ],
    "limitations": [
      "Falta informação fora da tela e atrás de superfícies.",
      "Validação temporal e visual do passe ainda pendente."
    ],
    "applications": [
      "Reflexos de pisos",
      "Água em tempo real"
    ],
    "technologies": [
      "WebGL",
      "G-buffer",
      "Postprocessing"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Ray marching em uma linha do depth buffer. Câmera em (0,0) olhando para +z.\nconst WIDTH = 256, FOCAL = 1; // pixel -> x/z entre -1 e 1\nconst toPixel = (x, z) => Math.floor(((x / z) * FOCAL * 0.5 + 0.5) * WIDTH);\n// Cena: parede em z = 10 e uma caixa entre x = 1 e x = 2, com a face da frente em z = 6.\nconst depth = Float64Array.from({ length: WIDTH }, (_, i) => {\n  const slope = (((i + 0.5) / WIDTH) * 2 - 1) / FOCAL;\n  const x = slope * 6;\n  return x >= 1 && x <= 2 ? 6 : 10;\n});\nfunction reflectRay(origin, direction, { steps = 200, stride = 0.05, thickness = 0.2 } = {}) {\n  for (let i = 1; i <= steps; i++) {\n    const x = origin[0] + direction[0] * stride * i;\n    const z = origin[1] + direction[1] * stride * i;\n    const pixel = toPixel(x, z);\n    if (z <= 0 || pixel < 0 || pixel >= WIDTH) return { hit: false, reason: 'fora da tela' };\n    const behind = z - depth[pixel];\n    // Só conta se o raio passou logo atrás da superfície; longe demais, ela pode estar só na frente.\n    if (behind >= 0 && behind <= thickness) return { hit: true, pixel, x, z };\n  }\n  return { hit: false, reason: 'sem interseção' };\n}\nconst unit = (x, z) => [x / Math.hypot(x, z), z / Math.hypot(x, z)];\n// Um raio que parte de (0, 4) para a direita e para o fundo encontra a face da caixa.\nconst box = reflectRay([0, 4], unit(1.5, 2));\n// Um raio que volta para a câmera sai do buffer: use probe ou cubemap como reserva.\nconst lost = reflectRay([0, 4], unit(3, -1));\nif (!box.hit || Math.abs(box.z - 6) > 0.1 || lost.hit) throw new Error('Interseção incorreta');\nconsole.log({ hitX: box.x.toFixed(2), hitZ: box.z.toFixed(2), fallback: lost.reason });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "depth buffer",
      "ray marching",
      "reflection",
      "screen space"
    ],
    "aiCaveats": [
      "Não inventar geometria ausente dos buffers.",
      "Não apresentar SSRPass de WebGL como passe universal para WebGPU."
    ],
    "tags": [
      "reflexos",
      "pós-processamento",
      "água"
    ],
    "references": [
      {
        "title": "SSRNode",
        "url": "https://threejs.org/docs/pages/SSRNode.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Screen Space Reflections para responder ao problema: Como refletir elementos dinâmicos visíveis na tela sem ray tracing completo? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Screen Space Reflections no contexto de reflexos de pisos. Reconstrua posições com a convenção real do depth buffer, use espessura e orçamento explícitos e combine com IBL. Teste saída da tela, desoclusão e movimento; mantenha o status editorial em validação. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "path-tracing",
    "name": "Path Tracing",
    "ptName": "Traçado de caminhos",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "algoritmo",
    "complexity": "avancado",
    "editorialStatus": "publicado",
    "summary": "Estima o transporte de luz integrando caminhos estocásticos de espalhamento entre câmera, superfícies e emissores.",
    "technicalExplanation": "Cada amostra contribui com radiância ponderada por fatores BSDF, cossenos e densidades de probabilidade. Amostragem de luz direta e multiple importance sampling reduzem variância. Russian roulette com reponderação pode encerrar caminhos sem introduzir o viés de um corte arbitrário. Um limite fixo de bounces e um denoiser podem introduzir viés; descrever todo path tracer como estritamente não enviesado é incorreto.",
    "howItWorks": "Gere raios de câmera, interseccione a cena, acumule emissão e amostre novos eventos da BSDF. Acumule amostras lineares e estime erro. Pendência: reproduzir um integrador mínimo com emissor de área e comparar convergência antes de disponibilizar código.",
    "problemsSolved": [
      "Como incluir reflexões indiretas entre objetos sem assar a iluminação?",
      "Como criar uma imagem de referência para comparar aproximações em tempo real?"
    ],
    "whenToUse": [
      "Render de referência e visualização progressiva.",
      "Cenas onde precisão de transporte justifica ruído inicial."
    ],
    "whenNotToUse": [
      "Meta rígida de baixa latência em hardware sem orçamento de raios.",
      "Quando não há estratégia para convergência e mudanças de câmera."
    ],
    "advantages": [
      "Representa múltiplos eventos de transporte em um mesmo integrador.",
      "Erro amostral pode ser estudado por convergência."
    ],
    "limitations": [
      "Ruído reduz lentamente, tipicamente com raiz do número de amostras.",
      "Integrador e teste quantitativo desta entrada ainda pendentes."
    ],
    "applications": [
      "Renderização de referência",
      "Visualização progressiva"
    ],
    "technologies": [
      "WebGPU",
      "Ray tracing"
    ],
    "libraries": [
      {
        "name": "three-gpu-pathtracer",
        "url": "https://github.com/gkjohnson/three-gpu-pathtracer",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Teste da fornalha: dentro de uma esfera difusa fechada, que emite Le e tem albedo rho,\n// a radiância exata em qualquer direção é Le / (1 - rho).\nlet state = 7;\nconst random = () => {\n  state = (state + 0x6d2b79f5) | 0;\n  let t = Math.imul(state ^ (state >>> 15), 1 | state);\n  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;\n  return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32;\n};\nconst normalize = v => { const l = Math.hypot(...v); return v.map(x => x / l); };\nconst dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\n// Ponto uniforme na esfera; somado à normal, dá uma direção com densidade cos/pi.\nfunction onSphere() {\n  const z = 1 - 2 * random(), a = 2 * Math.PI * random(), r = Math.sqrt(1 - z * z);\n  return [r * Math.cos(a), r * Math.sin(a), z];\n}\nfunction trace(origin, direction, Le, rho) {\n  let radiance = 0, throughput = 1;\n  for (;;) {\n    // Interseção com a esfera unitária, vista de dentro.\n    const b = dot(origin, direction);\n    const t = -b + Math.sqrt(b * b - dot(origin, origin) + 1);\n    const hit = normalize(origin.map((v, i) => v + t * direction[i]));\n    radiance += throughput * Le;\n    throughput *= rho; // BRDF · cos / pdf = (rho/pi) · cos / (cos/pi) = rho\n    // Roleta russa: encerra sem viés, dividindo pela chance de continuar.\n    const survive = Math.min(0.95, throughput);\n    if (random() >= survive) return radiance;\n    throughput /= survive;\n    const n = hit.map(v => -v);\n    direction = normalize(onSphere().map((v, i) => v + n[i]));\n    origin = hit.map(v => v * (1 - 1e-9));\n  }\n}\nconst samples = 100000, Le = 1, rho = 0.5;\nlet sum = 0;\nfor (let i = 0; i < samples; i++) sum += trace([0.2, 0.1, 0], onSphere(), Le, rho);\nconst estimate = sum / samples, exact = Le / (1 - rho);\nif (Math.abs(estimate - exact) > 0.02) throw new Error(`Estimador enviesado: ${estimate}`);\nconsole.log({ estimate: estimate.toFixed(3), exact });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "Monte Carlo",
      "BSDF",
      "PDF",
      "global illumination"
    ],
    "aiCaveats": [
      "Não prometer ausência de viés com clamp de fireflies ou limite fixo de bounces.",
      "Acumulação precisa reiniciar quando câmera ou cena mudam."
    ],
    "tags": [
      "renderização",
      "luz"
    ],
    "references": [
      {
        "title": "Path Tracing",
        "url": "https://pbr-book.org/4ed/Light_Transport_I_Surface_Reflection/Path_Tracing",
        "kind": "article",
        "sourceName": "Physically Based Rendering",
        "verified": true
      }
    ],
    "masteryStatus": "quero_aprender",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Path Tracing para responder ao problema: Como incluir reflexões indiretas entre objetos sem assar a iluminação? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Path Tracing no contexto de renderização de referência. Implemente acumulação linear, PDFs explícitas, amostragem direta e Russian roulette corretamente reponderada. Compare média e variância em cena simples; declare cortes, clamps e vieses. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "spring-damper-system",
    "name": "Spring-Damper System",
    "ptName": "Sistema massa-mola-amortecedor",
    "categorySlug": "fisica-simulacoes",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "summary": "Combina força restauradora proporcional à deformação com dissipação proporcional à velocidade relativa.",
    "technicalExplanation": "Para um grau de liberdade, m x''+c x'+k x=Fexterna, com k em N/m e c em N·s/m. A razão de amortecimento é ζ=c/(2√km); valores abaixo, iguais ou acima de 1 definem regimes subamortecido, crítico e superamortecido. Rigidez alta cria uma escala temporal curta, exigindo subpassos ou integração apropriada. Suspensão real inclui curso limitado, pré-carga e forças unilaterais no contato.",
    "howItWorks": "Meça deslocamento em relação ao repouso e velocidade relativa, calcule −kx−cv e integre com dt fixo. O exemplo simula oscilação sem gravidade ao redor do equilíbrio; Euler semi-implícito é adequado apenas para os parâmetros e dt escolhidos.",
    "problemsSolved": [
      "Como fazer uma suspensão oscilar e dissipar energia depois de um impacto?",
      "Como suavizar movimento de câmera sem uma interpolação dependente do FPS?"
    ],
    "whenToUse": [
      "Suspensão simplificada e movimento secundário.",
      "Câmeras e interfaces com resposta física parametrizada."
    ],
    "whenNotToUse": [
      "Molas arbitrariamente rígidas com passo temporal grande.",
      "Previsão estrutural sem modelo constitutivo e integrador validados."
    ],
    "advantages": [
      "Parâmetros com interpretação física.",
      "Permite ajustar frequência e amortecimento separadamente."
    ],
    "limitations": [
      "Integração inadequada injeta energia.",
      "Mola linear não representa batentes e amortecimento não linear automaticamente."
    ],
    "applications": [
      "Suspensão de veículos",
      "Movimento secundário"
    ],
    "technologies": [
      "Rapier",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "Rapier",
        "url": "https://github.com/dimforge/rapier.js",
        "ecosystem": "JavaScript / WebAssembly"
      }
    ],
    "codeExample": "// Node.js: oscilador de 250 kg em torno do equilíbrio, sem gravidade.\nconst mass=250, stiffness=18000, damping=2200, dt=1/240;\nlet x=0.2, velocity=0;\nconst initialEnergy=0.5*stiffness*x*x;\nfor (let i=0;i<2400;i++) {\n  const force=-stiffness*x-damping*velocity;\n  velocity+=force/mass*dt;\n  x+=velocity*dt;\n}\nconst energy=0.5*mass*velocity**2+0.5*stiffness*x*x;\nif (!Number.isFinite(x) || energy>=initialEnergy || Math.abs(x)>0.001) throw new Error(\"Instabilidade\");\nconsole.log({x,velocity,energy,zeta:damping/(2*Math.sqrt(mass*stiffness))});",
    "visualDemoKey": "spring-damper",
    "aiKeywords": [
      "Hooke",
      "damping ratio",
      "suspension",
      "semi-implicit Euler"
    ],
    "aiCaveats": [
      "Não usar velocidade absoluta do chassi se o solo também se move.",
      "Rigidez numérica não desaparece por usar timestep fixo."
    ],
    "tags": [
      "física",
      "suspensão",
      "veículos",
      "tecido"
    ],
    "references": [
      {
        "title": "Spring Physics",
        "url": "https://gafferongames.com/post/spring_physics/",
        "kind": "article",
        "sourceName": "Glenn Fiedler",
        "verified": true
      }
    ],
    "isFavorite": true,
    "masteryStatus": "estudando",
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "aiBasicPrompt": "Use Spring-Damper System para responder ao problema: Como fazer uma suspensão oscilar e dissipar energia depois de um impacto? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Spring-Damper System no contexto de suspensão de veículos. Declare massa suspensa, curso, k, c, dt e unidades SI. Modele batentes e força unilateral separadamente e compare energia e resposta ao degrau em mais de um dt. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "rigid-body-dynamics",
    "name": "Rigid Body Dynamics",
    "ptName": "Dinâmica de corpos rígidos",
    "categorySlug": "fisica-simulacoes",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "summary": "Descreve translação e rotação de sólidos cuja deformação é desprezada, incluindo resposta a forças, torques e contatos.",
    "technicalExplanation": "A translação segue F=ma; a rotação geral usa tensor de inércia e inclui ω×Iω quando expressa no referencial apropriado. Impulsos mudam momento linear e angular instantaneamente. Massa, centro de massa e distribuição de inércia são propriedades distintas. Malha visual não é o colisor: um solver de contatos resolve restrições aproximadas com número finito de iterações.",
    "howItWorks": "Acumule forças e torques, integre velocidades e orientações, detecte contatos e resolva impulsos ou restrições. O exemplo reduz o problema a um corpo plano sob impulso excêntrico e demonstra a mudança dos dois momentos, sem implementar um motor completo.",
    "problemsSolved": [
      "Como fazer uma caixa tombar quando recebe um impacto fora do centro?",
      "Como diferenciar um objeto pesado de um objeto com grande resistência à rotação?"
    ],
    "whenToUse": [
      "Veículos, projéteis e objetos sólidos interativos.",
      "Colisões em que deformação é secundária."
    ],
    "whenNotToUse": [
      "Tecidos, gelatina ou deformação plástica como efeito central.",
      "Quando a geometria de colisão não pode ser aproximada pelo motor escolhido."
    ],
    "advantages": [
      "Poucos graus de liberdade por objeto.",
      "Motores maduros oferecem contatos, juntas e repouso."
    ],
    "limitations": [
      "Contato e atrito são aproximações discretas.",
      "Razões extremas de massa e escala prejudicam estabilidade."
    ],
    "applications": [
      "Simulação de objetos sólidos",
      "Chassis de veículos"
    ],
    "technologies": [
      "Rapier",
      "WebAssembly"
    ],
    "libraries": [
      {
        "name": "Rapier",
        "url": "https://github.com/dimforge/rapier.js",
        "ecosystem": "JavaScript / WebAssembly"
      }
    ],
    "codeExample": "// Node.js: impulso em um corpo rígido plano, coordenadas em metros e kg.\nconst mass=2, width=2, height=1;\nconst inertia=mass*(width*width+height*height)/12;\nconst body={vx:0,vy:0,omega:0};\nfunction impulse(jx,jy,rx,ry) {\n  body.vx+=jx/mass; body.vy+=jy/mass;\n  body.omega+=(rx*jy-ry*jx)/inertia;\n}\nimpulse(0,4,1,0);\nif (body.vy!==2 || Math.abs(body.omega-4/inertia)>1e-12) throw new Error(\"Momento incorreto\");\nconsole.log(body);",
    "aiKeywords": [
      "mass",
      "inertia tensor",
      "angular momentum",
      "impulse"
    ],
    "aiCaveats": [
      "Mover diretamente a malha não aplica uma força ao corpo.",
      "Não escalar visualmente um colisor sem atualizar massa e inércia."
    ],
    "tags": [
      "física",
      "corpos-rígidos",
      "colisão"
    ],
    "references": [
      {
        "title": "Rigid-bodies",
        "url": "https://rapier.rs/docs/user_guides/javascript/rigid_bodies/",
        "kind": "docs",
        "sourceName": "Rapier",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Rigid Body Dynamics para responder ao problema: Como fazer uma caixa tombar quando recebe um impacto fora do centro? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Rigid Body Dynamics no contexto de simulação de objetos sólidos. Separe corpo, colisor e malha; declare centro de massa e inércia. Verifique impulso central e excêntrico com conservação de momento e use solver existente para contato geral. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "raycast-suspension",
    "name": "Raycast Suspension",
    "ptName": "Suspensão por raycast",
    "categorySlug": "fisica-simulacoes",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "summary": "Aproxima o contato de cada roda por uma consulta de raio e aplica uma força de suspensão ao chassi no ponto correspondente.",
    "technicalExplanation": "O comprimento do raio atingido menos o raio da roda estima a distância do cubo ao solo ao longo do eixo da suspensão. A compressão é o repouso menos o comprimento atual, limitada ao curso. O amortecimento usa a velocidade relativa projetada no eixo; velocidade do ponto inclui ω×r. A força deve ser aplicada fora do centro para gerar torque. Um raio não representa a área de contato nem consegue vencer todo degrau estreito.",
    "howItWorks": "Lance um raio por roda excluindo o próprio chassi, determine compressão e velocidade relativa e aplique mola e amortecimento apenas com contato. O exemplo calcula uma única força axial para chão horizontal, sem modelar tração lateral ou pneu.",
    "problemsSolved": [
      "Como simular quatro suspensões independentes sem quatro rodas físicas completas?",
      "Como gerar rolagem do chassi a partir de compressões diferentes?"
    ],
    "whenToUse": [
      "Jogos de veículos com contato aproximado e orçamento reduzido.",
      "Protótipos de suspensão com ajuste individual por roda."
    ],
    "whenNotToUse": [
      "Validação de pneus ou tráfego sobre degraus menores que a roda.",
      "Contato lateral detalhado de rodas com obstáculos."
    ],
    "advantages": [
      "Poucas consultas e restrições por veículo.",
      "Curso e amortecimento fáceis de inspecionar."
    ],
    "limitations": [
      "Raios não representam volume ou mancha do pneu.",
      "Atrito, tração e batentes precisam de modelos adicionais."
    ],
    "applications": [
      "Veículos off-road simplificados",
      "Protótipos de dinâmica veicular"
    ],
    "technologies": [
      "Rapier",
      "Raycaster"
    ],
    "libraries": [
      {
        "name": "Rapier",
        "url": "https://github.com/dimforge/rapier.js",
        "ecosystem": "JavaScript / WebAssembly"
      }
    ],
    "codeExample": "// Node.js: núcleo de força de uma roda em chão horizontal; não é solver veicular completo.\nfunction wheelForce(hitDistance, wheelRadius, restLength, relativeSpeed, k, c) {\n  if (hitDistance === null) return 0;\n  const length=Math.max(0,hitDistance-wheelRadius);\n  if (length>restLength) return 0;\n  const compression=restLength-length;\n  // relativeSpeed positivo significa alongamento da suspensão.\n  return Math.max(0,k*compression-c*relativeSpeed);\n}\nconst grounded=wheelForce(0.7,0.35,0.5,-0.2,20000,2000);\nif (grounded<=0 || wheelForce(null,0.35,0.5,0,20000,2000)!==0) throw new Error(\"Contato incorreto\");\nconsole.log({normalForce:grounded});",
    "aiKeywords": [
      "wheel raycast",
      "suspension travel",
      "contact point",
      "vehicle controller"
    ],
    "aiCaveats": [
      "Não chamar o resultado de modelo de pneu Pacejka.",
      "Aplicar toda força no centro elimina parte essencial do torque de rolagem."
    ],
    "tags": [
      "física",
      "veículos",
      "suspensão"
    ],
    "references": [
      {
        "title": "DynamicRayCastVehicleController",
        "url": "https://rapier.rs/javascript3d/classes/DynamicRayCastVehicleController.html",
        "kind": "docs",
        "sourceName": "Rapier",
        "verified": true
      }
    ],
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Raycast Suspension para responder ao problema: Como simular quatro suspensões independentes sem quatro rodas físicas completas? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Raycast Suspension no contexto de veículos off-road simplificados. Use quatro consultas que excluam o chassi, calcule velocidade de cada ponto e aplique forças nos contatos. Separe suspensão de atrito/tração, limite curso e valide repouso mg e degraus. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "continuous-collision-detection",
    "name": "Continuous Collision Detection",
    "ptName": "Detecção contínua de colisões",
    "acronym": "CCD",
    "categorySlug": "fisica-simulacoes",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "summary": "Procura colisões ao longo do movimento entre estados para reduzir atravessamentos que testes discretos podem perder.",
    "technicalExplanation": "Em vez de testar apenas as poses extremas, CCD estima o primeiro tempo de impacto (TOI) de volumes em movimento. Sweeps lineares tratam trajetória translacional; rotação exige limites ou algoritmos adicionais. Habilitar CCD em um motor não garante tratamento exato de todo movimento, forma e rotação, e aumenta o custo das consultas.",
    "howItWorks": "Construa um volume varrido para obter candidatos, calcule TOI e avance ou limite o movimento até o contato. O exemplo resolve analiticamente uma esfera cruzando um plano, um caso simples em que a colisão discreta final seria tardia.",
    "problemsSolved": [
      "Como impedir que um projétil atravesse uma parede fina entre quadros?",
      "Como encontrar o instante de primeiro contato em um deslocamento rápido?"
    ],
    "whenToUse": [
      "Corpos rápidos ou pequenos em relação ao passo da simulação.",
      "Movimentos nos quais tunneling é perceptível."
    ],
    "whenNotToUse": [
      "Em todos os corpos lentos sem medir o custo.",
      "Como solução de sobreposição inicial ou solver de contato ruim."
    ],
    "advantages": [
      "Reduz tunneling.",
      "Pode fornecer um tempo de impacto além do teste booleano."
    ],
    "limitations": [
      "Mais caro que detecção discreta.",
      "Rotação rápida e geometrias complexas continuam exigindo cuidado."
    ],
    "applications": [
      "Projéteis rápidos",
      "Prevenção de tunneling"
    ],
    "technologies": [
      "Rapier",
      "Swept volumes"
    ],
    "libraries": [
      {
        "name": "Rapier",
        "url": "https://github.com/dimforge/rapier.js",
        "ecosystem": "JavaScript / WebAssembly"
      }
    ],
    "codeExample": "// Node.js: TOI de esfera à direita de um plano x=0, em movimento linear.\nfunction spherePlaneTOI(x0, vx, radius, dt) {\n  if (x0<=radius) return 0; // Contato ou sobreposição inicial.\n  if (vx>=0) return null;\n  const toi=(radius-x0)/vx;\n  return toi>=0 && toi<=dt ? toi : null;\n}\nconst toi=spherePlaneTOI(10,-1000,0.1,1/60);\nif (toi===null || Math.abs(toi-0.0099)>1e-12) throw new Error(\"TOI incorreto\");\nconsole.log({toi, centerAtImpact:10-1000*toi});",
    "aiKeywords": [
      "time of impact",
      "sweep",
      "tunneling",
      "conservative advancement"
    ],
    "aiCaveats": [
      "Não confundir CCD com aumentar a frequência de renderização.",
      "Habilitação e limites dependem do motor e devem ser verificados."
    ],
    "tags": [
      "colisão",
      "física",
      "tempo"
    ],
    "references": [
      {
        "title": "Rigid-bodies — Continuous collision detection",
        "url": "https://rapier.rs/docs/user_guides/javascript/rigid_bodies/#continuous-collision-detection",
        "kind": "docs",
        "sourceName": "Rapier",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Continuous Collision Detection para responder ao problema: Como impedir que um projétil atravesse uma parede fina entre quadros? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Continuous Collision Detection no contexto de projéteis rápidos. Declare formas, translação e rotação suportadas. Teste parede fina, movimento tangencial e sobreposição inicial, separando detecção TOI de resolução de contato. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "gerstner-waves",
    "name": "Gerstner Waves",
    "ptName": "Ondas de Gerstner",
    "categorySlug": "particulas-fluidos",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "summary": "Descreve ondas trocoidais deslocando pontos horizontal e verticalmente, produzindo cristas mais estreitas que uma senoide apenas vertical.",
    "technicalExplanation": "Para direção unitária D, fase θ=kD·x−ωt, amplitude a e fator q, usa-se deslocamento horizontal qaD cosθ e vertical a sinθ. Em águas profundas, a dispersão linear é ω²=gk; profundidade finita altera essa relação. A soma prática de ondas é uma aproximação visual. Para evitar dobras, a soma de |qka| deve permanecer abaixo de 1 como condição suficiente conservadora.",
    "howItWorks": "Avalie todas as fases nas coordenadas de repouso e some deslocamentos sem realimentar a posição deformada na fase seguinte. Calcule derivadas analíticas para a normal. Colisões e flutuação precisam amostrar o mesmo modelo, levando em conta o deslocamento horizontal.",
    "problemsSolved": [
      "Como criar cristas de oceano sem resolver um volume de fluido?",
      "Como manter uma animação de ondas contínua no espaço e no tempo?"
    ],
    "whenToUse": [
      "Superfícies de oceano e lagos com ondas parametrizadas.",
      "Água visual em tempo real com custo previsível."
    ],
    "whenNotToUse": [
      "Quebra de ondas, respingos ou interação fluido-sólido detalhada.",
      "Água rasa sem ajustar o modelo de dispersão."
    ],
    "advantages": [
      "Poucos parâmetros e avaliação paralela.",
      "Derivadas disponíveis para normais suaves."
    ],
    "limitations": [
      "Não simula espuma nem conservação geral de um fluido.",
      "Grandes inclinações podem criar auto-interseções."
    ],
    "applications": [
      "Superfícies oceânicas",
      "Ondas de lagos"
    ],
    "technologies": [
      "WGSL",
      "GLSL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: uma onda, eixo Y vertical, unidades SI e água profunda.\nconst wave={dx:1,dz:0,amplitude:0.4,wavelength:12,q:0.7};\nfunction surface(x,z,t) {\n  const w=wave, k=2*Math.PI/w.wavelength, omega=Math.sqrt(9.81*k);\n  const phase=k*(w.dx*x+w.dz*z)-omega*t;\n  const c=Math.cos(phase), s=Math.sin(phase), a=w.amplitude;\n  const tx=[1-w.q*a*k*w.dx*w.dx*s,a*k*w.dx*c,-w.q*a*k*w.dx*w.dz*s];\n  const tz=[-w.q*a*k*w.dx*w.dz*s,a*k*w.dz*c,1-w.q*a*k*w.dz*w.dz*s];\n  const n=[tz[1]*tx[2]-tz[2]*tx[1],tz[2]*tx[0]-tz[0]*tx[2],tz[0]*tx[1]-tz[1]*tx[0]];\n  const len=Math.hypot(...n);\n  return {position:[x+w.q*a*w.dx*c,a*s,z+w.q*a*w.dz*c],normal:n.map(v=>v/len)};\n}\nif (Math.abs(wave.q*wave.amplitude*2*Math.PI/wave.wavelength)>=1) throw new Error(\"Onda pode dobrar\");\nconsole.log(surface(2,3,1));",
    "visualDemoKey": "gerstner-waves",
    "aiKeywords": [
      "trochoidal wave",
      "dispersion",
      "steepness",
      "analytic normal"
    ],
    "aiCaveats": [
      "Não vender deslocamento visual como CFD.",
      "A altura avaliada no XZ de repouso difere da altura no XZ já deslocado."
    ],
    "tags": [
      "água",
      "ondas",
      "simulação"
    ],
    "references": [
      {
        "title": "Effective Water Simulation from Physical Models",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-i-natural-effects/chapter-1-effective-water-simulation-physical-models",
        "kind": "article",
        "sourceName": "Mark Finch / NVIDIA",
        "verified": true
      }
    ],
    "isFavorite": true,
    "masteryStatus": "estudando",
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL",
      "WGSL"
    ],
    "aiBasicPrompt": "Use Gerstner Waves para responder ao problema: Como criar cristas de oceano sem resolver um volume de fluido? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Gerstner Waves no contexto de superfícies oceânicas. Declare eixos, amplitudes, comprimentos e dispersão. Some fases nas posições de repouso, derive normais e limite Σ|qka|; se houver flutuação, resolva a consulta horizontal de forma consistente. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "particle-system",
    "visualDemoKey": "particle-system",
    "name": "Particle System",
    "ptName": "Sistema de partículas",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "basico",
    "summary": "Representa um efeito como muitos elementos com estado próprio, regras de emissão, evolução e término de vida.",
    "technicalExplanation": "Cada partícula pode armazenar posição, velocidade, idade e duração. A emissão por taxa deve acumular frações entre passos; arredondar partículas por frame muda a densidade com o FPS. Integração física, atualização de cor e renderização são responsabilidades separadas. Partículas independentes não formam por si uma simulação hidrodinâmica, mesmo que pareçam fumaça ou água.",
    "howItWorks": "Acumule taxa×dt, emita a parte inteira, integre partículas vivas e recicle as expiradas. O exemplo usa capacidade fixa, movimento balístico e emissão determinística, sem desenhar sprites ou alegar solução de fluidos.",
    "problemsSolved": [
      "Como criar poeira emitida continuamente pelas rodas?",
      "Como manter a taxa de chuva estável quando o FPS muda?"
    ],
    "whenToUse": [
      "Poeira, faíscas, chuva e efeitos com elementos independentes.",
      "Animação de detritos leves sem contato complexo."
    ],
    "whenNotToUse": [
      "Fluidos incompressíveis sem interação entre partículas.",
      "Efeitos densos com transparência cara sem orçamento de overdraw."
    ],
    "advantages": [
      "Modelo simples de estado e ciclo de vida.",
      "Escala de CPU para GPU conforme volume de dados."
    ],
    "limitations": [
      "Transparência pode custar mais que integração.",
      "Interações ingênuas entre pares têm custo quadrático."
    ],
    "applications": [
      "Poeira de veículos",
      "Chuva e faíscas"
    ],
    "technologies": [
      "Three.js Points",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: emissor CPU com pool fixo e passo de 1/120 s.\nconst particles=Array.from({length:64},()=>({alive:false,x:0,y:0,vx:0,vy:0,age:0}));\nlet remainder=0, emitted=0;\nfunction step(dt) {\n  for (const p of particles) if(p.alive) {\n    p.age+=dt;\n    if(p.age+1e-12>=1) {p.alive=false; continue;}\n    p.vy-=9.81*dt; p.x+=p.vx*dt; p.y+=p.vy*dt;\n  }\n  remainder+=20*dt;\n  while(remainder+1e-12>=1) {\n    remainder=Math.max(0,remainder-1);\n    const p=particles.find(p=>!p.alive);\n    if(p) {Object.assign(p,{alive:true,x:0,y:0,vx:1,vy:3,age:0}); emitted++;}\n  }\n}\nfor(let i=0;i<240;i++) step(1/120);\nif (emitted!==40 || particles.filter(p=>p.alive).length>64) throw new Error(\"Emissão inválida\");\nconsole.log({emitted,alive:particles.filter(p=>p.alive).length});",
    "aiKeywords": [
      "emitter",
      "lifetime",
      "spawn rate",
      "particle pool"
    ],
    "aiCaveats": [
      "Sprites de fumaça não são uma solução de Navier-Stokes.",
      "Transparência requer medir overdraw e ordenação."
    ],
    "tags": [
      "vfx",
      "partículas",
      "tempo",
      "fogo"
    ],
    "references": [
      {
        "title": "Particle Systems — A Technique for Modeling a Class of Fuzzy Objects (1983)",
        "url": "https://cal.cs.umbc.edu/Courses/CS6967-F08/Papers/Reeves-1983-PSA.pdf",
        "kind": "paper",
        "sourceName": "William T. Reeves / ACM TOG — cópia acadêmica UMBC",
        "verified": true
      },
      {
        "title": "Points — Three.js particle representation",
        "url": "https://threejs.org/docs/pages/Points.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Particle System para responder ao problema: Como criar poeira emitida continuamente pelas rodas? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Particle System no contexto de poeira de veículos. Separe emissão, integração e desenho; use acumulador fracionário, duração em segundos e capacidade fixa. Teste saturação do pool e compare a emissão total com diferentes taxas de renderização. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "advection",
    "visualDemoKey": "advection",
    "name": "Advection",
    "ptName": "Advecção",
    "categorySlug": "particulas-fluidos",
    "conceptType": "fenomeno_fisico",
    "complexity": "intermediario",
    "summary": "Transporta uma quantidade por um campo de velocidade, como densidade de fumaça carregada pelo ar.",
    "technicalExplanation": "Para escalar passivo em velocidade incompressível, ∂φ/∂t+u·∇φ=0. A forma conservativa é ∂φ/∂t+∇·(uφ)=0; coincide com a anterior quando ∇·u=0. O método semi-Lagrangiano retrocede trajetórias e interpola o campo anterior. Sua estabilidade prática para grandes passos não implica conservação de massa ou precisão: interpolação introduz difusão numérica.",
    "howItWorks": "Para cada célula de destino, estime a posição anterior x−dt·u(x), amostre o estado antigo e escreva em outro buffer. O exemplo usa domínio periódico 1D e interpolação linear, evitando ler dados parcialmente atualizados.",
    "problemsSolved": [
      "Como transportar fumaça por um campo de vento?",
      "Como mover uma máscara de espuma sem regenerar sua distribuição a cada quadro?"
    ],
    "whenToUse": [
      "Transporte de densidade, tinta e temperatura em campos conhecidos.",
      "Etapa de solvers de fluidos em grade."
    ],
    "whenNotToUse": [
      "Quando conservação estrita de massa é obrigatória sem um método conservativo.",
      "Como substituto da solução de pressão que mantém incompressibilidade."
    ],
    "advantages": [
      "Semi-Lagrangiano é simples e tolera deslocamentos grandes.",
      "Separa transporte da origem do campo de velocidade."
    ],
    "limitations": [
      "Interpolações suavizam detalhes.",
      "Condições de fronteira e divergência mudam o balanço da quantidade."
    ],
    "applications": [
      "Transporte de fumaça",
      "Máscaras de espuma"
    ],
    "technologies": [
      "Compute shaders",
      "Ping-pong buffers"
    ],
    "libraries": [
      {
        "name": "WebGPU Samples",
        "url": "https://github.com/webgpu/webgpu-samples",
        "ecosystem": "WebGPU / TypeScript"
      }
    ],
    "codeExample": "// Node.js: advecção semi-Lagrangiana periódica 1D; dx=1.\nconst old=Float64Array.from([0,0,1,0,0,0,0,0]);\nfunction advect(source, velocity, dt) {\n  const n=source.length, out=new Float64Array(n);\n  const wrap=i=>((i%n)+n)%n;\n  for(let i=0;i<n;i++) {\n    const back=i-velocity*dt, left=Math.floor(back), fraction=back-left;\n    out[i]=source[wrap(left)]*(1-fraction)+source[wrap(left+1)]*fraction;\n  }\n  return out;\n}\nconst shifted=advect(old,1,1);\nif(shifted[3]!==1 || old[2]!==1) throw new Error(\"Transporte incorreto\");\nconsole.log([...advect(old,1,0.5)]);",
    "aiKeywords": [
      "semi-Lagrangian",
      "transport equation",
      "backtrace",
      "numerical diffusion"
    ],
    "aiCaveats": [
      "Estabilidade não equivale a precisão nem conservação.",
      "Não atualizar o mesmo buffer de origem durante o transporte."
    ],
    "tags": [
      "fluidos",
      "transporte",
      "métodos-numéricos",
      "água",
      "fogo",
      "partículas"
    ],
    "references": [
      {
        "title": "GPU Gems — Fast Fluid Dynamics Simulation on the GPU",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-vi-beyond-triangles/chapter-38-fast-fluid-dynamics-simulation-gpu",
        "kind": "article",
        "sourceName": "Mark J. Harris / NVIDIA",
        "verified": true
      }
    ],
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Advection para responder ao problema: Como transportar fumaça por um campo de vento? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Advection no contexto de transporte de fumaça. Declare forma conservativa ou não conservativa, grade, unidades e fronteiras. Use buffers distintos e compare translação exata com difusão e balanço de massa após vários passos. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "curl-noise",
    "visualDemoKey": "curl-noise",
    "name": "Curl Noise",
    "ptName": "Ruído rotacional",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "summary": "Constrói campos de velocidade com redemoinhos a partir do rotacional de um potencial espacial, úteis para partículas.",
    "technicalExplanation": "Em 3D define-se u=∇×A para um potencial vetorial suave; a identidade ∇·(∇×A)=0 fornece divergência nula no contínuo. Em 2D pode-se usar u=(∂ψ/∂y,−∂ψ/∂x). Derivadas numéricas, máscaras de borda e modulação posterior podem quebrar essa propriedade. O campo cinemático não resolve pressão, viscosidade ou interação fluido-sólido.",
    "howItWorks": "Avalie derivadas de um potencial suave, forme o campo rotacional e integre partículas nesse campo. O exemplo usa um potencial analítico senoidal em 2D para permitir conferir numericamente a divergência.",
    "problemsSolved": [
      "Como mover partículas em redemoinhos sem concentrá-las em sumidouros artificiais?",
      "Como obter fluxo orgânico sem executar um solver completo de fluidos?"
    ],
    "whenToUse": [
      "Fumaça artística e movimento de partículas.",
      "Campos de orientação com baixa compressibilidade visual."
    ],
    "whenNotToUse": [
      "Predição quantitativa de escoamento real.",
      "Quando colisão com paredes não pode ser tratada por um campo compatível com a fronteira."
    ],
    "advantages": [
      "Gera redemoinhos contínuos e controláveis.",
      "Construção analítica pode evitar derivadas numéricas caras."
    ],
    "limitations": [
      "Não conserva energia como uma solução física completa.",
      "Multiplicar velocidade por uma máscara arbitrária pode introduzir divergência."
    ],
    "applications": [
      "Partículas de fumaça",
      "Campos de vento artísticos"
    ],
    "technologies": [
      "WGSL",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "LYGIA",
        "url": "https://github.com/patriciogonzalezvivo/lygia",
        "ecosystem": "GLSL / WGSL"
      }
    ],
    "codeExample": "// Node.js: u=(dψ/dy,-dψ/dx), ψ=sin(x)sin(y).\nconst velocity=(x,y)=>[Math.sin(x)*Math.cos(y),-Math.cos(x)*Math.sin(y)];\nfunction divergence(x,y,h=1e-4) {\n  return (velocity(x+h,y)[0]-velocity(x-h,y)[0])/(2*h)\n       +(velocity(x,y+h)[1]-velocity(x,y-h)[1])/(2*h);\n}\nconst div=divergence(0.7,1.3);\nif(Math.abs(div)>1e-8) throw new Error(\"Divergência inesperada\");\nconsole.log({velocity:velocity(0.7,1.3),divergence:div});",
    "aiKeywords": [
      "curl",
      "vector potential",
      "divergence-free",
      "stream function"
    ],
    "aiCaveats": [
      "O rotacional de um campo escalar em 3D não é a construção correta.",
      "Normalizar ou mascarar o campo depois pode destruir divergência nula."
    ],
    "tags": [
      "fluidos",
      "partículas",
      "campos-vetoriais",
      "fogo"
    ],
    "references": [
      {
        "title": "Curl-Noise for Procedural Fluid Flow",
        "url": "https://www.cs.ubc.ca/~rbridson/docs/bridson-siggraph2007-curlnoise.pdf",
        "kind": "paper",
        "sourceName": "Bridson, Hourihan e Nordenstam / SIGGRAPH",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL",
      "WGSL"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Curl Noise para responder ao problema: Como mover partículas em redemoinhos sem concentrá-las em sumidouros artificiais? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Curl Noise no contexto de partículas de fumaça. Construa o campo como rotacional de potencial suave, documente discretização e fronteiras e meça divergência. Distinga fluxo cinemático de solução de Navier-Stokes. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "boids-algorithm",
    "name": "Boids Algorithm",
    "ptName": "Algoritmo de comportamento coletivo Boids",
    "categorySlug": "animacao-comportamento",
    "conceptType": "algoritmo",
    "complexity": "intermediario",
    "summary": "Produz movimento coletivo por regras locais de separação, alinhamento e coesão entre agentes próximos.",
    "technicalExplanation": "Cada agente combina uma força para evitar proximidade excessiva, outra para alinhar velocidade com vizinhos e outra para aproximar-se do centro local. Aceleração, velocidade e raio perceptivo devem ter limites definidos. Consultar todos os pares custa O(N²); grades espaciais reduzem candidatos em distribuições favoráveis, sem garantia universal de custo linear. O estado do passo anterior evita viés pela ordem de atualização.",
    "howItWorks": "Leia posições e velocidades de um snapshot, encontre vizinhos e acumule as três contribuições ponderadas. Integre todos os agentes em um novo estado, incluindo desvio de obstáculos como regra separada. O exemplo é 2D e usa busca direta de vizinhos.",
    "problemsSolved": [
      "Como criar um cardume coordenado sem animar cada peixe manualmente?",
      "Como manter distância local entre agentes sem um líder central?"
    ],
    "whenToUse": [
      "Cardumes, bandos e enxames visuais.",
      "Simulação exploratória de coordenação local."
    ],
    "whenNotToUse": [
      "Quando se precisa de garantia de ausência de colisões.",
      "Como modelo biológico calibrado sem comparação experimental."
    ],
    "advantages": [
      "Poucas regras geram padrões coletivos.",
      "Parâmetros locais produzem comportamentos variados."
    ],
    "limitations": [
      "Pode oscilar, agrupar demais ou atravessar obstáculos.",
      "Busca ingênua não escala para grandes populações."
    ],
    "applications": [
      "Cardumes interativos",
      "Bandos de aves"
    ],
    "technologies": [
      "Three.js",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Yuka",
        "url": "https://github.com/Mugen87/yuka",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: um passo síncrono de Boids 2D; pesos em unidades de aceleração.\nconst agents=[{p:[0,0],v:[1,0]},{p:[1,0],v:[0.8,0.1]},{p:[0,1],v:[1,-0.1]}];\nfunction limit(v,max) { const n=Math.hypot(...v); return n>max?v.map(x=>x*max/n):v; }\nfunction step(old,dt) {\n  return old.map((a,i)=>{\n    let count=0, center=[0,0], mean=[0,0], separation=[0,0];\n    old.forEach((b,j)=>{\n      const dx=a.p[0]-b.p[0],dy=a.p[1]-b.p[1],d2=dx*dx+dy*dy;\n      if(i===j || d2>9 || d2<1e-12) return;\n      count++; center[0]+=b.p[0]; center[1]+=b.p[1];\n      mean[0]+=b.v[0]; mean[1]+=b.v[1];\n      separation[0]+=dx/d2; separation[1]+=dy/d2;\n    });\n    const force=count?limit([0,1].map(k=>1.2*separation[k]+0.5*(mean[k]/count-a.v[k])+0.3*(center[k]/count-a.p[k])),2):[0,0];\n    const v=limit(a.v.map((x,k)=>x+force[k]*dt),3);\n    return {p:a.p.map((x,k)=>x+v[k]*dt),v};\n  });\n}\nconst result=step(agents,1/60);\nif(result.some(a=>Math.hypot(...a.v)>3+1e-10) || agents[0].p[0]!==0) throw new Error(\"Estado inválido\");\nconsole.log(result);",
    "visualDemoKey": "boids",
    "aiKeywords": [
      "separation",
      "alignment",
      "cohesion",
      "flocking"
    ],
    "aiCaveats": [
      "Boids não garante colisão zero.",
      "Não atualizar posições in-place durante a leitura dos vizinhos."
    ],
    "tags": [
      "agentes",
      "cardumes",
      "comportamento",
      "multidão"
    ],
    "references": [
      {
        "title": "Boids — Background and Update",
        "url": "https://www.red3d.com/cwr/boids/",
        "kind": "article",
        "sourceName": "Craig Reynolds",
        "verified": true
      }
    ],
    "isFavorite": true,
    "masteryStatus": "quero_aprender",
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "aiBasicPrompt": "Use Boids Algorithm para responder ao problema: Como criar um cardume coordenado sem animar cada peixe manualmente? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Boids Algorithm no contexto de cardumes interativos. Use separação, alinhamento e coesão com percepção local e limites de aceleração/velocidade. Atualize por snapshot e acrescente hash espacial antes de escalar; trate predador e obstáculos como forças explícitas. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "steering-behaviors",
    "name": "Steering Behaviors",
    "ptName": "Comportamentos de direcionamento",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Converte objetivos locais, como buscar, fugir ou chegar, em acelerações limitadas para orientar agentes.",
    "technicalExplanation": "Em seek, calcula-se uma velocidade desejada na direção do alvo e uma correção em relação à velocidade atual. Um tempo de resposta τ transforma diferença de velocidades em aceleração: a=(vdesired−v)/τ. Arrival reduz a velocidade desejada perto do destino. Somar regras sem prioridade pode cancelar uma força crítica de desvio; planejamento global e controle local resolvem problemas diferentes.",
    "howItWorks": "Defina velocidade desejada, limite aceleração e integre com dt em segundos. O exemplo implementa arrival 2D, com tolerância terminal e desaceleração proporcional à distância.",
    "problemsSolved": [
      "Como fazer um agente desacelerar ao chegar ao alvo?",
      "Como combinar fuga de um predador com movimento orientado?"
    ],
    "whenToUse": [
      "Controle local de agentes móveis.",
      "Complemento de uma rota calculada em um grafo."
    ],
    "whenNotToUse": [
      "Como planejador global em labirintos com mínimos locais.",
      "Quando o veículo possui restrições cinemáticas que o controlador ignora."
    ],
    "advantages": [
      "Movimento contínuo e parametrizável.",
      "Regras podem ser combinadas por pesos ou prioridades."
    ],
    "limitations": [
      "Pode ficar preso em obstáculos sem rota global.",
      "Parâmetros ruins produzem oscilação e overshoot."
    ],
    "applications": [
      "Chegada suave de agentes",
      "Fuga e perseguição"
    ],
    "technologies": [
      "Three.js",
      "Game AI"
    ],
    "libraries": [
      {
        "name": "Yuka",
        "url": "https://github.com/Mugen87/yuka",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: arrival em 2D com aceleração máxima e tempo de resposta.\nconst target=[10,0]; let p=[0,0],v=[0,0];\nconst dt=1/120, maxSpeed=3, maxAcceleration=5, slowRadius=3, tau=0.3;\nconst limit=(a,max)=>{const n=Math.hypot(...a);return n>max?a.map(x=>x*max/n):a;};\nfor(let i=0;i<2400;i++) {\n  const delta=target.map((x,k)=>x-p[k]), distance=Math.hypot(...delta);\n  if(distance<0.001 && Math.hypot(...v)<0.01) break;\n  const desired=delta.map(x=>distance>1e-12?x/distance*maxSpeed*Math.min(1,distance/slowRadius):0);\n  const a=limit(desired.map((x,k)=>(x-v[k])/tau),maxAcceleration);\n  v=limit(v.map((x,k)=>x+a[k]*dt),maxSpeed); p=p.map((x,k)=>x+v[k]*dt);\n}\nif(Math.hypot(p[0]-10,p[1])>0.02) throw new Error(\"Não chegou\");\nconsole.log({p,v});",
    "aiKeywords": [
      "seek",
      "flee",
      "arrival",
      "desired velocity"
    ],
    "aiCaveats": [
      "Diferença de velocidades não é aceleração sem uma escala temporal.",
      "Não assumir que somar forças garante prioridade de desvio."
    ],
    "tags": [
      "animação",
      "agentes",
      "controle",
      "multidão"
    ],
    "references": [
      {
        "title": "Steering Behaviors For Autonomous Characters",
        "url": "https://www.red3d.com/cwr/steer/",
        "kind": "article",
        "sourceName": "Craig Reynolds",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Steering Behaviors para responder ao problema: Como fazer um agente desacelerar ao chegar ao alvo? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Steering Behaviors no contexto de chegada suave de agentes. Implemente seek, flee e arrival com unidades e tempo de resposta. Separe planejamento da rota e desvio local, limite aceleração e teste alvo coincidente com posição. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "inverse-kinematics",
    "name": "Inverse Kinematics",
    "ptName": "Cinemática inversa",
    "acronym": "IK",
    "categorySlug": "animacao-comportamento",
    "conceptType": "metodo_matematico",
    "complexity": "avancado",
    "summary": "Determina configurações articulares que colocam uma extremidade em uma posição ou orientação desejada, respeitando as restrições do mecanismo.",
    "technicalExplanation": "A cinemática direta mapeia ângulos para a pose final; a inversa resolve o problema oposto e pode ter zero, uma ou múltiplas soluções. Uma cadeia planar de dois segmentos admite solução pela lei dos cossenos. Para cadeias gerais, CCD, FABRIK e métodos de Jacobiano têm compromissos distintos de convergência e limites articulares. IK determina poses, não forças ou equilíbrio dinâmico.",
    "howItWorks": "Defina comprimentos, alvo e ramo da solução; projete alvos inalcançáveis para o alcance permitido ou sinalize falha. O exemplo resolve dois segmentos planares e verifica a posição com cinemática direta.",
    "problemsSolved": [
      "Como manter os pés de um personagem em contato com terreno irregular?",
      "Como orientar um braço articulado para alcançar um objeto?"
    ],
    "whenToUse": [
      "Ajuste de pés e mãos após animação base.",
      "Manipuladores e ferramentas de rigging."
    ],
    "whenNotToUse": [
      "Quando torques, equilíbrio ou contato físico são o objetivo principal.",
      "Sem definir limites e escolha entre soluções possíveis."
    ],
    "advantages": [
      "Permite controlar extremidades em coordenadas de tarefa.",
      "Reduz a autoria manual de poses adaptativas."
    ],
    "limitations": [
      "Singularidades e alvos fora de alcance exigem política explícita.",
      "Soluções podem saltar entre configurações."
    ],
    "applications": [
      "Apoio de pés em terreno",
      "Braços articulados"
    ],
    "technologies": [
      "Three.js",
      "Skeletal animation"
    ],
    "libraries": [
      {
        "name": "THREE.IK",
        "url": "https://github.com/jsantell/THREE.IK",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: IK planar de dois elos, ramo com cotovelo positivo.\nfunction solve(x,y,l1,l2) {\n  const d=Math.hypot(x,y);\n  if(d>l1+l2 || d<Math.abs(l1-l2)) throw new Error(\"Alvo fora do alcance\");\n  const c=Math.max(-1,Math.min(1,(d*d-l1*l1-l2*l2)/(2*l1*l2)));\n  const elbow=Math.acos(c);\n  const shoulder=Math.atan2(y,x)-Math.atan2(l2*Math.sin(elbow),l1+l2*Math.cos(elbow));\n  return {shoulder,elbow};\n}\nconst {shoulder:a,elbow:b}=solve(1,1,1,1);\nconst end=[Math.cos(a)+Math.cos(a+b),Math.sin(a)+Math.sin(a+b)];\nif(Math.hypot(end[0]-1,end[1]-1)>1e-10) throw new Error(\"Erro de alcance\");\nconsole.log({shoulder:a,elbow:b,end});",
    "visualDemoKey": "inverse-kinematics",
    "aiKeywords": [
      "kinematic chain",
      "joint limits",
      "FABRIK",
      "Jacobian"
    ],
    "aiCaveats": [
      "Não confundir IK com dinâmica inversa.",
      "A sigla CCD em IK designa cyclic coordinate descent, distinta da detecção contínua de colisão."
    ],
    "tags": [
      "animação",
      "articulações",
      "robótica"
    ],
    "references": [
      {
        "title": "CCDIKSolver",
        "url": "https://threejs.org/docs/pages/CCDIKSolver.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Inverse Kinematics para responder ao problema: Como manter os pés de um personagem em contato com terreno irregular? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Inverse Kinematics no contexto de apoio de pés em terreno. Especifique graus de liberdade, comprimentos, limites e política para alvos inalcançáveis. Valide com cinemática direta e mantenha continuidade do ramo entre quadros. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "catmull-rom-spline",
    "name": "Catmull-Rom Spline",
    "ptName": "Spline de Catmull-Rom",
    "categorySlug": "animacao-comportamento",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "summary": "Curva cúbica interpolante definida por pontos vizinhos, usada para trajetórias que atravessam os pontos de controle.",
    "technicalExplanation": "Na variante uniforme, cada trecho entre P1 e P2 usa também P0 e P3 para estimar tangentes. A parametrização centrípeta, com incrementos proporcionais à raiz da distância, reduz cúspides e auto-interseções dentro dos segmentos sob suas hipóteses. Parâmetro uniforme não corresponde a velocidade espacial constante; isso exige reparametrização por comprimento de arco aproximado.",
    "howItWorks": "Escolha quatro pontos por trecho, avalie a base cúbica e percorra os trechos com política de extremidades definida. O exemplo implementa a variante uniforme para mostrar interpolação; uma câmera com velocidade constante exige uma tabela de comprimento de arco adicional.",
    "problemsSolved": [
      "Como mover uma câmera por posições-chave sem mudanças bruscas de direção?",
      "Como criar uma trajetória que passe exatamente pelos pontos escolhidos?"
    ],
    "whenToUse": [
      "Trajetórias de câmera e agentes.",
      "Edição de caminhos com pontos interpolados."
    ],
    "whenNotToUse": [
      "Quando se exige permanecer no envoltório convexo dos pontos.",
      "Quando há poucos pontos ou duplicatas sem política de parametrização."
    ],
    "advantages": [
      "Passa pelos pontos de controle internos.",
      "Controle local dos trechos."
    ],
    "limitations": [
      "Pode ultrapassar limites entre pontos.",
      "Velocidade constante não surge automaticamente de t linear."
    ],
    "applications": [
      "Trajetórias cinematográficas",
      "Caminhos de agentes"
    ],
    "technologies": [
      "Three.js",
      "Curves"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: um segmento Catmull-Rom uniforme, t em [0,1].\nfunction curve(points,t) {\n  const [p0,p1,p2,p3]=points;\n  return p1.map((_,k)=>0.5*((2*p1[k])+(-p0[k]+p2[k])*t\n    +(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t\n    +(-p0[k]+3*p1[k]-3*p2[k]+p3[k])*t*t*t));\n}\nconst points=[[0,0],[1,2],[3,2],[4,0]];\nif(curve(points,0).some((v,i)=>v!==points[1][i]) || curve(points,1).some((v,i)=>v!==points[2][i])) throw new Error(\"Interpolação inválida\");\nconsole.log(curve(points,0.5));",
    "visualDemoKey": "catmull-rom",
    "aiKeywords": [
      "cubic spline",
      "centripetal",
      "arc length",
      "camera path"
    ],
    "aiCaveats": [
      "Não afirmar que t linear produz velocidade constante.",
      "A fórmula uniforme do exemplo não implementa a variante centrípeta."
    ],
    "tags": [
      "curvas",
      "câmera",
      "interpolação",
      "tecido"
    ],
    "references": [
      {
        "title": "CatmullRomCurve3",
        "url": "https://threejs.org/docs/pages/CatmullRomCurve3.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "masteryStatus": "conheco",
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Catmull-Rom Spline para responder ao problema: Como mover uma câmera por posições-chave sem mudanças bruscas de direção? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Catmull-Rom Spline no contexto de trajetórias cinematográficas. Declare variante uniforme ou centrípeta, trate pontos repetidos e extremidades e construa tabela de arco para velocidade constante. Separe posição na curva da orientação da câmera. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  }
];
