import type { SeedRelation } from "./types";

/** prerequisite: source é conhecimento prévio para target; demais tipos têm a direção registrada nesta curadoria. */
export const SEED_RELATIONS: SeedRelation[] = [
  {
    "sourceSlug": "poisson-disk-sampling",
    "targetSlug": "voronoi-diagram",
    "relationType": "complementary",
    "description": "Sítios com separação mínima produzem células de Voronoi menos concentradas; a tesselação continua dependendo da métrica e dos sítios."
  },
  {
    "sourceSlug": "poisson-disk-sampling",
    "targetSlug": "delaunay-triangulation",
    "relationType": "used_with",
    "description": "Amostras espaçadas podem alimentar uma triangulação de terreno, reduzindo aglomerações sem garantir qualidade mínima de todos os triângulos."
  },
  {
    "sourceSlug": "voronoi-diagram",
    "targetSlug": "delaunay-triangulation",
    "relationType": "complementary",
    "description": "Em posição geral no plano euclidiano, as adjacências de Voronoi formam o dual da triangulação de Delaunay."
  },
  {
    "sourceSlug": "voronoi-diagram",
    "targetSlug": "signed-distance-field",
    "relationType": "related",
    "description": "Ambos consultam distâncias espaciais, mas um diagrama de sítios não é automaticamente a distância assinada até uma superfície."
  },
  {
    "sourceSlug": "signed-distance-field",
    "targetSlug": "raycasting",
    "relationType": "complementary",
    "description": "Superfícies implícitas podem ser consultadas por sphere tracing, enquanto malhas explícitas usam testes raio-triângulo ou estruturas equivalentes."
  },
  {
    "sourceSlug": "delaunay-triangulation",
    "targetSlug": "normal-mapping",
    "relationType": "used_with",
    "description": "Uma malha de terreno triangulada pode receber detalhes de normais sem aumentar sua resolução geométrica."
  },
  {
    "sourceSlug": "perlin-noise",
    "targetSlug": "fractal-brownian-motion",
    "relationType": "used_with",
    "description": "Perlin pode servir como função base das oitavas; fBm também admite outras famílias de ruído coerente."
  },
  {
    "sourceSlug": "perlin-noise",
    "targetSlug": "domain-warping",
    "relationType": "used_with",
    "description": "Campos de ruído de gradientes podem deslocar coordenadas de outro campo, separando variação de valores e distorção do domínio."
  },
  {
    "sourceSlug": "fractal-brownian-motion",
    "targetSlug": "domain-warping",
    "relationType": "complementary",
    "description": "Campos multiescala podem fornecer tanto o vetor de distorção quanto o padrão final amostrado nas coordenadas deformadas."
  },
  {
    "sourceSlug": "fractal-brownian-motion",
    "targetSlug": "hydraulic-erosion",
    "relationType": "complementary",
    "description": "O ruído fornece relevo inicial; transporte e deposição de sedimentos acrescentam estruturas dependentes do escoamento."
  },
  {
    "sourceSlug": "domain-warping",
    "targetSlug": "hydraulic-erosion",
    "relationType": "related",
    "description": "Distorcer coordenadas altera padrões de relevo, mas não substitui o transporte de material de uma etapa de erosão."
  },
  {
    "sourceSlug": "perlin-noise",
    "targetSlug": "hydraulic-erosion",
    "relationType": "used_with",
    "description": "Um campo de altura inicial de Perlin pode ser processado por erosão com fronteiras e balanço de material explícitos."
  },
  {
    "sourceSlug": "fresnel-effect",
    "targetSlug": "physically-based-rendering",
    "relationType": "prerequisite",
    "description": "A refletância angular é um dos fundamentos dos modelos de reflexão usados em materiais PBR."
  },
  {
    "sourceSlug": "triplanar-mapping",
    "targetSlug": "normal-mapping",
    "relationType": "complementary",
    "description": "Projeções triplanares podem aplicar normal maps, desde que cada amostra seja reorientada para uma base comum antes da mistura."
  },
  {
    "sourceSlug": "parallax-mapping",
    "targetSlug": "normal-mapping",
    "relationType": "complementary",
    "description": "O deslocamento de UV sugere profundidade, enquanto o normal map ajusta a resposta de iluminação do detalhe correspondente."
  },
  {
    "sourceSlug": "vertex-shader",
    "targetSlug": "parallax-mapping",
    "relationType": "complementary",
    "description": "O estágio de vértices pode fornecer a base tangente e direção de visão necessárias ao cálculo de paralaxe nos fragmentos."
  },
  {
    "sourceSlug": "vertex-shader",
    "targetSlug": "triplanar-mapping",
    "relationType": "used_with",
    "description": "Posição e normal fornecidas pelo estágio de vértices permitem projetar texturas em um espaço local ou mundial declarado."
  },
  {
    "sourceSlug": "fresnel-effect",
    "targetSlug": "parallax-mapping",
    "relationType": "used_with",
    "description": "Em um material, a paralaxe modifica a amostragem do relevo e Fresnel controla a refletância angular; são contribuições distintas."
  },
  {
    "sourceSlug": "image-based-lighting",
    "targetSlug": "physically-based-rendering",
    "relationType": "complementary",
    "description": "Um ambiente HDR fornece radiância incidente para os modelos de material, com pré-filtragem compatível com sua resposta especular."
  },
  {
    "sourceSlug": "image-based-lighting",
    "targetSlug": "screen-space-reflections",
    "relationType": "complementary",
    "description": "O ambiente fornece reflexão de fallback quando SSR não encontra informação válida na imagem atual."
  },
  {
    "sourceSlug": "image-based-lighting",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "A radiância HDR integrada precisa ser convertida para apresentação por uma política explícita de exposição e mapeamento tonal."
  },
  {
    "sourceSlug": "path-tracing",
    "targetSlug": "screen-space-reflections",
    "relationType": "alternative",
    "description": "Para obter reflexos, um path tracer consulta a cena por raios; SSR reconstrói uma aproximação limitada aos buffers visíveis."
  },
  {
    "sourceSlug": "path-tracing",
    "targetSlug": "image-based-lighting",
    "relationType": "used_with",
    "description": "Um path tracer pode amostrar mapas de ambiente como emissores distantes, ponderando contribuições pela densidade de probabilidade."
  },
  {
    "sourceSlug": "path-tracing",
    "targetSlug": "tone-mapping",
    "relationType": "used_with",
    "description": "A acumulação do transporte ocorre em radiância linear; a curva tonal é aplicada ao apresentar o resultado."
  },
  {
    "sourceSlug": "spring-damper-system",
    "targetSlug": "raycast-suspension",
    "relationType": "prerequisite",
    "description": "A força restauradora e o amortecimento fornecem o núcleo de força axial da suspensão aproximada por raio."
  },
  {
    "sourceSlug": "rigid-body-dynamics",
    "targetSlug": "raycast-suspension",
    "relationType": "prerequisite",
    "description": "As forças de cada roda precisam alterar o momento linear e angular de um chassi rígido, considerando seus pontos de aplicação."
  },
  {
    "sourceSlug": "raycasting",
    "targetSlug": "raycast-suspension",
    "relationType": "prerequisite",
    "description": "A consulta ao solo fornece comprimento e contato para calcular compressão e força da suspensão."
  },
  {
    "sourceSlug": "rigid-body-dynamics",
    "targetSlug": "continuous-collision-detection",
    "relationType": "used_with",
    "description": "Corpos rápidos podem precisar de consultas ao movimento varrido para evitar perder contatos entre passos discretos."
  },
  {
    "sourceSlug": "fixed-update-loop",
    "targetSlug": "spring-damper-system",
    "relationType": "complementary",
    "description": "Um dt controlado permite ajustar estabilidade e amortecimento, sem dispensar a análise da rigidez numérica."
  },
  {
    "sourceSlug": "fixed-update-loop",
    "targetSlug": "rigid-body-dynamics",
    "relationType": "complementary",
    "description": "Passos constantes tornam a integração e as iterações de contato previsíveis, com interpolação separada para apresentação."
  },
  {
    "sourceSlug": "continuous-collision-detection",
    "targetSlug": "raycasting",
    "relationType": "related",
    "description": "Ambos fazem consultas ao longo de trajetórias, mas um raio pontual não substitui uma varredura volumétrica geral."
  },
  {
    "sourceSlug": "raycast-suspension",
    "targetSlug": "distance-attenuation",
    "relationType": "used_with",
    "description": "O áudio de contato de uma roda pode ser posicionado no ponto consultado e atenuado conforme sua distância ao ouvinte."
  },
  {
    "sourceSlug": "gerstner-waves",
    "targetSlug": "vertex-shader",
    "relationType": "used_with",
    "description": "Ondas de Gerstner podem deformar vértices em paralelo, com normais obtidas das derivadas do mesmo deslocamento."
  },
  {
    "sourceSlug": "gerstner-waves",
    "targetSlug": "fresnel-effect",
    "relationType": "complementary",
    "description": "A onda define geometria e normais; Fresnel determina como a reflexão muda com o ângulo de visão sobre essa superfície."
  },
  {
    "sourceSlug": "gerstner-waves",
    "targetSlug": "advection",
    "relationType": "used_with",
    "description": "Ondas de superfície podem coexistir com máscaras de espuma transportadas por um campo, sem que isso forme um solver completo de fluido."
  },
  {
    "sourceSlug": "particle-system",
    "targetSlug": "object-pooling",
    "relationType": "complementary",
    "description": "A reutilização de slots atende ao nascimento e término frequentes de partículas, com capacidade e reset explícitos."
  },
  {
    "sourceSlug": "particle-system",
    "targetSlug": "curl-noise",
    "relationType": "used_with",
    "description": "Um campo rotacional pode dirigir velocidades de partículas para obter redemoinhos sem calcular pressão de um fluido."
  },
  {
    "sourceSlug": "advection",
    "targetSlug": "curl-noise",
    "relationType": "complementary",
    "description": "Um campo construído por rotacional pode transportar um escalar por advecção; discretização e fronteiras ainda afetam a divergência."
  },
  {
    "sourceSlug": "particle-system",
    "targetSlug": "advection",
    "relationType": "related",
    "description": "Partículas podem seguir trajetórias Lagrangianas, enquanto um escalar em grade pode ser transportado por um esquema semi-Lagrangiano."
  },
  {
    "sourceSlug": "gerstner-waves",
    "targetSlug": "depth-texture",
    "relationType": "used_with",
    "description": "A profundidade da cena auxilia a suavizar o encontro visual da superfície de água com objetos, sob a convenção correta de depth."
  },
  {
    "sourceSlug": "boids-algorithm",
    "targetSlug": "steering-behaviors",
    "relationType": "related",
    "description": "Boids combina três regras locais de direcionamento; steering também inclui busca, chegada, fuga e desvio de obstáculos."
  },
  {
    "sourceSlug": "steering-behaviors",
    "targetSlug": "catmull-rom-spline",
    "relationType": "used_with",
    "description": "Um agente pode seguir alvos sobre uma spline enquanto o controlador limita sua aceleração e corrige erro lateral."
  },
  {
    "sourceSlug": "inverse-kinematics",
    "targetSlug": "spring-damper-system",
    "relationType": "complementary",
    "description": "IK posiciona uma extremidade e um sistema amortecido pode suavizar a evolução do alvo; pose e força física continuam distintas."
  },
  {
    "sourceSlug": "catmull-rom-spline",
    "targetSlug": "on-demand-rendering",
    "relationType": "used_with",
    "description": "Uma câmera animada sobre a curva precisa invalidar quadros enquanto se move e pode suspender o desenho quando parar."
  },
  {
    "sourceSlug": "boids-algorithm",
    "targetSlug": "fixed-update-loop",
    "relationType": "complementary",
    "description": "A atualização por snapshot e dt definido reduz dependência da ordem e da frequência de apresentação do cardume."
  },
  {
    "sourceSlug": "inverse-kinematics",
    "targetSlug": "rigid-body-dynamics",
    "relationType": "related",
    "description": "Cinemática inversa define configurações articulares; dinâmica calcula resposta a forças, podendo coexistir em personagens com contato."
  },
  {
    "sourceSlug": "gpu-instancing",
    "targetSlug": "level-of-detail",
    "relationType": "complementary",
    "description": "Lotes podem ser separados por versão de detalhe, reduzindo submissões e complexidade geométrica de objetos distantes."
  },
  {
    "sourceSlug": "gpu-instancing",
    "targetSlug": "frustum-culling",
    "relationType": "complementary",
    "description": "Separar instâncias por região mantém lotes desenháveis em conjunto sem tornar seus volumes agregados excessivamente grandes."
  },
  {
    "sourceSlug": "level-of-detail",
    "targetSlug": "frustum-culling",
    "relationType": "complementary",
    "description": "Culling elimina objetos fora da visão; LOD reduz custo dos que ainda podem contribuir para a imagem."
  },
  {
    "sourceSlug": "webgpu",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "Pipelines de renderização WebGPU podem usar dados por instância para repetir geometria em comandos de desenho instanciado."
  },
  {
    "sourceSlug": "webgpu",
    "targetSlug": "render-targets",
    "relationType": "used_with",
    "description": "Attachments de passes WebGPU recebem resultados intermediários; formatos e usos precisam atender aos limites do dispositivo."
  },
  {
    "sourceSlug": "webgpu",
    "targetSlug": "data-oriented-design",
    "relationType": "complementary",
    "description": "Layouts contíguos e explícitos facilitam buffers de storage e reduzem conversões entre representação da CPU e da GPU."
  },
  {
    "sourceSlug": "gpu-instancing",
    "targetSlug": "boids-algorithm",
    "relationType": "used_with",
    "description": "A simulação calcula posição e orientação de cada agente, que podem alimentar matrizes de um lote de peixes."
  },
  {
    "sourceSlug": "webgpu",
    "targetSlug": "particle-system",
    "relationType": "used_with",
    "description": "Compute shaders podem atualizar grandes lotes de partículas; a portabilidade depende de suporte e limites reais do dispositivo."
  },
  {
    "sourceSlug": "a-star-pathfinding",
    "targetSlug": "dijkstra-algorithm",
    "relationType": "alternative",
    "description": "A* usa uma heurística de destino; Dijkstra ordena apenas por custo e é a referência equivalente quando h é zero."
  },
  {
    "sourceSlug": "finite-state-machine",
    "targetSlug": "behavior-tree",
    "relationType": "alternative",
    "description": "Estados e transições explícitas ou composição hierárquica por status são formas diferentes de organizar a decisão de um agente."
  },
  {
    "sourceSlug": "a-star-pathfinding",
    "targetSlug": "steering-behaviors",
    "relationType": "complementary",
    "description": "A busca produz uma rota global; steering converte alvos locais dessa rota em velocidades e acelerações."
  },
  {
    "sourceSlug": "finite-state-machine",
    "targetSlug": "steering-behaviors",
    "relationType": "used_with",
    "description": "O estado escolhe o objetivo de patrulhar, perseguir ou fugir, e o controlador local executa o movimento correspondente."
  },
  {
    "sourceSlug": "behavior-tree",
    "targetSlug": "a-star-pathfinding",
    "relationType": "used_with",
    "description": "Uma ação de navegação na árvore pode solicitar uma rota e retornar Running até o movimento terminar ou falhar."
  },
  {
    "sourceSlug": "dijkstra-algorithm",
    "targetSlug": "boids-algorithm",
    "relationType": "complementary",
    "description": "Um campo de custo compartilhado pode orientar o destino do grupo enquanto Boids organiza separação e alinhamento locais."
  },
  {
    "sourceSlug": "finite-state-machine",
    "targetSlug": "boids-algorithm",
    "relationType": "used_with",
    "description": "Estados de fuga ou alimentação podem alterar pesos e alvos do cardume sem substituir as regras locais de vizinhança."
  },
  {
    "sourceSlug": "behavior-tree",
    "targetSlug": "steering-behaviors",
    "relationType": "used_with",
    "description": "Folhas da árvore podem selecionar controladores de chegada e fuga, com cancelamento e término explícitos."
  },
  {
    "sourceSlug": "physically-based-rendering",
    "targetSlug": "metalness-roughness-workflow",
    "relationType": "related",
    "description": "Metalness-roughness é uma parametrização prática de materiais dentro da família mais ampla de modelos PBR."
  },
  {
    "sourceSlug": "physically-based-rendering",
    "targetSlug": "normal-mapping",
    "relationType": "complementary",
    "description": "Normais texturizadas alteram a orientação local usada pela BRDF sem modificar a geometria ou a silhueta."
  },
  {
    "sourceSlug": "metalness-roughness-workflow",
    "targetSlug": "gltf-glb",
    "relationType": "used_with",
    "description": "O material básico de glTF 2.0 define fatores e canais específicos para o fluxo metallic-roughness."
  },
  {
    "sourceSlug": "normal-mapping",
    "targetSlug": "gltf-glb",
    "relationType": "used_with",
    "description": "glTF transporta normal textures e convenções de tangente que precisam corresponder ao bake do asset."
  },
  {
    "sourceSlug": "metalness-roughness-workflow",
    "targetSlug": "fresnel-effect",
    "relationType": "related",
    "description": "A parametrização distingue resposta dielétrica e metálica, que usam refletância de incidência normal e cor especular distintas."
  },
  {
    "sourceSlug": "gltf-glb",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "Assets carregados podem fornecer geometria e material para lotes instanciados; aceitar glTF não cria instâncias automaticamente."
  },
  {
    "sourceSlug": "spatial-audio",
    "targetSlug": "distance-attenuation",
    "relationType": "complementary",
    "description": "Direção sonora e queda de amplitude com distância fornecem pistas diferentes e coordenadas de localização."
  },
  {
    "sourceSlug": "spatial-audio",
    "targetSlug": "audio-occlusion",
    "relationType": "complementary",
    "description": "Uma fonte espacializada também pode ser abafada por barreiras, com consultas acústicas independentes do panning."
  },
  {
    "sourceSlug": "spatial-audio",
    "targetSlug": "convolution-reverb",
    "relationType": "complementary",
    "description": "O caminho direto oferece localização e o caminho reverberante aproxima a resposta do ambiente por uma IR."
  },
  {
    "sourceSlug": "distance-attenuation",
    "targetSlug": "audio-occlusion",
    "relationType": "complementary",
    "description": "Distância e barreiras contribuem com ganhos distintos; controlar ambos evita atribuir toda atenuação à distância."
  },
  {
    "sourceSlug": "audio-occlusion",
    "targetSlug": "raycasting",
    "relationType": "used_with",
    "description": "Raios contra geometria acústica podem estimar bloqueio da linha direta, sem modelar automaticamente difração."
  },
  {
    "sourceSlug": "convolution-reverb",
    "targetSlug": "fourier-transform",
    "relationType": "related",
    "description": "Pelo teorema da convolução, a resposta no tempo pode ser calculada por multiplicação de espectros com padding adequado."
  },
  {
    "sourceSlug": "convolution-reverb",
    "targetSlug": "fast-fourier-transform",
    "relationType": "used_with",
    "description": "Convolução particionada pode usar FFT para reduzir o custo de respostas impulsivas longas, com compromisso de latência."
  },
  {
    "sourceSlug": "entity-component-system",
    "targetSlug": "data-oriented-design",
    "relationType": "complementary",
    "description": "ECS separa composição e processamento; DOD orienta layout e transformações, podendo melhorar o armazenamento dos componentes."
  },
  {
    "sourceSlug": "entity-component-system",
    "targetSlug": "fixed-update-loop",
    "relationType": "used_with",
    "description": "Sistemas de simulação podem executar numa ordem explícita a cada passo fixo, separados dos sistemas de apresentação."
  },
  {
    "sourceSlug": "entity-component-system",
    "targetSlug": "object-pooling",
    "relationType": "used_with",
    "description": "Identificadores e componentes de alta rotatividade podem ser reciclados com reset e proteção contra referências obsoletas."
  },
  {
    "sourceSlug": "data-oriented-design",
    "targetSlug": "particle-system",
    "relationType": "complementary",
    "description": "Arrays de posição, velocidade e idade favorecem atualização em lote e upload de dados de partículas."
  },
  {
    "sourceSlug": "fixed-update-loop",
    "targetSlug": "object-pooling",
    "relationType": "used_with",
    "description": "Reciclar objetos dentro de fases definidas do passo evita mudanças de coleção inesperadas durante a iteração."
  },
  {
    "sourceSlug": "data-oriented-design",
    "targetSlug": "gpu-instancing",
    "relationType": "complementary",
    "description": "Buffers contíguos de transformações e atributos facilitam preencher dados por instância com menos conversões."
  },
  {
    "sourceSlug": "render-targets",
    "targetSlug": "depth-texture",
    "relationType": "complementary",
    "description": "Um alvo pode receber um attachment de profundidade amostrável para reconstrução espacial em passes seguintes."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "screen-space-reflections",
    "relationType": "used_with",
    "description": "SSR compara o raio refletido com a profundidade visível reconstruída para procurar uma interseção aproximada."
  },
  {
    "sourceSlug": "render-targets",
    "targetSlug": "screen-space-reflections",
    "relationType": "used_with",
    "description": "Buffers intermediários armazenam cor, profundidade e resultado da reflexão para composição e eventual histórico temporal."
  },
  {
    "sourceSlug": "raycasting",
    "targetSlug": "on-demand-rendering",
    "relationType": "used_with",
    "description": "Uma seleção por raio pode mudar destaque e invalidar um quadro sem manter renderização contínua em repouso."
  },
  {
    "sourceSlug": "render-targets",
    "targetSlug": "advection",
    "relationType": "used_with",
    "description": "Uma implementação de advecção em texturas alterna origem e destino para evitar ler valores já atualizados no mesmo passo."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "particle-system",
    "relationType": "used_with",
    "description": "Partículas suaves podem comparar sua profundidade com a cena para reduzir interseções visuais duras."
  },
  {
    "sourceSlug": "monte-carlo-simulation",
    "targetSlug": "path-tracing",
    "relationType": "prerequisite",
    "description": "Path tracing estima integrais de transporte por amostragem e requer PDFs, pesos e interpretação de variância."
  },
  {
    "sourceSlug": "fourier-transform",
    "targetSlug": "fast-fourier-transform",
    "relationType": "prerequisite",
    "description": "É preciso definir a DFT, convenções e resultado esperado antes de selecionar um algoritmo rápido que a calcule."
  },
  {
    "sourceSlug": "fast-fourier-transform",
    "targetSlug": "gerstner-waves",
    "relationType": "alternative",
    "description": "Uma síntese oceânica espectral calculada com FFT é alternativa ao conjunto paramétrico de ondas de Gerstner; a FFT isolada não define um modelo de oceano."
  },
  {
    "sourceSlug": "gradient-descent",
    "targetSlug": "inverse-kinematics",
    "relationType": "used_with",
    "description": "Algumas formulações de IK minimizam erro de extremidade por gradientes; isso não substitui a necessidade de limites e tratamento de singularidades."
  },
  {
    "sourceSlug": "gradient-descent",
    "targetSlug": "physically-based-rendering",
    "relationType": "used_with",
    "description": "Parâmetros de material podem ser ajustados contra imagens quando existe uma função objetivo e derivadas adequadas."
  },
  {
    "sourceSlug": "monte-carlo-simulation",
    "targetSlug": "image-based-lighting",
    "relationType": "used_with",
    "description": "Integrais de iluminação por ambiente podem ser estimadas por amostras direcionais com ponderação pela PDF."
  },
  {
    "sourceSlug": "fourier-transform",
    "targetSlug": "perlin-noise",
    "relationType": "related",
    "description": "Análise espectral ajuda a identificar frequências e anisotropia de um campo de ruído, sem mudar sua definição espacial."
  },
  {
    "sourceSlug": "fourier-transform",
    "targetSlug": "fractal-brownian-motion",
    "relationType": "related",
    "description": "O espectro revela como oitavas, ganho e lacunaridade distribuem energia entre escalas da síntese procedural."
  },
  {
    "sourceSlug": "poisson-disk-sampling",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "Pontos amostrados no terreno viram transformações de instâncias repetidas de árvores ou pedras."
  },
  {
    "sourceSlug": "poisson-disk-sampling",
    "targetSlug": "level-of-detail",
    "relationType": "used_with",
    "description": "A distribuição espacial define objetos do cenário e LOD escolhe suas representações conforme relevância visual."
  },
  {
    "sourceSlug": "delaunay-triangulation",
    "targetSlug": "raycasting",
    "relationType": "used_with",
    "description": "Triângulos de uma superfície 2,5D podem ser consultados por raios para seleção e medição de altura."
  },
  {
    "sourceSlug": "signed-distance-field",
    "targetSlug": "continuous-collision-detection",
    "relationType": "related",
    "description": "Distâncias conservadoras podem apoiar avanço conservativo, desde que também se limite corretamente a velocidade relativa das formas."
  },
  {
    "sourceSlug": "signed-distance-field",
    "targetSlug": "gradient-descent",
    "relationType": "related",
    "description": "O gradiente de um campo implícito fornece direção local; projeção por gradiente exige hipóteses e não equivale a um solver de colisão geral."
  },
  {
    "sourceSlug": "domain-warping",
    "targetSlug": "signed-distance-field",
    "relationType": "related",
    "description": "Distorcer o domínio de uma função de distância pode perder a propriedade de distância; passos de sphere tracing precisam de novos limites."
  },
  {
    "sourceSlug": "hydraulic-erosion",
    "targetSlug": "advection",
    "relationType": "related",
    "description": "Transporte de sedimento e água envolve fluxos; a discretização escolhida precisa explicitar conservação e condições de fronteira."
  },
  {
    "sourceSlug": "triplanar-mapping",
    "targetSlug": "metalness-roughness-workflow",
    "relationType": "used_with",
    "description": "A projeção triplanar pode amostrar cor e mapas ORM, mantendo espaços de cor e canais de dados distintos."
  },
  {
    "sourceSlug": "vertex-shader",
    "targetSlug": "frustum-culling",
    "relationType": "related",
    "description": "Deslocamentos executados só no shader exigem expandir limites usados pelo culling da CPU para evitar desaparecimentos indevidos."
  },
  {
    "sourceSlug": "vertex-shader",
    "targetSlug": "raycasting",
    "relationType": "related",
    "description": "A malha consultada pela CPU não acompanha automaticamente deformações na GPU; a consulta precisa espelhar ou aproximar a deformação."
  },
  {
    "sourceSlug": "gerstner-waves",
    "targetSlug": "normal-mapping",
    "relationType": "complementary",
    "description": "Normais analíticas representam ondas geométricas e normal maps podem acrescentar detalhe fino com mistura e escala coerentes."
  },
  {
    "sourceSlug": "curl-noise",
    "targetSlug": "boids-algorithm",
    "relationType": "used_with",
    "description": "Um campo rotacional pode atuar como corrente externa para o cardume sem substituir as forças de separação e coesão."
  },
  {
    "sourceSlug": "spatial-audio",
    "targetSlug": "rigid-body-dynamics",
    "relationType": "used_with",
    "description": "Fontes de motor e impactos podem seguir transformações do corpo rígido, com listener atualizado a partir da câmera."
  },
  {
    "sourceSlug": "continuous-collision-detection",
    "targetSlug": "fixed-update-loop",
    "relationType": "complementary",
    "description": "CCD reduz perdas de contato entre passos, enquanto dt fixo controla o integrador; uma técnica não elimina a outra."
  },
  {
    "sourceSlug": "gltf-glb",
    "targetSlug": "on-demand-rendering",
    "relationType": "used_with",
    "description": "Ao terminar de carregar um asset ou textura, o visualizador precisa invalidar a imagem para exibir o novo recurso."
  },
  {
    "sourceSlug": "gltf-glb",
    "targetSlug": "level-of-detail",
    "relationType": "used_with",
    "description": "Versões simplificadas de assets podem compor níveis de detalhe, com seleção e carregamento definidos pela aplicação."
  },
  {
    "sourceSlug": "frustum-culling",
    "targetSlug": "raycasting",
    "relationType": "complementary",
    "description": "Volumes delimitadores filtram objetos por visibilidade e também podem reduzir candidatos a consultas de seleção."
  },
  {
    "sourceSlug": "monte-carlo-simulation",
    "targetSlug": "poisson-disk-sampling",
    "relationType": "related",
    "description": "Ambas usam amostras, mas uma distribuição com exclusão cria correlações e não deve ser tratada como amostragem independente em fórmulas de variância."
  },
  {
    "sourceSlug": "fast-fourier-transform",
    "targetSlug": "webgpu",
    "relationType": "used_with",
    "description": "Compute pipelines podem executar etapas de FFT sobre buffers, com sincronização entre dispatches e layout complexo explícito."
  },
  {
    "sourceSlug": "behavior-tree",
    "targetSlug": "finite-state-machine",
    "relationType": "complementary",
    "description": "Uma árvore pode selecionar ações de alto nível enquanto uma FSM local controla o ciclo de uma habilidade; isso exige fronteiras claras de responsabilidade."
  },
  {
    "sourceSlug": "a-star-pathfinding",
    "targetSlug": "catmull-rom-spline",
    "relationType": "used_with",
    "description": "Uma rota discreta pode ser suavizada por curva, mas o resultado deve ser validado contra obstáculos porque a spline pode cortar cantos."
  },
  {
    "sourceSlug": "normal-mapping",
    "targetSlug": "level-of-detail",
    "relationType": "complementary",
    "description": "Normal maps preservam microdetalhe de iluminação em malhas simplificadas, sem recuperar uma silhueta perdida pela redução geométrica."
  },
  {
    "sourceSlug": "image-based-lighting",
    "targetSlug": "render-targets",
    "relationType": "used_with",
    "description": "Ambientes capturados ou pré-filtrados usam imagens intermediárias e recursos cujo ciclo de vida precisa ser controlado."
  },
  {
    "sourceSlug": "tone-mapping",
    "targetSlug": "render-targets",
    "relationType": "related",
    "description": "Passes intermediários devem preservar radiância linear HDR quando apropriado, deixando a transformação de apresentação para o ponto correto da composição."
  },
  {
    "sourceSlug": "object-pooling",
    "targetSlug": "render-targets",
    "relationType": "related",
    "description": "Reutilizar alvos temporários pode reduzir realocações, mas exige compatibilidade de formato e tamanho e política explícita de descarte."
  },
  {
    "sourceSlug": "fixed-update-loop",
    "targetSlug": "on-demand-rendering",
    "relationType": "related",
    "description": "A simulação e o agendamento de desenho são relógios distintos; demand rendering exige decidir quando resultados simulados invalidam a apresentação."
  },
  {
    "sourceSlug": "catmull-rom-spline",
    "targetSlug": "image-based-lighting",
    "relationType": "used_with",
    "description": "Uma câmera que percorre o produto expõe reflexos do ambiente em ângulos diferentes, úteis para validar materiais durante uma apresentação."
  },
  {
    "sourceSlug": "gerstner-waves",
    "targetSlug": "raycasting",
    "relationType": "related",
    "description": "Um raycast contra a malha de repouso não acompanha ondas deformadas só no shader; consultas de água precisam do mesmo campo ou de uma aproximação consistente."
  },
  {
    "sourceSlug": "particle-system",
    "targetSlug": "distance-attenuation",
    "relationType": "used_with",
    "description": "Emissores visuais de impactos podem disparar fontes sonoras posicionais cujo ganho varia pela distância, com orçamento próprio de vozes."
  },
  {
    "sourceSlug": "entity-component-system",
    "targetSlug": "boids-algorithm",
    "relationType": "used_with",
    "description": "Posição, velocidade e percepção podem ser componentes, com um sistema que lê snapshot e calcula a atualização coletiva."
  },
  {
    "sourceSlug": "data-oriented-design",
    "targetSlug": "advection",
    "relationType": "complementary",
    "description": "Grades contíguas e buffers de origem/destino separados tornam acessos e transferências do transporte numérico explícitos."
  }
];
