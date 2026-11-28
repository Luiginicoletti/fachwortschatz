# Fachwortschatz

**Language / Idioma:** [Português](README.md) · English

An open-source, interconnected technical knowledge base for software engineering, computer graphics, algorithms, physics simulations, shaders, spatial audio, and system architecture.

## Table of Contents

- [Vision](#vision)
- [Key Features](#key-features)
- [Tech Stack & Architecture](#tech-stack--architecture)
- [Quickstart](#quickstart)
- [`pnpm` Scripts](#pnpm-scripts)
- [Editorial Quality Standards](#editorial-quality-standards)
- [Contributing](#contributing)
- [License](#license)

---

## Vision

Engineers often know **which problem** they need to solve, yet cannot recall — or have not yet discovered — the **exact technical name** of the right algorithm, mathematical method, or architectural pattern. Without precise terminology, both literature research and technical instructions written for AI coding models lose rigor.

**Fachwortschatz** (German for *specialized technical vocabulary*) organizes technical knowledge along a deterministic five-stage pipeline:

```text
Problem → Concept → Technique → Implementation → AI Instruction
```

The platform supports **Bilingual PT-BR & English** interfaces and content overlays (`fw_locale` cookie + `?locale=en|pt` API support), keeping canonical international technical terms as primary titles for direct interoperability with papers, official documentation, and engineering prompts.

---

## Key Features

- **Element home (`/`):** problem search plus interactive 3D cards (water, fire, terrain, grass, crowd, cloth, light, particles) that open the Library filtered by the element's tag.
- **Engineering Dashboard (`/painel`):** corpus overview, category breakdown, personal mastery tracking, recently viewed history, study suggestions, and editorial completeness metrics.
- **Problem-Driven Discovery (`/explorar`):** intent-based search (*"What do you want to build?"*) that maps natural-language engineering problems to exact technical concepts, ranked by solved problems, PT/EN domain synonyms, tags, and graph relations.
- **Multi-Faceted Library (`/biblioteca`):** filterable catalog by category, concept type, complexity, editorial status, personal mastery, tags, and favorites, sortable by relevance, name, update time, views, complexity, or completeness.
- **Structured Concept Detail Pages (`/conceitos/[slug]`):**
  - **Level 1 (Discovery):** executive summary, concrete problems solved, practical applications, and taxonomy tags.
  - **Level 2 (Deep Understanding):** technical explanation, internal mechanics, when to use / when not to use, advantages, limitations & trade-offs, neighborhood mini-graph, and verifiable references.
  - **Level 3 (Implementation & AI):** compatible technologies, real reference libraries, code examples, interactive Canvas demos, basic & advanced AI prompts, exact keywords, AI caveats, and personal learning notes.
- **Interactive Knowledge Graph (`/grafo`):** full-viewport force-directed graph (`d3-force` + HiDPI HTML5 Canvas 2D) with typed directed edges (`prerequisite`, `used_with`, `complementary`, `alternative`, `related`), zoom, pan, node dragging, prerequisite-chain highlighting, and a live inspector drawer.
- **Prompt Builder (`/prompt-builder`):** workbench for combining concepts from a persistent tray into structured 7-section AI engineering instructions (available in both **English** and **PT-BR**), detailing each technique's role, active graph synergies, missing prerequisites, stack constraints, and known LLM pitfalls, plus reusable curated recipes.
- **Manage & Data Exchange (`/gerenciar`):** complete CRUD for concepts, categories, tags, relations, and references, plus Zod-validated batch **JSON** and **CSV** import (with dry-run preview) and export.
- **Command Palette (`⌘K` / `Ctrl+K`) & Chord Shortcuts (`G + D/E/B/G/P/M`):** instant keyboard-first navigation and search across the entire app.

---

## Tech Stack & Architecture

| Layer | Technology | Role |
|---|---|---|
| Framework & UI | Next.js 16 (App Router), React 19, TypeScript (`strict`) | SSR/RSC, SEO metadata, typed Route Handlers, and components |
| Styling | Tailwind CSS v4 | Native CSS design tokens (`docs/STYLEGUIDE.md`), dark-first Swiss engineering aesthetic |
| Persistence | PostgreSQL 16 + Drizzle ORM (`drizzle-orm`, `pg`, `drizzle-kit`) | End-to-end typed relational schema, decoupled repositories, and idempotent seed |
| Internationalization | Custom strict-typed `src/i18n/` (`pt` / `en`) | Zero-overhead UI dictionaries, server cookie/query locale resolution, and content overlays |
| Validation | Zod v4 | Shared API, form, and JSON/CSV import contracts |
| UI State | Zustand | Persistent Prompt Builder tray and Command Palette state |
| Visualization | `d3-force` + HiDPI HTML5 Canvas 2D | 60 FPS interactive Knowledge Graph engine |
| Icons | `lucide-react` | Consistent minimal technical vector iconography |

### Directory Structure

```text
src/
├── app/          # Next.js App Router pages, SEO (robots, manifest, sitemap, icon), and REST API (/api/*)
├── domain/       # Pure types, enums, Zod schemas, and editorial completeness engine
├── db/           # PostgreSQL pool, Drizzle schema, repositories, and curated seed corpus
├── i18n/         # Locale types, PT/EN UI dictionaries, content overlays, server/client providers
├── services/     # Local semantic problem search, structured Prompt Builder generator, JSON/CSV codec, AI interfaces
├── store/        # Lean global UI state (Zustand)
└── components/   # Reusable UI primitives and feature modules
```

Reference documentation:
- Detailed architecture and relational data model: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- Visual system, WCAG 2.1 AA contrast, and design rules: [`docs/STYLEGUIDE.md`](docs/STYLEGUIDE.md)

---

## Quickstart

### Prerequisites

- **Node.js** 20+ (22 LTS recommended)
- **pnpm** 9+
- **PostgreSQL 16** (via Docker Compose or local installation)

### 1. Install dependencies and configure environment

```bash
git clone https://github.com/Luiginicoletti/fachwortschatz.git
cd Fachwortschatz
pnpm install
cp .env.example .env
```

### 2. Start PostgreSQL

**Option A — Docker Compose (recommended):**

```bash
docker compose up -d
```

Set `DATABASE_URL` in `.env` to match `docker-compose.yml`:

```env
DATABASE_URL="postgresql://fachwortschatz:fachwortschatz_dev@localhost:5432/fachwortschatz"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

**Option B — Local PostgreSQL:**

Create the `fachwortschatz` database locally and configure `DATABASE_URL` in `.env`:

```bash
createdb fachwortschatz
```

```env
DATABASE_URL="postgresql://<user>@localhost:5432/fachwortschatz"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 3. Push schema, seed the initial corpus, and start the dev server

```bash
pnpm db:push
pnpm db:seed
pnpm dev
```

Open `http://localhost:3000`.

> `pnpm db:seed` is idempotent: you can re-run it at any time to sync the base corpus without duplicating categories, concepts, relations, or recipes.

---

## `pnpm` Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Starts the Next.js development server |
| `pnpm build` | Builds the production bundle |
| `pnpm start` | Runs the production server after `pnpm build` |
| `pnpm typecheck` | Runs strict TypeScript type-checking (`tsc --noEmit`) |
| `pnpm lint` | Runs ESLint (`eslint .`) |
| `pnpm db:push` | Synchronizes the Drizzle schema directly with PostgreSQL |
| `pnpm db:generate` | Generates SQL migrations from `src/db/schema.ts` |
| `pnpm db:seed` | Seeds PostgreSQL with the curated, verified technical corpus |

---

## Editorial Quality Standards

Every entry in Fachwortschatz adheres to explicit engineering rigor:

1. **Mandatory verifiability:** no hand-wavy definitions, no invented terminology, and no fictional libraries or URLs. Every published concept includes verifiable primary sources (official docs, seminal papers, specifications, or established repositories).
2. **Explicit editorial lifecycle:** each concept progresses transparently through `rascunho` (Draft) → `em_validacao` (In Review) → `verificado` (Verified) → `publicado` (Published).
3. **Objective completeness scoring:** `src/domain/completeness.ts` evaluates 21 weighted fields across *Identification*, *Technical Knowledge*, *Implementation & Ecosystem*, *AI Instructions*, and *Curation & Graph Links*, surfacing exactly what is documented and what still needs research.
4. **Terminological precision & real trade-offs:** every concept explicitly documents when **not** to use it, performance/memory limitations, and common pitfalls in LLM-generated implementations (`aiCaveats`).

---

## Contributing

Code contributions, technical curation, accuracy reviews, translations, and new interactive demos are very welcome.

- Read the full development and editorial guide in [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Follow our community guidelines in [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).
- To propose a new technical concept, open an issue using the **Propose New Technical Concept** template (`.github/ISSUE_TEMPLATE/new-concept.yml`).
- To report bugs or accessibility/UI issues, use the **Bug Report** template (`.github/ISSUE_TEMPLATE/bug-report.yml`).

---

## License

Distributed under the **MIT** License. See [`LICENSE`](LICENSE) for details.
