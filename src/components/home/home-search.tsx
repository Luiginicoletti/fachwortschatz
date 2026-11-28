"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { useI18n } from "@/i18n/provider";

export function HomeSearch() {
  const router = useRouter();
  const { t } = useI18n();
  const [query, setQuery] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/explorar?q=${encodeURIComponent(trimmed)}` : "/explorar",
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="flex items-center gap-2 max-w-[640px]"
    >
      <div className="relative flex-1 flex items-center">
        <Search
          size={15}
          strokeWidth={1.5}
          aria-hidden="true"
          className="pointer-events-none absolute left-3 text-[var(--text-muted)]"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          aria-label={t.home.searchLabel}
          placeholder={t.home.searchPlaceholder}
          className={cn(
            "w-full h-10 pl-9 pr-3 rounded-md",
            "bg-[var(--bg-surface-1)] text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]",
            "border border-[var(--border-default)]",
            "transition-[border-color,background-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
            "hover:border-[var(--border-strong)] focus:outline-none focus:border-[var(--border-focus)]",
          )}
        />
      </div>
      <Button type="submit" variant="primary" className="h-10 px-4 shrink-0">
        {t.home.searchCta}
      </Button>
    </form>
  );
}
