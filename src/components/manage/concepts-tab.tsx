"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  CategoryDot,
  ComplexityMeter,
  EditorialStatusBadge,
} from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input, Select } from "@/components/ui/input";
import {
  CONCEPT_TYPE_META,
  EDITORIAL_STATUSES,
  EDITORIAL_STATUS_META,
  type EditorialStatus,
} from "@/domain/enums";
import type { Category, ConceptListItem, Tag } from "@/domain/types";
import { ConceptFormModal } from "./concept-form-modal";
import { ConfirmDeleteModal } from "./confirm-delete-modal";
import { extractApiError } from "./helpers";

export interface ConceptsTabProps {
  concepts: ConceptListItem[];
  categories: Category[];
  tags: Tag[];
  onRefresh: () => Promise<void>;
  onFeedback: (type: "success" | "error", message: string) => void;
}

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function ConceptsTab({
  concepts,
  categories,
  tags,
  onRefresh,
  onFeedback,
}: ConceptsTabProps) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<EditorialStatus | "">("");
  const [categoryFilter, setCategoryFilter] = useState("");

  const [formOpen, setFormOpen] = useState(false);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);

  const [deletingItem, setDeletingItem] = useState<ConceptListItem | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = normalize(query);
    return concepts.filter((item) => {
      if (statusFilter && item.editorialStatus !== statusFilter) return false;
      if (categoryFilter && item.categoryId !== categoryFilter) return false;
      if (!q) return true;
      const text = normalize(
        `${item.name} ${item.ptName} ${item.acronym ?? ""} ${item.slug} ${item.categoryName}`,
      );
      return text.includes(q);
    });
  }, [concepts, query, statusFilter, categoryFilter]);

  const handleOpenCreate = () => {
    setEditingSlug(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (slug: string) => {
    setEditingSlug(slug);
    setFormOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const response = await fetch(
        `/api/concepts/${encodeURIComponent(deletingItem.slug)}`,
        { method: "DELETE" },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractApiError(data, "Não foi possível excluir o conceito."),
        );
      }

      const deletedName = deletingItem.name;
      setDeletingItem(null);
      await onRefresh();
      onFeedback("success", `Conceito "${deletedName}" excluído.`);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Erro ao excluir conceito.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row flex-1 gap-2 min-w-0">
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
              placeholder="Filtrar por nome, slug, sigla ou tradução..."
              aria-label="Buscar conceitos cadastrados"
              className="pl-8"
            />
          </div>

          <Select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as EditorialStatus | "")
            }
            aria-label="Filtrar por status editorial"
            wrapperClassName="sm:w-[170px] shrink-0"
          >
            <option value="">Todos os status</option>
            {EDITORIAL_STATUSES.map((st) => (
              <option key={st} value={st}>
                {EDITORIAL_STATUS_META[st].label}
              </option>
            ))}
          </Select>

          <Select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filtrar por categoria"
            wrapperClassName="sm:w-[210px] shrink-0"
          >
            <option value="">Todas as categorias</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </Select>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={handleOpenCreate}
          disabled={categories.length === 0}
          className="shrink-0"
        >
          <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>Novo Conceito</span>
        </Button>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Nenhum conceito encontrado"
          description={
            concepts.length === 0
              ? "Comece criando o primeiro conceito ou importe uma base JSON/CSV."
              : "Ajuste a busca ou os filtros de status editorial e categoria."
          }
          action={
            concepts.length === 0 ? (
              <Button variant="primary" size="sm" onClick={handleOpenCreate}>
                <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>Criar conceito</span>
              </Button>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setQuery("");
                  setStatusFilter("");
                  setCategoryFilter("");
                }}
              >
                Limpar filtros
              </Button>
            )
          }
        />
      ) : (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
                  <th className="py-2.5 pl-4 pr-3 micro-label font-medium">
                    Conceito
                  </th>
                  <th className="py-2.5 px-3 micro-label font-medium hidden md:table-cell">
                    Categoria
                  </th>
                  <th className="py-2.5 px-3 micro-label font-medium hidden lg:table-cell">
                    Tipo & Complexidade
                  </th>
                  <th className="py-2.5 px-3 micro-label font-medium">
                    Editorial
                  </th>
                  <th className="py-2.5 px-3 micro-label font-medium hidden sm:table-cell text-right">
                    Completude
                  </th>
                  <th className="py-2.5 pl-3 pr-4 micro-label font-medium text-right">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-[var(--bg-surface-2)] transition-colors duration-150"
                  >
                    <td className="py-2.5 pl-4 pr-3 min-w-[220px] max-w-[340px]">
                      <div className="flex items-center gap-2 min-w-0">
                        <CategoryDot
                          color={item.categoryAccentColor}
                          className="md:hidden shrink-0"
                        />
                        <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                          {item.name}
                        </span>
                        {item.acronym ? (
                          <span className="font-mono text-[10.5px] text-[var(--text-muted)] shrink-0">
                            {item.acronym}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-0.5 flex flex-col gap-0.5 min-w-0">
                        {item.ptName ? (
                          <span
                            title={item.ptName}
                            className="text-[11.5px] leading-[1.35] text-[var(--text-secondary)] truncate"
                          >
                            {item.ptName}
                          </span>
                        ) : null}
                        <span
                          title={`/${item.slug}`}
                          className="font-mono text-[10.5px] leading-[1.35] text-[var(--text-muted)] truncate"
                        >
                          /{item.slug}
                        </span>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 hidden md:table-cell whitespace-nowrap">
                      <CategoryDot
                        color={item.categoryAccentColor}
                        label={item.categoryName}
                      />
                    </td>

                    <td className="py-2.5 px-3 hidden lg:table-cell whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[12px] text-[var(--text-secondary)]">
                          {CONCEPT_TYPE_META[item.conceptType].shortLabel}
                        </span>
                        <ComplexityMeter
                          complexity={item.complexity}
                          showLabel={false}
                        />
                      </div>
                    </td>

                    <td className="py-2.5 px-3 whitespace-nowrap">
                      <EditorialStatusBadge status={item.editorialStatus} />
                    </td>

                    <td className="py-2.5 px-3 hidden sm:table-cell whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-2">
                        <div
                          className="w-12 h-1.5 rounded-full bg-[var(--bg-surface-3)] overflow-hidden"
                          aria-hidden="true"
                        >
                          <div
                            className="h-full bg-[#6BA4FF]"
                            style={{ width: `${item.completenessPercentage}%` }}
                          />
                        </div>
                        <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)] w-8 text-right">
                          {item.completenessPercentage}%
                        </span>
                      </div>
                    </td>

                    <td className="py-2.5 pl-3 pr-4 whitespace-nowrap text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          href={`/conceitos/${item.slug}`}
                          aria-label={`Abrir página de ${item.name}`}
                          title="Abrir página do conceito"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-surface-3)] hover:text-[var(--text-primary)] transition-colors"
                        >
                          <ArrowUpRight size={14} strokeWidth={1.5} />
                        </Link>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleOpenEdit(item.slug)}
                          aria-label={`Editar ${item.name}`}
                          title="Editar conceito"
                          className="h-7 w-7"
                        >
                          <Pencil size={13.5} strokeWidth={1.5} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setDeleteError(null);
                            setDeletingItem(item);
                          }}
                          aria-label={`Excluir ${item.name}`}
                          title="Excluir conceito"
                          className="h-7 w-7 hover:text-[#F29BA2]"
                        >
                          <Trash2 size={13.5} strokeWidth={1.5} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-4 py-2 border-t border-[var(--border-subtle)] flex items-center justify-between font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            <span>
              Exibindo {filtered.length} de {concepts.length} conceitos
            </span>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      <ConceptFormModal
        open={formOpen}
        editingSlug={editingSlug}
        categories={categories}
        tags={tags}
        onClose={() => setFormOpen(false)}
        onSaved={async (message) => {
          await onRefresh();
          onFeedback("success", message);
        }}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        open={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={handleConfirmDelete}
        title="Excluir conceito"
        description="Esta ação remove o conceito do catálogo permanentemente."
        itemLabel={
          deletingItem
            ? `${deletingItem.name} (/${deletingItem.slug})`
            : ""
        }
        warning="Todas as relações no grafo, referências e notas pessoais vinculadas a este conceito também serão removidas."
        isDeleting={isDeleting}
        error={deleteError}
      />
    </div>
  );
}
