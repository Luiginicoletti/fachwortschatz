"use client";

import { useSyncExternalStore } from "react";
import { Check, Plus } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useI18n } from "@/i18n/provider";
import { useWorkspaceStore } from "@/store/workspace.store";

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

export interface PromptTrayActionProps {
  slug: string;
  name: string;
  categoryName?: string;
  accentColor?: string;
  compact?: boolean;
  className?: string;
}

export function PromptTrayAction({
  slug,
  name,
  categoryName,
  accentColor,
  compact = false,
  className,
}: PromptTrayActionProps) {
  const isClient = useIsClient();
  const { locale, t } = useI18n();
  const isEn = locale === "en";
  const inTray = useWorkspaceStore((state) =>
    state.promptTray.some((item) => item.slug === slug),
  );
  const toggleConcept = useWorkspaceStore((state) => state.toggleConcept);

  const active = isClient && inTray;

  return (
    <button
      type="button"
      onClick={() =>
        toggleConcept({
          slug,
          name,
          categoryName,
          accentColor,
        })
      }
      aria-pressed={active}
      aria-label={
        active
          ? isEn
            ? `Remove ${name} from Prompt Builder tray`
            : `Remover ${name} da bandeja do Prompt Builder`
          : isEn
            ? `Add ${name} to Prompt Builder tray`
            : `Adicionar ${name} à bandeja do Prompt Builder`
      }
      className={cn(
        "inline-flex items-center justify-center gap-1 rounded font-mono text-[11px] leading-none shrink-0",
        "border transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer",
        compact ? "h-6 px-1.5" : "h-7 px-2",
        active
          ? "bg-[var(--accent-tech-soft)] border-[var(--accent-tech-border)] text-[var(--accent-tech)]"
          : "bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
        className,
      )}
    >
      {active ? (
        <Check size={11} strokeWidth={2} aria-hidden="true" />
      ) : (
        <Plus size={11} strokeWidth={1.75} aria-hidden="true" />
      )}
      <span>{active ? (isEn ? t.library.inTray : "Bandeja") : "Prompt"}</span>
    </button>
  );
}
