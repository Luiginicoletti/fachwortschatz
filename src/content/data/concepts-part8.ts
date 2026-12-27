import type { SeedConcept } from "./types";

export const CONCEPTS_PART_8: SeedConcept[] = [
  {
    "slug": "skeletal-animation",
    "name": "Skeletal Animation",
    "ptName": "Animação esquelética",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Deforma uma malha a partir de uma hierarquia de juntas: cada vértice segue alguns ossos, na proporção definida pelos seus pesos de skinning.",
    "technicalExplanation": "A animação move poucas juntas em vez de milhares de vértices. Cada junta tem uma transformação local e a global é a global do pai vezes a local. Na pose de bind guarda-se a inversa da global de cada junta (inverse bind matrix, B_j⁻¹). A matriz de skinning é M_j = G_j * B_j⁻¹, em que G_j é a global atual. No linear blend skinning (LBS), v' = soma(w_j * M_j * v), com pesos que somam 1. Na pose de bind, M_j é a identidade e a malha não se altera. É comum limitar a 4 influências por vértice. O custo é linear em vértices vezes influências e roda bem no vertex shader. Como a média de matrizes de rotação não é uma rotação, dobras e torções fortes perdem volume.",
    "howItWorks": "1. Amostrar os keyframes no tempo atual e obter a transformação local de cada junta. 2. Percorrer a hierarquia do pai para o filho: G = G_pai * L. 3. Calcular M_j = G_j * B_j⁻¹. 4. Para cada vértice, aplicar as matrizes dos seus ossos e somar com os pesos. Exemplo em 2D: cotovelo em (1, 0), vértice em (2, 0), osso do braço parado, antebraço girado 90°, pesos 0,5 e 0,5. O primeiro osso dá (2, 0), o segundo dá (1, 1), e o resultado é (1,5, 0,5). A distância ao cotovelo cai de 1 para 0,707.",
    "problemsSolved": [
      "Como faço um personagem 3D dobrar o braço sem animar cada vértice?",
      "Como animo uma malha densa sem guardar todas as posições a cada quadro?",
      "Por que o pulso do meu personagem afina como um papel torcido quando gira?"
    ],
    "whenToUse": [
      "Personagens, criaturas e mecanismos articulados que precisam de pele contínua nas juntas.",
      "Quando muitos clipes compartilham o mesmo rig e precisam ser misturados em tempo real.",
      "Quando a pose vem de IK, física ou código e a malha deve acompanhar."
    ],
    "whenNotToUse": [
      "Peças rígidas sem deformação: basta animar a transformação de cada objeto.",
      "Formas sem estrutura de ossos, como expressões finas do rosto, que pedem blend shapes.",
      "Fluidos ou tecido solto, em que o movimento vem de simulação."
    ],
    "advantages": [
      "Guarda transformações por junta em vez de posições por vértice.",
      "O cálculo por vértice é independente e paraleliza na GPU.",
      "A mesma pose pode vir de clipes, IK ou ragdoll."
    ],
    "limitations": [
      "LBS colapsa a seção da malha em torções próximas de 180° (candy wrapper) e perde volume em dobras. Ajustar pesos não resolve a torção.",
      "Com limite de 4 influências, descartar pesos sem renormalizar a soma para 1 desloca vértices.",
      "Ordem de juntas diferente entre os índices dos vértices e a lista de matrizes, ou inverse bind em outro espaço, deforma a malha inteira.",
      "Músculos, rugas e contato exigem ossos extras, blend shapes ou simulação."
    ],
    "applications": [
      "Personagens em jogos.",
      "Criaturas e personagens digitais em filmes e séries.",
      "Avatares em realidade virtual e aplicações web.",
      "Produtos com partes flexíveis, como cabos e mangueiras, em visualizadores 3D."
    ],
    "technologies": [
      "glTF",
      "GPU",
      "GLSL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "C++"
    ],
    "codeExample": "// Linear blend skinning em 2D: v' = soma de w * (M * v)\nconst rotateAround = (angle, pivot) => (p) => {\n  const c = Math.cos(angle), s = Math.sin(angle);\n  const x = p[0] - pivot[0], y = p[1] - pivot[1];\n  return [c * x - s * y + pivot[0], s * x + c * y + pivot[1]];\n};\n\nfunction skin(v, joints, indices, weights) {\n  const out = [0, 0];\n  for (let i = 0; i < indices.length; i++) {\n    const p = joints[indices[i]](v);\n    out[0] += weights[i] * p[0];\n    out[1] += weights[i] * p[1];\n  }\n  return out;\n}\n\n// joints[j] já é M_j = global atual * inversa da pose de bind\nconst elbow = [1, 0];\nconst joints = [(p) => p, rotateAround(Math.PI / 2, elbow)];\nconst v = skin([2, 0], joints, [0, 1], [0.5, 0.5]);\nconst radius = Math.hypot(v[0] - elbow[0], v[1] - elbow[1]);\n\nconsole.assert(Math.abs(v[0] - 1.5) < 1e-9 && Math.abs(v[1] - 0.5) < 1e-9);\nconsole.assert(Math.abs(radius - Math.SQRT1_2) < 1e-9);\nconsole.log(v, radius.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente linear blend skinning em um vertex shader. Entradas: posição, 4 índices de junta, 4 pesos e um array de matrizes M_j = global * inverseBind. Saída: posição deformada. Verifique que na pose de bind a malha fica idêntica à original.",
    "aiAdvancedPrompt": "Implemente o pipeline de skeletal animation para um asset glTF 2.0. Entradas: hierarquia de nós, skin.joints, inverseBindMatrices, JOINTS_0, WEIGHTS_0 e canais de animação. Saída: posições e normais deformadas em um tempo t. Interpole translação e escala linearmente e rotação com slerp, calcule as globais do pai para o filho, monte as matrizes na ordem de skin.joints e normalize as normais. Parâmetros: tempo t e loop. Critérios: pose de bind com erro máximo de 1e-5, pesos somando 1 e número de matrizes igual ao de juntas.",
    "aiKeywords": [
      "skeletal animation",
      "skinning",
      "linear blend skinning",
      "bone weights",
      "inverse bind matrix",
      "joint hierarchy",
      "matrix palette skinning",
      "vertex weights"
    ],
    "aiCaveats": [
      "Multiplicar na ordem B⁻¹ * G com vetores coluna é erro comum. A ordem é G * B⁻¹.",
      "Não aplique a transformação do nó da malha duas vezes: o glTF manda ignorá-la em malhas com skin.",
      "Normais precisam passar pela matriz combinada e ser renormalizadas; com escala não uniforme, use a inversa transposta.",
      "Quaternions q e -q representam a mesma rotação: ajuste o sinal antes de interpolar."
    ],
    "tags": [
      "animação",
      "malhas",
      "geometria",
      "gpu",
      "shaders",
      "web-3d"
    ],
    "references": [
      {
        "title": "Skinning: Real-time Shape Deformation (curso SIGGRAPH)",
        "url": "https://skinning.org/",
        "kind": "docs",
        "sourceName": "skinning.org",
        "verified": true
      },
      {
        "title": "Direct Skinning Methods and Deformation Primitives",
        "url": "https://www.skinning.org/direct-methods.pdf",
        "kind": "paper",
        "sourceName": "Ladislav Kavan, notas do curso",
        "verified": true
      },
      {
        "title": "glTF 2.0 Specification",
        "url": "https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      }
    ]
  },
  {
    "slug": "control-rig",
    "name": "Control Rig",
    "ptName": "Rig de controle",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Camada de controles e constraints sobre o esqueleto: o animador move manipuladores simples e um grafo calcula a transformação de cada osso.",
    "technicalExplanation": "O esqueleto de deformação move a malha, mas animá-lo osso por osso é lento. O control rig põe acima dele controles, ossos auxiliares e constraints, avaliados em ordem como um grafo de dependências. Cada controle tem um offset de repouso, para que o valor zero seja a pose neutra: mundo = pai × offset × local. O forward solve lê os controles e escreve os ossos. O backward solve faz o inverso, local = inversa(pai × offset) × osso, e permite passar uma animação já existente para os controles. Uma constraint aplica posição, rotação ou escala de um alvo com peso entre 0 e 1. A ordem de avaliação muda o resultado, e ciclos de dependência não têm solução única.",
    "howItWorks": "1. Crie controles nos pontos que o animador quer mover: quadril, pés, mãos, cabeça. 2. Guarde em cada um o offset de repouso. 3. A cada quadro, avalie na ordem: pais antes dos filhos, depois IK e constraints, por fim escreva os ossos. 4. Exemplo 2D: pai em (0, 1) girado 90°, offset de 2 em x e controle local de 1 em x. O osso fica em (0, 4). 5. Uma constraint de posição com alvo em y = 6 e peso 0,5 leva o osso para y = 5.",
    "problemsSolved": [
      "Como animar um personagem sem girar dezenas de ossos um por um?",
      "Como manter a mão presa num objeto enquanto o corpo se move?",
      "Como ajustar uma animação importada sem refazer os keyframes do zero?"
    ],
    "whenToUse": [
      "Animação manual por keyframe de personagens e criaturas",
      "Correções em cima de motion capture",
      "Ajustes procedurais em tempo de execução, como mirar ou apoiar um membro"
    ],
    "whenNotToUse": [
      "Objetos rígidos que um transform simples já anima",
      "Reprodução pura de clipes, em que os ossos prontos bastam",
      "Multidões distantes, em que o custo do grafo por personagem não aparece na tela"
    ],
    "advantages": [
      "O animador trabalha com poucos manipuladores com significado",
      "A lógica do rig é reutilizável entre animações",
      "O esqueleto de deformação continua limpo para exportar"
    ],
    "limitations": [
      "Offset ou espaço errado (mundo, local, do pai) faz o osso saltar ao ligar a constraint",
      "Alternar entre FK e IK sem igualar as poses causa estalos",
      "Backward solve perde informação quando o rig tem menos graus de liberdade que a animação",
      "O custo cresce com o número de personagens, controles e solvers avaliados por quadro"
    ],
    "applications": [
      "Animação de personagens em jogos",
      "Cinemáticas feitas dentro da engine",
      "Rigs de criaturas em filmes e séries",
      "Rigs mecânicos, como pistões e braços articulados"
    ],
    "technologies": [
      "Unreal Engine Control Rig",
      "Blender Bone Constraints"
    ],
    "libraries": [],
    "languages": [
      "C++",
      "Python",
      "JavaScript"
    ],
    "codeExample": "// Controle 2D: mundo = pai * offset * local (rotação em graus + posição)\nconst mul = (a, b) => {\n  const r = a.r * Math.PI / 180;\n  return {\n    r: a.r + b.r,\n    x: a.x + Math.cos(r) * b.x - Math.sin(r) * b.y,\n    y: a.y + Math.sin(r) * b.x + Math.cos(r) * b.y,\n  };\n};\nconst inv = (a) => {\n  const p = mul({ r: -a.r, x: 0, y: 0 }, { r: 0, x: -a.x, y: -a.y });\n  return { r: -a.r, x: p.x, y: p.y };\n};\nconst parent = { r: 90, x: 0, y: 1 };\nconst offset = { r: 0, x: 2, y: 0 }; // pose de repouso do controle\nconst local = { r: 0, x: 1, y: 0 };  // o que o animador move\n// Forward solve: o controle dirige o osso\nconst bone = mul(mul(parent, offset), local);\nconsole.assert(Math.abs(bone.x) < 1e-9 && Math.abs(bone.y - 4) < 1e-9);\n// Backward solve: recupera o valor do controle a partir do osso\nconst back = mul(inv(mul(parent, offset)), bone);\nconsole.assert(Math.abs(back.x - 1) < 1e-9 && Math.abs(back.y) < 1e-9);\n// Constraint com peso 0.5 entre a posição atual e um alvo\nconst y = bone.y + (6 - bone.y) * 0.5;\nconsole.assert(Math.abs(y - 5) < 1e-9);\nconsole.log(bone, back, y);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um control rig 2D em JavaScript para um braço de dois ossos. Entradas: controle da mão e controle do cotovelo. Saída: ângulos dos ossos por IK analítico. Critério: a ponta fica a menos de 0,001 do controle quando ele está ao alcance.",
    "aiAdvancedPrompt": "Implemente um avaliador de control rig. Entradas: hierarquia de ossos com pose de repouso, controles com offset e lista ordenada de constraints (posição, rotação) com peso de 0 a 1. Faça forward solve (controles para ossos) e backward solve (ossos para controles) usando mundo = pai × offset × local e quatérnions para rotação. Detecte ciclos de dependência e falhe com o caminho do ciclo. Critérios: com constraints em peso 0, controles em zero reproduzem a pose de repouso; com um controle por osso e constraints em peso 0, backward seguido de forward devolve a pose original com erro abaixo de 1e-5; peso 0 não altera o osso.",
    "aiKeywords": [
      "rig controls",
      "constraints",
      "rigging",
      "forward solve",
      "backward solve",
      "inverse kinematics",
      "skeletal rig"
    ],
    "aiCaveats": [
      "Confira a convenção de matrizes: pai × offset × local vale para vetores coluna; com vetores linha, como na Unreal, a ordem é local × offset × pai. Misturar as duas só parece certo sem rotação nem escala",
      "Interpolar ângulos de Euler por peso gera voltas erradas; use quatérnions no caminho curto",
      "Nomes de nós e APIs de control rig mudam entre versões da engine; verifique na documentação da versão usada"
    ],
    "tags": [
      "animação",
      "matemática",
      "geometria",
      "pipeline"
    ],
    "references": [
      {
        "title": "Control Rig in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/control-rig-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Common (Constraints) - Blender Manual",
        "url": "https://docs.blender.org/manual/en/dev/animation/constraints/interface/common.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      }
    ]
  },
  {
    "slug": "full-body-ik",
    "name": "Full-Body IK",
    "ptName": "Cinemática inversa de corpo inteiro",
    "acronym": "FBIK",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Resolve o esqueleto inteiro de uma vez para que mãos, pés e cabeça persigam seus alvos ao mesmo tempo, movendo também o quadril.",
    "technicalExplanation": "O esqueleto é uma árvore com raiz móvel, em geral o quadril, e vários efetores com alvos próprios. Cadeias que dividem ossos, como os dois braços e a coluna, ficam acopladas: resolver uma por vez faz a última desfazer as anteriores. O solver trata tudo junto, mantendo o comprimento dos ossos como invariante e usando pesos, rigidez e limites por junta para decidir quem cede. As abordagens comuns são Jacobiana (empilha os erros em um sistema Δx = J Δθ, resolvido por mínimos quadrados amortecidos), FABRIK em árvore e solvers baseados em posição, usados no Full Body IK do Unreal. Alvos incompatíveis não têm solução exata: o resultado é um meio-termo definido pelos pesos. O custo cresce com ossos, efetores e iterações.",
    "howItWorks": "1. Defina a raiz, os efetores, os alvos e a rigidez de cada osso. 2. Parta da pose animada do quadro. 3. Na versão FABRIK, percorra cada cadeia do efetor até a junta compartilhada, reposicionando os pontos a distâncias fixas. 4. Cada cadeia propõe uma posição para essa junta; use a média ponderada. Se a mão esquerda pede o peito em (-0,2; 1,6) e a direita em (0,4; 1,4), com pesos iguais ele vai para (0,1; 1,5). 5. Continue até a raiz, que pode se deslocar. 6. Volte da raiz às pontas, restaurando os comprimentos e aplicando limites. 7. Repita até o erro ficar abaixo da tolerância ou acabar o orçamento de iterações.",
    "problemsSolved": [
      "Como fazer o personagem agarrar um objeto baixo dobrando quadril e coluna, e não só o braço?",
      "Como manter os pés no chão enquanto as duas mãos seguram um volante ou uma escada?",
      "Como adaptar uma animação a um personagem ou cenário com outras medidas sem perder os contatos?"
    ],
    "whenToUse": [
      "Vários pontos de contato precisam ser respeitados no mesmo quadro",
      "O alcance de um membro depende de mover quadril, coluna ou ombros",
      "Interações em VR em que só cabeça e mãos são rastreadas"
    ],
    "whenNotToUse": [
      "Um único braço ou perna com raiz fixa: um solver de cadeia única ou de dois ossos é mais barato e previsível",
      "Personagens distantes ou multidões em que o ajuste não é visível",
      "Quando é preciso equilíbrio dinâmico com forças, que pede simulação física"
    ],
    "advantages": [
      "Distribui o movimento pelo corpo em vez de esticar um membro",
      "Trata efetores que disputam os mesmos ossos em uma só solução",
      "Parte da animação existente e corrige apenas o necessário"
    ],
    "limitations": [
      "Sem tarefa ou restrição de centro de massa, a pose pode alcançar o alvo e parecer que vai cair",
      "Sem limites e preferência de dobra, joelhos e cotovelos podem inverter",
      "Alvos fora de alcance ou contraditórios deixam erro residual e podem causar tremor",
      "A ordem e o número de iterações mudam o resultado e o custo por quadro"
    ],
    "applications": [
      "Agarrar e apoiar objetos em jogos",
      "Avatares de VR",
      "Retargeting de captura de movimento",
      "Poses em ferramentas de animação",
      "Adaptação a terreno irregular"
    ],
    "technologies": [
      "Unreal Engine Control Rig",
      "Unreal Engine IK Rig"
    ],
    "libraries": [],
    "languages": [
      "C++",
      "JavaScript"
    ],
    "codeExample": "// IK com dois efetores e raiz móvel (FABRIK em árvore, 2D)\nconst move = (p, anchor, len) => {\n  const dx = p[0] - anchor[0], dy = p[1] - anchor[1];\n  const k = len / (Math.hypot(dx, dy) || 1);\n  return [anchor[0] + dx * k, anchor[1] + dy * k];\n};\nlet hip = [0, 0], chest = [0, 1];\nconst arms = [\n  { elbow: [-1, 1], hand: [-1.5, 1.5], target: [-1, 3.2] },\n  { elbow: [1, 1], hand: [1.5, 1.5], target: [1, 3.2] },\n];\nfor (let i = 0; i < 30; i++) {\n  // Volta: cada mão propõe uma posição para o peito\n  const proposals = arms.map(a => {\n    a.hand = [...a.target];\n    a.elbow = move(a.elbow, a.hand, 1);\n    return move(chest, a.elbow, 1);\n  });\n  chest = [0, 1].map(c => (proposals[0][c] + proposals[1][c]) / 2);\n  hip = move(hip, chest, 1); // a raiz acompanha\n  // Ida: restaura comprimentos a partir da raiz\n  chest = move(chest, hip, 1);\n  for (const a of arms) {\n    a.elbow = move(a.elbow, chest, 1);\n    a.hand = move(a.hand, a.elbow, 1);\n  }\n}\nconst error = Math.max(...arms.map(a => Math.hypot(a.hand[0] - a.target[0], a.hand[1] - a.target[1])));\nconsole.assert(error < 0.01 && hip[1] > 0.4, \"as mãos deveriam chegar ao alvo\", error, hip);\nconsole.log(\"quadril:\", hip.map(v => v.toFixed(2)), \"erro:\", error.toFixed(4));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente Full-Body IK em FABRIK para um esqueleto em árvore. Entradas: juntas com pai, raiz, alvos para mãos e pés. Saída: posições das juntas. Critério: comprimentos dos ossos preservados e erro de cada efetor alcançável abaixo de 1 cm.",
    "aiAdvancedPrompt": "Implemente um solver de IK de corpo inteiro. Entradas: hierarquia com pose animada, raiz móvel, efetores com alvo, peso de 0 a 1, rigidez e limites angulares por junta, máximo de iterações e tolerância em metros. Saída: rotações locais por osso. Resolva as cadeias acopladas em conjunto, combine propostas nas bifurcações por média ponderada e comece cada quadro da pose animada. Verifique: comprimentos inalterados (erro < 0,001), nenhum limite violado, peso 0 reproduz a animação e alvos inalcançáveis não geram NaN nem tremor entre quadros.",
    "aiKeywords": [
      "FBIK",
      "multi-effector IK",
      "full-body inverse kinematics",
      "FABRIK",
      "position based IK",
      "movable root",
      "damped least squares",
      "effectors"
    ],
    "aiCaveats": [
      "Converta alvos do espaço de mundo para o espaço do componente antes de resolver e confira as unidades (cm no Unreal, m em glTF)",
      "FABRIK calcula posições; reconstrua rotações a partir da pose de referência para não perder a torção dos ossos",
      "Usar a saída do quadro anterior como entrada acumula deriva; parta sempre da pose animada",
      "Ângulos limite aplicados só no final quebram o contato; aplique dentro das iterações"
    ],
    "tags": [
      "animação",
      "matemática",
      "simulação",
      "game-feel"
    ],
    "references": [
      {
        "title": "FABRIK: A fast, iterative solver for the Inverse Kinematics problem",
        "url": "https://doi.org/10.1016/j.gmod.2011.05.003",
        "kind": "paper",
        "sourceName": "Graphical Models (Elsevier)",
        "verified": true
      },
      {
        "title": "Control Rig Full-Body IK in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/control-rig-full-body-ik-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "foot-ik",
    "name": "Foot IK",
    "ptName": "Cinemática inversa dos pés",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Ajusta pés, joelhos e pelve de um personagem animado em tempo de execução para que as solas encontrem o chão irregular, degraus e rampas.",
    "technicalExplanation": "A animação é criada sobre um plano. O Foot IK corrige a pose depois dela: mede o chão sob cada pé, desloca o alvo do tornozelo pela diferença de altura e resolve a perna com IK de dois ossos. Pela lei dos cossenos, com coxa a, canela b e distância d entre quadril e alvo: cos(joelho) = (a² + b² - d²) / (2ab). Só existe solução se |a - b| <= d <= a + b. Por isso a pelve precisa descer: um offset próximo de min(0, hEsq, hDir) deixa o pé mais baixo alcançar o degrau, e o outro joelho dobra mais. A normal do chão define a rotação do pé.",
    "howItWorks": "1. Avalie a animação e leia a posição dos tornozelos. 2. Lance um raio para baixo sob cada pé e guarde altura e normal. 3. Calcule o offset de cada pé em relação ao plano da animação. 4. Abaixe a pelve pelo offset mais negativo, se houver, com suavização. 5. Resolva cada perna e gire o pé pela normal. Exemplo: quadril a 0,9 m, coxa e canela de 0,5 m, chão a +0,1 à esquerda e -0,2 à direita. A pelve desce 0,2, o quadril fica em 0,7. As distâncias viram 0,6 e 0,9 m, e os joelhos abrem cerca de 74° e 128°.",
    "problemsSolved": [
      "Como evitar que os pés do personagem flutuem ou atravessem o chão em rampas?",
      "Como fazer o personagem pisar em degraus sem criar uma animação para cada altura?"
    ],
    "whenToUse": [
      "Personagens em terceira pessoa sobre terreno irregular, escadas ou entulho",
      "Poses paradas em rampas e degraus vistas de perto",
      "Ajuste final sobre locomoção feita em chão plano"
    ],
    "whenNotToUse": [
      "Chão sempre plano, onde os raios só adicionam custo",
      "Personagens distantes ou em multidões, em que o contato não é visível",
      "Saltos, quedas e ragdoll, quando os pés não devem buscar o chão"
    ],
    "advantages": [
      "Reaproveita as mesmas animações em qualquer relevo",
      "A solução analítica de dois ossos tem custo constante, sem iterações",
      "Pode ser ligada e desligada com um peso de 0 a 1"
    ],
    "limitations": [
      "Alvo além de a + b estica o joelho e gera estalos; limite a distância",
      "Raios em quinas de degrau alternam entre alturas e fazem o pé e a pelve tremer",
      "Alvos em espaço de mundo aplicados em espaço do componente deslocam os pés",
      "Não impede o pé de deslizar na horizontal; isso exige travar o apoio"
    ],
    "applications": [
      "Jogos de ação e exploração em terceira pessoa",
      "Avatares em VR e mundos virtuais",
      "NPCs que param em escadas e rampas",
      "Simuladores de treinamento com personagens a pé"
    ],
    "technologies": [
      "Unreal Engine",
      "Unity"
    ],
    "libraries": [
      {
        "name": "Animation Warping (Foot Placement)",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/API/Plugins/AnimationWarpingRuntime/FFootPlacementPelvisSettings"
      },
      {
        "name": "AnimationCore SolveTwoBoneIK",
        "ecosystem": "Unity",
        "url": "https://docs.unity.com/en-us/engine/7000.0/script-reference/unity/animations/core/solvetwoboneik.md"
      }
    ],
    "languages": [
      "C++",
      "C#",
      "JavaScript"
    ],
    "codeExample": "// Perna de dois ossos. Alturas em metros, relativas ao plano da animação.\nconst thigh = 0.5, shin = 0.5;\nconst hipY = 0.9;    // quadril na pose animada\nconst ankleY = 0.0;  // tornozelo na pose animada (referência)\n\n// Altura do chão sob cada pé, como viria de um raycast\nconst ground = { left: 0.1, right: -0.2 };\n\n// A pelve desce até o pé mais baixo poder alcançar\nconst pelvisOffset = Math.min(0, ground.left, ground.right);\n\nfunction kneeAngle(distance) {\n  const max = thigh + shin - 1e-4;\n  const min = Math.abs(thigh - shin) + 1e-4;\n  const d = Math.min(max, Math.max(min, distance));\n  const cos = (thigh ** 2 + shin ** 2 - d ** 2) / (2 * thigh * shin);\n  return Math.acos(cos) * 180 / Math.PI; // 180 = perna esticada\n}\n\nconst hip = hipY + pelvisOffset;\nconst left = kneeAngle(hip - (ankleY + ground.left));\nconst right = kneeAngle(hip - (ankleY + ground.right));\n\nconsole.assert(Math.abs(left - 73.74) < 0.01, \"joelho esquerdo\");\nconsole.assert(Math.abs(right - 128.32) < 0.01, \"joelho direito\");\nconsole.log({ pelvisOffset, left, right });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente Foot IK para um esqueleto humanoide. Entradas: pose animada e função raycast(origem, direção). Saída: pose com pelve e pernas ajustadas. Critério: em um degrau de 20 cm, cada tornozelo fica a menos de 1 cm do alvo.",
    "aiAdvancedPrompt": "Implemente Foot IK como passo após a animação. Entradas: transforms de pelve, quadril, joelho e tornozelo, plano de referência, raycast. Para cada pé, calcule offset de altura e normal. Aplique na pelve min(0, offsets) com limite configurável e suavização independente do frame rate. Resolva cada perna com lei dos cossenos, preservando o plano de dobra do joelho e limitando d a |a-b| e a+b. Pese o efeito por 0 a 1 e zere no ar. Teste: degrau de 20 cm, rampa de 20°, sem salto de pose entre frames.",
    "aiKeywords": [
      "foot placement",
      "pelvis offset",
      "two-bone IK",
      "ground adaptation",
      "raycast",
      "law of cosines",
      "foot locking"
    ],
    "aiCaveats": [
      "Declare o espaço (mundo ou componente) e o eixo vertical de cada vetor",
      "A altura do tornozelo acima da sola precisa ser mantida no alvo",
      "Use a pose animada do frame como base; realimentar a pose já corrigida acumula o offset",
      "Faça o raio ignorar a cápsula e a malha do próprio personagem"
    ],
    "tags": [
      "animação",
      "colisão",
      "terrenos",
      "matemática",
      "game-feel"
    ],
    "references": [
      {
        "title": "Simple Two Joint IK",
        "url": "https://theorangeduck.com/page/simple-two-joint",
        "kind": "article",
        "sourceName": "Daniel Holden",
        "verified": true
      },
      {
        "title": "FFootPlacementPelvisSettings",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/API/Plugins/AnimationWarpingRuntime/FFootPlacementPelvisSettings",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Analytic Two-Bone IK in 2D",
        "url": "https://www.ryanjuckett.com/analytic-two-bone-ik-in-2d/",
        "kind": "article",
        "sourceName": "Ryan Juckett",
        "verified": true
      }
    ]
  },
  {
    "slug": "motion-matching",
    "name": "Motion Matching",
    "ptName": "Correspondência de movimento",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Busca num banco de captura de movimento o quadro cuja pose e trajetória futura mais se parecem com o que o personagem precisa agora, e continua a animação dali.",
    "technicalExplanation": "Cada quadro do banco vira um vetor de features x, que descreve a pose atual e o caminho futuro. Em locomoção, um exemplo publicado usa 27 números: posição e direção da trajetória 20, 40 e 60 quadros à frente (a 60 Hz), posição e velocidade dos pés e velocidade do quadril, tudo no espaço local do personagem. A busca é um vizinho mais próximo: custo(i) = soma de w_j (x_ij - q_j)², onde q é a consulta. Cada feature é dividida pelo desvio padrão no banco, para que metros e metros por segundo sejam comparáveis. A força bruta custa O(quadros × dimensões) por busca, e a memória cresce linearmente com a quantidade de animação.",
    "howItWorks": "1. Offline, extraia e normalize as features de todos os quadros. 2. Em jogo, monte a consulta q: as features de pose vêm do quadro que está tocando e a trajetória vem do comando do jogador, muitas vezes suavizada por molas. 3. A cada N quadros, ou quando o comando muda muito, procure o menor custo. Exemplo com q = (1.0, 0.0) e pesos 1: o candidato A = (0.8, 0.5) custa 0.04 + 0.25 = 0.29 e o B = (1.2, 0.1) custa 0.04 + 0.01 = 0.05, então B vence. 4. Se o vencedor custa menos que o quadro atual, salte para ele e suavize a transição. Senão, avance um quadro.",
    "problemsSolved": [
      "Como fazer um personagem arrancar, frear e virar com naturalidade sem montar centenas de transições à mão?",
      "Como escolher automaticamente o trecho de mocap que combina com o que o jogador está mandando fazer?"
    ],
    "whenToUse": [
      "Locomoção em terceira pessoa com muitas variações de velocidade, direção, arranque e parada",
      "Projetos com bastante captura de movimento cobrindo os comandos possíveis",
      "Quando o grafo de estados de locomoção ficou grande demais para manter"
    ],
    "whenNotToUse": [
      "Poucos clipes, caso em que uma máquina de estados com blend spaces resolve",
      "Ações que exigem tempo exato de quadros e resposta imediata, difíceis de garantir por busca",
      "Plataformas sem memória para o banco de animação"
    ],
    "advantages": [
      "Dispensa a autoria manual de grande parte das transições",
      "Aproveita capturas longas e sem cortes em ciclos",
      "O comportamento muda ao trocar dados, features ou pesos, sem redesenhar o grafo"
    ],
    "limitations": [
      "Só reproduz o que existe no banco: um movimento não capturado sai como o quadro mais próximo, com pés deslizando ou atraso",
      "Memória e tempo de busca crescem com a quantidade de dados",
      "Pesos mal ajustados trocam fidelidade da pose por resposta ao comando, ou o contrário, e podem causar saltos repetidos entre quadros",
      "A trajetória da animação escolhida difere da pedida, e corrigir isso no personagem pode gerar deslizamento dos pés"
    ],
    "applications": [
      "Locomoção de protagonistas em jogos de ação",
      "Movimentação em jogos de combate corpo a corpo, como For Honor",
      "Personagens não jogáveis que seguem caminhos de navegação",
      "Controlador cinemático que guia um personagem simulado por física"
    ],
    "technologies": [
      "Captura de movimento",
      "Unreal Engine",
      "KD-tree",
      "Hierarquia de caixas envolventes (BVH)"
    ],
    "libraries": [
      {
        "name": "Pose Search (Motion Matching)",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-matching-in-unreal-engine"
      }
    ],
    "languages": [
      "C++",
      "JavaScript"
    ],
    "codeExample": "// Features: [future x, future z, left foot speed, right foot speed]\nconst db = [\n  [0.0, 1.0, 1.2, 0.0],\n  [0.0, 2.0, 2.4, 0.1],\n  [1.0, 1.0, 0.1, 1.3],\n  [-1.0, 1.0, 1.1, 0.2],\n];\nconst weights = [1, 1, 0.5, 0.5];\nconst dims = weights.length;\nconst mean = Array.from({ length: dims }, (_, j) =>\n  db.reduce((s, f) => s + f[j], 0) / db.length);\nconst std = mean.map((m, j) =>\n  Math.sqrt(db.reduce((s, f) => s + (f[j] - m) ** 2, 0) / db.length) || 1);\nconst normalize = (f) => f.map((v, j) => (v - mean[j]) / std[j]);\nconst features = db.map(normalize);\n\nfunction search(query) {\n  const q = normalize(query);\n  let best = -1, bestCost = Infinity;\n  features.forEach((f, i) => {\n    const cost = f.reduce((s, v, j) => s + weights[j] * (v - q[j]) ** 2, 0);\n    if (cost < bestCost) { best = i; bestCost = cost; }\n  });\n  return { best, bestCost };\n}\n\nconst result = search([0.9, 1.1, 0.2, 1.2]);\nconsole.assert(result.best === 2, 'expected the right turn frame');\nconsole.log(result.best, result.bestCost.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente a busca de motion matching: receba um array de vetores de features (um por quadro) e uma consulta, normalize pelo desvio padrão e devolva o índice de menor distância ao quadrado ponderada. Teste: consultar o próprio quadro k deve retornar k com custo 0.",
    "aiAdvancedPrompt": "Implemente um controlador de motion matching para locomoção. Entradas: clipes com posições das juntas e da raiz a 60 Hz, velocidade desejada do joystick e pesos por grupo. Features no espaço local do personagem: trajetória e direção a 20, 40 e 60 quadros, posição e velocidade dos pés, velocidade do quadril. Normalize pelo desvio padrão. Busque a cada N quadros (parâmetro) e quando o comando mudar muito. Exclua quadros sem futuro suficiente no clipe. Só troque se o custo for menor que o do quadro atual e suavize a transição. Saída: índice do quadro e custo por grupo. Verifique que uma busca com KD-tree ou caixas retorna o mesmo índice que a força bruta.",
    "aiKeywords": [
      "feature vector",
      "trajectory matching",
      "motion matching",
      "nearest neighbor search",
      "motion capture database",
      "pose search",
      "inertialization"
    ],
    "aiCaveats": [
      "Calcule as features no espaço local do personagem. Em coordenadas de mundo, o mesmo movimento em outro lugar ou orientação deixa de combinar",
      "Velocidades dependem da taxa de amostragem: derive em unidades por segundo e use a mesma taxa no banco e na consulta",
      "Os últimos quadros de cada clipe não têm trajetória futura. Exclua-os ou extrapole, sem ler o clipe seguinte no array",
      "Sem uma margem de custo para trocar, a busca pode alternar entre quadros parecidos e tremer"
    ],
    "tags": [
      "animação",
      "game-feel",
      "performance",
      "matemática"
    ],
    "references": [
      {
        "title": "Learned Motion Matching (Holden et al., SIGGRAPH 2020)",
        "url": "https://www.theorangeduck.com/media/uploads/other_stuff/Learned_Motion_Matching.pdf",
        "kind": "paper",
        "sourceName": "ACM Transactions on Graphics",
        "verified": true
      },
      {
        "title": "Motion Matching in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-matching-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Motion Matching and The Road to Next-Gen Animation",
        "url": "https://www.gdcvault.com/play/1022985/Motion-Matching-and-The-Road",
        "kind": "video",
        "sourceName": "GDC Vault",
        "verified": true
      }
    ]
  },
  {
    "slug": "animation-blending",
    "name": "Animation Blending",
    "ptName": "Mistura de animações",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Combina duas ou mais poses de um esqueleto com pesos que variam no tempo, para trocar ou misturar animações sem saltos visíveis.",
    "technicalExplanation": "Cada animação é amostrada e gera uma pose: uma transformação local por junta, em relação ao pai. A mistura acontece junta a junta. Translação e escala usam média ponderada, com pesos que somam 1. Rotação usa quaternions: slerp entre duas poses, ou soma ponderada seguida de normalização (nlerp) para várias. Como q e -q representam a mesma rotação, inverta o sinal quando o produto escalar for negativo. O crossfade faz o peso ir de 0 a 1 durante a transição e avalia as duas animações nesse intervalo, o que dobra a amostragem. Ciclos como andar e correr precisam ser sincronizados pela fase, senão os pés em apoio se misturam com pés no ar.",
    "howItWorks": "1. Avance o tempo de cada clipe; em ciclos, use uma fase comum de 0 a 1. 2. Amostre a pose local de cada um. 3. Calcule o peso, por exemplo w = t / duração, limitado a [0, 1]. 4. Misture cada junta. Num crossfade de 0,2 s, em t = 0,05 s temos w = 0,25: um joelho a 20° na caminhada e 60° na corrida fica em 30°. Se o ciclo de andar dura 1,0 s e o de correr 0,6 s, com w = 0,5 o ciclo comum dura 0,8 s. 5. Converta para espaço do modelo e faça o skinning.",
    "problemsSolved": [
      "Como passar de parado para andando sem o personagem dar um salto de pose?",
      "Como obter um trote intermediário a partir de um clipe de andar e outro de correr?",
      "Como fazer o personagem acenar com o braço enquanto as pernas continuam andando?"
    ],
    "whenToUse": [
      "Transições entre estados de locomoção, ataque e repouso.",
      "Variação contínua controlada por velocidade ou direção.",
      "Camadas por máscara de ossos, como tronco e pernas separados."
    ],
    "whenNotToUse": [
      "Poses muito diferentes, como em pé e deitado, que pedem um clipe de transição próprio.",
      "Contato preciso das mãos ou pés com o cenário sem correção posterior por IK."
    ],
    "advantages": [
      "Reaproveita poucos clipes para cobrir muitas situações.",
      "Custo linear no número de juntas e de clipes ativos.",
      "O peso é um parâmetro simples de controlar por código."
    ],
    "limitations": [
      "Pés deslizam quando os clipes têm fases, velocidades ou orientações de raiz diferentes.",
      "Média de rotações muito distantes pode escolher o caminho errado e torcer o membro.",
      "Misturar em espaço local não preserva a posição de mãos e pés no mundo.",
      "Muitos clipes ativos ao mesmo tempo aumentam o custo de amostragem na CPU."
    ],
    "applications": [
      "Locomoção de personagens em jogos.",
      "Transições em máquinas de estado de animação.",
      "Camadas de mira ou gesto sobre a caminhada.",
      "Avatares em aplicações web 3D."
    ],
    "technologies": [
      "Unreal Engine",
      "Animation Blueprint"
    ],
    "libraries": [
      {
        "name": "Unreal Engine Blend Nodes",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-blend-nodes-in-unreal-engine"
      }
    ],
    "languages": [
      "C++",
      "JavaScript"
    ],
    "codeExample": "// Quaternion [x, y, z, w]. Crossfade de uma junta do joelho.\nconst rotX = (deg) => {\n  const h = (deg * Math.PI) / 360;\n  return [Math.sin(h), 0, 0, Math.cos(h)];\n};\nfunction slerp(a, b, t) {\n  let d = a.reduce((s, v, i) => s + v * b[i], 0);\n  const sign = d < 0 ? -1 : 1; // q e -q: a mesma rotacao\n  d = Math.min(Math.abs(d), 1);\n  const th = Math.acos(d);\n  let wa = 1 - t, wb = t;\n  if (th > 1e-4) {\n    wa = Math.sin((1 - t) * th) / Math.sin(th);\n    wb = Math.sin(t * th) / Math.sin(th);\n  }\n  const q = a.map((v, i) => wa * v + wb * sign * b[i]);\n  const n = Math.hypot(...q);\n  return q.map((v) => v / n);\n}\nconst walk = rotX(20);\nconst run = rotX(60).map((v) => -v); // hemisferio oposto\nconst duration = 0.2; // segundos\nconst weight = Math.min(0.05 / duration, 1);\nconst pose = slerp(walk, run, weight);\nconst angle = (2 * Math.atan2(pose[0], pose[3]) * 180) / Math.PI;\nconsole.assert(Math.abs(angle - 30) < 1e-9, \"esperado 30 graus\");\nconsole.log(weight, angle.toFixed(2));\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um crossfade entre duas poses de esqueleto. Entradas: rotações locais em quaternion, tempo decorrido e duração. Saída: pose misturada com slerp. Verifique que w = 0 devolve a primeira e w = 1 a segunda.",
    "aiAdvancedPrompt": "Implemente um misturador de N clipes de esqueleto. Entradas: clipes com translação, rotação (quaternion) e escala locais, pesos, máscara por junta e fase sincronizada para ciclos. Normalize os pesos, alinhe o hemisfério dos quaternions a uma referência, use soma ponderada com normalização e não aloque memória por quadro. Saída: pose local. Teste: quaternions de norma 1, q e -q dão o mesmo resultado e peso único reproduz o clipe.",
    "aiKeywords": [
      "crossfade",
      "pose blending",
      "slerp",
      "nlerp",
      "quaternion",
      "phase synchronization",
      "bone mask",
      "animation weights"
    ],
    "aiCaveats": [
      "Não misture ângulos de Euler nem matrizes elemento a elemento.",
      "Alinhe o sinal dos quaternions antes de somar.",
      "Misture transformações locais, antes de calcular as matrizes de mundo e de skinning.",
      "Use a mesma unidade para tempo e duração; duração zero precisa trocar de pose sem dividir por zero."
    ],
    "tags": [
      "animação",
      "matemática",
      "game-feel",
      "web-3d"
    ],
    "references": [
      {
        "title": "Animation Blueprint Blend Nodes in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-blend-nodes-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Blend Spaces in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/blend-spaces-in-unreal-engine?lang=en-US",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Flexible Automatic Motion Blending with Registration Curves",
        "url": "https://research.cs.wisc.edu/graphics/Gallery/kovar.vol/RegistrationCurves",
        "kind": "paper",
        "sourceName": "University of Wisconsin-Madison",
        "verified": true
      }
    ]
  },
  {
    "slug": "blend-spaces",
    "name": "Blend Spaces",
    "ptName": "Espaços de Mistura",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Posiciona animações em um eixo ou plano de parâmetros e calcula os pesos da mistura a partir do ponto atual, como velocidade e direção.",
    "technicalExplanation": "Cada clipe é uma amostra com coordenada em um espaço de parâmetros 1D ou 2D. A cada quadro o ponto atual p vira pesos wi ≥ 0 com Σwi = 1, e a pose sai da mistura dos clipes com esses pesos. Em 1D usam-se as duas amostras vizinhas: t = (p - a) / (b - a). Em 2D, uma opção é triangular as amostras e usar as coordenadas baricêntricas do triângulo que contém p, com no máximo 3 clipes ativos. Outra é a interpolação por gradient bands: hi = min sobre j ≠ i de 1 - ((p - pi)·(pj - pi)) / |pj - pi|², cortado em zero e normalizado. Ciclos de locomoção precisam de fase sincronizada, com o mesmo pé no chão no mesmo instante normalizado. Sem isso as pernas se cancelam e os pés deslizam.",
    "howItWorks": "1. Escolha os eixos e suas unidades, por exemplo velocidade em m/s. 2. Coloque cada clipe na coordenada que ele de fato produz. 3. A cada quadro, limite p ao intervalo dos eixos e suavize a entrada. 4. Ache os pesos. Exemplo 1D: andar em 1,5 m/s, correr em 4 m/s e p = 2,5 dão t = 0,4, ou seja, 60% andar e 40% correr. 5. Sincronize a fase: com ciclos de 1,0 s e 0,7 s, o ciclo misturado dura 0,6·1,0 + 0,4·0,7 = 0,88 s. 6. Amostre cada clipe na mesma fase e misture translações e rotações dos ossos.",
    "problemsSolved": [
      "Como fazer o personagem passar de andar para correr sem salto visível?",
      "Como cobrir todas as direções de movimento com poucos clipes gravados?",
      "Como mirar para cima, baixo e lados a partir de algumas poses?"
    ],
    "whenToUse": [
      "Locomoção controlada por um ou dois parâmetros contínuos",
      "Offsets de mira e de olhar guiados por yaw e pitch",
      "Variações contínuas de um movimento, como inclinação em curva"
    ],
    "whenNotToUse": [
      "Ações discretas sem meio-termo, como atacar e pular",
      "Controle que depende de muitos parâmetros ou da trajetória futura",
      "Clipes com contatos ou ritmos incompatíveis entre si"
    ],
    "advantages": [
      "Resposta contínua a parâmetros do jogo",
      "Custo previsível, ligado ao número de clipes ativos",
      "O animador controla o resultado pela posição das amostras"
    ],
    "limitations": [
      "Pés deslizam quando a coordenada da amostra difere da velocidade real do clipe ou a fase não está sincronizada",
      "Um eixo de ângulo precisa fechar em -180° e 180°, senão a pose salta ao cruzar o limite",
      "Fora da região das amostras o sistema não extrapola um movimento novo",
      "Triângulos muito finos fazem os pesos mudarem bruscamente com pequenas variações de p"
    ],
    "applications": [
      "Locomoção de personagens em jogos",
      "Strafe em jogos de tiro",
      "Aim offset de armas e cabeça",
      "Mistura de marchas em animais e criaturas"
    ],
    "technologies": [
      "Unreal Engine",
      "Unity"
    ],
    "libraries": [
      {
        "name": "Unreal Engine Blend Spaces",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/blend-spaces-in-unreal-engine"
      }
    ],
    "languages": [
      "C++",
      "C#"
    ],
    "codeExample": "// Eixos: x = velocidade lateral, y = velocidade frontal (m/s).\nconst samples = [\n  { name: 'idle', x: 0, y: 0 },\n  { name: 'walk', x: 0, y: 2 },\n  { name: 'strafe', x: 2, y: 0 },\n];\n\n// Pesos baricêntricos do ponto p no triângulo a, b, c.\nfunction weights(p, [a, b, c]) {\n  const det = (b.y - c.y) * (a.x - c.x) + (c.x - b.x) * (a.y - c.y);\n  const wa = ((b.y - c.y) * (p.x - c.x) + (c.x - b.x) * (p.y - c.y)) / det;\n  const wb = ((c.y - a.y) * (p.x - c.x) + (a.x - c.x) * (p.y - c.y)) / det;\n  return [wa, wb, 1 - wa - wb];\n}\n\nconst w = weights({ x: 0.2, y: 1 }, samples);\nconsole.assert(Math.abs(w[0] - 0.4) < 1e-9, 'idle');\nconsole.assert(Math.abs(w[1] - 0.5) < 1e-9, 'walk');\nconsole.assert(Math.abs(w[2] - 0.1) < 1e-9, 'strafe');\nconsole.log(samples.map((s, i) => s.name + ': ' + w[i].toFixed(2)).join(', '));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um blend space 1D em JavaScript. Entrada: lista de {clipe, valor} ordenada e um parâmetro p. Saída: peso de cada clipe. Limite p aos extremos. Critério: pesos somam 1 e p igual a uma amostra dá peso 1 a ela.",
    "aiAdvancedPrompt": "Implemente um blend space 2D para locomoção. Entradas: amostras {clipe, vx, vy em m/s no espaço local do personagem, duração do ciclo, marcadores de pé} e velocidade atual. Triangule as amostras, use pesos baricêntricos e projete pontos externos na borda mais próxima. Sincronize a fase pelos marcadores e use como duração a média ponderada. Suavize a entrada de forma independente da taxa de quadros. Saída: pesos e fase. Critérios: pesos ≥ 0 somando 1, continuidade ao cruzar arestas e peso 1 sobre cada amostra.",
    "aiKeywords": [
      "blend space",
      "blend tree",
      "2D blend space",
      "1D blend space",
      "barycentric weights",
      "gradient band interpolation",
      "locomotion blending",
      "phase sync"
    ],
    "aiCaveats": [
      "Confira se os eixos usam velocidade no espaço local do personagem; espaço de mundo troca os clipes quando ele gira",
      "Verifique unidades: Unreal trabalha em cm/s por padrão, e amostras em m/s ficam 100 vezes erradas",
      "Misture rotações como quaternions no mesmo hemisfério e normalize o resultado",
      "Não avance cada clipe com seu próprio relógio em ciclos de locomoção"
    ],
    "tags": [
      "animação",
      "game-feel",
      "matemática",
      "procedural"
    ],
    "references": [
      {
        "title": "Blend Spaces in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/blend-spaces-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "2D Blending",
        "url": "https://docs.unity.com/en-us/engine/current/manual/animation-section/animation-mecanim/animation-animator-controller/animation-state-machines/animation-blend-trees/blend-tree-2dblending",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Automated Semi-Procedural Animation for Character Locomotion",
        "url": "https://runevision.com/thesis/rune_skovbo_johansen_thesis.pdf",
        "kind": "paper",
        "sourceName": "Rune Skovbo Johansen, Aarhus University",
        "verified": true
      }
    ]
  },
  {
    "slug": "animation-state-machine",
    "name": "Animation State Machine",
    "ptName": "Máquina de estados de animação",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Grafo de estados em que cada estado toca um clipe ou blend, e as transições definem quando e como passar de uma pose para outra com crossfade.",
    "technicalExplanation": "É uma máquina de estados finitos cuja saída é uma pose. Fora de transição, o estado ativo produz a pose. Durante a transição, origem e destino são avaliados juntos e misturados com peso w = clamp(t / duração, 0, 1), em geral lerp para translação e escala e slerp ou nlerp para rotação. A troca de estado, portanto, leva tempo, e isso cria dois problemas que a máquina lógica não tem. Sincronização: ciclos de andar e correr precisam estar na mesma fase, senão os pés se cruzam na mistura. Interrupção: uma nova condição pode surgir no meio do crossfade, e o sistema precisa decidir quais transições podem cortar a atual e de que pose a nova parte. Enquanto dura a mistura, o custo é o de avaliar as duas fontes.",
    "howItWorks": "1. A cada quadro, o código atualiza parâmetros como velocidade e noChão. 2. As condições de saída do estado atual são testadas em ordem de prioridade. 3. Se uma passa, o crossfade começa: com duração de 0,2 s, em t = 0,05 s o destino pesa 0,25. 4. Os ciclos sincronizados avançam uma fase comum. Com andar de 1,0 s, correr de 0,6 s e peso 0,5, o ciclo dura 0,8 s. 5. Se outra transição permitida disparar, a mistura atual é interrompida e a nova parte da pose em andamento. 6. Quando w chega a 1, o destino vira o estado atual.",
    "problemsSolved": [
      "Como fazer o personagem passar de parado para andando sem a pose dar um salto?",
      "Como evitar que os pés deslizem ou se cruzem quando a caminhada vira corrida?",
      "Como deixar o pulo cortar uma transição que ainda está no meio?"
    ],
    "whenToUse": [
      "Personagens com um conjunto conhecido de ações e regras claras de passagem entre elas.",
      "Quando designers precisam ajustar durações e condições num editor visual.",
      "Ações com começo, meio e fim, como pular, atacar e aterrissar."
    ],
    "whenNotToUse": [
      "Objetos que tocam uma única animação ou uma sequência fixa.",
      "Variação contínua de velocidade e direção, que um blend space resolve dentro de um estado.",
      "Locomoção com centenas de clipes, em que motion matching evita ligar as transições à mão."
    ],
    "advantages": [
      "O fluxo é explícito e dá para depurar qual estado e qual transição estão ativos.",
      "Cada transição tem duração, condição e regra de interrupção próprias.",
      "Estados podem conter blend spaces, o que reduz o número de nós."
    ],
    "limitations": [
      "O número de transições pode crescer com o quadrado do número de estados.",
      "Crossfades longos atrasam a resposta ao comando e fazem os pés deslizar.",
      "Misturar clipes com fases ou apoios diferentes produz pernas cruzadas.",
      "Interrupções mal configuradas causam oscilação entre dois estados ou estalos de pose."
    ],
    "applications": [
      "Locomoção de personagens jogáveis",
      "Comportamento visível de NPCs",
      "Sequências de combate com ataque e recuperação",
      "Avatares interativos na web"
    ],
    "technologies": [
      "Unity Animator",
      "Unreal Engine Animation Blueprint"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C#",
      "C++"
    ],
    "codeExample": "// Cada pose é um único ângulo de quadril, em graus, para isolar o cálculo\nconst poses = { idle: 0, walk: 20, run: 40 };\nconst m = { from: poses.idle, to: 'idle', t: 0, duration: 0 };\n\nfunction currentPose() {\n  const w = m.duration > 0 ? Math.min(m.t / m.duration, 1) : 1;\n  return m.from + (poses[m.to] - m.from) * w;\n}\n\nfunction transition(next, duration) {\n  if (next === m.to) return;\n  m.from = currentPose(); // interrupção parte da pose visível, sem salto\n  m.to = next;\n  m.t = 0;\n  m.duration = duration;\n}\n\n// Fase comum entre walk e run: a duração do ciclo é interpolada\nfunction advancePhase(phase, dt, runWeight) {\n  const cycle = 1.0 + (0.6 - 1.0) * runWeight;\n  return (phase + dt / cycle) % 1;\n}\n\ntransition('walk', 0.2);\nm.t += 0.1;\nconsole.assert(Math.abs(currentPose() - 10) < 1e-9, 'meio do crossfade');\ntransition('run', 0.2);\nconsole.assert(Math.abs(currentPose() - 10) < 1e-9, 'sem salto');\nm.t += 0.1;\nconsole.assert(Math.abs(currentPose() - 25) < 1e-9, 'meio do segundo');\nconst phase = advancePhase(0, 0.2, 0.5);\nconsole.assert(Math.abs(phase - 0.25) < 1e-9, 'fase sincronizada');\nconsole.log(currentPose(), phase);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie uma máquina de estados de animação com Idle, Walk e Jump. Entradas: velocidade em m/s e noChão. Saída: clipes ativos e pesos a cada quadro. Use crossfade configurável em segundos. Verifique que os pesos somam 1.",
    "aiAdvancedPrompt": "Implemente uma animation state machine com atualização por dt em segundos. Entradas: parâmetros, lista de estados com clipe e duração, transições com origem, destino, condição, prioridade, duração do crossfade e flag interrompível. Saídas: pose local por osso, estado atual e transição ativa. Sincronize Walk e Run por fase normalizada. Na interrupção, parta da pose visível naquele quadro. Use histerese nos limiares de velocidade. Teste: pesos somam 1, nenhum osso muda mais que o limite definido entre quadros e velocidade no limiar não alterna estados.",
    "aiKeywords": [
      "animation graph",
      "animator controller",
      "animation state machine",
      "crossfade",
      "transition interruption",
      "sync group",
      "transition rules"
    ],
    "aiCaveats": [
      "Confira a unidade da duração: a Unity aceita segundos ou fração do estado de origem, conforme Fixed Duration.",
      "Interpolar ângulos de Euler ou quatérnios sem ajustar o sinal gira o osso pelo caminho longo.",
      "Guardar só o nome do clipe anterior e reiniciar a mistura numa interrupção faz a pose saltar.",
      "Root motion de dois estados também precisa ser misturado com os mesmos pesos, senão o personagem anda na velocidade errada."
    ],
    "tags": [
      "animação",
      "lógica",
      "game-feel",
      "arquitetura"
    ],
    "references": [
      {
        "title": "Unity Manual: Animation transitions",
        "url": "https://docs.unity.com/en-us/engine/current/manual/animation-section/animation-mecanim/animation-animator-controller/animation-state-machines/class-transition",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "State Machines in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/state-machines-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Animation Sync Groups in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/animation-sync-groups-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "root-motion",
    "name": "Root Motion",
    "ptName": "Movimento pela raiz",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "A animação dita o deslocamento: a variação do osso raiz a cada frame é retirada do esqueleto e aplicada à cápsula do personagem no mundo.",
    "technicalExplanation": "Um clipe com root motion guarda no osso raiz a translação e a rotação do personagem ao longo do tempo. O motor não desenha esse movimento direto na malha. Ele calcula o delta da raiz entre o instante anterior e o atual, gira esse delta pela orientação do personagem, move a cápsula com colisão e mantém a raiz do esqueleto presa à cápsula. Se a raiz não gira no clipe: posição += R_personagem * (raiz(t1) - raiz(t0)). Se gira, é preciso antes desfazer a rotação da raiz em t0: R_personagem * R_raiz(t0)^-1 * (raiz(t1) - raiz(t0)). A velocidade passa a ser uma propriedade do clipe, o que reduz o deslizamento dos pés. O oposto é a animação in-place: o clipe anda parado e o código define a velocidade, com resposta mais direta ao comando e risco de os pés patinarem quando as duas velocidades diferem.",
    "howItWorks": "1) O animador exporta o clipe com o deslocamento no osso raiz. 2) A cada atualização, o motor amostra a raiz em t0 e t1. 3) Subtrai as duas amostras e, se o clipe deu a volta no loop, soma o ciclo completo. 4) Converte o delta para o espaço do mundo com o yaw do personagem. 5) Move a cápsula e resolve colisões. Exemplo: um ciclo de 1 s avança 1,5 m. Entre t = 0,9 s e t = 1,1 s, o delta é 0,15 m antes da volta mais 0,15 m depois, total 0,3 m. Com yaw de 90 graus, esse avanço em +Z local vira +X no mundo.",
    "problemsSolved": [
      "Como evitar que os pés do personagem deslizem no chão durante o andar ou um ataque?",
      "Como fazer um golpe, uma esquiva ou uma escalada mover o personagem exatamente como o animador desenhou?"
    ],
    "whenToUse": [
      "Ataques, esquivas, finalizações e interações com avanço irregular.",
      "Partidas, paradas e giros de locomoção em que o contato dos pés importa."
    ],
    "whenNotToUse": [
      "Controle que exige resposta imediata e velocidade ajustável por código, como plataforma ou tiro rápido.",
      "Quando os clipes são in-place e o gameplay já define a trajetória."
    ],
    "advantages": [
      "Passos e deslocamento ficam sincronizados.",
      "Acelerações e pausas do movimento vêm prontas no clipe."
    ],
    "limitations": [
      "A velocidade e a distância ficam presas ao clipe. Alcançar um alvo variável exige ajuste, como motion warping.",
      "Em rede, cliente e servidor precisam reproduzir o mesmo trecho da animação. Na Unreal, o caminho documentado para replicar root motion é o Animation Montage, disparado por RPC.",
      "O eixo vertical disputa com a gravidade. Na Unreal, o Z do root motion é ignorado nos modos de andar e cair.",
      "Somar apenas raiz(t1) - raiz(t0) sem tratar o loop teleporta o personagem para trás a cada ciclo."
    ],
    "applications": [
      "Combos corpo a corpo em jogos de ação.",
      "Subir, saltar obstáculos e abrir portas.",
      "Locomoção com motion matching.",
      "Cinemáticas que devolvem o controle no ponto certo."
    ],
    "aiBasicPrompt": "Implemente root motion: receba o clipe, os instantes anterior e atual e o yaw do personagem, e devolva o deslocamento no mundo. Trate a volta do loop. Aceite se um ciclo completo somar exatamente a passada do clipe.",
    "aiAdvancedPrompt": "Implemente extração de root motion para um controlador de personagem. Entradas: trilhas de translação e rotação da raiz, t0, t1, duração, flag de loop, orientação do personagem. Saídas: delta de posição no mundo e delta de yaw. Componha o delta no espaço da raiz em t0, some os ciclos completos quando houver loop, zere a raiz na pose, mova a cápsula pela rotina de colisão e deixe a gravidade controlar o eixo vertical. Critério: o resultado após 1 s deve ser igual com passos de 30 Hz e 120 Hz, com erro abaixo de 1 mm, e sem salto na emenda do loop.",
    "aiCaveats": [
      "Confira eixo para cima e unidade do arquivo: a Unreal usa Z e centímetros, a Unity usa Y e metros.",
      "Remova o movimento da raiz da pose depois de extraí-lo, ou a malha anda duas vezes.",
      "Ao misturar clipes, misture os deltas pelos pesos da mistura, não as posições absolutas da raiz."
    ],
    "technologies": [
      "Unreal Engine",
      "Unity"
    ],
    "libraries": [
      {
        "name": "Unreal Engine",
        "ecosystem": "C++",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/root-motion-in-unreal-engine"
      },
      {
        "name": "Unity",
        "ecosystem": "C#",
        "url": "https://docs.unity3d.com/Manual/RootMotion.html"
      }
    ],
    "languages": [
      "C++",
      "C#",
      "JavaScript"
    ],
    "codeExample": "// Deslocamento da raiz em um clipe de caminhada em loop (metros).\nconst duration = 1.0;\nconst stride = 1.5; // avanço em +Z local por ciclo\n\nconst rootZ = (t) => stride * (t / duration);\n\n// Delta entre dois instantes, somando os ciclos completos.\nfunction rootDelta(t0, t1) {\n  const loops = Math.floor(t1 / duration) - Math.floor(t0 / duration);\n  const a = rootZ(t0 % duration);\n  const b = rootZ(t1 % duration);\n  return b - a + loops * stride;\n}\n\n// Leva o delta local para o mundo usando o yaw da cápsula.\nfunction moveCapsule(pos, yaw, dz) {\n  return { x: pos.x + Math.sin(yaw) * dz, z: pos.z + Math.cos(yaw) * dz };\n}\n\nconst dz = rootDelta(0.9, 1.1); // cruza o fim do loop\nconst p = moveCapsule({ x: 0, z: 0 }, Math.PI / 2, dz);\n\nconsole.assert(Math.abs(dz - 0.3) < 1e-9, \"delta errado no loop\");\nconsole.assert(Math.abs(p.x - 0.3) < 1e-9 && Math.abs(p.z) < 1e-9, \"rotação errada\");\nconsole.log(dz.toFixed(2), p.x.toFixed(2), p.z.toFixed(2));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "root motion",
      "root bone",
      "in-place animation",
      "character capsule",
      "foot sliding",
      "delta transform"
    ],
    "tags": [
      "animação",
      "game-feel",
      "colisão"
    ],
    "references": [
      {
        "title": "Root Motion in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/root-motion-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "How Root Motion works (Unity Manual)",
        "url": "https://docs.unity3d.com/Manual/RootMotion.html",
        "kind": "docs",
        "sourceName": "Unity Technologies",
        "verified": true
      }
    ]
  },
  {
    "slug": "motion-warping",
    "name": "Motion Warping",
    "ptName": "Deformação de movimento",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Ajusta um clipe de animação durante o jogo para que o personagem chegue a um alvo variável, como a borda de um muro, preservando o estilo do movimento original.",
    "technicalExplanation": "O clipe traz uma trajetória p(t), em geral o root motion. Uma janela [t0, t1] marca onde ela pode ser alterada. A forma aditiva é p'(t) = p(t) + w(t)·(alvo − p(t1)), com w indo de 0 em t0 a 1 em t1. Antes da janela nada muda e em t1 o erro é zero. Como a correção é um deslocamento suave somado à curva, os detalhes do movimento se mantêm. Rotação segue a mesma ideia com quaternions. Witkin e Popović (1995) formularam o método sobre curvas de parâmetros, com escala, deslocamento e deformação do tempo definidos por poses-chave. Na Unreal, o modificador Skew Warp aplica a correção ao root motion dentro de janelas marcadas na montagem. O custo por personagem é pequeno: algumas operações vetoriais por frame.",
    "howItWorks": "1. O animador marca a janela em que o clipe pode ser deformado e dá um nome ao alvo.\n2. O jogo calcula o alvo, por exemplo com um raycast na borda do obstáculo, e o registra com esse nome.\n3. A cada frame, mede-se a diferença entre o alvo e o ponto onde o clipe original estaria no fim da janela.\n4. Aplica-se uma fração desse erro, crescente ao longo da janela.\nExemplo: até o fim da janela o clipe avança 200 cm e o alvo está a 220 cm, então o erro é 20 cm. No meio da janela, com peso smoothstep 0,5, somam-se 10 cm. No fim somam-se os 20 cm.",
    "problemsSolved": [
      "Como fazer a mesma animação de salto servir para muros de alturas diferentes?",
      "Como fazer um golpe corpo a corpo terminar na distância certa do inimigo?",
      "Como alinhar o personagem a uma porta ou cadeira sem que ele teleporte no final?"
    ],
    "whenToUse": [
      "Ações com começo e fim definidos, como vault, escalada, finalização e interação com objetos.",
      "Alvos que variam em posição ou orientação dentro de uma faixa moderada em torno do clipe original.",
      "Quando gravar um clipe para cada distância e altura sairia caro."
    ],
    "whenNotToUse": [
      "Diferenças grandes em relação ao clipe: escolha outro clipe ou use blend space.",
      "Locomoção contínua sem ponto de chegada, caso de motion matching ou blend spaces.",
      "Quando só uma mão ou um pé precisa tocar um ponto: IK resolve sem mexer na trajetória."
    ],
    "advantages": [
      "Um clipe cobre uma família de alvos.",
      "Mantém o tempo e o estilo autorais quando a correção é pequena.",
      "Custo de execução baixo, sem simulação física."
    ],
    "limitations": [
      "Correções grandes causam pés deslizando, passadas esticadas e velocidade irreal.",
      "A deformação da trajetória não testa colisão: o caminho corrigido pode atravessar geometria.",
      "Janela curta concentra o erro em poucos frames e gera um tranco visível.",
      "Escalar o deslocamento falha em um eixo onde o clipe quase não se move; nesse caso é preciso somar o erro."
    ],
    "applications": [
      "Parkour: saltar e escalar obstáculos de tamanhos variados.",
      "Combate corpo a corpo e finalizações alinhadas à vítima.",
      "Interações com portas, alavancas, cadeiras e veículos.",
      "Aterrissagem em pontos escolhidos pelo jogo."
    ],
    "technologies": [
      "Unreal Engine"
    ],
    "libraries": [
      {
        "name": "Motion Warping (plugin)",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-warping-in-unreal-engine"
      }
    ],
    "languages": [
      "C++",
      "JavaScript"
    ],
    "codeExample": "// Root em 2D (x = frente, y = altura), em cm. Animação original: 200 cm à frente.\nconst original = (u) => ({ x: 200 * u, y: 40 * Math.sin(Math.PI * u) });\nconst smooth = (s) => s * s * (3 - 2 * s);\n\nfunction warp(u, target, start, end) {\n  const s = Math.min(1, Math.max(0, (u - start) / (end - start)));\n  const w = smooth(s); // 0 antes da janela, 1 depois dela\n  const p = original(u);\n  const ref = original(end);\n  return {\n    x: p.x + w * (target.x - ref.x),\n    y: p.y + w * (target.y - ref.y),\n  };\n}\n\nconst target = { x: 220, y: 90 };\nconst hit = warp(0.8, target, 0.2, 0.8);\nconsole.assert(Math.hypot(hit.x - target.x, hit.y - target.y) < 1e-9);\nconsole.assert(warp(0.1, target, 0.2, 0.8).x === original(0.1).x);\nconsole.assert(Math.abs(warp(0.5, target, 0.2, 0.8).x - 130) < 1e-9);\nconsole.log(hit);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente motion warping de translação: receba a trajetória do root de um clipe, o início e o fim da janela e a posição alvo. Some o erro final com peso smoothstep. No fim da janela, a distância ao alvo deve ser menor que 0,1 cm.",
    "aiAdvancedPrompt": "Implemente motion warping para um personagem com root motion. Entradas: pose do root por frame, janela [t0, t1], alvo (posição e quaternion) e o referencial de cada um. Converta tudo para o mesmo espaço. Corrija a translação com o erro em t1 multiplicado por um peso smoothstep e a rotação com slerp do quaternion de erro. Permita ignorar o eixo vertical. Atualize o alvo a cada frame sem saltos na posição. Saídas: delta de root por frame. Verifique: nenhuma mudança antes de t0, erro em t1 abaixo de 0,1 cm e 0,5 grau, e mesmo resultado a 30 e 60 fps.",
    "aiKeywords": [
      "warp target",
      "animation warping",
      "motion warping",
      "root motion",
      "skew warp",
      "warp window"
    ],
    "aiCaveats": [
      "Alvo em espaço de mundo somado a root motion em espaço local do componente leva o personagem ao lugar errado.",
      "Somar w(t)·erro ao delta de root a cada frame acumula a correção e passa do alvo; some só a variação de w naquele frame ou calcule a posição a partir da trajetória original.",
      "Alvo na superfície do obstáculo sem descontar o offset entre o root e a mão ou o pé gera interpenetração.",
      "Se o alvo muda no meio da janela, recalcular do zero causa um salto de posição."
    ],
    "tags": [
      "animação",
      "game-feel",
      "matemática",
      "colisão"
    ],
    "references": [
      {
        "title": "Motion Warping in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/motion-warping-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Motion Warping (Witkin e Popović, SIGGRAPH 1995)",
        "url": "https://publications.ri.cmu.edu/motion-warping",
        "kind": "paper",
        "sourceName": "CMU Robotics Institute",
        "verified": true
      }
    ]
  },
  {
    "slug": "animation-retargeting",
    "name": "Animation Retargeting",
    "ptName": "Retargeting de animação",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Transfere uma animação de um esqueleto para outro com proporções, pose de repouso ou nomes de ossos diferentes, preservando a intenção do movimento, como o contato dos pés.",
    "technicalExplanation": "Copiar rotações locais só funciona quando os dois esqueletos têm a mesma hierarquia, os mesmos eixos de osso e a mesma pose de repouso. No caso geral, mede-se quanto cada osso girou em relação à pose de referência da origem e aplica-se essa diferença à pose de referência do destino. Em espaço global: Qt = Qs · inverso(Qs_ref) · Qt_ref, e a rotação local sai de inverso(Qt_pai) · Qt. A translação da pelve é escalada, em geral por h_destino / h_origem, a razão das alturas do quadril. Rotações iguais com comprimentos diferentes levam mãos e pés a outros pontos. Por isso se aplicam restrições e IK depois. Gleicher (1998) formula o problema como otimização no tempo: cumprir as restrições mudando o movimento o mínimo possível, sem criar saltos.",
    "howItWorks": "1. Mapear ossos ou cadeias (coluna, braço, perna) da origem para o destino. 2. Alinhar as poses de referência, por exemplo levar um personagem em A-pose para T-pose. 3. Em cada quadro, calcular o delta de rotação de cada osso da origem e aplicá-lo no destino. 4. Escalar a translação da pelve: com quadril a 1,0 m na origem e 0,6 m no destino, um passo de 0,8 m vira 0,48 m. 5. Fixar pés e mãos com IK onde há contato. 6. Aplicar o resultado em tempo real ou gravar uma nova animação.",
    "problemsSolved": [
      "Como usar a mesma captura de movimento em um personagem alto e em um baixo?",
      "Por que os braços do meu personagem ficam tortos ao usar uma animação de outro esqueleto?",
      "Como aproveitar uma biblioteca de animações sem refazer tudo para cada personagem?"
    ],
    "whenToUse": [
      "Vários personagens com proporções diferentes compartilham o mesmo conjunto de animações.",
      "Dados de mocap ou de uma loja de assets chegam em um esqueleto diferente do seu rig."
    ],
    "whenNotToUse": [
      "Os personagens usam o mesmo esqueleto, com as mesmas proporções e pose de repouso: toque o clipe direto.",
      "A anatomia do destino não corresponde à da origem, como um bípede para uma aranha: anime à parte ou crie um mapeamento específico."
    ],
    "advantages": [
      "Um clipe atende muitos personagens, o que reduz o trabalho de animação.",
      "Pode rodar offline, gerando clipes, ou em tempo real, sem duplicar arquivos."
    ],
    "limitations": [
      "Diferença de T-pose para A-pose sem alinhamento, ou eixos locais dos ossos ignorados ao copiar rotações, gera ombros e punhos torcidos em todos os quadros.",
      "Proporções diferentes causam pés deslizando, mãos que não se tocam e braços atravessando o corpo.",
      "IK corrige os pontos de contato, mas pode gerar estalos quando o membro chega ao alcance máximo.",
      "O mapeamento não recria peso nem estilo: um gigante com a cadência de uma criança parece leve."
    ],
    "applications": [
      "Aplicar mocap de um ator a personagens de jogo.",
      "Compartilhar locomoção entre heróis e NPCs de tamanhos variados.",
      "Levar movimento humano para avatares de usuário em tempo real.",
      "Adaptar animações de bibliotecas externas ao rig do projeto."
    ],
    "aiBasicPrompt": "Escreva uma função JavaScript que receba rotações globais (quatérnios xyzw) da origem, as poses de referência da origem e do destino e um mapa de ossos, e devolva rotações do destino. Teste: origem na pose de referência deve devolver a pose de referência do destino.",
    "aiAdvancedPrompt": "Implemente retargeting por quadro. Entradas: hierarquias de origem e destino, mapa osso a osso, poses de referência já alinhadas (mesmo eixo vertical, mesma direção de frente, mesma pose dos braços), rotações locais por quadro, posição da pelve e altura do quadril. Calcule rotações globais por FK, aplique Qt = Qs · inverso(Qs_ref) · Qt_ref, converta para local processando pais antes de filhos e escale a pelve por h_destino / h_origem. Depois aplique IK de dois ossos nos pés em contato. Critérios: origem na referência produz destino na referência; quatérnios com norma 1 ± 1e-6; pé em contato se move menos de 1 cm entre quadros.",
    "aiCaveats": [
      "Verifique a convenção de quatérnio (xyzw ou wxyz) e a ordem da multiplicação antes de usar a fórmula.",
      "Não copie translações de todos os ossos: isso impõe as proporções da origem ao destino.",
      "Converta unidades (cm e m) e eixo vertical (Y ou Z) antes de escalar a pelve.",
      "Se houver root motion, escale também o deslocamento da raiz, ou os pés vão deslizar."
    ],
    "technologies": [
      "Unreal Engine IK Rig",
      "Three.js",
      "Animação esquelética"
    ],
    "libraries": [
      {
        "name": "Three.js SkeletonUtils",
        "ecosystem": "three.js",
        "url": "https://threejs.org/docs/pages/module-SkeletonUtils.html"
      }
    ],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "const rad = (d) => (d * Math.PI) / 180;\nconst rotZ = (d) => [0, 0, Math.sin(rad(d) / 2), Math.cos(rad(d) / 2)]; // [x, y, z, w]\nconst rotX = (d) => [Math.sin(rad(d) / 2), 0, 0, Math.cos(rad(d) / 2)];\nconst inv = ([x, y, z, w]) => [-x, -y, -z, w];\nconst mul = ([ax, ay, az, aw], [bx, by, bz, bw]) => [\n  aw * bx + ax * bw + ay * bz - az * by,\n  aw * by - ax * bz + ay * bw + az * bx,\n  aw * bz + ax * by - ay * bx + az * bw,\n  aw * bw - ax * bx - ay * by - az * bz,\n];\nconst angleZ = ([, , z, w]) => (2 * Math.atan2(z, w) * 180) / Math.PI;\n\n// Rotacoes globais: delta em relacao a pose de referencia da origem, aplicado no destino.\nconst retarget = (src, srcRest, tgtRest) => mul(mul(src, inv(srcRest)), tgtRest);\n\nconst srcRest = rotZ(0);    // origem em T-pose\nconst tgtRest = rotZ(-45);  // destino em A-pose\nconst src = rotZ(30);       // braco animado na origem\n\nconst naive = retarget(src, srcRest, tgtRest);\nconst aligned = retarget(src, srcRest, rotZ(0)); // destino alinhado em T antes\nconsole.assert(Math.abs(angleZ(naive) + 15) < 1e-9, \"sem alinhar sobra o erro de 45\");\nconsole.assert(Math.abs(angleZ(aligned) - 30) < 1e-9, \"alinhado repete a origem\");\n\n// Eixos de osso diferentes: rotacoes que nao comutam revelam ordem errada ou inversa ausente.\nconst boneRest = rotX(90);\nconst mixed = retarget(mul(rotZ(30), boneRest), boneRest, rotX(-20));\nconst expected = mul(rotZ(30), rotX(-20));\nconsole.assert(mixed.every((v, i) => Math.abs(v - expected[i]) < 1e-9), \"ordem da multiplicacao\");\n\nconst hipScale = 0.6 / 1.0; // altura do quadril destino / origem, em metros\nconst step = 0.8 * hipScale;\nconsole.assert(Math.abs(step - 0.48) < 1e-9);\nconsole.log(angleZ(naive).toFixed(1), angleZ(aligned).toFixed(1), step.toFixed(2));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "retargeting",
      "skeleton mapping",
      "retarget pose",
      "T-pose",
      "A-pose",
      "inverse kinematics",
      "motion capture"
    ],
    "tags": [
      "animação",
      "matemática",
      "pipeline",
      "geometria"
    ],
    "references": [
      {
        "title": "Retargeting Motion to New Characters",
        "url": "https://graphics.cs.wisc.edu/Papers/1998/Gle98/",
        "kind": "paper",
        "sourceName": "Michael Gleicher, SIGGRAPH 98",
        "verified": true
      },
      {
        "title": "IK Rig Animation Retargeting in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/ik-rig-animation-retargeting-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "procedural-animation",
    "name": "Procedural Animation",
    "ptName": "Animação procedural",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Gera o movimento em tempo de execução com funções e regras, a partir do estado do jogo, como respiração, olhar para um alvo e balanço da coluna.",
    "technicalExplanation": "A pose vira uma função do tempo, do estado e de entradas do mundo: pose(t) = base + f(t, alvo, velocidade, estado anterior). A base pode ser um clipe ou a pose de repouso. Osciladores e ruído criam ciclos como respiração e balanço. Mira e IK resolvem rotações a partir de um alvo. Molas e filtros guardam estado e dão atraso e inércia. O custo cresce com o número de ossos afetados e de iterações dos solvers. Para não depender da taxa de quadros, a suavização usa alpha = 1 - exp(-k·dt), com k em 1/s e dt em segundos.",
    "howItWorks": "A cada quadro: 1) avalie a pose base; 2) some os ciclos, por exemplo peito = 2°·sen(2π·0,25·t), que dá 15 respirações por minuto e 2° em t = 1 s; 3) calcule o alvo do olhar com yaw = atan2(x, z); para x = 1 e z = 1, são 45°; 4) limite ao alcance do pescoço, por exemplo ±60°; 5) suavize: com k = 8 e dt = 1/60, alpha ≈ 0,125 e o primeiro passo gira cerca de 5,6°; 6) distribua o ângulo entre coluna, pescoço e cabeça.",
    "problemsSolved": [
      "Como fazer o personagem olhar para um objeto que se move em posições que não foram animadas?",
      "Como evitar que um personagem parado pareça uma estátua ou repita sempre o mesmo ciclo?",
      "Como animar criaturas com muitas pernas ou segmentos sem criar um clipe para cada situação?"
    ],
    "whenToUse": [
      "O movimento depende de alvos, terreno ou velocidade conhecidos só na execução",
      "Camadas sutis sobre clipes, como respiração, olhar e inclinação em curvas",
      "Cadeias longas ou repetitivas, como caudas, tentáculos e patas"
    ],
    "whenNotToUse": [
      "Atuação expressiva com tempo e intenção definidos por um animador",
      "Acrobacias e golpes cujo peso é difícil de descrever com regras",
      "Personagens distantes em multidões, onde um clipe pré-calculado sai mais barato"
    ],
    "advantages": [
      "Reage a situações que não foram previstas em clipes",
      "Ocupa pouca memória, pois guarda parâmetros em vez de curvas",
      "Variar fase, frequência e amplitude diferencia personagens iguais"
    ],
    "limitations": [
      "Aplicar um alvo em espaço de mundo como rotação em espaço local gira o osso no eixo errado",
      "atan2 salta de 180° para -180° atrás do personagem e a cabeça pode dar a volta pelo lado oposto",
      "Molas integradas com dt grande oscilam ou divergem",
      "Regras simples produzem movimento mecânico, sem antecipação nem peso"
    ],
    "applications": [
      "Olhar e mira em personagens de jogos",
      "Respiração e balanço em estados parados",
      "Locomoção de criaturas com várias pernas",
      "Atores virtuais interativos",
      "Caudas, antenas e cabos presos ao personagem"
    ],
    "technologies": [
      "Unreal Engine Control Rig"
    ],
    "libraries": [
      {
        "name": "Control Rig",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/control-rig-in-unreal-engine"
      }
    ],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));\n\n// Ângulos em graus, tempo em segundos, alvo no espaço local do personagem.\nfunction breathing(t, amp = 2, hz = 0.25) {\n  return amp * Math.sin(2 * Math.PI * hz * t);\n}\n\nfunction lookAt(yaw, target, dt, k = 8, limit = 60) {\n  const wanted = Math.atan2(target.x, target.z) * 180 / Math.PI;\n  const goal = clamp(wanted, -limit, limit);\n  const alpha = 1 - Math.exp(-k * dt);\n  return yaw + (goal - yaw) * alpha;\n}\n\nlet yaw = 0;\nfor (let i = 0; i < 60; i++) {\n  yaw = lookAt(yaw, { x: 1, z: 1 }, 1 / 60);\n}\n\nconsole.assert(Math.abs(yaw - 45 * (1 - Math.exp(-8))) < 1e-9);\nconsole.assert(lookAt(0, { x: 1, z: -1 }, 10) <= 60);\nconsole.assert(Math.abs(breathing(1) - 2) < 1e-9);\nconsole.log(yaw.toFixed(3), breathing(1).toFixed(1));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie uma camada procedural de respiração e olhar para um esqueleto. Entradas: pose base, tempo, dt e posição do alvo. Saída: pose final. Exponha amplitude, frequência e limite de yaw. Critério: o yaw nunca passa do limite e o resultado após 1 s é o mesmo a 30 e a 144 fps.",
    "aiAdvancedPrompt": "Implemente um sistema de animação procedural aplicado sobre clipes. Entradas: pose base em espaço local, alvo em espaço de mundo, velocidade do personagem e dt em segundos. Camadas: respiração senoidal aditiva, olhar distribuído entre coluna, pescoço e cabeça com pesos que somam 1, e inclinação proporcional à aceleração lateral. Converta o alvo para o espaço do osso pai, limite yaw e pitch e suavize com alpha = 1 - exp(-k·dt). Saída: rotações em quaternions. Critério: peso 0 devolve a pose base, sem saltos quando o alvo passa por trás.",
    "aiKeywords": [
      "code-driven animation",
      "procedural animation",
      "look-at",
      "animação em tempo real",
      "oscilador",
      "ruído",
      "camada aditiva"
    ],
    "aiCaveats": [
      "Confira eixo frontal, eixo para cima e unidade (graus ou radianos) do esqueleto antes de aplicar rotações",
      "Parta da pose base a cada quadro; somar sobre a pose já modificada acumula desvio",
      "Um lerp com fator fixo por quadro muda a velocidade do movimento conforme a taxa de quadros"
    ],
    "tags": [
      "animação",
      "procedural",
      "matemática",
      "ruído",
      "game-feel"
    ],
    "references": [
      {
        "title": "Improv: A System for Scripting Interactive Actors in Virtual Worlds",
        "url": "https://mrl.cs.nyu.edu/publications/sig96-improv/sig96-improv.pdf",
        "kind": "paper",
        "sourceName": "Ken Perlin e Athomas Goldberg, SIGGRAPH 1996",
        "verified": true
      },
      {
        "title": "Control Rig in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/control-rig-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "additive-animation",
    "name": "Additive Animation",
    "ptName": "Animação aditiva",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Soma a um clipe base a diferença entre uma pose e uma pose de referência, como mira, respiração ou recuo de impacto, com peso ajustável.",
    "technicalExplanation": "Uma animação aditiva guarda, por osso, um delta em relação a uma pose de referência. Na rotação com quatérnios, delta = inverso(ref) * pose e saída = base * slerp(identidade, delta, w). Na translação, saída = base + w * (pose - ref). A escala costuma usar razão e produto. A ordem da multiplicação define o referencial do delta e precisa ser a mesma ao extrair e ao aplicar. Com w = 1 e base igual à referência, a saída reproduz a pose original. O delta pode ser medido no espaço local de cada osso ou no espaço do modelo. O segundo mantém a direção da mira quando o tronco base está inclinado. O custo cresce linearmente com o número de ossos e de camadas.",
    "howItWorks": "Primeiro escolha a pose de referência, em geral o primeiro quadro do clipe ou a pose neutra da qual ele foi criado. Depois subtraia a referência de cada quadro, offline ou na carga. Em execução, avalie a animação base, amostre o delta e aplique com o peso da camada. Exemplo em um eixo da coluna: referência 10°, pose de mira 30°, delta +20°. Se a corrida deixa a coluna em 45° e o peso é 0,5, o resultado é 45 + 0,5 × 20 = 55°. Uma máscara por osso limita o efeito, por exemplo à coluna e aos braços, enquanto as pernas seguem a base.",
    "problemsSolved": [
      "Como fazer o personagem mirar enquanto anda, corre ou agacha sem animar cada combinação?",
      "Como adicionar um tranco de impacto sem interromper a animação atual?",
      "Como somar respiração ou inclinação a vários clipes já prontos?"
    ],
    "whenToUse": [
      "Camadas sutis ou direcionais sobre locomoção, como mira, inclinação e respiração",
      "Reações curtas que devem preservar o movimento de baixo",
      "Quando um mesmo ajuste precisa valer para várias animações base"
    ],
    "whenNotToUse": [
      "Ações de corpo inteiro que devem substituir a base, como cair ou escalar",
      "Quando a mão ou o pé precisa atingir um ponto exato no mundo, caso para IK",
      "Bases com poses muito distantes da referência, onde o delta distorce o corpo"
    ],
    "advantages": [
      "Reduz o número de clipes combinados a produzir",
      "O peso permite dosar e transicionar o efeito em execução",
      "Várias camadas podem ser empilhadas sobre a mesma base"
    ],
    "limitations": [
      "Referência errada soma a pose duas vezes e torce o esqueleto",
      "Delta em espaço local faz a mira desviar quando o tronco base gira ou se inclina",
      "A soma não respeita limites de junta nem contatos, e braços podem atravessar o corpo",
      "Clipes com rigs ou proporções diferentes podem gerar translações inválidas"
    ],
    "applications": [
      "Mira em jogos de tiro",
      "Reação a dano",
      "Respiração e fadiga em idle",
      "Inclinação em curvas",
      "Pose de dedos e expressões sobre um clipe base"
    ],
    "aiBasicPrompt": "Implemente animação aditiva de um esqueleto. Entradas: pose base, pose de referência, pose aditiva (rotação em quatérnio e translação por osso) e peso de 0 a 1. Saída: pose final. Critério: com peso 0 a saída é a base; com peso 1 e base igual à referência, é a pose aditiva.",
    "aiAdvancedPrompt": "Implemente uma camada aditiva por osso. Entradas: pose base, referência, pose aditiva, peso global e máscara por osso. Extraia delta_q = conjugado(ref_q) * pose_q e delta_t = pose_t - ref_t. Aplique base_q * slerp(identidade, delta_q, w) e base_t + w * delta_t, com w = peso * máscara, escolhendo o caminho curto do quatérnio e normalizando o resultado. Saída: pose local. Critérios: ossos com máscara 0 ficam idênticos à base, erro menor que 1e-6 na reconstrução com base igual à referência e nenhuma alocação por quadro.",
    "aiCaveats": [
      "Agentes costumam somar quatérnios componente a componente; a rotação delta se compõe por multiplicação",
      "Confira a convenção (x,y,z,w) e a ordem da multiplicação da biblioteca usada",
      "Não aplique o delta sobre a saída do quadro anterior, pois o desvio acumula; parta sempre da base avaliada"
    ],
    "technologies": [
      "Unreal Engine",
      "Unity",
      "ozz-animation"
    ],
    "libraries": [
      {
        "name": "ozz-animation",
        "ecosystem": "C++",
        "url": "https://guillaumeblanc.github.io/ozz-animation/"
      }
    ],
    "languages": [
      "C++",
      "C#",
      "JavaScript"
    ],
    "codeExample": "// Rotações em um eixo (Z) como quatérnios [x, y, z, w]\nconst rotZ = (deg) => {\n  const h = (deg * Math.PI) / 360;\n  return [0, 0, Math.sin(h), Math.cos(h)];\n};\nconst mul = ([ax, ay, az, aw], [bx, by, bz, bw]) => [\n  aw * bx + ax * bw + ay * bz - az * by,\n  aw * by - ax * bz + ay * bw + az * bx,\n  aw * bz + ax * by - ay * bx + az * bw,\n  aw * bw - ax * bx - ay * by - az * bz,\n];\nconst conj = ([x, y, z, w]) => [-x, -y, -z, w];\n// nlerp da identidade até o delta, pelo caminho curto\nconst scale = (q, t) => {\n  const s = q[3] < 0 ? -1 : 1;\n  const r = q.map((c, i) => (i === 3 ? 1 - t : 0) + s * c * t);\n  const n = Math.hypot(...r);\n  return r.map((c) => c / n);\n};\nconst delta = mul(conj(rotZ(10)), rotZ(30)); // referência 10°, mira 30°\nconst out = mul(rotZ(45), scale(delta, 0.5));\nconst angle = (2 * Math.atan2(out[2], out[3]) * 180) / Math.PI;\nconsole.assert(Math.abs(angle - 55) < 1e-9, angle);\n// Eixos distintos: base = referência e peso 1 devem devolver a pose; pega ordem trocada\nconst refX = [Math.SQRT1_2, 0, 0, Math.SQRT1_2]; // 90° em X\nconst back = mul(refX, scale(mul(conj(refX), rotZ(30)), 1));\nconsole.assert(back.every((c, i) => Math.abs(c - rotZ(30)[i]) < 1e-9), back);\nconsole.log(angle.toFixed(2));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "additive layer",
      "delta pose",
      "reference pose",
      "aim offset",
      "bone mask",
      "mesh space additive"
    ],
    "tags": [
      "animação",
      "matemática",
      "game-feel"
    ],
    "references": [
      {
        "title": "ozz-animation: Additive blending sample",
        "url": "https://guillaumeblanc.github.io/ozz-animation/samples/additive/",
        "kind": "docs",
        "sourceName": "ozz-animation",
        "verified": true
      },
      {
        "title": "Unity Manual: Animation Layers",
        "url": "https://docs.unity3d.com/Manual/AnimationLayers.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Unreal Engine: Aim Offset",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/aim-offset-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "ragdoll",
    "name": "Ragdoll Physics",
    "ptName": "Física de ragdoll",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Troca a animação por keyframes por corpos rígidos ligados por juntas com limites, para o personagem cair e reagir a gravidade e impactos conforme a simulação.",
    "technicalExplanation": "O personagem vira uma árvore de corpos rígidos, em geral cápsulas e caixas nos ossos principais, ligados por juntas. Cada junta prende as posições e limita a rotação relativa: swing (cone de abertura) e twist (torção no eixo do osso). Enquanto o ragdoll está ativo, o fluxo se inverte: a física escreve a transformação dos ossos e o skinning a segue. Ossos sem corpo, como dedos, mantêm a pose local. O solver aproxima as restrições por iterações, então o custo cresce com corpos, juntas, contatos e iterações. Na passagem, cada corpo precisa herdar posição, rotação e velocidade da animação, senão o personagem para no ar antes de cair. Uma variante leve usa partículas com integração de Verlet e restrições de distância, descrita por Jakobsen.",
    "howItWorks": "1. Antes de rodar, crie um corpo por osso principal, com massa e forma de colisão, e uma junta com limites para cada par pai e filho. 2. Durante a animação, os corpos seguem os ossos em modo cinemático. 3. No impacto ou na morte, passe-os a dinâmicos com a pose atual e a velocidade de dois quadros: um quadril que andou 2 cm em 1/60 s sai a 1,2 m/s. 4. Aplique o impulso do golpe no corpo atingido. 5. A cada passo, o solver aplica gravidade, contatos e juntas. 6. Copie as transformações dos corpos para os ossos. 7. Para levantar, misture a pose final com uma animação de levantar.",
    "problemsSolved": [
      "Como fazer um personagem cair de um jeito diferente conforme o golpe e o terreno?",
      "Como evitar que o corpo derrubado atravesse escadas, rampas e objetos?"
    ],
    "whenToUse": [
      "Morte, nocaute ou queda em que o jogador perde o controle do personagem",
      "Corpos inertes que ainda podem ser empurrados, arrastados ou atingidos",
      "Cenários variados demais para animar cada queda à mão"
    ],
    "whenNotToUse": [
      "Quedas com atuação ou enquadramento exato, como em cinemáticas",
      "Personagem que precisa manter equilíbrio ou intenção, caso de physical animation com motores nas juntas",
      "Multidões distantes, onde uma animação pronta custa menos"
    ],
    "advantages": [
      "Reage à direção do impacto e à geometria do cenário",
      "Dispensa uma animação para cada tipo de queda",
      "Reaproveita o skeleton e o skinning do personagem"
    ],
    "limitations": [
      "Sem motores, o corpo não tem tônus e cai como boneco",
      "Limites mal orientados dobram joelho e cotovelo ao contrário, e os eixos de swing e twist mudam entre engines",
      "Grandes razões de massa, poucas iterações ou corpos sobrepostos no início causam tremor e explosões",
      "Partes rápidas e finas atravessam paredes sem detecção contínua de colisão"
    ],
    "applications": [
      "Morte e nocaute de personagens em jogos",
      "Atropelamentos e quedas em escadas ou penhascos",
      "Bonecos de teste em simulações interativas de impacto",
      "Corpos arrastados ou carregados pelo jogador"
    ],
    "technologies": [
      "Unreal Engine Physics Asset",
      "Unity Character Joint"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C++",
      "C#"
    ],
    "codeExample": "// Perna em 2D: quadril, joelho, pé. Verlet com restrições de distância.\nconst L = 0.45, dt = 1 / 60, g = -9.81;\nconst p = [[0, 1], [0.1, 0.56], [0.1, 0.11]];\n// posição anterior = pose do quadro anterior: a animação vira velocidade inicial\nconst prev = p.map(([x, y]) => [x - 1.2 * dt, y]);\n// joelho dobra até sobrar 30 graus internos: distância mínima quadril-pé\nconst minHipFoot = L * Math.sqrt(2 - 2 * Math.cos(Math.PI / 6));\nfunction solve(a, b, len, onlyMin) {\n  const dx = p[b][0] - p[a][0], dy = p[b][1] - p[a][1];\n  const d = Math.hypot(dx, dy);\n  if (onlyMin && d >= len) return;\n  const k = (d - len) / d / 2;\n  p[a][0] += dx * k; p[a][1] += dy * k;\n  p[b][0] -= dx * k; p[b][1] -= dy * k;\n}\nfor (let f = 0; f < 120; f++) {\n  p.forEach((q, i) => {\n    const [x, y] = q;\n    q[0] += x - prev[i][0];\n    q[1] += y - prev[i][1] + g * dt * dt;\n    prev[i] = [x, y];\n  });\n  for (let it = 0; it < 20; it++) {\n    solve(0, 1, L); solve(1, 2, L); solve(0, 2, minHipFoot, true);\n    p.forEach((q) => { q[1] = Math.max(q[1], 0); });\n  }\n}\nconst dist = (a, b) => Math.hypot(p[a][0] - p[b][0], p[a][1] - p[b][1]);\nconsole.assert(Math.abs(dist(0, 1) - L) < 0.01, \"fêmur esticou\");\nconsole.assert(dist(0, 2) > minHipFoot - 0.01, \"joelho passou do limite\");\nconsole.log(dist(0, 1).toFixed(3), dist(1, 2).toFixed(3), dist(0, 2).toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um ragdoll para meu personagem: um corpo rígido por osso principal, juntas com limites de swing e twist, ativação no impacto herdando pose e velocidade da animação. Teste: ao ativar, a pose não salta e joelhos e cotovelos não invertem.",
    "aiAdvancedPrompt": "Implemente um ragdoll na engine que eu indicar. Entradas: skeleton, pose atual e anterior, dt, ponto e impulso do golpe. Saídas: transformações dos ossos a cada quadro. Parâmetros: forma e massa de cada corpo, limites de swing e twist por junta, iterações do solver, colisão entre corpos vizinhos desligada, detecção contínua nas partes rápidas. Ative herdando velocidade linear e angular. Critérios: no primeiro quadro nenhum osso se move além do que a velocidade explica; nenhum limite é excedido por mais de 5 graus; após 5 s em repouso os corpos dormem sem tremer.",
    "aiKeywords": [
      "ragdoll",
      "joint limits",
      "swing and twist",
      "rigid bodies",
      "physics asset",
      "character joint",
      "blend to animation"
    ],
    "aiCaveats": [
      "Converta as transformações de mundo dos corpos para o espaço local do pai antes de escrever nos ossos",
      "O eixo do corpo físico raramente coincide com o do osso: guarde o offset na criação",
      "Confira a escala em metros e as massas em kg; personagem em centímetros cai em câmera lenta ou instável",
      "A cápsula de movimento do personagem precisa parar de colidir com o próprio ragdoll"
    ],
    "tags": [
      "animação",
      "física",
      "simulação",
      "colisão",
      "game-feel"
    ],
    "references": [
      {
        "title": "Advanced Character Physics",
        "url": "https://www.gamedeveloper.com/programming/advanced-character-physics",
        "kind": "article",
        "sourceName": "Game Developer (Thomas Jakobsen)",
        "verified": true
      },
      {
        "title": "Character Joint component reference",
        "url": "https://docs.unity3d.com/Manual/class-CharacterJoint.html",
        "kind": "docs",
        "sourceName": "Unity Manual",
        "verified": true
      },
      {
        "title": "Physics Constraint Reference in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/physics-constraint-reference-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "physical-animation",
    "name": "Physical Animation",
    "ptName": "Animação física",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Corpos rígidos simulados seguem a pose da animação por motores nas juntas, para o personagem reagir a golpes e tropeços sem perder o movimento autorado.",
    "technicalExplanation": "A animação deixa de escrever os ossos direto e vira alvo de um boneco de corpos rígidos. Cada junta tem um motor, em geral um controlador PD: torque = kp*(alvo - ângulo) - kd*velocidade. kp puxa para a pose e kd amortece. Para uma junta isolada com inércia I, o amortecimento crítico é kd = 2*√(kp*I). Um torque externo constante τ deixa erro residual τ/kp, por isso o braço cede sob a gravidade. Ganhos altos com passo grande divergem no PD explícito; o Stable PD calcula o torque com o estado previsto do próximo passo. O limite de torque define quanto um impacto consegue vencer o motor. É diferente do ragdoll puro, que não persegue pose nenhuma.",
    "howItWorks": "1) Crie corpos rígidos e juntas com limites para os ossos que vão reagir. 2) A cada passo de física, amostre a animação e converta cada osso em rotação alvo. 3) O motor calcula o torque e o limita. 4) O solver resolve contatos, juntas e impactos. 5) A malha segue os corpos. No golpe, reduza kp na região atingida e recupere em rampa. Exemplo: I = 0,5 kg*m² e kp = 200 N*m/rad dão kd = 20. Um erro de 0,3 rad gera 60 N*m. Sob torque de gravidade de 10 N*m, a junta para a 0,05 rad do alvo.",
    "problemsSolved": [
      "Como fazer o personagem reagir ao ponto e à força do golpe sem animar cada caso?",
      "Como deixar o corpo tropeçar ou ceder sem virar um boneco mole?"
    ],
    "whenToUse": [
      "Reações a impactos com direção e intensidade variáveis",
      "Contato físico entre personagens ou com objetos pesados",
      "Transição entre animação, queda e recuperação"
    ],
    "whenNotToUse": [
      "Cinemáticas e golpes que exigem pose e tempo exatos",
      "Multidões grandes ou personagens distantes, onde o ganho visual não paga o custo",
      "Só balanço de cauda, mochila ou gordura, que um spring-damper resolve"
    ],
    "advantages": [
      "Reações variam com o impacto sem clipes novos",
      "Preserva o estilo do clipe enquanto os motores dominam",
      "Força ajustável por parte do corpo"
    ],
    "limitations": [
      "Motores só nas juntas não garantem equilíbrio; manter em pé costuma exigir força externa na pelve ou um controlador de balanço",
      "Ganhos altos com passo grande causam tremor ou explosão",
      "Há atraso em movimentos rápidos, e pés deslizam ou afundam",
      "Alvo no espaço errado (mundo, componente ou pai) torce as juntas"
    ],
    "applications": [
      "Reação a tiros e socos em jogos de ação",
      "Esbarrões em jogos de esporte",
      "Personagens cambaleantes em jogos de física",
      "Robôs e humanoides simulados seguindo captura de movimento"
    ],
    "technologies": [
      "Unreal Engine",
      "PD control",
      "Rigid body physics"
    ],
    "libraries": [
      {
        "name": "Unreal PhysicalAnimationComponent",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/UPhysicalAnimationComponent"
      }
    ],
    "languages": [
      "C++",
      "C#",
      "JavaScript"
    ],
    "codeExample": "const inertia = 0.5;                 // kg*m^2\nconst kp = 200;                      // N*m/rad\nconst kd = 2 * Math.sqrt(kp * inertia); // amortecimento crítico\nconst maxTorque = 80;                // N*m\nconst gravityTorque = -10;           // N*m, constante para simplificar\nconst dt = 1 / 240;                  // s\n\nfunction step(joint, target) {\n  const pd = kp * (target - joint.angle) - kd * joint.velocity;\n  const motor = Math.max(-maxTorque, Math.min(maxTorque, pd));\n  joint.velocity += ((motor + gravityTorque) / inertia) * dt;\n  joint.angle += joint.velocity * dt;\n}\n\nconst target = 1.0; // ângulo vindo da animação, em rad\nconst joint = { angle: 1.0, velocity: -6 }; // acabou de levar um golpe\nlet worst = 0;\nfor (let i = 0; i < 480; i++) {\n  step(joint, target);\n  worst = Math.max(worst, Math.abs(target - joint.angle));\n}\nconst rest = target - joint.angle;\nconsole.assert(worst > 0.1, \"o golpe deveria desviar a junta\");\nconsole.assert(Math.abs(rest - 10 / kp) < 1e-3, \"erro final = torque da gravidade / kp\");\nconsole.log(worst.toFixed(3), rest.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente uma junta de 1 eixo movida por motor PD que segue um ângulo animado. Entradas: alvo, kp, kd, inércia, torque máximo, dt. Saída: ângulo por passo. Critério: após um impulso, volta a menos de 0,01 rad do alvo em 2 s.",
    "aiAdvancedPrompt": "Implemente physical animation para um tronco com braços. Entradas: pose animada por frame, hierarquia de corpos com massas e limites, kp, kd e torque máximo por junta, impulsos com ponto e vetor. Use passo fixo, rotações alvo no espaço do pai com quaternion pelo caminho mais curto, e reduza kp na cadeia atingida com recuperação em rampa configurável. Saída: transformações dos ossos. Critérios: sem golpe, erro angular médio abaixo de 5 graus; com golpe, desvio visível e retorno ao alvo; nenhum NaN em 10.000 passos.",
    "aiKeywords": [
      "active ragdoll",
      "PD controller",
      "powered ragdoll",
      "physical animation",
      "stable PD",
      "joint motor",
      "hit reaction"
    ],
    "aiCaveats": [
      "Não interpole ângulos de Euler; use quaternion de erro e inverta o sinal se w < 0",
      "Confira se o motor recebe o alvo no espaço local da junta e em radianos ou graus",
      "Em motores de física com drive próprio, kp e kd podem ter unidades diferentes das do torque PD ou serem escalados pela massa",
      "Rode em passo fixo; dt variável muda a rigidez aparente"
    ],
    "tags": [
      "animação",
      "física",
      "simulação",
      "colisão",
      "game-feel"
    ],
    "references": [
      {
        "title": "Stable Proportional-Derivative Controllers",
        "url": "https://www.cc.gatech.edu/%7Eturk/my_papers/stable_pd.pdf",
        "kind": "paper",
        "sourceName": "Tan, Liu e Turk (Georgia Tech)",
        "verified": true
      },
      {
        "title": "UPhysicalAnimationComponent",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/API/Runtime/Engine/UPhysicalAnimationComponent",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "facial-animation",
    "name": "Facial Animation",
    "ptName": "Animação facial",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Anima expressões, fala e emoção de um rosto com controles de um rig (blendshapes e ossos), dirigidos à mão, por áudio ou por captura de performance.",
    "technicalExplanation": "O rosto é controlado por um vetor de pesos por quadro. No modelo de blendshapes, cada vértice vale v = b0 + Σ wk (bk - b0): b0 é a face neutra, bk é um alvo esculpido ou capturado e wk costuma ficar entre 0 e 1. O custo cresce com vértices afetados vezes alvos ativos. Ossos cuidam bem de mandíbula, olhos e pescoço. O FACS dá um vocabulário anatômico: cada Action Unit (AU) descreve um movimento visível, como AU12 (puxar o canto da boca). Na fala, fonemas viram visemas, as formas visíveis da boca. Vários fonemas dividem um visema (p, b, m fecham os lábios). Os visemas se sobrepõem no tempo (coarticulação).",
    "howItWorks": "1) Monte o rig: face neutra, alvos por AU ou expressão e ossos de mandíbula e olhos. 2) Gere curvas de peso: animador, solver sobre vídeo ou pontos capturados, ou alinhamento de fonemas do áudio. 3) Na fala, converta fonemas em visemas e faça as curvas se sobreporem. 4) Some a camada de emoção, piscadas e direção do olhar. 5) A cada quadro, combine os pesos e deforme a malha. Exemplo: canto da boca em y = 0 cm, alvo de sorriso em y = 0,8 cm. Com w = 0,5, o vértice vai a 0 + 0,5 × 0,8 = 0,4 cm.",
    "problemsSolved": [
      "Como faço a boca de um personagem acompanhar um áudio de fala?",
      "Como passo as expressões de um ator para um rosto digital?",
      "Como faço um NPC sorrir ou franzir a testa sem esculpir cada quadro?"
    ],
    "whenToUse": [
      "Diálogos e cinemáticas com o rosto em close",
      "Avatares que falam com voz gravada ou sintetizada",
      "Personagens que precisam reagir com emoção legível"
    ],
    "whenNotToUse": [
      "Personagens distantes ou em multidão, em que o rosto ocupa poucos pixels",
      "Estilos em que trocar texturas de boca e olhos já comunica a expressão"
    ],
    "advantages": [
      "Pesos têm significado e o animador pode corrigir as curvas",
      "Rigs com os mesmos nomes de controle permitem reaproveitar animação",
      "Camadas de fala, emoção e olhar podem ser editadas separadamente"
    ],
    "limitations": [
      "Somar alvos que movem a mesma região exagera a deformação e exige formas corretivas",
      "A interpolação linear desloca vértices em linha reta e não gira pálpebra nem mandíbula em arco",
      "Cada alvo guarda deltas por vértice, e a memória cresce com malhas densas e centenas de formas",
      "Alvos dependem da ordem dos vértices: mudar a topologia invalida as formas"
    ],
    "applications": [
      "Cinemáticas e diálogos em jogos",
      "Captura facial para cinema e VFX",
      "Avatares e assistentes virtuais",
      "Dublagem com lip sync em vários idiomas"
    ],
    "aiBasicPrompt": "Anime um rosto com blendshapes a partir de uma lista de fonemas com tempos. Mapeie fonemas para visemas, faça transições suaves e devolva os pesos por quadro a 60 fps, sempre entre 0 e 1. Verifique que p, b e m fecham os lábios.",
    "aiAdvancedPrompt": "Implemente um controlador facial. Entradas: nomes dos alvos do rig, fonemas com início e fim em segundos, curva de emoção por AU e alvo de olhar. Saídas: pesos por quadro e rotação de olhos e mandíbula. Use camadas separadas para fala, emoção e piscada, com antecipação e sobreposição de visemas como parâmetros. Defina qual camada vence na região da boca. Critérios: pesos entre 0 e 1, lábios fechados em p, b e m mesmo sorrindo, e resultado igual a 30 e 60 fps nos mesmos instantes.",
    "aiCaveats": [
      "Nomes e quantidade de alvos variam entre rigs; leia os do modelo antes de mapear",
      "Trocar de visema a cada fonema sem sobreposição faz a boca tremer",
      "Tempos de áudio em ms ou amostras precisam virar segundos antes de amostrar as curvas",
      "Confira se os morph targets do arquivo são deltas ou posições absolutas"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "glTF morph targets"
    ],
    "libraries": [
      {
        "name": "three.js",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/Mesh.html"
      }
    ],
    "languages": [
      "JavaScript",
      "C++",
      "Python"
    ],
    "codeExample": "// Lip sync: fonemas -> visemas -> vértices (blendshapes delta)\nconst viseme = { p: 'PP', b: 'PP', m: 'PP', a: 'AA', o: 'OH' };\n// Delta em cm de um vértice do lábio inferior (eixo y)\nconst delta = { PP: 0.1, AA: -1.2, OH: -0.8 };\nconst track = [ // fonema e instante do pico, em segundos\n  { ph: 'm', t: 0.00 },\n  { ph: 'a', t: 0.10 },\n  { ph: 'p', t: 0.25 },\n];\n\nfunction weights(time) {\n  const i = track.findIndex((k) => k.t >= time);\n  if (i <= 0) {\n    const k = i === 0 ? track[0] : track[track.length - 1];\n    return { [viseme[k.ph]]: 1 };\n  }\n  const a = track[i - 1];\n  const b = track[i];\n  const u = (time - a.t) / (b.t - a.t);\n  const s = u * u * (3 - 2 * u); // transição suave\n  const w = {};\n  w[viseme[a.ph]] = 1 - s;\n  w[viseme[b.ph]] = (w[viseme[b.ph]] || 0) + s;\n  return w;\n}\n\nconst lipY = (neutral, w) =>\n  Object.entries(w).reduce((y, [v, wk]) => y + wk * delta[v], neutral);\n\nconst y = lipY(2, weights(0.05));\nconsole.assert(Math.abs(y - 1.45) < 1e-9, 'meio caminho entre PP e AA');\nconsole.assert(weights(0.25).PP === 1, 'lábios fechados no pico do p');\nconsole.log(weights(0.05), y.toFixed(2));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "FACS",
      "lip sync",
      "visemes",
      "blendshapes",
      "action units",
      "coarticulation",
      "facial rig",
      "performance capture"
    ],
    "tags": [
      "animação",
      "malhas",
      "geometria",
      "game-feel",
      "cinematografia"
    ],
    "references": [
      {
        "title": "Practice and Theory of Blendshape Facial Models",
        "url": "https://scribblethink.org/Work/Pdfs/blendshapes_MAIN.pdf",
        "kind": "paper",
        "sourceName": "Lewis et al., Eurographics STAR 2014",
        "verified": true
      },
      {
        "title": "JALI: An Animator-Centric Viseme Model for Expressive Lip Synchronization",
        "url": "https://dgp.toronto.edu/~elf/JALISIG16.pdf",
        "kind": "paper",
        "sourceName": "Edwards et al., SIGGRAPH 2016",
        "verified": true
      },
      {
        "title": "Facial Action Coding System",
        "url": "https://www.paulekman.com/facial-action-coding-system/",
        "kind": "article",
        "sourceName": "Paul Ekman Group",
        "verified": true
      }
    ]
  },
  {
    "slug": "blend-shapes",
    "name": "Blend Shapes",
    "ptName": "Formas de Mistura (Morph Targets)",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Deforma uma malha somando à pose neutra os deslocamentos de vértices de várias formas esculpidas, cada uma controlada por um peso.",
    "technicalExplanation": "Cada alvo guarda um delta por vértice: d_i = alvo_i - base. A malha final é v = base + soma(w_i * d_i). O modelo é linear nos pesos: com um só alvo, cada vértice anda em linha reta, então uma pálpebra ou uma mandíbula que deveria girar corta caminho por dentro do volume. Alvos que mexem nos mesmos vértices se somam e podem exagerar a deformação; a correção usual é um shape corretivo ativado pela combinação, por exemplo com peso w1 * w2. Base e alvos precisam ter a mesma contagem e ordem de vértices. O custo cresce com vértices × alvos ativos, e a memória com vértices × alvos × atributos (posição, normal, tangente) quando os deltas são densos.",
    "howItWorks": "1. Modele a malha neutra. 2. Duplique e mova vértices para criar cada expressão, sem adicionar nem remover vértices. 3. Grave delta = expressão - neutro. 4. Anime um peso por alvo, em geral entre 0 e 1. 5. A cada frame, some os deltas ponderados à base, na CPU ou no vertex shader, antes do skinning. Exemplo: vértice neutro (0, 1, 0), sorriso com delta (0.2, 0.1, 0) e peso 0.5, mandíbula com delta (0, -0.5, 0) e peso 0.4. Resultado: (0.1, 0.85, 0).",
    "problemsSolved": [
      "Como faço um personagem sorrir, piscar e falar sem criar um osso para cada músculo?",
      "Como passo suavemente de uma forma de malha para outra com a mesma topologia?",
      "Como corrijo o cotovelo ou o ombro que murcha quando o esqueleto dobra?"
    ],
    "whenToUse": [
      "Expressões faciais e visemas de fala, em que a forma precisa ser controlada por um artista.",
      "Correções de deformação sobre uma malha animada por esqueleto.",
      "Variações de forma do mesmo modelo, como tipos de rosto ou corpo em um editor de personagem."
    ],
    "whenNotToUse": [
      "Rotações amplas de membros: a interpolação linear encurta o volume, e ossos resolvem melhor.",
      "Mudanças de topologia, como fraturar ou criar geometria.",
      "Muitos alvos densos em malhas grandes com orçamento de memória curto."
    ],
    "advantages": [
      "Com um alvo em peso 1 e os demais em 0, o resultado é a forma esculpida.",
      "Os pesos são controles com significado e fáceis de animar ou capturar.",
      "A conta é uma soma por vértice, simples de paralelizar na GPU."
    ],
    "limitations": [
      "Trajetória reta entre formas: arcos como o da pálpebra atravessam o globo ocular sem shapes intermediários.",
      "Somar alvos que afetam a mesma região gera exagero e exige shapes corretivos.",
      "Se o exportador reordenar ou dividir vértices de forma diferente entre base e alvo, os deltas vão para os vértices errados.",
      "Normais não atualizadas com os deltas deixam a iluminação presa à pose neutra."
    ],
    "applications": [
      "Animação facial em jogos e cinema",
      "Sincronia labial com visemas",
      "Captura de performance facial",
      "Criadores de avatar",
      "Corretivos de juntas em rigs de personagem"
    ],
    "aiBasicPrompt": "Implemente blend shapes em JavaScript: receba posições neutras, uma lista de alvos com a mesma contagem de vértices e um peso por alvo. Devolva base + soma(peso * (alvo - base)). Com todos os pesos 0 a saída deve ser a base; com um peso 1 e os demais 0, o alvo.",
    "aiAdvancedPrompt": "Implemente morph targets no vertex shader. Entradas: malha base, deltas de posição e normal por alvo, pesos por frame. Pré-calcule os deltas, guarde-os em textura indexada por vértice e alvo e envie à GPU só os alvos com |peso| > 0.001, até um limite N configurável. Some posição e normal, renormalize a normal e aplique o skinning depois. Valide: pesos zero reproduzem a base; um peso 1 bate com o alvo dentro de 1e-4; base e alvo com contagens diferentes geram erro; informe a memória usada pelos deltas em bytes.",
    "aiCaveats": [
      "Confira se o dado importado é posição absoluta ou delta. O glTF guarda deslocamentos; somar uma posição absoluta duplica a malha.",
      "Aplique os morphs no espaço local da malha, antes do skinning.",
      "Base e alvos precisam da mesma ordem de vértices, mesmo após otimização ou compressão da malha.",
      "Não limite os pesos a 0..1 sem checar o asset: alguns rigs usam valores fora do intervalo."
    ],
    "technologies": [
      "glTF",
      "Blender",
      "GPU"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "const base = [0, 1, 0, 1, 1, 0]; // 2 vértices (x, y, z)\nconst targets = {\n  smile: [0.2, 0.1, 0, -0.2, 0.1, 0], // deltas = expressão - neutro\n  jawOpen: [0, -0.5, 0, 0, -0.5, 0],\n};\n\nfunction blend(weights) {\n  const out = base.slice();\n  for (const [name, w] of Object.entries(weights)) {\n    if (w === 0) continue; // alvo inativo não custa nada\n    const delta = targets[name];\n    for (let i = 0; i < out.length; i++) out[i] += w * delta[i];\n  }\n  return out;\n}\n\nconst v = blend({ smile: 0.5, jawOpen: 0.4 });\nconsole.assert(Math.abs(v[0] - 0.1) < 1e-9, \"x do vértice 0\");\nconsole.assert(Math.abs(v[1] - 0.85) < 1e-9, \"y do vértice 0\");\nconsole.assert(Math.abs(v[3] - 0.9) < 1e-9, \"x do vértice 1\");\nconsole.log(v.map((n) => n.toFixed(2)).join(\" \"));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "morph targets",
      "shape keys",
      "blend shapes",
      "vertex deltas",
      "facial animation",
      "corrective shapes",
      "visemes"
    ],
    "tags": [
      "animação",
      "malhas",
      "geometria",
      "gpu"
    ],
    "references": [
      {
        "title": "Practice and Theory of Blendshape Facial Models",
        "url": "https://scribblethink.org/Work/Pdfs/blendshapes_MAIN.pdf",
        "kind": "paper",
        "sourceName": "Eurographics 2014 STAR (scribblethink.org)",
        "verified": true
      },
      {
        "title": "glTF 2.0 Specification",
        "url": "https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "DirectX 10 Blend Shapes: Breaking the Limits",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-i-geometry/chapter-3-directx-10-blend-shapes-breaking-limits",
        "kind": "article",
        "sourceName": "NVIDIA GPU Gems 3",
        "verified": true
      }
    ]
  },
  {
    "slug": "eye-shading",
    "name": "Eye Shading",
    "ptName": "Sombreamento de olhos",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Material de olho em camadas: córnea lisa que refrata a vista, íris recuada com paralaxe, limbo escurecido e esclera com espalhamento subsuperficial.",
    "technicalExplanation": "O olho tem duas superfícies visuais. Por fora, a córnea é um domo transparente e muito liso, que gera o reflexo nítido e úmido. Por dentro, a íris fica recuada. O raio de vista se curva na córnea pela lei de Snell, sin(t) = sin(i) / n, com n perto de 1.4 (padrão do Eye IOR no HDRP), e só então atinge o plano da íris. O deslocamento da textura é d · tan(t), em que d é a profundidade da íris. Sem a refração, a paralaxe fica exagerada em ângulos rasantes. O limbo é a borda escurecida entre córnea e esclera e precisa de transição suave. A esclera é opaca, menos lisa que a córnea, e usa espalhamento subsuperficial para não parecer plástico.",
    "howItWorks": "1. Uma máscara separa íris e esclera e define a faixa do limbo. 2. Na região da córnea, refrate o vetor de vista pela normal lisa do domo. 3. Intersecte o raio com o plano da íris e amostre a textura no ponto atingido. Exemplo: vista a 30°, n = 1.4 e d = 2 mm. O ângulo refratado é cerca de 20.9° e o deslocamento é 0.765 mm, contra 1.155 mm sem refração. 4. Escureça o anel do limbo. 5. Ilumine íris e esclera com difuso e espalhamento subsuperficial. 6. Some o especular da córnea usando a normal externa, sem refração. Cáusticas na íris são um refinamento opcional.",
    "problemsSolved": [
      "Por que os olhos do meu personagem parecem bolas de plástico com a íris pintada por cima?",
      "Como faço a íris parecer funda quando a câmera gira em volta do rosto?"
    ],
    "whenToUse": [
      "Close-ups de personagens em cinemáticas, diálogos e criadores de avatar.",
      "Rostos realistas em que o olhar precisa responder à luz e ao ângulo da câmera."
    ],
    "whenNotToUse": [
      "Personagens distantes ou multidões, em que o olho ocupa poucos pixels.",
      "Estilos cartoon com olhos planos pintados, em que a refração distorce o desenho."
    ],
    "advantages": [
      "Dá profundidade à íris sem modelar geometria interna detalhada.",
      "Separa controles de córnea, íris, limbo e esclera para ajuste artístico.",
      "O reflexo externo continua estável enquanto a íris se desloca por paralaxe."
    ],
    "limitations": [
      "Misturar vetores em espaço de mundo, objeto e tangente faz a íris deslizar quando o olho gira.",
      "Profundidade da íris em unidade errada para a escala do modelo afunda demais ou achata a íris.",
      "O plano da íris é uma aproximação e quebra em ângulos quase de perfil, onde a textura estica.",
      "O shader depende da geometria e do layout de UV, e trocar a malha costuma exigir refazer máscaras."
    ],
    "applications": [
      "Rostos de protagonistas em jogos.",
      "Humanos digitais em tempo real.",
      "Avatares em aplicações web 3D.",
      "Filmes de animação e efeitos visuais."
    ],
    "technologies": [
      "Unity HDRP",
      "Unreal Engine",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "HDRP Eye Shader",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@14.0/manual/eye-shader.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Ray from camera bends at the cornea, then hits a flat iris plane.\n// z is the eye axis; the camera looks toward -z.\nconst ior = 1.4;\nconst depthMm = 2; // cornea point to iris plane (example value)\nconst dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\n\nfunction refract(i, n, eta) {\n  const c = -dot(n, i);\n  const k = 1 - eta * eta * (1 - c * c);\n  const s = eta * c - Math.sqrt(k);\n  return i.map((v, j) => eta * v + s * n[j]);\n}\n\nfunction irisOffset(dir) {\n  const t = depthMm / -dir[2];\n  return dir[0] * t;\n}\n\nconst a = Math.PI / 6; // 30 degrees\nconst incident = [Math.sin(a), 0, -Math.cos(a)];\nconst normal = [0, 0, 1];\nconst bent = refract(incident, normal, 1 / ior);\n\nconst flat = irisOffset(incident);\nconst refracted = irisOffset(bent);\nconsole.assert(Math.abs(flat - 1.155) < 0.001, \"flat\");\nconsole.assert(Math.abs(refracted - 0.765) < 0.001, \"refracted\");\nconsole.log(flat.toFixed(3), refracted.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um shader de olho. Entradas: texturas de íris e esclera, máscara da íris, IOR 1.4 e profundidade da íris. Saída: íris com refração e paralaxe, limbo escurecido e reflexo nítido na córnea. Com vista frontal, o deslocamento da íris deve ser zero.",
    "aiAdvancedPrompt": "Implemente um material de olho em camadas. Entradas: normal do domo da córnea, eixo do olho, vetor de vista, mapas de íris e esclera, máscara, IOR (padrão 1.4), profundidade d em unidades do modelo, largura e intensidade do limbo. Calcule tudo no espaço local do olho. Refrate a vista por Snell, intersecte o plano da íris e amostre a UV deslocada. Use a normal externa no especular. Aplique espalhamento subsuperficial na esclera e na íris. Critério: a 30° e d = 2 mm o deslocamento é 0.765 mm, e a íris não desliza quando o nó do olho gira junto com a câmera.",
    "aiKeywords": [
      "cornea refraction",
      "limbus",
      "iris parallax",
      "sclera",
      "subsurface scattering",
      "eye shader",
      "wet specular"
    ],
    "aiCaveats": [
      "Confira se o refract recebe o vetor incidente apontando da câmera para a superfície e eta = 1/IOR.",
      "A profundidade da íris precisa seguir a escala do modelo. 2 mm vira 0.002 em metros.",
      "Não aplique a UV refratada ao reflexo especular nem à máscara do contorno externo."
    ],
    "tags": [
      "shaders",
      "materiais",
      "óptica",
      "renderização",
      "animação"
    ],
    "references": [
      {
        "title": "Eye (HDRP 14.0)",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@14.0/manual/master-stack-eye.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Eye Shader (HDRP 14.0)",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@14.0/manual/eye-shader.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Shading Models in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/shading-models-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "skin-shading",
    "name": "Skin Shading",
    "ptName": "Sombreamento de pele",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Material de pele humana que combina espalhamento subsuperficial, especular de dois lobos e detalhe de poros para evitar a aparência de plástico.",
    "technicalExplanation": "A pele é um material em camadas. Uma parte pequena da luz reflete na película oleosa da superfície, sem cor, com F0 ≈ 0.028 (IOR 1.4). O resto entra, se espalha e sai em outro ponto, com vermelho indo mais longe que verde e azul. O material separa as duas parcelas. O especular usa uma BRDF de microfacetas, muitas vezes com dois lobos: D = (1 - m)·D(r0) + m·D(r1), um largo e um fechado. O difuso passa pelo espalhamento subsuperficial com um perfil por canal. A energia refletida no especular deve sair do difuso. Poros e rugas entram por normal maps e rugosidade que variam pela face.",
    "howItWorks": "1) Prepare albedo, normal, micro-normal de poros, rugosidade e espessura. 2) Combine a normal base com a micro-normal repetida em alta frequência. 3) Calcule o especular com F0 0.028 e dois lobos. Com rugosidade 0.6 e 0.3, peso 0.2 no fechado e H = N, D vale 0.8·2.46 + 0.2·39.3 ≈ 9.82. 4) Calcule o difuso, descontando a energia do especular. 5) Borre a irradiância difusa conforme o perfil de espalhamento, em espaço de textura ou de tela. 6) Some transmissão em partes finas, como orelhas, e depois o especular sem borrar.",
    "problemsSolved": [
      "Por que o rosto do meu personagem parece plástico ou cera?",
      "Como fazer a pele ter brilho suave e, ao mesmo tempo, pontos de luz nos poros?",
      "Como deixar orelhas e nariz avermelhados quando há luz por trás?"
    ],
    "whenToUse": [
      "Close de rosto em jogo, cinemática ou avatar",
      "Humanos digitais que precisam reagir bem a várias condições de luz",
      "Quando o material PBR padrão deixa a pele dura e seca"
    ],
    "whenNotToUse": [
      "Personagens pequenos na tela ou multidões distantes",
      "Estilo cartoon com sombreamento plano",
      "Hardware sem orçamento para passes extras de espalhamento"
    ],
    "advantages": [
      "Sombras com borda suave e avermelhada",
      "Brilho especular mais próximo de medições de pele",
      "Poros continuam nítidos porque o especular não é borrado"
    ],
    "limitations": [
      "Raio de espalhamento depende da unidade da cena: escala errada deixa a pele de cera ou sem efeito",
      "Borrar em espaço de tela pode vazar luz entre superfícies em profundidades diferentes",
      "Micro-normais cintilam à distância sem filtragem ou fade",
      "Capturas com brilho no albedo geram especular duplicado"
    ],
    "applications": [
      "Humanos digitais em jogos",
      "Produção virtual e cinema",
      "Avatares em tempo real",
      "Prova virtual de maquiagem"
    ],
    "technologies": [
      "Unreal Engine Subsurface Profile",
      "HLSL",
      "GLSL"
    ],
    "libraries": [],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Especular de pele com dois lobos GGX: um largo e um fechado.\nconst ggxD = (NoH, roughness) => {\n  const a2 = roughness ** 4; // alpha = roughness^2\n  const d = NoH * NoH * (a2 - 1) + 1;\n  return a2 / (Math.PI * d * d);\n};\nconst dualLobeD = (NoH, broad, tight, mix) =>\n  (1 - mix) * ggxD(NoH, broad) + mix * ggxD(NoH, tight);\n\n// Reflectância de Fresnel na incidência normal para IOR 1.4.\nconst F0 = ((1.4 - 1) / (1.4 + 1)) ** 2;\n\nconst peak = dualLobeD(1, 0.6, 0.3, 0.2);\nconsole.assert(Math.abs(F0 - 0.028) < 0.001, \"F0\");\nconsole.assert(Math.abs(peak - 9.82) < 0.01, \"pico\");\n\n// A mistura continua normalizada: integral de D * cos no hemisfério = 1.\nlet sum = 0;\nconst N = 20000;\nfor (let i = 0; i < N; i++) {\n  const t = ((i + 0.5) / N) * (Math.PI / 2);\n  const c = Math.cos(t);\n  sum += dualLobeD(c, 0.6, 0.3, 0.2) * c * Math.sin(t) * 2 * Math.PI * (Math.PI / 2 / N);\n}\nconsole.assert(Math.abs(sum - 1) < 0.001, \"normalização\");\nconsole.log(F0.toFixed(4), peak.toFixed(2), sum.toFixed(4));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um shader de pele que receba albedo, normal, micro-normal e rugosidade. Use especular GGX de dois lobos com F0 0.028 e espalhamento subsuperficial no difuso. Exponha o peso entre os lobos. Verifique que, com peso 0, o resultado é igual ao de um lobo só.",
    "aiAdvancedPrompt": "Implemente um material de pele em tempo real. Entradas: albedo linear, normal, micro-normal com fator de repetição, rugosidade, espessura, escala da cena em mm e luzes. Saídas: difuso e especular em buffers separados. Parâmetros: rugosidade dos dois lobos, peso da mistura, F0 (padrão 0.028), raio de espalhamento por canal em mm. Aplique o blur só ao difuso, com rejeição por profundidade. Desconte do difuso a energia especular. Critérios: teste de esfera branca sem ganho de energia, peso 0 igual a um lobo, especular idêntico com o blur ligado ou desligado.",
    "aiKeywords": [
      "dual-lobe specular",
      "skin BRDF",
      "subsurface profile",
      "micro-normal de poros",
      "GGX",
      "F0 0.028",
      "transmissão em orelhas"
    ],
    "aiCaveats": [
      "Calcule a iluminação em espaço linear; albedo em sRGB sem conversão deixa a pele clara e lavada",
      "Converta o raio de espalhamento de mm para a unidade da cena",
      "Não borre o especular junto com o difuso, pois os poros somem",
      "Libere os render targets do passe de blur ao redimensionar ou descartar a cena"
    ],
    "tags": [
      "shaders",
      "materiais",
      "pbr",
      "renderização",
      "iluminação"
    ],
    "references": [
      {
        "title": "GPU Gems 3, Chapter 14: Advanced Techniques for Realistic Real-Time Skin Rendering",
        "url": "https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch14.html",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Subsurface Profile Shading Model in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/subsurface-profile-shading-model-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "cloth-simulation",
    "name": "Cloth Simulation",
    "ptName": "Simulação de tecido",
    "categorySlug": "fisica-simulacoes",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Simula roupas, capas e panos como uma malha de partículas ligadas por molas ou restrições, resolvida a cada passo de tempo com gravidade, vento e colisões.",
    "technicalExplanation": "O tecido vira partículas (vértices) com massa e ligações: estruturais, de cisalhamento e de dobra. Em massa-mola, cada ligação aplica F = -k·(L - L0) mais amortecimento; rigidez alta com integração explícita exige passos pequenos ou diverge. Em PBD, a restrição C = |p1 - p2| - d corrige posições diretamente, ponderada pela massa inversa w (w = 0 prende o ponto). A rigidez do PBD depende do número de iterações e do passo. O XPBD corrige isso com compliance α, usando α/dt². A integração implícita de Baraff e Witkin permite passos grandes ao custo de resolver um sistema linear esparso. O custo cresce com vértices × iterações, somado às colisões.",
    "howItWorks": "Em cada passo, o PBD: 1) soma gravidade e vento à velocidade; 2) prevê p = x + v·dt; 3) detecta colisões; 4) projeta as restrições várias vezes, em geral em ordem de Gauss-Seidel; 5) calcula v = (p - x)/dt e grava x = p. Exemplo: dois pontos de mesma massa estão a 1,2 m e o repouso é 1,0 m. O erro é 0,2 m, então cada um anda 0,1 m em direção ao outro. Se um está preso (w = 0), o outro anda os 0,2 m.",
    "problemsSolved": [
      "Como fazer uma capa ou saia balançar e dobrar com o movimento do personagem sem animar cada dobra à mão?",
      "Como fazer uma bandeira ou cortina reagir ao vento e a objetos em tempo real?"
    ],
    "whenToUse": [
      "Capas, saias, bandeiras e cortinas cujo movimento depende do que acontece em cena",
      "Roupas em jogos e configuradores, com malha de simulação de baixa resolução",
      "Animação offline em que dobras e contato precisam responder ao corpo"
    ],
    "whenNotToUse": [
      "Roupa justa que acompanha a pele: skinning resolve com custo menor",
      "Panos distantes ou de fundo: animação em textura de vértices ou deslocamento no shader bastam",
      "Peças rígidas como armaduras, que pedem ossos ou corpos rígidos"
    ],
    "advantages": [
      "Dobras e balanço surgem da física, sem keyframes",
      "PBD é estável e permite fixar ou arrastar vértices direto pela posição",
      "O número de iterações e subpassos ajusta custo e qualidade"
    ],
    "limitations": [
      "Atravessamento: tecido fino passa pelo corpo ou por si mesmo quando o deslocamento por passo supera a espessura de colisão",
      "Com poucas iterações, o pano estica como borracha, mais ainda em malhas densas",
      "Autocolisão é cara e exige estrutura de busca espacial",
      "Teletransporte ou troca brusca de pose gera velocidades enormes se o estado não for reiniciado"
    ],
    "applications": [
      "Capas e roupas de personagens em jogos",
      "Bandeiras, cortinas e velas em cenas interativas",
      "Figurino em filmes e animação",
      "Prévia de roupas em design de moda"
    ],
    "technologies": [
      "PBD",
      "XPBD",
      "Integração de Verlet",
      "Integração implícita",
      "Compute shaders"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C++",
      "WGSL"
    ],
    "codeExample": "// PBD: corda vertical (uma coluna do pano), topo preso\nconst n = 5, rest = 0.1, dt = 1 / 60, g = -9.81;\nconst y = [], prev = [], w = [];\nfor (let i = 0; i < n; i++) {\n  y[i] = prev[i] = -i * rest;\n  w[i] = i === 0 ? 0 : 1; // massa inversa; 0 = preso\n}\nfunction step(iterations) {\n  for (let i = 1; i < n; i++) {\n    const v = (y[i] - prev[i]) * 0.98; // amortecimento\n    prev[i] = y[i];\n    y[i] += v + g * dt * dt;\n  }\n  for (let k = 0; k < iterations; k++) {\n    for (let i = 0; i < n - 1; i++) {\n      const d = y[i + 1] - y[i];\n      const c = Math.abs(d) - rest;\n      const s = (c * Math.sign(d)) / (w[i] + w[i + 1]);\n      y[i] += w[i] * s;\n      y[i + 1] -= w[i + 1] * s;\n    }\n  }\n}\nfor (let f = 0; f < 300; f++) step(20);\nconst length = y[0] - y[n - 1];\nconsole.assert(y[0] === 0, \"topo saiu do lugar\");\nconsole.assert(Math.abs(length - 0.4) < 0.01, \"esticou demais\", length);\nconsole.log(\"comprimento:\", length.toFixed(4));",
    "codeLanguage": "javascript",
    "visualDemoKey": "cloth",
    "aiBasicPrompt": "Implemente um pano PBD em JavaScript: grade 20×20, dois cantos superiores presos, gravidade e restrições de distância. Entrada: dt e iterações. Saída: posições por frame. Verifique que nenhuma aresta estrutural estica mais de 5% em repouso.",
    "aiAdvancedPrompt": "Implemente um solver XPBD de tecido. Entradas: malha triangular, massas, vértices presos, compliance separada para estiramento, cisalhamento e dobra (unidades SI), dt, subpassos, vento e colisores esfera e cápsula. Zere o multiplicador λ a cada subpasso e use α/dt². Saídas: posições e normais atualizadas. Critérios: estiramento máximo abaixo de 5%, nenhum vértice dentro dos colisores, resultado parecido a 30 e 60 passos por segundo e sem alocação por frame.",
    "aiKeywords": [
      "PBD cloth",
      "mass-spring cloth",
      "XPBD",
      "distance constraint",
      "bending constraint",
      "self-collision",
      "cloth solver"
    ],
    "aiCaveats": [
      "Colisores e vértices precisam estar no mesmo espaço (local ou mundo); misturar faz o pano saltar quando o personagem se move",
      "Gravidade e espessura dependem da unidade da cena: 9,81 vale para metros, não centímetros",
      "Use dt fixo; dt variável muda a rigidez aparente e desestabiliza molas explícitas",
      "Atualize normais e limites da malha após mover os vértices, e libere buffers de GPU ao remover o pano"
    ],
    "tags": [
      "tecido",
      "física",
      "simulação",
      "colisão",
      "animação"
    ],
    "references": [
      {
        "title": "Position Based Dynamics",
        "url": "https://alecjacobson.com/seminar/mueller-et-al-2007.pdf",
        "kind": "paper",
        "sourceName": "Müller, Heidelberger, Hennix, Ratcliff",
        "verified": true
      },
      {
        "title": "XPBD: Position-Based Simulation of Compliant Constrained Dynamics",
        "url": "https://matthias-research.github.io/pages/publications/XPBD.pdf",
        "kind": "paper",
        "sourceName": "Macklin, Müller, Chentanez",
        "verified": true
      },
      {
        "title": "Large Steps in Cloth Simulation",
        "url": "https://www.cs.cornell.edu/courses/cs667/2005sp/readings/baraff98.pdf",
        "kind": "paper",
        "sourceName": "Baraff, Witkin (SIGGRAPH 1998)",
        "verified": true
      }
    ]
  },
  {
    "slug": "hair-groom",
    "name": "Hair Groom",
    "ptName": "Grooming de cabelo e pelos",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Autoria de cabelo, pelo ou penas: poucas curvas guia definem a forma, a interpolação gera os fios densos, e o resultado sai como strands ou como cards texturizados.",
    "technicalExplanation": "O artista esculpe poucas curvas guia. Cada fio de render nasce numa raiz sobre a superfície e herda a forma das guias vizinhas. Com pontos no mesmo parâmetro u (0 na raiz, 1 na ponta): P(u) = raiz + Σ wⱼ·(Gⱼ(u) − Gⱼ(0)), com Σ wⱼ = 1. Clumping puxa o fio para uma curva central: P'(u) = lerp(P(u), C(u), f(u)), com f(0) = 0 para a raiz não sair do lugar. O custo de autoria cresce com o número de guias, e o de render com fios × pontos por fio. Na saída há dois formatos: strands guardam uma curva por fio; cards são faixas de polígonos com alpha que representam mechas inteiras. Cards custam menos, mas perdem paralaxe entre fios e dependem de atlas, ordenação ou teste de alpha.",
    "howItWorks": "1) Preparar a superfície com UVs e máscaras de densidade e comprimento. 2) Pentear as guias, separadas por região (franja, nuca, sobrancelha). 3) Distribuir raízes e interpolar. Exemplo: guias com raízes em x = 0 e x = 4, fio em x = 1. Pelo inverso da distância, os pesos são 0,75 e 0,25. Se as pontas se deslocam +1 e −1 em x, o fio desloca 0,5 e termina em x = 1,5. 4) Aplicar clumping: com força 0,8 na ponta em direção à guia cuja ponta está em x = 1, a ponta vai para 1,1. 5) Somar ruído, frizz e fios soltos. 6) Exportar os strands ou gerar cards e texturas por LOD.",
    "problemsSolved": [
      "Como dar forma a um penteado sem modelar cada fio?",
      "Como fazer o cabelo formar mechas em vez de parecer um tapete uniforme?",
      "Como levar o mesmo penteado para um aparelho que não aguenta desenhar fio por fio?"
    ],
    "whenToUse": [
      "Personagens com cabelo, barba ou sobrancelha vistos de perto.",
      "Criaturas com pelo ou penas em que direção e comprimento variam pelo corpo.",
      "Projetos que precisam de strands no LOD próximo e cards ou mesh nos distantes."
    ],
    "whenNotToUse": [
      "Cabelo muito estilizado ou em blocos, onde uma mesh esculpida resolve.",
      "Pelo curto visto de longe, onde textura, normal map ou shells bastam."
    ],
    "advantages": [
      "Poucas curvas controlam uma quantidade muito maior de fios.",
      "Densidade, comprimento e clumping podem ser ajustados sem refazer as guias.",
      "O mesmo groom serve de fonte para strands, cards e texturas."
    ],
    "limitations": [
      "Interpolar entre guias de lados opostos de uma risca cria fios atravessando a divisão; é preciso separar por grupos.",
      "Poucas guias apagam cachos e mudanças bruscas de direção.",
      "Cards mostram o plano em ângulos rasantes e acumulam overdraw e erros de ordenação da transparência.",
      "Raízes presas por UV se deslocam se as UVs ou a topologia mudarem depois do groom."
    ],
    "applications": [
      "Cabelo e barba de personagens de jogos.",
      "Pelo de criaturas em cinema e animação.",
      "Penas de aves.",
      "Humanos digitais e avatares em tempo real."
    ],
    "technologies": [
      "Unreal Engine Groom",
      "Blender Hair Curves",
      "Alembic"
    ],
    "libraries": [
      {
        "name": "Hair Card Generator",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/hair-card-generator-for-grooms-in-unreal-engine"
      }
    ],
    "languages": [
      "JavaScript",
      "C++",
      "Python"
    ],
    "codeExample": "// Um fio gerado a partir de 2 guias, com clumping na guia mais próxima. Pontos: [x, y].\nconst guides = [\n  { root: 0, pts: [[0, 0], [0, 1], [1, 2]] },\n  { root: 4, pts: [[4, 0], [4, 1], [3, 2]] },\n];\nfunction growStrand(rootX, clump) {\n  // Pesos pelo inverso da distância entre raízes, normalizados.\n  const raw = guides.map(g => 1 / Math.max(Math.abs(rootX - g.root), 1e-6));\n  const total = raw.reduce((a, b) => a + b, 0);\n  const w = raw.map(v => v / total);\n  const near = guides[w.indexOf(Math.max(...w))];\n  const last = guides[0].pts.length - 1;\n  return guides[0].pts.map((_, i) => {\n    let x = rootX;\n    let y = 0;\n    guides.forEach((g, j) => {\n      x += w[j] * (g.pts[i][0] - g.root);\n      y += w[j] * g.pts[i][1];\n    });\n    const f = clump * (i / last); // zero na raiz, máximo na ponta\n    return [x + (near.pts[i][0] - x) * f, y + (near.pts[i][1] - y) * f];\n  });\n}\nconst strand = growStrand(1, 0.8);\nconsole.assert(strand[0][0] === 1, 'a raiz não pode sair do lugar');\nconsole.assert(Math.abs(strand[2][0] - 1.1) < 1e-9, 'ponta esperada em x = 1.1');\nconsole.log(strand.map(p => p.map(v => v.toFixed(2)).join(', ')));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva uma função que receba curvas guia (arrays de pontos com o mesmo tamanho) e posições de raiz e devolva um fio por raiz, interpolando os deslocamentos das guias com pesos que somam 1. Verifique que o primeiro ponto de cada fio é igual à raiz.",
    "aiAdvancedPrompt": "Implemente um gerador de groom. Entradas: raízes sobre a superfície com normal e ID de grupo; guias com o mesmo número de pontos, no espaço local da superfície, na mesma unidade; número de guias vizinhas; força de clumping entre 0 e 1; perfil f(u) com f(0) = 0; semente. Saída: um buffer contíguo de pontos e o offset de cada fio. Interpole deslocamentos em relação à raiz, só entre guias do mesmo grupo, normalize os pesos e depois aplique o clumping. Critérios: raízes inalteradas, mesma semente gera a mesma saída, nenhum fio usa guia de outro grupo, clumping 0 não muda nada.",
    "aiKeywords": [
      "groom",
      "hair cards",
      "guide curves",
      "strand interpolation",
      "clumping",
      "hair grooming",
      "LOD"
    ],
    "aiCaveats": [
      "Interpolar posições absolutas em vez de deslocamentos arranca o fio da raiz.",
      "Guias com quantidades de pontos diferentes precisam ser reamostradas antes de combinar.",
      "Alembic e engines divergem em unidade e eixo vertical; confira a escala na importação.",
      "Sortear sem semente muda o penteado a cada geração."
    ],
    "tags": [
      "pipeline",
      "geometria",
      "procedural",
      "malhas",
      "renderização",
      "materiais"
    ],
    "references": [
      {
        "title": "Groom Interpolation in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/groom-interpolation-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Hair Card Generator for Grooms in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/hair-card-generator-for-grooms-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Interpolate Curves Node",
        "url": "https://docs.blender.org/manual/en/dev/modeling/geometry_nodes/curve/operations/interpolate_curves.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      }
    ]
  },
  {
    "slug": "strand-hair",
    "name": "Strand Hair",
    "ptName": "Cabelo por fios",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Representa o cabelo como milhares de curvas finas, simuladas para se mover e sombreadas com brilho anisotrópico que segue a direção de cada fio.",
    "technicalExplanation": "Cada fio é uma polilinha com a raiz presa ao couro cabeludo. A simulação costuma rodar em poucos fios guia, e os demais são interpolados a partir deles. A restrição central é o comprimento: |x[i] - x[i-1]| = L0, porque cabelo quase não estica. No sombreamento, a luz depende da tangente T do fio, com L apontando para a luz e V para a câmera. Kajiya-Kay é um modelo empírico: o difuso segue sin(T,L) e o especular é (sin(T,L) sin(T,V) - (T·L)(T·V))^p. Não conserva energia. Marschner trata o fio como cilindro dielétrico com escamas inclinadas e interior absorvente. Separa três caminhos: R (reflexão na superfície), TT (atravessa o fio) e TRT (reflete por dentro e sai). Cada um é o produto de um termo longitudinal M por um azimutal N. O custo cresce com o número de pontos, pixels finos e auto-sombreamento.",
    "howItWorks": "1) O groom define raízes, curvas e fios guia. 2) A cada quadro, a raiz segue a pele e os outros pontos avançam com velocidade e gravidade. 3) Follow-the-Leader percorre da raiz à ponta e leva cada ponto à distância L0 do anterior. Exemplo: com o anterior em (0, 0), um ponto previsto em (0,3; -0,4) está a 0,5; com L0 = 0,1 ele vai para (0,06; -0,08). 4) A velocidade é corrigida com a correção do ponto seguinte, para reduzir o erro que o método introduz. 5) Colisões afastam os fios de cabeça e ombros. 6) Os fios são interpolados, rasterizados e sombreados pela tangente, com auto-sombra.",
    "problemsSolved": [
      "Como fazer o cabelo de um personagem balançar quando ele corre ou vira a cabeça?",
      "Por que meu cabelo parece plástico, com um brilho redondo que não acompanha os fios?",
      "Como animar milhares de fios sem simular cada um deles?"
    ],
    "whenToUse": [
      "Personagens vistos de perto, em que mechas e fios soltos aparecem.",
      "Cabelos longos ou soltos que precisam reagir a movimento, vento e colisão.",
      "Cenas com contraluz, em que a luz atravessa o cabelo."
    ],
    "whenNotToUse": [
      "Personagens distantes ou multidões: cartões de cabelo ou malhas custam menos.",
      "Hardware móvel ou orçamento de quadro apertado.",
      "Penteados rígidos, que uma malha estática representa bem."
    ],
    "advantages": [
      "Movimento e silhueta surgem das próprias curvas.",
      "O brilho acompanha a direção de cada fio.",
      "Fios guia separam o custo da simulação da densidade visual."
    ],
    "limitations": [
      "Fios mais finos que um pixel causam aliasing e cintilação sem antialiasing ou filtragem específicos.",
      "Follow-the-Leader mantém o comprimento, mas não modela flexão nem torção: cachos perdem a forma sem restrições extras.",
      "Sem interação entre fios, o volume colapsa e as mechas se atravessam.",
      "Auto-sombra e transparência custam caro em GPU e memória."
    ],
    "applications": [
      "Personagens de jogos em tempo real",
      "Filmes e animação",
      "Avatares e humanos digitais",
      "Pelos de animais"
    ],
    "technologies": [
      "GPU compute shaders",
      "Position Based Dynamics",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "WGSL",
      "HLSL"
    ],
    "codeExample": "const sub = (a, b) => a.map((v, i) => v - b[i]);\nconst dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);\nconst len = a => Math.sqrt(dot(a, a));\n\n// Follow-the-Leader: a raiz fica fixa e cada ponto volta à distância de repouso do anterior\nfunction step(x, v, rest, dt, damping) {\n  const p = x.map((q, i) => i === 0 ? q : [q[0] + v[i][0] * dt, q[1] + (v[i][1] - 9.81 * dt) * dt, q[2] + v[i][2] * dt]);\n  const d = x.map(() => [0, 0, 0]);\n  for (let i = 1; i < p.length; i++) {\n    const e = sub(p[i], p[i - 1]);\n    const q = p[i - 1].map((c, k) => c + e[k] * rest / len(e));\n    d[i] = sub(q, p[i]);\n    p[i] = q;\n  }\n  for (let i = 1; i < p.length; i++) {\n    const next = d[i + 1] || [0, 0, 0];\n    v[i] = sub(p[i], x[i]).map((c, k) => (c - damping * next[k]) / dt);\n  }\n  return p;\n}\n\nlet x = [0, 1, 2, 3].map(i => [i * 0.05, 0, 0]);\nconst v = x.map(() => [0, 0, 0]);\nfor (let f = 0; f < 120; f++) x = step(x, v, 0.05, 1 / 60, 0.9);\nfor (let i = 1; i < x.length; i++) console.assert(Math.abs(len(sub(x[i], x[i - 1])) - 0.05) < 1e-9);\nconsole.log('ponta do fio (m):', x[3].map(c => c.toFixed(3)));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um fio de cabelo em JavaScript com raiz fixa, N pontos, gravidade e Follow-the-Leader. Entradas: posições em metros, L0 (comprimento do segmento) e dt em segundos. Critério: após 120 passos, cada segmento mede L0 com erro abaixo de 1e-6.",
    "aiAdvancedPrompt": "Implemente strand-based hair em GPU. Entradas: fios guia em espaço de mundo, raízes ligadas à malha animada, comprimento L0 por segmento, dt fixo e cápsulas de colisão. Saídas: posições e tangentes por ponto e fios interpolados. Simule com Dynamic Follow-the-Leader (parâmetro de amortecimento entre 0 e 1) e colisão. Sombreie com Kajiya-Kay e depois com os lóbulos R, TT e TRT de Marschner. Critérios: comprimento dos segmentos com erro abaixo de 1% antes da colisão, raiz sem deslizar da pele e tempos de GPU medidos para simulação e desenho.",
    "aiKeywords": [
      "strand-based hair",
      "Marschner",
      "Kajiya-Kay",
      "Follow-the-Leader",
      "guide hairs",
      "anisotropic specular",
      "hair simulation"
    ],
    "aiCaveats": [
      "Kajiya-Kay usa a tangente do fio, não a normal da malha. Confira se T, L e V estão no mesmo espaço.",
      "Marschner trabalha com ângulos longitudinais e azimutais relativos ao fio: trocar os dois quebra o brilho.",
      "Com dt variável ou salto da raiz (teleporte), o cabelo explode. Use passo fixo e reinicie as velocidades.",
      "Libere os buffers de GPU de pontos e tangentes ao remover o personagem."
    ],
    "tags": [
      "animação",
      "simulação",
      "física",
      "shaders",
      "materiais",
      "gpu"
    ],
    "references": [
      {
        "title": "Light Scattering from Human Hair Fibers",
        "url": "https://www.cs.cornell.edu/%7Esrm/publications/SG03-hair-abstract.html",
        "kind": "paper",
        "sourceName": "Marschner et al., SIGGRAPH 2003 (Cornell)",
        "verified": true
      },
      {
        "title": "Fast Simulation of Inextensible Hair and Fur",
        "url": "https://matthias-research.github.io/pages/publications/FTLHairFur.pdf",
        "kind": "paper",
        "sourceName": "Müller, Kim e Chentanez, VRIPHYS 2012",
        "verified": true
      }
    ]
  },
  {
    "slug": "secondary-motion",
    "name": "Secondary Motion",
    "ptName": "Movimento Secundário",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Movimento que partes soltas, como cabelo, cauda, bolsas e tecido, ganham em resposta à animação principal do corpo, com atraso, balanço e acomodação.",
    "technicalExplanation": "A animação principal move a raiz de cada parte solta, e a parte reage com inércia em vez de seguir rigidamente. A forma comum em tempo real é a cadeia de spring bones: cada junta guarda a ponta atual e a anterior. A próxima posição soma a velocidade implícita amortecida, (atual - anterior) * (1 - drag), uma atração à pose animada (stiffness) e forças externas como gravidade. Depois a ponta é projetada de volta à distância fixa da junta, e a nova direção vira rotação do osso. Esse invariante impede que o osso estique. O custo cresce linearmente com o número de juntas, mais os testes contra colisores. Na animação tradicional o efeito se relaciona a follow through e overlapping action. Também pode ser feito à mão ou gravado em keyframes.",
    "howItWorks": "A cada quadro, depois da pose animada: atualize as juntas da raiz para a ponta, calcule inércia, stiffness e gravidade, restaure o comprimento, resolva colisões e converta a direção em rotação. Exemplo 2D: osso de comprimento 1 apontando para baixo, dt = 0,1, stiffness 1, sem gravidade. A raiz salta para x = 0,5. A ponta, antes em (0; -1), vai para (0; -1,1). O vetor desde a raiz é (-0,5; -1,1), de comprimento 1,208. Normalizado, leva a ponta a (0,09; -0,91). A raiz andou 0,5 e a ponta só 0,09: esse é o atraso. Nos quadros seguintes ela passa do ponto, volta e assenta.",
    "problemsSolved": [
      "Como fazer o cabelo e a cauda do personagem balançarem sem animar cada osso à mão?",
      "Por que as bolsas e tiras do meu personagem parecem coladas no corpo quando ele corre?"
    ],
    "whenToUse": [
      "Cadeias de ossos soltas: mechas, caudas, orelhas, antenas, tiras e acessórios pendurados.",
      "Personagens cujo movimento é imprevisível, como os controlados pelo jogador ou por captura ao vivo.",
      "Muitas animações que precisariam repetir o mesmo acabamento manual."
    ],
    "whenNotToUse": [
      "Cutscenes em que cada silhueta precisa ser exata: anime à mão ou grave a simulação e edite.",
      "Capas e saias que precisam dobrar e enrugar como superfície: use simulação de tecido.",
      "Personagens muito pequenos na tela, onde o balanço não é percebido."
    ],
    "advantages": [
      "Reage a qualquer movimento, inclusive transições e paradas bruscas, sem novos clipes.",
      "Barato comparado à simulação de malha ou de fios: poucas juntas por cadeia.",
      "Ajuste artístico direto por stiffness, drag e gravidade."
    ],
    "limitations": [
      "O amortecimento aplicado por quadro faz o balanço mudar com o framerate; use passo fixo.",
      "Teleporte ou troca brusca de pose gera velocidade enorme e a cadeia chicoteia; reinicie o estado.",
      "Colisão só com formas simples nas juntas: a malha ainda atravessa o corpo entre elas.",
      "Cadeias independentes não se enxergam, e saias abrem frestas entre tiras vizinhas."
    ],
    "applications": [
      "Cabelo e roupas de avatares VRM.",
      "Caudas, orelhas e asas de criaturas.",
      "Equipamentos pendurados em personagens de jogos.",
      "Antenas, cabos e correntes em props animados."
    ],
    "technologies": [
      "VRMC_springBone",
      "Godot SpringBoneSimulator3D",
      "Houdini KineFX"
    ],
    "libraries": [
      {
        "name": "three-vrm",
        "ecosystem": "Three.js",
        "url": "https://github.com/pixiv/three-vrm"
      }
    ],
    "languages": [
      "JavaScript",
      "GDScript"
    ],
    "codeExample": "const L = 1, DRAG = 0.4, STIFF = 1, DT = 0.1;\nlet prev = [0, -L], cur = [0, -L];\n\nfunction step(root) {\n  const rest = [0, -1]; // direção animada do osso\n  const next = [0, 1].map(i =>\n    cur[i] + (cur[i] - prev[i]) * (1 - DRAG) + rest[i] * STIFF * DT);\n  const dx = next[0] - root[0], dy = next[1] - root[1];\n  const k = L / Math.hypot(dx, dy); // mantém o comprimento\n  prev = cur;\n  cur = [root[0] + dx * k, root[1] + dy * k];\n  return cur;\n}\n\nconst first = step([0.5, 0]); // a raiz salta 0,5 para o lado\nconsole.assert(Math.abs(first[0] - 0.0862) < 1e-3, 'atraso');\nconsole.assert(Math.abs(first[1] + 0.9104) < 1e-3, 'comprimento');\nlet peak = 0;\nfor (let i = 0; i < 300; i++) peak = Math.max(peak, step([0.5, 0])[0]);\nconsole.assert(peak > 0.5, 'passa do alvo');\nconsole.assert(Math.abs(cur[0] - 0.5) < 1e-3, 'assenta sob a raiz');\nconsole.log(first, peak.toFixed(3), cur);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione movimento secundário à cadeia de ossos da cauda usando spring bones. Entradas: pose animada e lista de juntas. Parâmetros: stiffness, drag e gravidade. Verifique que cada osso mantém o comprimento e que a cauda volta à pose quando o personagem para.",
    "aiAdvancedPrompt": "Implemente spring bones para cadeias sem ramificação. Entradas: matrizes de mundo após a animação, juntas, colisores esfera ou cápsula, dt. Saída: rotação local de cada osso. Por junta, da raiz à ponta: inércia (atual - anterior) * (1 - drag), stiffness rumo à direção animada, gravidade; restaure o comprimento; resolva colisões e restaure de novo. Use passo fixo, espaço central opcional para ignorar o deslocamento global e reset em teleportes. Critérios: erro de comprimento abaixo de 0,1% e mesmo resultado visual a 30 e 120 fps.",
    "aiKeywords": [
      "jiggle bones",
      "spring bones",
      "overlapping action",
      "follow through",
      "secondary animation",
      "verlet"
    ],
    "aiCaveats": [
      "Rodar antes da animação ou do IK: a pose sobrescreve a simulação ou a cadeia fica um quadro atrasada.",
      "Misturar posições em mundo com rotações locais do osso pai entorta a cadeia.",
      "Ignorar a escala do esqueleto deixa comprimento e raios de colisão errados."
    ],
    "tags": [
      "animação",
      "simulação",
      "física",
      "colisão",
      "game-feel"
    ],
    "references": [
      {
        "title": "VRMC_springBone-1.0 specification",
        "url": "https://github.com/vrm-c/vrm-specification/tree/master/specification/VRMC_springBone-1.0",
        "kind": "docs",
        "sourceName": "VRM Consortium",
        "verified": true
      },
      {
        "title": "SpringBoneSimulator3D",
        "url": "https://docs.godotengine.org/pt-br/4.5/classes/class_springbonesimulator3d.html",
        "kind": "docs",
        "sourceName": "Godot Engine",
        "verified": true
      },
      {
        "title": "Adding secondary motion effects",
        "url": "https://www.sidefx.com/docs/houdini/character/kinefx/secondarymotion.html",
        "kind": "docs",
        "sourceName": "SideFX",
        "verified": true
      }
    ]
  }
];
