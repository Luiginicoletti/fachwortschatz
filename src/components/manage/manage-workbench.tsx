"use client";

import { useCallback, useRef, useState } from "react";
import {
  ArrowLeftRight,
  BookOpen,
  CheckCircle2,
  FolderTree,
  GitBranch,
  RefreshCw,
  Tag as TagIcon,
  X,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import type { EnrichedRelation } from "@/db/repositories/relations.repo";
import type { Category, ConceptListItem, Tag } from "@/domain/types";
import { CategoriesTab } from "./categories-tab";
import { ConceptsTab } from "./concepts-tab";
import { ImportExportTab } from "./import-export-tab";
import { RelationsTab } from "./relations-tab";
import { TagsTab } from "./tags-tab";

export type ManageTabKey =
  | "conceitos"
  | "categorias"
  | "relacoes"
  | "tags"
  | "io";

interface TabDefinition {
  key: ManageTabKey;
  label: string;
  icon: LucideIcon;
  count?: number;
}

export interface ManageWorkbenchProps {
  initialConcepts: ConceptListItem[];
  initialCategories: Category[];
  initialRelations: EnrichedRelation[];
  initialTags: Tag[];
  initialTab?: ManageTabKey;
}

export function ManageWorkbench({
  initialConcepts,
  initialCategories,
  initialRelations,
  initialTags,
  initialTab = "conceitos",
}: ManageWorkbenchProps) {
  const [activeTab, setActiveTab] = useState<ManageTabKey>(initialTab);
  const [concepts, setConcepts] = useState<ConceptListItem[]>(initialConcepts);
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [relations, setRelations] =
    useState<EnrichedRelation[]>(initialRelations);
  const [tags, setTags] = useState<Tag[]>(initialTags);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const tabButtonRefs = useRef<Record<ManageTabKey, HTMLButtonElement | null>>({
    conceitos: null,
    categorias: null,
    relacoes: null,
    tags: null,
    io: null,
  });

  const handleFeedback = useCallback(
    (type: "success" | "error", message: string) => {
      setFeedback({ type, message });
    },
    [],
  );

  const refreshAll = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [conceptsRes, categoriesRes, relationsRes, tagsRes] =
        await Promise.all([
          fetch("/api/concepts?limit=500&sort=alpha", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
          fetch("/api/relations", { cache: "no-store" }),
          fetch("/api/tags", { cache: "no-store" }),
        ]);

      if (conceptsRes.ok) {
        const data = await conceptsRes.json();
        if (Array.isArray(data.items)) setConcepts(data.items);
      }
      if (categoriesRes.ok) {
        const data = await categoriesRes.json();
        if (Array.isArray(data.items)) setCategories(data.items);
      }
      if (relationsRes.ok) {
        const data = await relationsRes.json();
        if (Array.isArray(data.items)) setRelations(data.items);
      }
      if (tagsRes.ok) {
        const data = await tagsRes.json();
        if (Array.isArray(data.items)) setTags(data.items);
      }
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  const tabs: TabDefinition[] = [
    {
      key: "conceitos",
      label: "Conceitos",
      icon: BookOpen,
      count: concepts.length,
    },
    {
      key: "categorias",
      label: "Categorias",
      icon: FolderTree,
      count: categories.length,
    },
    {
      key: "relacoes",
      label: "Relações",
      icon: GitBranch,
      count: relations.length,
    },
    {
      key: "tags",
      label: "Tags",
      icon: TagIcon,
      count: tags.length,
    },
    {
      key: "io",
      label: "Importar / Exportar",
      icon: ArrowLeftRight,
    },
  ];

  const handleTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetKey = tabs[nextIndex].key;
      setActiveTab(targetKey);
      tabButtonRefs.current[targetKey]?.focus();
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="micro-label mb-1">Curadoria & Administração de Dados</p>
          <h1 className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.025em] leading-[1.2] text-[var(--text-primary)]">
            Gerenciar Conhecimento
          </h1>
          <p className="mt-1 text-[13px] leading-[1.55] text-[var(--text-secondary)] max-w-[68ch]">
            Crie, edite e conecte conceitos, expanda a taxonomia de categorias e
            tags, e importe ou exporte toda a base em JSON e CSV com validação.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => void refreshAll()}
          disabled={isRefreshing}
          className="shrink-0"
        >
          <RefreshCw
            size={13.5}
            strokeWidth={1.5}
            aria-hidden="true"
            className={cn(isRefreshing && "animate-spin")}
          />
          <span>Sincronizar</span>
        </Button>
      </header>

      {/* Accessible Feedback Banner */}
      {feedback ? (
        <div
          role="status"
          aria-live="polite"
          className={cn(
            "flex items-center justify-between gap-3 rounded-md border px-3.5 py-2.5 text-[12.5px]",
            feedback.type === "success"
              ? "border-[rgba(56,185,126,0.32)] bg-[rgba(56,185,126,0.08)] text-[#38B97E]"
              : "border-[var(--danger-border)] bg-[var(--danger-soft)] text-[#F29BA2]",
          )}
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className="shrink-0"
            />
            <span className="truncate">{feedback.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dispensar aviso"
            className="text-current opacity-70 hover:opacity-100 cursor-pointer shrink-0"
          >
            <X size={14} strokeWidth={1.5} />
          </button>
        </div>
      ) : null}

      {/* Accessible Tablist */}
      <div className="border-b border-[var(--border-subtle)] overflow-x-auto">
        <div
          role="tablist"
          aria-label="Seções de gerenciamento da base de conhecimento"
          className="flex items-center gap-1 min-w-max"
        >
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                ref={(el) => {
                  tabButtonRefs.current[tab.key] = el;
                }}
                id={`manage-tab-${tab.key}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={`manage-panel-${tab.key}`}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveTab(tab.key)}
                onKeyDown={(e) => handleTabKeyDown(e, index)}
                className={cn(
                  "relative inline-flex items-center gap-2 h-10 px-3 text-[13px] cursor-pointer",
                  "transition-colors duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                  isSelected
                    ? "text-[var(--text-primary)] font-medium"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )}
              >
                <Icon
                  size={14}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className={
                    isSelected
                      ? "text-[var(--accent-tech)]"
                      : "text-[var(--text-muted)]"
                  }
                />
                <span>{tab.label}</span>
                {typeof tab.count === "number" ? (
                  <span className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-muted)]">
                    {tab.count}
                  </span>
                ) : null}
                {isSelected ? (
                  <span
                    className="absolute inset-x-0 bottom-0 h-[2px] bg-[#F1F3F7]"
                    aria-hidden="true"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Panels */}
      <div
        id={`manage-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`manage-tab-${activeTab}`}
        tabIndex={0}
      >
        {activeTab === "conceitos" ? (
          <ConceptsTab
            concepts={concepts}
            categories={categories}
            tags={tags}
            onRefresh={refreshAll}
            onFeedback={handleFeedback}
          />
        ) : null}

        {activeTab === "categorias" ? (
          <CategoriesTab
            categories={categories}
            onRefresh={refreshAll}
            onFeedback={handleFeedback}
          />
        ) : null}

        {activeTab === "relacoes" ? (
          <RelationsTab
            relations={relations}
            concepts={concepts}
            onRefresh={refreshAll}
            onFeedback={handleFeedback}
          />
        ) : null}

        {activeTab === "tags" ? (
          <TagsTab
            tags={tags}
            onRefresh={refreshAll}
            onFeedback={handleFeedback}
          />
        ) : null}

        {activeTab === "io" ? (
          <ImportExportTab
            categories={categories}
            onRefresh={refreshAll}
            onFeedback={handleFeedback}
          />
        ) : null}
      </div>
    </div>
  );
}
