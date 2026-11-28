# Fachwortschatz

**Idioma / Language:** Português · [English](README.en.md)

Base de conhecimento técnico interconectada e open-source para engenharia, computação gráfica, algoritmos, física, shaders, áudio espacial e arquitetura de software.

## Sumário

- [Visão](#visão)
- [Funcionalidades Principais](#funcionalidades-principais)
- [Stack e Arquitetura](#stack-e-arquitetura)
- [Quickstart](#quickstart)
- [Scripts `pnpm`](#scripts-pnpm)
- [Qualidade Editorial](#qualidade-editorial)
- [Como Contribuir](#como-contribuir)
- [Licença](#licença)

---

## Visão

Engenheiros frequentemente sabem **qual problema** precisam resolver, mas não lembram — ou ainda não conhecem — o **nome técnico exato** do algoritmo, método matemático ou padrão arquitetural adequado. Sem a terminologia correta, tanto a pesquisa em literatura quanto a criação de instruções precisas para modelos de IA perdem qualidade.

O **Fachwortschatz** (do alemão: *vocabulário técnico especializado*) organiza o conhecimento técnico segundo um fluxo determinístico em cinco etapas:

```text
Problema → Conceito → Técnica → Implementação → Instrução para IA
```

A interface é escrita em **Português do Brasil (PT-BR)**, preservando os termos técnicos originais em inglês como títulos primários (para manter interoperabilidade com papers, documentação oficial e prompts técnicos) acompanhados do equivalente em PT-BR como subtítulo.

---

## Funcionalidades Principais

- **Início por elementos (`/`):** busca por problema e cards 3D interativos (água, fogo, terreno, grama, multidão, tecido, luz, partículas) que levam à Biblioteca filtrada pela tag do elemento.
- **Painel de Engenharia (`/painel`):** visão geral do corpus, distribuição por categorias, status de domínio pessoal, conceitos recentemente visitados e indicadores de completude editorial.
- **Descoberta por Problemas (`/explorar`):** busca orientada a intenção (*"O que você quer construir?"*) que traduz descrições de problemas concretos em conceitos técnicos relevantes, ranqueados por problema resolvido, sinônimos PT/EN, tags e relações.
- **Biblioteca Multifacetada (`/biblioteca`):** catálogo filtrável por categoria, tipo de conceito, complexidade, status editorial, domínio pessoal, tags e favoritos, com ordenação por nome, atualização, visualizações, complexidade ou completude.
- **Página de Conceito em 3 Níveis (`/conceitos/[slug]`):**
  - **Nível 1 (Visão Geral):** resumo executivo, problemas resolvidos, quando usar e quando evitar.
  - **Nível 2 (Aprofundamento Técnico):** explicação conceitual, funcionamento interno, vantagens, limitações, aplicações práticas, mini-grafo de relações e referências verificáveis.
  - **Nível 3 (Implementação & IA):** tecnologias, bibliotecas reais, exemplo de código, demonstrações interativas, prompts básico/avançado, palavras-chave, cuidados para IA e notas pessoais com controle de domínio.
- **Knowledge Graph Interativo (`/grafo`):** grafo de força em tela cheia (`d3-force` + HTML5 Canvas 2D HiDPI) com arestas direcionais tipadas (`prerequisite`, `used_with`, `complementary`, `alternative`, `related`), zoom, pan, arraste de nós e painel inspetor.
- **Prompt Builder (`/prompt-builder`):** bancada para combinar múltiplos conceitos selecionados em uma bandeja persistente e gerar instruções técnicas estruturadas para IA, explicitando papel de cada técnica, sinergias, restrições de stack e armadilhas conhecidas, além de receitas reutilizáveis.
- **Gerenciamento & Intercâmbio (`/gerenciar`):** CRUD completo para conceitos, categorias, tags, relações e referências, além de importação e exportação em lote nos formatos **JSON** e **CSV** validados com Zod.
- **Command Palette (`⌘K` / `Ctrl+K`):** navegação e busca instantânea acessível por teclado em toda a aplicação.

---

## Stack e Arquitetura

| Camada | Tecnologia | Papel |
|---|---|---|
| Framework & UI | Next.js 16 (App Router), React 19, TypeScript (`strict`) | SSR/RSC, metadados SEO, Route Handlers e componentes tipados |
| Estilização | Tailwind CSS v4 | Design tokens CSS nativos (`docs/STYLEGUIDE.md`), tema dark-first |
| Persistência | PostgreSQL 16 + Drizzle ORM (`drizzle-orm`, `pg`, `drizzle-kit`) | Schema relacional tipado, repositórios desacoplados e seed idempotente |
| Validação | Zod v4 | Contratos compartilhados de API, formulários e importação JSON/CSV |
| Estado de UI | Zustand | Bandeja persistente do Prompt Builder e estado do Command Palette |
| Visualização | `d3-force` + HTML5 Canvas 2D HiDPI | Motor do Knowledge Graph interativo |
| Ícones | `lucide-react` | Iconografia vetorial técnica consistente |

### Estrutura de Diretórios

```text
src/
├── app/          # Rotas App Router, SEO (robots, manifest, sitemap, icon) e REST API (/api/*)
├── domain/       # Tipos puros, enums, schemas Zod e cálculo de completude editorial
├── db/           # Conexão PostgreSQL, schema Drizzle, repositórios e corpus seed
├── services/     # Busca semântica local, gerador do Prompt Builder, codec JSON/CSV e interfaces de IA
├── store/        # Estado global enxuto (Zustand)
└── components/   # Primitivos UI e módulos por domínio funcional
```

Documentação de referência do projeto:
- Arquitetura detalhada e modelo de dados: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Sistema visual, contraste WCAG 2.1 AA e diretrizes anti-AI-slop: [`docs/STYLEGUIDE.md`](docs/STYLEGUIDE.md)

---

## Quickstart

### Pré-requisitos

- **Node.js** 20+ (recomendado 22 LTS)
- **pnpm** 9+
- **PostgreSQL 16** (via Docker Compose ou instalação local)

### 1. Instalar dependências e configurar ambiente

```bash
git clone https://github.com/Luiginicoletti/fachwortschatz.git
cd Fachwortschatz
pnpm install
cp .env.example .env
```

### 2. Subir o banco de dados

**Opção A — Docker Compose (recomendado):**

```bash
docker compose up -d
```

Ajuste a `DATABASE_URL` no arquivo `.env` para corresponder às credenciais definidas em `docker-compose.yml`:

```env
DATABASE_URL="postgresql://fachwortschatz:fachwortschatz_dev@localhost:5432/fachwortschatz"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Opção B — PostgreSQL local:**

Crie o banco `fachwortschatz` na sua instância local e configure `DATABASE_URL` em `.env`:

```bash
createdb fachwortschatz
```

```env
DATABASE_URL="postgresql://<usuario>@localhost:5432/fachwortschatz"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Aplicar schema, popular corpus inicial e iniciar o servidor

```bash
pnpm db:push
pnpm db:seed
pnpm dev
```

Acesse `http://localhost:3000`.

> O script `pnpm db:seed` é idempotente: pode ser executado novamente para atualizar o corpus base sem duplicar categorias, conceitos, relações ou receitas.

---

## Scripts `pnpm`

| Comando | Descrição |
|---|---|
| `pnpm dev` | Inicia o servidor de desenvolvimento Next.js |
| `pnpm build` | Gera o build de produção |
| `pnpm start` | Executa o servidor de produção após o build |
| `pnpm typecheck` | Executa checagem estrita de tipos (`tsc --noEmit`) |
| `pnpm lint` | Executa o linter ESLint (`eslint .`) |
| `pnpm db:push` | Sincroniza o schema Drizzle diretamente com o PostgreSQL |
| `pnpm db:generate` | Gera migrations SQL a partir de `src/db/schema.ts` |
| `pnpm db:seed` | Popula o banco com o corpus técnico curado e verificado |

---

## Qualidade Editorial

Todo conteúdo incluído no Fachwortschatz segue critérios explícitos de rigor técnico:

1. **Verificabilidade obrigatória:** nenhuma definição superficial, nenhum termo inventado e nenhuma biblioteca ou URL fictícia. Toda entrada publicada deve incluir referências verificáveis (documentação oficial, papers clássicos, especificações técnicas ou repositórios consolidados).
2. **Ciclo de status editorial:** cada conceito transita explicitamente entre `rascunho` → `em_validacao` → `verificado` → `publicado`.
3. **Relatório objetivo de completude:** o módulo `src/domain/completeness.ts` avalia 21 campos ponderados agrupados em *Identificação*, *Conhecimento Técnico*, *Implementação & Ecossistema*, *Instruções para IA* e *Curadoria & Conexões*, sinalizando exatamente o que está preenchido e o que ainda requer pesquisa.
4. **Precisão terminológica e limitações reais:** cada conceito documenta explicitamente quando **não** usar, trade-offs de desempenho/memória e armadilhas frequentes em código gerado por LLMs (`aiCaveats`).

---

## Como Contribuir

Contribuições de código, curadoria técnica, correções de precisão e novas demonstrações são bem-vindas.

- Leia o guia completo de desenvolvimento e curadoria em [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Siga as diretrizes de convivência em [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
- Para propor um novo conceito técnico, abra uma issue usando o formulário **Propor Novo Conceito Técnico** (`.github/ISSUE_TEMPLATE/new-concept.yml`).
- Para reportar falhas técnicas ou problemas de acessibilidade/UI, utilize o formulário **Reportar Bug** (`.github/ISSUE_TEMPLATE/bug-report.yml`).

---

## Licença

Distribuído sob a licença **MIT**. Consulte [`LICENSE`](LICENSE) para mais informações.
