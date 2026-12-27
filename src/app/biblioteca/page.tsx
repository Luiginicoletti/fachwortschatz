import type { Metadata } from "next";
import Link from "next/link";
import { Compass, Network } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { LibraryWorkbench } from "@/components/library/library-workbench";
import {
  loadLibrary,
  type LibrarySearchParams,
} from "@/components/library/load-library";
import { getDictionary } from "@/i18n";
import { getServerLocale } from "@/i18n/server";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const t = getDictionary(locale);

  return {
    title: t.library.title,
    description: t.library.subtitle,
  };
}

interface BibliotecaPageProps {
  searchParams: Promise<LibrarySearchParams>;
}

export default async function BibliotecaPage({
  searchParams,
}: BibliotecaPageProps) {
  const [params, locale] = await Promise.all([searchParams, getServerLocale()]);
  const t = getDictionary(locale);
  const { navigationKey, ...library } = await loadLibrary(params, locale);

  return (
    <div className="space-y-5">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="micro-label mb-1">{t.library.eyebrow}</p>
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
            {t.library.title}
          </h1>
          <p className="mt-1 text-[13.5px] leading-[1.55] text-[var(--text-secondary)] max-w-[68ch]">
            {t.library.subtitle}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/explorar"
            className={buttonVariants({ variant: "secondary", size: "sm" })}
          >
            <Compass size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{t.nav.explorar}</span>
          </Link>
          <Link
            href="/grafo"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            <Network size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{t.dashboard.links.openGraph}</span>
          </Link>
        </div>
      </header>

      <LibraryWorkbench
        key={navigationKey}
        basePath="/biblioteca"
        {...library}
      />
    </div>
  );
}
