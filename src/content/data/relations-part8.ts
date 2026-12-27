import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_8: SeedRelation[] = [
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "animation-blending",
    "relationType": "prerequisite",
    "description": "A mistura de clipes combina poses das juntas antes do skinning."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "vertex-shader",
    "relationType": "used_with",
    "description": "O vertex shader aplica as matrizes de junta ponderadas a cada vértice."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "inverse-kinematics",
    "relationType": "used_with",
    "description": "A IK ajusta as rotações das juntas para alcançar um alvo e o skinning deforma a malha."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "blend-shapes",
    "relationType": "complementary",
    "description": "Blend shapes corrigem formas que os ossos não produzem, como rugas e volume na dobra."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "ragdoll",
    "relationType": "related",
    "description": "No ragdoll, corpos rígidos simulados passam a dirigir as juntas do mesmo esqueleto."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "control-rig",
    "relationType": "prerequisite",
    "description": "O rig escreve as transformações dos ossos que a animação esquelética usa para deformar a malha."
  },
  {
    "sourceSlug": "control-rig",
    "targetSlug": "inverse-kinematics",
    "relationType": "used_with",
    "description": "Controles de mão e pé servem de alvo para o IK, que calcula as rotações da cadeia."
  },
  {
    "sourceSlug": "control-rig",
    "targetSlug": "full-body-ik",
    "relationType": "used_with",
    "description": "Um solver de corpo inteiro roda dentro do rig e distribui o movimento dos controles pelo esqueleto."
  },
  {
    "sourceSlug": "control-rig",
    "targetSlug": "procedural-animation",
    "relationType": "complementary",
    "description": "O grafo do rig pode gerar ou corrigir poses por código sobre clipes prontos."
  },
  {
    "sourceSlug": "inverse-kinematics",
    "targetSlug": "full-body-ik",
    "relationType": "prerequisite",
    "description": "O solver de uma cadeia é a base; o corpo inteiro acopla várias cadeias e a raiz."
  },
  {
    "sourceSlug": "full-body-ik",
    "targetSlug": "foot-ik",
    "relationType": "related",
    "description": "Foot IK corrige pernas e quadril no terreno; no FBIK os pés são mais dois efetores."
  },
  {
    "sourceSlug": "full-body-ik",
    "targetSlug": "animation-retargeting",
    "relationType": "used_with",
    "description": "Depois de transferir o movimento, o FBIK recoloca mãos e pés nos contatos."
  },
  {
    "sourceSlug": "full-body-ik",
    "targetSlug": "physical-animation",
    "relationType": "alternative",
    "description": "Quando o corpo precisa reagir a forças, motores físicos nas juntas substituem a solução puramente cinemática."
  },
  {
    "sourceSlug": "inverse-kinematics",
    "targetSlug": "foot-ik",
    "relationType": "prerequisite",
    "description": "O Foot IK é uma aplicação de cinemática inversa: o alvo do tornozelo define os ângulos da perna."
  },
  {
    "sourceSlug": "foot-ik",
    "targetSlug": "raycasting",
    "relationType": "used_with",
    "description": "Um raio sob cada pé fornece a altura e a normal do chão que viram o alvo."
  },
  {
    "sourceSlug": "foot-ik",
    "targetSlug": "motion-matching",
    "relationType": "complementary",
    "description": "O Motion Matching escolhe a pose de locomoção e o Foot IK a adapta ao relevo."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "motion-matching",
    "relationType": "prerequisite",
    "description": "O banco guarda poses de um esqueleto, e as features saem das posições das juntas."
  },
  {
    "sourceSlug": "motion-matching",
    "targetSlug": "animation-state-machine",
    "relationType": "alternative",
    "description": "A busca por custo substitui muitas transições de locomoção que a máquina de estados define à mão."
  },
  {
    "sourceSlug": "motion-matching",
    "targetSlug": "root-motion",
    "relationType": "used_with",
    "description": "A trajetória da raiz gravada nos clipes gera as features futuras e pode mover o personagem."
  },
  {
    "sourceSlug": "animation-blending",
    "targetSlug": "blend-spaces",
    "relationType": "prerequisite",
    "description": "O blend space decide os pesos; a mistura de poses em si é a de animation blending."
  },
  {
    "sourceSlug": "animation-state-machine",
    "targetSlug": "animation-blending",
    "relationType": "used_with",
    "description": "A máquina de estados decide quando trocar de clipe e o crossfade suaviza a transição."
  },
  {
    "sourceSlug": "animation-blending",
    "targetSlug": "additive-animation",
    "relationType": "complementary",
    "description": "A animação aditiva soma uma diferença de pose sobre o resultado da mistura, como uma respiração sobre a caminhada."
  },
  {
    "sourceSlug": "animation-blending",
    "targetSlug": "motion-matching",
    "relationType": "alternative",
    "description": "Motion matching busca o próximo trecho em um banco de movimentos em vez de depender de transições e pesos montados à mão."
  },
  {
    "sourceSlug": "blend-spaces",
    "targetSlug": "animation-state-machine",
    "relationType": "used_with",
    "description": "Um estado de locomoção costuma conter um blend space, e a máquina cuida das trocas para pulo ou ataque."
  },
  {
    "sourceSlug": "blend-spaces",
    "targetSlug": "motion-matching",
    "relationType": "alternative",
    "description": "Motion matching busca poses em uma base de capturas em vez de interpolar amostras posicionadas à mão."
  },
  {
    "sourceSlug": "delaunay-triangulation",
    "targetSlug": "blend-spaces",
    "relationType": "used_with",
    "description": "Triangular as amostras 2D por Delaunay reduz triângulos finos e define quais 3 clipes misturar."
  },
  {
    "sourceSlug": "blend-spaces",
    "targetSlug": "foot-ik",
    "relationType": "complementary",
    "description": "Foot IK ajusta os pés ao terreno depois que o blend space gera a pose."
  },
  {
    "sourceSlug": "finite-state-machine",
    "targetSlug": "animation-state-machine",
    "relationType": "prerequisite",
    "description": "Estados, transições e condições vêm da FSM; a versão de animação acrescenta duração e mistura de poses."
  },
  {
    "sourceSlug": "animation-state-machine",
    "targetSlug": "root-motion",
    "relationType": "used_with",
    "description": "O deslocamento da raiz de cada estado é misturado durante a transição para mover o personagem."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "root-motion",
    "relationType": "prerequisite",
    "description": "O root motion lê a trilha do osso raiz da hierarquia do esqueleto."
  },
  {
    "sourceSlug": "root-motion",
    "targetSlug": "motion-warping",
    "relationType": "prerequisite",
    "description": "O warping altera o deslocamento do root que o clipe fornece."
  },
  {
    "sourceSlug": "root-motion",
    "targetSlug": "animation-blending",
    "relationType": "used_with",
    "description": "Ao misturar clipes, os deltas da raiz são combinados pelos mesmos pesos."
  },
  {
    "sourceSlug": "root-motion",
    "targetSlug": "foot-ik",
    "relationType": "complementary",
    "description": "O root motion sincroniza o avanço e o foot IK corrige a altura e o apoio dos pés no terreno."
  },
  {
    "sourceSlug": "motion-warping",
    "targetSlug": "foot-ik",
    "relationType": "used_with",
    "description": "Foot IK prende os pés ao chão e reduz o deslizamento criado pela correção."
  },
  {
    "sourceSlug": "motion-warping",
    "targetSlug": "full-body-ik",
    "relationType": "complementary",
    "description": "O warping leva o corpo até a região do alvo e o IK ajusta o contato de mãos e pés."
  },
  {
    "sourceSlug": "motion-warping",
    "targetSlug": "motion-matching",
    "relationType": "used_with",
    "description": "O motion matching escolhe um clipe próximo da situação e o warping corrige a diferença que sobra."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "animation-retargeting",
    "relationType": "prerequisite",
    "description": "Retargeting opera sobre hierarquia de ossos, pose de repouso e rotações locais."
  },
  {
    "sourceSlug": "animation-retargeting",
    "targetSlug": "foot-ik",
    "relationType": "used_with",
    "description": "Foot IK prende os pés no chão depois que a mudança de proporção os desloca."
  },
  {
    "sourceSlug": "animation-retargeting",
    "targetSlug": "root-motion",
    "relationType": "related",
    "description": "O deslocamento da raiz precisa ser escalado para o tamanho do destino."
  },
  {
    "sourceSlug": "animation-retargeting",
    "targetSlug": "motion-warping",
    "relationType": "related",
    "description": "Ambos adaptam um clipe pronto: retargeting ao corpo, warping ao alvo no mundo."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "procedural-animation",
    "relationType": "prerequisite",
    "description": "A camada procedural gira os ossos da hierarquia que a animação esquelética define."
  },
  {
    "sourceSlug": "procedural-animation",
    "targetSlug": "inverse-kinematics",
    "relationType": "used_with",
    "description": "A regra escolhe o alvo do pé ou da mão e o IK resolve as rotações da cadeia."
  },
  {
    "sourceSlug": "procedural-animation",
    "targetSlug": "perlin-noise",
    "relationType": "used_with",
    "description": "O ruído varia amplitude e fase ao longo do tempo para quebrar a repetição dos ciclos."
  },
  {
    "sourceSlug": "procedural-animation",
    "targetSlug": "additive-animation",
    "relationType": "complementary",
    "description": "Os deslocamentos calculados entram como camada aditiva sobre um clipe, como faz um aditivo autorado."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "additive-animation",
    "relationType": "prerequisite",
    "description": "O delta é calculado e aplicado sobre as transformações de cada osso do esqueleto."
  },
  {
    "sourceSlug": "additive-animation",
    "targetSlug": "blend-spaces",
    "relationType": "used_with",
    "description": "Um aim offset é um blend space de poses aditivas indexado por yaw e pitch."
  },
  {
    "sourceSlug": "additive-animation",
    "targetSlug": "animation-state-machine",
    "relationType": "used_with",
    "description": "A máquina de estados escolhe a base e os eventos ajustam o peso das camadas aditivas."
  },
  {
    "sourceSlug": "additive-animation",
    "targetSlug": "full-body-ik",
    "relationType": "complementary",
    "description": "A camada aditiva dá o gesto e o IK corrige depois mãos e pés que precisam de posição exata."
  },
  {
    "sourceSlug": "rigid-body-dynamics",
    "targetSlug": "ragdoll",
    "relationType": "prerequisite",
    "description": "O ragdoll é um sistema de corpos rígidos com juntas; massa, impulso e solver vêm daí."
  },
  {
    "sourceSlug": "ragdoll",
    "targetSlug": "physical-animation",
    "relationType": "related",
    "description": "Physical animation usa os mesmos corpos e juntas, com motores que puxam para a pose animada."
  },
  {
    "sourceSlug": "verlet-integration",
    "targetSlug": "ragdoll",
    "relationType": "used_with",
    "description": "Ragdolls de partículas integram com Verlet e mantêm os ossos com restrições de distância."
  },
  {
    "sourceSlug": "continuous-collision-detection",
    "targetSlug": "ragdoll",
    "relationType": "complementary",
    "description": "Evita que mãos e pés rápidos atravessem paredes finas durante a queda."
  },
  {
    "sourceSlug": "rigid-body-dynamics",
    "targetSlug": "physical-animation",
    "relationType": "prerequisite",
    "description": "Os motores aplicam torques em corpos rígidos com massa, inércia e juntas."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "physical-animation",
    "relationType": "prerequisite",
    "description": "A pose do esqueleto a cada frame é o alvo dos motores."
  },
  {
    "sourceSlug": "spring-damper-system",
    "targetSlug": "physical-animation",
    "relationType": "prerequisite",
    "description": "O controlador PD age como uma mola com amortecedor angular em cada junta."
  },
  {
    "sourceSlug": "physical-animation",
    "targetSlug": "animation-blending",
    "relationType": "used_with",
    "description": "O peso entre pose animada e pose simulada é misturado para entrar e sair da reação sem salto."
  },
  {
    "sourceSlug": "blend-shapes",
    "targetSlug": "facial-animation",
    "relationType": "prerequisite",
    "description": "Os pesos de blendshapes são o principal meio de deformar o rosto."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "facial-animation",
    "relationType": "used_with",
    "description": "Ossos movem mandíbula, olhos e pescoço enquanto os alvos fazem as expressões."
  },
  {
    "sourceSlug": "facial-animation",
    "targetSlug": "animation-retargeting",
    "relationType": "related",
    "description": "Curvas de pesos ou AUs passam de um rosto a outro quando os controles se correspondem."
  },
  {
    "sourceSlug": "facial-animation",
    "targetSlug": "eye-shading",
    "relationType": "complementary",
    "description": "A direção do olhar e as piscadas só convencem com um olho bem sombreado."
  },
  {
    "sourceSlug": "facial-animation",
    "targetSlug": "additive-animation",
    "relationType": "used_with",
    "description": "Piscadas e emoções podem entrar como camadas aditivas sobre a fala."
  },
  {
    "sourceSlug": "blend-shapes",
    "targetSlug": "animation-blending",
    "relationType": "related",
    "description": "Os dois somam com pesos: blend shapes combinam deslocamentos de vértices, animation blending combina poses de clipes."
  },
  {
    "sourceSlug": "blend-shapes",
    "targetSlug": "skin-shading",
    "relationType": "used_with",
    "description": "Em um rosto, os blend shapes dão a forma de cada expressão e o shader de pele ilumina a superfície já deformada, o que exige normais atualizadas."
  },
  {
    "sourceSlug": "refraction",
    "targetSlug": "eye-shading",
    "relationType": "prerequisite",
    "description": "A curvatura do raio na córnea usa a lei de Snell para achar o ponto visível da íris."
  },
  {
    "sourceSlug": "parallax-mapping",
    "targetSlug": "eye-shading",
    "relationType": "prerequisite",
    "description": "Deslocar a UV da íris conforme a vista é a mesma ideia de paralaxe, agora com o raio refratado."
  },
  {
    "sourceSlug": "eye-shading",
    "targetSlug": "subsurface-scattering",
    "relationType": "used_with",
    "description": "A esclera e a íris usam espalhamento subsuperficial para suavizar a luz."
  },
  {
    "sourceSlug": "eye-shading",
    "targetSlug": "skin-shading",
    "relationType": "complementary",
    "description": "Pele e olhos dividem o rosto e precisam responder à mesma luz para parecerem coerentes."
  },
  {
    "sourceSlug": "subsurface-scattering",
    "targetSlug": "skin-shading",
    "relationType": "prerequisite",
    "description": "O material de pele usa espalhamento subsuperficial para calcular a parcela difusa."
  },
  {
    "sourceSlug": "ggx-microfacet-brdf",
    "targetSlug": "skin-shading",
    "relationType": "prerequisite",
    "description": "Cada lobo especular da pele pode ser uma BRDF GGX com rugosidade própria."
  },
  {
    "sourceSlug": "skin-shading",
    "targetSlug": "screen-space-subsurface-scattering",
    "relationType": "used_with",
    "description": "A versão em espaço de tela borra o difuso da pele depois da iluminação."
  },
  {
    "sourceSlug": "skin-shading",
    "targetSlug": "detail-normal-maps",
    "relationType": "used_with",
    "description": "Um normal map de detalhe repetido acrescenta poros sobre a normal base do rosto."
  },
  {
    "sourceSlug": "verlet-integration",
    "targetSlug": "cloth-simulation",
    "relationType": "prerequisite",
    "description": "Muitos solvers de pano guardam posição atual e anterior e avançam as partículas com Verlet."
  },
  {
    "sourceSlug": "spring-damper-system",
    "targetSlug": "cloth-simulation",
    "relationType": "prerequisite",
    "description": "O modelo massa-mola de tecido é uma rede de molas amortecidas entre vértices."
  },
  {
    "sourceSlug": "cloth-simulation",
    "targetSlug": "continuous-collision-detection",
    "relationType": "used_with",
    "description": "A detecção contínua evita que o pano atravesse colisores em movimentos rápidos."
  },
  {
    "sourceSlug": "cloth-simulation",
    "targetSlug": "skeletal-animation",
    "relationType": "used_with",
    "description": "O esqueleto move o corpo e os pontos presos da roupa; a simulação move o resto do tecido."
  },
  {
    "sourceSlug": "cloth-simulation",
    "targetSlug": "secondary-motion",
    "relationType": "related",
    "description": "Pano solto é uma fonte de movimento secundário; para pontas pequenas, cadeias de molas custam menos."
  },
  {
    "sourceSlug": "hair-groom",
    "targetSlug": "strand-hair",
    "relationType": "prerequisite",
    "description": "O groom fornece as raízes, curvas e guias que a simulação movimenta."
  },
  {
    "sourceSlug": "poisson-disk-sampling",
    "targetSlug": "hair-groom",
    "relationType": "used_with",
    "description": "Distribui as raízes sobre a superfície sem aglomerados nem buracos."
  },
  {
    "sourceSlug": "hair-groom",
    "targetSlug": "alpha-to-coverage",
    "relationType": "used_with",
    "description": "Cards recortados por alpha usam alpha-to-coverage com MSAA para suavizar as bordas sem ordenar triângulos."
  },
  {
    "sourceSlug": "hair-groom",
    "targetSlug": "dithered-lod-transition",
    "relationType": "complementary",
    "description": "A troca entre strands, cards e mesh por LOD pode ser disfarçada com dithering."
  },
  {
    "sourceSlug": "strand-hair",
    "targetSlug": "verlet-integration",
    "relationType": "used_with",
    "description": "A integração de Verlet prevê a posição dos pontos antes de aplicar o comprimento fixo."
  },
  {
    "sourceSlug": "strand-hair",
    "targetSlug": "anisotropy",
    "relationType": "related",
    "description": "O brilho do cabelo é anisotrópico: ele se estica conforme a tangente dos fios."
  },
  {
    "sourceSlug": "strand-hair",
    "targetSlug": "secondary-motion",
    "relationType": "related",
    "description": "O balanço do cabelo é um movimento secundário que responde à animação do corpo."
  },
  {
    "sourceSlug": "strand-hair",
    "targetSlug": "cloth-simulation",
    "relationType": "related",
    "description": "As duas usam partículas com restrições de distância e colisão contra o corpo."
  },
  {
    "sourceSlug": "skeletal-animation",
    "targetSlug": "secondary-motion",
    "relationType": "prerequisite",
    "description": "O movimento secundário parte da pose do esqueleto e gira ossos extras sobre ela."
  },
  {
    "sourceSlug": "secondary-motion",
    "targetSlug": "verlet-integration",
    "relationType": "used_with",
    "description": "A velocidade implícita entre a posição atual e a anterior move as pontas das cadeias."
  },
  {
    "sourceSlug": "secondary-motion",
    "targetSlug": "spring-damper-system",
    "relationType": "used_with",
    "description": "Stiffness e drag fazem a parte voltar à pose animada e parar de oscilar."
  },
  {
    "sourceSlug": "secondary-motion",
    "targetSlug": "ragdoll",
    "relationType": "related",
    "description": "Os dois usam física no esqueleto, mas o ragdoll assume o corpo e este só afeta partes soltas."
  }
];
