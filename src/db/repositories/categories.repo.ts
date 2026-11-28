import { asc, count, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, concepts, type CategoryRow } from "@/db/schema";
import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/domain/schemas";
import type { Category } from "@/domain/types";
import {
  DEFAULT_LOCALE,
  localizeCategory,
  type Locale,
} from "@/i18n";

function mapCategory(
  row: CategoryRow,
  conceptCount = 0,
  locale: Locale = DEFAULT_LOCALE,
): Category {
  return localizeCategory(
    {
      id: row.id,
      slug: row.slug,
      name: row.name,
      englishName: row.englishName,
      description: row.description,
      accentColor: row.accentColor,
      icon: row.icon,
      sortOrder: row.sortOrder,
      createdAt: row.createdAt,
      updatedAt: row.updatedAt,
      conceptCount,
    },
    locale,
  );
}

export async function listCategories(
  locale: Locale = DEFAULT_LOCALE,
): Promise<Category[]> {
  const rows = await db
    .select({
      category: categories,
      conceptCount: count(concepts.id),
    })
    .from(categories)
    .leftJoin(concepts, eq(concepts.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.sortOrder), asc(categories.name));

  return rows.map((row) =>
    mapCategory(row.category, Number(row.conceptCount), locale),
  );
}

export async function getCategoryBySlug(
  slug: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<Category | null> {
  const [row] = await db
    .select({
      category: categories,
      conceptCount: count(concepts.id),
    })
    .from(categories)
    .leftJoin(concepts, eq(concepts.categoryId, categories.id))
    .where(eq(categories.slug, slug))
    .groupBy(categories.id)
    .limit(1);

  if (!row) return null;
  return mapCategory(row.category, Number(row.conceptCount), locale);
}

export async function getCategoryById(
  id: string,
  locale: Locale = DEFAULT_LOCALE,
): Promise<Category | null> {
  const [row] = await db
    .select({
      category: categories,
      conceptCount: count(concepts.id),
    })
    .from(categories)
    .leftJoin(concepts, eq(concepts.categoryId, categories.id))
    .where(eq(categories.id, id))
    .groupBy(categories.id)
    .limit(1);

  if (!row) return null;
  return mapCategory(row.category, Number(row.conceptCount), locale);
}

export async function createCategory(
  input: CreateCategoryInput,
): Promise<Category> {
  const [inserted] = await db
    .insert(categories)
    .values({
      slug: input.slug,
      name: input.name,
      englishName: input.englishName,
      description: input.description ?? "",
      accentColor: input.accentColor ?? "#6BA4FF",
      icon: input.icon ?? "layers",
      sortOrder: input.sortOrder ?? 0,
    })
    .returning();

  return mapCategory(inserted, 0);
}

export async function updateCategory(
  id: string,
  input: UpdateCategoryInput,
): Promise<Category | null> {
  const updatePayload: Partial<typeof categories.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (input.slug !== undefined) updatePayload.slug = input.slug;
  if (input.name !== undefined) updatePayload.name = input.name;
  if (input.englishName !== undefined) updatePayload.englishName = input.englishName;
  if (input.description !== undefined) updatePayload.description = input.description;
  if (input.accentColor !== undefined) updatePayload.accentColor = input.accentColor;
  if (input.icon !== undefined) updatePayload.icon = input.icon;
  if (input.sortOrder !== undefined) updatePayload.sortOrder = input.sortOrder;

  const [updated] = await db
    .update(categories)
    .set(updatePayload)
    .where(eq(categories.id, id))
    .returning();

  if (!updated) return null;
  return getCategoryById(updated.id);
}

export async function deleteCategory(id: string): Promise<boolean> {
  const [deleted] = await db
    .delete(categories)
    .where(eq(categories.id, id))
    .returning({ id: categories.id });

  return Boolean(deleted);
}
