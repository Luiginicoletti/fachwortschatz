# Fachwortschatz — Arquitetura Técnica

## 1. Visão Geral & Stack

Plataforma open-source de base de conhecimento técnico interconectada seguindo o fluxo:

**Problema → Conceito → Técnica → Implementação → Instrução para IA**

### Stack Escolhida (Justificada)
- **Next.js 16 (App Router) + React 19 + TypeScript (strict):** SSR/RSC para SEO de excelência, Route Handlers para uma API de leitura, Server Components para carregamento rápido.
- **Tailwind CSS v4:** Tokens CSS nativos (`@theme` / custom properties), zero runtime overhead.
- **Conteúdo em arquivos, sem banco de dados:** o corpus vive em `src/content/data/` (TypeScript tipado), é montado em memória por `src/content/corpus.ts` e muda apenas por pull request. Não há PostgreSQL, ORM nem rotas de escrita.
- **Zustand (persistido em `localStorage`):** bandeja do Prompt Builder, estado do Command Palette (`⌘K`) e todo o estado pessoal de aprendizado do visitante (domínio, favoritos, notas, histórico).
- **d3-force (apenas o módulo `d3-force`, leve e puro) + HTML5 Canvas 2D HiDPI:** Engine performática (60fps) para o Knowledge Graph interativo com zoom, pan, arraste de nós, arestas direcionais tipadas, destaque de pré-requisitos e expansão progressiva — sem problemas de SSR ou WebGL pesado.
- **three.js (carregado sob demanda, só na página inicial):** Mini-biomas 3D interativos dos cards de elemento. Um único `WebGLRenderer` desenha todos os cards com recorte (scissor) por card; o módulo só é baixado no cliente via `import()` dinâmico.
- **lucide-react:** Ícones técnicos minimalistas consistentes.
- **zod:** Validação da entrada da API do Prompt Builder.

---

## 2. Separação de Camadas (`src/`)

```text
src/
├── app/                          # Rotas Next.js App Router + SEO (sitemap, robots, manifest, OG)
│   ├── layout.tsx                # Fontes Geist + JetBrains Mono, Shell, Skip Link, Metadata
│   ├── globals.css               # Design tokens do STYLEGUIDE.md
│   ├── page.tsx                  # Início: busca por problema + cards de elemento + Biblioteca (/?tag=)
│   ├── painel/page.tsx           # Painel (antigo dashboard): métricas, favoritos, histórico, receitas
│   ├── explorar/page.tsx         # "O que você quer construir?" (Descoberta por problemas)
│   ├── biblioteca/page.tsx       # Biblioteca de conhecimentos com filtros multifacetados
│   ├── conceitos/[slug]/page.tsx # Página de detalhes em 3 níveis + Demo + Mini-Grafo + Notas
│   ├── grafo/page.tsx            # Knowledge Graph interativo em tela cheia
│   ├── prompt-builder/page.tsx   # Construtor inteligente de instruções para IA
│   └── api/                      # API somente leitura (GET), mais o gerador de prompt
│       ├── dashboard/route.ts
│       ├── categories/route.ts
│       ├── concepts/route.ts & [slug]/route.ts
│       ├── tags/route.ts
│       ├── relations/route.ts
│       ├── graph/route.ts
│       ├── search/route.ts       # Busca unificada & busca por problemas
│       └── prompt-builder/route.ts  # GET catálogo/receitas; POST gera o prompt (não grava nada)
├── domain/                       # Tipos puros, enums, regras de negócio, completude editorial
│   ├── types.ts
│   ├── enums.ts
│   ├── completeness.ts           # Calcula campos preenchidos vs. pendentes de pesquisa
│   └── schemas.ts                # Schema Zod da geração de prompt
├── content/                      # Corpus (fonte única de verdade, versionada no Git)
│   ├── data/                     # Conceitos (concepts-part*.ts), relações, categorias e receitas
│   ├── corpus.ts                 # Monta tabelas e índices em memória; `buildCorpus()` também lista problemas de integridade
│   └── repositories/             # Leitura desacoplada da UI: concepts, categories, tags, relations, recipes, dashboard
├── services/                     # Casos de uso e abstrações extensíveis
│   ├── search/
│   │   ├── provider.ts           # Interface SearchProvider + futura interface EmbeddingProvider
│   │   └── local-semantic.ts     # Motor ponderado por problema, sinônimos PT/EN, tags e relações
│   ├── prompt-builder/
│   │   └── generator.ts          # Montagem estruturada que explica papel, sinergia e cuidados
│   └── ai/
│       └── provider.ts           # Interface AIProvider preparada para futura integração com LLMs/RAG
├── store/
│   ├── workspace.store.ts        # Zustand: bandeja do Prompt Builder + Command Palette
│   └── learning.store.ts         # Zustand + localStorage: domínio, favoritos, notas e histórico do visitante
└── components/
    ├── ui/                       # Primitivos reutilizáveis (Badge, Button, Input, Modal, Tabs, etc.)
    ├── layout/                   # AppShell, Sidebar, Topbar, CommandPalette
    ├── home/                     # Página inicial
    │   ├── elements.ts           # HOME_ELEMENTS: elemento ↔ slug de tag ↔ bioma (fonte única; a Biblioteca usa para priorizar as tags)
    │   ├── element-grid.tsx      # Cards (links) + canvas único sobreposto à grade; fallback com ícone sem WebGL
    │   ├── home-search.tsx       # Campo de busca → /explorar?q=
    │   └── biomes/               # Um arquivo por bioma (water, fire, terrain, grass, crowd, cloth, light, particles)
    │       ├── stage.ts          # Renderer compartilhado, scissor por card, ponteiro → raio local, DPR adaptativo, pausa fora da tela
    │       ├── shared.ts         # Vitrine (cubo), ruído GLSL, blending aditivo para canvas transparente, helpers de raio
    │       └── types.ts          # Contrato Biome/BiomeFactory
    ├── dashboard/                # Widgets do painel (/painel)
    ├── library/                  # Filtros, lista/grid de conceitos
    ├── concept/                  # Níveis 1/2/3, CompletenessPanel, LearningPanel, InteractiveDemos, MiniGraph
    ├── graph/                    # KnowledgeGraphCanvas (d3-force + Canvas 2D) + InspectorDrawer
    ├── prompt-builder/           # Workbench do Prompt Builder
    └── explorer/                 # "O que você quer construir?"
```

---

## 3. Modelo de Dados (arquivos + memória)

Não há banco de dados. `src/content/corpus.ts` lê os arquivos de `src/content/data/` uma vez por processo e expõe tabelas imutáveis com índices. Os identificadores são os próprios slugs.

1. **Categorias** (`data/categories.ts`): `slug`, `name`, `englishName`, `description`, `accentColor`, `icon`, `sortOrder`.
2. **Conceitos** (`data/concepts-part*.ts`, tipo `SeedConcept`):
   - Identificação: `slug`, `name`, `ptName`, `acronym`, `categorySlug`, `conceptType`, `complexity`, `editorialStatus`.
   - Conhecimento: `summary`, `technicalExplanation`, `howItWorks`, `problemsSolved`, `whenToUse`, `whenNotToUse`, `advantages`, `limitations`, `applications`.
   - Contexto Dev: `technologies`, `libraries`, `languages`, `codeExample`, `codeLanguage`, `visualDemoKey`.
   - Aplicação IA: `aiBasicPrompt`, `aiAdvancedPrompt`, `aiKeywords`, `aiCaveats`.
   - `tags` (texto livre; o slug e a cor são derivados) e `references` (`title`, `url`, `kind`, `sourceName`, `verified`).
3. **Relações** (`data/relations*.ts`): `sourceSlug`, `targetSlug`, `relationType` (`related | complementary | alternative | prerequisite | used_with`), `description`.
4. **Receitas de prompt** (`data/recipes.ts`).
5. **Traduções EN** em `src/i18n/content-en/`, sobrepostas por slug.

### Estado pessoal do visitante

Domínio, favoritos, notas e histórico de visualização não fazem parte do corpus. Ficam em `src/store/learning.store.ts` (Zustand persistido em `localStorage`), por navegador. O servidor sempre devolve valores neutros para esses campos e os componentes aplicam o estado local depois de montados, o que evita erro de hidratação. Os campos `masteryStatus` e `isFavorite` ainda presentes em alguns arquivos de dados são ignorados.

### Integridade

`pnpm corpus:check` (`scripts/check-corpus.ts`) falha se houver slug duplicado, `visualDemoKey` inexistente, categoria inexistente, relação apontando para conceito ausente, tradução EN faltando, conceito sem tema ou imagem registrada que não existe. O workflow `.github/workflows/ci.yml` roda esse check, o typecheck e o build em cada pull request.

---

## 4. Preparação Open-Source

- `LICENSE` (MIT)
- `README.md` / `README.en.md` com visão, quickstart, comandos e arquitetura.
- `CONTRIBUTING.md` com diretrizes editoriais e o passo a passo para adicionar conceitos por pull request.
- `CODE_OF_CONDUCT.md`
- `.env.example` (apenas `NEXT_PUBLIC_APP_URL`, opcional)
- `.github/ISSUE_TEMPLATE/` (`new-concept.yml`, `bug-report.yml`) e `.github/workflows/ci.yml`

---

## 5. Página Inicial por Elementos (2026-11-28)

- `/` mostra oito cards, um por elemento (`água`, `fogo`, `terrenos`, `grama`, `multidão`, `tecido`, `luz`, `partículas`), e a Biblioteca completa logo abaixo. Cada card contém um mini-bioma three.js que reage ao ponteiro; o clique filtra a lista na própria página (`/?tag=<slug>`). Abrir em nova aba leva a `/biblioteca?tag=<slug>`.
- **Carregamento da lista:** o HTML da home traz só o primeiro tema (`loadLibrary(..., { firstThemeOnly: true })`). O resto vem pela API quando a pessoa se aproxima do fim da lista e fica em cache no módulo. `/biblioteca` continua mandando a lista inteira no HTML.
- **Adicionar um elemento:** criar `biomes/<nome>.ts` exportando um `BiomeFactory`, registrá-lo em `FACTORIES` (`stage.ts`) e em `BiomeKey` (`types.ts`), acrescentar a entrada em `HOME_ELEMENTS`, o rótulo em `t.home.elements` (pt/en) e o ícone de fallback em `element-grid.tsx`. A tag precisa existir em pelo menos um conceito do corpus.
- **Contrato do bioma:** a cena vive num cubo de lado 2 (−1..1) dentro de um `Group`; `update(dt, time, pointer)` recebe o raio do ponteiro já no espaço local do cubo. Com `prefers-reduced-motion` o palco renderiza um quadro estático e não escuta o ponteiro.
- **Desempenho:** biomas fora da tela não são atualizados nem desenhados; a aba oculta pausa o laço; se o quadro passa de ~26 ms de forma sustentada o DPR cai em passos de 0,5 até 1 e depois o laço vai a 30 fps. Os shaders são compilados (`renderer.compile`) antes de o canvas aparecer.
- **Canvas transparente:** efeitos aditivos devem usar `ADDITIVE_ON_TRANSPARENT` e emitir a cor com `glow()` (`GLSL_GLOW_ALPHA`), que define alfa = maior canal. Cor sem alfa some no Safari; alfa 1 no quad inteiro escurece o card.
- O antigo dashboard foi movido para `/painel` (atalho `G D`); `G H` leva ao início.

---

## 6. Remoção do Banco de Dados (2026-11-28)

- A primeira versão usava PostgreSQL + Drizzle, com CRUD em `/gerenciar`, importação/exportação JSON/CSV e estado de aprendizado gravado no servidor. Num site público sem login isso deixava qualquer visitante editar o corpus e fazia todos herdarem o domínio e os favoritos de quem populou o banco.
- Decisão: o conteúdo passa a ser só os arquivos do repositório (contribuição por pull request) e o estado pessoal vai para o `localStorage` de cada visitante.
- Removidos: `src/db/` (pool, schema, seed), `drizzle.config.ts`, `docker-compose.yml`, `/gerenciar`, `src/components/manage/`, `src/services/import-export/`, todas as rotas de escrita da API e as dependências `pg`, `drizzle-orm`, `drizzle-kit`, `dotenv`.
- O deploy não precisa de nenhuma variável de ambiente obrigatória.

---

## 7. Apoio via Pix (2026-12-27)

- `src/components/layout/support-tab.tsx` mostra a aba de café na lateral direita: abre no hover, no toque ou pelo teclado.
- A aba dá um quique a cada 2 s até ser aberta pela primeira vez (`fachwortschatz-support-seen-v1` no `localStorage`). É a exceção pedida pelo mantenedor à regra de movimento contido do `STYLEGUIDE.md`; com `prefers-reduced-motion` ela fica parada.
- O QR é estático (`public/apoio/pix-qrcode.svg`), sem valor fixo. O código Pix completo está no `<desc>` do SVG.
- Ao trocar a chave, atualize `PIX_KEY` no componente **e** gere o SVG de novo: um não atualiza o outro.

---

## 8. Labs Interativos (2026-12-27)

- `src/components/concept/demos/labs/` é a base comum dos labs novos. Cada lab é só um objeto (`ShaderLab` ou `CanvasLab`, em `lab-types.ts`) com controles e desenho. `lab-frame.tsx` cuida de tamanho, cursor, pausa, visibilidade, erro e controles.
- **Shader** (`labs/shaders/`): fragment shader em tela cheia, WebGL 2 puro. Recebe `uResolution`, `uTime`, `uPointer` e um `u_<key>` por controle; `passes` cria etapas anteriores em HDR (`uPass0`, `uPass1`...). As funções comuns estão em `shader-prelude.ts` e as cenas compartilhadas em `shaders/scenes.ts`. Não use crase nos comentários GLSL: ela fecha a string.
- **Canvas** (`labs/canvas/`): simulação com passo fixo de 1/120 s.
- **Adicionar um lab:** criar o arquivo, incluir a chave em `LabKey` e `DEMO_METADATA` (`demos/types.ts`), em `DEMO_METADATA_EN` (`interactive-demo-host.tsx`), em `LAB_LOADERS` (`lab-demo.tsx`) e em `DEMO_REGISTRY` (`demos/index.ts`), e pôr `visualDemoKey` no conceito.
- **Um lab, vários conceitos:** `presets` define os ajustes iniciais por slug (ex.: `agx` abre o lab de tone mapping já em AgX). O valor inicial precisa cair em um passo do controle.
- **Desempenho:** cada lab é um arquivo separado, baixado só na página que o usa. Só anima quando está visível; sem animação, redesenha apenas quando algo muda. A resolução cai sozinha se os quadros ficarem lentos.
