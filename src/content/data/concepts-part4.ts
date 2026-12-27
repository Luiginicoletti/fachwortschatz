import type { SeedConcept } from "./types";

/** Lote de luz, câmera e pós-processamento. Exemplos mínimos completos: executar como módulo JavaScript em Node. */
export const CONCEPTS_PART_4: SeedConcept[] = [
  {
    "slug": "day-night-cycle",
    "name": "Physical Day-Night Cycle",
    "ptName": "Ciclo de dia e noite físico",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "summary": "Deriva a direção e a intensidade do sol e da lua a partir de data, hora e coordenadas geográficas, e usa esses valores para conduzir luz direta, céu, sombras e exposição.",
    "technicalExplanation": "A posição solar é função do instante e do lugar. Da data obtêm-se a declinação δ e a equação do tempo; com a longitude, o tempo solar verdadeiro e o ângulo horário H. Para latitude φ, sen(elevação)=sen φ·sen δ+cos φ·cos δ·cos H, e o azimute sai de uma relação análoga com atan2. As equações gerais da NOAA usam uma série de Fourier no ano fracionário; a calculadora da NOAA segue os algoritmos de Meeus (Astronomical Algorithms), com século juliano e correção de refração perto do horizonte. A lua exige séries próprias, mais longas, e sua fase modula a intensidade. Os crepúsculos civil, náutico e astronômico correspondem a elevações de −6°, −12° e −18°.",
    "howItWorks": "Converta o relógio da cena para UTC, calcule elevação e azimute, transforme em vetor de direção e aplique à luz direcional. Derive cor e intensidade da elevação (o caminho óptico na atmosfera cresce perto do horizonte), atualize o modelo de céu e a exposição, e faça a transição sol–lua durante o crepúsculo para a luz principal não saltar. O exemplo implementa as equações gerais da NOAA e confere solstício, meio-dia e meia-noite no equador.",
    "problemsSolved": [
      "Como posicionar o sol de uma cena de forma coerente com data, hora e local reais?",
      "Como fazer sombras, cor do céu e exposição mudarem juntos ao longo do dia?",
      "Como alternar entre sol e lua sem salto visível na iluminação?"
    ],
    "whenToUse": [
      "Cenas externas que representam um lugar real em horários diferentes.",
      "Visualizações em que a direção das sombras precisa ser plausível para o local."
    ],
    "whenNotToUse": [
      "Cenas de horário fixo, em que um ambiente pré-filtrado e uma luz estática bastam.",
      "Direção de arte que exige sol em posição fisicamente impossível para o local."
    ],
    "advantages": [
      "Um único parâmetro de tempo conduz luz, céu, sombras e exposição de forma consistente.",
      "Reproduz datas e locais reais sem ajuste manual por horário."
    ],
    "limitations": [
      "Sol direto e luar diferem em várias ordens de grandeza; sem controle de exposição a noite fica preta ou o dia estoura.",
      "Fórmulas simplificadas perdem precisão perto do horizonte e em latitudes altas.",
      "Ambiente pré-filtrado e sombras precisam ser atualizados quando a hora muda."
    ],
    "applications": [
      "Iluminação de cenas externas por hora do dia",
      "Estudos de insolação e sombra",
      "Estádios e arquitetura em visualização interativa"
    ],
    "technologies": [
      "Three.js DirectionalLight",
      "Three.js Sky",
      "Tempo UTC"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      },
      {
        "name": "SunCalc",
        "url": "https://github.com/mourner/suncalc",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: posição solar pelas equações gerais da NOAA; ângulos em graus, hora em UTC.\nconst RAD = Math.PI/180;\nfunction sunPosition(dayOfYear, hourUTC, latDeg, lonDeg) {\n  const g = 2*Math.PI/365*(dayOfYear-1+(hourUTC-12)/24); // ano fracionário\n  const eqTime = 229.18*(0.000075+0.001868*Math.cos(g)-0.032077*Math.sin(g)-0.014615*Math.cos(2*g)-0.040849*Math.sin(2*g));\n  const decl = 0.006918-0.399912*Math.cos(g)+0.070257*Math.sin(g)-0.006758*Math.cos(2*g)+0.000907*Math.sin(2*g)-0.002697*Math.cos(3*g)+0.00148*Math.sin(3*g);\n  const hourAngle = ((hourUTC*60+eqTime+4*lonDeg)/4-180)*RAD; // tempo solar verdadeiro\n  const lat = latDeg*RAD;\n  const cosZenith = Math.sin(lat)*Math.sin(decl)+Math.cos(lat)*Math.cos(decl)*Math.cos(hourAngle);\n  return { elevation: 90-Math.acos(Math.max(-1,Math.min(1,cosZenith)))/RAD, declination: decl/RAD };\n}\nconst solstice = sunPosition(172, 12, 0, 0);\nconst noon = sunPosition(80, 12, 0, 0);\nconst midnight = sunPosition(80, 0, 0, 0);\nif (Math.abs(solstice.declination-23.44) > 0.3 || noon.elevation < 85 || midnight.elevation > -80) throw new Error(\"Posição solar inválida\");\nconsole.log({ solstice, noon, midnight, isNight: midnight.elevation < -6 });",
    "aiKeywords": [
      "solar position",
      "sun elevation azimuth",
      "equation of time",
      "time of day lighting"
    ],
    "aiCaveats": [
      "Não misturar hora local, fuso e UTC: o erro desloca o sol em 15° por hora.",
      "Elevação geométrica e elevação aparente diferem pela refração atmosférica perto do horizonte.",
      "Intensidades fisicamente proporcionais exigem pipeline HDR e exposição variável."
    ],
    "tags": [
      "luz",
      "iluminação",
      "tempo"
    ],
    "references": [
      {
        "title": "Solar Calculation Details",
        "url": "https://gml.noaa.gov/grad/solcalc/calcdetails.html",
        "kind": "docs",
        "sourceName": "NOAA Global Monitoring Laboratory",
        "verified": true
      },
      {
        "title": "General Solar Position Calculations",
        "url": "https://gml.noaa.gov/grad/solcalc/solareqns.PDF",
        "kind": "article",
        "sourceName": "NOAA Global Monitoring Laboratory",
        "verified": true
      },
      {
        "title": "Sky",
        "url": "https://threejs.org/docs/pages/Sky.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Physical Day-Night Cycle para responder ao problema: Como posicionar o sol de uma cena de forma coerente com data, hora e local reais? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Physical Day-Night Cycle no contexto de iluminação de cenas externas por hora do dia. Calcule elevação e azimute do sol a partir de instante UTC, latitude e longitude com convenção de sinais declarada; derive direção, cor e intensidade da luz, e trate o crepúsculo com transição contínua para a lua. Atualize exposição e câmera de sombra junto com a direção. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "shadow-mapping",
    "name": "Shadow Mapping",
    "ptName": "Mapeamento de sombras",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Produz sombras dinâmicas renderizando a profundidade da cena do ponto de vista da luz e comparando-a com a profundidade de cada fragmento visível.",
    "technicalExplanation": "Num primeiro passe, a cena é desenhada pela câmera da luz e apenas a profundidade é gravada numa textura. No passe principal, cada fragmento é levado ao espaço de clip da luz; se sua profundidade for maior que a armazenada, há um oclusor entre ele e a luz. Resolução e precisão finitas produzem acne (autossombreamento em faixas); o bias constante, proporcional à inclinação ou ao longo da normal corrige, mas em excesso descola a sombra do objeto (peter-panning). PCF tira a média dos resultados de várias comparações vizinhas, e não das profundidades, para suavizar a borda. A densidade de texels depende de quão justo é o volume da câmera de sombra.",
    "howItWorks": "Ajuste o volume da câmera de sombra à região que precisa receber sombra, renderize os oclusores na textura de profundidade e, no shader de iluminação, projete o fragmento, aplique bias e compare. O descarte de objetos do passe de sombra é feito contra o volume da luz, não contra o da câmera principal: um objeto fora do enquadramento ainda pode projetar sombra dentro dele. O exemplo reduz o problema a um mapa 1D e mostra acne sem bias, correção com bias e sombra sob o oclusor.",
    "problemsSolved": [
      "Como obter sombras dinâmicas de objetos arbitrários em tempo real?",
      "Como eliminar faixas de autossombreamento sem descolar a sombra do objeto?",
      "Como manter a sombra de um objeto que está fora do enquadramento da câmera?"
    ],
    "whenToUse": [
      "Luzes direcionais ou spots com oclusores e receptores que se movem.",
      "Cenas em que a direção da luz muda, como um ciclo de dia e noite."
    ],
    "whenNotToUse": [
      "Cenas totalmente estáticas, em que sombras pré-calculadas custam menos em execução.",
      "Muitas luzes simultâneas com sombra: cada uma exige ao menos um passe de profundidade."
    ],
    "advantages": [
      "Funciona com qualquer geometria rasterizável, sem pré-processamento da malha.",
      "Custo previsível: um passe de profundidade por luz e algumas leituras por fragmento."
    ],
    "limitations": [
      "Serrilhado e perda de detalhe quando poucos texels cobrem uma área grande da tela.",
      "O bias é um compromisso entre acne e peter-panning e depende da cena.",
      "Volumes extensos exigem cascatas ou mapas maiores, com custo de memória e preenchimento."
    ],
    "applications": [
      "Sombras de sol em cenas externas",
      "Sombras de personagens e objetos dinâmicos",
      "Visualização arquitetônica interativa"
    ],
    "technologies": [
      "Three.js WebGLRenderer.shadowMap",
      "Three.js DirectionalLightShadow",
      "Depth textures"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: shadow map 1D de uma luz direcional vertical; profundidade = distância à luz em y=10.\nconst floorY = x => -0.2*x;                     // receptor inclinado\nconst occluderTop = x => (x>=2 && x<4 ? 2 : -Infinity);\nconst depthAt = x => 10-Math.max(floorY(x), occluderTop(x));\nconst shadowMap = Array.from({ length: 8 }, (_, i) => depthAt(i+0.5)); // passe de profundidade\nfunction inShadow(x, bias) {\n  const receiverDepth = 10-floorY(x);           // fragmento do piso visto pela luz\n  return receiverDepth-bias > shadowMap[Math.floor(x)];\n}\nconst acne = inShadow(6.9, 0);                  // autossombreamento por amostragem discreta\nconst lit = inShadow(6.9, 0.15);\nconst shadowed = inShadow(3.2, 0.15);\nif (!acne || lit || !shadowed) throw new Error(\"Teste de sombra inválido\");\nconsole.log({ acneWithoutBias: acne, litWithBias: !lit, shadowedUnderOccluder: shadowed });",
    "aiKeywords": [
      "shadow map",
      "depth bias",
      "percentage-closer filtering",
      "light space matrix"
    ],
    "aiCaveats": [
      "Descartar oclusores pelo frustum da câmera principal remove sombras que deveriam aparecer no quadro.",
      "PCF filtra o resultado da comparação; borrar a textura de profundidade produz sombras erradas.",
      "Bias depende da escala da cena e do intervalo near–far da câmera de sombra."
    ],
    "tags": [
      "luz",
      "renderização",
      "profundidade"
    ],
    "references": [
      {
        "title": "Shadows",
        "url": "https://threejs.org/manual/pages/shadows.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      },
      {
        "title": "Common Techniques to Improve Shadow Depth Maps",
        "url": "https://learn.microsoft.com/en-us/windows/win32/dxtecharts/common-techniques-to-improve-shadow-depth-maps",
        "kind": "article",
        "sourceName": "Microsoft Learn",
        "verified": true
      },
      {
        "title": "DirectionalLightShadow",
        "url": "https://threejs.org/docs/pages/DirectionalLightShadow.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Shadow Mapping para responder ao problema: Como obter sombras dinâmicas de objetos arbitrários em tempo real? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Shadow Mapping no contexto de sombras de sol em cenas externas. Ajuste o volume ortográfico da luz à região receptora, declare resolução do mapa, bias constante e bias por normal, e use PCF na comparação. Mantenha no passe de sombra os oclusores fora do frustum da câmera cuja sombra cai dentro dele. Mostre um caso com acne e outro com peter-panning antes do ajuste. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "panini-projection",
    "name": "Panini Projection",
    "ptName": "Projeção Panini",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Projeção de câmera que permite campo de visão horizontal largo mantendo as verticais retas e sem o estiramento que a perspectiva retilinear impõe às bordas.",
    "technicalExplanation": "Na perspectiva retilinear, uma direção de azimute φ cai em tan φ: a escala cresce rapidamente para as bordas e diverge em 90°. A Panini projeta a cena num cilindro vertical e, depois, o cilindro num plano a partir de um ponto no eixo de visão, a distância d atrás do eixo do cilindro. Para azimute φ e altitude θ, S=(d+1)/(d+cos φ), h=S·sen φ e v=S·tan θ. Com d=0 recupera-se a retilinear; d=1 é a Panini clássica; d grande tende à cilíndrica ortográfica. Verticais e retas radiais que passam pelo centro da imagem permanecem retas; horizontais fora do centro curvam.",
    "howItWorks": "Como passe de tela cheia, inverta o mapeamento: para cada pixel de saída, encontre a direção de visão correspondente e amostre a imagem retilinear renderizada com campo maior. Como alternativa, reprojete os vértices no vertex shader, o que exige malha suficientemente subdividida. Compense a escala para preencher o quadro. O exemplo aplica a fórmula geral e compara a posição de borda a 75° com a retilinear, além de verificar que h não depende da altitude.",
    "problemsSolved": [
      "Como abrir o campo de visão sem esticar objetos nas bordas do quadro?",
      "Como manter postes, traves e colunas verticais retos numa vista grande-angular?"
    ],
    "whenToUse": [
      "Câmeras com campo de visão horizontal largo em cenas com verticais marcantes.",
      "Vistas panorâmicas de arquitetura, estádios e ambientes internos."
    ],
    "whenNotToUse": [
      "Campos de visão estreitos, em que a diferença para a retilinear é imperceptível.",
      "Cenas com muitas horizontais longas longe do centro, que passam a aparecer curvas."
    ],
    "advantages": [
      "Reduz o estiramento lateral em campos de visão largos.",
      "Um único parâmetro d interpola continuamente a partir da perspectiva retilinear."
    ],
    "limitations": [
      "Horizontais fora do centro curvam.",
      "Como reamostragem de uma imagem retilinear, perde resolução no centro e não alcança 180°.",
      "Picking e culling precisam considerar o mapeamento, não a matriz de projeção original."
    ],
    "applications": [
      "Câmeras grande-angulares em visualização interativa",
      "Jogos em primeira pessoa com campo de visão alto",
      "Renderização de panoramas"
    ],
    "technologies": [
      "GLSL",
      "Three.js ShaderPass",
      "Projeção cilíndrica"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: projeção Panini geral; azimute e altitude em radianos, d=0 retilinear, d=1 Panini.\nfunction panini(azimuth, altitude, d) {\n  const scale = (d+1)/(d+Math.cos(azimuth));\n  return { h: scale*Math.sin(azimuth), v: scale*Math.tan(altitude) };\n}\nconst deg = Math.PI/180;\nconst rectilinear = panini(75*deg, 0, 0);\nconst wide = panini(75*deg, 0, 1);\nconst high = panini(75*deg, 30*deg, 1);\nif (Math.abs(rectilinear.h-Math.tan(75*deg)) > 1e-9) throw new Error(\"d=0 deve ser retilinear\");\nif (!(wide.h < rectilinear.h/2) || high.h !== wide.h) throw new Error(\"Panini inválida\");\nconsole.log({ rectilinearEdge: rectilinear.h, paniniEdge: wide.h, verticalsStayVertical: high.h === wide.h });",
    "aiKeywords": [
      "panini projection",
      "wide field of view",
      "cylindrical stereographic",
      "lens distortion"
    ],
    "aiCaveats": [
      "A matriz de projeção da câmera deixa de descrever a imagem final; raycasting e culling precisam de correção.",
      "Reamostrar em pós-processo exige renderizar com campo maior que o exibido.",
      "Reprojeção por vértice distorce arestas longas de malhas pouco subdivididas."
    ],
    "tags": [
      "câmera",
      "renderização",
      "pós-processamento"
    ],
    "references": [
      {
        "title": "Pannini: A New Projection for Rendering Wide Angle Perspective Images",
        "url": "http://tksharpless.net/vedutismo/Pannini/panini.pdf",
        "kind": "paper",
        "sourceName": "Sharpless, Postle & German (2010)",
        "verified": true
      },
      {
        "title": "The General Panini Projection",
        "url": "https://wiki.panotools.org/The_General_Panini_Projection",
        "kind": "article",
        "sourceName": "PanoTools Wiki",
        "verified": true
      },
      {
        "title": "Panini Projection Volume Override reference for URP",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.universal@17.0/manual/Post-Processing-Panini-Projection.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Panini Projection para responder ao problema: Como abrir o campo de visão sem esticar objetos nas bordas do quadro? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Panini Projection no contexto de câmeras grande-angulares em visualização interativa. Declare o parâmetro d e o campo de visão alvo, escolha entre passe de reamostragem e reprojeção de vértices, e compense a escala para preencher o quadro. Converta coordenadas do ponteiro pelo mapeamento inverso antes de lançar raios e verifique que d=0 reproduz a perspectiva retilinear. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "post-processing",
    "name": "Post-Processing",
    "ptName": "Pós-processamento",
    "categorySlug": "threejs-web-3d",
    "conceptType": "tecnica",
    "complexity": "basico",
    "summary": "Aplica efeitos à imagem já renderizada por meio de uma cadeia de passes em tela cheia que leem e escrevem em render targets.",
    "technicalExplanation": "A cena é desenhada num alvo fora da tela, de preferência em ponto flutuante e radiância linear, em vez de ir direto ao canvas. Cada passe desenha um triângulo de tela cheia cujo fragment shader lê a saída do passe anterior e, se necessário, a profundidade, e grava no outro de dois alvos alternados. A ordem tem significado: efeitos que dependem de radiância, como névoa por profundidade e bloom, vêm antes do mapeamento tonal; a conversão para o espaço de cor de saída vem depois; filtros que operam em luma perceptual, como FXAA, ficam no fim. O custo de cada passe é proporcional ao número de pixels do alvo.",
    "howItWorks": "Crie o compositor com um alvo do tamanho do drawing buffer, adicione o passe que renderiza a cena, depois os efeitos e, por último, o passe de saída com mapeamento tonal e conversão de cor. Redimensione os alvos junto com o canvas e descarte-os ao desmontar. Passes largos, como desfoques, podem rodar em resolução reduzida, e vários efeitos podem ser fundidos num único shader. O exemplo modela a cadeia com dois buffers alternados e mostra que trocar a ordem entre desfoque e mapeamento tonal altera o resultado.",
    "problemsSolved": [
      "Como aplicar bloom, névoa e antialiasing sobre a imagem pronta da cena?",
      "Em que ordem encadear efeitos, mapeamento tonal e conversão de cor?",
      "Como limitar o custo de vários passes de tela cheia em aparelhos fracos?"
    ],
    "whenToUse": [
      "Efeitos que dependem da imagem inteira ou da vizinhança de cada pixel.",
      "Quando o mesmo tratamento deve valer para todos os materiais da cena."
    ],
    "whenNotToUse": [
      "Quando o efeito cabe no próprio material, como névoa por distância no shader de superfície.",
      "Em dispositivos limitados por preenchimento, sem orçamento para passes extras em resolução cheia."
    ],
    "advantages": [
      "Desacopla os efeitos dos materiais e da geometria da cena.",
      "Custo independe do número de objetos; depende apenas da resolução."
    ],
    "limitations": [
      "Cada passe em resolução cheia custa preenchimento e memória de alvos intermediários.",
      "O antialiasing do canvas não se aplica a alvos fora da tela; é preciso alvo multiamostrado ou um passe de AA.",
      "Efeitos em espaço de tela só enxergam o que está visível no quadro."
    ],
    "applications": [
      "Bloom, névoa e correção de cor",
      "Antialiasing por filtro de imagem",
      "Distorções de lente e projeções alternativas"
    ],
    "technologies": [
      "Three.js EffectComposer",
      "Three.js OutputPass",
      "WebGLRenderTarget"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      },
      {
        "name": "postprocessing",
        "url": "https://github.com/pmndrs/postprocessing",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: cadeia de passes com dois buffers alternados (ping-pong), como um EffectComposer mínimo.\nfunction runComposer(sceneColor, passes) {\n  let read = Float32Array.from(sceneColor), write = new Float32Array(read.length);\n  for (const pass of passes) {\n    pass(read, write);                 // cada passe lê um alvo e escreve no outro\n    [read, write] = [write, read];\n  }\n  return read;\n}\nconst exposure = k => (src, dst) => src.forEach((x, i) => { dst[i] = x*k; });\nconst reinhard = (src, dst) => src.forEach((x, i) => { dst[i] = x/(1+x); });\nconst boxBlur = (src, dst) => src.forEach((_, i) => {\n  dst[i] = (src[Math.max(0, i-1)]+src[i]+src[Math.min(src.length-1, i+1)])/3;\n});\nconst hdrRow = [0.1, 0.1, 8, 0.1, 0.1];\nconst blurThenTone = runComposer(hdrRow, [exposure(1), boxBlur, reinhard]);\nconst toneThenBlur = runComposer(hdrRow, [exposure(1), reinhard, boxBlur]);\nif (!blurThenTone.every(x => x>=0 && x<1)) throw new Error(\"Faixa inválida\");\nif (!(blurThenTone[1] > toneThenBlur[1])) throw new Error(\"A ordem dos passes deveria alterar o halo\");\nconsole.log({ blurThenTone: Array.from(blurThenTone), toneThenBlur: Array.from(toneThenBlur) });",
    "visualDemoKey": "lens",
    "aiKeywords": [
      "post-processing",
      "effect composer",
      "full-screen pass",
      "ping-pong render targets"
    ],
    "aiCaveats": [
      "Com compositor, o mapeamento tonal do renderer não se aplica aos alvos intermediários; ele precisa estar no passe de saída.",
      "Aplicar a conversão para sRGB em mais de um passe lava a imagem.",
      "O tamanho dos alvos deve acompanhar o device pixel ratio efetivo, não o tamanho CSS."
    ],
    "tags": [
      "pós-processamento",
      "web-3d",
      "renderização"
    ],
    "references": [
      {
        "title": "Post Processing",
        "url": "https://threejs.org/manual/pages/post-processing.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      },
      {
        "title": "EffectComposer",
        "url": "https://threejs.org/docs/pages/EffectComposer.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      },
      {
        "title": "postprocessing",
        "url": "https://github.com/pmndrs/postprocessing",
        "kind": "repo",
        "sourceName": "pmndrs",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Post-Processing para responder ao problema: Como aplicar bloom, névoa e antialiasing sobre a imagem pronta da cena? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Post-Processing no contexto de bloom, névoa e correção de cor. Renderize a cena num alvo linear em ponto flutuante, ordene os passes de modo que efeitos em radiância precedam o mapeamento tonal e a conversão de cor ocorra uma única vez no passe de saída. Redimensione os alvos com o drawing buffer, descarte-os ao desmontar e informe a resolução de cada passe. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "bloom",
    "name": "Bloom",
    "ptName": "Brilho difuso de luzes",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Espalha a luz das regiões muito brilhantes da imagem para os pixels vizinhos, imitando o halo que lentes e o olho produzem em torno de fontes intensas.",
    "technicalExplanation": "O efeito opera sobre a imagem HDR em radiância linear. Um passe de brilho isola o que excede um limiar, em geral com transição suave para evitar corte abrupto. O resultado é reduzido sucessivamente numa cadeia de níveis com metade da resolução, com desfoque em cada nível; os níveis são então ampliados e somados, produzindo um halo largo a custo baixo, pois os níveis menores têm poucos pixels. O halo é somado à cena antes do mapeamento tonal. Em imagem já limitada a [0,1] não há como separar uma lâmpada de uma parede branca, e tudo que é claro passa a brilhar.",
    "howItWorks": "Renderize a cena num alvo em ponto flutuante, extraia as regiões acima do limiar, construa a cadeia de redução com desfoque, recombine ampliando do menor nível para o maior e some à cena com uma intensidade. Limiar, raio e intensidade são os controles usuais. O exemplo executa essas etapas numa linha 1D e verifica que o halo decai com a distância ao pixel brilhante e que uma imagem sem valores acima do limiar sai inalterada.",
    "problemsSolved": [
      "Como fazer refletores, chamas e superfícies emissivas parecerem intensos numa tela SDR?",
      "Como obter um halo largo sem um desfoque caro em resolução cheia?"
    ],
    "whenToUse": [
      "Cenas HDR com fontes emissivas ou reflexos especulares acima do branco de referência.",
      "Cenas noturnas com iluminação artificial pontual."
    ],
    "whenNotToUse": [
      "Pipelines sem HDR, em que o limiar não distingue luz de superfície clara.",
      "Interfaces e texto renderizados na mesma imagem, que perdem nitidez com o halo."
    ],
    "advantages": [
      "Comunica intensidade além da faixa que a tela consegue exibir.",
      "A cadeia de níveis reduzidos torna barato um raio de desfoque grande."
    ],
    "limitations": [
      "Pixels isolados muito brilhantes cintilam entre quadros se a redução não for filtrada.",
      "Intensidade excessiva reduz contraste e lava a imagem.",
      "Vários alvos intermediários ocupam memória e largura de banda de textura."
    ],
    "applications": [
      "Refletores e iluminação noturna",
      "Fogo, faíscas e partículas emissivas",
      "Reflexos especulares de sol em água e metal"
    ],
    "technologies": [
      "Three.js UnrealBloomPass",
      "HDR render targets",
      "GLSL"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      },
      {
        "name": "postprocessing",
        "url": "https://github.com/pmndrs/postprocessing",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: bloom 1D em HDR linear — bright pass, cadeia de downsample, upsample aditivo e composição.\nconst brightPass = (row, threshold) => row.map(x => Math.max(0, x-threshold));\nconst downsample = row => Array.from({ length: row.length/2 }, (_, i) => (row[2*i]+row[2*i+1])/2);\nconst upsample = (row, size) => Array.from({ length: size }, (_, i) => {\n  const p = (i+0.5)*row.length/size-0.5, i0 = Math.floor(p), t = p-i0;\n  const at = k => row[Math.min(row.length-1, Math.max(0, k))];\n  return at(i0)*(1-t)+at(i0+1)*t;\n});\nfunction bloom(hdr, threshold, strength, levels) {\n  const mips = [brightPass(hdr, threshold)];\n  for (let i=1; i<levels; i++) mips.push(downsample(mips[i-1]));\n  let glow = mips[levels-1];\n  for (let i=levels-2; i>=0; i--) glow = upsample(glow, mips[i].length).map((x, k) => x+mips[i][k]);\n  return hdr.map((x, i) => x+strength*glow[i]/levels);\n}\nconst hdr = [0.2, 0.2, 0.2, 12, 0.2, 0.2, 0.2, 0.2];\nconst out = bloom(hdr, 1, 0.5, 3);\nconst dark = bloom(hdr.map(x => Math.min(x, 0.9)), 1, 0.5, 3);\nif (!(out[2] > hdr[2] && out[3] > out[2]) || dark.some((x, i) => x !== Math.min(hdr[i], 0.9))) throw new Error(\"Bloom inválido\");\nconsole.log(out.map(x => +x.toFixed(3)));",
    "visualDemoKey": "bloom",
    "aiKeywords": [
      "bloom",
      "bright pass threshold",
      "mip chain blur",
      "HDR glow"
    ],
    "aiCaveats": [
      "Aplicar bloom depois do mapeamento tonal faz qualquer área clara brilhar.",
      "O limiar é relativo à exposição: mudar a exposição muda o que brilha.",
      "Reduzir o número de níveis encurta o halo; não é só um ajuste de custo."
    ],
    "tags": [
      "pós-processamento",
      "hdr",
      "luz",
      "fogo"
    ],
    "references": [
      {
        "title": "UnrealBloomPass",
        "url": "https://threejs.org/docs/pages/UnrealBloomPass.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      },
      {
        "title": "three.js webgl - postprocessing - unreal bloom",
        "url": "https://threejs.org/examples/webgl_postprocessing_unreal_bloom.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Bloom para responder ao problema: Como fazer refletores, chamas e superfícies emissivas parecerem intensos numa tela SDR? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Bloom no contexto de refletores e iluminação noturna. Opere sobre um alvo HDR linear, declare limiar, joelho, número de níveis e intensidade, e some o halo antes do mapeamento tonal. Filtre a redução para evitar cintilação de pixels isolados e controle quais objetos brilham pelo valor emissivo, não por máscaras ad hoc. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  },
  {
    "slug": "anti-aliasing",
    "name": "Anti-Aliasing",
    "ptName": "Suavização de serrilhado",
    "acronym": "AA",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "summary": "Conjunto de técnicas que reduzem o serrilhado causado por amostrar a cena em um único ponto por pixel; MSAA e FXAA são as duas mais comuns em tempo real.",
    "technicalExplanation": "Uma aresta que cruza um pixel o cobre parcialmente, mas uma amostra única só responde dentro ou fora, e o resultado é a escada. MSAA guarda várias amostras de cobertura e profundidade por pixel, executa o fragment shader uma vez por primitiva e pixel, e a resolução tira a média: suaviza bordas de geometria, mas não o serrilhado gerado dentro do shader, como especular fino ou recorte por alfa, e multiplica a memória do alvo. FXAA é um único passe sobre a imagem final: detecta contraste local de luma, estima a direção da aresta e mistura ao longo dela; é barato e atinge qualquer origem de serrilhado, ao custo de borrar detalhe fino e sem informação subpixel.",
    "howItWorks": "Para MSAA, peça antialias no contexto ao desenhar direto no canvas ou use alvo multiamostrado ao renderizar fora da tela, resolvendo antes dos passes seguintes. Para FXAA, adicione o passe no fim da cadeia, depois do mapeamento tonal e da conversão de cor, pois o critério de aresta usa luma perceptual. O exemplo mede o erro de cobertura de uma aresta com uma amostra central e com quatro amostras em grade rotacionada, e implementa o teste de contraste que o FXAA usa para decidir onde atuar.",
    "problemsSolved": [
      "Como reduzir a escada em arestas de geometria sem renderizar em resolução maior?",
      "Quando preferir MSAA e quando preferir FXAA?",
      "Como manter antialiasing ao renderizar em alvos fora da tela para pós-processamento?"
    ],
    "whenToUse": [
      "MSAA: renderização direta com muitas arestas de geometria e memória disponível.",
      "FXAA: aparelhos limitados ou cadeias de pós-processamento em que alvos multiamostrados custam demais."
    ],
    "whenNotToUse": [
      "MSAA como solução para cintilação especular ou recorte por alfa: o shader continua com uma amostra.",
      "FXAA sobre texto e interface nítidos, que ficam borrados."
    ],
    "advantages": [
      "MSAA preserva nitidez de texturas, porque o shader não é reamostrado.",
      "FXAA custa um único passe e independe da complexidade da cena."
    ],
    "limitations": [
      "MSAA multiplica memória e largura de banda do alvo pelo número de amostras.",
      "FXAA borra detalhe de alta frequência e não elimina cintilação temporal.",
      "Resolver MSAA em HDR antes do mapeamento tonal pode deixar bordas de alto contraste ainda serrilhadas."
    ],
    "applications": [
      "Bordas de geometria em cenas 3D",
      "Passe final de cadeias de pós-processamento",
      "Níveis de qualidade por dispositivo"
    ],
    "technologies": [
      "WebGL2 multisampled renderbuffers",
      "Three.js FXAAPass",
      "Three.js WebGLRenderTarget.samples"
    ],
    "libraries": [
      {
        "name": "Three.js",
        "url": "https://github.com/mrdoob/three.js",
        "ecosystem": "JavaScript"
      },
      {
        "name": "postprocessing",
        "url": "https://github.com/pmndrs/postprocessing",
        "ecosystem": "JavaScript"
      }
    ],
    "codeExample": "// Node.js: cobertura de uma aresta num pixel — 1 amostra central versus MSAA 4x em grade rotacionada.\nconst inside = (x, y) => y < 0.37*x+0.21;            // semiplano coberto pelo triângulo\nconst center = [[0.5, 0.5]];\nconst rotatedGrid = [[0.375, 0.125], [0.875, 0.375], [0.125, 0.625], [0.625, 0.875]];\nconst coverage = (px, samples) => samples.filter(([sx, sy]) => inside(px+sx, sy)).length/samples.length;\nfunction exactArea(px) {                              // integral numérica da cobertura real\n  let sum = 0;\n  for (let i=0; i<1000; i++) sum += Math.min(1, Math.max(0, 0.37*(px+(i+0.5)/1000)+0.21));\n  return sum/1000;\n}\nlet error1 = 0, error4 = 0;\nfor (let px=-1; px<3; px++) {\n  error1 += Math.abs(coverage(px, center)-exactArea(px));\n  error4 += Math.abs(coverage(px, rotatedGrid)-exactArea(px));\n}\n// Critério de detecção do FXAA: contraste local de luma acima de um limiar relativo.\nconst luma = ([r, g, b]) => 0.299*r+0.587*g+0.114*b;\nconst isEdge = (lumas, relative=0.125, absolute=0.0312) =>\n  Math.max(...lumas)-Math.min(...lumas) > Math.max(absolute, Math.max(...lumas)*relative);\nif (!(error4 < error1) || !isEdge([luma([1, 1, 1]), luma([0, 0, 0])]) || isEdge([0.5, 0.51])) throw new Error(\"Antialiasing inválido\");\nconsole.log({ error1x: error1, error4x: error4 });",
    "aiKeywords": [
      "MSAA",
      "FXAA",
      "multisample resolve",
      "edge aliasing"
    ],
    "aiCaveats": [
      "A opção antialias do contexto só vale para o framebuffer padrão; alvos fora da tela precisam de amostras próprias.",
      "FXAA antes da conversão para o espaço de saída erra a detecção de arestas.",
      "Em telas de alta densidade, aumentar o device pixel ratio e aplicar AA competem pelo mesmo orçamento."
    ],
    "tags": [
      "pós-processamento",
      "renderização",
      "amostragem"
    ],
    "references": [
      {
        "title": "FXAA White Paper",
        "url": "https://developer.download.nvidia.com/assets/gamedev/files/sdk/11/FXAA_WhitePaper.pdf",
        "kind": "paper",
        "sourceName": "Timothy Lottes, NVIDIA",
        "verified": true
      },
      {
        "title": "WebGL2RenderingContext: renderbufferStorageMultisample() method",
        "url": "https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext/renderbufferStorageMultisample",
        "kind": "docs",
        "sourceName": "MDN Web Docs",
        "verified": true
      },
      {
        "title": "FXAAPass",
        "url": "https://threejs.org/docs/pages/FXAAPass.html",
        "kind": "docs",
        "sourceName": "Three.js",
        "verified": true
      }
    ],
    "editorialStatus": "verificado",
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "masteryStatus": "nao_estudado",
    "isFavorite": false,
    "aiBasicPrompt": "Use Anti-Aliasing para responder ao problema: Como reduzir a escada em arestas de geometria sem renderizar em resolução maior? Explique a escolha e entregue um exemplo executável com parâmetros identificados.",
    "aiAdvancedPrompt": "Implemente Anti-Aliasing no contexto de bordas de geometria em cenas 3D. Compare MSAA em alvo multiamostrado com FXAA como passe final, declarando número de amostras, formato do alvo e posição do passe em relação ao mapeamento tonal. Identifique que tipos de serrilhado cada técnica não resolve e meça tempo de quadro e memória nos dois casos. Declare unidades, dependências e ambiente de execução. Inclua um caso nominal e um caso limite reproduzíveis; não afirme desempenho sem medição.",
    "codeLanguage": "javascript"
  }
];
