import type { SeedConcept } from "./types";

/** Lote de desempenho e carregamento: exemplos mínimos executáveis em Node.js, salvo o trecho React de Leva. */
export const CONCEPTS_PART_5: SeedConcept[] = [
  {
    "slug": "adaptive-quality",
    "name": "Adaptive Quality",
    "ptName": "Qualidade adaptativa",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Escolhe um nível de qualidade inicial pela GPU detectada e o corrige em execução a partir do tempo de quadro medido.",
    "technicalExplanation": "Um nível de qualidade (quality tier) é um conjunto nomeado de parâmetros de custo: razão de pixels, resolução de sombras, passes de pós-processamento, densidade de instâncias. A escolha inicial usa pistas do dispositivo, como a string de renderer exposta por WEBGL_debug_renderer_info, que permite reconhecer rasterizadores por software (SwiftShader, llvmpipe) e famílias de GPU; navegadores podem generalizar ou omitir esse valor, então ele é heurística, não medição. A correção em execução observa o fps médio em janelas e troca de nível com limiares distintos para descer e para subir (histerese), mais um período de espera, o que evita oscilação. Sob vsync o fps satura na taxa do monitor e não revela quanta folga existe; subir de nível é sempre uma tentativa que pode ser revertida.",
    "howItWorks": "Defina de três a cinco níveis ordenados por custo; uma cena de estádio, por exemplo, pode ter perfis máximo, laptop com GPU integrada, mobile e econômico. No início, classifique o renderer e o tipo de aparelho para escolher o nível de partida. A cada janela de quadros, calcule o fps médio, descarte janelas com aba oculta ou carregamento em curso, desça um nível se ficar abaixo do limiar inferior e suba se ficar acima do superior. O exemplo classifica strings de renderer e demonstra a zona morta entre os limiares.",
    "problemsSolved": [
      "Como manter a mesma cena fluida em um desktop com GPU dedicada e em um celular de entrada?",
      "Como reagir quando a detecção do aparelho erra e o fps real fica abaixo do esperado?"
    ],
    "whenToUse": [
      "Experiências web 3D abertas a hardware desconhecido.",
      "Cenas com parâmetros de custo que podem mudar sem recarregar recursos."
    ],
    "whenNotToUse": [
      "Hardware fixo e conhecido, em que um perfil único medido é suficiente.",
      "Quando a troca de nível causa saltos visuais mais incômodos que a queda de fps."
    ],
    "advantages": [
      "Corrige erros da detecção inicial com dados reais de execução.",
      "Concentra as decisões de custo em poucos perfis testáveis."
    ],
    "limitations": [
      "A string de renderer pode ser generalizada ou estar ausente.",
      "Medir fps sob vsync não indica quanta folga existe."
    ],
    "applications": [
      "Sites 3D para público amplo",
      "Cenas com fallback para renderização por software"
    ],
    "technologies": [
      "WEBGL_debug_renderer_info",
      "requestAnimationFrame",
      "performance.now"
    ],
    "libraries": [
      {
        "name": "detect-gpu",
        "url": "https://github.com/pmndrs/detect-gpu",
        "ecosystem": "JavaScript"
      },
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: nível inicial pelo nome do renderer; ajuste por fps medido, com zona morta e espera.\nconst TIERS=[\"economico\",\"mobile\",\"medio\",\"maximo\"];\nfunction initialTier(renderer) {\n  if(/swiftshader|llvmpipe|software/i.test(renderer)) return 0;\n  if(/mali|adreno|powervr/i.test(renderer)) return 1;\n  if(/apple m\\d|intel/i.test(renderer)) return 2;\n  return 3;\n}\nfunction createController(tier,{low=45,high=58,windowSize=60,cooldown=2}={}) {\n  let samples=[], wait=0;\n  return function push(frameMs) {\n    samples.push(frameMs);\n    if(samples.length<windowSize) return tier;\n    const fps=1000/(samples.reduce((a,b)=>a+b,0)/samples.length);\n    samples=[];\n    if(wait>0) { wait--; return tier; }\n    if(fps<low && tier>0) { tier--; wait=cooldown; }\n    else if(fps>high && tier<TIERS.length-1) { tier++; wait=cooldown; }\n    return tier;\n  };\n}\nconst feed=(push,frameMs,frames)=>{ let t; for(let i=0;i<frames;i++) t=push(frameMs); return t; };\nif(initialTier(\"Google SwiftShader\")!==0 || initialTier(\"ANGLE (NVIDIA GeForce RTX 3060)\")!==3) throw new Error(\"Classificação inválida\");\nconst push=createController(3);\nconst afterSlow=feed(push,33.3,60);   // ~30 fps: desce um nível\nconst inDeadBand=feed(push,20,600);   // 50 fps: dentro da zona morta, não oscila\nif(afterSlow!==2 || inDeadBand!==2) throw new Error(\"Histerese inválida\");\nconsole.log({start:TIERS[3],afterSlow:TIERS[afterSlow],inDeadBand:TIERS[inDeadBand]});",
    "aiKeywords": [
      "quality tiers",
      "dynamic quality scaling",
      "hysteresis",
      "software renderer detection"
    ],
    "aiCaveats": [
      "Não tratar a string de renderer como identificação confiável; alguns navegadores a generalizam.",
      "Não trocar de nível com base em um único quadro lento; usar janelas, histerese e período de espera."
    ],
    "tags": [
      "performance",
      "gpu",
      "medição"
    ],
    "references": [
      {
        "title": "WEBGL_debug_renderer_info extension",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/WEBGL_debug_renderer_info",
        "kind": "docs",
        "sourceName": "MDN Web Docs",
        "verified": true
      },
      {
        "title": "WebGL best practices",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices",
        "kind": "docs",
        "sourceName": "MDN Web Docs",
        "verified": true
      },
      {
        "title": "detect-gpu",
        "url": "https://github.com/pmndrs/detect-gpu",
        "kind": "repo",
        "sourceName": "GitHub",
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
    "aiBasicPrompt": "Use Adaptive Quality para responder ao problema: Como manter a mesma cena fluida em um desktop com GPU dedicada e em um celular de entrada? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Adaptive Quality no contexto de sites 3D para público amplo. Defina níveis ordenados por custo, escolha o inicial pelo renderer detectado, com fallback quando a extensão não existir, e ajuste em execução pelo fps médio em janelas, com limiares separados e período de espera. Ignore medições com aba oculta ou durante carregamento. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "device-pixel-ratio",
    "name": "Device Pixel Ratio",
    "ptName": "Razão de pixels do dispositivo",
    "acronym": "DPR",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "basico",
    "summary": "Relaciona pixels CSS a pixels físicos; limitar esse fator é o controle mais direto do custo de pixel de uma cena.",
    "technicalExplanation": "window.devicePixelRatio informa quantos pixels físicos correspondem a um pixel CSS e varia com a tela, com o zoom do navegador e ao mover a janela entre monitores. O drawing buffer de um canvas tem largura e altura próprias, independentes do tamanho CSS; para nitidez em telas de alta densidade ele é dimensionado como tamanho CSS × DPR. Como o número de fragmentos cresce com o quadrado do fator, passar de DPR 2 para 3 multiplica o trabalho de pixel por 2,25. Limitar o DPR, ou reduzi-lo em execução, diminui o custo de fragment shader, a largura de banda de memória e o tamanho dos render targets sem alterar geometria nem lógica; o preço é menor nitidez e mais serrilhado.",
    "howItWorks": "Leia o tamanho CSS do canvas e o DPR, aplique um teto (por exemplo 2 em desktop e menos em aparelho fraco) e defina o drawing buffer com o produto arredondado. Refaça o cálculo no redimensionamento e quando o DPR mudar. Em Three.js, renderer.setPixelRatio seguido de setSize faz essa conta. O exemplo calcula o buffer com teto de DPR e com um orçamento total de pixels.",
    "problemsSolved": [
      "Como reduzir o custo de pixel de uma cena sem mexer em geometria ou materiais?",
      "Como evitar imagem borrada em telas de alta densidade?"
    ],
    "whenToUse": [
      "Cenas limitadas por fill rate ou por passes de tela cheia.",
      "Aparelhos com tela de alta densidade e GPU modesta."
    ],
    "whenNotToUse": [
      "Quando o gargalo é CPU, chamadas de desenho ou contagem de vértices.",
      "Canvas com texto fino, em que a perda de nitidez é inaceitável."
    ],
    "advantages": [
      "Um único número altera o custo de todos os passes.",
      "Reversível em execução, sem recarregar recursos."
    ],
    "limitations": [
      "Reduz nitidez e acentua serrilhado.",
      "Não alivia gargalos de CPU ou de geometria."
    ],
    "applications": [
      "Teto de resolução em celulares",
      "Resolução dinâmica guiada por fps"
    ],
    "technologies": [
      "window.devicePixelRatio",
      "Canvas drawing buffer",
      "Three.js WebGLRenderer.setPixelRatio"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: tamanho do drawing buffer a partir do tamanho CSS, do DPR e de um orçamento de pixels.\nfunction renderSize(cssWidth,cssHeight,dpr,{maxDpr=2,maxPixels=Infinity}={}) {\n  let ratio=Math.min(dpr,maxDpr);\n  const pixels=cssWidth*cssHeight*ratio*ratio;\n  if(pixels>maxPixels) ratio*=Math.sqrt(maxPixels/pixels);\n  return {ratio,width:Math.floor(cssWidth*ratio),height:Math.floor(cssHeight*ratio)};\n}\nconst count=({width,height})=>width*height;\nconst full=renderSize(390,844,3,{maxDpr:3});          // celular com DPR 3, sem limite\nconst capped=renderSize(390,844,3);                   // mesmo aparelho limitado a DPR 2\nconst budget=renderSize(1920,1080,2,{maxPixels:4e6}); // desktop HiDPI com teto de 4 MP\nif(full.width!==1170 || capped.width!==780) throw new Error(\"Tamanho inválido\");\nif(Math.abs(count(full)/count(capped)-2.25)>1e-9) throw new Error(\"O custo deveria cair 2,25x\");\nif(count(budget)>4e6 || budget.ratio>=2) throw new Error(\"Orçamento de pixels violado\");\nconsole.log({full,capped,budget});",
    "aiKeywords": [
      "devicePixelRatio",
      "drawing buffer size",
      "resolution scaling",
      "fill rate"
    ],
    "aiCaveats": [
      "O DPR não é inteiro nem constante: muda com zoom e ao trocar de monitor.",
      "Não confundir o tamanho CSS do canvas com o tamanho do drawing buffer."
    ],
    "tags": [
      "performance",
      "web",
      "renderização"
    ],
    "references": [
      {
        "title": "Window: devicePixelRatio property",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/Window/devicePixelRatio",
        "kind": "docs",
        "sourceName": "MDN Web Docs",
        "verified": true
      },
      {
        "title": "WebGLRenderer",
        "url": "https://threejs.org/docs/pages/WebGLRenderer.html",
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
    "aiBasicPrompt": "Use Device Pixel Ratio para responder ao problema: Como reduzir o custo de pixel de uma cena sem mexer em geometria ou materiais? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Device Pixel Ratio no contexto de teto de resolução em celulares. Dimensione o drawing buffer como tamanho CSS × DPR limitado, recalcule em resize e em mudança de DPR e mantenha render targets coerentes com o buffer. Compare o número de pixels com e sem teto e meça o tempo de quadro nos dois casos. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "shader-warm-up",
    "name": "Shader Warm-up",
    "ptName": "Pré-compilação de shaders",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Compila e vincula os programas de shader antes do primeiro quadro visível, evitando travadas quando um material aparece pela primeira vez.",
    "technicalExplanation": "Compilar e vincular um programa GLSL é caro e, em muitos drivers, só se completa quando o programa é usado pela primeira vez. Renderers como o Three.js geram programas sob demanda, por combinação de material, luzes, sombras, névoa e recursos da geometria; cada combinação inédita que entra em cena provoca compilação no meio de um quadro. O aquecimento percorre a cena antecipadamente e solicita todos os programas. Com a extensão KHR_parallel_shader_compile, o navegador pode compilar em paralelo e a aplicação consulta COMPLETION_STATUS_KHR sem bloquear; consultar o status de link da forma tradicional força a espera síncrona. O aquecimento cobre apenas as variantes presentes no momento da chamada: mudar a configuração depois, por exemplo adicionando um mapa ou uma luz, cria outro programa.",
    "howItWorks": "Monte a cena com todos os materiais e luzes na configuração final, inclusive objetos que só entrarão depois, e chame a compilação antecipada; em Three.js, renderer.compile ou renderer.compileAsync, que aguarda a conclusão sem bloquear quando a extensão paralela existe. Só então mostre o primeiro quadro. O exemplo simula um cache de programas por chave de variante e mostra que uma variante não aquecida ainda compila durante o quadro.",
    "problemsSolved": [
      "Como evitar o engasgo no instante em que um objeto novo aparece na cena?",
      "Como esconder o custo de compilação atrás da tela de carregamento?"
    ],
    "whenToUse": [
      "Cenas com muitos materiais distintos ou elementos que entram depois do início.",
      "Experiências em que a fluidez dos primeiros segundos importa."
    ],
    "whenNotToUse": [
      "Cenas com um ou dois materiais simples, em que a compilação é imperceptível.",
      "Quando as variantes finais dependem de dados que ainda não chegaram."
    ],
    "advantages": [
      "Troca travadas imprevisíveis por tempo de carregamento previsível.",
      "Com compilação paralela, a thread principal permanece responsiva."
    ],
    "limitations": [
      "Só cobre as variantes existentes no momento da chamada.",
      "Aumenta o tempo até o primeiro quadro."
    ],
    "applications": [
      "Tela de carregamento de cenas 3D",
      "Entrada tardia de elementos sem engasgo"
    ],
    "technologies": [
      "KHR_parallel_shader_compile",
      "Three.js WebGLRenderer.compileAsync",
      "WebGL"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: simula o cache de programas de um renderer. O aquecimento move a compilação\n// para antes do primeiro quadro; variantes fora da lista ainda compilam durante o quadro.\nconst cache=new Map(); let compiledInFrame=0, inFrame=false;\nconst programKey=m=>[m.type,m.map?\"MAP\":\"\",m.fog?\"FOG\":\"\",m.instanced?\"INSTANCED\":\"\"].join(\"|\");\nfunction acquire(material) {\n  const key=programKey(material);\n  if(!cache.has(key)) { cache.set(key,{key}); if(inFrame) compiledInFrame++; }\n  return cache.get(key);\n}\nconst warmUp=materials=>materials.forEach(acquire);\nfunction renderFrame(visible) { inFrame=true; visible.forEach(acquire); inFrame=false; }\nconst stands={type:\"standard\",map:true,fog:true,instanced:true};\nconst pitch={type:\"standard\",map:true,fog:true,instanced:false};\nconst banners={type:\"cloth\",map:true,fog:true,instanced:false}; // entra em cena mais tarde\nwarmUp([stands,pitch,banners]);\nrenderFrame([stands,pitch]);\nrenderFrame([stands,pitch,banners]);\nif(compiledInFrame!==0 || cache.size!==3) throw new Error(\"Aquecimento incompleto\");\nrenderFrame([{...pitch,fog:false}]); // variante não aquecida: compila no meio do quadro\nif(compiledInFrame!==1) throw new Error(\"Variante nova deveria compilar no quadro\");\nconsole.log({programs:cache.size,compiledInFrame});",
    "aiKeywords": [
      "shader compilation stutter",
      "compileAsync",
      "KHR_parallel_shader_compile",
      "program cache"
    ],
    "aiCaveats": [
      "Aquecer não impede recompilação quando a configuração do material muda depois.",
      "Consultar LINK_STATUS logo após o link bloqueia a thread; com a extensão paralela, consultar COMPLETION_STATUS_KHR."
    ],
    "tags": [
      "performance",
      "shaders",
      "carregamento"
    ],
    "references": [
      {
        "title": "KHR_parallel_shader_compile Extension Specification",
        "url": "https://registry.khronos.org/webgl/extensions/KHR_parallel_shader_compile/",
        "kind": "docs",
        "sourceName": "Khronos WebGL Registry",
        "verified": true
      },
      {
        "title": "WebGLRenderer",
        "url": "https://threejs.org/docs/pages/WebGLRenderer.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      },
      {
        "title": "WebGL best practices",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices",
        "kind": "docs",
        "sourceName": "MDN Web Docs",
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
    "aiBasicPrompt": "Use Shader Warm-up para responder ao problema: Como evitar o engasgo no instante em que um objeto novo aparece na cena? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Shader Warm-up no contexto de tela de carregamento de cenas 3D. Monte a cena na configuração final de luzes e materiais, compile de forma assíncrona antes do primeiro quadro e use KHR_parallel_shader_compile quando disponível, com fallback síncrono. Liste as variantes aquecidas e verifique que nenhuma compilação ocorre nos quadros seguintes. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "placeholder-textures",
    "name": "Placeholder Textures",
    "ptName": "Texturas de reserva 1×1",
    "categorySlug": "threejs-web-3d",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Cria os materiais já com texturas mínimas de 1×1 pixel e substitui apenas o conteúdo quando a imagem real termina de carregar.",
    "technicalExplanation": "Em renderers que geram shaders por configuração, a presença de um mapa em um material define uma variante do programa, por exemplo por um define USE_MAP. Um material criado sem mapa e que o recebe depois muda de variante e exige nova compilação, justamente quando a textura chega e a cena já está visível. Atribuir desde o início uma textura de 1×1 com valor neutro para o canal (branco para cor, (128, 128, 255) para normal em espaço tangente, valores coerentes para rugosidade e metal) fixa a variante definitiva. Quando a imagem real chega, troca-se a referência ou a fonte de dados: há upload para a GPU, mas o programa é o mesmo. A substituição deve preservar os parâmetros que entram na chave do programa, como o canal de UV usado pelo mapa.",
    "howItWorks": "Crie uma textura de 1×1 por papel (cor, normal, máscara), compartilhe-a entre materiais e monte a cena com ela. Compile os shaders. Ao terminar cada carregamento, aponte a propriedade do material ou o uniform para a textura real, com as mesmas configurações da reserva. O exemplo modela a chave de variante e compara um material que nasce sem mapa com um material preparado.",
    "problemsSolved": [
      "Como trocar texturas carregadas de forma assíncrona sem recompilar shaders?",
      "Como exibir a cena antes de todas as imagens terminarem de baixar?"
    ],
    "whenToUse": [
      "Materiais cujas texturas chegam depois do primeiro quadro.",
      "Em conjunto com pré-compilação de shaders."
    ],
    "whenNotToUse": [
      "Quando todos os recursos são carregados antes de a cena ser montada.",
      "Se o valor neutro produz um estado intermediário enganoso e não há fade para encobri-lo."
    ],
    "advantages": [
      "A variante do shader fica estável desde a criação do material.",
      "Custo de memória desprezível: quatro bytes por textura de reserva."
    ],
    "limitations": [
      "O upload da textura real ainda consome tempo de quadro.",
      "Exige valores neutros corretos para cada tipo de mapa."
    ],
    "applications": [
      "Streaming de texturas em cenas web",
      "Materiais compartilhados com atlas carregado depois"
    ],
    "technologies": [
      "Three.js DataTexture",
      "WebGL texImage2D",
      "Uniforms sampler2D"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: a chave do programa depende de EXISTIR um mapa, não do conteúdo dele.\n// Nascer com textura 1x1 fixa a variante; trocar o conteúdo depois não recompila.\nconst programKey=material=>[\"standard\",material.map?\"USE_MAP\":\"\",material.normalMap?\"USE_NORMALMAP\":\"\"].join(\"|\");\nconst pixel=(r,g,b,a=255)=>({width:1,height:1,data:new Uint8Array([r,g,b,a]),version:1});\nconst WHITE=pixel(255,255,255), FLAT_NORMAL=pixel(128,128,255);\nconst lazy={map:null,normalMap:null};\nconst prepared={map:WHITE,normalMap:FLAT_NORMAL};\nconst compiled=new Set([programKey(lazy),programKey(prepared)]); // compilados no carregamento\nconst loaded={width:1024,height:1024,data:new Uint8Array(1024*1024*4),version:1};\nlazy.map=loaded;     // null -> textura: muda a variante do shader\nprepared.map=loaded; // 1x1 -> textura real: mesma variante, só novo upload\nconst lazyRecompiles=!compiled.has(programKey(lazy));\nconst preparedRecompiles=!compiled.has(programKey(prepared));\nif(!lazyRecompiles || preparedRecompiles) throw new Error(\"Troca de textura inválida\");\nif(FLAT_NORMAL.data[2]!==255) throw new Error(\"Normal neutra deve apontar para +Z\");\nconsole.log({lazyRecompiles,preparedRecompiles,placeholderBytes:WHITE.data.byteLength});",
    "aiKeywords": [
      "1x1 placeholder texture",
      "shader variant",
      "USE_MAP define",
      "async texture loading"
    ],
    "aiCaveats": [
      "Trocar null por textura muda a variante do shader; trocar uma textura por outra, não.",
      "A normal neutra em espaço tangente é (0,5; 0,5; 1), não preto nem branco."
    ],
    "tags": [
      "texturas",
      "web-3d",
      "carregamento"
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
        "title": "Material",
        "url": "https://threejs.org/docs/pages/Material.html",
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
    "aiBasicPrompt": "Use Placeholder Textures para responder ao problema: Como trocar texturas carregadas de forma assíncrona sem recompilar shaders? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Placeholder Textures no contexto de streaming de texturas em cenas web. Crie texturas 1×1 neutras por tipo de mapa, atribua-as na criação dos materiais, compile os shaders e troque para as texturas reais sem alterar a configuração do material. Verifique que o número de programas compilados não muda após as trocas. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "progressive-loading",
    "name": "Progressive Loading",
    "ptName": "Carga progressiva com crossfade",
    "categorySlug": "threejs-web-3d",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Exibe primeiro o essencial da cena e introduz os elementos secundários conforme ficam prontos, com transição suave de opacidade.",
    "technicalExplanation": "A carga é dividida em estágios por prioridade visual: estrutura e iluminação primeiro, detalhes caros depois. Cada estágio tem um estado (pendente, pronto, visível) e um instante de prontidão; a entrada usa uma curva de opacidade monotônica, tipicamente smoothstep, para que não haja aparição súbita (popping). O fade pode ser feito por transparência, por dithering com alpha test ou por mistura dentro do próprio shader; transparência real exige ordenação e pode alterar a escrita de profundidade. Para que a entrada não provoque travada, shaders e uploads do estágio devem estar concluídos antes de o fade começar. A duração é medida em tempo decorrido, não em quadros.",
    "howItWorks": "Liste os estágios e as dependências de cada um. Mostre a cena quando o primeiro estiver completo. Para cada estágio seguinte, aguarde recursos e compilação, registre o instante de prontidão e anime a opacidade de 0 a 1 por algumas centenas de milissegundos; ao final, desative a transparência se ela não for mais necessária. O exemplo calcula a opacidade de dois estágios que ficam prontos em instantes diferentes.",
    "problemsSolved": [
      "Como mostrar a cena em poucos segundos sem esperar todos os recursos?",
      "Como fazer elementos tardios entrarem sem aparecer de repente?"
    ],
    "whenToUse": [
      "Cenas com recursos pesados que não são necessários para a primeira impressão.",
      "Conexões lentas ou aparelhos com decodificação demorada."
    ],
    "whenNotToUse": [
      "Quando o elemento tardio é essencial para compreender ou operar a cena.",
      "Em capturas determinísticas que exigem sempre o mesmo quadro inicial."
    ],
    "advantages": [
      "Reduz o tempo até a primeira imagem útil.",
      "Distribui uploads e compilações ao longo do tempo."
    ],
    "limitations": [
      "Os estados intermediários precisam parecer intencionais.",
      "Fade por transparência traz custo de ordenação e de sobreposição."
    ],
    "applications": [
      "Entrada de torcida e faixas depois do cenário em uma cena de estádio",
      "Sites 3D com tempo de carregamento restrito"
    ],
    "technologies": [
      "Three.js LoadingManager",
      "Promises e async/await",
      "Uniform de opacidade"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: estágios entram quando o recurso fica pronto e sobem a opacidade com smoothstep.\nconst smoothstep=t=>{ const x=Math.min(1,Math.max(0,t)); return x*x*(3-2*x); };\nfunction createStage(name,fadeMs) {\n  let readyAt=null;\n  return {name,\n    markReady(now) { if(readyAt===null) readyAt=now; },\n    opacity(now) { return readyAt===null ? 0 : smoothstep((now-readyAt)/fadeMs); }};\n}\nconst scene=createStage(\"cenario\",400), crowd=createStage(\"torcida\",800);\nscene.markReady(0);     // estrutura pronta logo no início\ncrowd.markReady(1500);  // atlas da torcida chega 1,5 s depois\nconst timeline=[0,200,400,1500,1900,2300,3000].map(t=>({t,scene:scene.opacity(t),crowd:crowd.opacity(t)}));\nfor(let i=1;i<timeline.length;i++)\n  if(timeline[i].scene<timeline[i-1].scene || timeline[i].crowd<timeline[i-1].crowd) throw new Error(\"Fade não monotônico\");\nconst at=t=>timeline.find(s=>s.t===t);\nif(at(400).scene!==1 || at(400).crowd!==0 || at(1900).crowd!==0.5 || at(2300).crowd!==1) throw new Error(\"Cronologia inválida\");\nconsole.log(timeline);",
    "aiKeywords": [
      "staged loading",
      "crossfade",
      "smoothstep",
      "time to first frame"
    ],
    "aiCaveats": [
      "Iniciar o fade antes de compilar shaders e subir texturas transforma a transição em travada.",
      "Basear a duração em tempo decorrido, não em contagem de quadros."
    ],
    "tags": [
      "carregamento",
      "web-3d",
      "arquitetura"
    ],
    "references": [
      {
        "title": "LoadingManager",
        "url": "https://threejs.org/docs/pages/LoadingManager.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      },
      {
        "title": "Material",
        "url": "https://threejs.org/docs/pages/Material.html",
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
    "aiBasicPrompt": "Use Progressive Loading para responder ao problema: Como mostrar a cena em poucos segundos sem esperar todos os recursos? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Progressive Loading no contexto de sites 3D com tempo de carregamento restrito. Divida os recursos em estágios por prioridade visual, exiba a cena ao concluir o primeiro e faça cada estágio seguinte entrar com fade por smoothstep baseado em tempo, somente depois de shaders compilados e texturas enviadas à GPU. Trate falha de carregamento de um estágio sem bloquear os demais. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "leva",
    "name": "Leva",
    "ptName": "Painel de controles em tempo real",
    "categorySlug": "threejs-web-3d",
    "conceptType": "ferramenta",
    "complexity": "basico",
    "summary": "Biblioteca React que gera um painel de controles a partir de um esquema de valores, para ajustar parâmetros de uma cena ao vivo.",
    "technicalExplanation": "O hook useControls recebe um objeto de esquema e devolve os valores atuais; o tipo de cada controle é inferido do valor (número, intervalo com mínimo e máximo, cor, vetor, booleano, seleção) e pastas agrupam parâmetros. Os valores vivem em uma store compartilhada, de modo que componentes diferentes contribuem para o mesmo painel. Cada alteração provoca nova renderização do componente que usa o hook, o que serve bem ao ajuste, mas pesa quando o valor alimenta um laço por quadro; para esses casos, a opção onChange do controle entrega o valor sem renderizar de novo. lil-gui e Tweakpane cumprem o mesmo papel sem depender de React, vinculando controles a propriedades de objetos comuns.",
    "howItWorks": "Declare os parâmetros com useControls dentro do componente que os consome, agrupe-os em pastas e use os valores retornados como props ou uniforms. Para valores lidos a cada quadro, registre onChange no controle. Em produção, oculte o painel com a propriedade hidden do componente Leva. O trecho declara controles de luz com uma pasta recolhida; ele depende de React e não roda em Node puro, mas o comportamento dos valores padrão foi conferido com leva 0.10.1.",
    "problemsSolved": [
      "Como ajustar dezenas de parâmetros visuais sem recompilar a cada tentativa?",
      "Como dar a quem cuida da direção de arte acesso direto aos valores da cena?"
    ],
    "whenToUse": [
      "Projetos React ou React Three Fiber em fase de ajuste visual.",
      "Cenas procedurais com muitos parâmetros interdependentes."
    ],
    "whenNotToUse": [
      "Aplicações sem React; lil-gui ou Tweakpane evitam a dependência.",
      "Como interface final para o usuário do produto."
    ],
    "advantages": [
      "Esquema declarativo com inferência do tipo de controle.",
      "Painel único alimentado por vários componentes."
    ],
    "limitations": [
      "Acoplado ao React.",
      "Painéis com mais de duzentos parâmetros exigem organização rigorosa por pastas."
    ],
    "applications": [
      "Ajuste de iluminação, câmera e pós-processamento",
      "Exploração de parâmetros de geração procedural"
    ],
    "technologies": [
      "React",
      "React Three Fiber",
      "Zustand"
    ],
    "libraries": [
      {
        "name": "Leva",
        "url": "https://github.com/pmndrs/leva",
        "ecosystem": "JavaScript"
      },
      {
        "name": "lil-gui",
        "url": "https://github.com/georgealways/lil-gui",
        "ecosystem": "JavaScript"
      },
      {
        "name": "Tweakpane",
        "url": "https://github.com/cocopon/tweakpane",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// React + leva: trecho de componente; requer bundler com JSX, não roda em Node puro.\nimport { Leva, folder, useControls } from \"leva\";\nimport { Sun } from \"./sun\"; // componente da cena, fora deste trecho\n\nexport function SunControls({ debug }: { debug: boolean }) {\n  const { hour, exposure, bias } = useControls(\"Luz\", {\n    hour: { value: 16, min: 0, max: 24, step: 0.25 },\n    exposure: { value: 1, min: 0.2, max: 3 },\n    Sombras: folder(\n      { bias: { value: -0.0005, min: -0.01, max: 0.01, step: 0.0001 } },\n      { collapsed: true },\n    ),\n  });\n  // Valores de pastas voltam no mesmo nível: { hour: 16, exposure: 1, bias: -0.0005 }.\n  return (\n    <>\n      <Leva hidden={!debug} />\n      <Sun hour={hour} exposure={exposure} shadowBias={bias} />\n    </>\n  );\n}",
    "aiKeywords": [
      "useControls",
      "debug GUI",
      "live parameter tweaking",
      "lil-gui"
    ],
    "aiCaveats": [
      "Valores de useControls disparam nova renderização; em laços por quadro, preferir onChange ou referências.",
      "Ocultar ou remover o painel no build de produção."
    ],
    "tags": [
      "web-3d",
      "ferramentas",
      "depuração"
    ],
    "references": [
      {
        "title": "pmndrs/leva",
        "url": "https://github.com/pmndrs/leva",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      },
      {
        "title": "georgealways/lil-gui",
        "url": "https://github.com/georgealways/lil-gui",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      },
      {
        "title": "cocopon/tweakpane",
        "url": "https://github.com/cocopon/tweakpane",
        "kind": "repo",
        "sourceName": "GitHub",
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
    "aiBasicPrompt": "Use Leva para responder ao problema: Como ajustar dezenas de parâmetros visuais sem recompilar a cada tentativa? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Leva no contexto de ajuste de iluminação, câmera e pós-processamento. Declare os controles com useControls agrupados em pastas, use onChange nos valores consumidos por quadro e oculte o painel fora do modo de depuração. Explique quando lil-gui ou Tweakpane seriam escolha melhor. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "tsx"
  },
  {
    "slug": "water-droplets-on-glass",
    "name": "Water Droplets on Glass",
    "ptName": "Gotas de água no vidro",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Uma gota para no vidro, encontra outra e começa a escorrer. Simule essa mudança com um limiar de aderência e use cada gota como uma pequena lente.",
    "technicalExplanation": "O peso puxa a gota para baixo. A linha de contato entre água, ar e vidro pode ficar presa a irregularidades da superfície enquanto os ângulos de contato variam. Esse efeito é conhecido como histerese do ângulo de contato. No laboratório, um raio crítico em pixels aproxima o início do deslizamento. A textura do vidro altera o limiar local e uma trilha úmida facilita a passagem da próxima gota. Uma gota em movimento desacelera aos poucos ao entrar em uma região de maior aderência.",
    "howItWorks": "Considere duas gotas de raio 8 px. Para calotas de formato semelhante, o volume é proporcional a r³. A coalescência produz um raio de ∛(8³ + 8³) ≈ 10,08 px. Se o limiar local for 9 px, as duas ficam presas separadamente e deslizam juntas. A velocidade inicial da união é a média ponderada pelos volumes. A cada passo, uma grade limita a busca de vizinhas. Ao descer, a gota perde parte do volume para pequenas contas no rastro. No shader, um campo de distância une a cabeça ao filete e seu gradiente orienta a leitura invertida do fundo. Os mipmaps suavizam os detalhes da paisagem dentro da gota.",
    "problemsSolved": [
      "Como fazer gotas de chuva pararem na tela e escorrerem quando se juntam?",
      "Como refratar a cena dentro de gotas no vidro em Three.js?"
    ],
    "whenToUse": [
      "Gotas aderidas à lente de uma câmera virtual.",
      "Chuva em janelas ou para-brisas vistos de perto."
    ],
    "whenNotToUse": [
      "Medição de ângulos de contato ou vazão em unidades físicas.",
      "Respingos em voo antes de atingir a superfície."
    ],
    "advantages": [
      "O mesmo estado controla movimento, tamanho da lente e comprimento do filete.",
      "A grade reduz o número de pares testados quando as gotas estão dispersas."
    ],
    "limitations": [
      "O raio crítico depende da escala da tela. A simulação usa um limite de tamanho e evaporação aproximada.",
      "A lente só enxerga a imagem disponível na textura. Perto das bordas a amostragem espelhada pode repetir objetos."
    ],
    "applications": [
      "Vidro frontal de um aquário interativo",
      "Lentes molhadas em jogos",
      "Para-brisas sob chuva"
    ],
    "technologies": [
      "WebGL 2",
      "GLSL ES 3.00",
      "Canvas 2D"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/"
      }
    ],
    "languages": [
      "TypeScript",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "function merge(a, b, criticalRadius) {\n  const va = a.radius ** 3, vb = b.radius ** 3;\n  const radius = Math.cbrt(va + vb);\n  const speed = (a.speed * va + b.speed * vb) / (va + vb);\n  return { radius, speed, aboveThreshold: radius > criticalRadius };\n}\n\nconst bead = { radius: 8, speed: 0 };\nconst drop = merge(bead, bead, 9);\nconsole.assert(Math.abs(drop.radius ** 3 - 1024) < 1e-8);\nconsole.assert(drop.aboveThreshold && drop.speed === 0);\nconsole.log(drop);",
    "codeLanguage": "javascript",
    "visualDemoKey": "glass-drops",
    "aiBasicPrompt": "Simule gotas em vidro vertical com posição e raio em pixels. Receba cliques e um raio crítico ajustável. Mostre duas gotas de 8 px paradas que, ao se unirem, ultrapassam 9 px e escorrem. Desative a evaporação neste teste.",
    "aiAdvancedPrompt": "Implemente em TypeScript e Three.js um vidro frontal que recebe impactos (x, y, raio, velocidade). Use passos de 1/120 s, uma grade espacial e um mapa de umidade. Conserve volume e momento na fusão e desconte as contas deixadas no rastro. Desenhe instâncias com SDF e refração da textura de fundo com mipmaps. Teste pausa, toque, perda de contexto WebGL e fusões na fronteira entre células. Compare o volume antes e depois sem evaporação, com limites de tamanho desativados.",
    "aiKeywords": [
      "contact angle hysteresis",
      "droplet coalescence",
      "wet glass",
      "screen-space refraction",
      "raindrops",
      "aquário de tela"
    ],
    "aiCaveats": [
      "Somar raios cria volume artificial.",
      "Use a mesma convenção de eixo Y para o toque e a simulação. Inverta o eixo ao ler a textura se necessário.",
      "Separe a textura de fundo do destino de desenho para evitar realimentação."
    ],
    "tags": [
      "água",
      "gotas",
      "vidro",
      "chuva",
      "refração",
      "partículas",
      "shaders"
    ],
    "references": [
      {
        "title": "Animation of Water Droplets on a Glass Plate",
        "url": "https://home.hiroshima-u.ac.jp/kin/publications/CA93/wdroplet.html",
        "kind": "paper",
        "sourceName": "Hiroshima University",
        "verified": true
      },
      {
        "title": "A heuristic approach to the simulation of water drops and flows on glass panes",
        "url": "https://ir.lib.nycu.edu.tw/items/eeb290be-7ea9-466c-87fb-d92f0a141cd3",
        "kind": "paper",
        "sourceName": "National Yang Ming Chiao Tung University",
        "verified": true
      }
    ]
  }
];
