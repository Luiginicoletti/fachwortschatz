import type { MetadataRoute } from "next";
import { CORPUS_REVISION_DATE } from "@/content/corpus";
import { listConceptSlugs } from "@/content/repositories/concepts.repo";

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
      url: `${baseUrl}/painel`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.5,
    },
    {
      url: `${baseUrl}/prompt-builder`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
  ];

  const conceptEntries: MetadataRoute.Sitemap = listConceptSlugs()
    .sort()
    .map((slug) => ({
      url: `${baseUrl}/conceitos/${encodeURIComponent(slug)}`,
      lastModified: CORPUS_REVISION_DATE,
      changeFrequency: "weekly",
      priority: 0.75,
    }));

  return [...staticEntries, ...conceptEntries];
}
