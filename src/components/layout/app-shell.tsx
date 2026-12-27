"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/components/ui/cn";
import { useI18n } from "@/i18n/provider";
import { CommandPalette } from "./command-palette";
import { KeyboardShortcuts } from "./keyboard-shortcuts";
import { Sidebar } from "./sidebar";
import { SupportTab } from "./support-tab";
import { Topbar } from "./topbar";

export interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { t } = useI18n();
  const isFullBleed = pathname === "/grafo" || pathname.startsWith("/grafo/");

  return (
    <div className="min-h-dvh bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a href="#main-content" className="skip-link">
        {t.nav.skipToContent}
      </a>

      <Sidebar />

      <div className="lg:pl-[240px] min-h-dvh flex flex-col">
        <Topbar />
        <main
          id="main-content"
          tabIndex={-1}
          className={cn(
            "flex-1 w-full",
            isFullBleed
              ? "h-[calc(100dvh-52px)] overflow-hidden"
              : "max-w-[1280px] mx-auto px-6 lg:px-8 py-6 lg:py-8",
          )}
        >
          {children}
        </main>
      </div>

      <SupportTab />
      <CommandPalette />
      <KeyboardShortcuts />
    </div>
  );
}
