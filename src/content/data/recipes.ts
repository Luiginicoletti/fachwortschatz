import type { SeedPromptRecipe } from "./types";

export const SEED_RECIPES: SeedPromptRecipe[] = [
  {
    slug: "terreno-procedural-realista",
    title: "Terreno Procedural Realista",
    goal: "Construir um terreno reproduzível com relevo em várias escalas, rochas e vegetação espaçadas, textura consistente nas encostas e níveis de detalhe para navegação.",
    targetStack: "TypeScript, Three.js, Delaunator, GLSL em WebGLRenderer ou TSL em WebGPURenderer",
    conceptSlugs: ["perlin-noise", "fractal-brownian-motion", "domain-warping", "hydraulic-erosion", "poisson-disk-sampling", "delaunay-triangulation", "triplanar-mapping", "gpu-instancing", "level-of-detail", "frustum-culling"],
    extraConstraints: "Declare metros, semente e parâmetros. Gere alturas em coordenadas globais para evitar descontinuidade entre regiões. Triangule em XZ e preserve altura Y; não prometa ausência de triângulos finos. Rejeite vegetação por declive e água sem violar o raio mínimo. A erosão está em validação: implemente-a como etapa opcional, com balanço de solo, sedimento e água e fronteiras explícitas. Entregue primeiro o relevo sem erosão. Meça tempo de geração, memória, draw calls e custo do pior enquadramento; teste continuidade, determinismo e descarte nas bordas.",
  },
  {
    slug: "agua-oceano-webgpu",
    title: "Água e Oceano Realista em WebGPU",
    goal: "Renderizar uma superfície oceânica animada, com cristas, normais coerentes, reflexão angular e transparência controlada, distinguindo animação de ondas de simulação hidrodinâmica.",
    targetStack: "TypeScript, Three.js WebGPURenderer, TSL/WGSL, WebGPU",
    conceptSlugs: ["webgpu", "gerstner-waves", "vertex-shader", "fresnel-effect", "image-based-lighting", "depth-texture", "render-targets", "advection", "tone-mapping"],
    extraConstraints: "Detecte navigator.gpu e limites; trate adapter ausente, erros e device.lost. WebGPU está em validação e exige teste em GPU real. Use fases nas coordenadas de repouso, dispersão declarada e Σ|qka|<1; derive normais e documente consulta de altura no XZ deformado. Use Fresnel sem duplicar a parcela já presente no material. Advecção de espuma é uma máscara visual com buffers separados. Declare a convenção do depth buffer; não copie fórmulas de WebGL para reversed-Z. Não use ShaderMaterial GLSL diretamente no WebGPURenderer. Inclua resize, descarte, exposição e fallback com mensagem legível quando a API faltar.",
  },
  {
    slug: "simulador-off-road-4x4",
    title: "Simulador Off-Road 4x4 com Suspensão",
    goal: "Criar um protótipo dirigível de chassi rígido com quatro suspensões independentes por raycast, contato estável com terreno e áudio espacial do motor.",
    targetStack: "TypeScript, Three.js, Rapier, Web Audio API",
    conceptSlugs: ["rigid-body-dynamics", "spring-damper-system", "raycast-suspension", "raycasting", "continuous-collision-detection", "fixed-update-loop", "perlin-noise", "particle-system", "spatial-audio", "distance-attenuation"],
    extraConstraints: "Use kg, m, s; exponha massa, centro de massa, inércia, curso, k e c por roda. Exclua o chassi dos raios e aplique forças nos pontos corretos, considerando velocidade angular e solo móvel. Teste equilíbrio aproximado ΣF=mg, roda sem contato, rampa, degrau e impacto rápido. Separe suspensão, direção, tração e atrito; não apresente a aproximação como modelo de pneu validado. Rode física em passo fixo com interpolação visual e política de atraso. Ative áudio por gesto do usuário e recicle poeira com capacidade limitada. Registre subpassos e estabilidade em duas frequências de apresentação.",
  },
  {
    slug: "cardume-interativo",
    title: "Cardume Interativo com Comportamento Coletivo",
    goal: "Animar um cardume que coordena movimento por vizinhança, reage ao cursor ou predador e mantém orientação visual alinhada à velocidade.",
    targetStack: "TypeScript, Three.js InstancedMesh; WebGPU opcional após validação do caminho CPU",
    conceptSlugs: ["boids-algorithm", "steering-behaviors", "finite-state-machine", "gpu-instancing", "data-oriented-design", "fixed-update-loop", "raycasting", "physically-based-rendering", "frustum-culling"],
    extraConstraints: "Implemente separação, alinhamento e coesão sobre snapshot do passo anterior, com limites de aceleração e velocidade. Use grade espacial para candidatos e meça ocupação e custo da vizinhança antes de prometer escala. Defina estados de alimentação, deslocamento e fuga com prioridade explícita; o predador fornece steering adicional. Trate obstáculos e fronteiras sem afirmar ausência garantida de colisões. Agrupe malhas com matrizes e limites atualizados. Teste agente isolado, posições coincidentes, reversão da ordem de atualização e população crescente; forneça controles de pausa e movimento reduzido.",
  },
  {
    slug: "mundo-aberto-60-fps",
    title: "Mundo Aberto Otimizado a 60 FPS",
    goal: "Projetar um cenário navegável com orçamento mensurável de frame, priorizando descarte espacial, instanciamento e redução de detalhe onde o erro projetado permite.",
    targetStack: "TypeScript, Three.js, glTF/GLB, TypedArrays; instrumentação de CPU e GPU compatível com o dispositivo",
    conceptSlugs: ["gpu-instancing", "level-of-detail", "frustum-culling", "data-oriented-design", "entity-component-system", "object-pooling", "fixed-update-loop", "gltf-glb", "perlin-noise", "poisson-disk-sampling"],
    extraConstraints: "Trate 60 FPS como meta de 16,67 ms por frame em hardware, resolução e cenário declarados, nunca como garantia universal. Reporte percentis p50/p95/p99, tempos CPU/GPU quando disponíveis, triângulos, draw calls e memória estimada. Use lotes por região, limites conservadores, LOD com histerese e carregamento/cancelamento por prioridade; a arquitetura de regiões deve ser explicitada, mesmo sem entrada editorial própria. Compare repouso, deslocamento rápido e pior enquadramento. Não use pooling ou ECS como promessa de ganho sem perfil. Separe orçamento de download de memória GPU e valide descarte de recursos.",
  },
  {
    slug: "apresentacao-automotiva-pbr",
    title: "Apresentação Automotiva Cinematográfica PBR",
    goal: "Apresentar um automóvel com materiais diferenciados, verniz coerente, reflexos de estúdio controlados e trajetória de câmera contínua.",
    targetStack: "TypeScript, Three.js MeshPhysicalMaterial, glTF/GLB, HDRI; React Three Fiber opcional",
    conceptSlugs: ["physically-based-rendering", "metalness-roughness-workflow", "normal-mapping", "gltf-glb", "image-based-lighting", "fresnel-effect", "tone-mapping", "catmull-rom-spline", "render-targets", "on-demand-rendering"],
    extraConstraints: "Diferencie tinta pigmentada, metal exposto, borracha e vidro; use clearcoat para verniz sem impor metalness=1 a toda carroceria. Verifique canais ORM, normal maps lineares e baseColor sRGB; declare extensões glTF necessárias. Prefiltre HDRI para a BRDF e use fontes de estúdio para reflexos legíveis. Aplique exposição, tone mapping e transferência de saída uma única vez. Percorra a câmera por comprimento de arco se a velocidade precisar ser constante. Suspenda desenho apenas quando câmera e cena estiverem paradas; respeite movimento reduzido. Teste enquadramentos frontais e rasantes, carregamento progressivo e falha de asset.",
  },
];
