import { getCorpus, type TagRow } from "@/content/corpus";
import type { Tag } from "@/domain/types";

export { pickTagColor, slugifyTagName } from "@/content/corpus";

function mapTag(row: TagRow): Tag {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    color: row.color,
    conceptCount: getCorpus().conceptIdsByTag.get(row.slug)?.length ?? 0,
  };
}

/** Todas as tags do corpus, em ordem alfabética, com contagem de conceitos. */
export async function listTags(): Promise<Tag[]> {
  return getCorpus().tags.map(mapTag);
}

export async function getTagBySlug(slug: string): Promise<Tag | null> {
  const row = getCorpus().tagById.get(slug);
  return row ? mapTag(row) : null;
}
