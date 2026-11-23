import type { MetadataRoute } from "next";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { concepts } from "@/db/schema";

export const dynamic = "force-dynamic";

function resolveBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = resolveBaseUrl();
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: `${baseUrl}/explorar`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/biblioteca`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/grafo`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/prompt-builder`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/gerenciar`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.4,
    },
  ];

  try {
    const conceptRows = await db
      .select({
        slug: concepts.slug,
        updatedAt: concepts.updatedAt,
      })
      .from(concepts)
      .orderBy(asc(concepts.slug));

    const conceptEntries: MetadataRoute.Sitemap = conceptRows.map((row) => ({
      url: `${baseUrl}/conceitos/${encodeURIComponent(row.slug)}`,
      lastModified: row.updatedAt ?? now,
      changeFrequency: "weekly",
      priority: 0.75,
    }));

    return [...staticEntries, ...conceptEntries];
  } catch (error) {
    console.warn(
      "[sitemap] Database unavailable; falling back to static routes.",
      error instanceof Error ? error.message : error,
    );
    return staticEntries;
  }
}
