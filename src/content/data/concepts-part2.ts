import type { SeedConcept } from "./types";

/** Exemplos mínimos completos: executar como módulo JavaScript; notas no próprio código delimitam o escopo. */
export const CONCEPTS_PART_2: SeedConcept[] = [
  {
    "slug": "gpu-instancing",
    "name": "GPU Instancing",
    "ptName": "Instanciamento na GPU",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Reutiliza geometria e material para desenhar muitas instâncias com atributos individuais em menos chamadas de desenho.",
    "technicalExplanation": "Uma chamada instanciada repete o processamento da mesma geometria variando índice de instância, matriz e outros atributos. Reduz overhead de CPU e trocas de estado, mas mantém custo de vértices, pixels e transparência. Em Three.js, InstancedMesh compartilha geometria e materiais e armazena matrizes por instância; múltiplos materiais e passes podem gerar mais de uma draw call.",
    "howItWorks": "Agrupe objetos compatíveis, preencha matrizes e marque o buffer para upload. Recalcule os limites após alterar as instâncias e separe lotes por região se precisar de culling mais granular. O exemplo cria um lote headless real com Three.js; um renderer pode adicioná-lo a uma cena.",
    "problemsSolved": [
      "Como desenhar milhares de árvores sem uma chamada por árvore?",
      "Como dar posição e escala próprias a objetos que compartilham a mesma malha?"
    ],
    "whenToUse": [
      "Vegetação, pedras e objetos repetidos com material compatível.",
      "Cenas limitadas por overhead de submissão na CPU."
    ],
    "whenNotToUse": [
      "Objetos todos com geometrias e materiais diferentes sem estratégia de batching.",
      "Cenas já limitadas por fill rate ou transparência."
    ],
    "advantages": [
      "Reduz submissões de desenho e duplicação geométrica.",
      "Aceita atributos por instância."
    ],
    "limitations": [
      "Custo de pixels e vértices permanece.",
      "Limites agregados podem diminuir a eficiência do culling."
    ],
    "applications": [
      "Vegetação em grande escala",
      "Cardumes renderizados em lote"
    ],
    "technologies": [
      "Three.js InstancedMesh",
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
    "codeExample": "// Node.js ESM, dependência: three. Constrói lote real sem exigir contexto gráfico.\nimport {BoxGeometry,MeshBasicMaterial,InstancedMesh,Matrix4} from \"three\";\nconst geometry=new BoxGeometry(1,1,1), material=new MeshBasicMaterial();\nconst mesh=new InstancedMesh(geometry,material,100);\nconst matrix=new Matrix4();\nfor(let i=0;i<100;i++) mesh.setMatrixAt(i,matrix.makeTranslation(i%10,0,Math.floor(i/10)));\nmesh.instanceMatrix.needsUpdate=true;\nmesh.computeBoundingBox(); mesh.computeBoundingSphere();\nmesh.getMatrixAt(99,matrix);\nif(matrix.elements[12]!==9 || matrix.elements[14]!==9) throw new Error(\"Matriz inválida\");\nconsole.log({instances:mesh.count,bounds:mesh.boundingBox});\nmesh.dispose(); geometry.dispose(); material.dispose();",
    "aiKeywords": [
      "draw call",
      "InstancedMesh",
      "instance matrix",
      "batching"
    ],
    "aiCaveats": [
      "Instancing não reduz automaticamente fragmentos ou triângulos.",
      "Não prometer uma draw call total quando há múltiplos grupos, materiais ou passes."
    ],
    "tags": [
      "performance",
      "gpu",
      "instancing",
      "grama",
      "multidão",
      "partículas"
    ],
    "references": [
      {
        "title": "InstancedMesh",
        "url": "https://threejs.org/docs/pages/InstancedMesh.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "masteryStatus": "implementei",
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use GPU Instancing para responder ao problema: Como desenhar milhares de árvores sem uma chamada por árvore? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente GPU Instancing no contexto de vegetação em grande escala. Use InstancedMesh com matrizes e limites atualizados, agrupe por material e região e meça draw calls e tempo CPU/GPU. Trate transformações e seleção por instanceId. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "level-of-detail",
    "name": "Level of Detail",
    "ptName": "Nível de detalhe",
    "acronym": "LOD",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Seleciona representações de complexidades diferentes de acordo com a relevância visual e o erro projetado.",
    "technicalExplanation": "Distância é um proxy simples; tamanho projetado também depende do campo de visão e da escala do objeto. Uma política por erro em pixels controla melhor a qualidade. Histerese evita alternância rápida perto dos limiares; transições por dithering ou crossfade reduzem popping, mas custam passes ou overdraw. LOD visual não substitui automaticamente colisor e estado de simulação.",
    "howItWorks": "Prepare representações equivalentes em diferentes resoluções, escolha limiares e mantenha estado para a histerese. O exemplo alterna três níveis por distância com banda de histerese de 10%.",
    "problemsSolved": [
      "Como evitar gastar milhares de triângulos em objetos distantes?",
      "Como reduzir troca visível de malhas quando a câmera oscila no limite?"
    ],
    "whenToUse": [
      "Mundos amplos com objetos em escalas projetadas variadas.",
      "Assets com versões simplificadas coerentes."
    ],
    "whenNotToUse": [
      "Poucos objetos grandes sempre próximos.",
      "Quando a troca destrói silhuetas ou animações sem uma versão compatível."
    ],
    "advantages": [
      "Reduz custo geométrico onde o detalhe é pouco perceptível.",
      "Pode combinar geometria, material e frequência de animação."
    ],
    "limitations": [
      "Exige versões de assets e memória adicional.",
      "Transições e sombras podem denunciar mudanças de nível."
    ],
    "applications": [
      "Mundos abertos",
      "Vegetação distante"
    ],
    "technologies": [
      "Three.js LOD",
      "HLOD"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: seletor de três níveis com histerese relativa.\nconst boundaries=[20,60]; let level=0;\nfunction update(distance) {\n  while(level<2 && distance>boundaries[level]*1.1) level++;\n  while(level>0 && distance<boundaries[level-1]*0.9) level--;\n  return level;\n}\nconst levels=[0,21,23,21,17,70].map(update);\nif(levels.join(\",\")!==\"0,0,1,1,0,2\") throw new Error(\"Histerese inválida\");\nconsole.log(levels);",
    "aiKeywords": [
      "screen-space error",
      "hysteresis",
      "mesh simplification",
      "popping"
    ],
    "aiCaveats": [
      "LOD não descarrega recursos por conta própria.",
      "Trocar modelo visual não deve apagar estado lógico do objeto."
    ],
    "tags": [
      "performance",
      "mundo-aberto",
      "malhas",
      "terrenos",
      "grama",
      "multidão"
    ],
    "references": [
      {
        "title": "LOD",
        "url": "https://threejs.org/docs/pages/LOD.html",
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
    "aiBasicPrompt": "Use Level of Detail para responder ao problema: Como evitar gastar milhares de triângulos em objetos distantes? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Level of Detail no contexto de mundos abertos. Defina níveis por erro projetado ou justifique distância, inclua histerese e meça redução de triângulos e memória. Verifique silhueta, sombras e limites de animação. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "frustum-culling",
    "name": "Frustum Culling",
    "ptName": "Descarte pelo volume de visão",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Evita submeter objetos cujo volume delimitador está totalmente fora do volume visível da câmera.",
    "technicalExplanation": "Um frustum convexo é descrito por seis planos orientados para dentro. Para esfera de centro c e raio r, o objeto pode ser rejeitado se n·c+d<−r em qualquer plano normalizado. Interseção com todos os semiespaços é um teste conservador: alguns falsos positivos são aceitáveis, falsos negativos ocultam objetos visíveis. Convenções de profundidade e projeção mudam a extração dos planos.",
    "howItWorks": "Atualize matriz da câmera e limites mundiais dos objetos, teste-os contra os planos e descarte os totalmente externos. O exemplo usa uma caixa de visão ortográfica equivalente a seis planos para verificar esferas.",
    "problemsSolved": [
      "Como impedir que objetos atrás da câmera consumam desenho?",
      "Como descartar blocos inteiros de cenário fora do enquadramento?"
    ],
    "whenToUse": [
      "Cenas extensas e limites conservadores conhecidos.",
      "Hierarquias espaciais com descarte por grupos."
    ],
    "whenNotToUse": [
      "Como substituto de occlusion culling para objetos atrás de paredes.",
      "Com bounding volumes que ignoram deformações do shader."
    ],
    "advantages": [
      "Teste geométrico barato.",
      "Não depende de consultas de visibilidade de pixels."
    ],
    "limitations": [
      "Não elimina objetos ocultos dentro do frustum.",
      "Limites grandes geram falsos positivos e reduzem ganho."
    ],
    "applications": [
      "Descarte de regiões de mundo",
      "Visibilidade de objetos",
      "Descarte em tempo de geração: com câmera fixa e parallax limitado, construir a geometria procedural apenas dentro da abertura angular máxima visível (com margem de segurança), mantendo fora dela só o que ainda projeta sombra no quadro"
    ],
    "technologies": [
      "Three.js Frustum",
      "Bounding volumes"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: frustum ortográfico cúbico [-1,1] em todos os eixos.\nconst planes=[[1,0,0,1],[-1,0,0,1],[0,1,0,1],[0,-1,0,1],[0,0,1,1],[0,0,-1,1]];\nfunction visibleSphere([x,y,z],radius) {\n  return planes.every(([a,b,c,d])=>a*x+b*y+c*z+d>=-radius);\n}\nif(!visibleSphere([0,0,0],0.1) || visibleSphere([3,0,0],0.2) || !visibleSphere([1.1,0,0],0.2)) throw new Error(\"Descarte inválido\");\nconsole.log({inside:visibleSphere([0,0,0],0.1),outside:visibleSphere([3,0,0],0.2)});",
    "aiKeywords": [
      "camera frustum",
      "bounding sphere",
      "plane test",
      "visibility"
    ],
    "aiCaveats": [
      "Não confundir estar no frustum com estar visível sem oclusão.",
      "Instâncias agrupadas compartilham limites agregados em muitas implementações."
    ],
    "tags": [
      "performance",
      "câmera",
      "culling",
      "grama"
    ],
    "references": [
      {
        "title": "Frustum",
        "url": "https://threejs.org/docs/pages/Frustum.html",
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
    "aiBasicPrompt": "Use Frustum Culling para responder ao problema: Como impedir que objetos atrás da câmera consumam desenho? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Frustum Culling no contexto de descarte de regiões de mundo. Use planos compatíveis com a projeção e profundidade reais, normalize-os e mantenha limites conservadores após deformação. Compare teste por objeto e por região sem introduzir falsos negativos. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "webgpu",
    "name": "WebGPU",
    "ptName": "API WebGPU",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnologia",
    "complexity": "avancado",
    "editorialStatus": "publicado",
    "summary": "API da plataforma web para configurar recursos, pipelines e comandos de renderização e computação na GPU.",
    "technicalExplanation": "Adapter, device e queue representam capacidades, dispositivo lógico e submissão de trabalho. Buffers, bind groups e pipelines explicitam layout e acesso aos dados; WGSL é a linguagem de shaders padronizada para a API. Recursos têm limites e requisitos de uso e alinhamento. Disponibilidade depende de navegador, sistema, driver e contexto seguro, devendo ser detectada em execução em vez de assumida.",
    "howItWorks": "Detecte navigator.gpu, solicite adapter e device, crie recursos e pipelines e submeta command buffers. Trate validação e device.lost. Pendência editorial: validar exemplo real em dispositivo com WebGPU, incluindo readback e recuperação de perda; não há código aprovado nesta entrada.",
    "problemsSolved": [
      "Como executar integração de muitas partículas em compute shader no navegador?",
      "Como organizar buffers e pipelines com controle explícito sobre a GPU?"
    ],
    "whenToUse": [
      "Computação paralela e renderização com recursos suportados no dispositivo.",
      "Projetos com detecção de capacidades e estratégia de degradação."
    ],
    "whenNotToUse": [
      "Quando o ambiente alvo não oferece a API e não há alternativa.",
      "Tarefas pequenas em que transferências e sincronização excedem o ganho."
    ],
    "advantages": [
      "Renderização e computação sob uma API explícita.",
      "Validação e consulta de limites por dispositivo."
    ],
    "limitations": [
      "Portabilidade exige testar recursos e limites reais.",
      "Validação manual de código e recuperação ainda pendentes."
    ],
    "applications": [
      "Simulação paralela de partículas",
      "Renderização de oceanos"
    ],
    "technologies": [
      "WebGPU",
      "WGSL"
    ],
    "libraries": [
      {
        "name": "WebGPU Samples",
        "url": "https://github.com/webgpu/webgpu-samples",
        "ecosystem": "TypeScript / WGSL"
      },
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Compute shader que dobra cada valor. Rode em um navegador com WebGPU, em HTTPS ou localhost.\nconst shader = /* wgsl */ `\n@group(0) @binding(0) var<storage, read_write> data: array<f32>;\n@compute @workgroup_size(64)\nfn main(@builtin(global_invocation_id) id: vec3u) {\n  if (id.x < arrayLength(&data)) { data[id.x] = data[id.x] * 2.0; }\n}`;\nasync function doubleOnGpu(values) {\n  const adapter = await globalThis.navigator?.gpu?.requestAdapter();\n  if (!adapter) return null; // sem WebGPU: use WebGL 2 ou CPU\n  const device = await adapter.requestDevice();\n  const input = new Float32Array(values);\n  const storage = device.createBuffer({\n    size: input.byteLength,\n    usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_SRC | GPUBufferUsage.COPY_DST,\n  });\n  const readback = device.createBuffer({\n    size: input.byteLength,\n    usage: GPUBufferUsage.MAP_READ | GPUBufferUsage.COPY_DST,\n  });\n  device.queue.writeBuffer(storage, 0, input);\n  const pipeline = await device.createComputePipelineAsync({\n    layout: 'auto',\n    compute: { module: device.createShaderModule({ code: shader }), entryPoint: 'main' },\n  });\n  const bindGroup = device.createBindGroup({\n    layout: pipeline.getBindGroupLayout(0),\n    entries: [{ binding: 0, resource: { buffer: storage } }],\n  });\n  const encoder = device.createCommandEncoder();\n  const pass = encoder.beginComputePass();\n  pass.setPipeline(pipeline);\n  pass.setBindGroup(0, bindGroup);\n  pass.dispatchWorkgroups(Math.ceil(input.length / 64));\n  pass.end();\n  encoder.copyBufferToBuffer(storage, 0, readback, 0, input.byteLength);\n  device.queue.submit([encoder.finish()]);\n  await readback.mapAsync(GPUMapMode.READ);\n  const result = Array.from(new Float32Array(readback.getMappedRange()));\n  device.destroy();\n  return result;\n}\ndoubleOnGpu([1, 2, 3, 4]).then(result => {\n  if (result && result.join() !== '2,4,6,8') throw new Error('Resultado incorreto');\n  console.log(result ?? 'WebGPU indisponível neste ambiente');\n});",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "GPUDevice",
      "compute pipeline",
      "WGSL",
      "bind group"
    ],
    "aiCaveats": [
      "Não classificar WebGPU como algoritmo de renderização.",
      "Não portar GLSL de ShaderMaterial diretamente sem adaptação para o renderer e linguagem escolhidos."
    ],
    "tags": [
      "gpu",
      "web"
    ],
    "references": [
      {
        "title": "WebGPU specification",
        "url": "https://www.w3.org/TR/webgpu/",
        "kind": "docs",
        "sourceName": "W3C",
        "verified": true
      }
    ],
    "masteryStatus": "quero_aprender",
    "languages": [
      "JavaScript",
      "TypeScript",
      "WGSL"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use WebGPU para responder ao problema: Como executar integração de muitas partículas em compute shader no navegador? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente WebGPU no contexto de simulação paralela de partículas. Detecte suporte e limites, use layouts e flags corretos e inclua error scopes, device.lost e fallback. Minimize readbacks e valide em GPU real antes de declarar o exemplo verificado. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "a-star-pathfinding",
    "name": "A* Pathfinding",
    "ptName": "Busca de caminhos A*",
    "categorySlug": "ia-agentes",
    "conceptType": "algoritmo",
    "complexity": "intermediario",
    "summary": "Busca um caminho de menor custo ordenando a fronteira pela soma do custo acumulado e de uma estimativa até o destino.",
    "technicalExplanation": "A prioridade é f(n)=g(n)+h(n). Com custos não negativos, heurística admissível e tratamento correto de reabertura de nós, A* encontra uma solução ótima. Consistência da heurística simplifica o uso de um conjunto fechado. Distância Manhattan é apropriada para grade ortogonal com custo mínimo por passo conhecido; permitir diagonais ou terreno mais barato exige adaptar a estimativa.",
    "howItWorks": "Mantenha melhores custos e predecessores, retire o nó de menor f e relaxe suas arestas. Reconstrua o caminho quando o destino for retirado da fronteira com custo válido. O exemplo usa uma lista ordenada, suficiente para uma grade pequena, em vez de um heap.",
    "problemsSolved": [
      "Como encontrar uma rota curta ao redor de obstáculos?",
      "Como priorizar a busca na direção do destino sem perder a garantia de custo mínimo?"
    ],
    "whenToUse": [
      "Rotas em grafos ou grades com destino definido.",
      "Ambientes com heurística informativa e admissível."
    ],
    "whenNotToUse": [
      "Custos negativos.",
      "Milhares de consultas idênticas que justificam campo de distâncias compartilhado."
    ],
    "advantages": [
      "Heurística reduz expansões em muitos mapas.",
      "Retorna caminho ótimo sob hipóteses explícitas."
    ],
    "limitations": [
      "Pode usar muita memória.",
      "Heurística ruim se aproxima do custo de Dijkstra."
    ],
    "applications": [
      "Navegação de agentes",
      "Planejamento de rotas"
    ],
    "technologies": [
      "Game AI",
      "Navigation graphs"
    ],
    "libraries": [
      {
        "name": "PathFinding.js",
        "url": "https://github.com/qiao/PathFinding.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: A* ortogonal, custo unitário, sem diagonais.\nconst W=5,H=5, start=0, goal=24, blocked=new Set([7,12,17]);\nconst h=id=>Math.abs(id%W-goal%W)+Math.abs(Math.floor(id/W)-Math.floor(goal/W));\nconst g=new Map([[start,0]]), parent=new Map(), open=[{id:start,cost:0,f:h(start)}];\nlet found=false;\nwhile(open.length) {\n  open.sort((a,b)=>a.f-b.f);\n  const current=open.shift(), id=current.id;\n  if(current.cost!==g.get(id)) continue;\n  if(id===goal) {found=true; break;}\n  const x=id%W,y=Math.floor(id/W);\n  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]) {\n    const nx=x+dx,ny=y+dy,n=ny*W+nx;\n    if(nx<0||ny<0||nx>=W||ny>=H||blocked.has(n)) continue;\n    const cost=current.cost+1;\n    if(cost<(g.get(n)??Infinity)) {\n      g.set(n,cost); parent.set(n,id); open.push({id:n,cost,f:cost+h(n)});\n    }\n  }\n}\nconst path=[];\nif(found) for(let id=goal;id!==undefined;id=parent.get(id)) path.push(id);\npath.reverse();\nif(!found || g.get(goal)!==8 || path.some(id=>blocked.has(id))) throw new Error(\"Caminho inválido\");\nconsole.log({path,cost:g.get(goal)});",
    "visualDemoKey": "astar",
    "aiKeywords": [
      "heuristic",
      "admissible",
      "priority queue",
      "shortest path"
    ],
    "aiCaveats": [
      "Não usar distância Manhattan sem verificar os movimentos permitidos.",
      "Parar ao descobrir o destino pode devolver uma rota subótima."
    ],
    "tags": [
      "ia",
      "navegação",
      "grafos",
      "multidão"
    ],
    "references": [
      {
        "title": "Introduction to the A* Algorithm",
        "url": "https://www.redblobgames.com/pathfinding/a-star/introduction.html",
        "kind": "article",
        "sourceName": "Red Blob Games",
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
    "aiBasicPrompt": "Use A* Pathfinding para responder ao problema: Como encontrar uma rota curta ao redor de obstáculos? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente A* Pathfinding no contexto de navegação de agentes. Declare grafo, custos e heurística, demonstre admissibilidade e suporte reabertura. Compare custo com Dijkstra e teste destino isolado, início igual ao fim e entradas desatualizadas na fila. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "dijkstra-algorithm",
    "name": "Dijkstra's Algorithm",
    "ptName": "Algoritmo de Dijkstra",
    "categorySlug": "ia-agentes",
    "conceptType": "algoritmo",
    "complexity": "intermediario",
    "summary": "Calcula custos mínimos a partir de uma origem em grafos com pesos não negativos, sem uma heurística de destino.",
    "technicalExplanation": "A fronteira é ordenada pelo custo acumulado; ao extrair um nó com menor custo válido, suas arestas podem relaxar custos vizinhos. Com heap binário, uma implementação típica custa O((V+E)logV). A* com h=0 tem a mesma prioridade. Inverter arestas e executar a partir de um objetivo produz um mapa de custo útil para muitos agentes que compartilham esse destino.",
    "howItWorks": "Inicialize a origem com custo zero, retire o menor custo, ignore entradas antigas e atualize vizinhos. O exemplo calcula todas as distâncias de um grafo dirigido pequeno e deixa nós inalcançáveis ausentes do resultado.",
    "problemsSolved": [
      "Como descobrir o custo até todos os destinos de um mapa?",
      "Como navegar em terreno com custos diferentes sem uma heurística confiável?"
    ],
    "whenToUse": [
      "Custos não negativos e múltiplos destinos.",
      "Construção de campos de distância e referência de corretude para A*."
    ],
    "whenNotToUse": [
      "Pesos negativos sem outra estratégia.",
      "Quando uma heurística boa poderia reduzir muito a região explorada."
    ],
    "advantages": [
      "Não depende de heurística.",
      "Produz uma árvore de caminhos mínimos da origem."
    ],
    "limitations": [
      "Explora mais nós que A* em muitos problemas de destino único.",
      "Atualizações de grafo podem exigir nova busca."
    ],
    "applications": [
      "Mapas de custo",
      "Rotas ponderadas"
    ],
    "technologies": [
      "Graph search",
      "Game AI"
    ],
    "libraries": [
      {
        "name": "Graphology shortest path",
        "url": "https://github.com/graphology/graphology",
        "ecosystem": "JavaScript / TypeScript"
      }
    ],
    "codeExample": "// Node.js: grafo dirigido, pesos não negativos.\nconst graph={A:[[\"B\",2],[\"C\",6]],B:[[\"C\",1],[\"D\",5]],C:[[\"D\",1]],D:[]};\nconst costs=new Map([[\"A\",0]]), queue=[[\"A\",0]];\nwhile(queue.length) {\n  queue.sort((a,b)=>a[1]-b[1]);\n  const [node,cost]=queue.shift();\n  if(cost!==costs.get(node)) continue;\n  for(const [next,weight] of graph[node]) {\n    if(weight<0) throw new Error(\"Peso negativo\");\n    const candidate=cost+weight;\n    if(candidate<(costs.get(next)??Infinity)) {\n      costs.set(next,candidate); queue.push([next,candidate]);\n    }\n  }\n}\nif(costs.get(\"D\")!==4) throw new Error(\"Custo mínimo incorreto\");\nconsole.log(Object.fromEntries(costs));",
    "aiKeywords": [
      "shortest path",
      "relaxation",
      "nonnegative weights",
      "distance field"
    ],
    "aiCaveats": [
      "Não aplicar a grafos com pesos negativos.",
      "Para navegar até um destino em grafo dirigido, o campo reverso exige inverter as arestas."
    ],
    "tags": [
      "grafos",
      "ia",
      "navegação"
    ],
    "references": [
      {
        "title": "Introduction to the A* Algorithm",
        "url": "https://www.redblobgames.com/pathfinding/a-star/introduction.html",
        "kind": "article",
        "sourceName": "Red Blob Games",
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
    "aiBasicPrompt": "Use Dijkstra's Algorithm para responder ao problema: Como descobrir o custo até todos os destinos de um mapa? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Dijkstra's Algorithm no contexto de mapas de custo. Use pesos não negativos, fila de prioridade e descarte entradas obsoletas. Compare o resultado com A* de heurística zero e preserve predecessores para reconstrução. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "finite-state-machine",
    "name": "Finite State Machine",
    "ptName": "Máquina de estados finitos",
    "acronym": "FSM",
    "categorySlug": "ia-agentes",
    "conceptType": "padrao_arquitetural",
    "complexity": "basico",
    "summary": "Organiza comportamento em um conjunto finito de estados e transições explícitas disparadas por eventos e condições.",
    "technicalExplanation": "Uma FSM determinística define um estado ativo e uma função de transição para cada combinação válida de estado e entrada. Guardas e ações de entrada e saída complementam a estrutura. Transições ambíguas precisam de prioridade documentada. Quando várias dimensões independentes são combinadas em um único estado, o número de combinações pode crescer rapidamente; regiões ortogonais ou máquinas hierárquicas ajudam.",
    "howItWorks": "Defina eventos e transições permitidas, centralize a mudança de estado e execute efeitos uma vez na entrada/saída. O exemplo trata evento inválido como ausência de transição e modela patrulha, perseguição e fuga.",
    "problemsSolved": [
      "Como impedir que um NPC persiga e patrulhe ao mesmo tempo por engano?",
      "Como inspecionar por que um agente mudou de comportamento?"
    ],
    "whenToUse": [
      "Comportamentos com poucos modos bem definidos.",
      "Ciclos de vida e controle de animação."
    ],
    "whenNotToUse": [
      "Centenas de combinações independentes sem hierarquia.",
      "Planejamento de sequências longas que depende de objetivos dinâmicos."
    ],
    "advantages": [
      "Transições fáceis de testar e registrar.",
      "Estado atual oferece diagnóstico claro."
    ],
    "limitations": [
      "Pode sofrer explosão de estados.",
      "Transições distribuídas pelo código tornam o fluxo opaco."
    ],
    "applications": [
      "Estados de NPCs",
      "Ciclo de animação"
    ],
    "technologies": [
      "TypeScript",
      "Game AI"
    ],
    "libraries": [
      {
        "name": "XState",
        "url": "https://github.com/statelyai/xstate",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: FSM determinística com tabela explícita.\nconst transitions={\n  patrol:{seeEnemy:\"chase\",lowHealth:\"flee\"},\n  chase:{loseEnemy:\"patrol\",lowHealth:\"flee\"},\n  flee:{safe:\"patrol\"}\n};\nlet state=\"patrol\"; const history=[state];\nfunction dispatch(event) {\n  const next=transitions[state][event];\n  if(next) {state=next;history.push(state);}\n}\ndispatch(\"seeEnemy\");dispatch(\"lowHealth\");dispatch(\"seeEnemy\");dispatch(\"safe\");\nif(history.join(\",\")!==\"patrol,chase,flee,patrol\") throw new Error(\"Transição inválida\");\nconsole.log(history);",
    "aiKeywords": [
      "state",
      "transition",
      "guard",
      "entry action"
    ],
    "aiCaveats": [
      "FSM não implica aprendizado de máquina.",
      "Eventos simultâneos precisam de regra de prioridade ou fila."
    ],
    "tags": [
      "ia",
      "estados",
      "arquitetura",
      "multidão"
    ],
    "references": [
      {
        "title": "State",
        "url": "https://gameprogrammingpatterns.com/state.html",
        "kind": "article",
        "sourceName": "Robert Nystrom",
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
    "aiBasicPrompt": "Use Finite State Machine para responder ao problema: Como impedir que um NPC persiga e patrulhe ao mesmo tempo por engano? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Finite State Machine no contexto de estados de npcs. Enumere estados, eventos, guardas e transições inválidas; defina prioridade e efeitos de entrada/saída. Registre o motivo de cada transição e teste sequências de eventos. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "behavior-tree",
    "name": "Behavior Tree",
    "ptName": "Árvore de comportamento",
    "categorySlug": "ia-agentes",
    "conceptType": "padrao_arquitetural",
    "complexity": "intermediario",
    "summary": "Compõe decisões e ações em uma árvore cujos nós retornam sucesso, falha ou execução em andamento a cada tick.",
    "technicalExplanation": "Uma Sequence prossegue enquanto filhos têm sucesso; um Fallback/Selector tenta alternativas enquanto falham. Running preserva ações de múltiplos ticks. Nós com memória retomam o filho ativo; variantes reativas reavaliam prioridades e precisam cancelar ações substituídas. Blackboard pode compartilhar dados, mas não elimina a necessidade de contratos e limpeza de recursos.",
    "howItWorks": "Envie ticks à raiz em frequência definida, propague status e mantenha estado interno quando necessário. O exemplo usa selector reativo e sequence sem memória com uma ação que leva dois ticks; uma aplicação real deve implementar halt para interrupção.",
    "problemsSolved": [
      "Como reutilizar uma sequência de ações entre diferentes NPCs?",
      "Como priorizar fuga e retomar patrulha sem uma tabela enorme de transições?"
    ],
    "whenToUse": [
      "Composição hierárquica de ações reutilizáveis.",
      "Comportamentos com ações de duração variável."
    ],
    "whenNotToUse": [
      "Quando faltam contratos de cancelamento para ações assíncronas.",
      "Um fluxo linear muito simples que uma FSM já expressa claramente."
    ],
    "advantages": [
      "Composição e inspeção hierárquica.",
      "Status explícitos para ações que ainda não terminaram."
    ],
    "limitations": [
      "Semântica varia entre implementações.",
      "Reatividade e memória podem produzir efeitos inesperados sem instrumentação."
    ],
    "applications": [
      "Decisões de NPCs",
      "Orquestração de ações de agentes"
    ],
    "technologies": [
      "TypeScript",
      "Game AI"
    ],
    "libraries": [
      {
        "name": "BehaviorTree.CPP",
        "url": "https://github.com/BehaviorTree/BehaviorTree.CPP",
        "ecosystem": "C++"
      }
    ],
    "codeExample": "// Node.js: compositores reativos mínimos; não contém ações assíncronas.\nconst SUCCESS=\"success\",FAILURE=\"failure\",RUNNING=\"running\";\nconst sequence=children=>()=>{for(const child of children){const s=child();if(s!==SUCCESS)return s;}return SUCCESS;};\nconst selector=children=>()=>{for(const child of children){const s=child();if(s!==FAILURE)return s;}return FAILURE;};\nlet progress=0, seesFood=true;\nconst eat=sequence([()=>seesFood?SUCCESS:FAILURE,()=>++progress<2?RUNNING:SUCCESS]);\nconst patrol=()=>SUCCESS;\nconst root=selector([eat,patrol]);\nconst results=[root(),root()];\nif(results[0]!==RUNNING||results[1]!==SUCCESS) throw new Error(\"Status inválido\");\nseesFood=false;\nconsole.log({results,fallback:root()});",
    "aiKeywords": [
      "selector",
      "sequence",
      "running",
      "blackboard"
    ],
    "aiCaveats": [
      "Não descartar Running como se fosse falha.",
      "Não presumir que toda biblioteca cancela ações automaticamente."
    ],
    "tags": [
      "ia",
      "agentes",
      "comportamento"
    ],
    "references": [
      {
        "title": "Introduction to BTs",
        "url": "https://www.behaviortree.dev/docs/learn-the-basics/BT_basics/",
        "kind": "docs",
        "sourceName": "BehaviorTree.CPP",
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
    "aiBasicPrompt": "Use Behavior Tree para responder ao problema: Como reutilizar uma sequência de ações entre diferentes NPCs? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Behavior Tree no contexto de decisões de npcs. Declare semântica de Sequence e Selector, memória ou reatividade, Running e halt. Mostre interrupção por prioridade e evite reiniciar efeitos a cada tick. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "physically-based-rendering",
    "name": "Physically Based Rendering",
    "ptName": "Renderização baseada em física",
    "acronym": "PBR",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Família de modelos e práticas que aproxima a interação da luz com materiais usando parâmetros e balanço energético coerentes.",
    "technicalExplanation": "Materiais de tempo real normalmente combinam distribuição de microfacetas, Fresnel e termo de mascaramento-sombreamento, com resposta difusa quando apropriada. Conservação de energia limita a soma das parcelas refletida, transmitida e absorvida. PBR não significa reprodução exata da realidade: BRDFs, iluminação, camadas e múltiplo espalhamento podem ser aproximados. Parâmetros plausíveis exigem iluminação e gestão de cor coerentes.",
    "howItWorks": "Escolha uma parametrização, configure cor base, metalness e roughness e ilumine o material em espaço linear. O exemplo instancia um material físico de tinta automotiva com camada dielétrica de verniz, sem exigir janela gráfica.",
    "problemsSolved": [
      "Como manter a aparência de um material consistente ao mudar a iluminação?",
      "Como representar tinta automotiva com verniz separado da base?"
    ],
    "whenToUse": [
      "Materiais com comportamento óptico plausível.",
      "Assets que circulam entre ferramentas e ambientes de luz."
    ],
    "whenNotToUse": [
      "Como promessa de realismo sem iluminação e escala adequadas.",
      "Quando a direção visual exige uma resposta não física deliberada."
    ],
    "advantages": [
      "Parâmetros relacionáveis a propriedades materiais.",
      "Boa interoperabilidade entre fluxos PBR compatíveis."
    ],
    "limitations": [
      "Modelos simplificados omitem fenômenos.",
      "Configuração incorreta de cor e mapas invalida a plausibilidade."
    ],
    "applications": [
      "Materiais de produtos",
      "Apresentação automotiva"
    ],
    "technologies": [
      "Three.js MeshPhysicalMaterial",
      "PBR"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js ESM; dependência: three. Material de pintura com verniz.\nimport {MeshPhysicalMaterial} from \"three\";\nconst paint=new MeshPhysicalMaterial({\n  color:0x26456b,metalness:0,roughness:0.35,\n  clearcoat:1,clearcoatRoughness:0.08,ior:1.5\n});\nif(paint.clearcoat!==1 || paint.metalness!==0) throw new Error(\"Material inválido\");\nconsole.log({roughness:paint.roughness,clearcoat:paint.clearcoat,ior:paint.ior});\npaint.dispose();",
    "visualDemoKey": "pbr-material",
    "aiKeywords": [
      "BRDF",
      "microfacet",
      "energy conservation",
      "clearcoat"
    ],
    "aiCaveats": [
      "PBR não é um algoritmo único nem sinônimo de path tracing.",
      "Tinta sobre metal não exige metalness=1 na camada pigmentada."
    ],
    "tags": [
      "pbr",
      "materiais",
      "óptica",
      "luz"
    ],
    "references": [
      {
        "title": "MeshPhysicalMaterial",
        "url": "https://threejs.org/docs/pages/MeshPhysicalMaterial.html",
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
    "aiBasicPrompt": "Use Physically Based Rendering para responder ao problema: Como manter a aparência de um material consistente ao mudar a iluminação? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Physically Based Rendering no contexto de materiais de produtos. Declare a BRDF e o workflow, diferencie metal exposto de tinta pigmentada e use clearcoat quando pertinente. Teste sob ambiente neutro e direcional; verifique espaços de cor e energia. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "metalness-roughness-workflow",
    "name": "Metalness-Roughness Workflow",
    "ptName": "Fluxo metalicidade-rugosidade",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Parametriza materiais pela cor base, caráter metálico e rugosidade, com convenções padronizadas em glTF.",
    "technicalExplanation": "Em glTF, metallicRoughnessTexture armazena roughness no canal G e metalness no B; ambos são dados lineares. Base color usa transferência sRGB para RGB, enquanto alfa é linear. Para dielétricos, baseColor participa da reflexão difusa; para metais, representa a cor da reflexão especular. Valores intermediários de metalness podem representar mistura subpixel e transições, não uma classe universal de material semimetálico.",
    "howItWorks": "Exporte mapas nos canais esperados, multiplique pelos fatores do material e marque espaços de cor corretamente. O exemplo decodifica um texel ORM normalizado, demonstrando que o canal R de oclusão é uma convenção de empacotamento com uso próprio.",
    "problemsSolved": [
      "Como evitar que uma textura de roughness seja interpretada como imagem de cor?",
      "Como exportar um material compatível entre Blender e um visualizador glTF?"
    ],
    "whenToUse": [
      "Pipeline glTF e materiais metallic-roughness.",
      "Empacotamento de dados para reduzir amostras de textura."
    ],
    "whenNotToUse": [
      "Ao importar mapas de glossiness sem converter a convenção.",
      "Para copiar canais entre engines sem verificar seus contratos."
    ],
    "advantages": [
      "Poucos mapas e ampla interoperabilidade.",
      "Empacotamento economiza memória e fetches."
    ],
    "limitations": [
      "Erros de canal são visualmente difíceis de diagnosticar.",
      "Não descreve sozinho anisotropia, transmissão ou camadas complexas."
    ],
    "applications": [
      "Preparação de materiais glTF",
      "Mapas compactados ORM"
    ],
    "technologies": [
      "glTF",
      "Linear data textures",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      },
      {
        "name": "glTF Transform",
        "url": "https://github.com/donmccurdy/glTF-Transform",
        "ecosystem": "Node.js / TypeScript"
      }
    ],
    "codeExample": "// Node.js: canais de um texel ORM; números já normalizados e lineares.\nconst texel={r:0.8,g:0.4,b:1};\nconst factors={roughness:0.5,metalness:0.9,occlusionStrength:0.7};\nconst material={\n  roughness:texel.g*factors.roughness,\n  metalness:texel.b*factors.metalness,\n  indirectOcclusion:1+factors.occlusionStrength*(texel.r-1)\n};\nif(material.roughness!==0.2 || material.metalness!==0.9) throw new Error(\"Canais trocados\");\nconsole.log(material);",
    "visualDemoKey": "pbr-material",
    "aiKeywords": [
      "ORM",
      "metallic",
      "roughness",
      "linear texture"
    ],
    "aiCaveats": [
      "Não aplicar sRGB em roughness ou metalness.",
      "Glossiness e roughness podem usar curvas diferentes; inversão simples precisa de justificativa."
    ],
    "tags": [
      "pbr",
      "texturas",
      "pipeline"
    ],
    "references": [
      {
        "title": "glTF 2.0 Specification — Materials",
        "url": "https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materials",
        "kind": "docs",
        "sourceName": "Khronos",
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
    "aiBasicPrompt": "Use Metalness-Roughness Workflow para responder ao problema: Como evitar que uma textura de roughness seja interpretada como imagem de cor? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Metalness-Roughness Workflow no contexto de preparação de materiais gltf. Documente canais, fatores e espaços de cor do glTF. Trate baseColor como cor e ORM como dados; teste dielétrico, metal exposto e mistura nas bordas. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "normal-mapping",
    "name": "Normal Mapping",
    "ptName": "Mapeamento de normais",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Modifica a normal usada no sombreamento com uma textura para sugerir detalhe fino sem aumentar a geometria.",
    "technicalExplanation": "Um normal map tangente codifica um vetor, tipicamente de [−1,1] em RGB [0,1]. A base TBN transforma esse vetor para o espaço de iluminação; handedness da tangente e convenção do canal Y devem corresponder ao asset. A textura é dado linear e o vetor precisa ser renormalizado após filtragem e transformação. A normal geométrica e a silhueta permanecem as da malha.",
    "howItWorks": "Decodifique o texel, transforme pela base tangente coerente com o bake e normalize. O exemplo usa uma base ortonormal explícita e uma normal plana para verificar a orientação, sem pressupor UVs de uma malha real.",
    "problemsSolved": [
      "Como mostrar pequenos sulcos e poros sem adicionar polígonos?",
      "Como transferir detalhes de uma malha densa para uma versão leve?"
    ],
    "whenToUse": [
      "Microdetalhe visual de materiais e assets simplificados.",
      "Bakes de alta para baixa resolução."
    ],
    "whenNotToUse": [
      "Relevo que precisa alterar a silhueta ou colisão.",
      "Mapas cujo espaço e convenção não são conhecidos."
    ],
    "advantages": [
      "Detalhe de iluminação com geometria leve.",
      "Combina com mapas e fluxos PBR existentes."
    ],
    "limitations": [
      "Não muda o contorno.",
      "Tangentes incompatíveis com o bake causam costuras."
    ],
    "applications": [
      "Detalhes de superfície",
      "Assets de baixa resolução"
    ],
    "technologies": [
      "glTF",
      "Tangent space",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: decode e transformação TBN com tangentes ortonormais.\nconst normalize=v=>{const n=Math.hypot(...v);if(!n)throw new Error(\"Vetor nulo\");return v.map(x=>x/n);};\nfunction mappedNormal(rgb,T,B,N) {\n  const m=normalize(rgb.map(c=>2*c-1));\n  return normalize([0,1,2].map(i=>T[i]*m[0]+B[i]*m[1]+N[i]*m[2]));\n}\nconst n=mappedNormal([0.5,0.5,1],[1,0,0],[0,0,1],[0,1,0]);\nif(Math.abs(n[1]-1)>1e-12) throw new Error(\"Base incorreta\");\nconsole.log(n);",
    "visualDemoKey": "surface-relief",
    "aiKeywords": [
      "TBN",
      "tangent space",
      "normal bake",
      "MikkTSpace"
    ],
    "aiCaveats": [
      "Não aplicar transferência sRGB ao normal map.",
      "Normal map não cria geometria nem sombras de relevo reais."
    ],
    "tags": [
      "pbr",
      "normais",
      "texturas"
    ],
    "references": [
      {
        "title": "glTF 2.0 — Material normal texture",
        "url": "https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#material-normaltexture",
        "kind": "docs",
        "sourceName": "Khronos",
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
    "aiBasicPrompt": "Use Normal Mapping para responder ao problema: Como mostrar pequenos sulcos e poros sem adicionar polígonos? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Normal Mapping no contexto de detalhes de superfície. Declare espaço do normal map, orientação do canal Y e convenção de tangentes. Use textura linear, reconstrua TBN e valide normal plana e costuras no mesmo padrão do bake. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "gltf-glb",
    "name": "glTF / GLB",
    "ptName": "Formato de transmissão de assets 3D glTF",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnologia",
    "complexity": "basico",
    "summary": "Padrão Khronos para transmitir cenas, malhas, materiais e animações 3D; GLB é seu contêiner binário.",
    "technicalExplanation": "glTF descreve buffers, bufferViews e accessors, além de nós, malhas, materiais e cenas. O documento JSON pode apontar para dados externos ou incorporados; GLB reúne chunks em um contêiner. O sistema é destro, usa metros e eixo Y para cima. Extensões declaram recursos adicionais; o suporte a uma extensão não decorre apenas de o loader aceitar o arquivo básico.",
    "howItWorks": "Prepare dados binários alinhados, descreva suas vistas e accessors e associe a malha a um nó de cena. O exemplo produz em memória um glTF autocontido de um triângulo, com posição float32, limites e buffer em data URI.",
    "problemsSolved": [
      "Como transferir um modelo com materiais e animação entre ferramentas?",
      "Como distribuir um asset 3D em um formato padronizado para a web?"
    ],
    "whenToUse": [
      "Entrega de assets para visualizadores e aplicações web.",
      "Intercâmbio de cenas com extensões conhecidas."
    ],
    "whenNotToUse": [
      "Como substituto completo de arquivos de autoria e histórico de edição.",
      "Ao depender de extensões que o consumidor não suporta."
    ],
    "advantages": [
      "Especificação pública e ecossistema amplo.",
      "Suporta buffers compactos e extensões de compressão."
    ],
    "limitations": [
      "Não transporta todo recurso proprietário de ferramentas de autoria.",
      "Assets ainda precisam de otimização de textura e geometria."
    ],
    "applications": [
      "Intercâmbio de assets 3D",
      "Distribuição de cenas web"
    ],
    "technologies": [
      "glTF 2.0",
      "GLB",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "glTF Transform",
        "url": "https://github.com/donmccurdy/glTF-Transform",
        "ecosystem": "Node.js / TypeScript"
      },
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: documento glTF 2.0 autocontido de um triângulo não indexado.\nconst binary=Buffer.alloc(36);\n[0,0,0,1,0,0,0,1,0].forEach((v,i)=>binary.writeFloatLE(v,i*4));\nconst asset={\n  asset:{version:\"2.0\"},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0}],\n  meshes:[{primitives:[{attributes:{POSITION:0}}]}],\n  buffers:[{byteLength:36,uri:\"data:application/octet-stream;base64,\"+binary.toString(\"base64\")}],\n  bufferViews:[{buffer:0,byteOffset:0,byteLength:36,target:34962}],\n  accessors:[{bufferView:0,componentType:5126,count:3,type:\"VEC3\",min:[0,0,0],max:[1,1,0]}]\n};\nif(asset.buffers[0].byteLength!==binary.length) throw new Error(\"Tamanho inválido\");\nconsole.log(JSON.stringify(asset));",
    "aiKeywords": [
      "accessor",
      "bufferView",
      "Khronos",
      "GLB"
    ],
    "aiCaveats": [
      "GLB não significa automaticamente asset comprimido ou leve.",
      "Suporte a glTF básico não implica suporte a toda extensão."
    ],
    "tags": [
      "assets",
      "formatos",
      "web-3d"
    ],
    "references": [
      {
        "title": "glTF 2.0 Specification",
        "url": "https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html",
        "kind": "docs",
        "sourceName": "Khronos",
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
    "aiBasicPrompt": "Use glTF / GLB para responder ao problema: Como transferir um modelo com materiais e animação entre ferramentas? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente glTF / GLB no contexto de intercâmbio de assets 3d. Exporte glTF 2.0, valide accessors, alinhamento, limites e extensões com o glTF Validator. Documente unidades e eixos e mantenha orçamento de download e memória. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "spatial-audio",
    "name": "Spatial Audio",
    "ptName": "Áudio espacial",
    "categorySlug": "audio-espacial",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Apresenta fontes sonoras com pistas de direção e distância relativas ao ouvinte, respeitando o modelo de reprodução.",
    "technicalExplanation": "Diferenças interaurais de tempo e nível e filtragem espectral ajudam a localizar sons. PannerNode oferece modelos equalpower e HRTF; HRTF usa respostas direcionais que aproximam o efeito de cabeça e orelhas e depende do ouvinte e da reprodução. Pan estéreo não equivale a posicionamento 3D completo. A transformação de coordenadas de câmera para listener precisa preservar orientação e convenção de eixos.",
    "howItWorks": "Atualize posição e orientação da fonte e do listener, escolha panning e atenuação e ative o AudioContext por interação do usuário quando exigido. O exemplo mostra apenas o núcleo estéreo equal-power, cuja potência somada permanece constante.",
    "problemsSolved": [
      "Como indicar por som de que lado está um veículo fora da tela?",
      "Como fazer a direção do som acompanhar a rotação do ouvinte?"
    ],
    "whenToUse": [
      "Fontes diegéticas posicionadas no mundo.",
      "Interações em que direção sonora oferece informação adicional."
    ],
    "whenNotToUse": [
      "Trilha não diegética que deve permanecer independente da câmera.",
      "Como garantia de localização 3D precisa em qualquer alto-falante."
    ],
    "advantages": [
      "Acrescenta orientação sem depender do campo visual.",
      "Pode compartilhar transformações do mundo 3D."
    ],
    "limitations": [
      "HRTFs genéricas variam em eficácia entre ouvintes.",
      "Muitas fontes e convoluções elevam custo de áudio."
    ],
    "applications": [
      "Fontes sonoras de veículos",
      "Ambientes interativos"
    ],
    "technologies": [
      "Web Audio API",
      "PannerNode"
    ],
    "libraries": [
      {
        "name": "Tone.js",
        "url": "https://github.com/Tonejs/Tone.js",
        "ecosystem": "Web Audio / JavaScript"
      },
      {
        "name": "Three.js PositionalAudio",
        "url": "https://threejs.org/docs/pages/PositionalAudio.html",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: núcleo equal-power estéreo; não implementa HRTF.\nfunction panGains(pan) {\n  const p=Math.max(-1,Math.min(1,pan));\n  const angle=(p+1)*Math.PI/4;\n  return {left:Math.cos(angle),right:Math.sin(angle)};\n}\nfor(const p of [-1,-0.5,0,0.5,1]) {\n  const g=panGains(p);\n  if(Math.abs(g.left*g.left+g.right*g.right-1)>1e-12) throw new Error(\"Potência inválida\");\n}\nconsole.log(panGains(0));",
    "aiKeywords": [
      "PannerNode",
      "HRTF",
      "listener",
      "binaural"
    ],
    "aiCaveats": [
      "Não chamar pan estéreo de HRTF.",
      "Evitar mover o listener duas vezes ao combinar áudio da engine e da câmera."
    ],
    "tags": [
      "áudio",
      "espacialização",
      "web"
    ],
    "references": [
      {
        "title": "PannerNode",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/PannerNode",
        "kind": "docs",
        "sourceName": "MDN",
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
    "aiBasicPrompt": "Use Spatial Audio para responder ao problema: Como indicar por som de que lado está um veículo fora da tela? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Spatial Audio no contexto de fontes sonoras de veículos. Declare coordenadas do listener, estratégia HRTF/equalpower e limite de fontes. Inclua desbloqueio por gesto e atualização de orientação; teste frente/trás e giro da câmera com reprodução adequada. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "distance-attenuation",
    "name": "Distance Attenuation",
    "ptName": "Atenuação por distância",
    "categorySlug": "audio-espacial",
    "conceptType": "fenomeno_fisico",
    "complexity": "basico",
    "summary": "Reduz a amplitude sonora conforme a distância da fonte, por um modelo físico idealizado ou uma curva artística declarada.",
    "technicalExplanation": "Para fonte pontual em campo livre, intensidade cai como 1/r² e amplitude de pressão como 1/r. Web Audio oferece modelos linear, inverse e exponential com refDistance, maxDistance e rolloffFactor. Essas curvas são modelos de ganho e não calculam reverberação, barreiras ou absorção atmosférica completa. Unidades espaciais devem ser consistentes com a cena.",
    "howItWorks": "Meça a distância fonte-listener e aplique o modelo escolhido com referência e limites. O exemplo implementa a forma inverse definida pelo Web Audio, prendendo a distância abaixo de refDistance.",
    "problemsSolved": [
      "Como fazer um motor ficar mais baixo ao se afastar?",
      "Como impedir amplificação infinita quando o ouvinte passa muito perto da fonte?"
    ],
    "whenToUse": [
      "Fontes pontuais no mundo.",
      "Controle de audibilidade com escala espacial definida."
    ],
    "whenNotToUse": [
      "Para simular obstáculos entre fonte e ouvinte.",
      "Ao tratar ambientes reverberantes inteiros como fontes pontuais sem aproximação declarada."
    ],
    "advantages": [
      "Cálculo simples e previsível.",
      "Integra-se ao posicionamento 3D existente."
    ],
    "limitations": [
      "Campo livre idealizado ignora paredes.",
      "Escala inadequada da cena faz a curva parecer errada."
    ],
    "applications": [
      "Volume de motores por distância",
      "Fontes ambientais locais"
    ],
    "technologies": [
      "Web Audio API",
      "PannerNode"
    ],
    "libraries": [
      {
        "name": "Tone.js",
        "url": "https://github.com/Tonejs/Tone.js",
        "ecosystem": "Web Audio / JavaScript"
      }
    ],
    "codeExample": "// Node.js: ganho inverse com distância mínima de referência.\nfunction gain(distance,refDistance=1,rolloff=1) {\n  if(refDistance<=0 || distance<0 || rolloff<0) throw new Error(\"Parâmetro inválido\");\n  const d=Math.max(distance,refDistance);\n  return refDistance/(refDistance+rolloff*(d-refDistance));\n}\nif(gain(0)!==1 || gain(2)!==0.5 || gain(10)>=gain(2)) throw new Error(\"Curva inválida\");\nconsole.log([0,1,2,5,10].map(d=>({distance:d,gain:gain(d)})));",
    "aiKeywords": [
      "inverse distance",
      "rolloff",
      "refDistance",
      "gain"
    ],
    "aiCaveats": [
      "Ganho de amplitude 1/r não é intensidade 1/r².",
      "Nem todo distanceModel aplica maxDistance da mesma forma."
    ],
    "tags": [
      "áudio",
      "distância",
      "física"
    ],
    "references": [
      {
        "title": "PannerNode distanceModel",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/PannerNode/distanceModel",
        "kind": "docs",
        "sourceName": "MDN",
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
    "aiBasicPrompt": "Use Distance Attenuation para responder ao problema: Como fazer um motor ficar mais baixo ao se afastar? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Distance Attenuation no contexto de volume de motores por distância. Use metros ou declare escala equivalente; identifique amplitude versus intensidade. Defina refDistance e rolloff, confira comportamento perto e longe e evite aplicar duas atenuações sem intenção. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "audio-occlusion",
    "name": "Audio Occlusion",
    "ptName": "Oclusão sonora",
    "categorySlug": "audio-espacial",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Aproxima a alteração do som causada por obstáculos entre uma fonte e o ouvinte, com atenuação e filtragem dependentes da cena.",
    "technicalExplanation": "Um teste de visibilidade pode indicar uma barreira, mas som também difrata e percorre caminhos refletidos. Uma aproximação comum reduz ganho e frequências altas quando a linha direta está bloqueada. Isso é uma heurística perceptiva, não solução da equação de onda. Consultas espaçadas e parâmetros suavizados evitam custo excessivo e cliques ao atravessar limites de oclusão.",
    "howItWorks": "Faça raycasts contra geometria acústica simplificada, estime obstrução e interpole ganho e cutoff. O exemplo implementa filtro passa-baixa de um polo sobre uma sequência, representando apenas o componente de filtragem de um estado ocluso.",
    "problemsSolved": [
      "Como abafar um motor quando ele passa atrás de uma parede?",
      "Como evitar mudanças bruscas de timbre ao cruzar uma porta?"
    ],
    "whenToUse": [
      "Aproximações perceptivas em jogos e visualizações.",
      "Cenas com geometria simplificada para consultas acústicas."
    ],
    "whenNotToUse": [
      "Previsão arquitetônica de isolamento sonoro.",
      "Quando um único raio não representa portas, difração e múltiplos caminhos relevantes."
    ],
    "advantages": [
      "Reutiliza consultas geométricas.",
      "Ganho e filtragem oferecem pistas auditivas úteis."
    ],
    "limitations": [
      "Raycast único pode produzir mudanças binárias artificiais.",
      "Não modela automaticamente difração ou propagação multitrajeto."
    ],
    "applications": [
      "Som atrás de obstáculos",
      "Ambientes com portas e paredes"
    ],
    "technologies": [
      "Web Audio API",
      "Raycasting",
      "BiquadFilterNode"
    ],
    "libraries": [
      {
        "name": "Tone.js",
        "url": "https://github.com/Tonejs/Tone.js",
        "ecosystem": "Web Audio / JavaScript"
      }
    ],
    "codeExample": "// Node.js: passa-baixa de um polo para demonstrar componente espectral da oclusão.\nfunction lowpass(samples,cutoff,sampleRate) {\n  if(cutoff<=0 || cutoff>=sampleRate/2) throw new Error(\"Cutoff inválido\");\n  const a=1-Math.exp(-2*Math.PI*cutoff/sampleRate);\n  let y=0;\n  return samples.map(x=>{y+=a*(x-y);return y*0.4;});\n}\nconst signal=Array.from({length:128},(_,i)=>i%2?1:-1);\nconst filtered=lowpass(signal,800,48000);\nif(!filtered.every(Number.isFinite)||Math.max(...filtered.map(Math.abs))>=0.4) throw new Error(\"Filtro inválido\");\nconsole.log(filtered.slice(0,8));",
    "aiKeywords": [
      "occlusion",
      "low-pass",
      "acoustic raycast",
      "obstruction"
    ],
    "aiCaveats": [
      "Não equiparar invisibilidade visual a silêncio completo.",
      "Evitar atualizar ganho e cutoff com saltos que causam cliques."
    ],
    "tags": [
      "áudio",
      "colisão",
      "acústica"
    ],
    "references": [
      {
        "title": "BiquadFilterNode",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/BiquadFilterNode",
        "kind": "docs",
        "sourceName": "MDN",
        "verified": true
      },
      {
        "title": "Raycaster",
        "url": "https://threejs.org/docs/pages/Raycaster.html",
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
    "aiBasicPrompt": "Use Audio Occlusion para responder ao problema: Como abafar um motor quando ele passa atrás de uma parede? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Audio Occlusion no contexto de som atrás de obstáculos. Separe geometria acústica, frequência das consultas e suavização dos parâmetros. Modele ganho e filtro por material, compare porta aberta/fechada e documente ausência de difração física. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "convolution-reverb",
    "name": "Convolution Reverb",
    "ptName": "Reverberação por convolução",
    "categorySlug": "audio-espacial",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "publicado",
    "summary": "Aplica a resposta impulsiva de um ambiente ao sinal para reproduzir sua resposta acústica aproximada.",
    "technicalExplanation": "Para um sistema linear e invariante no tempo, y[n]=Σh[k]x[n−k]. Uma resposta impulsiva inclui reflexões e cauda reverberante daquela configuração fonte-receptor. Convolução direta custa proporcionalmente ao comprimento de h por amostra; técnicas particionadas com FFT reduzem custo com compromissos de latência. ConvolverNode aceita um AudioBuffer e possui normalização que altera o ganho percebido.",
    "howItWorks": "Carregue e decodifique uma resposta impulsiva, configure o convolver e misture caminhos dry e wet. Pendência: selecionar uma IR com licença explícita, testar normalização, latência e audição em navegador antes de publicar código.",
    "problemsSolved": [
      "Como fazer o som de um motor reagir à acústica de um túnel?",
      "Como reproduzir a reverberação medida de uma sala?"
    ],
    "whenToUse": [
      "Acústica fixa aproximada por resposta impulsiva.",
      "Ambientes com cauda característica e IR adequada."
    ],
    "whenNotToUse": [
      "Propagação dinâmica exata com fonte e paredes movendo continuamente.",
      "Quando latência e memória da IR excedem o orçamento."
    ],
    "advantages": [
      "Pode reproduzir características medidas de um ambiente.",
      "Separação clara entre sinal seco e resposta acústica."
    ],
    "limitations": [
      "Uma IR fixa representa uma configuração particular.",
      "Licenciamento, audição e exemplo de integração ainda pendentes."
    ],
    "applications": [
      "Reverberação de túneis",
      "Acústica de interiores"
    ],
    "technologies": [
      "Web Audio API",
      "ConvolverNode",
      "FFT"
    ],
    "libraries": [
      {
        "name": "Tone.js",
        "url": "https://github.com/Tonejs/Tone.js",
        "ecosystem": "Web Audio / JavaScript"
      }
    ],
    "codeExample": "// Convolução direta para conferir o resultado; em tempo real use FFT particionada ou ConvolverNode.\nfunction convolve(dry, ir) {\n  const out = new Float64Array(dry.length + ir.length - 1);\n  for (let n = 0; n < dry.length; n++)\n    for (let k = 0; k < ir.length; k++) out[n + k] += dry[n] * ir[k];\n  return out;\n}\n// Resposta ao impulso sintética: ruído que cai 60 dB em rt60 segundos.\nfunction syntheticIr(rate, rt60, seed = 1) {\n  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 2 ** 32);\n  return Float64Array.from({ length: Math.round(rate * rt60) }, (_, i) =>\n    (random() * 2 - 1) * 10 ** ((-3 * i) / (rate * rt60)));\n}\nconst rate = 4000;\nconst ir = syntheticIr(rate, 0.5);\n// Um impulso unitário devolve a própria resposta da sala.\nconst impulse = convolve([1], ir);\nif (impulse.some((v, i) => v !== ir[i])) throw new Error('Impulso alterado');\n// O som seco de 100 ms ganha uma cauda: N + M - 1 amostras.\nconst dry = Float64Array.from({ length: 400 }, (_, i) => Math.sin((2 * Math.PI * 440 * i) / rate));\nconst wet = convolve(dry, ir);\nif (wet.length !== 400 + 2000 - 1) throw new Error('Cauda com tamanho errado');\n// Mistura final: normalize o wet para não estourar a saída.\nconst peak = wet.reduce((m, v) => Math.max(m, Math.abs(v)), 0);\nconst mix = Array.from(wet, (v, i) => 0.7 * (dry[i] ?? 0) + (0.3 * v) / peak);\nconsole.log({ seconds: (mix.length / rate).toFixed(3), peak: Math.max(...mix.map(Math.abs)).toFixed(3) });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "impulse response",
      "convolution",
      "wet dry",
      "partitioned FFT"
    ],
    "aiCaveats": [
      "Não gerar uma cauda aleatória e chamá-la de resposta medida.",
      "Uma única IR não acompanha toda variação espacial da sala."
    ],
    "tags": [
      "áudio",
      "dsp"
    ],
    "references": [
      {
        "title": "ConvolverNode",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/ConvolverNode",
        "kind": "docs",
        "sourceName": "MDN",
        "verified": true
      }
    ],
    "masteryStatus": "quero_aprender",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Convolution Reverb para responder ao problema: Como fazer o som de um motor reagir à acústica de um túnel? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Convolution Reverb no contexto de reverberação de túneis. Use IR licenciada, configure normalize conscientemente e controle mix dry/wet sem clipping. Meça latência e custo e teste troca suave de ambientes; mantenha a validação auditiva explícita. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "entity-component-system",
    "name": "Entity Component System",
    "ptName": "Sistema entidade-componente",
    "acronym": "ECS",
    "categorySlug": "arquitetura-software",
    "conceptType": "padrao_arquitetural",
    "complexity": "intermediario",
    "summary": "Separa identidade de entidades, componentes de dados e sistemas que processam conjuntos compatíveis de componentes.",
    "technicalExplanation": "Uma entidade pode ser apenas um identificador. Componentes descrevem dados e sistemas consultam interseções como Position∩Velocity. Archetypes e sparse sets são estratégias de armazenamento, não requisitos universais do padrão. Adicionar ou remover componentes durante uma consulta pode invalidar iteração; buffers de comandos adiam mudanças estruturais. ECS pode favorecer acesso em lote, mas não garante desempenho sem layout e consultas adequados.",
    "howItWorks": "Atribua identificadores, armazene dados por componente e execute sistemas em uma ordem explícita. O exemplo usa mapas para clareza e processa apenas entidades com posição e velocidade; não implementa archetypes ou paralelismo.",
    "problemsSolved": [
      "Como compor agentes com capacidades diferentes sem herança profunda?",
      "Como atualizar todos os objetos móveis sem acoplar lógica à árvore de cena?"
    ],
    "whenToUse": [
      "Muitos objetos com combinações variáveis de capacidades.",
      "Separação entre simulação e representação visual."
    ],
    "whenNotToUse": [
      "Aplicação pequena em que o custo de infraestrutura supera o benefício.",
      "Quando o padrão é adotado apenas como promessa automática de velocidade."
    ],
    "advantages": [
      "Composição flexível de dados.",
      "Sistemas com conjuntos de entrada explícitos."
    ],
    "limitations": [
      "Ordem e conflitos entre sistemas precisam de contratos.",
      "Mudanças estruturais podem custar realocação ou sincronização."
    ],
    "applications": [
      "Simulação de agentes",
      "Organização de entidades de mundo"
    ],
    "technologies": [
      "TypeScript",
      "TypedArrays"
    ],
    "libraries": [
      {
        "name": "bitECS",
        "url": "https://github.com/NateTheGreatt/bitECS",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: ECS mínimo com mapas de componentes.\nconst positions=new Map([[1,{x:0,y:0}],[2,{x:5,y:0}]]);\nconst velocities=new Map([[1,{x:2,y:0}]]);\nfunction movement(dt) {\n  for(const [id,v] of velocities) {\n    const p=positions.get(id);\n    if(p) {p.x+=v.x*dt;p.y+=v.y*dt;}\n  }\n}\nmovement(0.5);\nif(positions.get(1).x!==1 || positions.get(2).x!==5) throw new Error(\"Consulta inválida\");\nconsole.log(Object.fromEntries(positions));",
    "aiKeywords": [
      "entity",
      "component",
      "system",
      "archetype"
    ],
    "aiCaveats": [
      "ECS não é sinônimo de array de objetos nem de uma biblioteca específica.",
      "Não prometer cache eficiente sem examinar armazenamento e acesso."
    ],
    "tags": [
      "arquitetura",
      "entidades",
      "simulação"
    ],
    "references": [
      {
        "title": "bitECS — Entity Component System",
        "url": "https://github.com/NateTheGreatt/bitECS",
        "kind": "repo",
        "sourceName": "bitECS",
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
    "aiBasicPrompt": "Use Entity Component System para responder ao problema: Como compor agentes com capacidades diferentes sem herança profunda? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Entity Component System no contexto de simulação de agentes. Defina identidade, componentes e sistemas sem dependência da malha visual. Declare ordem e mudanças estruturais; só escolha archetypes ou sparse sets após identificar consultas reais. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "data-oriented-design",
    "name": "Data-Oriented Design",
    "ptName": "Projeto orientado a dados",
    "acronym": "DOD",
    "categorySlug": "arquitetura-software",
    "conceptType": "padrao_arquitetural",
    "complexity": "intermediario",
    "summary": "Organiza dados e transformações de acordo com os padrões reais de acesso e processamento, em vez de partir apenas de hierarquias de objetos.",
    "technicalExplanation": "Structure of Arrays separa campos em buffers contíguos; Array of Structures agrupa campos de cada elemento. A melhor escolha depende de quais campos são lidos juntos, do tamanho dos lotes e do hardware. TypedArrays tornam formato e largura explícitos em JavaScript e facilitam upload à GPU. Um layout contíguo não elimina gargalos de algoritmo, alocação ou largura de banda.",
    "howItWorks": "Identifique transformações dominantes, mantenha dados necessários próximos e processe em lotes. O exemplo usa arrays separados para posição e velocidade de três corpos, sem alegar benchmark comparativo com objetos.",
    "problemsSolved": [
      "Como atualizar milhares de posições sem percorrer objetos cheios de campos irrelevantes?",
      "Como compartilhar layout de dados entre simulação e buffers da GPU?"
    ],
    "whenToUse": [
      "Loops numéricos repetidos em muitos elementos.",
      "Dados que precisam de serialização e upload previsíveis."
    ],
    "whenNotToUse": [
      "Sem medição do caminho crítico.",
      "Quando o acesso sempre exige todos os campos de poucos objetos e a mudança só aumenta complexidade."
    ],
    "advantages": [
      "Layout e custo de memória explícitos.",
      "Favorece processamento em lote e interoperabilidade com buffers."
    ],
    "limitations": [
      "Pode dificultar autoria e invariantes de domínio.",
      "Ganhos dependem da engine JavaScript e da carga real."
    ],
    "applications": [
      "Atualização de partículas",
      "Buffers de agentes"
    ],
    "technologies": [
      "TypedArrays",
      "WebAssembly",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "bitECS",
        "url": "https://github.com/NateTheGreatt/bitECS",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: Structure of Arrays para posição e velocidade.\nconst x=new Float32Array([0,1,2]), y=new Float32Array(3);\nconst vx=new Float32Array([1,2,3]), vy=new Float32Array([0,-1,1]);\nfunction integrate(dt) {\n  for(let i=0;i<x.length;i++) {x[i]+=vx[i]*dt;y[i]+=vy[i]*dt;}\n}\nintegrate(0.5);\nif(x[2]!==3.5 || y[1]!==-0.5) throw new Error(\"Integração inválida\");\nconsole.log({x:[...x],y:[...y],bytes:x.byteLength+y.byteLength+vx.byteLength+vy.byteLength});",
    "aiKeywords": [
      "SoA",
      "AoS",
      "data locality",
      "batch processing"
    ],
    "aiCaveats": [
      "TypedArray não garante aceleração por si só.",
      "Não atribuir todo ganho a cache sem medir outros custos."
    ],
    "tags": [
      "arquitetura",
      "performance",
      "memória"
    ],
    "references": [
      {
        "title": "JavaScript typed arrays",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Typed_arrays",
        "kind": "docs",
        "sourceName": "MDN",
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
    "aiBasicPrompt": "Use Data-Oriented Design para responder ao problema: Como atualizar milhares de posições sem percorrer objetos cheios de campos irrelevantes? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Data-Oriented Design no contexto de atualização de partículas. Parta das consultas e do perfil, compare AoS e SoA com dados representativos e reporte bytes e alocações. Defina contratos de índice e remoção de elementos. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "fixed-update-loop",
    "name": "Fixed Update Loop",
    "ptName": "Ciclo de atualização com passo fixo",
    "categorySlug": "arquitetura-software",
    "conceptType": "padrao_arquitetural",
    "complexity": "intermediario",
    "summary": "Executa a simulação em incrementos temporais constantes enquanto a apresentação usa o tempo disponível entre atualizações.",
    "technicalExplanation": "Um acumulador recebe tempo de parede e consome múltiplos de dt. A fração α=acumulador/dt interpola entre os dois últimos estados, introduzindo uma pequena latência visual. Limitar subpassos evita spiral of death, mas descartar atraso altera a relação entre tempo simulado e real. Passo fixo melhora previsibilidade, sem garantir determinismo bit a bit entre plataformas e bibliotecas.",
    "howItWorks": "Acumule o tempo transcorrido, atualize a simulação até consumir passos inteiros e apresente a interpolação. O exemplo compara duas sequências de frames com o mesmo tempo total e usa velocidade constante para verificar o estado final.",
    "problemsSolved": [
      "Como manter a física consistente em monitores de 60 Hz e 144 Hz?",
      "Como apresentar movimento suave quando a simulação atualiza menos vezes que a tela?"
    ],
    "whenToUse": [
      "Física e lógica sensíveis ao tamanho do passo.",
      "Replays que precisam de uma sequência temporal definida."
    ],
    "whenNotToUse": [
      "Como garantia isolada de determinismo distribuído.",
      "Sem política para pausas, abas ocultas e excesso de atraso."
    ],
    "advantages": [
      "Controla o passo do integrador.",
      "Separa frequência de simulação e apresentação."
    ],
    "limitations": [
      "Subpassos custam CPU e podem acumular atraso.",
      "Interpolação exige guardar estado anterior."
    ],
    "applications": [
      "Ciclo de física de veículos",
      "Simulação de agentes"
    ],
    "technologies": [
      "requestAnimationFrame",
      "Game loop"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: acumulador e interpolação de uma posição escalar.\nfunction run(frames) {\n  const dt=1/120; let accumulator=0,current=0,previous=0,steps=0;\n  for(const frame of frames) {\n    accumulator+=Math.min(frame,0.1); // Política explícita: descarta parte de pausas longas.\n    while(accumulator+1e-12>=dt) {\n      previous=current;current+=2*dt;accumulator=Math.max(0,accumulator-dt);steps++;\n    }\n  }\n  const alpha=accumulator/dt;\n  return {current,display:previous*(1-alpha)+current*alpha,steps};\n}\nconst a=run(Array(60).fill(1/60)),b=run(Array(144).fill(1/144));\nif(a.steps!==120||b.steps!==120||Math.abs(a.current-b.current)>1e-10) throw new Error(\"Passos divergentes\");\nconsole.log({a,b});",
    "aiKeywords": [
      "fixed timestep",
      "accumulator",
      "interpolation",
      "spiral of death"
    ],
    "aiCaveats": [
      "FPS fixo de renderização não é timestep fixo de simulação.",
      "Determinismo também depende de entrada, ordem e aritmética."
    ],
    "tags": [
      "tempo",
      "física",
      "arquitetura",
      "tecido"
    ],
    "references": [
      {
        "title": "Fix Your Timestep!",
        "url": "https://gafferongames.com/post/fix_your_timestep/",
        "kind": "article",
        "sourceName": "Glenn Fiedler",
        "verified": true
      }
    ],
    "masteryStatus": "estudando",
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Fixed Update Loop para responder ao problema: Como manter a física consistente em monitores de 60 Hz e 144 Hz? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Fixed Update Loop no contexto de ciclo de física de veículos. Use acumulador, snapshots e interpolação, com dt em segundos e limite de subpassos. Documente o que ocorre com atraso descartado e compare sequências de frames com o mesmo tempo total. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "object-pooling",
    "name": "Object Pooling",
    "ptName": "Reutilização de objetos",
    "categorySlug": "arquitetura-software",
    "conceptType": "padrao_arquitetural",
    "complexity": "basico",
    "summary": "Mantém instâncias prontas para reutilização, reduzindo criação e descarte frequentes em caminhos críticos.",
    "technicalExplanation": "Um pool define capacidade, aquisição, devolução e reset de estado. Uma pilha de índices livres oferece aquisição e liberação O(1) sem varrer todo o conjunto. Reutilização inadequada vaza listeners, referências e dados do usuário anterior. Em runtimes com coleta geracional, pools não são sempre mais rápidos: retêm memória e podem aumentar complexidade e pressão de objetos de longa duração.",
    "howItWorks": "Pré-aloque slots, retire um índice livre ao adquirir, inicialize os campos e devolva-o uma única vez ao liberar. O exemplo usa uma fila livre em pilha e detecta capacidade esgotada e dupla devolução.",
    "problemsSolved": [
      "Como reduzir picos de alocação ao criar e remover projéteis?",
      "Como limitar a quantidade de partículas sem criar objetos indefinidamente?"
    ],
    "whenToUse": [
      "Objetos com alta rotatividade e custo de criação medido.",
      "Capacidade máxima conhecida ou política de saturação definida."
    ],
    "whenNotToUse": [
      "Em todo objeto por padrão, sem evidência de pressão de GC.",
      "Recursos com ciclo de vida complexo sem reset seguro."
    ],
    "advantages": [
      "Capacidade e alocação previsíveis.",
      "Pode reduzir pausas por criação e coleta em caminhos críticos."
    ],
    "limitations": [
      "Retém memória mesmo com poucos elementos ativos.",
      "Reset incompleto causa erros difíceis de reproduzir."
    ],
    "applications": [
      "Pools de partículas",
      "Projéteis reutilizáveis"
    ],
    "technologies": [
      "JavaScript",
      "Game runtime"
    ],
    "libraries": [
      {
        "name": "Phaser",
        "url": "https://github.com/phaserjs/phaser",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: pool com índices livres e validação de devolução.\nconst slots=Array.from({length:2},()=>({x:0,active:false})),free=[0,1];\nfunction acquire(x) {\n  const id=free.pop(); if(id===undefined)return null;\n  Object.assign(slots[id],{x,active:true}); return id;\n}\nfunction release(id) {\n  if(!slots[id]?.active)throw new Error(\"Slot inválido ou já livre\");\n  Object.assign(slots[id],{x:0,active:false});free.push(id);\n}\nconst a=acquire(3),b=acquire(4);\nif(acquire(5)!==null)throw new Error(\"Capacidade excedida\");\nrelease(a); const reused=acquire(7);\nif(reused!==a||slots[reused].x!==7)throw new Error(\"Reset inválido\");\nrelease(reused);release(b);\nconsole.log({available:free.length});",
    "aiKeywords": [
      "free list",
      "reuse",
      "allocation",
      "garbage collection"
    ],
    "aiCaveats": [
      "Pool não deve ocultar vazamentos de recursos GPU.",
      "Pooling indiscriminado pode reter mais memória e piorar o comportamento do GC."
    ],
    "tags": [
      "arquitetura",
      "memória",
      "performance",
      "partículas"
    ],
    "references": [
      {
        "title": "Object Pool",
        "url": "https://gameprogrammingpatterns.com/object-pool.html",
        "kind": "article",
        "sourceName": "Robert Nystrom",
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
    "aiBasicPrompt": "Use Object Pooling para responder ao problema: Como reduzir picos de alocação ao criar e remover projéteis? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Object Pooling no contexto de pools de partículas. Defina capacidade, saturação, reset completo e propriedade dos recursos. Detecte dupla liberação e compare alocações e pausas com e sem pool antes de manter a abstração. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "render-targets",
    "name": "Render Targets",
    "ptName": "Alvos de renderização",
    "categorySlug": "threejs-web-3d",
    "conceptType": "tecnologia",
    "complexity": "intermediario",
    "summary": "Recursos que recebem a saída de um passe fora da apresentação principal, permitindo reutilizar a imagem em outros cálculos.",
    "technicalExplanation": "Um render target associa attachments de cor e opcionalmente profundidade/stencil a dimensões, formato e amostragem. Não se deve ler de uma textura que está sendo escrita no mesmo passe sem uma operação explicitamente suportada; simulações iterativas usam ping-pong. Formato, resolução e número de amostras determinam memória e largura de banda. Resize e descarte precisam acompanhar o ciclo de vida da tela.",
    "howItWorks": "Crie o alvo, direcione um passe a ele, restaure o destino e amostre a textura no passe seguinte. O exemplo cria e redimensiona a configuração real de um WebGLRenderTarget sem iniciar renderização; a alocação efetiva na GPU acontece ao usá-lo com renderer.",
    "problemsSolved": [
      "Como usar uma imagem de reflexão em um material?",
      "Como guardar o resultado de uma etapa para outro passe de pós-processamento?"
    ],
    "whenToUse": [
      "Pós-processamento, reflexos e simulações em textura.",
      "Renderização offscreen com resolução própria."
    ],
    "whenNotToUse": [
      "Quando não há consumidor do resultado intermediário.",
      "Ler e escrever o mesmo attachment sem estratégia compatível."
    ],
    "advantages": [
      "Permite compor etapas independentes.",
      "Resolução e formato ajustáveis por efeito."
    ],
    "limitations": [
      "Consome memória proporcional a resolução e attachments.",
      "Trocas e passes extras custam banda e preenchimento."
    ],
    "applications": [
      "Pipelines de pós-processamento",
      "Buffers de reflexão"
    ],
    "technologies": [
      "Three.js",
      "Framebuffer",
      "WebGL"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js ESM; dependência: three. Configuração headless, sem renderizar na GPU.\nimport {WebGLRenderTarget,HalfFloatType} from \"three\";\nconst target=new WebGLRenderTarget(256,128,{type:HalfFloatType,depthBuffer:true});\ntarget.setSize(512,256);\nif(target.width!==512||target.height!==256)throw new Error(\"Resize inválido\");\nconst colorBytes=target.width*target.height*4*2; // RGBA16F, sem profundidade e overhead.\nconsole.log({width:target.width,height:target.height,colorBytes});\ntarget.dispose();",
    "aiKeywords": [
      "framebuffer",
      "attachment",
      "offscreen",
      "ping-pong"
    ],
    "aiCaveats": [
      "Criar o objeto não prova que o formato é renderizável em toda GPU.",
      "Render targets intermediários não devem receber tone mapping de apresentação prematuramente."
    ],
    "tags": [
      "web-3d",
      "renderização",
      "buffers"
    ],
    "references": [
      {
        "title": "WebGLRenderTarget",
        "url": "https://threejs.org/docs/pages/WebGLRenderTarget.html",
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
    "aiBasicPrompt": "Use Render Targets para responder ao problema: Como usar uma imagem de reflexão em um material? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Render Targets no contexto de pipelines de pós-processamento. Descreva cada passe, attachments, formato e resolução; evite feedback e restaure o alvo anterior. Calcule orçamento de memória, trate resize e dispose e diferencie configuração headless de validação na GPU. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "depth-texture",
    "name": "Depth Texture",
    "ptName": "Textura de profundidade",
    "categorySlug": "threejs-web-3d",
    "conceptType": "tecnologia",
    "complexity": "intermediario",
    "summary": "Armazena a profundidade projetada de superfícies para leitura em passes posteriores, como reconstrução espacial e oclusão.",
    "technicalExplanation": "Em perspectiva, o depth buffer convencional não armazena distância linear à câmera. Near e far controlam a distribuição de precisão; um near excessivamente pequeno desperdiça resolução útil. Reconstrução de posição usa a inversa da projeção e a convenção de clip depth da API; reversed-Z e profundidade logarítmica exigem fórmulas próprias. Transparências que não escrevem profundidade podem faltar no buffer.",
    "howItWorks": "Anexe uma DepthTexture a um render target, renderize a geometria que escreve profundidade e reconstrua distâncias no consumidor. O exemplo testa a conversão do depth convencional de WebGL em distância positiva de câmera perspectiva.",
    "problemsSolved": [
      "Como descobrir a distância entre uma partícula e a superfície atrás dela?",
      "Como reconstruir posição para reflexos e efeitos em espaço de tela?"
    ],
    "whenToUse": [
      "Depth fade, SSAO, SSR e seleção por profundidade.",
      "Pós-processamento que precisa conhecer a geometria visível."
    ],
    "whenNotToUse": [
      "Assumir que o valor normalizado é uma distância em metros.",
      "Reutilizar uma fórmula sem verificar projeção e convenções do renderer."
    ],
    "advantages": [
      "Reutiliza informação geométrica por pixel.",
      "Evita armazenar uma posição completa em muitos pipelines."
    ],
    "limitations": [
      "Não contém superfícies ocultas atrás da primeira camada.",
      "Precisão depende da projeção e do formato."
    ],
    "applications": [
      "Interseção suave de partículas",
      "Reconstrução espacial"
    ],
    "technologies": [
      "DepthTexture",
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
    "codeExample": "// Node.js: profundidade WebGL convencional [0,1], câmera perspectiva, sem reversed-Z.\nconst near=0.1,far=100;\nfunction distanceFromDepth(depth) {\n  const zNdc=2*depth-1;\n  return 2*near*far/(far+near-zNdc*(far-near));\n}\nif(Math.abs(distanceFromDepth(0)-near)>1e-10 || Math.abs(distanceFromDepth(1)-far)>1e-8) throw new Error(\"Reconstrução inválida\");\nconsole.log({near:distanceFromDepth(0),middle:distanceFromDepth(0.5),far:distanceFromDepth(1)});",
    "aiKeywords": [
      "depth buffer",
      "linearization",
      "inverse projection",
      "near far"
    ],
    "aiCaveats": [
      "Não copiar a fórmula WebGL para reversed-Z ou depth log sem adaptação.",
      "Profundidade não é informação volumétrica completa."
    ],
    "tags": [
      "web-3d",
      "profundidade",
      "pós-processamento",
      "água"
    ],
    "references": [
      {
        "title": "DepthTexture",
        "url": "https://threejs.org/docs/pages/DepthTexture.html",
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
    "aiBasicPrompt": "Use Depth Texture para responder ao problema: Como descobrir a distância entre uma partícula e a superfície atrás dela? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Depth Texture no contexto de interseção suave de partículas. Declare API, projeção e convenção de profundidade. Reconstrua com matriz inversa ou fórmula validada; teste planos near/far, resize e objetos transparentes. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "raycasting",
    "name": "Raycasting",
    "ptName": "Consulta por raios",
    "categorySlug": "threejs-web-3d",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Encontra interseções de um raio com a geometria da cena para seleção, sensores ou consultas de distância.",
    "technicalExplanation": "O raio r(t)=o+td exige direção normalizada quando t representa distância. Seleção por mouse transforma coordenadas do elemento de renderização em NDC antes de gerar o raio da câmera. Interseções podem respeitar lado do material e transforms da malha. Consultar uma malha visual não equivale a usar o broad phase ou colisor simplificado de um motor físico; cenas grandes podem precisar de BVH.",
    "howItWorks": "Defina origem/direção ou use câmera e cursor, atualize matrizes mundiais e consulte os objetos relevantes. O exemplo usa Raycaster real contra uma caixa, em Node, sem contexto WebGL.",
    "problemsSolved": [
      "Como selecionar um objeto 3D com o cursor?",
      "Como medir a distância de um sensor até uma superfície?"
    ],
    "whenToUse": [
      "Picking e sensores direcionais.",
      "Consulta pontual em malhas ou estruturas aceleradas."
    ],
    "whenNotToUse": [
      "Como substituto de colisão volumétrica de corpos rápidos.",
      "Consultar toda malha densa a cada frame sem filtrar candidatos."
    ],
    "advantages": [
      "Retorna ponto, distância e dados da face atingida.",
      "API simples e compatível com seleção por câmera."
    ],
    "limitations": [
      "Um raio não representa volume.",
      "Deformações apenas no shader podem não aparecer na geometria consultada."
    ],
    "applications": [
      "Seleção de objetos 3D",
      "Sensores de distância"
    ],
    "technologies": [
      "Three.js Raycaster",
      "BVH"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      },
      {
        "name": "three-mesh-bvh",
        "url": "https://github.com/gkjohnson/three-mesh-bvh",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js ESM; dependência: three. Interseção real com uma caixa.\nimport {BoxGeometry,MeshBasicMaterial,Mesh,Raycaster,Vector3} from \"three\";\nconst geometry=new BoxGeometry(2,2,2),material=new MeshBasicMaterial();\nconst mesh=new Mesh(geometry,material);\nmesh.updateMatrixWorld(true);\nconst ray=new Raycaster(new Vector3(0,0,3),new Vector3(0,0,-1),0,10);\nconst hits=ray.intersectObject(mesh,false);\nif(!hits.length||Math.abs(hits[0].distance-2)>1e-10)throw new Error(\"Interseção incorreta\");\nconsole.log({distance:hits[0].distance,point:hits[0].point.toArray()});\ngeometry.dispose();material.dispose();",
    "aiKeywords": [
      "picking",
      "intersection",
      "ray",
      "NDC"
    ],
    "aiCaveats": [
      "Cursor relativo à janela pode estar errado se o canvas não ocupa toda a tela.",
      "Raycaster visual e raycast físico podem consultar geometrias diferentes."
    ],
    "tags": [
      "web-3d",
      "interação",
      "geometria"
    ],
    "references": [
      {
        "title": "Raycaster",
        "url": "https://threejs.org/docs/pages/Raycaster.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "masteryStatus": "implementei",
    "editorialStatus": "publicado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Raycasting para responder ao problema: Como selecionar um objeto 3D com o cursor? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Raycasting no contexto de seleção de objetos 3d. Use coordenadas do elemento correto para NDC, normalize a direção e atualize matrizes. Filtre por camadas, acelere malhas densas e teste face traseira e objeto deformado. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "on-demand-rendering",
    "name": "On-Demand Rendering",
    "ptName": "Renderização sob demanda",
    "categorySlug": "threejs-web-3d",
    "conceptType": "tecnica",
    "complexity": "basico",
    "summary": "Desenha novos quadros apenas quando a cena, a câmera ou recursos visuais mudam, economizando trabalho em experiências estáticas.",
    "technicalExplanation": "Uma função de invalidação agenda um frame e agrupa múltiplas mudanças ocorridas antes dele. Em R3F, frameloop='demand' e invalidate participam desse contrato; mutações imperativas externas precisam invalidar explicitamente. Controles com damping e animações continuam mudando a cena e devem manter o agendamento enquanto houver movimento. A frequência de simulação não deve depender acidentalmente da quantidade de repaints.",
    "howItWorks": "Centralize invalidações de resize, interação e carregamento; agende no máximo um frame pendente e pare quando não houver mudanças. O exemplo usa uma fila injetada para mostrar o agendamento e pode receber requestAnimationFrame no navegador.",
    "problemsSolved": [
      "Como reduzir uso de GPU em um visualizador de produto parado?",
      "Como agrupar várias alterações de estado em um único desenho?"
    ],
    "whenToUse": [
      "Editores, visualizadores e cenas majoritariamente estáticas.",
      "Aplicações que precisam economizar energia em repouso."
    ],
    "whenNotToUse": [
      "Simulação continuamente animada sem política de invalidação.",
      "Quando mutações visuais não são conhecidas pelo agendador."
    ],
    "advantages": [
      "Reduz trabalho em repouso.",
      "Agrupa alterações próximas no tempo."
    ],
    "limitations": [
      "Mudanças não invalidadas deixam a imagem antiga.",
      "Animações e damping exigem reagendamento correto."
    ],
    "applications": [
      "Visualizadores de produto",
      "Editores 3D"
    ],
    "technologies": [
      "React Three Fiber",
      "requestAnimationFrame"
    ],
    "libraries": [
      {
        "name": "React Three Fiber",
        "url": "https://github.com/pmndrs/react-three-fiber",
        "ecosystem": "React / Three.js"
      }
    ],
    "codeExample": "// Node.js: scheduler testável; no navegador, injete requestAnimationFrame.\nfunction createInvalidator(schedule,render) {\n  let pending=false;\n  return ()=> {\n    if(pending)return;\n    pending=true;\n    schedule(()=>{pending=false;render();});\n  };\n}\nconst frames=[];let draws=0;\nconst invalidate=createInvalidator(callback=>frames.push(callback),()=>draws++);\ninvalidate();invalidate();invalidate();\nif(frames.length!==1)throw new Error(\"Não agrupou invalidações\");\nframes.shift()();invalidate();frames.shift()();\nif(draws!==2)throw new Error(\"Quantidade de desenhos inválida\");\nconsole.log({draws});",
    "aiKeywords": [
      "invalidate",
      "demand frameloop",
      "idle",
      "render scheduling"
    ],
    "aiCaveats": [
      "Evitar frameloop contínuo escondido em outro componente.",
      "Demand rendering não suspende automaticamente física, áudio ou timers."
    ],
    "tags": [
      "web-3d",
      "performance",
      "energia"
    ],
    "references": [
      {
        "title": "Scaling performance — On-demand rendering",
        "url": "https://r3f.docs.pmnd.rs/advanced/scaling-performance",
        "kind": "docs",
        "sourceName": "React Three Fiber",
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
    "aiBasicPrompt": "Use On-Demand Rendering para responder ao problema: Como reduzir uso de GPU em um visualizador de produto parado? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente On-Demand Rendering no contexto de visualizadores de produto. Implemente invalidation coalescing para câmera, resize, assets e mutações imperativas. Mantenha frames durante damping/animação e prove que o visualizador fica sem trabalho de desenho em repouso. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "monte-carlo-simulation",
    "name": "Monte Carlo Simulation",
    "ptName": "Simulação de Monte Carlo",
    "categorySlug": "matematica-transversal",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "summary": "Estima grandezas por amostragem aleatória, permitindo estudar integrais e sistemas cujos resultados variam com entradas incertas.",
    "technicalExplanation": "Para integrar f no domínio com densidade p positiva no suporte relevante, o estimador é a média de f(X)/p(X). Sob hipóteses usuais e variância finita, o erro padrão decai como O(N⁻¹/²). Usar uma distribuição conveniente sem dividir pela PDF muda a integral estimada. Sementes tornam experimentos reproduzíveis, mas pseudoaleatoriedade determinística não elimina erro estatístico.",
    "howItWorks": "Defina a quantidade alvo e a distribuição, gere amostras, acumule estimativa e variância e reporte incerteza. O exemplo integra x² em [0,1] com amostragem uniforme e calcula erro padrão amostral.",
    "problemsSolved": [
      "Como estimar uma integral difícil de resolver analiticamente?",
      "Como quantificar variação de resultados sob entradas incertas?"
    ],
    "whenToUse": [
      "Integrais de alta dimensão e análise de incerteza.",
      "Renderização estocástica e experimentos probabilísticos."
    ],
    "whenNotToUse": [
      "Problemas simples com quadratura determinística muito mais eficiente.",
      "Quando eventos raros dominam e a amostragem não os cobre."
    ],
    "advantages": [
      "Método flexível e naturalmente paralelizável.",
      "Pode estimar incerteza junto com a média."
    ],
    "limitations": [
      "Convergência lenta e ruído residual.",
      "Variância infinita ou dependência entre amostras invalida fórmulas usuais de erro."
    ],
    "applications": [
      "Estimativa de integrais",
      "Análise de incerteza"
    ],
    "technologies": [
      "JavaScript",
      "GPU compute"
    ],
    "libraries": [
      {
        "name": "seedrandom",
        "url": "https://github.com/davidbau/seedrandom",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: integral de x² de 0 a 1, PRNG fixo e variância amostral.\nlet seed=12345;\nconst random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);\nconst count=100000; let mean=0,m2=0;\nfor(let i=1;i<=count;i++) {\n  const x=random(),sample=x*x,delta=sample-mean;\n  mean+=delta/i;m2+=delta*(sample-mean);\n}\nconst variance=m2/(count-1),standardError=Math.sqrt(variance/count);\nif(Math.abs(mean-1/3)>0.01 || standardError<=0)throw new Error(\"Estimativa inválida\");\nconsole.log({mean,standardError,reference:1/3});",
    "aiKeywords": [
      "estimator",
      "variance",
      "PDF",
      "importance sampling"
    ],
    "aiCaveats": [
      "Mais amostras não corrigem um estimador enviesado.",
      "Intervalo estatístico não é garantia determinística de erro máximo."
    ],
    "tags": [
      "matemática",
      "amostragem",
      "incerteza"
    ],
    "references": [
      {
        "title": "Monte Carlo Integration",
        "url": "https://pbr-book.org/4ed/Monte_Carlo_Integration",
        "kind": "article",
        "sourceName": "Physically Based Rendering",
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
    "aiBasicPrompt": "Use Monte Carlo Simulation para responder ao problema: Como estimar uma integral difícil de resolver analiticamente? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Monte Carlo Simulation no contexto de estimativa de integrais. Declare integral, PDF, independência e semente. Calcule variância e erro padrão, compare com solução conhecida e use importance sampling apenas com pesos corretos e suporte suficiente. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "fourier-transform",
    "name": "Fourier Transform",
    "ptName": "Transformada de Fourier",
    "categorySlug": "matematica-transversal",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "summary": "Representa um sinal por componentes complexas de frequência, permitindo analisar amplitude e fase em vez de apenas valores no tempo ou espaço.",
    "technicalExplanation": "A DFT de N amostras usa X[k]=Σx[n]exp(−i2πkn/N), sob uma convenção de sinal e normalização. O espaçamento de bins é fs/N e a maior frequência sem aliasing para um sinal adequadamente limitado é fs/2. A janela finita provoca vazamento espectral quando o sinal não coincide com a periodicidade do bloco. A FFT é uma família de algoritmos para calcular a mesma DFT eficientemente.",
    "howItWorks": "Amostre com taxa conhecida, escolha janela e calcule os produtos com senos e cossenos. O exemplo implementa DFT direta O(N²) para uma senoide alinhada aos bins, verificando amplitude complexa.",
    "problemsSolved": [
      "Como descobrir quais frequências dominam um som de motor?",
      "Como separar escalas espaciais de uma textura ou de ondas?"
    ],
    "whenToUse": [
      "Análise espectral, filtragem e síntese por frequências.",
      "Convolução acelerada e modelos de ondas."
    ],
    "whenNotToUse": [
      "Quando o instante exato de um transiente importa sem análise temporal adicional.",
      "Dados subamostrados que já sofreram aliasing irreversível."
    ],
    "advantages": [
      "Separa componentes periódicas e fase.",
      "Convolução pode ser transformada em multiplicação espectral."
    ],
    "limitations": [
      "Janela e amostragem afetam a interpretação.",
      "Perde localização temporal se aplicada ao bloco inteiro sem janelas móveis."
    ],
    "applications": [
      "Análise espectral de áudio",
      "Síntese de ondas"
    ],
    "technologies": [
      "DSP",
      "Web Audio API"
    ],
    "libraries": [
      {
        "name": "fft.js",
        "url": "https://github.com/indutny/fft.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: DFT direta, forward sem normalização.\nconst N=8,x=Array.from({length:N},(_,n)=>Math.sin(2*Math.PI*2*n/N));\nconst spectrum=Array.from({length:N},(_,k)=>{\n  let re=0,im=0;\n  for(let n=0;n<N;n++) {const phase=2*Math.PI*k*n/N;re+=x[n]*Math.cos(phase);im-=x[n]*Math.sin(phase);}\n  return {re,im};\n});\nif(Math.abs(spectrum[2].im+N/2)>1e-10 || Math.abs(spectrum[6].im-N/2)>1e-10)throw new Error(\"Espectro incorreto\");\nconsole.log(spectrum);",
    "aiKeywords": [
      "DFT",
      "frequency bin",
      "phase",
      "spectral leakage"
    ],
    "aiCaveats": [
      "FFT não é uma transformada matemática diferente da DFT.",
      "Zero padding interpola o espectro, sem criar resolução física ausente."
    ],
    "tags": [
      "matemática",
      "frequência",
      "áudio"
    ],
    "references": [
      {
        "title": "The Fourier Transform and Its Applications",
        "url": "https://see.stanford.edu/materials/lsoftaee261/book-fall-07.pdf",
        "kind": "article",
        "sourceName": "Brad Osgood / Stanford",
        "verified": true
      }
    ],
    "masteryStatus": "estudando",
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Fourier Transform para responder ao problema: Como descobrir quais frequências dominam um som de motor? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Fourier Transform no contexto de análise espectral de áudio. Declare taxa de amostragem, janela, convenções de sinal e normalização. Compare senoide alinhada e desalinhada aos bins; explique Nyquist, aliasing e resolução antes de interpretar picos. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "fast-fourier-transform",
    "name": "Fast Fourier Transform",
    "ptName": "Transformada rápida de Fourier",
    "acronym": "FFT",
    "categorySlug": "matematica-transversal",
    "conceptType": "algoritmo",
    "complexity": "avancado",
    "editorialStatus": "publicado",
    "summary": "Família de algoritmos que reduz o custo de calcular a DFT explorando fatorações do tamanho e simetrias dos fatores complexos.",
    "technicalExplanation": "Cooley-Tukey decompõe a DFT em transformadas menores e combina resultados com twiddle factors, frequentemente com custo O(N log N). Radix-2 requer potência de dois, mas outras FFTs tratam comprimentos compostos ou primos. A inversa precisa de sinal e normalização compatíveis. Síntese de oceanos reais exige simetria hermitiana e evolução espectral coerente; executar uma FFT em ruído arbitrário não basta.",
    "howItWorks": "Escolha algoritmo e layout complexo, execute etapas de borboleta ou uma biblioteca testada e confira round-trip. Pendência: validar implementação e normalização contra DFT direta, incluindo simetria e derivadas para um oceano espectral; o código ainda não foi aprovado.",
    "problemsSolved": [
      "Como calcular espectros grandes sem o custo quadrático da DFT direta?",
      "Como sintetizar muitas componentes de ondas com um método eficiente?"
    ],
    "whenToUse": [
      "Blocos grandes em áudio, imagens e simulação espectral.",
      "Convolução e oceanos de grade periódica."
    ],
    "whenNotToUse": [
      "Pouquíssimas frequências em que avaliação direta é mais simples.",
      "Sem uma convenção clara de layout, sinal e escala."
    ],
    "advantages": [
      "Reduz fortemente o custo para grandes N.",
      "Base de numerosas bibliotecas DSP consolidadas."
    ],
    "limitations": [
      "Layout e normalização são fontes frequentes de erros.",
      "Comparação de referência e integração oceânica ainda pendentes."
    ],
    "applications": [
      "Oceanos espectrais",
      "Convolução de áudio"
    ],
    "technologies": [
      "Compute shaders",
      "DSP"
    ],
    "libraries": [
      {
        "name": "fft.js",
        "url": "https://github.com/indutny/fft.js",
        "ecosystem": "JavaScript"
      },
      {
        "name": "FFTW",
        "url": "https://www.fftw.org/",
        "ecosystem": "C / C++"
      }
    ],
    "codeExample": "// FFT radix-2 recursiva. A entrada tem partes real e imaginária e tamanho potência de dois.\nfunction fft(re, im) {\n  const n = re.length;\n  if (n === 1) return [re.slice(), im.slice()];\n  const pick = (a, odd) => a.filter((_, i) => i % 2 === odd);\n  const [er, ei] = fft(pick(re, 0), pick(im, 0));\n  const [or, oi] = fft(pick(re, 1), pick(im, 1));\n  const R = Array(n), I = Array(n);\n  for (let k = 0; k < n / 2; k++) {\n    const a = (-2 * Math.PI * k) / n; // twiddle factor\n    const tr = Math.cos(a) * or[k] - Math.sin(a) * oi[k];\n    const ti = Math.cos(a) * oi[k] + Math.sin(a) * or[k];\n    R[k] = er[k] + tr; I[k] = ei[k] + ti;\n    R[k + n / 2] = er[k] - tr; I[k + n / 2] = ei[k] - ti;\n  }\n  return [R, I];\n}\n// Inversa: conjuga a entrada, aplica a FFT, conjuga o resultado e divide por N.\nfunction ifft(re, im) {\n  const [R, I] = fft(re, im.map(v => -v));\n  return [R.map(v => v / re.length), I.map(v => -v / re.length)];\n}\n// 3 ciclos com amplitude 2 em 64 amostras: |X[3]| = 2 · 64 / 2 = 64\nconst N = 64;\nconst signal = Array.from({ length: N }, (_, i) => 2 * Math.cos((2 * Math.PI * 3 * i) / N));\nconst [re, im] = fft(signal, Array(N).fill(0));\nconst mag = re.map((v, k) => Math.hypot(v, im[k]));\nconst peak = mag.indexOf(Math.max(...mag.slice(0, N / 2)));\nconst [back] = ifft(re, im);\nconst error = Math.max(...back.map((v, i) => Math.abs(v - signal[i])));\nif (peak !== 3 || Math.abs(mag[3] - 64) > 1e-9 || error > 1e-9) throw new Error('FFT incorreta');\nconsole.log({ peak, magnitude: mag[3].toFixed(3), roundTripError: error });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "Cooley-Tukey",
      "butterfly",
      "Hermitian symmetry",
      "inverse FFT"
    ],
    "aiCaveats": [
      "Nem toda FFT exige potência de dois.",
      "Uma inversa sem normalização compatível altera amplitudes por um fator N."
    ],
    "tags": [
      "matemática",
      "espectro"
    ],
    "references": [
      {
        "title": "What FFTW Really Computes",
        "url": "https://www.fftw.org/fftw3_doc/What-FFTW-Really-Computes.html",
        "kind": "docs",
        "sourceName": "FFTW",
        "verified": true
      }
    ],
    "masteryStatus": "quero_aprender",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "isFavorite": false,
    "aiBasicPrompt": "Use Fast Fourier Transform para responder ao problema: Como calcular espectros grandes sem o custo quadrático da DFT direta? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Fast Fourier Transform no contexto de oceanos espectrais. Use biblioteca ou radix declarado, compare com DFT direta e teste ida-volta, impulso e senoide. Para oceano, imponha simetria hermitiana, unidades físicas e dispersão; não declare validação antes da comparação. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "gradient-descent",
    "name": "Gradient Descent",
    "ptName": "Descida do gradiente",
    "categorySlug": "matematica-transversal",
    "conceptType": "algoritmo",
    "complexity": "intermediario",
    "summary": "Atualiza parâmetros no sentido oposto ao gradiente para reduzir uma função objetivo diferenciável.",
    "technicalExplanation": "A atualização θₖ₊₁=θₖ−η∇f(θₖ) depende da taxa de aprendizado η e da curvatura. Para funções convexas suaves com gradiente L-Lipschitz, escolhas de passo apropriadas permitem garantias de convergência; em funções não convexas pode convergir a pontos estacionários sem ótimo global. Escala de parâmetros, condicionamento e gradiente incorreto podem dominar o comportamento.",
    "howItWorks": "Defina objetivo, calcule gradiente, escolha passo e itere até tolerância ou limite. O exemplo resolve uma quadrática convexa de dois parâmetros e verifica tanto gradiente quanto solução conhecida.",
    "problemsSolved": [
      "Como ajustar parâmetros de uma curva para reduzir erro?",
      "Como otimizar iluminação ou materiais contra uma função de comparação diferenciável?"
    ],
    "whenToUse": [
      "Objetivos diferenciáveis com gradiente disponível ou estimável.",
      "Ajuste contínuo de parâmetros."
    ],
    "whenNotToUse": [
      "Objetivos puramente discretos sem relaxação.",
      "Quando se exige ótimo global de uma função não convexa sem hipóteses adicionais."
    ],
    "advantages": [
      "Pouca memória na forma básica.",
      "Escala para muitos parâmetros quando gradientes são eficientes."
    ],
    "limitations": [
      "Sensível ao passo e ao condicionamento.",
      "Pode estacionar em soluções locais ou regiões planas."
    ],
    "applications": [
      "Ajuste de parâmetros",
      "Otimização de renderização"
    ],
    "technologies": [
      "JavaScript",
      "Differentiable rendering"
    ],
    "libraries": [
      {
        "name": "TensorFlow.js",
        "url": "https://github.com/tensorflow/tfjs",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: f(x,y)=(x-3)^2+2(y+1)^2, passo estável para esta quadrática.\nlet x=10,y=8;const learningRate=0.1;\nconst objective=(a,b)=>(a-3)**2+2*(b+1)**2;\nconst initial=objective(x,y);\nfor(let i=0;i<200;i++) {\n  const gx=2*(x-3),gy=4*(y+1);\n  if(Math.hypot(gx,gy)<1e-10)break;\n  x-=learningRate*gx;y-=learningRate*gy;\n}\nif(objective(x,y)>=initial || Math.hypot(x-3,y+1)>1e-6)throw new Error(\"Não convergiu\");\nconsole.log({x,y,loss:objective(x,y)});",
    "aiKeywords": [
      "gradient",
      "learning rate",
      "convexity",
      "optimization"
    ],
    "aiCaveats": [
      "Descida do gradiente não é exclusivamente uma técnica de redes neurais.",
      "Não aumentar o passo indefinidamente para tentar acelerar convergência."
    ],
    "tags": [
      "matemática",
      "otimização",
      "gradientes"
    ],
    "references": [
      {
        "title": "Convex Optimization",
        "url": "https://web.stanford.edu/~boyd/cvxbook/bv_cvxbook.pdf",
        "kind": "article",
        "sourceName": "Stephen Boyd e Lieven Vandenberghe",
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
    "aiBasicPrompt": "Use Gradient Descent para responder ao problema: Como ajustar parâmetros de uma curva para reduzir erro? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Gradient Descent no contexto de ajuste de parâmetros. Declare objetivo, gradiente, escala e regra de passo. Valide o gradiente por diferenças finitas e reporte histórico de perda e norma; diferencie convergência local de garantia global. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  }
];
