import type { SeedConcept } from "./types";

export const CONCEPTS_PART_12: SeedConcept[] = [
  {
    "slug": "physical-sky-atmosphere",
    "name": "Physical Sky Atmosphere",
    "ptName": "Céu e Atmosfera Físicos",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Calcula a cor do céu e do sol a partir da altura solar e da densidade do ar, simulando a luz que as camadas da atmosfera espalham e absorvem.",
    "technicalExplanation": "O planeta é uma esfera (Terra: 6360 km) envolta por uma casca de ar (topo em 6460 km). Cada meio tem um perfil de altitude: Rayleigh cai com exp(-h/8 km), Mie com exp(-h/1,2 km) e o ozônio, que só absorve, segue uma tenda centrada em 25 km. A transmitância é T = exp(-∫σt ds). A cor numa direção é a integral, ao longo do raio de visão, de σs × fase × transmitância até o observador × transmitância até o sol, mais o espalhamento múltiplo. Bruneton pré-computa essas integrais em tabelas. Hillaire usa LUTs pequenas e baratas de refazer, então a atmosfera pode mudar em tempo real.",
    "howItWorks": "1) LUT de transmitância: para cada altitude e ângulo zenital, integra a extinção até o topo (256×64 no artigo de Hillaire). 2) LUT de espalhamento múltiplo (32×32). 3) Sky-view LUT: o céu em latitude e longitude, com mais texels no horizonte. 4) Volume de perspectiva aérea para a geometria. 5) O disco solar é composto depois. Exemplo vertical: no nível do mar, T em RGB ≈ (0,94; 0,86; 0,76). No horizonte cai para ≈ (0,07; 0,006; 0,00003), e o sol fica vermelho.",
    "problemsSolved": [
      "Como fazer o céu mudar de azul para laranja sozinho quando o sol desce?",
      "Como manter a cor do sol, do céu e da névoa distante coerentes em um ciclo de dia e noite?",
      "Como mostrar a atmosfera vista tanto do chão quanto do espaço?"
    ],
    "whenToUse": [
      "Cenas externas com ciclo de dia e noite ou hora do dia ajustável.",
      "Mundos grandes, voo ou vistas planetárias.",
      "Visualização arquitetônica que precisa de sol e céu coerentes com o ângulo solar."
    ],
    "whenNotToUse": [
      "Céu estilizado ou fixo, em que um gradiente ou HDRI resolve.",
      "Cenas internas sem céu visível nem luz externa relevante.",
      "Céu totalmente encoberto, que pede modelo de nuvens ou um céu medido."
    ],
    "advantages": [
      "A altura do sol define a cor do céu e a luz direta de forma consistente.",
      "Parâmetros físicos permitem criar outras atmosferas.",
      "Com LUTs, o custo por pixel fica baixo."
    ],
    "limitations": [
      "O modelo de céu limpo não inclui nuvens. Elas precisam de outro sistema.",
      "Três canais RGB aproximam o espectro e desviam a cor em atmosferas densas ou com sol baixo.",
      "Misturar metros e quilômetros nos coeficientes erra a profundidade óptica por 1000 vezes.",
      "Perto do solo, raio em float32 na escala do planeta perde precisão e gera faixas no horizonte."
    ],
    "applications": [
      "Jogos de mundo aberto com ciclo de dia e noite.",
      "Simuladores de voo e visualização planetária.",
      "Visualização arquitetônica com sistema Sun & Sky.",
      "Cinema e produção virtual em ambientes externos."
    ],
    "visualDemoKey": "atmosphere",
    "aiBasicPrompt": "Implemente um céu físico com espalhamento de Rayleigh e Mie. Entrada: direção do sol e direção de visão. Saída: radiância HDR em RGB linear. O céu deve ser azul com o sol alto e avermelhado perto do horizonte.",
    "aiAdvancedPrompt": "Implemente a atmosfera de Hillaire 2020: solo em 6360 km, topo em 6460 km, escalas de 8 km (Rayleigh) e 1,2 km (Mie), ozônio em tenda em 25 km. Gere LUT de transmitância 256×64, multiespalhamento 32×32, sky-view 200×100 e perspectiva aérea 32×32×32. Recalcule cada LUT só quando suas entradas mudarem. Saída em HDR linear com tone mapping no fim. Teste: transmitância vertical do solo ≈ (0,94; 0,86; 0,76).",
    "aiCaveats": [
      "Confira a unidade: os coeficientes usuais estão em 1e-6 por metro, e as distâncias do modelo, em km.",
      "Não aplique gama nas LUTs nem use textura de 8 bits para radiância.",
      "Teste raios que batem no solo: sem essa interseção, o sol ilumina o ar através do planeta.",
      "Libere render targets e texturas das LUTs ao destruir o céu."
    ],
    "technologies": [
      "WebGPU",
      "WebGL2",
      "GLSL",
      "HLSL"
    ],
    "libraries": [
      {
        "name": "Precomputed Atmospheric Scattering (Bruneton)",
        "ecosystem": "C++/GLSL",
        "url": "https://ebruneton.github.io/precomputed_atmospheric_scattering"
      },
      {
        "name": "AtmosphereRenderer",
        "ecosystem": "C++/DirectX 11",
        "url": "https://github.com/AirGuanZ/AtmosphereRenderer"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "const Rg = 6360, Rt = 6460; // km\nconst ray = [5.802, 13.558, 33.1];   // espalhamento, 1e-3 por km\nconst ozo = [0.650, 1.881, 0.085];   // absorção, 1e-3 por km\nconst mie = 3.996 + 4.40;            // extinção, 1e-3 por km\n\n// T do solo ao topo; mu = cosseno do ângulo com o zênite (mu >= 0)\nfunction transmittance(mu, steps = 500) {\n  const tMax = -Rg * mu + Math.sqrt(Rg * Rg * (mu * mu - 1) + Rt * Rt);\n  const dt = tMax / steps;\n  const tau = [0, 0, 0];\n  for (let i = 0; i < steps; i++) {\n    const t = (i + 0.5) * dt;\n    const h = Math.sqrt(Rg * Rg + t * t + 2 * Rg * mu * t) - Rg;\n    const dR = Math.exp(-h / 8), dM = Math.exp(-h / 1.2);\n    const dO = Math.max(0, 1 - Math.abs(h - 25) / 15);\n    for (let c = 0; c < 3; c++) {\n      tau[c] += (ray[c] * dR + mie * dM + ozo[c] * dO) * 1e-3 * dt;\n    }\n  }\n  return tau.map((x) => Math.exp(-x));\n}\n\nconst noon = transmittance(1);\nconst sunset = transmittance(0);\nconsole.assert(Math.abs(noon[2] - 0.759) < 0.005, \"azul no zênite\");\nconsole.assert(sunset[0] > 20 * sunset[2], \"sol baixo fica vermelho\");\nconsole.log(noon.map((x) => x.toFixed(3)), sunset.map((x) => x.toFixed(4)));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "physical sun and sky",
      "Bruneton",
      "transmittance LUT",
      "Hillaire",
      "sky-view LUT",
      "multiple scattering",
      "aerial perspective"
    ],
    "tags": [
      "atmosfera",
      "renderização",
      "iluminação",
      "óptica",
      "shaders",
      "gpu"
    ],
    "references": [
      {
        "title": "A Scalable and Production Ready Sky and Atmosphere Rendering Technique",
        "url": "https://sebh.github.io/publications/egsr2020.pdf",
        "kind": "paper",
        "sourceName": "Sébastien Hillaire, EGSR 2020",
        "verified": true
      },
      {
        "title": "Precomputed Atmospheric Scattering: a New Implementation",
        "url": "https://ebruneton.github.io/precomputed_atmospheric_scattering",
        "kind": "docs",
        "sourceName": "Eric Bruneton",
        "verified": true
      },
      {
        "title": "Precomputed Atmospheric Scattering",
        "url": "https://diglib.eg.org/items/0af15b7c-795a-4cca-97d3-4cc9b99126e4",
        "kind": "paper",
        "sourceName": "Bruneton e Neyret, Eurographics Digital Library",
        "verified": true
      }
    ]
  },
  {
    "slug": "rayleigh-scattering",
    "name": "Rayleigh Scattering",
    "ptName": "Espalhamento Rayleigh",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "fenomeno_fisico",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Espalhamento da luz por moléculas muito menores que o comprimento de onda. Cresce com λ⁻⁴, o que deixa o céu azul e o sol baixo avermelhado.",
    "technicalExplanation": "Vale quando a partícula é muito menor que o comprimento de onda, como N₂ e O₂ diante da luz visível. O coeficiente de espalhamento segue β(λ) = β₀ · λ⁻⁴ e cai com a altitude junto com a densidade: β(λ, h) = β(λ, 0) · exp(-h / H), com H ≈ 8 km. Ao nível do mar, para 680, 550 e 440 nm, β ≈ 5,8, 13,6 e 33,1 × 10⁻⁶ m⁻¹. A direção segue a fase P(θ) = 3/(16π) · (1 + cos²θ), simétrica para frente e para trás, com metade da intensidade a 90°. O ar puro quase não absorve, então a extinção Rayleigh é igual ao espalhamento. A luz direta que sobra é T = exp(-τ), onde τ é a integral de β ao longo do caminho.",
    "howItWorks": "1. Para cada ponto do raio de visão, calcule a densidade exp(-h / H).\n2. Integre a densidade no caminho do sol até o ponto e do ponto até a câmera.\n3. Multiplique por β de cada canal e aplique exp(-τ).\n4. Some luz do sol × transmitância × β × densidade × fase × passo.\nExemplo: na vertical, τ = β · H, cerca de 0,046 no vermelho e 0,265 no azul, e passam 95% e 77%. Com o sol no horizonte o caminho é cerca de 38 vezes maior: passam 17% do vermelho e 0,004% do azul.",
    "problemsSolved": [
      "Como fazer o céu ficar azul de dia e laranja no pôr do sol sem pintar gradientes à mão?",
      "Por que montanhas distantes ficam azuladas e como reproduzir isso?"
    ],
    "whenToUse": [
      "Céu físico com ciclo de dia e noite, onde a cor deve responder à altura do sol.",
      "Cenas com horizonte distante, voo ou vista do espaço.",
      "Cor da luz direta do sol calculada a partir da elevação."
    ],
    "whenNotToUse": [
      "Céu fixo e estilizado, em que um gradiente ou cubemap resolve com menos custo.",
      "Gotas de nuvem, neblina ou fumaça: as partículas são grandes e pedem Mie ou outro modelo.",
      "Interiores e cenas curtas, onde o efeito do ar é imperceptível."
    ],
    "advantages": [
      "Gera cores de dia e de entardecer com poucos parâmetros físicos.",
      "Coeficientes e fase têm forma fechada e custam pouco por amostra.",
      "A mesma integral serve para céu, perspectiva aérea e cor do sol."
    ],
    "limitations": [
      "Só com espalhamento simples o céu fica escuro demais no crepúsculo; faltam as ordens múltiplas.",
      "β está em 1/m. Usar distâncias em unidades de cena sem converter apaga o efeito ou satura tudo.",
      "Três comprimentos de onda em RGB aproximam o espectro e podem desviar a cor, sobretudo no horizonte.",
      "A integração por ray marching custa passos de visão × passos de luz por pixel sem tabelas pré-calculadas."
    ],
    "applications": [
      "Céu dinâmico em jogos de mundo aberto.",
      "Simuladores de voo e globos terrestres.",
      "Perspectiva aérea em terrenos extensos.",
      "Visualização de planetas com atmosferas diferentes."
    ],
    "technologies": [
      "GLSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "precomputed_atmospheric_scattering",
        "ecosystem": "C++/GLSL",
        "url": "https://ebruneton.github.io/precomputed_atmospheric_scattering/atmosphere/functions.glsl"
      }
    ],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Rayleigh no nível do mar: beta = k * lambda^-4 (lambda em micrômetros)\nconst K = 1.24062e-6; // 1/m\nconst H = 8000; // altura de escala em metros\nconst wavelengths = [0.68, 0.55, 0.44]; // R, G, B\n\nconst beta = wavelengths.map((l) => K * Math.pow(l, -4));\n\n// Transmitância de Beer-Lambert para uma massa de ar relativa ao zênite\nfunction transmittance(airMass) {\n  return beta.map((b) => Math.exp(-b * H * airMass));\n}\n\n// Função de fase: integra 1 sobre a esfera\nfunction phase(cosTheta) {\n  return (3 / (16 * Math.PI)) * (1 + cosTheta * cosTheta);\n}\n\nconst zenith = transmittance(1);\nconst horizon = transmittance(38);\n\nconsole.assert(Math.abs(beta[2] - 33.1e-6) < 0.1e-6, 'beta azul');\nconsole.assert(Math.abs(beta[2] / beta[0] - 5.7) < 0.01, 'razão azul/vermelho');\nconsole.assert(horizon[0] > 1000 * horizon[2], 'sol baixo fica vermelho');\nconsole.assert(Math.abs(phase(1) / phase(0) - 2) < 1e-12, 'fase');\n\nconsole.log({ beta, zenith, horizon });",
    "codeLanguage": "javascript",
    "visualDemoKey": "atmosphere",
    "aiBasicPrompt": "Escreva um fragment shader de céu com espalhamento Rayleigh. Entradas: direção de visão e direção do sol. Saída: radiância RGB linear. Use β = (5.8, 13.6, 33.1)e-6 m⁻¹ e H = 8000 m. Critério: zênite azul ao meio-dia e horizonte avermelhado com o sol a 1°.",
    "aiAdvancedPrompt": "Implemente Rayleigh com espalhamento simples em um shader, em uma casca esférica com raio do planeta 6360 km e topo 6420 km. Entradas: posição da câmera em metros, direção de visão, direção e irradiância do sol. Parâmetros: β = (5.8, 13.6, 33.1)e-6 m⁻¹, H = 8000 m, 16 passos de visão e 8 de luz. Use fase 3/(16π)(1+cos²θ), transmitância nos dois trechos e sombra do planeta. Saídas: radiância HDR linear e transmitância da câmera. Critério: com o sol no zênite o canal azul supera o vermelho; com o sol a 1° a transmitância solar no nível do mar tem vermelho maior que azul; com a visão a 10° ou mais acima do horizonte, dobrar os passos muda o resultado em menos de 5%.",
    "aiKeywords": [
      "rayleigh scattering",
      "molecular scattering",
      "lambda^-4",
      "atmospheric scattering",
      "phase function",
      "optical depth",
      "sky rendering"
    ],
    "aiCaveats": [
      "Confira as unidades: β em 1/m exige posições e altitudes em metros.",
      "Não aplique a função de fase na transmitância, só na luz espalhada para a câmera.",
      "Teste a interseção do raio de luz com o planeta, senão o céu continua claro à noite.",
      "Calcule em espaço linear HDR e aplique exposição e tone mapping no fim."
    ],
    "tags": [
      "atmosfera",
      "luz",
      "óptica",
      "renderização",
      "shaders",
      "física"
    ],
    "references": [
      {
        "title": "Chapter 16. Accurate Atmospheric Scattering (GPU Gems 2)",
        "url": "https://developer.nvidia.com/gpugems/GPUGems2/gpugems2_chapter16.html",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "Precomputed Atmospheric Scattering (Bruneton e Neyret, 2008)",
        "url": "https://diglib.eg.org/items/0af15b7c-795a-4cca-97d3-4cc9b99126e4",
        "kind": "paper",
        "sourceName": "Eurographics Digital Library",
        "verified": true
      },
      {
        "title": "Precomputed Atmospheric Scattering: demo.cc",
        "url": "https://ebruneton.github.io/precomputed_atmospheric_scattering/atmosphere/demo/demo.cc.html",
        "kind": "docs",
        "sourceName": "Eric Bruneton",
        "verified": true
      }
    ]
  },
  {
    "slug": "mie-scattering",
    "name": "Mie Scattering",
    "ptName": "Espalhamento Mie",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "fenomeno_fisico",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Espalhamento da luz por partículas de tamanho próximo ou maior que o comprimento de onda, forte para a frente. Gera o halo claro em volta do sol e a névoa esbranquiçada.",
    "technicalExplanation": "A teoria de Mie resolve as equações de Maxwell para uma esfera homogênea. O parâmetro de tamanho x = 2πr/λ define o regime: com x muito menor que 1 vale Rayleigh; com x perto de 1 ou maior, o lobo se concentra para a frente e a cor depende pouco de λ em aerossóis de tamanhos variados. Gotas, poeira e outros aerossóis caem nesse caso. A solução exata é uma série cara e oscilante, então o tempo real usa uma função de fase aproximada. A de Henyey-Greenstein é p(θ) = (1 - g²) / (4π (1 + g² - 2g cosθ)^1.5), com g entre -1 e 1 igual ao cosseno médio do ângulo. Ela integra 1 na esfera: só distribui a direção. A quantidade de luz vem dos coeficientes de espalhamento e de extinção.",
    "howItWorks": "Em cada amostra do raio da câmera: 1) lê a densidade de aerossóis, que no céu costuma cair exponencialmente com a altitude; 2) calcula cosθ entre o raio de visão e a direção até o sol; 3) avalia a fase; 4) multiplica por coeficiente de espalhamento, luz do sol que chega ao ponto e transmitância até a câmera; 5) acumula vezes o passo. Com g = 0.76, a fase vale cerca de 2.43 olhando para o sol, 0.017 a 90 graus e 0.0062 de costas. A razão frente/costas é perto de 394, e por isso surge o brilho ao redor do sol.",
    "problemsSolved": [
      "Como desenhar o brilho esbranquiçado em volta do sol num céu procedural?",
      "Por que os faróis na neblina brilham muito mais quando vêm na minha direção?",
      "Como fazer poeira e névoa acenderem contra a luz?"
    ],
    "whenToUse": [
      "Céu físico com auréola solar e horizonte enevoado.",
      "Neblina volumétrica, poeira, fumaça e feixes de luz vistos contra a fonte.",
      "Nuvens, combinando mais de um lobo para ter borda prateada e algum retorno."
    ],
    "whenNotToUse": [
      "Ar limpo e partículas moleculares: o azul do céu pede Rayleigh.",
      "Arco-íris, glória ou halo de 22 graus: Henyey-Greenstein não os produz, e o halo de 22 graus vem de cristais de gelo.",
      "Névoa estilizada sem dependência da direção do sol, em que um fog por distância basta."
    ],
    "advantages": [
      "Um só parâmetro g controla a largura do lobo.",
      "Poucas operações por amostra na forma analítica.",
      "Henyey-Greenstein permite amostrar direções por inversão fechada em path tracing."
    ],
    "limitations": [
      "Henyey-Greenstein erra o pico frontal estreito e o retroespalhamento de gotas reais.",
      "Com g perto de 1 o pico fica muito alto e gera fireflies ou estouro em HDR sem clamp ou tone mapping.",
      "Coeficientes têm unidade de inverso de distância: usar valores por metro numa cena em quilômetros erra a densidade por 1000.",
      "O modelo de espalhamento único escurece nuvens e neblina densas."
    ],
    "applications": [
      "Céu e atmosfera em motores de jogo.",
      "Neblina e iluminação volumétrica.",
      "Nuvens em tempo real.",
      "Simulação de visibilidade com poeira e neblina."
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "Unreal Engine"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "WGSL",
      "HLSL"
    ],
    "codeExample": "// Fase de Henyey-Greenstein: densidade por esterradiano\nfunction phaseHG(cosTheta, g) {\n  const d = 1 + g * g - 2 * g * cosTheta;\n  return (1 - g * g) / (4 * Math.PI * d * Math.sqrt(d));\n}\n\n// Integra na esfera: 2*PI * soma de p(mu) * dmu\nfunction integrate(g, steps, weight) {\n  const dmu = 2 / steps;\n  let sum = 0;\n  for (let i = 0; i < steps; i++) {\n    const mu = -1 + (i + 0.5) * dmu;\n    sum += phaseHG(mu, g) * weight(mu) * dmu;\n  }\n  return 2 * Math.PI * sum;\n}\n\nconst g = 0.76;\nconst total = integrate(g, 20000, () => 1);\nconst meanCos = integrate(g, 20000, (mu) => mu);\nconst ratio = phaseHG(1, g) / phaseHG(-1, g);\n\nconsole.assert(Math.abs(total - 1) < 1e-4, \"a fase deve integrar 1\");\nconsole.assert(Math.abs(meanCos - g) < 1e-4, \"cosseno medio deve ser g\");\nconsole.assert(Math.abs(ratio - 394.4) < 0.1, \"razao frente/costas\");\nconsole.log(total.toFixed(4), meanCos.toFixed(4), ratio.toFixed(1));",
    "codeLanguage": "javascript",
    "visualDemoKey": "atmosphere",
    "aiBasicPrompt": "Escreva uma função GLSL phaseHG(cosTheta, g) para Henyey-Greenstein, normalizada em 1/(4π), e use-a num fog com halo em volta do sol. Entradas: direção de visão e direção até o sol normalizadas. Critério: com g = 0 o resultado é constante em todas as direções.",
    "aiAdvancedPrompt": "Implemente num fragment shader o espalhamento único de aerossóis por ray marching. Entradas: raio da câmera, direção até o sol, irradiância solar, coeficientes de espalhamento e extinção por metro, escala de altura, g e número de passos. Saídas: radiância espalhada e transmitância. Use densidade exponencial com a altitude, fase de Henyey-Greenstein, transmitância até o sol por amostra e limite a distância pelo depth da cena. Critérios: a fase integra 1 na esfera com erro menor que 0.1%; g = 0 não muda com a direção; dobrar os passos altera o pixel em menos de 2%.",
    "aiKeywords": [
      "Mie scattering",
      "Henyey-Greenstein",
      "forward scattering",
      "aerosols",
      "phase function",
      "anisotropy g",
      "single scattering",
      "Cornette-Shanks"
    ],
    "aiCaveats": [
      "Confira o sinal de cosθ: com o raio saindo da câmera e o vetor apontando para o sol, o pico fica em cosθ = 1. Trocar um vetor joga o halo para o lado oposto.",
      "Não multiplique a fase por λ^-4; essa dependência é de Rayleigh.",
      "Separe extinção de espalhamento: aerossóis também absorvem.",
      "Aplique a fase só ao termo espalhado, nunca à transmitância."
    ],
    "tags": [
      "atmosfera",
      "luz",
      "óptica",
      "renderização",
      "física",
      "shaders"
    ],
    "references": [
      {
        "title": "An Approximate Mie Scattering Function for Fog and Cloud Rendering",
        "url": "https://research.nvidia.com/publication/2023-08_approximate-mie-scattering-function-fog-and-cloud-rendering",
        "kind": "paper",
        "sourceName": "NVIDIA Research",
        "verified": true
      },
      {
        "title": "A Scalable and Production Ready Sky and Atmosphere Rendering Technique",
        "url": "https://diglib.eg.org/handle/10.1111/cgf14050",
        "kind": "paper",
        "sourceName": "Eurographics Digital Library",
        "verified": true
      }
    ]
  },
  {
    "slug": "aerial-perspective",
    "name": "Aerial Perspective",
    "ptName": "Perspectiva Aérea",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Mistura a cor de objetos distantes com a luz espalhada pelo ar: quanto maior o caminho, menor o contraste e mais a superfície se aproxima da cor do céu naquela direção.",
    "technicalExplanation": "O ar entre a câmera e a superfície faz duas coisas. Ele atenua a luz que sai da superfície (transmitância T) e soma luz do sol e do céu espalhada em direção à câmera (in-scattering S). O resultado, por canal RGB e em cor linear, é L = L0 * T + S. A transmitância é T = exp(-τ), onde τ é a extinção integrada ao longo do raio. Em um meio homogêneo, τ = β * d e S = Lar * (1 - T), com Lar igual à cor do ar em distância infinita. A invariante: com d = 0 o objeto não muda, e com d grande sobra só Lar. O espalhamento Rayleigh tem β maior no azul, por isso montanhas distantes ficam azuladas. Na atmosfera real, a densidade cai com a altitude e S depende do ângulo com o sol, o que exige integrar ao longo do raio ou consultar tabelas pré-calculadas.",
    "howItWorks": "1. Reconstrua a distância d em metros da câmera até o pixel a partir do depth. 2. Calcule T = exp(-β * d) por canal. Com β de Rayleigh ao nível do mar (5,8; 13,6; 33,1) * 10⁻⁶ por metro e d = 10 km, T ≈ (0,94; 0,87; 0,72). 3. Calcule a cor final = cor * T + Lar * (1 - T). Uma rocha preta recebe 6% do vermelho, 13% do verde e 28% do azul de Lar. 4. Para um céu físico, Hillaire grava S e T em uma textura 3D alinhada ao frustum (32 x 32 x 32 por padrão, cobrindo 32 km) e a aplica depois da iluminação.",
    "problemsSolved": [
      "Como fazer montanhas distantes parecerem realmente longe?",
      "Como evitar que o terreno no horizonte pareça recortado e colado sobre o céu?",
      "Como fazer a cor da paisagem distante acompanhar o pôr do sol?"
    ],
    "whenToUse": [
      "Cenas externas com quilômetros de visibilidade, como terrenos, cidades e voo",
      "Céu dinâmico em que o horizonte e a geometria precisam mudar juntos",
      "Quando a escala das montanhas precisa ser lida sem referências próximas"
    ],
    "whenNotToUse": [
      "Interiores e cenas com poucas dezenas de metros, onde o efeito com ar limpo é imperceptível",
      "Neblina local com forma própria e sombras, que pede névoa volumétrica",
      "Visualização técnica em que as cores precisam ser lidas sem alteração"
    ],
    "advantages": [
      "Dá indicação de distância e escala com poucas operações por pixel no modelo homogêneo",
      "Une a geometria ao céu quando ambos usam os mesmos parâmetros atmosféricos",
      "Uma tabela 3D de baixa resolução evita ray marching completo em cada pixel"
    ],
    "limitations": [
      "O modelo homogêneo ignora a queda de densidade com a altitude e erra quando a câmera sobe muito",
      "Misturar com uma cor fixa não reproduz o halo perto do sol nem a mudança de cor conforme a direção",
      "Uma tabela 3D de 32 fatias perde precisão quando o ar é denso e a mudança acontece perto da câmera",
      "Aplicar o efeito também no pixel de céu conta a atmosfera duas vezes"
    ],
    "applications": [
      "Terrenos de mundo aberto",
      "Simuladores de voo",
      "Visualização geográfica e de cidades",
      "Matte painting e composição de cinema",
      "Fundos de paisagem em jogos"
    ],
    "aiBasicPrompt": "Adicione perspectiva aérea ao meu shader. Entradas: cor linear da superfície, distância em metros, β por canal e cor do ar no horizonte. Saída: cor * T + corAr * (1 - T), com T = exp(-β * d), antes do tone mapping. Critério: com d = 0 a cor não muda e com d muito grande ela iguala a cor do ar.",
    "aiAdvancedPrompt": "Implemente perspectiva aérea baseada em atmosfera física como um passe após a iluminação. Entradas: depth, matrizes de câmera, direção do sol, raio do planeta e coeficientes de Rayleigh e Mie por km ou por metro, com a unidade declarada. Gere uma textura 3D alinhada ao frustum, 32 x 32 x 32 cobrindo 32 km, com in-scattering em RGB e transmitância média em A, integrando a densidade exponencial por altitude. Componha cor * A + RGB em HDR linear e não altere pixels de céu. Critérios: profundidade zero não muda a cor, transmitância nunca cresce com a distância e não há emenda visível no horizonte.",
    "aiCaveats": [
      "Confira as unidades: β em 1/m com distância em km erra o efeito por um fator de mil",
      "Use a distância ao longo do raio, e não o depth linear do eixo da câmera, que varia nas bordas da tela",
      "Componha em cor linear HDR antes do tone mapping",
      "Uma única transmitância média no canal alfa perde a diferença de atenuação entre R, G e B"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "HLSL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "HLSL"
    ],
    "codeExample": "const beta = [5.802e-6, 13.558e-6, 33.1e-6]; // Rayleigh, 1/m\nconst air = [0.35, 0.55, 0.9]; // cor linear do ar no horizonte\n\nfunction aerialPerspective(color, distance) {\n  return color.map((c, i) => {\n    const t = Math.exp(-beta[i] * distance);\n    return c * t + air[i] * (1 - t);\n  });\n}\n\nconst rock = [0, 0, 0];\nconst near = aerialPerspective(rock, 0);\nconst far = aerialPerspective(rock, 10000);\nconst veryFar = aerialPerspective(rock, 1e7);\n\nconsole.assert(near.every((v) => v === 0), \"d = 0 não muda a cor\");\nconsole.assert(Math.abs(far[2] - 0.9 * 0.282) < 0.001, \"azul a 10 km\");\nconsole.assert(veryFar.every((v, i) => Math.abs(v - air[i]) < 1e-9), \"limite = ar\");\nconsole.log(far.map((v) => v.toFixed(3)));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "aerial perspective",
      "atmospheric perspective",
      "in-scattering",
      "transmittance",
      "Rayleigh",
      "distance haze",
      "froxel LUT"
    ],
    "tags": [
      "atmosfera",
      "renderização",
      "luz",
      "terrenos",
      "óptica",
      "shaders"
    ],
    "references": [
      {
        "title": "A Scalable and Production Ready Sky and Atmosphere Rendering Technique",
        "url": "https://diglib.eg.org/handle/10.1111/cgf14050",
        "kind": "paper",
        "sourceName": "Eurographics Digital Library",
        "verified": true
      },
      {
        "title": "A Practical Analytic Model for Daylight",
        "url": "https://history.siggraph.org/?p=116371",
        "kind": "paper",
        "sourceName": "ACM SIGGRAPH History Archives",
        "verified": true
      }
    ]
  },
  {
    "slug": "height-fog",
    "name": "Height Fog",
    "ptName": "Névoa por altura",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Névoa cuja densidade depende da altitude: cresce linearmente abaixo de um topo definido e zera acima dele, cobrindo vales e deixando o alto limpo.",
    "technicalExplanation": "A densidade é uma função da altura: rho(y) = k * max(H - y, 0), com H no topo da camada e k em 1/m² se y está em metros. O que encobre o pixel é a espessura óptica tau, a integral de rho no segmento entre câmera e superfície, e a transmitância é T = exp(-tau). Como y varia linearmente no raio e rho é linear por partes, a integral tem forma fechada: tau = L * (F(d1) - F(d0)) / (d1 - d0), com d = H - y e F(d) = max(d, 0)² / 2. O custo é constante por pixel, sem ray marching. Aqui linear descreve o perfil de densidade em altura. A névoa linear das APIs antigas é outra coisa: interpola o fator pela distância.",
    "howItWorks": "1. Reconstrua a posição do ponto em espaço de mundo. 2. Calcule d0 = H - yCâmera, d1 = H - yPonto e o comprimento L do raio. 3. Tire a média de max(d, 0) entre d0 e d1; se d0 ≈ d1, use max(d0, 0). 4. Calcule tau = k * média * L. 5. Misture: cor = cena * T + corNévoa * (1 - T). Exemplo: H = 100 m, k = 0,00002, câmera a 150 m, ponto a 50 m e L = 1000 m. A média é 12,5 m, tau = 0,25 e T ≈ 0,78, cerca de 22% de névoa.",
    "problemsSolved": [
      "Como deixar neblina nos vales sem apagar o topo das montanhas?",
      "Como manter a névoa abaixo da câmera quando ela sobe além do topo, sem renderizar um volume?",
      "Como dar profundidade a um terreno sem que tudo na mesma distância fique igualmente cinza?"
    ],
    "whenToUse": [
      "Camada baixa de neblina com topo claro, em cenas externas grandes",
      "Orçamento de GPU que não comporta névoa volumétrica",
      "Direção de arte que pede um limite de altura controlável"
    ],
    "whenNotToUse": [
      "Névoa com feixes de luz e sombras dentro dela: use névoa volumétrica",
      "Bancos de névoa locais, com forma e movimento próprios",
      "Atmosfera em escala planetária, em que a densidade decai exponencialmente com a altitude"
    ],
    "advantages": [
      "Integral exata em poucas operações por pixel",
      "Sem ruído nem banding de amostragem",
      "Topo e ganho de densidade são fáceis de ajustar"
    ],
    "limitations": [
      "Pico acima de H só fica limpo se o raio não cruzar a camada: visto do vale, ele recebe névoa",
      "A densidade cresce sem teto para baixo; abismos saturam em cor sólida",
      "Camada plana e infinita no horizontal, sem relevo nem redemoinhos",
      "Sem tratamento próprio, o céu (profundidade no far plane) e objetos transparentes ficam incoerentes com o resto"
    ],
    "applications": [
      "Neblina matinal em vales de jogos de mundo aberto",
      "Fossos e pântanos em fases de jogos",
      "Visualização de terrenos e maquetes com leitura de altitude",
      "Cenas estilizadas com base dos prédios esmaecida"
    ],
    "technologies": [
      "GLSL",
      "WGSL",
      "HLSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Three.js (TSL fog)",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/TSL.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL",
      "HLSL"
    ],
    "codeExample": "// Névoa com densidade linear abaixo do topo H: k * max(H - y, 0)\nconst H = 100;     // topo da camada, em metros\nconst k = 0.00002; // ganho de densidade, em 1/m²\n\nfunction opticalDepth(camY, pointY, length) {\n  const d0 = H - camY;   // profundidade da câmera abaixo do topo\n  const d1 = H - pointY; // profundidade do ponto abaixo do topo\n  const F = (d) => 0.5 * Math.max(d, 0) ** 2; // primitiva de max(d, 0)\n  const mean = Math.abs(d1 - d0) < 1e-3\n    ? Math.max(0.5 * (d0 + d1), 0) // raio quase horizontal\n    : (F(d1) - F(d0)) / (d1 - d0);\n  return k * mean * length;\n}\n\nconst fogAmount = (camY, pointY, length) =>\n  1 - Math.exp(-opticalDepth(camY, pointY, length));\n\nconst slope = fogAmount(150, 50, 1000);\nconst valley = fogAmount(150, 0, 1000);\nconst peak = fogAmount(150, 150, 1000);\n\nconsole.assert(Math.abs(opticalDepth(150, 50, 1000) - 0.25) < 1e-9);\nconsole.assert(peak === 0 && valley > slope);\nconsole.log(slope.toFixed(3), valley.toFixed(3), peak);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione height fog com densidade linear: zero acima da altura H e crescente abaixo, com ganho k. Calcule a integral analítica no raio câmera-fragmento. Exponha H, k e a cor. Critério: com a câmera acima de H, um ponto também acima de H fica sem névoa.",
    "aiAdvancedPrompt": "Implemente um shader de névoa por altura. Entradas: posição da câmera e do fragmento em espaço de mundo (Y para cima, metros), H, k (1/m²) e cor linear. Densidade rho(y) = k * max(H - y, 0). Calcule tau = L * média de max(H - y, 0) no segmento, em forma fechada com F(d) = max(d,0)²/2, e trate raios quase horizontais sem dividir por zero. Saída: mix(cena, cor, 1 - exp(-tau)) antes do tone mapping. Defina o comportamento do céu. Critério: compare com integração numérica de 1000 passos, com erro abaixo de 0,001, inclusive cruzando H.",
    "aiKeywords": [
      "ground fog",
      "layered fog",
      "height fog",
      "halfspace fog",
      "linear density fog",
      "analytic fog",
      "optical depth"
    ],
    "aiCaveats": [
      "Usar a altura em view space faz a névoa girar junto com a câmera",
      "Usar a profundidade Z no lugar do comprimento do raio faz a névoa mudar nas bordas da tela",
      "Avaliar a densidade só no fragmento erra quando o raio entra ou sai da camada",
      "k depende da unidade da cena: trocar metros por centímetros exige dividir k por 10000"
    ],
    "tags": [
      "atmosfera",
      "renderização",
      "shaders",
      "terrenos",
      "performance"
    ],
    "references": [
      {
        "title": "Unified Distance Formulas for Halfspace Fog",
        "url": "https://www.terathon.com/lengyel/Lengyel-UnifiedFog.pdf",
        "kind": "paper",
        "sourceName": "Eric Lengyel, Journal of Graphics Tools",
        "verified": true
      },
      {
        "title": "Analytic Fog Density",
        "url": "https://blog.demofox.org/2014/06/22/analytic-fog-density/",
        "kind": "article",
        "sourceName": "The blog at the bottom of the sea (demofox)",
        "verified": true
      },
      {
        "title": "Nonlinear-density Halfspace Fog",
        "url": "https://jwwalker.com/pages/halfspace-fog.html",
        "kind": "article",
        "sourceName": "James W. Walker",
        "verified": true
      }
    ]
  },
  {
    "slug": "exponential-height-fog",
    "name": "Exponential Height Fog",
    "ptName": "Névoa exponencial por altura",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Névoa cuja densidade cai exponencialmente com a altura. A integral ao longo do raio tem forma fechada, então cada pixel custa poucas operações e dispensa ray marching.",
    "technicalExplanation": "A densidade é d(y) = a·e^(-b·y): a é a densidade em y = 0 e b é a queda por unidade de altura. Para um raio de origem o, direção unitária r e comprimento t, a profundidade óptica é a integral de d ao longo dele: tau = a·e^(-b·o.y)·(1 - e^(-b·r.y·t)) / (b·r.y). A transmitância é T = e^(-tau) e a cor final é cena·T + corNevoa·(1 - T). Quando r.y tende a 0, a expressão vira a·e^(-b·o.y)·t, e o código precisa tratar esse limite para não dividir por zero. Vale para um meio de cor constante, sem sombras nem variação horizontal. O custo é fixo, independente da distância.",
    "howItWorks": "1) Reconstrua a posição de mundo do pixel a partir da profundidade. 2) Calcule o raio da câmera até ela: t e r. 3) Avalie tau pela fórmula fechada. 4) Misture a cor da cena com a da névoa usando T = e^(-tau). Exemplo: a = 0,02 por metro, b = 0,1 por metro, câmera a 10 m, ponto no chão a 200 m (r.y = -0,05). A densidade na câmera é 0,00736, o fator da altura é 1,718 e tau ≈ 2,53. T ≈ 0,08, ou seja, 92% de névoa. Um raio horizontal de 200 m a 10 m daria tau ≈ 1,47 e 77%.",
    "problemsSolved": [
      "Como faço a névoa se acumular nos vales e deixar os picos visíveis?",
      "Como deixar a névoa mudar suavemente quando a câmera sobe ou desce, sem marchar o raio?"
    ],
    "whenToUse": [
      "Cenas externas com terreno de relevo variado vistas a longa distância",
      "Orçamento de GPU apertado que não comporta névoa volumétrica",
      "Base global de névoa por baixo de um efeito volumétrico local"
    ],
    "whenNotToUse": [
      "Quando a névoa precisa receber sombras ou feixes de luz",
      "Fumaça, bancos de névoa ou volumes com forma e movimento próprios",
      "Planetas vistos de longe, onde a altura é radial e não o eixo y"
    ],
    "advantages": [
      "Custo constante por pixel, sem amostragem nem ruído",
      "Controle direto por dois parâmetros: densidade base e queda com a altura",
      "Funciona em passe de pós-processamento ou no próprio shader do material"
    ],
    "limitations": [
      "Com y muito abaixo da referência e b alto, e^(-b·y) estoura em float de 32 bits; limite o expoente",
      "a e b dependem da unidade do mundo: converter de metros para centímetros exige dividir ambos por 100",
      "Transparências não estão no depth buffer e precisam aplicar a névoa no próprio shader",
      "O pixel de céu não tem distância finita e precisa de um t máximo ou de tratamento separado"
    ],
    "applications": [
      "Vales enevoados em jogos de mundo aberto",
      "Camada baixa de névoa sobre água ou pântanos",
      "Profundidade atmosférica em visualização de terrenos na web",
      "Componente Exponential Height Fog da Unreal Engine"
    ],
    "aiBasicPrompt": "Implemente névoa exponencial por altura em um fragment shader. Entradas: posição de mundo do fragmento, posição da câmera, densidade a, queda b e cor da névoa. Use a integral analítica ao longo do raio. Critério: o raio horizontal não gera NaN e a névoa é mais densa embaixo.",
    "aiAdvancedPrompt": "Escreva um passe de pós-processamento de névoa exponencial por altura com eixo y para cima. Entradas: cor linear HDR, depth buffer, matriz inversa de view-projection, a (1/m), b (1/m), y de referência, distância inicial, opacidade máxima e cor. Calcule tau pela integral fechada de a·e^(-b·(y - yRef)) ao longo do raio, use o limite em série quando |b·Δy| < 1e-4, limite o expoente e aplique T = e^(-tau) antes do tone mapping. Critério: a diferença para uma marcha numérica de 2000 passos fica abaixo de 1e-3 em T.",
    "aiCaveats": [
      "Agentes costumam usar tau direto como fator de mistura; o correto é 1 - e^(-tau)",
      "Confira o eixo vertical do projeto: y para cima no Three.js, z para cima na Unreal",
      "A integral exige direção normalizada quando t é a distância; com vetor não normalizado, t vai de 0 a 1 e o comprimento entra uma única vez",
      "Aplique a névoa em espaço linear, antes do tone mapping e da conversão para sRGB"
    ],
    "technologies": [
      "GLSL",
      "WebGL",
      "Unreal Engine"
    ],
    "libraries": [
      {
        "name": "Unreal Engine (ExponentialHeightFog)",
        "ecosystem": "C++",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/exponential-height-fog-in-unreal-engine"
      }
    ],
    "languages": [
      "GLSL",
      "JavaScript",
      "C++"
    ],
    "codeExample": "function opticalDepth(a, b, originY, dirY, dist) {\n  const d0 = a * Math.exp(-b * originY); // densidade na câmera\n  const x = b * dirY * dist;\n  // (1 - e^-x) / x tende a 1 quando o raio é horizontal\n  const k = Math.abs(x) < 1e-4 ? 1 - x / 2 : -Math.expm1(-x) / x;\n  return d0 * dist * k;\n}\n\nfunction marched(a, b, originY, dirY, dist, steps = 2000) {\n  const dt = dist / steps;\n  let sum = 0;\n  for (let i = 0; i < steps; i++) {\n    const y = originY + dirY * (i + 0.5) * dt;\n    sum += a * Math.exp(-b * y) * dt;\n  }\n  return sum;\n}\n\nconst tau = opticalDepth(0.02, 0.1, 10, -0.05, 200);\nconsole.assert(Math.abs(tau - marched(0.02, 0.1, 10, -0.05, 200)) < 1e-4);\nconsole.assert(Math.abs(tau - 2.5285) < 1e-3);\nconst fog = 1 - Math.exp(-tau);\nconsole.log(tau.toFixed(4), fog.toFixed(3));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "exponential height fog",
      "analytic fog integral",
      "optical depth",
      "transmittance",
      "height falloff",
      "depth reconstruction"
    ],
    "tags": [
      "atmosfera",
      "renderização",
      "shaders",
      "matemática",
      "pós-processamento"
    ],
    "references": [
      {
        "title": "Better fog",
        "url": "https://iquilezles.org/articles/fog/",
        "kind": "article",
        "sourceName": "Inigo Quilez",
        "verified": true
      },
      {
        "title": "Exponential Height Fog in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/exponential-height-fog-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "volumetric-fog",
    "name": "Volumetric Fog",
    "ptName": "Névoa volumétrica",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Névoa tratada como meio participante: ao longo de cada raio de visão, a luz da cena é atenuada e a luz das fontes é espalhada em direção à câmera.",
    "technicalExplanation": "O ar com névoa é um meio participante com coeficientes de absorção σa e espalhamento σs, por unidade de distância. A extinção é σt = σa + σs. A transmitância é T = exp(-∫σt ds) (Beer-Lambert). A cor final é L = T·L_superfície + ∫T(s)·σs·Σ p(θ)·V·L_luz ds, em que V é a visibilidade da fonte (sombra) e p é a função de fase. A fase Henyey-Greenstein, p = (1-g²) / (4π·(1+g²-2g·cosθ)^1.5), usa θ entre a direção de propagação da luz e a direção até a câmera: g > 0 favorece o espalhamento para a frente e forma halos ao olhar contra a fonte. O modelo em tempo real costuma considerar só o espalhamento simples. O custo cresce com raios × passos × luzes.",
    "howItWorks": "1) Para cada pixel, limite o raio à profundidade da superfície. 2) Divida o trecho em passos. 3) Em cada amostra, leia a densidade e obtenha σs e σt. 4) Some a luz de cada fonte, multiplicada por sombra e fase, e forme S = σs·p·V·L. 5) Integre o passo: Ts = exp(-σt·d) e Sint = (S - S·Ts)/σt. 6) Acumule cor += T·Sint e depois T *= Ts. 7) Componha cor + T·superfície. Exemplo: σt = 0,05/m e passo de 10 m dão Ts ≈ 0,607; após dois passos, T ≈ 0,368.",
    "problemsSolved": [
      "Como fazer o facho de um holofote aparecer no ar?",
      "Como mostrar faixas de luz e sombra quando o sol passa por uma janela ou entre árvores?",
      "Como fazer a névoa mudar de cor perto de cada lâmpada?"
    ],
    "whenToUse": [
      "Cenas com luzes e sombras que precisam ser visíveis no ar, como salas empoeiradas, florestas e ruas à noite.",
      "Névoa com densidade variável, como fumaça baixa ou bancos de neblina.",
      "Quando há orçamento de GPU para várias amostras por raio ou por célula."
    ],
    "whenNotToUse": [
      "Névoa distante e uniforme, que uma fórmula analítica por distância ou altura resolve com custo muito menor.",
      "Hardware fraco com pouca folga de preenchimento de pixels.",
      "Quando só se quer o efeito de raios em torno do sol visível na tela."
    ],
    "advantages": [
      "A névoa responde à posição, cor e sombra das fontes.",
      "Densidade, cor de espalhamento e anisotropia são controles com significado físico.",
      "A transmitância compõe de forma coerente com superfícies em qualquer profundidade."
    ],
    "limitations": [
      "Poucos passos geram faixas (banding); o jitter troca as faixas por ruído, que exige filtro espacial ou temporal.",
      "O espalhamento simples ignora a luz que rebate várias vezes, e névoa densa fica escura demais.",
      "σ é por unidade de distância: mudar a escala da cena sem ajustar os coeficientes muda a opacidade.",
      "Renderizar em resolução reduzida causa vazamento nas bordas sem upsampling que respeite a profundidade."
    ],
    "applications": [
      "Fachos de lanternas e faróis em jogos",
      "Iluminação de palco e shows virtuais",
      "Interiores com luz entrando por janelas",
      "Ambientes de terror e exploração",
      "Visualização arquitetônica com atmosfera"
    ],
    "technologies": [
      "WebGL2",
      "WebGPU",
      "GLSL",
      "WGSL"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Meio homogêneo, uma luz direcional, sem sombra\nconst sigmaS = 0.04, sigmaA = 0.01, sigmaT = sigmaS + sigmaA;\nconst hg = (cos, g) =>\n  (1 - g * g) / (4 * Math.PI * (1 + g * g - 2 * g * cos) ** 1.5);\n\nfunction march(dist, steps, cosTheta, light) {\n  const d = dist / steps;\n  const stepT = Math.exp(-sigmaT * d);\n  const S = sigmaS * hg(cosTheta, 0.6) * light;\n  let T = 1, L = 0;\n  for (let i = 0; i < steps; i++) {\n    L += T * (S - S * stepT) / sigmaT; // integral exata do passo\n    T *= stepT;\n  }\n  return { L, T };\n}\n\nconst a = march(20, 2, 0.9, 10);\nconst b = march(20, 64, 0.9, 10);\nconsole.assert(Math.abs(a.T - Math.exp(-1)) < 1e-9);\nconsole.assert(Math.abs(a.L - b.L) < 1e-9);\nconsole.log(a.L.toFixed(3), a.T.toFixed(3));",
    "codeLanguage": "javascript",
    "visualDemoKey": "light-shafts",
    "aiBasicPrompt": "Adicione névoa volumétrica à minha cena: marche cada raio até a profundidade da superfície, use Beer-Lambert para a transmitância e some a luz de uma fonte com sombra. Exponha densidade, cor e número de passos. Com densidade 0, a imagem deve ficar idêntica à original.",
    "aiAdvancedPrompt": "Implemente um passe de névoa volumétrica. Entradas: profundidade, cor da cena, matrizes da câmera, shadow map e luzes. Parâmetros: σs, σa (por unidade de mundo), g da fase Henyey-Greenstein, passos e distância máxima. Reconstrua o raio em espaço de mundo, use jitter por pixel, integre cada passo com (S - S·Ts)/σt e componha cor = inScatter + T·cena. Saída: textura RGB de in-scattering e A de transmitância. Critérios: σ = 0 não altera a imagem; meio homogêneo a distância d dá T = exp(-σt·d); oclusores criam faixas de sombra no ar.",
    "aiKeywords": [
      "participating media",
      "volumetric lighting",
      "in-scattering",
      "extinction",
      "transmittance",
      "Henyey-Greenstein",
      "Beer-Lambert",
      "ray marching"
    ],
    "aiCaveats": [
      "Misturar profundidade não linear ou distância em view Z com comprimento do raio erra a transmitância nas bordas da tela.",
      "Se σt = 0, a expressão (S - S·Ts)/σt divide por zero; limite σt a um mínimo.",
      "Confira o sinal de cosθ na fase: invertido, o halo aparece de costas para a luz.",
      "Compor em cor com gama ou depois do tone mapping distorce a mistura; faça em HDR linear."
    ],
    "tags": [
      "iluminação",
      "atmosfera",
      "renderização",
      "luz",
      "shaders",
      "ray-tracing"
    ],
    "references": [
      {
        "title": "Volume Scattering Processes (Physically Based Rendering, 4ª ed.)",
        "url": "https://pbr-book.org/4ed/Volume_Scattering/Volume_Scattering_Processes",
        "kind": "docs",
        "sourceName": "PBR Book",
        "verified": true
      },
      {
        "title": "Phase Functions (Physically Based Rendering, 4ª ed.)",
        "url": "https://pbr-book.org/4ed/Volume_Scattering/Phase_Functions",
        "kind": "docs",
        "sourceName": "PBR Book",
        "verified": true
      },
      {
        "title": "Volumetric Fog: Unified Compute Shader Based Solution to Atmospheric Scattering",
        "url": "https://www.advances.realtimerendering.com/s2014/wronski/bwronski_volumetric_fog_siggraph2014.pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2014, Bartlomiej Wronski",
        "verified": true
      }
    ]
  },
  {
    "slug": "froxel-fog",
    "name": "Froxel Fog",
    "ptName": "Névoa volumétrica em froxels",
    "categorySlug": "performance-gpu",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Névoa volumétrica calculada numa grade 3D alinhada ao frustum da câmera (froxels): a luz espalhada é avaliada por célula e acumulada em profundidade.",
    "technicalExplanation": "Froxel é um voxel em forma de tronco de pirâmide: x e y seguem a tela, z divide a profundidade. Cada célula guarda o espalhamento σs, a extinção σt e a luz espalhada para a câmera, com sombras e função de fase. As fatias costumam ser exponenciais, z(k) = near·(far/near)^(k/N), para dar mais resolução perto. Uma passada acumula de perto para longe a luz L e a transmitância T = exp(-∫σt ds). O pixel final é cor = cena·T + L, lendo o volume na profundidade dele. O custo depende do número de froxels e de luzes, pouco da resolução da tela: 160×90×64 são 921.600 células, cerca de 7 MiB por textura RGBA16F.",
    "howItWorks": "1) Escreva densidade, cor e emissão do meio numa textura 3D em compute shader. 2) Para cada froxel, some em S, por luz: intensidade × visibilidade no shadow map × função de fase × σs. 3) Misture com o volume do quadro anterior, reprojetado, para reduzir ruído. 4) Percorra cada coluna em z: a fatia de espessura d soma T·(S - S·exp(-σt·d))/σt e depois T é multiplicado por exp(-σt·d). 5) Ao desenhar a cena, amostre o volume. Ex.: near 0,5 m, far 128 m, N = 64: a fatia 32 começa em 8 m.",
    "problemsSolved": [
      "Como fazer feixes de luz e sombras aparecerem dentro da névoa em tempo real?",
      "Como ter névoa iluminada por muitas luzes sem fazer ray marching longo em cada pixel?",
      "Como aplicar a mesma névoa em objetos opacos e transparentes?"
    ],
    "whenToUse": [
      "Névoa, poeira ou fumaça de densidade variável iluminada por várias luzes locais",
      "Cenas em que transparências e partículas precisam receber a mesma névoa que os opacos",
      "Renderizadores com compute shader e texturas 3D graváveis, como WebGPU"
    ],
    "whenNotToUse": [
      "Névoa uniforme ou só por altura, sem sombras: a fórmula analítica é mais barata",
      "Nuvens e formas com borda nítida: a grade é grosseira e pede ray marching dedicado",
      "Hardware sem orçamento de memória e banda para texturas 3D por quadro"
    ],
    "advantages": [
      "Custo de iluminação desacoplado da resolução da tela",
      "Uma única consulta 3D aplica a névoa em qualquer superfície ou partícula",
      "Junta várias luzes, sombras e volumes de densidade no mesmo buffer"
    ],
    "limitations": [
      "Resolução baixa gera vazamento de luz em bordas finas e perda de detalhe nas sombras",
      "A acumulação temporal deixa rastros quando luzes ou volumes se movem rápido",
      "O alcance é o do volume; a névoa distante precisa de outro método",
      "Fatias distantes são espessas: com near 0,5 m, far 128 m e 64 fatias, a última tem cerca de 10,6 m"
    ],
    "applications": [
      "Névoa volumétrica em jogos",
      "Feixes de luz em interiores com poeira",
      "Fumaça local definida por volumes de densidade",
      "Atmosfera densa em florestas e cavernas"
    ],
    "aiBasicPrompt": "Implemente froxel fog em WebGPU: grade 160×90×64 alinhada ao frustum, fatias exponenciais, uma luz direcional com shadow map. Entrada: câmera, densidade e luz. Saída: volume com luz e transmitância aplicado à cena. Critério: feixes visíveis atrás de um oclusor.",
    "aiAdvancedPrompt": "Implemente froxel fog em compute shaders. Entradas: matrizes atual e anterior, near e far da névoa, shadow maps, lista de luzes, σs, σa e g de Henyey-Greenstein. Passadas: densidade, espalhamento por froxel com jitter em z, reprojeção temporal com peso configurável e rejeição fora do volume, integração analítica por fatia de frente para trás. Saída: textura 3D com luz (rgb) e transmitância (a); composição cena·T + L. Critério: em meio homogêneo sem sombras, o último texel bate com (S/σt)·(1-exp(-σt·D)), D = far - near, com erro abaixo de 1%.",
    "aiCaveats": [
      "A profundidade linear do view space difere da distância ao longo do raio; nas bordas da tela corrija a espessura da fatia pelo comprimento do raio",
      "Escrita e leitura devem usar a mesma função de fatia e sua inversa, ou a névoa escorrega em profundidade",
      "σs e σt são por unidade de distância; mudar a escala da cena muda a densidade aparente",
      "A reprojeção precisa da matriz do quadro anterior e do descarte de amostras fora do volume"
    ],
    "technologies": [
      "WebGPU",
      "compute shaders",
      "texturas 3D"
    ],
    "libraries": [
      {
        "name": "Godot Engine (Volumetric Fog)",
        "ecosystem": "Godot",
        "url": "https://godotengine.org/article/fog-volumes-arrive-in-godot-4"
      }
    ],
    "languages": [
      "WGSL",
      "HLSL",
      "GLSL"
    ],
    "codeExample": "const near = 0.5, far = 128, slices = 64;\nconst sliceDepth = k => near * Math.pow(far / near, k / slices);\n\n// uma coluna (x, y) do volume, ao longo do eixo central da câmera\nfunction integrate(sigmaT, source) {\n  let light = 0, transmittance = 1;\n  const column = [];\n  for (let k = 0; k < slices; k++) {\n    const d = sliceDepth(k + 1) - sliceDepth(k);\n    const t = Math.exp(-sigmaT * d);\n    // integral analítica dentro da fatia (sigmaT > 0)\n    light += transmittance * (source - source * t) / sigmaT;\n    transmittance *= t;\n    column.push({ light, transmittance });\n  }\n  return column;\n}\n\nconst sigmaT = 0.05, source = 0.02;\nconst last = integrate(sigmaT, source)[slices - 1];\nconst exact = (source / sigmaT) * (1 - Math.exp(-sigmaT * (far - near)));\nconsole.assert(Math.abs(last.light - exact) < 1e-9, \"integral incorreta\");\nconsole.assert(Math.abs(sliceDepth(32) - 8) < 1e-9, \"distribuição incorreta\");\nconsole.log(sliceDepth(32), last.light, last.transmittance);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "froxel",
      "frustum voxel grid",
      "volumetric fog",
      "in-scattering",
      "transmittance",
      "temporal reprojection",
      "compute shader"
    ],
    "tags": [
      "atmosfera",
      "luz",
      "renderização",
      "gpu",
      "sombras"
    ],
    "references": [
      {
        "title": "Volumetric Fog: Unified Compute Shader Based Solution to Atmospheric Scattering",
        "url": "https://www.advances.realtimerendering.com/s2014/wronski/bwronski_volumetric_fog_siggraph2014.pdf",
        "kind": "paper",
        "sourceName": "Bartlomiej Wronski, SIGGRAPH 2014",
        "verified": true
      },
      {
        "title": "Physically Based Sky, Atmosphere and Cloud Rendering in Frostbite",
        "url": "https://media.contentapi.ea.com/content/dam/eacom/frostbite/files/s2016_pbs_frostbite_sky_clouds.pdf",
        "kind": "paper",
        "sourceName": "Sébastien Hillaire, SIGGRAPH 2016",
        "verified": true
      },
      {
        "title": "Fog Volumes arrive in Godot 4.0",
        "url": "https://godotengine.org/article/fog-volumes-arrive-in-godot-4",
        "kind": "article",
        "sourceName": "Godot Engine",
        "verified": true
      }
    ]
  },
  {
    "slug": "god-rays",
    "name": "God Rays",
    "ptName": "Raios volumétricos",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Técnica que desenha feixes de luz visíveis entre oclusores, por blur radial na tela ou por ray marching com consulta ao shadow map.",
    "technicalExplanation": "O feixe é luz espalhada pelo meio em direção à câmera, recortada pela sombra. No ray march, cada pixel integra L = Σ T(t) · σs · p(θ) · V(x) · Li · Δt, onde T = exp(-σt·t) é a transmitância, σs o coeficiente de espalhamento, p a função de fase e V a visibilidade lida no shadow map. O custo é pixels × passos. A aproximação em espaço de tela ignora o volume: borra uma máscara de oclusão em direção à posição da luz projetada na tela e soma as amostras com decaimento geométrico, L = exposure · Σ decay^i · weight · amostra_i. Ela custa pouco, mas só conhece o que está no quadro.",
    "howItWorks": "Blur radial: 1) renderize a fonte clara e os oclusores em preto, de preferência em resolução reduzida; 2) projete a luz em coordenadas de tela; 3) em cada pixel, dê N passos em direção a ela, somando as amostras; 4) some o resultado à cena. Exemplo com decay 0,5, weight 1, exposure 0,4 e amostras 1, 0, 1, 1: (1 + 0 + 0,25 + 0,125) · 0,4 = 0,55. Ray march: avance da câmera até a profundidade da cena, teste cada ponto no shadow map e acumule a luz visível atenuada pela transmitância.",
    "problemsSolved": [
      "Como fazer feixes de luz atravessarem janelas, folhagem ou frestas em tempo real?",
      "Como mostrar que há poeira ou névoa no ar de uma cena iluminada por uma luz forte?"
    ],
    "whenToUse": [
      "Sol ou lâmpada forte visível no quadro, atrás de árvores, janelas ou ruínas (blur radial).",
      "Feixes que precisam existir com a luz fora da tela ou de lado (ray march com shadow map).",
      "Interiores empoeirados ou névoa em que o feixe guia o olhar do jogador."
    ],
    "whenNotToUse": [
      "Cena que já tem névoa volumétrica com sombras: o feixe sai dela e um segundo passe contaria a luz duas vezes.",
      "Ar limpo sem meio participante na direção de arte.",
      "Orçamento de GPU sem folga para um passe extra em tela cheia."
    ],
    "advantages": [
      "O blur radial independe da geometria da cena depois de gerada a máscara.",
      "O ray march respeita as sombras em 3D, inclusive de oclusores fora do quadro cobertos pelo shadow map.",
      "Os dois rodam bem em resolução reduzida."
    ],
    "limitations": [
      "No blur radial os feixes somem ou saltam quando a luz sai da tela, e a posição projetada tende ao infinito com a luz perpendicular à câmera.",
      "Oclusores que cruzam a borda da tela fazem os feixes piscar, porque as amostras caem fora da imagem.",
      "Feixes de fundo podem vazar sobre objetos em primeiro plano no blur radial.",
      "No ray march, poucos passos geram faixas; jitter troca as faixas por ruído que pede filtro."
    ],
    "applications": [
      "Pôr do sol entre árvores em jogos.",
      "Luz de janela em igrejas, galpões e masmorras.",
      "Feixes de lanternas e holofotes em fumaça.",
      "Cenas submarinas com luz vinda da superfície."
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "WGSL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Uma linha de pixels: 1 = luz visível, 0 = oclusor (pré-passo)\nconst mask = [1, 1, 0, 1, 1, 0, 0, 0];\nconst lightX = 0; // posição da luz na tela, em pixels\n\nfunction godRay(x, { samples = 4, density = 1, weight = 1, decay = 0.5, exposure = 0.4 } = {}) {\n  const step = ((x - lightX) * density) / samples;\n  let pos = x;\n  let falloff = 1;\n  let sum = 0;\n  for (let i = 0; i < samples; i++) {\n    pos -= step; // anda em direção à luz\n    sum += mask[Math.round(pos)] * weight * falloff;\n    falloff *= decay;\n  }\n  return sum * exposure;\n}\n\n// pixel 4 amostra x = 3, 2, 1, 0: (1 + 0 + 0.25 + 0.125) * 0.4\nconst value = godRay(4);\nconsole.assert(Math.abs(value - 0.55) < 1e-9, 'soma radial incorreta');\nconsole.log(value.toFixed(3));",
    "codeLanguage": "javascript",
    "visualDemoKey": "light-shafts",
    "aiBasicPrompt": "Implemente god rays como pós-processamento: entrada com a cena e a posição da luz em UV; gere máscara de oclusão e blur radial com samples, density, weight, decay e exposure. Critério: um oclusor diante da luz produz faixas escuras que apontam para ela.",
    "aiAdvancedPrompt": "Implemente light shafts por ray march em meia resolução. Entradas: profundidade, matrizes da câmera, shadow map da luz direcional, σs, σt, g da fase Henyey-Greenstein e número de passos. Para cada pixel, reconstrua o raio em espaço de mundo, limite-o pela profundidade, aplique jitter no início, leia a visibilidade no shadow map e acumule com transmitância exp(-σt·t). Faça upsample sensível à profundidade. Critérios: com σs = 0 a imagem não muda; dobrar os passos muda o brilho médio em menos de 5%; feixes continuam com a luz fora da tela.",
    "aiKeywords": [
      "light shafts",
      "volumetric light scattering",
      "radial blur",
      "ray marching",
      "shadow map",
      "single scattering",
      "occlusion pre-pass"
    ],
    "aiCaveats": [
      "Não confunda UV com pixels ou NDC ao projetar a luz; e trate luz atrás da câmera, onde a projeção inverte.",
      "Meça distâncias e σ na mesma unidade de mundo; escalar a cena muda a densidade aparente.",
      "Some o efeito em buffer HDR linear, antes do tone mapping.",
      "Recrie e descarte os render targets no resize para não vazar memória de GPU."
    ],
    "tags": [
      "iluminação",
      "atmosfera",
      "pós-processamento",
      "luz",
      "sombras",
      "shaders"
    ],
    "references": [
      {
        "title": "Volumetric Light Scattering as a Post-Process (GPU Gems 3, cap. 13)",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-13-volumetric-light-scattering-post-process",
        "kind": "article",
        "sourceName": "NVIDIA",
        "verified": true
      },
      {
        "title": "Real-time Volumetric Lighting in Participating Media",
        "url": "https://diglib.eg.org/handle/10.2312/egs.20091048.057-060",
        "kind": "paper",
        "sourceName": "Eurographics Digital Library",
        "verified": true
      }
    ]
  },
  {
    "slug": "crepuscular-rays",
    "name": "Crepuscular Rays",
    "ptName": "Raios crepusculares",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "fenomeno_fisico",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Feixes de luz e sombra que parecem sair do Sol oculto por nuvens ou montanhas. Os raios são quase paralelos e a perspectiva faz com que pareçam convergir.",
    "technicalExplanation": "A luz do Sol chega à Terra em raios quase paralelos. Nuvens ou relevo bloqueiam parte dela e criam colunas iluminadas e colunas em sombra no ar. O olho vê a diferença porque ar, gotículas e poeira espalham a luz nas colunas iluminadas. Linhas paralelas em 3D se projetam como linhas que se encontram num ponto de fuga. Para os raios, esse ponto é a posição do Sol na imagem: com direção do Sol s = (x, y, z) e distância focal f, ele fica em (f·x/z, f·y/z), medido a partir do centro da imagem e com z > 0. No lado oposto do céu, as mesmas sombras convergem para o ponto antissolar e recebem o nome de raios anticrepusculares. Perto do Sol eles costumam ser mais fortes, porque o espalhamento para a frente em aerossóis é intenso.",
    "howItWorks": "1. Uma nuvem com frestas deixa passar parte da luz direta. 2. Cada fresta define um prisma de ar iluminado, alongado na direção do Sol. 3. Partículas nesse volume desviam luz para o observador; o ar em sombra envia menos. 4. A projeção em perspectiva abre os feixes em leque a partir do Sol. Exemplo: câmera olhando para +z, f = 1000 px e direção do Sol (0,3; 0,2; 1). O ponto de fuga é (300, 200). Um raio que passa por (2, 0, 10) aparece em (200, 0). Seguindo rumo ao Sol, com z = 100 aparece em (290, 180), e com z = 1000 em (299, 198).",
    "problemsSolved": [
      "Por que os feixes de sol parecem sair em leque de trás de uma nuvem se o Sol está tão longe?",
      "Como orientar raios de luz numa cena para que combinem com a posição do Sol?",
      "Que faixas são essas que convergem no horizonte oposto ao pôr do sol?"
    ],
    "whenToUse": [
      "Cenas de nascer ou pôr do sol com nuvens ou montanhas cobrindo parte do Sol",
      "Ar com névoa, poeira ou umidade, em que faz sentido ver o volume da luz",
      "Composições em que os feixes devem guiar o olhar até a fonte"
    ],
    "whenNotToUse": [
      "Céu sem nada que projete sombra: não há contraste para formar feixes",
      "Cenas sem meio participante, como o vácuo do espaço",
      "Orçamento de GPU apertado em que um gradiente no céu já comunica a hora do dia"
    ],
    "advantages": [
      "Indicam a direção do Sol mesmo quando o disco está escondido",
      "Dão noção de profundidade e de escala à atmosfera",
      "Em tempo real, uma aproximação em espaço de tela reaproveita a imagem já renderizada"
    ],
    "limitations": [
      "O efeito depende de contraste: névoa densa e uniforme com muito espalhamento múltiplo apaga os feixes",
      "A aproximação radial em tela falha quando o Sol sai do quadro ou fica atrás da câmera",
      "Poucas amostras no desfoque ou no ray march geram faixas e cintilação",
      "Raios anticrepusculares são mais fracos e somem num tonemapping agressivo"
    ],
    "applications": [
      "Céus de jogos em mundo aberto",
      "Fotografia e pintura de paisagem",
      "Previsualização de iluminação em cinema e arquitetura",
      "Explicação de perspectiva e ótica atmosférica em ensino"
    ],
    "visualDemoKey": "light-shafts",
    "aiBasicPrompt": "Adicione raios crepusculares à cena de pôr do sol. Entrada: imagem renderizada, máscara de oclusão e posição do Sol em UV. Saída: imagem com os feixes somados. Critério: os feixes apontam para o Sol projetado e somem quando a máscara bloqueia toda a luz.",
    "aiAdvancedPrompt": "Implemente raios crepusculares como pós-processamento. Entradas: cor HDR, profundidade e direção do Sol em espaço de mundo. Projete a direção com w = 0 pela matriz view-projection e trate w <= 0 desligando o efeito. Gere uma máscara em meia resolução (céu visível = luz, geometria = preto). Acumule amostras ao longo do segmento pixel-Sol com número de amostras, densidade, decaimento, peso e exposição configuráveis. Some o resultado antes do tonemapping. Critério: feixes convergem no ponto de fuga com erro menor que 2 px e a intensidade cai a zero sem salto quando o Sol sai da tela.",
    "aiCaveats": [
      "A posição do Sol é uma direção: projete com w = 0 e verifique o sinal de w, ou os raios aparecem espelhados",
      "Não incline os raios em 3D para imitar o leque; a câmera em perspectiva já faz isso",
      "A convenção do eixo Y de UV muda entre APIs e pode inverter o centro do desfoque",
      "Somar os feixes depois do tonemapping estoura as altas luzes"
    ],
    "technologies": [
      "WebGL",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Câmera na origem olhando para +z. f é a distância focal em pixels.\nconst f = 1000;\nconst sun = [0.3, 0.2, 1]; // direção até o Sol, igual para todos os raios\n\nconst project = ([x, y, z]) => [f * x / z, f * y / z];\nconst along = (p, t) => p.map((v, i) => v + t * sun[i]);\n\n// Ponto de fuga: projeção da própria direção do Sol\nconst vp = project(sun);\n\n// Dois raios paralelos que passam por pontos diferentes\nconst starts = [[2, 0, 10], [-3, 1, 10]];\nconst gap = (p, t) => {\n  const [u, v] = project(along(p, t));\n  return Math.hypot(u - vp[0], v - vp[1]);\n};\n\nfor (const p of starts) {\n  console.assert(gap(p, 1e6) < 0.01, \"o raio deve tender ao ponto de fuga\");\n  console.assert(gap(p, 990) < gap(p, 90), \"a distância deve diminuir\");\n}\n\nconst [u, v] = project(along(starts[0], 90));\nconsole.assert(Math.abs(u - 290) < 1e-9 && Math.abs(v - 180) < 1e-9);\nconsole.log(\"ponto de fuga:\", vp, \"amostra:\", [u, v]);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "sunbeams",
      "anticrepuscular rays",
      "crepuscular rays",
      "light shafts",
      "vanishing point",
      "atmospheric optics"
    ],
    "tags": [
      "atmosfera",
      "luz",
      "óptica",
      "iluminação",
      "renderização"
    ],
    "references": [
      {
        "title": "Anti-crepuscular rays",
        "url": "https://atoptics.co.uk/atoptics/antray2.htm",
        "kind": "article",
        "sourceName": "Atmospheric Optics",
        "verified": true
      },
      {
        "title": "Volumetric Light Scattering as a Post-Process",
        "url": "https://developer.nvidia.com/gpugems/gpugems3/part-ii-light-and-shadows/chapter-13-volumetric-light-scattering-post-process",
        "kind": "docs",
        "sourceName": "NVIDIA GPU Gems 3",
        "verified": true
      },
      {
        "title": "Sunbeams and the Belt of Venus Are Delightful Twilight Sights",
        "url": "https://www.scientificamerican.com/article/what-are-crepuscular-rays/",
        "kind": "article",
        "sourceName": "Scientific American",
        "verified": true
      }
    ]
  },
  {
    "slug": "volumetric-clouds",
    "name": "Volumetric Clouds",
    "ptName": "Nuvens volumétricas",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Nuvens calculadas por ray marching num campo de densidade 3D, com luz atenuada dentro do volume, autossombreamento e forma gerada por ruído.",
    "technicalExplanation": "A nuvem é um meio participante: cada ponto tem densidade, que define o coeficiente de extinção σt (1/m). A fração de luz que atravessa um trecho é T = exp(-∫σt ds), a lei de Beer-Lambert, e as transmitâncias de trechos seguidos se multiplicam. Em cada amostra, uma segunda marcha em direção ao sol mede a sombra, e uma função de fase (Henyey-Greenstein) diz quanto da luz vira para a câmera. Só a extinção escurece demais, por isso os jogos aproximam o espalhamento múltiplo. O termo Beer-powder, exp(-d)·(1 - exp(-2d)), imita as bordas escuras vistas do lado do sol. O custo cresce com pixels × passos da câmera × amostras de luz.",
    "howItWorks": "1. Intersecte o raio da câmera com a camada de nuvens. 2. Avance em passos largos com densidade barata até achar nuvem, recue um passo e refine. 3. A densidade vem de ruído 3D Perlin-Worley, moldado por cobertura e altura e erodido por Worley. 4. Em cada amostra densa, marche poucos passos até o sol. 5. Acumule luz × T atual e depois multiplique T por exp(-σt·Δs). 6. Pare quando T for quase zero. Exemplo: σt = 0,05/m e passo de 20 m dão exp(-1) ≈ 0,368 por passo. Após 3 passos, T ≈ 0,050 e a opacidade é 0,950.",
    "problemsSolved": [
      "Como fazer nuvens que a câmera possa atravessar, em vez de uma imagem pintada no céu?",
      "Como fazer as nuvens mudarem de cor e sombra quando o sol se move?"
    ],
    "whenToUse": [
      "Céu dinâmico com ciclo de dia e noite ou clima que muda.",
      "Voo ou câmera que chega perto e entra nas nuvens.",
      "GPU com folga para um passe de ray marching e acumulação temporal."
    ],
    "whenNotToUse": [
      "Céu fixo visto do chão, em que um skybox ou HDRI resolve com uma leitura de textura.",
      "Hardware móvel fraco, sem orçamento para dezenas de amostras de textura 3D por pixel."
    ],
    "advantages": [
      "Paralaxe, iluminação e cobertura mudam em tempo real.",
      "Poucas texturas de ruído repetíveis geram muitas formas de nuvem.",
      "A mesma densidade pode gerar as sombras das nuvens no chão."
    ],
    "limitations": [
      "Passos largos causam faixas e perdem filamentos finos. Jitter troca faixas por ruído, que precisa de filtro temporal.",
      "A reprojeção temporal deixa rastros com vento, câmera rápida ou geometria na frente das nuvens.",
      "Em escala planetária, coordenadas em metros em float32 perdem precisão e o ruído treme longe da origem.",
      "As aproximações de espalhamento múltiplo e o Beer-powder são ajustes visuais e não conservam energia."
    ],
    "applications": [
      "Céus de jogos de mundo aberto.",
      "Simuladores de voo.",
      "Ferramentas de clima e previsualização de iluminação.",
      "Demonstrações WebGL e WebGPU de atmosfera."
    ],
    "technologies": [
      "GLSL",
      "WebGL 2",
      "WebGPU",
      "Texturas 3D"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "// Marcha em meio homogêneo com integração analítica por passo\nfunction march(sigmaT, light, step, n) {\n  let T = 1;\n  let L = 0;\n  for (let i = 0; i < n; i++) {\n    const stepT = Math.exp(-sigmaT * step);\n    // albedo 1: a fonte espalhada é sigmaT * light\n    const S = sigmaT * light;\n    L += T * (S - S * stepT) / sigmaT;\n    T *= stepT;\n  }\n  return { L, T };\n}\nconst beerPowder = d => Math.exp(-d) * (1 - Math.exp(-2 * d));\nconst r = march(0.05, 1, 20, 3);\nconsole.assert(Math.abs(r.T - Math.exp(-3)) < 1e-12, \"transmitancia\");\nconsole.assert(Math.abs(r.L - (1 - r.T)) < 1e-12, \"energia\");\nconsole.log(r.T.toFixed(3), r.L.toFixed(3), beerPowder(1).toFixed(3));",
    "codeLanguage": "javascript",
    "visualDemoKey": "clouds",
    "aiBasicPrompt": "Crie um shader de nuvens volumétricas em WebGL 2: ray marching numa camada entre duas alturas, densidade por ruído 3D, sombra por marcha ao sol e Beer-Lambert. Exponha cobertura, densidade e direção do sol. Valide: cobertura 0 mostra só o céu.",
    "aiAdvancedPrompt": "Implemente nuvens volumétricas. Entradas: raio da câmera, profundidade da cena, sol, texturas 3D Perlin-Worley (forma) e Worley (detalhe), mapa de cobertura. Saída: luz espalhada e transmitância. Use passo adaptativo, poucas amostras de luz em cone, Henyey-Greenstein, Beer-powder dependente do ângulo com o sol, integração analítica por passo, jitter com blue noise, reprojeção temporal em resolução reduzida e saída antecipada quando T < 0,01. Valide: dobrar os passos muda pouco a imagem e a geometria oculta as nuvens.",
    "aiKeywords": [
      "cloud ray marching",
      "Perlin-Worley noise",
      "Beer-powder",
      "Henyey-Greenstein",
      "transmittance",
      "participating media",
      "temporal reprojection",
      "weather map"
    ],
    "aiCaveats": [
      "Mantenha σt em 1/m e o passo em metros. Unidades misturadas deixam a nuvem transparente ou preta.",
      "Use a integral analítica por passo. Na soma simples, o brilho muda com o tamanho do passo, seja T atualizado antes ou depois de somar a luz.",
      "Limite a marcha pela profundidade da cena, senão as nuvens cobrem montanhas.",
      "Libere render targets de histórico e texturas 3D ao redimensionar ou descartar a cena."
    ],
    "tags": [
      "atmosfera",
      "renderização",
      "shaders",
      "ruído",
      "luz",
      "gpu"
    ],
    "references": [
      {
        "title": "The Real-time Volumetric Cloudscapes of Horizon: Zero Dawn",
        "url": "https://www.advances.realtimerendering.com/s2015/The%20Real-time%20Volumetric%20Cloudscapes%20of%20Horizon%20-%20Zero%20Dawn%20-%20ARTR.pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2015, Advances in Real-Time Rendering",
        "verified": true
      },
      {
        "title": "Nubis: Authoring Real-Time Volumetric Cloudscapes with the Decima Engine",
        "url": "https://advances.realtimerendering.com/s2017/Nubis%20-%20Authoring%20Realtime%20Volumetric%20Cloudscapes%20with%20the%20Decima%20Engine%20-%20Final%20.pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2017, Advances in Real-Time Rendering",
        "verified": true
      },
      {
        "title": "Physically Based Sky, Atmosphere and Cloud Rendering in Frostbite",
        "url": "https://media.contentapi.ea.com/content/dam/eacom/frostbite/files/s2016_pbs_frostbite_sky_clouds.pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2016, Frostbite",
        "verified": true
      }
    ]
  },
  {
    "slug": "cloud-shadows",
    "name": "Cloud Shadows",
    "ptName": "Sombras de nuvens",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Atenua a luz direta do sol com a transmitância das nuvens, guardada em um mapa 2D projetado na cena, para criar manchas de sombra que se movem com o vento.",
    "technicalExplanation": "Cada ponto da cena recebe a luz direta do sol multiplicada pela transmitância T = exp(-τ), em que τ é a espessura óptica das nuvens no caminho até o sol. Em vez de marchar um raio por pixel, calcula-se T em um mapa 2D alinhado à direção solar, ou usa-se uma textura de ruído rolante como cookie da luz direcional. O ponto P consulta o mapa onde o raio P + L·d cruza a camada: d = (h - P.y) / L.y, com L unitário apontando para o sol e h a altitude da camada. Em uma camada plana, o caminho inclinado dá τ = τ_vertical / L.y, então o sol baixo alonga o deslocamento e escurece a sombra. A sombra atenua só o termo solar direto. A luz do céu continua, senão a área sombreada fica preta. O custo na superfície é uma leitura de textura.",
    "howItWorks": "1. Gere a densidade das nuvens: textura de ruído repetível ou o próprio volume das nuvens visíveis. 2. Grave no mapa a transmitância ou a espessura óptica vista pelo sol. 3. No shader, leve o ponto ao longo de L até a altura h e desconte o vento. 4. Leia o mapa e multiplique a luz solar direta. Exemplo: nuvens a 1000 m e sol a 30° (L.y = 0,5). O raio anda d = 2000 m e a sombra cai 1732 m ao lado da nuvem. Com τ vertical = 1, o caminho inclinado dá τ = 2 e T ≈ 0,135. Com vento de 10 m/s, o padrão anda 600 m em um minuto.",
    "problemsSolved": [
      "Como faço manchas de sombra passarem pelo terreno quando as nuvens se movem?",
      "Como deixo uma paisagem grande e uniforme com variação de luz sem renderizar as nuvens como geometria em um shadow map?"
    ],
    "whenToUse": [
      "Cenas externas amplas, com terreno, vegetação ou cidade vistos de longe",
      "Céu com nuvens dinâmicas cuja sombra precisa combinar com o que aparece no alto",
      "Clima que muda a cobertura de nuvens durante o jogo"
    ],
    "whenNotToUse": [
      "Interiores ou cenas pequenas onde o sol direto quase não aparece",
      "Céu totalmente encoberto e estático, em que basta reduzir a intensidade do sol"
    ],
    "advantages": [
      "Custa uma leitura de textura por ponto sombreado",
      "O mesmo mapa serve para superfícies, partículas e efeitos volumétricos",
      "Cobre distâncias que os shadow maps de geometria não alcançam bem"
    ],
    "limitations": [
      "Um mapa 2D não sabe a altura do receptor: aeronaves acima das nuvens recebem sombra se o shader não testar a altitude",
      "Com o sol perto do horizonte, d cresce com 1/L.y, a projeção estica e o mapa perde resolução",
      "Cobertura grande com textura pequena borra as bordas; repetição de textura fica visível vista do alto",
      "Projeção em plano ignora a curvatura do planeta"
    ],
    "applications": [
      "Jogos de mundo aberto com ciclo de dia e clima",
      "Simuladores de voo e visualização de terreno",
      "Renderização de paisagem e arquitetura externa",
      "Iluminação de partículas sob céu nublado"
    ],
    "technologies": [
      "GLSL",
      "HLSL",
      "Unreal Engine",
      "Unity HDRP"
    ],
    "libraries": [
      {
        "name": "Unity HDRP Cloud Layer",
        "ecosystem": "Unity",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@12.1/manual/Override-Cloud-Layer.html"
      },
      {
        "name": "Unreal Engine Volumetric Cloud",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/volumetric-cloud-component-in-unreal-engine"
      }
    ],
    "languages": [
      "GLSL",
      "HLSL"
    ],
    "codeExample": "// Eixo y para cima, distâncias em metros. L aponta da superfície para o sol.\nfunction cloudShadow(P, L, cloud, time) {\n  if (L[1] <= 0.01) return 1; // sol no horizonte ou abaixo: o mapa não vale\n  const d = (cloud.height - P[1]) / L[1];\n  if (d <= 0) return 1; // ponto acima das nuvens\n  const x = P[0] + L[0] * d - cloud.wind[0] * time;\n  const z = P[2] + L[2] * d - cloud.wind[1] * time;\n  const tau = cloud.opticalDepth(x, z) / L[1]; // caminho inclinado\n  return Math.exp(-tau);\n}\n\n// Uma nuvem quadrada de 400 m de lado centrada em x = 1732, z = 0.\nconst cloud = {\n  height: 1000,\n  wind: [10, 0],\n  opticalDepth: (x, z) => (Math.abs(x - 1732) < 200 && Math.abs(z) < 200 ? 1 : 0),\n};\nconst sun = [Math.cos(Math.PI / 6), 0.5, 0]; // elevação de 30 graus\nconst under = cloudShadow([0, 0, 0], sun, cloud, 0);\nconst later = cloudShadow([0, 0, 0], sun, cloud, 60);\nconsole.assert(Math.abs(under - Math.exp(-2)) < 1e-9, \"sombra esperada\");\nconsole.assert(later === 1, \"o vento levou a nuvem\");\nconsole.log(under.toFixed(3), later);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione sombras de nuvens à luz do sol da minha cena. Entrada: posição do ponto, direção do sol e textura de ruído repetível. Saída: fator de 0 a 1 que multiplica só a luz solar direta. Mova o padrão com um vetor de vento em m/s. Critério: a luz ambiente não muda e as manchas andam na direção do vento.",
    "aiAdvancedPrompt": "Implemente cloud shadows com um cloud shadow map usado como cookie da luz direcional. Entradas: posição em metros no mundo, direção L para o sol, altitude h da camada, mapa de espessura óptica repetível, lado do ladrilho em metros, vento em m/s, tempo e opacidade. Projete o ponto com d = (h - P.y) / L.y, calcule T = exp(-τ/L.y) e aplique apenas ao sol direto. Retorne 1 acima da camada e suavize o efeito quando L.y se aproximar de 0. Critério: com h = 1000 e sol a 30°, a sombra cai 1732 m ao lado da nuvem; o céu visível e a sombra usam o mesmo vento.",
    "aiKeywords": [
      "cloud shadow map",
      "cookie texture",
      "light cookie",
      "transmitância",
      "Beer-Lambert",
      "luz direcional",
      "nuvens dinâmicas"
    ],
    "aiCaveats": [
      "Não multiplique a luz ambiente nem o resultado final do pixel pela transmitância",
      "Mantenha posição, altitude, ladrilho e vento na mesma unidade e no mesmo espaço de mundo; origem flutuante exige compensar o deslocamento das UVs",
      "Divida por L.y só depois de tratar sol no horizonte, para evitar UVs infinitas",
      "Se o mapa já foi calculado na direção do sol, não aplique de novo o fator 1/L.y"
    ],
    "tags": [
      "iluminação",
      "sombras",
      "atmosfera",
      "terrenos",
      "renderização",
      "shaders"
    ],
    "references": [
      {
        "title": "Physically Based Sky, Atmosphere and Cloud Rendering in Frostbite",
        "url": "https://media.contentapi.ea.com/content/dam/eacom/frostbite/files/s2016_pbs_frostbite_sky_clouds.pdf",
        "kind": "paper",
        "sourceName": "Electronic Arts / Frostbite",
        "verified": true
      },
      {
        "title": "Volumetric Cloud Component in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/volumetric-cloud-component-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      },
      {
        "title": "Cloud Layer",
        "url": "https://docs.unity3d.com/Packages/com.unity.render-pipelines.high-definition@12.1/manual/Override-Cloud-Layer.html",
        "kind": "docs",
        "sourceName": "Unity",
        "verified": true
      }
    ]
  },
  {
    "slug": "sky-dome",
    "name": "Sky Dome",
    "ptName": "Cúpula de céu",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Geometria em cúpula, centrada na câmera, que recebe gradiente de céu, nuvens e astros conforme a direção do olhar e aparece atrás de toda a cena.",
    "technicalExplanation": "O céu está tão longe que só a direção do olhar importa. A cor é uma função C(d), com d unitário no mundo. O dome é a casca que gera um d por pixel: segue a posição da câmera e não acompanha a rotação dela, então não há paralaxe. d.y dá a altura (0 no horizonte, 1 no zênite) e controla o gradiente, por exemplo cor = mix(horizonte, zênite, pow(max(d.y,0), k)). Em panorama equiretangular, u = atan2(d.z, d.x)/(2π) + 0.5 e v = asin(d.y)/π + 0.5. O raio não muda a imagem, desde que a casca fique entre near e far. Para ficar atrás de tudo, o vertex shader usa gl_Position = clip.xyww, que dá profundidade 1.0, com teste LEQUAL e sem escrita de depth.",
    "howItWorks": "1. Criar uma esfera ou hemisfério visto por dentro. 2. A cada frame, centralizar na câmera, ou remover a translação da view matrix. 3. Passar a direção local do vértice ao fragment shader e normalizá-la ali. 4. Calcular o gradiente pela altura d.y. Com horizonte 0.8, zênite 0.2 (um canal), k = 0.5 e d.y = 0.25: t = 0.5 e a cor vale 0.5. 5. Somar o disco do sol onde dot(d, sunDir) passa do cosseno do raio angular. 6. Misturar as nuvens pelo alpha. 7. Desenhar depois dos opacos, para o depth test descartar o céu já coberto.",
    "problemsSolved": [
      "Como preencher o fundo de um mundo aberto sem modelar quilômetros de céu?",
      "Como fazer o sol e o horizonte ficarem parados enquanto o jogador anda?",
      "Como mudar as cores do céu do dia para a noite sem trocar de imagem?"
    ],
    "whenToUse": [
      "Cenas externas com céu visível e câmera livre",
      "Céu com gradiente, sol e nuvens controlados por parâmetros em tempo real",
      "Panoramas em que só o hemisfério superior aparece"
    ],
    "whenNotToUse": [
      "Cenas fechadas em que o céu nunca é visto",
      "Nuvens que a câmera precisa atravessar, caso para nuvens volumétricas",
      "Montanhas ou prédios próximos que precisam mostrar paralaxe"
    ],
    "advantages": [
      "Custo de geometria quase nulo",
      "Gradiente e astros saem de uma direção, sem textura",
      "Camadas de nuvens, estrelas e sol podem ser animadas separadamente"
    ],
    "limitations": [
      "Sem paralaxe nem profundidade: nada no dome pode ser contornado",
      "Textura equiretangular concentra texels nos polos e pode mostrar costura onde u salta de 1 para 0",
      "Um hemisfério cortado no horizonte deixa um vão quando a câmera sobe e olha para baixo",
      "Gradiente escuro em alvo de 8 bits mostra faixas (banding) sem dithering"
    ],
    "applications": [
      "Céu de jogos de mundo aberto",
      "Ciclo de dia e noite",
      "Simuladores de voo e de direção",
      "Visualização arquitetônica externa"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "OpenGL",
      "GLSL"
    ],
    "aiBasicPrompt": "Crie um sky dome em shader: esfera vista por dentro, centrada na câmera, com gradiente entre corHorizonte e corZenite pela altura da direção normalizada. Desenhe atrás da cena sem escrever depth. Critério: andar 1000 unidades não muda o céu na tela.",
    "aiAdvancedPrompt": "Implemente um sky dome procedural. Entradas: corHorizonte, corZenite e corChao em espaço linear, expoente k, sunDir unitário no mundo, raio angular do sol em radianos e textura opcional de nuvens. Saída: cor HDR antes do tone mapping. Use a direção no mundo normalizada no fragment shader, sem translação da câmera. Force profundidade no plano far (z = w), com teste LEQUAL e sem escrita de depth; ajuste se o projeto usar reversed-Z. Aplique dithering se o alvo for de 8 bits. Critérios: nenhuma mudança ao transladar a câmera, sol fixo no mundo ao girar e nenhum pixel do céu sobre objetos opacos.",
    "aiCaveats": [
      "Calcular a direção com a posição de mundo sem subtrair a da câmera faz o horizonte se mover",
      "Interpolar direções normalizadas no vértice distorce o gradiente: normalize no fragment shader",
      "Com reversed-Z o far vale 0, e o truque z = w coloca o céu na frente de tudo",
      "Somar fog da cena ao dome pelo raio dele pinta o céu inteiro com a cor do fog"
    ],
    "libraries": [
      {
        "name": "three.js",
        "ecosystem": "JavaScript",
        "url": "https://threejs.org/docs/pages/Sky.html"
      }
    ],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "const sub = (a, b) => a.map((x, i) => x - b[i]);\nconst norm = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };\nconst mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);\nconst horizon = [0.8, 0.85, 0.9];\nconst zenith = [0.2, 0.35, 0.7];\n\nfunction skyColor(vertex, camera, k = 0.5) {\n  const d = norm(sub(vertex, camera));\n  const t = Math.pow(Math.max(d[1], 0), k);\n  return mix(horizon, zenith, t);\n}\n\n// the dome follows the camera: same local offset, same color\nconst offset = [Math.sqrt(15), 1, 0]; // d.y = 0.25\nconst at = (cam) => skyColor(cam.map((x, i) => x + offset[i] * 100), cam);\nconst a = at([0, 0, 0]);\nconst b = at([5000, 20, -300]);\nconsole.assert(Math.abs(a[0] - 0.5) < 1e-9, \"t = 0.5 gives red 0.5\");\nconsole.assert(a.every((x, i) => Math.abs(x - b[i]) < 1e-9), \"no parallax\");\nconsole.log(a.map((x) => x.toFixed(3)), b.map((x) => x.toFixed(3)));",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "sky dome",
      "skybox",
      "skysphere",
      "céu procedural",
      "gradiente de céu",
      "mapeamento equiretangular",
      "background no infinito"
    ],
    "tags": [
      "renderização",
      "shaders",
      "atmosfera",
      "web-3d",
      "procedural"
    ],
    "references": [
      {
        "title": "LearnOpenGL: Cubemaps",
        "url": "https://learnopengl.com/Advanced-OpenGL/Cubemaps",
        "kind": "article",
        "sourceName": "LearnOpenGL",
        "verified": true
      },
      {
        "title": "Animated Skybox Rendering and Lighting Techniques",
        "url": "https://advances.realtimerendering.com/s2006/Chapter2-Animated_skybox_rendering_and_lighting_techniques.pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2006, ATI Research",
        "verified": true
      }
    ]
  },
  {
    "slug": "star-field",
    "name": "Star Field",
    "ptName": "Campo de estrelas",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Desenha o céu noturno a partir de um catálogo de estrelas: posição, brilho e cor reais, girando conforme o local e a hora, com a Via Láctea em uma textura separada.",
    "technicalExplanation": "Cada estrela é tratada como um ponto a distância infinita: só importa a direção. O catálogo dá ascensão reta α e declinação δ, e o vetor unitário é (cos δ cos α, cos δ sin α, sin δ). Uma única rotação, função do tempo sideral local e da latitude, leva todo o céu ao referencial do observador. O tempo sideral avança cerca de 360,986° por dia solar. A magnitude é logarítmica e invertida: fluxo relativo = 10^(-0,4·m), então 5 magnitudes valem um fator 100. A cor vem do índice B-V ou da temperatura. A Via Láctea e as nebulosas são luz difusa e entram como mapa sem as estrelas brilhantes. O custo é um vértice por estrela: o Bright Star Catalogue tem cerca de 9 mil entradas, até magnitude 6,5.",
    "howItWorks": "Na carga, converta cada α e δ em vetor unitário e cada magnitude em intensidade linear. A cada quadro, calcule o tempo sideral: GMST em graus ≈ 280,4606 + 360,985647·D, com D em dias desde J2000.0, e some a longitude leste. Monte a rotação com esse ângulo e a latitude. Desenhe os pontos atrás da cena, sem translação da câmera, somando a cor com blending aditivo, e descarte o que ficar abaixo do horizonte. Exemplo: Sirius (α 101,29°, δ -16,72°) vista de Tóquio em 01/01/2000 às 12:00 UT1 fica a 24,7° de altura.",
    "problemsSolved": [
      "Como mostrar as constelações no lugar certo para uma cidade, data e hora?",
      "Como fazer o céu noturno girar de forma plausível sem pintar uma textura para cada momento?",
      "Por que minhas estrelas aleatórias parecem todas iguais e sem profundidade?"
    ],
    "whenToUse": [
      "Ciclo de dia e noite com local e data que importam",
      "Planetários, apps de astronomia e visualização educativa",
      "Cenas noturnas em que o usuário pode aproximar o campo de visão e uma textura borraria"
    ],
    "whenNotToUse": [
      "Céu estilizado ou de outro planeta, onde ruído procedural basta",
      "Cenas urbanas com poluição luminosa forte, em que quase nenhuma estrela aparece",
      "Fundo distante sempre em baixa resolução, onde um cubemap é mais simples"
    ],
    "advantages": [
      "Constelações reconhecíveis e coerentes com data e local",
      "Pontos continuam nítidos em qualquer campo de visão",
      "Poucos milhares de vértices e um único draw call cobrem o céu visível a olho nu"
    ],
    "limitations": [
      "Estrelas menores que um pixel cintilam quando a câmera se move; é preciso um tamanho mínimo com intensidade ajustada",
      "A faixa de brilho passa de mil vezes e, sem HDR e tone mapping, as fracas somem ou as fortes saturam",
      "Coordenadas J2000.0 sem correção de precessão acumulam cerca de 0,36° de erro em 26 anos",
      "O catálogo não traz planetas nem a Lua, que precisam de efemérides próprias"
    ],
    "applications": [
      "Planetários e atlas do céu interativos",
      "Jogos de mundo aberto com ciclo de dia e noite",
      "Simuladores de voo e navegação marítima",
      "Previsualização de locações noturnas em cinema"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "const rad = Math.PI / 180;\nfunction gmstDeg(jd) {\n  const d = jd - 2451545.0; // days since J2000.0 (UT1)\n  return (((280.46061837 + 360.98564736629 * d) % 360) + 360) % 360;\n}\nfunction altitudeDeg(raDeg, decDeg, latDeg, lonEastDeg, jd) {\n  const h = (gmstDeg(jd) + lonEastDeg - raDeg) * rad; // hour angle\n  const dec = decDeg * rad, lat = latDeg * rad;\n  return Math.asin(Math.sin(lat) * Math.sin(dec) +\n    Math.cos(lat) * Math.cos(dec) * Math.cos(h)) / rad;\n}\nconst flux = (mag) => Math.pow(10, -0.4 * mag);\n\n// Sirius seen from Tokyo, 2000-01-01 12:00 UT1\nconst alt = altitudeDeg(101.287, -16.716, 35.68, 139.69, 2451545.0);\nconst ratio = flux(-1.46) / flux(6.5);\nconsole.assert(Math.abs(alt - 24.7) < 0.1, \"altitude\");\nconsole.assert(Math.abs(ratio - 1528) < 2, \"flux ratio\");\n// One solar day later the sky is 0.9856 degrees ahead\nconsole.assert(Math.abs(gmstDeg(2451546.0) - 281.4463) < 0.001, \"sidereal rate\");\nconsole.log(alt.toFixed(1), ratio.toFixed(0));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um campo de estrelas em WebGL a partir de um array {raDeg, decDeg, mag}. Entradas: latitude, longitude leste e data UTC. Saída: pontos girados pelo tempo sideral local, com fluxo 10^(-0,4·mag). Critério: o polo celeste fica a uma altura igual à latitude.",
    "aiAdvancedPrompt": "Implemente um céu noturno com o Yale Bright Star Catalogue. Pré-processe α, δ, magnitude V e B-V em um buffer (vetor unitário, fluxo linear, cor). Parâmetros: latitude, longitude leste, instante UT1, exposição e tamanho mínimo do ponto em pixels. Calcule o GMST desde J2000.0 e aplique uma única matriz de rotação no vertex shader, sem translação da câmera. Use blending aditivo em alvo HDR, atenue perto do horizonte pela atmosfera e desenhe a Via Láctea como mapa sem estrelas brilhantes. Critério: a altura de Sirius em Tóquio, 2000-01-01 12:00 UT1, é 24,7° ± 0,2°, e o brilho integrado de cada estrela não muda com a resolução.",
    "aiKeywords": [
      "night sky",
      "star catalog",
      "sidereal time",
      "apparent magnitude",
      "equatorial coordinates",
      "Milky Way",
      "Bright Star Catalogue"
    ],
    "aiCaveats": [
      "Confira unidades: ascensão reta costuma vir em horas (1 h = 15°) e as funções trigonométricas pedem radianos",
      "Verifique o sinal da longitude e o mapeamento dos eixos equatoriais para o Y para cima da engine; longitude invertida gira o céu para a hora errada, e eixo trocado o espelha",
      "Calcule a Data Juliana em double na CPU; em float32 no shader a resolução cai para 0,25 dia e o céu salta cerca de 90°",
      "Não escale o fluxo só pelo tamanho do ponto sem normalizar pela área, senão o brilho fica errado"
    ],
    "tags": [
      "renderização",
      "atmosfera",
      "matemática",
      "web-3d",
      "hdr"
    ],
    "references": [
      {
        "title": "A Physically-Based Night Sky Model",
        "url": "https://cseweb.ucsd.edu/~henrik/papers/nightsky/",
        "kind": "paper",
        "sourceName": "Jensen et al., SIGGRAPH 2001",
        "verified": true
      },
      {
        "title": "Computing Approximate Sidereal Time",
        "url": "https://aa.usno.navy.mil/faq/GAST",
        "kind": "docs",
        "sourceName": "U.S. Naval Observatory",
        "verified": true
      },
      {
        "title": "BSC5P - Bright Star Catalog",
        "url": "https://heasarc.gsfc.nasa.gov/W3Browse/catalog/bsc5p.html",
        "kind": "docs",
        "sourceName": "NASA HEASARC",
        "verified": true
      }
    ]
  },
  {
    "slug": "moonlight",
    "name": "Moonlight",
    "ptName": "Luz da Lua",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "fenomeno_fisico",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Luz do Sol refletida pela Lua: uma direcional fraca e levemente mais quente que a solar. O tom azulado das cenas noturnas vem da percepção e é aplicado no tone mapping.",
    "technicalExplanation": "O luar é luz solar refletida por uma superfície escura, com albedo médio perto de 7% a 14% conforme a definição, e que reflete mais o vermelho que o azul. Fisicamente ele é um pouco mais quente que a luz do Sol. A Lua cheia entrega cerca de 0,05 a 0,3 lux no chão, centenas de milhares de vezes menos que o Sol, e o brilho cai muito fora da fase cheia. Em uma superfície difusa, L = E * albedo / π: com 0,1 lux e albedo 0,18, L ≈ 0,0057 cd/m². Nessa faixa os bastonetes dominam, a cor quase some e o pico de sensibilidade vai para comprimentos de onda menores (efeito Purkinje). A tela é muito mais clara que a cena, então o renderizador precisa simular essa percepção.",
    "howItWorks": "1. Posicione uma luz direcional na direção da Lua (disco de cerca de 0,5°) e escale a intensidade pela fase. 2. Renderize em HDR linear, com a cor física da luz, sem tingir de azul. 3. Calcule por pixel a luminância fotópica Y e a escotópica V. 4. Obtenha s em [0, 1] por uma transição suave em log10(Y), de -2 a 0,6. 5. Misture: cromaticidade = (1-s)*(0,25; 0,25) + s*original e luminância = 0,4468*(1-s)*V + s*Y. 6. Aplique exposição e tone mapping. Exemplo: Y = 0,04 cd/m² dá s ≈ 0,136, ou seja, a cor fica quase toda deslocada para o azul.",
    "problemsSolved": [
      "Como fazer uma cena parecer iluminada pela Lua sem parecer um dia pintado de azul?",
      "Por que meu render noturno fisicamente correto sai quente, saturado e com cara de fim de tarde?"
    ],
    "whenToUse": [
      "Ciclo de dia e noite em cenas externas com céu físico.",
      "Cenas noturnas em que a Lua é a principal fonte de luz e as sombras precisam ter direção."
    ],
    "whenNotToUse": [
      "Ambientes urbanos ou internos em que a luz artificial supera o luar por várias ordens de grandeza.",
      "Visualização radiométrica ou dados de sensor, em que o deslocamento perceptual falsearia os valores."
    ],
    "advantages": [
      "Usa o mesmo caminho de luz direcional e sombras do Sol.",
      "Separar física e percepção permite mudar a exposição sem refazer a iluminação.",
      "Lâmpadas e fogo mantêm a cor quente, porque a mistura depende da luminância do pixel."
    ],
    "limitations": [
      "Não existe fotometria mesópica única aceita para imagem: a curva s e o ponto azul (0,25; 0,25) do modelo de Jensen são empíricos, este tirado de pinturas.",
      "Com iluminância real e exposição diurna a imagem sai preta; a exposição automática sem limite transforma a noite em dia.",
      "Gradientes escuros produzem banding em saída de 8 bits sem dithering.",
      "O deslocamento de cor não reproduz a perda de acuidade visual nem a adaptação ao escuro ao longo do tempo."
    ],
    "applications": [
      "Jogos de mundo aberto com ciclo de dia e noite.",
      "Previsualização de cenas noturnas em cinema e animação.",
      "Simuladores de condução, voo e navegação noturna.",
      "Planetários e visualizações astronômicas."
    ],
    "aiBasicPrompt": "Adicione luar à cena: uma luz direcional fraca na direção da Lua, com cor quase neutra, renderizada em HDR linear. Aplique o azul só no pós-processamento, ponderado pela luminância do pixel. Verifique que uma lâmpada na cena continua laranja.",
    "aiAdvancedPrompt": "Implemente o luar em duas etapas. Iluminação: luz direcional com direção e fase da Lua como entradas, iluminância máxima de 0,25 lux na fase cheia e cor linear levemente mais quente que a do Sol. Percepção: passe de pós-processamento em HDR, antes do tone mapping, que calcula s = smoothstep(-2; 0,6; log10(Y)) com Y em cd/m², mistura a cromaticidade com (0,25; 0,25) por 1-s e usa 0,4468*V como luminância escotópica. Documente a escala entre unidades da cena e cd/m². Critério: pixels acima de 4 cd/m² saem idênticos à entrada e pixels abaixo de 0,01 cd/m² saem com x = y = 0,25.",
    "aiCaveats": [
      "Não pinte a luz direcional de azul e aplique o deslocamento Purkinje depois: o azul entra duas vezes.",
      "O shader precisa de luminância em cd/m²; aplicar log10 em unidades arbitrárias da engine desloca toda a transição.",
      "Converta para espaço de cor linear antes de calcular Y e proteja log10 contra zero.",
      "Intensidade de luz direcional em engines pode ser lux ou um número sem unidade; confirme antes de usar 0,25."
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "WGSL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Luar sobre uma superfície difusa e mistura de visão noturna (Jensen et al. 2000)\nfunction luminance(lux, albedo) {\n  return (lux * albedo) / Math.PI; // cd/m²\n}\n\n// s = 0: só bastonetes; s = 1: só cones\nfunction photopicWeight(Y) {\n  const t = Math.min(1, Math.max(0, (Math.log10(Y) + 2) / 2.6));\n  return t * t * (3 - 2 * t);\n}\n\n// x, y: cromaticidade; Y: luminância fotópica; V: escotópica\nfunction nightShift({ x, y, Y }, V) {\n  const s = photopicWeight(Y);\n  return {\n    x: (1 - s) * 0.25 + s * x,\n    y: (1 - s) * 0.25 + s * y,\n    Y: 0.4468 * (1 - s) * V + s * Y,\n    s,\n  };\n}\n\nconst Y = luminance(0.1, 0.18);\nconst out = nightShift({ x: 0.35, y: 0.36, Y }, Y / 0.4468);\nconsole.assert(Math.abs(Y - 0.00573) < 1e-5, \"luminância do cinza 18%\");\nconsole.assert(out.s === 0 && out.x === 0.25, \"regime escotópico\");\nconsole.assert(Math.abs(photopicWeight(0.04) - 0.136) < 1e-3, \"regime mesópico\");\nconsole.assert(photopicWeight(4) === 1, \"regime fotópico\");\nconsole.log(Y.toFixed(5), out);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "lunar illumination",
      "Purkinje effect",
      "night rendering",
      "scotopic vision",
      "mesopic tone mapping",
      "blue shift"
    ],
    "tags": [
      "iluminação",
      "luz",
      "atmosfera",
      "cor",
      "hdr",
      "renderização"
    ],
    "references": [
      {
        "title": "A Physically-Based Night Sky Model",
        "url": "https://graphics.cs.yale.edu/sites/default/files/nightsky.pdf",
        "kind": "paper",
        "sourceName": "Jensen et al., SIGGRAPH 2001",
        "verified": true
      },
      {
        "title": "Night Rendering (UUCS-00-016)",
        "url": "https://users.cs.utah.edu/docs/techreports/2000/pdf/UUCS-00-016.pdf",
        "kind": "paper",
        "sourceName": "University of Utah",
        "verified": true
      },
      {
        "title": "Moonlight",
        "url": "https://en.wikipedia.org/wiki/Moonlight",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": true
      }
    ]
  },
  {
    "slug": "weather-system",
    "name": "Weather System",
    "ptName": "Sistema de clima dinâmico",
    "categorySlug": "arquitetura-software",
    "conceptType": "padrao_arquitetural",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Gerenciador central que guarda o estado do clima e faz a transição gradual de céu, luz, neblina, vento, chuva e materiais entre sol, nublado e tempestade.",
    "technicalExplanation": "O sistema separa a decisão (qual clima vem) da apresentação (como ele aparece). Cada estado é um preset de parâmetros numéricos: cobertura de nuvens, intensidade do sol, densidade da neblina, vento, taxa de chuva. Na transição, cada parâmetro segue p = p0 + (p1 − p0)·s(u), com u = tempo/duração limitado a [0,1] e s(u) = 3u² − 2u³. Só o gerenciador escreve esses valores; céu, partículas, áudio e materiais apenas leem. Grandezas acumuladas, como umidade e poças, ficam fora da interpolação: são integradas no tempo, sobem com a chuva e descem devagar depois dela. O custo do gerenciador é O(número de parâmetros) por quadro; o peso real está nos efeitos que ele liga.",
    "howItWorks": "1) Defina presets para cada estado. 2) Escolha o próximo por roteiro, região ou sorteio com pesos por transição (cadeia de Markov). 3) Ao trocar, copie os valores atuais como origem, para que uma troca no meio de outra não salte. 4) A cada quadro, calcule u, aplique s(u) e publique o resultado num bloco compartilhado (uniforms). 5) Atualize a umidade à parte. Exemplo: cobertura de 0,2 para 1,0 em 20 s; aos 5 s, u = 0,25, s = 0,156 e a cobertura vale 0,325.",
    "problemsSolved": [
      "Como passar de um dia de sol para uma tempestade sem que o céu e a luz pulem de repente?",
      "Como fazer chuva, vento, som e chão molhado mudarem juntos e de forma coerente?"
    ],
    "whenToUse": [
      "Mundos com ciclo de dia e noite em que o clima muda durante a sessão",
      "Vários efeitos precisam reagir ao mesmo estado atmosférico",
      "Clima que afeta o jogo, como visibilidade ou piso escorregadio"
    ],
    "whenNotToUse": [
      "Cenas com um único clima fixo, onde iluminação pré-calculada resolve",
      "Previsão ou simulação meteorológica física, que exige modelo de fluidos e termodinâmica"
    ],
    "advantages": [
      "Uma única fonte de verdade para todos os efeitos",
      "Novos climas entram como dados, sem código novo",
      "Estado pequeno, fácil de salvar e sincronizar em rede"
    ],
    "limitations": [
      "Interpolar valores em escalas muito diferentes, como iluminância de 100000 para 5000 lux, parece desigual em linear; interpole em log ou EV",
      "Luz indireta, mapas de ambiente e reflexos pré-calculados ficam desatualizados quando o céu muda",
      "Chuva e nuvens somadas na tempestade podem estourar o orçamento de GPU justamente no pior caso",
      "Misturar presets não garante estados plausíveis: a chuva pode começar antes de haver nuvens se não houver atrasos por parâmetro"
    ],
    "applications": [
      "Jogos de mundo aberto",
      "Simuladores de voo e de direção",
      "Visualização arquitetônica com variação de clima",
      "Cenários de treino para visão computacional"
    ],
    "technologies": [
      "Unreal Engine",
      "Material Parameter Collection",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [
      {
        "name": "Day Sequence (plugin)",
        "ecosystem": "Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/day-sequence-time-of-day-plugin-for-unreal-engine"
      }
    ],
    "languages": [
      "JavaScript",
      "C++"
    ],
    "codeExample": "const presets = {\n  sunny: { cloud: 0.2, rain: 0, sunLux: 100000 },\n  storm: { cloud: 1.0, rain: 1, sunLux: 5000 },\n};\nconst smooth = (u) => u * u * (3 - 2 * u);\nconst lerp = (a, b, t) => a + (b - a) * t;\n\nfunction sample(from, to, elapsed, duration) {\n  const t = smooth(Math.min(Math.max(elapsed / duration, 0), 1));\n  const out = {};\n  for (const k in from) out[k] = lerp(from[k], to[k], t);\n  return out;\n}\n\n// A superfície molha rápido com chuva e seca devagar sem ela.\nfunction stepWetness(w, rain, dt) {\n  const rate = rain > 0 ? rain / 30 : -1 / 120;\n  return Math.min(Math.max(w + rate * dt, 0), 1);\n}\n\nconst now = sample(presets.sunny, presets.storm, 5, 20);\nconsole.assert(Math.abs(now.cloud - 0.325) < 1e-9, 'cobertura de nuvens');\nlet wet = 0;\nfor (let s = 0; s < 30; s++) wet = stepWetness(wet, 1, 1);\nfor (let s = 0; s < 60; s++) wet = stepWetness(wet, 0, 1);\nconsole.assert(Math.abs(wet - 0.5) < 1e-9, 'umidade residual');\nconsole.log(now, wet.toFixed(2));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um gerenciador de clima com os estados sunny, cloudy e stormy. Cada um é um preset (nuvens, sol, neblina, vento, chuva). A função setWeather(nome, segundos) faz a transição suave. Critério: nenhum parâmetro salta ao trocar de estado, mesmo no meio de outra transição.",
    "aiAdvancedPrompt": "Implemente um weather system separado da renderização. Entradas: presets por estado, matriz de pesos de transição, semente, dt. Saídas por quadro: um objeto de parâmetros (cobertura de nuvens, iluminância em lux, densidade de neblina, vento em m/s, chuva de 0 a 1, umidade de 0 a 1). Use smoothstep, interpole iluminância em escala log, permita atraso por parâmetro (nuvens antes da chuva) e integre a umidade com taxas distintas para molhar e secar. Critério: mesma semente e mesmos dt geram a mesma sequência; interromper uma transição não causa degrau.",
    "aiKeywords": [
      "dynamic weather",
      "weather state",
      "weather transition",
      "time of day",
      "surface wetness",
      "Markov chain"
    ],
    "aiCaveats": [
      "O agente costuma interpolar a partir do preset anterior em vez dos valores atuais, o que causa salto em transições interrompidas",
      "lerp(a, b, k*dt) a cada quadro depende do framerate e nunca chega exatamente ao alvo; use tempo acumulado",
      "Fixe unidades (lux, m/s, densidade por metro) para não misturar escalas entre céu, neblina e partículas",
      "Recriar sistemas de partículas ou materiais a cada troca sem liberar os antigos vaza buffers de GPU; altere intensidade e reutilize"
    ],
    "tags": [
      "arquitetura",
      "atmosfera",
      "simulação",
      "iluminação",
      "partículas"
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
        "title": "Using Material Parameter Collections in Unreal Engine",
        "url": "https://dev.epicgames.com/documentation/en-us/unreal-engine/using-material-parameter-collections-in-unreal-engine",
        "kind": "docs",
        "sourceName": "Epic Games",
        "verified": true
      }
    ]
  },
  {
    "slug": "rain-snow-particles",
    "name": "Rain & Snow Particles",
    "ptName": "Partículas de chuva e neve",
    "categorySlug": "particulas-fluidos",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Sistema de partículas que simula chuva e neve caindo num volume ao redor da câmera, com riscos esticados, flocos levados pelo vento e respingos no impacto.",
    "technicalExplanation": "A precipitação só precisa existir perto do observador. As partículas vivem numa caixa que acompanha a câmera e, ao sair por um lado, reentram pelo oposto, então o custo depende da densidade e do tamanho da caixa e não do tamanho do mundo. Cada gota cai em velocidade terminal mais vento, sem integrar gravidade. Uma gota de 2 mm cai a cerca de 6,5 m/s. Flocos caem em torno de 0,5 a 1,5 m/s e balançam de lado. A chuva é desenhada como um billboard esticado na direção da velocidade relativa à câmera, com comprimento ≈ |v| × tempo de exposição. O gargalo costuma ser o overdraw da transparência perto da lente. Longe dela, camadas com textura em movimento substituem partículas individuais.",
    "howItWorks": "1. Distribua N sementes numa caixa ao redor da câmera. 2. A cada quadro, some (velocidade terminal + vento) × dt. Na neve, some também uma oscilação lateral com fase aleatória por floco. 3. Aplique módulo nas coordenadas para a partícula voltar à caixa. 4. Desenhe a chuva como quad alinhado à velocidade: a 6,5 m/s e exposição de 1/60 s, o risco mede cerca de 0,11 m. 5. Compare a altura da gota com a do cenário (colisor simples ou mapa de altura visto de cima). 6. No cruzamento, crie um respingo curto no ponto de impacto, com uma sequência de sprites e tamanho e espelhamento aleatórios, e recoloque a gota no alto.",
    "problemsSolved": [
      "Como fazer chover ou nevar num mundo grande sem simular o céu inteiro?",
      "Como fazer a chuva parecer riscos rápidos em vez de pontos caindo?",
      "Como mostrar as gotas batendo no chão e nos telhados?"
    ],
    "whenToUse": [
      "Cenas externas em tempo real com clima que muda de intensidade",
      "Jogos e visualizações em que a câmera se move por áreas grandes",
      "Cenas em que o impacto da chuva em superfícies próximas é visível"
    ],
    "whenNotToUse": [
      "Chuva vista só ao longe, onde uma cortina em textura ou a névoa bastam",
      "Render offline de closes que exigem refração e deformação de cada gota",
      "Acúmulo de neve ou formação de poças, que pedem técnicas de superfície"
    ],
    "advantages": [
      "Custo quase independente do tamanho do mundo",
      "Chuva e neve compartilham o mesmo sistema e mudam por parâmetros",
      "A queda pode ser calculada no vertex shader a partir da semente e do tempo"
    ],
    "limitations": [
      "Sem teste de oclusão por cima, chove dentro de casas e sob marquises",
      "Muitos quads transparentes perto da câmera custam caro em overdraw",
      "Partículas finas menores que um pixel cintilam e somem",
      "Colisão por profundidade da tela perde superfícies fora do quadro ou escondidas"
    ],
    "applications": [
      "Clima dinâmico em jogos de mundo aberto",
      "Cenas urbanas noturnas com chuva sob postes de luz",
      "Simuladores de direção e voo",
      "Animações e experiências web com neve"
    ],
    "technologies": [
      "GPU instancing",
      "Compute shaders",
      "Vertex shaders",
      "Billboards"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "WGSL",
      "HLSL",
      "JavaScript"
    ],
    "codeExample": "// Uma gota numa caixa de 20 m que acompanha a câmera (metros e segundos).\nconst BOX = 20;\nconst wrap = (v, c) => {\n  const min = c - BOX / 2;\n  return min + ((((v - min) % BOX) + BOX) % BOX);\n};\n\nfunction step(p, vel, cam, ground, dt) {\n  const q = p.map((v, i) => v + vel[i] * dt);\n  let splash = null;\n  if (vel[1] < 0 && p[1] > ground && q[1] <= ground) {\n    const t = (p[1] - ground) / (p[1] - q[1]); // fração do passo até o impacto\n    splash = [p[0] + vel[0] * t * dt, ground, p[2] + vel[2] * t * dt];\n    q[1] += BOX; // renasce no alto\n  }\n  q[0] = wrap(q[0], cam[0]);\n  q[2] = wrap(q[2], cam[2]);\n  return { pos: q, splash };\n}\n\nconst vel = [2, -6.5, 0]; // vento em x, queda de uma gota de 2 mm\nconst r = step([9.99, 0.05, 0], vel, [0, 1.7, 0], 0, 1 / 60);\nconst streak = Math.hypot(...vel) / 60; // risco para exposição de 1/60 s\nconsole.assert(r.splash !== null && r.splash[1] === 0, 'deve respingar no chão');\nconsole.assert(r.pos[0] < -9.9, 'deve dar a volta na caixa');\nconsole.assert(Math.abs(streak - 0.113) < 0.001, 'comprimento do risco');\nconsole.log(r, streak.toFixed(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie chuva com partículas numa caixa de 20 m que segue a câmera. Entradas: quantidade, vento (m/s) e velocidade de queda (m/s). Desenhe cada gota como risco alinhado à velocidade. Verifique: ao andar 100 m, a densidade visível permanece igual.",
    "aiAdvancedPrompt": "Implemente chuva e neve na GPU com instancing, posição calculada no vertex shader a partir de semente, tempo, vento e caixa ao redor da câmera. Entradas: intensidade 0 a 1, velocidade terminal (chuva ≈ 6,5 m/s, neve ≈ 1 m/s), exposição (s), mapa de altura ortográfico visto de cima. Saídas: riscos com comprimento |v relativa| × exposição, flocos com oscilação lateral, respingos com vida curta no ponto de impacto. Verifique: nenhuma gota abaixo de teto coberto pelo mapa; nenhuma mudança de densidade com a câmera em movimento; tempo de GPU medido com intensidade 1.",
    "aiKeywords": [
      "precipitation",
      "rain streaks",
      "snowfall",
      "rain splashes",
      "camera-centered volume",
      "terminal velocity",
      "velocity-stretched billboard"
    ],
    "aiCaveats": [
      "O módulo deve ser feito em espaço de mundo, centrado na câmera. Prender as partículas ao espaço da câmera faz a chuva girar junto com ela.",
      "O operador % do JavaScript e o mod de HLSL (fmod) preservam o sinal negativo. Corrija antes de usar como volta na caixa.",
      "Velocidades em m/s precisam da escala da cena e de dt em segundos.",
      "Se realocar buffers ao mudar a quantidade, libere os antigos; melhor alocar o máximo e variar o número de instâncias desenhadas."
    ],
    "tags": [
      "partículas",
      "atmosfera",
      "gpu",
      "simulação",
      "colisão",
      "renderização"
    ],
    "references": [
      {
        "title": "Artist-Directable Real-Time Rain Rendering in City Environments",
        "url": "https://advances.realtimerendering.com/s2006/Chapter3-Artist-Directable_Real-Time_Rain_Rendering_in_City_Environments.pdf",
        "kind": "paper",
        "sourceName": "SIGGRAPH 2006 Course",
        "verified": true
      },
      {
        "title": "Photometric Model of a Rain Drop",
        "url": "https://www.cs.columbia.edu/CAVE/publications/pdfs/Garg_TR04.pdf",
        "kind": "paper",
        "sourceName": "Columbia University CAVE",
        "verified": true
      },
      {
        "title": "Fall Speeds and Masses of Solid Precipitation Particles",
        "url": "https://www.inscc.utah.edu/~garrett/ewExternalFiles/Fall%20speeds%20and%20masses%20of%20solid%20precipitation%20particles.pdf",
        "kind": "paper",
        "sourceName": "Journal of Geophysical Research",
        "verified": true
      }
    ]
  },
  {
    "slug": "wind-system",
    "name": "Wind System",
    "ptName": "Sistema de Vento",
    "categorySlug": "arquitetura-software",
    "conceptType": "padrao_arquitetural",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Campo de vento global que vegetação, partículas, fumaça e nuvens consultam, para que todos reajam à mesma direção, intensidade e rajadas.",
    "technicalExplanation": "O vento é uma função w(p, t) que devolve um vetor em espaço de mundo, em m/s. Uma forma comum soma três parcelas: vento base (direção unitária d vezes velocidade s), rajadas lidas de um mapa de ruído que desliza com o vento, e fontes locais (explosão, hélice) com atenuação pela distância: w = d·s·(1 + a·n(p − d·s·t)) + Σ locais. A amplitude a controla a força da rajada. Cada sistema consulta o mesmo w e responde à sua maneira: a partícula sofre arrasto, a planta verga conforme a rigidez, a nuvem translada. O campo pode ser analítico, uma textura 2D sobre o terreno ou um volume 3D simulado na GPU. O custo cresce com o número de fontes locais avaliadas e com a resolução da grade.",
    "howItWorks": "1. Defina direção, velocidade e amplitude de rajada em um único lugar.\n2. Para um ponto p, desloque a coordenada do mapa: q = p − d·s·t.\n3. Leia n no mapa, entre -1 e 1.\n4. Calcule a velocidade s·(1 + a·n). Com s = 5 m/s, a = 0,4 e n = 0,5, o resultado é 6 m/s.\n5. Some as fontes locais. Uma fonte radial de 4 m/s, raio 10 m e queda linear soma 2 m/s a 5 m do centro.\n6. Envie os mesmos parâmetros e o mesmo tempo para CPU e shaders. A rajada que passa em p chega 10 m adiante 2 s depois.",
    "problemsSolved": [
      "Como fazer grama, árvores e fumaça se inclinarem para o mesmo lado?",
      "Como fazer uma rajada atravessar o campo e atingir cada objeto na hora certa?",
      "Como fazer uma explosão empurrar folhas e partículas sem programar cada efeito?"
    ],
    "whenToUse": [
      "Cenas ao ar livre com vários efeitos que dependem de vento",
      "Clima dinâmico que muda direção e força em tempo de execução",
      "Jogos em que hélices, explosões ou habilidades perturbam o ambiente"
    ],
    "whenNotToUse": [
      "Há um só efeito animado e um uniform de direção resolve",
      "O ar precisa contornar obstáculos com precisão física, o que pede simulação de fluidos",
      "Cena interna ou estática sem elementos que reajam ao ar"
    ],
    "advantages": [
      "Direção e rajadas coerentes entre sistemas",
      "Um só controle para o clima e para a direção de arte",
      "Cada consumidor pode escolher o nível de detalhe da amostra"
    ],
    "limitations": [
      "O campo analítico ignora paredes e terreno: o vento atravessa a casa e move a planta dentro dela",
      "Misturar espaço local e de mundo faz instâncias rotacionadas vergarem em direções diferentes",
      "Se o tempo cresce sem limite em float de 32 bits, o deslocamento do mapa perde precisão e a animação treme",
      "Mudar d ou s com t grande faz o termo d·s·t saltar; acumule o deslocamento quadro a quadro"
    ],
    "applications": [
      "Vegetação e grama em mundos abertos",
      "Deriva de fumaça, neve, chuva e poeira",
      "Movimento e sombras de nuvens",
      "Tecidos, cordas e cabelos",
      "Áudio ambiente que acompanha as rajadas"
    ],
    "aiBasicPrompt": "Crie um módulo de vento global com direção, velocidade em m/s e amplitude de rajada. Exponha windAt(posiçãoMundo, tempo) e use a mesma função em grama e partículas. Critério: ao girar a direção em 90 graus, os dois acompanham.",
    "aiAdvancedPrompt": "Implemente um vento global para web. Entradas: direção unitária XZ, velocidade em m/s, amplitude de rajada, gust map repetível, metros por texel e até N fontes radiais com raio e força. Saída: windAt(p, t) em JavaScript e a função equivalente no shader, ambas em espaço de mundo. Acumule o deslocamento do mapa a cada quadro (offset += d·s·dt) para que mudanças de vento não causem saltos. Ligue vegetação, partículas e nuvens à mesma fonte. Critérios: CPU e GPU diferem menos de 0,05 m/s nos mesmos pontos, e uma rajada percorre s metros por segundo.",
    "aiCaveats": [
      "Converta o vetor para espaço local antes de vergar malhas com rotação",
      "Declare unidades: m/s no campo; a conversão para ângulo ou deslocamento pertence a cada consumidor",
      "O filtro de textura da GPU usa o centro do texel e precisão limitada; alinhe a amostragem da CPU",
      "Varie a fase por instância para as plantas não oscilarem em sincronia"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL",
      "WGSL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL",
      "WGSL"
    ],
    "codeExample": "// Mapa de rajadas 4x4 que se repete; valores entre -1 e 1.\nconst gust = [0, 0.6, 1, 0.2, -0.4, 0, 0.5, -0.2, -1, -0.5, 0, 0.3, 0.2, 0.8, -0.3, -0.6];\nconst CELL = 10; // metros por texel\nconst texel = (i, j) => gust[(((j % 4) + 4) % 4) * 4 + (((i % 4) + 4) % 4)];\nconst mix = (a, b, t) => a + (b - a) * t;\nfunction sampleGust(x, z) {\n  const u = x / CELL, v = z / CELL;\n  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j;\n  return mix(mix(texel(i, j), texel(i + 1, j), fu),\n             mix(texel(i, j + 1), texel(i + 1, j + 1), fu), fv);\n}\n// Fonte única: vegetação, partículas e nuvens chamam esta função.\nconst wind = { dir: [1, 0], speed: 5, gustAmp: 0.4 };\nfunction windAt(x, z, t) {\n  const scroll = wind.speed * t;\n  const g = sampleGust(x - wind.dir[0] * scroll, z - wind.dir[1] * scroll);\n  const s = wind.speed * (1 + wind.gustAmp * g);\n  return [wind.dir[0] * s, wind.dir[1] * s];\n}\nconst agora = windAt(20, 0, 0);\nconst depois = windAt(30, 0, 2); // a rajada andou 10 m em 2 s\nconsole.assert(Math.abs(agora[0] - 7) < 1e-9, \"rajada máxima = 7 m/s\");\nconsole.assert(Math.abs(agora[0] - depois[0]) < 1e-9, \"rajada viaja com o vento\");\nconsole.log(agora, depois);",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "global wind field",
      "gust map",
      "wind vector field",
      "vento global",
      "rajadas",
      "wind zones"
    ],
    "tags": [
      "arquitetura",
      "vegetação",
      "partículas",
      "animação",
      "atmosfera",
      "procedural"
    ],
    "references": [
      {
        "title": "GPU Gems 3, Chapter 6: GPU-Generated Procedural Wind Animations for Trees",
        "url": "https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch06.html",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "GPU Gems 3, Chapter 16: Vegetation Procedural Animation and Shading in Crysis",
        "url": "https://developer.nvidia.com/gpugems/GPUGems3/gpugems3_ch16.html",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "Wind Simulation in God of War",
        "url": "https://gdcvault.com/play/1025972/Wind-Simulation-in-God-of",
        "kind": "video",
        "sourceName": "GDC Vault",
        "verified": true
      }
    ]
  },
  {
    "slug": "dust-haze",
    "name": "Dust & Haze",
    "ptName": "Poeira e névoa seca",
    "categorySlug": "iluminacao-renderizacao",
    "conceptType": "fenomeno_fisico",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Partículas finas suspensas no ar (aerossóis) que reduzem a visibilidade, lavam o contraste ao longe e espalham luz na direção do observador.",
    "technicalExplanation": "Cada raio perde luz por extinção (absorção mais espalhamento) e ganha luz do ambiente espalhada para a câmera, o airlight. Em meio homogêneo: L = L0·T + A·(1 - T), com T = exp(-σ·d). A lei de Koschmieder liga σ à visibilidade V: σ ≈ 3,912/V para contraste limite de 2%. Com o limite de 5%, usado no alcance óptico meteorológico, σ ≈ 3/V. Aerossóis têm tamanho próximo ou maior que o comprimento de onda, então seguem o espalhamento de Mie: pouca dependência de cor na névoa e forte pico para a frente, em volta do sol. Poeira mineral absorve mais o azul e puxa o céu para tons ocres. A densidade cai com a altitude, em geral modelada por exp(-h/H).",
    "howItWorks": "1) Escolha a visibilidade V da cena e calcule σ = 3,912/V. Para V = 10 km, σ ≈ 0,391 por km. 2) Meça a distância d do raio dentro da camada, na mesma unidade de V. 3) Calcule a transmitância T = exp(-σ·d). Em 5 km, T ≈ 0,141. 4) Misture em espaço linear: cor = superfície·T + névoa·(1 - T). 5) Ilumine a cor da névoa com sol e céu, usando uma função de fase com pico frontal. 6) Se houver altura, integre σ·exp(-h/H) ao longo do raio em vez de multiplicar por d.",
    "problemsSolved": [
      "Como fazer montanhas distantes parecerem longe em vez de recortadas e nítidas?",
      "Como mostrar um dia empoeirado ou seco, com o céu esbranquiçado em volta do sol?"
    ],
    "whenToUse": [
      "Paisagens abertas em que a distância precisa ser legível",
      "Cenas desérticas, poluídas ou de tempo seco com visibilidade controlada",
      "Quando o mesmo parâmetro de visibilidade deve afetar céu e geometria"
    ],
    "whenNotToUse": [
      "Interiores pequenos, em que o efeito na escala de metros quase não aparece",
      "Plumas locais de poeira com forma visível, que pedem partículas ou volume",
      "Cenas espaciais ou sem atmosfera"
    ],
    "advantages": [
      "Um parâmetro físico, a visibilidade em km, controla a intensidade",
      "A forma homogênea custa uma exponencial por pixel",
      "Reforça a profundidade e a escala da cena"
    ],
    "limitations": [
      "A fórmula fechada supõe densidade e iluminação constantes no raio e ignora sombras dentro da névoa",
      "Misturar em sRGB em vez de linear altera o meio-tom e a cor do horizonte",
      "Unidades trocadas entre metros da cena e σ por km erram a extinção em 1000 vezes",
      "Aplicar névoa e perspectiva aérea do céu ao mesmo tempo conta a extinção duas vezes"
    ],
    "applications": [
      "Jogos de mundo aberto",
      "Simuladores de voo e de direção",
      "Visualização arquitetônica e urbana",
      "Cinema e animação"
    ],
    "technologies": [
      "WebGL",
      "WebGPU",
      "GLSL"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "GLSL"
    ],
    "codeExample": "// Poeira e névoa seca: visibilidade -> extinção -> cor observada\nfunction extinction(visibilityKm) {\n  return 3.912 / visibilityKm; // Koschmieder, contraste de 2%\n}\n\nfunction applyHaze(surface, haze, distanceKm, visibilityKm) {\n  const t = Math.exp(-extinction(visibilityKm) * distanceKm);\n  return surface.map((c, i) => c * t + haze[i] * (1 - t));\n}\n\nconst haze = [0.70, 0.62, 0.50]; // cor linear da poeira iluminada\nconst black = [0, 0, 0];\n\n// Na distância de visibilidade, um alvo preto guarda 2% de contraste\nconst far = applyHaze(black, haze, 10, 10);\nconst contrast = 1 - far[0] / haze[0];\nconsole.assert(Math.abs(contrast - 0.02) < 1e-4);\n\nconst mid = applyHaze(black, haze, 5, 10);\nconsole.assert(Math.abs(mid[0] - 0.601) < 0.001);\nconsole.log(extinction(10).toFixed(4), contrast.toFixed(3), mid);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione névoa de poeira no shader da cena. Entradas: visibilidade em km, cor linear da névoa e distância do fragmento. Use σ = 3,912/V e cor = superfície·T + névoa·(1 - T). Teste: com d = V, sobra 2% do contraste.",
    "aiAdvancedPrompt": "Implemente névoa de aerossol em um passe de pós-processamento. Entradas: cor HDR linear, profundidade, posição da câmera, direção do sol, visibilidade V em km, escala de altura H e anisotropia g. Calcule σ0 = 3,912/V, integre analiticamente σ0·exp(-h/H) ao longo do raio, obtenha T e some o airlight com céu ambiente mais sol pela fase de Henyey-Greenstein. Trate o pixel de céu sem duplicar a atmosfera já calculada. Saída: cor HDR antes do tone mapping. Aceite: alvo preto a distância V no nível do solo guarda 2% de contraste e o halo cresce ao olhar para o sol.",
    "aiKeywords": [
      "aerosol",
      "Koschmieder visibility",
      "haze",
      "dust",
      "airlight",
      "extinction coefficient",
      "Mie scattering",
      "transmittance"
    ],
    "aiCaveats": [
      "Converta a profundidade do buffer em distância ao longo do raio, não use o valor não linear",
      "Confira se σ e a distância usam a mesma unidade",
      "Raios quase horizontais causam divisão por zero na integral de altura; trate o limite"
    ],
    "tags": [
      "atmosfera",
      "iluminação",
      "óptica",
      "renderização",
      "shaders"
    ],
    "references": [
      {
        "title": "Physically Based and Scalable Atmospheres in Unreal Engine (SIGGRAPH 2020 slides)",
        "url": "https://blog.selfshadow.com/publications/s2020-shading-course/hillaire/s2020_pbs_hillaire_slides.pdf",
        "kind": "article",
        "sourceName": "SIGGRAPH 2020 PBS Course",
        "verified": true
      },
      {
        "title": "WMO CIMO Guide, Part I, Chapter 9: Measurement of visibility",
        "url": "https://old.wmo.int/extranet/pages/prog/www/IMOP/publications/CIMO-Guide/Prelim_2018_ed/8_I_9_en_MR_tc.pdf",
        "kind": "docs",
        "sourceName": "World Meteorological Organization",
        "verified": true
      }
    ]
  },
  {
    "slug": "heat-shimmer",
    "name": "Heat Shimmer",
    "ptName": "Ondulação de calor",
    "categorySlug": "shaders-materiais",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Distorção em tela que imita o ar quente tremulando: desloca as UVs de leitura da cena com ruído animado, limitado por uma máscara de calor e pela profundidade.",
    "technicalExplanation": "No ar, o índice de refração n depende da densidade: a pressão fixa, n - 1 é proporcional a 1/T (T em kelvin). Com n - 1 ≈ 0,000272 a 20 °C e 0,000239 a 60 °C, a diferença é pequena, mas a luz atravessa muitas bolhas de ar quente em movimento e chega com direção que varia no tempo. Em tempo real não se traça esse caminho. Renderiza-se a cena em uma textura e lê-se cada pixel em um ponto deslocado: cor = cena(uv + ruído(uv, t) · força · máscara). O efeito é uma aproximação em espaço de tela: só reorganiza pixels já visíveis, não curva raios e não produz a imagem espelhada de uma miragem. O custo é uma passada com poucas leituras de textura por pixel coberto.",
    "howItWorks": "1. Renderize a cena opaca em um render target com cor e profundidade. 2. Desenhe a região quente como plano, volume ou máscara de tela, descartando pixels já cobertos por objetos à frente dela. 3. Amostre um ruído ou mapa de normais que rola para cima no tempo. 4. Multiplique por uma força em pixels e pela máscara, que cai com a altura e nas bordas. Exemplo: ruído (0,5; -1), força 4 px e máscara 0,75 dão deslocamento de (1,5; -3) px. 5. Leia a profundidade no ponto deslocado: se ele estiver à frente da região quente, use a UV original. 6. Leia a cor e escreva o pixel.",
    "problemsSolved": [
      "Como fazer o ar acima do asfalto ou do deserto tremer?",
      "Como mostrar que um escapamento ou uma fogueira está quente sem desenhar fumaça?",
      "Por que meu efeito de calor distorce o personagem que está na frente dele?"
    ],
    "whenToUse": [
      "Asfalto, deserto e telhados sob sol forte vistos de longe e rente ao chão",
      "Saída de turbinas, escapamentos, fogueiras e lava",
      "Quando a cena já tem uma passada de cor que pode ser lida como textura"
    ],
    "whenNotToUse": [
      "Cenas frias ou câmera de cima, sem um caminho longo de luz rente à superfície quente",
      "Quando é preciso o reflexo invertido de uma miragem ou precisão óptica",
      "Em VR sem testar: o deslocamento diferente em cada olho pode causar desconforto"
    ],
    "advantages": [
      "Custa poucas leituras de textura e só nos pixels cobertos",
      "Força, velocidade e área são controladas direto pela arte",
      "Funciona sobre qualquer geometria já renderizada"
    ],
    "limitations": [
      "Não há informação fora da tela: perto das bordas a leitura estica a última linha de pixels",
      "Sem teste de profundidade, objetos em primeiro plano vazam para dentro da distorção",
      "Força fixa em pixels muda de aparência com a resolução e o FOV",
      "Transparentes desenhados depois da cópia da cena não são distorcidos"
    ],
    "applications": [
      "Estradas e pistas em jogos de corrida",
      "Jatos e escapamentos de veículos",
      "Desertos e ambientes vulcânicos",
      "Fogueiras, forjas e explosões"
    ],
    "technologies": [
      "GLSL",
      "WebGL",
      "WebGPU"
    ],
    "libraries": [],
    "languages": [
      "GLSL",
      "WGSL",
      "JavaScript"
    ],
    "codeExample": "const clamp = (x, a, b) => Math.min(b, Math.max(a, x));\n// refratividade do ar (n - 1), proporcional à densidade a pressão fixa\nconst refractivity = (celsius) => 0.000272 * 293.15 / (273.15 + celsius);\n\n// height: metros acima da superfície quente\nconst heatMask = (height, maxHeight) => clamp(1 - height / maxHeight, 0, 1);\n\n// noise em [-1, 1]; deslocamento devolvido em UV\nfunction shimmerOffset(noise, strengthPx, mask, width, height) {\n  return [noise[0] * strengthPx * mask / width,\n          noise[1] * strengthPx * mask / height];\n}\n\n// profundidades lineares em metros: anula o desvio se o pixel original\n// ou a amostra deslocada pertencer a um objeto à frente do calor\nfunction safeOffset(offset, pixelDepth, sampledDepth, heatDepth) {\n  return Math.min(pixelDepth, sampledDepth) < heatDepth ? [0, 0] : offset;\n}\n\nconst delta = refractivity(20) - refractivity(60);\nconsole.assert(Math.abs(delta - 0.0000327) < 0.000001);\n\nconst off = shimmerOffset([0.5, -1], 4, heatMask(0.5, 2), 1920, 1080);\nconsole.assert(Math.abs(off[0] * 1920 - 1.5) < 1e-9);\nconsole.assert(Math.abs(off[1] * 1080 + 3) < 1e-9);\nconsole.assert(safeOffset(off, 50, 3, 20)[0] === 0);\nconsole.assert(safeOffset(off, 3, 50, 20)[0] === 0);\nconsole.assert(safeOffset(off, 50, 50, 20) === off);\nconsole.log(delta.toFixed(7), off);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Crie um pós-processo de ondulação de calor. Entradas: textura de cor da cena, textura de ruído, tempo e máscara de calor. Desloque a UV em no máximo 4 px, com o ruído subindo. Saída: cor final. Verifique que com máscara 0 a imagem fica idêntica à original.",
    "aiAdvancedPrompt": "Implemente heat shimmer em espaço de tela. Entradas: cor da cena e profundidade linear, geometria ou máscara da região quente, ruído de dois canais em [-1, 1], tempo. Parâmetros: forçaPx referida a 1080 px de altura, velocidade de subida, escala do ruído, altura máxima, distância de início. Atenue pela altura, nas bordas da região e nas bordas da tela. Se a profundidade no pixel original ou no ponto deslocado for menor que a da região quente, use a UV original. Saídas: cor composta e um modo de depuração que mostra a máscara. Aceite se força 0 reproduzir a cena pixel a pixel e um objeto à frente não se deformar.",
    "aiKeywords": [
      "heat haze",
      "heat distortion",
      "screen-space refraction",
      "UV distortion",
      "noise scrolling",
      "post-processing",
      "depth mask"
    ],
    "aiCaveats": [
      "Converta o deslocamento de pixels para UV dividindo por largura e altura; o mesmo valor em UV nos dois eixos distorce pela proporção da tela",
      "Compare profundidades no mesmo espaço: o depth buffer em perspectiva não é linear",
      "Não leia e escreva a mesma textura na mesma passada: use um render target separado",
      "Recrie o render target no redimensionamento e libere o antigo para não vazar memória de GPU"
    ],
    "tags": [
      "shaders",
      "pós-processamento",
      "atmosfera",
      "óptica",
      "ruído"
    ],
    "references": [
      {
        "title": "GPU Gems 2, capítulo 19: Generic Refraction Simulation",
        "url": "https://developer.nvidia.com/gpugems/gpugems2/part-ii-shading-lighting-and-shadows/chapter-19-generic-refraction-simulation",
        "kind": "article",
        "sourceName": "NVIDIA Developer",
        "verified": true
      },
      {
        "title": "Mirage Principles",
        "url": "https://aty.sdsu.edu/mirages/mirprin.html",
        "kind": "article",
        "sourceName": "Andrew T. Young, SDSU",
        "verified": true
      }
    ]
  }
];
