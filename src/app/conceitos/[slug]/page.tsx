import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ConceptDetailView } from "@/components/concept/concept-detail-view";
import { getConceptBySlug } from "@/db/repositories/concepts.repo";
import { getGraphData } from "@/db/repositories/relations.repo";
import { CONCEPT_TYPE_META } from "@/domain/enums";

export const dynamic = "force-dynamic";

interface ConceptPageProps {
  params: Promise<{ slug: string }>;
}

function resolveBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

function formatConceptTitle(name: string, ptName: string): string {
  const trimmedPt = ptName.trim();
  if (trimmedPt && trimmedPt.toLowerCase() !== name.trim().toLowerCase()) {
    return `${name} (${trimmedPt})`;
  }
  return name;
}

export async function generateMetadata({
  params,
}: ConceptPageProps): Promise<Metadata> {
  const { slug } = await params;
  const concept = await getConceptBySlug(slug);

  if (!concept) {
    return {
      title: "Conceito não encontrado",
      description:
        "O conceito técnico solicitado não foi encontrado na base Fachwortschatz.",
      robots: { index: false, follow: false },
    };
  }

  const baseUrl = resolveBaseUrl();
  const canonicalUrl = `${baseUrl}/conceitos/${encodeURIComponent(concept.slug)}`;
  const formattedTitle = formatConceptTitle(concept.name, concept.ptName);
  const fullTitle = `${formattedTitle} — Fachwortschatz`;
  const description =
    concept.summary.trim() ||
    `${concept.name} (${concept.category.name}) — documentação técnica estruturada em 3 níveis na base Fachwortschatz.`;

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
      ...concept.tags.map((t) => t.name),
    ],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "article",
      locale: "pt_BR",
      siteName: "Fachwortschatz",
      url: canonicalUrl,
      title: fullTitle,
      description,
      section: concept.category.name,
      tags: concept.tags.map((t) => t.name),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
    },
  };
}

export default async function ConceptDetailPage({ params }: ConceptPageProps) {
  const { slug } = await params;
  const concept = await getConceptBySlug(slug);

  if (!concept) {
    notFound();
  }

  const localGraphData = await getGraphData({
    focusSlug: concept.slug,
    depth: 2,
  });

  const baseUrl = resolveBaseUrl();
  const conceptUrl = `${baseUrl}/conceitos/${encodeURIComponent(concept.slug)}`;
  const formattedTitle = formatConceptTitle(concept.name, concept.ptName);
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
        inLanguage: "pt-BR",
        url: conceptUrl,
        datePublished,
        dateModified,
        proficiencyLevel: concept.complexity,
        articleSection: concept.category.name,
        about: {
          "@id": `${conceptUrl}#term`,
        },
        keywords: [
          CONCEPT_TYPE_META[concept.conceptType].label,
          concept.category.name,
          ...concept.technologies,
          ...concept.tags.map((t) => t.name),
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
