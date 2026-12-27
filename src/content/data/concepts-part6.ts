import type { SeedConcept } from "./types";

export const CONCEPTS_PART_6: SeedConcept[] = [
  {
    "slug": "gpu-particles",
    "name": "GPU Particles",
    "ptName": "Partículas na GPU",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Guarda o estado das partículas em buffers ou texturas na GPU e o atualiza em paralelo por shaders, com colisão aproximada contra o depth buffer da cena.",
    "technicalExplanation": "O estado (posição, velocidade, idade) mora na memória da GPU e a CPU envia só parâmetros por frame. Cada partícula é uma invocação de shader que lê o estado anterior e escreve o novo, então o custo cresce com N. Em GPGPU com texturas, não se lê e escreve a mesma textura no passe: usam-se duas, trocadas a cada frame (ping-pong). Compute shaders usam storage buffers, atualizados no próprio buffer ou em pares. Um milhão de partículas com dois vec4 de 32 bits ocupa 32 MB, ou 64 MB em ping-pong. A colisão projeta a partícula na tela e compara sua profundidade com a da cena. O depth buffer só conhece a superfície visível mais próxima, por isso a colisão é aproximada e depende da câmera.",
    "howItWorks": "1) Alocar os buffers e inicializar o estado. 2) Um passe de emissão reativa partículas mortas. 3) A simulação lê o buffer A, soma forças e integra em B. 4) Projetar a nova posição e ler a profundidade da cena. 5) Se a partícula está atrás da superfície, dentro de uma espessura, e se aproxima dela, refletir: v' = v - (1 + e)(v·n)n. 6) Desenhar lendo B e trocar A com B. Exemplo: parede a 5 m, partícula a 4,9 m indo a 6 m/s, dt = 1/30. Ela chegaria a 5,1 m, 0,1 m dentro da espessura de 0,5 m. Com e = 0,5 a velocidade passa a -3 m/s.",
    "problemsSolved": [
      "Como animar centenas de milhares de faíscas ou gotas sem travar a CPU?",
      "Como fazer partículas quicarem no chão e nas paredes sem criar um colisor para cada objeto?"
    ],
    "whenToUse": [
      "Muitas partículas pequenas com regras iguais, como faíscas, chuva, poeira e detritos leves",
      "Colisão visual em que erros pontuais não afetam o jogo",
      "Forças calculáveis por partícula, como gravidade, vento e campos de ruído"
    ],
    "whenNotToUse": [
      "Poucas dezenas de partículas, em que um laço na CPU é mais simples",
      "Colisão que decide regras do jogo ou precisa ser igual em todos os clientes",
      "Partículas que precisam colidir fora da tela ou atrás de objetos visíveis"
    ],
    "advantages": [
      "Atualiza o estado em paralelo sem enviar posições da CPU a cada frame",
      "Desenha direto dos buffers da simulação",
      "Colide com qualquer geometria opaca presente no depth buffer"
    ],
    "limitations": [
      "O depth buffer ignora o que está fora da tela ou oculto; partículas atravessam essas superfícies",
      "Sem espessura, tudo que passa atrás de um objeto colide; com espessura pequena, partículas rápidas atravessam em um passo",
      "Ler o resultado na CPU exige cópia assíncrona e atrasa a resposta",
      "Partículas transparentes precisam de ordenação ou de blending que não dependa da ordem"
    ],
    "applications": [
      "Faíscas, brasas e estilhaços em jogos",
      "Chuva e neve que batem no cenário",
      "Poeira e magia guiadas por curl noise",
      "Visualização interativa de campos vetoriais"
    ],
    "technologies": [
      "Compute shaders",
      "WebGPU",
      "Texturas de ponto flutuante",
      "Unity VFX Graph"
    ],
    "libraries": [
      {
        "name": "GPUComputationRenderer",
        "ecosystem": "three.js",
        "url": "https://threejs.org/docs/pages/GPUComputationRenderer.html"
      },
      {
        "name": "Visual Effect Graph",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.visualeffectgraph@17.0/manual/Block-CollideWithDepthBuffer.html"
      }
    ],
    "languages": [
      "WGSL",
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Profundidade linear em view space; z cresce para longe da câmera\nconst sceneDepth = () => 5.0;          // parede a 5 m em todos os pixels\nconst normal = [0, 0, -1];             // normal da parede, virada para a câmera\nconst thickness = 0.5;                 // espessura assumida, em metros\nconst restitution = 0.5;\n\nfunction step(src, dst, dt) {\n  for (let i = 0; i < src.length; i += 6) {\n    const p = [0, 1, 2].map(k => src[i + k]);\n    const v = [0, 1, 2].map(k => src[i + 3 + k]);\n    const next = p.map((x, k) => x + v[k] * dt);\n    const penetration = next[2] - sceneDepth(next[0] / next[2], next[1] / next[2]);\n    const vn = v[0] * normal[0] + v[1] * normal[1] + v[2] * normal[2];\n    const hit = penetration > 0 && penetration < thickness && vn < 0;\n    for (let k = 0; k < 3; k++) {\n      dst[i + k] = hit ? p[k] : next[k];\n      dst[i + 3 + k] = hit ? v[k] - (1 + restitution) * vn * normal[k] : v[k];\n    }\n  }\n}\n\nlet read = new Float32Array([0, 0, 4.9, 0, 0, 6]);\nlet write = new Float32Array(read.length);\nstep(read, write, 1 / 30);\n[read, write] = [write, read];         // ping-pong\nconsole.assert(Math.abs(read[5] + 3) < 1e-5, 'vz deveria ser -3');\nconsole.log(read[2].toFixed(2), read[5].toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente partículas na GPU com posição e velocidade em dois buffers ping-pong. Entradas: número de partículas, gravidade e dt. Saída: pontos desenhados direto do buffer. Critério: 100 mil partículas sem upload de posições pela CPU a cada frame.",
    "aiAdvancedPrompt": "Implemente um sistema de partículas em compute shader WebGPU com storage buffers em ping-pong para posição, idade e velocidade. Entradas: maxParticles, taxa de emissão, dt, restituição, espessura, depth texture do frame e matrizes de view e projeção. Converta a profundidade para view space antes de comparar. Reflita a velocidade só se a partícula se aproxima da superfície. Ignore colisão fora da tela. Critério: com um plano visível, partículas quicam sem atravessar a 60 Hz, e as que passam bem atrás de um objeto não colidem.",
    "aiKeywords": [
      "compute particles",
      "GPGPU particles",
      "ping-pong buffers",
      "depth buffer collision",
      "storage buffer",
      "compute shader",
      "particle simulation"
    ],
    "aiCaveats": [
      "Comparar depth não linear do buffer com z em view space dá colisões erradas; converta para o mesmo espaço e unidade",
      "Normal reconstruída do depth falha nas bordas de silhueta e gera quiques em direções estranhas",
      "Se as partículas escrevem no depth usado na colisão, elas colidem consigo mesmas",
      "Float de 16 bits em posições de mundo causa tremor longe da origem; use 32 bits ou coordenadas relativas ao emissor"
    ],
    "tags": [
      "partículas",
      "gpu",
      "colisão",
      "simulação",
      "performance",
      "shaders"
    ],
    "references": [
      {
        "title": "Collide with Depth Buffer (Visual Effect Graph)",
        "url": "https://docs.unity3d.com/Packages/com.unity.visualeffectgraph@17.0/manual/Block-CollideWithDepthBuffer.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Compute Particles Sample",
        "url": "https://docs.nvidia.com/gameworks/content/gameworkslibrary/graphicssamples/opengl_samples/computeparticlessample.htm",
        "kind": "docs",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "GPUComputationRenderer",
        "url": "https://threejs.org/docs/pages/GPUComputationRenderer.html",
        "kind": "docs",
        "sourceName": "three.js",
        "verified": true
      }
    ]
  },
  {
    "slug": "node-based-vfx",
    "name": "Node-Based VFX System",
    "ptName": "Sistema de VFX baseado em nós",
    "categorySlug": "particulas-fluidos",
    "conceptType": "padrao_arquitetural",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Arquitetura em que um efeito é montado com emissores, módulos, parâmetros e eventos ligados em grafo ou pilha, como no Niagara da Unreal e no VFX Graph da Unity.",
    "technicalExplanation": "O efeito vira dados e um fluxo de execução. Um sistema agrupa emissores. Cada emissor tem estágios (criação, inicialização da partícula, atualização, renderização), e cada estágio é uma lista ordenada de módulos que leem e escrevem atributos como posição, velocidade e idade. A ordem importa: aplicar a força antes ou depois de integrar muda o resultado. Parâmetros têm escopo (sistema, emissor, partícula) e expõem controles ao jogo. Eventos ligam emissores: a morte ou colisão em um cria partículas em outro. O custo por frame cresce com partículas vivas × trabalho dos módulos, mais o custo de desenhar. No Niagara, os módulos formam uma pilha (stack) e podem ser feitos em grafo ou HLSL. VFX Graph usa contexts com blocks e operators em nós. Os eventos do Niagara só funcionam em simulação na CPU.",
    "howItWorks": "1. O sistema avança o tempo e atualiza cada emissor. 2. O estágio de spawn decide quantas partículas nascem: a 100 por segundo e dt = 0,02 s, são 2 no frame. 3. A inicialização grava os atributos iniciais. 4. Os módulos de update rodam de cima para baixo. Com vy = 20, gravidade 10 e dt = 0,25, a velocidade cai para 17,5 e depois a posição sobe 4,375. 5. Partículas com idade maior ou igual à vida saem. 6. Um evento leva dados da origem, como a posição, ao emissor que reage. 7. O renderer desenha os sobreviventes como sprites, malhas ou fitas. Em regime, vivas ≈ taxa × vida: 100 por segundo com vida de 2 s dá 200.",
    "problemsSolved": [
      "Como deixar um artista montar explosões e magias sem programar cada efeito do zero?",
      "Como fazer faíscas nascerem exatamente onde e quando outra partícula bate ou morre?",
      "Como reaproveitar o mesmo comportamento de vento ou gravidade em vários efeitos?"
    ],
    "whenToUse": [
      "Muitos efeitos diferentes que compartilham comportamentos",
      "Artistas precisam ajustar parâmetros e ver o resultado no editor",
      "Efeitos em camadas, como flash, fumaça e detritos disparados juntos"
    ],
    "whenNotToUse": [
      "Um ou dois efeitos fixos, em que um loop de partículas escrito à mão basta",
      "Detritos que afetam o gameplay e precisam de corpos rígidos no motor de física",
      "Lógica determinística de jogo que depende da posição exata de cada partícula"
    ],
    "advantages": [
      "Módulos reutilizáveis entre efeitos",
      "Iteração visual sem recompilar o código do jogo",
      "O efeito fica em dados: o artista edita a descrição sem mexer no código do runtime"
    ],
    "limitations": [
      "No Niagara, eventos não funcionam em emissores simulados na GPU e exigem Persistent IDs no emissor que os gera",
      "No VFX Graph, GPU Events são recurso experimental e precisam ser habilitados nas preferências",
      "Misturar espaço local e de mundo faz partículas seguirem o objeto quando deveriam ficar para trás",
      "Grafos grandes escondem custo: overdraw de sprites transparentes pode pesar mais que a simulação"
    ],
    "applications": [
      "Explosões com flash, fumaça e detritos",
      "Faíscas e poeira em impactos",
      "Magias e habilidades em jogos",
      "Chuva, neve e ambientação",
      "Efeitos em produção virtual e cinemáticas"
    ],
    "technologies": [
      "Unreal Engine Niagara",
      "Unity Visual Effect Graph",
      "HLSL",
      "Compute shaders"
    ],
    "libraries": [
      {
        "name": "Niagara",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/overview-of-niagara-effects-for-unreal-engine"
      },
      {
        "name": "Visual Effect Graph",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.visualeffectgraph@17.0/manual/GraphLogicAndPhilosophy.html"
      }
    ],
    "languages": [
      "HLSL",
      "C++",
      "C#",
      "JavaScript"
    ],
    "codeExample": "// Emissor como dados: pilhas de módulos executadas em ordem.\nconst addGravity = (p, dt) => { p.vy -= 10 * dt; };\nconst solve = (p, dt) => { p.y += p.vy * dt; p.age += dt; };\nconst emitter = (spawn, update, onDeath) => ({ spawn, update, onDeath, list: [] });\n\nconst debris = emitter((e) => ({ y: e.y, vy: 0, age: 0, life: 1 }), [addGravity, solve]);\nconst rocket = emitter(() => ({ y: 0, vy: 20, age: 0, life: 1 }), [addGravity, solve],\n  (p) => { for (let i = 0; i < 3; i++) debris.list.push(debris.spawn(p)); });\n\nfunction tick(em, dt, events) {\n  for (const p of em.list) for (const module of em.update) module(p, dt);\n  for (const p of em.list) if (p.age >= p.life && em.onDeath) events.push({ em, p: { ...p } });\n  em.list = em.list.filter((p) => p.age < p.life);\n}\n\nrocket.list.push(rocket.spawn());\nfor (let frame = 0; frame < 4; frame++) {\n  const events = [];\n  tick(rocket, 0.25, events);\n  tick(debris, 0.25, events);\n  for (const { em, p } of events) em.onDeath(p); // entrega após os updates\n}\nconsole.assert(debris.list.length === 3, 'a morte gera 3 partículas');\nconsole.assert(debris.list[0].y === 13.75, 'altura herdada do foguete');\nconsole.log(debris.list.length, debris.list[0].y);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um efeito de fogos em JavaScript com dois emissores definidos como dados: foguete e faíscas. A morte do foguete cria 30 faíscas na posição dele. Aceite dt e gravidade como entradas. Teste que as 30 faíscas nascem na posição final do foguete.",
    "aiAdvancedPrompt": "Implemente um runtime de VFX com sistema, emissores e pilhas ordenadas de módulos por estágio (spawn, inicialização, update, render). Entradas: JSON do efeito, dt em segundos e parâmetros expostos. Saída: buffers de atributos e número de partículas vivas por emissor. Use pool de capacidade fixa por emissor, acumulador fracionário de spawn e fila de eventos entregue após todos os updates. Declare se cada emissor simula em espaço local ou de mundo. Verifique: taxa 100/s e vida 2 s estabilizam em cerca de 200 vivas, e a capacidade nunca é excedida.",
    "aiKeywords": [
      "Niagara",
      "VFX Graph",
      "emitter graph",
      "particle modules",
      "event handler",
      "data-driven VFX",
      "GPU Events"
    ],
    "aiCaveats": [
      "Truncar taxa × dt sem acumular a fração zera o spawn em taxas baixas",
      "Declare a unidade: a Unreal usa centímetros e a Unity usa metros por convenção",
      "Eventos criados e consumidos no mesmo loop tornam o resultado dependente da ordem dos emissores",
      "Em GPU, ler partículas de volta na CPU custa latência; não projete gameplay sobre isso"
    ],
    "tags": [
      "partículas",
      "gpu",
      "arquitetura",
      "procedural",
      "simulação",
      "pipeline"
    ],
    "references": [
      {
        "title": "Overview of Niagara Effects for Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/overview-of-niagara-effects-for-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Events and Event Handlers in Niagara Effects",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/events-and-event-handlers-in-niagara-effects-for-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Visual Effect Graph Logic",
        "url": "https://docs.unity3d.com/Packages/com.unity.visualeffectgraph@17.0/manual/GraphLogicAndPhilosophy.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "flipbook-textures",
    "name": "Flipbook Textures",
    "ptName": "Texturas Flipbook",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Sequência de quadros guardada em uma grade na textura e tocada no plano de uma partícula. Reproduz fogo, fumaça e explosões pré-calculados ao custo de poucas amostras por pixel.",
    "technicalExplanation": "O movimento é calculado ou filmado antes e vira uma grade de colunas × linhas. Em execução, o shader só escolhe a célula: quadro = floor(t × fps), coluna = quadro mod colunas, linha = floor(quadro / colunas). UV = (uv + (coluna, linha)) / (colunas, linhas), com a origem vertical conforme a API. Para suavizar, amostra os quadros i e i+1 e mistura com f = frac(t × fps). A mistura pura gera imagem dupla quando as formas se deslocam. Motion vectors resolvem isso: uma segunda textura guarda o deslocamento (x, y) entre quadros. O quadro atual lê uv − v × f × s e o próximo lê uv + v × (1 − f) × s, onde s é a força da distorção. A memória cresce com o número de quadros × resolução de cada um. Uma grade 8×8 em 2048×2048 dá 64 quadros de 256×256.",
    "howItWorks": "1. Renderize ou simule a sequência e monte a grade, com quadros da esquerda para a direita e de cima para baixo. 2. Dê a cada partícula uma idade. Em loops, some a p um quadro inicial aleatório, para que não pulsem juntas. 3. Calcule a posição contínua: p = idade × fps. Com fps = 24 e idade 0,4 s, p = 9,6: quadro 9, próximo 10, f = 0,6. Em uma grade 4×4, o quadro 9 está na coluna 1, linha 2, contando de zero. 4. Em loop, aplique mod ao total de quadros. Em explosões, prenda no último. 5. Amostre os dois quadros, distorcendo as UVs pelos motion vectors se houver. 6. Interpole as cores por f.",
    "problemsSolved": [
      "Como mostrar uma explosão detalhada sem simular fluido em tempo de execução?",
      "Como deixar fumaça animada em câmera lenta sem que os quadros saltem?",
      "Como fazer um sprite 2D tocar uma animação dentro de uma partícula?"
    ],
    "whenToUse": [
      "Fogo, fumaça, explosões e respingos repetidos em muitas partículas",
      "Plataformas em que a simulação volumétrica estoura o orçamento de quadro",
      "Efeitos grandes e lentos, em que motion vectors permitem guardar menos quadros"
    ],
    "whenNotToUse": [
      "O fluido precisa reagir a obstáculos, vento ou ao jogador",
      "A câmera circula o efeito de perto e o plano aparece",
      "A animação é longa e única, caso em que vídeo ou simulação ocupam melhor a memória"
    ],
    "advantages": [
      "Custo de shader baixo e previsível: uma ou duas amostras de cor",
      "Qualidade de render offline dentro de um jogo",
      "Uma só textura atende milhares de partículas"
    ],
    "limitations": [
      "A resolução por quadro cai quando a grade cresce: 8×8 em 2048 deixa 256 pixels por quadro",
      "Mipmaps e filtro bilinear puxam texels da célula vizinha e criam linhas nas bordas sem margem transparente",
      "A visão é a do bake: a iluminação e a perspectiva não mudam com a câmera sem mapas extras",
      "Sprites grandes e sobrepostos geram overdraw alto"
    ],
    "applications": [
      "Explosões e impactos em jogos",
      "Chamas de tocha e fogueira",
      "Nuvens de poeira e fumaça de pneus",
      "Respingos de água"
    ],
    "technologies": [
      "Unity Particle System",
      "Unity VFX Graph",
      "Unreal Engine SubUV",
      "shaders GLSL"
    ],
    "libraries": [
      {
        "name": "Visual Effect Graph",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.visualeffectgraph@17.5/manual/Block-FlipbookPlayer.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Grade 4x4, quadros da esquerda para a direita, de cima para baixo\nfunction flipbook(age, fps, cols, rows, loop) {\n  const total = cols * rows;\n  const p = age * fps;\n  const wrap = (i) => loop ? i % total : Math.min(i, total - 1);\n  const a = wrap(Math.floor(p));\n  const b = wrap(Math.floor(p) + 1);\n  return { a, b, f: p - Math.floor(p) };\n}\n\n// UV com v = 0 no topo da imagem\nfunction cellUV(frame, u, v, cols, rows) {\n  const col = frame % cols;\n  const row = Math.floor(frame / cols);\n  return [(col + u) / cols, (row + v) / rows];\n}\n\nconst s = flipbook(0.4, 24, 4, 4, true);\nconst uv = cellUV(s.a, 0.5, 0.5, 4, 4);\nconsole.assert(s.a === 9 && s.b === 10);\nconsole.assert(Math.abs(s.f - 0.6) < 1e-9);\nconsole.assert(uv[0] === 0.375 && uv[1] === 0.625);\nconsole.log(s, uv);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um shader de flipbook. Entradas: textura em grade, colunas, linhas, fps e idade da partícula. Saída: cor do quadro atual misturada com o próximo. Teste com grade 4×4, fps 24 e idade 0,4 s: quadros 9 e 10, mistura 0,6.",
    "aiAdvancedPrompt": "Implemente flipbook com motion vectors para partículas. Entradas: atlas de cor, atlas de vetores com o mesmo layout (RG, centro em 0,5, sem sRGB), colunas, linhas, p = idade × fps e força s. Calcule i = floor(p) e f = frac(p). Decodifique v = rg × 2 − 1. Amostre o quadro i em uv − v × f × s e o quadro i+1 em uv + v × (1 − f) × s, com s na mesma unidade das UVs da célula, e faça lerp por f. Limite as UVs à célula. Aceite loop ou parada no último quadro. Verifique que f = 0 reproduz o quadro i sem distorção e que não há linhas entre células.",
    "aiKeywords": [
      "SubUV animation",
      "sprite sheet animation",
      "flipbook",
      "motion vectors",
      "frame blending",
      "texture sheet animation",
      "VFX"
    ],
    "aiCaveats": [
      "Vetores importados como sRGB ganham um desvio, pois o neutro 0,5 é lido como 0,21; compressão forte adiciona ruído à distorção",
      "A origem de v muda entre APIs e a sequência pode tocar com as linhas invertidas",
      "A força s depende da escala usada no bake; um valor errado faz a imagem tremer a cada troca de quadro",
      "Sem limitar o índice, o próximo quadro do último volta ao primeiro em explosões que deveriam terminar"
    ],
    "tags": [
      "partículas",
      "texturas",
      "animação",
      "shaders",
      "fogo",
      "performance"
    ],
    "references": [
      {
        "title": "Frame Blending With Motion Vectors",
        "url": "http://www.klemenlozar.com/frame-blending-with-motion-vectors/",
        "kind": "article",
        "sourceName": "Klemen Lozar",
        "verified": true
      },
      {
        "title": "Texture Sheet Animation module reference",
        "url": "https://docs.unity.com/en-us/engine/current/manual/visual-effects/particle-systems/particle-system-modules/part-sys-tex-sheet-anim-module",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Flipbook Player Block",
        "url": "https://docs.unity3d.com/Packages/com.unity.visualeffectgraph@17.5/manual/Block-FlipbookPlayer.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "soft-particles",
    "name": "Soft Particles",
    "ptName": "Partículas suaves",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Reduz o alfa de cada fragmento da partícula conforme ele se aproxima da geometria opaca, e assim remove a linha dura onde o sprite corta a cena.",
    "technicalExplanation": "O sprite é um plano. Quando atravessa o chão ou uma parede, o teste de profundidade aceita ou rejeita cada fragmento, sem meio termo, e aparece uma linha reta. A solução lê a profundidade da cena opaca no mesmo pixel e mede a folga até o fragmento: fade = saturate((zCena - zParticula) / distanciaFade), alphaFinal = alpha * fade. Os dois z precisam ser distâncias lineares em view space, na mesma unidade. O valor do depth buffer em perspectiva não é linear: com profundidade d em [0,1], z = near*far / (far - d*(far - near)). O custo é uma leitura de textura e poucas operações por fragmento. O overdraw das partículas continua igual.",
    "howItWorks": "1) Desenhe a geometria opaca e disponibilize a profundidade dela como textura. 2) Desenhe as partículas com blending, sem escrever profundidade. 3) No fragment shader, amostre a textura na coordenada de tela do fragmento. 4) Converta o valor para distância linear. 5) Subtraia a distância da partícula, divida pela distância de fade e limite a [0,1]. 6) Multiplique o alfa. Exemplo: parede a 10 m, fragmento a 9,7 m, fade de 0,5 m: (10 - 9,7) / 0,5 = 0,6. Alfa 0,8 vira 0,48. Lorach sugere trocar a rampa linear por uma curva de contraste em S, que evita a quebra visível nas pontas.",
    "problemsSolved": [
      "Como tirar a linha reta que aparece onde a fumaça encosta no chão?",
      "Como fazer poeira e névoa de sprites se misturarem com paredes e objetos sem parecerem placas?"
    ],
    "whenToUse": [
      "Fumaça, poeira, névoa e vapor em sprites que encostam na geometria.",
      "Cenas que já geram uma textura de profundidade dos objetos opacos.",
      "Efeitos grandes e de baixa frequência, onde o corte é muito visível."
    ],
    "whenNotToUse": [
      "Faíscas e detritos pequenos ou opacos, em que o corte mal aparece.",
      "Hardware em que o passo extra para obter a profundidade não cabe no orçamento do frame.",
      "Fumaça que precisa de volume real, sombra própria e paralaxe: use volumétricos."
    ],
    "advantages": [
      "Custo baixo por fragmento e poucas linhas de shader.",
      "Não exige mudar a simulação nem a geometria das partículas.",
      "A distância de fade dá controle artístico direto."
    ],
    "limitations": [
      "Só enxerga o que está na textura de profundidade: água e vidro que não escrevem nela não geram fade. Se escreverem no depth buffer depois da cópia, o corte duro volta.",
      "Com MSAA, a profundidade multiamostrada precisa de resolve ou leitura por amostra, senão sobram bordas serrilhadas.",
      "Não resolve o sprite que some de uma vez ao cruzar o near plane da câmera; é preciso um fade separado perto da câmera.",
      "Fade grande demais deixa o efeito ralo perto do chão e apaga partículas rasantes."
    ],
    "applications": [
      "Fumaça e poeira de impacto em jogos.",
      "Névoa rasteira feita com sprites.",
      "Explosões e fogo junto a paredes e terreno.",
      "Poeira levantada por rodas e passos."
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "Depth buffer",
      "Alpha blending"
    ],
    "libraries": [
      {
        "name": "Unreal Engine (nó DepthFade)",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/depth-material-expressions-in-unreal-engine"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Profundidade do buffer [0,1] (perspectiva) -> distância em view space\nconst linearize = (d, near, far) => (near * far) / (far - d * (far - near));\nconst toBuffer = (z, near, far) => (far * (z - near)) / (z * (far - near));\n\nconst saturate = (x) => Math.min(1, Math.max(0, x));\n\nfunction softAlpha(alpha, sceneDepth, particleZ, fadeDistance, near, far) {\n  const sceneZ = linearize(sceneDepth, near, far);\n  return alpha * saturate((sceneZ - particleZ) / fadeDistance);\n}\n\nconst near = 0.1, far = 100;\nconst wall = toBuffer(10, near, far); // parede a 10 m da câmera\n\nconst a = softAlpha(0.8, wall, 9.7, 0.5, near, far);\nconsole.assert(Math.abs(a - 0.48) < 1e-6, \"esperado 0.48\", a);\nconsole.assert(softAlpha(0.8, wall, 10.2, 0.5, near, far) === 0, \"atrás da parede\");\nconsole.assert(Math.abs(softAlpha(0.8, wall, 8, 0.5, near, far) - 0.8) < 1e-9, \"longe\");\nconsole.log(\"alpha perto da parede:\", a.toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione soft particles ao material de partículas: leia a textura de profundidade da cena, linearize, e multiplique o alfa por saturate((zCena - zParticula) / fadeDistance). Critério: a fumaça cruza o chão sem linha visível.",
    "aiAdvancedPrompt": "Implemente soft particles (depth fade). Entradas: textura de profundidade dos opacos, near, far, tamanho do render target, distância de fade em unidades do mundo. Saída: alfa do fragmento multiplicado por saturate((zCena - zParticula) / fadeDistance), com os dois z lineares em view space. Não leia a mesma textura que está anexada como alvo de profundidade gravável. Trate câmera em perspectiva e informe se o projeto usa reversed-Z ou profundidade logarítmica. Critério: modo de debug mostra o fade em cinza, 0 na interseção e 1 a partir de fadeDistance.",
    "aiKeywords": [
      "depth fade",
      "soft particles",
      "scene depth",
      "linear depth",
      "alpha blending",
      "particle shader"
    ],
    "aiCaveats": [
      "Subtrair o valor cru do depth buffer de uma distância em view space produz fade errado que muda com a câmera.",
      "Reversed-Z, profundidade logarítmica e câmera ortográfica pedem outra fórmula de linearização.",
      "Ler a textura de profundidade ainda anexada com escrita ligada ao framebuffer causa feedback loop.",
      "Se o render target tiver resolução diferente da textura, a coordenada de tela precisa usar o tamanho do alvo atual."
    ],
    "tags": [
      "partículas",
      "shaders",
      "renderização",
      "web-3d",
      "gpu"
    ],
    "references": [
      {
        "title": "Soft Particles (Tristan Lorach, NVIDIA, 2007)",
        "url": "https://developer.download.nvidia.com/whitepapers/2007/SDK10/SoftParticles_hi.pdf",
        "kind": "paper",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Depth Material Expressions in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/depth-material-expressions-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "fluid-simulation",
    "name": "Fluid Simulation",
    "ptName": "Simulação de Fluidos",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Calcula o movimento de um líquido ou gás resolvendo Navier-Stokes em partículas, numa grade ou nos dois, para obter escoamento, ondas e respingos.",
    "technicalExplanation": "O modelo incompressível usa duas equações: ∂u/∂t + (u·∇)u = -∇p/ρ + ν∇²u + g e ∇·u = 0. A primeira acelera o fluido por pressão, viscosidade e forças externas. A segunda exige que o volume que entra em cada região seja igual ao que sai. Em grade, como no Stable Fluids de Stam, a advecção semi-lagrangiana é estável com passos grandes, mas borra detalhes, e a pressão sai de uma equação de Poisson. No SPH, cada partícula soma vizinhos num raio h com um kernel: ρi = Σ mj W(ri - rj, h). Busca de vizinhos em grade espacial evita o custo O(n²). Híbridos PIC/FLIP transportam velocidade em partículas e resolvem pressão na grade. Tensão superficial exige termo próprio, e espuma costuma ser uma camada de partículas secundárias.",
    "howItWorks": "Em grade, cada passo aplica forças, advecta a velocidade e projeta o campo para divergência zero. Exemplo numa célula com dx = 1: entra 1 m/s pela esquerda, sai 3 m/s pela direita e nada passa em cima ou embaixo. A divergência é 3 - 1 = 2. A correção reparte 0,5 por face: a entrada esquerda vira 1,5, a saída direita 2,5, e surgem entradas de 0,5 por cima e por baixo. Entra 2,5 e sai 2,5. No SPH, o passo é: achar vizinhos, somar densidade, calcular pressão e viscosidade, integrar. No FLIP, as partículas passam velocidade à grade, a grade resolve a pressão e devolve a variação.",
    "problemsSolved": [
      "Como fazer água que enche um recipiente, escorre e respinga sem animar à mão?",
      "Como fazer um líquido contornar obstáculos sem perder volume visivelmente?"
    ],
    "whenToUse": [
      "Líquido com superfície livre que muda de forma, como derramar, respingar ou romper uma represa",
      "Interação do jogador com o fluido altera o resultado",
      "Cenas offline em que o volume e os redemoinhos precisam ser plausíveis"
    ],
    "whenNotToUse": [
      "Oceano ou lago visto de longe: ondas procedurais custam muito menos",
      "Respingo curto e repetido: partículas balísticas ou flipbook bastam",
      "Previsão de engenharia com erro medido: use um solver de CFD validado"
    ],
    "advantages": [
      "O comportamento surge das equações e reage a obstáculos",
      "SPH conserva massa por construção e lida bem com respingos",
      "Grade facilita impor incompressibilidade"
    ],
    "limitations": [
      "Passo de tempo grande demais faz o SPH explodir; o limite cai com h menor e fluido mais rígido",
      "Stable Fluids dissipa vorticidade e o fluido parece viscoso",
      "Gerar a superfície a partir de partículas é um custo à parte e pode tremer entre quadros",
      "Em grade, dobrar a resolução em 3D multiplica as células por 8"
    ],
    "applications": [
      "Líquidos em filmes e VFX",
      "Água e lama interativas em jogos",
      "Fumaça em grade para efeitos",
      "Visualização didática de escoamento"
    ],
    "technologies": [
      "SPH",
      "Stable Fluids",
      "FLIP/PIC",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C++",
      "WGSL"
    ],
    "codeExample": "// Projeção de pressão em grade MAC 2D (caixa fechada, dx = 1)\nconst N = 4;\nconst u = Array.from({ length: N + 1 }, () => new Array(N).fill(0)); // faces x\nconst v = Array.from({ length: N }, () => new Array(N + 1).fill(0)); // faces y\nu[2][1] = 3; // perturbação que cria divergência\nv[1][2] = -2;\n\nconst div = (i, j) => u[i + 1][j] - u[i][j] + v[i][j + 1] - v[i][j];\nconst maxDiv = () => {\n  let m = 0;\n  for (let i = 0; i < N; i++)\n    for (let j = 0; j < N; j++) m = Math.max(m, Math.abs(div(i, j)));\n  return m;\n};\n\nconst before = maxDiv();\nfor (let it = 0; it < 100; it++) {\n  for (let i = 0; i < N; i++) {\n    for (let j = 0; j < N; j++) {\n      // só faces internas mudam; paredes ficam com velocidade zero\n      const l = i > 0, r = i < N - 1, b = j > 0, t = j < N - 1;\n      const p = div(i, j) / (l + r + b + t);\n      if (l) u[i][j] += p;\n      if (r) u[i + 1][j] -= p;\n      if (b) v[i][j] += p;\n      if (t) v[i][j + 1] -= p;\n    }\n  }\n}\nconsole.assert(maxDiv() < 1e-6, 'ainda há divergência');\nconsole.log('divergência máxima', before, '->', maxDiv());",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente em JavaScript um fluido 2D em grade MAC: entradas N, dx, dt e gravidade; saída com velocidades por face. Aplique forças, advecção semi-lagrangiana e projeção de pressão com paredes sólidas. Aceite se a divergência máxima cair abaixo de 0,001 após a projeção.",
    "aiAdvancedPrompt": "Implemente um solver FLIP/PIC 2D em JavaScript. Entradas: posições e velocidades das partículas, resolução da grade MAC, dt, gravidade e fração FLIP (padrão 0,95). Passos: transferir velocidade à grade, salvar a grade antiga, aplicar gravidade, projetar pressão só em células com fluido (p = 0 no ar), devolver v = α(vp + Δvgrade) + (1-α)vgrade e advectar. Use SI. Saídas: partículas e divergência máxima por passo. Aceite se nenhuma partícula sair da caixa e a área ocupada variar menos de 5% num teste de represa rompida.",
    "aiKeywords": [
      "Navier-Stokes",
      "SPH",
      "FLIP",
      "PIC",
      "Stable Fluids",
      "incompressível",
      "grade MAC",
      "projeção de pressão"
    ],
    "aiCaveats": [
      "Conferir unidades: h, dx, dt, massa e densidade de repouso precisam ser coerentes entre si",
      "Amostrar u e v nas posições escalonadas da grade MAC; tratar ambos no centro da célula desloca o campo",
      "Poucas iterações de pressão deixam divergência e o líquido perde volume",
      "Em GPU, liberar buffers e texturas ao recriar a simulação"
    ],
    "tags": [
      "simulação",
      "física",
      "partículas",
      "água",
      "gpu"
    ],
    "references": [
      {
        "title": "Fluid Simulation: SIGGRAPH 2006 Course Notes (Bridson, Müller-Fischer, Guendelman)",
        "url": "https://www.cs.ubc.ca/~rbridson/fluidsimulation/2006/fluids_notes.pdf",
        "kind": "article",
        "sourceName": "University of British Columbia",
        "verified": true
      },
      {
        "title": "Particle-Based Fluid Simulation for Interactive Applications",
        "url": "https://matthias-research.github.io/pages/publications/sca03.pdf",
        "kind": "paper",
        "sourceName": "Müller, Charypar, Gross (SCA 2003)",
        "verified": true
      },
      {
        "title": "Animating Sand as a Fluid",
        "url": "https://www.cs.ubc.ca/~rbridson/docs/zhu-siggraph05-sandfluid.pdf",
        "kind": "paper",
        "sourceName": "Zhu, Bridson (SIGGRAPH 2005)",
        "verified": true
      }
    ]
  },
  {
    "slug": "smoke-fire-simulation",
    "name": "Smoke & Fire Simulation",
    "ptName": "Simulação de fumaça e fogo",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Resolve um fluido em grade 3D que transporta temperatura, densidade e combustível, para que o gás quente suba, queime e forme redemoinhos.",
    "technicalExplanation": "É um solver de fluido incompressível em voxels que carrega campos extras: temperatura T, densidade de fumaça rho e combustível. A temperatura e a densidade voltam como força: f = -alpha·rho + beta·(T - Tamb), no eixo vertical. A combustão consome combustível, libera calor e gera fuligem; em chamas, o gás também se expande. A advecção semi-Lagrangiana é estável, mas apaga os vórtices pequenos. O vorticity confinement os reforça: w = curl(u), N = grad|w| normalizado, f = eps·h·(N × w), com h igual ao tamanho da célula. O custo cresce com o número de voxels: dobrar a resolução em cada eixo multiplica as células por 8, antes de contar o passo de tempo menor.",
    "howItWorks": "A cada passo: 1) a fonte injeta combustível, calor e densidade; 2) a combustão queima o combustível acima da ignição e a temperatura esfria; 3) somam-se empuxo e confinement à velocidade; 4) velocidade e escalares são advectados; 5) a projeção de pressão remove a divergência, ou impõe a expansão onde há queima; 6) o volume é renderizado por ray marching. Exemplo: com alpha = 0,5, beta = 0,01, rho = 2, T = 600 K e Tamb = 300 K, o empuxo é -1 + 3 = 2 m/s². Em 0,1 s a velocidade vertical ganha 0,2 m/s.",
    "problemsSolved": [
      "Como fazer fumaça que sobe, enrola e desvia de obstáculos de forma crível?",
      "Por que minha fumaça simulada vira uma nuvem lisa e sem redemoinhos?",
      "Como fazer uma chama nascer do combustível, esquentar o ar e virar fumaça?"
    ],
    "whenToUse": [
      "Explosões, incêndios e colunas de fumaça vistos de perto, que interagem com o cenário",
      "Geração offline de flipbooks e volumes para reproduzir no jogo",
      "Efeitos em tempo real com poucos domínios pequenos e GPU sobrando"
    ],
    "whenNotToUse": [
      "Fumaça distante ou de fundo, onde um flipbook custa muito menos",
      "Muitas fontes pequenas espalhadas pelo mapa",
      "Aplicações que exigem previsão física de incêndio para engenharia de segurança"
    ],
    "advantages": [
      "Redemoinhos, empuxo e colisão surgem do mesmo campo de velocidade",
      "Parâmetros como resfriamento, empuxo e confinement controlam a aparência",
      "A advecção semi-Lagrangiana tolera passos de tempo grandes sem explodir"
    ],
    "limitations": [
      "Memória e tempo crescem com o volume da grade e limitam a resolução",
      "A dissipação numérica borra detalhes, e eps alto demais cria ruído e agitação sem física",
      "O domínio é uma caixa finita: fumaça que chega à borda é cortada ou se acumula",
      "Mudar a resolução ou o passo de tempo muda o resultado, então a prévia em baixa não antecipa o final"
    ],
    "applications": [
      "Efeitos de fogo e explosão em filmes",
      "Fumaça interativa em jogos",
      "Bibliotecas de flipbooks para VFX em tempo real",
      "Visualização de plumas de gás quente"
    ],
    "technologies": [
      "compute shaders",
      "texturas 3D",
      "ray marching volumétrico",
      "OpenVDB"
    ],
    "libraries": [],
    "languages": [
      "C++",
      "HLSL",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Forças de fumaça e fogo em uma célula (y aponta para cima)\nconst h = 0.1, dt = 0.1;           // célula (m), passo (s)\nconst alpha = 0.5, beta = 0.01;    // peso da fumaça, empuxo térmico\nconst Tamb = 300, Tign = 500;      // kelvin\n\n// Combustão simplificada: queima combustível acima da ignição\nfunction burn(c) {\n  if (c.T < Tign || c.fuel <= 0) return c;\n  const q = Math.min(c.fuel, 2 * dt);\n  return { fuel: c.fuel - q, T: c.T + 1000 * q, rho: c.rho + 0.5 * q };\n}\n\nconst buoyancy = (c) => -alpha * c.rho + beta * (c.T - Tamb);\n\n// Vorticity confinement 2D: w é o rotacional, (gx, gy) o gradiente de |w|\nfunction confinement(w, gx, gy, eps) {\n  const len = Math.hypot(gx, gy) + 1e-6;\n  const nx = gx / len, ny = gy / len;\n  return [eps * h * ny * w, -eps * h * nx * w];\n}\n\nconst hot = { fuel: 0, T: 600, rho: 2 };\nconsole.assert(Math.abs(buoyancy(hot) - 2) < 1e-9, 'empuxo');\nconst cell = burn({ fuel: 1, T: 600, rho: 0 });\nconsole.assert(Math.abs(cell.T - 800) < 1e-9 && Math.abs(cell.fuel - 0.8) < 1e-9, 'queima');\nconst [fx, fy] = confinement(4, 1, 0, 5);\nconsole.assert(Math.abs(fx) < 1e-6 && Math.abs(fy + 2) < 1e-4, 'confinamento');\nconst vy = dt * (buoyancy(cell) + fy);\nconsole.log(vy.toFixed(3), fx.toFixed(3), fy.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente fumaça em grade 2D em JavaScript com densidade, temperatura e velocidade. Aplique empuxo, advecção semi-Lagrangiana e projeção de pressão. Critério: uma fonte quente no fundo gera pluma que sobe, e sem calor nem densidade a velocidade continua zero.",
    "aiAdvancedPrompt": "Implemente um solver 3D de fogo e fumaça na GPU com texturas 3D. Entradas: fonte de combustível, obstáculos, dt, alpha, beta, eps, temperatura de ignição e taxa de resfriamento. Passos: combustão, empuxo, vorticity confinement com f = eps·h·(N × w), advecção semi-Lagrangiana de velocidade, temperatura, densidade e combustível, expansão na zona de queima e projeção de pressão. Saídas: volumes de temperatura e densidade para ray marching. Verifique: divergência residual fora da queima abaixo de um limite definido, nenhum NaN em 1000 passos e eps = 0 produzindo menos enstrofia que eps > 0.",
    "aiKeywords": [
      "pyro simulation",
      "buoyancy",
      "vorticity confinement",
      "combustion",
      "voxel fluid solver",
      "semi-Lagrangian advection",
      "pressure projection"
    ],
    "aiCaveats": [
      "Confira unidades: h em metros, T em kelvin e velocidade em m/s; na advecção, converta a velocidade para células dividindo por h",
      "A projeção comum zera a divergência e anula a expansão da combustão; inclua a fonte de divergência na equação de pressão",
      "Na GPU, leitura e escrita precisam de texturas separadas (ping-pong), e todas devem ser liberadas ao destruir o efeito",
      "Proteja a normalização de grad|w| contra divisão por zero"
    ],
    "tags": [
      "simulação",
      "fogo",
      "partículas",
      "gpu",
      "física",
      "renderização"
    ],
    "references": [
      {
        "title": "Visual Simulation of Smoke",
        "url": "https://graphics.stanford.edu/papers/smoke/",
        "kind": "paper",
        "sourceName": "Fedkiw, Stam, Jensen (SIGGRAPH 2001)",
        "verified": true
      },
      {
        "title": "Physically Based Modeling and Animation of Fire",
        "url": "https://graphics.stanford.edu/papers/fire-sg02/",
        "kind": "paper",
        "sourceName": "Nguyen, Fedkiw, Jensen (SIGGRAPH 2002)",
        "verified": true
      }
    ]
  },
  {
    "slug": "impact-effects",
    "name": "Impact Effects",
    "ptName": "Efeitos de Impacto",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Cada contato da física vira um evento que escolhe partículas, decal, som e flash pelo tipo de superfície e escala tudo pela força do choque.",
    "technicalExplanation": "O motor de física entrega um contato: ponto, normal, velocidade relativa ou impulso e os materiais envolvidos. O sistema de impacto consome esse evento e consulta uma tabela indexada pelo tipo de superfície (metal, concreto, madeira), que aponta partículas, decal, som e luz. O ponto posiciona, a normal orienta e o impulso define a intensidade, por exemplo s = clamp((J - Jmin) / (Jmax - Jmin), 0, 1). Jmin descarta toques leves. Reagir só ao início do contato evita que um corpo apoiado dispare sem parar; um cooldown por par de objetos espaça quiques seguidos e um teto por quadro limita o total de efeitos. O custo cresce com o número de eventos aceitos e de partículas vivas, por isso emissores, decals e vozes de áudio vêm de pools. A colisão continua no motor de física; o efeito só lê o resultado.",
    "howItWorks": "1. O callback de início de colisão fornece ponto, normal, impulso e superfície; no raycast de um projétil, que não traz impulso, ele é estimado por m·v. 2. Eventos abaixo de Jmin ou dentro do cooldown do par são descartados. 3. A superfície seleciona a receita; superfície desconhecida cai numa receita padrão. 4. A intensidade sai do impulso: um corpo de 2 kg bate a 5 m/s num chão fixo, com restituição 0,2, e J = m(1 + e)v = 12 N·s. Com Jmin = 1 e Jmax = 21, s = 0,55. 5. Numa receita de metal com 40 faíscas no máximo, saem 22. 6. Os efeitos nascem no ponto, alinhados à normal, e voltam ao pool ao terminar.",
    "problemsSolved": [
      "Como fazer uma bala soltar faísca no metal e poeira no concreto?",
      "Como deixar uma batida forte mais barulhenta e visível que um toque leve?",
      "Como evitar que um objeto apoiado no chão repita som e poeira sem parar?"
    ],
    "whenToUse": [
      "Jogos com tiros, golpes, quedas ou batidas sobre materiais diferentes",
      "Simulações em que o retorno visual e sonoro deve seguir a força do contato",
      "Cenas com muitos corpos rígidos que precisam de um orçamento central de efeitos"
    ],
    "whenNotToUse": [
      "Impactos roteirizados e únicos, que um efeito feito à mão resolve melhor",
      "Contato contínuo como arrasto ou rolamento, que pede loop de som e emissor próprio",
      "Cenas sem física nem consulta de colisão para gerar o evento"
    ],
    "advantages": [
      "Um único ponto de entrada serve armas, veículos e destroços",
      "Artistas adicionam superfícies editando dados, sem mudar a lógica",
      "O orçamento por quadro limita o pior caso"
    ],
    "limitations": [
      "Impulso tem unidade N·s e depende da massa; limiares calibrados numa escala de cena falham em outra",
      "Objetos rápidos podem atravessar paredes finas sem gerar contato se não houver detecção contínua",
      "Normal e ponto costumam vir em espaço de mundo; um decal em objeto móvel precisa ser convertido para o espaço local dele",
      "A tabela cresce com o produto de superfícies e tipos de impacto e pede uma receita padrão"
    ],
    "applications": [
      "Marcas e lascas de tiro em jogos de ação",
      "Faíscas e detritos em colisões de veículos",
      "Poeira em quedas e passos pesados",
      "Golpes em jogos de luta, com flash e tremor de câmera",
      "Quebra de objetos em sistemas de destruição"
    ],
    "technologies": [
      "Unity",
      "Unreal Engine",
      "Niagara"
    ],
    "libraries": [],
    "languages": [
      "C++",
      "C#",
      "JavaScript"
    ],
    "codeExample": "const recipes = {\n  metal: { particle: 'sparks', max: 40, sound: 'clang' },\n  concrete: { particle: 'dust', max: 60, sound: 'thud' },\n  default: { particle: 'puff', max: 10, sound: 'tap' },\n};\nconst lastHit = new Map();\n\nfunction onContact({ pair, surface, impulse, time }) {\n  const jMin = 1, jMax = 21, cooldown = 0.1;\n  if (impulse < jMin) return null;\n  if (time - (lastHit.get(pair) ?? -Infinity) < cooldown) return null;\n  lastHit.set(pair, time);\n  const r = recipes[surface] ?? recipes.default;\n  const s = Math.min(1, (impulse - jMin) / (jMax - jMin));\n  return { particle: r.particle, count: Math.round(r.max * s), sound: r.sound, volume: s };\n}\n\nconst mass = 2, speed = 5, restitution = 0.2;\nconst impulse = mass * (1 + restitution) * speed; // N·s\nconst hit = onContact({ pair: 'box-floor', surface: 'metal', impulse, time: 1 });\nconsole.assert(hit.count === 22 && hit.particle === 'sparks');\nconsole.assert(onContact({ pair: 'box-floor', surface: 'metal', impulse, time: 1.05 }) === null);\nconsole.log(hit);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um gerenciador de efeitos de impacto. Entrada: contato com ponto, normal, impulso e superfície. Saída: partículas e som escolhidos por uma tabela, com receita padrão. Aceite quando metal e concreto gerarem efeitos diferentes e um toque abaixo do limiar não gerar nada.",
    "aiAdvancedPrompt": "Implemente a orquestração de impactos sobre o motor de física existente. Reaja só ao início do contato. Entrada por evento: ids dos dois corpos, ponto e normal em mundo, impulso em N·s, superfície e tempo em segundos. Tabela de dados por superfície com partículas, decal, som, luz e detritos. Parâmetros: jMin, jMax, cooldown por par e máximo de efeitos por quadro, priorizando os de maior impulso. Intensidade s = clamp((J - jMin)/(jMax - jMin), 0, 1). Use pools. Teste: 100 contatos no mesmo quadro respeitam o teto; o mesmo par dentro do cooldown dispara uma vez; a contagem de objetos volta ao valor inicial após os efeitos acabarem.",
    "aiKeywords": [
      "hit effects",
      "surface-type response",
      "impact VFX",
      "collision events",
      "physical material",
      "contact impulse",
      "decals",
      "impact audio"
    ],
    "aiCaveats": [
      "Não some impulsos ao corpo no callback se o motor já resolveu a colisão",
      "Não confunda impulso (N·s) com força (N) nem com velocidade ao calibrar limiares",
      "Libere ou devolva ao pool geometrias, materiais, decals e vozes; criar a cada batida vaza memória",
      "Remova do mapa de cooldown os pares antigos ou destruídos"
    ],
    "tags": [
      "partículas",
      "colisão",
      "física",
      "game-feel",
      "animação"
    ],
    "references": [
      {
        "title": "Niagara Systems as a Service",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/niagara-systems-as-a-service",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Physical Materials Reference for Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/physical-materials-reference-for-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Unity Scripting API: Collision",
        "url": "https://docs.unity3d.com/ScriptReference/Collision.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "screen-space-effects",
    "name": "Screen-Space Effects",
    "ptName": "Efeitos em espaço de tela",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Efeitos visuais que leem o frame já renderizado e o alteram por pixel: distorção de calor, onda de choque e sujeira na lente.",
    "technicalExplanation": "A cena é desenhada numa textura e um passe posterior lê essa textura em coordenadas alteradas: cor(uv) = cena(uv + deslocamento). O deslocamento vem de uma fórmula (anel de choque), de uma textura de ruído animada (calor) ou de partículas que escrevem vetores num buffer de distorção. Sujeira na lente não move pixels: multiplica o bloom por uma máscara e soma o resultado à imagem. O custo cresce com os pixels cobertos e as leituras de textura, quase sem depender da geometria da cena. O limite central é que só existe o que está no frame: nada fora da tela ou escondido atrás de outro objeto pode ser amostrado.",
    "howItWorks": "1) Renderize a cena num render target. 2) Gere o deslocamento em UV. 3) Leia a cena em uv + deslocamento. 4) Componha os overlays. Na onda de choque, meça a distância d do pixel ao centro, corrigida pelo aspecto, e aplique peso (1 - |d - raio|/largura)² dentro do anel. Em 1920×1080, com d = 0,3556, raio 0,35, largura 0,05 e força 0,02, o peso é 0,79 e o pixel é lido cerca de 17 px mais perto do centro. Animar o raio faz o anel expandir.",
    "problemsSolved": [
      "Como fazer o ar tremer acima de fogo, asfalto quente ou um escapamento?",
      "Como mostrar a onda de uma explosão deformando o cenário sem mover a geometria?",
      "Como fazer luzes fortes revelarem poeira e manchas na lente da câmera?"
    ],
    "whenToUse": [
      "Distorção local e curta: calor, explosão, escudo de energia, portal",
      "Resposta de câmera a um impacto, como onda de choque centrada no ponto atingido",
      "Sensação de lente física sobre luzes intensas"
    ],
    "whenNotToUse": [
      "Quando a refração precisa mostrar o que está escondido por um objeto opaco ou fora da tela",
      "Em VR ou estéreo, para overlays de lente colados à tela, que não têm profundidade coerente entre os olhos",
      "Quando o orçamento de fill rate em GPU móvel já está no limite"
    ],
    "advantages": [
      "Custo quase independente do número de triângulos da cena",
      "Reage a qualquer conteúdo do frame sem mudar os materiais",
      "Intensidade e duração são fáceis de animar por evento"
    ],
    "limitations": [
      "Deslocamento perto da borda lê fora da textura e estica ou repete pixels",
      "Sem teste de profundidade, um objeto na frente da distorção é puxado para dentro dela",
      "Distâncias em UV sem correção de aspecto transformam o anel em elipse",
      "Ler e escrever a mesma textura no mesmo passe cria um laço de realimentação e exige um segundo alvo"
    ],
    "applications": [
      "Calor sobre fogo, motores e desertos",
      "Ondas de choque de explosões e golpes",
      "Sujeira na lente combinada com bloom",
      "Escudos, portais e camuflagem translúcida",
      "Gotas de água na câmera"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "HLSL"
    ],
    "libraries": [
      {
        "name": "postprocessing",
        "ecosystem": "three.js",
        "url": "https://github.com/pmndrs/postprocessing"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const size = { w: 1920, h: 1080 };\nconst aspect = size.w / size.h;\n\n// Retorna a UV em que o frame deve ser lido\nfunction shockwaveUV(uv, center, radius, width, strength) {\n  const dx = (uv.x - center.x) * aspect;\n  const dy = uv.y - center.y;\n  const d = Math.hypot(dx, dy);\n  const t = Math.abs(d - radius) / width;\n  if (t >= 1 || d === 0) return { x: uv.x, y: uv.y };\n  const amount = strength * (1 - t) * (1 - t);\n  return {\n    x: uv.x - (dx / d) * amount / aspect,\n    y: uv.y - (dy / d) * amount,\n  };\n}\n\nconst center = { x: 0.5, y: 0.5 };\nconst hit = shockwaveUV({ x: 0.7, y: 0.5 }, center, 0.35, 0.05, 0.02);\nconst shiftPx = (0.7 - hit.x) * size.w;\nconsole.assert(Math.abs(shiftPx - 17.07) < 0.01, 'deslocamento errado');\n\nconst far = shockwaveUV({ x: 0.95, y: 0.5 }, center, 0.35, 0.05, 0.02);\nconsole.assert(far.x === 0.95, 'fora do anel nada muda');\nconsole.log('deslocamento:', shiftPx.toFixed(2), 'px');",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um passe de tela cheia de onda de choque. Entradas: textura da cena, centro em UV, tempo, velocidade, largura e força. Saída: cor distorcida. Corrija o aspecto. Critério: anel circular em 16:9 e imagem idêntica à original fora dele.",
    "aiAdvancedPrompt": "Implemente um passe de distorção em espaço de tela. Entradas: cor da cena, profundidade, buffer de distorção RG com sinal (partículas somam vetores) e até 8 ondas de choque (centro UV, raio, largura, força). Some os deslocamentos, corrija o aspecto e limite a UV final a [0,1]. Rejeite o deslocamento quando a amostra estiver mais perto da câmera que o emissor. Aplique sujeira na lente multiplicando a máscara pelo bloom. Saída: cor final. Critérios: força 0 devolve a imagem original, o anel é circular, nenhum objeto em primeiro plano vaza para a distorção e os render targets são redimensionados e liberados junto com o canvas.",
    "aiKeywords": [
      "screen distortion",
      "shockwave",
      "heat haze",
      "lens dirt",
      "refraction offset",
      "distortion buffer",
      "render target",
      "fullscreen pass"
    ],
    "aiCaveats": [
      "Força em UV muda em pixels com a resolução e o aspecto: defina a unidade",
      "O centro em mundo precisa ser projetado para UV a cada frame e descartado se estiver atrás da câmera",
      "Buffer de distorção de 8 bits sem sinal precisa de codificação com zero exato, senão a tela inteira se desloca",
      "Render targets criados no resize sem dispose vazam memória de GPU"
    ],
    "tags": [
      "pós-processamento",
      "shaders",
      "renderização",
      "animação",
      "game-feel",
      "óptica"
    ],
    "references": [
      {
        "title": "GPU Gems 2, Chapter 19: Generic Refraction Simulation",
        "url": "https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-19-generic-refraction-simulation",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Bloom Volume Override reference for URP",
        "url": "https://docs.unity3d.com/6/Documentation/Manual/urp/post-processing-bloom.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "vehicle-physics",
    "name": "Vehicle Physics",
    "ptName": "Física de veículos",
    "categorySlug": "fisica-simulacoes",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Simula um carro como corpo rígido movido pelas forças dos pneus, calculadas a partir do escorregamento, da carga em cada roda e do torque do motor.",
    "technicalExplanation": "O chassi é um corpo rígido e quase toda força de controle nasce no contato de cada pneu. Cada roda mede o slip ratio κ = (ωR - vx)/|vx| e o slip angle α = atan2(vy, |vx|), no referencial da roda. A Magic Formula de Pacejka converte escorregamento em força: F = Fz·D·sin(C·atan(Bx - E(Bx - atan(Bx)))); com esse α, Fy leva sinal oposto ao de vy. A força cresce quase linear, chega a um pico e depois cai. A carga Fz muda com a aceleração: ΔFz = m·a·h/L entre eixos. Forças longitudinal e lateral dividem a mesma aderência, em aproximação sqrt(Fx² + Fy²) ≤ μ·Fz. No motor, a força de tração é T(rpm)·marcha·diferencial·eficiência/R.",
    "howItWorks": "Em cada passo fixo: 1) a suspensão dá o contato e a carga Fz de cada roda; 2) a velocidade do ponto de contato é projetada nos eixos da roda; 3) calculam-se κ e α; 4) a curva do pneu gera Fx e Fy, limitadas pela aderência; 5) o torque de motor e freio menos Fx·R atualiza ω; 6) as forças entram no chassi no ponto de contato, o que produz rolagem e arfagem. Exemplo: R = 0,3 m, ω = 70 rad/s e vx = 20 m/s dão κ = 0,05. Com B=10, C=1,9, D=1, E=0,97 e Fz = 3000 N, Fx ≈ 2207 N.",
    "problemsSolved": [
      "Como fazer um carro derrapar, sair de traseira ou travar rodas de forma coerente?",
      "Por que meu carro de jogo vira como se estivesse sobre trilhos?",
      "Como fazer marchas e rotação do motor mudarem a força da arrancada?"
    ],
    "whenToUse": [
      "Jogos de corrida ou direção em que aderência, frenagem e acerto do carro afetam o resultado",
      "Simuladores de treino ou pesquisa de controle que precisam de forças plausíveis por roda",
      "Protótipos em que superfícies como asfalto, chuva e gelo devem mudar a condução"
    ],
    "whenNotToUse": [
      "Carros de fundo ou tráfego, que podem seguir uma spline",
      "Arcade com resposta direta, em que um modelo cinemático com atrito lateral ajustado basta",
      "Manobras de estacionamento sem escorregamento, resolvidas pela geometria do modelo de bicicleta"
    ],
    "advantages": [
      "Subesterço, sobresterço e travamento surgem das forças, sem scripts para cada caso",
      "Ajustes de massa, centro de gravidade, marchas e pneu têm efeito previsível",
      "Trocar a superfície exige trocar poucos coeficientes"
    ],
    "limitations": [
      "κ divide por vx e α depende de vy/vx: perto de zero, κ explode, α salta entre extremos e o carro vibra parado, o que exige velocidade mínima ou modelo de baixa velocidade",
      "A roda tem pouca inércia e o pneu é muito rígido: com passo grande, ω oscila e requer subpassos",
      "Coeficientes de Pacejka dependem de unidades (kN ou N, graus ou radianos, % ou fração) e não se copiam entre modelos sem conversão",
      "A fórmula simples ignora temperatura, desgaste, camber e a resposta transitória do pneu"
    ],
    "applications": [
      "Jogos de corrida e simracing",
      "Simuladores de direção",
      "Desenvolvimento e teste de controle para veículos autônomos",
      "Veículos dirigíveis em mundo aberto"
    ],
    "technologies": [
      "MATLAB Simscape Driveline"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C++",
      "C#"
    ],
    "codeExample": "const g = 9.81, m = 1500, h = 0.5, L = 2.5, R = 0.3;\n\n// Carga por eixo (distribuicao estatica 50/50); ax < 0 na frenagem\nfunction axleLoads(ax) {\n  const transfer = m * ax * h / L;\n  return { front: m * g / 2 - transfer, rear: m * g / 2 + transfer };\n}\n\nfunction magicFormula(k, Fz, B = 10, C = 1.9, D = 1, E = 0.97) {\n  const x = B * k;\n  return Fz * D * Math.sin(C * Math.atan(x - E * (x - Math.atan(x))));\n}\n\n// minSpeed evita a divisao por zero com o carro parado\nfunction slipRatio(omega, vx, minSpeed = 1) {\n  return (omega * R - vx) / Math.max(Math.abs(vx), minSpeed);\n}\n\nconst braking = axleLoads(-8);\nconsole.assert(Math.abs(braking.front - 9757.5) < 1e-6);\nconst k = slipRatio(70, 20);\nconst Fx = magicFormula(k, 3000);\nconsole.assert(Math.abs(k - 0.05) < 1e-9 && Math.abs(Fx - 2207) < 2);\nconsole.log(braking, k, Fx.toFixed(0));\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente a física de um carro de 4 rodas com corpo rígido e passo fixo. Entradas: acelerador, freio e volante. Calcule slip ratio, slip angle e força de pneu por roda. Saída: forças no chassi. Critério: parado sem comandos, não vibra nem anda.",
    "aiAdvancedPrompt": "Implemente um modelo de veículo em passo fixo com subpassos. Parâmetros: massa, centro de gravidade, entre-eixos, raio e inércia da roda, curva de torque por rpm, marchas, diferencial, eficiência e B, C, D, E por superfície. Por roda: obtenha Fz da suspensão, κ e α no referencial da roda, Fx e Fy pela Magic Formula, limite combinado μ·Fz e atualize ω com torque de motor, freio e reação do pneu. Trate vx próximo de zero. Testes: transferência de carga na frenagem igual a m·a·h/L em regime, roda travada com κ = -1 e carro parado estável por 10 s. Informe as unidades de cada coeficiente.",
    "aiKeywords": [
      "tire model",
      "slip angle",
      "Pacejka",
      "slip ratio",
      "Magic Formula",
      "weight transfer",
      "torque curve",
      "friction circle"
    ],
    "aiCaveats": [
      "Confira se α está em radianos ou graus e Fz em N ou kN antes de usar coeficientes publicados",
      "Projete a velocidade do ponto de contato nos eixos da roda já esterçada, incluindo ω × r do chassi",
      "Sem limite combinado, frear e virar ao mesmo tempo gera mais força do que o pneu suporta",
      "Não some transferência de carga por fórmula à carga que a suspensão simulada já produz"
    ],
    "tags": [
      "física",
      "simulação",
      "game-feel",
      "matemática"
    ],
    "references": [
      {
        "title": "Car Physics for Games",
        "url": "https://asawicki.info/Mirror/Car%20Physics%20for%20Games/Car%20Physics%20for%20Games.html",
        "kind": "article",
        "sourceName": "Marco Monster (espelho asawicki.info)",
        "verified": true
      },
      {
        "title": "Tire-Road Interaction (Magic Formula)",
        "url": "https://www.mathworks.com/help/sdl/ref/tireroadinteractionmagicformula.html",
        "kind": "docs",
        "sourceName": "MathWorks",
        "verified": true
      },
      {
        "title": "Slip angle",
        "url": "https://en.wikipedia.org/wiki/Slip_angle",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": true
      }
    ]
  },
  {
    "slug": "soft-body-dynamics",
    "name": "Soft Body Dynamics",
    "ptName": "Dinâmica de Corpos Moles",
    "categorySlug": "fisica-simulacoes",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Simulação de corpos que se deformam sob forças, como gelatina, borracha e tecido mole, com massa-mola, elementos finitos (FEM) ou restrições de posição (PBD/XPBD).",
    "technicalExplanation": "O corpo vira um conjunto de vértices com massa, ligados por elementos que resistem à deformação. Massa-mola usa arestas com força k·(L - L0): é barato, mas a rigidez depende da topologia da malha. FEM divide o volume em tetraedros, calcula o gradiente de deformação F e tira as forças de uma energia elástica Ψ(F), com parâmetros de material como módulo de Young e coeficiente de Poisson. PBD corrige posições para satisfazer restrições, como distância e volume, e deriva a velocidade do deslocamento. No PBD a rigidez muda com o passo de tempo e o número de iterações. O XPBD reduz essa dependência com uma complacência α (inverso da rigidez), escalada por dt²: α̃ = α/dt².",
    "howItWorks": "Passo com XPBD: 1) aplicar forças externas à velocidade e prever a posição p = x + v·dt; 2) zerar o multiplicador λ de cada restrição; 3) para cada restrição C, calcular Δλ = (-C - α̃λ)/(soma de w·|∇C|² + α̃), com w = 1/massa, e mover as partículas; 4) tratar colisões; 5) fazer v = (p - x)/dt e x = p. Exemplo: duas partículas de 1 kg, repouso 1 m, distância 1,5 m, α = 0,001 e dt = 1/60 s. α̃ = 3,6 e Δλ = -0,5/5,6. A distância cai para 1,321 m. Com α = 0, volta a 1 m.",
    "problemsSolved": [
      "Como fazer um objeto balançar como gelatina quando bate no chão?",
      "Como deformar um personagem ou um pneu conforme o contato, sem animar cada quadro à mão?"
    ],
    "whenToUse": [
      "Objetos cuja deformação depende do contato e das forças em tempo de execução",
      "Jogos e VFX que precisam de resposta estável e controlável, com PBD ou XPBD",
      "Análises ou efeitos em que o material precisa ser fiel, com FEM"
    ],
    "whenNotToUse": [
      "Objetos que na prática não se deformam: corpo rígido custa menos",
      "Deformação fixa e repetível, que blend shapes ou uma animação em cache resolvem",
      "Muitos objetos distantes, em que um shader de vértices basta"
    ],
    "advantages": [
      "Reage a colisões e forças sem animação prévia",
      "XPBD é simples de implementar e permanece estável com passos de tempo de jogo",
      "FEM usa parâmetros físicos do material em vez de molas ajustadas por tentativa"
    ],
    "limitations": [
      "Massa-mola com integração explícita explode quando dt passa da ordem de √(m/k)",
      "PBD e XPBD com poucas iterações deixam objetos rígidos moles demais, porque a correção se propaga devagar pela malha",
      "Tetraedros invertidos ou muito achatados geram forças erradas e tremor em vários modelos FEM",
      "Objetos finos ou rápidos atravessam colisores sem detecção contínua"
    ],
    "applications": [
      "Personagens, criaturas e objetos gelatinosos em jogos",
      "Pneus e peças de borracha em simuladores",
      "Simulação de tecido mole em treinamento cirúrgico",
      "Deformação secundária de músculo e gordura em VFX"
    ],
    "aiBasicPrompt": "Implemente em JavaScript um corpo mole 2D com XPBD: entrada é um polígono de partículas com massa; use restrições de distância nas arestas e de área no interior, com gravidade e chão. Saída: posições por quadro. Critério: a área fica a até 5% da inicial em repouso.",
    "aiAdvancedPrompt": "Implemente um solver XPBD de corpo mole 3D sobre malha tetraédrica. Entradas: vértices em metros, tetraedros, massa em kg, complacência de aresta e de volume, dt e número de substeps. Por substep: prever posições, zerar λ, resolver distância e volume com α̃ = α/dt², colidir com um plano e atualizar velocidades. Saída: posições e volume total por quadro. Critérios: com α = 0 e sem gravidade, um cubo perturbado recupera o volume com erro abaixo de 1%; o momento linear se conserva sem forças externas; nenhum NaN em 10 000 quadros; nenhuma alocação dentro do loop.",
    "aiCaveats": [
      "Confira se α é dividido por dt² usando o dt do substep, e não o do quadro",
      "Massa zero ou partícula fixa usa w = 0; não divida por massa sem testar",
      "Simule em espaço de mundo com metros; escala em centímetros muda o efeito de gravidade e complacência",
      "Na GPU, resolver em paralelo restrições que compartilham vértice exige coloração ou Jacobi com média"
    ],
    "technologies": [
      "CPU",
      "GPU compute"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "// XPBD: uma restrição de distância entre duas partículas (1D)\nfunction solve(compliance, dt, iterations) {\n  const rest = 1;\n  const x = [0, 1.5];\n  const w = [1, 1]; // massa inversa (1/kg)\n  const alpha = compliance / (dt * dt);\n  let lambda = 0;\n  for (let i = 0; i < iterations; i++) {\n    const d = x[1] - x[0];\n    const n = Math.sign(d);\n    const C = Math.abs(d) - rest;\n    const dl = (-C - alpha * lambda) / (w[0] + w[1] + alpha);\n    lambda += dl;\n    x[0] -= w[0] * dl * n;\n    x[1] += w[1] * dl * n;\n  }\n  return x[1] - x[0];\n}\n\nconst soft = solve(0.001, 1 / 60, 1);\nconst soft20 = solve(0.001, 1 / 60, 20);\nconst hard = solve(0, 1 / 60, 1);\nconsole.assert(Math.abs(soft - (1.5 - 1 / 5.6)) < 1e-9);\nconsole.assert(Math.abs(soft - soft20) < 1e-9);\nconsole.assert(Math.abs(hard - 1) < 1e-9);\nconsole.log(soft.toFixed(4), soft20.toFixed(4), hard.toFixed(4));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "mass-spring",
      "FEM",
      "position-based dynamics",
      "XPBD",
      "soft body",
      "deformable simulation",
      "tetrahedral mesh"
    ],
    "tags": [
      "física",
      "simulação",
      "animação",
      "colisão",
      "malhas"
    ],
    "references": [
      {
        "title": "XPBD: Position-Based Simulation of Compliant Constrained Dynamics",
        "url": "https://matthias-research.github.io/pages/publications/XPBD.pdf",
        "kind": "paper",
        "sourceName": "Macklin, Müller, Chentanez",
        "verified": true
      },
      {
        "title": "FEM Simulation of 3D Deformable Solids",
        "url": "https://viterbi-web.usc.edu/~jbarbic/femdefo/",
        "kind": "article",
        "sourceName": "Sifakis e Barbič, SIGGRAPH Course",
        "verified": true
      },
      {
        "title": "A Survey on Position Based Dynamics, 2017",
        "url": "https://animation.rwth-aachen.de/media/papers/2017-EG-CourseNotes.pdf",
        "kind": "paper",
        "sourceName": "Bender, Müller, Macklin, Eurographics",
        "verified": true
      }
    ]
  },
  {
    "slug": "destruction-system",
    "name": "Destruction System",
    "ptName": "Sistema de Destruição",
    "categorySlug": "fisica-simulacoes",
    "conceptType": "padrao_arquitetural",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Coordena o colapso de uma estrutura: acumula dano, verifica o que ainda tem apoio, troca a malha inteira por pedaços e ativa só os corpos que se soltaram.",
    "technicalExplanation": "A estrutura vira um grafo de suporte: cada nó é um pedaço pré-fraturado, cada aresta é uma ligação com saúde própria e alguns nós são âncoras presas ao mundo. O dano reduz a saúde das ligações perto do impacto e se soma entre golpes; em zero, a ligação rompe. Depois disso, uma busca a partir das âncoras marca o que continua apoiado. Cada ilha sem caminho até uma âncora vira um corpo dinâmico. Com lista de adjacência, a busca custa O(n + m) para n pedaços e m ligações. Enquanto nada rompe, o motor desenha uma única malha intacta e simula no máximo um colisor estático, então o custo da destruição só aparece quando ela acontece. O teste é de conectividade e ignora carga: uma marquise presa por uma única ligação fica de pé.",
    "howItWorks": "Antes do jogo, a malha é fraturada e as ligações são criadas entre pedaços vizinhos. Em execução: 1) um tiro, impacto ou explosão gera dano com posição, raio e intensidade; 2) as ligações no raio perdem saúde; 3) se alguma rompeu, a malha intacta é trocada pelos pedaços na mesma transformação; 4) a busca parte das âncoras; 5) cada ilha solta vira um corpo rígido com massa, velocidade herdada e impulso; 6) corpos parados dormem ou saem da simulação. Exemplo: ligação com saúde 100 recebe dois golpes de 60. Após o primeiro restam 40; o segundo a rompe.",
    "problemsSolved": [
      "Como fazer um prédio desabar quando os apoios de baixo são explodidos?",
      "Como danificar uma parede aos poucos até ela ceder?",
      "Como ter muitos objetos quebráveis sem simular todos os pedaços o tempo todo?"
    ],
    "whenToUse": [
      "Cenários em que o jogador derruba paredes, pontes ou prédios e o resultado muda conforme o ponto atingido",
      "Objetos grandes que precisam resistir a vários golpes antes de ceder",
      "Cenas com muitos objetos quebráveis que passam a maior parte do tempo intactos"
    ],
    "whenNotToUse": [
      "Colapso sempre igual em cutscene: uma animação pré-simulada é mais barata e previsível",
      "Objetos pequenos que só somem em estilhaços: troque o modelo por partículas",
      "Análise estrutural de engenharia, que exige tensões e deformações calculadas por elementos finitos"
    ],
    "advantages": [
      "O colapso responde ao local e à intensidade do dano",
      "Estruturas intactas custam uma malha e um colisor simples",
      "A lógica de apoio é pequena, testável e separada do solver de física"
    ],
    "limitations": [
      "Conectividade não mede carga: balanços impossíveis continuam de pé",
      "Uma ligação esquecida ou uma âncora errada deixa pedaços flutuando ou derruba tudo",
      "Muitos corpos ativados no mesmo quadro causam picos de CPU no solver e na detecção de colisão",
      "Colisores sobrepostos na ativação empurram os pedaços e o conjunto explode"
    ],
    "applications": [
      "Paredes e coberturas destrutíveis em jogos de tiro",
      "Demolição de prédios e pontes",
      "Efeitos visuais de colapso com simulação em tempo real",
      "Treinamento e visualização de cenários de desastre"
    ],
    "technologies": [
      "Unreal Engine Chaos Destruction",
      "NVIDIA Blast",
      "Geometry Collection"
    ],
    "libraries": [
      {
        "name": "NVIDIA Blast",
        "ecosystem": "C++",
        "url": "https://docs.omniverse.nvidia.com/kit/docs/blast-sdk/latest/index.html"
      }
    ],
    "languages": [
      "C++",
      "JavaScript"
    ],
    "codeExample": "// Pedaços: 0 e 4 são âncoras; 1 e 3 pilares; 2 viga\nconst bonds = [[0, 1], [1, 2], [2, 3], [3, 4]].map(([a, b]) => ({ a, b, health: 100 }));\nconst anchors = [0, 4];\n\nfunction damage(index, amount) {\n  bonds[index].health = Math.max(0, bonds[index].health - amount);\n}\n\nfunction falling(count) {\n  const supported = new Set(anchors);\n  const queue = [...anchors];\n  while (queue.length > 0) {\n    const node = queue.shift();\n    for (const { a, b, health } of bonds) {\n      if (health === 0 || (a !== node && b !== node)) continue;\n      const next = a === node ? b : a;\n      if (!supported.has(next)) {\n        supported.add(next);\n        queue.push(next);\n      }\n    }\n  }\n  return [...Array(count).keys()].filter((n) => !supported.has(n));\n}\n\ndamage(0, 60);\ndamage(0, 60); // o dano acumula e rompe a ligação 0-1\nconsole.assert(falling(5).length === 0, \"o pilar direito ainda sustenta\");\ndamage(3, 100);\nconst loose = falling(5);\nconsole.assert(loose.join() === \"1,2,3\", \"sem âncora, o conjunto cai\");\nconsole.log(\"pedaços soltos:\", loose);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente o apoio estrutural de um objeto destrutível. Entrada: pedaços, ligações com saúde, âncoras e eventos de dano. Saída: ilhas sem caminho até uma âncora. Teste: romper o único apoio deve soltar tudo acima dele.",
    "aiAdvancedPrompt": "Projete um sistema de destruição sobre um motor de corpos rígidos. Entradas: malha pré-fraturada, grafo de ligações com saúde, âncoras e eventos {posição, raio, intensidade} no espaço local do objeto. Aplique dano com atenuação pela distância, acumule entre eventos, ache ilhas por busca a partir das âncoras, troque a malha intacta pelos pedaços sem salto visual e ative um corpo por ilha com velocidade herdada. Parâmetros: saúde por ligação, máximo de corpos ativados por quadro, tempo até dormir. Teste: mesma sequência de eventos gera as mesmas ilhas; nenhum pedaço sem apoio permanece estático.",
    "aiKeywords": [
      "structural collapse",
      "support graph",
      "damage accumulation",
      "bond health",
      "island detection",
      "mesh swap",
      "rigid body activation",
      "anchored chunks"
    ],
    "aiCaveats": [
      "Converta o ponto de impacto para o espaço local do objeto antes de medir distâncias; escala não uniforme distorce o raio.",
      "Na troca de malha, copie posição, rotação, escala e velocidade, ou os pedaços saltam no primeiro quadro.",
      "Trate âncoras como dado explícito: sem nenhuma, a estrutura inteira é uma ilha solta.",
      "Libere geometrias, materiais e corpos físicos dos pedaços removidos para não vazar memória."
    ],
    "tags": [
      "física",
      "simulação",
      "colisão",
      "malhas",
      "performance",
      "arquitetura"
    ],
    "references": [
      {
        "title": "Low Level API (NvBlast)",
        "url": "https://docs.omniverse.nvidia.com/kit/docs/blast-sdk/latest/docs/api/api_ll_users_guide.html",
        "kind": "docs",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Chaos Destruction Overview",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/chaos-destruction-overview?application_version=4.27",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "voronoi-fracture",
    "name": "Voronoi Fracture",
    "ptName": "Fratura de Voronoi",
    "categorySlug": "fisica-simulacoes",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Divide uma malha em células de Voronoi antes do jogo e une os fragmentos por ligações que se rompem quando a carga passa de um limite, gerando destruição física.",
    "technicalExplanation": "Dadas n sementes s_i dentro do volume, a célula i contém os pontos p com |p - s_i| <= |p - s_j| para todo j. Cada célula é a interseção de semiespaços limitados pelos planos bissetores, portanto é convexa. Recortada por uma malha côncava, a peça pode deixar de ser convexa ou se dividir em ilhas. A densidade de sementes define o tamanho dos cacos: concentrá-las no ponto de impacto gera estilhaços pequenos ali e blocos grandes longe. A física usa um grafo: nós são fragmentos, arestas ligam vizinhos que compartilham uma face. Uma regra comum dá a cada ligação um limite proporcional à área de contato, F_max = σ·A. Ao romper arestas, cada componente conexa do grafo passa a ser um corpo rígido separado.",
    "howItWorks": "1. Espalhe sementes dentro da caixa da malha. 2. Para cada semente, corte o volume pelo plano a meio caminho de cada vizinha e feche o corte com faces internas. 3. Gere casco convexo, massa (densidade × volume) e material interno de cada peça. 4. Ligue peças que dividem faces. 5. Em jogo, o objeto inteiro é um só corpo até um impacto. 6. Compare a carga com o limite de cada ligação, remova as que excedem e separe os grupos. Exemplo: numa caixa de 2×1×1 m com sementes em x = 0,5 e x = 1,5, o corte fica em x = 1 e a face comum tem 1 m². Com σ = 5 kPa, a ligação rompe acima de 5000 N.",
    "problemsSolved": [
      "Como fazer uma parede se partir em pedaços quando é atingida?",
      "Como gerar cacos irregulares sem modelar cada um à mão?",
      "Como manter um objeto inteiro até que algo bata forte nele?"
    ],
    "whenToUse": [
      "Pedra, concreto, gelo e outros materiais que quebram em blocos",
      "Objetos destrutíveis conhecidos antes da execução, fraturados no pipeline de assets",
      "Cenas em que só as partes atingidas devem se soltar"
    ],
    "whenNotToUse": [
      "Metal que amassa ou tecido que rasga: exigem deformação",
      "Madeira lascada ou vidro com trincas radiais sem sementes ou padrões específicos",
      "Destruição distante em que um flipbook ou uma troca de modelo basta"
    ],
    "advantages": [
      "Peças convexas em sólidos convexos, baratas para colisão",
      "A soma das células cobre o volume sem frestas nem sobreposição",
      "Controle do tamanho dos cacos pela distribuição das sementes"
    ],
    "limitations": [
      "O padrão é fixo quando pré-calculado: o mesmo objeto quebra sempre nas mesmas faces",
      "Faces internas precisam de UVs, normais e material próprios, e aumentam triângulos e memória",
      "Centenas de corpos soltos elevam o custo de colisão no mesmo quadro",
      "Malhas abertas ou com autointerseção geram cortes com buracos"
    ],
    "applications": [
      "Paredes e pilares destrutíveis em jogos",
      "Demolição e impactos em efeitos visuais",
      "Quebra de rochas e gelo",
      "Objetos de cenário como vasos e caixas"
    ],
    "aiBasicPrompt": "Implemente fratura de Voronoi. Entrada: caixa em metros e N sementes com semente aleatória fixa. Saída: N poliedros convexos fechados. Critério: a soma dos volumes difere do volume da caixa em menos de 0,1%.",
    "aiAdvancedPrompt": "Implemente pré-fratura com ligações quebráveis. Entradas: malha fechada em espaço local, unidades em metros, N sementes, ponto opcional de concentração, densidade em kg/m³ e resistência σ em Pa. Saídas: fragmentos com casco convexo, massa e faces internas em grupo de material separado, além do grafo de ligações com a área de cada face comum. Em execução, converta o impacto para o espaço local, rompa ligações cuja carga passe de σ·A e crie um corpo por componente conexa. Critérios: volume conservado com erro menor que 0,1% e nenhuma separação sem impacto em repouso.",
    "aiCaveats": [
      "O ponto de impacto vem em espaço de mundo e as células estão em espaço local: converta, incluindo a escala",
      "Sementes quase coincidentes criam lascas finas que tremem no solver: imponha distância mínima",
      "Um casco convexo de peça côncava sobrepõe vizinhas e faz o objeto explodir ao ativar a física",
      "Força e impulso têm unidades diferentes (N e N·s): não compare o impulso do motor com um limite em newtons"
    ],
    "technologies": [
      "Blender",
      "Unreal Engine Chaos"
    ],
    "libraries": [
      {
        "name": "Cell Fracture",
        "ecosystem": "Blender",
        "url": "https://docs.blender.org/manual/en/4.1/addons/object/cell_fracture.html"
      },
      {
        "name": "Chaos Destruction",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/destruction-quick-start"
      }
    ],
    "languages": [
      "JavaScript",
      "C++",
      "Python"
    ],
    "codeExample": "// Células de Voronoi 2D num retângulo: corta o polígono pelo bissetor de cada par\nconst box = [[0, 0], [4, 0], [4, 2], [0, 2]];\nconst seeds = [[0.5, 0.5], [2, 1.5], [3.5, 0.8]];\n\nfunction clip(poly, a, b) {\n  // mantém o lado mais próximo de a: dot(p, b - a) <= (|b|² - |a|²) / 2\n  const nx = b[0] - a[0], ny = b[1] - a[1];\n  const c = (b[0] ** 2 + b[1] ** 2 - a[0] ** 2 - a[1] ** 2) / 2;\n  const out = [];\n  poly.forEach((p, i) => {\n    const q = poly[(i + 1) % poly.length];\n    const dp = p[0] * nx + p[1] * ny - c;\n    const dq = q[0] * nx + q[1] * ny - c;\n    if (dp <= 0) out.push(p);\n    if (dp * dq < 0) {\n      const t = dp / (dp - dq);\n      out.push([p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])]);\n    }\n  });\n  return out;\n}\n\nconst area = (p) => Math.abs(p.reduce((s, [x, y], i) => {\n  const [u, v] = p[(i + 1) % p.length];\n  return s + x * v - u * y;\n}, 0)) / 2;\n\nconst cells = seeds.map((a) => seeds.reduce((poly, b) => (a === b ? poly : clip(poly, a, b)), box));\nconst areas = cells.map(area);\nconsole.assert(Math.abs(areas.reduce((s, x) => s + x) - 8) < 1e-9, \"as células devem cobrir o retângulo\");\nconsole.log(areas.map((x) => x.toFixed(3)));",
    "codeLanguage": "javascript",
    "visualDemoKey": "voronoi",
    "aiKeywords": [
      "fracture",
      "pre-fractured mesh",
      "breakable constraints",
      "voronoi cells",
      "connection graph",
      "destruction"
    ],
    "tags": [
      "física",
      "simulação",
      "geometria",
      "malhas",
      "colisão",
      "procedural"
    ],
    "references": [
      {
        "title": "Real Time Dynamic Fracture with Volumetric Approximate Convex Decompositions",
        "url": "https://matthias-research.github.io/pages/publications/fractureSG2013.pdf",
        "kind": "paper",
        "sourceName": "Müller, Chentanez, Kim (SIGGRAPH 2013)",
        "verified": true
      },
      {
        "title": "Destruction Quick Start",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/destruction-quick-start",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Cell Fracture",
        "url": "https://docs.blender.org/manual/en/4.1/addons/object/cell_fracture.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      }
    ]
  },
  {
    "slug": "debris-system",
    "name": "Debris System",
    "ptName": "Sistema de detritos",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Fragmentos secundários (cascalho, lascas, poeira) criados em impactos e fraturas, com quantidade limitada, reuso em pool e desaparecimento controlado.",
    "technicalExplanation": "Debris é o detalhe que acompanha a peça principal quebrada. O custo cresce com o número de fragmentos ativos: cada corpo rígido entra na integração, na detecção de colisão e no solver. Por isso o sistema trabalha com um orçamento fixo N, pré-alocado em um pool. Cada fragmento passa pelos estados livre, voando, dormindo e sumindo. Um corpo dorme quando sua energia cinética dividida pela massa fica abaixo de um limiar por um tempo mínimo, e acorda se algo o perturbar. Poeira e lascas minúsculas costumam ser partículas, sem corpo rígido. A memória é O(N) e constante. Em regime, os vivos valem aproximadamente taxa de criação × vida média: 100 fragmentos/s com vida de 4 s pedem cerca de 400 slots.",
    "howItWorks": "1. O impacto informa ponto, normal e impulso. 2. O impulso define quantos fragmentos pedir, até um teto por evento. 3. Cada pedido pega um slot livre; se não houver, recicla o mais velho, o menor ou um fora da câmera. 4. O fragmento recebe velocidade em um cone em torno da normal e rotação aleatória. 5. Abaixo do limiar de sono, sai da simulação e continua desenhado. 6. Após um repouso, encolhe ou esmaece e devolve o slot. Exemplo: orçamento 200 e três explosões de 80 pedem 240, então 40 reciclam os mais antigos.",
    "problemsSolved": [
      "Como deixar um impacto cheio de pedaços sem derrubar o frame rate?",
      "Como impedir que o entulho se acumule para sempre na cena?",
      "Como fazer os cacos sumirem sem o jogador ver eles piscando?"
    ],
    "whenToUse": [
      "Impactos, tiros, explosões e demolições que precisam de detalhe secundário.",
      "Cenas em que muitos eventos podem ocorrer ao mesmo tempo e o custo precisa de teto.",
      "Plataformas com limite apertado de CPU, como web e mobile."
    ],
    "whenNotToUse": [
      "Quando o fragmento afeta a jogabilidade, como bloquear um caminho: ele não pode sumir nem ser reciclado.",
      "Quando poucos cacos aparecem de longe: um sprite ou flipbook resolve.",
      "Em destruição pré-calculada para cinema, onde a reprodução de cache evita simular ao vivo."
    ],
    "advantages": [
      "Custo máximo previsível, definido pelo tamanho do pool.",
      "Sem alocação nem coleta de lixo durante o impacto.",
      "Fragmentos dormindo quase não custam simulação e mantêm o rastro do evento."
    ],
    "limitations": [
      "Pilhas com microcontatos podem tremer e nunca dormir; é preciso um tempo máximo de vida.",
      "Um fragmento dormindo pode ficar flutuando se o apoio for removido sem acordá-lo.",
      "Lascas pequenas e rápidas atravessam paredes finas com detecção de colisão discreta.",
      "Dormir não reduz draw calls: sem instancing, cada caco visível continua custando na renderização."
    ],
    "applications": [
      "Marcas de tiro que soltam lascas de concreto ou madeira.",
      "Destruição de paredes e objetos em jogos.",
      "Detritos de colisão entre veículos.",
      "Entulho de desabamento em VFX."
    ],
    "aiBasicPrompt": "Implemente um sistema de debris com pool de 200 fragmentos. Entrada: ponto, normal e impulso do impacto. Saída: transforms por fragmento. Recicle o mais velho quando o pool encher. Teste: após 10 impactos seguidos, os vivos nunca passam de 200.",
    "aiAdvancedPrompt": "Implemente debris em JavaScript com pool fixo de N slots e InstancedMesh. Parâmetros: N, máximo por impacto, limiar de sono (energia por massa), tempo abaixo do limiar, repouso, duração do sumiço e vida máxima. Estados: livre, voando, dormindo, sumindo. Só integre os que estão voando. Ao esgotar o pool, recicle primeiro os fora da câmera e depois o mais velho. Saída: matrizes de instância. Verifique que nenhum slot é alocado após a inicialização, que os vivos nunca passam de N e que todos voltam a livre em vida máxima + sumiço.",
    "aiCaveats": [
      "Não crie e destrua malhas, geometrias ou materiais por impacto; isso gera engasgos e vaza buffers de GPU se faltar o descarte.",
      "Limiar de sono depende da unidade da cena: um valor ajustado em metros falha em centímetros.",
      "Ao reciclar um slot, zere velocidade, rotação, idade e opacidade, ou o fragmento novo herda o estado antigo.",
      "Opacidade por instância não vem pronta em InstancedMesh; encolher a escala é mais simples que esmaecer."
    ],
    "technologies": [
      "Chaos Destruction",
      "PhysX",
      "InstancedMesh"
    ],
    "libraries": [
      {
        "name": "PhysX",
        "ecosystem": "C++",
        "url": "https://github.com/NVIDIA-Omniverse/PhysX"
      }
    ],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "const DT = 0.1, SLEEP_AFTER = 0.5, REST = 2, FADE = 1;\nconst pool = Array.from({ length: 4 }, () => ({ alive: false }));\nlet nextId = 0;\nfunction spawn(speed) {\n  let slot = pool.find(p => !p.alive);\n  // Pool cheio: recicla o fragmento mais velho\n  if (!slot) slot = pool.reduce((a, b) => (a.id < b.id ? a : b));\n  Object.assign(slot, { id: nextId++, alive: true, speed, age: 0, still: 0, asleep: 0, sleeping: false });\n}\nfunction step() {\n  for (const p of pool) {\n    if (!p.alive) continue;\n    p.age += DT;\n    if (!p.sleeping) {\n      p.speed = Math.max(0, p.speed - 5 * DT);\n      p.still = p.speed < 0.05 ? p.still + DT : 0;\n      if (p.still >= SLEEP_AFTER - 1e-9) p.sleeping = true; // dorme\n    } else {\n      p.asleep += DT;\n      if (p.asleep >= REST + FADE - 1e-9) p.alive = false;\n    }\n  }\n}\nconst alpha = p => Math.min(1, Math.max(0, (REST + FADE - p.asleep) / FADE));\nfor (let i = 0; i < 6; i++) spawn(3);\n// Os ids 0 e 1 devem ter sido reciclados\nconsole.assert(pool.map(p => p.id).sort().join() === \"2,3,4,5\", \"não reciclou o mais velho\");\nfor (let i = 0; i < 36; i++) step();\nconsole.assert(pool.every(p => p.alive && alpha(p) < 1), \"deveria estar sumindo\");\nfor (let i = 0; i < 10; i++) step();\nconsole.assert(pool.every(p => !p.alive), \"slots deveriam estar livres\");\nconsole.log(\"vivos:\", pool.filter(p => p.alive).length);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "debris",
      "rubble",
      "secondary fragments",
      "object pooling",
      "rigid body sleeping",
      "fragment lifetime",
      "debris budget"
    ],
    "tags": [
      "partículas",
      "física",
      "simulação",
      "performance",
      "colisão",
      "memória"
    ],
    "references": [
      {
        "title": "Rigid Body Dynamics",
        "url": "https://nvidia-omniverse.github.io/PhysX/physx/5.4.1/docs/RigidBodyDynamics.html",
        "kind": "docs",
        "sourceName": "NVIDIA PhysX",
        "verified": true
      },
      {
        "title": "Chaos Destruction Optimization",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/chaos-destruction-optimization?application_version=5.6",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  }
];
