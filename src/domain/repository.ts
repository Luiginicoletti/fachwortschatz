export const REPOSITORY_URL = "https://github.com/Luiginicoletti/fachwortschatz";
const SITE_URL = "https://fachwortschatz.vercel.app";

/** Formulário do GitHub já preenchido com o conceito que tem o erro. */
export function contentFixUrl(concept: { slug: string; name: string }): string {
  const params = new URLSearchParams({
    template: "content-fix.yml",
    title: `[Correção] ${concept.name}`,
    concept: `${SITE_URL}/conceitos/${concept.slug}`,
  });
  return `${REPOSITORY_URL}/issues/new?${params}`;
}
