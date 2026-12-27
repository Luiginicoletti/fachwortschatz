import type { ElementCardData } from "@/components/home/element-grid";
import { HOME_ELEMENTS } from "@/components/home/elements";
import { HomeLibrary } from "@/components/home/home-library";
import { HomeSearch } from "@/components/home/home-search";
import {
  loadLibrary,
  type LibrarySearchParams,
} from "@/components/library/load-library";
import { getDictionary } from "@/i18n";
import { getServerLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";

function resolveBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000";
  return raw.replace(/\/+$/, "");
}

interface HomePageProps {
  searchParams: Promise<LibrarySearchParams>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const [params, locale] = await Promise.all([searchParams, getServerLocale()]);
  const t = getDictionary(locale);
  const { navigationKey, ...library } = await loadLibrary(params, locale, {
    firstThemeOnly: true,
  });
  const baseUrl = resolveBaseUrl();

  const countBySlug = new Map(
    library.tags.map((tag) => [tag.slug, tag.conceptCount]),
  );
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

      <HomeLibrary
        elements={elements}
        library={library}
        navigationKey={navigationKey}
      />
    </div>
  );
}
