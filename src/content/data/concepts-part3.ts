import type { SeedConcept } from "./types";

/** Lote de construção, simulação e torcida: exemplos mínimos executáveis em Node.js, sem dependências externas. */
export const CONCEPTS_PART_3: SeedConcept[] = [
  {
    "slug": "web-worker",
    "name": "Web Worker",
    "ptName": "Thread de trabalho do navegador",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnologia",
    "complexity": "intermediario",
    "summary": "Executa JavaScript em uma thread separada da principal, para que cálculo pesado não bloqueie entrada, layout e renderização da página.",
    "technicalExplanation": "Um worker dedicado tem escopo global próprio, sem acesso ao DOM, e conversa com a página por mensagens. Os dados passam pela clonagem estruturada, que copia; objetos transferíveis, como ArrayBuffer, mudam de dono sem cópia e ficam destacados (byteLength 0) no remetente. Um typed array viaja transferindo o buffer subjacente. Criar o worker, carregar o script e serializar mensagens têm custo próprio, e a thread principal ainda paga para consumir o resultado, por exemplo no upload para a GPU.",
    "howItWorks": "Crie o worker cedo, envie os parâmetros por postMessage e devolva o resultado como typed arrays listados no segundo argumento, para transferir em vez de copiar. Na página, arme um temporizador: se o worker falhar ou estourar o prazo, encerre-o e rode a mesma função na thread principal. Numa cena de estádio procedural, a geometria e uma textura de ruído 3D foram geradas num worker durante o download dos demais recursos, com fallback após 10 s. O exemplo usa worker_threads do Node como análogo executável.",
    "problemsSolved": [
      "Como gerar geometria procedural pesada sem travar a página durante o carregamento?",
      "Como devolver milhões de floats de outra thread sem pagar uma cópia?"
    ],
    "whenToUse": [
      "Cálculo de CPU de dezenas de milissegundos ou mais, sem dependência de DOM.",
      "Trabalho que pode correr em paralelo ao download de outros recursos."
    ],
    "whenNotToUse": [
      "Tarefas curtas, em que criar o worker e trocar mensagens custa mais que o cálculo.",
      "Código que precisa de DOM ou de um contexto WebGL preso à thread principal, sem OffscreenCanvas."
    ],
    "advantages": [
      "Mantém entrada e animação responsivas durante o cálculo.",
      "A transferência de ArrayBuffer devolve o resultado sem cópia."
    ],
    "limitations": [
      "Sem memória compartilhada por padrão; SharedArrayBuffer exige isolamento de origem cruzada.",
      "O buffer transferido fica inutilizável no remetente, e erros no worker precisam de tratamento explícito."
    ],
    "applications": [
      "Geração procedural de malhas e texturas no carregamento",
      "Decodificação e pré-processamento de dados fora da thread principal"
    ],
    "technologies": [
      "Web Workers API",
      "Transferable objects",
      "OffscreenCanvas",
      "Node.js worker_threads"
    ],
    "libraries": [
      {
        "name": "Comlink",
        "url": "https://github.com/GoogleChromeLabs/comlink",
        "ecosystem": "JavaScript"
      }
    ],
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "aiKeywords": [
      "dedicated worker",
      "postMessage",
      "transferable ArrayBuffer",
      "structured clone",
      "main thread fallback"
    ],
    "aiCaveats": [
      "Não acessar DOM nem window dentro do worker.",
      "Não reutilizar um typed array depois de transferir seu buffer.",
      "O custo pode apenas mudar de thread ou de momento; medir o tempo total e o tempo de bloqueio."
    ],
    "tags": [
      "performance",
      "web",
      "concorrência"
    ],
    "references": [
      {
        "title": "Using Web Workers",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Using_web_workers",
        "kind": "docs",
        "sourceName": "MDN Web Docs",
        "verified": true
      },
      {
        "title": "Transferable objects",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects",
        "kind": "docs",
        "sourceName": "MDN Web Docs",
        "verified": true
      },
      {
        "title": "HTML Standard — Web workers",
        "url": "https://html.spec.whatwg.org/multipage/workers.html",
        "kind": "docs",
        "sourceName": "WHATWG",
        "verified": true
      }
    ],
    "codeExample": "// Node.js ESM: worker_threads como análogo de Web Worker. No navegador: new Worker(url,{type:\"module\"}) e self.onmessage.\nimport {Worker} from \"node:worker_threads\";\nconst workerSource=`const {parentPort}=require(\"node:worker_threads\");\nparentPort.on(\"message\",({count})=>{\n  const heights=new Float32Array(count);\n  for(let i=0;i<count;i++) heights[i]=Math.sin(i*0.01);\n  parentPort.postMessage({heights},[heights.buffer]); // transfere, não copia\n});`;\nfunction generateOnMainThread(count) {\n  const heights=new Float32Array(count);\n  for(let i=0;i<count;i++) heights[i]=Math.sin(i*0.01);\n  return heights;\n}\nfunction generate(count,timeoutMs) {\n  return new Promise((resolve)=>{\n    const worker=new Worker(workerSource,{eval:true});\n    const fallback=()=>{ worker.terminate(); resolve({heights:generateOnMainThread(count),source:\"main\"}); };\n    const timer=setTimeout(fallback,timeoutMs);\n    worker.once(\"error\",()=>{ clearTimeout(timer); fallback(); });\n    worker.once(\"message\",({heights})=>{ clearTimeout(timer); worker.terminate(); resolve({heights,source:\"worker\"}); });\n    worker.postMessage({count});\n  });\n}\nconst input=new Float32Array(1024);\nconst {port1,port2}=new MessageChannel();\nport1.postMessage(input,[input.buffer]);\nport1.close(); port2.close();\nif(input.byteLength!==0) throw new Error(\"Buffer deveria estar destacado após a transferência\");\nconst result=await generate(100000,10000);\nconst expected=generateOnMainThread(100000);\nif(result.heights.length!==expected.length || result.heights[4321]!==expected[4321]) throw new Error(\"Resultado divergente\");\nconsole.log({source:result.source,samples:result.heights.length,detachedBytes:input.byteLength});",
    "codeLanguage": "javascript",
    "editorialStatus": "verificado",
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Web Worker para responder ao problema: Como gerar geometria procedural pesada sem travar a página durante o carregamento? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Web Worker no contexto de geração procedural de malhas e texturas no carregamento. Crie o worker antes dos demais downloads, devolva typed arrays pela lista de transferência e trate erro e timeout com fallback que executa a mesma função na thread principal. Meça tempo de bloqueio da thread principal com e sem o worker. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "procedural-generation",
    "name": "Procedural Generation",
    "ptName": "Geração procedural",
    "categorySlug": "geracao-procedural",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Constrói geometria e conteúdo por código a partir de parâmetros e sementes, em vez de carregar um modelo pronto; alterar uma medida recalcula o resultado inteiro.",
    "technicalExplanation": "Um gerador é uma função que leva parâmetros e semente a buffers de vértices, índices e instâncias. Com um gerador pseudoaleatório semeado e ordem de consumo fixa, a mesma entrada produz a mesma saída, o que permite cache, testes e reprodução de defeitos. Regras paramétricas (medidas, contagens, perfis) descrevem a estrutura; ruído e amostragem acrescentam variação controlada. O que se economiza em download é pago em tempo de CPU na geração e em memória para o resultado.",
    "howItWorks": "Declare parâmetros com unidades e derive deles as dimensões dependentes. Percorra a estrutura emitindo posições, normais e matrizes de instância, sorteando variações de um PRNG semeado. Como o gerador conhece a cena, pode omitir o que nunca será visto: num estádio com câmera fixa e leve parallax, gerar apenas a abertura angular visível, com margens distintas para detalhe (±68°) e estrutura (±71°), levou cerca de 1,08 milhão de triângulos a 707 mil, mantendo fora do quadro só o que projeta sombra dentro dele. O exemplo gera uma arquibancada determinística.",
    "problemsSolved": [
      "Como construir um estádio inteiro sem baixar um modelo 3D?",
      "Como alterar uma medida e ver toda a estrutura se recalcular de forma coerente?",
      "Como reproduzir exatamente a mesma variação aleatória em outra máquina?"
    ],
    "whenToUse": [
      "Estruturas regulares ou repetitivas descritas por regras e medidas.",
      "Conteúdo que precisa de variações, iteração rápida de proporções ou download pequeno."
    ],
    "whenNotToUse": [
      "Formas orgânicas únicas, mais baratas de esculpir que de descrever por regras.",
      "Quando o tempo de geração no dispositivo excede o de baixar e decodificar um asset pronto."
    ],
    "advantages": [
      "Download pequeno e iteração por parâmetros.",
      "Determinismo por semente facilita teste e cache.",
      "O gerador pode adaptar o detalhe à câmera e ao dispositivo."
    ],
    "limitations": [
      "Custo de CPU e memória no cliente durante a geração.",
      "Regras cobrem mal exceções artísticas; cada caso especial vira código.",
      "Mudar a ordem de consumo do PRNG altera toda a saída."
    ],
    "applications": [
      "Arquitetura paramétrica, como estádios e arquibancadas",
      "Terrenos e distribuição de objetos",
      "Variações de cenário por semente"
    ],
    "technologies": [
      "Three.js BufferGeometry",
      "PRNG semeado",
      "Typed arrays"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "aiKeywords": [
      "parametric modeling",
      "seeded PRNG",
      "BufferGeometry",
      "deterministic generation",
      "procedural mesh"
    ],
    "aiCaveats": [
      "Não usar Math.random quando o resultado precisa ser reproduzível.",
      "Declarar unidades e intervalos válidos de cada parâmetro.",
      "Não confundir variação procedural com simulação física."
    ],
    "tags": [
      "procedural",
      "terrenos",
      "determinismo"
    ],
    "references": [
      {
        "title": "Procedural Content Generation in Games",
        "url": "https://pcgbook.com/",
        "kind": "article",
        "sourceName": "Shaker, Togelius & Nelson (Springer)",
        "verified": true
      },
      {
        "title": "BufferGeometry",
        "url": "https://threejs.org/docs/pages/BufferGeometry.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "codeExample": "// Node.js: arquibancada paramétrica determinística; a mesma semente e os mesmos parâmetros geram a mesma saída.\nfunction mulberry32(seed) {\n  let state=seed>>>0;\n  return ()=>{\n    state=(state+0x6D2B79F5)>>>0;\n    let t=state;\n    t=Math.imul(t^(t>>>15),t|1);\n    t^=t+Math.imul(t^(t>>>7),t|61);\n    return ((t^(t>>>14))>>>0)/4294967296;\n  };\n}\nfunction buildStand({rows,seatsPerRow,rowDepth,rowRise,seatSpacing,occupancy,seed}) {\n  const random=mulberry32(seed), seats=[];\n  for(let row=0;row<rows;row++) for(let seat=0;seat<seatsPerRow;seat++) {\n    seats.push({\n      x:(seat-(seatsPerRow-1)/2)*seatSpacing, // metros\n      y:row*rowRise,\n      z:row*rowDepth,\n      occupied:random()<occupancy\n    });\n  }\n  return seats;\n}\nconst params={rows:12,seatsPerRow:40,rowDepth:0.8,rowRise:0.45,seatSpacing:0.5,occupancy:0.7,seed:2024};\nconst a=buildStand(params), b=buildStand(params), taller=buildStand({...params,rows:20});\nif(JSON.stringify(a)!==JSON.stringify(b)) throw new Error(\"Geração não determinística\");\nif(a.length!==480 || taller.length!==800) throw new Error(\"Contagem inválida\");\nif(Math.abs(taller.at(-1).y-19*0.45)>1e-9) throw new Error(\"Altura não acompanha o parâmetro\");\nconsole.log({seats:a.length,occupied:a.filter((s)=>s.occupied).length,topRowHeight:taller.at(-1).y});",
    "codeLanguage": "javascript",
    "editorialStatus": "verificado",
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Procedural Generation para responder ao problema: Como construir um estádio inteiro sem baixar um modelo 3D? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Procedural Generation no contexto de arquitetura paramétrica, como estádios e arquibancadas. Exponha parâmetros com unidades, derive as dimensões dependentes e use um PRNG semeado com ordem de consumo estável. Emita BufferGeometry e matrizes de instância, e restrinja a geração ao que a câmera pode ver, com margem de segurança e preservando os projetores de sombra. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "blockout",
    "name": "Blockout",
    "ptName": "Blocagem (graybox)",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "basico",
    "summary": "Primeira versão de uma cena feita só com volumes simples, para validar escala, proporção, enquadramento e percurso antes de investir em arte final.",
    "technicalExplanation": "O blockout separa decisões espaciais de decisões de superfície. Caixas, rampas e cilindros em escala real, com material neutro, bastam para avaliar silhueta, distâncias, campo de visão e legibilidade do percurso. Como cada volume é barato de mover, o custo de errar é baixo; depois de modelagem, UVs e materiais, o mesmo ajuste invalida trabalho caro. As medidas aprovadas (alturas, larguras, pivôs e a câmera) passam a ser o contrato que a arte final deve respeitar.",
    "howItWorks": "Defina a unidade e as métricas de referência, como altura de uma pessoa, degrau e largura de passagem. Monte a cena com primitivas, posicione a câmera real e itere até o enquadramento e as proporções funcionarem. Registre as medidas e só então substitua os blocos por geometria detalhada, mantendo origem e escala. Em cena procedural, o blockout pode ser o próprio gerador com o detalhe desligado. O exemplo trata os blocos como dados e os valida contra métricas.",
    "problemsSolved": [
      "Como acertar proporção e enquadramento antes de modelar detalhes?",
      "Como descobrir cedo que um espaço é estreito, alto ou distante demais?"
    ],
    "whenToUse": [
      "Início de qualquer cena ou nível cujo layout ainda pode mudar.",
      "Validação de câmera, escala e ritmo com as partes interessadas."
    ],
    "whenNotToUse": [
      "Como entrega visual final ou para avaliar materiais e iluminação definitiva.",
      "Quando o layout já está fixado por dados externos, como planta ou escaneamento."
    ],
    "advantages": [
      "Iteração rápida e barata sobre o espaço.",
      "Expõe problemas de escala antes da arte cara."
    ],
    "limitations": [
      "Não revela custo de renderização nem leitura de materiais finais.",
      "Exige disciplina para manter as medidas ao substituir os blocos."
    ],
    "applications": [
      "Level design em graybox",
      "Estudo de enquadramento de cenas 3D na web",
      "Proxies para colisão e pré-visualização"
    ],
    "technologies": [
      "Primitivas geométricas",
      "Three.js BoxGeometry",
      "Blender"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      },
      {
        "name": "ProBuilder",
        "url": "https://docs.unity3d.com/Packages/com.unity.probuilder@6.0/manual/index.html",
        "ecosystem": "Unity"
      }
    ],
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "aiKeywords": [
      "graybox",
      "blockout",
      "level design metrics",
      "scene scale",
      "camera framing"
    ],
    "aiCaveats": [
      "Trabalhar em escala real e declarar a unidade.",
      "Não avaliar desempenho final a partir do blockout.",
      "Preservar origem, escala e câmera ao trocar blocos por assets finais."
    ],
    "tags": [
      "pipeline",
      "assets",
      "prototipagem"
    ],
    "references": [
      {
        "title": "Blockout",
        "url": "https://book.leveldesignbook.com/process/blockout",
        "kind": "article",
        "sourceName": "The Level Design Book",
        "verified": true
      },
      {
        "title": "BoxGeometry",
        "url": "https://threejs.org/docs/pages/BoxGeometry.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "codeExample": "// Node.js: blockout como dados (caixas em metros) validado contra métricas de jogabilidade antes de existir arte final.\nconst metrics={maxStepHeight:0.4,minCorridorWidth:1.2,maxJumpGap:2.5};\nconst blocks=[\n  {name:\"piso\",min:[0,0,0],max:[10,0.2,4]},\n  {name:\"degrau\",min:[10,0,0],max:[12,0.55,4]},\n  {name:\"plataforma\",min:[14,0,1],max:[18,0.55,3]}\n];\nfunction validate(blocksInOrder) {\n  const issues=[];\n  for(let i=0;i<blocksInOrder.length;i++) {\n    const block=blocksInOrder[i], width=block.max[2]-block.min[2];\n    if(width<metrics.minCorridorWidth) issues.push(`${block.name}: largura ${width} m`);\n    if(i===0) continue;\n    const previous=blocksInOrder[i-1];\n    const step=block.max[1]-previous.max[1], gap=block.min[0]-previous.max[0];\n    if(step>metrics.maxStepHeight) issues.push(`${block.name}: degrau ${step.toFixed(2)} m`);\n    if(gap>metrics.maxJumpGap) issues.push(`${block.name}: vão ${gap.toFixed(2)} m`);\n  }\n  return issues;\n}\nconst valid=validate(blocks);\nconst broken=validate([blocks[0],{name:\"muro\",min:[10,0,0],max:[12,1.5,4]},{name:\"viga\",min:[16,0,1.5],max:[20,1.5,2]}]);\nif(valid.length!==0) throw new Error(`Blockout válido reprovado: ${valid.join(\"; \")}`);\nif(broken.length!==3) throw new Error(\"Problemas de métrica não detectados\");\nconsole.log({valid:valid.length===0,issuesFound:broken});",
    "codeLanguage": "javascript",
    "editorialStatus": "verificado",
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Blockout para responder ao problema: Como acertar proporção e enquadramento antes de modelar detalhes? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Blockout no contexto de estudo de enquadramento de cenas 3D na web. Monte a cena com primitivas em escala real, câmera definitiva e material neutro, e mantenha as medidas em uma tabela de parâmetros. Valide métricas de passagem, degrau e distância e descreva como cada bloco será substituído sem alterar origem e escala. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "verlet-integration",
    "name": "Verlet Integration",
    "ptName": "Integração de Verlet",
    "categorySlug": "fisica-simulacoes",
    "conceptType": "algoritmo",
    "complexity": "intermediario",
    "summary": "Integra o movimento de partículas a partir da posição atual e da anterior e impõe restrições de distância por relaxação iterativa; base comum de cordas e tecidos em tempo real.",
    "technicalExplanation": "No Verlet de posição, x(t+Δt)=2x(t)−x(t−Δt)+a·Δt²: a velocidade fica implícita na diferença entre posições, e o esquema tem erro global de segunda ordem e é reversível no tempo com passo constante. Restrições de comprimento são satisfeitas deslocando os dois extremos até a distância de repouso, em várias passadas (relaxação de Gauss-Seidel). Mover uma posição altera automaticamente a velocidade implícita, o que simplifica colisões e pontos fixos. A rigidez aparente depende do número de iterações e do passo, não de uma constante física.",
    "howItWorks": "Para cada partícula livre, calcule o deslocamento desde o quadro anterior, aplique amortecimento e some a aceleração vezes Δt². Em seguida, percorra as restrições algumas vezes corrigindo pares de partículas e reposicione as que invadem colisores, como a esfera do ponteiro. Partículas fixas têm peso zero. Numa cena com cerca de cem faixas de torcida, cada faixa é um conjunto pequeno de partículas recalculado a cada quadro e empurrado pelo cursor. O exemplo simula uma faixa 2D presa por uma ponta.",
    "problemsSolved": [
      "Como simular faixas e bandeiras que reagem ao cursor sem um motor de física completo?",
      "Como manter o comprimento de uma corda sem molas rígidas instáveis?"
    ],
    "whenToUse": [
      "Tecidos, cordas e cabelos visuais com centenas ou poucos milhares de partículas.",
      "Interação direta em que posições são impostas por ponteiro, colisores ou pontos fixos."
    ],
    "whenNotToUse": [
      "Quando rigidez, massa e amortecimento precisam corresponder a grandezas físicas medidas.",
      "Com passo de tempo variável sem correção do termo de velocidade implícita."
    ],
    "advantages": [
      "Simples, barato e estável para restrições rígidas.",
      "Colisões e pontos fixos resolvidos por projeção de posição."
    ],
    "limitations": [
      "A rigidez depende das iterações e do passo de tempo.",
      "A relaxação sequencial converge devagar em malhas grandes e depende da ordem das restrições.",
      "Passo variável corrompe a velocidade implícita e introduz erro de energia."
    ],
    "applications": [
      "Faixas, bandeiras e tecidos decorativos",
      "Cordas e correntes",
      "Ragdolls simples por restrições"
    ],
    "technologies": [
      "Verlet de posição",
      "Position Based Dynamics",
      "Typed arrays"
    ],
    "libraries": [
      {
        "name": "verlet-js",
        "url": "https://github.com/subprotocol/verlet-js",
        "ecosystem": "JavaScript"
      }
    ],
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "visualDemoKey": "cloth",
    "aiKeywords": [
      "position Verlet",
      "distance constraint",
      "constraint relaxation",
      "cloth simulation",
      "position based dynamics"
    ],
    "aiCaveats": [
      "Usar passo fixo; o Verlet de posição assume Δt constante.",
      "Não descrever o número de iterações como rigidez física.",
      "Limitar o deslocamento por quadro para evitar que partículas atravessem colisores."
    ],
    "tags": [
      "física",
      "tecido",
      "simulação"
    ],
    "references": [
      {
        "title": "Advanced Character Physics",
        "url": "https://www.cs.cmu.edu/afs/cs/academic/class/15462-s13/www/lec_slides/Jakobsen.pdf",
        "kind": "paper",
        "sourceName": "Thomas Jakobsen (GDC 2001), cópia hospedada pela CMU",
        "verified": true
      },
      {
        "title": "Computer \"Experiments\" on Classical Fluids. I. Thermodynamical Properties of Lennard-Jones Molecules",
        "url": "https://doi.org/10.1103/PhysRev.159.98",
        "kind": "paper",
        "sourceName": "Loup Verlet, Physical Review (1967)",
        "verified": true
      }
    ],
    "codeExample": "// Node.js: faixa 2D com Verlet de posição; unidades em metros e segundos, passo fixo.\nconst count=12, restLength=0.25, dt=1/60, gravity=-9.81, damping=0.99, iterations=30;\nconst points=Array.from({length:count},(_,i)=>({x:i*restLength,y:0,px:i*restLength,py:0,pinned:i===0}));\nfunction step(pointer) {\n  for(const p of points) {\n    if(p.pinned) continue;\n    const vx=(p.x-p.px)*damping, vy=(p.y-p.py)*damping;\n    p.px=p.x; p.py=p.y;\n    p.x+=vx; p.y+=vy+gravity*dt*dt;\n  }\n  for(let k=0;k<iterations;k++) {\n    for(let i=0;i<count-1;i++) {\n      const a=points[i], b=points[i+1];\n      const dx=b.x-a.x, dy=b.y-a.y, distance=Math.hypot(dx,dy)||1e-9;\n      const correction=(distance-restLength)/distance;\n      const wa=a.pinned?0:1, wb=b.pinned?0:1, total=wa+wb;\n      if(total===0) continue;\n      a.x+=dx*correction*wa/total; a.y+=dy*correction*wa/total;\n      b.x-=dx*correction*wb/total; b.y-=dy*correction*wb/total;\n    }\n    if(pointer) for(const p of points) {\n      if(p.pinned) continue;\n      const dx=p.x-pointer.x, dy=p.y-pointer.y, distance=Math.hypot(dx,dy)||1e-9;\n      if(distance<pointer.radius) { p.x=pointer.x+dx/distance*pointer.radius; p.y=pointer.y+dy/distance*pointer.radius; }\n    }\n  }\n}\nfor(let frame=0;frame<600;frame++) step(frame<120?{x:1.2,y:-0.4,radius:0.3}:null);\nlet maxStretch=0;\nfor(let i=0;i<count-1;i++) maxStretch=Math.max(maxStretch,Math.abs(Math.hypot(points[i+1].x-points[i].x,points[i+1].y-points[i].y)-restLength)/restLength);\nconst tip=points.at(-1);\nif(points[0].x!==0 || points[0].y!==0) throw new Error(\"Ponto fixo se moveu\");\nif(maxStretch>0.02) throw new Error(`Restrição violada: ${maxStretch}`);\nif(Math.abs(tip.x)>0.2 || tip.y>-(count-1)*restLength*0.97) throw new Error(\"Faixa não repousou na vertical\");\nconsole.log({tip:{x:+tip.x.toFixed(3),y:+tip.y.toFixed(3)},maxStretch:+maxStretch.toFixed(4)});",
    "codeLanguage": "javascript",
    "editorialStatus": "verificado",
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Verlet Integration para responder ao problema: Como simular faixas e bandeiras que reagem ao cursor sem um motor de física completo? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Verlet Integration no contexto de faixas, bandeiras e tecidos decorativos. Use Verlet de posição com passo fixo, amortecimento explícito e restrições de distância relaxadas em número declarado de iterações. Trate pontos fixos com peso zero e a esfera do ponteiro como colisor por projeção. Meça o alongamento máximo das restrições. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "vertex-texture-fetch",
    "name": "Vertex Texture Fetch",
    "ptName": "Leitura de textura no vertex shader",
    "acronym": "VTF",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "summary": "Lê uma textura de dados no vertex shader para posicionar vértices, de modo que a CPU envie apenas o estado compacto da simulação e a GPU reconstrua a malha.",
    "technicalExplanation": "Em WebGL 2, o vertex shader pode amostrar texturas; texelFetch lê um texel por coordenada inteira, sem filtragem nem mipmaps, o que convém a dados. Uma textura float (por exemplo RGBA32F) guarda um ponto de controle por texel: linha para o objeto, coluna para a partícula. Cada vértice carrega apenas parâmetros estáticos, como índice da faixa e posição ao longo dela, e calcula a posição final interpolando texels vizinhos. Normais saem de derivadas analíticas ou de diferenças entre amostras. O volume enviado por quadro cai da malha inteira para o conjunto de partículas.",
    "howItWorks": "Crie uma DataTexture float com filtro NEAREST, uma linha por faixa. A cada quadro, escreva as posições simuladas no array e marque needsUpdate. No vertex shader, localize o trecho pelo parâmetro u, busque quatro texels consecutivos e avalie Catmull-Rom; a tangente e a direção transversal dão a normal para a iluminação. Numa cena com cerca de cem faixas, o envio por quadro caiu de aproximadamente 160 KB de vértices para 36 KB de partículas. O exemplo emula a busca e a interpolação na CPU e compara os tamanhos de upload.",
    "problemsSolved": [
      "Como animar muitas malhas deformáveis sem reenviar todos os vértices a cada quadro?",
      "Como reconstruir uma curva suave e suas normais na GPU a partir de poucas partículas?"
    ],
    "whenToUse": [
      "Simulação com poucos pontos de controle e malha de exibição muito mais densa.",
      "Muitos objetos semelhantes cujo estado cabe em linhas de uma textura."
    ],
    "whenNotToUse": [
      "Malhas estáticas ou deformações expressas por uniforms simples.",
      "Quando a CPU precisa da malha final, por exemplo para colisão ou raycasting exatos."
    ],
    "advantages": [
      "Reduz o upload por quadro ao estado da simulação.",
      "A densidade da malha pode mudar sem alterar a simulação.",
      "Combina com instancing: uma geometria-base para todas as faixas."
    ],
    "limitations": [
      "Bounding volumes da CPU não acompanham o deslocamento; exige limites conservadores ou culling desativado.",
      "Passes de sombra e profundidade precisam repetir o mesmo deslocamento.",
      "Amostrar float com NEAREST é núcleo do WebGL 2, mas filtragem linear e renderização para float dependem de extensões."
    ],
    "applications": [
      "Faixas e tecidos reconstruídos na GPU",
      "Partículas e multidões guiadas por textura de estado",
      "Deslocamento de superfícies por mapa de altura"
    ],
    "technologies": [
      "WebGL 2 texelFetch",
      "Three.js DataTexture",
      "GLSL ES 3.00",
      "RGBA32F"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript",
      "TypeScript"
    ],
    "aiKeywords": [
      "vertex texture fetch",
      "texelFetch",
      "DataTexture",
      "float texture",
      "Catmull-Rom in vertex shader",
      "GPU-driven mesh"
    ],
    "aiCaveats": [
      "Usar filtro NEAREST e nenhum mipmap em textura de dados.",
      "Replicar o deslocamento nos materiais de sombra e profundidade.",
      "Ajustar ou desativar o frustum culling, pois a geometria-base não representa a posição final."
    ],
    "tags": [
      "shaders",
      "gpu",
      "tecido",
      "partículas"
    ],
    "references": [
      {
        "title": "DataTexture",
        "url": "https://threejs.org/docs/pages/DataTexture.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      },
      {
        "title": "texelFetch — OpenGL ES 3.0 Reference Pages",
        "url": "https://registry.khronos.org/OpenGL-Refpages/es3.0/html/texelFetch.xhtml",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "GPU Gems 2, Chapter 18: Using Vertex Texture Displacement for Realistic Water Rendering",
        "url": "https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-18-using-vertex-texture-displacement",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      }
    ],
    "codeExample": "// Node.js: emula na CPU o que o vertex shader faz com texelFetch(particles, ivec2(column,row), 0).\nconst strips=100, particlesPerStrip=24, segmentsPerSpan=4;\nconst texture=new Float32Array(strips*particlesPerStrip*4); // RGBA32F: xyz + livre\nfor(let row=0;row<strips;row++) for(let column=0;column<particlesPerStrip;column++) {\n  const offset=(row*particlesPerStrip+column)*4;\n  texture[offset]=column*0.25; texture[offset+1]=Math.sin(column*0.7+row)*0.1; texture[offset+2]=row;\n}\nfunction texelFetch(column,row) {\n  const clamped=Math.min(Math.max(column,0),particlesPerStrip-1), offset=(row*particlesPerStrip+clamped)*4;\n  return [texture[offset],texture[offset+1],texture[offset+2]];\n}\nfunction catmullRom(p0,p1,p2,p3,t) {\n  return p1.map((_,axis)=>0.5*((2*p1[axis])+(-p0[axis]+p2[axis])*t+(2*p0[axis]-5*p1[axis]+4*p2[axis]-p3[axis])*t*t+(-p0[axis]+3*p1[axis]-3*p2[axis]+p3[axis])*t*t*t));\n}\n// Cada vértice carrega só (row, u): o shader localiza o trecho e interpola os quatro texels vizinhos.\nfunction vertexPosition(row,u) {\n  const scaled=Math.min(u,1-1e-7)*(particlesPerStrip-1), span=Math.floor(scaled), t=scaled-span;\n  return catmullRom(texelFetch(span-1,row),texelFetch(span,row),texelFetch(span+1,row),texelFetch(span+2,row),t);\n}\nconst row=7, column=5;\nconst onParticle=vertexPosition(row,column/(particlesPerStrip-1)), particle=texelFetch(column,row);\nif(onParticle.some((value,axis)=>Math.abs(value-particle[axis])>1e-5)) throw new Error(\"Curva não passa pela partícula\");\nconst between=vertexPosition(row,(column+0.5)/(particlesPerStrip-1));\nif(!(between[0]>particle[0] && between[0]<texelFetch(column+1,row)[0])) throw new Error(\"Interpolação fora do trecho\");\nconst verticesPerStrip=((particlesPerStrip-1)*segmentsPerSpan+1)*2;\nconst meshUploadBytes=strips*verticesPerStrip*6*4; // posição + normal reenviadas a cada quadro\nconst textureUploadBytes=texture.byteLength;\nif(textureUploadBytes>=meshUploadBytes) throw new Error(\"Textura deveria ser menor que a malha\");\nconsole.log({meshUploadKB:meshUploadBytes/1024,textureUploadKB:textureUploadBytes/1024});",
    "codeLanguage": "javascript",
    "editorialStatus": "verificado",
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Vertex Texture Fetch para responder ao problema: Como animar muitas malhas deformáveis sem reenviar todos os vértices a cada quadro? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Vertex Texture Fetch no contexto de faixas e tecidos reconstruídos na GPU. Armazene as partículas em DataTexture RGBA32F com filtro NEAREST, uma linha por faixa, e reconstrua posição e normal no vertex shader com texelFetch e Catmull-Rom. Use uma geometria-base instanciada, replique o deslocamento no passe de sombra e defina limites conservadores para o culling. Compare bytes enviados por quadro com a abordagem de malha na CPU. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "billboard-impostor",
    "name": "Impostors",
    "ptName": "Impostores (billboards)",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Substitui objetos 3D distantes por planos texturizados voltados para a câmera, trocando geometria por imagem para desenhar multidões e vegetação com custo baixo.",
    "technicalExplanation": "Um billboard é um quad cuja base é reconstruída a partir da câmera: no modo esférico encara o observador em todos os eixos; no cilíndrico gira apenas em torno do eixo vertical, o que mantém pessoas e árvores em pé. Um impostor é o billboard que exibe uma imagem pré-renderizada do objeto, em geral escolhida num atlas por ângulo ou variação. O custo de vértices cai para quatro por objeto, mas o de pixels permanece e pode crescer com recortes sobrepostos. A ilusão depende de distância, paralaxe pequena e iluminação compatível com a cena.",
    "howItWorks": "Guarde um ponto âncora por objeto e expanda o quad no vertex shader com os vetores direita e cima derivados da câmera. Selecione o quadro do atlas por instância e descarte pixels transparentes com alpha test, que dispensa ordenação. Desenhe todos num único lote instanciado. Numa arquibancada, cada torcedor é um plano com um sprite do atlas: de longe lê-se como volume, a uma fração do custo. O exemplo calcula as bases esférica e cilíndrica e confere a orientação do quad.",
    "problemsSolved": [
      "Como desenhar dezenas de milhares de torcedores sem modelar cada um em 3D?",
      "Como manter objetos distantes legíveis com quatro vértices cada?"
    ],
    "whenToUse": [
      "Objetos numerosos, distantes e vistos de uma faixa estreita de ângulos.",
      "Último nível de detalhe de vegetação, multidões e adereços."
    ],
    "whenNotToUse": [
      "Objetos próximos, com paralaxe evidente ou vistos de cima.",
      "Cenas já limitadas por fill rate, em que recortes sobrepostos pioram o custo."
    ],
    "advantages": [
      "Custo geométrico mínimo por objeto.",
      "Combina com instancing e atlas num único draw call."
    ],
    "limitations": [
      "A ilusão quebra de perto e sob mudança de ângulo.",
      "Iluminação e sombras não correspondem a um volume real sem tratamento específico.",
      "Transparência exige alpha test ou ordenação."
    ],
    "applications": [
      "Torcida em arquibancadas",
      "Árvores e vegetação distante",
      "Partículas e efeitos voltados à câmera"
    ],
    "technologies": [
      "Three.js InstancedMesh",
      "Three.js Sprite",
      "Alpha test",
      "Texture atlas"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL"
    ],
    "aiKeywords": [
      "billboard",
      "impostor",
      "camera-facing quad",
      "cylindrical billboard",
      "sprite atlas",
      "alpha test"
    ],
    "aiCaveats": [
      "Declarar se o billboard é esférico ou travado no eixo vertical.",
      "Não prometer redução de custo de pixels; medir overdraw.",
      "No passe de sombra a câmera é a luz: definir explicitamente para onde o quad se orienta."
    ],
    "tags": [
      "performance",
      "multidão",
      "texturas"
    ],
    "references": [
      {
        "title": "Sprite",
        "url": "https://threejs.org/docs/pages/Sprite.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      },
      {
        "title": "GPU Gems 3, Chapter 21: True Impostors",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-iv-image-effects/chapter-21-true-impostors",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "Billboards",
        "url": "https://www.opengl-tutorial.org/intermediate-tutorials/billboards-particles/billboards/",
        "kind": "article",
        "sourceName": "opengl-tutorial.org",
        "verified": true
      }
    ],
    "codeExample": "// Node.js: base de billboard esférico e cilíndrico; vetores em espaço de mundo, Y para cima.\nconst sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];\nconst cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];\nconst dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];\nconst normalize=(v)=>{ const length=Math.hypot(...v); if(length<1e-9) throw new Error(\"Vetor degenerado\"); return v.map((c)=>c/length); };\nfunction billboardBasis(center,cameraPosition,lockY) {\n  const toCamera=sub(cameraPosition,center);\n  const forward=normalize(lockY?[toCamera[0],0,toCamera[2]]:toCamera);\n  const right=normalize(cross([0,1,0],forward));\n  const up=lockY?[0,1,0]:cross(forward,right);\n  return {right,up,forward};\n}\nfunction quadCorners(center,basis,width,height) {\n  return [[-0.5,0],[0.5,0],[0.5,1],[-0.5,1]].map(([u,v])=>center.map((c,axis)=>c+basis.right[axis]*u*width+basis.up[axis]*v*height));\n}\nconst center=[4,0,-10], camera=[0,6,12];\nconst spherical=billboardBasis(center,camera,false), cylindrical=billboardBasis(center,camera,true);\nconst corners=quadCorners(center,cylindrical,0.6,1.8);\nconst quadNormal=normalize(cross(sub(corners[1],corners[0]),sub(corners[3],corners[0])));\nif(Math.abs(dot(spherical.forward,normalize(sub(camera,center)))-1)>1e-9) throw new Error(\"Billboard esférico não encara a câmera\");\nif(Math.abs(cylindrical.up[1]-1)>1e-9 || Math.abs(cylindrical.forward[1])>1e-9) throw new Error(\"Billboard cilíndrico inclinou\");\nif(dot(quadNormal,sub(camera,center))<=0) throw new Error(\"Quad de costas para a câmera\");\nif(Math.abs(corners[3][1]-1.8)>1e-9) throw new Error(\"Altura do torcedor incorreta\");\nconsole.log({sphericalForward:spherical.forward.map((c)=>+c.toFixed(3)),cylindricalForward:cylindrical.forward.map((c)=>+c.toFixed(3))});",
    "codeLanguage": "javascript",
    "editorialStatus": "verificado",
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Impostors para responder ao problema: Como desenhar dezenas de milhares de torcedores sem modelar cada um em 3D? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Impostors no contexto de torcida em arquibancadas. Use um InstancedMesh de quads com âncora na base, billboard cilíndrico calculado no vertex shader e quadro de atlas por instância. Descarte transparência com alpha test, defina a orientação no passe de sombra e meça draw calls e overdraw. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  },
  {
    "slug": "texture-atlas",
    "name": "Texture Atlas",
    "ptName": "Atlas de texturas",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Reúne várias imagens numa única textura e endereça cada uma por um retângulo de UV, permitindo que muitos objetos compartilhem material e lote de desenho.",
    "technicalExplanation": "Trocar de textura entre objetos quebra lotes; com um atlas, a variação passa a ser um deslocamento e uma escala de UV, que podem ser atributos por instância. O preço está na filtragem: amostragem bilinear e mipmaps misturam texels de regiões vizinhas e produzem vazamento nas bordas. Mitiga-se com margem entre regiões, recuo de meio texel, extrusão das bordas e limite de níveis de mip. A repetição por wrap deixa de valer por região e precisa ser emulada no shader. O tamanho total é limitado pela dimensão máxima de textura do dispositivo.",
    "howItWorks": "Empacote as imagens em grade regular ou com um empacotador de retângulos e registre a região de cada uma. No shader, calcule uv·escala+deslocamento com os valores do quadro escolhido. Reserve margem proporcional ao menor nível de mip usado. Numa multidão de impostores, cada instância sorteia um quadro do atlas de torcedores e todas são desenhadas com um único material. O exemplo calcula regiões com recuo de meio texel e verifica que nenhuma invade a vizinha.",
    "problemsSolved": [
      "Como variar a aparência de milhares de instâncias sem trocar de textura?",
      "Como reduzir requisições e trocas de estado causadas por muitas imagens pequenas?"
    ],
    "whenToUse": [
      "Muitos sprites ou variações pequenas usados pelo mesmo material.",
      "Lotes instanciados que precisam de aparência distinta por instância."
    ],
    "whenNotToUse": [
      "Texturas que dependem de repetição por wrap.",
      "Imagens grandes que estourariam o tamanho máximo de textura ou ocupariam memória mesmo quando só parte é usada."
    ],
    "advantages": [
      "Menos trocas de estado e possibilidade de um único draw call.",
      "Um download e um upload em vez de muitos."
    ],
    "limitations": [
      "Vazamento entre regiões com filtragem e mipmaps.",
      "Sem wrap nativo por região.",
      "Atualizar uma imagem exige refazer ou reenviar o atlas."
    ],
    "applications": [
      "Sprites de multidão e de partículas",
      "Fontes e ícones em interfaces de jogos",
      "Flipbooks de animação"
    ],
    "technologies": [
      "UV offset e scale",
      "Mipmaps",
      "Three.js Texture",
      "KHR_texture_transform"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      },
      {
        "name": "free-tex-packer",
        "url": "https://github.com/odrick/free-tex-packer",
        "ecosystem": "JavaScript"
      }
    ],
    "languages": [
      "JavaScript",
      "TypeScript",
      "GLSL"
    ],
    "aiKeywords": [
      "texture atlas",
      "sprite sheet",
      "UV offset scale",
      "texture bleeding",
      "half-texel inset",
      "mipmap padding"
    ],
    "aiCaveats": [
      "Reservar margem entre regiões e considerar os mipmaps.",
      "Não usar wrap repeat esperando repetição por região.",
      "Declarar a origem do UV (canto inferior ou superior) e a convenção de flipY."
    ],
    "tags": [
      "texturas",
      "multidão",
      "pipeline"
    ],
    "references": [
      {
        "title": "Improve Batching Using Texture Atlases",
        "url": "https://download.nvidia.com/developer/NVTextureSuite/Atlas_Tools/Texture_Atlas_Whitepaper.pdf",
        "kind": "paper",
        "sourceName": "NVIDIA SDK White Paper",
        "verified": true
      },
      {
        "title": "KHR_texture_transform",
        "url": "https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_texture_transform",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "Texture",
        "url": "https://threejs.org/docs/pages/Texture.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "codeExample": "// Node.js: retângulo UV de um quadro em atlas regular, com recuo de meio texel contra vazamento na filtragem.\nfunction atlasFrame({columns,rows,atlasWidth,atlasHeight,frame}) {\n  if(!Number.isInteger(frame) || frame<0 || frame>=columns*rows) throw new Error(\"Quadro fora do atlas\");\n  const column=frame%columns, row=Math.floor(frame/columns);\n  const insetU=0.5/atlasWidth, insetV=0.5/atlasHeight;\n  return {\n    offset:[column/columns+insetU,row/rows+insetV],\n    scale:[1/columns-2*insetU,1/rows-2*insetV]\n  };\n}\nconst atlas={columns:8,rows:4,atlasWidth:2048,atlasHeight:1024};\nconst frames=Array.from({length:32},(_,frame)=>atlasFrame({...atlas,frame}));\n// No shader: vec2 atlasUv = frameOffset + uv * frameScale;\nconst sample=(frame,[u,v])=>[frame.offset[0]+u*frame.scale[0],frame.offset[1]+v*frame.scale[1]];\nfor(const [index,frame] of frames.entries()) {\n  const [u0,v0]=sample(frame,[0,0]), [u1,v1]=sample(frame,[1,1]);\n  const column=index%atlas.columns, row=Math.floor(index/atlas.columns);\n  if(u0<=column/atlas.columns || u1>=(column+1)/atlas.columns || v0<=row/atlas.rows || v1>=(row+1)/atlas.rows) throw new Error(\"UV invade célula vizinha\");\n}\nlet rejected=false;\ntry { atlasFrame({...atlas,frame:32}); } catch { rejected=true; }\nif(!rejected) throw new Error(\"Quadro inválido aceito\");\nconsole.log({frames:frames.length,frame9:frames[9]});",
    "codeLanguage": "javascript",
    "editorialStatus": "verificado",
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Texture Atlas para responder ao problema: Como variar a aparência de milhares de instâncias sem trocar de textura? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Texture Atlas no contexto de sprites de multidão e de partículas. Empacote os quadros com margem, registre deslocamento e escala de cada região e passe-os como atributo por instância. Aplique recuo de meio texel, limite os níveis de mip conforme a margem e documente a convenção de origem do UV. Verifique vazamento nas bordas em distâncias diferentes. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição."
  }
];
