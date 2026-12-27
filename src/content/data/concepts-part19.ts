import type { SeedConcept } from "./types";

export const CONCEPTS_PART_19: SeedConcept[] = [
  {
    "slug": "global-illumination",
    "name": "Global Illumination",
    "ptName": "Iluminação Global",
    "acronym": "GI",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Calcula a luz que chega direto das fontes e a que rebate entre superfícies. A base teórica é a equação de renderização de Kajiya.",
    "technicalExplanation": "A equação de renderização define a radiância que sai de um ponto x na direção wo: Lo = Le + ∫ fr · Li · cos θ dwi, integrada no hemisfério. Le é a emissão, fr é a BRDF e Li é a radiância que chega. No vácuo, Li vem da Lo do primeiro ponto visível na direção wi, então a equação é recursiva. A série começa na emissão, o segundo termo é a luz direta e cada rebote seguinte soma outro. Com albedo menor que 1 a série converge. Em geral não há solução fechada: path tracing estima a integral por Monte Carlo, com erro que cai com 1/√N amostras. Técnicas de tempo real aproximam o resultado com cache, probes ou dados pré-calculados.",
    "howItWorks": "1. Ache o ponto visível pelo pixel. 2. Some a emissão dele. 3. Amostre as fontes de luz e teste a visibilidade para obter a luz direta. 4. Sorteie uma direção pela BRDF, trace um raio e repita os passos 3 e 4 no novo ponto, multiplicando o peso do caminho; não some de novo a emissão já amostrada no passo 3. 5. Encerre por roleta russa e faça a média de muitos caminhos. Numa sala fechada onde toda superfície emite 1 e tem albedo 0,5, a soma é 1, 1,5, 1,75, 1,875 após 0 a 3 rebotes e tende a 1/(1 - 0,5) = 2.",
    "problemsSolved": [
      "Por que a parte da sala sem luz direta fica preta no meu render?",
      "Como fazer uma parede vermelha tingir o piso branco ao lado?",
      "Como um ambiente fica iluminado só pela luz que entra por uma janela?"
    ],
    "whenToUse": [
      "Cenas internas em que boa parte da luz visível é indireta",
      "Renders de arquitetura, produto e cinema que precisam combinar com fotografia",
      "Previsão de iluminação em que o valor físico importa"
    ],
    "whenNotToUse": [
      "Visual estilizado sem luz rebatida, como unlit ou toon plano",
      "Orçamento de quadro apertado em que um ambiente constante ou um IBL já atende",
      "Objeto isolado sob céu aberto, sem superfícies vizinhas que rebatam luz"
    ],
    "advantages": [
      "Penumbra, color bleeding e reflexos entre objetos saem do mesmo modelo",
      "Menos luzes de preenchimento colocadas à mão",
      "O resultado responde de forma coerente à troca de materiais e fontes"
    ],
    "limitations": [
      "Path tracing gera ruído; reduzir o erro à metade pede 4 vezes mais amostras",
      "Probes e lightmaps de baixa resolução vazam luz através de paredes finas",
      "Soluções pré-calculadas ficam erradas quando geometria ou luzes mudam",
      "Métodos em screen space perdem a luz de superfícies fora da tela"
    ],
    "applications": [
      "Visualização de arquitetura",
      "Cinema de animação e efeitos visuais",
      "Jogos com lightmaps ou GI em tempo real",
      "Render de produto",
      "Análise de luz natural em projetos"
    ],
    "technologies": [
      "Path tracing",
      "Radiosidade",
      "Photon mapping",
      "Lightmaps",
      "Light probes"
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
      "HLSL"
    ],
    "codeExample": "// Fornalha fechada: toda superfície emite Le e reflete a fração albedo.\n// L = Le + albedo * L, com solução exata Le / (1 - albedo).\nfunction radiance(le, albedo, bounces) {\n  let L = le; // só luz emitida\n  for (let i = 0; i < bounces; i++) {\n    L = le + albedo * L; // soma mais um rebote\n  }\n  return L;\n}\n\nconst le = 1;\nconst albedo = 0.5;\nconst exact = le / (1 - albedo);\n\nconsole.assert(radiance(le, albedo, 0) === 1, \"sem rebote\");\nconsole.assert(radiance(le, albedo, 1) === 1.5, \"um rebote\");\nconsole.assert(radiance(le, albedo, 3) === 1.875, \"três rebotes\");\nconsole.assert(Math.abs(radiance(le, albedo, 30) - exact) < 1e-6, \"converge\");\n\nconsole.log(radiance(le, albedo, 3), exact);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione iluminação global à minha cena. Entrada: geometria, materiais e luzes. Saída: imagem com luz direta e indireta. Exponha o número de rebotes indiretos e confirme que uma área sem luz direta deixa de ficar preta quando ele passa de 0.",
    "aiAdvancedPrompt": "Implemente um path tracer de referência para a minha cena. Entradas: malhas, BRDF Lambertiana, luzes de área, câmera. Saída: radiância linear em HDR, com tone mapping só na exibição. Use amostragem direta das luzes, amostragem da BRDF ponderada por cosseno, roleta russa e acumulação progressiva. Parâmetros: amostras por pixel e rebotes máximos. Critérios: no teste da fornalha com emissão 1 e albedo 0,5 a radiância converge para 2; quadruplicar as amostras reduz o erro RMS em cerca de metade.",
    "aiKeywords": [
      "GI",
      "rendering equation",
      "indirect lighting",
      "light transport",
      "path tracing",
      "BRDF",
      "Monte Carlo"
    ],
    "aiCaveats": [
      "Fazer as contas em sRGB em vez de espaço linear distorce a luz rebatida",
      "Somar luz ambiente constante à GI conta a mesma luz duas vezes; multiplicar por AO conta a mesma oclusão duas vezes",
      "Esquecer de dividir pela pdf ou pela probabilidade da roleta russa enviesa o brilho",
      "Raio secundário sem deslocamento de origem atinge a própria superfície e causa acne"
    ],
    "tags": [
      "iluminação",
      "renderização",
      "luz",
      "ray-tracing",
      "pbr"
    ],
    "references": [
      {
        "title": "The Rendering Equation",
        "url": "https://www.cs.princeton.edu/courses/archive/fall14/cos526/papers/kajiya86.pdf",
        "kind": "paper",
        "sourceName": "James T. Kajiya, SIGGRAPH 1986",
        "verified": true
      },
      {
        "title": "13.2 Path Tracing",
        "url": "https://pbr-book.org/4ed/Light_Transport_I_Surface_Reflection/Path_Tracing",
        "kind": "docs",
        "sourceName": "Physically Based Rendering, 4ª edição",
        "verified": true
      }
    ]
  },
  {
    "slug": "real-time-gi",
    "name": "Real-Time Global Illumination",
    "ptName": "Iluminação global em tempo real",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Calcula a luz indireta durante a execução, para que luzes, objetos e portas móveis mudem o rebote. Cabe no quadro ao reutilizar dados no espaço e no tempo.",
    "technicalExplanation": "A luz indireta em um ponto é a integral, no hemisfério, da radiância vinda de outras superfícies vezes a BRDF e cos θ. Resolvê-la por pixel a cada quadro é caro, então cada família faz uma aproximação. SSGI traça na tela e perde o que está fora dela. Voxel GI traça cones numa cena voxelizada e pode vazar luz. Sondas (DDGI) guardam irradiância em uma grade, com custo ligado a sondas × raios. Caches de superfície (Lumen, surfels) guardam a luz na geometria. ReSTIR GI reaproveita amostras entre pixels e quadros. O orçamento é o limite: o Lumen mira 4 ms a 60 fps e 8 ms a 30 fps em console, a 1080p interno, para GI e reflexos.",
    "howItWorks": "1. Fixe o orçamento: a 60 fps o quadro tem 16,7 ms, e 4 ms para GI são 24%. 2. Escolha a representação da cena: buffers de tela, voxels, campos de distância ou BVH. 3. Lance poucos raios ou cones e guarde o resultado em sondas, cache ou reservatórios. 4. Acumule no tempo: novo = h·antigo + (1-h)·amostra. Com h = 0,97, são 76 quadros para chegar a 90% de uma mudança, cerca de 1,3 s a 60 fps. 5. Filtre e some ao direto. Exemplo: 32×8×32 sondas com 128 raios dão 1.048.576 raios por quadro, cerca de metade de 1 raio por pixel em 1080p.",
    "problemsSolved": [
      "Como fazer a luz rebater quando o sol se move ou uma porta se abre?",
      "Como iluminar um mundo gerado ou destruído em tempo de execução, sem assar lightmaps?"
    ],
    "whenToUse": [
      "Há ciclo de dia e noite, luzes móveis ou geometria que muda",
      "O conteúdo é procedural ou editável pelo jogador",
      "O tempo de bake atrapalha a iteração de iluminação"
    ],
    "whenNotToUse": [
      "A cena e as luzes são estáticas e lightmaps resolvem com custo menor",
      "O alvo é mobile ou WebGL com poucos milissegundos livres",
      "A imagem é offline e permite path tracing completo"
    ],
    "advantages": [
      "A luz indireta responde a mudanças na cena",
      "Dispensa bake e UVs de lightmap",
      "Objetos estáticos e dinâmicos podem receber o mesmo rebote"
    ],
    "limitations": [
      "O acúmulo temporal atrasa a resposta e deixa rastros quando a luz muda de repente",
      "Métodos de espaço de tela perdem luz de objetos fora da câmera ou ocultos",
      "Sondas e voxels grossos vazam luz por paredes finas",
      "Caches, sondas e BVH consomem memória de GPU e tempo de atualização"
    ],
    "applications": [
      "Jogos com ciclo de dia e noite",
      "Cenários destrutíveis ou construídos pelo jogador",
      "Visualização arquitetônica interativa",
      "Pré-visualização em produção virtual"
    ],
    "aiBasicPrompt": "Compare SSGI, voxel GI, sondas DDGI, cache de superfície e ReSTIR GI para minha cena. Entradas: GPU alvo, resolução, fps, tamanho do mundo e o que se move. Saída: uma recomendação com orçamento em ms e um teste que a confirme.",
    "aiAdvancedPrompt": "Implemente GI difusa dinâmica com uma grade de sondas em cache. Entradas: posições das sondas, raios por sonda, histerese h, orçamento em ms e função de traçado. Saídas: irradiância por sonda e amostragem com pesos trilineares, de normal e de visibilidade. Atualize só a fração de sondas que cabe no orçamento. Verifique: parede fina não vaza luz; após apagar a luz, o indireto cai a menos de 10% em N quadros calculados a partir de h e da fração de sondas atualizada por quadro; o tempo de GPU medido fica dentro do orçamento.",
    "aiCaveats": [
      "Meça o tempo de GPU por passe; raios por quadro não predizem milissegundos",
      "Multiplique a irradiância por albedo/π em espaço linear e não conte o direto duas vezes",
      "A histerese por quadro muda o atraso conforme o fps; ajuste h pelo delta de tempo",
      "Libere render targets e buffers ao redimensionar ou trocar de cena"
    ],
    "technologies": [
      "GPU",
      "Compute shaders",
      "Ray tracing por hardware",
      "Unreal Engine"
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
    "codeExample": "const fps = 60;\nconst frameMs = 1000 / fps;\nconst giMs = 4; // GI + reflexos, alvo do Lumen em console a 60 fps\nconst share = giMs / frameMs;\n\n// Grade de sondas no estilo DDGI: o custo de traçado independe da resolução\nconst probes = 32 * 8 * 32;\nconst raysPerProbe = 128;\nconst probeRays = probes * raysPerProbe;\nconst pixelRays = 1920 * 1080; // 1 raio por pixel\n\n// Histerese temporal: novo = h * antigo + (1 - h) * amostra\nconst h = 0.97;\nlet value = 0;\nlet frames = 0;\nwhile (value < 0.9) {\n  value = h * value + (1 - h) * 1;\n  frames++;\n}\n\nconsole.assert(probeRays === 1048576, \"raios das sondas\");\nconsole.assert(frames === 76, \"quadros até 90%\");\nconsole.log((share * 100).toFixed(0) + \"% do quadro\", probeRays, pixelRays);\nconsole.log(frames, \"quadros =\", (frames / fps).toFixed(2), \"s de atraso\");",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "dynamic GI",
      "real-time global illumination",
      "indirect lighting",
      "irradiance probes",
      "DDGI",
      "Lumen",
      "ReSTIR GI",
      "frame budget"
    ],
    "tags": [
      "iluminação",
      "renderização",
      "luz",
      "performance",
      "gpu",
      "ray-tracing"
    ],
    "references": [
      {
        "title": "Lumen Performance Guide for Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-performance-guide-for-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Dynamic Diffuse Global Illumination with Ray-Traced Irradiance Fields",
        "url": "https://research.nvidia.com/publication/2019-05_dynamic-diffuse-global-illumination-ray-traced-irradiance-fields",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      }
    ]
  },
  {
    "slug": "baked-gi",
    "name": "Baked Global Illumination",
    "ptName": "Iluminação global pré-calculada",
    "acronym": "GI",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Calcula a luz indireta antes da execução, em um bake offline, e grava o resultado em lightmaps que o shader só precisa amostrar.",
    "technicalExplanation": "Para cada texel de um lightmap, o baker estima a irradiância E que chega ao ponto da superfície, integrando a radiância do hemisfério com o peso do cosseno. Com N raios sorteados proporcionalmente ao cosseno, E ≈ π × média das radiâncias. Em superfície difusa, a luz que sai é albedo × E / π. O resultado independe da câmera, por isso pode ser reutilizado em todo frame. O invariante é cena estática: se a geometria, os materiais ou as luzes mudam, o dado fica errado. O custo do bake cresce com texels × amostras × rebotes, e o ruído cai com 1/√N: quatro vezes mais amostras reduzem o ruído pela metade. Em execução, o custo é uma leitura de textura, mas a memória cresce com a área coberta e a densidade de texels.",
    "howItWorks": "1) Gere um segundo conjunto de UVs sem sobreposição, com margem entre as ilhas. 2) Para cada texel, encontre posição e normal na superfície. 3) Lance raios no hemisfério e siga os rebotes, somando a luz que chega. Exemplo: de 64 raios, 16 atingem uma parede de radiância 2 e os demais não recebem luz. A média é 0,5, E = π × 0,5 ≈ 1,57 e um piso com albedo 0,8 devolve 0,8 × 0,5 = 0,4. 4) Filtre o ruído e dilate as bordas das ilhas. 5) Grave em HDR. 6) No shader, amostre o lightmap pelo segundo UV e combine com o albedo.",
    "problemsSolved": [
      "Como ter luz rebatida e suave em um cenário sem pagar por isso a cada frame?",
      "Como fazer um interior parecer iluminado de verdade em um celular ou no navegador?"
    ],
    "whenToUse": [
      "Cenários com geometria e iluminação fixas, como arquitetura e níveis de jogo.",
      "Plataformas com pouco orçamento de GPU, como mobile, WebGL e VR.",
      "Quando a qualidade de vários rebotes importa mais que a mudança de luz."
    ],
    "whenNotToUse": [
      "Ciclo de dia e noite contínuo ou luzes que o jogador move.",
      "Mundos gerados ou destruídos em tempo de execução.",
      "Projetos em que esperar um novo bake a cada ajuste trava a iteração."
    ],
    "advantages": [
      "Custo em execução baixo e previsível.",
      "Permite muitos raios e rebotes, pois o cálculo é offline.",
      "Não tem ruído nem atraso temporal entre frames."
    ],
    "limitations": [
      "Objetos móveis não usam o lightmap e precisam de light probes ou volumes.",
      "Texels grandes ou margem curta causam vazamento de luz, emendas e manchas.",
      "O lightmap ocupa memória: 1024 × 1024 em RGB half float são 6 MiB sem compressão e sem mips.",
      "Lightmap de irradiância guarda só a parte difusa e, sem dados direcionais, ignora o normal map."
    ],
    "applications": [
      "Interiores em visualização de arquitetura.",
      "Níveis estáticos de jogos mobile e VR.",
      "Tours virtuais e configuradores de produto na web."
    ],
    "technologies": [
      "Unity",
      "Unreal Engine",
      "GPU ray tracing"
    ],
    "libraries": [
      {
        "name": "Unreal Lightmass",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/cpu-lightmass-global-illumination-in-unreal-engine"
      },
      {
        "name": "Unity Progressive Lightmapper",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/2019.2/Documentation/Manual/CPUProgressiveLightmapper.html"
      }
    ],
    "languages": [
      "C++",
      "C#",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Bake de um texel do chão ao lado de uma parede iluminada (altura h, muito longa).\n// Raios com distribuição cosseno: irradiância E = PI * média das radiâncias.\nfunction bakeTexel(d, h, wallRadiance, n = 256) {\n  let sum = 0;\n  for (let i = 0; i < n; i++) {\n    for (let j = 0; j < n; j++) {\n      const u = (i + 0.5) / n;\n      const phi = 2 * Math.PI * (j + 0.5) / n;\n      const dx = Math.sqrt(u) * Math.cos(phi);\n      const dy = Math.sqrt(1 - u);\n      // parede no plano x = 0, texel em x = d\n      if (dx < 0 && (d / -dx) * dy <= h) sum += wallRadiance;\n    }\n  }\n  return Math.PI * sum / (n * n);\n}\n\nconst lightmap = [0.25, 0.5, 1, 2].map((d) => bakeTexel(d, 1, 2));\n\n// solução analítica para d = 1, h = 1\nconst exact = Math.PI * 2 * 0.5 * (1 - 1 / Math.sqrt(2));\nconsole.assert(Math.abs(lightmap[2] - exact) < 0.01, \"bake diverge da solução exata\");\nconsole.assert(lightmap[0] > lightmap[3], \"perto da parede recebe mais luz\");\nconsole.log(lightmap.map((e) => e.toFixed(3)), exact.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Prepare o bake de iluminação global desta cena estática: separe o que se move, gere UVs de lightmap sem sobreposição e entregue o shader que amostra o lightmap. Verifique que nenhuma ilha UV se sobrepõe.",
    "aiAdvancedPrompt": "Implemente um baker de lightmap difuso. Entradas: malhas estáticas com UV2 sem sobreposição, luzes, albedos, resolução, amostras por texel e número de rebotes. Saída: textura HDR linear de irradiância e o shader que a aplica como albedo × E / π. Use amostragem cosseno no hemisfério, afaste a origem do raio pela normal para evitar auto-interseção, dilate as bordas das ilhas e descarte texels dentro de geometria. Critério: em uma cena de teste com solução analítica, erro menor que 2%, e repetir o bake com 4 vezes mais amostras deve reduzir o ruído perto da metade.",
    "aiKeywords": [
      "light baking",
      "precomputed GI",
      "lightmap",
      "lightmapper",
      "irradiance",
      "UV2",
      "indirect lighting"
    ],
    "aiCaveats": [
      "Confira a convenção de unidades: o lightmap pode guardar E ou E / π, e dividir duas vezes por π escurece a cena.",
      "Grave e filtre em espaço linear; salvar em sRGB de 8 bits gera faixas e corta valores acima de 1.",
      "Não some em tempo real a luz direta que já está no bake, ou ela conta duas vezes.",
      "Verifique o índice do atributo de UV do lightmap no motor usado; ele muda entre versões e ferramentas."
    ],
    "tags": [
      "iluminação",
      "renderização",
      "luz",
      "texturas",
      "performance",
      "ray-tracing"
    ],
    "references": [
      {
        "title": "Understanding Lightmapping in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/understanding-lightmapping-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Progressive CPU Lightmapper",
        "url": "https://docs.unity3d.com/2019.2/Documentation/Manual/CPUProgressiveLightmapper.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "lightmaps",
    "name": "Lightmaps",
    "ptName": "Mapas de luz",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Texturas que guardam a iluminação pré-calculada de uma cena estática. Em tempo real, o shader só lê o texel e combina com a cor do material.",
    "technicalExplanation": "Um lightmap é uma função da superfície: cada texel guarda a luz difusa que chega (irradiância) a um ponto da geometria. Um conjunto de UVs próprio, sem sobreposição, liga cada ponto a um texel. No runtime, para uma superfície lambertiana, radiância = albedo / π × E. O custo de calcular E, com sombras e rebatidas, fica no bake. O preço passa a ser memória: texels = área × densidade². Uma parede de 4 m × 3 m a 16 texels/m ocupa 64 × 48 = 3072 texels, e dobrar a densidade multiplica o total por 4. O resultado vale apenas para a geometria e as luzes usadas no bake. Como o valor não depende da direção de visão, reflexo especular precisa de outra fonte, como reflection probes. O modo direcional grava uma segunda textura com a direção dominante da luz, para que normal maps respondam ao bake.",
    "howItWorks": "1. Gerar as UVs de lightmap (muitas vezes no canal UV2): cortar a malha em ilhas, sem sobreposição e com margem entre elas. 2. Empacotar as ilhas de vários objetos em atlas. 3. Para cada texel, achar a posição e a normal no mundo. 4. Somar a luz direta, com teste de sombra, e a indireta, em geral com path tracing. Exemplo: luz pontual de 100 cd a 2 m acima do piso, sem sombra, dá E = 100 / 2² = 25 lux no texel logo abaixo. 5. Filtrar o ruído e dilatar as bordas das ilhas para evitar costuras. 6. No shader, ler o lightmap com filtragem bilinear e multiplicar por albedo / π. Com albedo 0,5, a radiância é 0,5 / π × 25 ≈ 3,98 cd/m².",
    "problemsSolved": [
      "Como ter luz rebatida e sombras suaves em um celular ou headset sem calcular isso a cada quadro?",
      "Como deixar um cenário fixo com iluminação de render offline rodando em tempo real?"
    ],
    "whenToUse": [
      "Cenários com geometria e luzes fixas, como arquitetura e níveis de jogo",
      "Hardware com pouco orçamento de GPU por quadro",
      "Quando a qualidade das rebatidas importa mais que mudar a luz em tempo real"
    ],
    "whenNotToUse": [
      "Ciclo de dia e noite contínuo ou luzes que se movem",
      "Geometria destrutível ou gerada em tempo de execução",
      "Objetos dinâmicos, que pedem light probes ou outra solução"
    ],
    "advantages": [
      "Custo de runtime baixo e quase independente do número de luzes usadas no bake",
      "Aceita métodos caros de iluminação global no cálculo offline",
      "Sombras suaves e color bleeding estáveis, sem ruído temporal"
    ],
    "limitations": [
      "Mover uma parede ou luz deixa sombras antigas até refazer o bake",
      "Ilhas com margem menor que o alcance do filtro e dos mips vazam luz entre si",
      "Densidade baixa borra ou serrilha sombras de contato",
      "Cena grande consome muita memória de textura e tempo de bake"
    ],
    "applications": [
      "Níveis estáticos em jogos mobile e VR",
      "Visualização arquitetônica na web",
      "Interiores com muita luz indireta",
      "Passeios virtuais e museus em 3D"
    ],
    "technologies": [
      "Unity",
      "Unreal Engine Lightmass",
      "Path tracing"
    ],
    "libraries": [],
    "languages": [
      "C#",
      "C++",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "// Bake: irradiância direta em um piso de 4 m x 4 m, luz pontual sem sombras\nconst size = 4, res = 8;\nconst light = { x: 2, y: 2, z: 2, intensity: 100 }; // candela\n\nfunction irradiance(x, z) {\n  const dx = light.x - x, dy = light.y, dz = light.z - z;\n  const d2 = dx * dx + dy * dy + dz * dz;\n  const cos = dy / Math.sqrt(d2); // normal do piso: (0, 1, 0)\n  return light.intensity * cos / d2;\n}\n\nconst map = [];\nfor (let j = 0; j < res; j++)\n  for (let i = 0; i < res; i++)\n    map.push(irradiance((i + 0.5) * size / res, (j + 0.5) * size / res));\n\n// Runtime: leitura bilinear e difuso lambertiano\nfunction sample(u, v) {\n  const x = Math.min(Math.max(u * res - 0.5, 0), res - 1);\n  const y = Math.min(Math.max(v * res - 0.5, 0), res - 1);\n  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;\n  const at = (i, j) => map[Math.min(j, res - 1) * res + Math.min(i, res - 1)];\n  const lerp = (a, b, t) => a + (b - a) * t;\n  return lerp(lerp(at(x0, y0), at(x0 + 1, y0), fx),\n              lerp(at(x0, y0 + 1), at(x0 + 1, y0 + 1), fx), fy);\n}\n\nconst albedo = 0.5;\nconst radiance = albedo / Math.PI * sample(0.5, 0.5);\nconsole.assert(Math.abs(irradiance(2, 2) - 25) < 1e-9, \"E = I / h^2\");\nconst cos45 = Math.SQRT1_2; // ponto (0, 2): 2 m ao lado, 2 m abaixo da luz\nconsole.assert(Math.abs(irradiance(0, 2) - 25 * cos45 ** 3) < 1e-9, \"E = I cos^3 / h^2\");\nconsole.assert(Math.abs(sample(0.3, 0.6) / irradiance(1.2, 2.4) - 1) < 0.05, \"bilinear perto do valor exato\");\nconsole.log(map.length, sample(0.5, 0.5).toFixed(2), radiance.toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione lightmaps à minha cena estática. Entrada: malhas com UV0 e a textura de lightmap já calculada. Gere ou confira um segundo conjunto de UVs sem sobreposição, aplique o lightmap só no termo difuso e mostre um modo de depuração que exiba apenas o lightmap. Critério: nenhuma costura visível nas bordas das ilhas.",
    "aiAdvancedPrompt": "Implemente um baker de lightmaps. Entradas: malhas estáticas, luzes, albedo, densidade em texels por metro, amostras por texel e número de rebatidas. Saídas: atlas HDR linear e UVs de lightmap (UV2) sem sobreposição. Rasterize posição e normal por texel, some luz direta com raio de sombra e indireta por path tracing, aplique denoise e dilatação nas bordas. Ofereça um modo directional lightmap com direção dominante. Critérios: um texel sob uma luz pontual sem rebatidas deve bater com I × cos θ / d² com erro menor que 1%, e o runtime não pode somar de novo a luz direta das luzes já gravadas.",
    "aiKeywords": [
      "lightmap UV",
      "UV2",
      "directional lightmap",
      "baking",
      "texel density",
      "lightmapper",
      "irradiância"
    ],
    "aiCaveats": [
      "Lightmap guarda valores lineares e muitas vezes HDR: tratar a textura como sRGB ou cortar em 1,0 muda o brilho",
      "Reusar UV0 com ilhas sobrepostas ou repetidas faz pontos diferentes dividirem a mesma luz",
      "Somar em tempo real uma luz já gravada no mapa conta a luz duas vezes",
      "O fator π muda entre motores: confira se o texel guarda irradiância ou irradiância / π"
    ],
    "tags": [
      "iluminação",
      "renderização",
      "texturas",
      "performance",
      "pipeline"
    ],
    "references": [
      {
        "title": "Store light direction with Directional Mode (Unity Manual)",
        "url": "https://docs.unity3d.com/Manual/LightmappingDirectional.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Lightmap UVs and packing (Unity Manual)",
        "url": "https://docs.unity3d.com/6000.6/Documentation/Manual/LightingGiUvs.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Understanding Lightmapping in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/understanding-lightmapping-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "lumen-hybrid-gi",
    "name": "Lumen Hybrid GI",
    "ptName": "Iluminação global híbrida Lumen",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnologia",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Sistema de iluminação global e reflexos dinâmicos da Unreal Engine 5 que combina traçado na tela, distance fields ou ray tracing por hardware e um cache de superfície.",
    "technicalExplanation": "Lumen separa duas perguntas: onde o raio bate e que luz sai daquele ponto. Para a primeira, tenta primeiro a tela (screen trace) e, se falhar, continua na cena: software ray tracing contra distance fields ou hardware ray tracing contra triângulos. Para a segunda, lê o surface cache, um atlas com material e luz das superfícies próximas, capturado por cards (projeções alinhadas aos eixos de cada malha). O cache é atualizado aos poucos, ao longo de vários quadros, e lê a si mesmo: cada atualização propaga mais um rebote difuso. Num ambiente fechado e uniforme, com luz emitida E e albedo a, o valor tende a E / (1 - a). O final gather resolve o primeiro rebote com poucos raios, a partir de sondas posicionadas sobre os pixels, e filtra o resultado.",
    "howItWorks": "1) Na importação, cada malha recebe um distance field e cards (12 por padrão). 2) Em execução, os cards próximos da câmera guardam material e luz no surface cache. 3) Sondas sobre os pixels lançam raios. 4) Cada raio testa a tela; se não achar acerto, segue por distance fields (o campo global por padrão; o modo Detail Tracing usa o de cada malha nos primeiros 2 m) ou por hardware. 5) No acerto, lê o cache; sem acerto, usa a luz do céu. Exemplo de sphere tracing: raio a 1 m do chão rumo a uma parede a 4 m avança 1 m por passo e chega em 4 passos.",
    "problemsSolved": [
      "Como ter luz indireta que muda quando movo o sol ou abro uma porta, sem assar lightmaps?",
      "Como fazer reflexos mostrarem objetos que estão fora da tela na Unreal?",
      "Como iluminar um interior com vários rebotes em tempo real?"
    ],
    "whenToUse": [
      "Cenas na Unreal Engine 5 com luz, geometria ou hora do dia que mudam em execução",
      "Projetos para PC e consoles da geração atual que querem dispensar o bake de lightmaps",
      "Interiores e mundos abertos que precisam de GI e reflexos no mesmo sistema"
    ],
    "whenNotToUse": [
      "VR, renderizador mobile, forward shading ou consoles da geração anterior, que o Lumen não suporta",
      "Cena estática com orçamento de GPU apertado, onde lightmaps assados custam menos por quadro",
      "Espelhos de alta qualidade sem GPU com ray tracing por hardware"
    ],
    "advantages": [
      "Luz, emissivos e geometria alterados em execução afetam o resultado sem bake",
      "O surface cache reaproveita material e luz entre raios e quadros",
      "O caminho por software roda sem GPU com ray tracing dedicado"
    ],
    "limitations": [
      "Paredes com menos de 10 cm podem vazar luz; malhas grandes únicas, como um prédio inteiro, geram artefatos",
      "Áreas sem cobertura de cards aparecem em rosa no modo de visualização, não rebatem luz e ficam pretas em reflexos",
      "O software ray tracing ignora World Position Offset e malhas com skinning, e a cena Lumen cobre 200 m da câmera por padrão",
      "A atualização é amortizada entre quadros, então mudanças bruscas de luz demoram a aparecer na GI"
    ],
    "applications": [
      "Jogos com ciclo de dia e noite",
      "Visualização arquitetônica interativa",
      "Cenários destrutíveis ou montados pelo jogador",
      "Produção virtual e cinemáticas na Unreal Engine"
    ],
    "technologies": [
      "Unreal Engine 5",
      "HLSL",
      "Signed distance fields",
      "Hardware ray tracing"
    ],
    "libraries": [
      {
        "name": "Unreal Engine (Lumen)",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-technical-details-in-unreal-engine"
      }
    ],
    "languages": [
      "C++",
      "HLSL"
    ],
    "codeExample": "// Ray parallel to the floor (y = 1) toward a wall at x = 4\nconst sdf = (x, y) => Math.min(y, 4 - x);\n\nfunction sphereTrace(x, y, maxDist) {\n  let t = 0, steps = 0;\n  while (t < maxDist) {\n    const d = sdf(x + t, y);\n    if (d < 0.001) return { t, steps };\n    t += d;\n    steps++;\n  }\n  return null; // miss: the sky would be sampled\n}\n\n// Screen trace first, distance field as fallback\nconst trace = (screenHit) => screenHit ?? sphereTrace(0, 1, 100);\n\nconst hit = trace(null);\nconsole.assert(hit.t === 4 && hit.steps === 4, \"hit at 4 m in 4 steps\");\n\n// Surface cache feedback: each update adds one bounce\nconst emitted = 1, albedo = 0.5;\nlet cache = 0;\nfor (let i = 0; i < 20; i++) cache = emitted + albedo * cache;\nconsole.assert(Math.abs(cache - emitted / (1 - albedo)) < 1e-5);\n\nconsole.log(hit, cache.toFixed(4));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Configure o Lumen neste projeto UE5 para GI e reflexos dinâmicos. Entrada: mapa e plataforma alvo. Saída: lista de ajustes de projeto e post process. Critério: ao apagar a luz principal em execução, a luz indireta escurece sem novo bake.",
    "aiAdvancedPrompt": "Diagnostique artefatos de Lumen neste mapa UE5. Entradas: mapa, plataforma, FPS alvo e capturas do problema. Verifique Generate Mesh Distance Fields, a visualização Surface Cache (áreas rosa), r.Lumen.Visualize.CardPlacement 1, paredes com menos de 10 cm e malhas grandes a dividir em peças modulares. Ajuste Max Lumen Mesh Cards e Distance Field Resolution Scale só nas malhas afetadas. Compare software e hardware ray tracing. Saída: tabela com causa, ajuste e custo em ms de GPU antes e depois. Critério: sem áreas rosa nas superfícies visíveis e tempo de quadro dentro do alvo.",
    "aiKeywords": [
      "Lumen",
      "surface cache",
      "software ray tracing",
      "hardware ray tracing",
      "mesh distance fields",
      "final gather",
      "screen traces",
      "Unreal Engine 5"
    ],
    "aiCaveats": [
      "Distâncias de cena são em unidades da Unreal (1 uu = 1 cm); não passe metros em parâmetros que esperam centímetros",
      "Screen traces dependem do que está visível, então um resultado pode mudar quando a câmera gira",
      "Valores padrão e opções mudam entre versões da engine; confira a documentação da versão do projeto",
      "Distance fields usam o material base da malha; overrides com outro blend mode causam divergência"
    ],
    "tags": [
      "iluminação",
      "renderização",
      "ray-tracing",
      "reflexos",
      "gpu",
      "performance"
    ],
    "references": [
      {
        "title": "Lumen Technical Details in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-technical-details-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Lumen: Real-time Global Illumination in Unreal Engine 5 (SIGGRAPH 2022)",
        "url": "https://advances.realtimerendering.com/s2022/SIGGRAPH2022-Advances-Lumen-Wright%20et%20al.pdf",
        "kind": "paper",
        "sourceName": "Wright, Narkowicz, Kelly (Advances in Real-Time Rendering)",
        "verified": true
      }
    ]
  },
  {
    "slug": "multi-bounce-indirect",
    "name": "Multi-Bounce Indirect Lighting",
    "ptName": "Iluminação indireta com múltiplos rebotes",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Soma a luz que rebate várias vezes entre superfícies. Em tempo real, cada quadro reaproveita a iluminação do anterior e acumula um rebote a mais.",
    "technicalExplanation": "Num interior difuso, a luz que sobra de cada rebote é multiplicada pelo albedo ρ. Na aproximação de uma sala fechada e uniforme, o total é E·(1 + ρ + ρ² + ...) = E/(1 - ρ). Com ρ = 0,8 o total é 5 vezes a luz direta; com ρ = 0,2 é 1,25 vez. Por isso o efeito pesa em paredes claras e quase some em materiais escuros. Em tempo real, em vez de traçar caminhos longos, o ponto atingido por um raio é sombreado com a luz direta mais a irradiância guardada no quadro anterior (L_n = E + ρ·L_(n-1)). O custo por quadro é o de um rebote e a série converge ao longo do tempo. O erro restante cai com ρⁿ sem suavização temporal. Exige ρ < 1 para não divergir.",
    "howItWorks": "1. Guarde a irradiância em um cache: probes, surfels, texels ou tela. 2. Para cada amostra, trace um raio e ache o ponto atingido. 3. Calcule ali a luz direta. 4. Some albedo vezes a irradiância do cache do quadro anterior. 5. Misture o resultado no cache com histerese h: novo = h·antigo + (1 - h)·traçado. Exemplo com E = 1 e ρ = 0,8, sem histerese: os valores são 1, 1,8, 2,44 e tendem a 5. Faltam menos de 5% após 14 atualizações. Com h = 0,97 são 498 quadros.",
    "problemsSolved": [
      "Por que o fundo do meu cômodo fica preto se a janela ilumina a entrada?",
      "Como clarear um interior sem espalhar luzes falsas ou aumentar a luz ambiente?",
      "Como ter vários rebotes de luz sem traçar caminhos longos em cada quadro?"
    ],
    "whenToUse": [
      "Interiores, corredores e cavernas iluminados por poucas aberturas",
      "Cenas com paredes claras, onde o primeiro rebote deixa boa parte da energia de fora",
      "GI dinâmica que já mantém um cache de irradiância entre quadros"
    ],
    "whenNotToUse": [
      "Cenas externas abertas e escuras, onde os rebotes extras mudam pouco a imagem",
      "Luzes que piscam ou cortes de cena que exigem resposta no mesmo quadro",
      "Cena estática em que um bake offline já resolve os rebotes"
    ],
    "advantages": [
      "O custo por quadro fica próximo ao de um único rebote",
      "Recupera a energia e a mistura de cor que um só rebote perde",
      "Acompanha mudanças de luz e geometria sem novo bake"
    ],
    "limitations": [
      "A resposta atrasa: com albedo alto e histerese alta, a luz leva centenas de quadros para assentar",
      "Vazamento de luz no cache é realimentado e pode ser amplificado em até 1/(1 - ρ)",
      "Albedo ≥ 1 ou erro de normalização (faltar 1/π no Lambert, com ρ acima de 1/π) pode fazer o brilho crescer sem parar",
      "Reuso em espaço de tela perde o rebote de superfícies fora da imagem"
    ],
    "applications": [
      "Jogos com ciclo de dia e noite e interiores",
      "Pré-visualização de iluminação em arquitetura",
      "Cenários destrutíveis em que portas e paredes abrem",
      "Virtual production com luzes ajustadas ao vivo"
    ],
    "technologies": [
      "Ray tracing em GPU",
      "Probes de irradiância",
      "DDGI"
    ],
    "libraries": [
      {
        "name": "RTXGI",
        "ecosystem": "NVIDIA",
        "url": "https://developer.nvidia.com/blog/rtx-global-illumination-part-i"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Sala fechada difusa: cada atualização soma um rebote à anterior.\nfunction solve(direct, albedo, hysteresis, tolerance) {\n  const exact = direct / (1 - albedo); // soma da série geométrica\n  let cached = 0;\n  let frames = 0;\n  while (Math.abs(exact - cached) / exact > tolerance) {\n    const traced = direct + albedo * cached; // usa o quadro anterior\n    cached = hysteresis * cached + (1 - hysteresis) * traced;\n    frames++;\n  }\n  return { exact, cached, frames };\n}\n\nconst raw = solve(1, 0.8, 0, 0.05);\nconst smooth = solve(1, 0.8, 0.97, 0.05);\nconst dark = solve(1, 0.2, 0, 0.05);\n\nconsole.assert(Math.abs(raw.exact - 5) < 1e-9, \"albedo 0.8 multiplica por 5\");\nconsole.assert(raw.frames === 14, \"0.8^14 < 0.05\");\nconsole.assert(smooth.frames === 498, \"histerese atrasa a convergência\");\nconsole.assert(dark.frames === 2, \"sala escura converge rápido\");\nconsole.log(raw.frames, smooth.frames, dark.frames);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione múltiplos rebotes à minha GI com probes: ao sombrear o ponto atingido pelo raio, some albedo vezes a irradiância do quadro anterior à luz direta. Valide numa caixa fechada de albedo 0,5: o total deve tender a 2 vezes a luz direta.",
    "aiAdvancedPrompt": "Implemente feedback temporal de rebotes difusos no meu renderizador. Entradas: ponto atingido (posição, normal, albedo linear), luz direta e cache de irradiância do quadro anterior. Saída: cache atualizado com novo = h·antigo + (1 - h)·traçado, com h configurável. Leia e grave em buffers separados (ping-pong), trate a normalização 1/π do Lambert uma única vez e limite o albedo abaixo de 1. Critério: numa sala fechada de albedo 0,8, convergir para 5 vezes a luz direta com erro menor que 5% e voltar a zero quando a luz apagar.",
    "aiKeywords": [
      "infinite bounce",
      "light bounces",
      "multiple bounces",
      "temporal feedback",
      "irradiance cache",
      "geometric series",
      "DDGI",
      "indirect diffuse"
    ],
    "aiCaveats": [
      "Some o rebote em radiância linear, antes de tone mapping e de conversão sRGB",
      "Confira se a irradiância do cache já inclui o fator π, para não aplicar 1/π duas vezes ou nenhuma",
      "Não leia e escreva o mesmo buffer de probes no mesmo passe",
      "Some a luz ambiente constante fora do loop, ou ela será realimentada e contada várias vezes"
    ],
    "tags": [
      "iluminação",
      "renderização",
      "luz",
      "gpu",
      "ray-tracing",
      "simulação"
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
        "title": "Scaling Probe-Based Real-Time Dynamic Global Illumination for Production",
        "url": "https://ar5iv.arxiv.org/html/2009.10796",
        "kind": "paper",
        "sourceName": "arXiv",
        "verified": true
      },
      {
        "title": "RTXGI: Scalable Ray Traced Global Illumination in Real Time",
        "url": "https://developer.download.nvidia.com/rtx/rtxgi/NVIDIA-RTXGI-03-23-2020-v2.pdf",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "color-bleeding",
    "name": "Color Bleeding",
    "ptName": "Sangramento de cor",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "fenomeno_fisico",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Transferência de cor por luz indireta: a luz que bate numa superfície colorida rebate e tinge os objetos vizinhos com a mesma cor.",
    "technicalExplanation": "Uma superfície difusa absorve parte de cada faixa do espectro e reflete o resto em todas as direções. Essa fração é o albedo. A luz refletida ilumina os vizinhos já colorida. Em radiosidade: B_i = E_i + rho_i * soma_j(F_ij * B_j), onde B é a radiosidade que sai do patch, E a emissão, rho a refletância e F_ij o fator de forma, a fração da energia que sai de i e chega a j. A conta é feita por canal de cor. O efeito cresce com albedo saturado, superfícies próximas e voltadas uma para a outra, e muita luz na superfície emissora do rebote. Cada rebote extra multiplica outra vez pelo albedo: a luz indireta enfraquece e, entre superfícies de cor parecida, fica mais saturada.",
    "howItWorks": "1. A luz direta atinge uma parede vermelha com albedo (0,8; 0,1; 0,1). Com irradiância branca 1, ela devolve (0,8; 0,1; 0,1). 2. Um piso branco, albedo 0,7, recebe a luz direta 1 e enxerga a parede com fator de forma 0,25. 3. A irradiância no piso vira 1 + 0,25 * parede = (1,2; 1,025; 1,025). 4. Multiplicando por 0,7, o piso devolve (0,84; 0,718; 0,718). O vermelho fica cerca de 17% acima do verde e do azul, e o piso branco parece rosado. Longe da parede o fator de forma cai e o tom some.",
    "problemsSolved": [
      "Por que meu render parece chapado, com objetos que não se influenciam?",
      "Por que o teto branco ficou esverdeado perto do gramado?"
    ],
    "whenToUse": [
      "Interiores com paredes, pisos ou tecidos de cor saturada sob luz forte",
      "Composição de objetos virtuais em fotos, para que eles recebam a cor do ambiente",
      "Validação de um renderizador de iluminação global com a Cornell box"
    ],
    "whenNotToUse": [
      "Visual estilizado ou de interface em que a cor do objeto precisa ficar fiel",
      "Cenas abertas com superfícies neutras e distantes, onde o tom fica quase invisível"
    ],
    "advantages": [
      "Ancora objetos no ambiente e indica proximidade entre superfícies",
      "Sai de graça em um path tracer que acumula a cor a cada rebote",
      "Pode ser pré-calculado em lightmaps para cenas estáticas"
    ],
    "limitations": [
      "Exige iluminação indireta: luz direta mais ambiente constante não produz o efeito",
      "Técnicas em espaço de tela perdem a cor de superfícies fora da câmera ou ocultas",
      "Lightmaps e probes de baixa resolução borram o tom ou o vazam através de paredes finas",
      "Albedo perto de 1 ou muito saturado exagera o tingimento"
    ],
    "applications": [
      "Visualização de arquitetura e design de interiores",
      "Iluminação de cenas em cinema e animação",
      "Jogos com iluminação global pré-calculada ou em tempo real",
      "Testes de renderizadores com a Cornell box"
    ],
    "technologies": [
      "Radiosidade",
      "Path tracing",
      "Lightmaps"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "// Um rebote: parede vermelha tinge um piso branco (RGB linear)\nconst luz = [1, 1, 1];\nconst parede = [0.8, 0.1, 0.1];\nconst piso = [0.7, 0.7, 0.7];\nconst fatorForma = 0.25; // fração que o piso \"vê\" da parede\n\nconst saidaParede = parede.map((rho, c) => rho * luz[c]);\nconst saidaPiso = piso.map(\n  (rho, c) => rho * (luz[c] + fatorForma * saidaParede[c])\n);\n\nconsole.assert(Math.abs(saidaPiso[0] - 0.84) < 1e-9, 'vermelho');\nconsole.assert(Math.abs(saidaPiso[1] - 0.7175) < 1e-9, 'verde');\nconsole.log(saidaPiso.map(v => v.toFixed(4)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione um rebote de luz difusa ao meu renderizador para obter color bleeding. Entrada: cena com albedo RGB por superfície e uma luz. Saída: cor direta mais indireta em espaço linear. Critério: numa Cornell box, o piso perto da parede vermelha fica avermelhado.",
    "aiAdvancedPrompt": "Implemente iluminação indireta difusa com color bleeding. Entradas: geometria, albedo linear por material, luzes e número de rebotes N (padrão 3). Calcule em RGB linear, multiplicando o throughput pelo albedo a cada rebote, com amostragem de hemisfério ponderada pelo cosseno. Aplique tone mapping e sRGB só no final. Saída: imagem e um buffer separado só com a luz indireta. Critério verificável: numa Cornell box com luz branca e piso neutro, R/G do piso junto à parede vermelha é maior que no centro, e com N = 0 os dois pontos têm R/G igual a 1.",
    "aiKeywords": [
      "color transfer",
      "Cornell box",
      "radiosity",
      "diffuse interreflection",
      "indirect lighting",
      "global illumination",
      "albedo"
    ],
    "aiCaveats": [
      "Some em RGB linear; somar valores sRGB distorce o tom e a intensidade",
      "Não multiplique o albedo do receptor duas vezes ao compor a indireta",
      "Não simule o efeito pintando o albedo do receptor: o tom deixa de reagir à luz",
      "Em espaço de tela, a cor some quando a parede sai do quadro"
    ],
    "tags": [
      "iluminação",
      "luz",
      "renderização",
      "cor",
      "pbr"
    ],
    "references": [
      {
        "title": "Modeling the Interaction of Light Between Diffuse Surfaces",
        "url": "https://people.computing.clemson.edu/~ekp/courses/dpa8090/assets/papers/1984Goral.pdf",
        "kind": "paper",
        "sourceName": "Goral et al., SIGGRAPH 1984",
        "verified": true
      },
      {
        "title": "Cornell Box",
        "url": "https://bowers.cornell.edu/cornell-box",
        "kind": "article",
        "sourceName": "Cornell Bowers",
        "verified": true
      }
    ]
  },
  {
    "slug": "light-probes",
    "name": "Light Probes",
    "ptName": "Sondas de Luz",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Pontos espalhados pela cena que guardam a luz indireta em harmônicos esféricos. Objetos móveis interpolam os probes vizinhos e se integram à iluminação pré-calculada.",
    "technicalExplanation": "Um probe é uma amostra da luz que chega a um ponto vinda de todas as direções. Em vez de guardar um cubemap, ele projeta essa luz em harmônicos esféricos (SH) de ordem L2: 9 coeficientes por canal, 27 floats RGB, 108 bytes em float32. Depois da convolução com o cosseno, feita no bake ou no shader, avaliar o polinômio na direção da normal dá a irradiância difusa. Como SH é linear, misturar probes é somar os coeficientes com pesos. Num volume tetraedralizado, os pesos são as 4 coordenadas baricêntricas do ponto: somam 1, são todos não negativos dentro do tetraedro e ficam contínuos ao cruzar uma face. O custo por objeto é baixo e independe do número de luzes assadas. L2 só representa variação suave: sombras nítidas e reflexos ficam de fora.",
    "howItWorks": "1. Posicione probes onde a luz muda: portas, bordas de sombra, perto de paredes coloridas. 2. No bake, calcule a luz que chega a cada ponto e projete em SH. 3. Faça a tetraedralização de Delaunay das posições. 4. Em execução, ache o tetraedro que contém o objeto, partindo do anterior e andando pelos vizinhos. 5. Calcule os pesos e misture os coeficientes. Exemplo: vértices (0,0,0), (1,0,0), (0,1,0), (0,0,1) e ponto (0.2, 0.3, 0.1) dão pesos 0.4, 0.2, 0.3, 0.1. Se o primeiro coeficiente vale 1, 2, 0 e 5, o resultado é 1.3.",
    "problemsSolved": [
      "Como fazer um personagem em movimento receber a luz rebatida de um cenário com lightmaps?",
      "Por que meu objeto dinâmico parece colado por cima da cena iluminada?",
      "Como iluminar muitos objetos pequenos com luz indireta sem criar lightmaps para eles?"
    ],
    "whenToUse": [
      "Cenas com iluminação assada e personagens, veículos ou itens que se movem",
      "Objetos pequenos e detalhados que gastariam espaço demais no lightmap",
      "Plataformas móveis ou VR sem orçamento para GI em tempo real"
    ],
    "whenNotToUse": [
      "Luzes ou geometria que mudam muito em execução, pois os probes assados ficam desatualizados",
      "Superfícies grandes e estáticas que pedem sombras de contato nítidas: use lightmaps",
      "Reflexos especulares nítidos: use reflection probes"
    ],
    "advantages": [
      "Leitura barata no shader, com poucos coeficientes por objeto",
      "Memória pequena: cerca de 108 KB para 1000 probes RGB L2 em float32",
      "Posicionamento livre, com mais densidade só onde a luz varia"
    ],
    "limitations": [
      "A interpolação ignora paredes: um probe do outro lado pode vazar luz para dentro da sala",
      "Um único ponto de amostra por objeto ignora a variação da luz ao longo de malhas grandes",
      "SH L2 pode oscilar com fontes muito intensas e gerar valores negativos no lado oposto",
      "O posicionamento manual é trabalhoso e um novo bake é necessário quando a cena muda"
    ],
    "applications": [
      "Personagens em jogos com iluminação assada",
      "Itens interativos e portas em interiores",
      "Vegetação e props pequenos",
      "Visualização arquitetônica com objetos móveis"
    ],
    "aiBasicPrompt": "Implemente a interpolação de light probes em um tetraedro. Entrada: 4 posições, 27 coeficientes SH por probe e um ponto. Saída: 4 pesos baricêntricos e os 27 coeficientes misturados. Verifique que os pesos somam 1 e que num vértice o resultado é igual ao probe.",
    "aiAdvancedPrompt": "Implemente um sistema de light probes para objetos dinâmicos. Entradas: posições em espaço de mundo, SH L2 RGB por probe (27 floats), adjacência dos tetraedros e posição do centro de cada objeto. Para cada objeto, parta do tetraedro em cache e ande para o vizinho oposto ao vértice de peso mais negativo, com limite de passos. Fora do volume, adote e documente uma regra de extrapolação ou de recorte. Avalie a irradiância pela normal em espaço de mundo, na mesma convenção de SH do bake. Critério: pesos somam 1 com erro menor que 1e-5, cor contínua ao cruzar faces e ambiente constante devolvendo a mesma cor para qualquer normal.",
    "aiCaveats": [
      "Confira a ordem e a normalização dos coeficientes SH: bake e shader com convenções diferentes trocam eixos ou escalam a luz",
      "Não aplique duas vezes a convolução com o cosseno: saiba se os coeficientes guardam radiância ou irradiância",
      "Posições e normais precisam estar no mesmo espaço dos probes, em geral o de mundo",
      "Tetraedros quase planos têm determinante perto de zero e geram pesos instáveis"
    ],
    "technologies": [
      "Unity",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "three.js LightProbe",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/#api/en/lights/LightProbe"
      }
    ],
    "languages": [
      "JavaScript",
      "C#",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "// Vértices do tetraedro e um coeficiente SH (L0) por probe\nconst p = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]];\nconst sh = [[1], [2], [0], [5]];\n\nconst sub = (a, b) => a.map((v, i) => v - b[i]);\nconst det = (a, b, c) =>\n  a[0] * (b[1] * c[2] - b[2] * c[1]) -\n  b[0] * (a[1] * c[2] - a[2] * c[1]) +\n  c[0] * (a[1] * b[2] - a[2] * b[1]);\n\nfunction weights(x) {\n  const [a, b, c] = [1, 2, 3].map((i) => sub(p[i], p[0]));\n  const d = sub(x, p[0]);\n  const v = det(a, b, c);\n  const w1 = det(d, b, c) / v;\n  const w2 = det(a, d, c) / v;\n  const w3 = det(a, b, d) / v;\n  return [1 - w1 - w2 - w3, w1, w2, w3];\n}\n\n// Interpola coeficiente a coeficiente\nconst blend = (w) => sh[0].map((_, k) => w.reduce((s, wi, i) => s + wi * sh[i][k], 0));\n\nconst w = weights([0.2, 0.3, 0.1]);\nconst result = blend(w);\nconsole.assert(w.every((wi) => wi >= 0), \"ponto fora do tetraedro\");\nconsole.assert(Math.abs(result[0] - 1.3) < 1e-9, \"interpolação errada\");\nconsole.log(w.map((wi) => wi.toFixed(2)), result[0].toFixed(2));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "probe interpolation",
      "tetrahedral probes",
      "light probes",
      "spherical harmonics",
      "baked indirect lighting",
      "barycentric weights"
    ],
    "tags": [
      "iluminação",
      "renderização",
      "luz",
      "web-3d",
      "performance"
    ],
    "references": [
      {
        "title": "Light Probe Interpolation Using Tetrahedral Tessellations",
        "url": "https://gdcvault.com/play/1015312/Light-Probe-Interpolation-Using-Tetrahedral",
        "kind": "video",
        "sourceName": "GDC Vault (Robert Cupisz)",
        "verified": true
      },
      {
        "title": "Light Probe data format",
        "url": "https://docs.unity.com/en-us/engine/current/manual/lighting-overview/direct-and-indirect-lighting/lightmap-data/light-probes-technical-information",
        "kind": "docs",
        "sourceName": "Unity Manual",
        "verified": true
      }
    ]
  },
  {
    "slug": "irradiance-volumes",
    "name": "Irradiance Volumes",
    "ptName": "Volumes de irradiância",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Grade 3D de probes com a luz difusa pré-calculada de um ambiente. Objetos em movimento interpolam os probes vizinhos e recebem iluminação indireta que varia com a posição e com a normal.",
    "technicalExplanation": "A irradiância depende da posição e da normal da superfície: E(p, n). O volume amostra essa função em uma grade 3D no pré-processamento. Cada probe guarda a dependência direcional de forma compacta, por exemplo em harmônicos esféricos até a banda l = 2: 9 coeficientes por canal, 27 números em RGB. Em execução, o ponto lê os 8 probes da célula, mistura os coeficientes com pesos trilineares (que somam 1) e avalia o resultado na normal. A radiância difusa é albedo × E / π. O custo por ponto é constante, e a memória cresce com o cubo da resolução: 32 × 8 × 32 probes com 27 valores de 16 bits ocupam cerca de 442 KB. O método foi descrito por Greger e coautores em 1998.",
    "howItWorks": "1. Posicione uma grade sobre a área percorrida pelos objetos. 2. Em cada ponto, capture a luz que chega de todas as direções. 3. Convolva com o cosseno e salve os coeficientes. 4. Em execução, calcule a célula: g = (p - origem) / espaçamento. A parte inteira escolhe a célula e a fração t dá os pesos. 5. Misture os 8 probes e avalie na normal. Exemplo em um eixo: espaçamento de 2 m, ponto em x = 0,5 m, t = 0,25. Se os probes valem 1,0 e 0,2, o resultado é 0,75 × 1,0 + 0,25 × 0,2 = 0,8.",
    "problemsSolved": [
      "Como fazer um personagem que anda receber a luz indireta de um cenário com iluminação pré-calculada?",
      "Como fazer a luz ambiente mudar de cor e intensidade quando um objeto passa de uma sala para outra?"
    ],
    "whenToUse": [
      "Cenários com geometria e luzes fixas e objetos dinâmicos que precisam de luz indireta.",
      "Hardware com pouco orçamento de GPU para calcular GI a cada frame.",
      "Partículas, volumes e objetos pequenos que não têm lightmap próprio."
    ],
    "whenNotToUse": [
      "Luzes ou paredes que mudam bastante em execução, sem rebake ou atualização dos probes.",
      "Sombras de contato e detalhes menores que o espaçamento da grade.",
      "Reflexos especulares nítidos, que pedem reflection probes ou ray tracing."
    ],
    "advantages": [
      "Custo de execução constante por ponto, independente da complexidade da cena usada no bake.",
      "Ilumina objetos dinâmicos sem UVs de lightmap.",
      "A luz varia com a posição e com a orientação da superfície."
    ],
    "limitations": [
      "A interpolação trilinear ignora paredes: probes do outro lado vazam luz ou escuridão.",
      "Probes dentro de geometria ficam pretos e escurecem os vizinhos se não forem invalidados.",
      "Dobrar a resolução nos três eixos multiplica a memória e as capturas por 8.",
      "O bake fica desatualizado quando a cena muda, e o objeto dinâmico não devolve luz ao ambiente."
    ],
    "applications": [
      "Personagens e itens em jogos com GI pré-calculada.",
      "Iluminação ambiente de partículas e fumaça.",
      "Interiores em aplicações web e mobile.",
      "Prévia de iluminação indireta em engines e ferramentas 3D."
    ],
    "technologies": [
      "Harmônicos esféricos",
      "Texturas 3D",
      "WebGL 2",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Blender EEVEE Light Probe Volume",
        "ecosystem": "Blender",
        "url": "https://docs.blender.org/manual/en/5.2/render/eevee/light_probes/volume.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// Cada probe guarda [c0, cx, cy, cz]: E(n) = c0 + cx*nx + cy*ny + cz*nz\nfunction sampleVolume(grid, p, n) {\n  const cell = [], t = [];\n  for (let a = 0; a < 3; a++) {\n    const g = (p[a] - grid.origin[a]) / grid.spacing;\n    const max = grid.size[a] - 1;\n    const x = Math.min(Math.max(g, 0), max);\n    cell[a] = Math.min(Math.floor(x), max - 1);\n    t[a] = x - cell[a];\n  }\n  const c = [0, 0, 0, 0];\n  for (let corner = 0; corner < 8; corner++) {\n    let w = 1;\n    const i = [];\n    for (let a = 0; a < 3; a++) {\n      const bit = (corner >> a) & 1;\n      i[a] = cell[a] + bit;\n      w *= bit ? t[a] : 1 - t[a];\n    }\n    const probe = grid.probe(i[0], i[1], i[2]);\n    for (let k = 0; k < 4; k++) c[k] += w * probe[k];\n  }\n  return Math.max(0, c[0] + c[1] * n[0] + c[2] * n[1] + c[3] * n[2]);\n}\n\nconst grid = {\n  origin: [0, 0, 0], spacing: 2, size: [2, 2, 2],\n  probe: (x) => (x === 0 ? [1.0, 0, 0.5, 0] : [0.2, 0, 0.1, 0])\n};\nconst e = sampleVolume(grid, [0.5, 1, 0], [0, 1, 0]);\nconsole.assert(Math.abs(e - 1.2) < 1e-9, 'esperado 1.2');\nconsole.log('irradiancia:', e.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um irradiance volume: grade 3D de probes com harmônicos esféricos por canal. Entradas: posição e normal em espaço de mundo, origem e espaçamento da grade. Saída: irradiância RGB por interpolação trilinear dos 8 probes. Um ponto sobre um probe deve retornar exatamente o valor dele.",
    "aiAdvancedPrompt": "Implemente um irradiance volume para objetos dinâmicos. Entradas: AABB da cena em metros, espaçamento, cena estática e luzes. No bake, capture cada probe, projete em SH de 9 coeficientes por canal, aplique a convolução de cosseno uma única vez e marque como inválido o probe cujos raios atingem muitas faces traseiras. No shader, desloque a posição ao longo da normal, zere o peso dos probes inválidos e renormalize os pesos. Saída: radiância difusa = albedo × E / π. Verifique: ambiente branco uniforme de radiância 1 retorna E ≈ π em qualquer normal, e não há salto ao cruzar a face de uma célula.",
    "aiKeywords": [
      "probe grid",
      "volumetric lightmap",
      "trilinear probe interpolation",
      "irradiance volume",
      "spherical harmonics",
      "light probe baking",
      "probe validity",
      "indirect diffuse"
    ],
    "aiCaveats": [
      "Posição, normal e coeficientes SH precisam estar no mesmo espaço. Normal em espaço de visão gira a luz junto com a câmera.",
      "Defina se os coeficientes guardam radiância ou irradiância. Aplicar a convolução de cosseno ou dividir por π duas vezes muda o brilho.",
      "Com texturas 3D, o centro do primeiro texel fica em 0,5 / N. Use uvw = (g + 0,5) / N, com g em índices de probe.",
      "Bias de normal alto reduz vazamento, mas faz a superfície difusa parecer especular."
    ],
    "tags": [
      "iluminação",
      "renderização",
      "luz",
      "web-3d",
      "performance",
      "gpu"
    ],
    "references": [
      {
        "title": "Irradiance Volumes for Games (GDC 2005)",
        "url": "https://www.chrisoat.com/papers/Oat_GDC2005_IrradianceVolumesForGames.pdf",
        "kind": "article",
        "sourceName": "Chris Oat, ATI Research",
        "verified": true
      },
      {
        "title": "Light Probe Volume",
        "url": "https://docs.blender.org/manual/en/5.2/render/eevee/light_probes/volume.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      },
      {
        "title": "An Efficient Representation for Irradiance Environment Maps",
        "url": "https://graphics.stanford.edu/papers/envmap/",
        "kind": "paper",
        "sourceName": "Ramamoorthi e Hanrahan, Stanford",
        "verified": true
      }
    ]
  },
  {
    "slug": "ddgi",
    "name": "Dynamic Diffuse Global Illumination",
    "ptName": "Iluminação Global Difusa Dinâmica",
    "acronym": "DDGI",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Grade de sondas que traça raios a cada frame e guarda irradiância e distância, dando luz indireta difusa que acompanha mudanças na cena.",
    "technicalExplanation": "Cada sonda da grade guarda dois mapas octaédricos pequenos: irradiância por direção e, para visibilidade, média da distância e da distância ao quadrado até a geometria. A cada frame a sonda lança alguns raios, sombreia os acertos e mistura o resultado no histórico: novo = lerp(raios, antigo, histerese). Os acertos também leem as sondas do frame anterior, o que acumula múltiplos rebotes. No shading, as 8 sondas ao redor do ponto são combinadas por peso trilinear, peso de orientação (reduz sondas atrás da superfície) e um teste de Chebyshev: p = var / (var + (d - média)²), com var = |média² - média dos quadrados|. Esse teste reduz vazamento de luz através de paredes. O custo do traçado cresce com sondas × raios, quase sem depender da resolução da tela.",
    "howItWorks": "1. Traçar N raios por sonda. Ex.: grade 32×8×32 = 8192 sondas, com 64 raios = 524.288 raios por frame.\n2. Sombrear os acertos com luz direta mais a luz indireta lida das próprias sondas.\n3. Misturar irradiância e distâncias nos mapas com histerese. Com 0,97, leva cerca de 76 frames para chegar a 90% de uma mudança.\n4. No pixel, deslocar o ponto pela normal e direção da câmera e ler as 8 sondas vizinhas.\n5. Pesar cada uma. Se a média é 3 m, a variância 0,25 e o ponto está a 4 m: p = 0,2, ao cubo 0,008. Com piso de 0,05 e compressão de pesos pequenos, sobra 0,003.",
    "problemsSolved": [
      "Como faço a luz que rebate nas paredes mudar quando abro uma porta ou movo a lâmpada?",
      "Como ter luz indireta sem assar lightmaps nem criar UVs para cada objeto?",
      "Como impedir que a luz das sondas atravesse paredes e clareie salas fechadas?"
    ],
    "whenToUse": [
      "Jogos e visualizações com iluminação ou geometria dinâmica e GPU com ray tracing",
      "Interiores em que o vazamento das sondas clássicas aparece",
      "Cenas em que a resposta da luz indireta pode atrasar alguns frames"
    ],
    "whenNotToUse": [
      "Cena e luzes estáticas: lightmaps assados custam menos em runtime",
      "Reflexos nítidos: os mapas de irradiância só guardam luz difusa de baixa frequência",
      "Hardware sem traçado de raios rápido e sem orçamento para atualizar sondas"
    ],
    "advantages": [
      "Dispensa UVs de lightmap e passo de bake",
      "Objetos dinâmicos e superfícies estáticas usam a mesma fonte de luz indireta",
      "O custo de atualização é controlado pelo número de sondas e raios"
    ],
    "limitations": [
      "A histerese atrasa a resposta: luz que apaga de repente continua visível por vários frames",
      "Detalhes menores que o espaçamento das sondas ficam sem sombra de contato; costuma exigir oclusão de ambiente à parte",
      "Sondas dentro de geometria ou paredes finas causam manchas e vazamentos; exigem realocação e desativação de sondas",
      "A memória cresce com o volume: dobrar a densidade nos três eixos multiplica as sondas por 8"
    ],
    "applications": [
      "Iluminação indireta em jogos com ciclo de dia e noite",
      "Cenários destrutíveis ou montados pelo jogador",
      "Pré-visualização de iluminação em editores de cena",
      "Visualização arquitetônica com luzes ajustáveis"
    ],
    "aiBasicPrompt": "Implemente um volume DDGI: grade de sondas com raios por frame, mapas de irradiância e distância e amostragem das 8 sondas vizinhas. Entrada: cena e luzes. Saída: irradiância indireta por pixel. Valide movendo uma luz e conferindo que o rebote acompanha.",
    "aiAdvancedPrompt": "Implemente DDGI com GPU ray tracing. Entradas: BVH, luzes, origem, espaçamento e contagem de sondas, raios por sonda, histerese. Por frame: trace com rotação aleatória das direções, sombreie os acertos lendo o frame anterior, atualize mapas octaédricos de irradiância (8×8) e de distância média e média do quadrado (16×16) com borda de 1 texel. Na consulta, combine peso trilinear, peso de orientação suave e Chebyshev ao cubo, com bias de normal e de vista. Critério: sala fechada com luz externa intensa permanece escura por dentro, e o resultado parado é comparado a um path tracer.",
    "aiCaveats": [
      "Posição, distâncias e espaçamento precisam estar no mesmo espaço e unidade; o bias de superfície deve escalar com o espaçamento",
      "Sem borda duplicada nos mapas octaédricos, a filtragem bilinear mistura sondas vizinhas e cria emendas",
      "A variância sai de uma subtração: baixa precisão no mapa de distância gera ruído e valores negativos; use valor absoluto",
      "Irradiância guardada com curva de gama precisa ser decodificada antes do uso, e o albedo deve ser aplicado uma única vez"
    ],
    "technologies": [
      "DirectX Raytracing",
      "Vulkan Ray Tracing"
    ],
    "libraries": [
      {
        "name": "RTXGI-DDGI",
        "ecosystem": "C++ / HLSL",
        "url": "https://github.com/NVIDIAGameWorks/RTXGI-DDGI"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Peso de visibilidade de uma sonda DDGI (distancias em metros)\nfunction visibilityWeight(dist, meanDist, meanDistSq) {\n  let cheb = 1;\n  if (dist > meanDist) {\n    const variance = Math.abs(meanDist * meanDist - meanDistSq);\n    const v = dist - meanDist;\n    cheb = (variance / (variance + v * v)) ** 3;\n  }\n  let w = Math.max(0.05, cheb); // piso: nunca zera\n  if (w < 0.2) w *= (w * w) / (0.2 * 0.2); // esmaga pesos pequenos\n  return w;\n}\n\n// mistura temporal de um texel\nconst blend = (old, fresh, hysteresis) => fresh + (old - fresh) * hysteresis;\n\nconst open = visibilityWeight(2, 3, 9.25);\nconst blocked = visibilityWeight(4, 3, 9.25);\nconsole.assert(open === 1, \"sonda visivel deve pesar 1\");\nconsole.assert(Math.abs(blocked - 0.003125) < 1e-9, \"sonda ocluida\");\n\nlet texel = 0;\nfor (let frame = 0; frame < 76; frame++) texel = blend(texel, 1, 0.97);\nconsole.assert(texel > 0.9, \"90% apos 76 frames\");\nconsole.log({ open, blocked, texel: texel.toFixed(3) });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "DDGI",
      "RTXGI",
      "Chebyshev visibility",
      "irradiance probes",
      "octahedral mapping",
      "hysteresis",
      "light leaking"
    ],
    "tags": [
      "iluminação",
      "renderização",
      "ray-tracing",
      "gpu",
      "luz"
    ],
    "references": [
      {
        "title": "Dynamic Diffuse Global Illumination with Ray-Traced Irradiance Fields",
        "url": "https://research.nvidia.com/publication/2019-05_dynamic-diffuse-global-illumination-ray-traced-irradiance-fields",
        "kind": "paper",
        "sourceName": "NVIDIA Research (JCGT 2019)",
        "verified": true
      },
      {
        "title": "Scaling Probe-Based Real-Time Dynamic Global Illumination for Production",
        "url": "https://jcgt.org/published/0010/02/01/paper.pdf",
        "kind": "paper",
        "sourceName": "JCGT",
        "verified": true
      },
      {
        "title": "RTXGI Algorithms",
        "url": "https://github.com/NVIDIAGameWorks/RTXGI-DDGI/blob/main/docs/Algorithms.md",
        "kind": "docs",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "radiance-cache",
    "name": "Radiance Cache",
    "ptName": "Cache de radiância",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "estrutura_dados",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Guarda a luz calculada por ray tracing em células no espaço do mundo, para que caminhos e quadros seguintes reaproveitem o valor em vez de traçar novos ricochetes.",
    "technicalExplanation": "É um mapa de ponto da cena para radiância já estimada. A chave vem da posição quantizada em células, em geral maiores longe da câmera, e pode incluir a normal para não misturar os dois lados de uma quina. Uma tabela hash guarda só as células visitadas. Cada célula acumula soma e contagem de amostras, e a média é soma / contagem. Quando um raio secundário cai numa célula com dados, o path tracer usa o valor e encerra o caminho. O preço é viés: tudo dentro da célula recebe a mesma luz, e o valor atrasa quando a cena muda. No SHaRC padrão, cada entrada ocupa 40 bytes; com 2^22 entradas são cerca de 160 MiB.",
    "howItWorks": "1. Trace um subconjunto esparso de caminhos (no SHaRC, cerca de 4%) para alimentar o cache. 2. Em cada acerto, quantize a posição: com célula de 0,4 m, o ponto (1,23; 0,48; -0,31) vira (3, 1, -1). 3. Calcule o hash, ache a entrada e some a radiância com operações atômicas. 4. Resolva: misture o quadro novo com o histórico. Com 8 amostras de média 2,0 e 2 novas que somam 8, a média vira (16 + 8) / 10 = 2,4. 5. Libere entradas sem uso há muitos quadros. 6. Na renderização, consulte o cache nos acertos secundários e encerre o caminho se houver valor.",
    "problemsSolved": [
      "Como ter luz indireta com vários ricochetes sem traçar o caminho inteiro em cada pixel?",
      "Como reaproveitar a iluminação calculada em quadros anteriores quando a câmera se move?"
    ],
    "whenToUse": [
      "Path tracing em tempo real com orçamento de poucos raios por pixel",
      "Cenas grandes e dinâmicas, em que gerar UVs e assar lightmaps não é viável",
      "Iluminação difusa com vários ricochetes, que varia devagar no espaço"
    ],
    "whenNotToUse": [
      "Renderização de referência, em que o viés do cache não é aceitável",
      "Reflexos nítidos e superfícies espelhadas, que dependem da direção de visão",
      "Cenas estáticas em hardware fraco, em que lightmaps custam menos"
    ],
    "advantages": [
      "Encurta os caminhos e reduz o custo por pixel",
      "Cobre pontos fora da tela",
      "Dispensa parametrização UV e posicionamento manual de sondas"
    ],
    "limitations": [
      "Células grandes vazam luz através de paredes finas e borram sombras de contato",
      "Colisões de hash e tabela cheia degradam a qualidade ou o desempenho",
      "O acúmulo temporal atrasa a resposta a luzes que acendem, apagam ou se movem",
      "Posições em float32 longe da origem perdem precisão e mudam de célula"
    ],
    "applications": [
      "Iluminação global em jogos com path tracing",
      "Visualização interativa de arquitetura",
      "Pré-visualização em ferramentas de criação 3D",
      "Término antecipado de caminhos secundários em renderizadores GPU"
    ],
    "aiBasicPrompt": "Implemente um radiance cache com hash espacial em JavaScript. Entrada: amostras {posição em metros, normal, radiância RGB} e tamanho de célula. Saída: média RGB por célula e uma função de consulta que devolve null em célula vazia. Teste: duas amostras na mesma célula devolvem a média; faces opostas não se misturam.",
    "aiAdvancedPrompt": "Projete um radiance cache em espaço de mundo para um path tracer em GPU. Entradas: acertos com posição, normal geométrica, distância à câmera e radiância. Defina: chave com nível de detalhe e normal quantizada, verificação por segundo hash, sondagem com limite de passos, buffers de acumulação e de resultado, mistura temporal com máximo de quadros e descarte de entradas antigas. Exponha tamanho base da célula, número de entradas e limites. Critérios verificáveis: visualização das células e da ocupação, comparação com referência sem cache, nenhuma luz atravessando uma parede de teste e memória total informada em bytes.",
    "aiCaveats": [
      "Confira a unidade da cena: um tamanho de célula pensado em metros falha numa cena em centímetros",
      "Verifique o hash com coordenadas negativas: use floor, pois truncar junta as células dos dois lados do zero",
      "Zere os buffers na criação e trate a falha de consulta continuando o caminho, nunca devolvendo preto",
      "Não consulte o cache em raios mais curtos que a célula, o que gera vazamento de luz"
    ],
    "technologies": [
      "Ray tracing em GPU",
      "DirectX Raytracing",
      "Vulkan"
    ],
    "libraries": [
      {
        "name": "SHaRC",
        "ecosystem": "HLSL",
        "url": "https://github.com/NVIDIAGameWorks/Spatial-Hash-Radiance-Cache"
      }
    ],
    "languages": [
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const cache = new Map();\nconst CELL = 0.4; // metros\n\nfunction key(p, n) {\n  const cell = p.map((v) => Math.floor(v / CELL));\n  // eixo dominante e sinal da normal separam faces diferentes\n  const a = [0, 1, 2].reduce((b, i) => (Math.abs(n[i]) > Math.abs(n[b]) ? i : b), 0);\n  return `${cell}|${a}${Math.sign(n[a])}`;\n}\n\nfunction add(p, n, radiance) {\n  const e = cache.get(key(p, n)) ?? { sum: 0, count: 0 };\n  e.sum += radiance;\n  e.count += 1;\n  cache.set(key(p, n), e);\n}\n\nfunction query(p, n) {\n  const e = cache.get(key(p, n));\n  return e ? e.sum / e.count : null;\n}\n\nadd([1.23, 0.48, -0.31], [0, 1, 0], 2);\nadd([1.3, 0.5, -0.2], [0, 1, 0], 4);\nconsole.assert(query([1.25, 0.45, -0.1], [0, 1, 0]) === 3, \"média da célula\");\nconsole.assert(query([1.25, 0.45, -0.1], [0, -1, 0]) === null, \"face oposta\");\nconsole.log(query([1.25, 0.45, -0.1], [0, 1, 0]));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "spatial hash cache",
      "world-space radiance cache",
      "SHaRC",
      "path space filtering",
      "indirect lighting",
      "real-time path tracing"
    ],
    "tags": [
      "iluminação",
      "ray-tracing",
      "renderização",
      "gpu",
      "performance",
      "memória"
    ],
    "references": [
      {
        "title": "SHaRC Integration Guide",
        "url": "https://github.com/NVIDIAGameWorks/Spatial-Hash-Radiance-Cache/blob/main/docs/Integration.md",
        "kind": "docs",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Massively Parallel Path Space Filtering",
        "url": "https://arxiv.org/abs/1902.05942v1",
        "kind": "paper",
        "sourceName": "arXiv (Binder, Fricke, Keller)",
        "verified": true
      },
      {
        "title": "GI-1.0: A Fast and Scalable Two-level Radiance Caching Scheme for Real-time Global Illumination",
        "url": "https://arxiv.org/pdf/2310.19855",
        "kind": "paper",
        "sourceName": "arXiv (AMD)",
        "verified": true
      }
    ]
  },
  {
    "slug": "surfel-gi",
    "name": "Surfel GI",
    "ptName": "Iluminação Global com Surfels",
    "acronym": "GIBS",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Cobre as superfícies visíveis com discos persistentes (surfels) que acumulam luz indireta por ray tracing e a repassam aos pixels próximos.",
    "technicalExplanation": "Um surfel é um disco com posição, normal e raio que aproxima um pedaço de superfície e guarda irradiância. No GIBS, da EA, eles nascem do G-buffer conforme a geometria entra em cena, persistem fora da tela e seguem objetos móveis. O raio cresce com a distância para manter o tamanho na tela quase constante, e o total vem de um orçamento fixo com reciclagem. Cada pixel calcula E(p) a partir dos surfels vizinhos, ponderando por distância e por orientação. O custo dominante são os raios por surfel, então a variância decide quem recebe mais. Raios que acertam outro surfel leem a luz já guardada, o que soma rebotes ao longo dos quadros. Um mapa de profundidade por surfel reduz o vazamento de luz através de paredes.",
    "howItWorks": "1) A tela é dividida em blocos de 16x16; o pixel menos coberto de cada bloco pode gerar um surfel. 2) Os surfels entram numa grade espacial. 3) Cada um lança raios, avalia a luz direta no ponto atingido e soma a luz refletida ali, obtida da irradiância guardada (E × albedo / π). 4) Uma média móvel adaptativa acumula o resultado. 5) O pixel busca os surfels da sua célula e faz a média ponderada: com E = 2 (peso 0,6) e E = 1 (peso 0,2), resulta (1,2 + 0,2) / 0,8 = 1,75. 6) Surfels que deixam de contribuir ou estão longe têm mais chance de serem reciclados.",
    "problemsSolved": [
      "Como ter luz indireta que reage a luzes e objetos móveis sem fazer bake de lightmaps?",
      "Como gastar menos raios reaproveitando a luz calculada em quadros anteriores?",
      "Como obter iluminação global em mundos grandes sem posicionar sondas nem criar UVs extras?"
    ],
    "whenToUse": [
      "Cenas dinâmicas com GPU que tem ray tracing por hardware e G-buffer disponível.",
      "Mundos grandes em que grades de sondas gastam memória em espaço vazio.",
      "Produção em que o tempo de bake atrasa a iteração de arte."
    ],
    "whenNotToUse": [
      "Cenas estáticas, onde lightmaps custam muito menos em tempo de execução.",
      "Alvos sem ray tracing ou com orçamento de GPU de poucos milissegundos.",
      "Reflexos especulares nítidos, que o cache de irradiância difusa não representa."
    ],
    "advantages": [
      "O trabalho de ray tracing se concentra nas superfícies que a câmera viu.",
      "O cache persiste quando o surfel sai da tela.",
      "Dispensa bake, malhas auxiliares e UVs de lightmap."
    ],
    "limitations": [
      "Regiões recém-reveladas começam ruidosas e levam vários quadros para convergir.",
      "Surfels grandes podem vazar luz através de paredes finas sem o teste de profundidade.",
      "Superfícies transparentes não entram no G-buffer e exigem uma solução à parte, como sondas.",
      "Em malhas com skinning, cada surfel segue só o osso de maior peso e pode deslizar."
    ],
    "applications": [
      "Jogos com hora do dia variável.",
      "Ambientes destrutíveis.",
      "Mundos abertos com grande distância de visão.",
      "Personagens animados iluminados pela mesma solução do cenário."
    ],
    "technologies": [
      "Ray tracing por hardware",
      "Compute shaders",
      "G-buffer"
    ],
    "libraries": [
      {
        "name": "SurfelGI (implementação em Falcor)",
        "ecosystem": "C++ / Falcor",
        "url": "https://github.com/W298/SurfelGI"
      }
    ],
    "languages": [
      "HLSL",
      "C++"
    ],
    "codeExample": "// Coleta de irradiância num pixel a partir de surfels vizinhos (um canal).\nconst dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\n\n// Chebyshev: limite superior da chance de o ponto estar visível ao surfel.\nfunction visibility(d, mean, mean2) {\n  if (d <= mean) return 1;\n  const variance = Math.max(mean2 - mean * mean, 1e-6);\n  return variance / (variance + (d - mean) ** 2);\n}\n\nfunction gather(p, n, surfels) {\n  let sum = 0, total = 0;\n  for (const s of surfels) {\n    const v = p.map((x, i) => x - s.pos[i]);\n    const d = Math.hypot(...v);\n    if (d >= s.radius) continue;\n    const w = (1 - d / s.radius) * Math.max(dot(n, s.normal), 0) *\n      visibility(d, s.mean, s.mean2);\n    sum += w * s.irradiance;\n    total += w;\n  }\n  return total > 0 ? sum / total : 0;\n}\n\nconst base = { normal: [0, 1, 0], radius: 1, mean: 1, mean2: 1 };\nconst surfels = [\n  { ...base, pos: [0.4, 0, 0], irradiance: 2 },\n  { ...base, pos: [-0.8, 0, 0], irradiance: 1 },\n  // Atrás de uma parede a 0,1 do surfel: o teste de profundidade o descarta.\n  { ...base, pos: [0, 0, 0.5], irradiance: 100, mean: 0.1, mean2: 0.01 },\n  // Normal oposta: peso zero.\n  { ...base, pos: [0, 0, 0.2], normal: [0, -1, 0], irradiance: 100 },\n];\nconst e = gather([0, 0, 0], [0, 1, 0], surfels);\nconsole.assert(Math.abs(e - 1.75) < 1e-2, 'média ponderada errada');\nconsole.log(e.toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente a coleta de surfel GI. Entradas: posição e normal do pixel e uma lista de surfels (posição, normal, raio, irradiância). Saída: irradiância ponderada por distância e orientação. Verifique que um surfel fora do raio ou com normal oposta não contribui.",
    "aiAdvancedPrompt": "Projete um passe de surfel GI em compute shader com ray tracing. Entradas: G-buffer (profundidade, normal, ID de transformação), estrutura de aceleração e luzes. Inclua: geração por blocos de 16x16 conforme a cobertura, pool de tamanho fixo com pilha atômica de reciclagem, grade espacial, raios amostrados pelo cosseno com orçamento global guiado por variância, média móvel adaptativa e teste de profundidade de Chebyshev. Saída: textura de irradiância difusa. Critérios: o pool nunca estoura, uma parede fina entre sala clara e escura não vaza luz visível e a imagem estática converge sem cintilar. Informe o custo em ms de cada passe.",
    "aiKeywords": [
      "GIBS",
      "surface elements",
      "surfel",
      "irradiance caching",
      "hardware ray tracing",
      "indirect diffuse",
      "MSME estimator"
    ],
    "aiCaveats": [
      "Posições de surfels em float de mundo perdem precisão longe da origem; use coordenadas relativas à câmera.",
      "Surfels sem reciclagem esgotam o pool e deixam buracos de iluminação.",
      "Irradiância acumulada não pode ser multiplicada duas vezes pelo albedo na aplicação.",
      "Histórico longo demais deixa rastro de luz quando uma fonte se move ou apaga."
    ],
    "tags": [
      "iluminação",
      "ray-tracing",
      "gpu",
      "renderização",
      "amostragem"
    ],
    "references": [
      {
        "title": "Global Illumination Based on Surfels (SIGGRAPH 2021)",
        "url": "https://www.advances.realtimerendering.com/s2021/SIGGRAPH%20Advances%202021%20-%20Surfel%20GI.pdf",
        "kind": "paper",
        "sourceName": "Advances in Real-Time Rendering",
        "verified": true
      },
      {
        "title": "Shipping Dynamic Global Illumination in Frostbite (SIGGRAPH 2024)",
        "url": "https://advances.realtimerendering.com/s2024/content/EA-GIBS2/Apers_Advances-s2024_Shipping-Dynamic-GI.pdf",
        "kind": "paper",
        "sourceName": "Advances in Real-Time Rendering",
        "verified": true
      }
    ]
  },
  {
    "slug": "voxel-gi",
    "name": "Voxel Global Illumination",
    "ptName": "Iluminação global por voxels",
    "acronym": "VXGI",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Aproxima a luz indireta em tempo real: converte a cena em voxels com luz e opacidade pré-filtradas e coleta essa energia traçando poucos cones por ponto visível.",
    "technicalExplanation": "A cena vira um volume de voxels que guarda opacidade e radiância refletida, com mipmaps numa grade densa, clipmap ou sparse voxel octree. Um cone substitui um feixe de muitos raios: à distância t, com abertura θ, seu diâmetro é d = 2·t·tan(θ/2), e a amostra vem do nível mip = log2(d / lado do voxel). As amostras se acumulam da frente para trás: C += (1 - A)·a·c e A += (1 - A)·a. Poucos cones largos (cerca de 5) cobrem a parte difusa; um cone estreito na direção refletida cobre a especular. O custo cresce com pixels × cones × passos, somado à voxelização e à filtragem. Numa grade densa a memória cresce com n³: 256³ em RGBA8 ocupam 64 MiB, cerca de 73 MiB com mipmaps.",
    "howItWorks": "1) Voxelize a geometria na GPU, gravando opacidade, cor e normal. 2) Injete a luz direta nos voxels, usando as sombras da cena. 3) Filtre os níveis superiores, cada um resumindo blocos de 2×2×2 voxels. 4) Em cada pixel visível, lance cones pelo hemisfério, começando um pouco afastado da superfície. 5) Em cada passo, leia o mip que corresponde ao diâmetro do cone e componha. Exemplo: voxel de 0,25 m, cone de 60° e t = 2 m dão d ≈ 2,31 m e mip ≈ 3,21. 6) Some os cones com pesos de cosseno e aplique o albedo.",
    "problemsSolved": [
      "Como fazer a luz do sol que bate no chão clarear o teto quando portas e objetos se movem?",
      "Como obter reflexos borrados e luz indireta sem assar lightmaps?",
      "Como iluminar uma sala com superfícies emissivas sem criar uma luz para cada uma?"
    ],
    "whenToUse": [
      "Cenas com luz e geometria dinâmicas em hardware sem ray tracing",
      "Ambientes de tamanho limitado, onde um volume de voxels cobre o que importa",
      "Quando difuso, reflexo áspero e oclusão podem sair da mesma estrutura"
    ],
    "whenNotToUse": [
      "Cena e luzes estáticas: lightmaps custam menos em execução",
      "Espelhos nítidos ou contato muito fino",
      "Dispositivos com pouca memória de GPU ou sem escrita em texturas 3D"
    ],
    "advantages": [
      "Dispensa pré-cálculo e reage a mudanças de luz e de objetos",
      "O cone pré-filtrado dá resultado suave, sem o ruído de poucos raios",
      "O mesmo volume serve difuso, especular áspero e oclusão ambiente"
    ],
    "limitations": [
      "Vazamento de luz por paredes mais finas que o voxel do mip lido",
      "A média de opacidade subestima a oclusão: bloco meio cheio vira meio transparente",
      "Memória e voxelização crescem rápido com a resolução",
      "Detalhes menores que o voxel somem ou cintilam quando se movem"
    ],
    "applications": [
      "Luz indireta em jogos com ciclo de dia e noite",
      "Visualização arquitetônica interativa",
      "Reflexos ásperos em materiais glossy",
      "Oclusão ambiente em escala de cena"
    ],
    "technologies": [
      "Compute shaders",
      "Texturas 3D",
      "Sparse voxel octree",
      "Deferred shading"
    ],
    "libraries": [
      {
        "name": "NVIDIA VXGI",
        "ecosystem": "C++ / Direct3D 11",
        "url": "https://docs.nvidia.com/gameworks/content/gameworkslibrary/visualfx/vxgi/product.html"
      }
    ],
    "languages": [
      "C++",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Marcha de um cone por voxels pré-filtrados, da frente para trás\nconst voxel = 0.25; // lado do voxel no nível 0, em metros\nconst aperture = Math.PI / 3; // abertura total de 60 graus\n\nfunction coneSample(t) {\n  const d = Math.max(voxel, 2 * t * Math.tan(aperture / 2));\n  return { d, mip: Math.log2(d / voxel) };\n}\n\nfunction sampleScene(t, mip) {\n  // cena de teste: meio vermelho com alfa 0,5 por amostra a partir de 2 m; num volume real, mip escolhe o nível lido\n  return t >= 2 ? { r: 1, alpha: 0.5 } : { r: 0, alpha: 0 };\n}\n\nfunction traceCone(maxDist) {\n  let r = 0, alpha = 0;\n  let t = voxel; // afasta a origem para evitar auto-oclusão\n  while (t < maxDist && alpha < 0.95) {\n    const { d, mip } = coneSample(t);\n    const s = sampleScene(t, mip);\n    r += (1 - alpha) * s.alpha * s.r;\n    alpha += (1 - alpha) * s.alpha;\n    t += d * 0.5; // passo proporcional à largura do cone\n  }\n  return { r, alpha };\n}\n\nconst mipAt2m = coneSample(2).mip;\nconsole.assert(Math.abs(mipAt2m - 3.21) < 0.01, \"nível de mip errado\");\nconst out = traceCone(8);\n// três amostras caem no meio (t ≈ 2,44, 3,85 e 6,07 m): 1 - 0,5³ = 0,875\nconsole.assert(Math.abs(out.alpha - 0.875) < 1e-9 && Math.abs(out.r - 0.875) < 1e-9, \"composição errada\");\nconsole.log(mipAt2m.toFixed(2), out.r.toFixed(3), out.alpha.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente voxel cone tracing difuso: entrada é uma textura 3D com opacidade e radiância mipmapeada, posição e normal do pixel. Trace 5 cones e devolva irradiância e oclusão. Verifique que numa sala fechada sem luz o resultado é zero.",
    "aiAdvancedPrompt": "Implemente VXGI em WebGPU. Entradas: malhas, luz direcional com shadow map, G-buffer. Saídas: difuso indireto, especular áspero e oclusão. Parâmetros: resolução do volume (64 a 256), tamanho do voxel em metros, número e abertura dos cones, passo relativo ao diâmetro, deslocamento inicial pela normal. Passos: voxelização em três eixos com atomics em storage buffer, injeção de luz, mipmaps, traçado em meia resolução e upsample. Critérios: parede de 2 voxels entre luz e sala não vaza acima de 5% e o tempo de cada passe é medido por timestamp query.",
    "aiKeywords": [
      "VXGI",
      "voxel cone tracing",
      "sparse voxel octree",
      "voxelização",
      "luz indireta",
      "mipmap 3D",
      "clipmap"
    ],
    "aiCaveats": [
      "Confira a conversão de mundo para coordenada de textura: origem, escala em metros e meio texel",
      "Sem deslocar a origem pela normal, o cone acerta o próprio voxel e escurece a superfície",
      "Radiância em RGBA8 satura luz HDR; use RGBA16F ou uma escala. Se a radiância já vier pré-multiplicada pela opacidade, não multiplique por a de novo",
      "Limpe e reutilize o volume a cada atualização em vez de alocar texturas novas sem destruí-las"
    ],
    "tags": [
      "iluminação",
      "renderização",
      "gpu",
      "web-3d",
      "performance",
      "luz"
    ],
    "references": [
      {
        "title": "Interactive Indirect Illumination Using Voxel Cone Tracing",
        "url": "https://research.nvidia.com/publication/2011-09_interactive-indirect-illumination-using-voxel-cone-tracing",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "Interactive Indirect Illumination Using Voxel Cone Tracing (PDF, versão dos autores)",
        "url": "https://research.nvidia.com/sites/default/files/publications/GIVoxels-pg2011-authors.pdf",
        "kind": "paper",
        "sourceName": "Crassin et al.",
        "verified": true
      },
      {
        "title": "NVIDIA VXGI",
        "url": "https://docs.nvidia.com/gameworks/content/gameworkslibrary/visualfx/vxgi/product.html",
        "kind": "docs",
        "sourceName": "NVIDIA GameWorks",
        "verified": true
      }
    ]
  },
  {
    "slug": "ssgi",
    "name": "Screen-Space Global Illumination",
    "ptName": "Iluminação global em espaço de tela",
    "acronym": "SSGI",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Aproxima a luz rebatida lançando raios contra o depth buffer e reaproveitando a cor dos pixels visíveis como fonte de luz indireta.",
    "technicalExplanation": "Cada pixel visível vira um receptor e os demais pixels viram emissores. A partir da posição e da normal, raios no hemisfério são marchados contra o depth buffer. Com amostragem ponderada pelo cosseno, a irradiância difusa dividida por π é a média da radiância encontrada, e a saída é albedo × média. O custo cresce com pixels × raios × passos, quase independente do número de triângulos. O invariante que limita tudo: só existe o que foi rasterizado e está mais perto da câmera. Objetos fora do quadro, ocultos ou de costas não emitem nem bloqueiam luz. O depth buffer também não guarda espessura, então o teste de acerto precisa supor uma.",
    "howItWorks": "1. Reconstrua posição e normal de cada pixel a partir do depth e do G-buffer. 2. Sorteie direções no hemisfério com peso cosseno. 3. Avance cada raio em passos e compare sua profundidade com a do depth buffer; há acerto se ele passou para trás da superfície por menos que a espessura. 4. No acerto, leia a radiância daquele pixel; na falha, use céu ou probe. 5. Tire a média e multiplique pelo albedo. Exemplo: 4 raios, 1 acerta parede com radiância 2,0 e 3 usam fallback 0,2: média 0,65; com albedo 0,5, saem 0,325. 6. Acumule no tempo e filtre o ruído.",
    "problemsSolved": [
      "Como fazer uma parede colorida tingir o chão ao lado sem assar lightmaps?",
      "Como ter luz rebatida de objetos que se movem sem hardware de ray tracing?",
      "Como iluminar um canto com a luz de uma tela ou letreiro emissivo visível?"
    ],
    "whenToUse": [
      "Cenas dinâmicas em que as fontes de luz indireta costumam estar visíveis na tela.",
      "Como camada de detalhe de contato sobre probes ou lightmaps.",
      "Em pipelines que já produzem depth, normais e histórico temporal."
    ],
    "whenNotToUse": [
      "Interiores iluminados por aberturas ou superfícies fora do quadro.",
      "Quando o resultado precisa ser estável em qualquer movimento de câmera.",
      "Quando a cena é estática e um lightmap resolve com menos custo por frame."
    ],
    "advantages": [
      "Funciona com geometria e luzes dinâmicas, sem pré-cálculo.",
      "Custo ligado à resolução e à amostragem, pouco à complexidade da cena.",
      "Capta rebatimentos de curto alcance que grades de probes esparsas perdem."
    ],
    "limitations": [
      "A luz some quando o emissor sai da tela ou é encoberto, e o ambiente muda com a câmera.",
      "Espessura grande demais cria acertos falsos atrás de objetos finos; pequena demais deixa raios atravessarem superfícies.",
      "Poucos raios geram ruído; a acumulação temporal deixa rastros em desoclusões.",
      "Somar o resultado sobre probes ou lightmaps sem substituir o fallback conta a mesma luz duas vezes."
    ],
    "applications": [
      "Color bleeding em jogos com cenário e luzes móveis.",
      "Luz de superfícies emissivas, como telas, neon e fogo visíveis.",
      "Complemento de oclusão e rebatimento junto a light probes.",
      "Pré-visualização de iluminação em tempo real em engines."
    ],
    "technologies": [
      "depth buffer",
      "G-buffer",
      "ray marching",
      "acumulação temporal"
    ],
    "libraries": [
      {
        "name": "Unity HDRP (Screen Space Global Illumination)",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Override-Screen-Space-GI"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// depth = distância até a câmera, por pixel de uma linha da tela\nconst depth = [10, 10, 10, 10, 10, 10, 6, 6, 10, 10];\nconst color = depth.map(d => (d === 6 ? [2, 0, 0] : [0.1, 0.1, 0.1]));\nconst sky = [0.2, 0.2, 0.4]; // fallback quando o raio não acerta\n\nfunction march(x, z, dx, dz, thickness) {\n  for (let i = 1; i < depth.length; i++) {\n    const px = x + dx * i;\n    if (px < 0 || px >= depth.length) break; // saiu da tela\n    const behind = z + dz * i - depth[px];\n    if (behind > 0 && behind < thickness) return color[px];\n  }\n  return sky;\n}\n\n// direções já sorteadas com peso cosseno: basta tirar a média\nconst rays = [[1, -0.5], [-1, -0.5]];\nconst albedo = 0.5;\nconst hits = rays.map(([dx, dz]) => march(1, 10, dx, dz, 2));\nconst indirect = [0, 1, 2].map(\n  c => albedo * hits.reduce((s, h) => s + h[c], 0) / hits.length\n);\n\nconsole.assert(Math.abs(indirect[0] - 0.55) < 1e-9, \"vermelho rebatido\");\nconsole.assert(march(1, 10, 1, -0.5, 1) === sky, \"espessura curta perde a parede\");\nconsole.log(indirect.map(v => v.toFixed(2)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um passe de SSGI difuso. Entradas: depth, normais, albedo e cor HDR da cena. Saída: textura de luz indireta. Marche 4 raios por pixel, use o céu quando falhar. Verifique que uma parede vermelha visível tinge o chão branco ao lado.",
    "aiAdvancedPrompt": "Implemente SSGI em meia resolução. Entradas: depth, normais em view space, albedo, radiância HDR linear do frame anterior, motion vectors e matrizes de projeção. Saída: irradiância indireta filtrada. Parâmetros expostos: raios por pixel, passos, distância máxima e espessura em unidades de view space. Amostre o hemisfério com peso cosseno, reprojete o histórico e rejeite amostras por diferença de depth e normal, depois aplique filtro espacial que respeite bordas. No miss, use probe ou céu sem somar duas vezes. Teste: com a câmera parada a imagem converge; ao tirar o emissor da tela, a contribuição cai para o fallback sem piscar.",
    "aiKeywords": [
      "SSGI",
      "screen-space indirect",
      "indirect diffuse",
      "depth buffer ray marching",
      "color bleeding",
      "temporal accumulation"
    ],
    "aiCaveats": [
      "Compare profundidades no mesmo espaço: misturar depth não linear do buffer com Z de view space quebra o teste de acerto.",
      "Leia radiância em HDR linear; usar a imagem após tonemapping escurece e distorce o rebatimento.",
      "Reler o próprio resultado como entrada acumula rebatimentos e pode divergir se o albedo chegar a 1 ou o peso estiver errado.",
      "Trate raios que saem da tela como falha; amostrar com clamp na borda estica cores."
    ],
    "tags": [
      "iluminação",
      "renderização",
      "gpu",
      "pós-processamento",
      "performance"
    ],
    "references": [
      {
        "title": "Screen Space Indirect Lighting with Visibility Bitmask",
        "url": "https://arxiv.org/abs/2301.11376v2",
        "kind": "paper",
        "sourceName": "arXiv",
        "verified": true
      },
      {
        "title": "Use Screen Space Global Illumination",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Override-Screen-Space-GI",
        "kind": "docs",
        "sourceName": "Unity HDRP",
        "verified": true
      }
    ]
  },
  {
    "slug": "sky-light",
    "name": "Sky Light",
    "ptName": "Luz do céu",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Luz que chega de toda a abóbada celeste e preenche as sombras, calculada a partir de um gradiente céu e chão ou de uma captura do ambiente.",
    "technicalExplanation": "O céu é tratado como uma fonte infinitamente distante: a radiância depende só da direção, não da posição do ponto. A irradiância numa superfície de normal n é a integral de L(ω)·max(0, n·ω) sobre as direções. Com um céu e um chão uniformes e sem oclusão, o resultado é exato: E = lerp(Echão, Ecéu, 0,5 + 0,5·(n·cima)). Para um céu com detalhes, 9 coeficientes de harmônicos esféricos por canal de cor aproximam bem a parte difusa, e os reflexos usam um cubemap pré-filtrado por rugosidade. A luz não sabe o que está no caminho: sem um termo de visibilidade, o interior de uma sala recebe tanto céu quanto um campo aberto.",
    "howItWorks": "1. Escolha a fonte: duas cores (céu e chão), um HDRI ou uma captura da cena distante. 2. Converta em dados baratos de consultar: harmônicos esféricos para o difuso e mips pré-filtrados para o especular. 3. No shader, consulte pela normal e multiplique pelo albedo/π. 4. Atenue pela oclusão do céu. Exemplo com céu 1,0 e chão 0,2: face para cima recebe 1,0; parede vertical, 0,6; normal a 60° do zênite, 0,2 + 0,8·0,75 = 0,8.",
    "problemsSolved": [
      "Como evitar que as sombras fiquem pretas numa cena externa?",
      "Como fazer os objetos pegarem o azul de cima e o tom do solo por baixo?",
      "Como a iluminação ambiente pode acompanhar a mudança de horário do dia?"
    ],
    "whenToUse": [
      "Cenas externas, como complemento de uma luz direcional que faz o papel do sol.",
      "Preenchimento barato em web e mobile, com gradiente céu e chão.",
      "Ciclo de dia e noite em que o ambiente precisa mudar junto com o céu."
    ],
    "whenNotToUse": [
      "Interiores fechados sem nenhum termo de oclusão do céu.",
      "Quando a cena precisa de sombra nítida de uma fonte compacta, como o disco solar.",
      "Quando a cor rebatida entre objetos próximos é o efeito principal."
    ],
    "advantages": [
      "A versão de gradiente custa um produto escalar e uma interpolação por pixel.",
      "Dá direção ao preenchimento, ao contrário de uma luz ambiente constante.",
      "Uma única fonte mantém o ambiente coerente com o céu visível."
    ],
    "limitations": [
      "Sem oclusão, a luz vaza para dentro de salas e cavernas.",
      "Uma captura fica velha quando o céu muda e precisa ser refeita.",
      "Harmônicos esféricos de baixa ordem borram fontes pequenas e intensas e não servem para reflexos nítidos.",
      "Um HDRI que já contém o sol, somado a uma luz direcional, conta o sol duas vezes."
    ],
    "applications": [
      "Exteriores em jogos.",
      "Visualização arquitetônica em fachadas e terrenos.",
      "Visualizadores 3D de produto na web.",
      "Composição de CG sobre filmagens externas."
    ],
    "technologies": [
      "Unreal Engine",
      "Three.js",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "three.js HemisphereLight",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/HemisphereLight.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "// Céu e chão como dois hemisférios uniformes (irradiância em n = normal)\nconst sky = [0.45, 0.65, 1.0];\nconst ground = [0.2, 0.15, 0.1];\nconst up = [0, 1, 0];\nconst dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\n\nfunction skyLight(n, visibility = 1) {\n  const w = 0.5 + 0.5 * dot(n, up);\n  return sky.map((s, i) => visibility * (ground[i] + (s - ground[i]) * w));\n}\n\n// Confere o peso w integrando o cosseno sobre o hemisfério visível de n\nfunction skyFraction(n, steps = 400) {\n  let skySum = 0, total = 0;\n  for (let i = 0; i < steps; i++) {\n    const y = -1 + (2 * (i + 0.5)) / steps;\n    const r = Math.sqrt(1 - y * y);\n    for (let j = 0; j < steps; j++) {\n      const phi = (2 * Math.PI * (j + 0.5)) / steps;\n      const d = dot(n, [r * Math.cos(phi), y, r * Math.sin(phi)]);\n      if (d <= 0) continue;\n      total += d;\n      if (y > 0) skySum += d;\n    }\n  }\n  return skySum / total;\n}\n\nconst n = [Math.sqrt(3) / 2, 0.5, 0]; // 60 graus do zênite\nconst f = skyFraction(n); // esperado: 0,75\nconst ok = skyLight(n).every((e, i) =>\n  Math.abs(e - (ground[i] * (1 - f) + sky[i] * f)) < 0.005);\nconsole.assert(ok, \"skyLight diverge da integral\");\nconsole.log(skyLight(n), f.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione luz de céu à minha cena: cor do céu, cor do chão e vetor para cima como entradas, interpolados por 0,5 + 0,5·(n·cima) e multiplicados pelo albedo. Verifique que uma parede vertical recebe a média das duas cores.",
    "aiAdvancedPrompt": "Implemente luz de céu no renderizador. Entradas: cubemap HDR em espaço linear, intensidade, normal e direção de reflexão em espaço de mundo, rugosidade e visibilidade do céu entre 0 e 1. Projete o ambiente em 9 coeficientes de harmônicos esféricos por canal para o difuso e use mips pré-filtrados por rugosidade para o especular. Refaça os dados só quando o céu mudar. Critério: num ambiente branco uniforme de radiância 1, uma superfície Lambertiana de albedo 1 sem oclusão tem radiância de saída 1, com erro abaixo de 1%.",
    "aiKeywords": [
      "skylight",
      "hemisphere light",
      "sky lighting",
      "iluminação ambiente",
      "spherical harmonics",
      "sky occlusion",
      "environment capture"
    ],
    "aiCaveats": [
      "Calcule n·cima no mesmo espaço: normal em espaço de câmera com vetor cima de mundo faz a luz girar com a câmera.",
      "Interpole e some em espaço linear; misturar valores sRGB escurece os tons intermediários do gradiente.",
      "Defina se os coeficientes guardam radiância ou irradiância, para não aplicar o cosseno ou o 1/π duas vezes.",
      "HemisphereLight do Three.js não projeta sombra."
    ],
    "tags": [
      "iluminação",
      "luz",
      "atmosfera",
      "renderização",
      "web-3d"
    ],
    "references": [
      {
        "title": "Sky Lights in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/sky-lights-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "An Efficient Representation for Irradiance Environment Maps",
        "url": "https://cseweb.ucsd.edu/~ravir/papers/envmap/",
        "kind": "paper",
        "sourceName": "Ramamoorthi e Hanrahan, SIGGRAPH 2001",
        "verified": true
      },
      {
        "title": "HemisphereLight",
        "url": "https://threejs.org/docs/pages/HemisphereLight.html",
        "kind": "docs",
        "sourceName": "three.js",
        "verified": true
      }
    ]
  },
  {
    "slug": "skylight-occlusion",
    "name": "Skylight Occlusion",
    "ptName": "Oclusão da luz do céu",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Atenua a luz do céu em cada ponto conforme a fração do céu visível dali, escurecendo frestas, cantos e interiores que a sky light sozinha deixaria claros.",
    "technicalExplanation": "A sky light trata o céu como uma fonte distante que chega de todas as direções. Sem oclusão, todo ponto recebe o hemisfério inteiro. A irradiância correta é E = integral de L(ω) V(p,ω) cos θ dω, em que V vale 1 se o raio de p na direção ω escapa para o céu e 0 se bate em geometria. Com céu uniforme, E = π L vis, e vis = (1/π) integral de V cos θ dω fica entre 0 e 1. A bent normal guarda a direção média desobstruída e serve para consultar o céu onde ele de fato aparece. A diferença para o ambient occlusion de curto alcance é a escala: a visibilidade do céu precisa enxergar tetos, paredes e prédios. Calcular V por raios custa caro, por isso se usa bake em lightmap, distance fields ou o próprio sistema de GI.",
    "howItWorks": "1. Em cada ponto, lance direções no hemisfério da normal, com peso do cosseno. 2. Teste cada raio contra a cena: lightmapper, ray tracing ou distance fields. 3. A fração que escapa é a visibilidade. A média das direções livres, normalizada, é a bent normal. 4. No shading, consulte a luz do céu na direção da bent normal e multiplique pela visibilidade e pelo albedo difuso. Exemplo: no centro do fundo de um poço de raio 1 m e profundidade 3 m, vis = r²/(r² + d²) = 1/10. Com céu que daria 10 unidades em campo aberto, o fundo recebe 1. O restante da claridade real viria de rebotes nas paredes, que este termo não calcula.",
    "problemsSolved": [
      "Por que o interior da minha casa fica iluminado como se não tivesse teto?",
      "Como escurecer frestas e cantos que só recebem um pedaço do céu?",
      "Por que os objetos parecem chapados na sombra, iluminados apenas pelo ambiente?"
    ],
    "whenToUse": [
      "Cenas externas ou mistas com luz de céu ou mapa de ambiente como preenchimento.",
      "Arquitetura com varandas, becos e salas com aberturas, onde a abertura define a claridade.",
      "Iluminação dinâmica sem GI completa, usando distance fields para a oclusão em média escala."
    ],
    "whenNotToUse": [
      "Quando um path tracer ou uma GI já traça a visibilidade do céu: aplicar o termo de novo escurece em dobro.",
      "Estúdio ou cena sem contribuição de céu ou ambiente.",
      "Quando um AO curto em screen space já basta, como em um objeto isolado e convexo."
    ],
    "advantages": [
      "Recupera a leitura de profundidade em áreas sem sol direto.",
      "O valor pode ser pré-calculado e custa pouco no shading quando a cena é estática.",
      "Com bent normal, a cor e a direção do céu acompanham a abertura visível."
    ],
    "limitations": [
      "Não calcula rebotes, então interiores podem ficar pretos demais sem GI ou um mínimo artificial.",
      "Bake não reage a portas, destruição ou objetos que se movem.",
      "Resolução baixa de lightmap ou de distance field perde frestas finas e deixa vazar luz por paredes delgadas.",
      "Uma única bent normal representa mal um ponto com duas aberturas opostas: a média aponta para onde pode não haver céu."
    ],
    "applications": [
      "Iluminação de interiores que recebem luz por janelas.",
      "Mundos abertos com ciclo de dia e noite.",
      "Visualização arquitetônica com céu HDRI.",
      "Vegetação densa e desfiladeiros em terrenos."
    ],
    "aiBasicPrompt": "Adicione oclusão de céu ao meu renderer. Entrada: cena estática com posições, normais e uma luz de céu. Calcule por vértice a fração visível do céu com raios ponderados pelo cosseno e multiplique só a luz difusa do céu. Verifique: plano aberto dá 1 e base de parede longa e alta dá 0,5.",
    "aiAdvancedPrompt": "Implemente sky visibility com bent normal. Entradas: malha estática com normais, BVH da cena, mapa de ambiente linear, número de raios por ponto e distância máxima do raio. Saídas: por vértice ou texel, visibilidade em [0,1] e bent normal unitária no espaço do mundo. Use amostragem ponderada pelo cosseno e desloque a origem ao longo da normal para evitar auto-interseção. No shader, avalie a irradiância do céu na bent normal e multiplique pela visibilidade e por albedo/π, sem tocar em sol, emissivos ou luzes locais. Critérios: plano aberto = 1; fundo de poço com r=1 e d=3 = 0,1 com erro menor que 0,01 usando distância máxima maior que a distância até a borda do poço (√10 ≈ 3,16).",
    "aiCaveats": [
      "Bent normal em espaço de objeto ou tangente consultada como espaço do mundo gira a luz do céu junto com a malha.",
      "Distância máxima do raio curta demais ignora o teto e transforma o resultado em AO de contato.",
      "Aplicar a oclusão sobre luz direta ou sobre GI que já considera o céu escurece a cena duas vezes."
    ],
    "technologies": [
      "Unreal Engine",
      "Signed Distance Fields",
      "Lightmaps"
    ],
    "libraries": [
      {
        "name": "Unreal Engine",
        "ecosystem": "Unreal",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/sky-lights-in-unreal-engine"
      }
    ],
    "languages": [
      "JavaScript",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Visibilidade do céu no centro do fundo de um poço cilíndrico.\nfunction skyVisibility(radius, depth, samples) {\n  let open = 0;\n  for (let i = 0; i < samples; i++) {\n    // Amostra com peso do cosseno em torno da normal (0, 1, 0).\n    const u = (i + 0.5) / samples;\n    const sinT = Math.sqrt(u);\n    const cosT = Math.sqrt(1 - u);\n    // Altura em que o raio alcança a parede.\n    const hitHeight = radius * cosT / sinT;\n    if (hitHeight >= depth) open++;\n  }\n  return open / samples;\n}\n\nconst radius = 1;\nconst depth = 3;\nconst vis = skyVisibility(radius, depth, 1000);\nconst exact = radius ** 2 / (radius ** 2 + depth ** 2);\nconsole.assert(Math.abs(vis - exact) < 0.002, 'visibilidade incorreta');\n\nconst skyIrradiance = 10;\nconsole.log(vis, exact, skyIrradiance * vis);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "sky visibility",
      "sky occlusion",
      "bent normal",
      "distance field ambient occlusion",
      "sky light",
      "cosine-weighted sampling"
    ],
    "tags": [
      "iluminação",
      "renderização",
      "sombras",
      "luz",
      "geometria"
    ],
    "references": [
      {
        "title": "Sky Lights in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/sky-lights-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Distance Field Ambient Occlusion in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/distance-field-ambient-occlusion-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Practical Real-Time Strategies for Accurate Indirect Occlusion",
        "url": "https://www.activision.com/cdn/research/Practical_Real_Time_Strategies_for_Accurate_Indirect_Occlusion_NEW%20VERSION_COLOR.pdf",
        "kind": "paper",
        "sourceName": "Activision Research",
        "verified": true
      }
    ]
  },
  {
    "slug": "bent-normals",
    "name": "Bent Normals",
    "ptName": "Normais curvadas",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Direção média não ocluída em cada ponto da superfície. Substitui a normal na consulta da luz ambiente, para que ela venha do lado que está aberto.",
    "technicalExplanation": "A oclusão ambiente (AO) diz quanto do hemisfério está visível, mas não para onde fica a abertura. A bent normal guarda essa direção: b = normalize(∫ V(ω) ω (n·ω) dω), onde V vale 1 se o raio na direção ω escapa e 0 se bate em geometria. A difusa ambiente fica ≈ AO × irradiância(b), em vez de irradiância(n). Junto com um ângulo de abertura forma o bent cone; com AO ponderada por cosseno, cos α = √(1 − AO). É uma aproximação: resume toda a visibilidade em um único vetor e falha quando há duas aberturas separadas.",
    "howItWorks": "Em cada texel, vértice ou pixel, lance raios no hemisfério da normal ou procure o horizonte no depth buffer. Some as direções que escapam e normalize a soma. A fração que escapa é a AO. No shading, use b para ler o mapa de irradiância ou os harmônicos esféricos do céu e multiplique pela AO. Exemplo: uma parede alta cobre metade do hemisfério. Com amostras ponderadas por cosseno, AO = 0,5, b se afasta 32,5° da normal, para longe da parede, e o cone tem α = 45°.",
    "problemsSolved": [
      "Como fazer a luz do céu vir da abertura certa dentro de uma fresta?",
      "Como evitar que um canto receba a cor de um ambiente que a própria parede esconde?",
      "Como estimar se um reflexo aponta para um lado bloqueado da superfície?"
    ],
    "whenToUse": [
      "Objetos estáticos com cavidades, iluminados por céu ou mapa de ambiente direcional.",
      "Pipelines que já calculam AO por bake ou em espaço de tela e podem guardar mais uma direção.",
      "Oclusão especular aproximada, cruzando o bent cone com o lóbulo de reflexão."
    ],
    "whenNotToUse": [
      "Luz ambiente uniforme: a direção não muda o resultado e a AO basta.",
      "Malhas que deformam muito, em que a direção assada deixa de corresponder à geometria.",
      "Quando a visibilidade já é traçada por raios no próprio cálculo da luz."
    ],
    "advantages": [
      "Acrescenta direção à AO sem consulta extra ao mapa de ambiente: b só substitui n na leitura que já existia.",
      "A iluminação pode mudar em tempo real sem refazer o bake da geometria.",
      "O mesmo dado serve à difusa e à oclusão especular."
    ],
    "limitations": [
      "Um único vetor não representa duas aberturas opostas: a média pode apontar para o oclusor.",
      "Misturar espaços (tangente, objeto, mundo) entre o bake e o shader gira a luz ambiente sem gerar erro.",
      "A versão em espaço de tela não vê oclusores fora da tela ou atrás da superfície visível.",
      "Em 8 bits por canal ou com poucos raios aparecem faixas e ruído."
    ],
    "applications": [
      "Props e cenários assados para jogos",
      "Luz de céu em fendas de rochas, dobras de roupa e interiores de máquinas",
      "Oclusão especular em materiais PBR",
      "Oclusão indireta em espaço de tela junto do GTAO"
    ],
    "technologies": [
      "Texture baking",
      "Image-based lighting",
      "Screen-space ambient occlusion"
    ],
    "libraries": [
      {
        "name": "XeGTAO",
        "ecosystem": "DirectX 12 / HLSL",
        "url": "https://github.com/GameTechDev/XeGTAO"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Normal da superfície = +z. Uma parede alta bloqueia todo o lado x < 0.\nconst visible = (d) => d[0] >= 0;\nconst N = 256;\nlet sum = [0, 0, 0], open = 0;\nfor (let i = 0; i < N; i++) {\n  for (let j = 0; j < N; j++) {\n    // Amostra ponderada pelo cosseno (método de Malley).\n    const r = Math.sqrt((i + 0.5) / N);\n    const phi = (2 * Math.PI * (j + 0.5)) / N;\n    const d = [r * Math.cos(phi), r * Math.sin(phi), Math.sqrt(1 - r * r)];\n    if (!visible(d)) continue;\n    sum = sum.map((s, k) => s + d[k]);\n    open++;\n  }\n}\nconst ao = open / (N * N); // fração visível: 1 = aberto\nconst len = Math.hypot(...sum);\nconst bent = sum.map((s) => s / len);\nconst tiltDeg = (Math.acos(bent[2]) * 180) / Math.PI;\nconst coneDeg = (Math.acos(Math.sqrt(1 - ao)) * 180) / Math.PI;\nconsole.assert(Math.abs(ao - 0.5) < 0.01, \"AO\", ao);\nconsole.assert(Math.abs(tiltDeg - 32.48) < 0.2, \"desvio\", tiltDeg);\nconsole.assert(bent[0] > 0, \"b deve apontar para longe da parede\", bent);\nconsole.assert(Math.abs(coneDeg - 45) < 0.5, \"cone\", coneDeg);\nconsole.log({ ao, bent, tiltDeg, coneDeg });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione bent normals ao meu shader de luz ambiente. Entradas: normal n, textura de bent normal em espaço tangente, AO e mapa de irradiância. Saída: difusa = albedo × AO × irradiância(b). Critério: com textura plana (0,5, 0,5, 1) o resultado é igual ao uso de n.",
    "aiAdvancedPrompt": "Implemente um baker de bent normals e AO. Entradas: malha com UVs, resolução, número de raios por texel (padrão 256) e distância máxima em unidades de cena. Amostre o hemisfério com peso de cosseno, desloque a origem por um epsilon e acumule só as direções sem colisão. Saídas: b normalizada em espaço tangente e AO linear. Se nenhum raio escapar, grave b = n e AO = 0. Teste: um ponto junto a uma parede alta deve dar AO ≈ 0,5 e desvio ≈ 32,5° para longe dela.",
    "aiKeywords": [
      "bent normals",
      "average unoccluded direction",
      "bent cone",
      "ambient occlusion",
      "irradiance map",
      "specular occlusion",
      "texture baking"
    ],
    "aiCaveats": [
      "Confira o espaço de coordenadas e a convenção do canal verde (OpenGL ou DirectX) do baker e do shader.",
      "Não leia a textura como sRGB: é dado linear e precisa voltar para o intervalo de −1 a 1.",
      "Não aplique a AO duas vezes quando o mapa de ambiente já foi ocluído pelo motor."
    ],
    "tags": [
      "iluminação",
      "renderização",
      "luz",
      "pbr",
      "shaders",
      "texturas"
    ],
    "references": [
      {
        "title": "Practical Real-Time Strategies for Accurate Indirect Occlusion (Jimenez et al.)",
        "url": "https://www.activision.com/cdn/research/Practical_Real_Time_Strategies_for_Accurate_Indirect_Occlusion_NEW%20VERSION_COLOR.pdf",
        "kind": "paper",
        "sourceName": "Activision Research",
        "verified": true
      },
      {
        "title": "Bent Normals from Mesh",
        "url": "https://experienceleague.adobe.com/en/docs/substance-3d/bakers/bakers-settings/bent-normals-from-mesh",
        "kind": "docs",
        "sourceName": "Adobe Substance 3D",
        "verified": true
      },
      {
        "title": "mib_bent_normal_env",
        "url": "https://download.autodesk.com/global/docs/softimage2012/en_US/userguide/files/mentalray_mib_bent_normal_env.htm",
        "kind": "docs",
        "sourceName": "Autodesk",
        "verified": true
      }
    ]
  },
  {
    "slug": "spherical-harmonics",
    "name": "Spherical Harmonics",
    "ptName": "Harmônicos esféricos",
    "acronym": "SH",
    "categorySlug": "matematica-transversal",
    "conceptType": "metodo_matematico",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Base de funções sobre a esfera que resume a luz difusa de um ambiente em poucos coeficientes. Com 9 por canal de cor, a irradiância de qualquer normal sai de um polinômio curto.",
    "technicalExplanation": "Harmônicos esféricos (SH) formam uma base ortonormal na esfera, o análogo da série de Fourier. A banda l tem 2l+1 funções, e ir até l = L dá (L+1)² coeficientes. A projeção é L_lm = ∫ L(ω) Y_lm(ω) dω. A irradiância difusa é a convolução da luz com o cosseno recortado, que em SH vira um produto por banda: E(n) = Σ A_l L_lm Y_lm(n), com A0 = π, A1 = 2π/3 e A2 = π/4. Esse filtro passa-baixa quase apaga as bandas acima de 2. Por isso 9 coeficientes por canal (27 números em RGB) bastam, com erro médio abaixo de 3% da intensidade total da luz para qualquer iluminação distante fisicamente válida. A conta supõe luz distante, superfície lambertiana e não calcula oclusão.",
    "howItWorks": "1) Para cada texel do mapa de ambiente, calcule a direção ω e o ângulo sólido dω. 2) Acumule L_lm += cor × Y_lm(ω) × dω nos 9 termos. 3) Multiplique cada banda por A_l. 4) No shader, avalie as 9 bases na normal, some e multiplique por albedo/π. Exemplo: um ambiente branco uniforme de radiância 1 dá L00 = 0,282095 × 4π ≈ 3,5449 e zero nos demais. Então E = π × 3,5449 × 0,282095 ≈ 3,1416 para toda normal, e uma superfície de albedo 0,5 reflete radiância 0,5.",
    "problemsSolved": [
      "Como iluminar um objeto difuso com o céu inteiro sem amostrar centenas de direções por pixel?",
      "Como guardar a luz ambiente de muitos pontos da cena em poucos números?"
    ],
    "whenToUse": [
      "Luz ambiente difusa vinda de céu ou mapa HDR",
      "Sondas de luz espalhadas pela cena, interpoladas em objetos dinâmicos",
      "Quando é preciso misturar ou somar iluminações com baixo custo"
    ],
    "whenNotToUse": [
      "Reflexos especulares nítidos, que exigem altas frequências",
      "Sombras duras ou fontes pequenas e muito intensas",
      "Luzes próximas cuja direção muda ao longo do objeto"
    ],
    "advantages": [
      "9 coeficientes por canal substituem um cubemap de irradiância",
      "Projeção e interpolação são lineares: basta somar coeficientes",
      "Avaliação sem acesso a textura"
    ],
    "limitations": [
      "Uma luz direcional em L2 erra: com intensidade 1, dá 1,0625 de frente, 0,0625 nas costas e cerca de -0,04 perto de 122°",
      "Fontes HDR intensas causam ringing e valores negativos; janelamento reduz o efeito e borra a luz",
      "A sonda não sabe de paredes: interpolar entre lados opostos vaza luz"
    ],
    "applications": [
      "Sondas de luz em jogos",
      "Luz do céu em motores de render",
      "Iluminação de objetos virtuais em realidade aumentada",
      "Transferência de radiância pré-computada"
    ],
    "aiBasicPrompt": "Escreva uma função que projete um mapa de ambiente equiretangular linear em 9 coeficientes SH por canal e outra que devolva a irradiância para uma normal unitária. Teste: ambiente branco de radiância 1 deve dar irradiância π em qualquer normal, com erro menor que 1%.",
    "aiAdvancedPrompt": "Implemente luz ambiente difusa com SH L2. Entrada: imagem equiretangular HDR em espaço linear e a convenção de eixos da cena. Saída: 9 vetores RGB e uma função GLSL que receba a normal no mesmo espaço da projeção. Pondere cada texel por dω = (2π/largura)(π/altura) sin θ. Aplique A = π, 2π/3, π/4 uma única vez e documente se os coeficientes guardados já o incluem. Multiplique por albedo/π. Verifique: ambiente uniforme 1 dá E = π; luz direcional de intensidade 1 dá E = 1,0625 na direção da luz e 0,0625 na oposta.",
    "aiCaveats": [
      "Projeção e avaliação precisam da mesma ordem de coeficientes, sinais e eixo vertical; as fórmulas do artigo usam z como eixo polar",
      "Aplicar A_l ou 1/π duas vezes, ou esquecer, muda o brilho",
      "Somar texels sem o fator sin θ superestima os polos",
      "Projetar valores em sRGB em vez de lineares distorce a irradiância"
    ],
    "technologies": [
      "WebGL",
      "GLSL",
      "HDR"
    ],
    "libraries": [
      {
        "name": "prefilter.c (Ramamoorthi e Hanrahan)",
        "ecosystem": "C",
        "url": "https://cseweb.ucsd.edu/~ravir/papers/envmap/prefilter.c"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "C"
    ],
    "codeExample": "// Bases SH reais até l = 2, n = [x, y, z] unitário\nconst basis = ([x, y, z]) => [\n  0.282095,\n  0.488603 * y, 0.488603 * z, 0.488603 * x,\n  1.092548 * x * y, 1.092548 * y * z,\n  0.315392 * (3 * z * z - 1),\n  1.092548 * x * z, 0.546274 * (x * x - y * y),\n];\n// Fator do cosseno recortado por banda: A0, A1, A2\nconst A = [Math.PI, 2 * Math.PI / 3, Math.PI / 4];\nconst band = (i) => (i === 0 ? 0 : i < 4 ? 1 : 2);\n\n// Projeta uma luz direcional de intensidade 1 vinda de +z\nconst L = basis([0, 0, 1]);\n\nconst irradiance = (n) =>\n  basis(n).reduce((sum, Y, i) => sum + A[band(i)] * L[i] * Y, 0);\n\nconst front = irradiance([0, 0, 1]);\nconst back = irradiance([0, 0, -1]);\nconst side = irradiance([1, 0, 0]);\nconsole.assert(Math.abs(front - 1.0625) < 1e-4, \"frente\");\nconsole.assert(Math.abs(back - 0.0625) < 1e-4, \"costas\");\nconsole.assert(Math.abs(side - 0.09375) < 1e-4, \"lado\");\nconsole.log(front.toFixed(4), back.toFixed(4), side.toFixed(4));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "SH",
      "L2 irradiance",
      "Ramamoorthi",
      "spherical harmonics",
      "light probe",
      "irradiance environment map"
    ],
    "tags": [
      "matemática",
      "iluminação",
      "renderização",
      "luz",
      "hdr"
    ],
    "references": [
      {
        "title": "An Efficient Representation for Irradiance Environment Maps",
        "url": "https://cseweb.ucsd.edu/~ravir/papers/envmap/index.html",
        "kind": "paper",
        "sourceName": "UC San Diego",
        "verified": true
      },
      {
        "title": "Stupid Spherical Harmonics (SH) Tricks",
        "url": "https://www.ppsloan.org/publications/StupidSH36.pdf",
        "kind": "paper",
        "sourceName": "Peter-Pike Sloan",
        "verified": true
      }
    ]
  },
  {
    "slug": "hdri-lighting",
    "name": "HDRI Lighting",
    "ptName": "Iluminação por HDRI",
    "acronym": "HDRI",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Iluminar uma cena com um panorama 360° em alto alcance dinâmico, fotografado de um lugar real, que guarda a intensidade do céu, do sol e das lâmpadas.",
    "technicalExplanation": "O panorama é um mapa de radiância: cada pixel guarda a luz linear que chega de uma direção. Só serve para iluminar se as fontes mais fortes não estourarem e se nada for tone mapeado. Em equiretangular, o ângulo sólido do pixel é dΩ = (2π/W)(π/H) sin θ, com θ medido do zênite, então os pixels dos polos pesam menos. A foto é relativa: para ter valores físicos, mede-se a iluminância E no local e escala-se o mapa por k = E medida / E do mapa, com E = Σ L cos θ dΩ no hemisfério superior. O uso no shader, com a integral pré-filtrada, é o Image-Based Lighting.",
    "howItWorks": "1. Em tripé e modo manual, fotografe em RAW os ângulos do panorama com 30% de sobreposição.\n2. Em cada ângulo, faça bracketing: 7 fotos a 2 EV cobrem 12 EV a mais que uma só.\n3. Una as exposições em linear, dividindo o valor pelo tempo: 0,8 em 1/100 s e 0,2 em 1/400 s dão ambos 80.\n4. Se o sol estourar, fotografe-o à parte com filtro ND forte e compense o filtro.\n5. Costure em equiretangular, nivele e salve em EXR de 32 bits.\n6. Calibre: se o mapa soma E = 2 e o luxímetro marcou 80000 lux, k = 40000.",
    "problemsSolved": [
      "Como fazer um objeto 3D parecer iluminado pelo mesmo ambiente de uma foto real?",
      "Como reproduzir a luz de um céu ou estúdio sem posicionar dezenas de lâmpadas?"
    ],
    "whenToUse": [
      "Visualização de produto e arquitetura que precisa de luz natural plausível",
      "Composição de CG sobre filmagem, com o panorama capturado no set",
      "Referência para comparar materiais sob condições de luz conhecidas"
    ],
    "whenNotToUse": [
      "Interiores em que o objeto anda perto de lâmpadas e a luz muda com a posição",
      "Ciclo dia e noite contínuo, que pede céu procedural",
      "Direção de arte que exige controlar cada fonte separadamente"
    ],
    "advantages": [
      "Traz cor, direção e intensidade da luz real em um único arquivo",
      "Reflexos e iluminação saem da mesma fonte e ficam coerentes",
      "Capturas prontas trocam o clima da cena sem remontar luzes"
    ],
    "limitations": [
      "A luz é tratada como vinda do infinito: não há paralaxe nem queda com a distância",
      "Sol estourado na captura gera sombras fracas e exposição errada",
      "Sozinho não projeta sombras em tempo real; o sol costuma virar uma luz direcional extraída",
      "Pessoas, folhas e nuvens em movimento criam fantasmas na fusão e na costura"
    ],
    "applications": [
      "Fotografia virtual de produtos",
      "VFX com integração de CG em live action",
      "Renderização arquitetônica externa",
      "Cenários de produção virtual"
    ],
    "technologies": [
      "OpenEXR",
      "PTGui",
      "RawTherapee"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "// Calibra um panorama equiretangular pela iluminância medida no chão.\nconst W = 64, H = 32;\nconst dTheta = Math.PI / H, dPhi = (2 * Math.PI) / W;\n\n// Iluminância sobre um plano horizontal: soma L * cos * dOmega no hemisfério superior.\nfunction illuminance(lum) {\n  let E = 0;\n  for (let y = 0; y < H / 2; y++) {\n    const theta = (y + 0.5) * dTheta; // 0 = zênite\n    const weight = Math.cos(theta) * Math.sin(theta) * dTheta * dPhi;\n    for (let x = 0; x < W; x++) E += lum[y * W + x] * weight;\n  }\n  return E;\n}\n\nconst sky = new Float32Array(W * H).fill(1);\nconsole.assert(Math.abs(illuminance(sky) - Math.PI) < 0.01, \"céu uniforme deve dar pi\");\n\nconst measuredLux = 12000; // lido no luxímetro durante a captura\nconst k = measuredLux / illuminance(sky);\nconst calibrated = sky.map((v) => v * k);\nconsole.assert(Math.abs(illuminance(calibrated) - measuredLux) < 1, \"calibração\");\nconsole.log(\"escala k =\", k.toFixed(1), \"cd/m2 por unidade\");\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione iluminação por HDRI à cena. Entrada: arquivo .hdr ou .exr equiretangular linear. Use-o como ambiente e fundo, com controles de exposição e rotação. Critério: ao girar o mapa, reflexos e luz giram juntos e uma esfera cromada mostra o panorama.",
    "aiAdvancedPrompt": "Implemente a preparação de um HDRI equiretangular linear para renderização. Entradas: imagem float W x H e a iluminância medida em lux (opcional). Calcule E = Σ Y cos θ sin θ Δθ Δφ no hemisfério superior e escale o mapa por k = lux / E. Extraia o sol: pixels acima de um limiar parametrizável viram uma luz direcional com direção ponderada por luminância e ângulo sólido, e são removidos do mapa para não contar duas vezes. Saídas: mapa calibrado, direção e iluminância do sol. Critério: um mapa uniforme de valor 1 dá E ≈ π e a soma sol mais resto conserva E.",
    "aiKeywords": [
      "HDRI",
      "equirectangular",
      "light probe image",
      "radiance map",
      "exposure bracketing",
      "environment map",
      "HDR panorama",
      "photometric calibration"
    ],
    "aiCaveats": [
      "Não aplicar sRGB nem tone mapping ao carregar o mapa; ele é linear e o tone mapping vem no fim",
      "Somar as linhas sem o fator sin θ superestima os polos",
      "Half float tem máximo 65504: um sol calibrado em cd/m2 estoura, então guarde a escala à parte",
      "Manter o sol no mapa e criar uma luz direcional duplica a energia"
    ],
    "tags": [
      "iluminação",
      "hdr",
      "pbr",
      "renderização",
      "luz"
    ],
    "references": [
      {
        "title": "Recovering High Dynamic Range Radiance Maps from Photographs",
        "url": "https://www.pauldebevec.com/Research/HDR/",
        "kind": "paper",
        "sourceName": "Debevec e Malik, SIGGRAPH 97",
        "verified": true
      },
      {
        "title": "How to Create High Quality HDR Environments",
        "url": "https://blog.polyhaven.com/?p=126",
        "kind": "article",
        "sourceName": "Poly Haven",
        "verified": true
      }
    ]
  },
  {
    "slug": "directional-light",
    "name": "Directional Light",
    "ptName": "Luz direcional",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Fonte de luz tratada como infinitamente distante: todos os pontos recebem raios paralelos, na mesma direção e com a mesma intensidade. É o modelo usual para o sol e a lua.",
    "technicalExplanation": "A luz é definida por uma direção, uma cor e uma intensidade. A posição não importa e não há queda com o inverso do quadrado da distância. Em cada ponto, a iluminância é E = E⊥ · max(0, n·l), onde n é a normal, l o vetor unitário da superfície para a luz e E⊥ a iluminância num plano perpendicular aos raios, em lux. O sol direto fica na ordem de 100 000 lux. No modelo ideal a fonte é um delta: não tem área, gera sombras duras e um raio aleatório nunca a acerta. Para sombra, basta lançar o raio na direção l ou rasterizar um shadow map com projeção ortográfica.",
    "howItWorks": "1. Normalize o vetor l, da superfície para a luz. Ele é o mesmo na cena inteira.\n2. Calcule cos = max(0, n·l).\n3. Teste a sombra na direção l.\n4. Multiplique a BRDF por E⊥, cos e visibilidade.\nExemplo: E⊥ = 100 000 lux e sol a 60° do zênite dão 50 000 lux num piso horizontal. Com superfície difusa de albedo 0,5, a luminância é 0,5 / π · 50 000 ≈ 7 958 cd/m².",
    "problemsSolved": [
      "Como iluminar uma cena externa inteira como se fosse o sol, sem que o brilho mude de um lado para o outro?",
      "Como fazer todas as sombras caírem na mesma direção?"
    ],
    "whenToUse": [
      "Sol ou lua em cenas externas.",
      "Luz principal que precisa ser uniforme em um cenário grande.",
      "Entrada de sol por janelas, combinada com luz de céu ou iluminação indireta."
    ],
    "whenNotToUse": [
      "Lâmpadas, velas, faróis e outras fontes próximas, que pedem point, spot ou area light.",
      "Luz difusa de céu nublado, mais bem representada por sky light ou HDRI.",
      "Quando a penumbra larga de uma fonte grande é essencial para o resultado."
    ],
    "advantages": [
      "Custo de shading baixo e constante por pixel, sem distância nem atenuação.",
      "Controle simples: direção, cor e intensidade.",
      "A sombra usa projeção ortográfica, sem a distorção de perspectiva da câmera da luz."
    ],
    "limitations": [
      "O shadow map precisa de um volume ortográfico finito. Cobrir um mundo grande com um só mapa gera sombras serrilhadas, daí o uso de cascatas.",
      "O modelo ideal produz penumbra zero. O sol real tem cerca de 0,53° de diâmetro aparente, o que dá uns 9 cm de penumbra a 10 m do objeto que projeta a sombra.",
      "Sozinha, deixa pretas as faces opostas e as áreas em sombra: falta céu e luz indireta.",
      "Em interiores, falhas no shadow map ou na geometria deixam o sol vazar por paredes e tetos."
    ],
    "applications": [
      "Sol em jogos de mundo aberto.",
      "Visualização arquitetônica com estudo de insolação.",
      "Ciclo de dia e noite em tempo real.",
      "Luz principal em visualizadores 3D de produtos."
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Unreal Engine",
      "Filament"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++ / Android / Web",
        "url": "https://google.github.io/filament/main/filament.html"
      }
    ],
    "languages": [
      "JavaScript",
      "C++",
      "GLSL"
    ],
    "codeExample": "// l aponta da superfície para a luz. A posição do ponto não entra na conta.\nconst normalize = (v) => {\n  const len = Math.hypot(...v);\n  return v.map((x) => x / len);\n};\nconst dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\n\n// lux: iluminância num plano perpendicular aos raios\nfunction shade(normal, toLight, lux, albedo) {\n  const cos = Math.max(0, dot(normalize(normal), normalize(toLight)));\n  const illuminance = lux * cos;\n  const luminance = (albedo / Math.PI) * illuminance; // Lambert, cd/m²\n  return { illuminance, luminance };\n}\n\nconst toSun = [Math.sin(Math.PI / 3), Math.cos(Math.PI / 3), 0]; // 60° do zênite\nconst floor = shade([0, 1, 0], toSun, 100000, 0.5);\nconst underside = shade([0, -1, 0], toSun, 100000, 0.5);\n\nconsole.assert(Math.abs(floor.illuminance - 50000) < 1e-6);\nconsole.assert(Math.round(floor.luminance) === 7958);\nconsole.assert(underside.luminance === 0);\nconsole.log(floor, underside);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione uma luz direcional para o sol na minha cena. Entradas: direção, cor e intensidade. Use o mesmo vetor l em todos os pontos, sem atenuação por distância. Critério: mover um objeto sem girá-lo não muda o brilho difuso dele fora de sombra.",
    "aiAdvancedPrompt": "Implemente uma luz direcional PBR no meu renderer. Entradas: azimute e elevação em graus, cor linear e iluminância perpendicular em lux. Converta os ângulos em um vetor unitário l no espaço usado pelas normais. Calcule luminância = BRDF · E⊥ · max(0, n·l) · visibilidade, com exposição antes do tone mapping. Para sombras, use projeção ortográfica ajustada ao frustum da câmera, com cascatas se o alcance for grande, e bias configurável. Critério: piso horizontal com sol a 60° do zênite recebe metade da iluminância do sol a pino.",
    "aiKeywords": [
      "sun light",
      "parallel light",
      "directional light",
      "luz direcional",
      "distant light",
      "lux",
      "orthographic shadow map"
    ],
    "aiCaveats": [
      "Confira o sinal do vetor: muitas APIs guardam a direção da luz para a cena, e o shading usa o oposto.",
      "n e l precisam estar no mesmo espaço (mundo ou câmera), senão a luz gira junto com a câmera.",
      "Intensidade em lux exige exposição coerente. Um valor de 100 000 sem exposição estoura a imagem em branco.",
      "Se a engine orienta a luz por rotação, mover o objeto de luz não muda o shading. Se usa posição e alvo, como o Three.js, mover só um dos dois muda a direção; mover ambos juntos, não."
    ],
    "tags": [
      "iluminação",
      "luz",
      "renderização",
      "sombras",
      "pbr"
    ],
    "references": [
      {
        "title": "12.3 Distant Lights (PBR Book, 4ª ed.)",
        "url": "https://pbr-book.org/4ed/Light_Sources/Distant_Lights",
        "kind": "docs",
        "sourceName": "Physically Based Rendering",
        "verified": true
      },
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/main/filament.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      },
      {
        "title": "Using Physical Lighting Units in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-physical-lighting-units-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "analytic-light-types",
    "name": "Point, Spot, Rect & Area Lights",
    "ptName": "Luzes analíticas: pontual, spot, retangular e de área",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Fontes de luz descritas por fórmulas: a pontual emite de um ponto, a spot restringe a um cone e as de área emitem de uma superfície com tamanho.",
    "technicalExplanation": "Uma luz analítica tem posição, forma e potência conhecidas, então o shader calcula sua contribuição sem procurá-la na cena. Na pontual, a iluminância é E = I·cos(θ)/d², com I em candelas e I = Φ/(4π) para um fluxo Φ em lúmens emitido em todas as direções. A spot multiplica E por um fator angular que vai de 1 no cone interno a 0 no externo. A luz de área soma a contribuição de toda a superfície: o destaque especular ganha o formato da fonte e a penumbra cresce com o tamanho. Um retângulo difuso de uma face tem luminância L = Φ/(π·A). Longe da fonte, ela se aproxima de um ponto. Sombras não vêm de graça: exigem shadow map ou raios.",
    "howItWorks": "1. Calcule o vetor da superfície até a luz e a distância d. 2. Aplique 1/d², com um mínimo para d e, em tempo real, uma janela clamp(1 - (d/r)⁴, 0, 1)² que zera a luz no raio r. 3. Na spot, compare o cosseno do ângulo com o eixo aos cossenos interno e externo. 4. Multiplique pela BRDF e por max(n·l, 0). 5. Na retangular, integre sobre o polígono, em geral com LTC, ou amostre pontos e trace raios. Exemplo: uma lâmpada de 800 lm tem I = 800/(4π) ≈ 63,7 cd. A 2 m, de frente, E ≈ 15,9 lux. A 4 m, E ≈ 4 lux.",
    "problemsSolved": [
      "Como iluminar uma cena com lâmpadas, lanternas e janelas?",
      "Como fazer um painel luminoso deixar um reflexo retangular em um piso polido?"
    ],
    "whenToUse": [
      "Fontes pequenas como velas e lâmpadas: luz pontual.",
      "Lanternas, faróis e refletores de palco: spot.",
      "Janelas, softboxes e painéis em que o formato do reflexo importa: luz retangular ou de área."
    ],
    "whenNotToUse": [
      "Sol: use uma luz direcional, sem queda com a distância.",
      "Céu ou ambiente completo: use HDRI ou iluminação baseada em imagem.",
      "Milhares de malhas emissivas pequenas: amostragem de muitas luzes escala melhor."
    ],
    "advantages": [
      "Custo previsível por luz e por pixel.",
      "Controle direto de posição, cor e intensidade por artistas.",
      "Unidades fotométricas permitem usar valores de lâmpadas reais."
    ],
    "limitations": [
      "O custo cresce com o número de luzes por pixel sem culling em tiles ou clusters.",
      "1/d² diverge perto da fonte e precisa de um limite mínimo, na unidade da cena.",
      "No three.js, RectAreaLight não projeta sombras e só funciona com MeshStandardMaterial e MeshPhysicalMaterial.",
      "A janela de raio corta energia que a física ainda entregaria."
    ],
    "applications": [
      "Iluminação de interiores em jogos",
      "Visualização arquitetônica",
      "Lanternas e faróis",
      "Iluminação de produto em configuradores 3D"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "WGSL"
    ],
    "libraries": [
      {
        "name": "three.js",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/RectAreaLight.html"
      },
      {
        "name": "Filament",
        "ecosystem": "C++",
        "url": "https://github.com/google/filament"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL",
      "C++"
    ],
    "codeExample": "// Iluminância (lux) de uma luz spot sobre uma superfície\nfunction spotIlluminance(intensity, dist, cosSurface, cosAxis, inner, outer, radius) {\n  const window = Math.max(1 - (dist / radius) ** 4, 0) ** 2;\n  const falloff = window / Math.max(dist * dist, 0.0001);\n  const cosIn = Math.cos(inner);\n  const cosOut = Math.cos(outer);\n  const t = Math.min(Math.max((cosAxis - cosOut) / (cosIn - cosOut), 0), 1);\n  return intensity * falloff * t * t * Math.max(cosSurface, 0);\n}\n\nconst intensity = 800 / (4 * Math.PI); // lâmpada de 800 lm, em candelas\nconst near = spotIlluminance(intensity, 2, 1, 1, 0.3, 0.5, 100);\nconst far = spotIlluminance(intensity, 4, 1, 1, 0.3, 0.5, 100);\nconst outside = spotIlluminance(intensity, 2, 1, Math.cos(0.6), 0.3, 0.5, 100);\n\nconsole.assert(Math.abs(near - 15.9) < 0.1, \"a 2 m: cerca de 15,9 lux\");\nconsole.assert(Math.abs(near / far - 4) < 0.01, \"dobrar a distância divide por 4\");\nconsole.assert(outside === 0, \"fora do cone não há luz\");\nconsole.log(near.toFixed(2), far.toFixed(2), outside);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione à cena uma luz pontual, uma spot e uma retangular. Exponha posição, cor, intensidade e, na spot, os ângulos interno e externo. Critério: dobrar a distância reduz a iluminância a um quarto e nada é iluminado fora do cone externo.",
    "aiAdvancedPrompt": "Implemente em shader luzes pontual, spot e retangular. Entradas: posição, normal, BRDF, fluxo em lúmens, raio de alcance, cossenos dos cones, quatro vértices do retângulo. Use I = Φ/(4π), queda 1/max(d², 0,0001) em metros, janela clamp(1 - (d/r)⁴, 0, 1)², fator angular quadrático e LTC para o retângulo. Saída: radiância linear antes do tone mapping. Verifique: 800 lm a 2 m em incidência normal dão cerca de 15,9 lux; a contribuição é zero em d ≥ r; o retângulo não emite pela face de trás.",
    "aiKeywords": [
      "point light",
      "spot light",
      "rect light",
      "area light",
      "inverse-square law",
      "luminous intensity",
      "light attenuation"
    ],
    "aiCaveats": [
      "Posições e normal precisam estar no mesmo espaço (mundo ou view).",
      "A queda em candelas e lux supõe distância em metros. Cena em centímetros erra por um fator de 10000.",
      "Compare cossenos na spot: o cosseno do cone interno é maior que o do externo.",
      "No three.js com WebGLRenderer, RectAreaLight exige RectAreaLightUniformsLib.init()."
    ],
    "tags": [
      "iluminação",
      "luz",
      "renderização",
      "pbr",
      "sombras"
    ],
    "references": [
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/main/filament.html",
        "kind": "docs",
        "sourceName": "Google",
        "verified": true
      },
      {
        "title": "Point Lights (PBR Book, 4th ed.)",
        "url": "https://pbr-book.org/4ed/Light_Sources/Point_Lights",
        "kind": "docs",
        "sourceName": "Physically Based Rendering",
        "verified": true
      },
      {
        "title": "RectAreaLight",
        "url": "https://threejs.org/docs/pages/RectAreaLight.html",
        "kind": "docs",
        "sourceName": "three.js",
        "verified": true
      }
    ]
  },
  {
    "slug": "ltc-area-lights",
    "name": "LTC Area Lights",
    "ptName": "Luzes de Área com Cossenos Linearmente Transformados",
    "acronym": "LTC",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Calcula em tempo real o brilho especular e difuso de luzes poligonais, sem amostragem, deformando um lóbulo de cosseno para imitar a BRDF.",
    "technicalExplanation": "O sombreamento de uma luz poligonal é a integral da BRDF sobre o polígono esférico visto do ponto. Para GGX não há solução fechada. O LTC parte do cosseno recortado, que Lambert já integra em polígonos, e aplica uma matriz 3x3 M que o estica e inclina até parecer a BRDF. Invariante central: integrar o LTC sobre o polígono P dá o mesmo que integrar o cosseno sobre M⁻¹P. As matrizes são ajustadas antes, por rugosidade e ângulo de visão, e guardadas em texturas. O resultado é sem ruído, mas o ajuste da BRDF é aproximado e não há sombra: a visibilidade da luz precisa de outra técnica. O custo cresce com o número de arestas e de luzes por pixel.",
    "howItWorks": "1) Ler M⁻¹ na tabela por rugosidade e ângulo de visão (a referência usa 64x64). 2) Levar os vértices à base local do ponto e multiplicar por M⁻¹. 3) Recortar o polígono no horizonte z = 0. 4) Normalizar os vértices e somar por aresta: arco em radianos vezes z da normal do arco, tudo dividido por 2π. 5) Escalar por radiância, cor e o termo de Fresnel tabelado. Exemplo: quadrado de lado 2 a 1 unidade acima do ponto dá 0,554 com M identidade (difuso) e 0,831 com M⁻¹ = diag(2, 2, 1), um lóbulo mais concentrado.",
    "problemsSolved": [
      "Como fazer o reflexo de um painel de luz retangular ter o formato certo no piso brilhante?",
      "Como iluminar com uma janela ou um letreiro em tempo real sem ruído de amostragem?"
    ],
    "whenToUse": [
      "Painéis, janelas, telas e tubos visíveis em materiais GGX",
      "Poucas luzes grandes perto de superfícies brilhantes",
      "Visualização de arquitetura e de produto em WebGL ou WebGPU"
    ],
    "whenNotToUse": [
      "A sombra suave correta é o efeito principal e não há solução de sombra separada",
      "Centenas de luzes afetam o mesmo pixel",
      "A fonte é pequena ou distante e uma luz pontual basta"
    ],
    "advantages": [
      "Sem ruído e sem acumulação temporal",
      "Reflexo alongado em ângulos rasantes e resposta à rugosidade",
      "Difuso e especular saem do mesmo código de integração"
    ],
    "limitations": [
      "Não calcula oclusão: a luz atravessa objetos sem um sistema de sombras",
      "O ajuste cobre uma BRDF específica; anisotropia ou outro modelo pede novas tabelas",
      "Luz texturizada usa uma textura pré-filtrada e é só uma aproximação",
      "acos com pouca precisão gera anéis em luzes intensas sobre superfícies lisas"
    ],
    "applications": [
      "Softboxes em configuradores de produto",
      "Janelas e luminárias em cenas de interior",
      "Telas e letreiros neon em jogos",
      "Luzes de linha e disco, em extensões do método"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "HLSL"
    ],
    "libraries": [
      {
        "name": "Three.js RectAreaLight",
        "ecosystem": "JavaScript",
        "url": "https://github.com/mrdoob/three.js/blob/dev/src/lights/RectAreaLight.js"
      },
      {
        "name": "ltc_code",
        "ecosystem": "GLSL / WebGL",
        "url": "https://github.com/selfshadow/ltc_code"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Form factor LTC de um quadrado visto do ponto (0,0,0), normal +z\nconst dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\nconst unit = (v) => v.map((c) => c / Math.hypot(...v));\nconst mul = (m, v) => m.map((row) => dot(row, v));\n\n// Parcela z de uma aresta: ângulo do arco vezes z da normal do arco\nfunction edge(a, b) {\n  const nz = a[0] * b[1] - a[1] * b[0];\n  const c = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], nz];\n  return Math.acos(dot(a, b)) * (nz / Math.hypot(...c));\n}\n\n// Sem recorte no horizonte: exige todos os vértices com z > 0\nfunction ltc(minv, quad) {\n  const v = quad.map((p) => unit(mul(minv, p)));\n  const sum = v.reduce((s, a, i) => s + edge(a, v[(i + 1) % v.length]), 0);\n  return Math.max(0, sum / (2 * Math.PI));\n}\n\nconst quad = [[-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]];\nconst difuso = ltc([[1, 0, 0], [0, 1, 0], [0, 0, 1]], quad);\nconst estreito = ltc([[2, 0, 0], [0, 2, 0], [0, 0, 1]], quad);\nconsole.assert(Math.abs(difuso - 0.5541) < 1e-4, \"difuso\");\nconsole.assert(Math.abs(estreito - 0.8310) < 1e-4, \"estreito\");\nconsole.log(difuso.toFixed(4), estreito.toFixed(4));\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente uma luz de área retangular com LTC no meu shader PBR. Entradas: 4 vértices, radiância, rugosidade, F0, normal e direção de visão. Saída: difuso mais especular. Valide que o reflexo fica mais nítido quando a rugosidade diminui.",
    "aiAdvancedPrompt": "Implemente LTC para luzes quadriláteras com GGX a partir das tabelas do repositório selfshadow/ltc_code. Entradas: vértices em espaço de mundo, N, V, P, rugosidade, F0 e radiância em RGB linear. Use a parametrização de UV e a escala e o bias de meio texel do código de referência, monte a base com T1 = normalize(V - N·dot(N,V)), recorte no horizonte e trate uma ou duas faces. Aceite se o difuso de um quadrado de lado 2 a distância 1, com radiância e albedo 1, der 0,554 e se o especular concordar visualmente com um render Monte Carlo sem sombras.",
    "aiKeywords": [
      "linearly transformed cosines",
      "LTC",
      "polygonal light",
      "area light",
      "GGX",
      "lookup table",
      "horizon clipping",
      "form factor"
    ],
    "aiCaveats": [
      "Misturar vértices em mundo e N ou V em espaço de vista gera brilho no lugar errado",
      "Ordem dos vértices invertida apaga a luz de uma face",
      "Pular o recorte no horizonte escurece superfícies perto da luz",
      "Tabelas de fontes diferentes usam parametrização e normalização diferentes; não as misture"
    ],
    "tags": [
      "iluminação",
      "shaders",
      "pbr",
      "renderização",
      "luz",
      "web-3d"
    ],
    "references": [
      {
        "title": "Real-Time Polygonal-Light Shading with Linearly Transformed Cosines",
        "url": "https://eheitzresearch.wordpress.com/415-2/",
        "kind": "paper",
        "sourceName": "Eric Heitz",
        "verified": true
      },
      {
        "title": "LTC reference implementation",
        "url": "https://github.com/selfshadow/ltc_code",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      },
      {
        "title": "Real-Time Area Lighting: a Journey from Research to Production",
        "url": "https://www.advances.realtimerendering.com/s2016/s2016_ltc_rnd.pdf",
        "kind": "article",
        "sourceName": "SIGGRAPH 2016 Advances in Real-Time Rendering",
        "verified": true
      }
    ]
  },
  {
    "slug": "ies-light-profiles",
    "name": "IES Light Profiles",
    "ptName": "Perfis fotométricos IES",
    "acronym": "IES",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Arquivos com a intensidade medida de uma luminária em cada direção, usados pelo renderizador para dar à luz o formato do aparelho real.",
    "technicalExplanation": "Um arquivo IES (formato ANSI/IES LM-63) é um texto com uma tabela de intensidade em candelas por ângulo vertical e horizontal, medida em goniofotômetro. No tipo C, o mais comum em arquitetura, o ângulo vertical 0° aponta para baixo. O renderizador trata a fonte como um ponto com intensidade I(θ, φ): a iluminância é E = I(θ, φ) · cos(α) / d², onde α é o ângulo de incidência na superfície. O fluxo total é a integral de I · sin(θ) em θ e φ. Na GPU, a tabela vira um perfil 1D (simetria axial) ou uma textura 2D, e o custo extra é uma consulta por luz e por pixel. O perfil é medido no campo distante, então perde precisão muito perto de luminárias grandes.",
    "howItWorks": "1) Ler o cabeçalho: fator multiplicador, número de ângulos, tipo fotométrico e dimensões. 2) Ler os ângulos verticais, os horizontais e as candelas, um plano horizontal por vez. 3) Multiplicar pelos fatores do arquivo e reamostrar em textura. 4) No shader, levar o vetor luz → ponto ao espaço local da luminária, obter θ e φ e interpolar I. Exemplo: com 800 cd em 30° e 300 cd em 60°, a direção de 45° recebe 550 cd. Se a luz está 3 m acima do chão, o ponto nessa direção fica a d² = 18 m², e E = 550 · 0,707 / 18 ≈ 21,6 lux.",
    "problemsSolved": [
      "Como reproduzir na parede o desenho de luz que uma luminária real faz?",
      "Como saber se as luminárias especificadas no projeto dão luz suficiente no ambiente?",
      "Por que minha spotlight parece um cone liso e artificial?"
    ],
    "whenToUse": [
      "Visualização de arquitetura e interiores com luminárias de catálogo.",
      "Estudos de iluminação em que os lux precisam corresponder ao produto real.",
      "Cenas em tempo real que pedem variedade de fachos sem geometria de refletor."
    ],
    "whenNotToUse": [
      "Sol, céu ou fontes muito distantes, que não são luminárias.",
      "Projeção de imagem colorida ou padrão animado, que pede gobo ou light function.",
      "Luminária linear ou de painel vista de muito perto, onde a aproximação pontual erra."
    ],
    "advantages": [
      "Formato de facho medido, com lóbulos e anéis difíceis de ajustar à mão.",
      "Custo baixo no shader: uma consulta a uma tabela pequena.",
      "Fabricantes publicam os arquivos junto dos produtos."
    ],
    "limitations": [
      "Não guarda cor nem espectro direcional: a temperatura de cor é definida à parte.",
      "A origem pontual não produz sombra suave nem a aparência do corpo da luminária.",
      "O eixo do arquivo precisa ser alinhado ao eixo da luz; errar a convenção gira ou inverte o facho."
    ],
    "applications": [
      "Visualização arquitetônica.",
      "Projeto luminotécnico.",
      "Interiores e postes em jogos.",
      "Cinema de animação e pré-visualização de set."
    ],
    "technologies": [
      "ANSI/IES LM-63",
      "Unreal Engine"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "// Perfil axialmente simétrico (tipo C): 0° aponta para baixo\nconst angles = [0, 30, 60, 90];\nconst candela = [1000, 800, 300, 0];\n\nfunction intensity(theta) {\n  if (theta < angles[0] || theta > angles[angles.length - 1]) return 0;\n  let i = 1;\n  while (theta > angles[i]) i++;\n  const t = (theta - angles[i - 1]) / (angles[i] - angles[i - 1]);\n  return candela[i - 1] + t * (candela[i] - candela[i - 1]);\n}\n\n// Luz a h metros do chão, ponto na direção theta (graus)\nfunction floorLux(h, theta) {\n  const c = Math.cos(theta * Math.PI / 180);\n  const d = h / c;\n  return intensity(theta) * c / (d * d);\n}\n\nconst lux = floorLux(3, 45);\nconsole.assert(intensity(45) === 550);\nconsole.assert(Math.abs(lux - 21.61) < 0.01);\nconsole.log(lux.toFixed(2), 'lux');",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione suporte a um arquivo IES LM-63 na minha luz pontual. Leia ângulos e candelas, interpole a intensidade pela direção em relação ao eixo da luz e aplique queda 1/d². Teste: num ângulo tabelado, o valor deve ser igual ao do arquivo.",
    "aiAdvancedPrompt": "Implemente perfis IES no renderizador. Entrada: texto LM-63 com TILT=NONE, fotometria tipo C. Trate quebras de linha arbitrárias, o fator multiplicador, o fator de lastro e a simetria pelo último ângulo horizontal (0, 90, 180 ou 360°). Rejeite com erro claro tipos A e B e TILT diferente de NONE. Saída: textura float 2D (θ por φ) e função de shader que devolve candelas no espaço local da luz, na mesma unidade da cena (metros). Critério: nos ângulos tabelados o erro relativo fica abaixo de 1%, e a iluminância no chão confere com I · cos(α) / d² em três pontos.",
    "aiKeywords": [
      "IES",
      "photometric web",
      "LM-63",
      "candela distribution",
      "goniophotometer",
      "type C photometry",
      "luminaire",
      "inverse square law"
    ],
    "aiCaveats": [
      "Os valores são candelas. Normalizar pelo máximo e multiplicar pela intensidade da luz muda o fluxo da luminária.",
      "Distância em centímetros com fórmula em metros erra a iluminância por um fator de 10 mil.",
      "O arquivo quebra listas em várias linhas: leia por tokens, não por linha.",
      "Fora da faixa de ângulos verticais do arquivo a intensidade é zero; repetir o último valor vaza luz para cima."
    ],
    "tags": [
      "iluminação",
      "luz",
      "renderização",
      "pbr",
      "arquitetura"
    ],
    "references": [
      {
        "title": "Using IES Light Profiles in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/using-ies-light-profiles-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "About IES Standard File Format",
        "url": "https://help.autodesk.com/cloudhelp/2023/ENU/AutoCAD-Core/files/GUID-45CAAF1C-7C9D-49A7-B18D-00CA5E2ED380.htm",
        "kind": "docs",
        "sourceName": "Autodesk",
        "verified": true
      }
    ]
  },
  {
    "slug": "light-functions-gobos",
    "name": "Light Functions & Gobos",
    "ptName": "Funções de luz e gobos",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Máscaras projetadas pela própria luz (textura ou material) que modulam sua intensidade e desenham janelas, folhagem, nuvens ou cáusticas sem modelar o obstáculo.",
    "technicalExplanation": "A luz ganha um fator que depende da direção ou posição vista por ela: L = I · atenuação · sombra · M(uv), onde M é a máscara. Em um spot, uv vem de uma projeção perspectiva no espaço da luz: u = 0.5 + 0.5·x / (z·tan θ), com θ igual ao meio ângulo do cone. Point lights usam um cubemap indexado pela direção. Luzes direcionais projetam em paralelo e repetem a textura em um tamanho em metros. Cookie (ou gobo) é a máscara em textura; light function, no Unreal, é um material que calcula M e pode animar. A máscara não testa oclusão: paredes continuam precisando de shadow map. O custo é uma amostra por pixel iluminado, ou um passe extra quando o material é avaliado fora de um atlas.",
    "howItWorks": "1) Leve o ponto da superfície para o espaço da luz. 2) Descarte o que está atrás (z <= 0). 3) Divida x e y por z·tan θ e remapeie para 0..1. 4) Amostre a máscara e multiplique a contribuição da luz. Exemplo: spot com θ = 30° e ponto em (1; 0,5; 4). tan 30° ≈ 0,577, então z·tan θ ≈ 2,309. u = 0.5 + 0.5·1/2,309 ≈ 0,717 e v = 0.5 + 0.5·0,5/2,309 ≈ 0,608. A 4 m o padrão cobre 2·4·0,577 ≈ 4,62 m de largura; a 8 m, o dobro.",
    "problemsSolved": [
      "Como fazer a sombra de uma janela ou de folhas sem modelar a geometria?",
      "Como projetar um logotipo ou desenho com um refletor na cena?",
      "Como simular sombras de nuvens passando ou cáusticas no chão?"
    ],
    "whenToUse": [
      "O obstáculo que faria a sombra está fora de quadro ou nem existe",
      "A direção de arte quer controlar o desenho da sombra",
      "O padrão precisa se mover, como folhas ao vento ou água"
    ],
    "whenNotToUse": [
      "A sombra precisa reagir à forma e à posição de objetos reais",
      "A variação é só o perfil angular de uma luminária, caso de um perfil IES",
      "A iluminação precisa ser toda assada e o motor não assa essa máscara"
    ],
    "advantages": [
      "Troca geometria e sombra complexa por uma leitura de textura",
      "O padrão fica sob controle do artista e pode ser animado",
      "Afeta todas as superfícies que a luz atinge, sem editar materiais da cena"
    ],
    "limitations": [
      "A projeção não considera oclusão: sem shadow map, o padrão atravessa paredes",
      "A borda tem resolução fixa e serrilha ou borra longe da luz, onde cada texel cobre mais área",
      "No Unreal, light functions não entram em lightmaps e exigem luz Movable ou Stationary",
      "No URP da Unity, area lights não aceitam cookies"
    ],
    "applications": [
      "Luz de janela e persiana em interiores",
      "Copa de árvores em florestas",
      "Sombras de nuvens com luz direcional",
      "Refletores de palco com desenhos",
      "Cáusticas em cenas aquáticas"
    ],
    "technologies": [
      "Unreal Engine",
      "Unity URP",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "Three.js SpotLight.map",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/#api/en/lights/SpotLight"
      }
    ],
    "languages": [
      "JavaScript",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Coordenadas do cookie para um spot. p está no espaço da luz (metros), +z à frente.\nfunction cookieUV(p, halfAngleDeg) {\n  const [x, y, z] = p;\n  if (z <= 0) return null; // atrás da luz: sem projeção\n  const t = Math.tan((halfAngleDeg * Math.PI) / 180);\n  return [0.5 + (0.5 * x) / (z * t), 0.5 + (0.5 * y) / (z * t)];\n}\n// Máscara 4x4: ripas de janela (1 passa luz, 0 bloqueia).\nconst mask = [\n  [1, 0, 1, 0],\n  [1, 0, 1, 0],\n  [1, 0, 1, 0],\n  [1, 0, 1, 0],\n];\nfunction sample(uv) {\n  if (!uv || uv.some((c) => c < 0 || c >= 1)) return 0;\n  return mask[Math.floor(uv[1] * 4)][Math.floor(uv[0] * 4)];\n}\nconst uv = cookieUV([1, 0.5, 4], 30);\nconsole.assert(Math.abs(uv[0] - 0.7165) < 1e-3, \"u incorreto\");\nconsole.assert(Math.abs(uv[1] - 0.6083) < 1e-3, \"v incorreto\");\nconsole.assert(sample(uv) === 1, \"deveria passar luz\");\nconsole.log(uv, sample(uv));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione um gobo a um spot da minha cena. Entrada: uma textura em tons de cinza. Projete-a pela luz e multiplique só a contribuição desse spot. Critério: o padrão acompanha a luz quando ela gira e não aparece atrás dela.",
    "aiAdvancedPrompt": "Implemente cookies para spot, directional e point no meu renderizador. Entradas: matriz mundo para luz, meio ângulo do cone, textura 2D (spot e directional) ou cubemap (point), tamanho em metros e offset para a directional. Saída: fator M em [0,1] que multiplica apenas a radiância daquela luz, junto da sombra. Trate z <= 0, use mipmaps com derivadas estáveis e amostre em espaço linear. Critério: com θ = 30°, o ponto de luz (1; 0,5; 4) deve dar uv ≈ (0,717; 0,608), e um cookie branco deve produzir imagem idêntica à sem cookie.",
    "aiKeywords": [
      "gobo",
      "light cookie",
      "cucoloris",
      "light function",
      "projective texturing",
      "spotlight mask",
      "window shadow"
    ],
    "aiCaveats": [
      "Confundir espaço de mundo com espaço da luz faz o padrão ficar parado quando a luz gira",
      "Usar o ângulo total do cone em tan θ no lugar do meio ângulo muda a escala do padrão",
      "Carregar a máscara como sRGB quando ela guarda transmissão linear escurece os meios-tons"
    ],
    "tags": [
      "luz",
      "iluminação",
      "sombras",
      "texturas",
      "cinematografia",
      "shaders"
    ],
    "references": [
      {
        "title": "Using Light Functions in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/using-light-functions-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Light component Inspector window reference for URP",
        "url": "https://docs.unity.com/en-us/engine/6000.0/manual/lighting-overview/lighting/light-component",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "GPU Gems, Chapter 10: Cinematic Lighting",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-ii-lighting-and-shadows/chapter-10-cinematic-lighting",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "emissive-lighting",
    "name": "Emissive Lighting",
    "ptName": "Iluminação Emissiva",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Material que emite radiância própria e aparece aceso. Em rasterização só muda o próprio pixel: para iluminar os vizinhos precisa de GI, bake ou uma luz auxiliar.",
    "technicalExplanation": "A emissão é o termo Le da equação de renderização: Lo = Le + integral da BRDF vezes a luz que chega. Le soma na cor da superfície e independe de luzes e sombras. Para essa luz chegar a outra superfície, algum algoritmo precisa tratar o emissor como fonte: path tracing, bake de lightmaps ou GI em tempo real. O forward ou deferred comum calcula só as luzes declaradas, então uma malha emissiva fica brilhante e a parede ao lado continua escura. Em um emissor difuso de um lado, com radiância L e área A, a potência é Φ = π · A · L. Dobrar a área com L fixa dobra a luz emitida. Com unidades físicas, L é medida em cd/m² (nits). O halo ao redor vem do bloom, um pós-processamento que não ilumina nada.",
    "howItWorks": "1) O material define cor ou textura emissiva e uma intensidade. 2) O shader converte a textura de sRGB para linear e soma cor × textura × intensidade ao resultado iluminado, em buffer HDR. 3) Bloom e tone mapping levam o valor para a tela. 4) A GI, se existir, coleta essa radiância por raios, bake ou cache. Exemplo: um disco de raio 0,5 m com 100 cd/m² ilumina um ponto de frente, a 2 m no eixo, com E = π · L · R²/(R² + d²) = π · 100 · 0,25/4,25 ≈ 18,5 lux.",
    "problemsSolved": [
      "Como fazer uma tela, um néon ou um LED parecer aceso mesmo no escuro?",
      "Por que o objeto que coloquei para brilhar não ilumina a parede ao lado?"
    ],
    "whenToUse": [
      "Telas, letreiros, lâmpadas visíveis, lava e indicadores que precisam parecer acesos",
      "Fontes de luz com forma irregular em cenas com path tracing, bake ou GI em tempo real",
      "Pequenos detalhes luminosos que não precisam iluminar o entorno"
    ],
    "whenNotToUse": [
      "Luz principal de uma cena sem GI nem bake: use uma luz analítica",
      "Emissor minúsculo e muito intenso que precisa iluminar com pouco ruído: use uma luz explícita",
      "Quando você precisa de sombras nítidas e controle direto de alcance e direção"
    ],
    "advantages": [
      "Custo baixo para o brilho visível: uma soma no shader",
      "A textura controla quais partes emitem e com que cor",
      "Com GI, a forma da malha vira a forma da fonte de luz"
    ],
    "limitations": [
      "Em rasterização sem GI não ilumina vizinhos nem projeta sombras",
      "Emissores pequenos e intensos geram ruído em GI e path tracing",
      "Valores acima de 1 estouram em buffer de 8 bits: precisa de HDR e tone mapping",
      "No bake, a luz fica congelada e não acompanha emissor que muda ou se move"
    ],
    "applications": [
      "Painéis e telas em interiores de jogos",
      "Letreiros de néon em cenas noturnas",
      "Lava, cristais e efeitos mágicos",
      "Luminárias visíveis em visualização arquitetônica"
    ],
    "aiBasicPrompt": "Adicione emissão a um material PBR: entradas são cor linear, textura emissiva sRGB opcional e intensidade. Saída em HDR, somada após a iluminação. Verifique que com todas as luzes apagadas o objeto continua visível e que intensidade 0 o deixa preto.",
    "aiAdvancedPrompt": "Implemente um material emissivo em um pipeline HDR. Entradas: emissiveFactor linear, emissiveTexture em sRGB, emissiveStrength (padrão 1). Calcule color += factor × linear(textura) × strength depois da iluminação e antes de bloom e tone mapping. Informe se o renderizador tem GI ou bake que colete emissão. Se não tiver, crie uma luz de área ou pontual auxiliar com fluxo Φ = π · A · L. Critérios: parede vizinha escura sem GI, iluminada com GI ou luz auxiliar, e nenhum clamp em 1 antes do tone mapping.",
    "aiKeywords": [
      "emissive material",
      "self-illumination",
      "emissive strength",
      "emission shader",
      "mesh light",
      "global illumination",
      "HDR"
    ],
    "aiCaveats": [
      "Emissão não cria luz em rasterização comum. Bloom só espalha brilho na imagem",
      "Textura emissiva é sRGB. Somar sem converter para linear altera cor e intensidade",
      "No glTF, o strength não tem unidade, mas o produto com fator e textura é em nits. Muitas engines ignoram isso: confira",
      "Luz auxiliar somada à GI do emissivo conta a mesma energia duas vezes"
    ],
    "technologies": [
      "Unreal Engine",
      "glTF 2.0",
      "Blender Cycles"
    ],
    "libraries": [
      {
        "name": "glTF Transform (KHRMaterialsEmissiveStrength)",
        "ecosystem": "JavaScript",
        "url": "https://gltf-transform.dev/modules/extensions/classes/KHRMaterialsEmissiveStrength"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Disco emissivo difuso: potência e iluminância num ponto no eixo\nfunction emitterPower(L, area) {\n  return Math.PI * L * area; // lúmens\n}\nfunction diskIlluminance(L, radius, d) {\n  return Math.PI * L * radius ** 2 / (radius ** 2 + d ** 2); // lux\n}\nconst L = 100; // cd/m²\nconst R = 0.5; // m\nconst d = 2; // m\nconst area = Math.PI * R ** 2;\nconst E = diskIlluminance(L, R, d);\nconst farApprox = L * area / d ** 2;\nconsole.assert(Math.abs(E - 18.48) < 0.01, 'iluminância');\nconsole.assert(E < farApprox, 'a aproximação pontual superestima');\nconsole.log(emitterPower(L, area).toFixed(1), E.toFixed(2), farApprox.toFixed(2));",
    "codeLanguage": "javascript",
    "tags": [
      "iluminação",
      "materiais",
      "pbr",
      "hdr",
      "renderização",
      "luz"
    ],
    "references": [
      {
        "title": "Lumen Global Illumination and Reflections in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/lumen-global-illumination-and-reflections-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "KHR_materials_emissive_strength",
        "url": "https://github.com/KhronosGroup/glTF/blob/master/extensions/2.0/Khronos/KHR_materials_emissive_strength/",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "Area Lights (PBR Book, 4th ed.)",
        "url": "https://pbr-book.org/4ed/Light_Sources/Area_Lights",
        "kind": "article",
        "sourceName": "pbr-book.org",
        "verified": true
      }
    ]
  },
  {
    "slug": "light-portals",
    "name": "Light Portals",
    "ptName": "Portais de luz",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Retângulos colocados nas aberturas de um interior que orientam o path tracer a amostrar o céu onde ele é visível, reduzindo o ruído da luz externa.",
    "technicalExplanation": "Num interior, o céu só chega por janelas e portas. Raios sorteados no hemisfério ou pelo brilho do mapa de ambiente batem quase sempre na parede e contribuem zero. O portal é um retângulo na abertura que não emite luz: ele só diz para onde sortear. Sorteando um ponto uniforme na área A, a densidade em ângulo sólido é pdf = r² / (A · cos θp), onde r é a distância e θp o ângulo com a normal do portal. A radiância vem do ambiente naquela direção, e o raio de sombra ainda testa oclusão. O estimador f · L · cos θ / pdf continua não enviesado se toda direção com luz tiver pdf maior que zero. A amostragem uniforme do portal ignora um sol concentrado no HDRI. Bitterli e colegas (2015) sorteiam proporcionalmente ao mapa de ambiente dentro da abertura, com uma tabela de áreas somadas por portal.",
    "howItWorks": "1. Coloque um retângulo cobrindo cada abertura por onde o céu entra. 2. Em cada ponto sombreado, escolha um portal e um ponto nele. 3. Forme a direção até esse ponto e converta a densidade de área para ângulo sólido. 4. Leia o ambiente nessa direção e trace o raio de sombra. 5. Combine com a amostragem do BSDF por amostragem de importância múltipla. Exemplo: uma janela de 1 x 1 m vista de frente a 4 m cobre cerca de 0,0615 sr, ou 0,98% do hemisfério (2π sr). Com 64 direções uniformes no hemisfério, em média só 0,6 passa pela janela. Com o portal, todas as 64 apontam para ela.",
    "problemsSolved": [
      "Por que meu render de interior iluminado só pelo céu continua granulado depois de milhares de amostras?",
      "Como fazer o renderizador mirar nas janelas em vez de sortear raios que batem na parede?"
    ],
    "whenToUse": [
      "Interiores com aberturas pequenas iluminados por céu ou HDRI em path tracing.",
      "Bake de lightmaps de salas em que a luz externa domina o ruído.",
      "Cenas com poucas aberturas, aproximadamente planas e retangulares."
    ],
    "whenNotToUse": [
      "Cenas externas, onde o céu já está visível para quase todo o hemisfério.",
      "Ambientes iluminados principalmente por lâmpadas internas.",
      "Raster em tempo real sem amostragem estocástica do céu."
    ],
    "advantages": [
      "Menos ruído com o mesmo número de amostras em interiores.",
      "Mantém o resultado não enviesado quando as densidades estão corretas.",
      "Configuração simples: um retângulo por abertura."
    ],
    "limitations": [
      "Cada amostra fica mais cara, e o ganho some se o portal cobre grande parte do campo visível.",
      "Portal menor que a abertura ou abertura sem portal deixa direções mal amostradas; se só os portais amostram o céu, falta luz.",
      "Amostrar o retângulo de modo uniforme continua ruidoso com um sol pequeno e muito brilhante no HDRI.",
      "Não reduz o ruído que vem de muitos rebotes difíceis entre superfícies internas."
    ],
    "applications": [
      "Visualização de arquitetura em interiores com luz natural.",
      "Render offline de cenas de filme dentro de casas e salas.",
      "Bake de iluminação global para ambientes de jogos.",
      "Estudos de luz do dia com path tracing."
    ],
    "technologies": [
      "path tracing",
      "Blender Cycles",
      "HDRI"
    ],
    "libraries": [
      {
        "name": "Blender Cycles",
        "ecosystem": "Blender",
        "url": "https://docs.blender.org/manual/en/4.5/render/cycles/light_settings.html"
      }
    ],
    "languages": [
      "C++",
      "JavaScript"
    ],
    "codeExample": "// Janela de 1 x 1 m a 4 m de um ponto que olha de frente para ela\nconst w = 1, h = 1, d = 4, n = 64;\nconst skyRadiance = 1; // céu uniforme visto pela abertura\n\nlet solidAngle = 0;\nlet irradiance = 0;\nfor (let i = 0; i < n; i++) {\n  for (let j = 0; j < n; j++) {\n    const x = ((i + 0.5) / n - 0.5) * w;\n    const y = ((j + 0.5) / n - 0.5) * h;\n    const r2 = x * x + y * y + d * d;\n    const cos = d / Math.sqrt(r2); // igual no ponto e no portal (planos paralelos)\n    const pdfArea = 1 / (w * h);\n    const pdfOmega = (pdfArea * r2) / cos; // área para ângulo sólido\n    solidAngle += 1 / pdfOmega / (n * n);\n    irradiance += (skyRadiance * cos) / pdfOmega / (n * n);\n  }\n}\n\nconst exact = 4 * Math.asin((w * h) / Math.sqrt((w * w + 4 * d * d) * (h * h + 4 * d * d)));\nconsole.assert(Math.abs(solidAngle - exact) < 1e-5, \"ângulo sólido diverge\");\nconst hitChance = exact / (2 * Math.PI);\nconsole.assert(hitChance < 0.01, \"a janela deveria ocupar menos de 1% do hemisfério\");\nconsole.log({ solidAngle, irradiance, hitChance });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione light portals a este path tracer. Entrada: lista de retângulos nas janelas (centro, dois eixos em metros, normal para dentro). Saída: amostragem do céu por portal com pdf em ângulo sólido. Verifique que a imagem média coincide com a versão sem portais.",
    "aiAdvancedPrompt": "Implemente amostragem por portais para luz de ambiente. Entradas: mapa HDRI, retângulos em coordenadas de mundo (canto, arestas u e v em metros, normal), ponto sombreado. Escolha o portal com probabilidade proporcional ao ângulo sólido estimado, sorteie um ponto, calcule pdf = P(portal) · r² / (A · cos θp) e some as densidades de todos os portais que a direção atravessa. Combine com amostragem do BSDF por MIS. Parâmetros: número de amostras e liga/desliga de portais. Aceite se a média de ambos os modos diferir menos de 1% com muitas amostras e o erro RMSE com portais for menor em igual tempo.",
    "aiKeywords": [
      "portal sampling",
      "environment portal",
      "light portals",
      "interior rendering",
      "importance sampling",
      "environment map",
      "solid angle pdf"
    ],
    "aiCaveats": [
      "Converta a pdf de área para ângulo sólido; sem r² / cos θp a imagem fica escura ou clara demais.",
      "Some a pdf de portais sobrepostos na mesma direção, senão o MIS conta energia errada.",
      "Use portal e cena no mesmo espaço e unidade, e descarte amostras quando o ponto está do lado de fora do portal.",
      "O portal não substitui o raio de sombra: caixilhos, cortinas e vidro ainda afetam a visibilidade."
    ],
    "tags": [
      "iluminação",
      "renderização",
      "ray-tracing",
      "amostragem",
      "luz",
      "hdr"
    ],
    "references": [
      {
        "title": "Portal-masked environment map sampling",
        "url": "https://studios.disneyresearch.com/2015/06/24/portal-masked-environment-map-sampling/",
        "kind": "paper",
        "sourceName": "Bitterli, Novák, Jarosz (EGSR 2015)",
        "verified": true
      },
      {
        "title": "Light Settings (Cycles)",
        "url": "https://docs.blender.org/manual/en/4.5/render/cycles/light_settings.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      }
    ]
  },
  {
    "slug": "practical-lights",
    "name": "Practical Lights",
    "ptName": "Luzes práticas",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Fontes de luz visíveis no quadro, como abajures, velas e telas, que fazem parte do cenário e justificam ou produzem a iluminação da cena.",
    "technicalExplanation": "Uma luz prática existe dentro do mundo da história e aparece em cena. Em 3D ela costuma ter duas partes: a geometria com material emissivo, que mostra o brilho, e uma luz analítica (point, spot ou area) que ilumina o entorno. Sem iluminação global que trate emissivos, a malha brilha e não ilumina os vizinhos. Para uma fonte pontual isotrópica, I = Φ / (4π), com Φ em lumens e I em candela. A iluminância é E = I·cos(θ) / d², então dobrar a distância reduz a luz a um quarto. Luzes extras, fora do quadro, podem reforçar o efeito mantendo a mesma direção e cor.",
    "howItWorks": "1. Posicione o objeto visível (abajur, vela, monitor). 2. Dê à lâmpada um material emissivo. 3. Coloque a luz analítica dentro ou junto dela, com a mesma cor. 4. Defina a intensidade: 800 lm isotrópicos dão 800 / (4π) ≈ 63,7 cd, ou cerca de 15,9 lux a 2 m de frente. 5. Ajuste sombras para a cúpula não bloquear a luz por engano. 6. Acerte a exposição para o bulbo não estourar e a sala continuar legível.",
    "problemsSolved": [
      "Como fazer a luz de um ambiente parecer vir de objetos que o público vê?",
      "Por que meu abajur brilha na tela mas não ilumina a mesa?",
      "Como criar pontos de interesse e profundidade em uma cena noturna?"
    ],
    "whenToUse": [
      "Interiores e cenas noturnas com abajures, velas, letreiros ou telas",
      "Jogos e visualização arquitetônica onde o jogador ou espectador procura a origem da luz",
      "Quando a câmera se move muito e refletores fora do quadro apareceriam"
    ],
    "whenNotToUse": [
      "Exteriores de dia, onde sol e céu dominam e a lâmpada quase não se nota",
      "Cenas com centenas de luminárias pequenas e orçamento sem culling ou amostragem de muitas luzes",
      "Quando uma fonte intensa no quadro rouba a atenção do assunto"
    ],
    "advantages": [
      "A origem da luz é clara para quem assiste",
      "Cria profundidade, contraste de cor e pontos de foco",
      "O mesmo objeto serve de cenografia e de fonte de luz"
    ],
    "limitations": [
      "Emissivo sozinho não gera luz direta em renderizadores sem iluminação global",
      "Point light dentro de cúpula fechada fica ocluída pela própria malha se ela projetar sombra",
      "Cada luz com sombra custa mapas de sombra; point light pode exigir seis faces",
      "O bulbo visível satura com facilidade quando a exposição é ajustada para a sala"
    ],
    "applications": [
      "Cinema e vídeo",
      "Cenas internas de jogos",
      "Visualização arquitetônica",
      "Animação 3D",
      "Fotografia de produto em ambiente"
    ],
    "technologies": [
      "Unreal Engine",
      "glTF KHR_lights_punctual"
    ],
    "libraries": [],
    "languages": [
      "JavaScript"
    ],
    "codeExample": "// Luminária prática: a lâmpada visível brilha e uma point light ilumina.\nconst lamp = { lumens: 800, position: [0, 2, 0] };\n\n// Fonte isotrópica: candela = lumens / (4 * PI)\nconst candela = lamp.lumens / (4 * Math.PI);\n\n// Iluminância (lux) em uma superfície: I * cos(theta) / d²\nfunction lux(point, normal) {\n  const d = lamp.position.map((v, i) => v - point[i]);\n  const dist2 = d.reduce((s, v) => s + v * v, 0);\n  const dist = Math.sqrt(dist2);\n  const cos = d.reduce((s, v, i) => s + (v / dist) * normal[i], 0);\n  return (candela * Math.max(cos, 0)) / dist2;\n}\n\nconst floor = lux([0, 0, 0], [0, 1, 0]);\nconst side = lux([2, 0, 0], [0, 1, 0]);\n\nconsole.assert(Math.abs(floor - 15.92) < 0.01, 'lux sob a lâmpada');\nconsole.assert(side < floor / 2, 'queda com distância e ângulo');\nconsole.log(candela.toFixed(1), floor.toFixed(2), side.toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione a este abajur 3D uma luz prática: material emissivo na lâmpada e uma point light na mesma posição e cor. Entrada: posição da lâmpada e fluxo em lumens. Verifique que a mesa recebe luz e que desligar o abajur apaga os dois.",
    "aiAdvancedPrompt": "Implemente um componente de luz prática. Entradas: nó da lâmpada, fluxo em lumens, temperatura de cor em kelvin, raio de alcance e flag de sombra. Saídas: material emissivo e luz analítica controlados por um único dimmer de 0 a 1. Converta lumens para candela com I = Φ / (4π) para fonte isotrópica e use queda 1/d². Exclua a malha do bulbo e da cúpula translúcida do caster quando bloquearem a luz. Critério: com 800 lm, a iluminância a 2 m de frente é ≈ 15,9 lux, e com dimmer 0 a cena não recebe contribuição.",
    "aiKeywords": [
      "practicals",
      "diegetic light",
      "practical lighting",
      "motivated lighting",
      "emissive material",
      "point light",
      "lumens"
    ],
    "aiCaveats": [
      "Confira a unidade da intensidade: candela, lumens e unitless dão resultados muito diferentes",
      "As distâncias da queda 1/d² dependem da escala da cena; o cálculo em lux pressupõe metros",
      "Aumentar o emissivo para iluminar mais estoura o bulbo e pode gerar ruído na iluminação global",
      "Some emissivo e luz analítica com cuidado: se o motor já ilumina a partir do emissivo, a energia conta duas vezes"
    ],
    "tags": [
      "iluminação",
      "luz",
      "cinematografia",
      "renderização",
      "web-3d"
    ],
    "references": [
      {
        "title": "What is Practical Lighting in Film? Tips and Techniques Explained",
        "url": "https://www.studiobinder.com/blog/what-is-practical-lighting-in-film/",
        "kind": "article",
        "sourceName": "StudioBinder",
        "verified": true
      },
      {
        "title": "Using Physical Lighting Units in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/using-physical-lighting-units-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "motivated-lighting",
    "name": "Motivated Lighting",
    "ptName": "Iluminação motivada",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Iluminar a cena de modo que a luz pareça vir de uma fonte plausível do próprio mundo, como uma janela, um abajur ou uma tela, mesmo quando quem ilumina é um refletor escondido.",
    "technicalExplanation": "O espectador deduz a fonte por direção, cor, qualidade (dura ou suave) e variação no tempo. A luz motivada copia essas pistas da fonte que a cena mostra ou sugere e deixa livre a intensidade, que serve à exposição e ao contraste. A fonte visível é a motivação; a luz que modela o rosto pode ser outra, maior ou fora do quadro. Em um motor 3D, a direção é L = normalize(P_fonte - P_sujeito), e uma luz pontual entrega E = I / d² (I em candela, d em metros, E em lux, com incidência normal). Assim, a luz oculta pode ficar mais longe na mesma linha, desde que I cresça com d². Coerência não exige realismo físico: a razão entre a luz oculta e a fonte é uma escolha artística.",
    "howItWorks": "1. Escolha a fonte que justifica a luz: janela, abajur, fogo, tela ou algo fora do quadro. 2. Anote direção, cor, dureza e oscilação. 3. Posicione a luz principal na mesma direção, vista do sujeito. 4. Iguale a temperatura de cor e ajuste o tamanho aparente para a dureza. 5. Defina a intensidade pela exposição. Exemplo: um abajur de 100 cd a 2 m dá 25 lux no rosto. Para chegar a 100 lux com um refletor a 4 m na mesma linha, use 100 × 4² = 1600 cd. Como o refletor fica atrás do abajur, exclua a malha do abajur das sombras do refletor ou desloque o refletor alguns graus. 6. Desligue a luz oculta e compare: ela deve reforçar o abajur, sem criar uma segunda sombra em outra direção.",
    "problemsSolved": [
      "Como deixar um rosto bem exposto sem que a luz pareça vir de um estúdio?",
      "Por que a luminária da minha cena 3D está acesa, mas quase não ilumina o personagem sem estourar a lâmpada?",
      "Como indicar de onde vem a luz quando a fonte está fora do quadro?"
    ],
    "whenToUse": [
      "Cenas narrativas, cinemáticas e jogos em que o ambiente precisa parecer habitado",
      "Quando a fonte visível é fraca demais para expor o sujeito",
      "Para manter continuidade de direção e cor entre planos da mesma cena"
    ],
    "whenNotToUse": [
      "Visualização técnica ou de produto em que a leitura uniforme da forma importa mais que a origem da luz",
      "Estilos abertamente teatrais ou gráficos que querem a luz sem explicação",
      "Simulação de iluminância real, em que luzes ocultas falseiam o resultado"
    ],
    "advantages": [
      "Permite controlar exposição e contraste sem perder a plausibilidade",
      "Guia o olhar e informa hora, lugar e clima pela própria luz",
      "Dá um critério objetivo para aceitar ou cortar cada luz da cena"
    ],
    "limitations": [
      "Uma luz oculta com direção muito diferente da fonte cria sombras e brilhos especulares que denunciam o truque",
      "Refletores extras com sombra aumentam o custo por frame em tempo real",
      "A luz oculta sem oclusão correta atravessa paredes e ilumina salas vizinhas",
      "Com a câmera livre em jogos, a luz escondida pode aparecer em reflexos ou perder sentido em outro ângulo"
    ],
    "applications": [
      "Cinema e séries",
      "Cinemáticas e cutscenes de jogos",
      "Iluminação de níveis para guiar o jogador",
      "Animação 3D e visualização de arquitetura"
    ],
    "technologies": [
      "Luzes analíticas em motores 3D",
      "Unidades fotométricas",
      "Temperatura de cor"
    ],
    "libraries": [],
    "languages": [
      "JavaScript"
    ],
    "codeExample": "// Coloca uma luz oculta na mesma direção do abajur visível em cena.\nconst face = [0, 1.6, 0];\nconst lamp = { pos: [1.2, 1.6, -1.6], candela: 100 };\nconst sub = (a, b) => a.map((v, i) => v - b[i]);\nconst length = (v) => Math.hypot(...v);\n\nconst toLamp = sub(lamp.pos, face);\nconst lampDist = length(toLamp);\nconst dir = toLamp.map((v) => v / lampDist);\nconst lampLux = lamp.candela / lampDist ** 2;\n\nconst hiddenDist = 4;\nconst gain = 4; // a luz oculta entrega 4x a iluminância do abajur\nconst hidden = {\n  pos: face.map((v, i) => v + dir[i] * hiddenDist),\n  candela: gain * lampLux * hiddenDist ** 2,\n};\n\nconst toHidden = sub(hidden.pos, face);\nconst cos = toHidden.reduce((s, v, i) => s + v * dir[i], 0) / length(toHidden);\nconsole.assert(Math.abs(cos - 1) < 1e-9, \"direção diferente da fonte\");\nconsole.assert(Math.abs(lampLux - 25) < 1e-9, \"lux do abajur\");\nconsole.assert(Math.abs(hidden.candela - 1600) < 1e-6, \"candela da luz oculta\");\nconsole.log(hidden.pos, hidden.candela.toFixed(0) + \" cd\");",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Ilumine a cena com luz motivada. Entrada: posição do sujeito e das fontes visíveis. Saída: lista de luzes com posição, cor, intensidade e a fonte que justifica cada uma. A luz principal deve ficar a no máximo 15 graus da direção da fonte.",
    "aiAdvancedPrompt": "Monte um rig de luz motivada para um plano em motor 3D. Entradas: posições do sujeito e da câmera, fontes em cena (posição, temperatura de cor em K, intensidade em candela) e razão de contraste desejada. Para cada luz, devolva tipo, posição, tamanho, candela, cor, sombra ligada ou não e a fonte que a motiva. Calcule a candela por I = E × d² e mostre E em lux. Verifique: ângulo entre luz principal e fonte até 15 graus visto do sujeito, diferença de temperatura de cor até 300 K, nenhuma sombra em direção sem fonte e nenhum vazamento por paredes.",
    "aiKeywords": [
      "motivated light",
      "light source logic",
      "motivated lighting",
      "practical light",
      "key light direction",
      "color temperature matching",
      "cinematic lighting"
    ],
    "aiCaveats": [
      "Calcule o ângulo no mesmo espaço de coordenadas (mundo) e a partir do sujeito, não da origem da cena",
      "Confira as unidades do motor: candela, lumen e unidade arbitrária mudam o número, e cena em centímetros altera d²",
      "I = E × d² vale para fonte pontual e incidência normal; fontes de área próximas e superfícies inclinadas desviam disso",
      "Os limites de 15 graus e 300 K dos prompts são critérios de trabalho, não um padrão da área"
    ],
    "tags": [
      "cinematografia",
      "iluminação",
      "luz",
      "game-feel",
      "web-3d"
    ],
    "references": [
      {
        "title": "What Is Motivated Lighting in Film? Definition and Techniques for Filmmakers",
        "url": "https://nofilmschool.com/motivated-lighting",
        "kind": "article",
        "sourceName": "No Film School",
        "verified": true
      },
      {
        "title": "What is Motivated Lighting in Film — Building a World with Light",
        "url": "https://www.studiobinder.com/blog/what-is-motivated-lighting/",
        "kind": "article",
        "sourceName": "StudioBinder",
        "verified": true
      }
    ]
  },
  {
    "slug": "three-point-lighting",
    "name": "Three-Point Lighting",
    "ptName": "Iluminação de três pontos",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Arranjo com três luzes: a principal modela a forma, a de preenchimento controla a sombra e a contraluz separa o assunto do fundo.",
    "technicalExplanation": "Cada luz tem uma função. A principal (key) é a mais forte na frente do assunto e define a direção e as sombras dominantes. O preenchimento (fill) vem do lado oposto ao da principal, em relação à câmera, e levanta as áreas escuras. A contraluz (back light ou rim) fica atrás e desenha um contorno. O controle central é a razão principal:preenchimento medida no assunto: 2:1 é suave (1 stop), 8:1 é dramático (3 stops), com stops = log2(razão). Em luzes pontuais, a iluminância segue E = I / d², então o que importa é o que chega ao assunto, e não o número no painel da luz. É um ponto de partida, e a cena pode pedir menos ou mais fontes.",
    "howItWorks": "1. Fixe a câmera e o assunto. 2. Coloque a principal de 15 a 45 graus para um lado da câmera e de 15 a 45 graus acima. Ajuste com as outras apagadas. 3. Ponha o preenchimento do lado oposto, mais baixo que a principal, e regule pela razão. 4. Ponha a contraluz atrás e acima, até o contorno aparecer. Exemplo: a principal entrega 100 lux e a razão é 4:1, logo o preenchimento deve entregar 25 lux. A 3 m, isso pede I = 25 × 3² = 225 cd. A principal a 2 m pede 100 × 2² = 400 cd.",
    "problemsSolved": [
      "Como mostrar o volume de um personagem ou produto que está parecendo chapado?",
      "Como impedir que o assunto se misture com um fundo escuro?",
      "Como clarear o lado da sombra sem apagar a forma?"
    ],
    "whenToUse": [
      "Retratos, entrevistas e apresentação de personagem ou produto",
      "Ponto de partida para iluminar uma cena de estúdio em 3D",
      "Cutscenes e telas de seleção com câmera controlada"
    ],
    "whenNotToUse": [
      "Ambientes abertos com câmera livre, onde o arranjo deixa de fazer sentido por trás",
      "Cenas que precisam parecer iluminadas só pelas fontes visíveis no cenário",
      "Visual low-key de silhueta ou de uma única fonte"
    ],
    "advantages": [
      "Separa as decisões de forma, contraste e recorte em três controles",
      "Custa poucas luzes em tempo real",
      "Fácil de repetir entre planos e assets"
    ],
    "limitations": [
      "O arranjo é pensado para uma câmera: ao orbitar, a contraluz pode virar luz frontal",
      "Cada luz com sombra adiciona passes de shadow map; luz pontual com sombra pode exigir seis faces",
      "Preenchimento forte demais achata a imagem",
      "Sem light linking, a contraluz também ilumina chão e fundo"
    ],
    "applications": [
      "Retrato em fotografia e vídeo",
      "Turntable de modelos 3D",
      "Visualização de produto",
      "Closes de personagem em jogos e animação"
    ],
    "technologies": [
      "Blender",
      "Unreal Engine",
      "Unity",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "three",
        "ecosystem": "npm",
        "url": "https://www.npmjs.com/package/three"
      }
    ],
    "languages": [
      "JavaScript",
      "C#",
      "C++",
      "Python"
    ],
    "codeExample": "// Intensidade (cd) de cada luz a partir da iluminância (lux) desejada no assunto.\n// Lei do inverso do quadrado: E = I / d²  =>  I = E * d²\nfunction threePoint({ keyLux, fillRatio, rimFactor, distances }) {\n  const fillLux = keyLux / fillRatio;\n  const rimLux = keyLux * rimFactor;\n  return {\n    key: keyLux * distances.key ** 2,\n    fill: fillLux * distances.fill ** 2,\n    rim: rimLux * distances.rim ** 2,\n    stops: Math.log2(fillRatio),\n  };\n}\n\nconst rig = threePoint({\n  keyLux: 100,\n  fillRatio: 4,\n  rimFactor: 1,\n  distances: { key: 2, fill: 3, rim: 2.5 },\n});\n\nconsole.assert(rig.key === 400 && rig.fill === 225 && rig.rim === 625);\nconsole.assert(rig.stops === 2);\n// A luz de preenchimento está mais longe: precisa de 225 cd para entregar 25 lux.\nconsole.assert(rig.fill / 3 ** 2 === 25);\nconsole.log(rig);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Monte uma iluminação de três pontos para o assunto na origem, visto pela câmera atual: principal, preenchimento sem sombra e contraluz. Exponha a razão principal:preenchimento (padrão 4:1) e mostre capturas com cada luz isolada.",
    "aiAdvancedPrompt": "Implemente um rig de três pontos. Entradas: posição e raio do assunto, posição da câmera, iluminância da principal no assunto, razão principal:preenchimento e fator da contraluz. Saídas: posição e intensidade de cada luz, com principal a 30 graus de azimute e 30 de elevação, preenchimento do lado oposto e mais baixo, contraluz atrás e acima. Calcule I = E × d² para luzes pontuais e use sombra só na principal. Critério: medindo cada luz isolada no assunto, sem oclusão e de frente, a razão obtida difere no máximo 5% da pedida.",
    "aiKeywords": [
      "key light",
      "fill light",
      "back light",
      "rim light",
      "lighting ratio",
      "three-point lighting",
      "cinematography"
    ],
    "aiCaveats": [
      "Razão principal:preenchimento e razão (principal + preenchimento):preenchimento são convenções diferentes; declare qual está usando",
      "A intensidade tem unidades distintas por tipo de luz e motor (candela, lúmen, lux); luz direcional não cai com a distância",
      "Posicione as luzes em relação à câmera e ao assunto, e não em eixos fixos do mundo",
      "Luz ambiente ou HDRI soma ao preenchimento e muda a razão medida"
    ],
    "tags": [
      "iluminação",
      "cinematografia",
      "luz",
      "sombras",
      "câmera"
    ],
    "references": [
      {
        "title": "Three-Point Lighting for 3D Renderings",
        "url": "https://3drender.com/light/3point.html",
        "kind": "article",
        "sourceName": "Jeremy Birn, 3dRender.com",
        "verified": true
      },
      {
        "title": "Three-point lighting",
        "url": "https://en.wikipedia.org/wiki/Three-point_lighting",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": true
      }
    ]
  },
  {
    "slug": "rim-light",
    "name": "Rim Light",
    "ptName": "Luz de contorno",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Brilho fino na borda do objeto que o separa do fundo. Vem de uma luz real posta atrás dele ou de um termo de shader baseado no ângulo de visão.",
    "technicalExplanation": "Na fotografia, rim light é uma fonte atrás do sujeito. Ela só aparece onde a superfície é vista quase de lado e ainda recebe essa luz, então depende das posições de luz, câmera e objeto, e das sombras. No shader, o termo comum é rim = pow(1 - saturate(dot(N, V)), p) * cor * máscara, somado à saída. N é a normal, V aponta da superfície para a câmera e p controla a largura. Esse termo não sabe onde há luz: acende na sombra, não ilumina vizinhos e não conserva energia. Para se comportar como contraluz, multiplique por um fator de direção, sombra ou ambiente. Team Fortress 2 combina lóbulos Phong largos das luzes da cena, mascarados por (1 - N·V)^4, com um termo extra tirado do ambiente para normais voltadas para cima.",
    "howItWorks": "1. Leve N e V para o mesmo espaço e normalize os dois.\n2. Calcule f = 1 - saturate(dot(N, V)).\n3. Eleve a p. Com p = 4: de frente (N·V = 1) dá 0; a 60° (N·V = 0,5) dá 0,0625; com N·V = 0,2 dá 0,41; na silhueta (N·V = 0) dá 1.\n4. Se o brilho deve vir de um lado, multiplique por saturate(dot(N, Lrim)), onde Lrim aponta da superfície para a luz.\n5. Multiplique por cor, intensidade e máscara, e some em HDR antes do tone mapping.",
    "problemsSolved": [
      "Como destacar um personagem escuro contra um fundo também escuro?",
      "Como fazer a borda de um objeto brilhar quando ele é selecionado, sem criar outra luz na cena?"
    ],
    "whenToUse": [
      "Leitura de silhueta em jogos, para achar personagens e itens em fundos carregados.",
      "Visual estilizado ou toon em que a borda clara faz parte da direção de arte.",
      "Retrato e cena 3D com luz atrás do sujeito para separar planos."
    ],
    "whenNotToUse": [
      "Render fotorrealista em que todo brilho precisa vir de uma fonte visível ou plausível.",
      "Contorno de largura constante em pixels: use um passe de outline.",
      "Objetos de faces planas, como caixas, em que cada face acende ou apaga quase por inteiro."
    ],
    "advantages": [
      "Custa um produto escalar e uma potência por pixel, sem luz extra nem shadow map.",
      "Potência, cor e máscara dão controle artístico direto sobre a borda.",
      "Acompanha a câmera e funciona com malhas animadas."
    ],
    "limitations": [
      "Pisos e paredes vistos em ângulo rasante acendem como se fossem borda.",
      "A largura varia com a curvatura. Numa esfera com p = 4, o termo passa de 0,5 só além de 98,7% do raio e pode serrilhar.",
      "Sem máscara de sombra ou oclusão, cavidades e áreas internas brilham.",
      "N em espaço de mundo com V em espaço de visão produz um brilho que desliza quando a câmera gira."
    ],
    "applications": [
      "Destaque de personagens em jogos de ação.",
      "Realce de objeto selecionado ou interativo.",
      "Iluminação de retrato e de personagem em animação.",
      "Visualização de produto escuro sobre fundo escuro."
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "Unity Shader Graph"
    ],
    "libraries": [
      {
        "name": "Unity Shader Graph (Fresnel Effect)",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.shadergraph@17.0/manual/Fresnel-Effect-Node.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\nconst saturate = (x) => Math.min(Math.max(x, 0), 1);\nconst normalize = (a) => {\n  const len = Math.hypot(...a);\n  return a.map((x) => x / len);\n};\n\n// n, v e l no mesmo espaço; v e l saem da superfície\nfunction rim(n, v, power, l) {\n  const nn = normalize(n);\n  const edge = Math.pow(1 - saturate(dot(nn, normalize(v))), power);\n  const side = l ? saturate(dot(nn, normalize(l))) : 1;\n  return edge * side;\n}\n\nconst view = [0, 0, 1];\nconst at60 = [Math.sin(Math.PI / 3), 0, Math.cos(Math.PI / 3)];\nconsole.assert(rim([0, 0, 1], view, 4) === 0);\nconsole.assert(Math.abs(rim(at60, view, 4) - 0.0625) < 1e-9);\nconsole.assert(rim([1, 0, 0], view, 4) === 1);\n// luz atrás e à direita: a borda oposta fica apagada\nconst back = [1, 0, -1];\nconsole.assert(rim([-1, 0, 0], view, 4, back) === 0);\nconsole.log(rim(at60, view, 4), rim([1, 0, 0], view, 4, back));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione rim light ao meu material: rim = pow(1 - saturate(dot(N, V)), potência) * cor * intensidade, com N e V normalizados no mesmo espaço. Exponha potência, cor e intensidade. Critério: zero no centro de uma esfera e máximo na silhueta.",
    "aiAdvancedPrompt": "Implemente um termo de rim no fragment shader. Entradas: normal com normal map, vetor da superfície à câmera, direção da superfície à luz de rim, máscara em textura, cor em espaço linear, intensidade e potência. Calcule pow(1 - saturate(dot(N, V)), p) * saturate(dot(N, L)) * máscara * cor * intensidade e some em HDR antes do tone mapping. Trate N, V e L no mesmo espaço. Saída: trecho de shader e uma visão de debug só do rim. Critério: numa esfera o centro é zero, o lado oposto a L fica apagado e orbitar a câmera mantém o brilho na borda voltada para L.",
    "aiKeywords": [
      "backlight",
      "kicker",
      "rim shading",
      "luz de contorno",
      "fresnel rim",
      "N dot V",
      "silhueta"
    ],
    "aiCaveats": [
      "O nó ou a função chamada Fresnel dá só o peso angular. A refletância física depende do material e da BRDF.",
      "Sem saturate, um N·V negativo vindo de normal map faz a base passar de 1 e estoura o brilho. Se o arredondamento deixar N·V acima de 1, a base fica negativa e pow é indefinido em GLSL.",
      "Em câmera perspectiva, V muda por pixel. Usar a direção fixa da câmera desloca a borda nas laterais da tela."
    ],
    "tags": [
      "iluminação",
      "shaders",
      "renderização",
      "luz",
      "game-feel",
      "cinematografia"
    ],
    "references": [
      {
        "title": "Illustrative Rendering in Team Fortress 2",
        "url": "https://www.cs.princeton.edu/courses/archive/fall07/cos597B/papers/mitchell-team-fortress.pdf",
        "kind": "paper",
        "sourceName": "Valve (NPAR 2007)",
        "verified": true
      },
      {
        "title": "Fresnel Effect Node",
        "url": "https://docs.unity3d.com/Packages/com.unity.shadergraph@17.0/manual/Fresnel-Effect-Node.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "What is a Rim Light — 3 Point Lighting Techniques Explained",
        "url": "https://www.studiobinder.com/blog/what-is-a-rim-light-photography-definition/",
        "kind": "article",
        "sourceName": "StudioBinder",
        "verified": true
      }
    ]
  },
  {
    "slug": "bounce-card-fill-light",
    "name": "Bounce Card & Fill Light",
    "ptName": "Rebatedor e luz de preenchimento",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Luz suave, vinda de um rebatedor ou de uma fonte fraca, que clareia as sombras da key. A razão key/fill controla o contraste.",
    "technicalExplanation": "A fill soma luz ao lado que a key não alcança. A razão key:fill compara as duas iluminâncias no sujeito, e cada stop dobra a razão: 2:1 é 1 stop, 4:1 são 2, 8:1 são 3. Há outra convenção, (key+fill):fill, que compara o lado iluminado com a sombra: key 4 e fill 1 dão 4:1 na primeira e 5:1 na segunda. Diga sempre qual usa. O rebatedor não emite luz própria. Para um card difuso circular de raio r, de frente para o ponto, no eixo e à distância d, E_fill = E_card · ρ · r²/(r² + d²), em que ρ é o albedo e E_card a iluminância que chega ao card. Card maior ou mais próximo preenche mais.",
    "howItWorks": "1. Posicione a key e meça sua iluminância no sujeito, com as outras luzes apagadas. 2. Escolha a razão: perto de 2:1 para um visual aberto, 4:1 a 8:1 para um visual dramático. 3. Coloque o card no lado da sombra, virado para pegar a key e devolvê-la ao sujeito. 4. Ajuste distância, tamanho ou cor do card até a razão bater. Exemplo: a key dá 1000 lux no sujeito e no card (E_card), ρ = 0,8 e r = 0,5 m. A 0,5 m, a fill é 400 lux e a razão 2,5:1. A 1 m, cai para 160 lux e 6,25:1.",
    "problemsSolved": [
      "Como clarear o lado escuro de um rosto sem apagar o volume?",
      "Como controlar o contraste da minha cena sem mexer na luz principal?",
      "Por que as sombras do meu render saem pretas e sem detalhe?"
    ],
    "whenToUse": [
      "Retratos, produtos e personagens com sombras fechadas demais pela key.",
      "Cinemáticas em que o contraste precisa ser ajustado plano a plano.",
      "Cenas sem iluminação indireta, ou com indireta fraca, que pedem preenchimento artístico."
    ],
    "whenNotToUse": [
      "Quando a iluminação indireta ou o céu já entregam a razão desejada.",
      "Visual de silhueta ou noir, em que a sombra deve fechar.",
      "Quando a key é fraca ou não atinge a posição do card: não há o que rebater."
    ],
    "advantages": [
      "Controla o contraste sem alterar a direção nem a intensidade da key.",
      "O card herda cor e variação da key, e a fill fica coerente com ela.",
      "Por ser uma fonte larga, gera sombras próprias muito suaves."
    ],
    "limitations": [
      "A fill direta sem sombra atravessa a geometria e clareia cavidades que deveriam ficar escuras.",
      "Em path tracer, o card é fonte indireta: com poucas amostras gera ruído e, sem rebatimento difuso, não contribui.",
      "A razão medida vale para um ponto. Se o sujeito se move em relação ao card, ela muda.",
      "Uma fill forte e frontal achata o volume e cria um segundo brilho nos olhos e em superfícies polidas."
    ],
    "applications": [
      "Retrato e fotografia de produto",
      "Iluminação de personagens em cinemáticas",
      "Lookdev em render offline",
      "Vídeo de entrevista"
    ],
    "technologies": [
      "Blender Cycles",
      "Unreal Engine",
      "Path tracing"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "Python"
    ],
    "codeExample": "// Card difusor circular, de frente para o ponto e no eixo dele.\n// eKey: iluminância da key que chega ao card e ao sujeito.\nfunction cardFill(eKey, albedo, radius, dist) {\n  const formFactor = radius ** 2 / (radius ** 2 + dist ** 2);\n  return eKey * albedo * formFactor;\n}\n\nfunction ratios(key, fill) {\n  return {\n    keyToFill: key / fill,\n    litToShadow: (key + fill) / fill,\n    stops: Math.log2(key / fill),\n  };\n}\n\nconst eKey = 1000; // lux\nconst near = ratios(eKey, cardFill(eKey, 0.8, 0.5, 0.5));\nconst far = ratios(eKey, cardFill(eKey, 0.8, 0.5, 1.0));\n\nconsole.assert(Math.abs(near.keyToFill - 2.5) < 1e-9, 'card perto: 2.5:1');\nconsole.assert(Math.abs(far.keyToFill - 6.25) < 1e-9, 'card longe: 6.25:1');\nconsole.log(near, far);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione uma fill light suave no lado oposto à key. Entradas: cena, key e razão key:fill desejada (padrão 4:1). Saída: luz de área grande, sem alterar a key. Critério: a iluminância da fill no sujeito é a da key dividida pela razão, com tolerância de 10%.",
    "aiAdvancedPrompt": "Monte o preenchimento de um sujeito com um bounce card. Entradas: posição e intensidade da key, posição do sujeito, albedo do card (0 a 1), tamanho e razão key:fill. Crie um plano difuso no lado da sombra, orientado para receber a key e refletir no sujeito. Renderize passes separados: só key direta e só luz rebatida pelo card, ambos em valores lineares, sem tone mapping. Calcule a razão das luminâncias em um ponto de mesmo albedo e ajuste distância ou tamanho até ficar a 10% do alvo. Saídas: transformações do card, razão medida e em stops, e a convenção usada.",
    "aiKeywords": [
      "bounce card",
      "reflector",
      "fill light",
      "fill ratio",
      "lighting ratio",
      "key to fill",
      "negative fill"
    ],
    "aiCaveats": [
      "Declare se a razão é key:fill ou (key+fill):fill; misturar as duas erra o contraste.",
      "Meça em espaço linear, antes de exposição automática e tone mapping; valores sRGB do print não dão a razão.",
      "Não some uma luz de fill no lugar do card e mantenha o card: o preenchimento conta duas vezes.",
      "A fórmula r²/(r² + d²) só vale para disco difuso paralelo e no eixo; card inclinado entrega menos."
    ],
    "tags": [
      "iluminação",
      "luz",
      "cinematografia",
      "renderização",
      "câmera"
    ],
    "references": [
      {
        "title": "Lighting ratio",
        "url": "https://en.wikipedia.org/wiki/Lighting_ratio",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": true
      },
      {
        "title": "Fill light",
        "url": "https://en.wikipedia.org/wiki/Fill_light",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": true
      }
    ]
  },
  {
    "slug": "color-temperature",
    "name": "Color Temperature",
    "ptName": "Temperatura de cor",
    "acronym": "CCT",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "fenomeno_fisico",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Descreve o tom de uma luz pela temperatura, em kelvin, de um corpo negro de cor igual ou próxima: valores baixos são alaranjados, altos são azulados.",
    "technicalExplanation": "Um corpo negro emite um espectro que depende só da temperatura T, dado pela lei de Planck. O pico segue Wien: λ ≈ 2898/T µm. Ao variar T, a cromaticidade percorre uma curva, o locus planckiano. Para luzes fora da curva, como LEDs, usa-se a temperatura correlata (CCT): o ponto do locus mais próximo. A distância até a curva, Duv, indica o desvio para verde ou magenta, e a CIE só considera a CCT significativa até cerca de 0,05. A escala em kelvin não é uniforme ao olho. O mired, M = 1.000.000/T, se aproxima melhor de passos iguais. No render, a CCT define só a cromaticidade; a intensidade vem à parte.",
    "howItWorks": "1) Escolha T, por exemplo 2700 K. 2) Obtenha x e y no locus, integrando Planck com as funções de cor CIE ou usando a spline de Kim (1667 a 25000 K). 3) Converta xyY com Y = 1 para RGB linear do espaço de trabalho. 4) Corte negativos, normalize e multiplique pela intensidade. Em mired, 2700 K vale 370,4 e 3200 K vale 312,5: diferença de 57,9. Já 5600 K para 6100 K, os mesmos 500 K, muda só 15 mired.",
    "problemsSolved": [
      "Como fazer a luz de uma vela parecer quente e a de um céu nublado parecer fria sem escolher RGB no olho?",
      "Como configurar lâmpadas virtuais com o mesmo valor impresso na embalagem das reais?",
      "Como animar a luz do entardecer sem saltos de cor perceptíveis?"
    ],
    "whenToUse": [
      "Luzes que imitam fontes reais: lâmpadas, chama, sol e céu.",
      "Ciclos de dia e noite e controles de iluminação para artistas.",
      "Balanço de branco de câmera virtual ou de foto."
    ],
    "whenNotToUse": [
      "Luzes saturadas, como neon, sirene ou magia: use RGB direto, porque o locus não passa por essas cores.",
      "Quando a reprodução de cor dos objetos importa: a CCT não descreve o espectro, use dados espectrais."
    ],
    "advantages": [
      "Um único número, ligado a especificações de lâmpadas e câmeras.",
      "Mantém as luzes numa faixa de branco plausível.",
      "A conversão é barata e pode ser pré-calculada em tabela."
    ],
    "limitations": [
      "Duas fontes com a mesma CCT podem ter espectros e Duv diferentes e colorir objetos de modo distinto.",
      "O corpo negro de 6500 K não coincide com o D65, o branco do sRGB: fica um pouco fora dele, com leve desvio de tom.",
      "Em temperaturas baixas a cor sai do gamut sRGB e o canal negativo precisa ser cortado.",
      "A cor na tela depende do balanço de branco e do tone mapping, então 2700 K pode parecer neutro após adaptação."
    ],
    "applications": [
      "Iluminação de interiores em visualização arquitetônica.",
      "Sol e céu em jogos com ciclo de dia.",
      "Fogo, brasas e metal incandescente.",
      "Correção de branco em fotografia e vídeo."
    ],
    "technologies": [
      "Unity",
      "pbrt",
      "CIE 1931",
      "sRGB"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// CCT (K) -> cor linear sRGB, pela spline de Kim no locus planckiano\nfunction cctToLinearRgb(T) {\n  if (T < 1667 || T > 25000) throw new RangeError('T fora de 1667-25000 K');\n  const u = 1000 / T;\n  const x = T <= 4000\n    ? -0.2661239 * u ** 3 - 0.234358 * u ** 2 + 0.8776956 * u + 0.17991\n    : -3.0258469 * u ** 3 + 2.1070379 * u ** 2 + 0.2226347 * u + 0.24039;\n  const c = T <= 2222 ? [-1.1063814, -1.3481102, 2.18555832, -0.20219683]\n    : T <= 4000 ? [-0.9549476, -1.37418593, 2.09137015, -0.16748867]\n    : [3.081758, -5.8733867, 3.75112997, -0.37001483];\n  const y = ((c[0] * x + c[1]) * x + c[2]) * x + c[3];\n  const X = x / y, Z = (1 - x - y) / y; // Y = 1\n  const rgb = [\n    3.2406 * X - 1.5372 - 0.4986 * Z,\n    -0.9689 * X + 1.8758 + 0.0415 * Z,\n    0.0557 * X - 0.204 + 1.057 * Z,\n  ].map((v) => Math.max(0, v)); // corta o que sai do gamut\n  const max = Math.max(...rgb);\n  return { x, y, rgb: rgb.map((v) => v / max), mired: 1e6 / T };\n}\n\nconst warm = cctToLinearRgb(2700);\nconst day = cctToLinearRgb(6500);\nconsole.assert(Math.abs(day.x - 0.3135) < 0.001 && Math.abs(day.y - 0.3237) < 0.001);\nconsole.assert(warm.rgb[0] === 1 && warm.rgb[1] > warm.rgb[2]);\nconsole.log(warm.rgb, day.rgb, Math.round(warm.mired));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva uma função que receba a temperatura em kelvin (1667 a 25000) e devolva a cor em RGB linear sRGB usando a spline de Kim do locus planckiano. Teste: 2700 K deve dar r > g > b e 6500 K deve ficar quase branco.",
    "aiAdvancedPrompt": "Implemente luzes por temperatura de cor no meu renderer. Entradas: T em kelvin (1667 a 25000), intensidade em unidade fotométrica e filtro RGB linear. Calcule xy pela spline de Kim, converta para RGB linear do espaço de trabalho, corte negativos e normalize pela luminância (Y = 1) para que mudar T não altere o brilho. Interpole animações em mired (1e6/T). Aplique a conversão antes do tone mapping, nunca em valores já codificados em gamma. Critério: a luminância varia menos de 1% entre 3000 e 10000 K.",
    "aiKeywords": [
      "Kelvin",
      "blackbody",
      "Planckian locus",
      "mired",
      "correlated color temperature",
      "Duv",
      "white balance",
      "D65"
    ],
    "aiCaveats": [
      "Converta para RGB linear; aplicar a cor em sRGB codificado muda o tom e a energia.",
      "Normalizar pelo maior canal altera a luminância conforme T; normalize por Y se a intensidade for fotométrica.",
      "A spline de Kim vale de 1667 a 25000 K; fora disso ela extrapola sem sentido.",
      "Quente e frio nomeiam a aparência: 1800 K é a luz quente e tem temperatura física menor."
    ],
    "tags": [
      "luz",
      "iluminação",
      "cor",
      "física",
      "renderização"
    ],
    "references": [
      {
        "title": "Planckian locus",
        "url": "https://en.wikipedia.org/wiki/Planckian_locus",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": true
      },
      {
        "title": "4.4 Light Emission",
        "url": "https://pbr-book.org/4ed/Radiometry,_Spectra,_and_Color/Light_Emission",
        "kind": "docs",
        "sourceName": "Physically Based Rendering",
        "verified": true
      },
      {
        "title": "Light.colorTemperature",
        "url": "https://docs.unity3d.com/2020.3/Documentation/ScriptReference/Light-colorTemperature.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "clustered-shading",
    "name": "Clustered Forward / Deferred Shading",
    "ptName": "Sombreamento por clusters",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Divide o frustum em células 3D e guarda a lista de luzes de cada uma, para que cada pixel avalie só as luzes que podem alcançá-lo.",
    "technicalExplanation": "O custo ingênuo do sombreamento é pixels × luzes. A técnica corta o frustum em uma grade: blocos em x e y na tela e fatias em profundidade. Cada célula (cluster) guarda índices das luzes cujo volume de alcance a intersecta. No shader, o pixel calcula sua célula e percorre só essa lista. O custo passa a ser pixels × luzes por célula, mais a atribuição das luzes. As fatias costumam ser exponenciais, z(k) = near × (far/near)^(k/N), para que as células próximas não fiquem longas demais. Em forward, a lista é lida ao desenhar a geometria, o que atende transparência e MSAA. Em deferred, é lida no passe que consome o G-buffer. Cada luz precisa de raio de alcance finito.",
    "howItWorks": "1. Defina a grade, por exemplo 16 × 9 × 24 = 3456 clusters. 2. Em CPU ou compute shader, teste o volume de cada luz contra os limites dos clusters em view space. 3. Grave uma lista compacta de índices e, por cluster, o par (início, quantidade). 4. No fragmento, ache x e y pela posição na tela e a fatia por k = floor(N × ln(z/near) / ln(far/near)). Com near = 0,1, far = 100, N = 24 e z = 5, k = 13, fatia que vai de 4,22 a 5,62. Em 1920 × 1080, o pixel (960, 540) cai em x = 8, y = 4, índice 8 + 16×4 + 144×13 = 1944. 5. Some só as luzes dessa lista.",
    "problemsSolved": [
      "Como colocar centenas de luzes dinâmicas na cena sem o frame rate despencar?",
      "Como iluminar vidro e partículas com muitas luzes, se o deferred não lida bem com transparência?",
      "Por que minhas listas de luz por bloco de tela incham onde há um grande salto de profundidade?"
    ],
    "whenToUse": [
      "Cenas com muitas luzes locais de alcance limitado",
      "Renderizador forward que precisa de MSAA ou transparência com muitas luzes",
      "Câmeras com grande variação de profundidade, onde blocos só em 2D agrupam luzes demais"
    ],
    "whenNotToUse": [
      "Cenas com poucas luzes, em que um laço simples custa menos",
      "Iluminação dominada por luz direcional ou ambiente, que atinge todos os clusters",
      "Alvo sem compute shader e sem orçamento de CPU para montar as listas a cada frame"
    ],
    "advantages": [
      "Listas mais justas que as de tiles 2D quando há descontinuidades de profundidade",
      "Serve a forward e a deferred com a mesma estrutura",
      "A grade cobre o volume visível, então superfícies transparentes também consultam as listas"
    ],
    "limitations": [
      "Luzes com raio grande entram em muitos clusters e anulam o ganho",
      "Sombras continuam caras: a técnica escolhe luzes, mas cada luz com sombra ainda pede seu shadow map",
      "Buffers de tamanho fixo estouram em áreas densas e luzes somem em blocos visíveis",
      "Cortar a luz no raio altera a queda física 1/d²; sem uma janela suave aparece uma borda"
    ],
    "applications": [
      "Jogos com muitas luzes dinâmicas",
      "Cenas urbanas noturnas e interiores com muitas luminárias",
      "Motores forward para realidade virtual com MSAA",
      "Atribuição de decals e reflection probes na mesma grade"
    ],
    "technologies": [
      "WebGPU",
      "Compute Shaders",
      "Storage Buffers"
    ],
    "libraries": [],
    "languages": [
      "WGSL",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "const near = 0.1, far = 100;\nconst NX = 16, NY = 9, NZ = 24;\nconst sliceOf = (z) =>\n  Math.floor(NZ * Math.log(z / near) / Math.log(far / near));\nconst sliceDepth = (k) => near * (far / near) ** (k / NZ);\nconst clusterIndex = (px, py, z, w, h) => {\n  const x = Math.floor((px / w) * NX);\n  const y = Math.floor((py / h) * NY);\n  return x + NX * y + NX * NY * sliceOf(z);\n};\n// teste conservador no eixo z: a esfera toca a fatia k?\nconst touchesSlice = (lightZ, radius, k) =>\n  lightZ + radius >= sliceDepth(k) && lightZ - radius <= sliceDepth(k + 1);\n\nconst index = clusterIndex(960, 540, 5, 1920, 1080);\nconsole.assert(index === 1944, 'indice do cluster');\nconst slices = [...Array(NZ).keys()].filter((k) => touchesSlice(5, 1, k));\nconsole.assert(slices[0] === 12 && slices.at(-1) === 14, 'fatias');\nconsole.log(index, slices);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente clustered forward shading para luzes pontuais. Entradas: câmera, lista de luzes com posição, cor e raio. Saída: imagem iluminada usando uma grade 16×9×24. Critério: a imagem deve coincidir com a do laço sobre todas as luzes.",
    "aiAdvancedPrompt": "Implemente clustered shading em WebGPU. Entradas: luzes (posição em view space, raio, cor), near, far, resolução e dimensões da grade. Um compute shader testa esfera contra AABB de cada cluster e grava índices em storage buffer, com par (início, quantidade) por cluster e contador de estouro. O fragment shader usa fatias exponenciais, k = floor(N × ln(z/near) / ln(far/near)), e uma janela suave que zera a luz no raio. Critérios: diferença desprezível contra o laço completo, estouro igual a zero e um modo de debug que mostre um mapa de calor de luzes por cluster. Reconstrua os AABBs quando a projeção ou a resolução mudar.",
    "aiKeywords": [
      "clustered forward",
      "clustered deferred",
      "light clusters",
      "light culling",
      "froxel grid",
      "many lights"
    ],
    "aiCaveats": [
      "Conferir se luzes e AABBs estão no mesmo espaço; na convenção OpenGL, usada pelo Three.js, o z visível em view space é negativo",
      "A fatia usa profundidade linear em view space, nunca o valor não linear do depth buffer",
      "Verificar a origem do eixo y da tela, que muda entre WebGPU e WebGL",
      "Tratar estouro da lista de índices com contador e limite explícito"
    ],
    "tags": [
      "performance",
      "luz",
      "gpu",
      "renderização",
      "iluminação"
    ],
    "references": [
      {
        "title": "Clustered Deferred and Forward Shading",
        "url": "https://www.cse.chalmers.se/~uffe/clustered_shading_preprint.pdf",
        "kind": "paper",
        "sourceName": "Olsson, Billeter, Assarsson (Chalmers)",
        "verified": true
      },
      {
        "title": "Clustered Deferred and Forward Shading",
        "url": "https://research.chalmers.se/en/publication/161725",
        "kind": "paper",
        "sourceName": "Chalmers Research",
        "verified": true
      },
      {
        "title": "The Devil is in the Details: idTech 666",
        "url": "https://www.advances.realtimerendering.com/s2016/Siggraph2016_idTech6.pdf",
        "kind": "article",
        "sourceName": "SIGGRAPH 2016 Advances in Real-Time Rendering",
        "verified": true
      }
    ]
  },
  {
    "slug": "tiled-lighting",
    "name": "Tiled Lighting",
    "ptName": "Iluminação em tiles",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Divide a tela em blocos de pixels e monta, para cada bloco, a lista das luzes que o alcançam. Cada pixel calcula só as luzes da sua lista.",
    "technicalExplanation": "Sem culling, o custo de iluminação cresce como pixels × luzes. A técnica corta a tela em tiles (16×16 pixels é comum) e testa o volume de cada luz contra o frustum de cada tile. O custo passa a ser tiles × luzes no culling mais a soma, por pixel, das luzes da lista do tile. O teste precisa ser conservador: aceitar uma luz a mais só custa tempo, rejeitar uma que alcança o tile cria blocos visíveis. Cada luz precisa de um raio de alcance finito. A profundidade mínima e máxima do tile, lida do depth buffer, encurta o frustum. Vale para deferred (tiled deferred) e para forward com depth pre-pass (Forward+).",
    "howItWorks": "1) Renderize a profundidade (depth pre-pass ou G-buffer). 2) Em um compute shader, reduza o depth de cada tile para zMin e zMax. 3) Monte o frustum do tile. 4) Teste a esfera de cada luz contra ele e grave os índices aceitos em um buffer. 5) No shading, o pixel acha seu tile por floor(x/16), floor(y/16) e percorre só essa lista. Exemplo: 1920×1080 dá 120×68 = 8160 tiles. Com 1000 luzes são 8,16 milhões de testes. Se a média for 20 luzes por tile, o shading faz cerca de 41 milhões de avaliações em vez de 2,07 bilhões.",
    "problemsSolved": [
      "Como ter centenas de luzes dinâmicas na cena sem derrubar o frame rate?",
      "Por que cada pixel calcula luzes que nem chegam até ele?",
      "Como usar muitas luzes em forward, mantendo MSAA?"
    ],
    "whenToUse": [
      "Cenas com dezenas a milhares de luzes pontuais ou spot de alcance limitado",
      "Pipelines com compute shader que já têm depth pre-pass ou G-buffer",
      "Forward com MSAA ou materiais variados que precisa de muitas luzes"
    ],
    "whenNotToUse": [
      "Cenas com poucas luzes, onde o passe de culling custa mais do que economiza",
      "Luzes que cobrem a tela inteira, pois entram em todas as listas",
      "Vistas com muitas descontinuidades de profundidade e muitas luzes, onde clustered shading descarta melhor"
    ],
    "advantages": [
      "O custo por pixel passa a depender das luzes próximas, e o total da cena pesa só no culling",
      "Funciona com deferred e forward",
      "O culling roda em paralelo na GPU, um tile por grupo de threads"
    ],
    "limitations": [
      "Um tile com objeto perto e fundo longe tem intervalo zMin a zMax grande e aceita luzes no vazio entre eles",
      "Transparentes não estão no depth opaco e precisam de outra lista ou de um frustum sem o limite de zMin",
      "A lista por tile tem capacidade fixa em implementações simples; o estouro apaga luzes em blocos",
      "O teste esfera contra planos aceita falsos positivos perto dos cantos do frustum"
    ],
    "applications": [
      "Jogos com muitos postes, tiros, faíscas e lâmpadas dinâmicas",
      "Cenas urbanas noturnas e interiores com muitas fontes locais",
      "Forward+ para materiais transparentes iluminados por muitas luzes",
      "Visualização arquitetônica interativa com muitas luminárias"
    ],
    "technologies": [
      "Compute shader",
      "Direct3D 11",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "AMD TiledLighting11",
        "ecosystem": "Direct3D 11",
        "url": "https://github.com/GPUOpen-LibrariesAndSDKs/TiledLighting11/releases/tag/v1.3"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Culling 2D: luzes como círculos na tela (pixels) com intervalo de profundidade\nconst TILE = 16;\nfunction touches(light, tx, ty, zMin, zMax) {\n  const x0 = tx * TILE, y0 = ty * TILE;\n  // ponto do retângulo do tile mais próximo do centro da luz\n  const px = Math.max(x0, Math.min(light.x, x0 + TILE));\n  const py = Math.max(y0, Math.min(light.y, y0 + TILE));\n  const inside = (light.x - px) ** 2 + (light.y - py) ** 2 <= light.r ** 2;\n  const depth = light.z + light.zr >= zMin && light.z - light.zr <= zMax;\n  return inside && depth;\n}\nconst lights = [\n  { x: 8, y: 8, r: 4, z: 5, zr: 1 },   // dentro do tile (0,0)\n  { x: 20, y: 8, r: 6, z: 5, zr: 1 },  // vaza do tile (1,0) para o (0,0)\n  { x: 8, y: 8, r: 4, z: 50, zr: 2 },  // atrás da geometria\n  { x: 200, y: 8, r: 10, z: 5, zr: 1 } // longe na tela\n];\nconst list = lights.map((l, i) => i).filter(i => touches(lights[i], 0, 0, 4, 10));\nconsole.assert(list.join() === '0,1', 'lista errada');\nconsole.log('luzes do tile (0,0):', list);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente tiled light culling com tiles de 16×16. Entradas: depth buffer, matriz de projeção e luzes (posição em view space, raio). Saída: lista de índices por tile. Verifique que a imagem é igual à do loop com todas as luzes.",
    "aiAdvancedPrompt": "Implemente Forward+ com depth pre-pass, compute shader de culling e shading que lê a lista do tile. Entradas: depth, matriz inversa de projeção, buffer de luzes (posição em view space, raio, cor), tileSize=16 e maxLightsPerTile. Saídas: contagem e índices por tile e um heatmap de luzes por tile. Calcule zMin e zMax por tile, teste esfera contra os planos do frustum e trate transparentes com intervalo que começa no near plane. Critério: diferença por pixel contra a força bruta abaixo de 1/255 quando nenhum tile estoura, e um contador de tiles estourados visível.",
    "aiKeywords": [
      "Forward+",
      "tiled deferred",
      "light culling",
      "tiled shading",
      "compute shader",
      "depth bounds",
      "light list",
      "many lights"
    ],
    "aiCaveats": [
      "Posição da luz e planos do tile devem estar no mesmo espaço; misturar world e view space apaga luzes em blocos",
      "Converta zMin e zMax para profundidade linear em view space antes de comparar com as luzes; em reversed-Z, o menor valor do buffer é o ponto mais distante",
      "A atenuação deve chegar a zero no raio usado no culling, senão aparecem bordas quadradas",
      "Recrie os buffers de listas quando a resolução mudar e libere os antigos"
    ],
    "tags": [
      "performance",
      "gpu",
      "iluminação",
      "renderização",
      "luz",
      "pipeline"
    ],
    "references": [
      {
        "title": "Forward+: Bringing Deferred Lighting to the Next Level",
        "url": "https://takahiroharada.github.io/forward+",
        "kind": "article",
        "sourceName": "Takahiro Harada",
        "verified": true
      },
      {
        "title": "Tiled and clustered forward shading: supporting transparency and MSAA",
        "url": "https://research.chalmers.se/en/publication/161726",
        "kind": "paper",
        "sourceName": "Chalmers Research",
        "verified": true
      },
      {
        "title": "AMD TiledLighting11 sample",
        "url": "https://github.com/GPUOpen-LibrariesAndSDKs/TiledLighting11/releases/tag/v1.3",
        "kind": "repo",
        "sourceName": "GPUOpen (AMD)",
        "verified": true
      }
    ]
  },
  {
    "slug": "many-light-sampling",
    "name": "Many-Light Sampling",
    "ptName": "Amostragem de Muitas Luzes",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Organiza milhares de luzes em uma árvore e avalia ou sorteia só as que mais pesam em cada ponto, com custo que cresce bem menos que o número de luzes.",
    "technicalExplanation": "Somar todas as luzes custa O(N) por ponto sombreado, mais um raio de sombra para cada uma. Uma árvore de luzes agrupa emissores e guarda em cada nó a potência total, a caixa envolvente e um cone de orientações. Com isso se estima quanto um grupo pode contribuir, em geral algo como potência × cosseno / d². Lightcuts escolhe um corte da árvore e troca cada grupo por uma luz representante, refinando até o limite de erro. A light BVH estocástica desce a árvore sorteando um filho em proporção à importância e divide a contribuição pela probabilidade: estimador = f(luz) / p(luz). A média é a soma correta se toda luz que contribui tiver p > 0. O erro aparece como ruído.",
    "howItWorks": "1. Construa uma árvore binária com as luzes nas folhas, agrupando por posição e orientação. 2. Em cada nó, some a potência e una caixas e cones. 3. No ponto sombreado, calcule a importância dos dois filhos. Exemplo: o esquerdo tem potência 80 a distância 4 (80/16 = 5) e o direito potência 40 a distância 2 (40/4 = 10), então P esquerdo = 1/3. 4. Com u = 0,6, vá à direita e reescale: u = (0,6 - 1/3) / (2/3) = 0,4. 5. Repita até uma folha, multiplicando as probabilidades. Se o próximo nível dá 0,6 à esquerda, p = 2/3 × 0,6 = 0,4. 6. Trace o raio de sombra só para essa luz e divida o resultado por p. A variante lightcuts refina o nó de maior limite de erro até ele ficar abaixo de 2% do total estimado.",
    "problemsSolved": [
      "Como iluminar uma cena com milhares de luzes sem testar todas em cada pixel?",
      "Por que o path tracer fica tão ruidoso quando a cena tem muitas lâmpadas pequenas?"
    ],
    "whenToUse": [
      "Cenas com centenas ou milhares de emissores, como cidades à noite ou malhas emissivas",
      "Path tracing em que o sorteio uniforme ou só por potência gera ruído alto",
      "Luzes com sombra em que o raio de visibilidade domina o custo"
    ],
    "whenNotToUse": [
      "Poucas luzes, em que o laço direto é mais barato e não tem ruído",
      "Rasterização com luzes de alcance finito e sem sombra, onde clustered ou tiled shading resolvem",
      "Imagem de poucas amostras sem denoiser nem acumulação temporal"
    ],
    "advantages": [
      "Custo por amostra cresce perto de log N em uma árvore balanceada",
      "Considera distância e orientação no ponto, coisa que uma tabela só de potência ignora",
      "Aceita pontos, esferas e triângulos emissivos na mesma estrutura"
    ],
    "limitations": [
      "A importância ignora visibilidade: uma luz forte atrás de uma parede continua sendo sorteada e desperdiça o raio",
      "Luzes em movimento exigem reajustar ou reconstruir a árvore, e o refit degrada as caixas com o tempo",
      "Perto ou dentro da caixa de um grupo, d tende a zero. Sem um piso para d² em unidades de cena, a importância estoura",
      "Lightcuts usa o mesmo representante na imagem toda e precisa de limites de erro específicos por tipo de luz e material"
    ],
    "applications": [
      "Renderização offline de cenas de produção com muitas lâmpadas",
      "Malhas emissivas com milhares de triângulos em path tracers",
      "Luzes virtuais (VPLs) para aproximar iluminação indireta",
      "Geração de candidatos iniciais para ReSTIR"
    ],
    "technologies": [
      "Path tracing",
      "Ray tracing em GPU",
      "BVH"
    ],
    "libraries": [],
    "languages": [
      "C++",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Árvore de luzes em 1D: sorteia uma luz por potência / distância²\nconst leaf = (x, power, visible = 1) => ({ x, power, visible });\nconst node = (a, b) => ({ a, b, power: a.power + b.power,\n  x: (a.x * a.power + b.x * b.power) / (a.power + b.power) });\n\nconst importance = (n, p) => n.power / Math.max((n.x - p) ** 2, 1);\n\nfunction pickLight(tree, p, u) {\n  let n = tree, pdf = 1;\n  while (n.a) {\n    const ia = importance(n.a, p), ib = importance(n.b, p);\n    const pa = ia / (ia + ib);\n    if (u < pa) { n = n.a; pdf *= pa; u /= pa; }\n    else { n = n.b; pdf *= 1 - pa; u = (u - pa) / (1 - pa); }\n  }\n  return { light: n, pdf };\n}\n\n// A luz em x = 2 está na sombra: a árvore não sabe disso, só o raio\nconst shade = (l, p) => l.visible * importance(l, p);\nconst lights = [leaf(1, 20), leaf(2, 5, 0), leaf(8, 40), leaf(9, 10)];\nconst tree = node(node(lights[0], lights[1]), node(lights[2], lights[3]));\nconst p = 0;\nconst exact = lights.reduce((s, l) => s + shade(l, p), 0);\n\n// Média de contribuição / pdf com u estratificado aproxima a soma exata\nconst N = 10000;\nlet sum = 0;\nfor (let i = 0; i < N; i++) {\n  const { light, pdf } = pickLight(tree, p, (i + 0.5) / N);\n  sum += shade(light, p) / pdf;\n}\nconsole.assert(Math.abs(sum / N - exact) / exact < 0.01, 'estimador errado');\nconsole.log(exact.toFixed(3), (sum / N).toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente uma light BVH para luzes pontuais. Entrada: lista de {posição, potência} e ponto sombreado. Saída: índice de uma luz e sua probabilidade, usando um único número aleatório. Verifique que as probabilidades de todas as folhas somam 1.",
    "aiAdvancedPrompt": "Implemente amostragem de muitas luzes com árvore de luzes em um path tracer. Entradas: emissores com posição, potência e cone de orientação (eixo, theta_o, theta_e), ponto e normal. Construa a árvore com uma heurística que pese potência, área da caixa e abertura do cone. Na descida, use importância ≈ potência × fator de orientação conservador / max(d², piso), com um único u reescalado a cada nível. Saídas: luz escolhida e pdf. Exponha também a função pdf(luz, ponto) para MIS. Critério: as pdfs somam 1, toda luz visível tem pdf > 0 e a média de muitas amostras converge para a soma exata, com variância menor que a do sorteio uniforme.",
    "aiKeywords": [
      "light BVH",
      "light tree",
      "lightcuts",
      "many-light sampling",
      "stochastic light sampling",
      "adaptive tree splitting",
      "importance sampling",
      "next event estimation"
    ],
    "aiCaveats": [
      "Posição, caixas e cones precisam estar no mesmo espaço do ponto sombreado, normalmente world space",
      "A pdf usada no MIS tem de repetir exatamente a descida da amostragem, inclusive os pisos de distância",
      "Importância zero por um limite de cosseno apertado demais remove luz e escurece a imagem sem aviso",
      "Reescalar u a cada nível gasta bits de precisão em float32 em árvores profundas"
    ],
    "tags": [
      "iluminação",
      "ray-tracing",
      "amostragem",
      "performance",
      "renderização",
      "luz"
    ],
    "references": [
      {
        "title": "Lightcuts: A Scalable Approach to Illumination",
        "url": "https://www.graphics.cornell.edu/~bjw/lightcuts.pdf",
        "kind": "paper",
        "sourceName": "Cornell University, SIGGRAPH 2005",
        "verified": true
      },
      {
        "title": "Importance Sampling of Many Lights with Adaptive Tree Splitting",
        "url": "https://fpsunflower.github.io/ckulla/data/many-lights-hpg2018.pdf",
        "kind": "paper",
        "sourceName": "Conty Estevez e Kulla, HPG 2018",
        "verified": true
      }
    ]
  },
  {
    "slug": "restir",
    "name": "ReSTIR",
    "ptName": "Reamostragem espaço-temporal com reservatórios",
    "acronym": "ReSTIR",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "algoritmo",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Algoritmo que reamostra candidatos de luz com reservatórios e reusa a escolha entre pixels vizinhos e frames, reduzindo o ruído do ray tracing com poucos raios.",
    "technicalExplanation": "RIS gera M candidatos com uma pdf barata p, dá a cada um o peso w = p̂(x)/p(x) e escolhe um com probabilidade proporcional a w. A função alvo p̂ costuma ser a contribuição sem sombra (BSDF × emissão × geometria). A escolha y é sombreada como f(y) × W, com W = wsum / (M × p̂(y)). O reservatório guarda só y, wsum, M e W, então a memória por pixel é constante. Dois reservatórios se combinam em O(1): a amostra vizinha entra com peso p̂q(y) × W × M, avaliado no pixel atual q. Esse reuso faz cada pixel aproveitar muito mais candidatos do que gerou. Ignorar que os pixels têm domínios e visibilidades diferentes gera viés, corrigido com pesos MIS. O artigo de 2020 trata luz direta; GRIS (2022) estende a teoria a caminhos completos.",
    "howItWorks": "1. Cada pixel sorteia candidatos de luz (32 no artigo) e faz reservoir sampling ponderado.\n2. Um raio de sombra testa o escolhido; se estiver oculto, ele é descartado.\n3. O reservatório do frame anterior, achado por reprojeção, é combinado, com M limitado a 20 vezes o atual.\n4. Reservatórios de vizinhos (5 pontos num raio de 30 pixels, na versão com viés) são combinados.\n5. O pixel sombreia a amostra final e guarda o reservatório.\nExemplo: pesos 1, 3 e 6 somam 10, então as chances são 10%, 30% e 60%. Se o de peso 6 vence e p̂ = 6, W = 10 / (3 × 6) ≈ 0,556.",
    "problemsSolved": [
      "Como iluminar uma cena com milhares de luzes dinâmicas traçando poucos raios por pixel?",
      "Como fazer um pixel aproveitar as boas amostras de luz que os vizinhos já encontraram?"
    ],
    "whenToUse": [
      "Luz direta de muitas luzes emissivas e móveis em ray tracing em tempo real.",
      "Path tracing interativo com cerca de uma amostra por pixel antes do denoiser."
    ],
    "whenNotToUse": [
      "Cenas com poucas luzes analíticas, em que amostrar todas é mais simples e barato.",
      "Hardware sem ray tracing rápido nem memória para os buffers de reservatórios.",
      "Render offline que exige amostras independentes e convergência sem ajuste de correlação."
    ],
    "advantages": [
      "Memória e custo de combinação constantes por reservatório.",
      "Não precisa pré-construir estrutura de luzes por frame na versão básica.",
      "No artigo, atinge o mesmo erro 6 a 60 vezes mais rápido que métodos anteriores no modo sem viés."
    ],
    "limitations": [
      "O modo com viés escurece regiões, sobretudo em bordas de sombra e descontinuidades de geometria.",
      "Amostras correlacionadas formam manchas que o denoiser trata mal.",
      "Sem limite de M, o histórico domina e a imagem demora a reagir a luz ou objeto que se move.",
      "Desoclusões ficam sem histórico e mostram mais ruído."
    ],
    "applications": [
      "Luz direta em jogos com ray tracing e muitos emissores.",
      "Iluminação global com reuso de caminhos (ReSTIR GI e PT).",
      "Visualização interativa de cenas noturnas com sinais, telas e fogos."
    ],
    "technologies": [
      "DirectX Raytracing",
      "Vulkan Ray Tracing",
      "NVIDIA OptiX"
    ],
    "libraries": [
      {
        "name": "RTXDI",
        "ecosystem": "C++/HLSL",
        "url": "https://github.com/NVIDIA-RTX/RTXDI"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// RIS com reservatório e reuso de um vizinho (sem oclusão).\nfunction createReservoir() {\n  return { y: null, pHat: 0, wsum: 0, M: 0, W: 0 };\n}\nfunction update(r, y, pHat, w, count, rand) {\n  r.wsum += w;\n  r.M += count;\n  if (rand() * r.wsum < w) { r.y = y; r.pHat = pHat; }\n}\nfunction finalize(r) {\n  r.W = r.pHat > 0 ? r.wsum / (r.M * r.pHat) : 0;\n}\n// Combina o vizinho: pHat reavaliada no pixel atual.\nfunction merge(r, n, target, rand) {\n  const pHat = target[n.y];\n  update(r, n.y, pHat, pHat * n.W * n.M, n.M, rand);\n}\nlet seed = 1;\nconst rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;\n\n// 3 luzes, pdf uniforme p = 1/3; pHat = contribuição sem sombra em cada pixel.\nconst lights = [1, 3, 6];\nconst neighborLights = [4, 2, 3];\nfunction sample(target) {\n  const r = createReservoir();\n  for (let k = 0; k < 4; k++) {\n    const x = Math.floor(rand() * 3);\n    update(r, x, target[x], target[x] * 3, 1, rand);\n  }\n  finalize(r);\n  return r;\n}\nconst N = 20000;\nlet sum = 0;\nfor (let i = 0; i < N; i++) {\n  const r = sample(lights);\n  merge(r, sample(neighborLights), lights, rand);\n  finalize(r);\n  sum += lights[r.y] * r.W; // f = pHat neste exemplo\n}\nconsole.assert(Math.abs(sum / N - 10) < 0.1, \"estimativa deve ser 10\");\nconsole.log(\"estimativa:\", (sum / N).toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente RIS com reservatório para luz direta: entrada é o ponto, a normal e a lista de luzes; gere 32 candidatos, use p̂ sem sombra, trace 1 raio de sombra no escolhido e compare a média de 1000 frames com a soma exata das luzes.",
    "aiAdvancedPrompt": "Implemente ReSTIR DI em compute shader. Entradas: G-buffer, motion vectors, lista de luzes emissivas e estrutura de aceleração. Saídas: radiância direta e buffer de reservatórios (amostra, wsum, M, W). Passos: 32 candidatos por pixel, teste de visibilidade, reuso temporal com M limitado a 20x o atual, reuso espacial com 5 vizinhos em raio de 30 px, rejeitando diferenças grandes de normal e profundidade. Ofereça modo sem viés com pesos MIS e raios de visibilidade. Aceite: no modo sem viés e com luzes paradas, a média de muitos frames independentes (sem temporal) converge para a referência path traced.",
    "aiKeywords": [
      "reservoir resampling",
      "RIS",
      "weighted reservoir sampling",
      "ReSTIR DI",
      "spatiotemporal reuse",
      "many-light sampling",
      "GRIS"
    ],
    "aiCaveats": [
      "p̂q precisa ser avaliada no pixel atual ao combinar; reusar o wsum do vizinho direto distorce o resultado.",
      "Posições e normais do frame anterior devem estar no mesmo espaço do atual, senão a reprojeção valida vizinhos errados.",
      "Sem ping-pong entre buffers, o reuso espacial lê reservatórios já sobrescritos no mesmo passo.",
      "Converta a pdf de área para ângulo sólido de forma consistente entre p e p̂."
    ],
    "tags": [
      "iluminação",
      "ray-tracing",
      "amostragem",
      "renderização",
      "gpu"
    ],
    "references": [
      {
        "title": "Spatiotemporal reservoir resampling for real-time ray tracing with dynamic direct lighting",
        "url": "https://research.nvidia.com/publication/2020-07_spatiotemporal-reservoir-resampling-real-time-ray-tracing-dynamic-direct",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "Generalized Resampled Importance Sampling: Foundations of ReSTIR",
        "url": "https://research.nvidia.com/labs/rtr/publication/lin2022generalized",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "RTXDI",
        "url": "https://github.com/NVIDIA-RTX/RTXDI",
        "kind": "repo",
        "sourceName": "GitHub",
        "verified": true
      }
    ]
  },
  {
    "slug": "megalights-stochastic",
    "name": "MegaLights Stochastic Lighting",
    "ptName": "Iluminação estocástica MegaLights",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnologia",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Iluminação direta do Unreal Engine 5 que sorteia algumas luzes por pixel, traça raios de sombra até elas e limpa o ruído com um denoiser.",
    "technicalExplanation": "MegaLights estima a soma da luz direta por amostragem. Em vez de sombrear cada luz, cada pixel sorteia N luzes com probabilidade p_i ligada à sua importância, testa a visibilidade com um raio e soma contribuição_i / (N · p_i) das visíveis. Na média o resultado se aproxima da soma completa; em um frame ele é ruidoso. O número de raios é fixo, então o custo de traçado e sombreamento quase não cresce com a quantidade de luzes. O que piora é a qualidade: quando muitas luzes importam no mesmo pixel, as amostras não bastam e o denoiser borra ou deixa rastros. Para escolher bem, o sistema guarda por bloco de 8x8 pixels uma lista das luzes visíveis no frame anterior e reserva parte das amostras, até cerca de 20%, para descobrir luzes ocultas.",
    "howItWorks": "1) Cada pixel recupera a lista de luzes visíveis do bloco no frame anterior. 2) Sorteia N amostras por weighted reservoir sampling, com peso ligado ao logaritmo da luminância do BRDF e ruído azul espaço-temporal. 3) Traça um raio de sombra por amostra. 4) Sombreia só as visíveis. 5) Um único denoiser filtra difuso e especular no tempo e no espaço. Exemplo: três luzes com pesos 6, 3 e 1 têm p = 0,6, 0,3 e 0,1. Elas contribuem 5, 2 e 4, e a terceira está ocluída. Com 1 amostra, o pixel recebe 5/0,6 ≈ 8,33, 2/0,3 ≈ 6,67 ou 0. A média é 0,6·8,33 + 0,3·6,67 = 7, igual a 5 + 2.",
    "problemsSolved": [
      "Como colocar centenas de luzes de área com sombra em uma cena dinâmica sem o custo crescer a cada luz?",
      "Como ter sombras suaves de muitas lâmpadas em tempo real sem gerar lightmaps?"
    ],
    "whenToUse": [
      "Cenas do Unreal Engine 5.5 ou mais novo com muitas luzes locais dinâmicas que se sobrepõem e precisam de sombra",
      "Alvos com ray tracing por hardware, como PS5, Xbox Series X|S e PCs compatíveis",
      "Luzes de área grandes em que shadow maps por luz ficam caros"
    ],
    "whenNotToUse": [
      "Mobile, Switch, PS4 e Xbox One, que não são suportados",
      "Projetos que dependem do Forward Renderer",
      "Cenas com poucas luzes, onde o caminho deferred comum dá qualidade estável sem ruído"
    ],
    "advantages": [
      "Custo por frame quase constante quando o número de luzes aumenta",
      "Sombras de luzes de área traçadas por raio, sem um shadow map por luz",
      "Iluminação totalmente dinâmica, sem pré-cálculo"
    ],
    "limitations": [
      "Muitas luzes relevantes no mesmo pixel causam ruído, borrado e ghosting, sobretudo em movimento e desoclusão",
      "Exige ray tracing por hardware; a sombra segue a geometria simplificada da estrutura de aceleração, que pode divergir da malha visível",
      "A alternativa com Virtual Shadow Maps acrescenta custo de CPU, memória e GPU por luz",
      "Água, nuvens, volumes heterogêneos e volumétricos locais não são suportados, segundo a documentação consultada"
    ],
    "applications": [
      "Interiores com muitas lâmpadas e luminárias",
      "Cidades noturnas com letreiros, postes e faróis",
      "Shows e palcos com refletores animados",
      "Cenas de cinema virtual com várias luzes de área"
    ],
    "aiBasicPrompt": "Configure MegaLights no meu projeto Unreal Engine 5. Entrada: plataforma alvo, versão da engine e número de luzes locais. Saída: passos em Project Settings, ajustes por luz e um teste com MegaLights ligado e desligado. Critério: tempo de GPU e ruído comparados na mesma câmera, com capturas parada e em movimento.",
    "aiAdvancedPrompt": "Audite a iluminação de um nível do Unreal Engine 5 que usa MegaLights. Entrada: versão, plataforma, orçamento de GPU em ms, lista de luzes e capturas com ruído. Verifique luzes dentro de geometria, raio de atenuação, cones e barn doors frouxos, grupos de luzes pequenas que podem virar uma luz de área e uso de Virtual Shadow Maps por luz. Use r.MegaLights.Debug 1, r.MegaLights.Visualize e r.MegaLights.NumSamplesPerPixel. Saída: tabela com problema, correção e medição antes e depois. Critério: orçamento cumprido e sem ghosting visível em um percurso de câmera definido.",
    "aiCaveats": [
      "O custo constante vale para o orçamento de amostras; BVH, instâncias sobrepostas e luzes mal delimitadas ainda custam tempo ou qualidade",
      "Luzes direcionais ficam fora do MegaLights por padrão; é preciso ativar r.MegaLights.DirectionalLights 1",
      "Nomes de CVars e o suporte a recursos mudam entre versões 5.x; confirme na documentação da versão do projeto",
      "O recurso não calcula luz indireta; GI continua sendo papel do Lumen ou de outro sistema"
    ],
    "technologies": [
      "Unreal Engine 5",
      "Ray tracing por hardware"
    ],
    "libraries": [
      {
        "name": "Unreal Engine",
        "ecosystem": "Epic Games",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/megalights-in-unreal-engine"
      }
    ],
    "languages": [
      "C++",
      "HLSL"
    ],
    "codeExample": "// Iluminação direta estocástica em um pixel: poucas amostras, muitas luzes.\nconst luzes = [\n  { peso: 6, contrib: 5.0, visivel: true },\n  { peso: 3, contrib: 2.0, visivel: true },\n  { peso: 1, contrib: 4.0, visivel: false },\n];\nconst total = luzes.reduce((s, l) => s + l.peso, 0);\n\n// Sorteio por peso em uma passada (weighted reservoir sampling).\nfunction escolher(rand) {\n  let soma = 0, escolhida = null;\n  for (const l of luzes) {\n    soma += l.peso;\n    if (rand() < l.peso / soma) escolhida = l;\n  }\n  return escolhida;\n}\n\nlet seed = 1;\nconst rand = () => (seed = (seed * 48271) % 2147483647) / 2147483647;\nconst N = 100000;\nlet acumulado = 0;\nfor (let i = 0; i < N; i++) {\n  const l = escolher(rand);\n  const p = l.peso / total;\n  if (l.visivel) acumulado += l.contrib / p; // raio de sombra\n}\nconst media = acumulado / N;\nconsole.assert(Math.abs(media - 7) < 0.15, \"esperado 5 + 2 = 7\");\nconsole.log(media.toFixed(2));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "MegaLights",
      "stochastic direct lighting",
      "Unreal Engine 5",
      "many lights",
      "weighted reservoir sampling",
      "ray traced shadows",
      "denoising"
    ],
    "tags": [
      "iluminação",
      "ray-tracing",
      "amostragem",
      "renderização",
      "sombras",
      "performance"
    ],
    "references": [
      {
        "title": "MegaLights in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/megalights-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "MegaLights: Stochastic Direct Lighting in Unreal Engine 5 (SIGGRAPH 2025)",
        "url": "https://www.advances.realtimerendering.com/s2025/content/MegaLights_Stochastic_Direct_Lighting_2025.pdf",
        "kind": "paper",
        "sourceName": "Advances in Real-Time Rendering",
        "verified": true
      }
    ]
  },
  {
    "slug": "light-leaking-prevention",
    "name": "Light Leaking Prevention",
    "ptName": "Prevenção de vazamento de luz",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Conjunto de técnicas que impede a iluminação pré-calculada ou por sondas de atravessar paredes e acender o lado que deveria estar escuro.",
    "technicalExplanation": "Uma grade de sondas guarda a luz em pontos esparsos e cada pixel interpola as 8 sondas ao redor. A interpolação trilinear só olha posições, então uma sonda do outro lado de uma parede fina entra na mistura. A correção é multiplicar cada peso por um termo de visibilidade e renormalizar. No DDGI a sonda guarda, por direção, a média da distância e da distância ao quadrado. Com variância v = E[d²] - E[d]², um ponto à distância r > média recebe peso v / (v + (r - média)²), o limite de Chebyshev também usado em variance shadow maps. A implementação de referência ainda eleva esse peso ao cubo para aumentar o contraste. O viés no ponto de consulta evita que a própria superfície se oculte, mas viés alto volta a vazar. Sondas dentro da geometria precisam ser movidas, desligadas ou preenchidas pelas vizinhas válidas.",
    "howItWorks": "1. No bake ou a cada quadro, raios saindo da sonda medem a distância até a geometria. 2. Sondas que veem muitas faces traseiras estão dentro de um sólido: são deslocadas ou desativadas. 3. No shading, o ponto é afastado da superfície pela normal e pela direção da câmera. 4. Cada uma das 8 sondas recebe peso trilinear vezes visibilidade. 5. Os pesos são renormalizados. Exemplo: média 2,0 m e E[d²] = 4,01 dão variância 0,01. Para um ponto a 2,5 m, o peso é 0,01 / (0,01 + 0,25) ≈ 0,038. Com peso trilinear 0,5 para essa sonda (irradiância 5,0) e 0,5 para uma visível (0,1), o resultado cai de 2,55 para ≈ 0,28.",
    "problemsSolved": [
      "Por que aparece luz do sol no canto de uma sala fechada?",
      "Como impedir que a parede fina deixe passar a claridade do cômodo ao lado?"
    ],
    "whenToUse": [
      "Iluminação global por sondas em interiores com paredes, pisos e tetos que separam ambientes claros e escuros",
      "Cenas em que a grade de sondas é mais espaçada que a espessura das paredes",
      "Níveis modulares ou procedurais onde não dá para posicionar cada sonda à mão"
    ],
    "whenNotToUse": [
      "Cenas abertas sem divisórias, em que o custo do teste de visibilidade não muda a imagem",
      "Quando a luz aparece por erro de shadow map (bias ou cascata), que se corrige no sistema de sombras"
    ],
    "advantages": [
      "Permite manter uma grade esparsa sem acender ambientes fechados",
      "O teste estatístico dá uma transição suave com dois valores por direção",
      "Realocação e classificação de sondas reduzem ajustes manuais"
    ],
    "limitations": [
      "Guardar só média e variância falha quando há várias profundidades na mesma direção, como em quinas agudas, e a luz ainda passa",
      "Viés em unidades do mundo depende da escala da cena e do espaçamento: alto demais vaza, baixo demais cria manchas escuras",
      "Se todas as 8 sondas estiverem ocultas, a renormalização amplifica pesos minúsculos e pode trazer a luz errada de volta",
      "Dados de distância ocupam memória extra e, em cenas dinâmicas, ficam atrasados quando a geometria se move"
    ],
    "applications": [
      "Interiores de jogos com sondas dinâmicas (DDGI)",
      "Adaptive Probe Volumes da Unity, com Virtual Offset, Dilation e viés de amostragem",
      "Visualização arquitetônica com salas claras e escuras vizinhas",
      "Volumes de irradiância pré-calculados em navegadores e engines próprias"
    ],
    "technologies": [
      "DDGI",
      "Irradiance volumes",
      "Ray tracing",
      "Variance shadow maps"
    ],
    "libraries": [
      {
        "name": "RTXGI-DDGI",
        "ecosystem": "C++ / DirectX 12 / Vulkan",
        "url": "https://github.com/NVIDIAGameWorks/RTXGI-DDGI"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Peso de visibilidade de uma sonda (teste de Chebyshev; o DDGI ainda eleva ao cubo)\n// mean e mean2: média da distância e da distância ao quadrado\n// vistas pela sonda na direção do ponto\nfunction visibility(dist, mean, mean2) {\n  if (dist <= mean) return 1;\n  const variance = Math.abs(mean2 - mean * mean);\n  const d = dist - mean;\n  return variance / (variance + d * d);\n}\n\n// Mistura sondas e renormaliza os pesos\nfunction shade(probes) {\n  let sum = 0, total = 0;\n  for (const p of probes) {\n    const w = p.trilinear * visibility(p.dist, p.mean, p.mean2);\n    sum += w * p.irradiance;\n    total += w;\n  }\n  return total > 0 ? sum / total : 0;\n}\n\n// Sala escura (0.1) e sonda do lado de fora, atrás da parede (5.0)\nconst inside = { trilinear: 0.5, dist: 1.0, mean: 2.0, mean2: 4.01, irradiance: 0.1 };\nconst outside = { trilinear: 0.5, dist: 2.5, mean: 2.0, mean2: 4.01, irradiance: 5.0 };\n\nconst naive = 0.5 * 0.1 + 0.5 * 5.0;\nconst result = shade([inside, outside]);\nconsole.assert(result > 0.28 && result < 0.29, result);\nconsole.log(naive.toFixed(2), result.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Meu volume de sondas vaza luz através das paredes. Adicione ao shader um peso de visibilidade por sonda, usando distância média e distância ao quadrado, e renormalize os 8 pesos. Critério: uma sala fechada ao lado de uma área iluminada fica escura.",
    "aiAdvancedPrompt": "Implemente prevenção de light leaking num volume de sondas. Entradas: posição, normal e direção da câmera em espaço do mundo (metros), 8 sondas com irradiância e momentos de distância (E[d], E[d²]) por direção. Para cada sonda: peso trilinear, peso de face traseira e Chebyshev v / (v + (r - E[d])²) quando r > E[d]; aplique viés no ponto proporcional ao espaçamento e exponha o fator. Renormalize e trate soma zero. Classifique e realoque sondas pela fração de raios em faces traseiras. Saída: irradiância e um modo de depuração com o peso por sonda. Critério: sala fechada com parede de 10 cm mede menos de 5% da irradiância externa, sem manchas escuras em superfícies abertas.",
    "aiKeywords": [
      "light leaks",
      "probe occlusion",
      "probe relocation",
      "Chebyshev visibility",
      "probe classification",
      "self-shadow bias",
      "DDGI"
    ],
    "aiCaveats": [
      "Use o mesmo espaço e a mesma unidade para a posição do ponto, a sonda e as distâncias gravadas",
      "Grave a distância radial até a sonda; profundidade de eixo da câmera dá oclusão errada nas diagonais",
      "Mantenha os momentos de distância em formato de ponto flutuante; 8 bits quantizam a variância e criam faixas",
      "Realocar sondas não deve ultrapassar o limite da célula, senão a interpolação trilinear deixa de corresponder à grade"
    ],
    "tags": [
      "iluminação",
      "renderização",
      "luz",
      "web-3d",
      "gpu"
    ],
    "references": [
      {
        "title": "Dynamic Diffuse Global Illumination with Ray-Traced Irradiance Fields",
        "url": "https://jcgt.org/published/0008/02/01/",
        "kind": "paper",
        "sourceName": "JCGT",
        "verified": true
      },
      {
        "title": "Scaling Probe-Based Real-Time Dynamic Global Illumination for Production",
        "url": "https://arxiv.org/abs/2009.10796",
        "kind": "paper",
        "sourceName": "arXiv",
        "verified": true
      },
      {
        "title": "Troubleshooting light leaks in Adaptive Probe Volumes",
        "url": "https://docs.unity.com/en-us/engine/6000.0/manual/lighting-overview/lighting/probevolumes/fixissues/troubleshoot-light-leaks",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "photometric-units",
    "name": "Photometric Units",
    "ptName": "Unidades fotométricas",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "metodo_matematico",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Lumen, candela, lux e nit medem a luz ponderada pela sensibilidade do olho e permitem configurar luzes de uma cena com valores de fichas técnicas e medidores.",
    "technicalExplanation": "A fotometria é a radiometria ponderada pela curva de sensibilidade do olho V(λ): Φv = 683 ∫ Φe(λ) V(λ) dλ. O watt radiante vira lumen (fluxo), W/sr vira candela (intensidade, lm/sr), W/m² vira lux (iluminância, lm/m²) e W/(sr·m²) vira nit (luminância, cd/m²). A constante 683 lm/W vale para radiação de 540 THz, perto de 555 nm, e define a candela no SI. Numa fonte pontual isotrópica, I = Φ/(4π), e a superfície recebe E = I·cosθ/d². Uma superfície difusa de albedo ρ devolve L = ρ·E/π. O lux descreve a luz que chega; o nit, a que sai numa direção e que a câmera registra.",
    "howItWorks": "1. Escolha a unidade pelo tipo de fonte: lumen ou candela para pontual e spot, lux para direcional (sol), nit para superfícies emissivas e telas. 2. Converta fluxo em intensidade: uma lâmpada isotrópica de 800 lm dá 800/(4π) ≈ 63,7 cd. 3. Aplique distância e ângulo: a 2 m, de frente, E = 63,7/4 ≈ 15,9 lx. 4. Calcule a luminância: num papel difuso com ρ = 0,8, L = 15,9 × 0,8/π ≈ 4,05 nits. 5. Aplique a exposição da câmera e o tone mapping para levar esses valores à faixa da tela.",
    "problemsSolved": [
      "Que número coloco na luz para ela parecer uma lâmpada de verdade?",
      "Como manter a proporção entre sol, céu e lâmpadas sem ajustar cada intensidade no olho?"
    ],
    "whenToUse": [
      "Cenas que combinam sol, céu e luz artificial sob a mesma exposição",
      "Visualização de arquitetura e produto comparada com medições de luxímetro ou fichas de luminárias",
      "Troca de luzes entre ferramentas, como pelo glTF"
    ],
    "whenNotToUse": [
      "Visual estilizado em que o artista controla cada luz sem referência física",
      "Simulação espectral, infravermelho ou sensores, que pedem unidades radiométricas"
    ],
    "advantages": [
      "Valores de fabricantes e medidores entram direto na cena",
      "Materiais e luzes continuam coerentes quando o ambiente muda",
      "A exposição passa a seguir a lógica de uma câmera real"
    ],
    "limitations": [
      "Sem exposição, valores de milhares de lux estouram para branco",
      "Sol e velas diferem em várias ordens de grandeza e podem perder precisão ou saturar buffers half float",
      "Lumen depende da visão humana e não informa o espectro nem a cor da fonte",
      "A escala da cena precisa estar em metros, senão o 1/d² dá resultado errado"
    ],
    "applications": [
      "Motores de jogo com iluminação física",
      "Projeto de iluminação em arquitetura",
      "Calibração de HDRI e céu",
      "Materiais emissivos e telas HDR"
    ],
    "technologies": [
      "glTF KHR_lights_punctual",
      "Filament",
      "Unreal Engine"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++",
        "url": "https://github.com/google/filament"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Lâmpada pontual de 800 lm iluminando papel difuso a 2 m\nconst lumens = 800;\nconst distance = 2; // metros\nconst albedo = 0.8;\nconst cosTheta = 1; // luz perpendicular à superfície\n\n// fonte isotrópica: o fluxo se espalha por 4π esferorradianos\nconst candela = lumens / (4 * Math.PI);\n\n// lei do inverso do quadrado mais o cosseno de incidência\nconst lux = (candela * cosTheta) / (distance * distance);\n\n// superfície lambertiana: luminância em cd/m² (nits)\nconst nits = (lux * albedo) / Math.PI;\n\nconsole.assert(Math.abs(candela - 63.66) < 0.01, \"cd\");\nconsole.assert(Math.abs(lux - 15.92) < 0.01, \"lx\");\nconsole.assert(Math.abs(nits - 4.05) < 0.01, \"nit\");\nconsole.log(candela.toFixed(2), \"cd\", lux.toFixed(2), \"lx\", nits.toFixed(2), \"nit\");",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Converta as luzes da minha cena para unidades fotométricas. Entrada: lista de luzes com tipo e uso real. Saída: lumen ou candela para pontual e spot, lux para direcional, nit para emissivos. Verifique que 800 lm isotrópicos resultam em 63,7 cd.",
    "aiAdvancedPrompt": "Implemente iluminação em unidades fotométricas no meu renderer. Entradas: escala em metros, luzes pontuais (lm), direcionais (lx), emissivos (cd/m²), albedo e parâmetros de exposição. Calcule I = Φ/(4π) para pontuais, E = I·cosθ/d², BRDF difusa ρ/π e aplique a exposição antes do tone mapping, de preferência na CPU ou no início do shader para preservar precisão. Saída: código e tabela de conversões. Critério: lâmpada de 800 lm a 2 m sobre papel de albedo 0,8 produz cerca de 15,9 lx e 4,05 nits.",
    "aiKeywords": [
      "lumen",
      "candela",
      "lux",
      "nits",
      "luminância",
      "iluminância",
      "fotometria",
      "radiometria"
    ],
    "aiCaveats": [
      "Confira a unidade que cada API espera: a mesma propriedade intensity pode ser candela numa luz e lux em outra",
      "Não converta lumen de spot por 4π sem checar a convenção do motor sobre o cone",
      "Não converta watts elétricos em lumen com 683 lm/W: a eficácia depende do espectro e das perdas da lâmpada",
      "Aplique a exposição antes de gravar em buffers de 16 bits"
    ],
    "tags": [
      "iluminação",
      "luz",
      "pbr",
      "renderização",
      "hdr",
      "óptica"
    ],
    "references": [
      {
        "title": "SI base unit: candela",
        "url": "https://www.bipm.org/en/si-base-units/candela",
        "kind": "docs",
        "sourceName": "BIPM",
        "verified": true
      },
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/main/filament.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      },
      {
        "title": "Using Physical Lighting Units in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-physical-lighting-units-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  }
];
