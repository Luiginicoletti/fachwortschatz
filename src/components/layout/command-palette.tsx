"use client";

import { IS_READ_ONLY } from "@/domain/read-only";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Compass,
  CornerDownLeft,
  Box,
  LayoutDashboard,
  Loader2,
  Network,
  Search,
  SlidersHorizontal,
  Terminal,
  X,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useI18n } from "@/i18n/provider";
import { useWorkspaceStore } from "@/store/workspace.store";

interface QuickAction {
  id: string;
  href: string;
  label: string;
  description: string;
  keywords: string[];
  icon: LucideIcon;
}

interface SearchConceptResult {
  slug: string;
  name: string;
  ptName?: string;
  acronym?: string | null;
  summary?: string;
  categoryName?: string;
  categoryAccentColor?: string;
  matchReason?: string;
}

type PaletteItem =
  | { kind: "concept"; id: string; href: string; concept: SearchConceptResult }
  | { kind: "action"; id: string; href: string; action: QuickAction };

function normalizeSearchResponse(payload: unknown): SearchConceptResult[] {
  let rawList: unknown[] = [];

  if (Array.isArray(payload)) {
    rawList = payload;
  } else if (payload && typeof payload === "object") {
    const obj = payload as Record<string, unknown>;
    if (Array.isArray(obj.results)) rawList = obj.results;
    else if (Array.isArray(obj.concepts)) rawList = obj.concepts;
    else if (Array.isArray(obj.items)) rawList = obj.items;
    else if (Array.isArray(obj.data)) rawList = obj.data;
  }

  const normalized: SearchConceptResult[] = [];

  for (const entry of rawList) {
    if (!entry || typeof entry !== "object") continue;
    const item = entry as Record<string, unknown>;
    const nestedConcept =
      item.concept && typeof item.concept === "object"
        ? (item.concept as Record<string, unknown>)
        : item;

    const slug = typeof nestedConcept.slug === "string" ? nestedConcept.slug : null;
    const name = typeof nestedConcept.name === "string" ? nestedConcept.name : null;
    if (!slug || !name) continue;

    const nestedCategory =
      nestedConcept.category && typeof nestedConcept.category === "object"
        ? (nestedConcept.category as Record<string, unknown>)
        : null;

    const categoryName =
      typeof nestedConcept.categoryName === "string"
        ? nestedConcept.categoryName
        : typeof nestedCategory?.name === "string"
          ? nestedCategory.name
          : undefined;

    const categoryAccentColor =
      typeof nestedConcept.categoryAccentColor === "string"
        ? nestedConcept.categoryAccentColor
        : typeof nestedCategory?.accentColor === "string"
          ? nestedCategory.accentColor
          : undefined;

    normalized.push({
      slug,
      name,
      ptName:
        typeof nestedConcept.ptName === "string"
          ? nestedConcept.ptName
          : undefined,
      acronym:
        typeof nestedConcept.acronym === "string"
          ? nestedConcept.acronym
          : null,
      summary:
        typeof nestedConcept.summary === "string"
          ? nestedConcept.summary
          : undefined,
      categoryName,
      categoryAccentColor,
      matchReason:
        typeof item.matchReason === "string"
          ? item.matchReason
          : typeof item.reason === "string"
            ? item.reason
            : undefined,
    });
  }

  return normalized.slice(0, 8);
}

export function CommandPalette() {
  const router = useRouter();
  const listboxId = useId();
  const { locale, t } = useI18n();
  const isEn = locale === "en";
  const open = useWorkspaceStore((state) => state.commandPaletteOpen);
  const closeCommandPalette = useWorkspaceStore((state) => state.closeCommandPalette);
  const toggleCommandPalette = useWorkspaceStore((state) => state.toggleCommandPalette);

  const [query, setQuery] = useState("");
  const [searchState, setSearchState] = useState<{
    key: string;
    items: SearchConceptResult[];
  }>({ key: "", items: [] });
  const [activeIndex, setActiveIndex] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Map<number, HTMLButtonElement>>(new Map());
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const quickActions: QuickAction[] = useMemo(
    () => [
      {
        id: "nav-home",
        href: "/",
        label: t.nav.inicio,
        description: isEn
          ? "Techniques by element and problem search"
          : "Técnicas por elemento e busca por problema",
        keywords: ["home", "inicio", "elementos", "elements", "start"],
        icon: Box,
      },
      {
        id: "nav-dashboard",
        href: "/painel",
        label: t.nav.painel,
        description: isEn
          ? "Corpus metrics, mastery progress, and quick links"
          : "Métricas do corpus, progresso e atalhos",
        keywords: ["painel", "dashboard", "visao geral", "overview", "metricas"],
        icon: LayoutDashboard,
      },
      {
        id: "nav-explorar",
        href: "/explorar",
        label: t.commandPalette.actions.openExplorer,
        description: isEn
          ? "What do you want to build? Problem-driven discovery"
          : "O que você quer construir? Descoberta por problema",
        keywords: ["explorar", "explore", "problemas", "problems", "construir", "build", "search"],
        icon: Compass,
      },
      {
        id: "nav-biblioteca",
        href: "/biblioteca",
        label: t.commandPalette.actions.openLibrary,
        description: isEn
          ? "Full catalog with domain, complexity, and status filters"
          : "Catálogo completo com filtros por domínio, complexidade e status",
        keywords: ["biblioteca", "catalogo", "conceitos", "lista", "library", "catalog"],
        icon: BookOpen,
      },
      {
        id: "nav-grafo",
        href: "/grafo",
        label: t.commandPalette.actions.openGraph,
        description: isEn
          ? "Interactive map of technical prerequisites and relations"
          : "Mapa interativo de pré-requisitos e relações técnicas",
        keywords: ["grafo", "graph", "relacoes", "relations", "mapa", "nodes", "knowledge"],
        icon: Network,
      },
      {
        id: "nav-prompt-builder",
        href: "/prompt-builder",
        label: t.commandPalette.actions.openPromptBuilder,
        description: isEn
          ? "Combine concepts into structured AI engineering instructions"
          : "Combine conceitos em instruções estruturadas para IA",
        keywords: ["prompt", "builder", "ia", "ai", "bandeja", "tray", "recipes"],
        icon: Terminal,
      },
      {
        id: "nav-gerenciar",
        href: "/gerenciar",
        label: t.commandPalette.actions.openManage,
        description: isEn
          ? "Concepts, categories, tags, relations CRUD & JSON/CSV Import/Export"
          : "CRUD de conceitos, categorias, tags, relações e Import/Export",
        keywords: ["gerenciar", "manage", "crud", "edit", "import", "export", "json", "csv"],
        icon: SlidersHorizontal,
      },
    ].filter((action) => !(IS_READ_ONLY && action.href === "/gerenciar")),
    [isEn, t],
  );

  const handleClose = useCallback(() => {
    closeCommandPalette();
    setQuery("");
    setSearchState({ key: "", items: [] });
    setActiveIndex(0);
  }, [closeCommandPalette]);

  // Global Cmd+K / Ctrl+K shortcut
  useEffect(() => {
    const onGlobalKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        toggleCommandPalette();
      } else if (event.key === "Escape" && open) {
        event.preventDefault();
        handleClose();
      }
    };

    window.addEventListener("keydown", onGlobalKeyDown);
    return () => window.removeEventListener("keydown", onGlobalKeyDown);
  }, [open, toggleCommandPalette, handleClose]);

  // Focus & scroll lock when palette opens
  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const frame = window.requestAnimationFrame(() => {
      inputRef.current?.focus();
    });

    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus();
    };
  }, [open]);

  const trimmedQuery = query.trim();
  const searchKey = `${locale}:${trimmedQuery}`;

  // Debounced instant search via /api/search?q=...&locale=...
  useEffect(() => {
    if (!open || trimmedQuery.length < 2) return;

    const controller = new AbortController();

    const timer = window.setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmedQuery)}&locale=${locale}`,
          {
            signal: controller.signal,
            headers: { Accept: "application/json" },
          },
        );
        if (!res.ok) {
          if (!controller.signal.aborted) {
            setSearchState({ key: searchKey, items: [] });
          }
          return;
        }
        const data: unknown = await res.json();
        if (!controller.signal.aborted) {
          setSearchState({
            key: searchKey,
            items: normalizeSearchResponse(data),
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setSearchState({ key: searchKey, items: [] });
        }
      }
    }, 180);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [open, trimmedQuery, locale, searchKey]);

  const results = useMemo(
    () =>
      trimmedQuery.length >= 2 && searchState.key === searchKey
        ? searchState.items
        : [],
    [trimmedQuery, searchState, searchKey],
  );

  const loading =
    open && trimmedQuery.length >= 2 && searchState.key !== searchKey;

  const filteredActions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return quickActions;
    return quickActions.filter(
      (action) =>
        action.label.toLowerCase().includes(trimmed) ||
        action.description.toLowerCase().includes(trimmed) ||
        action.keywords.some((kw) => kw.includes(trimmed)),
    );
  }, [query, quickActions]);

  const items: PaletteItem[] = useMemo(() => {
    const list: PaletteItem[] = [];
    for (const concept of results) {
      list.push({
        kind: "concept",
        id: `concept-${concept.slug}`,
        href: `/conceitos/${concept.slug}`,
        concept,
      });
    }
    for (const action of filteredActions) {
      list.push({
        kind: "action",
        id: action.id,
        href: action.href,
        action,
      });
    }
    return list;
  }, [results, filteredActions]);

  const clampedIndex = items.length === 0 ? 0 : Math.min(activeIndex, items.length - 1);

  useEffect(() => {
    const el = itemRefs.current.get(clampedIndex);
    el?.scrollIntoView({ block: "nearest" });
  }, [clampedIndex]);

  const selectItem = useCallback(
    (item: PaletteItem) => {
      handleClose();
      router.push(item.href);
    },
    [handleClose, router],
  );

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (items.length > 0) {
        setActiveIndex((prev) => (prev + 1) % items.length);
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (items.length > 0) {
        setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      const current = items[clampedIndex];
      if (current) {
        selectItem(current);
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      handleClose();
    }
  };

  if (!open || typeof document === "undefined") {
    return null;
  }

  const conceptItems = items.filter((i) => i.kind === "concept");
  const actionItems = items.filter((i) => i.kind === "action");
  const activeOptionId = items[clampedIndex]?.id;

  return createPortal(
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] px-4 bg-[var(--bg-overlay)] backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          handleClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.commandPalette.dialogLabel}
        className="w-full max-w-[600px] rounded-lg bg-[var(--bg-surface-1)] border border-[var(--border-default)] overflow-hidden flex flex-col max-h-[70vh]"
      >
        {/* Search Input Row */}
        <div className="flex items-center gap-2.5 h-12 px-3.5 border-b border-[var(--border-subtle)] shrink-0">
          {loading ? (
            <Loader2
              size={16}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-[var(--accent-tech)] animate-spin shrink-0"
            />
          ) : (
            <Search
              size={16}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-[var(--text-muted)] shrink-0"
            />
          )}
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listboxId}
            aria-activedescendant={activeOptionId}
            aria-autocomplete="list"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder={t.commandPalette.placeholder}
            className="flex-1 bg-transparent text-[14px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setActiveIndex(0);
                inputRef.current?.focus();
              }}
              aria-label={t.common.clear}
              className="inline-flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X size={14} strokeWidth={1.5} />
            </button>
          ) : null}
          <kbd className="kbd shrink-0">ESC</kbd>
        </div>

        {/* Results & Actions List */}
        <div
          id={listboxId}
          role="listbox"
          aria-label={
            isEn ? "Search results and actions" : "Resultados e ações"
          }
          className="flex-1 overflow-y-auto py-2 px-2 space-y-3"
        >
          {conceptItems.length > 0 ? (
            <div>
              <p className="micro-label px-2.5 py-1">
                {t.commandPalette.conceptsGroup}
              </p>
              <div className="space-y-0.5">
                {conceptItems.map((entry) => {
                  const globalIdx = items.indexOf(entry);
                  const isActive = globalIdx === clampedIndex;
                  const { concept } = entry;
                  return (
                    <button
                      key={entry.id}
                      id={entry.id}
                      ref={(el) => {
                        if (el) itemRefs.current.set(globalIdx, el);
                        else itemRefs.current.delete(globalIdx);
                      }}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(globalIdx)}
                      onClick={() => selectItem(entry)}
                      className={cn(
                        "w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-md text-left",
                        "transition-colors duration-150 cursor-pointer",
                        isActive
                          ? "bg-[var(--bg-surface-2)] text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]",
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="h-1.5 w-1.5 rounded-full shrink-0"
                            style={{
                              backgroundColor:
                                concept.categoryAccentColor ?? "#6BA4FF",
                            }}
                            aria-hidden="true"
                          />
                          <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                            {concept.name}
                          </span>
                          {concept.acronym ? (
                            <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                              {concept.acronym}
                            </span>
                          ) : null}
                          {!isEn && concept.ptName ? (
                            <span className="text-[12px] text-[var(--text-muted)] truncate hidden sm:inline">
                              · {concept.ptName}
                            </span>
                          ) : null}
                        </div>
                        {concept.summary ? (
                          <p className="mt-0.5 pl-3.5 text-[12px] text-[var(--text-muted)] truncate">
                            {concept.summary}
                          </p>
                        ) : null}
                      </div>
                      {concept.categoryName ? (
                        <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0 hidden sm:inline">
                          {concept.categoryName}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {actionItems.length > 0 ? (
            <div>
              <p className="micro-label px-2.5 py-1">
                {t.commandPalette.actionsGroup}
              </p>
              <div className="space-y-0.5">
                {actionItems.map((entry) => {
                  const globalIdx = items.indexOf(entry);
                  const isActive = globalIdx === clampedIndex;
                  const Icon = entry.action.icon;
                  return (
                    <button
                      key={entry.id}
                      id={entry.id}
                      ref={(el) => {
                        if (el) itemRefs.current.set(globalIdx, el);
                        else itemRefs.current.delete(globalIdx);
                      }}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      onMouseEnter={() => setActiveIndex(globalIdx)}
                      onClick={() => selectItem(entry)}
                      className={cn(
                        "w-full flex items-center justify-between gap-3 px-2.5 py-2 rounded-md text-left",
                        "transition-colors duration-150 cursor-pointer",
                        isActive
                          ? "bg-[var(--bg-surface-2)] text-[var(--text-primary)]"
                          : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)]",
                      )}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Icon
                          size={15}
                          strokeWidth={1.5}
                          aria-hidden="true"
                          className={cn(
                            "shrink-0",
                            isActive
                              ? "text-[var(--accent-tech)]"
                              : "text-[var(--text-muted)]",
                          )}
                        />
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                            {entry.action.label}
                          </div>
                          <div className="text-[12px] text-[var(--text-muted)] truncate">
                            {entry.action.description}
                          </div>
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                        {entry.href}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          {items.length === 0 && !loading ? (
            <div className="py-8 px-4 text-center">
              <p className="text-[13px] font-medium text-[var(--text-primary)]">
                {t.commandPalette.empty}
              </p>
              <p className="mt-1 text-[12px] text-[var(--text-muted)]">
                {t.commandPalette.typeToSearch}
              </p>
            </div>
          ) : null}
        </div>

        {/* Keyboard Legend Footer */}
        <div className="flex items-center justify-between gap-4 px-3.5 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-1)] text-[11px] font-mono text-[var(--text-muted)] shrink-0">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <ArrowUp size={11} strokeWidth={1.5} aria-hidden="true" />
              <ArrowDown size={11} strokeWidth={1.5} aria-hidden="true" />
              <span>{isEn ? "navigate" : "navegar"}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft size={11} strokeWidth={1.5} aria-hidden="true" />
              <span>{t.common.open.toLowerCase()}</span>
            </span>
          </div>
          <span>{t.shortcuts.pressEsc.toLowerCase()}</span>
        </div>
      </div>
    </div>,
    document.body,
  );
}
