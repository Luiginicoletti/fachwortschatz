import { asc, count, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { conceptTags, tags, type TagRow } from "@/db/schema";
import type { CreateTagInput, UpdateTagInput } from "@/domain/schemas";
import type { Tag } from "@/domain/types";

const TAG_COLOR_PALETTE = [
  "#6BA4FF",
  "#38B97E",
  "#C084FC",
  "#E2A83B",
  "#F07178",
  "#38BDF8",
  "#FB923C",
  "#2DD4BF",
  "#94A3B8",
  "#818CF8",
] as const;

export function slugifyTagName(raw: string): string {
  return raw
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function pickTagColor(slug: string): string {
  let hash = 0;
  for (let i = 0; i < slug.length; i += 1) {
    hash = (hash * 31 + slug.charCodeAt(i)) >>> 0;
  }
  return TAG_COLOR_PALETTE[hash % TAG_COLOR_PALETTE.length];
}

function mapTag(row: TagRow, conceptCount = 0): Tag {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    color: row.color,
    conceptCount,
  };
}

export async function listTags(): Promise<Tag[]> {
  const rows = await db
    .select({
      tag: tags,
      conceptCount: count(conceptTags.conceptId),
    })
    .from(tags)
    .leftJoin(conceptTags, eq(conceptTags.tagId, tags.id))
    .groupBy(tags.id)
    .orderBy(asc(tags.name));

  return rows.map((row) => mapTag(row.tag, Number(row.conceptCount)));
}

export async function getTagById(id: string): Promise<Tag | null> {
  const [row] = await db
    .select({
      tag: tags,
      conceptCount: count(conceptTags.conceptId),
    })
    .from(tags)
    .leftJoin(conceptTags, eq(conceptTags.tagId, tags.id))
    .where(eq(tags.id, id))
    .groupBy(tags.id)
    .limit(1);

  if (!row) return null;
  return mapTag(row.tag, Number(row.conceptCount));
}

export async function getTagBySlug(slug: string): Promise<Tag | null> {
  const [row] = await db
    .select({
      tag: tags,
      conceptCount: count(conceptTags.conceptId),
    })
    .from(tags)
    .leftJoin(conceptTags, eq(conceptTags.tagId, tags.id))
    .where(eq(tags.slug, slug))
    .groupBy(tags.id)
    .limit(1);

  if (!row) return null;
  return mapTag(row.tag, Number(row.conceptCount));
}

export async function createTag(input: CreateTagInput): Promise<Tag> {
  const [inserted] = await db
    .insert(tags)
    .values({
      slug: input.slug,
      name: input.name,
      color: input.color ?? pickTagColor(input.slug),
    })
    .returning();

  return mapTag(inserted, 0);
}

export async function updateTag(
  id: string,
  input: UpdateTagInput,
): Promise<Tag | null> {
  const updatePayload: Partial<typeof tags.$inferInsert> = {};
  if (input.slug !== undefined) updatePayload.slug = input.slug;
  if (input.name !== undefined) updatePayload.name = input.name;
  if (input.color !== undefined) updatePayload.color = input.color;

  if (Object.keys(updatePayload).length === 0) {
    return getTagById(id);
  }

  const [updated] = await db
    .update(tags)
    .set(updatePayload)
    .where(eq(tags.id, id))
    .returning();

  if (!updated) return null;
  return getTagById(updated.id);
}

export async function deleteTag(id: string): Promise<boolean> {
  const [deleted] = await db
    .delete(tags)
    .where(eq(tags.id, id))
    .returning({ id: tags.id });

  return Boolean(deleted);
}

export async function ensureTagsBySlugsOrNames(
  rawTags: string[],
): Promise<TagRow[]> {
  const normalized = new Map<string, string>();
  for (const raw of rawTags) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const slug = slugifyTagName(trimmed);
    if (slug && !normalized.has(slug)) {
      normalized.set(slug, trimmed);
    }
  }

  if (normalized.size === 0) return [];

  const slugs = Array.from(normalized.keys());
  const existing = await db
    .select()
    .from(tags)
    .where(inArray(tags.slug, slugs));

  const existingBySlug = new Map(existing.map((row) => [row.slug, row]));
  const missing = slugs.filter((slug) => !existingBySlug.has(slug));

  if (missing.length > 0) {
    const inserted = await db
      .insert(tags)
      .values(
        missing.map((slug) => ({
          slug,
          name: normalized.get(slug) ?? slug,
          color: pickTagColor(slug),
        })),
      )
      .onConflictDoNothing()
      .returning();

    for (const row of inserted) {
      existingBySlug.set(row.slug, row);
    }

    // Re-fetch any that raced on conflict
    if (existingBySlug.size < slugs.length) {
      const refetched = await db
        .select()
        .from(tags)
        .where(inArray(tags.slug, slugs));
      for (const row of refetched) {
        existingBySlug.set(row.slug, row);
      }
    }
  }

  return slugs
    .map((slug) => existingBySlug.get(slug))
    .filter((row): row is TagRow => row !== undefined);
}
