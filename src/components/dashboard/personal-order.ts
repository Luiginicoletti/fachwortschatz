import type { ConceptListItem } from "@/domain/types";
import type { Locale } from "@/i18n";

function viewedAt(concept: ConceptListItem): number {
  if (!concept.lastViewedAt) return 0;
  const time = new Date(concept.lastViewedAt).getTime();
  return Number.isNaN(time) ? 0 : time;
}

/** Mais recentemente visitado primeiro; empate resolvido pelo nome. */
export function byRecentView(locale: Locale) {
  const sortLocale = locale === "en" ? "en" : "pt-BR";
  return (a: ConceptListItem, b: ConceptListItem): number => {
    const diff = viewedAt(b) - viewedAt(a);
    if (diff !== 0) return diff;
    return a.name.localeCompare(b.name, sortLocale);
  };
}
