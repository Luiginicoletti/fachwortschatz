import type { SeedRelation } from "./types";

export const SEED_RELATIONS_PART_18: SeedRelation[] = [
  {
    "sourceSlug": "coyote-time",
    "targetSlug": "perceived-latency",
    "relationType": "related",
    "description": "Os dois tratam do atraso entre a intenção e a resposta: a janela absorve o aperto que chega alguns quadros tarde."
  },
  {
    "sourceSlug": "finite-state-machine",
    "targetSlug": "coyote-time",
    "relationType": "prerequisite",
    "description": "O controlador costuma ter estados no chão e no ar; o coyote time mantém a transição de pulo válida por um instante depois da troca."
  },
  {
    "sourceSlug": "coyote-time",
    "targetSlug": "animation-state-machine",
    "relationType": "used_with",
    "description": "O pulo tardio exige uma transição da animação de queda para a de pulo, além da transição a partir do chão."
  },
  {
    "sourceSlug": "coyote-time",
    "targetSlug": "hitstop",
    "relationType": "complementary",
    "description": "Ambos são temporizadores curtos de game feel. Durante o hitstop, pause a contagem para a pausa não consumir a janela."
  },
  {
    "sourceSlug": "fixed-update-loop",
    "targetSlug": "hitstop",
    "relationType": "prerequisite",
    "description": "O passo fixo dá a unidade em que a pausa é contada, independente da taxa da tela."
  },
  {
    "sourceSlug": "hitstop",
    "targetSlug": "impact-frame",
    "relationType": "complementary",
    "description": "O impact frame muda a imagem no acerto; o hitstop dá tempo para ela ser vista."
  },
  {
    "sourceSlug": "hitstop",
    "targetSlug": "impact-effects",
    "relationType": "used_with",
    "description": "Faíscas e flashes nascem no ponto de contato e seguem animando durante a pausa."
  },
  {
    "sourceSlug": "animation-state-machine",
    "targetSlug": "hitstop",
    "relationType": "related",
    "description": "A máquina de estados precisa segurar o frame atual e adiar transições até o contador zerar."
  },
  {
    "sourceSlug": "post-processing",
    "targetSlug": "impact-frame",
    "relationType": "prerequisite",
    "description": "O efeito é um passe de tela cheia sobre a cena já renderizada."
  },
  {
    "sourceSlug": "impact-frame",
    "targetSlug": "tone-mapping",
    "relationType": "related",
    "description": "A inversão deve vir depois do tone mapping, quando as cores já estão entre 0 e 1."
  },
  {
    "sourceSlug": "impact-frame",
    "targetSlug": "chromatic-aberration",
    "relationType": "complementary",
    "description": "Uma aberração cromática curta nos quadros seguintes prolonga a sensação do golpe sem outro flash."
  },
  {
    "sourceSlug": "perceived-latency",
    "targetSlug": "optimistic-ui",
    "relationType": "prerequisite",
    "description": "Entender a latência percebida explica por que mostrar o resultado antes da resposta faz a interface parecer mais rápida."
  },
  {
    "sourceSlug": "perceived-latency",
    "targetSlug": "progressive-loading",
    "relationType": "complementary",
    "description": "Entregar uma versão parcial cedo dá ao usuário algo para ver enquanto o resto chega."
  },
  {
    "sourceSlug": "perceived-latency",
    "targetSlug": "web-worker",
    "relationType": "used_with",
    "description": "Mover cálculo pesado para um worker libera a thread principal para pintar a resposta."
  },
  {
    "sourceSlug": "perceived-latency",
    "targetSlug": "hitstop",
    "relationType": "related",
    "description": "Os dois tratam o tempo sentido: o hitstop adiciona uma pausa de propósito, aqui se reduz a espera indesejada."
  },
  {
    "sourceSlug": "optimistic-ui",
    "targetSlug": "graceful-degradation",
    "relationType": "complementary",
    "description": "Quando a rede falha, o rollback e a opção de tentar de novo mantêm a interface utilizável e honesta."
  },
  {
    "sourceSlug": "optimistic-ui",
    "targetSlug": "linearizability",
    "relationType": "related",
    "description": "A tela otimista mostra escritas que o servidor ainda não confirmou, então a visão do cliente não é linearizável até a confirmação."
  },
  {
    "sourceSlug": "graceful-degradation",
    "targetSlug": "adaptive-quality",
    "relationType": "related",
    "description": "Adaptive quality aplica a mesma ideia ao quadro: baixa a qualidade para manter a taxa de quadros."
  },
  {
    "sourceSlug": "graceful-degradation",
    "targetSlug": "reflection-fallback-hierarchy",
    "relationType": "related",
    "description": "A hierarquia de reflexos é um caso concreto: quando uma técnica não tem dado, a próxima, mais barata, responde."
  },
  {
    "sourceSlug": "graceful-degradation",
    "targetSlug": "progressive-loading",
    "relationType": "complementary",
    "description": "Carregar a base primeiro deixa algo utilizável se o restante demorar ou falhar."
  },
  {
    "sourceSlug": "progressive-disclosure",
    "targetSlug": "information-scent",
    "relationType": "used_with",
    "description": "O rótulo do controle precisa dar pista do que está escondido, senão ninguém abre o painel."
  },
  {
    "sourceSlug": "progressive-disclosure",
    "targetSlug": "progressive-loading",
    "relationType": "related",
    "description": "A revelação progressiva adia o que aparece na tela; o carregamento progressivo adia a chegada dos dados."
  },
  {
    "sourceSlug": "progressive-disclosure",
    "targetSlug": "perceived-latency",
    "relationType": "related",
    "description": "Se o conteúdo do painel é buscado só na abertura, a espera precisa de resposta imediata."
  },
  {
    "sourceSlug": "information-scent",
    "targetSlug": "perceived-latency",
    "relationType": "related",
    "description": "Os dois tratam do custo sentido ao navegar: faro fraco gera idas e voltas, e cada uma soma espera."
  },
  {
    "sourceSlug": "information-scent",
    "targetSlug": "progressive-loading",
    "relationType": "related",
    "description": "Exibir primeiro títulos e rótulos no carregamento progressivo deixa a pessoa escolher o caminho antes do resto chegar."
  },
  {
    "sourceSlug": "liveness",
    "targetSlug": "deadlock-freedom",
    "relationType": "related",
    "description": "Ausência de deadlock garante que há passo possível. Liveness pede mais: que o passo leve ao resultado esperado."
  },
  {
    "sourceSlug": "liveness",
    "targetSlug": "linearizability",
    "relationType": "complementary",
    "description": "Linearizabilidade é uma propriedade de safety sobre o histórico de operações. A liveness exige à parte que as chamadas retornem."
  },
  {
    "sourceSlug": "vacuous-truth",
    "targetSlug": "liveness",
    "relationType": "related",
    "description": "Um sistema que nunca age cumpre por vacuidade toda regra do tipo 'toda ação respeita X'. Uma propriedade de liveness expõe esse comportamento vazio."
  },
  {
    "sourceSlug": "deadlock-freedom",
    "targetSlug": "linearizability",
    "relationType": "complementary",
    "description": "Linearizabilidade diz se os resultados das operações são corretos; a ausência de deadlock diz que o sistema com locks não para."
  },
  {
    "sourceSlug": "deadlock-freedom",
    "targetSlug": "web-worker",
    "relationType": "used_with",
    "description": "Workers que usam SharedArrayBuffer e Atomics.wait podem esperar uns pelos outros e precisam de uma ordem de aquisição."
  },
  {
    "sourceSlug": "vacuous-truth",
    "targetSlug": "deadlock-freedom",
    "relationType": "related",
    "description": "Um teste de deadlock em que nenhuma thread disputa um lock passa sem exercitar a propriedade."
  },
  {
    "sourceSlug": "vacuous-truth",
    "targetSlug": "linearizability",
    "relationType": "related",
    "description": "Um histórico sem operações concluídas passa no verificador de linearizabilidade. O teste precisa conferir quantas operações rodaram."
  }
];
