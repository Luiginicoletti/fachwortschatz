import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConceptDetailView } from "@/components/concept/concept-detail-view";
import { getConceptBySlug } from "@/content/repositories/concepts.repo";
import { getGraphData } from "@/content/repositories/relations.repo";
import { getDictionary, getEnumLabels, type Locale } from "@/i18n";
import { getServerLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";

interface ConceptPageProps {
  params: Promise<{ slug: string }>;
}

function resolveBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

function formatConceptTitle(
  name: string,
  ptName: string,
  locale: Locale,
): string {
  if (locale === "en") {
    return name;
  }
  const trimmedPt = ptName.trim();
  if (trimmedPt && trimmedPt.toLowerCase() !== name.trim().toLowerCase()) {
    return `${name} (${trimmedPt})`;
  }
  return name;
}

export async function generateMetadata({
  params,
}: ConceptPageProps): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([params, getServerLocale()]);
  const t = getDictionary(locale);
  const concept = await getConceptBySlug(slug, locale);

  if (!concept) {
    return {
      title: t.concept.notFoundTitle,
      description: t.concept.notFoundDesc,
      robots: { index: false, follow: false },
    };
  }

  const baseUrl = resolveBaseUrl();
  const canonicalUrl = `${baseUrl}/conceitos/${encodeURIComponent(concept.slug)}`;
  const formattedTitle = formatConceptTitle(
    concept.name,
    concept.ptName,
    locale,
  );
  const fullTitle = `${formattedTitle} — Fachwortschatz`;
  const description =
    concept.summary.trim() ||
    (locale === "en"
      ? `${concept.name} (${concept.category.name}) — structured 3-level technical documentation in Fachwortschatz.`
      : `${concept.name} (${concept.category.name}) — documentação técnica estruturada em 3 níveis na base Fachwortschatz.`);

  return {
    title: formattedTitle,
    description,
    keywords: [
      concept.name,
      ...(concept.ptName ? [concept.ptName] : []),
      ...(concept.acronym ? [concept.acronym] : []),
      concept.category.name,
      ...concept.technologies,
      ...concept.aiKeywords,
      ...concept.tags.map((tag) => tag.name),
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      locale: locale === "en" ? "en_US" : "pt_BR",
      siteName: "Fachwortschatz",
      url: canonicalUrl,
      title: fullTitle,
      description,
      section: concept.category.name,
      tags: concept.tags.map((tag) => tag.name),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}

export default async function ConceptDetailPage({ params }: ConceptPageProps) {
  const [{ slug }, locale] = await Promise.all([params, getServerLocale()]);
  const enums = getEnumLabels(locale);
  const concept = await getConceptBySlug(slug, locale);

  if (!concept) {
    notFound();
  }

  const localGraphData = await getGraphData(
    {
      focusSlug: concept.slug,
      depth: 2,
    },
    locale,
  );

  const baseUrl = resolveBaseUrl();
  const conceptUrl = `${baseUrl}/conceitos/${encodeURIComponent(concept.slug)}`;
  const formattedTitle = formatConceptTitle(
    concept.name,
    concept.ptName,
    locale,
  );
  const dateModified =
    concept.updatedAt instanceof Date
      ? concept.updatedAt.toISOString()
      : String(concept.updatedAt);
  const datePublished =
    concept.createdAt instanceof Date
      ? concept.createdAt.toISOString()
      : String(concept.createdAt);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "DefinedTerm",
        "@id": `${conceptUrl}#term`,
        name: concept.name,
        alternateName: [concept.ptName, concept.acronym].filter(Boolean),
        termCode: concept.slug,
        description: concept.summary,
        url: conceptUrl,
        inDefinedTermSet: {
          "@type": "DefinedTermSet",
          name: "Fachwortschatz",
          url: baseUrl,
        },
      },
      {
        "@type": "TechArticle",
        "@id": `${conceptUrl}#article`,
        headline: `${formattedTitle} — Fachwortschatz`,
        name: concept.name,
        description: concept.summary,
        inLanguage: locale === "en" ? "en" : "pt-BR",
        url: conceptUrl,
        datePublished,
        dateModified,
        proficiencyLevel: concept.complexity,
        articleSection: concept.category.name,
        about: {
          "@id": `${conceptUrl}#term`,
        },
        keywords: [
          enums.conceptType[concept.conceptType].label,
          concept.category.name,
          ...concept.technologies,
          ...concept.tags.map((tag) => tag.name),
        ].join(", "),
        citation: concept.references.map((ref) => ({
          "@type": "CreativeWork",
          name: ref.title,
          url: ref.url,
        })),
      },
    ],
  };

  const safeJsonLd = JSON.stringify(jsonLd).replace(/</g, "\\u003c");

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd }}
      />
      <ConceptDetailView
        key={concept.slug}
        concept={concept}
        localGraphData={localGraphData}
      />
    </>
  );
}
