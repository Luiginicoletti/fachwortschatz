import type { SeedConcept } from "./types";

export const CONCEPTS_PART_16: SeedConcept[] = [
  {
    "slug": "albedo-base-color",
    "name": "Albedo / Base Color",
    "ptName": "Albedo / Cor Base",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Cor própria da superfície, sem luz, sombra ou reflexo. No PBR metálico, vira cor difusa nos não metais e cor especular nos metais.",
    "technicalExplanation": "Albedo é a fração da luz que a superfície devolve de forma difusa, por canal, entre 0 e 1. Num difusor de Lambert a radiância é L = albedo × E / π, onde E é a irradiância. Base color é o parâmetro do material PBR metálico e não equivale sempre ao albedo: diffuse = (1 − metallic) × baseColor e F0 = 0,04 × (1 − metallic) + baseColor × metallic. Metal não tem difuso, e sua base color define o F0 colorido. A textura costuma ser gravada em sRGB e precisa ser decodificada para linear antes da conta de luz. Pelo guia de PBR da Adobe, não metais ficam entre 30 e 240 em sRGB (faixa estrita 50 a 240) e metais limpos entre 180 e 255.",
    "howItWorks": "1. Ler o texel, por exemplo sRGB (200, 100, 50). 2. Decodificar para linear: cerca de (0,578, 0,127, 0,032). 3. Multiplicar pelo fator de cor do material, se houver. 4. Separar pelo metallic: com 0, o difuso é (0,578, 0,127, 0,032) e o F0 é 0,04; com 1, o difuso é zero e o F0 é (0,578, 0,127, 0,032). 5. O shader aplica luz, sombra, oclusão e reflexos usando esses valores. Para capturar de foto, divide-se o pixel linear pelo de um cartão cinza sob a mesma luz e multiplica-se pela refletância do cartão.",
    "problemsSolved": [
      "Como reaproveitar a mesma textura sob iluminações diferentes sem sombras duplicadas?",
      "Por que meu material parece estourado ou preto demais mesmo com a luz correta?",
      "Como pintar um metal colorido, como ouro ou cobre, num material PBR?"
    ],
    "whenToUse": [
      "Em qualquer material PBR cuja cor precise responder à luz da cena",
      "Em fotogrametria e scans, depois de remover a iluminação da captura",
      "Para trocar ou tingir a cor de um asset sem refazer os demais mapas"
    ],
    "whenNotToUse": [
      "Em material unlit ou textura com luz pintada à mão, onde a imagem já representa a cor final iluminada",
      "Para dados como normal, roughness ou metallic, que são lineares e têm mapas próprios",
      "Para superfícies que emitem luz, que pedem um canal emissive"
    ],
    "advantages": [
      "O mesmo asset funciona de dia, de noite e em interiores",
      "Valores medidos tornam materiais de autores diferentes compatíveis entre si",
      "A cor pode ser editada sem mexer no relevo nem no brilho"
    ],
    "limitations": [
      "Luz e sombra gravadas na textura são somadas de novo pelo render",
      "Decodificar sRGB duas vezes escurece a cor; não decodificar a deixa lavada",
      "Sem cartão de referência, a foto mistura a cor da superfície com a cor e a intensidade da luz",
      "Comprimir cor escura em formato de 8 bits linear gera banding"
    ],
    "applications": [
      "Materiais de jogos e engines em tempo real",
      "Bibliotecas de materiais escaneados",
      "Fotogrametria de objetos e terrenos",
      "Configuradores de produto com troca de cor"
    ],
    "aiBasicPrompt": "Crie o shader de um material PBR metálico que recebe uma textura base color em sRGB, um fator de cor linear e metallic de 0 a 1. Decodifique a textura uma única vez e devolva difuso e F0. Verifique: com metallic 1 o difuso é zero.",
    "aiAdvancedPrompt": "Escreva um validador de texturas base color. Entrada: array RGB de 8 bits em sRGB e máscara metallic do mesmo tamanho. Para cada pixel, calcule a luminância em linear e recodifique-a para sRGB de 0 a 255; nos não metais marque valores fora de 30 a 240 (modo estrito: 50 a 240) e nos metais marque abaixo de 180. Saída: percentual de pixels fora da faixa, por classe, e uma máscara para inspeção. Não altere a textura. Ignore da estatística os pixels com metallic entre 0,1 e 0,9 e conte-os à parte. Verifique com três pixels sintéticos: (10,10,10), (128,128,128) e (250,250,250) não metálicos devem dar 2 reprovados.",
    "aiCaveats": [
      "Confira se o loader já marca a textura como sRGB antes de converter de novo no shader",
      "O fator de cor multiplica em espaço linear, depois da decodificação",
      "Não grave ambient occlusion, sombras ou reflexos na base color",
      "Um metal enferrujado ou sujo deve ser tratado como não metal nessas áreas"
    ],
    "technologies": [
      "PBR",
      "glTF",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++ / Android / Web",
        "url": "https://google.github.io/filament/main/materials.html"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// sRGB de 8 bits para linear\nconst toLinear = (v) => {\n  const c = v / 255;\n  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;\n};\n\nfunction shadingInputs(srgb, metallic) {\n  const base = srgb.map(toLinear);\n  return {\n    diffuse: base.map((c) => c * (1 - metallic)),\n    f0: base.map((c) => 0.04 * (1 - metallic) + c * metallic),\n  };\n}\n\nconst plastic = shadingInputs([200, 100, 50], 0);\nconst metal = shadingInputs([200, 100, 50], 1);\n\nconsole.assert(Math.abs(plastic.diffuse[0] - 0.578) < 0.001);\nconsole.assert(plastic.f0.every((f) => Math.abs(f - 0.04) < 1e-9));\nconsole.assert(metal.diffuse.every((d) => d === 0));\nconsole.log(plastic, metal);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "base color map",
      "diffuse albedo",
      "PBR",
      "sRGB para linear",
      "metallic",
      "F0",
      "delighting"
    ],
    "tags": [
      "pbr",
      "materiais",
      "texturas",
      "cor",
      "renderização"
    ],
    "references": [
      {
        "title": "Filament Materials Guide",
        "url": "https://google.github.io/filament/main/materials.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      },
      {
        "title": "The PBR Guide, Part 2",
        "url": "https://www.adobe.com/learn/substance-3d-designer/web/the-pbr-guide-part-2",
        "kind": "article",
        "sourceName": "Adobe Substance 3D",
        "verified": true
      }
    ]
  },
  {
    "slug": "detail-normal-maps",
    "name": "Detail Normal Maps",
    "ptName": "Normal maps de detalhe",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Um segundo normal map fino, repetido em alta frequência, que se combina ao normal map base para dar microrrelevo visível de perto sem aumentar a resolução da textura principal.",
    "technicalExplanation": "O normal map base é único no objeto e guarda as formas médias. O detail map é ladrilhado com UV multiplicado e guarda poros, fibras ou grão. Um base de 2048 texels em 4 m dá 512 texels por metro. Um detalhe de 512 repetido a cada 0,25 m dá 2048. Somar ou tirar média dos vetores achata o relevo, então a combinação é o ponto crítico, sempre com normais em [-1,1] no espaço tangente. UDN: normalize(a.xy + b.xy, a.z). Whiteout: normalize(a.xy + b.xy, a.z*b.z). RNM (Reoriented Normal Mapping) gira o detalhe para seguir a normal base: t = a + (0,0,1), u = b*(-1,-1,1), r = normalize(t*dot(t,u) - u*t.z). Com entradas unitárias, um detalhe plano devolve a base e uma base plana devolve o detalhe. UDN e Whiteout são mais baratos ou simples, mas não reorientam o detalhe.",
    "howItWorks": "1. Amostre o base com o UV do objeto e o detalhe com uv*escala. 2. Decodifique cada um de [0,1] para [-1,1] com n = c*2 - 1, e reconstrua z se o formato guardar só X e Y. 3. Atenue a intensidade do detalhe multiplicando xy por um fator e renormalizando. 4. Combine com UDN, Whiteout ou RNM. 5. Leve o resultado do espaço tangente ao mundo com a TBN e ilumine. Exemplo: base (0.6, 0, 0.8), inclinada 36,87°, e detalhe (0.28, 0, 0.96), inclinado 16,26°. RNM dá (0.8, 0, 0.6), 53,13°, a soma dos ângulos. Whiteout dá cerca de 48,9° e UDN 47,7°.",
    "problemsSolved": [
      "Como evitar que uma superfície pareça lisa e borrada quando a câmera chega perto?",
      "Como juntar dois normal maps sem que um apague o relevo do outro?",
      "Como ter microrrelevo em um objeto grande sem usar textura gigante?"
    ],
    "whenToUse": [
      "Superfícies vistas de perto, como pele, couro, tecido, concreto e metal fundido",
      "Objetos grandes em que a densidade de texels do normal map único é baixa",
      "Bibliotecas de materiais que reaproveitam poucos padrões ladrilháveis em muitos assets"
    ],
    "whenNotToUse": [
      "Quando a câmera nunca chega perto e o detalhe fica abaixo de um pixel",
      "Quando o relevo precisa mudar a silhueta ou gerar auto-oclusão, caso de displacement ou parallax occlusion mapping",
      "Em alvos com orçamento de amostras de textura já esgotado"
    ],
    "advantages": [
      "Aumenta a densidade aparente de detalhe com pouca memória",
      "O mesmo detail map serve a muitos materiais",
      "Intensidade e escala podem ser ajustadas por material sem refazer o bake"
    ],
    "limitations": [
      "Só muda o sombreamento: silhueta, sombras projetadas e paralaxe continuam planas",
      "A repetição fica visível se o padrão tiver formas grandes ou se a escala for baixa",
      "À distância o detalhe de alta frequência gera cintilação especular, e o mipmap média as normais e perde a rugosidade que elas representavam",
      "Cada camada custa ao menos uma amostra de textura a mais por pixel"
    ],
    "applications": [
      "Poros de pele em personagens",
      "Trama de tecido e grão de couro em configuradores de produto",
      "Concreto, asfalto e rocha em cenários",
      "Riscos e marcas finas sobre o bake de modelos hard-surface"
    ],
    "aiBasicPrompt": "Adicione um detail normal map ao meu material. Entradas: normal map base, detail map ladrilhável e escala de UV do detalhe. Combine com RNM em espaço tangente. Verifique que um detail map plano não altera a imagem.",
    "aiAdvancedPrompt": "Implemente no fragment shader a mistura de um normal map base com um detail normal map. Entradas: duas texturas de normal em dados lineares, uvScale do detalhe, intensidade de 0 a 1 e distâncias de fade. Decodifique para [-1,1], aplique a intensidade em xy e renormalize, combine com RNM (ofereça UDN como opção barata) e transforme pela TBN. Atenue o detalhe com a distância. Saída: normal unitária. Critérios: detalhe plano ou intensidade 0 reproduz o material original, base plana reproduz o detalhe no modo RNM (UDN só aproxima), sem costuras no ladrilho e sem NaN.",
    "aiCaveats": [
      "Não carregue normal maps como sRGB: eles são dados lineares",
      "Confira a convenção do canal verde (OpenGL ou DirectX) nas duas texturas, senão o detalhe aparece invertido em Y",
      "A fórmula RNM com o código de desempacotamento do artigo espera a textura em [0,1]. Não aplique c*2 - 1 antes e depois",
      "Os dois mapas precisam estar no mesmo espaço tangente. UV do detalhe girado exige girar o xy amostrado"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "Unity Shader Graph"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const norm = ([x, y, z]) => {\n  const l = Math.hypot(x, y, z);\n  return [x / l, y / l, z / l];\n};\n// entradas: normais unitárias em espaço tangente, já em [-1, 1]\nconst udn = (a, b) => norm([a[0] + b[0], a[1] + b[1], a[2]]);\nconst whiteout = (a, b) => norm([a[0] + b[0], a[1] + b[1], a[2] * b[2]]);\nconst rnm = (a, b) => {\n  const t = [a[0], a[1], a[2] + 1];\n  const u = [-b[0], -b[1], b[2]];\n  const d = t[0] * u[0] + t[1] * u[1] + t[2] * u[2];\n  return norm(t.map((v, i) => v * d - u[i] * t[2]));\n};\nconst base = [0.6, 0, 0.8];       // inclinada 36,87 graus\nconst detail = [0.28, 0, 0.96];   // inclinada 16,26 graus\nconst tilt = (n) => Math.atan2(n[0], n[2]) * 180 / Math.PI;\nconst r = rnm(base, detail);\nconsole.assert(Math.abs(r[0] - 0.8) < 1e-9 && Math.abs(r[2] - 0.6) < 1e-9);\nconst flat = rnm(base, [0, 0, 1]);\nconsole.assert(Math.abs(flat[0] - 0.6) < 1e-9);\nconsole.log(tilt(r).toFixed(1), tilt(whiteout(base, detail)).toFixed(1), tilt(udn(base, detail)).toFixed(1));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "reoriented normal mapping",
      "normal blending",
      "detail normal map",
      "whiteout blending",
      "UDN",
      "tangent space",
      "texel density"
    ],
    "tags": [
      "texturas",
      "materiais",
      "shaders",
      "pbr",
      "renderização"
    ],
    "references": [
      {
        "title": "Blending in Detail",
        "url": "https://blog.selfshadow.com/publications/blending-in-detail/",
        "kind": "article",
        "sourceName": "Self Shadow (Barré-Brisebois e Hill)",
        "verified": true
      },
      {
        "title": "Normal Blend Node",
        "url": "https://docs.unity3d.com/Packages/com.unity.shadergraph@17.2/manual/Normal-Blend-Node.html",
        "kind": "docs",
        "sourceName": "Unity Shader Graph",
        "verified": true
      }
    ]
  },
  {
    "slug": "roughness-maps",
    "name": "Roughness Maps",
    "ptName": "Mapas de rugosidade",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Textura em tons de cinza que define a rugosidade da microsuperfície em cada ponto e, com isso, se o reflexo sai nítido ou borrado.",
    "technicalExplanation": "Cada texel guarda uma rugosidade de 0 (liso) a 1 (áspero). Ela representa relevos menores que um pixel, que a geometria e o normal map não mostram. No modelo GGX do glTF e do Filament, alpha = roughness² controla a dispersão das normais das microfacetas. O pico da distribuição é 1 / (π alpha²): roughness baixa concentra o brilho em um ponto pequeno e intenso, roughness alta espalha e enfraquece. No glTF, o mapa fica no canal G de metallicRoughnessTexture, em espaço linear, multiplicado por roughnessFactor. O canal B da mesma imagem guarda o metalness. Glossiness é a convenção inversa: em geral, roughness = 1 - glossiness, mas a curva pode mudar entre ferramentas.",
    "howItWorks": "1. O shader amostra o texel com as UVs, sem decodificar sRGB. 2. Multiplica o canal G pelo fator: texel 128 dá 128/255 = 0,502, e com fator 0,8 a roughness é 0,402. 3. Calcula alpha = roughness² ≈ 0,161. 4. Usa alpha na BRDF especular para as luzes diretas. 5. Para o ambiente, a roughness escolhe o nível de um mapa pré-filtrado: quanto maior, mais borrado o reflexo. Como referência, passar de 0,2 para 0,6 reduz o pico do GGX em 81 vezes.",
    "problemsSolved": [
      "Como deixar partes do mesmo objeto foscas e outras polidas sem criar vários materiais?",
      "Como mostrar marcas de dedo, riscos e manchas de água que só aparecem no reflexo?",
      "Por que meu material parece plástico uniforme mesmo com boa textura de cor?"
    ],
    "whenToUse": [
      "Materiais PBR em que o acabamento varia dentro da mesma peça",
      "Desgaste, sujeira e umidade que mudam o brilho sem mudar a forma",
      "Assets que precisam responder de forma coerente a iluminações diferentes"
    ],
    "whenNotToUse": [
      "Superfície com acabamento uniforme: um fator escalar basta e poupa memória",
      "Estilo sem iluminação (unlit), que ignora a resposta especular",
      "Relevo visível que deve mudar o sombreamento ou a silhueta: use normal map ou deslocamento"
    ],
    "advantages": [
      "Acrescenta variação de acabamento sem geometria extra",
      "Divide a mesma imagem com metalness (e, se desejado, oclusão no canal R)",
      "Uma única amostra de textura no shader"
    ],
    "limitations": [
      "Se a textura for lida como sRGB, o valor 0,502 vira cerca de 0,216 e a superfície fica bem mais lisa que o previsto",
      "A média dos mipmaps ignora a variação das normais: à distância o brilho cintila ou fica liso demais sem anti-aliasing especular",
      "Valores perto de 0 geram highlights minúsculos com aliasing e problemas numéricos; o Filament limita a roughness mínima no shader",
      "Compressão em blocos ou canais trocados em texturas empacotadas produzem manchas ou brilho errado"
    ],
    "applications": [
      "Metais escovados ou riscados",
      "Pisos molhados e poças",
      "Plástico, couro e madeira com áreas gastas pelo toque",
      "Telas e vidros com marcas de dedo"
    ],
    "technologies": [
      "glTF 2.0",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++ / Web",
        "url": "https://google.github.io/filament/Filament.md.html"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Texel do canal G (8 bits, linear) para alpha do GGX\nfunction roughnessFromTexel(g, factor = 1) {\n  return (g / 255) * factor;\n}\n\n// Pico da distribuição GGX (NoH = 1): 1 / (PI * alpha^2)\nfunction ggxPeak(roughness) {\n  const alpha = roughness * roughness;\n  return 1 / (Math.PI * alpha * alpha);\n}\n\nconst r = roughnessFromTexel(128, 0.8);\nconst alpha = r * r;\nconsole.assert(Math.abs(r - 0.4016) < 1e-4, \"roughness\");\nconsole.assert(Math.abs(alpha - 0.1613) < 1e-4, \"alpha\");\n\nconst ratio = ggxPeak(0.2) / ggxPeak(0.6);\nconsole.assert(Math.abs(ratio - 81) < 1e-9, \"pico\");\n\nconsole.log({ r, alpha, ratio });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione um roughness map ao meu material PBR. Entrada: textura no canal G, em espaço linear, e roughnessFactor. Saída: roughness = G × fator. Verifique que o texel 128 com fator 0,8 resulta em 0,402.",
    "aiAdvancedPrompt": "Implemente roughness por textura em um shader PBR GGX. Entradas: metallicRoughnessTexture (G = roughness, B = metalness, sem decodificação sRGB), roughnessFactor e UVs. Calcule perceptualRoughness = G × fator, aplique um mínimo (por exemplo 0,045 em fp32) e alpha = perceptualRoughness². Use alpha na luz direta e perceptualRoughness na escolha do mip do ambiente pré-filtrado. Critério: gerar uma visão de debug em cinza da roughness e testar que o texel 128 com fator 1 dá 0,502.",
    "aiKeywords": [
      "roughness map",
      "microsurface",
      "glossiness",
      "PBR",
      "GGX",
      "metallicRoughnessTexture",
      "espaço linear"
    ],
    "aiCaveats": [
      "Não carregue o mapa como sRGB: cor usa sRGB, roughness usa linear",
      "Não eleve ao quadrado duas vezes: confira se a engine já converte para alpha",
      "Ao importar um gloss map, inverta antes de usar e compare a curva com a ferramenta de origem"
    ],
    "tags": [
      "pbr",
      "materiais",
      "texturas",
      "shaders",
      "reflexos"
    ],
    "references": [
      {
        "title": "glTF 2.0 Specification",
        "url": "https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/main/filament.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      }
    ]
  },
  {
    "slug": "height-maps",
    "name": "Height Maps",
    "ptName": "Mapas de altura",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Imagem em tons de cinza que guarda a altura de cada ponto de uma superfície. O shader ou a malha a usa para relevo, paralaxe, deslocamento ou mistura de materiais.",
    "technicalExplanation": "Um height map é um campo escalar h(u,v) amostrado em textura, em geral normalizado de 0 (baixo) a 1 (alto). O valor não tem unidade: a altura real é h × escala + bias. O mapa sozinho não muda nada na tela; quem o lê decide o efeito. Bump mapping usa a derivada de h para inclinar a normal. Parallax desloca as UVs conforme o ângulo de visão. Displacement move vértices ao longo da normal: p' = p + n × (h × escala + bias). A inclinação depende da razão entre a escala de altura e o tamanho físico do texel. Como é um campo de uma só altura por ponto, não representa saliências que avançam sobre o vazio nem cavernas. É dado linear, sem conversão sRGB. Com 8 bits há só 256 níveis: numa faixa de 1 m, cada degrau mede cerca de 3,9 mm.",
    "howItWorks": "1) Amostre h na UV do ponto. 2) Converta para unidade do mundo: com h = 192/255 ≈ 0,753, escala 0,1 m e bias -0,05 m, a altura é ≈ 0,025 m. 3) Para iluminar, leia os vizinhos e calcule a inclinação: dx = escala × (hDireita - hEsquerda) / (2 × passo), igual para dy. 4) A normal no espaço tangente é normalize(-dx, -dy, 1). Com vizinhos 0,4 e 0,6, escala 0,02 m e texels a 0,01 m, dx = 0,2 e a normal ≈ (-0,196, 0, 0,981). 5) Para relevo geométrico, aplique a altura a cada vértice de uma malha subdividida e recalcule as normais.",
    "problemsSolved": [
      "Como dar relevo a uma parede de tijolos sem modelar cada tijolo?",
      "Como fazer a areia entrar primeiro nas frestas das pedras quando dois materiais se misturam?",
      "Como gerar um terreno a partir de uma imagem em tons de cinza?"
    ],
    "whenToUse": [
      "Quando parallax, displacement ou mistura por altura precisam saber o que está alto e o que está baixo",
      "Para terrenos em que cada posição do plano tem uma única altura",
      "Quando o relevo será editado ou gerado por ruído e as normais derivadas dele"
    ],
    "whenNotToUse": [
      "Quando só a iluminação do microrrelevo importa e um normal map já resolve com menos leituras no shader",
      "Em formas com saliências, túneis ou faces dobradas sobre si mesmas",
      "Em detalhe que precisa mudar a silhueta numa malha sem vértices suficientes para deslocar"
    ],
    "advantages": [
      "Um só canal, fácil de pintar, gerar por código e combinar",
      "O mesmo dado serve a bump, paralaxe, deslocamento, colisão de terreno e mistura",
      "Permite derivar normais coerentes com o relevo"
    ],
    "limitations": [
      "8 bits geram degraus visíveis em escalas grandes ou inclinações suaves; use 16 bits ou ponto flutuante",
      "Compressão em blocos com perdas pode criar degraus e blocos no relevo",
      "A escala de altura não vem na imagem: se o tiling da UV muda, a inclinação aparente muda",
      "Paralaxe não altera a silhueta, e deslocamento exige subdivisão, que custa vértices e memória"
    ],
    "applications": [
      "Terrenos de jogos e simuladores",
      "Paredes, pisos e calçamentos com paralaxe",
      "Mistura de materiais por altura, como neve ou areia nas frestas",
      "Deslocamento de superfícies escaneadas em render offline"
    ],
    "visualDemoKey": "surface-relief",
    "aiBasicPrompt": "Escreva uma função que receba uma grade de alturas de 0 a 1, a escala em metros e o espaçamento entre amostras e devolva a normal de cada ponto por diferenças centrais. Trate as bordas com clamp. Teste: uma rampa linear deve dar a mesma normal em todo o interior.",
    "aiAdvancedPrompt": "Implemente um material WebGL que leia um height map linear (um canal) e ofereça dois modos: bump, derivando a normal por diferenças centrais no fragment shader, e displacement no vertex shader com p' = p + n × (h × escala + bias). Entradas: textura, escala e bias em metros, tamanho físico do tile. A inclinação deve considerar o tamanho do tile. No modo displacement, subdivida a malha e use normais coerentes com o relevo. Critério: com uma rampa linear de inclinação conhecida, a normal calculada difere menos de 1 grau da analítica e não há rachaduras entre faces vizinhas.",
    "aiKeywords": [
      "height map",
      "heightfield",
      "bump map",
      "displacement",
      "parallax mapping",
      "mapa de altura",
      "diferenças centrais"
    ],
    "aiCaveats": [
      "Carregue a textura como dado linear; a decodificação sRGB distorce as alturas",
      "Defina a unidade da escala e divida a diferença pelo espaçamento real, senão a força do relevo muda com a resolução",
      "Confira a convenção: um mapa com preto como alto deixa o relevo invertido",
      "No three.js, displacementMap move vértices e não recalcula normais; bumpMap só muda a luz e é ignorado se houver normalMap"
    ],
    "technologies": [
      "WebGL",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "three.js",
        "ecosystem": "npm",
        "url": "https://threejs.org/docs/pages/MeshStandardMaterial.html"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Altura em 8 bits -> metros, e normal por diferenças centrais\nconst size = 3;\nconst texels = [102, 128, 153, 102, 128, 153, 102, 128, 153];\nconst scale = 0.02; // metros entre preto e branco\nconst spacing = 0.01; // metros entre texels\nconst height = (x, y) => (texels[y * size + x] / 255) * scale;\n\nfunction normalAt(x, y) {\n  const dx = (height(x + 1, y) - height(x - 1, y)) / (2 * spacing);\n  const dy = (height(x, y + 1) - height(x, y - 1)) / (2 * spacing);\n  const len = Math.hypot(dx, dy, 1);\n  return [-dx / len, -dy / len, 1 / len];\n}\n\nconst n = normalAt(1, 1);\nconsole.assert(Math.abs(n[0] + 0.196) < 0.001, \"x da normal\");\nconsole.assert(Math.abs(n[2] - 0.981) < 0.001, \"z da normal\");\nconsole.log(height(1, 1).toFixed(4), n.map((v) => v.toFixed(3)));",
    "codeLanguage": "javascript",
    "tags": [
      "texturas",
      "materiais",
      "terrenos",
      "geometria",
      "shaders"
    ],
    "references": [
      {
        "title": "Unity Manual: Height map",
        "url": "https://docs.unity3d.com/Manual/StandardShaderMaterialParameterHeightMap.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "three.js: MeshStandardMaterial",
        "url": "https://threejs.org/docs/pages/MeshStandardMaterial.html",
        "kind": "docs",
        "sourceName": "three.js",
        "verified": true
      },
      {
        "title": "Bump Mapping Unparametrized Surfaces on the GPU (Mikkelsen)",
        "url": "https://hgpu.org/?p=3263",
        "kind": "paper",
        "sourceName": "Morten S. Mikkelsen",
        "verified": true
      }
    ]
  },
  {
    "slug": "ggx-microfacet-brdf",
    "name": "GGX Microfacet BRDF",
    "ptName": "BRDF de microfacetas GGX",
    "acronym": "GGX",
    "categorySlug": "shaders-materiais",
    "conceptType": "metodo_matematico",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Modelo de reflexão especular que trata a superfície como microespelhos. A distribuição GGX dá um brilho concentrado com cauda longa, controlado pela rugosidade.",
    "technicalExplanation": "A superfície é um conjunto de microfacetas espelhadas. Só reflete de l para v quem tem a normal no vetor meio h = normalize(l + v). O modelo de Cook-Torrance é f = D·G·F / (4·(n·l)·(n·v)). D diz quantas facetas apontam para h. Em GGX (Trowbridge-Reitz), D = α² / (π·((n·h)²·(α² − 1) + 1)²), com α = rugosidade². G de Smith desconta facetas escondidas por outras, na entrada e na saída da luz. F é o Fresnel, em geral pela aproximação de Schlick: F0 + (1 − F0)·(1 − v·h)^5. A integral de D·(n·h) no hemisfério vale 1. O custo é constante por luz e por pixel. O modelo conta um único rebote, então superfícies muito rugosas perdem energia.",
    "howItWorks": "1. Calcule h = normalize(l + v) e os cossenos n·l, n·v, n·h e v·h. 2. Eleve a rugosidade ao quadrado para obter α. 3. Avalie D, a visibilidade V = G / (4·(n·l)·(n·v)) e F. 4. Multiplique D·V·F, depois pela radiância da luz e por n·l. Exemplo: rugosidade 0,5, F0 = 0,04 e n = v = l. Então α = 0,25, D = 1/(π·0,0625) ≈ 5,093, V = 0,25 e F = 0,04. O resultado é f ≈ 0,0509.",
    "problemsSolved": [
      "Como fazer o brilho de um material mudar de polido a fosco de forma coerente sob qualquer luz?",
      "Por que meu highlight parece plástico, com borda que some de repente?",
      "Como fazer um mesmo material funcionar em cena diurna, noturna e com mapa de ambiente?"
    ],
    "whenToUse": [
      "Materiais PBR metálicos e dielétricos em tempo real ou offline",
      "Cenas em que o mesmo material precisa responder bem a iluminações diferentes",
      "Pipelines que trocam assets no padrão metalness-roughness"
    ],
    "whenNotToUse": [
      "Estilo cartoon ou chapado, em que o brilho é desenhado pelo artista",
      "Superfícies puramente difusas, onde o termo especular quase não aparece",
      "Hardware muito limitado em que um Blinn-Phong basta para o visual"
    ],
    "advantages": [
      "Cauda longa que se aproxima de medições melhor que Beckmann em várias superfícies",
      "Fórmula fechada e barata, com amostragem por importância conhecida",
      "Parâmetros com significado físico: rugosidade e F0"
    ],
    "limitations": [
      "Um só rebote entre microfacetas: metais rugosos escurecem sem compensação de energia",
      "Rugosidade perto de 0 gera highlight menor que um pixel, com cintilação e risco de estouro em fp16",
      "Ferramentas diferentes usam α = rugosidade ou α = rugosidade², o que muda o visual do mesmo asset",
      "Não representa difração, filmes finos nem camadas sobrepostas sem termos extras"
    ],
    "applications": [
      "Materiais de jogos e motores em tempo real",
      "Renderização offline e path tracing",
      "Visualização de produtos, como carros e joias",
      "Pré-filtragem de mapas de ambiente para image-based lighting"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WGSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++",
        "url": "https://google.github.io/filament/main/filament.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Termo especular GGX para luz e câmera em direções quaisquer (cossenos)\nfunction distribution(NoH, a) {\n  const d = NoH * NoH * (a * a - 1) + 1;\n  return (a * a) / (Math.PI * d * d);\n}\nfunction visibility(NoV, NoL, a) {\n  const a2 = a * a;\n  const gv = NoL * Math.sqrt(NoV * NoV * (1 - a2) + a2);\n  const gl = NoV * Math.sqrt(NoL * NoL * (1 - a2) + a2);\n  return 0.5 / (gv + gl);\n}\nfunction specular(NoV, NoL, NoH, VoH, roughness, f0) {\n  const a = roughness * roughness;\n  const f = f0 + (1 - f0) * Math.pow(1 - VoH, 5);\n  return distribution(NoH, a) * visibility(NoV, NoL, a) * f;\n}\n\n// Invariante: a integral de D(h) * (n.h) no hemisfério vale 1\nlet integral = 0;\nconst steps = 20000;\nconst dt = Math.PI / 2 / steps;\nfor (let i = 0; i < steps; i++) {\n  const t = (i + 0.5) * dt;\n  integral += distribution(Math.cos(t), 0.25) * Math.cos(t) * Math.sin(t) * 2 * Math.PI * dt;\n}\nconst peak = specular(1, 1, 1, 1, 0.5, 0.04);\nconsole.assert(Math.abs(integral - 1) < 1e-4, \"D não normalizada\");\nconsole.assert(Math.abs(peak - 0.05093) < 1e-4, \"pico inesperado\");\nconsole.log(integral.toFixed(4), peak.toFixed(5));",
    "codeLanguage": "javascript",
    "visualDemoKey": "pbr-material",
    "aiBasicPrompt": "Implemente em GLSL o especular GGX para uma luz direcional: entradas n, v, l, rugosidade e F0; saída radiância RGB. Use α = rugosidade². Com rugosidade 0,5, F0 = 0,04 e n = v = l, o BRDF deve dar cerca de 0,0509.",
    "aiAdvancedPrompt": "Implemente um fragment shader PBR com especular Cook-Torrance: D GGX, visibilidade Smith height-correlated e Fresnel de Schlick. Entradas: normal, view e luz em espaço de mundo normalizados, baseColor linear, metallic, roughness e cor da luz. F0 = mix(0,04, baseColor, metallic); difuso Lambert zerado em metais. Faça clamp de roughness em um mínimo, proteja divisões por zero e use saturate nos cossenos. Saída em HDR linear. Valide: a integral de D·(n·h) no hemisfério é 1 e um white furnace test só do especular, com F = 1, nunca devolve mais energia do que entra.",
    "aiKeywords": [
      "GGX",
      "Trowbridge-Reitz",
      "Cook-Torrance",
      "Smith G",
      "height-correlated visibility",
      "Schlick Fresnel",
      "roughness",
      "PBR"
    ],
    "aiCaveats": [
      "Confira se n, v e l estão no mesmo espaço e normalizados",
      "Não divida por 4·(n·l)·(n·v) de novo se a função de visibilidade já inclui esse fator",
      "Em precisão mediump, 1 − (n·h)² perde dígitos e o highlight ganha faixas",
      "Cor e luz precisam estar em espaço linear, com conversão sRGB só na saída"
    ],
    "tags": [
      "pbr",
      "materiais",
      "shaders",
      "renderização",
      "luz",
      "óptica"
    ],
    "references": [
      {
        "title": "Microfacet Models for Refraction through Rough Surfaces",
        "url": "https://www.cs.cornell.edu/~srm/publications/EGSR07-btdf.html",
        "kind": "paper",
        "sourceName": "Cornell University (Walter et al., EGSR 2007)",
        "verified": true
      },
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/main/filament.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      }
    ]
  },
  {
    "slug": "parallax-occlusion-mapping",
    "name": "Parallax Occlusion Mapping",
    "ptName": "Mapeamento de oclusão por paralaxe",
    "acronym": "POM",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Marcha o raio de visão por um height map em tangent space para achar o texel visível e simular relevo com oclusão, sem criar geometria.",
    "technicalExplanation": "O polígono é o topo de um volume raso e o height map diz quanto a superfície desce em cada UV. O fragment shader leva o vetor de visão V para tangent space, onde x e y seguem U e V da textura, e procura o primeiro cruzamento do raio com esse campo de alturas. O deslocamento UV máximo é V.xy/V.z × heightScale, por isso cresce em ângulos rasantes. A busca linear usa N camadas, como no steep parallax, e o POM interpola entre a última amostra acima e a primeira abaixo da superfície. O custo é de até N + 1 leituras do height map por pixel. Relevos finos que caem entre duas amostras são perdidos. A silhueta e o depth buffer continuam os do polígono, a menos que o shader escreva a profundidade.",
    "howItWorks": "1. Calcule V (superfície para o olho) com a matriz TBN. 2. Escolha N, com mais camadas em ângulo rasante. 3. Avance o UV contra V.xy e a profundidade do raio em 1/N, até o raio passar da superfície. 4. Interpole entre as duas últimas amostras. 5. Leia albedo e normal no novo UV. 6. Opcional: marche do ponto achado em direção à luz para o auto-sombreamento. Exemplo: V = (0.6, 0, 0.8), heightScale 0.1, profundidade constante 0.6, N = 4 e u = 0.5. O raio cruza entre as camadas 0.50 e 0.75, a interpolação dá 0.60 e u = 0.455.",
    "problemsSolved": [
      "Como dar profundidade a tijolos ou paralelepípedos sem subdividir a malha?",
      "Por que as pedras da textura não escondem umas às outras quando a câmera se inclina?",
      "Como fazer o relevo de uma textura projetar sombra sobre si mesmo?"
    ],
    "whenToUse": [
      "Superfícies quase planas vistas de perto e em ângulo, como calçadas, muros e pisos",
      "Relevo de frequência baixa ou média com height map disponível",
      "Quando a geometria para displacement real custaria memória ou vértices demais"
    ],
    "whenNotToUse": [
      "Quando o relevo precisa mudar a silhueta ou colidir com objetos",
      "Superfícies distantes ou relevo raso, onde normal mapping basta",
      "GPUs com pouca folga de fragment shader e a superfície cobrindo grande parte da tela"
    ],
    "advantages": [
      "Mostra paralaxe e oclusão entre partes do relevo com a mesma malha",
      "Permite auto-sombreamento marchando o mesmo height map em direção à luz",
      "Ajusta o número de amostras por ângulo de visão e por distância"
    ],
    "limitations": [
      "A silhueta continua reta e denuncia a geometria plana nas bordas",
      "Poucas camadas geram degraus e perdem detalhes finos em ângulos rasantes",
      "Sem escrever a profundidade, interseções com outros objetos ficam erradas",
      "Tangentes erradas, ou UVs espelhadas sem o sinal da bitangente, invertem o sentido do deslocamento"
    ],
    "applications": [
      "Paredes de tijolo e calçamento em jogos",
      "Terreno próximo à câmera com pedras e rachaduras",
      "Letras e entalhes em placas",
      "Visualização arquitetônica de revestimentos"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WebGL2",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// V aponta da superfície para o olho, em tangent space (z = normal).\nfunction pom(uv, V, depthAt, scale, layers) {\n  const step = 1 / layers;\n  const du = (V[0] / V[2]) * scale * step;\n  const dv = (V[1] / V[2]) * scale * step;\n  let u = uv[0], v = uv[1], ray = 0, gap = depthAt(u, v);\n  let prevGap = gap;\n  for (let i = 0; i < layers && gap > 0; i++) {\n    prevGap = gap;\n    u -= du;\n    v -= dv;\n    ray += step;\n    gap = depthAt(u, v) - ray; // <= 0: o raio passou da superfície\n  }\n  if (gap === prevGap) return [u, v];\n  const w = gap / (gap - prevGap); // peso da amostra anterior\n  return [u + du * w, v + dv * w];\n}\n\nconst flat = () => 0.6; // profundidade: 0 = topo, 1 = fundo\nconst hit = pom([0.5, 0.5], [0.6, 0, 0.8], flat, 0.1, 4);\nconsole.assert(Math.abs(hit[0] - 0.455) < 1e-9, hit);\nconsole.log(hit[0].toFixed(3), hit[1].toFixed(3)); // 0.455 0.500",
    "codeLanguage": "javascript",
    "visualDemoKey": "surface-relief",
    "aiBasicPrompt": "Implemente parallax occlusion mapping em um fragment shader. Entradas: UV, vetor de visão em tangent space, mapa de profundidade e heightScale. Saída: UV deslocado para albedo e normal. Critério: ao inclinar a câmera, as saliências escondem as reentrâncias.",
    "aiAdvancedPrompt": "Implemente POM em tangent space. Entradas: UV, TBN, posições da câmera e da luz, height map (branco = topo, convertido em profundidade 1 - h), heightScale, minLayers 8 e maxLayers 32. Escolha as camadas pelo ângulo de visão, faça busca linear e interpole as duas últimas amostras. Calcule dFdx e dFdy do UV original e use textureGrad nas leituras. Adicione auto-sombra marchando em direção à luz. Faça fade para normal mapping à distância. Saídas: UV final e fator de sombra. Critério: com heightScale 0 a imagem é igual à do normal mapping, e a visão frontal não desloca o UV.",
    "aiKeywords": [
      "POM",
      "parallax occlusion mapping",
      "steep parallax",
      "self-shadowing parallax",
      "tangent space",
      "height field ray marching",
      "relief mapping"
    ],
    "aiCaveats": [
      "Confira se o mapa guarda altura ou profundidade; a convenção trocada inverte o relevo",
      "Transforme V e L para tangent space e normalize por pixel antes de marchar",
      "Leituras no loop com UV deslocado podem escolher mip errado; passe os gradientes do UV original",
      "Em atlas, o raio pode ler o tile vizinho; limite o UV ao retângulo do tile"
    ],
    "tags": [
      "shaders",
      "materiais",
      "texturas",
      "renderização",
      "sombras",
      "gpu"
    ],
    "references": [
      {
        "title": "Practical Parallax Occlusion Mapping with Approximate Soft Shadows for Detailed Surface Rendering",
        "url": "https://advances.realtimerendering.com/s2006/Chapter5-Parallax_Occlusion_Mapping_for_detailed_surface_rendering.pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2006 Course, Natalya Tatarchuk",
        "verified": true
      },
      {
        "title": "Parallax Mapping",
        "url": "https://learnopengl.com/Advanced-Lighting/Parallax-Mapping",
        "kind": "article",
        "sourceName": "LearnOpenGL",
        "verified": true
      }
    ]
  },
  {
    "slug": "displacement-mapping",
    "name": "Displacement Mapping",
    "ptName": "Mapeamento de deslocamento",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Move a geometria da superfície a partir de um mapa de altura ou de vetores. O relevo passa a existir na malha e aparece na silhueta.",
    "technicalExplanation": "Cada ponto da superfície é movido antes da rasterização. Na forma escalar, p' = p + n * (h * escala + bias), com h lido do mapa (0 a 1) e n a normal unitária. Na forma vetorial (vector displacement), um mapa RGB guarda (dx, dy, dz), em geral no espaço tangente: p' = p + T*dx + B*dy + N*dz, o que permite saliências que dobram sobre si mesmas. Só os vértices se movem, então a resolução da malha limita o detalhe: um mapa 2K sobre um quad de 4 vértices mostra só 4 amostras. A normal original deixa de valer e precisa de um mapa de normais compatível ou de recálculo.",
    "howItWorks": "1. Subdividir a malha, no modelo ou por tessellation, até o espaçamento dos vértices acompanhar o menor detalhe. 2. No vertex shader ou no estágio após a tessellation, amostrar o mapa na UV do vértice. 3. Somar o deslocamento à posição. Exemplo: h = 0,75, escala = 0,2 e bias = -0,1 dão 0,75 * 0,2 - 0,1 = 0,05 unidade ao longo da normal. 4. Ajustar a normal. 5. Aplicar o mesmo deslocamento no passe de sombra e aumentar o volume envolvente usado no culling.",
    "problemsSolved": [
      "Como fazer o relevo de uma textura aparecer no contorno do objeto?",
      "Como gerar um terreno em 3D a partir de uma imagem em tons de cinza?",
      "Como fazer o relevo de uma superfície projetar sombra sobre ela mesma?"
    ],
    "whenToUse": [
      "Relevo grande o bastante para mudar a silhueta, como pedras e terreno.",
      "Câmera próxima ou em ângulo rasante, onde o parallax mapping se denuncia.",
      "Detalhe esculpido assado de uma malha densa para uma malha base."
    ],
    "whenNotToUse": [
      "Poros e riscos finos vistos de longe: um mapa de normais custa menos.",
      "Malha de poucos vértices sem subdivisão disponível; WebGL e WebGPU não têm estágio de tessellation.",
      "Colisão precisa feita na CPU sem repetir o mesmo deslocamento."
    ],
    "advantages": [
      "Silhueta, oclusão e sombras refletem o relevo.",
      "Uma malha base e um mapa geram várias variações ao mudar a escala.",
      "A densidade de vértices pode variar com a distância via tessellation."
    ],
    "limitations": [
      "Exige muitos vértices, com custo em memória e no vertex shader, repetido no passe de sombra.",
      "Vértices duplicados em costuras de UV ou arestas duras, com h ou n diferentes, abrem frestas.",
      "Altura em 8 bits tem só 256 níveis e gera degraus com escala grande.",
      "Raycast e culling na CPU continuam vendo a malha original."
    ],
    "applications": [
      "Terrenos a partir de height maps",
      "Pedra, tijolo e calçamento em close",
      "Personagens e criaturas esculpidos para filme",
      "Ondas em superfícies de água"
    ],
    "technologies": [
      "GPU",
      "Vertex shader",
      "Tessellation shader",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "three.js (MeshStandardMaterial.displacementMap)",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/MeshStandardMaterial.html"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Desloca um vértice por altura escalar e por vetor no espaço tangente.\nconst add = (a, b) => a.map((v, i) => v + b[i]);\nconst mul = (a, s) => a.map((v) => v * s);\n\nfunction scalarDisplace(p, n, h, scale, bias) {\n  return add(p, mul(n, h * scale + bias));\n}\n\nfunction vectorDisplace(p, t, b, n, d) {\n  return add(p, add(mul(t, d[0]), add(mul(b, d[1]), mul(n, d[2]))));\n}\n\nconst p = [1, 0, 2];\nconst t = [1, 0, 0];\nconst b = [0, 0, -1];\nconst n = [0, 1, 0];\n\nconst s = scalarDisplace(p, n, 0.75, 0.2, -0.1);\nconsole.assert(Math.abs(s[1] - 0.05) < 1e-9, \"altura errada\");\n\nconst v = vectorDisplace(p, t, b, n, [0.1, 0.2, 0.05]);\nconst expected = [1.1, 0.05, 1.8];\nconsole.assert(v.every((c, i) => Math.abs(c - expected[i]) < 1e-9), \"vetor errado\");\nconsole.log(s, v);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Aplique displacement mapping escalar a um plano subdividido em three.js usando um height map. Exponha displacementScale e displacementBias em controles. Critério: com a câmera rasante, o contorno do plano mostra o relevo.",
    "aiAdvancedPrompt": "Implemente displacement em um vertex shader. Entradas: malha com position, normal, tangent e uv; mapa de altura linear; uScale e uBias em unidades de objeto. Calcule p' = p + n*(h*uScale+uBias), recalcule a normal por diferenças finitas entre amostras vizinhas respeitando o tamanho real do texel no objeto, aplique o mesmo deslocamento no material de sombra e amplie a bounding sphere. Critério: com uScale = 0 e uBias = 0 a imagem é igual à original e, com relevo ativo, a sombra acompanha a silhueta.",
    "aiKeywords": [
      "displacement mapping",
      "vertex displacement",
      "vector displacement",
      "height map",
      "tessellation",
      "displacementScale",
      "normal recalculation"
    ],
    "aiCaveats": [
      "Em three.js o displacementMap é escalar; vector displacement pede shader próprio.",
      "Mapa de altura é dado linear: mantenha NoColorSpace, sem conversão sRGB.",
      "No vertex shader não há derivadas automáticas: escolha o nível de mip explicitamente.",
      "Escala em unidades de objeto muda junto com a escala do modelo."
    ],
    "tags": [
      "geometria",
      "shaders",
      "materiais",
      "texturas",
      "malhas",
      "gpu"
    ],
    "references": [
      {
        "title": "Shade Trees",
        "url": "https://history.siggraph.org/?p=107464",
        "kind": "paper",
        "sourceName": "ACM SIGGRAPH History Archives (Robert L. Cook, 1984)",
        "verified": true
      },
      {
        "title": "MeshStandardMaterial",
        "url": "https://threejs.org/docs/pages/MeshStandardMaterial.html",
        "kind": "docs",
        "sourceName": "three.js",
        "verified": true
      }
    ]
  },
  {
    "slug": "tessellation",
    "name": "Tessellation",
    "ptName": "Tesselação",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Subdivide patches de uma malha em muitos triângulos na GPU, com densidade escolhida por aresta, para dar detalhe geométrico só onde a tela precisa.",
    "technicalExplanation": "A malha base guarda patches grosseiros e a GPU gera os vértices durante o frame. No Direct3D 11, o hull shader define os fatores de tesselação, um estágio fixo cria pontos (u, v) no patch e o domain shader calcula a posição de cada um. No OpenGL, os equivalentes são o control shader e o evaluation shader. Com fator uniforme n, um triângulo vira cerca de 1,5n² triângulos no Direct3D 11, então dobrar o fator quadruplica o custo. O limite por aresta no Direct3D 11 é 64. Subdividir não cria forma: o relevo vem de um mapa de altura ou de uma superfície curva avaliada nos pontos novos. WebGL 2 e WebGPU não têm esses estágios.",
    "howItWorks": "1) Para cada aresta, estime o tamanho na tela. Uma aresta de 2 m, paralela à tela e a 10 m da câmera, com focal de 1000 px, mede cerca de 200 px. 2) Com alvo de 8 px por segmento, o fator é 25. 3) A GPU subdivide o patch conforme os fatores. 4) Cada ponto interpola os vértices do patch e é deslocado pela altura amostrada. Em WebGPU, um compute shader escolhe os fatores e escreve os triângulos em buffers para um draw indireto, ou o vertex shader desloca grades já subdivididas em vários níveis, escolhidas por distância. Em WebGL 2 restam essas grades e a subdivisão na CPU.",
    "problemsSolved": [
      "Como mostrar relevo real em uma parede ou terreno sem carregar uma malha com milhões de triângulos?",
      "Como dar mais triângulos ao que está perto da câmera e menos ao que está longe?",
      "Por que a silhueta continua reta mesmo com um normal map forte?"
    ],
    "whenToUse": [
      "Deslocamento que precisa mudar a silhueta e receber sombra correta em superfícies vistas de perto.",
      "Terrenos e superfícies curvas cuja densidade varia muito com a distância.",
      "Pipelines nativos (Direct3D 11/12, Vulkan, OpenGL 4) com os estágios disponíveis."
    ],
    "whenNotToUse": [
      "Detalhe raso visto de frente: normal map ou parallax occlusion mapping custa menos.",
      "Malhas já densas, em que os triângulos novos ficam menores que um pixel.",
      "Quando o alvo é WebGL 2 e poucos níveis de malha pré-subdividida resolvem."
    ],
    "advantages": [
      "A malha armazenada e animada permanece pequena.",
      "A densidade se ajusta por aresta e por frame.",
      "Fatores fracionários permitem transição gradual, sem saltos visíveis."
    ],
    "limitations": [
      "Fatores diferentes nos dois lados de uma aresta compartilhada abrem frestas; o mesmo ocorre se UV ou normal divergem na costura e o deslocamento muda.",
      "Triângulos de poucos pixels desperdiçam sombreamento, porque a GPU processa fragmentos em blocos de 2x2.",
      "O deslocamento sai do volume original e o culling pode descartar patches visíveis se os bounds não forem ampliados.",
      "Colisão e ray casting na CPU continuam vendo a malha base."
    ],
    "applications": [
      "Terrenos com relevo próximo à câmera",
      "Paredes de tijolo, pedra e calçamento",
      "Superfícies de subdivisão Catmull-Clark em personagens",
      "Superfície de água e neve deformável"
    ],
    "technologies": [
      "Direct3D 11",
      "OpenGL 4",
      "Vulkan",
      "WebGPU compute shaders"
    ],
    "libraries": [],
    "languages": [
      "HLSL",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Um lado de patch: o fator depende só da aresta, assim os vizinhos concordam.\nfunction edgeFactor(a, b, camera, targetPx, focalPx) {\n  const mid = a.map((v, i) => (v + b[i]) / 2);\n  const len = Math.hypot(...a.map((v, i) => v - b[i]));\n  const dist = Math.hypot(...mid.map((v, i) => v - camera[i]));\n  const px = (len * focalPx) / dist;\n  return Math.min(64, Math.max(1, Math.ceil(px / targetPx)));\n}\n\n// Domain shader: ponto baricêntrico (u, v, w) mais deslocamento na normal.\nfunction domainPoint(p, [u, v, w], normal, height) {\n  return [0, 1, 2].map(\n    (i) => u * p[0][i] + v * p[1][i] + w * p[2][i] + normal[i] * height\n  );\n}\n\nconst A = [0, 0, 0], B = [2, 0, 0], camera = [1, 0, 10];\nconst f = edgeFactor(A, B, camera, 8, 1000);\nconsole.assert(f === 25, 'fator esperado: 200 px / 8 px = 25');\nconsole.assert(f === edgeFactor(B, A, camera, 8, 1000), 'aresta compartilhada');\n\nconst q = domainPoint([A, B, [0, 2, 0]], [0.25, 0.5, 0.25], [0, 0, 1], 0.1);\nconsole.assert(q[0] === 1 && q[1] === 0.5 && q[2] === 0.1, 'ponto deslocado');\nconsole.log(f, Math.floor(1.5 * f * f), q); // 937 triângulos com fator uniforme inteiro",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente deslocamento com densidade adaptativa para um plano em WebGL 2: grades pré-subdivididas em 4 níveis, escolha por distância, altura lida no vertex shader. Entradas: height map e amplitude em metros. Critério: nenhuma fresta visível entre blocos de níveis diferentes.",
    "aiAdvancedPrompt": "Implemente adaptive tessellation em WebGPU com compute shader. Entradas: malha triangular indexada, height map, câmera, alvo em pixels por segmento e fator máximo. Saídas: buffers de vértices e argumentos de draw indireto. Calcule o fator só a partir dos dois extremos de cada aresta, em ordem canônica, para os vizinhos coincidirem. Limite o total gerado e reduza os fatores antes de estourar o buffer. Amplie os bounds pela amplitude. Critério: visão em wireframe sem frestas ao mover a câmera e segmentos próximos do alvo.",
    "aiKeywords": [
      "hull shader",
      "domain shader",
      "adaptive tessellation",
      "tessellation factor",
      "displacement",
      "compute tessellation",
      "crack-free"
    ],
    "aiCaveats": [
      "WebGL 2 e WebGPU não expõem hull nem domain shader; código que os declare não compila.",
      "Calcular o fator pelo centro do triângulo dá valores diferentes em vizinhos e abre frestas; calcule por aresta.",
      "No Direct3D 11, fator de aresta 0 ou NaN descarta o patch inteiro.",
      "Informe a unidade da amplitude e recalcule as normais depois de deslocar, ou a iluminação fica plana."
    ],
    "tags": [
      "gpu",
      "performance",
      "geometria",
      "malhas",
      "renderização",
      "shaders"
    ],
    "references": [
      {
        "title": "Tessellation Stages",
        "url": "https://learn.microsoft.com/en-us/windows/win32/direct3d11/direct3d-11-advanced-stages-tessellation",
        "kind": "docs",
        "sourceName": "Microsoft Learn",
        "verified": true
      },
      {
        "title": "Adaptive Tessellation and Subdivision",
        "url": "https://advances.realtimerendering.com/s2026/content/Adaptive%20Tessellation%20and%20Subdivision_7.pdf",
        "kind": "article",
        "sourceName": "John Hable, SIGGRAPH 2026",
        "verified": true
      },
      {
        "title": "Investigation: Tessellation (gpuweb #445)",
        "url": "https://github.com/gpuweb/gpuweb/issues/445",
        "kind": "repo",
        "sourceName": "gpuweb",
        "verified": true
      }
    ]
  },
  {
    "slug": "micro-displacement",
    "name": "Micro-Displacement",
    "ptName": "Microdeslocamento",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Deslocamento de geometria na escala do pixel: cada triângulo base é subdividido em microtriângulos cujos vértices são movidos, mudando silhueta e oclusão.",
    "technicalExplanation": "Uma malha grossa guarda a forma geral e um campo escalar guarda o detalhe. Cada microvértice vem de coordenadas baricêntricas (u, v, w): p = interp(P) + interp(D) * d, com d em [0,1] e D sem normalizar. No nível n há 4^n microtriângulos e (2^n+1)(2^n+2)/2 microvértices. Como d é limitado, a superfície fica entre os triângulos P e P + D, o que dá um volume envolvente para culling e ray tracing. O formato micromesh da NVIDIA (displaced micro-mesh) vai até o nível 5 (1024 microtriângulos) e usa d em unorm11. Micropolygon é o polígono do tamanho de um pixel ou menor (quads no REYES, triângulos no Nanite). O detalhe é geometria de verdade, gerada ou percorrida pelo hardware ou pelo renderizador.",
    "howItWorks": "1. Criar a malha base e, por vértice, um vetor de deslocamento D. 2. Escolher o nível de subdivisão pelo tamanho na tela ou pelo erro aceito. 3. Amostrar o mapa de altura ou gravar um valor por microvértice. 4. Interpolar P e D e somar D * d. 5. Nas bordas entre níveis diferentes, colapsar arestas para não abrir frestas. Exemplo: P0=(0,0,0), P1=(1,0,0), P2=(0,1,0), D em z = 0.1, 0.1 e 0.3. Com pesos (0.25, 0.25, 0.5) e d=0.5, a posição base é (0.25, 0.5, 0), D é 0.2 em z e o ponto final é (0.25, 0.5, 0.1).",
    "problemsSolved": [
      "Como mostrar poros, rachaduras e pedras que aparecem também na silhueta?",
      "Como ter milhões de triângulos de detalhe sem guardar todos os vértices e índices?"
    ],
    "whenToUse": [
      "Close-ups de rocha, tijolo, pele ou escultura escaneada em que a silhueta plana denuncia o normal map.",
      "Ray tracing de superfícies densas em que o BVH da malha expandida não cabe na memória.",
      "Malhas Nanite no Unreal que precisam de detalhe vindo de mapa de deslocamento."
    ],
    "whenNotToUse": [
      "Superfícies vistas de longe, em que um normal map dá quase o mesmo resultado com menos custo.",
      "Alvos sem suporte de hardware ou engine, como WebGL 2, que não tem estágio de tessellation."
    ],
    "advantages": [
      "Silhueta, oclusão e sombras seguem o relevo.",
      "Um escalar por microvértice ocupa muito menos que posições e índices completos.",
      "A densidade pode variar por triângulo conforme a distância."
    ],
    "limitations": [
      "Com deslocamento escalar ao longo de D não há saliências que dobrem sobre si.",
      "Níveis diferentes em arestas vizinhas e valores divergentes em costuras de UV abrem frestas.",
      "Triângulos menores que um pixel geram aliasing e sombreamento redundante no rasterizador.",
      "Um pico isolado exige D mais longo, reduz a precisão da quantização e incha o volume envolvente."
    ],
    "applications": [
      "Superfícies de rocha e terreno em jogos com geometria virtualizada.",
      "Assets escaneados de museu e fotogrametria.",
      "Pele e criaturas em renderização de filme.",
      "Ray tracing de ativos com alta contagem de triângulos."
    ],
    "technologies": [
      "NVIDIA Micro-Mesh",
      "Unreal Engine Nanite"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Microvértice deslocado: p = interp(P) + interp(D) * d\nconst P = [[0, 0, 0], [1, 0, 0], [0, 1, 0]];\nconst D = [[0, 0, 0.1], [0, 0, 0.1], [0, 0, 0.3]];\n\nfunction interp(tri, bary) {\n  return [0, 1, 2].map(k =>\n    tri[0][k] * bary[0] + tri[1][k] * bary[1] + tri[2][k] * bary[2]);\n}\n\nfunction microVertex(bary, d) {\n  const p = interp(P, bary);\n  const dir = interp(D, bary); // sem normalizar\n  const q = Math.round(d * 2047) / 2047; // unorm11\n  return p.map((x, k) => x + dir[k] * q);\n}\n\nconst level = 3;\nconst n = 2 ** level;\nconst vertices = [];\nconst triangles = [];\nconst id = (i, j) => i * (n + 1) - (i * (i - 1)) / 2 + j;\nfor (let i = 0; i <= n; i++) {\n  for (let j = 0; j <= n - i; j++) {\n    vertices.push(microVertex([(n - i - j) / n, i / n, j / n], 0.5));\n    if (i + j < n) triangles.push([id(i, j), id(i + 1, j), id(i, j + 1)]);\n    if (i + j < n - 1) triangles.push([id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)]);\n  }\n}\nconst point = microVertex([0.25, 0.25, 0.5], 0.5);\n\nconsole.assert(triangles.length === 4 ** level && vertices.length === 45);\nconsole.assert(Math.max(...triangles.flat()) === vertices.length - 1);\nconsole.assert(Math.abs(point[2] - 0.1) < 1e-3);\nconsole.log(triangles.length, vertices.length, point);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente micro-displacement em CPU: receba um triângulo com 3 posições, 3 vetores de deslocamento, um nível n e uma função d(u,v) em [0,1]. Devolva vértices e índices. Critério: 4^n triângulos e (2^n+1)(2^n+2)/2 vértices.",
    "aiAdvancedPrompt": "Implemente micro-displacement adaptativo. Entradas: malha base indexada, vetor de deslocamento por vértice, mapa de altura em [0,1], câmera e erro alvo em pixels. Saídas: nível por triângulo (0 a 5), flags de redução de aresta e posições p = interp(P) + interp(D) * d sem normalizar D. Vizinhos podem diferir em no máximo 1 nível. Meça: nenhuma aresta aberta entre triângulos adjacentes, contagem 4^n antes da redução de bordas e todo vértice dentro do volume entre P e P + D.",
    "aiKeywords": [
      "micro-displacement",
      "micromesh",
      "displaced micro-mesh",
      "micropolygon",
      "subdivisão baricêntrica",
      "adaptive tessellation",
      "Nanite tessellation"
    ],
    "aiCaveats": [
      "D e d precisam estar no mesmo espaço e nas unidades da malha; escala não uniforme do objeto altera o relevo.",
      "A normal da malha base não serve para o relevo: calcule pela superfície deslocada ou use normal map coerente.",
      "Displaced micro-mesh foi descontinuado: a NVIDIA arquivou o toolkit em 2025 e a extensão VK_NV_displacement_micromap está obsoleta; em projeto novo, avalie RTX Mega Geometry.",
      "No Unreal, o ray tracing usa a Fallback Mesh por padrão e o detalhe do Nanite pode sumir nele."
    ],
    "tags": [
      "geometria",
      "materiais",
      "malhas",
      "gpu",
      "renderização",
      "ray-tracing"
    ],
    "references": [
      {
        "title": "NVIDIA Micro-Mesh",
        "url": "https://developer.nvidia.com/rtx/ray-tracing/micro-mesh",
        "kind": "docs",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "Micro-Mesh Basics",
        "url": "https://developer.download.nvidia.com/ProGraphics/nvpro-samples/slides/Micro-Mesh_Basics.pdf",
        "kind": "docs",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Nanite Virtualized Geometry in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/nanite-virtualized-geometry-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "height-based-blending",
    "name": "Height-Based Blending",
    "ptName": "Mistura por altura",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Mistura materiais comparando o mapa de altura de cada um junto com a máscara de pintura. A lama enche primeiro as frestas do calçamento e só depois cobre o topo das pedras.",
    "technicalExplanation": "Um lerp comum usa só a máscara t e cria uma faixa translúcida em que os dois materiais se sobrepõem. No height blend, cada camada i recebe uma pontuação s_i = h_i + w_i, com h_i a altura da textura e w_i o peso da máscara (para duas camadas, 1-t e t). O limiar é m = max(s_i) - d, e o peso final é b_i = max(s_i - m, 0), dividido pela soma dos b_i. O parâmetro d define a largura da transição: d pequeno dá borda dura, d grande se aproxima de uma mistura suave. A soma dos pesos finais é 1. O custo extra é ler uma altura por camada, que pode ficar no canal alfa de outra textura. A geometria não muda.",
    "howItWorks": "1) Leia a altura e a cor de cada material no mesmo texel. 2) Some a altura ao peso da máscara. 3) Subtraia d da maior soma. 4) Recorte os negativos e normalize. 5) Aplique os mesmos pesos a albedo, normal e roughness. Exemplo com d = 0,2, t = 0,5 e lama com h = 0,3. No topo de uma pedra (h = 0,8), as somas são 1,3 e 0,8, o limiar é 1,1 e os pesos são 0,2 e 0: só aparece pedra. Na fresta (h = 0,2), as somas são 0,7 e 0,8, o limiar é 0,6 e os pesos são 0,1 e 0,2: aparece 2/3 de lama.",
    "problemsSolved": [
      "Como fazer a lama entrar primeiro nas frestas entre as pedras?",
      "Como tirar o aspecto de fade transparente na transição entre duas texturas do terreno?",
      "Como fazer areia, neve ou musgo avançar seguindo o relevo do material de baixo?"
    ],
    "whenToUse": [
      "Transições de terreno entre materiais com relevo distinto, como pedra e areia",
      "Pintura por vertex color ou splat map que precisa de bordas irregulares",
      "Acúmulo controlado por um parâmetro, como lama, neve ou água subindo"
    ],
    "whenNotToUse": [
      "Materiais sem relevo, como tintas lisas, em que um lerp basta",
      "Quando não há mapa de altura confiável e não dá para gerar um",
      "Quando o objetivo é mudar a silhueta, o que pede displacement"
    ],
    "advantages": [
      "Bordas seguem a forma das pedras e grãos sem pintar máscaras detalhadas",
      "Custa poucas operações além das leituras de textura",
      "O parâmetro d controla a dureza da borda"
    ],
    "limitations": [
      "Alturas de materiais diferentes usam escalas arbitrárias; sem ajustar faixa e offset, uma camada domina a outra",
      "Com d perto de zero a borda serrilha e cintila à distância, e com d = 0 todos os pesos zeram e a normalização vira 0/0",
      "Mips distantes tiram a média das alturas e mudam o desenho da transição",
      "Cada camada ativa exige suas leituras de textura, o que pesa com muitas camadas"
    ],
    "applications": [
      "Terrenos de jogos com várias camadas",
      "Calçamento com lama, areia ou neve nas juntas",
      "Paredes com reboco gasto revelando tijolos",
      "Vertex painting em assets modulares"
    ],
    "technologies": [
      "Fragment shader",
      "Splat mapping",
      "Unreal Engine"
    ],
    "libraries": [
      {
        "name": "HeightLerp (material function)",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/texturing-material-functions-in-unreal-engine"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL"
    ],
    "codeExample": "// Height blend de dois materiais em um texel (pesos 1-t e t)\nfunction heightBlend(hA, hB, t, depth = 0.2) {\n  const a = hA + (1 - t);\n  const b = hB + t;\n  const top = Math.max(a, b) - depth;\n  const wa = Math.max(a - top, 0);\n  const wb = Math.max(b - top, 0);\n  return wb / (wa + wb); // fração do material B\n}\n\nconst stone = 0.8;\nconst crevice = 0.2;\nconst mud = 0.3;\n\nconst onStone = heightBlend(stone, mud, 0.5);\nconst inCrevice = heightBlend(crevice, mud, 0.5);\n\nconsole.assert(onStone === 0, 'a pedra alta fica sem lama');\nconsole.assert(Math.abs(inCrevice - 2 / 3) < 1e-9, 'a fresta recebe 2/3 de lama');\nconsole.log({ onStone, inCrevice });\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva um fragment shader que misture pedra e lama por height blend. Entradas: albedo e altura de cada material, máscara t de 0 a 1 e largura d = 0,2. Saída: cor final. Critério: com t = 0,5 a lama aparece nas frestas e o topo das pedras fica limpo.",
    "aiAdvancedPrompt": "Implemente height blend (heightlerp) para 4 camadas de terreno. Entradas por camada: albedo, normal, roughness, altura em 0..1, escala e offset de altura; pesos vindos de um splat map RGBA; largura d com mínimo de 0,01. Calcule s_i = h_i*escala_i + offset_i + w_i, m = max(s_i) - d só entre camadas com w_i > 0, b_i = max(s_i - m, 0) normalizado. Camadas com w_i = 0 devem ter b_i = 0. Aplique os mesmos b_i a albedo, roughness e normal, renormalizando a normal. Saída: GBuffer. Critério: pesos somam 1 em todo pixel, camada não pintada nunca aparece e um modo de debug mostra b_i em cores.",
    "aiKeywords": [
      "height blend",
      "heightlerp",
      "mistura por altura",
      "texture splatting",
      "splat map",
      "terrain material",
      "vertex painting"
    ],
    "aiCaveats": [
      "A fórmula s_i = h_i + w_i deixa uma camada com peso 0 aparecer se sua altura for muito alta; exclua essa camada do máximo e zere o peso final dela",
      "Não interprete mapa de altura como sRGB: leia como dado linear",
      "Misturar normais por soma ponderada exige renormalizar o vetor",
      "Confirme se o mapa é altura ou profundidade, pois o sentido invertido põe a lama no topo"
    ],
    "tags": [
      "materiais",
      "texturas",
      "shaders",
      "terrenos",
      "renderização"
    ],
    "references": [
      {
        "title": "Advanced Terrain Texture Splatting",
        "url": "https://gamedeveloper.com/programming/advanced-terrain-texture-splatting",
        "kind": "article",
        "sourceName": "Game Developer (Andrey Mishkinis)",
        "verified": true
      },
      {
        "title": "Texturing Material Functions in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/texturing-material-functions-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "curvature-maps",
    "name": "Curvature Maps",
    "ptName": "Mapas de Curvatura",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Textura em tons de cinza que registra onde a superfície é convexa, plana ou côncava, usada como máscara para destacar quinas e sombrear frestas.",
    "technicalExplanation": "Curvatura mede quanto a normal gira por unidade de distância na superfície. Num círculo ou esfera de raio r ela vale 1/r, então tem unidade de 1/comprimento e muda com a escala do modelo. Uma estimativa por aresta é k = dot(n1 - n0, p1 - p0) / |p1 - p0|², positiva no convexo e negativa no côncavo. A curvatura média, (k1 + k2) / 2, resume as duas direções principais. Para virar textura, o valor é escalado, limitado e deslocado: g = 0.5 + 0.5 * clamp(k * escala, -1, 1). Cinza médio é plano, claro é quina e escuro é fresta. É um dado linear, sem sRGB, e descreve só a forma: não depende de luz nem de câmera.",
    "howItWorks": "O baker percorre os texels do layout UV, acha o ponto correspondente na malha e mede a variação das normais ao redor, na própria malha, na malha de alta resolução ou num normal map. O valor é normalizado e gravado. Exemplo com escala 1, unidades em metros e k medido na direção que cruza a quina ou a canaleta: numa quina arredondada de raio 2 m, k = 0.5 e o cinza é 0.75. Numa face plana, k = 0 e o cinza é 0.5. Numa canaleta de raio 2 m, k = -0.5 e o cinza é 0.25. No material, a parte acima de 0.5 vira máscara de desgaste e a parte abaixo vira máscara de sujeira.",
    "problemsSolved": [
      "Como fazer a tinta descascar só nas quinas sem pintar cada uma à mão?",
      "Como acumular sujeira nas frestas de um modelo automaticamente?",
      "Como realçar os relevos de um objeto que parece chapado sob luz difusa?"
    ],
    "whenToUse": [
      "Gerar máscaras procedurais de desgaste e sujeira a partir da geometria",
      "Texturizar muitos assets com o mesmo material inteligente",
      "Reforçar a leitura de formas em estilos pintados à mão"
    ],
    "whenNotToUse": [
      "Para escurecer áreas ocultas por outras partes, caso de ambient occlusion",
      "Em malhas que deformam muito e mudam de curvatura durante a animação",
      "Quando a textura é repetida (tileable) e não segue a forma do objeto"
    ],
    "advantages": [
      "Custa uma amostra de textura em tempo de execução",
      "Separa convexo e côncavo num único canal",
      "Cabe num canal de uma textura empacotada com outras máscaras"
    ],
    "limitations": [
      "O resultado depende da escala do modelo e da faixa de normalização: assets com bakes diferentes recebem desgaste de intensidade diferente",
      "Normalização automática por mínimo e máximo pode criar emendas entre UDIMs",
      "Ruído, triangulação irregular e emendas de UV aparecem como linhas e manchas na máscara",
      "Em 8 bits, curvaturas suaves ficam em poucos níveis perto de 0.5 e geram faixas"
    ],
    "applications": [
      "Desgaste de borda em metal pintado",
      "Sujeira e ferrugem em frestas de props e veículos",
      "Máscaras de materiais inteligentes em ferramentas de texturização",
      "Contorno e realce de relevo em visualização de malhas escaneadas"
    ],
    "aiBasicPrompt": "Escreva um shader GLSL que leia um curvature map linear (0.5 = plano) e gere duas máscaras: desgaste para valores acima de 0.5 e sujeira para valores abaixo. Exponha força e contraste de cada uma. Critério: com textura uniforme em 0.5, as duas máscaras valem zero.",
    "aiAdvancedPrompt": "Implemente o bake de curvatura por vértice para uma malha triangular indexada. Entradas: posições, normais suaves, índices e parâmetro escala em unidades de comprimento. Para cada aresta calcule dot(n1 - n0, p1 - p0) / |p1 - p0|², faça a média nos vértices das pontas e codifique 0.5 + 0.5 * clamp(k * escala, -1, 1). Solde antes os vértices duplicados por emendas de UV e ignore arestas de comprimento zero. Saída: Float32Array com um valor por vértice. Critério: esfera de raio 2 dá k = 0.5 com erro menor que 1%, a mesma esfera com normais invertidas dá -0.5 e um plano dá cinza 0.5.",
    "aiCaveats": [
      "Agentes costumam carregar o mapa como sRGB, o que desloca o ponto neutro de 0.5",
      "Calcular no espaço do objeto sem considerar a escala do modelo muda o valor, que é inverso ao comprimento",
      "Vértices separados por emendas de UV ou hard edges quebram a vizinhança se não forem soldados",
      "A convenção de cinza e de canal Y do normal map varia entre ferramentas e deve ser conferida"
    ],
    "technologies": [
      "Substance 3D Painter",
      "Substance 3D Designer",
      "Blender"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Curvatura por aresta: (dn . dp) / |dp|^2, positiva no convexo\nconst sub = (a, b) => a.map((v, i) => v - b[i]);\nconst dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0);\n\nfunction edgeCurvature(p0, n0, p1, n1) {\n  const dp = sub(p1, p0);\n  return dot(sub(n1, n0), dp) / dot(dp, dp);\n}\n\n// 0.5 é plano, claro é convexo, escuro é côncavo\nfunction encode(k, scale) {\n  return 0.5 + 0.5 * Math.max(-1, Math.min(1, k * scale));\n}\n\n// dois pontos sobre um círculo de raio r (sign -1 inverte a normal)\nfunction sample(r, angle, sign) {\n  const n = [Math.cos(angle), Math.sin(angle), 0];\n  return { p: n.map(v => v * r), n: n.map(v => v * sign) };\n}\n\nfor (const sign of [1, -1]) {\n  const a = sample(2, 0, sign), b = sample(2, 0.3, sign);\n  const k = edgeCurvature(a.p, a.n, b.p, b.n);\n  console.assert(Math.abs(k - sign * 0.5) < 1e-9, \"k deve ser 1/r com sinal\");\n  console.log(\"k =\", k.toFixed(3), \"cinza =\", encode(k, 1).toFixed(3));\n}",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "curvature map",
      "convexity map",
      "cavity map",
      "mesh map baking",
      "edge mask",
      "mean curvature"
    ],
    "tags": [
      "materiais",
      "texturas",
      "pbr",
      "geometria",
      "malhas"
    ],
    "references": [
      {
        "title": "Curvature",
        "url": "https://experienceleague.adobe.com/en/docs/substance-3d/bakers/bakers-settings/curvature",
        "kind": "docs",
        "sourceName": "Adobe Substance 3D",
        "verified": true
      },
      {
        "title": "Curvature from Mesh",
        "url": "https://experienceleague.adobe.com/en/docs/substance-3d/bakers/bakers-settings/curvature-from-mesh",
        "kind": "docs",
        "sourceName": "Adobe Substance 3D",
        "verified": true
      }
    ]
  },
  {
    "slug": "layered-materials",
    "name": "Layered Materials",
    "ptName": "Materiais em camadas",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Monta uma superfície a partir de uma pilha ordenada de materiais PBR reutilizáveis, cada um com sua máscara de cobertura, como metal, tinta e sujeira.",
    "technicalExplanation": "Separe duas coisas: a biblioteca, onde cada material (aço, tinta, poeira) é definido uma vez, e a pilha, que diz a ordem e a máscara de cada camada no asset. Há dois modelos. Na mistura de parâmetros, a pilha interpola albedo, roughness, metallic e normal antes da luz, e a BSDF é avaliada uma vez. Na BSDF em camadas, cada camada tem resposta óptica própria. Uma aproximação comum, usada no OpenPBR, é f = f_topo + (1 - E_topo) · f_base, onde E_topo é o albedo direcional do topo. A primeira é barata e serve para camadas opacas lado a lado. A segunda representa verniz sobre tinta, com dois reflexos. O custo de amostragem cresce com o número de camadas avaliadas no pixel.",
    "howItWorks": "1) Crie na biblioteca materiais com os mesmos canais e convenções. 2) Defina a pilha de baixo para cima: base, revestimento, desgaste, sujeira. 3) Dê a cada camada uma máscara de 0 a 1, pintada, gerada de curvatura ou oclusão, ou procedural. 4) Em cada pixel, componha: r = r·(1 - m) + r_camada·m. Exemplo: aço com roughness 0,3, tinta 0,5 com máscara 1 e poeira 0,9 com máscara 0,25. Depois da tinta, r = 0,5. Depois da poeira, r = 0,5·0,75 + 0,9·0,25 = 0,6. 5) Envie o resultado ao modelo de iluminação, ou grave em texturas (bake) se a pilha não muda em tempo de execução.",
    "problemsSolved": [
      "Como reaproveitar o mesmo aço, tinta e sujeira em muitos objetos sem pintar texturas únicas para cada um?",
      "Como mostrar tinta descascada revelando o metal por baixo, com controle por região?",
      "Como mudar um material uma vez e atualizar todos os assets que o usam?"
    ],
    "whenToUse": [
      "Assets grandes, como veículos e arquitetura, que precisam de densidade de textura alta com materiais tileáveis.",
      "Famílias de objetos com variações de cor, desgaste ou sujeira.",
      "Superfícies com revestimento, como verniz ou pintura sobre metal."
    ],
    "whenNotToUse": [
      "O objeto é pequeno ou único e um conjunto PBR assado resolve com menos amostragens.",
      "O alvo tem orçamento apertado de samplers e banda, como celulares de entrada.",
      "A superfície usa um só material sem variação espacial."
    ],
    "advantages": [
      "Materiais da biblioteca são editados em um lugar e propagados.",
      "Máscaras de baixa resolução combinam com detalhe tileável de alta densidade.",
      "Variações saem da troca de camadas e máscaras, sem novas texturas completas."
    ],
    "limitations": [
      "Cada camada ativa soma leituras de textura e instruções por pixel, mesmo onde a máscara quase não aparece.",
      "Interpolar parâmetros não reproduz camadas ópticas: verniz sobre base rugosa perde o segundo reflexo.",
      "Normais não podem ser apenas somadas ou interpoladas sem renormalizar.",
      "Máscaras filtradas criam valores intermediários de metallic e franjas nas bordas."
    ],
    "applications": [
      "Veículos e armas com pintura, arranhões e poeira.",
      "Paredes e pisos de cenários com musgo, umidade e sujeira.",
      "Bibliotecas de materiais compartilhadas entre artistas.",
      "Verniz automotivo e madeira envernizada em renderização offline."
    ],
    "technologies": [
      "Unreal Engine Material Layers",
      "OpenPBR",
      "MaterialX"
    ],
    "libraries": [
      {
        "name": "MaterialX",
        "ecosystem": "C++/Python",
        "url": "https://github.com/AcademySoftwareFoundation/MaterialX"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "const lerp = (a, b, t) => a + (b - a) * t;\n\n// Biblioteca: cada material é definido uma vez e reutilizado.\nconst library = {\n  aco: { albedo: 0.56, roughness: 0.3, metallic: 1 },\n  tinta: { albedo: 0.2, roughness: 0.5, metallic: 0 },\n  poeira: { albedo: 0.4, roughness: 0.9, metallic: 0 },\n};\n\n// Camadas de baixo para cima; a máscara é a cobertura no pixel.\nfunction composite(base, layers) {\n  return layers.reduce((acc, { material, mask }) => {\n    const top = library[material];\n    const out = {};\n    for (const key in acc) out[key] = lerp(acc[key], top[key], mask);\n    return out;\n  }, { ...library[base] });\n}\n\nconst pixel = composite('aco', [\n  { material: 'tinta', mask: 1 },\n  { material: 'poeira', mask: 0.25 },\n]);\nconsole.assert(Math.abs(pixel.roughness - 0.6) < 1e-9, 'roughness');\nconsole.assert(Math.abs(pixel.albedo - 0.25) < 1e-9, 'albedo');\nconsole.assert(pixel.metallic === 0, 'metallic');\nconsole.log(pixel);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um shader PBR em camadas com base, tinta e sujeira. Entradas: albedo, roughness, metallic por camada e uma máscara 0 a 1 para tinta e sujeira. Componha de baixo para cima e ilumine uma vez. Verifique que máscara 0 mostra só a camada de baixo.",
    "aiAdvancedPrompt": "Projete um sistema de material layers. Entradas: biblioteca de materiais (albedo linear, normal, roughness, metallic, altura), lista ordenada de camadas por asset com máscara, tiling e tint. Saída: um conjunto de atributos PBR por pixel, avaliado por uma única BSDF. Permita no máximo 4 camadas, pule amostragens com máscara 0 medindo o custo do desvio, renormalize a normal, leia máscaras como dados lineares e ofereça bake para texturas. Critérios: máscara 0 em todas devolve a base; máscara 1 no topo devolve o topo; o resultado do bake difere do runtime em menos de 2/255.",
    "aiKeywords": [
      "material layers",
      "layered BSDF",
      "material library",
      "layer mask",
      "PBR compositing",
      "clear coat",
      "albedo scaling"
    ],
    "aiCaveats": [
      "Albedo é cor e costuma vir em sRGB; máscaras, roughness e metallic são dados lineares. Importar máscara como sRGB muda a cobertura.",
      "Confira a convenção da normal (eixo verde OpenGL ou DirectX) antes de combinar camadas de origens diferentes.",
      "A fórmula com (1 - E_topo) é uma aproximação: ignora reflexões múltiplas entre interfaces e absorção na camada.",
      "Desvios dinâmicos para pular camadas quebram derivadas implícitas; use amostragem com gradientes explícitos."
    ],
    "tags": [
      "materiais",
      "pbr",
      "texturas",
      "shaders",
      "pipeline"
    ],
    "references": [
      {
        "title": "Using Material Layers in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/using-material-layers-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "OpenPBR Surface specification",
        "url": "https://academysoftwarefoundation.github.io/OpenPBR",
        "kind": "docs",
        "sourceName": "Academy Software Foundation",
        "verified": true
      }
    ]
  },
  {
    "slug": "material-blending",
    "name": "Material Blending",
    "ptName": "Mistura de Materiais",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Mistura as propriedades PBR de dois ou mais materiais por pixel, usando máscaras que definem quanto cada um aparece na superfície.",
    "technicalExplanation": "Cada material é um conjunto de parâmetros (base color, roughness, metallic, normal). Uma máscara t em [0,1] combina cada um antes da iluminação: p = (1 - t)·a + t·b. Com N camadas, os pesos são não negativos e somam 1. A cor deve ser misturada em espaço linear: 50% entre preto e branco vale 0,5 linear, cerca de 188 em sRGB de 8 bits. Normais são vetores: interpole, renormalize, e para somar detalhe use um método como Reoriented Normal Mapping. Misturar parâmetros é uma aproximação: não equivale a sombrear os dois materiais e misturar o resultado, principalmente com roughness muito diferentes. Essa segunda opção custa uma avaliação de BRDF por camada.",
    "howItWorks": "1. Amostre os mapas de cada material. 2. Obtenha t de uma textura de máscara, cor de vértice, altura, inclinação ou ruído. 3. Converta a cor para linear. 4. Interpole cada propriedade com o mesmo t. 5. Renormalize a normal. 6. Ilumine uma única vez. Exemplo: tinta com roughness 0,3 e metallic 0, metal exposto com roughness 0,6 e metallic 1. Com t = 0,25, a roughness é 0,75·0,3 + 0,25·0,6 = 0,375 e o metallic é 0,25.",
    "problemsSolved": [
      "Como faço uma superfície passar de um material para outro sem uma emenda dura?",
      "Como coloco ferrugem, sujeira ou tinta descascada em partes de um objeto sem criar uma textura única para ele?"
    ],
    "whenToUse": [
      "Transições entre solos, como terra, grama e rocha.",
      "Variar desgaste e sujeira sobre materiais tileáveis controlados por máscara.",
      "Reutilizar poucos materiais em muitos objetos."
    ],
    "whenNotToUse": [
      "Camadas opticamente sobrepostas, como verniz sobre tinta, que pedem um modelo de camadas como clear coat.",
      "Detalhe localizado e pequeno, em que um decal custa menos.",
      "Hardware com pouco orçamento de amostras de textura, onde vale assar o resultado em um só conjunto de mapas."
    ],
    "advantages": [
      "Uma máscara controla todas as propriedades de forma coerente.",
      "Materiais tileáveis mantêm densidade de texel alta em áreas grandes.",
      "A iluminação roda uma vez, sobre os parâmetros já misturados."
    ],
    "limitations": [
      "Cada camada acrescenta amostras de textura por pixel.",
      "Interpolação linear cria uma faixa difusa; bordas como areia entre pedras exigem mapa de altura.",
      "Metallic intermediário na borda não corresponde a um material físico.",
      "Misturar cor em sRGB ou normais sem renormalizar escurece ou achata a transição."
    ],
    "applications": [
      "Terrenos de jogos.",
      "Paredes com reboco quebrado sobre tijolo.",
      "Veículos e máquinas com tinta gasta e ferrugem.",
      "Acúmulo de neve, musgo ou poças."
    ],
    "technologies": [
      "Unreal Engine",
      "GLSL",
      "HLSL"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const lerp = (a, b, t) => a + (b - a) * t;\nconst toLinear = c => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;\nconst normalize = v => { const l = Math.hypot(...v); return v.map(x => x / l); };\n\nfunction blend(a, b, mask) {\n  const t = Math.min(1, Math.max(0, mask));\n  return {\n    color: a.color.map((c, i) => lerp(toLinear(c), toLinear(b.color[i]), t)),\n    roughness: lerp(a.roughness, b.roughness, t),\n    metallic: lerp(a.metallic, b.metallic, t),\n    normal: normalize(a.normal.map((n, i) => lerp(n, b.normal[i], t))),\n  };\n}\n\nconst paint = { color: [0, 0, 0], roughness: 0.3, metallic: 0, normal: [0, 0, 1] };\nconst metal = { color: [0.5, 0.5, 0.5], roughness: 0.6, metallic: 1, normal: [0.6, 0, 0.8] };\nconst m = blend(paint, metal, 0.25);\n\nconsole.assert(Math.abs(m.roughness - 0.375) < 1e-9, \"roughness\");\nconsole.assert(Math.abs(m.color[0] - 0.05351) < 1e-5, \"linear color\");\nconsole.assert(Math.abs(Math.hypot(...m.normal) - 1) < 1e-9, \"unit normal\");\nconsole.log(m);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva um fragment shader que misture dois materiais PBR (base color, roughness, metallic, normal) por uma máscara em [0,1]. Misture a cor em linear e renormalize a normal. Com máscara 0 a saída deve ser igual ao material A e com 1 igual ao material B.",
    "aiAdvancedPrompt": "Implemente a mistura de até 4 materiais PBR em um shader. Entradas: mapas de base color (sRGB), normal (tangent space) e ORM (linear) por camada, mais uma máscara RGBA linear. Normalize os pesos para somarem 1, defina o comportamento quando a soma for 0, interpole base color em linear, roughness, metallic e AO, renormalize a normal e calcule a iluminação uma só vez. Saída: parâmetros finais do material. Critério: peso 1 em uma camada reproduz o material original e um modo de depuração mostra os pesos.",
    "aiKeywords": [
      "material lerp",
      "blend mask",
      "PBR",
      "splat map",
      "material layers",
      "linear space",
      "normal blending"
    ],
    "aiCaveats": [
      "Base color vem em sRGB e precisa ser linearizada antes do lerp; roughness, metallic, normal e máscara são dados lineares.",
      "Normais codificadas em [0,1] devem ser decodificadas para [-1,1] e renormalizadas, com a mesma convenção de eixo Y em todas as camadas.",
      "Pesos vindos de texturas comprimidas ou filtradas podem não somar 1 e precisam ser renormalizados.",
      "O número de samplers por shader é limitado; agrupe canais ou use texture arrays."
    ],
    "tags": [
      "materiais",
      "pbr",
      "texturas",
      "shaders",
      "renderização"
    ],
    "references": [
      {
        "title": "Layered Materials in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/layered-materials-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Blending in Detail",
        "url": "https://blog.selfshadow.com/publications/blending-in-detail",
        "kind": "article",
        "sourceName": "Self Shadow (Barré-Brisebois e Hill)",
        "verified": true
      }
    ]
  },
  {
    "slug": "vertex-color-blending",
    "name": "Vertex Color Blending",
    "ptName": "Mistura de materiais por cor de vértice",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Pesos pintados nos vértices da malha controlam no shader onde cada material aparece, sem precisar de uma textura de máscara exclusiva.",
    "technicalExplanation": "Cada vértice guarda um atributo de cor, em geral RGBA, e a rasterização o interpola dentro do triângulo. O shader lê cada canal como peso de máscara: c = lerp(A, B, w), com w entre 0 e 1. Com três materiais, encadeia: lerp(lerp(base, B, R), C, G), e a última camada cobre as anteriores. As texturas continuam repetindo pelas próprias UVs; só os pesos vêm da malha. Em 8 bits por canal, RGBA custa 4 bytes por vértice (400 KB em 100 mil vértices). A resolução da máscara é a densidade de vértices: com vértices a cada 1 m, não dá para pintar uma mancha de 10 cm.",
    "howItWorks": "1. Subdividir a malha onde a transição precisa de forma. 2. Pintar um canal por camada no DCC ou no editor. 3. Exportar o atributo de cor junto da geometria. 4. No vertex shader, repassar a cor ao fragment shader. 5. No fragment shader, amostrar os materiais e misturar albedo, roughness e normal com o mesmo peso, renormalizando a normal. Exemplo: um ponto com baricêntricas (0,5; 0,3; 0,2), num triângulo em que só o primeiro vértice tem R = 1, recebe R = 0,5. Com pedra 0,4 e musgo 0,2, a cor é 0,3.",
    "problemsSolved": [
      "Como pintar musgo, lama ou desgaste em pontos escolhidos de um modelo que usa textura repetida?",
      "Como variar o material de uma parede ou rocha reutilizada sem criar uma textura nova para cada cópia?"
    ],
    "whenToUse": [
      "Transições largas entre materiais tileáveis em cenários, rochas, paredes e terrenos de malha",
      "Variação por instância pintada no editor, em engines que guardam cor de vértice por instância",
      "Projetos com orçamento curto de memória de textura e de amostras de máscara"
    ],
    "whenNotToUse": [
      "Malhas low poly que não podem ganhar vértices e precisam de detalhe fino",
      "Contornos nítidos e independentes da topologia, como letreiros ou rachaduras, que pedem textura de máscara ou decal"
    ],
    "advantages": [
      "A máscara custa poucos bytes por vértice e não exige amostrar textura extra",
      "Não depende de um segundo conjunto de UVs exclusivo",
      "O artista pinta direto no modelo e vê o resultado no lugar"
    ],
    "limitations": [
      "O detalhe da máscara é limitado pelo espaçamento dos vértices, e a forma dos triângulos aparece na transição",
      "O lerp linear gera uma faixa lavada entre os materiais; combinar o peso com height maps melhora a borda",
      "LODs e simplificação de malha podem mover ou apagar a pintura e causar salto visível",
      "Cada camada visível acrescenta amostras de textura ao fragment shader"
    ],
    "applications": [
      "Musgo e umidade na base de paredes de pedra",
      "Caminhos de terra sobre grama em terrenos feitos de malha",
      "Ferrugem e tinta descascada em peças metálicas",
      "Poças controladas pelo artista em pisos"
    ],
    "technologies": [
      "Unreal Engine",
      "Blender",
      "glTF",
      "WebGL"
    ],
    "libraries": [
      {
        "name": "Unreal Engine Mesh Paint",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/setting-up-a-texture-blended-material-for-vertex-weights-painting-in-unreal-engine"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Pesos RGB pintados nos 3 vértices de um triângulo\nconst v = [[1, 0, 0], [0, 0, 0], [0, 1, 0]];\nconst lerp = (a, b, t) => a + (b - a) * t;\n\n// O rasterizador interpola a cor com coordenadas baricêntricas\nfunction interpolate(bary) {\n  return [0, 1, 2].map(c => v.reduce((s, col, i) => s + col[c] * bary[i], 0));\n}\n\n// Camadas encadeadas: R revela musgo, G revela lama\nfunction shade(w, stone, moss, mud) {\n  const first = lerp(stone, moss, w[0]);\n  return lerp(first, mud, w[1]);\n}\n\nconst w = interpolate([0.5, 0.3, 0.2]);\nconst color = shade(w, 0.4, 0.2, 0.1);\n// lerp(0.4, 0.2, 0.5) = 0.3 e depois lerp(0.3, 0.1, 0.2) = 0.26\nconsole.assert(Math.abs(color - 0.26) < 1e-9, 'mistura incorreta');\nconsole.log(w, color.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva um shader que misture dois materiais tileáveis usando o canal R da cor de vértice como peso. Entradas: duas texturas de albedo e o atributo de cor. Critério: R = 0 mostra só A, R = 1 só B e R = 0,5 a média linear.",
    "aiAdvancedPrompt": "Implemente vertex color blending PBR com três camadas (base, B no canal R, C no canal G). Entradas por camada: albedo, roughness, normal e height; parâmetros: escala de UV e largura de transição maior que zero. Trate a cor de vértice como dado linear, sem conversão sRGB. Module os pesos pela height para quebrar a borda, misture todos os mapas com o mesmo peso final e renormalize a normal. Inclua modo de depuração que exiba R e G. Critério: R = G = 0 mostra só a base; R = 1 e G = 0, só B; G = 1, só C, para qualquer R.",
    "aiKeywords": [
      "vertex painting",
      "vertex color mask",
      "material blending",
      "lerp",
      "blend weights",
      "COLOR_0",
      "mesh paint"
    ],
    "aiCaveats": [
      "Em glTF, COLOR_0 multiplica a cor base. Um visualizador padrão vai tingir o modelo com os pesos se o material customizado não substituir esse comportamento",
      "Aplicar conversão sRGB aos pesos muda a curva da mistura: confira se o importador trata o atributo como linear",
      "Os valores interpolados dependem da triangulação; um quad com um só canto pintado muda de desenho se a diagonal inverter",
      "O alpha só existe se o atributo tiver 4 componentes e o exportador o preservar"
    ],
    "tags": [
      "materiais",
      "shaders",
      "texturas",
      "malhas",
      "renderização"
    ],
    "references": [
      {
        "title": "Setting Up a Texture Blended Material for Vertex Weights Painting in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/setting-up-a-texture-blended-material-for-vertex-weights-painting-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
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
        "title": "Vertex Paint: Introduction",
        "url": "https://docs.blender.org/manual/en/dev/sculpt_paint/vertex_paint/introduction.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      }
    ]
  },
  {
    "slug": "detail-textures",
    "name": "Detail Textures",
    "ptName": "Texturas de detalhe",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Segunda textura em alta frequência, repetida muitas vezes sobre o material base, que devolve grão e poros quando a câmera chega perto e os texels da base ficam grandes.",
    "technicalExplanation": "A densidade de texels (texels por metro) decide a nitidez. Uma base 2048 sobre 4 m dá 512 texels/m. A 0,5 m, em 1080p com FOV vertical de 60°, a tela pede cerca de 1870 pixels/m, e cada texel cobre 3,7 pixels. A textura de detalhe repete em escala menor e soma a frequência que falta sem aumentar a base. Ela é neutra em 0,5 e só modula: no multiply 2x, saída = base × d × 2; no overlay, se base < 0,5, saída = 2 × base × d, senão 1 − 2(1 − base)(1 − d). Com d = 0,5 a base passa intacta. O mesmo detalhe pode alterar normal e smoothness. O custo são leituras de textura a mais por pixel.",
    "howItWorks": "1. Crie um padrão tileável, sem formas grandes, com média 0,5. 2. Amostre a base com o UV normal e o detalhe com UV × tiling. Exemplo: parede de 4 m, detalhe 512 repetido a cada 0,25 m, tiling 16, ou 2048 texels/m. 3. Combine em multiply 2x ou overlay. Com base 0,30 e detalhe 0,60, o overlay dá 2 × 0,30 × 0,60 = 0,36. 4. Multiplique a intensidade por uma máscara: saída = lerp(base, combinado, máscara). 5. Ao longe, os mipmaps levam o detalhe para a própria média; se ela for 0,5, o efeito some sem mudar o tom.",
    "problemsSolved": [
      "Por que a parede fica borrada quando chego perto, mesmo com textura grande?",
      "Como mostrar poros, trama ou grão sem usar uma textura 8K em cada objeto?"
    ],
    "whenToUse": [
      "Superfícies que a câmera vê de perto, como paredes, chão, pele, tecido e armas em primeira pessoa",
      "Objetos grandes em que a textura base não alcança a densidade de texels desejada",
      "Vários materiais que podem compartilhar o mesmo padrão de grão"
    ],
    "whenNotToUse": [
      "Assets sempre vistos de longe, em que o mip do detalhe já caiu na média",
      "Quando o borrado vem de compressão ou mip errado na base, que deve ser corrigido antes",
      "Relevo que precisa mudar a silhueta, caso de displacement"
    ],
    "advantages": [
      "Aumenta a densidade aparente com uma textura pequena em memória",
      "Um detalhe pode servir a muitos materiais",
      "Máscara permite variar o grão por região do mesmo objeto"
    ],
    "limitations": [
      "Custa leituras de textura extras por pixel, o que pesa em GPUs móveis",
      "Tiling alto mostra repetição, sobretudo se o padrão tem manchas ou formas marcantes",
      "Só esconde a falta de resolução até certa distância; mais perto, o próprio detalhe borra",
      "Se a média não for neutra, o material muda de brilho ou rugosidade entre perto e longe"
    ],
    "applications": [
      "Grão de concreto, reboco e pedra em cenários",
      "Poros de pele em personagens",
      "Trama de tecido e couro",
      "Riscos finos em metal de armas e veículos",
      "Solo de terreno visto do chão"
    ],
    "aiBasicPrompt": "Adicione detail map a este material: entradas albedo base, textura de detalhe tileável cinza, tiling e intensidade de 0 a 1. Combine com overlay blend. Critério: com intensidade 0 ou detalhe 0,5, a saída é igual à base.",
    "aiAdvancedPrompt": "Implemente detail textures num shader PBR. Entradas: albedo, normal e roughness base, detail albedo em cinza, detail normal, máscara, tiling e intensidade. Amostre o detalhe em UV × tiling, com mipmaps, repeat e filtragem anisotrópica. Albedo em overlay blend neutro em 0,5, aplicado no mesmo espaço de cor em que o 0,5 foi autorado; normal combinada por reoriented normal mapping ou soma das derivadas; roughness deslocada em torno de 0,5 e limitada a 0..1. Saída: material e visão de debug da densidade. Verifique que máscara 0 reproduz o material original pixel a pixel.",
    "aiCaveats": [
      "Textura de dados neutra em 0,5 marcada como sRGB chega ao shader como 0,214 e escurece o material",
      "Convenções de canais variam: a detail map do HDRP usa R albedo, G normal Y, B smoothness e A normal X",
      "Calcule o tiling pela escala em metros; UVs esticados fazem o grão mudar de tamanho entre objetos",
      "Somar normais como cores achata o relevo; use uma fórmula própria de combinação"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "PBR"
    ],
    "libraries": [
      {
        "name": "Unity HDRP",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Mask-Map-and-Detail-Map.html"
      },
      {
        "name": "Unreal Engine Detail Texturing",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/adding-detail-textures-to-unreal-engine-materials"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// canal de albedo em 0..1; detail neutro em 0.5\nconst lerp = (a, b, t) => a + (b - a) * t;\n\nfunction overlay(base, detail) {\n  return base < 0.5\n    ? 2 * base * detail\n    : 1 - 2 * (1 - base) * (1 - detail);\n}\n\nfunction applyDetail(base, detail, mask) {\n  return lerp(base, overlay(base, detail), mask);\n}\n\n// texels por metro: resolução / metros cobertos\nconst baseDensity = 2048 / 4;\nconst detailDensity = 512 / 0.25;\n\nconsole.assert(Math.abs(applyDetail(0.3, 0.6, 1) - 0.36) < 1e-9);\nconsole.assert(Math.abs(applyDetail(0.8, 0.5, 1) - 0.8) < 1e-9);\nconsole.assert(Math.abs(applyDetail(0.8, 0.6, 1) - 0.84) < 1e-9);\nconsole.assert(applyDetail(0.3, 0.9, 0) === 0.3);\nconsole.assert(detailDensity / baseDensity === 4);\nconsole.log(applyDetail(0.3, 0.6, 1).toFixed(2), baseDensity, detailDensity);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "detail map",
      "overlay blend",
      "detail textures",
      "texel density",
      "UV tiling",
      "detail mask"
    ],
    "tags": [
      "texturas",
      "materiais",
      "pbr",
      "shaders",
      "performance"
    ],
    "references": [
      {
        "title": "Mask and Detail Maps (HDRP)",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@17.0/manual/Mask-Map-and-Detail-Map.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Adding Detail Textures to Unreal Engine Materials",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/adding-detail-textures-to-unreal-engine-materials",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Secondary Maps (Detail Maps) and Detail Mask",
        "url": "https://docs.unity3d.com/Manual/StandardShaderMaterialParameterDetail.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "trim-sheets",
    "name": "Trim Sheets",
    "ptName": "Folhas de trim",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Textura organizada em faixas que repetem na horizontal. Várias peças arquitetônicas mapeiam suas UVs nessas faixas e dividem um único material.",
    "technicalExplanation": "A folha empilha faixas (moldura, rodapé, chanfro, metal) que repetem em U e têm altura fixa em V. A geometria se adapta à textura: cada face é desdobrada sobre uma faixa, e o comprimento vira repetição em U. Com densidade d (texels por metro) e folha de largura W, uma face de L metros cobre u = L·d/W. Uma faixa com h texels úteis representa h/d metros. O custo de memória não cresce com o número de peças que usam a folha. A margem entre faixas evita vazamento, mas cai pela metade a cada nível de mip: 8 px viram 1 px no mip 3. Em troca da reutilização não há detalhe exclusivo por peça, como AO específico ou sujeira localizada.",
    "howItWorks": "1) Escolha a densidade, por exemplo 512 px/m, e liste as superfícies das peças. 2) Divida uma folha 2048×2048 em faixas com margem: uma de 256 px com 8 px de margem em cada lado tem 240 px úteis, ou 0,47 m de altura. 3) Pinte cada faixa sem emenda na horizontal e gere cor, normal e rugosidade com o mesmo layout. 4) Na modelagem, alinhe cada face ao eixo U e encaixe o V dentro da faixa. Uma parede de 4 m usa u de 0 a 1; uma de 10 m usa u de 0 a 2,5, com wrap ativo em U. 5) Bordas chanfradas pintadas no normal map dão volume às quinas sem geometria extra.",
    "problemsSolved": [
      "Como texturizar muitas peças de um prédio sem criar uma textura para cada uma?",
      "Como manter a mesma nitidez em paredes, vigas e rodapés de tamanhos diferentes?",
      "Como reduzir memória de textura e trocas de material em um cenário modular?"
    ],
    "whenToUse": [
      "Kits arquitetônicos com molduras, frisos, vigas e painéis longos",
      "Cenários grandes com muitas variações de peças e orçamento curto de memória",
      "Equipes pequenas que precisam texturizar muitos assets no mesmo estilo"
    ],
    "whenNotToUse": [
      "Assets únicos vistos de perto, como personagens ou objetos principais",
      "Formas orgânicas cujas UVs não se alinham a faixas retas",
      "Superfícies que exigem AO ou desgaste exclusivo assado por peça"
    ],
    "advantages": [
      "Um material serve muitas peças",
      "Densidade de texels consistente entre os assets",
      "Peças novas saem só com modelagem e UVs"
    ],
    "limitations": [
      "Nos mips distantes, faixas vizinhas vazam entre si quando a margem é pequena",
      "A repetição em U fica visível em trechos longos sem quebra",
      "Curvas e faces largas exigem cortes extras na malha para caber nas faixas",
      "Mudar a altura ou a ordem das faixas depois quebra as UVs de todas as peças"
    ],
    "applications": [
      "Kits modulares de arquitetura em jogos",
      "Cenários de mundo aberto",
      "Painéis e tubulações de cenários sci-fi",
      "Cenas 3D na web com poucas texturas para baixar"
    ],
    "technologies": [
      "Substance 3D Painter",
      "Blender",
      "PBR"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "// Mapeia uma face retangular em uma faixa da folha.\nconst SHEET = 2048; // px\nconst DENSITY = 512; // texels por metro\nconst strip = { y: 512, height: 256, pad: 8 }; // px\n\nfunction trimUVs(length, s) {\n  const u1 = (length * DENSITY) / SHEET; // > 1 repete em U\n  const v0 = (s.y + s.pad) / SHEET;\n  const v1 = (s.y + s.height - s.pad) / SHEET;\n  return [[0, v0], [u1, v0], [u1, v1], [0, v1]];\n}\n\nconst uvs = trimUVs(10, strip);\nconsole.assert(uvs[1][0] === 2.5, '10 m devem repetir 2,5 vezes');\nconsole.assert(uvs[2][1] - uvs[0][1] === 240 / 2048, 'V fica dentro da margem');\nconst faceHeight = (strip.height - 2 * strip.pad) / DENSITY;\nconsole.assert(faceHeight === 0.46875, 'altura da face em metros');\nconsole.log(uvs, faceHeight);\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Planeje um trim sheet 2048×2048 para um kit de parede, rodapé, moldura e viga. Entregue uma tabela com faixa, posição em V, altura em px, margem e altura em metros a 512 px/m. A soma das alturas não pode passar de 2048.",
    "aiAdvancedPrompt": "Escreva uma função que receba quads com comprimento e altura em metros, uma tabela de faixas (y, height, pad em px), a largura da folha e a densidade em texels por metro, e devolva as UVs de cada vértice. U segue o comprimento e pode passar de 1; V fica dentro da faixa menos a margem. Escolha a faixa de altura mais próxima e informe a distorção em V. Use a mesma origem de V do motor alvo. Teste: 10 m, folha de 2048 px e 512 px/m devem dar u = 2,5; nenhum V pode sair da faixa; distorção acima de 10% deve ser listada.",
    "aiKeywords": [
      "trim texture",
      "UV strip",
      "trim sheet",
      "texel density",
      "modular kit",
      "texture reuse"
    ],
    "aiCaveats": [
      "A origem de V muda entre ferramentas e formatos (glTF usa o topo, OpenGL a base); conferir antes de converter px em UV",
      "O wrap deve repetir em U; um atlas em modo clamp estica a borda em faces longas",
      "UVs giradas ou espelhadas mudam o espaço tangente e podem inverter o relevo do normal map",
      "Calcular a margem pelos níveis de mip que serão vistos, não só pelo mip 0"
    ],
    "tags": [
      "materiais",
      "texturas",
      "pbr",
      "geometria",
      "memória",
      "performance"
    ],
    "references": [
      {
        "title": "The Ultimate Trim: Texturing Techniques of Sunset Overdrive (GDC 2015)",
        "url": "https://gdcvault.com/play/1022323/The-Ultimate-Trim-Texturing-Techniques",
        "kind": "video",
        "sourceName": "GDC Vault",
        "verified": true
      },
      {
        "title": "Trim Sheets with Substance painter",
        "url": "https://www.adobe.com/learn/substance-3d-painter/web/trim-sheets-with-substance-painter",
        "kind": "video",
        "sourceName": "Adobe",
        "verified": true
      }
    ]
  },
  {
    "slug": "tileable-textures",
    "name": "Tileable Textures",
    "ptName": "Texturas repetíveis sem emenda",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Textura cujas bordas opostas se encaixam, para ser repetida em U e V sem emenda visível e cobrir áreas grandes com pouca memória.",
    "technicalExplanation": "A textura é tratada como uma função periódica: T(u, v) = T(u + 1, v) = T(u, v + 1). Com o modo de wrap repeat, a GPU usa só a parte fracionária da UV, então u = 3,25 lê o mesmo ponto que u = 0,25. O repeat apenas repete a imagem; quem elimina a emenda é o conteúdo. A borda direita precisa continuar na esquerda, e a de cima na de baixo, em valor e em tendência, como dois texels vizinhos quaisquer. Isso vale para todos os mapas do material, que devem compartilhar o mesmo layout. O custo de memória depende do tamanho do tile, e não da área coberta. A densidade é texels por metro = resolução / largura do tile no mundo. Um tile sem emenda ainda pode mostrar repetição: manchas marcantes reaparecem a cada período e formam uma grade.",
    "howItWorks": "1. Autore o conteúdo já periódico: em ruído, os índices da grade usam módulo do período; em pintura, o que sai por um lado entra pelo outro.\n2. Em fotos, desloque a imagem em meia largura e meia altura para levar as bordas ao centro e retoque a emenda. Outra opção é a componente periódica de Moisan, calculada com FFT.\n3. Aplique wrap repeat nos dois eixos e gere mipmaps.\n4. Escale a UV. Exemplo: um piso de 10 m com tile de 2 m usa UV de 0 a 5. Com 1024 px por tile, são 512 texels por metro, e u = 3,25 cai no texel 256.\n5. Confira em uma grade 3x3, de perto e de longe.",
    "problemsSolved": [
      "Como cubro um chão ou uma parede enorme sem criar uma textura gigante?",
      "Por que aparece uma linha onde a textura começa a se repetir?"
    ],
    "whenToUse": [
      "Superfícies grandes e homogêneas, como concreto, tijolo, areia, grama e tecido.",
      "Materiais reutilizados em muitos objetos com densidade de texels constante.",
      "Ruídos e mapas de fluxo que rolam continuamente em um shader."
    ],
    "whenNotToUse": [
      "Peças únicas com detalhes em posições específicas, como rosto, placa ou objeto com bake próprio.",
      "Imagens com perspectiva, sombra direcional ou um objeto grande em destaque, que denunciam a repetição.",
      "UVs dentro de um atlas, onde o repeat do sampler percorre o atlas inteiro e não a sub-região."
    ],
    "advantages": [
      "Memória fixa para qualquer área coberta.",
      "Densidade de texels alta sem aumentar a resolução.",
      "Um mesmo material serve a muitas malhas."
    ],
    "limitations": [
      "A repetição periódica fica visível à distância ou em ângulo rasante, mesmo sem emenda.",
      "No WebGL 1, o modo repeat exige textura com lados potência de dois.",
      "Filtros aplicados sem wrap (blur, geração de normal map a partir de altura) recriam a emenda nas bordas.",
      "Sem UVs contínuas e com a mesma escala nas faces vizinhas, a junção aparece na malha."
    ],
    "applications": [
      "Pisos, paredes e terrenos em jogos.",
      "Materiais de visualização arquitetônica.",
      "Camadas de detalhe sobre texturas base.",
      "Fundos repetidos em interfaces e jogos 2D."
    ],
    "aiBasicPrompt": "Torne a imagem de entrada uma textura tileable. Entrada: PNG quadrado. Saída: PNG do mesmo tamanho. Desloque em metade da largura e da altura, corrija a emenda no centro e entregue uma prévia 3x3. Critério: a diferença média entre bordas opostas não supera a média entre colunas e linhas vizinhas.",
    "aiAdvancedPrompt": "Gere um conjunto PBR tileable (albedo, normal, roughness, height) de N x N, com N potência de dois, representando um tile de L metros. Use ruído periódico com índices em módulo do período e faça todo filtro e derivada com acesso circular aos pixels, inclusive o cálculo do normal a partir da altura. Saída: os quatro mapas, a densidade N / L em texels por metro e uma prévia 3x3. Critérios: para cada mapa, a diferença entre a primeira e a última coluna e linha fica na faixa das diferenças entre vizinhos internos; nenhum gradiente global de iluminação no albedo; wrap repeat em U e V.",
    "aiCaveats": [
      "Ligar o wrap repeat não torna a imagem sem emenda; o conteúdo precisa ser periódico.",
      "Espelhar (mirrored repeat) une as bordas, mas cria simetria visível e exige cuidado com a direção dos vetores em normal maps.",
      "Modelos de imagem costumam entregar bordas que não fecham: meça a diferença entre lados opostos antes de aceitar.",
      "Uma rotação arbitrária da UV dentro do shader não quebra a periodicidade no espaço UV, mas o tile deixa de alinhar com a malha."
    ],
    "technologies": [
      "WebGL",
      "OpenGL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "// Ruido de valor periodico: os indices da grade voltam a zero no periodo\nconst P = 4; // celulas por tile\nconst hash = (x, y) => {\n  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;\n  return s - Math.floor(s);\n};\nconst mod = (a, n) => ((a % n) + n) % n;\nconst lerp = (a, b, t) => a + (b - a) * t;\nconst fade = (t) => t * t * (3 - 2 * t);\n\nfunction tileNoise(u, v) {\n  const x = u * P, y = v * P;\n  const ix = Math.floor(x), iy = Math.floor(y);\n  const tx = fade(x - ix), ty = fade(y - iy);\n  const h = (i, j) => hash(mod(i, P), mod(j, P));\n  return lerp(\n    lerp(h(ix, iy), h(ix + 1, iy), tx),\n    lerp(h(ix, iy + 1), h(ix + 1, iy + 1), tx),\n    ty\n  );\n}\n\nconst a = tileNoise(0.3, 0.6);\nconst b = tileNoise(1.3, -0.4); // um tile a direita, um abaixo\nconsole.assert(Math.abs(a - b) < 1e-9, 'o tile nao se repete');\nconsole.assert(Math.abs(tileNoise(0.999999, 0.6) - tileNoise(0, 0.6)) < 1e-4, 'ha emenda');\nconsole.log(a.toFixed(4), b.toFixed(4));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "seamless texture",
      "wrap mode repeat",
      "tileable texture",
      "periodic noise",
      "texel density",
      "UV tiling"
    ],
    "tags": [
      "texturas",
      "materiais",
      "pbr",
      "memória",
      "procedural"
    ],
    "references": [
      {
        "title": "Periodic plus Smooth Image Decomposition (preprint)",
        "url": "https://helios2.mi.parisdescartes.fr/~moisan/papers/2009-11r.pdf",
        "kind": "paper",
        "sourceName": "Lionel Moisan",
        "verified": true
      },
      {
        "title": "Periodic plus Smooth image decomposition",
        "url": "https://helios2.mi.parisdescartes.fr/~moisan/p+s",
        "kind": "article",
        "sourceName": "Lionel Moisan",
        "verified": true
      },
      {
        "title": "WebGLRenderingContext: texParameter[fi]() method",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/WebGLRenderingContext/texParameteri",
        "kind": "docs",
        "sourceName": "MDN",
        "verified": true
      }
    ]
  },
  {
    "slug": "clear-coat",
    "name": "Clear Coat",
    "ptName": "Camada de verniz",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Segundo lóbulo especular que simula uma camada fina de verniz sobre o material base, como em pintura automotiva, madeira envernizada e fibra de carbono.",
    "technicalExplanation": "O material ganha uma interface extra, entre ar e verniz, com BRDF especular própria: dielétrica, isotrópica, F0 = ((1,5 − 1)/(1,5 + 1))² = 0,04 e rugosidade independente da base. A luz refletida no verniz não chega à base. Por isso o resultado é base × (1 − Fc) + fc, em que Fc é o Fresnel de Schlick do verniz vezes a intensidade da camada, e fc é o lóbulo especular. O Fresnel sobe de 0,04 de frente para quase 1 no ângulo rasante. A camada tem espessura zero no modelo: não há refração geométrica nem absorção colorida. O custo principal é avaliar um segundo especular por luz e uma segunda amostra do mapa de ambiente.",
    "howItWorks": "1. Avalie a base (difuso e especular) como sempre. 2. Calcule o lóbulo do verniz com sua rugosidade e sua normal. O Filament usa distribuição GGX, visibilidade de Kelemen 0,25/(L·H)² e Schlick com F0 = 0,04. 3. Calcule Fc = Schlick × intensidade. Com L·H = 1, Fc = 0,04. Com L·H = 0,2, Fc ≈ 0,355. 4. Multiplique a base por 1 − Fc e some o especular do verniz. 5. Repita com o mapa de ambiente: uma leitura borrada para a base e outra, quase nítida, para o verniz.",
    "problemsSolved": [
      "Como fazer pintura de carro com um reflexo nítido por cima de uma cor metálica fosca?",
      "Como envernizar madeira ou fibra de carbono sem deixar o material inteiro liso?",
      "Como dar aparência de molhado ou laqueado a uma superfície que continua áspera por baixo?"
    ],
    "whenToUse": [
      "Pintura automotiva, lacas, esmaltes e plásticos com película transparente",
      "Superfícies com dois reflexos visíveis de rugosidades diferentes",
      "Base com normal map de flocos ou trama sob uma superfície externa lisa"
    ],
    "whenNotToUse": [
      "Superfícies de uma só interface, em que roughness e metalness já bastam",
      "Objetos pequenos ou distantes em orçamento apertado de GPU móvel",
      "Vidro ou resina espessa em que se precisa ver refração, paralaxe ou absorção"
    ],
    "advantages": [
      "Separa o brilho externo da cor e da rugosidade da base",
      "Poucos parâmetros: intensidade, rugosidade e normal do verniz",
      "Padronizado no glTF pela extensão KHR_materials_clearcoat"
    ],
    "limitations": [
      "Não modela espessura: sem refração, sombra interna nem tingimento por absorção",
      "O termo 1 − Fc ignora reflexões múltiplas entre verniz e base, e a energia final é aproximada",
      "Sem recalcular o F0 da base para a interface com o verniz, o reflexo da base fica forte demais",
      "O segundo lóbulo aumenta o custo por pixel e por luz"
    ],
    "applications": [
      "Carros em configuradores de produto",
      "Capacetes, instrumentos musicais e móveis envernizados",
      "Fibra de carbono em peças esportivas",
      "Embalagens e cartões com acabamento laqueado"
    ],
    "technologies": [
      "glTF",
      "PBR",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++",
        "url": "https://google.github.io/filament/Materials.html"
      },
      {
        "name": "glTF Transform",
        "ecosystem": "JavaScript",
        "url": "https://gltf-transform.dev/modules/extensions/classes/KHRMaterialsClearcoat"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Luz direta em um ponto: coat dielétrico (IOR 1.5) sobre uma base já avaliada\n// base e retorno são valores de BRDF: multiplique depois por N·L e pela cor da luz\nconst schlick = (f0, cos) => f0 + (1 - f0) * (1 - cos) ** 5;\n\n// GGX + visibilidade de Kelemen; alpha = rugosidade perceptual ao quadrado\nfunction coatLobe(NoH, LoH, roughness, strength) {\n  const a2 = Math.max(roughness, 0.089) ** 4;\n  const d = NoH * NoH * (a2 - 1) + 1;\n  const D = a2 / (Math.PI * d * d);\n  const V = 0.25 / (LoH * LoH);\n  const F = schlick(0.04, LoH) * strength;\n  return { F, spec: D * V * F };\n}\n\nfunction shade(base, NoH, LoH, roughness, strength) {\n  const { F, spec } = coatLobe(NoH, LoH, roughness, strength);\n  return base * (1 - F) + spec;\n}\n\nconst front = coatLobe(1, 1, 0.1, 1);\nconst grazing = coatLobe(1, 0.2, 0.1, 1);\nconsole.assert(Math.abs(front.F - 0.04) < 1e-9, 'F0 do coat');\nconsole.assert(Math.abs(grazing.F - 0.3546) < 1e-3, 'Fresnel rasante');\nconsole.assert(shade(0.5, 0.5, 0.8, 0.1, 0) === 0.5, 'coat desligado');\n// Fora do brilho o lóbulo é quase nulo: sobra só a base atenuada por 1 - Fc\nconsole.assert(Math.abs(shade(0.5, 0.5, 0.8, 0.1, 1) - 0.4798) < 1e-3, 'base atenuada');\nconsole.log(front.F.toFixed(3), grazing.F.toFixed(3), shade(0.5, 0.9, 0.8, 0.3, 1).toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione clear coat ao shader PBR. Entradas: intensidade (0 a 1) e rugosidade do verniz. Saída: base × (1 − Fc) + especular do verniz, com F0 = 0,04. Critério: com intensidade 0 a imagem é idêntica à anterior.",
    "aiAdvancedPrompt": "Implemente clear coat no shader PBR. Entradas: clearcoat, clearcoatRoughness, normal do verniz e a base já avaliada. Use GGX com alpha = rugosidade², visibilidade de Kelemen e Schlick com F0 = 0,04. Atenue difuso, especular e emissivo da base por 1 − Fc. Aplique o mesmo em luz direta e no mapa de ambiente. Sem textura de normal própria, use a normal geométrica interpolada. Critérios: intensidade 0 não altera nenhum pixel; Fc = 0,04 de frente; reflexo do verniz continua nítido com base de rugosidade 0,8.",
    "aiKeywords": [
      "clearcoat",
      "car paint",
      "KHR_materials_clearcoat",
      "second specular lobe",
      "Kelemen visibility",
      "clearcoat roughness",
      "layered BRDF"
    ],
    "aiCaveats": [
      "No glTF, sem clearcoatNormalTexture o verniz não herda o normal map da base",
      "No glTF, a intensidade vem do canal R e a rugosidade do canal G das texturas",
      "Aplicar o verniz só na luz direta deixa o material opaco em cenas iluminadas por ambiente",
      "Rugosidade perto de 0 gera aliasing e estouro numérico; o Filament limita a rugosidade perceptual a no mínimo 0,089 em GPU móvel e 0,045 em desktop"
    ],
    "tags": [
      "pbr",
      "materiais",
      "shaders",
      "reflexos",
      "renderização"
    ],
    "references": [
      {
        "title": "KHR_materials_clearcoat",
        "url": "https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_clearcoat/README.md",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "Physically Based Rendering in Filament: Clear coat model",
        "url": "https://google.github.io/filament/main/filament.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      }
    ]
  },
  {
    "slug": "anisotropy",
    "name": "Anisotropic Reflections",
    "ptName": "Reflexos anisotrópicos",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Dá ao material uma rugosidade diferente em cada direção da superfície, o que alonga o brilho especular como em metal escovado, cetim ou disco usinado.",
    "technicalExplanation": "Sulcos paralelos fazem as normais das microfacetas variarem muito na direção transversal e pouco ao longo do sulco. Por isso o brilho se estica perpendicularmente aos sulcos. No GGX anisotrópico há duas rugosidades: at na tangente t e ab na bitangente b. A distribuição é D(h) = 1 / (π at ab ((t·h)²/at² + (b·h)²/ab² + (n·h)²)²). Com at = ab ela volta ao GGX isotrópico. A visibilidade Smith também usa at e ab. No glTF, alfa = rugosidade², ab = alfa e at = mix(alfa, 1, força²). Não tem relação com filtragem anisotrópica, que trata da amostragem de texturas vistas em ângulo rasante.",
    "howItWorks": "1) Monte a base t, b, n no ponto, com tangentes coerentes com as UVs. 2) Oriente t pela direção lida da textura, se houver, e some o ângulo de rotação: t aponta para onde a rugosidade aumenta, ou seja, através dos sulcos. 3) Calcule at e ab. Com rugosidade 0,4 e força 0,5: alfa = 0,16, ab = 0,16 e at = 0,16 + (1 - 0,16) × 0,25 = 0,37. 4) Projete h, luz e câmera em t, b, n. 5) Avalie D, visibilidade e Fresnel. 6) Para luz ambiente, um mapa pré-filtrado isotrópico não basta: a aproximação comum entorta a normal usada para calcular o vetor de reflexão.",
    "problemsSolved": [
      "Como faço um metal escovado ter aquele brilho esticado?",
      "Por que o fundo da minha panela de inox parece plástico, com um brilho redondo?",
      "Como faço o reflexo girar em círculos, como em um botão de metal torneado?"
    ],
    "whenToUse": [
      "Metal escovado, usinado ou torneado, com direção de acabamento visível",
      "Cetim, fibra de carbono e outros materiais com fios alinhados",
      "Assets glTF que declaram KHR_materials_anisotropy"
    ],
    "whenNotToUse": [
      "Superfícies sem direção preferencial, como plástico injetado fosco ou metal jateado",
      "Sulcos grandes o bastante para aparecer na tela, que pedem normal map ou geometria",
      "Objetos pequenos na tela, em que o alongamento do brilho não se percebe"
    ],
    "advantages": [
      "Reproduz o brilho direcional sem modelar cada sulco",
      "Uma textura de direção cria padrões radiais ou circulares",
      "Reduz ao GGX isotrópico quando a força é zero"
    ],
    "limitations": [
      "Depende de tangentes: costuras de UV, UVs espelhadas ou tangentes ausentes quebram a direção do brilho",
      "A luz ambiente com mapa pré-filtrado é só aproximada",
      "Interpolar ângulos em textura falha na volta de 360 graus; guarde a direção como vetor XY",
      "Custa mais que o GGX isotrópico, com mais produtos escalares e, em geral, mais uma textura"
    ],
    "applications": [
      "Eletrodomésticos e painéis de inox",
      "Rodas, discos e botões usinados em configuradores de produto",
      "Painéis de fibra de carbono em jogos de corrida",
      "Tecidos de cetim em visualização de moda"
    ],
    "technologies": [
      "glTF 2.0",
      "WebGL",
      "WebGPU",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++ / Web",
        "url": "https://google.github.io/filament/main/filament.html"
      },
      {
        "name": "glTF Transform",
        "ecosystem": "JavaScript",
        "url": "https://gltf-transform.dev/modules/extensions/classes/KHRMaterialsAnisotropy"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// GGX anisotrópico com os parâmetros do glTF\nfunction alphas(roughness, strength) {\n  const a = roughness * roughness;\n  return { at: a + (1 - a) * strength * strength, ab: a };\n}\n\n// h = meio-vetor unitário no espaço (t, b, n)\nfunction D([th, bh, nh], at, ab) {\n  const k = (th / at) ** 2 + (bh / ab) ** 2 + nh ** 2;\n  return 1 / (Math.PI * at * ab * k * k);\n}\n\nconst { at, ab } = alphas(0.4, 0.5);\nconsole.assert(Math.abs(at - 0.37) < 1e-9 && Math.abs(ab - 0.16) < 1e-9);\n\nconst s = Math.sin(Math.PI / 18);\nconst c = Math.cos(Math.PI / 18);\nconst alongT = D([s, 0, c], at, ab);\nconst alongB = D([0, s, c], at, ab);\nconsole.assert(alongT > alongB);\nconsole.log({ at, ab, alongT, alongB });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione anisotropia ao meu material PBR metálico. Entradas: rugosidade, força de 0 a 1 e rotação em radianos a partir da tangente. Saída: shader GGX anisotrópico. Critério: com força 0 a imagem é igual à isotrópica e girar 90 graus gira o brilho 90 graus.",
    "aiAdvancedPrompt": "Implemente KHR_materials_anisotropy no meu shader PBR. Entradas: base n, t, b em espaço de mundo, roughness, anisotropyStrength, anisotropyRotation e anisotropyTexture (RG = direção em [-1,1], B = força). Use alfa = roughness², at = mix(alfa, 1, força²), ab = alfa, D GGX anisotrópico e visibilidade Smith correlacionada. Leia a textura como dado linear, aplique a rotação à direção e reortogonalize t contra n. Saída: código do shader e uma cena de teste com esfera e disco. Critérios: força 0 coincide com o GGX isotrópico; o brilho se alonga na direção de t; nenhum NaN em ângulos rasantes.",
    "aiKeywords": [
      "anisotropic GGX",
      "brushed metal",
      "KHR_materials_anisotropy",
      "tangent space",
      "anisotropy rotation",
      "specular highlight"
    ],
    "aiCaveats": [
      "Não confunda com o parâmetro anisotropy de textura, que é filtragem de amostragem",
      "O brilho se alonga através dos sulcos; a direção do glTF indica a rugosidade aumentada, e não o sulco",
      "A textura de direção é dado linear; decodificar como sRGB distorce os vetores",
      "h, t, b, luz e câmera precisam estar no mesmo espaço de coordenadas"
    ],
    "tags": [
      "materiais",
      "shaders",
      "pbr",
      "reflexos",
      "renderização"
    ],
    "references": [
      {
        "title": "KHR_materials_anisotropy",
        "url": "https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_anisotropy/README.md",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/main/filament.html",
        "kind": "docs",
        "sourceName": "Google",
        "verified": true
      }
    ]
  },
  {
    "slug": "sheen",
    "name": "Sheen",
    "ptName": "Brilho de fibras (sheen)",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Camada de BRDF que imita a luz espalhada pelas microfibras de tecidos como veludo, com brilho suave nos ângulos rasantes.",
    "technicalExplanation": "Sheen é um segundo lobo especular somado ao material base. O modelo usado no glTF trata o tecido como microfacetas com a distribuição Charlie (Estevez e Kulla): D = (2 + 1/α) · sin(θh)^(1/α) / 2π, onde θh é o ângulo entre a normal e o half vector e α = sheenRoughness². D vale zero quando H = N e é máxima a 90°, o oposto de um lobo GGX liso. Por depender de H, o brilho muda com a direção da luz e da câmera; é diferente de um rim somado só pelo ângulo de visão. Para não criar energia, a base é multiplicada, na forma simplificada do glTF, por 1 − max(sheenColor) · E(N·V), em que E é o albedo direcional do sheen, lido de uma tabela.",
    "howItWorks": "1) Calcule H = normalize(L + V) e N·H. 2) Avalie D Charlie. Com roughness 0,5, α = 0,25; para N·H = 0,8, sin²θh = 0,36 e D = 6 · 0,36² / 2π ≈ 0,124. Para θh = 90°, D ≈ 0,955. 3) Multiplique por um termo de visibilidade: o Charlie ajustado no paper ou o de Ashikhmin, 1 / (4(N·L + N·V − N·L·N·V)). 4) Multiplique por sheenColor, em espaço linear. 5) Escale a base: com max(sheenColor) = 0,5 e E = 0,2, a base fica em 90%. 6) Some os dois e aplique N·L e a radiância da luz.",
    "problemsSolved": [
      "Como faço veludo ou feltro pararem de parecer plástico fosco?",
      "Como consigo aquele contorno claro e macio em tecido sem pintar luz na textura?"
    ],
    "whenToUse": [
      "Veludo, camurça, feltro, algodão e estofados.",
      "Assets glTF que precisam do mesmo tecido em vários renderizadores.",
      "Superfícies com penugem curta, onde geometria de fios seria cara demais."
    ],
    "whenNotToUse": [
      "Pelo longo ou franjas visíveis na silhueta: use geometria, shells ou fios.",
      "Couro, plástico ou metal lisos, sem camada fibrosa.",
      "Orçamento de shader muito apertado, em que um rim estilizado já basta."
    ],
    "advantages": [
      "Custo baixo: um lobo analítico e uma consulta de albedo por material.",
      "Cor e rugosidade próprias, independentes da rugosidade da base.",
      "Padronizado no glTF por KHR_materials_sheen, ratificada pela Khronos."
    ],
    "limitations": [
      "Não altera a silhueta nem gera fibras ou sombras entre fios.",
      "A visibilidade de Ashikhmin é mais barata, mas deixa de conservar energia junto com o albedo scaling.",
      "O modelo de Estevez e Kulla perde um pouco de energia nas camadas e a suavização de terminador do paper quebra a reciprocidade."
    ],
    "applications": [
      "Roupas de personagens em jogos.",
      "Configuradores de móveis e estofados na web.",
      "Visualização de moda e catálogos 3D.",
      "Cortinas, tapetes e tecidos em renderização arquitetônica."
    ],
    "technologies": [
      "glTF",
      "KHR_materials_sheen",
      "PBR"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++ / Android / Web",
        "url": "https://github.com/google/filament"
      },
      {
        "name": "glTF Transform",
        "ecosystem": "JavaScript / TypeScript",
        "url": "https://gltf-transform.dev/modules/extensions/classes/KHRMaterialsSheen"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Lobo sheen \"Charlie\": distribuição D e visibilidade de Ashikhmin\nfunction charlieD(NdotH, roughness) {\n  const alpha = Math.max(roughness * roughness, 1e-4);\n  const inv = 1 / alpha;\n  const sin2h = Math.max(1 - NdotH * NdotH, 0);\n  return (2 + inv) * Math.pow(sin2h, inv / 2) / (2 * Math.PI);\n}\nfunction ashikhminV(NdotV, NdotL) {\n  return 1 / (4 * (NdotL + NdotV - NdotL * NdotV));\n}\n// Invariante: a integral de D(h) * cos(theta) no hemisfério vale 1\nfunction integrate(roughness, steps = 2000) {\n  const d = Math.PI / 2 / steps;\n  let sum = 0;\n  for (let i = 0; i < steps; i++) {\n    const t = (i + 0.5) * d;\n    sum += charlieD(Math.cos(t), roughness) * Math.cos(t) * Math.sin(t) * d;\n  }\n  return 2 * Math.PI * sum;\n}\nconsole.assert(Math.abs(integrate(0.5) - 1) < 1e-3, \"D não normalizada\");\nconsole.assert(Math.abs(charlieD(0.8, 0.5) - 0.1238) < 1e-3, \"valor de D\");\nconsole.assert(charlieD(1, 0.5) === 0, \"sem sheen com H = N\");\nconst brdf = charlieD(0.8, 0.5) * ashikhminV(0.2, 0.6);\nconsole.log(\"D*V =\", brdf.toFixed(4));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione sheen ao material de tecido do meu asset glTF usando KHR_materials_sheen. Entradas: sheenColorFactor linear e sheenRoughnessFactor entre 0 e 1. Verifique que com cor [0,0,0] a imagem fica igual à original.",
    "aiAdvancedPrompt": "Implemente um lobo sheen no shader PBR seguindo KHR_materials_sheen. Entradas: N, V, L unitários no mesmo espaço, sheenColor linear, sheenRoughness. Use α = roughness², D Charlie, visibilidade Charlie ou Ashikhmin e escale a base por 1 − max(sheenColor) · E(N·V). Trate textura de cor como sRGB e rugosidade no canal alfa. Aceite: D(N·H = 0,8, roughness 0,5) ≈ 0,124, sem NaN em α mínimo e sem ganho de energia em teste white furnace com a visibilidade Charlie (a de Ashikhmin não garante isso).",
    "aiKeywords": [
      "Charlie sheen",
      "velvet",
      "KHR_materials_sheen",
      "cloth BRDF",
      "microfiber",
      "sheen roughness",
      "albedo scaling"
    ],
    "aiCaveats": [
      "sheenRoughness 0 leva 1/α ao infinito: limite α a um mínimo.",
      "A textura de cor é sRGB e a rugosidade vem do alfa; ler o canal R dá resultado errado.",
      "O padrão de sheenColorFactor é [0,0,0], o que desliga a camada.",
      "Com iluminação por ambiente, o sheen precisa de prefiltro e tabela próprios; reaproveitar os do GGX distorce o brilho."
    ],
    "tags": [
      "materiais",
      "shaders",
      "pbr",
      "renderização",
      "iluminação"
    ],
    "references": [
      {
        "title": "Production Friendly Microfacet Sheen BRDF",
        "url": "https://blog.selfshadow.com/publications/s2017-shading-course/imageworks/s2017_pbs_imageworks_sheen.pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2017 / Sony Pictures Imageworks",
        "verified": true
      },
      {
        "title": "KHR_materials_sheen",
        "url": "https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_materials_sheen",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "Filament Materials Guide",
        "url": "https://google.github.io/filament/Materials.md.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      }
    ]
  },
  {
    "slug": "thin-film-iridescence",
    "name": "Thin-Film Iridescence",
    "ptName": "Iridescência de película fina",
    "categorySlug": "shaders-materiais",
    "conceptType": "fenomeno_fisico",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Cores que mudam com o ângulo, causadas pela interferência da luz refletida nas duas faces de uma película com espessura de centenas de nanômetros.",
    "technicalExplanation": "Parte da luz reflete no topo da película e parte na base. As duas ondas se somam com diferença de caminho óptico OPD = 2·n·d·cos(θt), onde n é o IOR do filme, d a espessura e θt o ângulo dentro do filme (lei de Snell). A fase é 2π·OPD/λ, mais π em cada reflexão que vai de um meio de IOR menor para um maior. Cada comprimento de onda é reforçado ou cancelado, e o espectro refletido vira cor. Ao inclinar a vista, cos(θt) cai e os picos vão para comprimentos menores. Calcular só em três comprimentos de onda RGB gera aliasing espectral. Belcour e Barla integram a resposta espectral de forma analítica e a usam como termo de Fresnel em um BRDF de microfacetas.",
    "howItWorks": "1. Calcule cos(θt) pela lei de Snell. 2. Calcule OPD = 2·n·d·cos(θt). 3. Some as mudanças de fase das duas interfaces. 4. Combine as reflexões (fórmula de Airy) e integre no espectro visível. Exemplo: bolha com n = 1.33 e d = 300 nm, vista de frente, tem OPD = 798 nm. Há só uma inversão de fase, então o reforço ocorre em OPD/1.5 = 532 nm (verde) e o cancelamento em OPD/2 = 399 nm (violeta). A 45 graus, OPD cai para cerca de 676 nm e o pico vai para 451 nm (azul).",
    "problemsSolved": [
      "Como fazer uma bolha de sabão ou mancha de óleo mostrar cores que mudam quando a câmera gira?",
      "Como reproduzir o brilho colorido de metal aquecido ou de uma lente com tratamento antirreflexo?"
    ],
    "whenToUse": [
      "Bolhas, óleo sobre água, camadas de óxido em metal e revestimentos ópticos.",
      "Materiais glTF que precisam do mesmo efeito em vários visualizadores, via KHR_materials_iridescence.",
      "Superfícies em que a cor deve depender do ângulo e da espessura, com variação por textura."
    ],
    "whenNotToUse": [
      "Cor que vem de sulcos periódicos, como em um CD: isso é difração e pede outro modelo.",
      "Camadas grossas, como verniz de dezenas de micrômetros: a interferência não se vê e clear coat basta.",
      "Efeito estilizado em que um gradiente por ângulo resolve com custo menor."
    ],
    "advantages": [
      "Espessura e IOR têm significado físico e geram as cores sem paleta pintada.",
      "Entra como termo de Fresnel no BRDF e respeita a rugosidade da base.",
      "Uma textura de espessura cria manchas e faixas sem geometria extra."
    ],
    "limitations": [
      "A espessura é em nanômetros. Passar micrômetros ou valores 0 a 1 sem remapear dá cores erradas.",
      "Aproximações RGB desviam da referência espectral, e o modelo de Belcour e Barla erra a cor quando o IOR varia muito com o comprimento de onda.",
      "Variações rápidas de espessura por pixel cintilam à distância.",
      "Custa mais que o Fresnel de Schlick, pois avalia fase e sensibilidade espectral por pixel e por luz."
    ],
    "applications": [
      "Bolhas de sabão em jogos e visualizações.",
      "Asas de insetos, conchas com película e penas estilizadas.",
      "Pintura automotiva e embalagens com acabamento iridescente.",
      "Lentes e visores com revestimento óptico."
    ],
    "technologies": [
      "glTF 2.0",
      "GLSL",
      "WebGL"
    ],
    "libraries": [
      {
        "name": "glTF Transform (KHRMaterialsIridescence)",
        "ecosystem": "npm",
        "url": "https://gltf-transform.dev/modules/extensions/classes/KHRMaterialsIridescence"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "// Refletância de uma película de sabão (ar, filme n=1.33, ar), média das polarizações s e p\nfunction reflectance(lambdaNm, dNm, thetaDeg, n = 1.33) {\n  const c1 = Math.cos((thetaDeg * Math.PI) / 180);\n  const s2 = Math.sin((thetaDeg * Math.PI) / 180) / n; // Snell\n  const c2 = Math.sqrt(1 - s2 * s2);\n  const delta = (2 * Math.PI * 2 * n * dNm * c2) / lambdaNm;\n  const airy = (r) => {\n    const a = 2 * r * r * (1 - Math.cos(delta));\n    const b = 1 + r ** 4 - 2 * r * r * Math.cos(delta);\n    return a / b;\n  };\n  const rs = (c1 - n * c2) / (c1 + n * c2);\n  const rp = (n * c1 - c2) / (n * c1 + c2);\n  return (airy(rs) + airy(rp)) / 2;\n}\n\nconst green = reflectance(532, 300, 0);\nconst violet = reflectance(399, 300, 0);\nconsole.assert(green > 0.07 && violet < 1e-9, \"300 nm: pico no verde, nulo no violeta\");\nconst blue = reflectance(451, 300, 45);\nconsole.assert(blue > reflectance(532, 300, 45) && blue > reflectance(400, 300, 45), \"a 45 graus o pico vai para o azul\");\nconsole.log(green.toFixed(4), violet.toFixed(4));",
    "codeLanguage": "javascript",
    "visualDemoKey": "iridescence",
    "aiBasicPrompt": "Escreva uma função GLSL de iridescência de película fina. Entradas: cosseno do ângulo de incidência, IOR do filme, espessura em nm e F0 da base. Saída: reflectância RGB linear. Com espessura 300 nm e IOR 1.33, a cor deve mudar ao inclinar a vista.",
    "aiAdvancedPrompt": "Implemente iridescência em um shader PBR seguindo KHR_materials_iridescence. Entradas: iridescenceFactor, iridescenceIor (padrão 1.3), espessura mínima 100 nm e máxima 400 nm, textura de fator no canal R e de espessura no canal G, F0 da base e N·V. Calcule OPD = 2·n·d·cos(θt), trate reflexão interna total retornando 1 e integre a resposta espectral analiticamente (Belcour e Barla, ordens 1 e 2). Saída: F RGB linear que substitui o Fresnel do BRDF conforme o fator. Critério: fator 0 reproduz o material sem a extensão pixel a pixel.",
    "aiKeywords": [
      "thin-film interference",
      "KHR_materials_iridescence",
      "iridescence",
      "optical path difference",
      "goniochromism",
      "Belcour Barla",
      "Airy reflectance"
    ],
    "aiCaveats": [
      "A espessura vai em nm; converta para metros ao calcular a fase se a tabela espectral usar metros.",
      "Use o cosseno dentro do filme (Snell) na OPD, não N·V direto.",
      "Textura de espessura é dado linear: não aplique decodificação sRGB.",
      "Sem textura de espessura, o glTF usa a espessura máxima, não a mínima."
    ],
    "tags": [
      "materiais",
      "shaders",
      "pbr",
      "óptica",
      "cor",
      "renderização"
    ],
    "references": [
      {
        "title": "A Practical Extension to Microfacet Theory for the Modeling of Varying Iridescence",
        "url": "https://belcour.github.io/blog/research/publication/2017/05/01/brdf-thin-film.html",
        "kind": "paper",
        "sourceName": "Laurent Belcour e Pascal Barla, SIGGRAPH 2017",
        "verified": true
      },
      {
        "title": "KHR_materials_iridescence",
        "url": "https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_iridescence/README.md",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      }
    ]
  },
  {
    "slug": "multi-scatter-energy-compensation",
    "name": "Multi-Scatter Energy Compensation",
    "ptName": "Compensação de energia por espalhamento múltiplo",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Devolve ao especular de microfacetas a energia que o modelo de um só bounce descarta, para que materiais rugosos não escureçam.",
    "technicalExplanation": "A BRDF de microfacetas comum (GGX com Smith) conta só a luz que bate em uma microfaceta e sai. O que o termo de sombreamento bloqueia some, embora na superfície real bata de novo e parte escape. Seja E(μ) o albedo direcional do lobo com F = 1: falta 1 − E(μ), e a perda cresce com a rugosidade. Kulla-Conty soma o lobo fms = (1 − E(μo))(1 − E(μi)) / (π(1 − Eavg)), com Eavg = 2∫E(μ)μ dμ. Ele é recíproco e seu albedo é exatamente 1 − E(μo). Para metais, um fator baseado no Fresnel médio desconta a absorção dos bounces extras. Uma versão mais barata, usada em tempo real, só escala o lobo original por 1 + F0(1/E − 1). É uma aproximação da energia total, sem simular os caminhos entre microfacetas.",
    "howItWorks": "1. Pré-calcule E(μ, rugosidade) numa tabela 2D, integrando o GGX com F = 1 (a Imageworks usa 32×32), e Eavg numa tabela 1D. 2. No shader, leia E para o ângulo de visão. 3. Na forma completa, leia também E para a luz, avalie fms, aplique o fator de Fresnel e some ao especular. 4. Na forma escalada, multiplique o especular por 1 + F0(1/E − 1). Exemplo: com α = 1 e μ = 0,8, E ≈ 0,35, ou seja, 65% da energia some. Com F0 = 0,9 o fator fica ≈ 2,66. 5. Confira no white furnace test: ambiente branco uniforme e F = 1 devem fazer a esfera sumir no fundo.",
    "problemsSolved": [
      "Por que meu metal rugoso fica mais escuro e apagado que o polido?",
      "Como fazer a esfera sumir no fundo branco em qualquer rugosidade?"
    ],
    "whenToUse": [
      "Materiais metálicos com rugosidade média ou alta, onde o escurecimento é visível",
      "Renderizadores PBR que já têm uma LUT de BRDF para iluminação por ambiente",
      "Comparação de materiais contra um path tracer de referência"
    ],
    "whenNotToUse": [
      "Superfícies quase lisas, em que E fica perto de 1 e o ganho não se vê",
      "Estilo não fotorrealista sem exigência de conservação de energia",
      "Quando é preciso a distribuição angular correta dos bounces, caso de um random walk nas microfacetas"
    ],
    "advantages": [
      "Recupera o brilho e a saturação de metais rugosos",
      "Custo baixo: poucas leituras de tabela e operações por pixel",
      "A forma escalada reaproveita a LUT de iluminação por ambiente"
    ],
    "limitations": [
      "O lobo extra é uma aproximação e não reproduz a direção real da luz após vários bounces",
      "A tabela só vale para a distribuição, o termo G e o mapeamento de rugosidade com que foi gerada",
      "Trocar roughness por α = roughness² ao indexar a tabela gera compensação errada sem erro aparente",
      "Resolver só o especular não garante conservação entre especular e difuso"
    ],
    "applications": [
      "Metais escovados, fundidos e oxidados em jogos",
      "Look development em cinema",
      "Visualização de produto com acabamento acetinado",
      "Motores de tempo real com PBR metallic-roughness"
    ],
    "technologies": [
      "GLSL",
      "WGSL",
      "HLSL"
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
      "JavaScript"
    ],
    "codeExample": "// E(mu): energia refletida por GGX com F = 1 (furnace test de um só bounce)\nfunction directionalAlbedo(muV, alpha, n = 128) {\n  const a2 = alpha * alpha, vx = Math.sqrt(1 - muV * muV);\n  let sum = 0;\n  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {\n    const u = (i + 0.5) / n, phi = 2 * Math.PI * (j + 0.5) / n;\n    const nh = Math.sqrt((1 - u) / (1 + (a2 - 1) * u)); // amostra a NDF\n    const vh = vx * Math.sqrt(1 - nh * nh) * Math.cos(phi) + muV * nh;\n    const nl = 2 * vh * nh - muV;\n    if (nl <= 0 || vh <= 0) continue;\n    const gv = nl * Math.sqrt(muV * muV * (1 - a2) + a2);\n    const gl = muV * Math.sqrt(nl * nl * (1 - a2) + a2);\n    sum += (0.5 / (gv + gl)) * 4 * nl * vh / nh; // Smith correlacionado\n  }\n  return sum / (n * n);\n}\nconst alpha = 1, muV = 0.8, N = 32;\nconst E = directionalAlbedo(muV, alpha);\nconst table = Array.from({ length: N }, (_, k) => directionalAlbedo((k + 0.5) / N, alpha));\n// Eavg numa grade própria (M != N): com a mesma grade, a soma daria 1 para qualquer tabela\nconst M = 48;\nlet Eavg = 0;\nfor (let k = 0; k < M; k++) Eavg += 2 * directionalAlbedo((k + 0.5) / M, alpha) * (k + 0.5) / M / M;\n// integra o lobo de Kulla-Conty no hemisfério: deve devolver 1 - E(muV)\nconst Ems = table.reduce((s, e, k) => {\n  const fms = (1 - E) * (1 - e) / (Math.PI * (1 - Eavg));\n  return s + 2 * Math.PI * fms * (k + 0.5) / N / N;\n}, 0);\nconst Eref = 0.3513; // referência: integração uniforme no hemisfério, sem amostrar a NDF\nconsole.assert(Math.abs(E - Eref) < 0.002, \"E incorreto\");\nconsole.assert(Math.abs(E + Ems - 1) < 0.005, \"furnace test falhou\");\nconsole.log({ E, Eavg, Ems, total: E + Ems, scale: 1 + 0.9 * (1 / E - 1) });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione compensação de energia ao especular GGX do meu shader. Entrada: F0, rugosidade, NoV e a LUT de BRDF. Saída: especular multiplicado por 1 + F0(1/E − 1). Valide com white furnace test: F0 = 1 não pode escurecer ao subir a rugosidade.",
    "aiAdvancedPrompt": "Implemente Kulla-Conty no meu renderizador. Gere offline E(μ, rugosidade) 32×32 e Eavg(rugosidade) com o mesmo D, G e α do shader. Entradas no pixel: NoV, NoL, rugosidade, F0. Saída: f_ss + fms, com fms = (1 − E(NoV))(1 − E(NoL)) / (π(1 − Eavg)) multiplicado pelo fator de Fresnel médio para metais. Proteja 1 − Eavg perto de zero. Critério: no white furnace test com F = 1, o albedo fica entre 0,98 e 1,02 para rugosidade 0,1, 0,5 e 1,0 em vários ângulos, e a BRDF continua recíproca.",
    "aiKeywords": [
      "Kulla-Conty",
      "energy conservation",
      "white furnace test",
      "multiple scattering",
      "directional albedo",
      "GGX",
      "Smith masking-shadowing",
      "BRDF LUT"
    ],
    "aiCaveats": [
      "Confira qual canal da LUT contém E com F = 1; a ordem e a parametrização mudam entre motores",
      "Gere a LUT em textura linear com clamp; sRGB ou repeat corrompem os valores nas bordas",
      "A forma 1 + F0(1/E − 1) e o lobo de Kulla-Conty são alternativas: aplicar os dois cria energia",
      "No furnace test use exposição linear e desligue tone mapping antes de medir"
    ],
    "tags": [
      "pbr",
      "materiais",
      "shaders",
      "renderização",
      "iluminação"
    ],
    "references": [
      {
        "title": "Revisiting Physically Based Shading at Imageworks",
        "url": "https://blog.selfshadow.com/publications/s2017-shading-course/imageworks/s2017_pbs_imageworks_slides.pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2017, Kulla e Conty",
        "verified": true
      },
      {
        "title": "Physically Based Rendering in Filament",
        "url": "https://google.github.io/filament/Filament.md.html",
        "kind": "docs",
        "sourceName": "Google Filament",
        "verified": true
      },
      {
        "title": "Practical multiple scattering compensation for microfacet models",
        "url": "https://blog.selfshadow.com/publications/turquin/ms_comp_final.pdf",
        "kind": "paper",
        "sourceName": "Emmanuel Turquin, ILM",
        "verified": true
      }
    ]
  },
  {
    "slug": "transmission",
    "name": "Transmission",
    "ptName": "Transmissão",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Modelo de material que deixa a luz atravessar a superfície, como no vidro, mantendo os reflexos e tingindo ou absorvendo o que se vê através dele.",
    "technicalExplanation": "Transmissão não é alpha. O alpha diz quanto da superfície existe e apaga o reflexo junto. A transmissão age só na luz que não foi refletida: Fresnel separa a parte especular F e, do restante (1 - F), a fração t atravessa e (1 - t) vira difuso. A cor base tinge o que passa na superfície. Em superfície fina não há desvio macroscópico, e a rugosidade borra o fundo. Com volume, o raio refrata na interface e é atenuado ao longo do caminho x pela lei de Beer-Lambert: T(x) = c^(x/d), por canal, onde c é a cor de atenuação e d a distância em que a luz branca assume essa cor. Metais não transmitem.",
    "howItWorks": "1. Calcule F pelo IOR e pelo ângulo de visão. Com IOR 1,5 e vista frontal, F ≈ 0,04. 2. Leia o que há atrás: em tempo real, em geral uma cópia da cena opaca, borrada conforme a rugosidade. 3. Com volume, refrate o raio e use a espessura para estimar o caminho x. 4. Atenue por canal: c = (0,5; 0,8; 0,9), d = 0,1 m e x = 0,2 m dão T = (0,25; 0,64; 0,81). 5. Multiplique fundo, cor base, T, t e (1 - F). No vermelho, com fundo e cor base brancos e t = 1, sai 0,96 × 0,25 = 0,24. 6. Some o reflexo especular por cima.",
    "problemsSolved": [
      "Como faço um vidro que fica transparente sem perder os reflexos?",
      "Por que meu líquido colorido tem a mesma cor nas partes finas e grossas?"
    ],
    "whenToUse": [
      "Vidro, plástico transparente, líquidos e gemas em um pipeline PBR.",
      "Assets glTF que precisam do mesmo material em visualizadores diferentes.",
      "Objetos em que a cor deve escurecer com a espessura."
    ],
    "whenNotToUse": [
      "Recortes como gaze, grades e folhas: use alpha como cobertura.",
      "Cera, pele ou mármore, onde a luz se espalha por dentro: use translucency ou subsurface scattering.",
      "Orçamento apertado em dispositivos móveis, com muitas camadas transparentes sobrepostas."
    ],
    "advantages": [
      "O reflexo continua forte mesmo com o material totalmente transparente.",
      "Cor, rugosidade e IOR seguem o mesmo modelo dos materiais opacos.",
      "A absorção por distância dá variação de tom ligada à forma do objeto."
    ],
    "limitations": [
      "Em rasterização, uma cópia só da cena opaca faz um vidro não aparecer através de outro.",
      "A espessura em textura é uma estimativa feita no ponto de entrada e erra em ângulos rasantes e formas côncavas.",
      "O modelo de volume supõe meio homogêneo e malha fechada.",
      "A passada extra da cena e o borrão por rugosidade custam preenchimento e memória de GPU."
    ],
    "applications": [
      "Configuradores de produto com garrafas, lentes e embalagens",
      "Visualização arquitetônica de janelas e divisórias",
      "Joalheria digital",
      "Líquidos em copos e frascos em jogos"
    ],
    "technologies": [
      "glTF 2.0",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Filament",
        "ecosystem": "C++ / Android / Web",
        "url": "https://google.github.io/filament/Materials.md.html"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Vidro: parte especular, parte difusa, parte transmitida e volume\nconst f0 = (ior) => ((ior - 1) / (ior + 1)) ** 2;\nconst fresnel = (cosV, ior) => f0(ior) + (1 - f0(ior)) * (1 - cosV) ** 5;\n\n// Beer-Lambert na forma do glTF: T(x) = c^(x / d), por canal\nconst volume = (color, dist, x) => color.map((c) => c ** (x / dist));\n\nfunction glass({ cosV, ior, transmission, baseColor, attColor, attDist, path, behind }) {\n  const F = fresnel(cosV, ior);\n  const T = volume(attColor, attDist, path);\n  const through = behind.map((b, i) => (1 - F) * transmission * baseColor[i] * T[i] * b);\n  const diffuseWeight = (1 - F) * (1 - transmission);\n  return { F, T, through, diffuseWeight };\n}\n\nconst r = glass({\n  cosV: 1, ior: 1.5, transmission: 1, baseColor: [1, 1, 1],\n  attColor: [0.5, 0.8, 0.9], attDist: 0.1, path: 0.2, behind: [1, 1, 1],\n});\nconsole.assert(Math.abs(r.F - 0.04) < 1e-9, 'F0 do vidro');\nconsole.assert(Math.abs(r.through[0] - 0.96 * 0.25) < 1e-9, 'canal vermelho');\nconsole.assert(r.diffuseWeight === 0, 'sem difuso');\nconsole.log(r.through.map((v) => v.toFixed(3)));",
    "codeLanguage": "javascript",
    "visualDemoKey": "refraction",
    "aiBasicPrompt": "Crie um material de vidro PBR com transmissão (não use alpha), IOR 1,5 e rugosidade ajustável. Entradas: cor base, transmissão de 0 a 1, rugosidade. Aceite se com transmissão 1 os reflexos continuarem visíveis e o fundo ficar borrado ao subir a rugosidade.",
    "aiAdvancedPrompt": "Implemente um transmissive material compatível com KHR_materials_transmission, KHR_materials_ior e KHR_materials_volume. Entradas: cena opaca em textura com mips, normal, vetor de visão, baseColor, transmission, roughness, ior, thickness, attenuationColor, attenuationDistance. Saída: cor linear HDR. Refrate o raio, projete o ponto de saída na tela, escolha o mip pela rugosidade e aplique volume attenuation T = c^(x/d). Verifique: c = 0,5, d = 1 e x = 2 dão T = 0,25; com ior = 1 não há desvio; metallic = 1 não transmite.",
    "aiKeywords": [
      "transmissive material",
      "KHR_materials_transmission",
      "volume attenuation",
      "Beer-Lambert",
      "KHR_materials_volume",
      "IOR",
      "glass shader"
    ],
    "aiCaveats": [
      "thicknessFactor é dado no espaço da malha e acompanha a escala do nó; attenuationDistance é em espaço de mundo.",
      "No glTF, material transmissivo usa alphaMode OPAQUE, salvo quando também há recorte ou cobertura.",
      "Componha em espaço linear e antes do tone mapping; tingir em sRGB muda a absorção.",
      "Ao redimensionar a tela, descarte o render target antigo da cena opaca para não vazar memória de GPU."
    ],
    "tags": [
      "materiais",
      "pbr",
      "óptica",
      "shaders",
      "renderização"
    ],
    "references": [
      {
        "title": "KHR_materials_transmission",
        "url": "https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_transmission/README.md",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "KHR_materials_volume",
        "url": "https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_volume/README.md",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "Filament Materials Guide",
        "url": "https://google.github.io/filament/Materials.md.html",
        "kind": "docs",
        "sourceName": "Google",
        "verified": true
      }
    ]
  },
  {
    "slug": "subsurface-scattering",
    "name": "Subsurface Scattering",
    "ptName": "Espalhamento subsuperficial",
    "acronym": "SSS",
    "categorySlug": "shaders-materiais",
    "conceptType": "fenomeno_fisico",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Luz que entra num sólido translúcido, espalha-se no interior e sai em outro ponto, dando aspecto macio a pele, cera, leite e mármore.",
    "technicalExplanation": "Um BRDF supõe que a luz sai no mesmo ponto em que entrou. O SSS usa um BSSRDF, que relaciona a luz que entra em xi com a que sai em xo. Na prática, supõe-se uma superfície localmente plana e usa-se um perfil de difusão R(r): quanta luz reaparece a uma distância r da entrada. O perfil normalizado de Christensen e Burley é R(r) = A (e^(-r/d) + e^(-r/(3d))) / (8 π d r), com A o albedo e d um comprimento ligado ao caminho livre médio. A integral de R(r) 2 π r dr no plano vale A, então o borrão redistribui a energia sem criar luz. Cada canal RGB tem seu d: na pele, o vermelho vai mais longe. A alternativa sem perfil é o random walk, um passeio aleatório dentro da malha, mais fiel à geometria e mais caro.",
    "howItWorks": "1) A luz atravessa a superfície e sofre espalhamento e absorção no interior. 2) Para sombrear o ponto xo, o renderizador amostra pontos de entrada xi ao redor. 3) Calcula a irradiância em cada xi, com sombras. 4) Pondera cada amostra por R(distância entre xi e xo), por canal, e divide pela densidade de probabilidade da amostra. Exemplo com d = 1 mm: a fração da energia refletida que sai até o raio r é 1 - 0,25 e^(-r/d) - 0,75 e^(-r/(3d)). Até 1 mm sai cerca de 37%; até 3 mm, cerca de 71%. Se a peça é vista a uma distância em que 3 mm cabem em menos de um pixel, o efeito quase some e um difuso comum basta.",
    "problemsSolved": [
      "Como faço a pele de um personagem parar de parecer plástico ou gesso?",
      "Como renderizar cera, leite ou mármore em que a luz vaza para dentro da sombra?",
      "Como fazer orelhas e dedos ficarem avermelhados contra a luz?"
    ],
    "whenToUse": [
      "Pele, cera, leite, mármore, jade e alimentos vistos de perto.",
      "Quando a distância de espalhamento, projetada na tela, cobre vários pixels.",
      "Renderização offline com path tracing, onde o random walk cabe no orçamento."
    ],
    "whenNotToUse": [
      "Metais e materiais opacos com espalhamento muito curto frente ao pixel.",
      "Folhas finas e tecidos iluminados por trás, em que um termo de translucidez por espessura resolve com menos custo.",
      "Vidro e água limpos, que pedem transmissão com refração."
    ],
    "advantages": [
      "Suaviza a transição entre luz e sombra com cor própria por canal.",
      "O perfil de difusão tem poucos parâmetros artísticos: albedo e distância de espalhamento.",
      "O mesmo material vale para path tracing e para aproximações em tempo real."
    ],
    "limitations": [
      "A distância de espalhamento está em unidades de mundo: numa malha em metros, um valor pensado em milímetros espalha mil vezes mais.",
      "O perfil de difusão supõe superfície plana e meio homogêneo, e erra em quinas, narizes e partes finas.",
      "O random walk depende de malha fechada; buracos e faces sobrepostas geram artefatos.",
      "Amostrar muitos pontos de entrada custa tempo e produz ruído."
    ],
    "applications": [
      "Pele de personagens em cinema e jogos.",
      "Velas, sabonete e figuras de cera.",
      "Mármore, jade e pedras translúcidas.",
      "Leite, queijo, frutas e outros alimentos."
    ],
    "aiBasicPrompt": "Adicione subsurface scattering ao material de pele. Entradas: mapa de albedo e distância de espalhamento em milímetros por canal RGB, com o vermelho maior. Converta para unidades da cena. Saída: material ajustado. Verifique: com distância zero o resultado iguala o difuso original.",
    "aiAdvancedPrompt": "Implemente o perfil normalizado de Christensen-Burley R(r) = A (e^(-r/d) + e^(-r/(3d))) / (8 π d r) por canal. Entradas: albedo A, comprimento d em unidades de mundo, irradiância difusa, posição e normal. Amostre raios pela CDF 1 - 0,25 e^(-r/d) - 0,75 e^(-r/(3d)) invertida numericamente, divida pela pdf, rejeite amostras de outro objeto e mantenha o especular fora do filtro. Saída: radiância difusa. Verifique: a integral numérica de R(r) 2 π r dr dá A com erro menor que 1% e um plano com iluminação uniforme não muda de brilho.",
    "aiCaveats": [
      "Confirme a unidade da cena antes de definir a distância; a escala do objeto muda o resultado.",
      "Borrar a imagem final também borra especular e textura de forma indevida; separe o difuso.",
      "Termos baseados em espessura, como o MeshSSSNodeMaterial do Three.js, imitam translucidez e não calculam um BSSRDF."
    ],
    "technologies": [
      "Blender Cycles",
      "Three.js",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Blender (Subsurface Scattering)",
        "ecosystem": "Blender",
        "url": "https://docs.blender.org/manual/en/4.2/render/shader_nodes/shader/sss.html"
      },
      {
        "name": "Three.js MeshSSSNodeMaterial",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/MeshSSSNodeMaterial.html"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "const albedo = 0.8;\nconst d = 1.0; // mm\n\n// Perfil normalizado de Christensen-Burley\nfunction R(r) {\n  return albedo * (Math.exp(-r / d) + Math.exp(-r / (3 * d))) / (8 * Math.PI * d * r);\n}\n\n// Integra R(r) * 2*pi*r dr pela regra do ponto médio\nfunction energyWithin(radius, steps = 20000) {\n  const dr = radius / steps;\n  let sum = 0;\n  for (let i = 0; i < steps; i++) {\n    const r = (i + 0.5) * dr;\n    sum += R(r) * 2 * Math.PI * r * dr;\n  }\n  return sum;\n}\n\nconst total = energyWithin(60 * d);\nconsole.assert(Math.abs(total - albedo) < 1e-4, \"energia deve somar o albedo\");\nconst at1mm = energyWithin(1) / albedo;\nconsole.assert(Math.abs(at1mm - 0.3706) < 1e-3, \"cerca de 37% até 1 mm\");\nconsole.log(total.toFixed(4), at1mm.toFixed(3));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "SSS",
      "BSSRDF",
      "diffusion profile",
      "subsurface scattering",
      "random walk",
      "mean free path",
      "skin shading"
    ],
    "tags": [
      "renderização",
      "shaders",
      "materiais",
      "luz",
      "óptica",
      "pbr"
    ],
    "references": [
      {
        "title": "A Practical Model for Subsurface Light Transport",
        "url": "https://graphics.stanford.edu/papers/bssrdf/",
        "kind": "paper",
        "sourceName": "Stanford Graphics Lab",
        "verified": true
      },
      {
        "title": "An Approximate Reflectance Profile for Efficient Subsurface Scattering",
        "url": "https://history.siggraph.org/?p=89869",
        "kind": "paper",
        "sourceName": "ACM SIGGRAPH History Archives",
        "verified": true
      },
      {
        "title": "Subsurface Scattering",
        "url": "https://docs.blender.org/manual/en/4.2/render/shader_nodes/shader/sss.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      }
    ]
  },
  {
    "slug": "screen-space-subsurface-scattering",
    "name": "Screen-Space Subsurface Scattering",
    "ptName": "Espalhamento subsuperficial em espaço de tela",
    "acronym": "SSSSS",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Simula a luz que se espalha sob a pele borrando a iluminação difusa na tela, com um perfil de difusão por canal de cor e pesos que respeitam a profundidade.",
    "technicalExplanation": "Na pele, a luz entra num ponto e sai a alguns milímetros dele. A técnica trata isso como uma convolução da irradiância difusa com um perfil R(r), em que r é a distância na superfície, estimada com o depth buffer. No modelo de Burley, R(r) = A·s·(e^(-s·r) + e^(-s·r/3)) / (8·π·r): A é o albedo e s, inversamente proporcional à distância de espalhamento, muda por canal. O vermelho vai mais longe. Os pesos são normalizados para somar 1, o que conserva energia. A especular fica fora do blur. O custo cresce com pixels de pele vezes amostras. A variante separável (SSSS) troca o disco 2D por dois passes 1D.",
    "howItWorks": "1. No passe de luz, grave a difusa da pele num buffer separado da especular e marque os pixels no stencil. 2. Converta o raio de espalhamento de mm para pixels. Com câmera a 500 mm, FOV vertical de 40° e 1080 linhas, um pixel cobre 2·500·tan(20°)/1080 ≈ 0,34 mm, então 3 mm são cerca de 9 pixels. A 2 m são cerca de 2. 3. Leia vizinhos em um disco (Burley) ou em uma linha horizontal e depois vertical (separável). 4. Pese cada amostra pela distância 3D, para o fundo não vazar. 5. Divida pela soma dos pesos, aplique o albedo e some a especular.",
    "problemsSolved": [
      "Como fazer a pele de um personagem parar de parecer plástico ou pedra?",
      "Como suavizar a sombra na pele com uma borda avermelhada sem traçar raios dentro do objeto?"
    ],
    "whenToUse": [
      "Rostos e mãos em close, com pele, cera ou mármore",
      "Renderizador que já tem depth buffer e separa difusa de especular",
      "Várias malhas com o mesmo material, pois o custo segue os pixels visíveis"
    ],
    "whenNotToUse": [
      "Personagens distantes, em que o raio de espalhamento fica menor que um pixel",
      "Luz que atravessa orelhas ou folhas contra o sol, que pede um termo de transmissão com espessura",
      "Orçamento sem passe extra nem render targets adicionais"
    ],
    "advantages": [
      "Custo proporcional aos pixels de pele na tela",
      "Não exige UVs sem sobreposição nem passe no espaço de textura",
      "A versão separável precisa de só duas convoluções 1D"
    ],
    "limitations": [
      "A luz de partes ocultas ou fora da tela não existe no buffer",
      "Poucas amostras geram faixas ou ruído, que pedem rotação por pixel e TAA",
      "Um disco paralelo à tela amostra mal superfícies em ângulo rasante",
      "Kernels muito grandes em close espalham as leituras e pioram o cache de textura"
    ],
    "applications": [
      "Pele de personagens em jogos",
      "Avatares e humanos digitais em tempo real",
      "Visualização de cera, mármore e alimentos",
      "Pré-visualização de look dev antes do path tracing"
    ],
    "aiBasicPrompt": "Implemente subsurface scattering em screen space para pele. Entradas: buffer de difusa, depth linear, máscara de pele e raio em mm. Saída: difusa borrada somada à especular intacta. Critério: a borda da sombra fica avermelhada e o fundo não vaza para a silhueta.",
    "aiAdvancedPrompt": "Implemente um passe SSS em screen space com o perfil normalizado de Burley. Entradas: irradiância difusa em HDR linear, especular separada, depth linear, albedo, stencil de pele, distância de espalhamento RGB em mm e matriz de projeção. Saída: cor composta em HDR. Gere as amostras por CDF invertida numericamente no canal de maior alcance, com ângulos em espiral de Fibonacci e rotação por pixel. Pese por R(distância 3D)/pdf e normalize por canal. Verifique: entrada constante sai igual, um degrau de profundidade não vaza e o raio em pixels cai pela metade quando a distância da câmera dobra.",
    "aiCaveats": [
      "Raio fixo em pixels ou em UV está errado: converta de unidades do mundo usando profundidade e projeção",
      "Borrar a cor final apaga o realce especular e os poros",
      "Aplicar albedo antes e depois sem raiz quadrada ou sem dividir o expoente escurece e satura a pele",
      "Amostrar sem testar a máscara mistura cabelo, roupa e fundo na pele"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "HLSL",
      "GLSL"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "codeExample": "// Burley: R(r) ~ (e^(-s r) + e^(-s r/3)) / r, r em mm\nconst s = 1.2;\nconst shape = r => (Math.exp(-s * r) + Math.exp(-s * r / 3)) / r;\nconst cdf = r => 1 - 0.25 * Math.exp(-s * r) - 0.75 * Math.exp(-s * r / 3);\n\nfunction invertCdf(u) {\n  let lo = 0, hi = 100;\n  for (let i = 0; i < 60; i++) {\n    const mid = (lo + hi) / 2;\n    if (cdf(mid) < u) lo = mid; else hi = mid;\n  }\n  return (lo + hi) / 2;\n}\n\n// disco no plano da tela; sample(x, y) devolve luz e desvio de profundidade\nfunction blur(sample, count) {\n  let sum = 0, total = 0;\n  for (let i = 0; i < count; i++) {\n    const r = invertCdf((i + 0.5) / count);\n    const a = i * 2.399963;\n    const { light, dz } = sample(r * Math.cos(a), r * Math.sin(a));\n    const w = shape(Math.hypot(r, dz)) / shape(r);\n    sum += w * light;\n    total += w;\n  }\n  return sum / total;\n}\n\nconst flat = blur(() => ({ light: 0.6, dz: 0 }), 21);\nconst edge = blur(x => x > 0 ? { light: 5, dz: 200 } : { light: 0.6, dz: 0 }, 21);\nconsole.assert(Math.abs(flat - 0.6) < 1e-9 && Math.abs(edge - 0.6) < 1e-6);\nconsole.log(flat.toFixed(3), edge.toFixed(3));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "SSSSS",
      "separable SSS",
      "Burley diffusion",
      "screen-space SSS",
      "diffusion profile",
      "skin rendering",
      "bilateral filtering"
    ],
    "tags": [
      "shaders",
      "materiais",
      "renderização",
      "pós-processamento",
      "pbr",
      "óptica"
    ],
    "references": [
      {
        "title": "Separable Subsurface Scattering",
        "url": "https://www.cg.tuwien.ac.at/research/publications/2015/Jimenez_SSS_2015",
        "kind": "paper",
        "sourceName": "Jimenez et al., Computer Graphics Forum 2015 (TU Wien)",
        "verified": true
      },
      {
        "title": "Efficient Screen-Space Subsurface Scattering Using Burley's Normalized Diffusion in Real-Time",
        "url": "https://www.advances.realtimerendering.com/s2018/Efficient%20screen%20space%20subsurface%20scattering%20Siggraph%202018.pdf",
        "kind": "article",
        "sourceName": "Golubev, SIGGRAPH 2018 Advances in Real-Time Rendering",
        "verified": true
      },
      {
        "title": "An Introduction To Real-Time Subsurface Scattering",
        "url": "https://therealmjp.github.io/posts/sss-intro",
        "kind": "article",
        "sourceName": "MJP, The Danger Zone",
        "verified": true
      }
    ]
  },
  {
    "slug": "translucency",
    "name": "Translucency",
    "ptName": "Translucidez",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Faz a luz atravessar de forma difusa materiais finos ou semiopacos, como folha, papel, cera e orelha, sem mostrar nítido o que está atrás.",
    "technicalExplanation": "Parte da luz que não reflete entra no material, espalha-se e sai pelo outro lado sem direção definida. Em tempo real, uma aproximação comum (Barré-Brisebois e Bouchard, GDC 2011) soma um termo de contraluz: H = normalize(L + N*d), I = pow(saturate(dot(V, -H)), p) * s, T = atenuação * (I + ambiente) * espessura. Na fórmula, espessura vale 1 onde o objeto é fino e 0 onde é maciço. O mapa pode ser assado com oclusão de ambiente usando normais invertidas e depois invertido. O termo é barato, mas não simula o caminho da luz nem conserva energia por si só. Para folhas e papel, o glTF usa um BTDF difuso que divide a energia com a reflexão difusa.",
    "howItWorks": "1. Asse o mapa de espessura: inverta as normais, calcule a oclusão de ambiente e inverta o resultado. 2. Some N*d ao vetor de luz L e normalize. 3. Meça o alinhamento entre a câmera V e o oposto desse vetor. 4. Eleve à potência p e multiplique pela escala s. 5. Some o ambiente, multiplique pela espessura e pela atenuação. 6. Multiplique pelo albedo e pela cor da luz e some à iluminação normal. Exemplo: luz atrás do objeto, alinhada com a câmera, I = 1*s. Com s = 2, ambiente = 0,1, espessura = 0,8 e atenuação = 0,5: T = 0,5 * (2 + 0,1) * 0,8 = 0,84.",
    "problemsSolved": [
      "Como fazer uma folha acender quando o sol está atrás dela?",
      "Como deixar orelha, vela ou cera com brilho nas partes finas sem usar ray tracing?"
    ],
    "whenToUse": [
      "Folhas, papel, tecido fino e abajures iluminados por trás.",
      "Cera, jade e orelhas quando um brilho convincente basta e o orçamento de GPU é curto.",
      "Cenas com muitos objetos em que o desfoque de subsurface scattering custa demais."
    ],
    "whenNotToUse": [
      "Vidro e água, em que o fundo aparece com refração: use transmission.",
      "Pele em close, em que a difusão lateral importa: use subsurface scattering.",
      "Metais e materiais opacos e espessos."
    ],
    "advantages": [
      "Poucas instruções por luz.",
      "Controle artístico direto por distorção, potência, escala e ambiente.",
      "Funciona em forward e em deferred, com os parâmetros no G-buffer."
    ],
    "limitations": [
      "A espessura assada não acompanha malhas com morph ou animação que mude o volume.",
      "A aproximação funciona melhor em formas convexas e erra em várias concavidades.",
      "O termo somado pode gerar mais energia do que entrou se a escala for alta.",
      "Sem sombra de transmissão, a luz atravessa objetos que deveriam bloqueá-la."
    ],
    "applications": [
      "Vegetação em jogos.",
      "Cortinas, bandeiras e abajures.",
      "Velas, cera e estátuas de pedra clara.",
      "Orelhas e dedos de personagens contra a luz."
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "HLSL",
      "glTF"
    ],
    "libraries": [
      {
        "name": "glTF Transform (KHR_materials_diffuse_transmission)",
        "ecosystem": "npm",
        "url": "https://gltf-transform.dev/modules/extensions/classes/KHRMaterialsDiffuseTransmission"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];\nconst norm = (v) => {\n  const len = Math.hypot(v[0], v[1], v[2]) || 1;\n  return v.map((x) => x / len);\n};\nconst clamp01 = (x) => Math.min(1, Math.max(0, x));\n\n// L: ponto -> luz; V: ponto -> câmera; N: normal\nfunction translucency(L, V, N, m) {\n  const H = norm(L.map((l, i) => l + N[i] * m.distortion));\n  const back = clamp01(-dot(V, H));\n  const direct = Math.pow(back, m.power) * m.scale;\n  return m.attenuation * (direct + m.ambient) * m.thinness;\n}\n\nconst m = { distortion: 0.2, power: 4, scale: 2, ambient: 0.1,\n  thinness: 0.8, attenuation: 0.5 };\nconst N = [0, 0, 1];\nconst V = [0, 0, 1];\nconst behind = translucency([0, 0, -1], V, N, m);\nconst front = translucency([0, 0, 1], V, N, m);\nconsole.assert(Math.abs(behind - 0.84) < 1e-9, 'contraluz');\nconsole.assert(Math.abs(front - 0.04) < 1e-9, 'só ambiente');\nconsole.log(behind.toFixed(2), front.toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione translucidez a este material de folha. Entradas: albedo, normal, vetor de luz, vetor de câmera e textura de espessura (1 = fino). Saída: cor somada ao difuso. A folha deve acender contra a luz e não mudar muito com luz frontal.",
    "aiAdvancedPrompt": "Implemente no meu shader o termo de Barré-Brisebois e Bouchard. Entradas: N, V, L no mesmo espaço e normalizados, atenuação, cor da luz, albedo e textura de finura (1 = fino, 0 = maciço). Parâmetros expostos: distortion, power, scale, ambient. Calcule H = normalize(L + N*distortion), I = pow(saturate(dot(V, -H)), power)*scale, saída = albedo*cor*atenuação*(I + ambient)*finura. Aplique por luz. Critério: com luz atrás e alinhada à câmera, finura 0 dá preto e finura 1 dá o pico; mostre uma vista de depuração só do termo.",
    "aiKeywords": [
      "translucent material",
      "back-scattering thickness",
      "thickness map",
      "backlighting",
      "diffuse transmission",
      "foliage translucency",
      "view-dependent term"
    ],
    "aiCaveats": [
      "L, V e N precisam estar no mesmo espaço, e V aponta do ponto para a câmera.",
      "Confira a convenção do mapa: a fórmula pede 1 em áreas finas, e muitos mapas guardam espessura com o sentido oposto.",
      "A textura de espessura é dado linear e não deve ser decodificada como sRGB.",
      "O termo não refrata o fundo. Ligar alpha blending não produz translucidez."
    ],
    "tags": [
      "shaders",
      "materiais",
      "luz",
      "iluminação",
      "pbr",
      "vegetação"
    ],
    "references": [
      {
        "title": "Fast Subsurface Scattering in Unity (Part 1)",
        "url": "https://www.alanzucconi.com/2017/08/30/fast-subsurface-scattering-1/",
        "kind": "article",
        "sourceName": "Alan Zucconi",
        "verified": true
      },
      {
        "title": "KHR_materials_diffuse_transmission",
        "url": "https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_materials_diffuse_transmission/README.md",
        "kind": "docs",
        "sourceName": "Khronos Group",
        "verified": true
      },
      {
        "title": "GPU Gems, Chapter 16: Real-Time Approximations to Subsurface Scattering",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-16-real-time-approximations-subsurface-scattering",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      }
    ]
  },
  {
    "slug": "texture-bombing",
    "name": "Texture Bombing",
    "ptName": "Bombardeio de Texturas",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Divide o UV em células e desenha em cada uma um carimbo com posição e rotação pseudoaleatórias, para cobrir grandes áreas sem a grade visível da repetição.",
    "technicalExplanation": "O shader calcula a cor a partir do UV, sem geometria extra. Com p = uv * escala, floor(p) dá a célula e um hash da célula dá posição, rotação, variante e prioridade do carimbo. Como o hash é determinístico, todos os pixels concordam sobre cada carimbo. O invariante é o alcance: um carimbo do tamanho da célula, com canto deslocado em [0, 1], só invade as células à direita e acima. Cada pixel testa então 4 células (a sua, a da esquerda, a de baixo e a diagonal). Com posição em qualquer direção seriam 9. O custo cresce com células visitadas × carimbos por célula. Para girar, o desenho opaco precisa caber no círculo de diâmetro 1 célula.",
    "howItWorks": "1. p = uv * escala. Com uv = (0,6; 0,3) e escala 4, p = (2,4; 1,2), célula (2, 1).\n2. Visite (2,1), (1,1), (2,0) e (1,0).\n3. Para cada uma, sorteie pelo hash o canto do carimbo em [0, 1]. Se (1,1) sorteia (0,8; 0,1), o carimbo começa em (1,8; 1,1) e a coordenada local do pixel é (0,6; 0,1), dentro dele.\n4. Gire a coordenada local em torno de (0,5; 0,5) e amostre o carimbo.\n5. Entre as amostras com alfa maior que zero, fica a de maior prioridade.\n6. Sem nenhuma, fica o fundo.",
    "problemsSolved": [
      "Como cobrir um terreno ou parede grande sem o olho perceber a textura se repetindo?",
      "Como espalhar folhas, pedras ou manchas numa superfície sem criar um decal para cada uma?"
    ],
    "whenToUse": [
      "Elementos isolados sobre um fundo, como flores, pedrinhas, gotas ou respingos.",
      "Áreas grandes em que uma textura única gastaria memória demais.",
      "Variação procedural que precisa ser estável entre quadros."
    ],
    "whenNotToUse": [
      "Padrões com alinhamento rígido, como tijolos e azulejos, que quebram com rotação livre.",
      "Materiais contínuos sem elementos separáveis, em que texturização estocástica com mistura funciona melhor.",
      "Shaders com orçamento apertado de leituras de textura."
    ],
    "advantages": [
      "Gasta pouca memória: um atlas pequeno de carimbos cobre qualquer área.",
      "Densidade, variante e rotação mudam por parâmetro, sem refazer a textura.",
      "Não exige geometria nem objetos de cena."
    ],
    "limitations": [
      "Cada pixel visita 4 ou 9 células, com leituras dependentes de textura em cada uma.",
      "Coordenadas que saltam entre células erram o mip e criam costuras; é preciso passar derivadas explícitas.",
      "Carimbos maiores que a célula aparecem cortados se a vizinhança não crescer.",
      "Com um carimbo por célula, a grade ainda pode ser notada."
    ],
    "applications": [
      "Folhas, pedras e flores sobre o material de um terreno.",
      "Poros, sardas e escamas em materiais de criaturas.",
      "Gotas de chuva, ferrugem e respingos em superfícies.",
      "Padrões animados como estrelas ou ondulações em um plano."
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WebGL 2",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Texture bombing em CPU: um carimbo por célula, visitando 4 células.\nconst hash = (i, j, k) => {\n  const s = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;\n  return s - Math.floor(s);\n};\nfunction bomb(u, v, back = 1, ahead = 0) {\n  const ci = Math.floor(u), cj = Math.floor(v);\n  let best = { priority: -1, cell: null, st: null };\n  for (let j = cj - back; j <= cj + ahead; j++) {\n    for (let i = ci - back; i <= ci + ahead; i++) {\n      const dx = u - (i + hash(i, j, 0) + 0.5);\n      const dy = v - (j + hash(i, j, 1) + 0.5);\n      if (Math.hypot(dx, dy) > 0.5) continue; // fora do carimbo\n      const a = hash(i, j, 2) * 2 * Math.PI;\n      const c = Math.cos(a), s = Math.sin(a);\n      const st = [c * dx + s * dy + 0.5, -s * dx + c * dy + 0.5];\n      const priority = hash(i, j, 3);\n      if (priority > best.priority) best = { priority, cell: [i, j], st };\n    }\n  }\n  return best;\n}\n// 4 células devem dar o mesmo carimbo que uma busca ampla de 16; se faltar vizinha, há corte.\nlet hits = 0;\nfor (let n = 0; n < 5000; n++) {\n  const u = hash(n, 0, 5) * 20, v = hash(n, 1, 5) * 20;\n  const four = bomb(u, v), wide = bomb(u, v, 2, 1);\n  console.assert(String(four.cell) === String(wide.cell), 'carimbo cortado', u, v);\n  if (four.cell) hits++;\n}\nconsole.assert(hits > 0, 'nenhum carimbo encontrado');\nconsole.log('cobertura', hits / 5000); // fração dos pontos com carimbo",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Escreva um fragment shader GLSL de texture bombing. Entradas: uv, escala, atlas de carimbos com alfa e cor de fundo. Sorteie posição e rotação por célula com hash e visite 4 células. Saída: cor. Verifique que nenhum carimbo aparece cortado.",
    "aiAdvancedPrompt": "Implemente texture bombing em GLSL ES 3.0. Entradas: uv, escala, atlas de N variantes com borda transparente, densidade em [0,1], semente. Por célula, derive por hash inteiro o canto em [0,1], o ângulo, a variante e a prioridade. Visite a célula atual, a esquerda, a de baixo e a diagonal. Mantenha o desenho dentro do círculo de diâmetro 1. Use textureGrad com dFdx e dFdy do uv escalado, giradas pelo mesmo ângulo e ajustadas à escala do atlas. Critérios: sem carimbos cortados, sem costuras entre células e padrão estável com câmera em movimento.",
    "aiKeywords": [
      "texture bombing",
      "anti-tiling",
      "splat scattering",
      "cell bombing",
      "grade de células",
      "hash por célula",
      "textureGrad"
    ],
    "aiCaveats": [
      "Girar o UV sem girar as derivadas e, em normal maps, o vetor XY amostrado produz filtragem e iluminação erradas.",
      "Hash com sin() em float perde precisão em coordenadas grandes e varia entre GPUs; prefira hash inteiro.",
      "Atlas sem borda entre variantes vaza cor de um carimbo para o vizinho nos mips menores."
    ],
    "tags": [
      "texturas",
      "materiais",
      "shaders",
      "procedural",
      "amostragem"
    ],
    "references": [
      {
        "title": "GPU Gems, Chapter 20: Texture Bombing",
        "url": "https://developer.nvidia.com/gpugems/gpugems/part-iii-materials/chapter-20-texture-bombing",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "Texture Repetition",
        "url": "https://iquilezles.org/articles/texturerepetition/",
        "kind": "article",
        "sourceName": "Inigo Quilez",
        "verified": true
      }
    ]
  },
  {
    "slug": "stochastic-texturing",
    "name": "Stochastic Texturing",
    "ptName": "Texturização estocástica",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Sorteia recortes de uma textura numa grade de triângulos e mistura três deles por pixel, escondendo a repetição sem perder o contraste.",
    "technicalExplanation": "O plano UV é coberto por uma grade de triângulos. Cada vértice define um ladrilho hexagonal com deslocamento aleatório na textura, e cada pixel mistura 3 amostras com pesos baricêntricos w1+w2+w3 = 1. A média linear de recortes independentes reduz a variância por um fator w1²+w2²+w3² (1/3 no centro do triângulo), o que lava o contraste. Heitz e Neyret convertem o histograma em gaussiana, misturam com G = Σwi(Gi - 0.5) / √(Σwi²) + 0.5 e voltam pela transformação inversa, guardada numa tabela. A variante de Mikkelsen dispensa o pré-cálculo: amostra a textura original e afia os pesos para recuperar contraste. O custo é de 3 leituras por mapa, contra 1 da repetição comum, mais as consultas à tabela na versão com histograma.",
    "howItWorks": "1) Inclinar as UV para achar o triângulo e os pesos baricêntricos do pixel. 2) Gerar um deslocamento por hash de cada um dos 3 vértices. 3) Ler a textura 3 vezes com as derivadas das UV originais (textureGrad), para o mipmap não saltar nas bordas. 4) Na versão com histograma, misturar com o operador que preserva variância; no hex tiling, com pesos afiados e renormalizados. 5) Na versão com histograma, aplicar a tabela inversa. Exemplo do operador num canal com média 0,5: amostras 0,8, 0,7 e 0,5 com pesos 0,5, 0,3 e 0,2. A média comum dá 0,71. O desvio ponderado é 0,21 e √(Σw²) ≈ 0,616, então o resultado é 0,5 + 0,21/0,616 ≈ 0,84.",
    "problemsSolved": [
      "Como cobrir um terreno enorme com uma textura pequena sem que o padrão se repita à vista?",
      "Por que misturar cópias deslocadas da mesma textura deixa o chão borrado e sem contraste?"
    ],
    "whenToUse": [
      "Superfícies estocásticas e grandes vistas de longe, como grama, areia, rocha, ferrugem e musgo",
      "Quando há orçamento de 3 leituras por mapa e a memória para uma textura maior é curta",
      "Quando mapas de normal precisam variar sem repetição, usando mistura de derivadas"
    ],
    "whenNotToUse": [
      "Padrões com estrutura precisa, como tijolos, azulejos ou tábuas, que saem cortados e sobrepostos",
      "GPUs limitadas por banda, onde triplicar as leituras de vários mapas não cabe no frame",
      "Superfícies pequenas em que a repetição nunca aparece na tela"
    ],
    "advantages": [
      "Área sem repetição visível a partir de uma única textura pequena",
      "Dispensa gerar e armazenar uma textura sintetizada de grande resolução",
      "A variante hex tiling funciona com a textura original e permite girar cada ladrilho"
    ],
    "limitations": [
      "Misturar canais separadamente pode criar cores que não existem na textura. A versão com histograma reduz isso trabalhando num espaço de cor descorrelacionado",
      "A versão com histograma exige pré-cálculo por textura, com textura gaussianizada e tabela inversa",
      "Feições grandes e contrastadas aparecem como fantasmas semitransparentes nas transições",
      "Girar ladrilhos de um mapa de normal exige girar também o vetor ou a derivada amostrada"
    ],
    "applications": [
      "Terrenos em jogos e simuladores",
      "Paredes, concreto e asfalto em visualização arquitetônica",
      "Detalhe de mapas de normal em superfícies extensas",
      "Camadas de musgo, ferrugem e sujeira em materiais"
    ],
    "aiBasicPrompt": "Escreva um shader GLSL que aplique hex tiling a uma textura de albedo repetível. Entradas: sampler e UV. Saída: cor. Use 3 amostras com textureGrad. Critério: em um plano com 50 repetições, o padrão periódico não deve ser visível.",
    "aiAdvancedPrompt": "Implemente texturização estocástica em GLSL ES 3.00 com duas opções: (a) hex tiling sem pré-cálculo, com pesos elevados a um expoente gama ajustável; (b) histogram-preserving blending de Heitz e Neyret, com script que gera a textura gaussianizada e a tabela inversa. Entradas: UV, sampler, escala da grade. Saídas: cor e pesos para depuração. Use textureGrad com as derivadas das UV originais e não aplique sRGB à tabela nem à textura gaussianizada por engano. Critério: média e desvio padrão do resultado dentro de 5% dos da textura original e nenhuma costura em qualquer distância.",
    "aiCaveats": [
      "Usar texture() com UV deslocadas gera derivadas descontínuas e linhas de mipmap nas bordas dos triângulos",
      "Albedo, normal e rugosidade precisam dos mesmos deslocamentos e pesos, senão os mapas se desalinham",
      "Mapas de normal não podem ser misturados como cor: converta para derivadas ou renormalize",
      "Hash com sin() em coordenadas grandes perde precisão e varia entre GPUs; prefira hash inteiro"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WebGL 2",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "hextile-demo",
        "ecosystem": "HLSL / Direct3D",
        "url": "https://github.com/mmikk/hextile-demo"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Mistura de 3 amostras de um canal com distribuição aproximadamente gaussiana\nfunction linear(x, w) {\n  return x.reduce((s, v, i) => s + v * w[i], 0);\n}\n\nfunction preservaVariancia(x, w, media) {\n  const desvio = x.reduce((s, v, i) => s + (v - media) * w[i], 0);\n  const norma = Math.hypot(...w);\n  return desvio / norma + media;\n}\n\nconst amostras = [0.8, 0.7, 0.5];\nconst pesos = [0.5, 0.3, 0.2]; // baricêntricos, somam 1\nconst media = 0.5;\n\nconst comum = linear(amostras, pesos);\nconst corrigido = preservaVariancia(amostras, pesos, media);\n\nconsole.assert(Math.abs(comum - 0.71) < 1e-9);\nconsole.assert(Math.abs(corrigido - 0.8407) < 1e-4);\nconsole.assert(preservaVariancia(amostras, [1, 0, 0], media) === 0.8);\nconsole.log(comum.toFixed(4), corrigido.toFixed(4));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "histogram-preserving blending",
      "hex tiling",
      "stochastic texturing",
      "texture repetition",
      "by-example noise",
      "variance-preserving blending",
      "textureGrad"
    ],
    "tags": [
      "texturas",
      "shaders",
      "materiais",
      "terrenos",
      "procedural",
      "renderização"
    ],
    "references": [
      {
        "title": "On Histogram-Preserving Blending for Randomized Texture Tiling",
        "url": "https://www.jcgt.org/published/0008/04/02/paper.pdf",
        "kind": "paper",
        "sourceName": "JCGT (Burley, 2019)",
        "verified": true
      },
      {
        "title": "Practical Real-Time Hex-Tiling",
        "url": "https://jcgt.org/published/0011/03/05/paper-lowres.pdf",
        "kind": "paper",
        "sourceName": "JCGT (Mikkelsen, 2022)",
        "verified": true
      },
      {
        "title": "Procedural Stochastic Texturing in Unity",
        "url": "https://unity.com/blog/engine-platform/procedural-stochastic-texturing-in-unity",
        "kind": "article",
        "sourceName": "Unity Blog",
        "verified": true
      }
    ]
  },
  {
    "slug": "decals",
    "name": "Decals",
    "ptName": "Decalques",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Camada local de textura aplicada sobre uma superfície 3D, como um furo, mancha ou logotipo, sem alterar a textura ou a malha originais.",
    "technicalExplanation": "Um decal separa o detalhe local do material de base. Na forma projetada, uma caixa orientada (decal box) define onde ele existe. Cada ponto da superfície P é levado ao espaço da caixa: q = inverse(M_decal) × P. Se |q.x|, |q.y| e |q.z| forem no máximo 0.5 em um cubo unitário, o ponto está dentro e uv = q.xy + 0.5. O alfa da textura mistura cor, normal ou roughness com o que já existe. O ângulo entre a normal e o eixo de projeção reduz o esticamento em faces laterais. O custo cresce com os pixels cobertos e com as camadas sobrepostas. A alternativa é gerar geometria recortada da malha e desenhá-la um pouco acima dela.",
    "howItWorks": "1) Posicione a caixa no ponto de impacto, com um eixo alinhado à normal. 2) Para cada ponto coberto, obtenha a posição no mundo (no espaço de tela, reconstruída pela profundidade). 3) Converta para o espaço da caixa e descarte o que ficar fora. 4) Descarte ou atenue superfícies muito inclinadas. 5) Leia a textura e misture pelo alfa. Exemplo: caixa de 2 × 2 m centrada em (2, 0, 3) no chão, com u em +X e v em −Z. O ponto (2.5, 0, 2.5) fica a um quarto do tamanho em cada eixo do plano, logo uv = (0.75, 0.75).",
    "problemsSolved": [
      "Como marcar tiros, pegadas ou manchas em paredes sem editar a textura delas?",
      "Como quebrar a repetição de um piso ladrilhado colando sujeira só em alguns pontos?",
      "Como colocar um logotipo em um modelo 3D sem refazer o UV?"
    ],
    "whenToUse": [
      "Marcas criadas em tempo de execução, como impactos, rastros e respingos",
      "Detalhes únicos sobre materiais repetidos, como placas, rachaduras e pichações",
      "Personalização de modelos com logotipos e adesivos"
    ],
    "whenNotToUse": [
      "O detalhe cobre quase toda a superfície: pinte na textura ou use camadas de material",
      "A marca precisa mudar a silhueta ou a colisão: altere a geometria",
      "Centenas de marcas se empilham na mesma área em GPU fraca: acumule em uma textura"
    ],
    "advantages": [
      "Preserva a textura e a malha originais",
      "Reutiliza a mesma imagem em muitos lugares com posição, rotação e escala próprias",
      "Pode ser criado, desvanecido e removido durante a execução"
    ],
    "limitations": [
      "A projeção estica a textura em faces quase paralelas ao eixo e atravessa paredes finas se a caixa for profunda demais",
      "Uma caixa no mundo não acompanha malhas deformadas por esqueleto e pode pintar objetos que passam por dentro dela",
      "Geometria coincidente com a superfície causa z-fighting sem offset de profundidade",
      "No espaço de tela, saltos de profundidade quebram as derivadas de UV e a escolha do mip, gerando linhas nas bordas"
    ],
    "applications": [
      "Furos de bala e marcas de explosão em jogos",
      "Pegadas e marcas de pneu",
      "Sujeira, vazamentos e sinalização em cenários",
      "Estampas em configuradores de produto"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Unity URP",
      "Three.js"
    ],
    "libraries": [
      {
        "name": "Three.js DecalGeometry",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/DecalGeometry.html"
      },
      {
        "name": "Unity URP Decal Renderer Feature",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Manual/urp/renderer-feature-decal-reference.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "// Decal de 2 x 2 m no chão, com 1 m de profundidade de projeção\nconst decal = {\n  center: [2, 0, 3],\n  right: [1, 0, 0], up: [0, 0, -1], forward: [0, 1, 0],\n  size: [2, 2, 1],\n};\nconst dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\n\nfunction projectDecal(p, normal, d) {\n  const rel = p.map((v, i) => v - d.center[i]);\n  const local = [d.right, d.up, d.forward].map((axis, i) => dot(rel, axis) / d.size[i]);\n  if (local.some((v) => Math.abs(v) > 0.5)) return null; // fora da caixa\n  if (dot(normal, d.forward) < 0.3) return null; // superfície quase de lado\n  return [local[0] + 0.5, local[1] + 0.5];\n}\n\nconst uv = projectDecal([2.5, 0, 2.5], [0, 1, 0], decal);\nconsole.assert(uv[0] === 0.75 && uv[1] === 0.75, \"uv incorreta\");\nconsole.assert(projectDecal([4, 0, 3], [0, 1, 0], decal) === null, \"fora\");\nconsole.assert(projectDecal([2, 0, 3], [1, 0, 0], decal) === null, \"parede\");\nconsole.log(\"uv do decal:\", uv);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione decals à cena: ao clicar em uma malha, aplique uma textura com alfa no ponto atingido, alinhada à normal, com tamanho configurável. Critério: a marca aparece sem z-fighting e não surge no lado oposto do objeto.",
    "aiAdvancedPrompt": "Implemente projected decals com decal box. Entradas: textura RGBA, posição, rotação, tamanho (largura, altura, profundidade) em unidades do mundo e ângulo máximo. No shader, reconstrua a posição pela profundidade, leve-a ao espaço local pela matriz inversa do decal, descarte fora do cubo unitário e use uv = q.xy + 0.5. Atenue pelo ângulo entre a normal e o eixo. Trate mips em bordas de profundidade. Critério: um ponto a 1/4 do tamanho em x e y gera uv = (0.75, 0.75) e nada é pintado fora da caixa.",
    "aiKeywords": [
      "projected decals",
      "decal box",
      "decal projector",
      "screen space decals",
      "angle fade",
      "DecalGeometry"
    ],
    "aiCaveats": [
      "Confira o espaço de coordenadas: posição, normal e matriz inversa do decal precisam estar no mesmo espaço",
      "A faixa de profundidade do clip space difere entre WebGL e WebGPU e altera a reconstrução da posição",
      "Ao remover um decal em malha, chame dispose na geometria e no material que não forem compartilhados"
    ],
    "tags": [
      "texturas",
      "materiais",
      "renderização",
      "shaders",
      "geometria"
    ],
    "references": [
      {
        "title": "DecalGeometry",
        "url": "https://threejs.org/docs/pages/DecalGeometry.html",
        "kind": "docs",
        "sourceName": "three.js",
        "verified": true
      },
      {
        "title": "Decal Renderer Feature reference",
        "url": "https://docs.unity3d.com/Manual/urp/renderer-feature-decal-reference.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      },
      {
        "title": "Fixing screen-space deferred decals",
        "url": "https://bartwronski.com/2015/03/12/fixing-screen-space-deferred-decals/",
        "kind": "article",
        "sourceName": "Bart Wronski",
        "verified": true
      }
    ]
  },
  {
    "slug": "deferred-decals",
    "name": "Deferred Decals",
    "ptName": "Decalques Diferidos",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Projeta decalques nos buffers de material de um renderizador diferido, usando a profundidade da cena, para que a luz os trate como parte da superfície.",
    "technicalExplanation": "O decalque é um volume, em geral uma caixa. Para cada pixel coberto, o shader lê a profundidade, reconstrói a posição da superfície e a leva ao espaço local da caixa com a inversa da matriz do decalque. Se algum eixo sai do intervalo [-0,5, 0,5], o pixel é descartado. Os dois eixos perpendiculares à projeção viram UV. O resultado altera albedo, normal ou rugosidade antes da iluminação, então o custo de luz não se repete. Há dois arranjos comuns: misturar direto no G-buffer depois da geometria, ou gravar num DBuffer separado antes do passe base, que o material depois amostra. O segundo exige pré-passe de profundidade e combina melhor com luz pré-calculada. O custo cresce com os pixels cobertos pelas caixas e com a sobreposição entre elas.",
    "howItWorks": "1. Desenhe a geometria opaca (ou, no DBuffer, um pré-passe de profundidade).\n2. Desenhe a caixa de cada decalque.\n3. Em cada pixel, reconstrua a posição a partir da profundidade.\n4. Transforme para o espaço local e descarte o que sair da caixa. Exemplo: caixa em (10, 0, 5) com tamanho (2, 1, 4) e ponto (10,5, 0,2, 4) dá local (0,25, 0,2, -0,25) e UV (0,75, 0,25).\n5. Descarte superfícies cuja normal se afasta demais do eixo de projeção.\n6. Misture as texturas nos canais escolhidos com o alfa do decalque.",
    "problemsSolved": [
      "Como colar buracos de bala, sujeira ou pintura em qualquer superfície sem editar a malha?",
      "Como fazer uma marca reagir às luzes da cena como o chão onde ela está?"
    ],
    "whenToUse": [
      "Renderizador diferido, ou com pré-passe de profundidade, e muitos detalhes locais",
      "Marcas criadas em tempo de execução, como impactos e pegadas",
      "Quebrar a repetição de texturas em cenários grandes"
    ],
    "whenNotToUse": [
      "Renderizador forward sem pré-passe de profundidade em GPU móvel por blocos",
      "Superfícies transparentes, que não estão na profundidade opaca",
      "Detalhe fixo que precisa acompanhar uma malha deformada, onde mesh decals servem melhor"
    ],
    "advantages": [
      "Acompanha a geometria visível sem gerar triângulos novos",
      "A iluminação é calculada uma vez, já com o material alterado",
      "Pode mudar só alguns canais, como rugosidade para uma poça"
    ],
    "limitations": [
      "Projeção estica em faces quase paralelas ao eixo da caixa; o corte por ângulo reduz o problema, mas deixa bordas duras",
      "Nas bordas de profundidade, as derivadas de UV saltam e o mip escolhido pode criar linhas finas",
      "O decalque atinge qualquer objeto dentro da caixa, como um personagem que passa, se não houver máscara",
      "No DBuffer, o pré-passe de profundidade pesa em GPUs móveis por blocos"
    ],
    "applications": [
      "Buracos de bala, queimaduras e sangue em jogos",
      "Faixas e sinalização em ruas",
      "Sujeira, rachaduras e vazamentos em cenários",
      "Poças e manchas de umidade"
    ],
    "technologies": [
      "G-buffer",
      "DBuffer",
      "Unreal Engine",
      "Unity URP"
    ],
    "libraries": [
      {
        "name": "URP Decal Renderer Feature",
        "ecosystem": "Unity",
        "url": "https://docs.unity.com/en-us/engine/6000.3/manual/visual-effects/decals/renderer-feature-decal/reference"
      }
    ],
    "languages": [
      "HLSL",
      "GLSL"
    ],
    "codeExample": "// Caixa do decalque: alinhada aos eixos, projeta ao longo de -Y\nconst decal = { center: [10, 0, 5], size: [2, 1, 4], minCos: 0.5 };\n\nfunction projectDecal(worldPos, normal, d) {\n  // posição do pixel no espaço local da caixa (-0.5 a 0.5)\n  const local = worldPos.map((p, i) => (p - d.center[i]) / d.size[i]);\n  if (local.some((v) => Math.abs(v) > 0.5)) return null;\n  // rejeita superfícies cuja normal se afasta demais do eixo de projeção\n  if (normal[1] < d.minCos) return null;\n  return [local[0] + 0.5, local[2] + 0.5];\n}\n\nconst blend = (base, color, alpha) =>\n  base.map((b, i) => b * (1 - alpha) + color[i] * alpha);\n\nconst uv = projectDecal([10.5, 0.2, 4], [0, 1, 0], decal);\nconsole.assert(uv[0] === 0.75 && uv[1] === 0.25, \"uv errada\");\nconsole.assert(projectDecal([10.5, 0.2, 4], [1, 0, 0], decal) === null, \"parede\");\nconsole.assert(projectDecal([12, 0, 5], [0, 1, 0], decal) === null, \"fora\");\n\nconst albedo = blend([0.8, 0.8, 0.8], [0.2, 0, 0], 0.5);\nconsole.log(uv, albedo);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente um deferred decal em caixa: entradas são profundidade, inversa da view-projection, inversa da matriz do decalque e textura RGBA. Reconstrua a posição, descarte fora de [-0.5, 0.5] e misture no albedo. Critério: o decalque fica preso à superfície ao mover a câmera.",
    "aiAdvancedPrompt": "Implemente um passe de deferred decals no renderizador atual. Entradas: profundidade da cena, normal da superfície, matrizes da câmera e, por decalque, matriz mundo, texturas de albedo, normal e rugosidade, alfa e ângulo máximo. Saída: canais do G-buffer ou de um DBuffer, com máscara de escrita por canal. Não leia e escreva o mesmo alvo no mesmo passe. Trate a câmera dentro da caixa, rejeite por ângulo com a normal geométrica e calcule os gradientes de UV para evitar linhas de mip. Critério: sem pixels fora da caixa, sem linhas nas silhuetas e tempo de GPU medido com 100 decalques.",
    "aiKeywords": [
      "G-buffer decals",
      "DBuffer",
      "projected decals",
      "screen space decals",
      "depth reconstruction",
      "decal box",
      "angle rejection"
    ],
    "aiCaveats": [
      "Confira a convenção de profundidade (reversed-Z, faixa 0 a 1 ou -1 a 1) antes de reconstruir a posição",
      "Com a câmera dentro da caixa, desenhar só faces frontais faz o decalque sumir",
      "A normal codificada no G-buffer não se mistura com blend linear sem o formato permitir",
      "Na Unity URP, a técnica DBuffer não é suportada em OpenGL e OpenGL ES"
    ],
    "tags": [
      "renderização",
      "texturas",
      "materiais",
      "gpu",
      "pipeline"
    ],
    "references": [
      {
        "title": "Decal Materials in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/unreal-engine/decal-materials-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Screen Space Decals in Warhammer 40,000: Space Marine",
        "url": "https://history.siggraph.org/?p=140176",
        "kind": "article",
        "sourceName": "ACM SIGGRAPH History Archives, Pope Kim",
        "verified": true
      },
      {
        "title": "Decal Renderer Feature reference (URP)",
        "url": "https://docs.unity.com/en-us/engine/6000.3/manual/visual-effects/decals/renderer-feature-decal/reference",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "mesh-decals",
    "name": "Mesh Decals",
    "ptName": "Decalques em malha",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Faixas e placas de polígonos com UVs próprias, postas um pouco à frente de uma malha para somar parafusos, rachaduras, frisos e sujeira sem cortar a geometria base.",
    "technicalExplanation": "É geometria flutuante: uma malha separada acompanha a superfície a uma pequena distância h e usa alfa para se misturar a ela. Como tem UVs próprias, pode reaproveitar um atlas, contornar quinas e seguir curvas sem projeção. O risco é o z-fighting. Num depth buffer inteiro de n bits com perspectiva, o menor desnível que se distingue à distância z é cerca de z² / (near · 2ⁿ). Com near = 0,1 m e 24 bits, isso dá 0,06 mm a 10 m e 6 mm a 100 m. O polygon offset soma ao depth factor × inclinação + r × units, sem mover o vértice; r é o menor desnível resolúvel do buffer. Em motores deferred, o mesh decal costuma testar o depth sem escrever nele e alterar só o G-buffer.",
    "howItWorks": "1. Modele a faixa ou placa sobre a região do detalhe, seguindo a superfície. 2. Mapeie as UVs num atlas ou trim com alfa. 3. Desloque os vértices ao longo da normal: P' = P + n · h, por exemplo h = 0,002 m. 4. Renderize depois dos opacos, com teste de depth ligado e escrita desligada. 5. Misture só os canais necessários, como cor, normal ou roughness. 6. Se piscar, aumente h ou use polygon offset negativo (no depth convencional). A 10 m, com near 0,1 m e 24 bits, 2 mm valem cerca de 34 degraus de depth. A 100 m valem 0,34 degrau e a placa começa a cintilar.",
    "problemsSolved": [
      "Como colocar parafusos, frestas e placas num modelo sem subdividir a malha inteira?",
      "Como repetir o mesmo detalhe nítido em vários objetos sem uma textura única para cada um?"
    ],
    "whenToUse": [
      "Detalhes pequenos e localizados em hard surface, cenários e veículos.",
      "Detalhes que precisam contornar quinas ou seguir uma curva.",
      "Quando muitos objetos podem compartilhar um atlas de detalhes."
    ],
    "whenNotToUse": [
      "Detalhe que muda a silhueta ou precisa de sombra própria: modele na malha base.",
      "Marcas criadas em tempo de execução em posições imprevisíveis, como tiros: decals projetados servem melhor.",
      "Sujeira que cobre quase toda a superfície: misture materiais ou vertex color."
    ],
    "advantages": [
      "Densidade de texel alta sem textura exclusiva por objeto.",
      "Posição e UVs controladas pelo artista, sem o estiramento de projeção.",
      "A malha base continua simples e fácil de editar."
    ],
    "limitations": [
      "Z-fighting à distância: a precisão do depth cai com z², e LODs da base podem atravessar o decal.",
      "A folga fica visível em ângulo rasante se h for grande.",
      "Alfa sobreposto gera overdraw e depende da ordem de desenho.",
      "Se a base deformar, o decal precisa dos mesmos pesos de skinning, ou desliza e atravessa."
    ],
    "applications": [
      "Parafusos, frestas e grades em naves, veículos e máquinas.",
      "Etiquetas, faixas de aviso e logotipos.",
      "Rachaduras e desgaste em paredes.",
      "Marcações de pista que seguem curvas."
    ],
    "technologies": [
      "Unreal Engine",
      "WebGL",
      "OpenGL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "const near = 0.1, far = 1000, maxZ = 2 ** 24 - 1; // depth buffer de 24 bits\nconst depth = (z) => (far / (far - near)) * (1 - near / z);\n\n// afasta o vértice do decal da base, ao longo da normal (metros)\nfunction offsetVertex(p, n, h) {\n  return p.map((v, i) => v + n[i] * h);\n}\n\n// quantos degraus do depth buffer separam decal e base, visto de frente\nfunction depthSteps(z, h) {\n  return (depth(z) - depth(z - h)) * maxZ;\n}\n\nconst lifted = offsetVertex([1, 0, 2], [0, 1, 0], 0.002);\nconsole.assert(Math.abs(lifted[1] - 0.002) < 1e-12);\n\nconst perto = depthSteps(10, 0.002);\nconst longe = depthSteps(100, 0.002);\nconsole.assert(perto > 30, \"a 10 m os 2 mm se separam bem\");\nconsole.assert(longe < 1, \"a 100 m os 2 mm somem na precisão: z-fighting\");\nconsole.log(perto.toFixed(1), longe.toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um mesh decal: uma placa com UVs de atlas e alfa, deslocada 2 mm ao longo da normal da parede. Desenhe depois dos opacos, com depthWrite desligado. Aceite se não houver cintilação com a câmera entre 0,5 m e 20 m.",
    "aiAdvancedPrompt": "Implemente um sistema de mesh decals. Entradas: malha base, malhas de decal com UVs num atlas (cor, normal, roughness, alfa), folga h em metros, near e far da câmera. Faça: offset dos vértices pela normal, polygon offset configurável, teste de depth ligado e escrita desligada, ordem de desenho por camada e blend só nos canais presentes. Trate LODs da base e malhas com skinning. Saída: material e função que calcula o h mínimo como z² / (near · 2^bits) com margem. Aceite se não houver z-fighting até a distância máxima definida e se o alfa das bordas não mostrar halo.",
    "aiKeywords": [
      "mesh decals",
      "floating geometry",
      "polygon offset",
      "z-fighting",
      "depth bias",
      "decal atlas",
      "hard surface"
    ],
    "aiCaveats": [
      "h está em unidades da cena: se o modelo foi importado em cm, 0.002 não são 2 mm.",
      "O sinal do polygon offset e do bias se inverte com reversed-Z.",
      "Offset no espaço do objeto é multiplicado pela escala; escala não uniforme também exige a matriz normal.",
      "Normal map no decal precisa de tangentes coerentes com as UVs, inclusive em ilhas espelhadas."
    ],
    "tags": [
      "materiais",
      "geometria",
      "texturas",
      "renderização",
      "malhas"
    ],
    "references": [
      {
        "title": "Using Mesh Decals in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-mesh-decals-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "glPolygonOffset",
        "url": "https://registry.khronos.org/OpenGL-Refpages/es3/html/glPolygonOffset.xhtml",
        "kind": "docs",
        "sourceName": "Khronos",
        "verified": true
      }
    ]
  },
  {
    "slug": "edge-wear",
    "name": "Edge Wear",
    "ptName": "Desgaste de bordas",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Máscara que concentra desgaste em quinas convexas e zonas de atrito para revelar a camada de baixo, como metal sob tinta lascada ou madeira sob verniz.",
    "technicalExplanation": "O desgaste é uma máscara w entre 0 e 1 que mistura duas camadas: valor = lerp(superfície, base, w), aplicada a cor, rugosidade, metalicidade e altura juntas. A posição vem da curvatura com sinal, quase sempre assada em textura. Na convenção em que 0.5 é plano, convexo = clamp((c - 0.5) * 2) isola as quinas expostas. Ruído quebra a linha uniforme, um limiar com smoothstep define a borda das lascas e a oclusão ambiente reduz o efeito em reentrâncias. Zonas de atrito sem quina, como o meio de uma maçaneta, não aparecem na curvatura e precisam de pintura ou de máscara própria. A curvatura depende do bake: sua largura é medida em texels ou em unidades do objeto, e muda com resolução, escala e normais.",
    "howItWorks": "1. Asse curvatura e oclusão ambiente do modelo. 2. Isole o convexo: c = 0.7 dá (0.7 - 0.5) * 2 = 0.4. 3. Module por ruído: com força 0.5 e ruído 0.25, o fator é 0.75 e o valor cai para 0.3. 4. Aplique smoothstep(0.2, 0.6): 0.3 vira cerca de 0.16, e 0.4 viraria 0.5. 5. Multiplique pela oclusão e combine por max com as máscaras pintadas de atrito. 6. Use w para interpolar tinta e metal em cada canal PBR. Se a tinta tem espessura, baixe a altura onde w é alto.",
    "problemsSolved": [
      "Como fazer a tinta lascar só nas quinas do modelo?",
      "Como deixar um objeto 3D com cara de usado sem pintar cada aresta à mão?"
    ],
    "whenToUse": [
      "Props, veículos, armas e peças de metal ou madeira pintada que precisam mostrar uso.",
      "Muitos assets que devem compartilhar o mesmo material com desgaste ajustável.",
      "Modelos com UV sem sobreposição, onde dá para assar curvatura por objeto."
    ],
    "whenNotToUse": [
      "Objetos novos, limpos ou de material sem camada por baixo para revelar.",
      "Peças vistas de longe, em que a linha de desgaste fica menor que um pixel.",
      "Malhas que deformam muito e cujas zonas de contato mudam com a pose, sem máscara animada."
    ],
    "advantages": [
      "Segue a forma do modelo e reaplica após um novo bake.",
      "Custa pouco em execução quando assada: uma leitura de textura e interpolações.",
      "Um só parâmetro pode variar o desgaste de novo a muito usado."
    ],
    "limitations": [
      "Curvatura não sabe onde há contato: quinas convexas protegidas ou escondidas dentro da peça também desgastam.",
      "Bake ruidoso, costuras de UV ou resolução baixa geram linhas quebradas e assimétricas.",
      "UVs espelhadas ou empilhadas repetem o mesmo desgaste em várias peças.",
      "Curvatura por vértice depende da densidade da malha e borra o efeito em triângulos grandes."
    ],
    "applications": [
      "Metal pintado lascado em veículos e máquinas de jogos.",
      "Cantos gastos em móveis e pisos de madeira.",
      "Couro e tecido puídos em dobras salientes.",
      "Geradores de máscara em ferramentas de texturização."
    ],
    "aiBasicPrompt": "Crie um material PBR de metal pintado com edge wear. Entradas: mapa de curvatura (0.5 = plano), ruído e AO. Saída: máscara 0..1 que mistura tinta e metal em cor, rugosidade e metalicidade. Critério: áreas planas e côncavas ficam com máscara 0.",
    "aiAdvancedPrompt": "Implemente edge wear em um fragment shader PBR. Entradas: curvatura assada em espaço linear (0.5 = plano), AO, ruído triplanar em espaço de objeto, máscara opcional de atrito e uniforms wearAmount, breakup, threshold e softness. Calcule convex = clamp((c - 0.5) * 2), quebre com ruído, aplique smoothstep, multiplique pelo AO, combine com o atrito por max e escale o resultado por wearAmount. Misture albedo, rugosidade, metalicidade e altura com a mesma máscara. Critérios: wearAmount = 0 reproduz a tinta intacta; face plana sem atrito dá 0; o padrão não desliza quando o objeto se move; inclua um modo de depuração que mostre a máscara.",
    "aiCaveats": [
      "Carregar curvatura ou máscaras como sRGB desloca o 0.5 e muda o limiar; use dados lineares.",
      "Confirme a convenção do bake: algumas ferramentas invertem o sinal ou separam convexo e côncavo em mapas distintos.",
      "Ruído em espaço de mundo faz as lascas deslizarem em objetos móveis.",
      "Derivar curvatura com dFdx/dFdy da normal em tempo real dá resultado facetado e que varia com a distância."
    ],
    "technologies": [
      "GLSL",
      "Substance 3D Painter",
      "Substance 3D Designer",
      "Blender"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "JavaScript"
    ],
    "codeExample": "const clamp = (x) => Math.min(1, Math.max(0, x));\nconst smoothstep = (a, b, x) => {\n  const t = clamp((x - a) / (b - a));\n  return t * t * (3 - 2 * t);\n};\nconst mix = (a, b, t) => a + (b - a) * t;\n\n// curvature: 0.5 plano, > 0.5 convexo, < 0.5 concavo\nfunction wearMask(curvature, noise, ao = 1, breakup = 0.5) {\n  const convex = clamp((curvature - 0.5) * 2);\n  const broken = convex * (1 + breakup * (noise * 2 - 1));\n  return smoothstep(0.2, 0.6, broken) * ao;\n}\n\nconst m = wearMask(0.7, 0.5);\nconsole.assert(Math.abs(m - 0.5) < 1e-9, \"borda media\");\nconsole.assert(wearMask(0.5, 1) === 0, \"plano sem desgaste\");\nconsole.assert(wearMask(0.2, 1) === 0, \"concavo sem desgaste\");\nconsole.assert(Math.abs(wearMask(0.7, 0.25) - 0.15625) < 1e-9, \"ruido\");\n\nconst roughness = mix(0.6, 0.3, m); // tinta -> metal\nconst metallic = mix(0, 1, m);\nconsole.log({ m, roughness, metallic });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "wear and tear",
      "edge damage mask",
      "edge wear",
      "curvature mask",
      "chipped paint",
      "desgaste de bordas"
    ],
    "tags": [
      "materiais",
      "pbr",
      "texturas",
      "shaders",
      "procedural"
    ],
    "references": [
      {
        "title": "Metal Edge Wear (Substance 3D Painter)",
        "url": "https://experienceleague.adobe.com/en/docs/substance-3d-painter/using/effects/generators/metal-edge-wear",
        "kind": "docs",
        "sourceName": "Adobe",
        "verified": true
      },
      {
        "title": "Metal Edge Wear (Substance 3D Designer)",
        "url": "https://helpx.adobe.com/substance-3d-designer/substance-compositing-graphs/nodes-reference-for-substance-compositing-graphs/node-library/mesh-based-generators/mask-generators/metal-edge-wear.html",
        "kind": "docs",
        "sourceName": "Adobe",
        "verified": true
      },
      {
        "title": "Bevel Node",
        "url": "https://docs.blender.org/manual/en/4.2/render/shader_nodes/input/bevel.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      }
    ]
  },
  {
    "slug": "weathering",
    "name": "Weathering",
    "ptName": "Envelhecimento de materiais",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Envelhece materiais simulando ou pintando ferrugem, pátina, desbotamento e erosão conforme a exposição de cada ponto da superfície ao longo do tempo.",
    "technicalExplanation": "Weathering é a mudança de um material por agentes externos: água, oxigênio, sol, atrito e sujeira. Na prática, cada ponto recebe uma idade a entre 0 e 1 que depende do tempo e da exposição, e essa idade interpola o material novo e o envelhecido: p = mix(p_novo, p_velho, a). Vale para cor, roughness, metalness e altura. Um modelo simples é a = 1 - exp(-k·t·e), com taxa k, tempo t e exposição e. Ele é um controle artístico, sem calibração química. A exposição vem de mapas de curvatura, ambient occlusion, orientação da normal e ruído. Abordagens físicas simulam o transporte: γ-ton tracing lança partículas que carregam agentes de desgaste e alteram as propriedades das superfícies que atingem. Pátinas metálicas foram modeladas como camadas empilhadas, editadas por operadores como revestir, erodir e polir.",
    "howItWorks": "1) Faça bake de curvatura, ambient occlusion e posição. 2) Monte uma máscara por efeito: quinas convexas desgastam, cavidades acumulam sujeira, faces voltadas para cima desbotam, ferrugem escorre no sentido da gravidade. 3) Quebre a regularidade com ruído. 4) Converta tempo e exposição em idade: com k = 0,1 por ano e t = 10, um ponto exposto (e = 1) chega a a ≈ 0,63 e um abrigado (e = 0,2) a ≈ 0,18. 5) Misture os canais PBR por essa máscara. Aço com roughness 0,3 e ferrugem com 0,8 dá ≈ 0,62 no ponto exposto. 6) Para erosão com mudança de silhueta, desloque a geometria.",
    "problemsSolved": [
      "Como faço um objeto 3D novo parecer velho e usado?",
      "Como espalhar ferrugem só onde ela apareceria de verdade?",
      "Como animar uma superfície envelhecendo com o passar dos anos?"
    ],
    "whenToUse": [
      "Cenários e objetos que precisam contar tempo de uso e exposição ao clima",
      "Muitos assets que devem receber o mesmo envelhecimento por regras",
      "Passagem de tempo controlada por um único parâmetro de idade"
    ],
    "whenNotToUse": [
      "Produto novo em catálogo ou configurador, onde o material deve aparecer limpo",
      "Previsão de corrosão ou vida útil em engenharia: máscaras artísticas não têm valor preditivo",
      "Objetos vistos tão de longe que o desgaste ocupa menos de um pixel"
    ],
    "advantages": [
      "Acrescenta variação e história a materiais uniformes",
      "Máscaras derivadas da geometria se adaptam a malhas diferentes",
      "Um parâmetro de idade permite ajustar a intensidade sem repintar"
    ],
    "limitations": [
      "Curvatura e ambient occlusion só descrevem a forma: não sabem onde a água escorre ou onde o sol bate sem dados extras",
      "Máscaras em UV perdem definição em malhas com baixa densidade de texels e mostram emendas",
      "Ruído em espaço de objeto muda de escala quando o modelo é escalado, e ruído em espaço de mundo desliza quando ele se move",
      "Deslocar geometria para erosão exige vértices suficientes e recalcular normais"
    ],
    "applications": [
      "Props e cenários de jogos",
      "Cenários digitais de cinema",
      "Reconstrução visual de patrimônio e estátuas com pátina",
      "Visualização de fachadas envelhecidas em arquitetura"
    ],
    "aiBasicPrompt": "Escreva um shader que envelheça um metal com uma máscara de ferrugem. Entradas: curvatura, ambient occlusion, ruído e idade de 0 a 1. Saídas: base color, roughness e metalness. Critério: com idade 0 o resultado é idêntico ao metal original.",
    "aiAdvancedPrompt": "Implemente weathering procedural para materiais PBR. Entradas: bake de curvatura (convexo positivo), ambient occlusion (1 = aberto), normal e posição em espaço de mundo, ruído, anos t e taxa k por efeito. Calcule exposição separada para ferrugem, desbotamento e sujeira, converta em idade a = 1 - exp(-k·t·e) e componha em camadas sobre o material base. Saídas: base color em linear, roughness, metalness e uma visualização de cada máscara. Critérios: t = 0 não altera o material, a idade nunca diminui quando t cresce, ferrugem tem metalness 0 e a face voltada para cima desbota mais que a voltada para baixo.",
    "aiCaveats": [
      "Confirme a convenção do mapa de curvatura: cinza médio costuma ser plano, e inverter o sinal põe desgaste nas cavidades",
      "Máscaras são dados lineares: não as carregue como sRGB",
      "Ferrugem e pátina são compostos não metálicos: mudar só a cor e manter metalness 1 gera um metal tingido",
      "Defina qual eixo é o de cima antes de usar a normal para sol, chuva ou neve"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "Substance 3D Painter"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "ecosystem": "npm",
        "url": "https://threejs.org/"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "// Idade por ponto: a = 1 - exp(-k * anos * exposicao)\nconst clamp = (x) => Math.min(1, Math.max(0, x));\nconst mix = (a, b, t) => a + (b - a) * t;\n\nfunction weather(base, aged, { years, rate, exposure }) {\n  const a = clamp(1 - Math.exp(-rate * years * exposure));\n  return {\n    amount: a,\n    color: base.color.map((c, i) => mix(c, aged.color[i], a)),\n    roughness: mix(base.roughness, aged.roughness, a),\n    metalness: mix(base.metalness, aged.metalness, a),\n  };\n}\n\nconst steel = { color: [0.56, 0.57, 0.58], roughness: 0.3, metalness: 1 };\nconst rust = { color: [0.23, 0.07, 0.02], roughness: 0.8, metalness: 0 };\n\nconst open = weather(steel, rust, { years: 10, rate: 0.1, exposure: 1 });\nconst sheltered = weather(steel, rust, { years: 10, rate: 0.1, exposure: 0.2 });\n\nconsole.assert(Math.abs(open.amount - 0.632) < 0.001, \"idade exposta\");\nconsole.assert(Math.abs(sheltered.amount - 0.181) < 0.001, \"idade abrigada\");\nconsole.assert(Math.abs(open.roughness - 0.616) < 0.001, \"roughness\");\nconsole.log(open, sheltered);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "weathering",
      "aging",
      "rust",
      "patina",
      "erosion",
      "sun bleaching",
      "oxidation",
      "wear mask"
    ],
    "tags": [
      "materiais",
      "pbr",
      "texturas",
      "procedural",
      "simulação",
      "shaders"
    ],
    "references": [
      {
        "title": "Modeling and Rendering of Metallic Patinas",
        "url": "https://graphics.stanford.edu/papers/patina/",
        "kind": "paper",
        "sourceName": "Stanford Computer Graphics Laboratory",
        "verified": true
      },
      {
        "title": "Visual Simulation of Weathering By γ-ton Tracing",
        "url": "https://www.microsoft.com/en-us/research/?p=151897",
        "kind": "paper",
        "sourceName": "Microsoft Research",
        "verified": true
      },
      {
        "title": "Dripping Rust",
        "url": "https://experienceleague.adobe.com/en/docs/substance-3d-painter/using/effects/generators/dripping-rust",
        "kind": "docs",
        "sourceName": "Adobe Experience League",
        "verified": true
      }
    ]
  },
  {
    "slug": "grime-dirt-masks",
    "name": "Grime & Dirt Masks",
    "ptName": "Máscaras de sujeira",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Máscaras derivadas de oclusão ambiente e cavidade decidem onde a sujeira se acumula num material, concentrando-a em cantos, juntas e frestas.",
    "technicalExplanation": "A máscara é um valor de 0 a 1 por texel ou vértice que interpola entre o material limpo e o material sujo. A entrada vem da geometria: a oclusão ambiente (AO) indica quanto o ponto está cercado, e a cavidade marca reentrâncias finas. Como AO costuma valer 1 em área aberta, usa-se 1 - AO. Um modelo comum é m = saturate(smoothstep(a, b, max(1 - AO, cavidade) + (ruído - 0.5)·k)·intensidade). O ruído quebra o contorno liso do bake. A mesma m deve alterar albedo, roughness e, se preciso, metallic e normal, porque sujeira é outro material sobre a superfície. Tudo isso é heurística visual: não há transporte de partículas, água nem gravidade.",
    "howItWorks": "1. Faça o bake de AO e de cavidade ou curvatura a partir da malha. 2. Inverta a AO e combine com a cavidade, por máximo ou soma limitada. 3. Some um ruído ou textura de grunge. 4. Ajuste o contraste com smoothstep. 5. Interpole os canais. Exemplo: AO = 0.4, cavidade = 0.2, ruído = 0.7, k = 0.4. A base é 0.6 e, com ruído, 0.68. smoothstep(0.3, 0.8, 0.68) ≈ 0.855. Um albedo linear de 0.5 misturado com sujeira 0.1 vai a 0.158, e a roughness de 0.3 para 0.9 vai a 0.813.",
    "problemsSolved": [
      "Como fazer a sujeira aparecer nos cantos e frestas sem pintar cada asset à mão?",
      "Como tirar o aspecto de objeto recém-fabricado de um modelo PBR?",
      "Como reaproveitar a mesma regra de envelhecimento em muitos objetos?"
    ],
    "whenToUse": [
      "Props, peças mecânicas e arquitetura com juntas e reentrâncias claras",
      "Bibliotecas de assets que precisam do mesmo padrão de desgaste",
      "Materiais em camadas com um controle de sujeira ajustável em runtime"
    ],
    "whenNotToUse": [
      "Sujeira com forma específica, como uma mancha ou pegada: use decal ou pintura",
      "Superfícies planas e abertas, onde AO e cavidade não têm sinal",
      "Peças que se movem muito e expõem áreas que o bake considerou fechadas"
    ],
    "advantages": [
      "Segue a forma do modelo sem pintura manual",
      "Custa poucas operações e amostras de textura no shader",
      "Um parâmetro controla a intensidade do limpo ao muito sujo"
    ],
    "limitations": [
      "O bake de AO ignora gravidade e chuva: escorridos e poeira no topo pedem a normal ou a posição em espaço de mundo",
      "UVs sobrepostos ou espelhados compartilham o mesmo texel e recebem sujeira idêntica ou errada",
      "Máscara por vértice perde frestas menores que o espaçamento da malha",
      "AO de tela muda com a câmera e faz a sujeira aparecer e sumir"
    ],
    "applications": [
      "Props de jogos",
      "Ambientes industriais e urbanos",
      "Veículos e máquinas",
      "Configuradores com estados de uso"
    ],
    "technologies": [
      "Adobe Substance 3D Painter",
      "Adobe Substance 3D Designer",
      "Blender"
    ],
    "libraries": [
      {
        "name": "Substance 3D Painter Dirt generator",
        "ecosystem": "Adobe",
        "url": "https://experienceleague.adobe.com/en/docs/substance-3d-painter/using/effects/generators/dirt"
      },
      {
        "name": "Blender Dirty Vertex Colors",
        "ecosystem": "Blender",
        "url": "https://docs.blender.org/manual/en/4.1/sculpt_paint/vertex_paint/editing.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "const clamp = (x) => Math.min(1, Math.max(0, x));\nconst smoothstep = (a, b, x) => {\n  const t = clamp((x - a) / (b - a));\n  return t * t * (3 - 2 * t);\n};\nconst mix = (a, b, t) => a + (b - a) * t;\n\n// ao: 1 = aberto, 0 = ocluído. cavity: 1 = fresta funda.\nfunction grimeMask(ao, cavity, noise, amount = 1) {\n  const base = Math.max(1 - ao, cavity);\n  const broken = base + (noise - 0.5) * 0.4;\n  return clamp(smoothstep(0.3, 0.8, broken) * amount);\n}\n\nconst corner = grimeMask(0.4, 0.2, 0.7);\nconst open = grimeMask(1.0, 0.0, 1.0);\nconst albedo = mix(0.5, 0.1, corner);   // valores lineares\nconst roughness = mix(0.3, 0.9, corner);\n\nconsole.assert(Math.abs(corner - 0.855) < 0.001, \"canto\");\nconsole.assert(open === 0, \"área aberta fica limpa\");\nconsole.log(corner.toFixed(3), albedo.toFixed(3), roughness.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione uma máscara de sujeira ao meu material PBR. Entradas: mapa de AO, mapa de cavidade e textura de ruído. Saída: albedo e roughness interpolados. Critério: com intensidade 0 o material fica igual ao original.",
    "aiAdvancedPrompt": "Implemente no shader uma dirt mask. Entradas: AO (1 = aberto), cavity mask (1 = fresta), ruído em [0,1], albedo e roughness limpos, cor e roughness da sujeira. Calcule m = clamp(smoothstep(lo, hi, max(1 - AO, cavity) + (ruído - 0.5)*breakup)*amount, 0, 1). Exponha lo, hi, breakup e amount. Leia as máscaras como dados lineares, sem decodificar sRGB. Misture em espaço linear. Saídas: albedo, roughness e uma visão de debug de m. Critérios: amount = 0 não altera pixels; AO = 1 com cavity = 0 dá m = 0 quando breakup/2 < lo.",
    "aiKeywords": [
      "dirt mask",
      "cavity mask",
      "ambient occlusion",
      "grunge",
      "curvature map",
      "PBR weathering"
    ],
    "aiCaveats": [
      "Máscaras marcadas como sRGB são decodificadas e mudam o limiar; carregue como dados lineares",
      "Confirme a convenção do mapa: inverter AO ou cavidade por engano suja as áreas expostas",
      "Multiplicar AO no albedo e usar a AO também na iluminação escurece os cantos duas vezes",
      "Mudar só a cor deixa a sujeira com o brilho do material de baixo; ajuste roughness e metallic"
    ],
    "tags": [
      "materiais",
      "pbr",
      "texturas",
      "shaders",
      "procedural"
    ],
    "references": [
      {
        "title": "Dirt",
        "url": "https://experienceleague.adobe.com/en/docs/substance-3d-painter/using/effects/generators/dirt",
        "kind": "docs",
        "sourceName": "Adobe Substance 3D Painter",
        "verified": true
      },
      {
        "title": "Editing",
        "url": "https://docs.blender.org/manual/en/4.1/sculpt_paint/vertex_paint/editing.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      }
    ]
  },
  {
    "slug": "rain-puddles",
    "name": "Rain Puddles",
    "ptName": "Poças de chuva",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Acumula água nas partes baixas e planas de um material e troca ali a rugosidade, a normal e o F0 pelos de uma lâmina de água lisa que reflete o ambiente.",
    "technicalExplanation": "A poça é uma máscara calculada no shader. Um nível de água global é comparado com a altura de cada ponto: m = saturate((nivel - altura) / borda). Depois a máscara é multiplicada por um fator de declive, que vale 1 em superfícies viradas para cima e cai a 0 quando a normal geométrica se inclina. Onde m = 1, a interface visível é a água: rugosidade quase zero, normal plana e F0 ≈ 0,02 (IOR 1,33). A reflexão fica fraca quando se olha de cima e forte em ângulo rasante, por Fresnel. A altura decide a forma da poça e o nível decide quanto ela cresce. Escurecer e saturar o material ao redor é outra parte do efeito (wet surfaces) e pode usar um parâmetro separado, para o chão continuar molhado depois que a poça seca.",
    "howItWorks": "1) Leia a altura h (0 a 1) do height map ou de uma máscara pintada. 2) Calcule m = saturate((nivel - h) / borda). Com nível 0,45 e borda 0,10, h = 0,30 dá 1, h = 0,40 dá 0,5 e h = 0,50 dá 0. 3) Multiplique m pelo fator de declive, por exemplo saturate((up - 0,95) / 0,04), onde up é o componente vertical da normal geométrica em espaço de mundo. 4) Interpole com m: rugosidade para a da água (com 0,80 no asfalto, 0,05 na água e m = 0,5 resulta 0,425), normal para a vertical ou para a das ondulações, e F0 para 0,02. Normalize a normal. 5) Ilumine com o BRDF de sempre e forneça reflexos por cubemap, SSR ou reflexão planar.",
    "problemsSolved": [
      "Como fazer a água se juntar nos buracos e frestas do chão quando chove no jogo?",
      "Como fazer poças crescerem e secarem sem modelar malhas de água?",
      "Como fazer o asfalto refletir as luzes só em alguns pontos depois da chuva?"
    ],
    "whenToUse": [
      "Pisos, ruas e telhados planos em cenas com clima dinâmico",
      "Poças rasas, sem volume visível nem interação de fluido",
      "Quando o material já tem height map ou há canal livre para pintar máscara"
    ],
    "whenNotToUse": [
      "Água funda, com refração do fundo, ondas ou flutuação",
      "Água escorrendo em paredes e rampas, que pede gotas e filetes animados",
      "Câmera distante ou estilo sem reflexos, onde escurecer o material basta"
    ],
    "advantages": [
      "Um único parâmetro de nível anima o enchimento e a secagem",
      "Custa poucas instruções e reaproveita o BRDF do material",
      "Não precisa de geometria nem de transparência"
    ],
    "limitations": [
      "A máscara não conserva volume nem sabe para onde a água escoa",
      "Declive medido com a normal do normal map quebra a poça em manchas; use a normal geométrica em espaço de mundo",
      "SSR perde o que está fora da tela e exige um fallback como reflection probe",
      "Altura de textura tileada repete o mesmo desenho de poça; some uma variação em escala de mundo"
    ],
    "applications": [
      "Ruas noturnas com neon em jogos urbanos",
      "Clima dinâmico em mundo aberto",
      "Pistas molhadas em jogos de corrida",
      "Visualização arquitetônica de áreas externas sob chuva"
    ],
    "technologies": [
      "Shaders PBR",
      "Height maps",
      "Reflexos em espaço de tela"
    ],
    "libraries": [
      {
        "name": "Unity Shader Graph (amostra Weather)",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.shadergraph@14.0/manual/Shader-Graph-Sample-Production-Ready-Weather.html"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const sat = (x) => Math.min(1, Math.max(0, x));\nconst lerp = (a, b, t) => a + (b - a) * t;\nconst normalize = (v) => v.map((x) => x / Math.hypot(...v));\n\n// altura em [0,1]; up = componente vertical da normal geométrica (mundo)\nfunction puddle(height, level, up, base) {\n  const depth = sat((level - height) / 0.1);\n  const flat = sat((up - 0.95) / 0.04);\n  const m = depth * flat;\n  return {\n    m,\n    roughness: lerp(base.roughness, 0.05, m),\n    f0: lerp(base.f0, 0.02, m),\n    normal: normalize(base.normal.map((n, i) => lerp(n, [0, 1, 0][i], m))),\n  };\n}\n\nconst asphalt = { roughness: 0.8, f0: 0.04, normal: [0.6, 0.8, 0] };\nconst half = puddle(0.4, 0.45, 1.0, asphalt);\nconsole.assert(Math.abs(half.m - 0.5) < 1e-9, \"borda da poça\");\nconsole.assert(Math.abs(half.roughness - 0.425) < 1e-9, \"rugosidade\");\nconsole.assert(puddle(0.3, 0.45, 0.9, asphalt).m === 0, \"rampa não acumula\");\nconsole.assert(Math.abs(Math.hypot(...half.normal) - 1) < 1e-9, \"normal unitária\");\nconsole.assert(puddle(0.3, 0.45, 1.0, asphalt).normal[1] === 1, \"água plana\");\nconsole.log(half);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione poças de chuva ao material de chão. Entradas: height map, nível de água (0 a 1) e normal geométrica em mundo. Onde houver poça, use rugosidade 0,05, normal plana e F0 0,02. Critério: com nível 0 nada muda e rampas não acumulam água.",
    "aiAdvancedPrompt": "Implemente poças no shader PBR existente. Entradas: altura h, nível L, largura de borda b, limites de declive, rugosidade e F0 base. Máscara m = saturate((L - h) / b) vezes o fator de declive da normal geométrica em espaço de mundo. Com m, interpole rugosidade para 0,05, F0 para 0,02 e a normal para a vertical, normalizando depois. Deixe a molhabilidade do albedo num parâmetro separado. Reflexos vêm do environment map já usado. Saída: código e uma visão de debug de m. Teste: L = 0,45, b = 0,1 e h = 0,4 em piso plano dão m = 0,5.",
    "aiKeywords": [
      "puddles",
      "water accumulation",
      "rain",
      "flood level",
      "heightmap",
      "wetness",
      "roughness",
      "reflections"
    ],
    "aiCaveats": [
      "Confirme se o height map tem 0 no fundo das frestas; se for um mapa de profundidade, inverta",
      "Confirme o eixo vertical da cena (Y no Three.js, Z no Unreal) antes do teste de declive",
      "Não coloque F0 0,02 via metalness; ajuste F0 ou IOR do material",
      "Se o material usa roughness e o código de origem usa gloss ou smoothness, inverta a interpolação"
    ],
    "tags": [
      "renderização",
      "shaders",
      "materiais",
      "pbr",
      "reflexos"
    ],
    "references": [
      {
        "title": "Water drop 2b – Dynamic rain and its effects",
        "url": "https://seblagarde.wordpress.com/2013/01/03/water-drop-2b-dynamic-rain-and-its-effects/",
        "kind": "article",
        "sourceName": "Sébastien Lagarde",
        "verified": true
      },
      {
        "title": "Weather",
        "url": "https://docs.unity3d.com/Packages/com.unity.shadergraph@14.0/manual/Shader-Graph-Sample-Production-Ready-Weather.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "snow-accumulation",
    "name": "Snow Accumulation",
    "ptName": "Acúmulo de neve",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Cobre de neve as partes de um material voltadas para cima, usando a normal em espaço de mundo e, se preciso, a exposição ao céu.",
    "technicalExplanation": "A máscara de neve nasce de dois fatores. A inclinação mede quanto a superfície olha para cima: d = dot(N, U), com N e U normalizados e no mesmo espaço (em geral o de mundo). A exposição e, de 0 a 1, diz se o céu está visível naquele ponto. Uma forma usual é máscara = smoothstep(a, b, d) * e, e ela interpola cor, rugosidade e normal entre a base e a neve. Ohlsson e Seipel (2004) multiplicam a exposição, obtida com uma técnica parecida com shadow mapping, por um termo de inclinação igual a cos θ mais ruído. Só a normal não sabe o que existe acima: o chão sob um telhado também receberia neve. O custo do termo de inclinação é um produto escalar por fragmento.",
    "howItWorks": "1. Leve a normal (com ou sem normal map) para espaço de mundo. 2. Calcule d = dot(N, U). Uma rampa de 45° dá d ≈ 0.707. 3. Aplique smoothstep(0.5, 0.8, d): t ≈ 0.69 e a máscara ≈ 0.77. Uma parede (d = 0) fica sem neve. 4. Some um ruído pequeno em d para quebrar a borda. 5. Multiplique pela exposição: com e = 0.5, a máscara cai para ≈ 0.39. 6. Interpole os parâmetros do material. 7. Opcional: desloque vértices na proporção da máscara para dar espessura.",
    "problemsSolved": [
      "Como deixar um cenário nevado sem pintar uma textura nova para cada objeto?",
      "Como fazer a neve ficar no topo das pedras e telhados, e não nas paredes?",
      "Como fazer a cobertura aumentar aos poucos quando o clima muda?"
    ],
    "whenToUse": [
      "Cenários com clima dinâmico, em que a cobertura varia em tempo de execução.",
      "Muitos assets que precisam de neve sem textura exclusiva.",
      "Objetos que giram ou são reposicionados e devem manter a neve voltada para cima."
    ],
    "whenNotToUse": [
      "Neve que precisa guardar pegadas ou marcas de pneu, o que pede um mapa de deformação persistente.",
      "Montes com volume e silhueta próprios, que ficam melhores modelados ou simulados.",
      "Cenas em que o inverno é fixo e a neve já pode vir pintada nas texturas."
    ],
    "advantages": [
      "Funciona em qualquer malha com normais, sem UV dedicada para a neve.",
      "Um único parâmetro global controla a quantidade de neve.",
      "O termo de inclinação custa pouco por fragmento."
    ],
    "limitations": [
      "Sem um termo de exposição, a neve aparece sob marquises, pontes e dentro de casas.",
      "A máscara só muda o sombreamento. A silhueta continua igual sem deslocamento de geometria.",
      "Deslocar malhas com arestas duras ou vértices duplicados abre frestas.",
      "Com um mapa de oclusão visto de cima, a resolução limita a borda e produz serrilhado."
    ],
    "applications": [
      "Sistemas de estações e clima em jogos.",
      "Montanhas e terrenos com neve dependente da inclinação.",
      "Visualização arquitetônica em cenário de inverno.",
      "Variação de props reutilizados em níveis nevados."
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "WGSL"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];\nconst normalize = (v) => v.map((x) => x / Math.hypot(...v));\n\nfunction smoothstep(e0, e1, x) {\n  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));\n  return t * t * (3 - 2 * t);\n}\n\n// normal e up em espaço de mundo; exposure: 0 = coberto, 1 = céu aberto\nfunction snowMask(normal, exposure, up = [0, 1, 0]) {\n  const facing = dot(normalize(normal), up);\n  return smoothstep(0.5, 0.8, facing) * exposure;\n}\n\nconst mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);\n\nconst rock = [0.2, 0.16, 0.12];\nconst snow = [0.9, 0.92, 0.95];\nconst slope45 = [1, 1, 0];\n\nconst open = snowMask(slope45, 1);\nconst sheltered = snowMask(slope45, 0.5);\n\nconsole.assert(Math.abs(open - 0.772) < 0.001, \"rampa de 45 graus\");\nconsole.assert(Math.abs(sheltered - open / 2) < 1e-9, \"exposição\");\nconsole.assert(snowMask([1, 0, 0], 1) === 0, \"parede sem neve\");\nconsole.log(open.toFixed(3), mix(rock, snow, open));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione neve a este material. Calcule a máscara com dot(normal em espaço de mundo, vetor para cima), suavize com smoothstep e interpole cor e rugosidade. Exponha um parâmetro de 0 a 1 para a quantidade. Verifique que paredes verticais ficam sem neve.",
    "aiAdvancedPrompt": "Implemente acúmulo de neve no shader PBR existente. Entradas: normal em espaço de mundo (geométrica e do normal map), posição de mundo, quantidade de 0 a 1, limiares a e b, escala de ruído em unidades de mundo. Máscara = smoothstep(a, b, dot(N, U) + ruído) * exposição * quantidade. A exposição vem de um mapa de profundidade ortográfico visto de cima, com viés e várias amostras. Interpole albedo, rugosidade e normal. Saída: modo de depuração que mostra a máscara. Critérios: quantidade 0 não altera a imagem; girar o objeto mantém a neve no topo; sob um teto não há neve.",
    "aiKeywords": [
      "snow cover",
      "upward normal mask",
      "world space normal",
      "snow accumulation shader",
      "sky exposure",
      "slope mask",
      "weather material"
    ],
    "aiCaveats": [
      "Misturar normal em espaço de view ou de objeto com um vetor para cima de mundo faz a neve se mover com a câmera ou girar com o objeto.",
      "O eixo para cima é Y em algumas engines e Z em outras. Confira antes de fixar o vetor.",
      "Com escala não uniforme, transforme a normal pela inversa transposta e normalize de novo.",
      "Ruído amostrado em UV muda de tamanho entre objetos. Use a posição de mundo."
    ],
    "tags": [
      "shaders",
      "materiais",
      "procedural",
      "renderização",
      "pbr"
    ],
    "references": [
      {
        "title": "Real-time Rendering of Accumulated Snow",
        "url": "https://ep.liu.se/ecp/013/007/ecp01307.pdf",
        "kind": "paper",
        "sourceName": "Linköping University Electronic Press",
        "verified": true
      },
      {
        "title": "Snow-Covered Surface",
        "url": "https://godotshaders.com/shader/snow-covered-surface/",
        "kind": "article",
        "sourceName": "Godot Shaders",
        "verified": true
      }
    ]
  },
  {
    "slug": "moss-age-layers",
    "name": "Moss & Age Layers",
    "ptName": "Camadas de musgo e envelhecimento",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Camada de material que cobre a superfície com musgo conforme umidade, inclinação, oclusão e idade, controlando cor, rugosidade, normal e altura por uma máscara.",
    "technicalExplanation": "É uma mistura de materiais guiada por uma máscara c em [0,1], calculada a partir de sinais do local. Um modelo simples: up = smoothstep(0.3, 0.9, n.y), com n em espaço de mundo; abrigo = max(up, 1 - AO), com AO = 1 em área exposta; g = umidade × abrigo × idade; c = smoothstep(0, 0.2, g - 0.8 × ruído). Cada canal é interpolado: saída = lerp(base, musgo, c). Invariantes: idade ou umidade zero dá c = 0, e c nunca diminui quando a idade sobe. Não há simulação biológica: a idade é um parâmetro de arte, sem unidade de tempo. O custo por pixel vem principalmente das amostras extras das texturas do musgo e do ruído.",
    "howItWorks": "1. Leia a normal da geometria em espaço de mundo, o AO e um mapa ou valor de umidade. 2. Calcule up e abrigo. 3. Multiplique por umidade e idade. 4. Subtraia o ruído para quebrar a borda em manchas. 5. Misture cor, rugosidade e normal com c e some c × espessura à altura. Exemplo: n.y = 0.6 dá up = 0.5; AO = 0.4 dá abrigo 0.6; com umidade 0.8 e idade 0.75, g = 0.36. Com ruído 0.35, g - 0.28 = 0.08 e c ≈ 0.352.",
    "problemsSolved": [
      "Como fazer musgo aparecer nas partes de cima e nas frestas de rochas e ruínas sem pintar cada objeto à mão?",
      "Como envelhecer um cenário inteiro com um único controle?"
    ],
    "whenToUse": [
      "Muitos assets reutilizados precisam parecer expostos ao mesmo ambiente.",
      "O musgo deve reagir à rotação e à posição do objeto na cena.",
      "A idade ou a umidade mudam em tempo de execução ou entre variações da fase."
    ],
    "whenNotToUse": [
      "O musgo é visto de muito perto e precisa de silhueta volumosa; use geometria ou cartões.",
      "A posição de cada mancha é decidida pela direção de arte; use pintura de vértices ou decals."
    ],
    "advantages": [
      "Reaproveita o material base e adapta a cobertura a cada instância.",
      "Um parâmetro de idade ou umidade altera muitos objetos de uma vez.",
      "A mesma máscara mantém cor, rugosidade, normal e altura coerentes."
    ],
    "limitations": [
      "A regra de normal para cima não sabe se há um teto acima: o musgo aparece em áreas secas e cobertas se não houver máscara de abrigo ou umidade.",
      "AO em screen space muda com a câmera e faz o musgo aparecer e sumir; a máscara precisa de AO assado.",
      "Somar altura no shading não altera a silhueta; isso exige deslocamento de geometria.",
      "Cada camada soma amostras de textura, e projeção triplanar triplica essas amostras."
    ],
    "applications": [
      "Rochas e falésias em terrenos de jogos.",
      "Ruínas, muros e estátuas em ambientes abandonados.",
      "Troncos caídos e raízes em florestas.",
      "Variação de assets modulares de arquitetura."
    ],
    "technologies": [
      "PBR",
      "GLSL",
      "HLSL",
      "Substance 3D"
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "const clamp = (x) => Math.min(1, Math.max(0, x));\nconst smoothstep = (a, b, x) => {\n  const t = clamp((x - a) / (b - a));\n  return t * t * (3 - 2 * t);\n};\nconst lerp = (a, b, t) => a + (b - a) * t;\n\n// ny: componente Y da normal em espaço de mundo; ao: 1 = exposto\nfunction mossMask({ ny, ao, moisture, age, noise }) {\n  const up = smoothstep(0.3, 0.9, ny);\n  const shelter = Math.max(up, 1 - ao);\n  const growth = moisture * shelter * age;\n  return smoothstep(0, 0.2, growth - 0.8 * noise);\n}\n\nconst p = { ny: 0.6, ao: 0.4, moisture: 0.8, age: 0.75, noise: 0.35 };\nconst c = mossMask(p);\nconsole.assert(Math.abs(c - 0.352) < 1e-9, \"cobertura\", c);\nconsole.assert(mossMask({ ...p, age: 0 }) === 0, \"sem idade, sem musgo\");\nconsole.assert(mossMask({ ...p, moisture: 0 }) === 0, \"seco, sem musgo\");\nconst roughness = lerp(0.4, 0.9, c);\nconsole.log(c.toFixed(3), roughness.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione uma camada de musgo ao meu material PBR. Entradas: normal de mundo, AO assado, umidade e idade em [0,1]. Saídas: cor, rugosidade e normal misturadas por uma máscara. Critério: com idade 0 o resultado é idêntico ao material original.",
    "aiAdvancedPrompt": "Implemente musgo procedural no meu shader PBR. Entradas: normal geométrica em espaço de mundo, AO assado (1 = exposto), mapa de umidade, idade em [0,1], ruído em espaço de mundo e texturas do musgo. Calcule up = smoothstep(0.3, 0.9, n.y), abrigo = max(up, 1 - AO), g = umidade × abrigo × idade e c = smoothstep(0, 0.2, g - 0.8 × ruído). Misture albedo e rugosidade em espaço linear por c e renormalize a normal. Exponha limites de inclinação, escala do ruído e largura da borda. Mostre a máscara em modo de depuração e verifique que idade 0 dá c = 0 e que c não diminui com a idade.",
    "aiKeywords": [
      "moss growth",
      "organic layer",
      "procedural weathering",
      "world space up mask",
      "ambient occlusion mask",
      "material layering",
      "moisture mask"
    ],
    "aiCaveats": [
      "Confirme o eixo vertical da cena: em projetos Z-up use n.z no lugar de n.y.",
      "Não use a normal em espaço tangente ou de objeto na máscara; o musgo acompanharia a rotação do objeto.",
      "Confira se o mapa guarda AO ou oclusão invertida antes de usar 1 - AO.",
      "Trate a textura de cor como sRGB e as de AO, rugosidade e umidade como dados lineares."
    ],
    "tags": [
      "materiais",
      "pbr",
      "shaders",
      "procedural",
      "texturas",
      "vegetação"
    ],
    "references": [
      {
        "title": "Moss | Adobe Substance 3D Sampler",
        "url": "https://experienceleague.adobe.com/en/docs/substance-3d-sampler/using/filters/wear-and-finish/moss",
        "kind": "docs",
        "sourceName": "Adobe",
        "verified": true
      },
      {
        "title": "Modeling and Rendering of Metallic Patinas",
        "url": "https://graphics.stanford.edu/papers/patina/",
        "kind": "paper",
        "sourceName": "Stanford Graphics (Dorsey, Hanrahan)",
        "verified": true
      }
    ],
    "libraries": []
  },
  {
    "slug": "procedural-materials",
    "name": "Procedural Materials",
    "ptName": "Materiais procedurais",
    "categorySlug": "materiais-assets-pbr",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Materiais cujos mapas de cor, rugosidade, relevo e outros saem de funções e grafos de nós com parâmetros, em vez de dependerem só de imagens pintadas ou fotografadas.",
    "technicalExplanation": "Um material procedural é uma função: recebe coordenadas (UV ou posição 3D), uma semente e parâmetros, e devolve os canais PBR. A mesma entrada gera a mesma saída. As peças comuns são ruído (Perlin, Worley), padrões geométricos, rampas e operações de mistura. Um bom grafo calcula uma máscara ou altura comum e deriva dela cor, rugosidade e normal, para os canais concordarem. Há dois usos: assar o resultado em texturas (custo fixo de memória e leitura) ou avaliar no shader a cada pixel (quase sem memória de textura, custo de GPU proporcional a pixels × octaves). Não há limite de imagem, mas a precisão numérica e o período do ruído limitam a área útil.",
    "howItWorks": "1. Escolha as coordenadas e a escala. 2. Some octaves de ruído (fBm), dobrando a frequência e reduzindo a amplitude à metade. Com três amostras 0,6, 0,4 e 0,8 e pesos 0,5, 0,25 e 0,125, a soma é 0,5; dividida por 0,875 dá n ≈ 0,571. 3. Use n como máscara: rugosidade entre 0,3 e 0,9 vira 0,3 + 0,6 × 0,571 ≈ 0,643. 4. Derive a cor por uma rampa e a normal pela variação da altura. 5. Corte octaves mais finas que o pixel para evitar aliasing. 6. Asse em texturas ou avalie no shader.",
    "problemsSolved": [
      "Como criar várias versões de ferrugem, pedra ou madeira sem pintar cada textura?",
      "Como cobrir uma superfície grande sem a mesma imagem se repetir de forma visível?",
      "Como mudar o desgaste ou a escala de um material sem refazer os mapas?"
    ],
    "whenToUse": [
      "Famílias de materiais que variam por parâmetros ou semente.",
      "Superfícies naturais ou regulares, como pedra, concreto, metal gasto e tijolos.",
      "Quando a resolução de saída ou a memória de textura ainda pode mudar."
    ],
    "whenNotToUse": [
      "Conteúdo específico e autoral, como um rosto, um rótulo ou um mural.",
      "Shader pesado em GPU fraca quando os mapas podem ser assados.",
      "Quando a referência fotográfica precisa ser reproduzida com fidelidade."
    ],
    "advantages": [
      "Edição não destrutiva por parâmetros.",
      "Variações reproduzíveis a partir da semente.",
      "O mesmo grafo exporta várias resoluções."
    ],
    "limitations": [
      "Frequências acima de um ciclo a cada dois pixels causam cintilação; mipmaps não protegem cálculo feito no shader.",
      "Coordenadas grandes em float de 32 bits perdem precisão e o padrão fica quadriculado.",
      "Emendas aparecem se o ruído não for periódico e o resultado for assado para repetir.",
      "Avaliado em tempo real, cada octave e camada soma custo por pixel."
    ],
    "applications": [
      "Bibliotecas de materiais para jogos e arquitetura.",
      "Terrenos e rochas em escala grande.",
      "Desgaste, sujeira e ferrugem controlados por máscaras.",
      "Configuradores de produto com acabamentos ajustáveis."
    ],
    "technologies": [
      "Substance 3D Designer",
      "Blender Shader Nodes",
      "GLSL",
      "WGSL"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "const hash = (x, y, seed) => {\n  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(seed, 1442695041);\n  h = Math.imul(h ^ (h >>> 13), 1274126177);\n  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;\n};\nconst mix = (a, b, t) => a + (b - a) * t;\nfunction noise(u, v, seed) {\n  const x = Math.floor(u), y = Math.floor(v);\n  const s = (t) => t * t * (3 - 2 * t);\n  const a = mix(hash(x, y, seed), hash(x + 1, y, seed), s(u - x));\n  const b = mix(hash(x, y + 1, seed), hash(x + 1, y + 1, seed), s(u - x));\n  return mix(a, b, s(v - y));\n}\nfunction material(u, v, seed = 1, scale = 4) {\n  let sum = 0, amp = 0.5, total = 0, f = scale;\n  for (let i = 0; i < 4; i++) {\n    sum += amp * noise(u * f, v * f, seed);\n    total += amp;\n    amp *= 0.5;\n    f *= 2;\n  }\n  const n = sum / total;\n  return { height: n, roughness: mix(0.3, 0.9, n) };\n}\nconst p = material(12.37, -5.81);\nconsole.assert(p.height !== material(12.37, -5.81, 2).height, \"seed changes pattern\");\nconst e = 1e-6; // u = -0.25 is a cell border in every octave\nconst left = material(-0.25 - e, 0.3).height, right = material(-0.25 + e, 0.3).height;\nconsole.assert(Math.abs(left - right) < 1e-3, \"no seam between cells\");\nconsole.assert(p.roughness >= 0.3 && p.roughness <= 0.9, \"range\");\nconsole.log(p);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um material procedural de pedra. Entradas: UV, semente e escala. Saídas: cor base, rugosidade em [0,1] e altura, todas derivadas do mesmo fBm de 4 octaves. Critério: a mesma semente gera valores idênticos.",
    "aiAdvancedPrompt": "Implemente um material procedural de metal enferrujado em shader (procedural texturing com node material ou GLSL). Entradas: posição em espaço do objeto em metros, semente, escala em ciclos por metro, quantidade de ferrugem em [0,1]. Saídas: baseColor linear, metallic, roughness, altura e normal derivada da altura. Todos os canais usam a mesma máscara de ferrugem. Atenue octaves cujo período fique menor que 2 pixels usando derivadas de tela. Critério: ferrugem 0 mostra só metal, 1 só óxido, e não há cintilação ao afastar a câmera.",
    "aiKeywords": [
      "procedural texturing",
      "Substance",
      "node material",
      "fBm",
      "Perlin noise",
      "PBR maps",
      "texture baking",
      "seed"
    ],
    "aiCaveats": [
      "Cor base é cor e precisa de espaço correto (sRGB na textura, linear no cálculo); rugosidade, metallic e normal são dados lineares.",
      "Padrão em UV estica com a UV; em posição de mundo, desliza quando o objeto se move.",
      "Hash baseado em sin() pode variar entre GPUs; prefira hash inteiro quando precisar de reprodução.",
      "Grafos Substance exportados como imagem perdem os parâmetros."
    ],
    "tags": [
      "materiais",
      "procedural",
      "texturas",
      "ruído",
      "pbr",
      "shaders"
    ],
    "references": [
      {
        "title": "Noise Texture Node (Blender 4.2 LTS Manual)",
        "url": "https://docs.blender.org/manual/en/4.2/render/shader_nodes/textures/noise.html",
        "kind": "docs",
        "sourceName": "Blender Manual",
        "verified": true
      }
    ]
  }
];
