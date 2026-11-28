import Link from "next/link";
import {
  ElementGrid,
  type ElementCardData,
} from "@/components/home/element-grid";
import { HOME_ELEMENTS } from "@/components/home/elements";
import { HomeSearch } from "@/components/home/home-search";
import { listTags } from "@/content/repositories/tags.repo";
import { getDictionary } from "@/i18n";
import { getServerLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";

function resolveBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

export default async function HomePage() {
  const [locale, tags] = await Promise.all([getServerLocale(), listTags()]);
  const t = getDictionary(locale);
  const baseUrl = resolveBaseUrl();

  const countBySlug = new Map(tags.map((tag) => [tag.slug, tag.conceptCount]));
  const elements: ElementCardData[] = HOME_ELEMENTS.map((element) => ({
    key: element.key,
    tagSlug: element.tagSlug,
    conceptCount: countBySlug.get(element.tagSlug) ?? 0,
  }));

  const websiteJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Fachwortschatz",
    url: baseUrl,
    description: `${t.common.appTagline}: ${t.explorer.pipelineSteps.join(" → ")}.`,
    inLanguage: locale === "en" ? "en" : "pt-BR",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${baseUrl}/explorar?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };

  const footerLinks = [
    { href: "/biblioteca", label: t.home.browseAll },
    { href: "/grafo", label: t.home.openGraph },
    { href: "/painel", label: t.home.openDashboard },
  ];

  return (
    <div className="space-y-7">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
      />

      <header className="space-y-4">
        <div>
          <h1 className="text-[26px] sm:text-[28px] font-semibold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
            {t.home.title}
          </h1>
          <p className="mt-1.5 text-[14px] leading-[1.55] text-[var(--text-secondary)] max-w-[60ch]">
            {t.home.subtitle}
          </p>
        </div>
        <HomeSearch />
      </header>

      <section aria-label={t.home.elementsLabel}>
        <ElementGrid elements={elements} />
      </section>

      <div
        className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-[var(--border-subtle)] pt-4"
      >
        {footerLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="text-[13px] text-[var(--text-secondary)] underline decoration-[var(--border-strong)] underline-offset-4 transition-colors duration-150 hover:text-[var(--text-primary)]"
          >
            {link.label}
          </Link>
        ))}
      </div>
    </div>
  );
}
