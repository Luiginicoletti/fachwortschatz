"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { useI18n } from "@/i18n/provider";

export function QuickProblemBar() {
  const router = useRouter();
  const { locale, t } = useI18n();
  const isEn = locale === "en";
  const [query, setQuery] = useState("");

  const navigateToExplorer = (rawQuery: string) => {
    const trimmed = rawQuery.trim();
    if (!trimmed) {
      router.push("/explorar");
      return;
    }
    router.push(`/explorar?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    navigateToExplorer(query);
  };

  return (
    <section
      aria-label={
        isEn ? "Quick problem-driven discovery" : "Descoberta rápida por problema"
      }
      className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-1)] p-4"
    >
      <div className="flex items-center justify-between gap-3 mb-2.5">
        <label
          htmlFor="dashboard-problem-input"
          className="text-[13px] font-medium text-[var(--text-primary)] tracking-[-0.01em]"
        >
          {t.dashboard.quickSearchLabel}
        </label>
        <span className="font-mono text-[11px] text-[var(--text-muted)] hidden sm:inline">
          {t.dashboard.quickSearchHint}
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
      >
        <div className="relative flex-1 flex items-center">
          <Compass
            size={15}
            strokeWidth={1.5}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 text-[var(--text-muted)]"
          />
          <input
            id="dashboard-problem-input"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.dashboard.quickSearchPlaceholder}
            className={cn(
              "w-full h-9 pl-9 pr-3 rounded-md",
              "bg-[var(--bg-surface-2)] text-[13px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]",
              "border border-[var(--border-default)]",
              "transition-[border-color,background-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
              "hover:border-[var(--border-strong)] focus:outline-none focus:border-[var(--border-focus)]",
            )}
          />
        </div>
        <Button type="submit" variant="primary" className="h-9 px-3.5 shrink-0">
          <span>{t.dashboard.quickSearchCta}</span>
          <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
        </Button>
      </form>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[11px] text-[var(--text-muted)] mr-1">
          {isEn ? "examples:" : "exemplos:"}
        </span>
        {t.dashboard.quickExamples.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => navigateToExplorer(example)}
            className={cn(
              "inline-flex items-center h-6 px-2 rounded",
              "bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]",
              "text-[12px] text-[var(--text-secondary)]",
              "hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface-3)]",
              "transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer",
            )}
          >
            {example}
          </button>
        ))}
      </div>
    </section>
  );
}
