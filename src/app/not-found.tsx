import Link from "next/link";
import { BookOpen, Compass, LayoutDashboard } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { getServerLocale } from "@/i18n/server";

export default async function NotFound() {
  const locale = await getServerLocale();
  const t = getDictionary(locale);
  const isEn = locale === "en";

  return (
    <section
      aria-labelledby="not-found-title"
      className="mx-auto my-8 sm:my-16 max-w-[560px]"
    >
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-1)] overflow-hidden">
        {/* Top hairline header */}
        <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-[var(--border-subtle)]">
          <span className="inline-flex items-center gap-2 micro-label">
            <span
              className="h-1.5 w-1.5 rounded-full bg-[#E2A83B]"
              aria-hidden="true"
            />
            <span>HTTP / NOT FOUND</span>
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            ERR_404
          </span>
        </div>

        {/* Body */}
        <div className="px-5 py-7 sm:px-6 sm:py-8">
          <p className="font-mono text-[44px] sm:text-[52px] font-semibold tracking-[-0.04em] leading-none tabular-nums text-[var(--text-primary)]">
            {t.errors.notFoundCode}
          </p>

          <h1
            id="not-found-title"
            className="mt-4 text-[18px] font-medium tracking-[-0.015em] leading-[1.35] text-[var(--text-primary)]"
          >
            {t.errors.notFoundTitle}
          </h1>

          <p className="mt-2 text-[14px] leading-[1.6] text-[var(--text-secondary)] max-w-[46ch]">
            {t.errors.notFoundDesc}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Link
              href="/"
              className={buttonVariants({ variant: "primary", size: "md" })}
            >
              <LayoutDashboard size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.nav.visaoGeral}</span>
            </Link>

            <Link
              href="/biblioteca"
              className={buttonVariants({ variant: "secondary", size: "md" })}
            >
              <BookOpen size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.nav.biblioteca}</span>
            </Link>

            <Link
              href="/explorar"
              className={buttonVariants({ variant: "secondary", size: "md" })}
            >
              <Compass size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.explorer.title}</span>
            </Link>
          </div>
        </div>

        {/* Bottom hairline tip */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11.5px] font-mono text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span>{isEn ? "Quick search:" : "Busca rápida:"}</span>
            <kbd className="kbd">⌘K</kbd>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span>{t.nav.shortcutsHint}:</span>
            <kbd className="kbd">?</kbd>
          </span>
        </div>
      </div>
    </section>
  );
}
