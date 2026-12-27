import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_17: SeedRelation[] = [
  {
    "sourceSlug": "level-of-detail",
    "targetSlug": "hlod",
    "relationType": "prerequisite",
    "description": "O LOD por objeto dá a ideia de trocar detalhe por distância; o HLOD aplica a troca a grupos inteiros."
  },
  {
    "sourceSlug": "hlod",
    "targetSlug": "mesh-simplification",
    "relationType": "used_with",
    "description": "Depois de fundir o grupo, a simplificação reduz os triângulos do proxy."
  },
  {
    "sourceSlug": "hlod",
    "targetSlug": "world-streaming",
    "relationType": "used_with",
    "description": "O proxy ocupa o lugar das células descarregadas até o conteúdo detalhado chegar."
  },
  {
    "sourceSlug": "hlod",
    "targetSlug": "hierarchical-instanced-meshes",
    "relationType": "alternative",
    "description": "Instancing hierárquico agrupa cópias da mesma malha sem criar geometria nova; o HLOD funde malhas diferentes."
  },
  {
    "sourceSlug": "hlod",
    "targetSlug": "octahedral-impostors",
    "relationType": "complementary",
    "description": "Para vegetação distante, impostores podem representar o que um proxy de malha simplificaria mal."
  },
  {
    "sourceSlug": "meshlets",
    "targetSlug": "virtual-geometry",
    "relationType": "prerequisite",
    "description": "A geometria virtualizada organiza a malha em clusters e faz culling por cluster, como nos meshlets."
  },
  {
    "sourceSlug": "mesh-simplification",
    "targetSlug": "virtual-geometry",
    "relationType": "prerequisite",
    "description": "Cada nível do DAG nasce de simplificar um grupo de clusters com a borda travada e medir o erro."
  },
  {
    "sourceSlug": "virtual-geometry",
    "targetSlug": "gpu-driven-rendering",
    "relationType": "used_with",
    "description": "A seleção de clusters roda na GPU, que monta o próprio trabalho de desenho sem a CPU percorrer objetos."
  },
  {
    "sourceSlug": "virtual-geometry",
    "targetSlug": "hi-z-occlusion",
    "relationType": "used_with",
    "description": "Clusters ocultos são descartados com um teste contra a pirâmide de profundidade em duas passagens."
  },
  {
    "sourceSlug": "virtual-geometry",
    "targetSlug": "hlod",
    "relationType": "alternative",
    "description": "HLOD troca grupos de objetos por proxies preparados; a geometria virtualizada escolhe detalhe por cluster em execução."
  },
  {
    "sourceSlug": "frustum-culling",
    "targetSlug": "meshlets",
    "relationType": "prerequisite",
    "description": "O teste de esfera contra o frustum é aplicado a cada meshlet."
  },
  {
    "sourceSlug": "meshlets",
    "targetSlug": "gpu-driven-rendering",
    "relationType": "used_with",
    "description": "A GPU decide quais meshlets desenhar sem passar pela CPU."
  },
  {
    "sourceSlug": "meshlets",
    "targetSlug": "hi-z-occlusion",
    "relationType": "used_with",
    "description": "A esfera do meshlet é testada contra a pirâmide de profundidade para descartar clusters ocluídos."
  },
  {
    "sourceSlug": "meshlets",
    "targetSlug": "indirect-draw",
    "relationType": "used_with",
    "description": "Sem mesh shader, um compute grava os clusters visíveis em argumentos de draw indireto."
  },
  {
    "sourceSlug": "mesh-simplification",
    "targetSlug": "normal-mapping",
    "relationType": "complementary",
    "description": "O detalhe removido da malha pode ser assado em um normal map para o nível simplificado."
  },
  {
    "sourceSlug": "mesh-simplification",
    "targetSlug": "dithered-lod-transition",
    "relationType": "used_with",
    "description": "A transição com dithering disfarça a troca entre os níveis simplificados."
  },
  {
    "sourceSlug": "indirect-draw",
    "targetSlug": "gpu-driven-rendering",
    "relationType": "prerequisite",
    "description": "O desenho indireto lê os argumentos de um buffer que o compute shader pode escrever."
  },
  {
    "sourceSlug": "gpu-driven-rendering",
    "targetSlug": "hi-z-occlusion",
    "relationType": "used_with",
    "description": "O passe de culling consulta a pirâmide de profundidade para descartar objetos escondidos."
  },
  {
    "sourceSlug": "gpu-driven-rendering",
    "targetSlug": "frustum-culling",
    "relationType": "used_with",
    "description": "O teste de frustum é o primeiro filtro do compute shader."
  },
  {
    "sourceSlug": "frustum-culling",
    "targetSlug": "indirect-draw",
    "relationType": "used_with",
    "description": "O culling em compute escreve a contagem de visíveis nos argumentos do draw."
  },
  {
    "sourceSlug": "gpu-instancing",
    "targetSlug": "indirect-draw",
    "relationType": "prerequisite",
    "description": "O registro indireto preenche o instanceCount de um draw instanciado."
  },
  {
    "sourceSlug": "occlusion-culling",
    "targetSlug": "indirect-draw",
    "relationType": "used_with",
    "description": "O teste de oclusão na GPU zera ou omite os draws escondidos no buffer de argumentos."
  },
  {
    "sourceSlug": "gpu-instancing",
    "targetSlug": "hierarchical-instanced-meshes",
    "relationType": "prerequisite",
    "description": "O instancing fornece o desenho de muitas cópias; a hierarquia decide quais intervalos enviar."
  },
  {
    "sourceSlug": "frustum-culling",
    "targetSlug": "hierarchical-instanced-meshes",
    "relationType": "prerequisite",
    "description": "O teste de volume contra o frustum é aplicado a cada nó da árvore."
  },
  {
    "sourceSlug": "hierarchical-instanced-meshes",
    "targetSlug": "distance-culling",
    "relationType": "used_with",
    "description": "A mesma travessia descarta clusters além da distância máxima."
  },
  {
    "sourceSlug": "hierarchical-instanced-meshes",
    "targetSlug": "indirect-draw",
    "relationType": "used_with",
    "description": "Os intervalos visíveis podem virar argumentos de desenhos indiretos."
  },
  {
    "sourceSlug": "billboard-impostor",
    "targetSlug": "octahedral-impostors",
    "relationType": "prerequisite",
    "description": "O quad voltado para a câmera com imagem pré-renderizada é a base; a versão octaédrica organiza e mistura muitas vistas."
  },
  {
    "sourceSlug": "octahedral-impostors",
    "targetSlug": "texture-atlas",
    "relationType": "used_with",
    "description": "Todas as vistas ficam em um atlas, e a margem entre quadros controla o vazamento nos mips."
  },
  {
    "sourceSlug": "octahedral-impostors",
    "targetSlug": "hierarchical-instanced-meshes",
    "relationType": "complementary",
    "description": "A malha instanciada cuida do perto e do médio; o impostor instanciado assume a distância."
  },
  {
    "sourceSlug": "octahedral-impostors",
    "targetSlug": "dithered-lod-transition",
    "relationType": "used_with",
    "description": "O dithering esconde a troca entre a malha e o impostor."
  },
  {
    "sourceSlug": "billboards",
    "targetSlug": "billboard-impostor",
    "relationType": "prerequisite",
    "description": "O impostor é um billboard cuja textura vem de uma captura do modelo 3D."
  },
  {
    "sourceSlug": "billboards",
    "targetSlug": "particle-system",
    "relationType": "used_with",
    "description": "Cada partícula costuma ser desenhada como um quad voltado para a câmera."
  },
  {
    "sourceSlug": "billboards",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "Instancing desenha milhares de billboards em uma chamada, orientando cada um no vertex shader."
  },
  {
    "sourceSlug": "billboards",
    "targetSlug": "alpha-to-coverage",
    "relationType": "complementary",
    "description": "Suaviza bordas recortadas de folhagem em billboards sem ordenar os quads, quando há MSAA."
  },
  {
    "sourceSlug": "silhouette-detail",
    "targetSlug": "mesh-simplification",
    "relationType": "used_with",
    "description": "A simplificação reduz a malha, e a proteção do contorno define quais arestas colapsam por último."
  },
  {
    "sourceSlug": "silhouette-detail",
    "targetSlug": "normal-mapping",
    "relationType": "complementary",
    "description": "A geometria cuida do contorno e o normal map devolve o relevo interno no sombreamento."
  },
  {
    "sourceSlug": "silhouette-detail",
    "targetSlug": "displacement-mapping",
    "relationType": "alternative",
    "description": "O displacement recupera o contorno movendo vértices, ao custo de uma malha subdividida."
  },
  {
    "sourceSlug": "silhouette-detail",
    "targetSlug": "virtual-geometry",
    "relationType": "related",
    "description": "A geometria virtualizada escolhe clusters por erro em tela e reduz o ajuste manual do contorno."
  },
  {
    "sourceSlug": "bevel-chamfer",
    "targetSlug": "weighted-normals",
    "relationType": "used_with",
    "description": "Depois do bevel, ponderar as normais pela área mantém as faces grandes planas e concentra a curvatura na faixa."
  },
  {
    "sourceSlug": "bevel-chamfer",
    "targetSlug": "smoothing-groups",
    "relationType": "related",
    "description": "Os grupos de suavização definem se a faixa do bevel sombreia contínua com as faces vizinhas."
  },
  {
    "sourceSlug": "bevel-chamfer",
    "targetSlug": "normal-mapping",
    "relationType": "alternative",
    "description": "Assar o bevel de um high poly em normal map dá o brilho na borda sem triângulos extras, mas a silhueta continua viva."
  },
  {
    "sourceSlug": "bevel-chamfer",
    "targetSlug": "specular-anti-aliasing",
    "relationType": "complementary",
    "description": "Faixas com menos de um pixel fazem o brilho cintilar, e o anti-aliasing especular reduz esse efeito."
  },
  {
    "sourceSlug": "bevel-chamfer",
    "targetSlug": "silhouette-detail",
    "relationType": "related",
    "description": "O bevel geométrico é uma das formas de gastar triângulos onde o contorno é visível."
  },
  {
    "sourceSlug": "smoothing-groups",
    "targetSlug": "weighted-normals",
    "relationType": "complementary",
    "description": "Os grupos de suavização decidem quais faces entram na média de cada vértice; os pesos decidem quanto cada uma conta."
  },
  {
    "sourceSlug": "weighted-normals",
    "targetSlug": "normal-mapping",
    "relationType": "used_with",
    "description": "As normais de vértice definem a base sobre a qual o normal map é assado, então precisam ser as mesmas no bake e no runtime."
  },
  {
    "sourceSlug": "weighted-normals",
    "targetSlug": "mesh-simplification",
    "relationType": "related",
    "description": "A simplificação muda áreas e adjacências, então cada LOD precisa ter as normais ponderadas recalculadas ou transferidas."
  },
  {
    "sourceSlug": "smoothing-groups",
    "targetSlug": "normal-mapping",
    "relationType": "used_with",
    "description": "O bake do normal map depende das normais de vértice, então as arestas duras precisam ser iguais no bake e no motor."
  },
  {
    "sourceSlug": "smoothing-groups",
    "targetSlug": "mesh-simplification",
    "relationType": "related",
    "description": "As costuras criadas pelos vértices duplicados precisam ser preservadas na simplificação, ou as quinas mudam."
  },
  {
    "sourceSlug": "modular-assets",
    "targetSlug": "kitbashing",
    "relationType": "related",
    "description": "Assets modulares seguem grade e encaixes fixos; o kitbashing também combina peças livres, com sobreposição."
  },
  {
    "sourceSlug": "kitbashing",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "As peças repetidas de uma montagem viram instâncias e saem em uma draw call por malha e material."
  },
  {
    "sourceSlug": "kitbashing",
    "targetSlug": "trim-sheets",
    "relationType": "used_with",
    "description": "Peças do kit mapeadas na mesma trim sheet compartilham material e densidade de texel."
  },
  {
    "sourceSlug": "kitbashing",
    "targetSlug": "mesh-decals",
    "relationType": "complementary",
    "description": "Mesh decals cobrem junções e somam parafusos e frisos sem cortar a geometria das peças."
  },
  {
    "sourceSlug": "kitbashing",
    "targetSlug": "hlod",
    "relationType": "used_with",
    "description": "HLOD agrupa as muitas peças pequenas de uma montagem em uma representação simplificada para a distância."
  },
  {
    "sourceSlug": "modular-assets",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "As cópias de uma mesma peça do kit podem ser desenhadas numa única chamada com instancing."
  },
  {
    "sourceSlug": "modular-assets",
    "targetSlug": "hlod",
    "relationType": "used_with",
    "description": "Ao longe, grupos de peças modulares são substituídos por uma malha simplificada para reduzir draw calls."
  },
  {
    "sourceSlug": "modular-assets",
    "targetSlug": "occlusion-culling",
    "relationType": "complementary",
    "description": "Paredes divididas em peças permitem descartar as que ficam escondidas em interiores."
  },
  {
    "sourceSlug": "frustum-culling",
    "targetSlug": "occlusion-culling",
    "relationType": "prerequisite",
    "description": "O frustum culling remove primeiro o que está fora da câmera; o teste de oclusão roda só no que sobra."
  },
  {
    "sourceSlug": "occlusion-culling",
    "targetSlug": "hi-z-occlusion",
    "relationType": "prerequisite",
    "description": "Hi-Z é uma forma de fazer culling de oclusão na GPU usando o depth buffer."
  },
  {
    "sourceSlug": "occlusion-culling",
    "targetSlug": "bounding-volume-hierarchy",
    "relationType": "used_with",
    "description": "Testar um nó da hierarquia permite descartar de uma vez todos os objetos dentro dele."
  },
  {
    "sourceSlug": "occlusion-culling",
    "targetSlug": "gpu-driven-rendering",
    "relationType": "used_with",
    "description": "Em pipelines guiados pela GPU, um compute shader testa a oclusão e monta só os draws visíveis."
  },
  {
    "sourceSlug": "occlusion-culling",
    "targetSlug": "distance-culling",
    "relationType": "complementary",
    "description": "O corte por distância elimina objetos pequenos e longe; a oclusão elimina os escondidos, mesmo perto."
  },
  {
    "sourceSlug": "depth-texture",
    "targetSlug": "hi-z-occlusion",
    "relationType": "prerequisite",
    "description": "O nível base da pirâmide vem do depth buffer lido como textura."
  },
  {
    "sourceSlug": "distance-culling",
    "targetSlug": "frustum-culling",
    "relationType": "complementary",
    "description": "O frustum remove o que está fora do campo de visão; a distância remove o que está dentro dele mas longe ou minúsculo."
  },
  {
    "sourceSlug": "distance-culling",
    "targetSlug": "level-of-detail",
    "relationType": "used_with",
    "description": "O LOD troca por malhas mais simples conforme a distância e o culling é o último degrau, sem malha."
  },
  {
    "sourceSlug": "distance-culling",
    "targetSlug": "hlod",
    "relationType": "alternative",
    "description": "Em vez de sumir com um grupo distante, o HLOD o substitui por um proxy combinado que preserva a silhueta."
  },
  {
    "sourceSlug": "distance-culling",
    "targetSlug": "gpu-driven-rendering",
    "relationType": "used_with",
    "description": "Um compute shader aplica o teste a cada instância e grava os índices das visíveis em um buffer e a contagem nos argumentos do indirect draw."
  },
  {
    "sourceSlug": "world-streaming",
    "targetSlug": "texture-streaming",
    "relationType": "complementary",
    "description": "World streaming decide quais objetos existem; texture streaming decide quais mips deles ficam na memória."
  },
  {
    "sourceSlug": "web-worker",
    "targetSlug": "world-streaming",
    "relationType": "used_with",
    "description": "Na web, o worker baixa e decodifica as células sem travar a thread principal."
  },
  {
    "sourceSlug": "world-streaming",
    "targetSlug": "object-pooling",
    "relationType": "used_with",
    "description": "O pool reaproveita objetos das células descarregadas e reduz alocações ao carregar novas."
  },
  {
    "sourceSlug": "world-streaming",
    "targetSlug": "distance-culling",
    "relationType": "related",
    "description": "Os dois usam distância: o culling só deixa de desenhar, o streaming também libera a memória."
  },
  {
    "sourceSlug": "mipmapping",
    "targetSlug": "virtual-texturing",
    "relationType": "prerequisite",
    "description": "As páginas são cortadas de cada nível de mip, e o mip desejado decide o que carregar."
  },
  {
    "sourceSlug": "virtual-texturing",
    "targetSlug": "texture-streaming",
    "relationType": "alternative",
    "description": "O streaming clássico carrega mips inteiros por textura. A versão virtual carrega páginas amostradas."
  },
  {
    "sourceSlug": "virtual-texturing",
    "targetSlug": "runtime-virtual-texturing",
    "relationType": "prerequisite",
    "description": "Páginas, tabela de páginas e feedback vêm da texturização virtual; a RVT troca a leitura do disco pela composição na GPU."
  },
  {
    "sourceSlug": "virtual-texturing",
    "targetSlug": "virtual-geometry",
    "relationType": "complementary",
    "description": "Uma pagina texels e a outra pagina geometria. Juntas permitem cenários muito detalhados com memória limitada."
  },
  {
    "sourceSlug": "virtual-texturing",
    "targetSlug": "texture-atlas",
    "relationType": "related",
    "description": "O cache físico funciona como um atlas de páginas que muda em execução."
  },
  {
    "sourceSlug": "runtime-virtual-texturing",
    "targetSlug": "deferred-decals",
    "relationType": "alternative",
    "description": "Decalques fixos podem ser assados nas páginas; os dinâmicos ou em paredes seguem como decalques adiados."
  },
  {
    "sourceSlug": "mipmapping",
    "targetSlug": "runtime-virtual-texturing",
    "relationType": "prerequisite",
    "description": "Cada mip da textura virtual tem suas páginas, e a distância decide qual nível é composto."
  },
  {
    "sourceSlug": "runtime-virtual-texturing",
    "targetSlug": "texture-streaming",
    "relationType": "complementary",
    "description": "Os mips mais grosseiros podem ser pré-construídos e carregados por streaming, poupando a composição de áreas distantes."
  },
  {
    "sourceSlug": "mipmapping",
    "targetSlug": "texture-streaming",
    "relationType": "prerequisite",
    "description": "O streaming carrega e descarta níveis da cadeia de mips, então é preciso entender como ela é gerada e amostrada."
  },
  {
    "sourceSlug": "mipmapping",
    "targetSlug": "texture-atlas",
    "relationType": "used_with",
    "description": "Um atlas com mipmaps precisa de margem entre ladrilhos para os níveis menores não vazarem."
  },
  {
    "sourceSlug": "mipmapping",
    "targetSlug": "anti-aliasing",
    "relationType": "related",
    "description": "O mipmap trata o aliasing de textura, que o anti-aliasing de bordas como o MSAA não resolve."
  },
  {
    "sourceSlug": "mipmapping",
    "targetSlug": "specular-anti-aliasing",
    "relationType": "complementary",
    "description": "A média dos mapas de normal perde variação; o anti-aliasing especular a devolve como rugosidade."
  },
  {
    "sourceSlug": "texture-streaming",
    "targetSlug": "texture-atlas",
    "relationType": "related",
    "description": "Um atlas é residente como uma textura só: um objeto próximo obriga a carregar o mip alto da folha inteira."
  }
];
