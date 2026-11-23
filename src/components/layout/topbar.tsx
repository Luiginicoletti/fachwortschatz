"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight, Menu, Search, Terminal } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useWorkspaceStore } from "@/store/workspace.store";

interface BreadcrumbSegment {
  label: string;
  href?: string;
  mono?: boolean;
}

const ROUTE_LABELS: Record<string, string> = {
  "/": "Visão Geral",
  "/explorar": "Explorar Problemas",
  "/biblioteca": "Biblioteca",
  "/grafo": "Grafo de Conhecimento",
  "/prompt-builder": "Prompt Builder",
  "/gerenciar": "Gerenciar",
};

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function getBreadcrumbs(pathname: string): BreadcrumbSegment[] {
  if (pathname === "/") {
    return [{ label: "Visão Geral" }];
  }

  if (pathname.startsWith("/conceitos/")) {
    const rawSlug = pathname.slice("/conceitos/".length).split("/")[0] ?? "";
    const decodedSlug = decodeURIComponent(rawSlug);
    return [
      { label: "Biblioteca", href: "/biblioteca" },
      { label: decodedSlug || "Conceito", mono: true },
    ];
  }

  const exactLabel = ROUTE_LABELS[pathname];
  if (exactLabel) {
    return [{ label: exactLabel }];
  }

  const segments = pathname.split("/").filter(Boolean);
  return segments.map((seg, index) => {
    const fullPath = "/" + segments.slice(0, index + 1).join("/");
    return {
      label: ROUTE_LABELS[fullPath] ?? decodeURIComponent(seg),
      href: index < segments.length - 1 ? fullPath : undefined,
    };
  });
}

export function Topbar() {
  const pathname = usePathname();
  const isClient = useIsClient();
  const promptTray = useWorkspaceStore((state) => state.promptTray);
  const openCommandPalette = useWorkspaceStore((state) => state.openCommandPalette);
  const sidebarMobileOpen = useWorkspaceStore((state) => state.sidebarMobileOpen);
  const setSidebarMobileOpen = useWorkspaceStore((state) => state.setSidebarMobileOpen);

  const breadcrumbs = getBreadcrumbs(pathname);
  const trayCount = isClient ? promptTray.length : 0;

  return (
    <header className="sticky top-0 z-20 h-[52px] w-full bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)] shrink-0">
      <div className="flex h-full items-center justify-between gap-3 px-4 lg:px-6">
        {/* Left: Mobile Menu + Breadcrumb */}
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setSidebarMobileOpen(true)}
            aria-label="Abrir menu de navegação"
            aria-expanded={sidebarMobileOpen}
            className="lg:hidden inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] text-[var(--text-secondary)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)] transition-colors cursor-pointer shrink-0"
          >
            <Menu size={16} strokeWidth={1.5} />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center min-w-0">
            <ol className="flex items-center gap-1.5 text-[13px] min-w-0">
              <li className="hidden sm:flex items-center gap-1.5 shrink-0">
                <Link
                  href="/"
                  className="font-mono text-[12px] text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
                >
                  fachwortschatz
                </Link>
                <ChevronRight
                  size={13}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[var(--text-muted)] opacity-60"
                />
              </li>

              {breadcrumbs.map((segment, index) => {
                const isLast = index === breadcrumbs.length - 1;
                return (
                  <li key={`${segment.label}-${index}`} className="flex items-center gap-1.5 min-w-0">
                    {index > 0 ? (
                      <ChevronRight
                        size={13}
                        strokeWidth={1.5}
                        aria-hidden="true"
                        className="text-[var(--text-muted)] opacity-60 shrink-0"
                      />
                    ) : null}
                    {segment.href && !isLast ? (
                      <Link
                        href={segment.href}
                        className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors truncate"
                      >
                        {segment.label}
                      </Link>
                    ) : (
                      <span
                        aria-current="page"
                        className={cn(
                          "truncate text-[var(--text-primary)] font-medium",
                          segment.mono && "font-mono text-[12.5px]",
                        )}
                      >
                        {segment.label}
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>

        {/* Right: Prompt Tray Shortcut + Command Palette Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          {trayCount > 0 ? (
            <Link
              href="/prompt-builder"
              className={cn(
                "inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md",
                "bg-[var(--accent-tech-soft)] border border-[var(--accent-tech-border)]",
                "text-[12px] font-medium text-[var(--text-primary)]",
                "hover:bg-[rgba(107,164,255,0.17)] transition-colors",
              )}
              aria-label={`Abrir bandeja do Prompt Builder com ${trayCount} conceitos selecionados`}
            >
              <Terminal
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--accent-tech)]"
              />
              <span className="hidden sm:inline">Bandeja</span>
              <span className="font-mono text-[11px] tabular-nums text-[var(--accent-tech)]">
                {trayCount}
              </span>
            </Link>
          ) : null}

          <button
            type="button"
            onClick={openCommandPalette}
            aria-label="Abrir paleta de comandos e busca (Command K)"
            className={cn(
              "inline-flex items-center gap-2 h-8 px-2.5 rounded-md",
              "bg-[var(--bg-surface-1)] border border-[var(--border-default)]",
              "text-[12.5px] text-[var(--text-secondary)]",
              "hover:bg-[var(--bg-surface-2)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
              "transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer",
            )}
          >
            <Search size={14} strokeWidth={1.5} aria-hidden="true" />
            <span className="hidden sm:inline text-[var(--text-muted)]">Buscar</span>
            <kbd className="kbd">⌘K</kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
