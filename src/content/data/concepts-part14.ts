import type { SeedConcept } from "./types";

export const CONCEPTS_PART_14: SeedConcept[] = [
  {
    "slug": "hi-z-ssr",
    "name": "Hi-Z Screen Space Reflections",
    "ptName": "Reflexos em espaço de tela com Hi-Z",
    "acronym": "Hi-Z SSR",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Reflexos em espaço de tela em que o raio percorre uma pirâmide de mips de profundidade e salta blocos vazios, em vez de testar pixel por pixel.",
    "technicalExplanation": "O Hi-Z é uma pirâmide do depth buffer: cada texel de um nível guarda a profundidade mais próxima da câmera entre os 2x2 do nível abaixo (min em profundidade convencional, max em reverse-Z). Um texel do nível L cobre 2^L x 2^L pixels. Se o raio atravessa essa célula sempre na frente desse valor, não há superfície ali para acertar e ele pode pular o bloco inteiro. A travessia roda em espaço de tela, onde a profundidade após a divisão perspectiva varia linearmente ao longo do raio. Em espaço vazio, o custo cresce perto do logaritmo da distância; rente a superfícies, o raio fica nos níveis finos e o custo se aproxima da marcha linear. O método só enxerga a camada visível do depth buffer: o que está fora da tela ou escondido não aparece no reflexo.",
    "howItWorks": "1. Gerar a pirâmide de profundidade a cada frame, depois do passe de geometria. 2. Refletir o vetor de visão na normal e projetar o raio para (u, v, profundidade). 3. Começar no nível 0 e olhar a célula atual. 4. Se o raio cruza a borda da célula antes de alcançar a profundidade guardada, avançar até a borda e subir um nível. 5. Senão, avançar até essa profundidade e descer um nível. 6. Há acerto quando isso ocorre no nível mais fino. Então testar a espessura, amostrar a cor e, se falhar, usar um fallback como o environment map. Exemplo 1D com 64 pixels e uma parede a partir do pixel 40: o raio acerta em x = 62,5 com 13 iterações, contra 63 amostras pixel a pixel.",
    "problemsSolved": [
      "Como fazer reflexos longos em tempo real sem testar centenas de pixels por raio?",
      "Por que meu reflexo em espaço de tela pula objetos finos quando aumento o passo da marcha?"
    ],
    "whenToUse": [
      "Pisos molhados, metal polido e vidro em cenas que já têm depth buffer e normais",
      "Raios longos na tela, onde a marcha linear exige amostras demais",
      "Pipelines com compute ou passes fullscreen capazes de gerar mips de profundidade"
    ],
    "whenNotToUse": [
      "Espelho plano que precisa mostrar o que está fora da tela: prefira reflexão planar",
      "Superfícies quase todas muito ásperas, em que um reflection probe basta",
      "Hardware em que o custo de gerar a pirâmide supera o ganho com raios curtos"
    ],
    "advantages": [
      "Salta regiões vazias sem passar por cima de geometria visível",
      "Precisão de pixel no acerto, pois termina no nível mais fino",
      "A mesma pirâmide pode servir a occlusion culling ou oclusão ambiente, se o critério min/max for compatível"
    ],
    "limitations": [
      "Não reflete objetos fora da tela, atrás da câmera ou ocultos por outros",
      "A pirâmide trata cada superfície como sólida para trás: sem teste de espessura, raios que passariam atrás de um objeto geram rastros",
      "Rente a superfícies e em ângulos rasantes o raio gasta muitas iterações e pode estourar o limite",
      "Filtrar o depth com média ou bilinear cria profundidades que não existem e quebra o salto"
    ],
    "applications": [
      "Pisos e poças em jogos",
      "Superfícies de água e vidro",
      "Visualização de interiores e produtos em tempo real",
      "Passo de tela em reflexos híbridos com ray tracing"
    ],
    "technologies": [
      "WebGPU",
      "WebGL 2",
      "DirectX 12",
      "Vulkan"
    ],
    "libraries": [
      {
        "name": "AMD FidelityFX SSSR",
        "ecosystem": "DirectX 12 / Vulkan",
        "url": "https://gpuopen.com/fidelityfx-sssr/"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Raio em espaço de tela 1D; z menor = mais perto da câmera\nconst depth = Array.from({ length: 64 }, (_, x) => (x < 40 ? 0.9 : 0.5));\nconst mips = [depth];\nwhile (mips.at(-1).length > 1) {\n  const p = mips.at(-1);\n  mips.push(Array.from({ length: p.length / 2 }, (_, i) => Math.min(p[2 * i], p[2 * i + 1])));\n}\nconst z0 = 0.2, dz = 0.0048;\nlet x = 0, level = 0, steps = 0;\nwhile (level >= 0 && x < depth.length) {\n  steps++;\n  const size = 2 ** level;\n  const exit = (Math.floor(x / size) + 1) * size;\n  const zMin = mips[level][Math.floor(x / size)];\n  if (z0 + dz * exit < zMin) {\n    x = exit;\n    level = Math.min(level + 1, mips.length - 1);\n  } else {\n    x = Math.max(x, (zMin - z0) / dz);\n    level--;\n  }\n}\nconsole.assert(Math.floor(x) === 62 && steps < 63);\nconsole.log('acerto em x =', x.toFixed(2), 'com', steps, 'iterações');\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente reflexos SSR com Hi-Z: entradas são cor, profundidade, normais e matrizes da câmera. Gere a pirâmide min de profundidade, percorra o raio subindo e descendo de nível e retorne cor e confiança. Verifique com um piso espelhado e um cubo apoiado nele.",
    "aiAdvancedPrompt": "Implemente um passe Hi-Z SSR. Entradas: cor HDR, depth, normais, roughness, matrizes de projeção e inversa, environment map. Construa mips R32F com min (max se reverse-Z), tratando dimensões ímpares sem perder texels. Trace em (u, v, depth) com leitura sem filtro, nível inicial 0, epsilon ao cruzar bordas de célula, máximo de iterações configurável e teste de espessura em view space. Saída: cor refletida e confiança que cai nas bordas da tela e em falhas, misturando com o environment map. Critérios: mapa de iterações visível em modo debug, acerto igual ao de uma marcha de 1 pixel numa cena de teste e nenhum rastro atrás de objetos finos.",
    "aiKeywords": [
      "Hi-Z tracing",
      "hierarchical depth buffer",
      "screen space reflections",
      "min depth pyramid",
      "depth mip chain",
      "ray marching",
      "thickness test"
    ],
    "aiCaveats": [
      "Com reverse-Z a redução vira max e as comparações de profundidade se invertem",
      "Ler os mips com filtro linear mistura profundidades; use leitura inteira ou nearest",
      "Interpolar linearmente a profundidade de view space na tela está errado; use depth projetado ou 1/z",
      "Em resoluções não potência de 2, a redução 2x2 simples descarta a última linha ou coluna"
    ],
    "tags": [
      "reflexos",
      "renderização",
      "pós-processamento",
      "gpu",
      "shaders",
      "performance"
    ],
    "references": [
      {
        "title": "FidelityFX Stochastic Screen-Space Reflections 1.5",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/techniques/stochastic-screen-space-reflections/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      },
      {
        "title": "Hierarchical Z-Buffer Visibility",
        "url": "https://www.cs.princeton.edu/courses/archive/spring01/cs598b/papers/greene93.pdf",
        "kind": "paper",
        "sourceName": "Greene, Kass, Miller (SIGGRAPH 1993)",
        "verified": true
      }
    ]
  },
  {
    "slug": "stochastic-ssr",
    "name": "Stochastic Screen Space Reflections",
    "ptName": "Reflexões em espaço de tela estocásticas",
    "acronym": "SSSR",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Variante de SSR que sorteia a direção de cada raio conforme o lobo especular do material e filtra o ruído, produzindo reflexos borrados em superfícies ásperas.",
    "technicalExplanation": "O reflexo de uma superfície áspera é uma integral: a luz de muitas direções, ponderada pela BRDF. A SSSR estima essa integral por Monte Carlo com poucos raios. Cada pixel sorteia um half-vector H por GGX importance sampling, reflete a direção da câmera em H e marcha o raio no depth buffer. Com alpha = roughness² e u uniforme, cos θ = sqrt((1 - u) / (1 + (alpha² - 1)u)). Na Frostbite, pixels vizinhos reutilizam os hits (ray reuse) com peso w = BRDF local / PDF do raio, e a radiância é soma(cor·w) / soma(w), depois multiplicada pela BRDF pré-integrada. Essa normalização reduz a variância ao custo de viés. Um filtro temporal acumula quadros. O método só enxerga o que está na tela: raios que saem dela precisam de fallback.",
    "howItWorks": "1. Ler depth, normal e roughness. Pixels acima do limite de roughness usam o environment map.\n2. Sortear H com números de baixa discrepância ou blue noise e refletir a direção da câmera.\n3. Marchar o raio, em geral sobre uma pirâmide de depth (Hi-Z), e guardar o hit e a PDF.\n4. No resolve, combinar hits vizinhos. Exemplo: cores 10, 2 e 0 com pesos 0,5, 2 e 1,5 dão (5 + 4 + 0) / 4 = 2,25.\n5. Reprojetar o histórico, limitar sua cor pela vizinhança atual e misturar.",
    "problemsSolved": [
      "Como fazer um piso molhado ou metal escovado refletir a cena de forma borrada, variando por pixel?",
      "Como o reflexo pode ficar nítido perto do ponto de contato e borrar com a distância?",
      "Como conseguir reflexos ásperos sem disparar centenas de raios por pixel?"
    ],
    "whenToUse": [
      "Renderer com depth, normal e roughness por pixel e materiais de roughness variada",
      "Superfícies curvas ou com normal map, onde reflexão planar não serve",
      "Pipeline que já tem motion vectors e acumulação temporal"
    ],
    "whenNotToUse": [
      "Quando o reflexo precisa mostrar objetos fora da tela ou ocultos",
      "Em um espelho plano único, onde planar reflections é exato",
      "Em hardware sem folga para traçado, resolve e denoise por quadro"
    ],
    "advantages": [
      "Roughness e normal por pixel, com contact hardening e alongamento especular",
      "Reaproveita o G-buffer, sem redesenhar a cena",
      "Permite traçar em meia resolução e reconstruir em resolução cheia"
    ],
    "limitations": [
      "Informação fora da tela ou atrás de objetos não existe no depth buffer e o reflexo falha ali",
      "Poucas amostras geram ruído; brilhos pequenos e intensos continuam cintilando",
      "A acumulação temporal pode deixar rastros quando câmera, objetos ou luzes mudam",
      "O depth buffer não informa espessura, então o raio pode aceitar ou perder hits atrás de objetos finos"
    ],
    "applications": [
      "Pisos molhados e poças em ruas",
      "Pisos polidos em interiores",
      "Metal escovado e plástico brilhante",
      "Pintura de veículos"
    ],
    "technologies": [
      "WebGPU",
      "WebGL 2",
      "DirectX 12",
      "Vulkan"
    ],
    "libraries": [
      {
        "name": "AMD FidelityFX SSSR",
        "ecosystem": "DirectX 12 / Vulkan",
        "url": "https://gpuopen.com/fidelityfx-sssr/"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// GGX importance sampling: u em [0,1) vira o angulo do half-vector\nconst ggxCosTheta = (u, alpha) =>\n  Math.sqrt((1 - u) / (1 + (alpha * alpha - 1) * u));\n\n// Resolve com ray reuse: media ponderada por BRDF local / PDF do raio\nfunction resolve(hits) {\n  let sum = 0, weightSum = 0;\n  for (const { color, brdf, pdf } of hits) {\n    const w = brdf / pdf;\n    sum += color * w;\n    weightSum += w;\n  }\n  return weightSum > 0 ? sum / weightSum : 0;\n}\n\nconst roughness = 0.5;\nconst alpha = roughness * roughness;\nconst tight = ggxCosTheta(0.5, 0.01);\nconst wide = ggxCosTheta(0.5, alpha);\nconsole.assert(tight > wide, \"mais roughness abre o lobo\");\n\nconst hits = [\n  { color: 10, brdf: 1, pdf: 2 }, // peso 0.5\n  { color: 2, brdf: 2, pdf: 1 },  // peso 2\n  { color: 0, brdf: 3, pdf: 2 },  // peso 1.5\n];\nconst color = resolve(hits);\nconsole.assert(Math.abs(color - 2.25) < 1e-9, color);\nconsole.log({ tight, wide, color });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente SSSR. Entradas: cor, depth, normal e roughness. Saída: textura de reflexo. Use GGX importance sampling, um raio por pixel e acumulação temporal. Critério: roughness 0 dá reflexo nítido e o borrão cresce com a roughness.",
    "aiAdvancedPrompt": "Implemente SSSR em passes separados. Entradas: cor HDR, depth, normal, roughness, motion vectors e environment map. Trace em meia resolução com GGX importance sampling (alpha = roughness²) e blue noise variando por quadro, marchando em pirâmide de depth. Guarde hit e PDF. No resolve, use ray reuse com peso BRDF/PDF normalizado. Filtre no tempo com reprojeção e limite pela vizinhança. Parâmetros: limite de roughness, espessura, passos máximos. Saída: cor e confiança; confiança baixa cai no environment map. Critério: câmera parada converge sem cintilar.",
    "aiKeywords": [
      "SSSR",
      "stochastic screen space reflections",
      "GGX importance sampling",
      "ray reuse",
      "ratio estimator",
      "hierarchical depth tracing",
      "blue noise",
      "temporal filtering"
    ],
    "aiCaveats": [
      "Confira o espaço de raio, normal e posição (view ou mundo) e a convenção do depth, normal ou reversed-Z",
      "Não confunda roughness perceptual com alpha = roughness²; o erro muda a largura do lobo",
      "PDF perto de zero gera pesos enormes e pixels brilhantes; descarte raios abaixo do horizonte e limite os pesos",
      "Redimensione e descarte os buffers de histórico em resize e corte de câmera"
    ],
    "tags": [
      "reflexos",
      "renderização",
      "amostragem",
      "pbr",
      "gpu",
      "shaders"
    ],
    "references": [
      {
        "title": "Stochastic Screen-Space Reflections (SIGGRAPH 2015)",
        "url": "http://advances.realtimerendering.com/s2015/Stochastic%20Screen-Space%20Reflections.pptx",
        "kind": "article",
        "sourceName": "Stachowiak e Uludag, EA DICE",
        "verified": true
      },
      {
        "title": "FidelityFX Stochastic Screen-Space Reflections 1.5",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/techniques/stochastic-screen-space-reflections/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      }
    ]
  },
  {
    "slug": "hybrid-reflections",
    "name": "Hybrid Reflections",
    "ptName": "Reflexos Híbridos",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Reflexos que tentam primeiro o traçado em espaço de tela (SSR) e disparam um raio na cena 3D só onde a tela não tem a resposta.",
    "technicalExplanation": "O SSR marcha o raio refletido contra o depth buffer. É barato, mas só conhece a superfície visível mais próxima em cada pixel. Ele falha quando o raio sai da tela, passa atrás de um objeto ou bate em algo que a câmera não vê. O híbrido trata essas falhas como um pedido de ray tracing contra a BVH da cena. O custo se aproxima de: pixels refletivos × custo do SSR + falhas × (travessia da BVH + shading do hit). A economia depende da fração que o SSR resolve. O ponto frágil é a costura: as duas fontes precisam devolver radiância na mesma unidade e com iluminação parecida. Acima de um limite de roughness, muitos renderizadores pulam o raio e usam reflection probes ou o environment map.",
    "howItWorks": "1) O G-buffer fornece profundidade, normal e roughness. 2) Pixels foscos demais saem da lista. 3) Gera-se o raio refletido e marcha-se no depth buffer, muitas vezes com Hi-Z. 4) Um acerto confiável lê a cor da tela. 5) Saída da tela, oclusão ou acerto duvidoso põem o pixel na lista de ray tracing. 6) O hit da BVH é sombreado, ou o environment map responde se nada for atingido. 7) Um denoiser filtra o resultado. Exemplo: 1920×1080 com 40% de pixels refletivos dá 829.440 raios; se o SSR resolve 70%, sobram 248.832 para a BVH.",
    "problemsSolved": [
      "Por que o reflexo do chão some quando o objeto sai do enquadramento?",
      "Como ter reflexos de objetos fora da tela sem pagar um raio de hardware em cada pixel?"
    ],
    "whenToUse": [
      "Há GPU com ray tracing e orçamento para uma fração dos raios, não para todos",
      "Pisos polidos, vidro e metal em cenas onde a câmera revela falhas de SSR",
      "O SSR já resolve boa parte dos pixels e sobram buracos visíveis"
    ],
    "whenNotToUse": [
      "O hardware alvo não tem ray tracing e não há alternativa por software",
      "O reflexo vem de um único espelho plano, caso em que planar reflections bastam",
      "As superfícies são foscas e probes já dão o resultado esperado"
    ],
    "advantages": [
      "Reflete objetos fora da tela ou ocultos",
      "Gasta raios de BVH só onde o SSR falha",
      "Em hits de tela, mostra a mesma geometria e iluminação da imagem principal"
    ],
    "limitations": [
      "Cor e detalhe mudam na costura quando o hit da BVH usa iluminação ou materiais simplificados",
      "Geometria da BVH diferente da rasterizada (LOD, malha animada) causa auto-interseção e reflexos deslocados",
      "O custo varia com o ângulo da câmera: olhar para baixo ou para um espelho muda a fração de falhas",
      "A cor lida da tela traz o especular visto pela câmera, errado para a direção do raio"
    ],
    "applications": [
      "Reflexos em pisos e ruas molhadas em jogos",
      "Visualização arquitetônica em tempo real",
      "Carros e vitrines em configuradores",
      "Cinemáticas em motores de jogo"
    ],
    "aiBasicPrompt": "Implemente reflexos híbridos: trace primeiro em espaço de tela e, quando o raio sair da tela ou ficar ocluído, trace na BVH. Entradas: depth, normal, roughness e cor HDR. Saída: textura de reflexo. Inclua um modo de debug que pinte cada pixel pela fonte usada (SSR, RT, environment).",
    "aiAdvancedPrompt": "Implemente um passo de reflexos híbridos em compute. Entradas: depth, normais, roughness, cor HDR, matrizes de câmera, BVH e environment map. Parâmetros: corte de roughness, espessura do depth e número máximo de passos. Marche o SSR, classifique cada raio como acerto, fora da tela, atrás de superfície ou sem convergência, e compacte as falhas num buffer para dispatch indireto. Mantenha radiância linear HDR nas duas fontes. Critérios: um objeto atrás da câmera aparece no reflexo; o modo de debug mostra a fração por fonte; desligar o SSR (tudo RT) produz imagem próxima, sem degrau visível na costura.",
    "aiCaveats": [
      "Comparar profundidade não linear com espessura em metros gera acertos falsos: linearize antes",
      "Misturar view space e world space entre o SSR e a BVH desloca o reflexo",
      "Sem offset na origem do raio, a superfície reflete a si mesma",
      "O contador de raios e os argumentos do dispatch indireto precisam ser zerados a cada frame"
    ],
    "technologies": [
      "DirectX 12",
      "Vulkan",
      "DirectX Raytracing"
    ],
    "libraries": [
      {
        "name": "AMD FidelityFX SDK",
        "ecosystem": "C++ / HLSL",
        "url": "https://github.com/GPUOpen-LibrariesAndSDKs/FidelityFX-SDK/tree/v1.1.4"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Uma linha da tela: profundidade linear visível em cada coluna (metros).\nconst depth = [9, 9, 9, 9, 9, 4, 4, 9, 9, 9];\n\nfunction screenTrace(x, z, dx, dz, thickness) {\n  for (let i = 1; ; i++) {\n    const px = x + dx * i, pz = z + dz * i;\n    if (px < 0 || px >= depth.length) return { hit: false, why: \"fora da tela\" };\n    const behind = pz - depth[px];\n    if (behind < 0) continue; // ainda na frente da superfície\n    if (behind <= thickness) return { hit: true, column: px };\n    return { hit: false, why: \"ocluído\" };\n  }\n}\n\nfunction hybridTrace(ray, rayTrace) {\n  const ss = screenTrace(ray.x, ray.z, ray.dx, ray.dz, 0.5);\n  if (ss.hit) return { source: \"ssr\", column: ss.column };\n  return { source: \"rt\", why: ss.why, hit: rayTrace(ray) };\n}\n\nlet traced = 0;\nconst fakeRayTrace = () => { traced++; return \"cena 3D\"; };\nconst rays = [\n  { x: 1, z: 2, dx: 1, dz: 0.5 },  // acerta a caixa na coluna 5\n  { x: 1, z: 2, dx: -1, dz: 0.5 }, // sai pela esquerda\n  { x: 1, z: 2, dx: 1, dz: 1 },    // passa atrás da caixa\n];\nconst results = rays.map((r) => hybridTrace(r, fakeRayTrace));\nconsole.assert(results[0].source === \"ssr\" && results[0].column === 5);\nconsole.assert(results[1].why === \"fora da tela\" && results[2].why === \"ocluído\");\nconsole.assert(traced === 2);\nconsole.log(results, \"raios na BVH:\", traced);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "SSR with RT fallback",
      "hybrid reflections",
      "screen space reflections",
      "ray traced reflections",
      "Hi-Z tracing",
      "indirect dispatch",
      "reflection denoising"
    ],
    "tags": [
      "renderização",
      "reflexos",
      "ray-tracing",
      "gpu",
      "performance"
    ],
    "references": [
      {
        "title": "FidelityFX Hybrid Reflections",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/samples/hybrid-reflections/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      },
      {
        "title": "Lumen Technical Details in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/lumen-technical-details-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "reflection-probes",
    "name": "Reflection Probes",
    "ptName": "Sondas de reflexão",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Cubemaps capturados em pontos da cena que dão reflexos locais aos objetos próximos. A Unreal chama a mesma ideia de Reflection Captures.",
    "technicalExplanation": "A sonda guarda em um cubemap a radiância que chega a um ponto, vinda de todas as direções. No shading, a direção refletida R = D - 2(D·N)N consulta o cubemap, e a rugosidade escolhe um mip pré-filtrado. A imagem só é correta no ponto de captura: longe dele há erro de paralaxe, reduzido ao projetar R em uma caixa ou esfera. Sondas baked não veem objetos móveis; sondas em tempo real pagam até seis renderizações por atualização, uma por face. Cada face 128x128 em RGBA16F ocupa 128 KiB, e um cubemap com mips fica perto de 1 MiB.",
    "howItWorks": "Posicione a sonda e defina seu volume de influência, caixa ou esfera. Renderize a cena seis vezes a partir do centro, com FOV de 90 graus, e pré-filtre os mips para várias rugosidades. No pixel, ache as sondas que o cobrem, calcule o peso de cada uma e misture. Exemplo: uma esfera pequena de raio 2 e fade 1 tem peso (2 - 1,5) / 1 = 0,5 em um ponto a 1,5 do centro. A sonda grande que cobre a sala recebe os 0,5 restantes.",
    "problemsSolved": [
      "Como fazer um piso polido refletir a sala em que está, e não só o céu?",
      "Como dar reflexo ao que está fora da tela sem usar ray tracing?"
    ],
    "whenToUse": [
      "Interiores e áreas com iluminação local diferente do céu",
      "Fallback para pixels em que SSR ou ray tracing não acham resposta",
      "Hardware modesto, com cenário quase todo estático"
    ],
    "whenNotToUse": [
      "Espelho plano que precisa de imagem exata: use reflexão planar",
      "Reflexo nítido de objetos que se movem perto da superfície",
      "Cena cuja luz muda o tempo todo sem orçamento para recapturar"
    ],
    "advantages": [
      "Sonda baked custa só a amostragem de textura e a mistura",
      "Reflete o que está fora da tela e atrás da câmera",
      "Rugosidade sai da escolha do mip, sem raios extras"
    ],
    "limitations": [
      "Paralaxe: o reflexo desliza ou não encosta no objeto quando o pixel está longe do centro de captura",
      "Vazamento de luz: uma sonda cujo volume atravessa paredes ilumina o cômodo vizinho",
      "Memória cresce linearmente com o número de sondas e com o quadrado da resolução da face",
      "Bake desatualiza quando geometria ou luzes mudam"
    ],
    "applications": [
      "Interiores de jogos e visualização arquitetônica",
      "Carros e metais em cenas de mundo aberto",
      "Poças e pisos molhados como fallback do SSR",
      "Visualizadores 3D na web"
    ],
    "technologies": [
      "Unity",
      "Unreal Engine",
      "WebGL"
    ],
    "libraries": [
      {
        "name": "Three.js CubeCamera",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/CubeCamera.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];\nconst reflect = (d, n) => d.map((v, i) => v - 2 * dot(d, n) * n[i]);\nconst clamp = x => Math.min(1, Math.max(0, x));\n\n// Sondas esféricas: as menores têm prioridade sobre as maiores.\nfunction probeWeights(p, probes) {\n  let remaining = 1;\n  return [...probes].sort((a, b) => a.radius - b.radius).map(s => {\n    const dist = Math.hypot(...p.map((v, i) => v - s.center[i]));\n    const w = remaining * clamp((s.radius - dist) / s.fade);\n    remaining -= w;\n    return { name: s.name, w };\n  });\n}\n\nconst probes = [\n  { name: 'sala', center: [0, 0, 0], radius: 10, fade: 1 },\n  { name: 'mesa', center: [2, 0, 0], radius: 2, fade: 1 },\n];\nconst R = reflect([0.6, -0.8, 0], [0, 1, 0]);\nconst weights = probeWeights([3.5, 0, 0], probes);\nconsole.assert(Math.abs(R[1] - 0.8) < 1e-9);\nconsole.assert(weights[0].w === 0.5 && weights[1].w === 0.5);\nconsole.log(R, weights);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione uma sonda de reflexão à minha cena. Entradas: posição, volume de influência em unidades de mundo e resolução da face. Saída: cubemap pré-filtrado aplicado aos materiais dentro do volume. Verifique que uma esfera metálica lisa no centro mostra os objetos ao redor na direção correta.",
    "aiAdvancedPrompt": "Implemente um sistema de reflection probes. Entradas: lista de sondas (centro, caixa em espaço de mundo, distância de fade, prioridade), resolução da face e modo baked ou tempo real. Capture seis faces com FOV 90 e aspecto 1, em HDR linear, sem tone mapping. Gere mips pré-filtrados por rugosidade. No shader, calcule R em espaço de mundo, aplique box projection, misture as sondas por peso e use o céu no peso restante. Em tempo real, atualize uma face por quadro. Critérios: sem costura ao cruzar volumes, soma dos pesos igual a 1 e memória de textura reportada.",
    "aiKeywords": [
      "reflection probe",
      "reflection capture",
      "environment probe",
      "cubemap probe",
      "local image-based lighting",
      "box projection"
    ],
    "aiCaveats": [
      "R precisa estar no mesmo espaço do cubemap; usar espaço de view faz o reflexo girar com a câmera",
      "Tone mapping ou sRGB aplicado na captura é reaplicado no passe final",
      "Capturar o próprio objeto reflexivo pode tapar a cena com as faces dele, sobretudo em malhas de dupla face; oculte-o durante a captura",
      "Recriar render targets a cada atualização vaza memória de GPU; reutilize e libere com dispose"
    ],
    "tags": [
      "renderização",
      "iluminação",
      "reflexos",
      "pbr",
      "performance"
    ],
    "references": [
      {
        "title": "Reflections Captures in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/reflections-captures-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Types of Reflection Probe",
        "url": "https://docs.unity3d.com/Manual/RefProbeTypes.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Image-based Lighting approaches and parallax-corrected cubemap",
        "url": "https://seblagarde.wordpress.com/2012/09/29/image-based-lighting-approaches-and-parallax-corrected-cubemap/",
        "kind": "article",
        "sourceName": "Sébastien Lagarde",
        "verified": true
      }
    ]
  },
  {
    "slug": "box-projected-cubemaps",
    "name": "Box-Projected Cubemaps",
    "ptName": "Cubemaps com projeção em caixa",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Corrige a paralaxe de um cubemap local: intersecta o raio refletido com uma caixa que aproxima a sala e amostra na direção do ponto atingido.",
    "technicalExplanation": "Um cubemap guarda a cena vista de um único ponto C e é indexado só por direção. Usar o vetor refletido R direto equivale a supor o ambiente no infinito, e o reflexo não se desloca quando o ponto sombreado muda de lugar. A correção troca essa suposição por uma caixa proxy. Para o ponto P dentro da caixa, cada eixo tem um plano à frente: t = (plano - P) / R, usando max se R > 0 e min se R < 0. A saída é t = menor dos três valores, H = P + t*R, e a direção de amostragem é D = H - C. O custo é de algumas divisões, um min e um max por pixel e por probe. O resultado só é exato onde a geometria real coincide com a caixa.",
    "howItWorks": "1) Capture o cubemap em C e defina a caixa (boxMin, boxMax) nas paredes da sala. 2) No shader, calcule R = reflect(-V, N) em espaço de mundo. 3) Em cada eixo, pegue o maior entre (boxMin - P)/R e (boxMax - P)/R. 4) t é o menor dos três. 5) Amostre com P + t*R - C. Exemplo: caixa de -5 a 5, C na origem, P = (3, 0, 0), R = (0.6, 0, 0.8). Em x, t = 2/0.6 ≈ 3.33. Em z, t = 5/0.8 = 6.25. Vale 3.33, H = (5, 0, 2.67). Amostra-se (5, 0, 2.67) em vez de (0.6, 0, 0.8). Caixa orientada: leve P e R ao espaço local da caixa antes.",
    "problemsSolved": [
      "Por que o reflexo da janela no piso da sala não acompanha a posição da janela quando a câmera anda?",
      "Como fazer reflexos de um interior parecerem presos às paredes sem usar ray tracing?"
    ],
    "whenToUse": [
      "Salas, corredores e outros interiores com formato próximo de um paralelepípedo",
      "Pisos e superfícies polidas que precisam de reflexo estável, inclusive de objetos fora da tela",
      "Como fallback local quando o screen space reflections não encontra o ponto"
    ],
    "whenNotToUse": [
      "Ambientes abertos, céu e paisagens distantes, onde o cubemap infinito já é a aproximação correta",
      "Salas côncavas, em L ou com muitos móveis no meio, que uma caixa não representa",
      "Espelhos que precisam refletir objetos em movimento com exatidão"
    ],
    "advantages": [
      "Alinha paredes, piso e teto do reflexo com a geometria da sala",
      "Custa pouca aritmética no shader e nenhuma memória além do cubemap",
      "Cobre direções que não aparecem na tela"
    ],
    "limitations": [
      "Objetos afastados das faces da caixa, como móveis, são projetados nas paredes e aparecem achatados ou deslocados",
      "A captura vê a cena só de C: superfícies ocultas desse ponto não existem no cubemap",
      "Com P fora da caixa, t pode ser negativo ou não haver interseção, e o reflexo gira ou estica",
      "Cubemaps pré-filtrados por rugosidade foram borrados a partir de C, então o desfoque pós-correção não respeita a distância até o ponto atingido"
    ],
    "applications": [
      "Reflexos de pisos encerados e vidros em jogos de interiores",
      "Reflection probes de salas em engines como Unity",
      "Visualização arquitetônica em tempo real na web",
      "Iluminação especular baseada em imagem local"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "HLSL",
      "Unity"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "function boxProject(p, r, boxMin, boxMax, probe) {\n  // p precisa estar dentro da caixa\n  let t = Infinity;\n  for (let i = 0; i < 3; i++) {\n    if (r[i] === 0) continue;\n    const plane = r[i] > 0 ? boxMax[i] : boxMin[i];\n    t = Math.min(t, (plane - p[i]) / r[i]);\n  }\n  return p.map((v, i) => v + t * r[i] - probe[i]);\n}\n\nconst d = boxProject([3, 0, 0], [0.6, 0, 0.8], [-5, -5, -5], [5, 5, 5], [0, 0, 0]);\nconsole.assert(Math.abs(d[0] - 5) < 1e-9);\nconsole.assert(Math.abs(d[2] - 8 / 3) < 1e-9);\n// R.x negativo e captura fora do centro da caixa\nconst e = boxProject([3, 0, 0], [-0.6, 0, 0.8], [-5, -5, -5], [5, 5, 5], [1, 0, 0]);\nconsole.assert(Math.abs(e[0] + 1.75) < 1e-9);\nconsole.assert(Math.abs(e[2] - 5) < 1e-9);\nconsole.log(d, e);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione box projection ao reflexo por cubemap do meu shader. Entradas: posição do fragmento, vetor refletido, boxMin, boxMax e posição de captura, todos em espaço de mundo. Saída: direção de amostragem corrigida. Verifique que P=(3,0,0), R=(0.6,0,0.8), caixa de -5 a 5 e captura na origem dão (5,0,2.67).",
    "aiAdvancedPrompt": "Implemente cubemap com correção de paralaxe por caixa orientada. Entradas: posição e normal do fragmento, direção da câmera, matriz mundo para caixa (caixa local de -1 a 1), posição de captura em mundo e cubemap pré-filtrado. Transforme posição e R para o espaço local sem normalizar R após a transformação, calcule o t de saída com o método dos planos, reconstrua H = P + t*R em mundo e amostre com H - C, escolhendo o mip pela rugosidade. Trate fragmentos fora da caixa com fade para o probe global. Critério: com a câmera em movimento, as quinas refletidas ficam fixas sob as quinas reais da sala, e um modo de debug com R sem correção mostra a diferença.",
    "aiKeywords": [
      "parallax-corrected cubemap",
      "box projection",
      "reflection probe",
      "local image-based lighting",
      "ray-box intersection",
      "cubemap reflection",
      "OBB proxy"
    ],
    "aiCaveats": [
      "Posição, R, caixa e captura precisam estar no mesmo espaço. Misturar view space e world space faz o reflexo seguir a câmera.",
      "A posição de captura C e o centro da caixa são coisas diferentes. Subtraia C, o ponto de onde o cubemap foi renderizado.",
      "Pegar o menor t entre os seis planos inclui valores negativos. Em cada eixo pegue primeiro o maior, depois o menor dos três.",
      "A convenção de eixos do cubemap muda entre APIs e engines. Confira se o X precisa ser invertido no seu caso."
    ],
    "tags": [
      "reflexos",
      "renderização",
      "shaders",
      "iluminação",
      "web-3d",
      "geometria"
    ],
    "references": [
      {
        "title": "Image-based Lighting approaches and parallax-corrected cubemap",
        "url": "https://seblagarde.wordpress.com/2012/09/29/image-based-lighting-approaches-and-parallax-corrected-cubemap/",
        "kind": "article",
        "sourceName": "Sébastien Lagarde",
        "verified": true
      },
      {
        "title": "Advanced Reflection Probe Features",
        "url": "https://docs.unity3d.com/2022.3/Documentation/Manual/AdvancedRefProbe.html",
        "kind": "docs",
        "sourceName": "Unity Manual",
        "verified": true
      }
    ]
  },
  {
    "slug": "reflection-fallback-hierarchy",
    "name": "Reflection Fallback Hierarchy",
    "ptName": "Hierarquia de fallback de reflexos",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Ordena as fontes de reflexo por qualidade e completa, pixel a pixel, o que cada uma não resolve, usando um peso de confiança para misturar SSR, probes e céu.",
    "technicalExplanation": "Nenhuma fonte de reflexo cobre todos os casos. SSR só enxerga o que está na tela, probes são capturas aproximadas e o céu ignora a geometria local. Cada camada devolve uma radiância e uma confiança w entre 0 e 1. A composição vai da melhor para a pior e gasta um orçamento: contribuição = (1 - a)·w·cor, depois a = a + (1 - a)·w, onde a é a cobertura já resolvida. A última camada usa w = 1, então os pesos somam 1 e não há buraco preto nem energia contada duas vezes. A confiança do SSR cai perto da borda da tela, sem interseção válida ou em superfície rugosa. Quando a chega a 1, as camadas seguintes podem ser puladas. A ordem e as fontes dependem da engine: ray tracing, se houver, entra onde o traço em tela falha.",
    "howItWorks": "1. Traça SSR e calcula a confiança: acerto, distância à borda da tela e rugosidade. 2. Se ainda faltar cobertura e o orçamento permitir, traça um raio na cena (ray tracing). 3. Senão, amostra os reflection probes que contêm o ponto, com peso pela distância ao limite do volume de influência. 4. O céu recebe o que sobrou. Exemplo com um canal: SSR cor 1,0 e w 0,6; probe cor 0,4 e w 0,5; céu cor 0,2 e w 1. Os pesos efetivos ficam 0,6, 0,2 e 0,2. O resultado é 0,6 + 0,08 + 0,04 = 0,72.",
    "problemsSolved": [
      "Por que o reflexo some ou fica preto quando o objeto refletido sai da tela?",
      "Como evitar uma linha dura entre o reflexo nítido e o cubemap?",
      "Como gastar ray tracing só nos pixels que a tela não resolve?"
    ],
    "whenToUse": [
      "Pipelines que usam SSR e precisam de um valor para todo pixel refletivo",
      "Cenas com interiores e exteriores, onde probes locais e céu se alternam",
      "Jogos com níveis de qualidade que ligam ou desligam camadas por hardware"
    ],
    "whenNotToUse": [
      "Cena simples em que um único mapa de ambiente já basta",
      "Um único espelho plano dominante, mais bem atendido por planar reflection",
      "Renderização offline com path tracing, que já traça o caminho completo"
    ],
    "advantages": [
      "Todo pixel recebe um valor definido",
      "Transições suaves quando a confiança varia de forma contínua",
      "Camadas caras podem rodar só onde falta cobertura"
    ],
    "limitations": [
      "Fontes com exposição, unidades ou pré-filtro de rugosidade diferentes deixam a emenda visível",
      "Probe sem correção de paralaxe desloca o reflexo na passagem do SSR para o cubemap",
      "Céu como último recurso vaza luz em interiores sem probes ou oclusão",
      "A confiança do SSR muda com a câmera, e o reflexo pode piscar sem filtragem temporal"
    ],
    "applications": [
      "Pisos molhados e poças em jogos",
      "Metais e vidros em interiores",
      "Visualização arquitetônica em tempo real",
      "Carros em cenas externas"
    ],
    "technologies": [
      "SSR",
      "Reflection probes",
      "Ray tracing em hardware",
      "Cubemaps"
    ],
    "libraries": [
      {
        "name": "FidelityFX SSSR",
        "ecosystem": "C++/HLSL",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/techniques/stochastic-screen-space-reflections/"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Cada camada: cor (1 canal) e confiança w entre 0 e 1.\nfunction resolveReflection(layers) {\n  let color = 0;\n  let covered = 0;\n  const weights = [];\n  for (const layer of layers) {\n    const w = Math.min(Math.max(layer.w, 0), 1);\n    const share = (1 - covered) * w;\n    color += share * layer.color;\n    covered += share;\n    weights.push(share);\n    if (covered >= 1) break;\n  }\n  return { color, covered, weights };\n}\n\nconst r = resolveReflection([\n  { name: 'ssr', color: 1.0, w: 0.6 },\n  { name: 'probe', color: 0.4, w: 0.5 },\n  { name: 'sky', color: 0.2, w: 1.0 },\n]);\nconsole.assert(Math.abs(r.color - 0.72) < 1e-9, 'cor errada');\nconsole.assert(Math.abs(r.covered - 1) < 1e-9, 'pesos devem somar 1');\nconsole.log(r.color.toFixed(2), r.weights.map((w) => w.toFixed(2)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Componha o reflexo final a partir de SSR, reflection probe e céu. Cada camada entrega cor e confiança de 0 a 1. Acumule da melhor para a pior com o peso restante. O céu fecha com confiança 1. Verifique que os pesos somam 1.",
    "aiAdvancedPrompt": "Implemente um passe de resolve de reflexos. Entradas: cor e confiança do SSR, probes com volume de influência e correção por caixa, cubemap de céu, rugosidade, normal. Saída: radiância HDR linear e a cobertura de cada camada. Reduza a confiança do SSR perto da borda da tela e acima de um limite de rugosidade configurável. Acumule com share = (1 - a)·w. Use o mesmo pré-filtro de rugosidade e a mesma exposição em todas as fontes. Critérios: os pesos somam 1 em todo pixel, e uma vista de depuração colore a camada dominante sem degraus ao mover a câmera.",
    "aiKeywords": [
      "reflection tiers",
      "confidence blending",
      "reflection hierarchy",
      "SSR fallback",
      "reflection probes",
      "sky light",
      "screen edge fade"
    ],
    "aiCaveats": [
      "Misturar em espaço sRGB em vez de HDR linear altera o brilho na transição",
      "Somar as camadas sem descontar a cobertura duplica a energia do reflexo",
      "Alfa zero do SSR com cor preta, se filtrado sem pré-multiplicar, escurece as bordas",
      "Direção do probe em espaço de view, com cubemap capturado em espaço de mundo, gira o reflexo junto com a câmera"
    ],
    "tags": [
      "reflexos",
      "renderização",
      "iluminação",
      "shaders",
      "performance",
      "ray-tracing"
    ],
    "references": [
      {
        "title": "How HDRP calculates color for reflection and refraction",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@14.0/manual/reflection-refraction-hierarchy.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Lumen Technical Details in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/lumen-technical-details-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "FidelityFX Stochastic Screen-Space Reflections",
        "url": "https://gpuopen.com/manuals/fidelityfx_sdk/techniques/stochastic-screen-space-reflections/",
        "kind": "docs",
        "sourceName": "AMD GPUOpen",
        "verified": true
      }
    ]
  },
  {
    "slug": "planar-reflections",
    "name": "Planar Reflections",
    "ptName": "Reflexões planares",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Renderiza a cena de novo a partir de uma câmera espelhada no plano e aplica a imagem em água, espelhos ou pisos polidos planos.",
    "technicalExplanation": "Numa superfície plana, a reflexão equivale a ver a cena de uma câmera espelhada. Com o plano n·p + d = 0 e n unitário, cada ponto vai para p' = p - 2(n·p + d)n. A matriz de reflexão tem determinante -1, o que inverte a orientação dos triângulos e exige trocar o culling. A geometria atrás do espelho precisa ser cortada, ou aparece no reflexo. O recorte oblíquo faz isso trocando o near plane da projeção pelo plano do espelho, sem plano de recorte extra, mas distorce o far plane e afeta a precisão de profundidade. O custo é uma renderização a mais da cena por plano.",
    "howItWorks": "1. Defina o plano do espelho em espaço de mundo. 2. Espelhe a câmera: com a água em y = 1 (n = (0,1,0), d = -1), uma câmera em (0,4,8) vai para (0,-2,8). Na prática, use view' = view · R, em que R é a matriz de reflexão do plano. 3. Leve o plano para o espaço da câmera espelhada e ajuste a projeção para que ele vire o near plane. 4. Inverta o culling e renderize a cena numa textura, sem desenhar o próprio espelho. 5. No shader da superfície, amostre a textura com coordenadas projetivas e combine com a cor do material usando Fresnel. Ondas entram como um pequeno deslocamento das coordenadas.",
    "problemsSolved": [
      "Como fazer um espelho que mostre objetos fora da tela?",
      "Como refletir a cena inteira num lago ou piso polido sem os buracos do reflexo em espaço de tela?"
    ],
    "whenToUse": [
      "Uma ou poucas superfícies grandes e planas, como lago, espelho ou piso de saguão",
      "Quando o reflexo precisa mostrar o que está fora da tela ou de costas para a câmera",
      "Quando há orçamento para desenhar a cena de novo"
    ],
    "whenNotToUse": [
      "Superfícies curvas ou muitas superfícies com planos diferentes",
      "Materiais muito rugosos, em que um probe pré-filtrado resolve por menos",
      "Cenas já limitadas por draw calls ou pelo custo de sombreamento"
    ],
    "advantages": [
      "Reflexo geometricamente correto no plano, com paralaxe",
      "Não depende do que está visível na câmera principal",
      "Funciona com rasterização comum, sem ray tracing"
    ],
    "limitations": [
      "Cada plano exige mais uma passagem da cena, com seus draw calls e sombreamento",
      "Só vale para um plano: relevo e ondas grandes revelam que o reflexo é uma imagem distorcida",
      "O near plane oblíquo destrói o far plane original e pode reduzir a precisão do depth buffer",
      "Textura de baixa resolução fica serrilhada e tremida em ângulos rasantes"
    ],
    "applications": [
      "Água calma em jogos e visualizações",
      "Espelhos em interiores",
      "Pisos polidos em visualização de arquitetura",
      "Vitrines de produto com base reflexiva"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "OpenGL",
      "Unreal Engine"
    ],
    "libraries": [
      {
        "name": "three.js Reflector",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/Reflector.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Plano n.p + d = 0, com n unitário\nconst dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);\nfunction reflectPoint(p, n, d) {\n  const k = 2 * (dot(n, p) + d);\n  return p.map((v, i) => v - k * n[i]);\n}\n// Matriz 4x4 em column-major (OpenGL). c = plano no espaço da câmera espelhada\nfunction obliqueNear(m, c) {\n  const q = [(Math.sign(c[0]) + m[8]) / m[0], (Math.sign(c[1]) + m[9]) / m[5],\n             -1, (1 + m[10]) / m[14]];\n  const s = 2 / dot(c, q);\n  const out = m.slice();\n  out[2] = c[0] * s;\n  out[6] = c[1] * s;\n  out[10] = c[2] * s + 1;\n  out[14] = c[3] * s;\n  return out;\n}\nconst camera = reflectPoint([0, 4, 8], [0, 1, 0], -1);\nconsole.assert(camera.join() === '0,-2,8', 'espelho em y = 1');\n\nconst n = 0.1, f = 100;\nconst proj = [1,0,0,0, 0,1,0,0, 0,0,-(f+n)/(f-n),-1, 0,0,-2*f*n/(f-n),0];\nconst clip = [0, 0.6, -0.8, -4];\nconst m = obliqueNear(proj, clip);\nconst depth = p => (m[2]*p[0] + m[6]*p[1] + m[10]*p[2] + m[14]) / -p[2];\nconst ndcZ = depth([1, 0, -5]); // ponto sobre o plano de recorte\nconsole.assert(Math.abs(ndcZ + 1) < 1e-9, 'plano virou o near');\n// O canto do far original oposto ao plano deve continuar em z = 1\nconsole.assert(Math.abs(depth([0, 100, -100]) - 1) < 1e-9, 'escala do far');\nconsole.log(camera, ndcZ.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente reflexo planar para um espelho. Entradas: plano (normal unitária e d), câmera principal e cena. Saída: textura do reflexo aplicada à superfície. Critério: um cubo a 1 unidade à frente do espelho aparece refletido 1 unidade atrás dele.",
    "aiAdvancedPrompt": "Implemente Planar Reflections para água no plano y = h. Entradas: h, matrizes de view e projection, escala de resolução (padrão 0.5) e intensidade da distorção por normal map. Saídas: render target do reflexo e shader que o amostra com coordenadas projetivas e mistura por Fresnel. Espelhe a câmera com view · R (R = matriz de reflexão), aplique near plane oblíquo (método de Lengyel) no espaço da câmera, inverta o culling e exclua a própria água da passagem. Critérios: objetos submersos não aparecem no reflexo; a linha de contato de um poste que cruza a água coincide com o reflexo dele; redimensionar não vaza render targets.",
    "aiKeywords": [
      "planar reflection",
      "mirror camera",
      "oblique near-plane clipping",
      "reflection matrix",
      "render-to-texture",
      "projective texturing",
      "Fresnel"
    ],
    "aiCaveats": [
      "O plano de recorte do método de Lengyel deve estar em espaço de câmera; passar o plano de mundo corta a geometria errada",
      "Com view' = view · R o winding inverte e o culling precisa ser trocado; se a câmera espelhada for montada com lookAt, como no Reflector do three.js, o winding não muda e a imagem sai invertida na horizontal",
      "A fórmula do near plane oblíquo depende da convenção de profundidade: o código para OpenGL (z de -1 a 1) precisa mudar em WebGPU (0 a 1) ou com reversed-Z",
      "Libere o render target e recrie-o ao redimensionar a tela"
    ],
    "tags": [
      "renderização",
      "reflexos",
      "água",
      "web-3d",
      "performance",
      "câmera"
    ],
    "references": [
      {
        "title": "Modifying the Projection Matrix to Perform Oblique Near-Plane Clipping",
        "url": "https://terathon.com/code/oblique.html",
        "kind": "article",
        "sourceName": "Eric Lengyel, Terathon",
        "verified": true
      },
      {
        "title": "Oblique View Frustum Depth Projection and Clipping",
        "url": "https://terathon.com/lengyel/Lengyel-Oblique.pdf",
        "kind": "paper",
        "sourceName": "Journal of Game Development",
        "verified": true
      },
      {
        "title": "Planar Reflections in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/planar-reflections-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "glossy-reflections",
    "name": "Glossy Reflections",
    "ptName": "Reflexos Glossy (Reflexos Borrados)",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Reflexos borrados de superfícies com microrrugosidade: os raios se espalham num lóbulo em torno da direção espelhada, mais largo quanto maior a roughness.",
    "technicalExplanation": "A superfície é modelada como microfacetas, cada uma um espelho perfeito. A radiância refletida integra a luz incidente ponderada pela BRDF especular e por n·l em torno da direção espelhada. Isso é reflexão especular, não difusa. A distribuição de normais, em geral GGX com alpha = roughness², define a largura do lóbulo. Metade das amostras de D(h)·cos(θh) fica a até atan(alpha) da normal, e o raio refletido desvia cerca do dobro na incidência normal. O borrão cresce com a distância entre a superfície e o objeto refletido, por isso o reflexo é nítido no contato e difuso longe dele. Em tempo real, a integral é estimada com raios e filtro de ruído, ou lida de um cubemap pré-filtrado somado a uma LUT da BRDF (split sum).",
    "howItWorks": "Com raios: sorteie um half vector h pela GGX, reflita a direção de visão em h, trace o raio, pondere por BRDF·(n·l) dividido pela pdf da direção refletida e acumule amostras no espaço e no tempo. Com ambiente pré-filtrado: cada mip do cubemap guarda o ambiente convoluído para uma roughness; no shader, leia na direção refletida, escolha o mip pela roughness e multiplique pelo termo da LUT indexada por roughness e n·v. Exemplo: roughness 0,5 dá alpha 0,25, half vector mediano de 14° e raio desviado 28°. Um objeto a 2 m borra num raio de cerca de 1,07 m; a 10 cm, cerca de 5 cm.",
    "problemsSolved": [
      "Como fazer um piso encerado ou metal escovado refletir de forma borrada em vez de espelhar?",
      "Como reaproveitar um único ambiente para materiais com rugosidades diferentes sem traçar centenas de raios por pixel?"
    ],
    "whenToUse": [
      "Materiais PBR com roughness variável: metal, plástico, piso polido, asfalto molhado",
      "Cenas onde o material precisa ser reconhecido pela nitidez do reflexo",
      "Iluminação por ambiente (IBL) especular em tempo real"
    ],
    "whenNotToUse": [
      "Espelhos e água calma, onde uma reflexão nítida basta",
      "Superfícies muito rugosas, onde a irradiância difusa ou um probe de baixa resolução já resolve"
    ],
    "advantages": [
      "Liga o aspecto do reflexo a um parâmetro físico, a roughness",
      "O cubemap pré-filtrado custa poucas leituras de textura por pixel",
      "Com raios, capta o alongamento e o endurecimento no contato"
    ],
    "limitations": [
      "O pré-filtro assume n = v = r e perde os reflexos alongados em ângulo rasante",
      "Um cubemap não tem posição: sem correção de paralaxe, o reflexo desliza e o borrão ignora a distância real ao objeto",
      "Poucos raios por pixel geram ruído; o filtro temporal deixa rastros quando câmera ou objetos se movem",
      "Borrar uma reflexão nítida em espaço de tela vaza cor entre profundidades diferentes"
    ],
    "applications": [
      "Pisos e bancadas em visualização de arquitetura",
      "Pintura e metais em configuradores de produto",
      "Ruas molhadas em jogos",
      "Materiais metálicos em visualizadores 3D na web"
    ],
    "aiBasicPrompt": "Implemente reflexos glossy num material PBR usando um cubemap pré-filtrado. Entradas: normal, direção de visão, roughness de 0 a 1 e F0. Saída: cor especular linear. Verifique com uma fileira de esferas de roughness 0 a 1: o borrão deve crescer sem saltos entre mips.",
    "aiAdvancedPrompt": "Implemente IBL especular com split sum e GGX (alpha = roughness²). Gere o cubemap pré-filtrado por amostragem por importância, um mip por faixa de roughness, em textura HDR linear, e uma LUT 2D indexada por n·v e roughness que devolve escala e bias de F0. No shader, combine prefiltered(r, mip) * (F0 * escala + bias). Parâmetros: resolução, número de mips, amostras por texel. Critérios: num ambiente branco, a saída iguala o termo da LUT; a roughness 0 reproduz o ambiente; não há emendas entre faces nem pontos brilhantes isolados nos mips altos.",
    "aiCaveats": [
      "Confira se o código usa roughness ou alpha = roughness² na GGX; trocar os dois muda a largura do borrão",
      "Pré-filtre e amostre em espaço linear HDR, com r no espaço do mundo, o mesmo do cubemap",
      "Ao gerar mips em runtime, libere render targets e texturas intermediárias"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++/WebGL",
        "url": "https://google.github.io/filament/Filament.md.html"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Abertura mediana do lóbulo GGX na incidência normal\nfunction ggxHalfAngle(roughness, u) {\n  const a = roughness * roughness;\n  const cos2 = (1 - u) / (1 + (a * a - 1) * u);\n  return Math.acos(Math.sqrt(cos2));\n}\n\nfunction blurRadius(roughness, hitDistance) {\n  // o raio refletido desvia o dobro do half vector\n  const spread = 2 * ggxHalfAngle(roughness, 0.5);\n  return hitDistance * Math.tan(spread);\n}\n\nconst near = blurRadius(0.5, 0.1);\nconst far = blurRadius(0.5, 2);\nconsole.assert(Math.abs(far - 1.0667) < 1e-3, 'raio a 2 m');\nconsole.assert(Math.abs(far / near - 20) < 1e-9, 'cresce com a distância');\nconsole.assert(blurRadius(0, 2) === 0, 'espelho não borra');\nconsole.log(near.toFixed(3), far.toFixed(3));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "rough reflections",
      "prefiltered environment",
      "glossy reflections",
      "GGX",
      "split sum",
      "specular IBL",
      "roughness"
    ],
    "tags": [
      "reflexos",
      "pbr",
      "iluminação",
      "materiais",
      "renderização"
    ],
    "references": [
      {
        "title": "Roughness Using Microfacet Theory",
        "url": "https://pbr-book.org/4ed/Reflection_Models/Roughness_Using_Microfacet_Theory",
        "kind": "docs",
        "sourceName": "Physically Based Rendering, 4ª ed.",
        "verified": true
      },
      {
        "title": "Real Shading in Unreal Engine 4",
        "url": "https://cgvr.informatik.uni-bremen.de/teaching/cg_literatur/Brian%20Karis%20-%20Real%20Shading%20in%20Unreal%20Engine%204,%202013%20Siggraph%20Course.pdf",
        "kind": "paper",
        "sourceName": "Brian Karis, SIGGRAPH 2013",
        "verified": true
      },
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/Filament.md.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      }
    ]
  },
  {
    "slug": "specular-highlights",
    "name": "Specular Highlights",
    "ptName": "Realces especulares",
    "categorySlug": "shaders-materiais",
    "conceptType": "fenomeno_fisico",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Manchas claras que são o reflexo direto das fontes de luz na superfície. A rugosidade do material define se saem pequenas e intensas ou largas e fracas.",
    "technicalExplanation": "O realce depende do vetor meio H = normalize(L + V), com L apontando para a luz e V para a câmera. A superfície é tratada como microfacetas, e só as alinhadas com H refletem L em direção a V. A distribuição D(n·h) descreve o lóbulo especular. No GGX, D = α² / (π((n·h)²(α² − 1) + 1)²), com α = roughness². O pico vale 1/(πα²): rugosidade menor concentra a energia em um lóbulo alto e estreito. Blinn-Phong usa (n·h)^n, mais simples, com cauda mais curta que a do GGX. Em um BRDF Cook-Torrance, D é multiplicado pela visibilidade e por Fresnel, e o resultado ainda é multiplicado pela radiância da luz e por n·l.",
    "howItWorks": "1. Some L e V e normalize para obter H. 2. Calcule n·h, n·l e n·v. 3. Avalie D com a rugosidade. 4. Multiplique por visibilidade, Fresnel, luz e n·l. Exemplo só com D em GGX: com roughness 0,2, α = 0,04, o pico é cerca de 199 e cai à metade quando H se afasta 1,5° da normal. Com roughness 0,5, α = 0,25, o pico é cerca de 5,1 e a metade ocorre a 9,6°. O realce fica bem mais largo e quase 40 vezes mais fraco no centro.",
    "problemsSolved": [
      "Como fazer uma superfície parecer polida, molhada ou metálica sob uma lâmpada?",
      "Como controlar o tamanho do brilho que aparece em um objeto?",
      "Como mostrar o relevo e a curvatura de uma peça com pouca luz difusa?"
    ],
    "whenToUse": [
      "Sol, lâmpadas pontuais e spots iluminando materiais em tempo real",
      "Materiais PBR em que a rugosidade varia por textura",
      "Visual estilizado ou hardware modesto, onde Blinn-Phong basta"
    ],
    "whenNotToUse": [
      "Superfícies foscas em que o lóbulo é tão largo e fraco que não se percebe",
      "Para refletir o cenário ao redor, que pede environment maps, probes ou SSR",
      "Estilo unlit ou com iluminação já pintada na textura"
    ],
    "advantages": [
      "Custo de poucas operações por pixel e por luz",
      "Comunica material e forma com um único parâmetro de rugosidade",
      "Acompanha a câmera e a luz sem pré-cálculo"
    ],
    "limitations": [
      "Luz pontual em material quase liso gera um realce menor que um pixel, que cintila ou some",
      "A fórmula simples não inclui sombra: a luz especular vaza se não houver shadow map",
      "Luzes de área exigem aproximações próprias, como LTC ou ajuste do ponto representativo",
      "Em HDR o pico chega às centenas e estoura sem tone mapping"
    ],
    "applications": [
      "Pintura automotiva e peças metálicas em configuradores de produto",
      "Água, pisos molhados e gelo em jogos",
      "Olhos e pele de personagens",
      "Visualização CAD para revelar curvatura"
    ],
    "technologies": [
      "GLSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++ / WebGL",
        "url": "https://github.com/google/filament"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\nconst normalize = (v) => v.map((x) => x / Math.hypot(...v));\n\n// N, L, V: normal, direção da luz e direção da câmera, no mesmo espaço\nfunction specularLobe(N, L, V, roughness) {\n  const H = normalize(L.map((x, i) => x + V[i]));\n  const nh = Math.max(dot(N, H), 0);\n  const a2 = roughness ** 4; // alpha = roughness²\n  const d = nh * nh * (a2 - 1) + 1;\n  const ggx = a2 / (Math.PI * d * d);\n  const n = 2 / a2 - 2; // expoente Blinn-Phong com o mesmo pico\n  const blinn = ((n + 2) / (2 * Math.PI)) * nh ** n;\n  return { ggx, blinn };\n}\n\nconst N = [0, 0, 1];\nconst L = normalize([0, 1, 1]);\nconst mirror = normalize([0, -1, 1]);\nconst off = normalize([0, -0.4, 1]);\n\nconst peak = specularLobe(N, L, mirror, 0.3);\nconsole.assert(Math.abs(peak.ggx - peak.blinn) < 1e-6, \"picos iguais\");\nconst tail = specularLobe(N, L, off, 0.3);\nconsole.assert(tail.ggx > tail.blinn, \"GGX tem cauda mais longa\");\nconsole.assert(specularLobe(N, L, mirror, 0.6).ggx < peak.ggx, \"rugoso: pico menor\");\nconsole.log(peak, tail);",
    "codeLanguage": "javascript",
    "visualDemoKey": "pbr-material",
    "aiBasicPrompt": "Adicione realce especular Blinn-Phong a este fragment shader. Entradas: normal, direção da luz, direção da câmera, cor da luz e expoente shininess. O brilho deve sumir quando n·l <= 0 e ficar menor ao aumentar o expoente.",
    "aiAdvancedPrompt": "Implemente o termo especular Cook-Torrance em GLSL: D GGX, visibilidade Smith-GGX correlacionada em altura e Fresnel Schlick. Entradas: N, L, V no mesmo espaço, roughness perceptual em [0,1], f0 em RGB linear e radiância da luz. Use α = roughness² e limite a roughness a um mínimo que evite divisão por zero. Saída em HDR linear, sem tone mapping. Verifique que com N = H o valor de D é 1/(πα²), que n·l <= 0 retorna zero e que aumentar a roughness reduz o pico.",
    "aiKeywords": [
      "Blinn-Phong",
      "specular lobe",
      "GGX",
      "half vector",
      "roughness",
      "Cook-Torrance",
      "Fresnel Schlick"
    ],
    "aiCaveats": [
      "L e V precisam apontar da superfície para fora e estar no mesmo espaço que N",
      "Passar roughness direto como α no GGX muda a largura do realce; o usual em PBR é α = roughness²",
      "O expoente de Blinn-Phong não é o mesmo do Phong com vetor refletido: o lóbulo sai com outra largura",
      "Calcular em cor sRGB em vez de linear distorce a intensidade e a queda do brilho"
    ],
    "tags": [
      "luz",
      "materiais",
      "shaders",
      "pbr",
      "reflexos",
      "iluminação"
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
        "title": "Real Shading in Unreal Engine 4",
        "url": "https://cgvr.informatik.uni-bremen.de/teaching/cg_literatur/Brian%20Karis%20-%20Real%20Shading%20in%20Unreal%20Engine%204,%202013%20Siggraph%20Course.pdf",
        "kind": "paper",
        "sourceName": "Brian Karis, SIGGRAPH 2013",
        "verified": true
      }
    ]
  },
  {
    "slug": "specular-anti-aliasing",
    "name": "Specular Anti-Aliasing",
    "ptName": "Antisserrilhamento especular",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Converte a variação de normais dentro do pixel em roughness extra, para que brilhos estreitos parem de cintilar quando a câmera ou o objeto se move.",
    "technicalExplanation": "Um pixel cobre uma área da superfície com muitas normais. Com roughness baixo, o lóbulo especular é mais estreito que essa variação, e uma única amostra no centro acerta ou erra o brilho a cada quadro. A correção é integrar a distribuição de normais sobre o pixel, aproximada por um lóbulo mais largo: as variâncias se somam. No GGX, α'² = α² + min(2σ²(|∂n/∂x|² + |∂n/∂y|²), κ), com σ² = 1/(2π), κ = 0,18 e α = roughness². Para normal maps, a variação perdida nos mipmaps precisa vir da textura: Toksvig a estima pelo encurtamento da normal média, e LEAN mapping guarda momentos das inclinações que podem ser filtrados linearmente.",
    "howItWorks": "1) No fragment shader, obtenha as derivadas de tela da normal (dFdx e dFdy). 2) Some os quadrados e multiplique por 2σ² ≈ 0,318. 3) Limite o resultado a 0,18. 4) Some a α² e use o novo valor na BRDF. Exemplo: roughness 0,2 dá α² = 0,0016. Com |∂n/∂x| = |∂n/∂y| = 0,2, o termo é 0,318 × 0,08 ≈ 0,0255, e o roughness efetivo sobe para 0,41. Com normal map, pela fórmula de Toksvig, ft = |Na| / (|Na| + s(1 − |Na|)): uma normal média de comprimento 0,99 reduz o expoente Blinn-Phong s = 100 para cerca de 50.",
    "problemsSolved": [
      "Por que os brilhos do meu modelo metálico piscam quando a câmera se move?",
      "Por que um objeto fica mais brilhante e granulado quando está longe?",
      "Como evitar faíscas em quinas e parafusos sem aumentar o roughness do material inteiro?"
    ],
    "whenToUse": [
      "Materiais lisos ou metálicos em malhas com curvatura alta, chanfros finos ou detalhes menores que um pixel.",
      "Normal maps com relevo de alta frequência vistos à distância ou em ângulo rasante.",
      "Cenas HDR com bloom, em que um único pixel muito brilhante vira um halo intermitente."
    ],
    "whenNotToUse": [
      "Superfícies já rugosas, em que o lóbulo é mais largo que a variação das normais.",
      "Espelhos planos sem normal map, onde não há variação dentro do pixel para filtrar."
    ],
    "advantages": [
      "Custa poucas operações por pixel na versão geométrica, sem textura extra nem histórico.",
      "Atua em um único quadro, sem o ghosting de métodos temporais.",
      "Preserva o roughness original onde a normal não varia."
    ],
    "limitations": [
      "As derivadas de tela são calculadas em blocos de 2×2 pixels: a estimativa sai em blocos e falha nas bordas dos triângulos.",
      "A versão geométrica não recupera a variação já apagada pelos mipmaps do normal map.",
      "O lóbulo isotrópico alargado borra brilhos anisotrópicos e pode achatar o material.",
      "Toksvig depende do comprimento da normal média: normais renormalizadas ou compressão em dois canais perdem essa informação."
    ],
    "applications": [
      "Pintura automotiva e metais polidos em configuradores de produto.",
      "Armas, armaduras e peças mecânicas com chanfros em jogos.",
      "Chão e asfalto molhados vistos em ângulo rasante.",
      "Visualização de CAD com tesselação densa."
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WebGL",
      "GGX",
      "Deferred shading"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Filtro geométrico de Tokuyoshi e Kaplanyan (versão isotrópica).\nconst SIGMA2 = 1 / (2 * Math.PI);\nconst KAPPA = 0.18; // teto do termo somado, evita filtrar demais\nconst dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\n\n// dndx, dndy: diferença da normal entre pixels vizinhos\nfunction filterRoughness(perceptual, dndx, dndy) {\n  const alpha = perceptual * perceptual;\n  const kernel = 2 * SIGMA2 * (dot(dndx, dndx) + dot(dndy, dndy));\n  const alpha2 = Math.min(1, alpha * alpha + Math.min(kernel, KAPPA));\n  return Math.sqrt(Math.sqrt(alpha2));\n}\n\nconst flat = filterRoughness(0.2, [0, 0, 0], [0, 0, 0]);\nconst curved = filterRoughness(0.2, [0.2, 0, 0], [0, 0.2, 0]);\nconsole.assert(Math.abs(flat - 0.2) < 1e-9, \"superfície plana não muda\");\nconsole.assert(Math.abs(curved - 0.406) < 0.001, \"curvatura alarga o lóbulo\");\nconsole.log(flat.toFixed(3), curved.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione specular anti-aliasing geométrico ao meu shader GGX. Entradas: normal interpolada e roughness. Saída: roughness filtrado, usando derivadas de tela da normal e teto de 0,18 no termo somado. Critério: em superfície plana o valor não muda.",
    "aiAdvancedPrompt": "Implemente specular anti-aliasing no meu material PBR. Entradas: normal geométrica, normal map, roughness perceptual. Calcule α = roughness², some a α² o termo min(2σ²(|dFdx(n)|² + |dFdy(n)|²), κ) com σ² = 1/(2π) e κ = 0,18, e converta de volta. Para o normal map, pré-calcule nos mipmaps a variância das normais v = (1 − |Na|)/|Na| (Toksvig) antes de renormalizar e some 2v a α². Exponha um toggle. Critério: com câmera em movimento lento, a variação de luminância quadro a quadro nos brilhos cai, e um plano sem normal map fica idêntico.",
    "aiKeywords": [
      "specular aliasing",
      "Toksvig",
      "LEAN mapping",
      "normal variance",
      "NDF filtering",
      "roughness filtering",
      "specular shimmering",
      "GGX"
    ],
    "aiCaveats": [
      "α na fórmula é roughness perceptual ao quadrado; somar a variância direto no roughness perceptual dá resultado errado.",
      "A derivada de um vetor normal deve ser tirada no mesmo espaço em todos os pixels; o espaço tangente muda com UVs espelhadas e costuras.",
      "MSAA sombreia uma vez por pixel por triângulo e não remove cintilação que nasce dentro da superfície."
    ],
    "tags": [
      "shaders",
      "pbr",
      "materiais",
      "reflexos",
      "renderização",
      "amostragem"
    ],
    "references": [
      {
        "title": "Stable Geometric Specular Antialiasing with Projected-Space NDF Filtering",
        "url": "https://www.jcgt.org/published/0010/02/02/paper-lowres.pdf",
        "kind": "paper",
        "sourceName": "Journal of Computer Graphics Techniques",
        "verified": true
      },
      {
        "title": "Mipmapping Normal Maps",
        "url": "https://developer.download.nvidia.com/whitepapers/2006/Mipmapping_Normal_Maps.pdf",
        "kind": "paper",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "LEAN Mapping",
        "url": "https://userpages.cs.umbc.edu/olano/papers/lean/",
        "kind": "paper",
        "sourceName": "Marc Olano, UMBC",
        "verified": true
      }
    ]
  }
];
