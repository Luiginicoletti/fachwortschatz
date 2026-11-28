import type { SeedRelation } from "./types";

/** prerequisite: source é conhecimento prévio para target; demais tipos têm a direção registrada nesta curadoria. */
export const SEED_RELATIONS_PART_3: SeedRelation[] = [
  {
    "sourceSlug": "web-worker",
    "targetSlug": "procedural-generation",
    "relationType": "used_with",
    "description": "A geração pesada de malhas e texturas pode rodar no worker e voltar como typed arrays transferidos, sem bloquear a thread principal."
  },
  {
    "sourceSlug": "web-worker",
    "targetSlug": "progressive-loading",
    "relationType": "complementary",
    "description": "O worker calcula enquanto a rede baixa os demais recursos; a cena aparece antes e o conteúdo gerado entra quando fica pronto."
  },
  {
    "sourceSlug": "data-oriented-design",
    "targetSlug": "web-worker",
    "relationType": "complementary",
    "description": "Dados em buffers contíguos de typed arrays são transferíveis entre threads sem cópia; grafos de objetos pagam clonagem estruturada."
  },
  {
    "sourceSlug": "web-worker",
    "targetSlug": "shader-warm-up",
    "relationType": "related",
    "description": "Ambos retiram trabalho do primeiro quadro interativo: um move cálculo de CPU para outra thread, o outro antecipa a compilação de shaders."
  },
  {
    "sourceSlug": "procedural-generation",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "O gerador emite matrizes e atributos por instância para elementos repetidos, como cadeiras, desenhados em poucos draw calls."
  },
  {
    "sourceSlug": "procedural-generation",
    "targetSlug": "blockout",
    "relationType": "complementary",
    "description": "Um gerador paramétrico com o detalhe desligado serve de blockout; as medidas aprovadas permanecem quando o detalhe é ligado."
  },
  {
    "sourceSlug": "procedural-generation",
    "targetSlug": "frustum-culling",
    "relationType": "complementary",
    "description": "Com câmera de alcance limitado, o gerador pode nem criar o que fica fora da abertura visível; o descarte em tempo de execução cobre o restante."
  },
  {
    "sourceSlug": "procedural-generation",
    "targetSlug": "leva",
    "relationType": "used_with",
    "description": "Um painel de controles expõe os parâmetros do gerador para ajuste ao vivo; valores aprovados devem ser gravados como padrão."
  },
  {
    "sourceSlug": "blockout",
    "targetSlug": "level-of-detail",
    "relationType": "related",
    "description": "Volumes simples do blockout podem servir de proxy de baixa resolução ou de colisão, mas não substituem níveis de detalhe autorados."
  },
  {
    "sourceSlug": "blockout",
    "targetSlug": "gltf-glb",
    "relationType": "used_with",
    "description": "Os blocos são substituídos por assets finais em glTF que devem preservar a escala, a origem e os pivôs aprovados no blockout."
  },
  {
    "sourceSlug": "blockout",
    "targetSlug": "panini-projection",
    "relationType": "related",
    "description": "Enquadramento e campo de visão são decididos no blockout; trocar a projeção depois altera proporções percebidas e pede nova validação."
  },
  {
    "sourceSlug": "blockout",
    "targetSlug": "leva",
    "relationType": "used_with",
    "description": "Medidas e câmera do blockout podem ser ajustadas ao vivo num painel de controles antes de virarem constantes da cena."
  },
  {
    "sourceSlug": "spring-damper-system",
    "targetSlug": "verlet-integration",
    "relationType": "alternative",
    "description": "Molas aplicam forças proporcionais ao erro e exigem passo pequeno quando rígidas; restrições de Verlet corrigem posições diretamente."
  },
  {
    "sourceSlug": "fixed-update-loop",
    "targetSlug": "verlet-integration",
    "relationType": "prerequisite",
    "description": "O Verlet de posição codifica a velocidade na diferença entre quadros e por isso pressupõe um passo de simulação constante."
  },
  {
    "sourceSlug": "verlet-integration",
    "targetSlug": "vertex-texture-fetch",
    "relationType": "used_with",
    "description": "As partículas simuladas na CPU sobem numa textura float e a malha de exibição é reconstruída no vertex shader."
  },
  {
    "sourceSlug": "verlet-integration",
    "targetSlug": "catmull-rom-spline",
    "relationType": "used_with",
    "description": "Poucas partículas por faixa bastam para a simulação; uma spline interpolante gera a curva suave que passa por elas."
  },
  {
    "sourceSlug": "verlet-integration",
    "targetSlug": "rigid-body-dynamics",
    "relationType": "related",
    "description": "Ambos integram movimento sob restrições; partículas com restrições de distância não fornecem inércia rotacional nem contatos de corpos rígidos."
  },
  {
    "sourceSlug": "vertex-shader",
    "targetSlug": "vertex-texture-fetch",
    "relationType": "prerequisite",
    "description": "A leitura de textura para deslocar vértices acontece no estágio de vértices e depende de seus atributos, uniforms e espaços de coordenadas."
  },
  {
    "sourceSlug": "vertex-texture-fetch",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "O índice da instância seleciona a linha da textura de estado, de modo que uma única geometria-base desenha todos os objetos."
  },
  {
    "sourceSlug": "vertex-texture-fetch",
    "targetSlug": "particle-system",
    "relationType": "used_with",
    "description": "O estado das partículas pode viver em textura e ser lido no vertex shader para posicionar cada ponto ou quad."
  },
  {
    "sourceSlug": "vertex-texture-fetch",
    "targetSlug": "render-targets",
    "relationType": "related",
    "description": "A textura de estado pode ser enviada pela CPU ou escrita pela própria GPU em um render target, alternando buffers de leitura e escrita."
  },
  {
    "sourceSlug": "billboard-impostor",
    "targetSlug": "texture-atlas",
    "relationType": "used_with",
    "description": "Cada impostor escolhe seu sprite por deslocamento de UV num atlas, o que mantém toda a multidão em um único material."
  },
  {
    "sourceSlug": "billboard-impostor",
    "targetSlug": "gpu-instancing",
    "relationType": "used_with",
    "description": "Milhares de quads compartilham geometria e material; posição, escala e quadro do atlas são atributos por instância."
  },
  {
    "sourceSlug": "billboard-impostor",
    "targetSlug": "level-of-detail",
    "relationType": "complementary",
    "description": "O impostor costuma ser o último nível de detalhe, substituindo a malha quando o tamanho projetado fica pequeno."
  },
  {
    "sourceSlug": "billboard-impostor",
    "targetSlug": "particle-system",
    "relationType": "related",
    "description": "Partículas são em geral billboards sem a imagem pré-renderizada de um objeto; a orientação para a câmera é a mesma."
  },
  {
    "sourceSlug": "billboard-impostor",
    "targetSlug": "shadow-mapping",
    "relationType": "related",
    "description": "No passe de sombra o observador é a luz: um quad voltado para a câmera projeta sombra distorcida se a orientação não for tratada."
  },
  {
    "sourceSlug": "texture-atlas",
    "targetSlug": "gpu-instancing",
    "relationType": "complementary",
    "description": "Uma única textura mantém o lote intacto; o quadro de cada instância é um atributo de deslocamento e escala de UV."
  },
  {
    "sourceSlug": "texture-atlas",
    "targetSlug": "placeholder-textures",
    "relationType": "related",
    "description": "Um material pode nascer com textura mínima e receber o atlas depois; os uniforms de região devem valer para as duas."
  },
  {
    "sourceSlug": "texture-atlas",
    "targetSlug": "gltf-glb",
    "relationType": "related",
    "description": "No glTF, a extensão KHR_texture_transform aplica deslocamento e escala de UV por textura, o que permite referenciar regiões de um atlas."
  },
  {
    "sourceSlug": "texture-atlas",
    "targetSlug": "metalness-roughness-workflow",
    "relationType": "related",
    "description": "Empacotar canais (oclusão, rugosidade e metalicidade num arquivo) é distinto de empacotar regiões; as duas economias se combinam."
  }
];
