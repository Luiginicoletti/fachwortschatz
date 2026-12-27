# Fachwortschatz — Plano de Sprints & Gestão de Contexto

> **Regra de Gestão de Contexto:** Cada tarefa abaixo é pequena, focada e com fronteira de arquivos explícita. Ao concluir cada bloco, o Gerente valida (`tsc`/build/review) e **reseta o contexto** do agente via `maestri role assign` antes da próxima tarefa.

## Time Recrutado (Maestri Canvas)
- **Anvil** (`Core & Data Engineer`) — Scaffold Next.js, DB/Drizzle, Domain, Repositories, Services, API routes.
- **Vellum** (`UI & Craft Engineer`) — Styleguide/Tokens, Shell/⌘K, Páginas, Demos Interativas, Knowledge Graph Canvas, Prompt Builder UI, CRUD UI, SEO & A11y.
- **Prism** (`Curator & QA Gate`) — Fase 1: Corpus curado & verificado (14 categorias, ~56 conceitos profundos + 120+ relações); Fase 2 (após reset): QA funcional/visual via `maestri portal` (desktop + mobile), acessibilidade, SEO, docs Open Source.

---

## Sprint 1 — Fundação, Schema & Corpus Curado (Paralelo)
- **T1.1 (Anvil):** Inicializar Next.js + TypeScript + Tailwind v4 + Drizzle ORM + PostgreSQL + `docker-compose.yml` + `.env.example` + `src/domain/*` + `src/db/schema.ts` + push schema no Postgres local `fachwortschatz`.
- **T1.2 (Vellum):** Após package.json criado (ou em paralelo logo após T1.1), implementar `src/app/globals.css`, `src/app/layout.tsx` (Geist + JetBrains Mono), `src/store/workspace.store.ts`, primitivos `src/components/ui/*` e shell (`AppShell`, `Sidebar`, `Topbar`, `CommandPalette`).
- **T1.3 (Prism):** Criar o corpus rico e tecnicamente verificado em `src/db/seed-data/` (14 categorias + ~56 conceitos completos distribuídos nas 14 categorias + tags + 120+ relações + referências verificáveis + 6 receitas de Prompt Builder).
- **Checkpoint 1:** `pnpm db:push && pnpm db:seed` + `pnpm tsc --noEmit`. **Reset de contexto** de Anvil e Prism!

## Sprint 2 — Serviços, API REST & Core Pages (Paralelo)
- **T2.1 (Anvil — contexto limpo):** Implementar `src/db/repositories/*`, `src/services/search/*`, `src/services/prompt-builder/*`, `src/services/import-export/*`, `src/services/ai/provider.ts` e todas as rotas `src/app/api/**`.
- **T2.2 (Vellum — após shell):** Implementar Dashboard (`/`), Biblioteca (`/biblioteca`) e "O que você quer construir?" (`/explorar`).
- **Checkpoint 2:** Validar endpoints da API com curl + `tsc --noEmit`. **Reset de contexto** de Anvil e Vellum!

## Sprint 3 — Experiência Profunda: Detalhe do Conceito + Demos Interativas + Knowledge Graph
- **T3.1 (Vellum — contexto limpo):** Página de detalhes `/conceitos/[slug]` em 3 níveis (Descoberta, Compreensão, Aplicação), indicador de completude editorial, controle de domínio + notas pessoais persistidas, código copiável, prompts de IA copiáveis, mini-grafo local e **demos interativas em Canvas/SVG** (Voronoi/Delaunay, Poisson Disk, Perlin/fBm, Boids, Spring-Damper, Ray Marching SDF, Fresnel/Waves, A* Pathfinding).
- **T3.2 (Anvil — contexto limpo):** Engine do Knowledge Graph `/grafo` (`KnowledgeGraphCanvas.tsx` com `d3-force` + Canvas 2D HiDPI, zoom/pan, drag, filtro por categoria, destaque de pré-requisitos, expansão progressiva, painel inspetor lateral e busca de nó).
- **Checkpoint 3:** Verificar `/conceitos/[slug]` e `/grafo` sem erros de build/SSR. **Reset de contexto** de ambos!

## Sprint 4 — Prompt Builder, Gerenciamento CRUD + Import/Export & SEO/Open-Source
- **T4.1 (Vellum — contexto limpo):** Workbench completo do Prompt Builder (`/prompt-builder`) com receitas, detecção de pré-requisitos faltantes, explicação de sinergia, edição em tempo real e exportação + Página `/gerenciar` (CRUD completo de Conceitos, Categorias, Tags, Relações, Referências + Import/Export JSON & CSV).
- **T4.2 (Anvil — contexto limpo):** SEO completo (`sitemap.ts`, `robots.ts`, `manifest.ts`, `icon.svg`, JSON-LD `DefinedTerm`/`WebSite`, `generateMetadata` dinâmico) + Open-Source kit (`README.md`, `LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `.github/ISSUE_TEMPLATE/*`).
- **Checkpoint 4:** `pnpm build` limpo (zero erros TypeScript, zero warnings bloqueantes). **Reset de contexto** de Prism para QA Gate!

## Sprint 5 — QA Visual, Funcional, Acessibilidade & Polish Final (Portal)
- **T5.1 (Prism — contexto limpo, modo QA Gate):** Subir servidor de produção/dev, abrir `maestri portal` em desktop (`1440x900`) e mobile (`390x844`), inspecionar screenshots, console logs, navegação real em TODAS as rotas, testar filtros, busca por problema, grafo interativo, Prompt Builder, aprendizado/notas, CRUD, import/export, acessibilidade e anti-AI-slop audit.
- **T5.2 (Correções cirúrgicas):** Qualquer defeito encontrado é corrigido imediatamente e re-verificado no Portal.
- **Entrega final:** Build de produção verificado, git commit limpo, servidor pronto para o usuário testar pela manhã!

---

## Registro — 2026-11-28: Início por elementos + 19 conceitos novos

- **Feito:** nova página inicial (`/`) com busca e oito cards de elemento em three.js; dashboard antigo movido para `/painel`; tags de elemento priorizadas no filtro da Biblioteca (com nome acentuado em vez do slug); correção da chave `source::tipo::target` em `localizeRelationDescription` (as traduções EN de relações não eram aplicadas).
- **Corpus:** 56 → 75 conceitos, 126 → 210 relações. Novos (partes 3–5 do seed): `web-worker`, `procedural-generation`, `blockout`, `verlet-integration`, `vertex-texture-fetch`, `billboard-impostor`, `texture-atlas`, `day-night-cycle`, `shadow-mapping`, `panini-projection`, `post-processing`, `bloom`, `anti-aliasing`, `adaptive-quality`, `device-pixel-ratio`, `shader-warm-up`, `placeholder-textures`, `progressive-loading`, `leva`. `frustum-culling` ganhou a aplicação de descarte em tempo de geração. Conceitos existentes receberam as tags de elemento.
- **Validação:** `pnpm db:seed` (75 conceitos, 210 relações, nenhuma pulada), `tsc --noEmit`, `pnpm build`, e conferência em Chromium headless (desktop 1440 e mobile 390, PT/EN, `prefers-reduced-motion`, sem WebGL, clique e voltar). 61 fps com os oito cards visíveis em Apple M3 Pro.
- **Pendente / ideias:** conceitos novos ainda sem demo interativa (`visualDemoKey`); biomas para outros elementos (fumaça, neve, cidade); `pnpm lint` segue acusando um erro anterior em `prompt-builder-workbench.tsx` (setState em effect).

---

## Registro — 2026-11-28 (2): sem banco de dados, estado pessoal no navegador

- **Decisão do mantenedor:** conteúdo só por pull request; status de domínio, favoritos, notas e histórico são de cada visitante e ficam no `localStorage`.
- **Feito:** corpus em memória (`src/content/corpus.ts` + `src/content/data/`), repositórios reescritos sem SQL, API reduzida a leitura (mais `POST /api/prompt-builder`), `src/store/learning.store.ts` com overlay no cliente, painel com seções pessoais calculadas no navegador. Removidos PostgreSQL/Drizzle, `/gerenciar`, importação/exportação e o modo somente leitura (deixou de ser necessário).
- **Novo:** `pnpm corpus:check` e `.github/workflows/ci.yml` (corpus, typecheck e build em cada PR).
- **Validação:** build sem `.env`; páginas e API respondendo; domínio persiste após recarregar; visitante novo vê tudo zerado; nenhuma requisição de escrita.
- **Pendente:** `pnpm lint` ainda acusa o erro antigo em `prompt-builder-workbench.tsx` (setState em effect); chaves de dicionário de Gerenciar ficaram sem uso; campos `masteryStatus`/`isFavorite` nos arquivos de dados são ignorados e podem ser apagados.

---

## Registro — 2026-12-27: 274 técnicas das 14 pranchas de referência

- **Corpus:** 76 → 350 conceitos, 214 → 1.215 relações, em PT e EN. Uma parte por prancha (`concepts-part6.ts` a `concepts-part19.ts`, com as relações e traduções de mesmo número): VFX e física, anti-aliasing e upscaling, animação, vegetação, pós-processamento e câmera, água, atmosfera, ray tracing, reflexos, sombras, materiais, geometria, pilares de design e iluminação.
- **Cards sem conceito próprio (47 de 321):** 22 já existiam no corpus, 8 repetem outro card ou são outro nome da mesma técnica (viraram palavras-chave), 17 são "labs" comparativos.
- **Biblioteca:** o teto de 250 resultados escondia conceitos; agora é `LIBRARY_RESULT_LIMIT` (500, o máximo de `listConcepts`). Acima disso será preciso paginar.
- **Processo:** uma técnica por contexto de agente, com reset entre elas; escrita e revisão técnica em sessões separadas; validação automática de estrutura, exemplo executado e URL das referências.
- **Validação:** `corpus:check`, typecheck, lint e build; 274 exemplos executados; 350 páginas em PT e EN com HTTP 200; Chromium headless em 1440 e 390 px sem erro de console nem overflow; grafo com 350 nós a 61 fps.
- **Pendente:** busca por problema ainda erra algumas perguntas novas (ex.: "congelar a tela quando o golpe acerta" não traz Hitstop entre os três primeiros).

## Registro — 2026-12-27: Biblioteca em vitrine

- A Biblioteca abre com imagem, nome e resumo de cada conceito, agrupados em 18 temas (`src/content/data/themes.ts`). A lista continua disponível; filtros técnicos e tags ficam em "Filtros".
- 350 imagens em `public/tecnicas/` (600×240): 296 recortadas das pranchas de referência, 4 capturas de demos e 50 desenhadas para o projeto. O card de Linearizability foi redesenhado por ter erro conceitual.
- Modo "Revisar" só em desenvolvimento: marca cada conceito como ok ou com problema no `localStorage` e copia o resultado.

## Registro — 2026-12-27: Biblioteca na home e labs interativos

- **Home:** a Biblioteca aparece logo abaixo dos elementos, com carregamento conforme a rolagem. Os elementos filtram a lista na própria página.
- **Labs:** 17 labs novos para 43 conceitos; de 17 para 60 conceitos com demo. Os cards da Biblioteca mostram o selo "Demo".
- **Validação:** typecheck, lint, `corpus:check` e build; 43 páginas em PT e EN, celular em 390 px, interações, pausa, movimento reduzido e falta de WebGL em Chromium headless. 60 fps em todos os labs em Apple Silicon.
- **Pendente:** 290 conceitos ainda sem demo; medir os labs em celular real.

## Registro — 2026-12-27: 281 conceitos publicados

- Os 281 conceitos em `em_validacao` passaram a `publicado` por decisão do mantenedor, depois de uma segunda revisão técnica feita por IA sobre os textos em português. Não houve revisão humana linha a linha: correções da comunidade são bem-vindas por pull request.
- **Conferido:** 275 exemplos de código executados, 640 links, completude mínima de 93%, números iguais em PT e EN na explicação técnica.
- **Corrigido:** link removido do `SSRPass` (trocado por `SSRNode`), GPU Events do VFX Graph deixaram de ser experimentais na 17.1, e seis conceitos com a tag `pesquisa-pendente` ganharam exemplo de código testado e perderam a tag. As notas internas de pendência que apareciam nesses textos, em prompts e em receitas foram removidas em PT e EN.
- **Links não confirmados:** 16 bloqueiam acesso automático ou estavam fora do ar no dia (Eurographics, Adobe, MathWorks, Medium, Epic e Universidade da Virgínia).
