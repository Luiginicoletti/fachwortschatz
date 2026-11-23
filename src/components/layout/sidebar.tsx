"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  Compass,
  GitBranch,
  LayoutDashboard,
  Network,
  Search,
  SlidersHorizontal,
  Terminal,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useWorkspaceStore } from "@/store/workspace.store";
import { BrandMark } from "./brand-mark";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  section: "principal" | "ferramentas";
  showTrayCount?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Visão Geral",
    icon: LayoutDashboard,
    section: "principal",
  },
  {
    href: "/explorar",
    label: "Explorar Problemas",
    icon: Compass,
    section: "principal",
  },
  {
    href: "/biblioteca",
    label: "Biblioteca",
    icon: BookOpen,
    section: "principal",
  },
  {
    href: "/grafo",
    label: "Grafo de Conhecimento",
    icon: Network,
    section: "principal",
  },
  {
    href: "/prompt-builder",
    label: "Prompt Builder",
    icon: Terminal,
    section: "ferramentas",
    showTrayCount: true,
  },
  {
    href: "/gerenciar",
    label: "Gerenciar",
    icon: SlidersHorizontal,
    section: "ferramentas",
  },
];

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function isRouteActive(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  if (href === "/biblioteca" && pathname.startsWith("/conceitos/")) {
    return true;
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

interface SidebarContentProps {
  pathname: string;
  trayCount: number;
  onOpenSearch: () => void;
  onNavigate?: () => void;
  onCloseMobile?: () => void;
  closeButtonRef?: React.RefObject<HTMLButtonElement | null>;
}

function SidebarContent({
  pathname,
  trayCount,
  onOpenSearch,
  onNavigate,
  onCloseMobile,
  closeButtonRef,
}: SidebarContentProps) {
  const principalItems = NAV_ITEMS.filter((i) => i.section === "principal");
  const toolItems = NAV_ITEMS.filter((i) => i.section === "ferramentas");

  const renderGroup = (label: string, items: NavItem[]) => (
    <div>
      <p className="micro-label px-2.5 mb-1.5">{label}</p>
      <ul className="space-y-0.5">
        {items.map((item) => {
          const Icon = item.icon;
          const active = isRouteActive(pathname, item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group relative flex items-center justify-between gap-2 h-8 px-2.5 rounded-md text-[13px]",
                  "transition-[background-color,color,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                  active
                    ? "bg-[var(--bg-surface-2)] text-[var(--text-primary)] font-medium border border-[var(--border-subtle)]"
                    : "text-[var(--text-secondary)] border border-transparent hover:bg-[rgba(255,255,255,0.035)] hover:text-[var(--text-primary)]",
                )}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className={cn(
                      "shrink-0 transition-colors duration-150",
                      active
                        ? "text-[var(--accent-tech)]"
                        : "text-[var(--text-muted)] group-hover:text-[var(--text-secondary)]",
                    )}
                  />
                  <span className="truncate">{item.label}</span>
                </span>
                {item.showTrayCount && trayCount > 0 ? (
                  <span
                    className="inline-flex items-center justify-center min-w-[20px] h-[18px] px-1.5 rounded bg-[var(--accent-tech-soft)] border border-[var(--accent-tech-border)] font-mono text-[11px] leading-none tabular-nums text-[var(--accent-tech)]"
                    aria-label={`${trayCount} conceitos na bandeja`}
                  >
                    {trayCount}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );

  return (
    <div className="flex h-full flex-col bg-[var(--bg-surface-1)]">
      {/* Header / Brand */}
      <div className="flex h-[52px] items-center justify-between px-4 border-b border-[var(--border-subtle)] shrink-0">
        <Link
          href="/"
          onClick={onNavigate}
          className="rounded focus-visible:outline-2 focus-visible:outline-[var(--border-focus)]"
          aria-label="Fachwortschatz — página inicial"
        >
          <BrandMark />
        </Link>
        {onCloseMobile ? (
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onCloseMobile}
            aria-label="Fechar menu de navegação"
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        ) : null}
      </div>

      {/* Quick Search Trigger */}
      <div className="px-3 pt-3 pb-2">
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            onOpenSearch();
          }}
          className={cn(
            "w-full h-8 px-2.5 rounded-md flex items-center justify-between gap-2",
            "bg-[var(--bg-surface-2)] border border-[var(--border-default)]",
            "text-[12.5px] text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:border-[var(--border-strong)]",
            "transition-[border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] cursor-pointer",
          )}
          aria-label="Abrir busca rápida (Command K)"
        >
          <span className="flex items-center gap-2 min-w-0">
            <Search size={14} strokeWidth={1.5} aria-hidden="true" className="shrink-0" />
            <span className="truncate">Buscar conceitos...</span>
          </span>
          <kbd className="kbd shrink-0">⌘K</kbd>
        </button>
      </div>

      {/* Main Navigation */}
      <nav
        aria-label="Navegação principal"
        className="flex-1 overflow-y-auto px-3 py-3 space-y-5"
      >
        {renderGroup("Navegação", principalItems)}
        {renderGroup("Bancada", toolItems)}
      </nav>

      {/* Discreet Open Source Footer */}
      <div className="px-4 py-3 border-t border-[var(--border-subtle)] shrink-0">
        <a
          href="https://github.com/fachwortschatz/fachwortschatz"
          target="_blank"
          rel="noopener noreferrer"
          className="group flex items-center justify-between gap-2 text-[11.5px] text-[var(--text-muted)] hover:text-[var(--text-secondary)] transition-colors"
        >
          <span className="inline-flex items-center gap-1.5 font-mono">
            <GitBranch size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Open Source · MIT</span>
          </span>
          <ArrowUpRight
            size={13}
            strokeWidth={1.5}
            aria-hidden="true"
            className="opacity-60 group-hover:opacity-100 transition-opacity"
          />
        </a>
      </div>
    </div>
  );
}

export function Sidebar() {
  const pathname = usePathname();
  const isClient = useIsClient();
  const promptTray = useWorkspaceStore((state) => state.promptTray);
  const openCommandPalette = useWorkspaceStore((state) => state.openCommandPalette);
  const sidebarMobileOpen = useWorkspaceStore((state) => state.sidebarMobileOpen);
  const setSidebarMobileOpen = useWorkspaceStore((state) => state.setSidebarMobileOpen);

  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);

  const trayCount = isClient ? promptTray.length : 0;

  useEffect(() => {
    if (!sidebarMobileOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setSidebarMobileOpen(false);
        return;
      }

      if (event.key === "Tab" && drawerRef.current) {
        const focusables = Array.from(
          drawerRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
    };
  }, [sidebarMobileOpen, setSidebarMobileOpen]);

  return (
    <>
      {/* Desktop Fixed Sidebar (240px) */}
      <aside
        aria-label="Navegação principal"
        className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-[240px] lg:flex-col border-r border-[var(--border-subtle)]"
      >
        <SidebarContent
          pathname={pathname}
          trayCount={trayCount}
          onOpenSearch={openCommandPalette}
        />
      </aside>

      {/* Mobile Accessible Drawer (< 1024px) */}
      {sidebarMobileOpen ? (
        <div
          className="fixed inset-0 z-40 flex lg:hidden bg-[var(--bg-overlay)] backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSidebarMobileOpen(false);
            }
          }}
        >
          <div
            ref={drawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Menu de navegação"
            className="w-[264px] max-w-[85vw] h-full border-r border-[var(--border-default)]"
          >
            <SidebarContent
              pathname={pathname}
              trayCount={trayCount}
              onOpenSearch={openCommandPalette}
              onNavigate={() => setSidebarMobileOpen(false)}
              onCloseMobile={() => setSidebarMobileOpen(false)}
              closeButtonRef={closeButtonRef}
            />
          </div>
        </div>
      ) : null}
    </>
  );
}
