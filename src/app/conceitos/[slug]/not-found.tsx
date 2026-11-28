import Link from "next/link";
import { Compass, FileQuestion, Library, Network } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { getDictionary } from "@/i18n";
import { getServerLocale } from "@/i18n/server";

export default async function ConceptNotFound() {
  const locale = await getServerLocale();
  const t = getDictionary(locale);

  return (
    <div className="flex min-h-[calc(100dvh-160px)] items-center justify-center py-10">
      <Panel
        padding="none"
        surface={1}
        className="w-full max-w-lg overflow-hidden"
      >
        <div className="flex items-center justify-between gap-2 px-5 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
          <span className="micro-label">
            {locale === "en"
              ? "Error 404 · Unknown Concept"
              : "Erro 404 · Conceito inexistente"}
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            /conceitos/[slug]
          </span>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-start gap-3.5">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-default)] text-[var(--text-muted)] shrink-0"
              aria-hidden="true"
            >
              <FileQuestion size={18} strokeWidth={1.5} />
            </div>

            <div className="space-y-1.5 min-w-0">
              <h1 className="text-[18px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                {t.concept.notFoundTitle}
              </h1>
              <p className="text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
                {t.concept.notFoundDesc}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-subtle)]">
            <Link
              href="/biblioteca"
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              <Library size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.dashboard.links.viewLibrary}</span>
            </Link>

            <Link
              href="/explorar"
              className={buttonVariants({ variant: "secondary", size: "md" })}
            >
              <Compass size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.nav.explorar}</span>
            </Link>

            <Link
              href="/grafo"
              className={buttonVariants({ variant: "ghost", size: "md" })}
            >
              <Network size={14} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.dashboard.links.openGraph}</span>
            </Link>
          </div>
        </div>
      </Panel>
    </div>
  );
}
