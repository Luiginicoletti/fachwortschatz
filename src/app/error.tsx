"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, BookOpen, RotateCcw } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { useI18n } from "@/i18n/provider";

export interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AppError({ error, reset }: ErrorBoundaryProps) {
  const { locale, t } = useI18n();
  const isEn = locale === "en";

  useEffect(() => {
    console.error("[Fachwortschatz ErrorBoundary]", error);
  }, [error]);

  const diagnosticMessage =
    error.message?.trim() ||
    (isEn
      ? "Unexpected failure while processing data for this route."
      : "Falha inesperada ao processar os dados desta rota.");

  return (
    <section
      role="alert"
      aria-labelledby="app-error-title"
      className="mx-auto my-8 sm:my-16 max-w-[580px]"
    >
      <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-1)] overflow-hidden">
        {/* Header strip */}
        <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-[var(--border-subtle)]">
          <span className="inline-flex items-center gap-2 micro-label text-[#F29BA2]">
            <AlertTriangle
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-[var(--danger)]"
            />
            <span>RUNTIME / ERROR BOUNDARY</span>
          </span>
          {error.digest ? (
            <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
              digest: {error.digest}
            </span>
          ) : null}
        </div>

        {/* Body */}
        <div className="px-5 py-6 sm:px-6 sm:py-7">
          <h1
            id="app-error-title"
            className="text-[18px] font-medium tracking-[-0.015em] leading-[1.35] text-[var(--text-primary)]"
          >
            {t.errors.errorTitle}
          </h1>

          <p className="mt-2 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
            {t.errors.errorDesc}
          </p>

          <div className="mt-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] px-3.5 py-3">
            <p className="micro-label mb-1">
              {isEn ? "Diagnostics" : "Diagnóstico"}
            </p>
            <p className="font-mono text-[12px] leading-[1.55] text-[var(--text-secondary)] break-words">
              {diagnosticMessage}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <Button variant="primary" size="md" onClick={reset}>
              <RotateCcw size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.errors.retryBtn}</span>
            </Button>

            <Link
              href="/"
              className={buttonVariants({ variant: "secondary", size: "md" })}
            >
              <ArrowLeft size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.errors.backHome}</span>
            </Link>

            <Link
              href="/biblioteca"
              className={buttonVariants({ variant: "ghost", size: "md" })}
            >
              <BookOpen size={15} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.nav.biblioteca}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
