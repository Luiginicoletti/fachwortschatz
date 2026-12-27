import type { SeedConcept } from "./types";

export const CONCEPTS_PART_18: SeedConcept[] = [
  {
    "slug": "coyote-time",
    "name": "Coyote Time",
    "ptName": "Tolerância de pulo após a borda",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Janela curta em que o personagem ainda pode pular depois de sair andando de uma plataforma. Perdoa o botão apertado um pouco tarde.",
    "technicalExplanation": "O pulo deixa de depender do booleano \"está no chão\" e passa a depender de um temporizador. Enquanto há chão, o temporizador fica cheio (T). No ar, ele perde dt a cada atualização. O pulo vale se o temporizador for maior que zero. No código publicado de Celeste, T = 0,1 s, cerca de 6 quadros a 60 Hz. Jump buffering é o complemento para quem aperta cedo: o aperto fica guardado em um segundo temporizador e dispara ao tocar o chão. O pulo exige os dois temporizadores positivos e zera ambos ao executar, o que impede um pulo extra no ar. O custo é O(1). A janela precisa ser medida em tempo ou em passos fixos de física, senão muda com a taxa de quadros.",
    "howItWorks": "1. No chão: coyote = T. No ar: coyote = max(0, coyote - dt).\n2. Ao apertar pulo: buffer = B. Caso contrário: buffer = max(0, buffer - dt).\n3. Se coyote > 0 e buffer > 0, aplica a velocidade de pulo e zera os dois.\nExemplo com T = 0,1 s a 60 Hz (dt ≈ 0,0167 s): o personagem sai da borda e aperta no 4º quadro no ar. Antes do teste restam 0,1 - 4 × 0,0167 ≈ 0,033 s, então pula. No 7º quadro o temporizador já zerou e o aperto não vale como pulo do chão.",
    "problemsSolved": [
      "Por que o jogador diz que apertou pulo na beirada e o personagem caiu?",
      "Como deixar o pulo de um jogo de plataforma menos rígido sem mudar o desenho das fases?"
    ],
    "whenToUse": [
      "Jogos de plataforma 2D ou 3D em que pular de bordas é ação frequente",
      "Controladores de personagem com física, em que o contato com o chão oscila em quinas e rampas",
      "Outras ações com pré-condição que acaba de sumir, como pular de uma parede recém-largada"
    ],
    "whenNotToUse": [
      "Jogos em grade ou por turnos, em que a posição é discreta e não há reflexo envolvido",
      "Simuladores que precisam reproduzir a física sem ajuda ao jogador"
    ],
    "advantages": [
      "Reduz quedas que o jogador percebe como injustas",
      "Custa um temporizador e uma comparação por personagem",
      "A tolerância é ajustada por um único número"
    ],
    "limitations": [
      "Janela longa fica visível: o personagem parece pular do ar e pode alcançar vãos maiores que o previsto",
      "Contada em quadros com taxa variável, a duração muda de uma máquina para outra",
      "Se o temporizador não for zerado no pulo, o jogador ganha um segundo pulo no ar",
      "Em rede, cliente e servidor precisam usar a mesma janela, senão o servidor corrige o pulo"
    ],
    "applications": [
      "Jogos de plataforma como Celeste",
      "Controladores de personagem em primeira e terceira pessoa",
      "Pulo de parede e saída de escadas ou cordas",
      "Protótipos de game feel ao lado de jump buffering"
    ],
    "technologies": [
      "Unity",
      "Godot",
      "GameMaker"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C#",
      "GDScript"
    ],
    "codeExample": "const COYOTE = 0.1, BUFFER = 0.1; // segundos\n\nfunction createJump() {\n  let coyote = 0, buffer = 0;\n  return function update(dt, grounded, pressed) {\n    coyote = grounded ? COYOTE : Math.max(0, coyote - dt);\n    buffer = pressed ? BUFFER : Math.max(0, buffer - dt);\n    if (coyote > 0 && buffer > 0) {\n      coyote = 0; // consome os dois: evita pulo duplo\n      buffer = 0;\n      return true;\n    }\n    return false;\n  };\n}\n\nconst dt = 1 / 60;\nlet step = createJump();\nstep(dt, true, false); // no chão\nfor (let i = 0; i < 3; i++) step(dt, false, false); // caiu da borda\nconst late = step(dt, false, true); // 4º quadro no ar\nconsole.assert(late === true, \"coyote time\");\nconsole.assert(step(dt, false, true) === false, \"sem pulo duplo\");\n\nstep = createJump();\nstep(dt, false, true); // aperta antes de pousar\nconst early = step(dt, true, false); // pousa no quadro seguinte\nconsole.assert(early === true, \"jump buffer\");\nconsole.log({ late, early });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Adicione coyote time de 0,1 s ao meu controlador de personagem. Permita pular até 0,1 s depois de sair andando de uma borda, use dt em segundos e garanta que só exista um pulo por saída do chão.",
    "aiAdvancedPrompt": "Implemente coyote time e jump buffering no controlador. Entradas: dt, grounded, jumpPressed (só na borda de descida do botão). Parâmetros: COYOTE = 0,1 s e BUFFER = 0,1 s, ajustáveis. Saída: booleano que indica pular neste passo. Rode no passo fixo de física, zere os dois temporizadores ao pular e não conceda coyote time quando o personagem deixar o chão por causa do próprio pulo. Critério: testes mostram pulo aceito 4 quadros após a borda a 60 Hz, recusado após 8, e nenhum pulo duplo.",
    "aiKeywords": [
      "coyote time",
      "jump grace period",
      "jump buffering",
      "input buffering",
      "ledge forgiveness",
      "platformer game feel"
    ],
    "aiCaveats": [
      "Se grounded continuar verdadeiro no quadro seguinte ao pulo, o temporizador recarrega e permite pular de novo. Ignore o chão enquanto a velocidade vertical for de subida.",
      "Confira a unidade de dt. Em motores que entregam milissegundos, uma janela de 0.1 expira no primeiro quadro.",
      "Ao zerar a velocidade vertical de queda no pulo tardio, o arco fica igual ao do chão. Somar o impulso à queda produz um pulo mais baixo."
    ],
    "tags": [
      "game-feel",
      "ux",
      "animação",
      "física",
      "colisão"
    ],
    "references": [
      {
        "title": "Celeste & Forgiveness",
        "url": "https://maddymakesgames.com/articles/celeste_and_forgiveness/index.html",
        "kind": "article",
        "sourceName": "Maddy Thorson",
        "verified": true
      },
      {
        "title": "Celeste: Player.cs (JumpGraceTime)",
        "url": "https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs",
        "kind": "repo",
        "sourceName": "GitHub NoelFB/Celeste",
        "verified": true
      }
    ]
  },
  {
    "slug": "hitstop",
    "name": "Hitstop",
    "ptName": "Pausa de impacto",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Congela por poucos frames quem bate e quem apanha no instante do acerto, para o jogador perceber o contato e sentir o peso do golpe.",
    "technicalExplanation": "Hitstop é um contador de frames por objeto. Enquanto ele é maior que zero, a animação e o movimento daquele objeto não avançam, mas o jogo continua lendo input e pode atualizar efeitos, câmera e som. A duração costuma crescer com o dano e ter um teto. Em Super Smash Bros. Melee a base é floor(d/3 + 3), com d = dano e limite de 20 frames: 15 de dano dão 8 frames, cerca de 133 ms a 60 fps. Contar em passos fixos de simulação mantém a mesma duração em monitores de 60 ou 144 Hz. Não confunda com hitstun, o período seguinte em que a vítima já se move pelo knockback e ainda não pode agir.",
    "howItWorks": "1. A colisão entre hitbox e hurtbox confirma o acerto. 2. O jogo calcula a duração: com 15 de dano e a base do Melee, floor(15/3 + 3) = 8 frames. 3. Atacante e vítima recebem o contador; knockback e hitstun ficam guardados. 4. A cada passo fixo, quem tem contador acima de zero só o decrementa. A vítima pode tremer apenas no desenho, sem mover as caixas de colisão. 5. Inputs feitos na pausa vão para um buffer. 6. No nono passo, a animação retoma e o knockback é aplicado.",
    "problemsSolved": [
      "Por que meus golpes parecem atravessar o inimigo sem peso?",
      "Como deixar o jogador perceber qual ataque acertou e com que força?"
    ],
    "whenToUse": [
      "Jogos de luta, ação e plataforma com golpes corpo a corpo",
      "Para diferenciar golpes fracos e fortes pela duração da pausa",
      "Acertos decisivos, como o último golpe de um combo ou um contra-ataque"
    ],
    "whenNotToUse": [
      "Armas de disparo rápido ou dano contínuo, em que pausas seguidas viram engasgo",
      "Lutas com muitos jogadores, em que uma pausa longa deixa terceiros atacarem quem está preso",
      "Simulações que buscam movimento fisicamente contínuo"
    ],
    "advantages": [
      "Custa um contador por objeto",
      "Comunica a força do golpe sem arte nova",
      "Dá ao jogador alguns frames para confirmar o acerto e preparar a próxima ação"
    ],
    "limitations": [
      "Pausar o relógio global congela também menus, áudio, partículas e temporizadores que deveriam seguir",
      "Durações em frames mudam de tempo real se a lógica roda presa à taxa da tela",
      "Golpes de múltiplos acertos acumulam pausas e arrastam o ritmo sem um valor próprio ou um teto",
      "Em jogo em rede, o contador precisa fazer parte do estado sincronizado e restaurado no rollback"
    ],
    "applications": [
      "Golpes em jogos de luta",
      "Ataques de espada em jogos de ação",
      "Pisão em inimigos em jogos de plataforma",
      "Parry e bloqueio perfeito"
    ],
    "technologies": [
      "Loop de passo fixo",
      "Máquina de estados de animação",
      "Buffer de input"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C#",
      "C++"
    ],
    "codeExample": "// 60 passos fixos por segundo; a duração do hitstop é contada em passos\nconst hitstopFrames = (dano, max = 20) =>\n  Math.min(max, Math.floor(dano / 3 + 3)); // fórmula base do Melee\n\nfunction step(world) {\n  if (world.input === 'attack') world.buffered = true; // input continua lido\n  for (const f of world.fighters) {\n    if (f.freeze > 0) f.freeze--; // parado: não move nem anima\n    else f.x += f.vx;\n  }\n  world.sparks += 1; // efeitos seguem no relógio deles\n}\n\nfunction hit(attacker, victim, dano) {\n  attacker.freeze = victim.freeze = hitstopFrames(dano);\n  victim.vx = dano * 0.5; // knockback calculado agora, aplicado depois\n}\n\nconst a = { x: 0, vx: 2, freeze: 0 };\nconst b = { x: 10, vx: 0, freeze: 0 };\nconst world = { fighters: [a, b], sparks: 0, input: 'attack' };\nhit(a, b, 15);\nfor (let i = 0; i < 8; i++) step(world);\nconsole.assert(a.x === 0 && b.x === 10 && world.sparks === 8 && world.buffered);\nstep(world);\nconsole.assert(a.x === 2 && b.x === 17.5);\nconsole.log(hitstopFrames(15), a.x, b.x); // 8 2 17.5",
    "codeLanguage": "javascript",
    "visualDemoKey": "hitstop",
    "aiBasicPrompt": "Adicione hitstop ao meu combate: ao confirmar um acerto, congele atacante e vítima por N passos fixos, proporcional ao dano e com teto. Não pause o jogo inteiro. Mostre um teste em que as posições não mudam durante os N passos.",
    "aiAdvancedPrompt": "Implemente hitstop em um loop fixo de 60 Hz. Entradas: evento de acerto, dano, multiplicador do golpe e teto em frames. Saída: contador de freeze em atacante e vítima; projéteis têm regra própria. Congele animação e movimento, mantenha input em buffer, som, partículas e interface. Guarde o knockback e aplique ao zerar o contador. Trema só o sprite ou a malha da vítima, sem mover hitbox nem hurtbox. Teste: com N = 8, posições ficam iguais por 8 passos e mudam no 9º; um comando dado na pausa é executado depois; o resultado é igual a 60 e 144 Hz de renderização.",
    "aiKeywords": [
      "hitstop",
      "hit pause",
      "hit lag",
      "freeze frame",
      "game feel",
      "impact feedback",
      "combat juice"
    ],
    "aiCaveats": [
      "Não use sleep nem bloqueie a thread: o quadro para de ser desenhado e o input pode se perder",
      "Zerar o time scale global congela tudo, inclusive temporizadores que dependem de tempo escalado",
      "Converta frames em tempo com a taxa da simulação: 8 frames são 133 ms a 60 Hz e 56 ms a 144 Hz",
      "Um novo acerto durante a pausa precisa de regra explícita: substituir ou usar o maior valor, sem somar sem limite"
    ],
    "tags": [
      "game-feel",
      "animação",
      "colisão",
      "ux"
    ],
    "references": [
      {
        "title": "\"Thinking About Hitstop\" – Sakurai's Famitsu Column, Vol. 490-1",
        "url": "https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/",
        "kind": "article",
        "sourceName": "Source Gaming (tradução de coluna de Masahiro Sakurai)",
        "verified": true
      },
      {
        "title": "Hitlag",
        "url": "https://www.ssbwiki.com/Hitlag",
        "kind": "docs",
        "sourceName": "SmashWiki",
        "verified": true
      }
    ]
  },
  {
    "slug": "impact-frame",
    "name": "Impact Frame",
    "ptName": "Quadro de impacto",
    "categorySlug": "animacao-comportamento",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Quadro muito curto, invertido ou de alto contraste, exibido no contato de um golpe ou explosão para marcar o instante do impacto.",
    "technicalExplanation": "Vem da animação japonesa, onde desenhos estilizados, muitas vezes monocromáticos, interrompem a ação em golpes e explosões. Em tempo real, é uma troca breve da imagem final: inversão (saída = 1 - cor), silhueta em duas cores por limiar de luminância ou flash branco. Dura poucos quadros (1 a 3 é um bom ponto de partida; 1 quadro a 60 fps são 16,7 ms). A inversão pura quase não altera cinzas médios, por isso o limiar costuma dar mais contraste. Ligar e desligar o efeito forma um par de mudanças opostas de luminância, ou seja, um flash. A WCAG 2.3.1 limita a três flashes gerais ou vermelhos em qualquer intervalo de 1 s, salvo quando a área ou a intensidade ficam abaixo dos limiares.",
    "howItWorks": "1. O jogo detecta o contato e dispara um temporizador em quadros. 2. Antes do efeito, um limitador verifica quantos flashes ocorreram no último segundo. 3. Um passe de pós-processamento calcula L = 0,2126 R + 0,7152 G + 0,0722 B em RGB linear. 4. Pixels acima do limiar viram uma cor e os demais viram outra. 5. Após N quadros, a imagem normal volta. Exemplo: um fundo cinza sRGB 40 tem L ≈ 0,021. Com limiar 0,18 invertido, ele vira branco (L = 1), uma mudança de 0,98. Com limite de 3, golpes em 0, 100, 200 e 300 ms geram flash só nos três primeiros.",
    "problemsSolved": [
      "Como fazer um golpe parecer mais forte sem criar uma animação nova?",
      "Como destacar o instante exato do contato no meio de muitos efeitos?"
    ],
    "whenToUse": [
      "Golpes finalizadores, críticos ou aparos raros em jogos de ação",
      "Cinemáticas e animação 2D ou 3D com estética de anime",
      "Explosões e disparos que marcam um ponto de virada"
    ],
    "whenNotToUse": [
      "Ataques comuns e rápidos, que repetiriam o flash várias vezes por segundo",
      "Quando o jogador ativou redução de flashes ou de movimento",
      "Interfaces de trabalho ou conteúdo de leitura"
    ],
    "advantages": [
      "Custo baixo: um passe de tela cheia por poucos quadros",
      "Funciona sobre qualquer cena já renderizada",
      "Comunica o contato mesmo sem som"
    ],
    "limitations": [
      "Flashes repetidos ou grandes podem provocar crises em pessoas fotossensíveis",
      "Duração contada em quadros muda entre 30 e 144 Hz; defina também um tempo em ms",
      "Compressão de vídeo e queda de quadros podem borrar ou pular um efeito de 1 quadro",
      "Perde força quando usado em todo golpe"
    ],
    "applications": [
      "Jogos de luta e de ação",
      "Animação de combate no estilo anime",
      "Trailers e cinemáticas",
      "Efeitos de explosão e de habilidade especial"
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
    "codeExample": "// Impact frame: limiar de luminância, inversão e limite de 3 flashes por segundo.\nconst lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;\nconst lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);\n\n// Preto no branco invertido: o que era claro vira preto, o resto vira branco.\nconst impact = (rgb, t = 0.18) => (lum(rgb) > t ? [0, 0, 0] : [255, 255, 255]);\n\nfunction createGate(max = 3, windowMs = 1000) {\n  let hits = [];\n  return now => {\n    hits = hits.filter(h => now - h <= windowMs);\n    if (hits.length >= max) return false;\n    hits.push(now);\n    return true;\n  };\n}\n\nconst background = [40, 40, 40];\nconst delta = lum(impact(background)) - lum(background);\nconsole.assert(delta > 0.97 && delta < 0.99, 'fundo escuro deve virar branco');\n\nconst allow = createGate();\nconst result = [0, 100, 200, 300, 1001].map(allow);\nconsole.assert(result.join() === 'true,true,true,false,true', 'limite errado');\nconsole.log(delta.toFixed(3), result);",
    "codeLanguage": "javascript",
    "visualDemoKey": "hitstop",
    "aiBasicPrompt": "Adicione um impact frame ao golpe crítico: por 2 quadros, mostre a cena em preto e branco invertido e depois restaure. Limite a 3 flashes por segundo e crie uma opção para desativar. Teste disparando 10 golpes em 1 s: no máximo 3 flashes.",
    "aiAdvancedPrompt": "Implemente um passe de pós-processamento de impact frame. Entradas: textura da cena, evento de contato, duração em ms (padrão 33), limiar de luminância (padrão 0,18), duas cores. Saída: imagem final em dois tons enquanto ativo, idêntica à original fora disso. Calcule a luminância em RGB linear e evite converter sRGB duas vezes. Adicione um limitador global de 3 flashes em janela deslizante de 1 s, compartilhado com outros efeitos de flash, e uma opção de acessibilidade que troca o efeito por um contorno local. Verifique com teste automatizado do limitador e captura do quadro ativo.",
    "aiKeywords": [
      "impact frame",
      "flash frame",
      "inverted frame",
      "hit feedback",
      "post-processing",
      "photosensitivity",
      "anime effects"
    ],
    "aiCaveats": [
      "Inverter em espaço linear e em sRGB dá resultados diferentes; escolha um e documente",
      "1 - cor em buffer HDR gera valores negativos; aplique depois do tone mapping",
      "Contar o limite por efeito deixa vários efeitos somarem mais de 3 flashes por segundo",
      "Se o hitstop pausar o relógio do jogo, o flash fica ligado durante toda a pausa; use tempo real"
    ],
    "tags": [
      "animação",
      "game-feel",
      "pós-processamento",
      "shaders",
      "ux"
    ],
    "references": [
      {
        "title": "Understanding Success Criterion 2.3.1: Three Flashes or Below Threshold",
        "url": "https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html",
        "kind": "docs",
        "sourceName": "W3C WAI",
        "verified": false
      },
      {
        "title": "The Kanada style now",
        "url": "https://animetudes.com/2021/07/09/the-kanada-style-now/",
        "kind": "article",
        "sourceName": "Animétudes",
        "verified": true
      },
      {
        "title": "Learn How to Add Accents to Your Animations With Impact Frames",
        "url": "https://80.lv/articles/learn-how-to-add-accents-to-your-animations-with-impact-frames",
        "kind": "article",
        "sourceName": "80 Level",
        "verified": true
      }
    ]
  },
  {
    "slug": "perceived-latency",
    "name": "Perceived Latency",
    "ptName": "Latência percebida",
    "categorySlug": "arquitetura-software",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Quanto uma espera parece durar para o usuário. Retorno visual imediato e conteúdo em etapas melhoram essa sensação, mesmo quando o tempo total não muda.",
    "technicalExplanation": "O usuário julga o intervalo entre a ação e a resposta visível, e o que vê durante a espera. Nielsen dá três limites: até 0,1 s parece instantâneo; até 1 s o raciocínio segue sem interrupção, embora a demora seja notada; 10 s é o limite para manter a atenção na tarefa. Na web, o INP resume a página por uma das interações mais lentas, medida do clique, toque ou tecla até o próximo quadro pintado: atraso de entrada + processamento dos handlers + atraso de apresentação. É bom até 200 ms e ruim acima de 500 ms, no percentil 75 dos acessos reais. O INP não mede quando o dado chega do servidor. Por isso são duas metas: confirmar a ação cedo e concluir a tarefa cedo.",
    "howItWorks": "1. Meça cada ação: tempo até o primeiro retorno e até o resultado. 2. Pinte uma confirmação antes do trabalho pesado, como o botão pressionado. 3. Escolha o indicador pela duração: nada abaixo de 1 s, esqueleto ou spinner até 10 s, percentual e cancelar acima disso. 4. Adie o que não afeta o próximo quadro. Exemplo: 40 ms de entrada + 180 ms de processamento + 30 ms de apresentação dão 250 ms; se for a interação mais lenta da página, esse é o INP. Adiar 150 ms do processamento para depois da pintura reduz para 100 ms.",
    "problemsSolved": [
      "Por que meu app parece travado se o servidor responde rápido?",
      "Como mostrar que o clique foi recebido enquanto os dados não chegam?"
    ],
    "whenToUse": [
      "Ações frequentes em que o usuário espera resposta direta, como clicar, digitar e arrastar.",
      "Telas que dependem de rede e levam mais de 1 s para mostrar conteúdo.",
      "Operações longas em que é possível informar o andamento."
    ],
    "whenNotToUse": [
      "Para esconder uma lentidão que dá para remover na origem com cache, consulta melhor ou menos código.",
      "Para mostrar sucesso antes da confirmação em ações irreversíveis, como um pagamento."
    ],
    "advantages": [
      "Melhora a sensação de rapidez sem exigir um backend mais rápido.",
      "Retorno imediato evita que o usuário repita o clique.",
      "Os limiares dão critérios de aceite mensuráveis."
    ],
    "limitations": [
      "Não reduz o tempo real: uma espera de 15 s continua interrompendo a tarefa.",
      "Indicador que pisca em respostas curtas chama atenção para a demora.",
      "Esqueleto com dimensões diferentes do conteúdo final causa salto de layout.",
      "O INP medido em máquina rápida de desenvolvimento esconde a demora de celulares modestos."
    ],
    "applications": [
      "Feeds e painéis com esqueleto de tela",
      "Botões de curtir e enviar com atualização otimista",
      "Upload e exportação com barra de progresso",
      "Navegação com pré-carregamento da próxima tela"
    ],
    "technologies": [
      "INP",
      "Event Timing API",
      "requestAnimationFrame",
      "Web Workers"
    ],
    "libraries": [
      {
        "name": "web-vitals",
        "ecosystem": "npm",
        "url": "https://github.com/GoogleChrome/web-vitals"
      }
    ],
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "codeExample": "// Latência de uma interação, a base do INP: entrada + handlers + apresentação (ms)\nconst latencyOf = ({ input, processing, presentation }) =>\n  input + processing + presentation;\n\nconst rate = (ms) =>\n  ms <= 200 ? 'bom' : ms <= 500 ? 'precisa melhorar' : 'ruim';\n\n// Limiares de Nielsen (s) decidem o retorno visual\nconst feedback = (s) => {\n  if (s <= 0.1) return 'só o resultado';\n  if (s <= 1) return 'resultado, sem indicador';\n  if (s <= 10) return 'indicador de espera';\n  return 'progresso percentual e cancelar';\n};\n\nconst before = { input: 40, processing: 180, presentation: 30 };\n// 150 ms de trabalho não visual passam para depois da pintura\nconst after = { ...before, processing: before.processing - 150 };\n\nconsole.assert(latencyOf(before) === 250 && rate(latencyOf(before)) === 'precisa melhorar');\nconsole.assert(latencyOf(after) === 100 && rate(latencyOf(after)) === 'bom');\nconsole.assert(feedback(3) === 'indicador de espera');\nconsole.log(latencyOf(before), latencyOf(after), feedback(3));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Revise a tela indicada e liste cada ação do usuário com o tempo até o primeiro retorno visual e até o resultado. Proponha um retorno para as que passam de 0,1 s. Entregue uma tabela com ação, tempos atuais e mudança.",
    "aiAdvancedPrompt": "Entrada: o código de um fluxo web e a lista de interações críticas. Instrumente o INP com web-vitals e registre atraso de entrada, processamento e apresentação. Para cada interação acima de 200 ms, pinte o retorno antes do trabalho pesado e divida ou adie o resto. Para cargas acima de 1 s, use esqueleto com as dimensões finais; acima de 10 s, progresso e cancelamento. Saída: diff e medições antes e depois com CPU reduzida. Critério: INP até 200 ms e nenhum salto de layout na troca do esqueleto.",
    "aiKeywords": [
      "perceived performance",
      "skeleton screen",
      "response time limits",
      "INP",
      "feedback imediato",
      "latência percebida"
    ],
    "aiCaveats": [
      "setTimeout ou uma Promise resolvida não garantem pintura: a microtarefa roda antes do próximo quadro e o timer pode disparar antes dele.",
      "Medições de tempo no navegador estão em ms; os limiares de Nielsen costumam vir em segundos.",
      "INP rápido com spinner não prova que o conteúdo chegou rápido; meça o resultado à parte.",
      "Atualização otimista precisa de reversão visível quando o servidor recusa."
    ],
    "tags": [
      "ux",
      "performance",
      "web-vitals",
      "carregamento",
      "game-feel"
    ],
    "references": [
      {
        "title": "Website Response Times",
        "url": "https://www.nngroup.com/articles/website-response-times/",
        "kind": "article",
        "sourceName": "Nielsen Norman Group",
        "verified": true
      },
      {
        "title": "Interaction to Next Paint (INP)",
        "url": "https://web.dev/articles/inp?hl=en",
        "kind": "docs",
        "sourceName": "web.dev",
        "verified": true
      }
    ]
  },
  {
    "slug": "optimistic-ui",
    "name": "Optimistic UI",
    "ptName": "Interface otimista",
    "categorySlug": "arquitetura-software",
    "conceptType": "padrao_arquitetural",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "A interface mostra o resultado de uma ação antes da resposta do servidor. Se o pedido falha, desfaz a mudança e avisa o usuário.",
    "technicalExplanation": "O cliente guarda duas coisas: o último estado confirmado pelo servidor e uma fila de operações pendentes. O que aparece na tela é derivado: visível = pendentes.reduce(aplicar, confirmado). Sucesso move a operação para o confirmado. Erro remove a operação da fila, e o rollback sai de graça sem apagar ações posteriores. Restaurar uma cópia antiga do estado é mais simples, mas com dois pedidos em voo pode desfazer o que deu certo. A latência de rede continua igual; muda o momento em que o usuário vê o efeito. O servidor segue como fonte da verdade e pode recusar ou corrigir o valor previsto.",
    "howItWorks": "1. O usuário age, por exemplo curte um post com 10 curtidas, em um app que aceita várias curtidas por pessoa. 2. O cliente cria uma operação com id e delta +1 e mostra 11. 3. O pedido segue em segundo plano; um segundo clique gera outra operação e a tela mostra 12. 4. Se o primeiro pedido falha, ele sai da fila: 10 + 1 = 11. 5. Se o segundo tem sucesso, o confirmado passa a 11 e a fila esvazia. 6. A falha aparece em uma mensagem com opção de tentar de novo, e uma releitura alinha o cliente com o servidor.",
    "problemsSolved": [
      "Como fazer o botão de curtir responder na hora mesmo com rede lenta?",
      "Como deixar o usuário continuar editando enquanto o salvamento acontece?"
    ],
    "whenToUse": [
      "Ações frequentes, com alta taxa de sucesso e resultado previsível no cliente, como curtir, marcar tarefa ou reordenar lista.",
      "Mudanças reversíveis, em que mostrar um estado errado por alguns segundos não causa dano."
    ],
    "whenNotToUse": [
      "Pagamentos, exclusões definitivas e envios que não podem parecer concluídos sem confirmação.",
      "Quando o resultado depende de regra que só o servidor conhece, como estoque ou saldo."
    ],
    "advantages": [
      "O efeito da ação aparece sem esperar a ida e volta da rede.",
      "Permite encadear ações sem bloquear a interface com spinners."
    ],
    "limitations": [
      "Restaurar um snapshot após erro apaga mudanças feitas por pedidos posteriores que ainda estão em voo ou já tiveram sucesso.",
      "Uma releitura iniciada antes da mutação pode chegar depois e sobrescrever o valor otimista; é preciso cancelar ou ignorar essa resposta.",
      "Itens criados no cliente usam id temporário. Ações sobre eles antes da resposta precisam ser enfileiradas ou remapeadas.",
      "Se a aba fecha antes do envio terminar, o usuário viu um sucesso que pode não ter sido gravado."
    ],
    "applications": [
      "Curtidas e reações em redes sociais",
      "Envio de mensagens em chats com estado de pendente",
      "Quadros kanban com arrastar e soltar",
      "Listas de tarefas"
    ],
    "technologies": [
      "React",
      "TanStack Query"
    ],
    "libraries": [
      {
        "name": "TanStack Query",
        "ecosystem": "npm",
        "url": "https://tanstack.com/query/v5/docs/framework/react/guides/optimistic-updates"
      },
      {
        "name": "React (useOptimistic)",
        "ecosystem": "npm",
        "url": "https://react.dev/reference/react/useOptimistic"
      }
    ],
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "codeExample": "// Estado na tela = estado confirmado + operações pendentes.\nlet confirmado = { curtidas: 10 };\nlet pendentes = [];\n\nconst aplicar = (estado, op) => ({ curtidas: estado.curtidas + op.delta });\nconst visivel = () => pendentes.reduce(aplicar, confirmado);\n\nfunction enviar(id, delta) {\n  pendentes.push({ id, delta });\n}\n\nfunction responder(id, ok) {\n  const op = pendentes.find((p) => p.id === id);\n  if (!op) return;\n  pendentes = pendentes.filter((p) => p !== op);\n  if (ok) confirmado = aplicar(confirmado, op);\n}\n\nenviar('a', 1);\nenviar('b', 1);\nconsole.assert(visivel().curtidas === 12, 'duas ações pendentes');\n\nresponder('a', false); // só a operação \"a\" é desfeita\nconsole.assert(visivel().curtidas === 11, 'b continua na tela');\n\nresponder('b', true);\nconsole.assert(visivel().curtidas === 11 && confirmado.curtidas === 11);\nconsole.log('curtidas:', visivel().curtidas);\n",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Implemente optimistic update no botão de curtir: mostre o novo total no clique, envie o pedido e faça rollback com mensagem de erro se falhar. Critério: com o servidor respondendo 500, o total volta ao valor confirmado.",
    "aiAdvancedPrompt": "Implemente optimistic update na lista de tarefas. Entradas: estado confirmado, ações de criar, editar e remover, e a API. Saída: estado visível derivado do confirmado mais uma fila de operações pendentes com id. Em React, avalie useOptimistic; com TanStack Query, use onMutate, cancelQueries, rollback em onError e invalidação em onSettled. Trate ids temporários e envie chave de idempotência nas retentativas. Critério: teste com duas ações em voo em que a primeira falha e a segunda permanece na tela.",
    "aiKeywords": [
      "optimistic update",
      "rollback",
      "useOptimistic",
      "onMutate",
      "pending state",
      "idempotency key"
    ],
    "aiCaveats": [
      "useOptimistic mostra o valor otimista só enquanto a Action está em andamento. Se o estado real não for atualizado no sucesso, a tela volta ao valor antigo.",
      "O setter de useOptimistic precisa ser chamado dentro de uma Action ou de startTransition.",
      "Retentar um POST sem chave de idempotência pode duplicar o registro."
    ],
    "tags": [
      "ux",
      "arquitetura",
      "performance",
      "sistemas-distribuídos"
    ],
    "references": [
      {
        "title": "useOptimistic",
        "url": "https://react.dev/reference/react/useOptimistic",
        "kind": "docs",
        "sourceName": "React",
        "verified": true
      },
      {
        "title": "Optimistic Updates",
        "url": "https://tanstack.com/query/v5/docs/framework/react/guides/optimistic-updates",
        "kind": "docs",
        "sourceName": "TanStack Query",
        "verified": true
      }
    ]
  },
  {
    "slug": "graceful-degradation",
    "name": "Graceful Degradation",
    "ptName": "Degradação graciosa",
    "categorySlug": "arquitetura-software",
    "conceptType": "padrao_arquitetural",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Projetar o sistema para manter a função essencial quando uma dependência, a rede ou um recurso avançado falha, ou quando a carga passa da capacidade.",
    "technicalExplanation": "Classifique cada função como essencial ou opcional e transforme dependências rígidas em dependências flexíveis: se a opcional falha, a resposta segue com cache, valor padrão ou sem aquele bloco. Sob sobrecarga há duas alavancas. Degradar reduz o custo por pedido. Load shedding recusa parte dos pedidos. A invariante é carga servida × custo médio ≤ capacidade. Progressive enhancement parte do caminho inverso: começa numa base que funciona e acrescenta recursos quando o ambiente os suporta. O modo degradado é um caminho de código raro e, sem teste, tende a falhar justo quando é preciso.",
    "howItWorks": "1) Defina o núcleo e o fallback de cada parte opcional. 2) Detecte a falha com timeout, taxa de erro ou circuit breaker, e a sobrecarga com fila, CPU ou latência. 3) Troque para o fallback e, se não bastar, recuse primeiro o tráfego de baixa prioridade. Exemplo: capacidade de 1000 unidades/s, resposta completa custa 10 e a reduzida custa 4. A 180 pedidos/s, cerca de 74% precisam ser reduzidos. A 300 pedidos/s, mesmo com todos reduzidos cabem 250, e 50 são recusados. 4) Volte ao modo completo quando os sinais se recuperarem.",
    "problemsSolved": [
      "Como manter a compra funcionando quando o serviço de recomendações cai?",
      "O que fazer quando chegam mais pedidos do que o servidor consegue atender?",
      "Como a página pode continuar usável num navegador ou rede sem o recurso avançado?"
    ],
    "whenToUse": [
      "Há funções opcionais que dependem de serviços que podem falhar ou ficar lentos.",
      "Picos de tráfego podem passar da capacidade provisionada.",
      "O produto roda em dispositivos, navegadores ou redes muito diferentes."
    ],
    "whenNotToUse": [
      "O dado precisa estar correto e um valor antigo ou padrão causaria dano, como saldo ou autorização.",
      "Não existe resposta parcial útil: nesse caso falhe de forma clara."
    ],
    "advantages": [
      "Uma falha local deixa de derrubar o fluxo inteiro.",
      "Reduz o risco de falha em cascata por sobrecarga.",
      "O usuário continua completando a tarefa principal."
    ],
    "limitations": [
      "O fallback roda pouco e costuma quebrar sem que ninguém note.",
      "Cache e valores padrão envelhecem e podem mostrar preço ou estoque errado.",
      "Um gatilho mal calibrado liga o modo degradado sem necessidade.",
      "Recusar pedidos sem limitar retries do cliente pode aumentar a carga."
    ],
    "applications": [
      "Lojas que mostram os mais vendidos quando a personalização falha",
      "Busca que consulta um índice menor sob pico",
      "Aplicações web que funcionam sem WebGL mostrando uma imagem estática",
      "Apps offline que leem dados salvos no aparelho"
    ],
    "aiBasicPrompt": "Liste as dependências deste serviço e marque cada uma como essencial ou opcional. Para as opcionais, implemente timeout e fallback. Critério: um teste derruba cada dependência opcional e o fluxo principal ainda responde com sucesso e indica que está degradado.",
    "aiAdvancedPrompt": "Entrada: mapa de dependências, capacidade medida, latência alvo e prioridade de cada rota. Projete a degradação em níveis: fallback por dependência com timeout e circuit breaker, redução de custo por pedido sob sobrecarga e load shedding por prioridade. Saída: código, gatilhos com histerese, métrica de tempo em modo degradado, alerta e chave manual para ligar ou desligar cada nível. Critério: teste de carga acima da capacidade mantém a rota essencial dentro da latência alvo, e testes de falha injetada exercitam todos os fallbacks.",
    "aiCaveats": [
      "Não use fallback permissivo em autenticação, autorização ou pagamento.",
      "Informe a unidade de cada timeout e some os retries: eles podem passar do prazo do chamador.",
      "Um fallback que chama outro serviço pode sobrecarregá-lo justamente durante a falha.",
      "Peça testes que forcem o caminho degradado; o caminho feliz não o cobre."
    ],
    "technologies": [
      "Circuit breaker",
      "Cache",
      "Feature flags"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "TypeScript"
    ],
    "codeExample": "const capacity = 1000; // unidades de trabalho por segundo\nconst cost = { full: 10, lite: 4 }; // lite: sem recomendações\n\nfunction plan(rps) {\n  // fração mínima de respostas lite para caber na capacidade\n  const excess = rps * cost.full - capacity;\n  const lite = Math.min(1, Math.max(0, excess / (rps * (cost.full - cost.lite))));\n  const perRequest = cost.full - lite * (cost.full - cost.lite);\n  const served = Math.min(rps, capacity / perRequest);\n  return { lite, served, shed: rps - served };\n}\n\nfunction recommendations(fetchLive) {\n  try { return { items: fetchLive(), degraded: false }; }\n  catch { return { items: ['mais vendidos'], degraded: true }; }\n}\n\nconsole.assert(plan(80).lite === 0 && plan(80).shed === 0);\nconsole.assert(Math.abs(plan(180).lite - 0.7407) < 1e-3);\nconsole.assert(Math.round(plan(300).shed) === 50);\nconsole.assert(recommendations(() => { throw new Error('timeout'); }).degraded);\nconsole.log(plan(180), plan(300));\n",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "graceful degradation",
      "progressive enhancement",
      "load shedding",
      "fallback",
      "circuit breaker",
      "soft dependency",
      "resilience"
    ],
    "tags": [
      "arquitetura",
      "sistemas-distribuídos",
      "ux",
      "performance"
    ],
    "references": [
      {
        "title": "Addressing Cascading Failures",
        "url": "https://sre.google/sre-book/addressing-cascading-failures/",
        "kind": "docs",
        "sourceName": "Google SRE Book",
        "verified": true
      },
      {
        "title": "REL05-BP01 Implement graceful degradation to transform applicable hard dependencies into soft dependencies",
        "url": "https://docs.aws.amazon.com/wellarchitected/2022-03-31/framework/rel_mitigate_interaction_failure_graceful_degradation.html",
        "kind": "docs",
        "sourceName": "AWS Well-Architected",
        "verified": true
      },
      {
        "title": "Design for graceful degradation",
        "url": "https://docs.cloud.google.com/architecture/framework/reliability/graceful-degradation",
        "kind": "docs",
        "sourceName": "Google Cloud",
        "verified": true
      }
    ]
  },
  {
    "slug": "progressive-disclosure",
    "name": "Progressive Disclosure",
    "ptName": "Revelação progressiva",
    "categorySlug": "arquitetura-software",
    "conceptType": "padrao_arquitetural",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Mostra primeiro as opções mais usadas e deixa as avançadas em um segundo nível, aberto a pedido. Reduz o que a pessoa precisa ler para começar.",
    "technicalExplanation": "A interface é dividida em dois níveis: o inicial tem o que a maioria usa com frequência; o secundário tem o raro ou avançado e só aparece a pedido. O custo se desloca: quem fica no primeiro nível lê menos e erra menos, quem precisa do segundo paga um clique e precisa saber que ele existe. A decisão que importa é o corte, feito com análise de tarefas, dados de uso e teste de usabilidade. O controle que abre o segundo nível deve ser visível e ter um rótulo que diga o que há atrás dele. Nielsen alerta que mais de dois níveis costuma prejudicar a usabilidade, porque as pessoas se perdem. A variante staged disclosure divide a tarefa em etapas lineares, como um assistente, e falha quando as etapas dependem umas das outras.",
    "howItWorks": "1. Liste as opções da tarefa. 2. Meça em quantas sessões cada uma é usada. 3. Defina um corte; por exemplo, 20% das sessões, valor escolhido pelo projeto. Em 10 sessões, cópias aparece em 8, cor em 5, margens em 1 e escala em 0: cópias e cor ficam na tela inicial, margens e escala vão para o painel avançado. 4. Confira a cobertura: 9 das 10 sessões terminam sem abrir o painel. 5. Crie um botão visível, com rótulo específico, que expõe o estado aberto ou fechado. 6. Teste com pessoas e ajuste o corte.",
    "problemsSolved": [
      "Como simplificar um formulário cheio de opções sem remover funções?",
      "Como evitar que iniciantes mexam em ajustes avançados sem querer?",
      "Como atender iniciantes e especialistas na mesma tela?"
    ],
    "whenToUse": [
      "Há muitas opções e poucas são usadas na maioria das sessões",
      "Ajustes avançados confundem ou causam erros em quem está começando",
      "A tarefa se divide em etapas pouco dependentes, caso de staged disclosure"
    ],
    "whenNotToUse": [
      "Quase todas as opções são usadas com frequência",
      "A pessoa precisa comparar os valores ocultos com os visíveis para decidir",
      "A informação escondida é crítica, como custo, risco ou ação irreversível"
    ],
    "advantages": [
      "Menos itens para ler na primeira tela",
      "Menos erros de quem é iniciante",
      "Especialistas não precisam percorrer opções raras na tela principal"
    ],
    "limitations": [
      "O que está escondido pode nunca ser descoberto, sobretudo com rótulos vagos como \"Mais\"",
      "Um corte errado obriga a maioria a abrir o painel em toda sessão",
      "Valores ocultos já alterados continuam valendo e a pessoa pode não perceber",
      "Mais de dois níveis tende a desorientar"
    ],
    "applications": [
      "Diálogos de impressão e exportação",
      "Painéis de parâmetros avançados em editores 3D e de imagem",
      "Assistentes de configuração em etapas",
      "Filtros de busca adicionais"
    ],
    "technologies": [
      "HTML",
      "WAI-ARIA"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "HTML"
    ],
    "codeExample": "// Divide opções entre a tela inicial e o painel avançado pelo uso medido.\nfunction splitByUsage(sessions, options, minShare) {\n  const primary = [];\n  const advanced = [];\n  for (const name of options) {\n    const used = sessions.filter((s) => s.includes(name)).length;\n    (used / sessions.length >= minShare ? primary : advanced).push(name);\n  }\n  // Fração das sessões que nunca precisou abrir o painel avançado.\n  const covered = sessions.filter((s) => s.every((n) => primary.includes(n)));\n  return { primary, advanced, coverage: covered.length / sessions.length };\n}\n\nconst sessions = [\n  ['cópias'], ['cópias', 'cor'], ['cor'], ['cópias'], ['cor', 'cópias'],\n  ['cópias'], ['cópias', 'margens'], ['cor'], ['cópias', 'cor'], ['cópias'],\n];\nconst result = splitByUsage(sessions, ['cópias', 'cor', 'margens', 'escala'], 0.2);\n\nconsole.assert(result.primary.join() === 'cópias,cor', 'tela inicial errada');\nconsole.assert(result.advanced.join() === 'margens,escala', 'painel errado');\nconsole.assert(result.coverage === 0.9, 'cobertura errada');\nconsole.log(result);",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Reorganize este formulário com progressive disclosure: deixe visíveis os campos usados na maioria das sessões e coloque os demais em uma seção de configurações avançadas, fechada por padrão. Entregue a lista de cada grupo e o motivo.",
    "aiAdvancedPrompt": "Entrada: lista de campos com frequência de uso, valor padrão, dependências e risco. Divida em no máximo dois níveis. Mantenha no primeiro os campos obrigatórios, os de alto risco e os acima do corte de uso informado. Mantenha campos dependentes no mesmo nível. Implemente o segundo nível com um button que alterna aria-expanded e referencia o painel com aria-controls. Mostre um aviso quando houver valor oculto diferente do padrão. Critério: operável com Enter e Espaço, valores preservados ao fechar, erros de validação abrem o painel.",
    "aiKeywords": [
      "progressive disclosure",
      "staged disclosure",
      "advanced settings",
      "disclosure widget",
      "aria-expanded",
      "cognitive load",
      "information architecture"
    ],
    "aiCaveats": [
      "Sem dados de uso, o corte é palpite: peça os dados ou marque a divisão como hipótese",
      "Painel fechado com campo inválido esconde o erro e trava o envio",
      "Ocultar só com opacidade ou altura zero deixa os campos no foco do teclado; use o atributo hidden"
    ],
    "tags": [
      "ux",
      "arquitetura",
      "interface"
    ],
    "references": [
      {
        "title": "Progressive Disclosure",
        "url": "https://www.nngroup.com/articles/progressive-disclosure/",
        "kind": "article",
        "sourceName": "Nielsen Norman Group",
        "verified": true
      },
      {
        "title": "ARIA: aria-expanded attribute",
        "url": "https://developer.mozilla.org/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded",
        "kind": "docs",
        "sourceName": "MDN Web Docs",
        "verified": true
      }
    ]
  },
  {
    "slug": "information-scent",
    "name": "Information Scent",
    "ptName": "Faro de informação",
    "categorySlug": "arquitetura-software",
    "conceptType": "tecnica",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Pistas de texto e imagem que a pessoa usa para estimar se um link ou caminho leva ao que procura, antes de pagar o custo de segui-lo.",
    "technicalExplanation": "Conceito central da teoria de information foraging de Pirolli e Card (Xerox PARC). Quem busca informação age como um animal que forrageia: tenta maximizar o ganho por tempo gasto, R = G / (TB + TW), em que G é a informação útil obtida, TB o tempo entre fontes e TW o tempo dentro delas. O faro é a estimativa local do valor de um caminho, feita a partir de pistas próximas: rótulo, trecho ao redor, imagem e posição. Ele depende do objetivo: o mesmo rótulo é forte para uma tarefa e fraco para outra. Modelos computacionais calculam o faro como a associação entre as palavras do objetivo e as das pistas, e convertem as notas em probabilidade de clique.",
    "howItWorks": "1. A pessoa tem um objetivo, como \"cancelar assinatura\". 2. Lê as pistas de cada link. 3. Estima o quanto cada um combina com o objetivo. 4. Segue o mais promissor. 5. Se o faro enfraquece na página seguinte, volta ou abandona o site. Exemplo com softmax: notas 2, 1 e 0 para três links dão exp(2) = 7,39, exp(1) = 2,72 e exp(0) = 1. A soma é 11,11, e as chances ficam em 67%, 24% e 9%. Um rótulo vago como \"Saiba mais\" tende a receber nota baixa para qualquer objetivo.",
    "problemsSolved": [
      "Por que as pessoas clicam no item errado do menu e desistem, mesmo com o conteúdo lá?",
      "Como escrever links e categorias para que o visitante saiba onde cada um vai dar?",
      "Como prever qual caminho alguém vai tentar primeiro para cumprir uma tarefa?"
    ],
    "whenToUse": [
      "Ao definir rótulos de menu, botões, categorias e resultados de busca.",
      "Quando testes ou métricas mostram idas e voltas entre páginas.",
      "Em revisão de navegação de documentação, painéis e catálogos grandes."
    ],
    "whenNotToUse": [
      "Em fluxos lineares com um único próximo passo, onde não há escolha de caminho.",
      "Como substituto de teste com usuários: um modelo de palavras não mede o que o público entende."
    ],
    "advantages": [
      "Dá um critério concreto para julgar um rótulo: ele anuncia o destino para aquele objetivo?",
      "Permite comparar versões de navegação com tarefas e taxa de primeiro clique correto.",
      "Explica abandono que métricas de desempenho não explicam."
    ],
    "limitations": [
      "Comparar palavras exatas ignora sinônimos, idioma e jargão: \"encerrar plano\" tem zero termos em comum com \"cancelar assinatura\".",
      "O faro vale por objetivo e público. Uma nota medida para uma tarefa não se transfere para outra.",
      "Faro forte e enganoso piora o resultado: a pessoa segue o link, não acha a resposta e pode concluir que ela não existe."
    ],
    "applications": [
      "Menus e arquitetura de informação de sites",
      "Páginas de resultados de busca, com título e trecho",
      "Portais de documentação e centrais de ajuda",
      "Texto de links, botões e miniaturas em catálogos"
    ],
    "technologies": [
      "HTML",
      "Teste de árvore",
      "Teste de primeiro clique"
    ],
    "libraries": [],
    "languages": [
      "JavaScript"
    ],
    "codeExample": "// Faro de cada link: fração das palavras do objetivo presentes nas pistas.\nconst words = (s) => new Set(s.toLowerCase().match(/\\p{L}+/gu));\n\nfunction scent(goal, cue) {\n  const g = [...words(goal)];\n  const c = words(cue);\n  return g.filter((w) => c.has(w)).length / g.length;\n}\n\n// Softmax: notas viram probabilidade de escolha. t menor = escolha mais decidida.\nfunction choice(scores, t = 0.25) {\n  const e = scores.map((s) => Math.exp(s / t));\n  const sum = e.reduce((a, b) => a + b, 0);\n  return e.map((v) => v / sum);\n}\n\nconst goal = 'cancelar assinatura';\nconst links = ['Saiba mais', 'Minha assinatura', 'Cancelar assinatura'];\nconst p = choice(links.map((l) => scent(goal, l)));\n\nconsole.assert(p[2] > p[1] && p[1] > p[0], 'ordem pelo faro');\nconsole.assert(Math.abs(p[2] - 0.867) < 0.001, 'valor esperado');\nconsole.log(links.map((l, i) => `${l}: ${(p[i] * 100).toFixed(1)}%`));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Revise os rótulos de link desta página para o objetivo \"cancelar assinatura\". Para cada um, dê nota de faro de 0 a 3, explique em uma frase e reescreva os com nota abaixo de 2. Cada novo rótulo deve dizer o destino sem depender do texto ao redor.",
    "aiAdvancedPrompt": "Audite a navegação abaixo com information foraging. Entradas: árvore de menus com rótulos e descrições, e 5 tarefas de usuário com a página correta de cada uma. Para cada tarefa, percorra a árvore nível a nível, dê nota de faro de 0 a 3 a cada opção e converta em probabilidade com softmax (temperatura 1). Saída: tabela com tarefa, nível, opção esperada, probabilidade e principal concorrente. Proponha novos rótulos onde a opção correta ficar abaixo de 50%. Critério: após a troca, a opção correta lidera em todos os níveis das 5 tarefas, sem rótulos repetidos entre irmãos. Trate as notas como hipótese a validar em teste de primeiro clique.",
    "aiKeywords": [
      "information foraging",
      "link cues",
      "information scent",
      "arquitetura de informação",
      "rótulo de link",
      "navegação",
      "Pirolli e Card"
    ],
    "aiCaveats": [
      "As notas dadas por um modelo de linguagem não são taxa de clique real. Valide com teste de árvore ou de primeiro clique.",
      "Sem o objetivo e o público no pedido, o agente avalia só a clareza genérica do rótulo.",
      "Cheque se o destino entrega o que o novo rótulo promete. O agente não sabe disso sem o conteúdo da página."
    ],
    "tags": [
      "ux",
      "arquitetura",
      "matemática"
    ],
    "references": [
      {
        "title": "Using Information Scent to Model User Information Needs and Actions and the Web",
        "url": "https://research.google/pubs/using-information-scent-to-model-user-information-needs-and-actions-and-the-web/",
        "kind": "paper",
        "sourceName": "Google Research (CHI 2001)",
        "verified": true
      },
      {
        "title": "Information Scent: How Users Decide Where to Go Next",
        "url": "https://www.nngroup.com/articles/information-scent/",
        "kind": "article",
        "sourceName": "Nielsen Norman Group",
        "verified": true
      }
    ]
  },
  {
    "slug": "liveness",
    "name": "Liveness",
    "ptName": "Vivacidade",
    "categorySlug": "arquitetura-software",
    "conceptType": "metodo_matematico",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Propriedade que exige que algo bom aconteça em algum momento: o pedido recebe resposta, o processo entra na região crítica, o protocolo decide.",
    "technicalExplanation": "Liveness diz que algo bom acaba acontecendo. Safety diz que algo ruim nunca acontece. A diferença está no contraexemplo. Uma violação de safety aparece num prefixo finito da execução e não tem conserto depois. Uma liveness nunca é violada por um prefixo finito: todo prefixo ainda pode ser estendido até satisfazê-la. Alpern e Schneider formalizaram isso e provaram que toda propriedade de execuções é a interseção de uma safety com uma liveness. Em lógica temporal, o padrão típico é [](pedido => <>resposta): sempre que há pedido, em algum momento há resposta. Não existe prazo. 'Responde em até 2 s' é safety, porque o estouro do prazo é observável em tempo finito.",
    "howItWorks": "1. Escreva o objetivo, por exemplo: quem espera o lock em algum momento entra. 2. Declare as hipóteses de justiça. Justiça fraca: uma ação habilitada continuamente acaba executando. Justiça forte: uma ação habilitada infinitas vezes acaba executando. 3. Procure um ciclo alcançável e justo em que o objetivo nunca ocorre. Exemplo: o lock alterna livre, ocupado, livre, sempre tomado por outro. Entrar só está habilitado no estado livre, então não fica habilitado continuamente. A justiça fraca aceita o ciclo e há starvation. A justiça forte o proíbe.",
    "problemsSolved": [
      "Como especificar que todo pedido no meu sistema acaba recebendo resposta?",
      "Por que meu teste passa nas invariantes, mas um worker pode esperar para sempre?",
      "Um protocolo que nunca faz nada também está correto?"
    ],
    "whenToUse": [
      "Ao especificar protocolos de consenso, filas, locks e eleição de líder.",
      "Ao revisar um design que pode sofrer starvation ou livelock.",
      "Ao modelar em TLA+ com o TLC, ou em outro model checker que aceite lógica temporal."
    ],
    "whenNotToUse": [
      "Quando o requisito tem prazo: escreva como limite de tempo (safety) e meça.",
      "Quando basta garantir que um estado inválido nunca ocorre: uma invariante resolve."
    ],
    "advantages": [
      "Rejeita soluções que são seguras só porque não fazem nada.",
      "Torna explícitas as hipóteses sobre escalonador, rede e falhas.",
      "Separa a prova em duas partes com técnicas diferentes: invariantes e argumentos de progresso."
    ],
    "limitations": [
      "Nenhum teste de duração finita demonstra a violação: um timeout só levanta suspeita.",
      "Não dá limite de latência: a resposta pode chegar depois de anos e a propriedade continua válida.",
      "Pelo resultado FLP, nenhum consenso determinístico em sistema assíncrono garante terminação se um processo puder falhar por parada.",
      "Depende de justiça: se a hipótese não vale no escalonador real, a prova não se aplica."
    ],
    "applications": [
      "Consenso (Paxos, Raft): safety sempre, progresso só com rede estável o bastante.",
      "Exclusão mútua: ausência de starvation.",
      "Filas de mensagens: toda mensagem acaba entregue, com reenvio.",
      "Consistência eventual entre réplicas."
    ],
    "technologies": [
      "TLA+",
      "Lógica temporal linear (LTL)",
      "Model checking"
    ],
    "libraries": [
      {
        "name": "TLA+ Tools (TLC)",
        "ecosystem": "TLA+",
        "url": "https://github.com/tlaplus/tlaplus"
      }
    ],
    "languages": [
      "TLA+",
      "Promela"
    ],
    "codeExample": "// Verifica \"em algum momento atinge CS\" num grafo com um único ciclo suspeito.\nconst graph = {\n  free: [{ action: 'other', to: 'busy' }, { action: 'enter', to: 'cs' }],\n  busy: [{ action: 'release', to: 'free' }],\n  cs: []\n};\n// Ciclo em que o nosso processo nunca entra: free -> busy -> free\nconst cycle = ['free', 'busy'];\nconst taken = new Set(['other', 'release']);\nconst enabled = (s, a) => graph[s].some(e => e.action === a);\n\n// Justiça fraca: ação habilitada em TODOS os estados do ciclo precisa ocorrer.\nconst weakFair = a => taken.has(a) || !cycle.every(s => enabled(s, a));\n// Justiça forte: ação habilitada em ALGUM estado do ciclo precisa ocorrer.\nconst strongFair = a => taken.has(a) || !cycle.some(s => enabled(s, a));\n\nconst actions = ['other', 'release', 'enter'];\nconst starvesUnderWeak = actions.every(weakFair);\nconst starvesUnderStrong = actions.every(strongFair);\n\nconsole.assert(starvesUnderWeak === true, 'justiça fraca permite starvation');\nconsole.assert(starvesUnderStrong === false, 'justiça forte elimina o ciclo');\nconsole.log({ starvesUnderWeak, starvesUnderStrong });",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Liste as propriedades de safety e de liveness do sistema que vou descrever. Para cada liveness, escreva-a na forma 'sempre que X, em algum momento Y' e diga qual hipótese de justiça ou de rede ela exige.",
    "aiAdvancedPrompt": "Escreva uma especificação TLA+ do protocolo que vou descrever. Entradas: processos, mensagens, modelo de falhas. Saídas: Init, Next, invariantes de safety, propriedades de liveness com ~> e as condições WF_vars ou SF_vars por ação, com justificativa de cada uma. Não aplique justiça a ações de falha. Critério: o TLC não acha contraexemplo num modelo com 3 processos, e ao remover uma condição de justiça necessária ele mostra o ciclo ou a parada (stuttering) que viola a liveness.",
    "aiKeywords": [
      "safety and liveness",
      "starvation",
      "fairness",
      "weak fairness",
      "strong fairness",
      "temporal logic",
      "FLP impossibility",
      "livelock"
    ],
    "aiCaveats": [
      "Trocar liveness por timeout muda a propriedade: o timeout é safety e pode falhar numa execução correta e lenta.",
      "Ausência de deadlock não implica progresso: há livelock e starvation de um processo específico.",
      "WF ou SF sobre Next inteiro não garante que cada processo avance. Declare justiça por ação e por processo.",
      "No TLC, restrições de estado podem falsear a verificação de liveness."
    ],
    "tags": [
      "sistemas-distribuídos",
      "lógica",
      "arquitetura",
      "matemática"
    ],
    "references": [
      {
        "title": "Defining Liveness (Alpern e Schneider)",
        "url": "https://decomposition.al/CSE232-2020-10/readings/liveness.pdf",
        "kind": "paper",
        "sourceName": "Information Processing Letters, 1985",
        "verified": true
      },
      {
        "title": "Impossibility of Distributed Consensus with One Faulty Process",
        "url": "https://groups.csail.mit.edu/tds/papers/Lynch/jacm85.pdf",
        "kind": "paper",
        "sourceName": "Journal of the ACM, 1985",
        "verified": true
      },
      {
        "title": "A Science of Concurrent Programs (Lamport)",
        "url": "https://lamport.azurewebsites.net/tla/science.pdf",
        "kind": "article",
        "sourceName": "Leslie Lamport",
        "verified": true
      }
    ]
  },
  {
    "slug": "deadlock-freedom",
    "name": "Deadlock Freedom",
    "ptName": "Ausência de deadlock",
    "categorySlug": "arquitetura-software",
    "conceptType": "tecnica",
    "complexity": "intermediario",
    "editorialStatus": "em_validacao",
    "summary": "Propriedade de um sistema concorrente em que nenhum grupo de tarefas fica preso para sempre, cada uma esperando um recurso que outra do grupo detém.",
    "technicalExplanation": "Coffman, Elphick e Shoshani (1971) descrevem quatro condições que precisam valer juntas para haver deadlock: exclusão mútua, posse e espera, ausência de preempção e espera circular. Quebrar uma delas basta. A mais prática costuma ser a espera circular: defina uma ordem total dos locks e só adquira em ordem crescente. Assim, quem detém o lock k só espera locks maiores que k, e uma cadeia de espera nunca volta ao início. No grafo de espera (tarefa A aponta para quem segura o que A quer), com recursos de instância única, ciclo equivale a deadlock e uma busca em profundidade o encontra em O(V + E). A garantia não cobre starvation nem livelock.",
    "howItWorks": "Duas transferências usam as contas 1 e 2. T1 move de 1 para 2 e trava 1, depois 2. T2 move de 2 para 1 e trava 2, depois 1. Se cada uma pega o primeiro lock antes do segundo, o grafo fica T1 → T2 → T1 e ambas param. Com ordem por id, as duas pedem 1 antes de 2: T1 pega 1, T2 espera em 1 sem segurar nada, T1 pega 2, termina e libera. O grafo tem só a aresta T2 → T1, sem ciclo. A direção da transferência deixa de influir na ordem de travamento.",
    "problemsSolved": [
      "Por que meu programa às vezes congela sem erro e sem usar CPU?",
      "Como travar dois objetos ao mesmo tempo sem que duas threads se bloqueiem?"
    ],
    "whenToUse": [
      "Código que segura mais de um lock, mutex ou linha de banco ao mesmo tempo",
      "Workers ou serviços que esperam resposta uns dos outros de forma síncrona",
      "Pools limitados em que uma tarefa ocupa uma vaga e espera outra tarefa do mesmo pool"
    ],
    "whenNotToUse": [
      "Cada operação usa um único recurso e não espera nada enquanto o segura",
      "O banco já detecta deadlocks e a aplicação pode abortar e repetir a transação com segurança"
    ],
    "advantages": [
      "A ordem de locks elimina o ciclo por construção, sem detector em execução",
      "A regra pode ser checada em testes com uma asserção sobre a ordem de aquisição",
      "Continua permitindo locks finos, com mais paralelismo que um lock global"
    ],
    "limitations": [
      "A ordem precisa valer em todo o código: um caminho ou callback que trave ao contrário reabre o ciclo",
      "Exige saber quais locks serão necessários antes de adquirir o primeiro",
      "Trocar espera por try-lock e nova tentativa pode gerar livelock",
      "Ciclos entre filas cheias, awaits, joins e mensagens também travam e não aparecem em uma ordem de mutexes"
    ],
    "applications": [
      "Kernels e drivers com muitos locks",
      "Transações em bancos de dados",
      "Transferências entre contas ou movimentação de itens entre inventários",
      "Coordenação entre threads ou workers com memória compartilhada"
    ],
    "technologies": [
      "Mutex",
      "Web Workers",
      "Bancos de dados transacionais"
    ],
    "libraries": [],
    "languages": [
      "JavaScript",
      "C",
      "C++",
      "Rust",
      "Java"
    ],
    "codeExample": "// Grafo de espera: aresta t -> u quando t aguarda um lock que u detém.\nfunction hasCycle(graph) {\n  const state = new Map(); // 1 = na pilha, 2 = concluído\n  const visit = (node) => {\n    if (state.get(node) === 1) return true;\n    if (state.get(node) === 2) return false;\n    state.set(node, 1);\n    const found = (graph[node] || []).some(visit);\n    state.set(node, 2);\n    return found;\n  };\n  return Object.keys(graph).some(visit);\n}\n// Cada thread pega o primeiro lock; depois pede o segundo.\nfunction waitFor(requests, sortLocks) {\n  const owner = new Map(), graph = {};\n  const plans = requests.map((r) => [r.id, sortLocks ? [...r.locks].sort((a, b) => a - b) : r.locks]);\n  for (const step of [0, 1]) {\n    for (const [id, locks] of plans) {\n      if (graph[id]) continue; // já está bloqueada\n      const holder = owner.get(locks[step]);\n      if (holder) graph[id] = [holder];\n      else owner.set(locks[step], id);\n    }\n  }\n  return graph;\n}\nconst transfers = [{ id: 'T1', locks: [1, 2] }, { id: 'T2', locks: [2, 1] }];\nconsole.assert(hasCycle(waitFor(transfers, false)) === true);\nconsole.assert(hasCycle(waitFor(transfers, true)) === false);\nconsole.log(waitFor(transfers, false), waitFor(transfers, true));",
    "codeLanguage": "javascript",
    "aiBasicPrompt": "Revise este código concorrente. Liste cada ponto que segura um recurso e espera outro, com arquivo e linha. Proponha uma ordem única de aquisição e aplique-a. Entregue um teste que rode as duas direções em paralelo e termine dentro de um tempo limite.",
    "aiAdvancedPrompt": "Analise este sistema quanto a deadlock. Entrada: código com locks, pools, filas limitadas, awaits e joins. Saída: tabela de recursos, grafo de quem espera quem enquanto segura o quê, e todo ciclo encontrado com a intercalação que o dispara. Para cada ciclo, diga qual condição de Coffman a correção quebra. Prefira ordem total de locks; documente o critério de ordenação e adicione asserção em modo de depuração que falhe na primeira aquisição fora de ordem. Critério: o teste de estresse com 1000 repetições termina sem estourar o tempo limite.",
    "aiKeywords": [
      "deadlock freedom",
      "Coffman conditions",
      "lock ordering",
      "wait-for graph",
      "circular wait",
      "mutex",
      "livelock"
    ],
    "aiCaveats": [
      "Ordenar por endereço só funciona se ele não mudar e for igual para todos que disputam os locks, o que pode falhar entre processos; nesses casos, use um id único e fixo",
      "Quando os dois argumentos são o mesmo objeto, um mutex não reentrante trava contra si mesmo",
      "Timeout só interrompe a espera: sem liberar os locks e desfazer o estado parcial, o problema continua",
      "Teste que passa não prova ausência de deadlock, porque depende da intercalação"
    ],
    "tags": [
      "arquitetura",
      "lógica",
      "sistemas-distribuídos",
      "performance"
    ],
    "references": [
      {
        "title": "Common Concurrency Problems (OSTEP)",
        "url": "https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf",
        "kind": "article",
        "sourceName": "Operating Systems: Three Easy Pieces",
        "verified": true
      },
      {
        "title": "Deadlock",
        "url": "https://www.cs.virginia.edu/~cr4bd/3130/F2023/readings/deadlock.html",
        "kind": "article",
        "sourceName": "University of Virginia, CS 3130",
        "verified": true
      }
    ]
  },
  {
    "slug": "linearizability",
    "name": "Linearizability",
    "ptName": "Linearizabilidade",
    "categorySlug": "arquitetura-software",
    "conceptType": "padrao_arquitetural",
    "complexity": "avancado",
    "editorialStatus": "em_validacao",
    "summary": "Garantia de consistência em que cada operação parece valer num único instante entre sua chamada e sua resposta, respeitando a ordem em tempo real.",
    "technicalExplanation": "Definida por Herlihy e Wing. Um histórico de chamadas e respostas é linearizável se existe uma ordem sequencial das operações que obedece à especificação do objeto e preserva o tempo real: se A terminou antes de B começar, A vem antes de B. Operações sobrepostas podem ficar em qualquer ordem. Cada uma tem um ponto de linearização entre a chamada e a resposta. A propriedade é local: se cada objeto é linearizável, o conjunto também é. Serializabilidade trata de transações com várias operações e objetos: exige alguma ordem serial, que pode ignorar o relógio. A combinação das duas é a serializabilidade estrita.",
    "howItWorks": "Registre chamada, resposta e resultado de cada operação e procure um ponto para cada uma dentro do seu intervalo. Exemplo com x = 0: A escreve 1 de t=0 a t=10. B lê de t=2 a t=4 e C lê de t=5 a t=7. Se B lê 0 e C lê 1, vale: a escrita acontece entre as duas leituras. Se B lê 1 e C lê 0, não vale: C começou depois de B terminar e viu um valor mais antigo. Na implementação, o ponto de linearização costuma ser um compare-and-swap bem-sucedido, um trecho sob lock ou a aplicação de uma entrada já confirmada num log replicado.",
    "problemsSolved": [
      "Como fazer várias réplicas se comportarem como se existisse uma única cópia do dado?",
      "Como garantir que, depois de uma escrita confirmada, nenhum cliente leia o valor antigo?",
      "Como dizer se uma fila ou mapa concorrente devolveu um resultado correto?"
    ],
    "whenToUse": [
      "Locks distribuídos e eleição de líder, em que dois donos ao mesmo tempo corrompem dados",
      "Restrições de unicidade, como reservar um nome de usuário",
      "Especificação e teste de estruturas de dados concorrentes"
    ],
    "whenNotToUse": [
      "Contadores de visualização, feeds e caches que toleram leitura atrasada",
      "Sistemas que precisam aceitar escritas em todos os lados de uma partição de rede",
      "Invariantes entre vários objetos: exigem transações serializáveis, ou estritamente serializáveis se a ordem em tempo real também importar"
    ],
    "advantages": [
      "O programador raciocina como se houvesse um objeto só, executando uma operação por vez",
      "É composicional: objetos linearizáveis juntos continuam linearizáveis",
      "A própria definição não obriga uma chamada pendente de operação total a esperar outra"
    ],
    "limitations": [
      "Sob partição de rede, um registrador replicado linearizável não consegue responder em todos os nós",
      "Em sistemas replicados custa coordenação: a latência cresce com a distância até o quórum",
      "Não torna atômica uma sequência de operações: ler e depois escrever ainda sofre corrida sem compare-and-swap",
      "Verificar se um histórico é linearizável é NP-completo no caso geral"
    ],
    "applications": [
      "Serviços de coordenação e configuração com consenso",
      "Filas, pilhas e mapas concorrentes em memória",
      "Operações atômicas entre threads",
      "Testes de bancos distribuídos com verificadores de histórico"
    ],
    "aiBasicPrompt": "Escreva uma função que recebe o histórico de um registrador (início, fim, tipo, valor) e o valor inicial, e devolve true se o histórico for linearizável. Teste um caso válido e um em que uma leitura posterior devolve um valor mais antigo.",
    "aiAdvancedPrompt": "Audite o armazenamento replicado deste sistema quanto a linearizabilidade. Entrada: código de leitura e escrita e configuração de replicação. Para cada operação, aponte o ponto de linearização. Procure leituras servidas por réplica atrasada ou líder deposto, retries sem chave de idempotência e sequências ler-depois-escrever sem compare-and-swap. Saída: lista de violações, cada uma com um histórico mínimo (tempos de chamada e resposta) que a reproduz, e a correção. Critério: um verificador de histórico rejeita o caso antes e aceita depois.",
    "aiCaveats": [
      "Quórum de leitura e escrita (R + W > N) sozinho não garante linearizabilidade",
      "Uma operação com timeout pode ter tido efeito: o verificador deve tratá-la como pendente, não como falha",
      "Ordenar eventos por relógios de máquinas diferentes gera violações falsas ou esconde reais"
    ],
    "technologies": [
      "Sistemas distribuídos",
      "Programação concorrente"
    ],
    "libraries": [
      {
        "name": "Knossos",
        "ecosystem": "Clojure",
        "url": "https://github.com/jepsen-io/knossos"
      },
      {
        "name": "Porcupine",
        "ecosystem": "Go",
        "url": "https://pkg.go.dev/github.com/anishathalye/porcupine"
      }
    ],
    "languages": [
      "JavaScript",
      "Go",
      "Java"
    ],
    "codeExample": "// Registrador com valor inicial 0. Cada op: [início, fim, tipo, valor]\nfunction linearizable(ops, value = 0) {\n  if (ops.length === 0) return true;\n  return ops.some((op, i) => {\n    const [start, , type, v] = op;\n    const rest = ops.filter((_, j) => j !== i);\n    // Tempo real: nenhuma op restante terminou antes desta começar\n    if (rest.some(other => other[1] < start)) return false;\n    // Sequencial: a leitura devolve o valor atual\n    if (type === 'r' && v !== value) return false;\n    return linearizable(rest, type === 'w' ? v : value);\n  });\n}\n\nconst write = [0, 10, 'w', 1];\nconst readNew = [2, 4, 'r', 1];\nconst readOld = [5, 7, 'r', 0];\nconst early = [2, 4, 'r', 0];\nconst late = [5, 7, 'r', 1];\n\nconsole.assert(linearizable([write, early, late]) === true);\nconsole.assert(linearizable([write, readNew, readOld]) === false);\nconsole.log(linearizable([write, readNew, readOld])); // false",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "linearizability",
      "atomic consistency",
      "linearization point",
      "strong consistency",
      "strict serializability",
      "compare-and-swap"
    ],
    "tags": [
      "sistemas-distribuídos",
      "arquitetura",
      "lógica"
    ],
    "references": [
      {
        "title": "Linearizability: A Correctness Condition for Concurrent Objects",
        "url": "https://www.cs.columbia.edu/~wing/publications/HerlihyWing90.pdf",
        "kind": "paper",
        "sourceName": "ACM TOPLAS (Herlihy & Wing)",
        "verified": true
      },
      {
        "title": "Linearizability",
        "url": "https://jepsen.io/consistency/models/linearizable",
        "kind": "docs",
        "sourceName": "Jepsen",
        "verified": true
      }
    ]
  },
  {
    "slug": "vacuous-truth",
    "name": "Vacuous Truth",
    "ptName": "Verdade vácua",
    "categorySlug": "matematica-transversal",
    "conceptType": "metodo_matematico",
    "complexity": "basico",
    "editorialStatus": "em_validacao",
    "summary": "Uma implicação com premissa falsa, ou um \"para todo\" sobre um conjunto vazio, é verdadeira porque não existe caso que a contradiga. Por isso [].every devolve true.",
    "technicalExplanation": "Na implicação material, P → Q equivale a ¬P ∨ Q. Ela só é falsa quando P é verdadeira e Q é falsa. Se P é falsa, o resultado é verdadeiro, qualquer que seja Q. O mesmo vale para o quantificador: \"para todo x em S, p(x)\" significa que não existe x em S com p(x) falso. Com S vazio não há contraexemplo, então p(x) e ¬p(x) passam juntos. O invariante útil é every(A ∪ B) = every(A) && every(B). Para ele valer com B vazio, every([]) precisa ser true, o elemento neutro do E lógico. Já some([]) é false, o neutro do OU. A afirmação é verdadeira, mas não informa nada sobre p. Em testes, isso vira um verde que não verificou coisa alguma.",
    "howItWorks": "1. Escreva a regra como \"para todo x no domínio, p(x)\". 2. Procure um x que torne p(x) falso. 3. Se o domínio está vazio, a busca termina sem achar nada e o resultado é true. Exemplo: a lista tem 1 pedido de total 50, não pago. O filtro total > 100 devolve 0 itens. found.every(o => o.paid) dá true, found.every(o => !o.paid) também dá true e found.some(o => o.paid) dá false. 4. Para o teste exigir evidência, verifique antes o tamanho: found.length > 0 && found.every(...) dá false aqui. O mesmo cuidado vale para um forEach com asserções dentro: com zero itens, nenhuma asserção roda.",
    "problemsSolved": [
      "Por que meu teste passa mesmo quando a consulta não retorna nada?",
      "Por que [].every devolve true para qualquer condição?",
      "Como uma regra \"se P, então Q\" pode ser verdadeira quando P nunca acontece?"
    ],
    "whenToUse": [
      "Ao revisar testes que iteram sobre resultados de filtro, consulta ou seletor",
      "Ao validar listas que podem chegar vazias, como permissões, itens ou assinaturas",
      "Ao especificar regras do tipo \"toda requisição recebe resposta\", que passam se não houver requisição"
    ],
    "whenNotToUse": [
      "Quando a regra de negócio exige ao menos um elemento: teste a existência junto com o \"para todo\"",
      "Quando \"se P, então Q\" quer dizer causa ou relevância, que a implicação material não expressa"
    ],
    "advantages": [
      "every de uma união é o E dos every de cada parte, sem caso especial para parte vazia",
      "Recursões e reduções têm um caso base definido: true",
      "Uma regra que não se aplica a um item não o reprova"
    ],
    "limitations": [
      "Uma validação como files.every(isSigned) aprova um envio com zero arquivos",
      "Um teste com asserções dentro de um laço sobre lista vazia passa sem executar nenhuma",
      "every pula posições vazias de arrays esparsos: new Array(3).every(...) também devolve true"
    ],
    "applications": [
      "Revisão de suítes de teste que passam sem verificar nada",
      "Validação de entrada e regras de autorização",
      "Verificação formal, onde uma premissa inalcançável faz a propriedade passar",
      "Casos base em provas por indução e em reduções de listas"
    ],
    "aiBasicPrompt": "Revise os testes e validações deste arquivo. Liste cada every, all ou laço com asserções cujo domínio possa ficar vazio. Para cada um, proponha a checagem de tamanho esperado e um teste com entrada vazia que falhe antes da correção.",
    "aiAdvancedPrompt": "Entrada: código-fonte e suíte de testes em JavaScript. Procure verdades vácuas: every sobre array filtrado, forEach com expect dentro, implicações !p || q em que p nunca é true nos testes. Saída: tabela com arquivo, linha, domínio, como ele pode ficar vazio e correção. Para cada achado, decida pela regra de negócio se vazio é válido; se não for, exija length > 0 ou a contagem exata. Para implicações, adicione um caso em que p é true. Critério: cada teste corrigido deve falhar quando a fonte de dados devolver [] e passar com os dados de exemplo.",
    "aiCaveats": [
      "Trocar every por length > 0 && every em todo lugar quebra casos em que lista vazia é válida, como um carrinho sem cupons a validar",
      "length > 0 não detecta arrays esparsos: new Array(3) tem length 3 e nenhum elemento visitado",
      "Cobertura de linhas não prova que a asserção rodou para algum item: confira quantos itens foram examinados"
    ],
    "technologies": [
      "JavaScript"
    ],
    "libraries": [],
    "languages": [
      "JavaScript"
    ],
    "codeExample": "// forall sobre conjunto vazio: a redução começa em true\nconst forAll = (xs, p) => xs.reduce((acc, x) => acc && p(x), true);\n\nconst orders = [{ id: 1, total: 50, paid: false }];\nconst found = orders.filter((o) => o.total > 100); // filtro não acha nada\n\n// Teste ingênuo: passa sem olhar nenhum pedido\nconst naive = found.every((o) => o.paid);\nconsole.assert(naive === true, \"every([]) é true\");\nconsole.assert(found.every((o) => !o.paid) === true, \"a negação também passa\");\nconsole.assert(forAll(found, (o) => o.paid) === naive);\nconsole.assert(found.some((o) => o.paid) === false, \"exists é false\");\n\n// Teste corrigido: exige domínio não vazio\nconst allPaid = (xs) => xs.length > 0 && xs.every((o) => o.paid);\nconsole.assert(allPaid(found) === false);\n\n// Implicação material: P -> Q equivale a !P || Q\nconst implies = (p, q) => !p || q;\nconsole.assert(implies(false, false) && implies(false, true));\nconsole.assert(implies(true, false) === false);\n\nconsole.log({ examined: found.length, naive, strict: allPaid(found) });",
    "codeLanguage": "javascript",
    "aiKeywords": [
      "vacuously true",
      "material implication",
      "empty domain",
      "universal quantifier",
      "Array.prototype.every",
      "vacuous test pass"
    ],
    "tags": [
      "lógica",
      "matemática",
      "arquitetura"
    ],
    "references": [
      {
        "title": "Vacuous truth",
        "url": "https://en.wikipedia.org/wiki/Vacuous_truth",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": false
      },
      {
        "title": "Array.prototype.every()",
        "url": "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/every",
        "kind": "docs",
        "sourceName": "MDN",
        "verified": true
      },
      {
        "title": "Material conditional",
        "url": "https://en.wikipedia.org/wiki/Material_conditional",
        "kind": "article",
        "sourceName": "Wikipedia",
        "verified": false
      }
    ]
  }
];
