"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Plus, Search, Trash2, X } from "lucide-react";
import { CategoryDot, ComplexityMeter } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { Input, Select } from "@/components/ui/input";
import type {
  PromptBuilderCatalogItem,
  PromptBuilderCategoryOption,
} from "./types";

export interface ConceptPickerProps {
  catalog: PromptBuilderCatalogItem[];
  categories: PromptBuilderCategoryOption[];
  selectedSlugs: string[];
  onToggleConcept: (item: PromptBuilderCatalogItem) => void;
  onRemoveConcept: (slug: string) => void;
  onClearAll: () => void;
}

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function ConceptPicker({
  catalog,
  categories,
  selectedSlugs,
  onToggleConcept,
  onRemoveConcept,
  onClearAll,
}: ConceptPickerProps) {
  const [query, setQuery] = useState("");
  const [categorySlug, setCategorySlug] = useState("");

  const selectedSet = useMemo(() => new Set(selectedSlugs), [selectedSlugs]);

  const catalogBySlug = useMemo(
    () => new Map(catalog.map((item) => [item.slug, item])),
    [catalog],
  );

  const selectedItems = useMemo(
    () =>
      selectedSlugs
        .map((slug) => catalogBySlug.get(slug))
        .filter((item): item is PromptBuilderCatalogItem => item !== undefined),
    [selectedSlugs, catalogBySlug],
  );

  const filteredCatalog = useMemo(() => {
    const q = normalizeSearch(query);

    return catalog.filter((item) => {
      if (categorySlug && item.categorySlug !== categorySlug) {
        return false;
      }
      if (!q) return true;

      const haystack = normalizeSearch(
        [
          item.name,
          item.ptName,
          item.acronym ?? "",
          item.slug,
          item.categoryName,
          item.summary,
          ...item.technologies,
          ...item.aiKeywords,
        ].join(" "),
      );
      return haystack.includes(q);
    });
  }, [catalog, query, categorySlug]);

  return (
    <section
      aria-labelledby="picker-heading"
      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2 min-w-0">
          <h2
            id="picker-heading"
            className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
          >
            Conceitos na Instrução
          </h2>
          <span className="inline-flex items-center justify-center min-w-[22px] h-[20px] px-1.5 rounded bg-[var(--accent-tech-soft)] border border-[var(--accent-tech-border)] font-mono text-[11px] tabular-nums text-[var(--accent-tech)]">
            {selectedItems.length}
          </span>
        </div>

        {selectedItems.length > 0 ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          >
            <Trash2 size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Limpar bandeja</span>
          </Button>
        ) : null}
      </div>

      {/* Selected Concepts Strip */}
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/40">
        {selectedItems.length === 0 ? (
          <p className="text-[12.5px] text-[var(--text-muted)] leading-[1.5]">
            Nenhum conceito selecionado. Adicione técnicas do catálogo abaixo ou
            carregue uma receita curada no topo.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5" role="list" aria-label="Conceitos selecionados">
            {selectedItems.map((item) => (
              <span
                key={item.slug}
                role="listitem"
                className="inline-flex items-center gap-1.5 h-[26px] pl-2 pr-1 rounded bg-[var(--bg-surface-2)] border border-[var(--border-default)] text-[12px] text-[var(--text-primary)]"
              >
                <CategoryDot color={item.categoryAccentColor} />
                <Link
                  href={`/conceitos/${item.slug}`}
                  className="hover:text-[var(--accent-tech)] transition-colors truncate max-w-[200px]"
                  title={`${item.name} — ${item.ptName}`}
                >
                  {item.name}
                </Link>
                <button
                  type="button"
                  onClick={() => onRemoveConcept(item.slug)}
                  aria-label={`Remover ${item.name} da instrução`}
                  className="inline-flex h-4 w-4 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface-3)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
                >
                  <X size={12} strokeWidth={1.5} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Search & Category Filter */}
      <div className="p-3 border-b border-[var(--border-subtle)] flex flex-col sm:flex-row gap-2">
        <div className="relative flex-1 min-w-0">
          <Search
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar conceito, sigla ou tecnologia..."
            aria-label="Buscar conceitos no catálogo"
            className="pl-8"
          />
        </div>

        <Select
          value={categorySlug}
          onChange={(e) => setCategorySlug(e.target.value)}
          aria-label="Filtrar catálogo por categoria"
          wrapperClassName="sm:w-[210px] shrink-0"
        >
          <option value="">Todas as categorias ({catalog.length})</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </Select>
      </div>

      {/* Scrollable Catalog List */}
      <div
        className="max-h-[320px] overflow-y-auto divide-y divide-[var(--border-subtle)]"
        role="listbox"
        aria-label="Catálogo de conceitos disponíveis"
        aria-multiselectable="true"
      >
        {filteredCatalog.length === 0 ? (
          <div className="px-4 py-8 text-center text-[12.5px] text-[var(--text-muted)]">
            Nenhum conceito encontrado para os filtros aplicados.
          </div>
        ) : (
          filteredCatalog.map((item) => {
            const isSelected = selectedSet.has(item.slug);
            return (
              <button
                key={item.id}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => onToggleConcept(item)}
                className={cn(
                  "w-full text-left px-3.5 py-2.5 flex items-center justify-between gap-3 cursor-pointer",
                  "transition-[background-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                  isSelected
                    ? "bg-[var(--accent-tech-soft)]"
                    : "hover:bg-[var(--bg-surface-2)]",
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 min-w-0">
                    <CategoryDot color={item.categoryAccentColor} />
                    <span
                      className={cn(
                        "text-[13px] font-medium truncate",
                        isSelected
                          ? "text-[var(--text-primary)]"
                          : "text-[var(--text-primary)]",
                      )}
                    >
                      {item.name}
                    </span>
                    {item.acronym ? (
                      <span className="font-mono text-[10.5px] text-[var(--text-muted)] shrink-0">
                        {item.acronym}
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-0.5 pl-3.5 text-[11.5px] text-[var(--text-muted)] truncate">
                    {item.ptName ? `${item.ptName} · ` : ""}
                    {item.categoryName}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <ComplexityMeter
                    complexity={item.complexity}
                    showLabel={false}
                  />
                  <span
                    className={cn(
                      "inline-flex h-6 w-6 items-center justify-center rounded border transition-colors",
                      isSelected
                        ? "bg-[#F1F3F7] border-transparent text-[#090A0D]"
                        : "bg-[var(--bg-surface-2)] border-[var(--border-default)] text-[var(--text-muted)]",
                    )}
                    aria-hidden="true"
                  >
                    {isSelected ? (
                      <Check size={13} strokeWidth={2} />
                    ) : (
                      <Plus size={13} strokeWidth={1.75} />
                    )}
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>

      <div className="px-3.5 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-1)] flex items-center justify-between text-[11px] font-mono tabular-nums text-[var(--text-muted)]">
        <span>
          Exibindo {filteredCatalog.length} de {catalog.length} conceitos
        </span>
        <span>Máx. 20 por instrução</span>
      </div>
    </section>
  );
}
