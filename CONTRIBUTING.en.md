# Contributing Guide — Fachwortschatz

**Idioma / Language:** [Português](CONTRIBUTING.md) · English

Thank you for your interest in contributing to **Fachwortschatz**. This project combines open-source software engineering with strict editorial curation: code and technical knowledge go through the same standards of precision and verifiability.

By participating in this repository you agree to follow the [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

---

## 1. Running Locally

### Prerequisites

- Node.js 20+
- pnpm 9+

There is no database: content is read straight from the files in the repository.

### Setup

```bash
pnpm install
pnpm dev
```

### Checks before opening a PR

Always run the checks below before sending changes (CI runs the same ones on every pull request):

```bash
pnpm corpus:check
pnpm typecheck
pnpm lint
pnpm build
```

---

## 2. Code and Architecture Standards

Before changing the application, read:
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) — layer separation (`app`, `domain`, `content`, `services`, `store`, `components`). Written in Portuguese.
- [`docs/STYLEGUIDE.md`](docs/STYLEGUIDE.md) — token system, typography, accessibility, and anti-AI-slop rules. Written in Portuguese.

Main guidelines:

- **Strict TypeScript:** avoid `any`, unsafe casts, or suppressions without a technical reason.
- **Layer boundaries:** corpus reads stay in `src/content/repositories/`, domain rules and Zod schemas in `src/domain/`, use cases in `src/services/`, and every Route Handler (`src/app/api/`) validates its input.
- **UI consistent with the Styleguide:**
  - No decorative purple/cyan/indigo gradients, glow orbs, or decorative glassmorphism.
  - No emojis in the interface — use `lucide-react` vector icons.
  - Keep WCAG 2.1 AA contrast, full keyboard navigation, visible focus (`:focus-visible`), and `prefers-reduced-motion` support.
- **Clear commits:** short, descriptive, imperative messages (e.g. `feat(content): add BVH spatial acceleration concept`, `fix(graph): prevent label overlap on high DPI`).

---

## 3. Editorial Guidelines for New Concepts

The credibility of Fachwortschatz depends on technical rigor. Any new concept, whether sent as a pull request to `src/content/data/` or proposed in an issue, must follow the rules below.

### Non-Negotiable Rules

1. **Never invent terms, libraries, or references.** Every concept must correspond to a real, documented algorithm, technique, physical phenomenon, mathematical method, data structure, architectural pattern, or technology.
2. **Verifiable references are mandatory.** Include at least one primary or high-authority source with a real, reachable URL:
   - Official documentation (`docs`) — e.g. MDN, W3C, Khronos, Three.js Docs, WebGPU Spec.
   - Papers and classic books (`paper`) — e.g. ACM SIGGRAPH, IEEE, arXiv, official DOI.
   - Reference technical articles (`article`) or canonical repositories (`repo`).
   - Avoid broken links, generic content aggregators, and shallow blog posts.
3. **No generic or shallow definitions.** Explain the real mental model, invariants, mathematical/physical assumptions, asymptotic complexity (when applicable), concrete limitations, and scenarios where the technique should **not** be used.
4. **Bilingual convention:**
   - `name`: the established technical name in English (e.g. `Signed Distance Field`, `Bounding Volume Hierarchy`).
   - `ptName`: the natural technical equivalent in Brazilian Portuguese (e.g. `Campo de Distância Assinada`, `Hierarquia de Volumes Envolventes`).
   - `slug`: lowercase kebab-case without accents (`/^[a-z0-9]+(?:-[a-z0-9]+)*$/`).
5. **AI instructions that are actually useful:**
   - `aiBasicPrompt` and `aiAdvancedPrompt` must specify inputs, outputs, parameters, and verifiable criteria.
   - `aiCaveats` must point out concrete mistakes AI models tend to introduce (e.g. coordinate-space conventions, buffer leaks, numerical instability in integrators).
6. **Knowledge Graph connections:** whenever possible, connect the concept to prerequisites (`prerequisite`), complementary techniques (`complementary`), usual combinations (`used_with`), or alternatives (`alternative`).

### Official Taxonomy

The enum values below are Portuguese identifiers used in the data files; keep them exactly as written.

- **Types (`conceptType`):** `algoritmo`, `tecnica`, `fenomeno_fisico`, `tecnologia`, `padrao_arquitetural`, `metodo_matematico`, `estrutura_dados`, `ferramenta`.
- **Complexity (`complexity`):** `basico`, `intermediario`, `avancado`.
- **Editorial status (`editorialStatus`):**
  - `rascunho`: incomplete initial structure.
  - `em_validacao`: content filled in, awaiting technical review and link checking.
  - `verificado`: content and references technically validated.
  - `publicado`: complete entry (ideally >= 90% in `src/domain/completeness.ts`), ready for production.
- **Relation types (`relationType`):** `prerequisite`, `used_with`, `complementary`, `alternative`, `related`.
- **Categories (`categorySlug`):**
  `geometria-matematica-3d`, `geracao-procedural`, `shaders-materiais`, `iluminacao-renderizacao`, `fisica-simulacoes`, `particulas-fluidos`, `animacao-comportamento`, `performance-gpu`, `ia-agentes`, `materiais-assets-pbr`, `audio-espacial`, `arquitetura-software`, `threejs-web-3d`, `matematica-transversal`.

---

## 4. How to Add or Fix a Concept

All content is versioned in Git. There is no editing panel and no import: a contribution is a pull request that changes the files below, and the maintainer reviews and publishes it.

| What | Where |
|---|---|
| Concept (PT-BR) | `src/content/data/concepts-part*.ts`: append a `SeedConcept` object to the last file (or create `concepts-partN.ts` and register it in `src/content/data/index.ts`) |
| Concept translation (EN) | `src/i18n/content-en/concepts-en-part*.ts`, under the same `slug` key |
| Library theme | `src/content/data/themes.ts`: add the slug to the theme where people would look for the concept (required) |
| Image (optional) | `public/tecnicas/<slug>.webp` or `.svg`, 600×240, registered in `src/content/data/concept-images.ts` |
| Graph relations | `src/content/data/relations*.ts` (`sourceSlug`, `targetSlug`, `relationType`, `description`) |
| Relation translations (EN) | `src/i18n/content-en/relations-en*.ts`, key `source::relationType::target` |
| Categories | `src/content/data/categories.ts` (the taxonomy is closed; propose changes in an issue first) |

Practical rules:

- The exact shape of each field is in `src/content/data/types.ts` (`SeedConcept`, `SeedRelation`). Use an existing concept as a model.
- The primary text is Brazilian Portuguese and the English text is an overlay applied on top of it; both are required.
- `slug` is lowercase with hyphens and unique in the corpus. Tags are free text in PT-BR; reuse existing ones whenever it makes sense.
- In `prerequisite`, `sourceSlug` is prior knowledge for `targetSlug`.
- Do not fill in `masteryStatus` or `isFavorite`: learning state is personal to each visitor and lives in the browser.
- `pnpm corpus:check` reports duplicate slugs, unknown categories, relations pointing to concepts that do not exist, missing EN translations, concepts without a theme, and registered images that do not exist.

---

## 5. Pull Request Rules

Every change, content or code, comes in through a pull request. The maintainer reviews and merges; nobody pushes directly to `main`.

### Flow

1. Fork the repository and create a branch from `main` with a descriptive name: `content/<concept-slug>`, `fix/<topic>`, or `feat/<topic>`.
2. Make the change and run the local checks (section 1).
3. Open the pull request against `main` and fill in the template shown in the description.
4. Wait for CI and review. Requested changes are answered with new commits on the same branch.

### What a PR must have

- **One topic per PR.** A new concept (with its relations and translations) is one PR. A code fix is another. PRs that mix topics are sent back to be split.
- **Content always in both languages.** Every new concept or relation needs the PT-BR text and the English translation in the same PR. `pnpm corpus:check` fails otherwise.
- **Real references.** At least one primary source per concept, with a URL that opens. Mark `verified: true` only for what you checked yourself.
- **Code examples that were run.** If the concept has a `codeExample`, run it before sending and say in the description how you ran it.
- **Green CI.** The workflow runs `corpus:check`, `typecheck`, `lint`, and `build`. A PR with red CI is not reviewed.
- **A description that explains why.** What changes, why, how to test, and the related issue when there is one. For visual changes, attach screenshots (desktop and mobile).
- **Title in commit style:** `type(scope): description` in the imperative, in English or Portuguese. Types in use: `content`, `feat`, `fix`, `refactor`, `docs`, `chore`. Example: `content(shaders): add subsurface scattering concept`.

### What is not accepted

- AI-generated content without human review, invented terms or libraries, and references that do not exist.
- Text copied from sources whose license is incompatible with MIT. Explain it in your own words and cite the source.
- New dependencies without a justification in the PR description.
- Taxonomy changes (categories, types, statuses) without a previously approved issue.
- Personal data: `masteryStatus` and `isFavorite` must not be filled in the data files.
- Mass reformatting or file renames bundled with another change.

### Review and merge

- The maintainer checks technical accuracy, references, translation, and adherence to `docs/STYLEGUIDE.md`.
- Merges are squashed, so your branch history does not need to be clean.
- By contributing, you agree that your content and code are published under the project's [MIT](LICENSE) license.

### Checklist

- [ ] `pnpm corpus:check`, `pnpm typecheck`, `pnpm lint`, and `pnpm build` pass without errors.
- [ ] The PR covers a single topic and the title follows `type(scope): description`.
- [ ] New concepts have a unique `slug`, a valid category, an EN translation, and at least one real, verified reference.
- [ ] New relations have a PT-BR description and an EN translation.
- [ ] Code examples were run and reviewed for technical coherence.
- [ ] UI changes respect `docs/STYLEGUIDE.md` (no emojis, no generic gradients, adequate contrast, keyboard navigation) and include screenshots.
- [ ] The description explains **why** the change is made, how to test it, and references related issues (when they exist).
