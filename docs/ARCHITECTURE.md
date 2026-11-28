# Fachwortschatz — Arquitetura Técnica

## 1. Visão Geral & Stack

Plataforma open-source de base de conhecimento técnico interconectada seguindo o fluxo:

**Problema → Conceito → Técnica → Implementação → Instrução para IA**

### Stack Escolhida (Justificada)
- **Next.js 16 (App Router) + React 19 + TypeScript (strict):** SSR/RSC para SEO de excelência, Route Handlers para REST API limpa, Server Components para carregamento rápido.
- **Tailwind CSS v4:** Tokens CSS nativos (`@theme` / custom properties), zero runtime overhead.
- **PostgreSQL + Drizzle ORM (`drizzle-orm` + `pg` + `drizzle-kit`):** Schema relacional tipado de ponta a ponta, migrations explícitas, pronto para `pgvector` no futuro.
- **Zustand:** Estado global enxuto **apenas** onde faz sentido real: bandeja persistente do Prompt Builder (selecionar conceitos de qualquer página e levá-los ao Builder) e estado do Command Palette (`⌘K`).
- **d3-force (apenas o módulo `d3-force`, leve e puro) + HTML5 Canvas 2D HiDPI:** Engine performática (60fps) para o Knowledge Graph interativo com zoom, pan, arraste de nós, arestas direcionais tipadas, destaque de pré-requisitos e expansão progressiva — sem problemas de SSR ou WebGL pesado.
- **three.js (carregado sob demanda, só na página inicial):** Mini-biomas 3D interativos dos cards de elemento. Um único `WebGLRenderer` desenha todos os cards com recorte (scissor) por card; o módulo só é baixado no cliente via `import()` dinâmico.
- **lucide-react:** Ícones técnicos minimalistas consistentes.
- **zod:** Validação de entradas da API, formulários CRUD e importação JSON/CSV.

---

## 2. Separação de Camadas (`src/`)

```text
src/
├── app/                          # Rotas Next.js App Router + SEO (sitemap, robots, manifest, OG)
│   ├── layout.tsx                # Fontes Geist + JetBrains Mono, Shell, Skip Link, Metadata
│   ├── globals.css               # Design tokens do STYLEGUIDE.md
│   ├── page.tsx                  # Início: busca por problema + cards de elemento (tag → /biblioteca?tag=)
│   ├── painel/page.tsx           # Painel (antigo dashboard): métricas, favoritos, histórico, receitas
│   ├── explorar/page.tsx         # "O que você quer construir?" (Descoberta por problemas)
│   ├── biblioteca/page.tsx       # Biblioteca de conhecimentos com filtros multifacetados
│   ├── conceitos/[slug]/page.tsx # Página de detalhes em 3 níveis + Demo + Mini-Grafo + Notas
│   ├── grafo/page.tsx            # Knowledge Graph interativo em tela cheia
│   ├── prompt-builder/page.tsx   # Construtor inteligente de instruções para IA
│   ├── gerenciar/page.tsx        # CRUD (Conceitos, Categorias, Tags, Relações, Referências) + Import/Export
│   └── api/                      # REST API tipada e validada com Zod
│       ├── dashboard/route.ts
│       ├── categories/route.ts & [id]/route.ts
│       ├── concepts/route.ts & [slug]/route.ts
│       ├── concepts/[slug]/learning/route.ts  # Mastery, favorite, view tracking, personal notes
│       ├── concepts/[slug]/references/route.ts
│       ├── tags/route.ts & [id]/route.ts
│       ├── relations/route.ts & [id]/route.ts
│       ├── graph/route.ts
│       ├── search/route.ts       # Busca unificada & busca por problemas
│       ├── prompt-builder/route.ts
│       └── io/import/route.ts & io/export/route.ts
├── domain/                       # Tipos puros, enums, regras de negócio, completude editorial
│   ├── types.ts
│   ├── enums.ts
│   ├── completeness.ts           # Calcula campos preenchidos vs. pendentes de pesquisa
│   └── schemas.ts                # Schemas Zod compartilhados
├── db/                           # Camada de persistência (PostgreSQL + Drizzle)
│   ├── index.ts                  # Pool + instância Drizzle
│   ├── schema.ts                 # Tabelas relacionais completas
│   ├── repositories/             # Acesso a dados desacoplado de UI
│   │   ├── categories.repo.ts
│   │   ├── concepts.repo.ts
│   │   ├── relations.repo.ts
│   │   ├── tags.repo.ts
│   │   └── dashboard.repo.ts
│   ├── seed.ts                   # Script idempotente `pnpm db:seed`
│   └── seed-data/                # Corpus curado e verificável; concepts-part1..5 e relations(+part3..5) agregados em index.ts
├── services/                     # Casos de uso e abstrações extensíveis
│   ├── search/
│   │   ├── provider.ts           # Interface SearchProvider + futura interface EmbeddingProvider
│   │   └── local-semantic.ts     # Motor ponderado por problema, sinônimos PT/EN, tags e relações
│   ├── prompt-builder/
│   │   └── generator.ts          # Montagem estruturada que explica papel, sinergia e cuidados
│   ├── import-export/
│   │   └── codec.ts              # Parser/serializer JSON e CSV com validação detalhada
│   └── ai/
│       └── provider.ts           # Interface AIProvider preparada para futura integração com LLMs/RAG
├── store/
│   └── workspace.store.ts        # Zustand: bandeja do Prompt Builder + Command Palette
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
    ├── explorer/                 # "O que você quer construir?"
    └── manage/                   # CRUD + Import/Export JSON/CSV
```

---

## 3. Modelo de Dados (PostgreSQL + Drizzle)

### Tabelas Principais
1. **`categories`**: `id`, `slug` (unique), `name`, `englishName`, `description`, `accentColor`, `icon`, `sortOrder`, `createdAt`, `updatedAt`.
2. **`concepts`**:
   - Identificação: `id`, `slug` (unique), `name`, `ptName`, `acronym`, `categoryId` (FK), `conceptType` (`algoritmo | tecnica | fenomeno_fisico | tecnologia | padrao_arquitetural | metodo_matematico | estrutura_dados | ferramenta`), `complexity` (`basico | intermediario | avancado`), `editorialStatus` (`rascunho | em_validacao | verificado | publicado`).
   - Conhecimento: `summary`, `technicalExplanation`, `howItWorks`, `problemsSolved` (`jsonb string[]`), `whenToUse` (`jsonb string[]`), `whenNotToUse` (`jsonb string[]`), `advantages` (`jsonb string[]`), `limitations` (`jsonb string[]`), `applications` (`jsonb string[]`).
   - Contexto Dev: `technologies` (`jsonb string[]`), `libraries` (`jsonb {name, ecosystem, url?}[]`), `languages` (`jsonb string[]`), `codeExample`, `codeLanguage`, `visualDemoKey` (identificador de demo interativa ou diagrama).
   - Aplicação IA: `aiBasicPrompt`, `aiAdvancedPrompt`, `aiKeywords` (`jsonb string[]`), `aiCaveats` (`jsonb string[]`).
   - Aprendizado & Telemetria local: `isFavorite`, `masteryStatus` (`nao_estudado | quero_aprender | estudando | conheco | implementei`), `viewCount`, `lastViewedAt`, `createdAt`, `updatedAt`.
3. **`tags`**: `id`, `slug` (unique), `name`, `color`.
4. **`concept_tags`**: `conceptId` (FK), `tagId` (FK), PK composta.
5. **`concept_relations`**: `id`, `sourceConceptId` (FK), `targetConceptId` (FK), `relationType` (`related | complementary | alternative | prerequisite | used_with`), `description`, unique `(sourceConceptId, targetConceptId, relationType)`.
6. **`concept_references`**: `id`, `conceptId` (FK), `title`, `url`, `kind` (`docs | article | paper | video | repo`), `sourceName`, `verified`.
7. **`concept_notes`**: `id`, `conceptId` (FK unique), `content`, `personalExamples`, `updatedAt`.
8. **`prompt_recipes`**: `id`, `slug` (unique), `title`, `goal`, `targetStack`, `conceptSlugs` (`jsonb string[]`), `extraConstraints`, `createdAt`.

---

## 4. Preparação Open-Source

- `LICENSE` (MIT)
- `README.md` com visão, quickstart (PostgreSQL local ou `docker compose up -d`), comandos, arquitetura e guia de contribuição.
- `CONTRIBUTING.md` com diretrizes editoriais de confiabilidade técnica (como submeter novos conceitos verificados).
- `CODE_OF_CONDUCT.md`
- `docker-compose.yml` (PostgreSQL 16)
- `.env.example`
- `.github/ISSUE_TEMPLATE/` (`new-concept.yml`, `bug-report.yml`)

---

## 5. Página Inicial por Elementos (2026-11-28)

- `/` mostra oito cards quadrados, um por elemento (`água`, `fogo`, `terrenos`, `grama`, `multidão`, `tecido`, `luz`, `partículas`). Cada card é um link para `/biblioteca?tag=<slug>` e contém um mini-bioma three.js que reage ao ponteiro.
- **Adicionar um elemento:** criar `biomes/<nome>.ts` exportando um `BiomeFactory`, registrá-lo em `FACTORIES` (`stage.ts`) e em `BiomeKey` (`types.ts`), acrescentar a entrada em `HOME_ELEMENTS`, o rótulo em `t.home.elements` (pt/en) e o ícone de fallback em `element-grid.tsx`. A tag precisa existir em pelo menos um conceito do seed.
- **Contrato do bioma:** a cena vive num cubo de lado 2 (−1..1) dentro de um `Group`; `update(dt, time, pointer)` recebe o raio do ponteiro já no espaço local do cubo. Com `prefers-reduced-motion` o palco renderiza um quadro estático e não escuta o ponteiro.
- **Desempenho:** biomas fora da tela não são atualizados nem desenhados; a aba oculta pausa o laço; se o quadro passa de ~26 ms de forma sustentada o DPR cai em passos de 0,5 até 1 e depois o laço vai a 30 fps. Os shaders são compilados (`renderer.compile`) antes de o canvas aparecer.
- **Canvas transparente:** efeitos aditivos devem usar `ADDITIVE_ON_TRANSPARENT` (soma só RGB); o `AdditiveBlending` padrão soma alfa e escurece o card.
- O antigo dashboard foi movido sem alterações de conteúdo para `/painel` (atalho `G D`); `G H` leva ao início.

---

## 6. Instância Pública Somente Leitura (2026-11-28)

- O projeto não tem autenticação. Na instância pública define-se `NEXT_PUBLIC_READ_ONLY=true` (ver `src/domain/read-only.ts`).
- `src/proxy.ts` (convenção `proxy` do Next 16, antiga `middleware`) responde 403 a qualquer método que não seja GET/HEAD/OPTIONS em `/api/*`. A única exceção é `POST /api/prompt-builder`, que só calcula o prompt e não grava nada.
- A interface esconde Gerenciar (rota responde not-found), favoritos, seletor de domínio, notas pessoais e o registro de visualizações.
- A variável é lida em tempo de build no cliente: mudar o valor exige novo build.
- O corpus da instância pública só muda pelo seed (`pnpm db:push && pnpm db:seed` com a `DATABASE_URL` de produção).
