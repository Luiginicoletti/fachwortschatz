/**
 * Valida a integridade do corpus (src/content/data + traduções EN).
 * Uso: pnpm corpus:check — roda também no CI de cada pull request.
 */
import { existsSync } from "node:fs";
import { join } from "node:path";
import { isValidDemoKey } from "../src/components/concept/demos/types";
import { buildCorpus } from "../src/content/corpus";
import { SEED_CONCEPTS, SEED_RELATIONS } from "../src/content/data";
import { CONCEPT_IMAGE_ENTRIES } from "../src/content/data/concept-images";
import { CONCEPT_THEMES } from "../src/content/data/themes";
import { CONCEPTS_EN, RELATIONS_EN } from "../src/i18n/content-en";

const { corpus, issues } = buildCorpus();
const problems = issues.map((issue) => issue.message);
const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

for (const concept of SEED_CONCEPTS) {
  if (!SLUG_PATTERN.test(concept.slug)) {
    problems.push(`Slug inválido: "${concept.slug}" (use minúsculas e hífens).`);
  }
  if (concept.visualDemoKey && !isValidDemoKey(concept.visualDemoKey)) {
    problems.push(
      `Conceito "${concept.slug}": demo "${concept.visualDemoKey}" não existe.`,
    );
  }
  if (concept.tags.length === 0) {
    problems.push(`Conceito "${concept.slug}" não tem tags.`);
  }
  for (const reference of concept.references) {
    if (!/^https?:\/\//.test(reference.url)) {
      problems.push(`Conceito "${concept.slug}": URL inválida "${reference.url}".`);
    }
  }
  if (!CONCEPTS_EN[concept.slug]) {
    problems.push(`Conceito "${concept.slug}" não tem tradução em src/i18n/content-en.`);
  }
}

for (const slug of Object.keys(CONCEPTS_EN)) {
  if (!corpus.conceptById.has(slug)) {
    problems.push(`Tradução EN órfã: não existe conceito "${slug}".`);
  }
}

for (const relation of SEED_RELATIONS) {
  const key = `${relation.sourceSlug}::${relation.relationType}::${relation.targetSlug}`;
  if (!RELATIONS_EN[key]) {
    problems.push(`Relação ${key} não tem tradução EN.`);
  }
}

const themeBySlug = new Map<string, string>();
for (const theme of CONCEPT_THEMES) {
  for (const slug of theme.slugs) {
    if (!corpus.conceptById.has(slug)) {
      problems.push(`Tema "${theme.key}" cita conceito inexistente "${slug}".`);
    }
    if (themeBySlug.has(slug)) {
      problems.push(`Conceito "${slug}" está em dois temas da Biblioteca.`);
    }
    themeBySlug.set(slug, theme.key);
  }
}
for (const concept of SEED_CONCEPTS) {
  if (!themeBySlug.has(concept.slug)) {
    problems.push(
      `Conceito "${concept.slug}" não tem tema em src/content/data/themes.ts.`,
    );
  }
}

const IMAGES_DIR = join(import.meta.dirname, "../public/tecnicas");
for (const [slug, file] of CONCEPT_IMAGE_ENTRIES) {
  if (!corpus.conceptById.has(slug)) {
    problems.push(`Imagem "${file}" é de um conceito inexistente.`);
  }
  if (!existsSync(join(IMAGES_DIR, file))) {
    problems.push(`Imagem "${file}" não existe em public/tecnicas.`);
  }
}

if (problems.length > 0) {
  console.error(`Corpus com ${problems.length} problema(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}

console.log(
  `Corpus íntegro: ${corpus.concepts.length} conceitos, ${corpus.relations.length} relações, ` +
    `${corpus.tags.length} tags, ${corpus.categories.length} categorias, ${corpus.recipes.length} receitas.`,
);
