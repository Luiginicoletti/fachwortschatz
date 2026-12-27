import type {
  ComplexityLevel,
  ConceptType,
  EditorialStatus,
  MasteryStatus,
  ReferenceKind,
  RelationType,
} from "@/domain/enums";
import type {
  CompletenessFieldKey,
  CompletenessGroupKey,
  CompletenessTier,
} from "@/domain/types";

export interface EnumMetaDictionary {
  conceptType: Record<
    ConceptType,
    { label: string; shortLabel: string; description: string }
  >;
  complexity: Record<ComplexityLevel, string>;
  editorialStatus: Record<
    EditorialStatus,
    { label: string; description: string }
  >;
  masteryStatus: Record<MasteryStatus, string>;
  relationType: Record<RelationType, { label: string; inverseLabel: string }>;
  referenceKind: Record<ReferenceKind, string>;
  completenessGroups: Record<CompletenessGroupKey, string>;
  completenessTiers: Record<CompletenessTier, string>;
  completenessFields: Record<
    CompletenessFieldKey,
    { label: string; researchHint: string }
  >;
}

const enums: EnumMetaDictionary = {
  conceptType: {
    algoritmo: {
      label: "Algoritmo",
      shortLabel: "Algoritmo",
      description:
        "Procedimento computacional passo a passo com complexidade e garantias definidas.",
    },
    tecnica: {
      label: "Técnica",
      shortLabel: "Técnica",
      description:
        "Abordagem prática de engenharia ou renderização aplicada a um problema específico.",
    },
    fenomeno_fisico: {
      label: "Fenômeno Físico",
      shortLabel: "Física",
      description: "Princípio físico ou óptico modelado computacionalmente.",
    },
    tecnologia: {
      label: "Tecnologia",
      shortLabel: "Tecnologia",
      description: "API, especificação, pipeline ou runtime estabelecido.",
    },
    padrao_arquitetural: {
      label: "Padrão Arquitetural",
      shortLabel: "Padrão",
      description:
        "Estrutura recorrente para organizar sistemas, dados ou concorrência.",
    },
    metodo_matematico: {
      label: "Método Matemático",
      shortLabel: "Matemática",
      description:
        "Formulação algébrica, geométrica ou numérica aplicada à computação.",
    },
    estrutura_dados: {
      label: "Estrutura de Dados",
      shortLabel: "Estrutura",
      description:
        "Organização de dados em memória para consulta, indexação ou particionamento.",
    },
    ferramenta: {
      label: "Ferramenta",
      shortLabel: "Ferramenta",
      description:
        "Utilitário, engine, compilador ou instrumento de análise e desenvolvimento.",
    },
  },
  complexity: {
    basico: "Básico",
    intermediario: "Intermediário",
    avancado: "Avançado",
  },
  editorialStatus: {
    rascunho: {
      label: "Rascunho",
      description: "Entrada inicial em construção; requer validação técnica.",
    },
    em_validacao: {
      label: "Em Validação",
      description:
        "Conteúdo preenchido aguardando revisão de referências e precisão.",
    },
    verificado: {
      label: "Verificado",
      description: "Precisão técnica e referências checadas.",
    },
    publicado: {
      label: "Publicado",
      description:
        "Entrada curada, verificada e pronta para referência e uso em produção.",
    },
  },
  masteryStatus: {
    nao_estudado: "Não Estudado",
    quero_aprender: "Quero Aprender",
    estudando: "Estudando",
    conheco: "Conheço",
    implementei: "Implementei",
  },
  relationType: {
    prerequisite: {
      label: "Pré-requisito",
      inverseLabel: "Requerido por",
    },
    used_with: {
      label: "Usado com",
      inverseLabel: "Usado com",
    },
    complementary: {
      label: "Complementar",
      inverseLabel: "Complementar",
    },
    alternative: {
      label: "Alternativa",
      inverseLabel: "Alternativa",
    },
    related: {
      label: "Relacionado",
      inverseLabel: "Relacionado",
    },
  },
  referenceKind: {
    docs: "Documentação",
    article: "Artigo",
    paper: "Artigo Científico",
    video: "Vídeo",
    repo: "Repositório",
  },
  completenessGroups: {
    identificacao: "Identificação",
    conhecimento: "Conhecimento Técnico",
    implementacao: "Implementação & Ecossistema",
    ia: "Instruções para IA",
    curadoria: "Curadoria & Conexões",
  },
  completenessTiers: {
    completo: "Completo",
    bom: "Bom",
    parcial: "Parcial",
    incompleto: "Incompleto",
  },
  completenessFields: {
    ptName: {
      label: "Equivalente em PT-BR",
      researchHint:
        "Definir a tradução ou expressão técnica equivalente em português.",
    },
    summary: {
      label: "Resumo executivo",
      researchHint:
        "Escrever uma síntese direta (20+ caracteres) explicando o que é e o valor central.",
    },
    technicalExplanation: {
      label: "Explicação técnica aprofundada",
      researchHint:
        "Detalhar os fundamentos conceituais, propriedades e modelo mental técnico.",
    },
    howItWorks: {
      label: "Como funciona",
      researchHint:
        "Descrever o mecanismo interno ou fluxo passo a passo de funcionamento.",
    },
    problemsSolved: {
      label: "Problemas resolvidos",
      researchHint:
        "Listar ao menos 2 problemas concretos de engenharia que este conceito resolve.",
    },
    whenToUse: {
      label: "Quando usar",
      researchHint: "Especificar critérios práticos para escolher esta abordagem.",
    },
    whenNotToUse: {
      label: "Quando não usar",
      researchHint:
        "Documentar anti-padrões e cenários onde outra técnica é superior.",
    },
    advantages: {
      label: "Vantagens",
      researchHint:
        "Listar ganhos objetivos (performance, qualidade visual, manutenção, etc.).",
    },
    limitations: {
      label: "Limitações e trade-offs",
      researchHint:
        "Apontar custos computacionais, artefatos conhecidos ou restrições.",
    },
    applications: {
      label: "Aplicações práticas",
      researchHint:
        "Citar casos de uso reais em produtos, jogos, simulações ou sistemas.",
    },
    technologies: {
      label: "Tecnologias relacionadas",
      researchHint:
        "Mapear APIs, engines ou runtimes onde o conceito é aplicado (ex: WebGPU, WebGL2).",
    },
    libraries: {
      label: "Bibliotecas e pacotes",
      researchHint:
        "Adicionar bibliotecas reais com ecossistema e link oficial verificável.",
    },
    languages: {
      label: "Linguagens compatíveis",
      researchHint:
        "Indicar linguagens usuais (ex: TypeScript, GLSL, WGSL, C++, Rust).",
    },
    codeExample: {
      label: "Exemplo de código",
      researchHint:
        "Incluir um trecho mínimo funcional e idiomático ilustrando o núcleo da técnica.",
    },
    aiBasicPrompt: {
      label: "Prompt básico para IA",
      researchHint:
        "Criar uma instrução direta e reutilizável para acionar o conceito com uma IA.",
    },
    aiAdvancedPrompt: {
      label: "Prompt avançado para IA",
      researchHint:
        "Criar instrução detalhada com restrições de arquitetura, parâmetros e critérios de aceite.",
    },
    aiKeywords: {
      label: "Palavras-chave técnicas (IA)",
      researchHint:
        "Listar termos técnicos exatos (EN/PT) que aumentam precisão em prompts.",
    },
    aiCaveats: {
      label: "Cuidados e armadilhas para IA",
      researchHint:
        "Documentar erros comuns que LLMs cometem ao implementar este conceito.",
    },
    tags: {
      label: "Tags de classificação",
      researchHint:
        "Associar tags transversais para descoberta por domínio e técnica.",
    },
    references: {
      label: "Referências verificáveis",
      researchHint:
        "Anexar documentação oficial, paper clássico ou repositório de referência verificável.",
    },
    relations: {
      label: "Conexões no grafo",
      researchHint:
        "Conectar pré-requisitos, técnicas complementares ou alternativas no Knowledge Graph.",
    },
  },
};

export const pt = {
  common: {
    appTagline: "Vocabulário Técnico & Base de Conhecimento",
    searchPlaceholder: "Buscar conceitos, problemas ou técnicas...",
    clear: "Limpar",
    save: "Salvar",
    saved: "Salvo",
    saving: "Salvando...",
    cancel: "Cancelar",
    delete: "Excluir",
    edit: "Editar",
    create: "Criar",
    copy: "Copiar",
    copied: "Copiado",
    loading: "Carregando...",
    close: "Fechar",
    reset: "Redefinir",
    all: "Todos",
    none: "Nenhum",
    open: "Abrir",
    back: "Voltar",
    backHome: "Voltar à Visão Geral",
    openSource: "Open Source · MIT",
    viewAll: "Ver todos",
    empty: "Nenhum item encontrado.",
    confirm: "Confirmar",
    error: "Ocorreu um erro",
    retry: "Tentar novamente",
    optional: "Opcional",
    required: "Obrigatório",
    yes: "Sim",
    no: "Não",
    showing: "Exibindo",
    of: "de",
    results: "resultados",
    concepts: "conceitos",
    categories: "categorias",
    relations: "relações",
    tags: "tags",
    interactiveDemo: "Demo interativa",
    noResults: "Nenhum resultado encontrado.",
  },
  nav: {
    inicio: "Início",
    painel: "Painel",
    visaoGeral: "Visão Geral",
    explorar: "Explorar Problemas",
    biblioteca: "Biblioteca",
    grafo: "Grafo de Conhecimento",
    promptBuilder: "Prompt Builder",
    gerenciar: "Gerenciar",
    navigationGroup: "Navegação",
    workbenchGroup: "Bancada",
    breadcrumbs: {
      home: "Início",
      painel: "Painel",
      explorar: "Explorar Problemas",
      biblioteca: "Biblioteca",
      conceitos: "Conceitos",
      grafo: "Grafo de Conhecimento",
      promptBuilder: "Prompt Builder",
      gerenciar: "Gerenciar",
    },
    skipToContent: "Pular para o conteúdo principal",
    openMenu: "Abrir menu de navegação",
    closeMenu: "Fechar menu de navegação",
    languageSwitcherLabel: "Alternar idioma da interface",
    mainNavLabel: "Navegação principal",
    searchTrigger: "Buscar...",
    promptTray: "Bandeja do Prompt",
    shortcutsHint: "Atalhos de teclado",
    corpusLocal: "Corpus local · PostgreSQL",
  },
  shortcuts: {
    title: "Atalhos de Teclado",
    subtitle: "Navegação rápida sem tirar as mãos do teclado.",
    hint: "Pressione ? em qualquer tela para abrir ou fechar este guia.",
    pressEsc: "Esc para fechar",
    chordArmed: "Aguardando tecla de destino (H, D, E, B, G, P)...",
    items: [
      {
        id: "cmdK",
        keys: ["⌘", "K"],
        label: "Command Palette",
        description: "Busca instantânea de conceitos, problemas e comandos",
      },
      {
        id: "goHome",
        keys: ["G", "H"],
        label: "Ir para Início",
        description: "Técnicas por elemento e busca por problema",
      },
      {
        id: "goDashboard",
        keys: ["G", "D"],
        label: "Ir para Painel",
        description: "Métricas do corpus e progresso de domínio",
      },
      {
        id: "goExplorer",
        keys: ["G", "E"],
        label: "Ir para Explorar Problemas",
        description: "Descoberta orientada a problemas",
      },
      {
        id: "goLibrary",
        keys: ["G", "B"],
        label: "Ir para Biblioteca",
        description: "Catálogo completo com filtros multifacetados",
      },
      {
        id: "goGraph",
        keys: ["G", "G"],
        label: "Ir para Grafo de Conhecimento",
        description: "Mapa interativo de relações e pré-requisitos",
      },
      {
        id: "goPromptBuilder",
        keys: ["G", "P"],
        label: "Ir para Prompt Builder",
        description: "Construtor estruturado de instruções para IA",
      },
      {
        id: "goManage",
        keys: ["G", "M"],
        label: "Ir para Gerenciar",
        description: "CRUD editorial e importação/exportação JSON/CSV",
      },
      {
        id: "escape",
        keys: ["Esc"],
        label: "Fechar / Limpar",
        description: "Fecha modais, menus ou limpa seleção no grafo",
      },
      {
        id: "help",
        keys: ["?"],
        label: "Ajuda de Atalhos",
        description: "Abre ou fecha esta referência de atalhos",
      },
    ],
  },
  commandPalette: {
    placeholder: "Buscar conceito técnico, problema ou comando...",
    empty: "Nenhum conceito ou comando corresponde à busca.",
    navigating: "Navegando...",
    conceptsGroup: "Conceitos Técnicos",
    actionsGroup: "Navegação & Ações",
    footerHint: "↑↓ navegar · Enter abrir · Esc fechar",
    dialogLabel: "Paleta de comandos e busca rápida",
    searching: "Buscando no corpus...",
    typeToSearch: "Digite um termo técnico ou descreva um problema",
    actions: {
      openExplorer: "Abrir Explorador de Problemas",
      openLibrary: "Abrir Biblioteca de Conceitos",
      openGraph: "Abrir Grafo de Conhecimento",
      openPromptBuilder: "Abrir Prompt Builder",
      openManage: "Gerenciar Base & Import/Export",
      searchAsProblem: "Explorar como problema",
    },
  },
  enums,
  home: {
    title: "O que você quer construir?",
    subtitle:
      "Escolha um elemento para ver as técnicas por trás dele ou descreva o problema.",
    searchLabel: "Descreva o problema",
    searchPlaceholder:
      "Ex.: água com reflexos, milhares de árvores, suspensão de veículo",
    searchCta: "Buscar técnicas",
    elementsLabel: "Técnicas por elemento",
    techniqueOne: "técnica",
    techniqueMany: "técnicas",
    openElement: "Ver técnicas de",
    libraryTitle: "Todas as técnicas",
    elements: {
      water: "Água",
      fire: "Fogo",
      terrain: "Terreno",
      grass: "Grama",
      crowd: "Multidão",
      cloth: "Tecido",
      light: "Luz e sombra",
      particles: "Partículas",
    },
  },
  dashboard: {
    eyebrow: "BANCADA DE ENGENHARIA",
    title: "Visão Geral do Corpus",
    subtitle:
      "Base de conhecimento técnico interconectada: do problema concreto ao conceito exato, implementação e instrução estruturada para IA.",
    quickSearchLabel: "O que você quer construir?",
    quickSearchPlaceholder:
      "Ex: terreno procedural com erosão, física de suspensão, evitar draw calls...",
    quickSearchHint: "busca orientada a problemas → /explorar",
    quickSearchCta: "Explorar",
    quickExamples: [
      "distribuir árvores naturalmente",
      "água realista com reflexos",
      "suspensão de veículo 4x4",
      "renderizar milhares de objetos",
    ],
    metrics: {
      conceitos: "Conceitos",
      categorias: "Categorias",
      relacoes: "Relações no Grafo",
      dominados: "Dominados",
      conceitosHint: "verificados & publicados",
      categoriasHint: "domínios técnicos",
      relacoesHint: "arestas direcionais",
      dominadosHint: "conheço + implementei",
      completenessAvg: "completude média",
    },
    sections: {
      studying: "Estudando Agora",
      favorites: "Favoritos",
      recent: "Adicionados Recentemente",
      history: "Visitados Recentemente",
      suggestions: "Sugestões de Próximo Estudo",
      categories: "Domínios & Categorias",
      recipes: "Receitas de Prompt",
    },
    empty: {
      studying:
        "Nenhum conceito marcado como 'Estudando'. Atualize seu status em qualquer página de conceito.",
      favorites:
        "Nenhum conceito favoritado ainda. Marque conceitos críticos para acesso imediato.",
      recent: "Nenhum conceito cadastrado no corpus.",
      history:
        "Seu histórico local aparecerá aqui conforme você explorar conceitos.",
      suggestions:
        "Todos os conceitos disponíveis já foram marcados como conhecidos ou implementados.",
      categories: "Nenhuma categoria cadastrada.",
      recipes: "Nenhuma receita de prompt disponível.",
    },
    links: {
      exploreAll: "Abrir Explorador",
      viewLibrary: "Ver Biblioteca",
      openGraph: "Abrir Grafo",
      openPromptBuilder: "Abrir Prompt Builder",
      manageCorpus: "Gerenciar Corpus",
      useRecipe: "Carregar receita",
    },
  },
  explorer: {
    eyebrow: "DESCOBERTA ORIENTADA A PROBLEMAS",
    title: "O que você quer construir?",
    subtitle:
      "Descreva o problema de engenharia, fenômeno ou gargalo em linguagem natural. O motor identifica os termos técnicos exatos, cadeias de técnicas e pré-requisitos.",
    placeholder:
      "Ex: distribuir árvores sem sobreposição, água realista com caustics, evitar objetos atravessando paredes...",
    cta: "Encontrar Técnicas",
    curatedTitle: "Cenários Curados de Engenharia",
    curatedScenarios: [
      {
        id: "water-caustics",
        title: "Água realista com ondas e caustics",
        category: "Fluidos & Óptica",
        query: "Água realista com ondas e caustics",
        tags: ["Gerstner Waves", "Fresnel", "SSR", "FFT"],
      },
      {
        id: "procedural-terrain",
        title: "Terreno procedural com erosão e biomas",
        category: "Procedural & Relevo",
        query: "Terreno procedural com erosão e biomas",
        tags: ["fBm", "Perlin Noise", "Hydraulic Erosion", "Triplanar"],
      },
      {
        id: "vehicle-4x4",
        title: "Suspensão física realista para veículo 4x4",
        category: "Física Automotiva",
        query: "Suspensão física realista para veículo 4x4",
        tags: ["Spring-Damper", "Raycast Suspension", "Rigid Body"],
      },
      {
        id: "forest-60fps",
        title: "Distribuir milhares de árvores a 60 FPS",
        category: "Escala & GPU",
        query: "Distribuir milhares de árvores a 60 FPS",
        tags: ["Poisson Disk", "GPU Instancing", "LOD", "Frustum Culling"],
      },
      {
        id: "rigid-destruction",
        title: "Destruição realista de objetos rígidos",
        category: "Fratura & Corpos Rígidos",
        query: "Destruição realista de objetos rígidos",
        tags: ["Voronoi", "Delaunay", "Rigid Body Dynamics", "SDF"],
      },
      {
        id: "swarm-crowd",
        title: "Cardume ou multidão autônoma",
        category: "Agentes & Comportamento",
        query: "Cardume ou multidão autônoma",
        tags: ["Boids", "Steering Behaviors", "GPU Instancing", "DOD"],
      },
    ],
    pipelineSteps: [
      "Problema",
      "Conceito",
      "Técnica",
      "Implementação",
      "Instrução para IA",
    ],
    resultsCount: "conceito(s) relevante(s) encontrado(s)",
    expandedTerms: "Termos expandidos",
    detectedDomains: "Domínios detectados",
    buildPromptCta: "Montar Prompt com estes Conceitos",
    whyItSolves: "Por que resolve este problema",
    recommendedChain: "Cadeia de Técnicas Relacionadas",
    ragNote:
      "Motor determinístico local (sinônimos PT/EN, problemas resolvidos e grafo de relações) — pronto para extensão híbrida com pgvector/embeddings.",
    emptyState: {
      title: "Descreva seu problema técnico acima",
      description:
        "Use linguagem natural ou clique em um dos cenários curados para descobrir a terminologia técnica exata e suas conexões.",
      noResultsTitle: "Nenhuma técnica correspondente encontrada",
      noResultsDesc:
        "Tente descrever o problema com outros termos, mencionar o domínio (ex: terreno, água, colisão, FPS, áudio) ou navegar pela Biblioteca.",
    },
    searching: "Analisando problema e ranqueando técnicas...",
    clearSearch: "Limpar busca",
    scoreLabel: "Relevância",
    openConcept: "Abrir conceito",
    addToPrompt: "Adicionar ao Prompt",
    inPromptTray: "Na bandeja",
  },
  library: {
    eyebrow: "CATÁLOGO TÉCNICO",
    title: "Biblioteca de Conceitos",
    subtitle:
      "Explore, filtre e compare todo o corpus técnico por categoria, tipo, complexidade, domínio pessoal e completude editorial.",
    searchPlaceholder: "Filtrar por nome, sigla, problema ou tecnologia...",
    favoritesOnly: "Apenas favoritos",
    sortOptions: {
      theme: "Tema",
      relevance: "Relevância",
      alpha: "Alfabética (A–Z)",
      recent: "Atualizados recentemente",
      complexity: "Complexidade",
      views: "Mais visualizados",
      completeness: "Maior completude",
    },
    filterPlaceholders: {
      category: "Todas as categorias",
      type: "Todos os tipos",
      complexity: "Todas as complexidades",
      mastery: "Todos os níveis de domínio",
      editorialStatus: "Todos os status editoriais",
      sort: "Ordenar por",
    },
    tagsLabel: "Tags",
    moreTags: "Mais tags",
    lessTags: "Menos tags",
    countLabel: "conceitos exibidos",
    clearFilters: "Limpar filtros",
    listView: "Lista",
    gridView: "Vitrine",
    allThemes: "Tudo",
    moreFilters: "Filtros",
    loadingMore: "Carregando mais técnicas",
    review: {
      toggle: "Revisar",
      ok: "Ok",
      problem: "Tem problema",
      notePlaceholder: "O que está errado?",
      progress: "revisadas",
      flagged: "com problema",
      pendingOnly: "Só o que falta",
      copy: "Copiar resultado",
      copied: "Copiado",
      done: "Nada pendente aqui",
      doneDescription: "Você já revisou tudo o que aparece neste filtro.",
    },
    columns: {
      concept: "Conceito",
      category: "Categoria",
      type: "Tipo",
      complexity: "Complexidade",
      mastery: "Domínio",
      completeness: "Completude",
      actions: "Ações",
    },
    emptyState: {
      title: "Nenhum conceito corresponde aos filtros",
      description:
        "Ajuste os critérios de busca ou remova filtros ativos para visualizar mais entradas do corpus.",
      clearCta: "Resetar filtros",
    },
    addPrompt: "+ Prompt",
    inTray: "Na bandeja",
    interactiveDemo: "Demo",
  },
  concept: {
    levels: {
      discovery: "01 · Descoberta",
      understanding: "02 · Compreensão",
      application: "03 · Aplicação & IA",
      relationsNotes: "04 · Relações & Notas",
    },
    favorite: "Favoritar",
    favorited: "Favorito",
    addToPrompt: "Adicionar ao Prompt Builder",
    inPromptTray: "Na bandeja do Prompt",
    openInGraph: "Abrir no Grafo",
    reportMistake: "Achou um erro?",
    reportMistakeHint: "Achou um erro? Avise no GitHub (abre em nova aba)",
    problemsSolved: "Problemas Resolvidos",
    whereToUse: "Onde Usar & Aplicações Práticas",
    tagsTaxonomy: "Tags & Taxonomia",
    understandTitle: "Compreensão Técnica Profunda",
    technicalExplanation: "Explicação Técnica",
    howItWorks: "Como Funciona",
    whenToUse: "Quando Usar",
    whenNotToUse: "Quando Não Usar",
    advantages: "Vantagens",
    limitations: "Limitações & Trade-offs",
    applications: "Aplicações Práticas",
    miniGraphTitle: "Vizinhança no Grafo de Conhecimento",
    relationsTitle: "Relações Diretas",
    devContext: "Contexto de Desenvolvimento",
    technologies: "Tecnologias & APIs",
    languages: "Linguagens Compatíveis",
    libraries: "Bibliotecas de Referência",
    codeExample: "Exemplo de Código",
    codePendingNotice:
      "Exemplo de código mínimo ainda pendente de curadoria para este conceito.",
    aiPromptsTitle: "Instruções Prontas para IA",
    basicPrompt: "Prompt Básico",
    advancedPrompt: "Prompt Avançado (Produção)",
    keywordsTitle: "Palavras-Chave Técnicas para Prompts",
    caveatsTitle: "Cuidados & Armadilhas Comuns para IA",
    referencesTitle: "Referências Verificáveis",
    verifiedBadge: "Verificada",
    unverifiedBadge: "Aguardando verificação",
    learningTitle: "Aprendizado & Notas Pessoais",
    masteryLabel: "Status de Domínio",
    notesLabel: "Notas Técnicas Pessoais",
    notesPlaceholder:
      "Anote insights, fórmulas, decisões de arquitetura ou links do seu projeto...",
    examplesLabel: "Exemplos & Experimentos Pessoais",
    examplesPlaceholder:
      "Registre onde você aplicou este conceito ou parâmetros que funcionaram bem...",
    saveNotes: "Salvar Notas",
    completenessTitle: "Completude Editorial",
    availableFields: "Campos preenchidos",
    pendingFields: "Pendentes de pesquisa",
    notFoundTitle: "Conceito não encontrado",
    notFoundDesc:
      "O conceito solicitado não existe no corpus atual ou foi removido.",
    noRelations: "Nenhuma relação direta cadastrada para este conceito.",
    noReferences: "Nenhuma referência técnica cadastrada ainda.",
    viewCount: "visualizações",
    editorialStatus: "Status Editorial",
    complexity: "Complexidade",
    type: "Tipo",
    category: "Categoria",
  },
  demos: {
    play: "Reproduzir",
    pause: "Pausar",
    reset: "Reiniciar",
    interactiveLab: "Laboratório Interativo",
    reducedMotionNotice:
      "Animação contínua pausada respeitando prefers-reduced-motion. Use os controles para avançar manualmente.",
    controls: {
      step: "Passo",
      speed: "Velocidade",
      density: "Densidade",
      frequency: "Frequência",
      amplitude: "Amplitude",
      octaves: "Oitavas",
      radius: "Raio mínimo",
      count: "Quantidade",
      seed: "Semente",
      regenerate: "Gerar novamente",
      stiffness: "Rigidez (k)",
      damping: "Amortecimento (c)",
      wireframe: "Malha",
      showVectors: "Mostrar vetores",
      showGrid: "Mostrar grade",
      running: "Em execução",
      paused: "Pausado",
      parameters: "Parâmetros",
      controlsTitle: "Controles da Simulação",
      canvasAriaLabel: "Demonstração técnica interativa",
    },
  },
  graph: {
    srTitle: "Grafo de Conhecimento Interativo",
    searchPlaceholder: "Localizar conceito no grafo...",
    highlightPrereqs: "Destacar pré-requisitos",
    depthOptions: {
      all: "Todos",
      depth1: "1 salto",
      depth2: "2 saltos",
      depth3: "3 saltos",
    },
    categoriesBtn: "Categorias",
    allCategories: "Todas as categorias",
    relationTypesBtn: "Tipos de relação",
    allRelationTypes: "Todos os tipos",
    legend: {
      prerequisite: "Pré-requisito",
      used_with: "Usado com",
      complementary: "Complementar",
      alternative: "Alternativa",
      related: "Relacionado",
    },
    statsNodesEdges: "nós · arestas",
    nodesLabel: "nós",
    edgesLabel: "arestas",
    zoomIn: "Aproximar",
    zoomOut: "Afastar",
    fitView: "Ajustar visualização",
    resetFilters: "Limpar filtros",
    clearFocus: "Sair do foco",
    inspector: {
      summary: "Resumo",
      problems: "Problemas Resolvidos",
      neighborhood: "Explorar Vizinhança",
      focus1Hop: "Focar (1 salto)",
      expand1Hop: "Expandir +1 salto",
      highlightChain: "Cadeia de Pré-requisitos",
      relations: "Conexões Diretas",
      addToPrompt: "Adicionar ao Prompt",
      inPromptTray: "Na bandeja do Prompt",
      openFullPage: "Abrir página completa",
      emptySelection: "Selecione um nó no grafo",
      emptySelectionDesc:
        "Clique em qualquer conceito para inspecionar resumo, pré-requisitos, relações diretas e adicionar ao Prompt Builder.",
      degree: "conexões",
      noRelations: "Sem conexões visíveis com os filtros atuais.",
    },
  },
  promptBuilder: {
    eyebrow: "BANCADA DE INSTRUÇÕES PARA IA",
    title: "Prompt Builder",
    subtitle:
      "Combine conceitos técnicos do corpus para gerar instruções estruturadas, rigorosas e livres de ambiguidade para LLMs de engenharia.",
    clearWorkbench: "Limpar Bancada",
    recipesTitle: "Receitas Prontas",
    recipesHint: "Carregue uma combinação curada de técnicas e objetivos",
    applyRecipe: "Aplicar",
    taskSpec: "Especificação da Tarefa",
    realtime: "Atualização em tempo real",
    goalLabel: "Objetivo Técnico",
    goalPlaceholder:
      "Ex: Implementar um oceano interativo em Three.js com ondas de Gerstner, reflexos Fresnel e boa performance em 60 FPS...",
    stackLabel: "Stack Alvo",
    stackPlaceholder: "Ex: Three.js + TypeScript + GLSL / WebGL2",
    stackPresets: [
      { label: "Three.js + TS + GLSL", value: "Three.js + TypeScript + GLSL (WebGL2)" },
      { label: "WebGPU + WGSL + TS", value: "WebGPU + WGSL + TypeScript" },
      { label: "React Three Fiber", value: "React Three Fiber + Three.js + TypeScript" },
      { label: "Next.js + TS", value: "Next.js + React + TypeScript + HTML5 Canvas" },
      { label: "Rust + wgpu", value: "Rust + wgpu + WGSL" },
      { label: "C++ / OpenGL / Vulkan", value: "C++20 + Vulkan / GLSL" },
    ],
    constraintsLabel: "Restrições Adicionais",
    constraintsPlaceholder:
      "Ex: Manter 60 FPS em GPU integrada, sem dependências externas extras, código modular e determinístico...",
    detailLevel: "Nível de Detalhe",
    detailOptions: {
      concise: {
        label: "Conciso",
        description: "Direto ao ponto, ideal para iterações rápidas",
      },
      detailed: {
        label: "Detalhado",
        description: "Equilíbrio entre papel das técnicas, fluxo e cuidados",
      },
      architecture: {
        label: "Arquitetura",
        description: "Especificação completa de produção com prompts avançados",
      },
    },
    toggles: {
      includeCodeExpectations: "Incluir expectativas de entrega de código",
      includeCodeExpectationsHint:
        "Exige plano de arquivos, contratos tipados e ausência de placeholders",
      includeCaveats: "Incluir cuidados & anti-armadilhas para IA",
      includeCaveatsHint:
        "Adiciona seção dedicada com limitações e erros clássicos de LLMs",
    },
    pickerTitle: "Conceitos Selecionados",
    pickerSearch: "Buscar conceito para adicionar...",
    pickerSelected: "selecionado(s)",
    pickerEmpty: "Nenhum conceito encontrado para este filtro.",
    outputTitle: "Instrução Estruturada Gerada",
    synced: "Sincronizado",
    manualEdit: "Editado manualmente",
    regenerate: "Regenerar",
    copy: "Copiar Markdown",
    downloadMd: "Baixar .md",
    missingPrereqsTitle: "Pré-requisitos sugeridos pelo grafo",
    addPrereq: "Adicionar pré-requisito",
    addAllPrereqs: "Adicionar todos",
    synergiesTitle: "Sinergias & Relações Ativas",
    complementsTitle: "Complementos Recomendados",
    addComplement: "Adicionar complemento",
    emptyOutput: {
      title: "Selecione ao menos um conceito e defina o objetivo",
      description:
        "Escolha conceitos no seletor ao lado ou carregue uma receita pronta para gerar a instrução estruturada em 7 seções.",
    },
    stats: {
      concepts: "conceitos",
      relations: "relações ativas",
      caveats: "cuidados",
      chars: "caracteres",
      tokens: "tokens est.",
    },
  },
  manage: {
    eyebrow: "ADMINISTRAÇÃO EDITORIAL",
    title: "Gerenciar Base de Conhecimento",
    subtitle:
      "Crie, edite e valide conceitos, categorias, relações e tags, ou faça intercâmbio em lote via JSON e CSV.",
    syncBtn: "Sincronizar",
    tabs: {
      concepts: "Conceitos",
      categories: "Categorias",
      relations: "Relações",
      tags: "Tags",
      io: "Importar / Exportar",
    },
    newConcept: "Novo Conceito",
    editConcept: "Editar Conceito",
    newCategory: "Nova Categoria",
    editCategory: "Editar Categoria",
    newRelation: "Nova Relação",
    newTag: "Nova Tag",
    deleteConfirm: {
      title: "Confirmar exclusão",
      description:
        "Esta ação remove permanentemente o registro do banco de dados e não pode ser desfeita.",
      confirmBtn: "Excluir permanentemente",
      cancelBtn: "Cancelar",
    },
    filterPlaceholder: "Filtrar registros...",
    tableColumns: {
      name: "Nome",
      slug: "Slug",
      category: "Categoria",
      type: "Tipo",
      complexity: "Complexidade",
      status: "Status",
      completeness: "Completude",
      actions: "Ações",
      color: "Cor",
      count: "Conceitos",
      source: "Origem",
      relationType: "Relação",
      target: "Destino",
      description: "Descrição",
    },
    formSections: {
      identification: "Identificação & Classificação",
      knowledge: "Conhecimento Técnico",
      devContext: "Contexto de Desenvolvimento & Código",
      aiPrompts: "Instruções & Cuidados para IA",
      taxonomy: "Tags & Aprendizado",
      references: "Referências Verificáveis",
    },
    ioExportTitle: "Exportar Corpus",
    ioExportDesc:
      "Baixe toda a base estruturada em JSON completo ou tabela CSV compatível com planilhas.",
    ioImportTitle: "Importar em Lote (JSON ou CSV)",
    ioImportDesc:
      "Valide com simulação (dry-run) antes de gravar no banco. Suporta upsert ou ignorar existentes.",
    downloadJson: "Baixar JSON",
    downloadCsv: "Baixar CSV",
    downloadTemplateJson: "Template JSON",
    downloadTemplateCsv: "Template CSV",
    importModeUpsert: "Atualizar existentes (upsert)",
    importModeSkip: "Ignorar existentes",
    importPlaceholder: "Cole o conteúdo JSON ou CSV aqui, ou selecione um arquivo...",
    dryRunBtn: "Simular Importação (Dry-Run)",
    confirmImportBtn: "Confirmar Importação",
    dryRunSummary: "Resumo da Simulação",
  },
  support: {
    tab: "Apoie",
    label: "Apoiar o projeto com um café via Pix",
    title: "Gostou da ideia?",
    description:
      "O projeto é gratuito e open source. Se ele te ajudou, me pague um café pelo Pix.",
    qrAlt: "QR code Pix para apoiar o projeto",
    keyLabel: "Chave Pix",
    copyKey: "Copiar chave Pix",
  },
  errors: {
    notFoundCode: "404",
    notFoundTitle: "Página não encontrada",
    notFoundDesc:
      "O endereço solicitado não existe ou o recurso foi movido.",
    errorTitle: "Algo deu errado",
    errorDesc:
      "Ocorreu um erro inesperado ao processar esta visualização. Você pode tentar novamente agora.",
    retryBtn: "Tentar novamente",
    backHome: "Voltar à Visão Geral",
  },
};

export type Dictionary = typeof pt;
