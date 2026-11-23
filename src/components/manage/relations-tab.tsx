"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Link2, Loader2, Search, Trash2 } from "lucide-react";
import { CategoryDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel, Input, Select } from "@/components/ui/input";
import type { EnrichedRelation } from "@/db/repositories/relations.repo";
import {
  RELATION_TYPES,
  RELATION_TYPE_META,
  type RelationType,
} from "@/domain/enums";
import type { ConceptListItem } from "@/domain/types";
import { ConfirmDeleteModal } from "./confirm-delete-modal";
import { extractApiError } from "./helpers";

export interface RelationsTabProps {
  relations: EnrichedRelation[];
  concepts: ConceptListItem[];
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

export function RelationsTab({
  relations,
  concepts,
  onRefresh,
  onFeedback,
}: RelationsTabProps) {
  const [sourceConceptId, setSourceConceptId] = useState("");
  const [relationType, setRelationType] = useState<RelationType>("used_with");
  const [targetConceptId, setTargetConceptId] = useState("");
  const [description, setDescription] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [typeFilter, setTypeFilter] = useState<RelationType | "">("");
  const [searchQuery, setSearchQuery] = useState("");

  const [deleting, setDeleting] = useState<EnrichedRelation | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const sortedConcepts = useMemo(
    () => [...concepts].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")),
    [concepts],
  );

  const filteredRelations = useMemo(() => {
    const q = normalize(searchQuery);
    return relations.filter((rel) => {
      if (typeFilter && rel.relationType !== typeFilter) return false;
      if (!q) return true;
      const hay = normalize(
        `${rel.source.name} ${rel.target.name} ${rel.description} ${RELATION_TYPE_META[rel.relationType].label}`,
      );
      return hay.includes(q);
    });
  }, [relations, typeFilter, searchQuery]);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (!sourceConceptId || !targetConceptId) {
      setFormError("Selecione os conceitos de origem e destino.");
      return;
    }
    if (sourceConceptId === targetConceptId) {
      setFormError("Origem e destino devem ser conceitos diferentes.");
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch("/api/relations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceConceptId,
          targetConceptId,
          relationType,
          description: description.trim(),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractApiError(data, "Não foi possível criar a relação."),
        );
      }

      setSourceConceptId("");
      setTargetConceptId("");
      setDescription("");
      await onRefresh();
      onFeedback("success", "Relação adicionada ao grafo de conhecimento.");
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Erro ao criar relação.",
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const response = await fetch(
        `/api/relations/${encodeURIComponent(deleting.id)}`,
        { method: "DELETE" },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractApiError(data, "Não foi possível excluir a relação."),
        );
      }

      setDeleting(null);
      await onRefresh();
      onFeedback("success", "Relação removida do grafo.");
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Erro ao excluir relação.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Quick Connect Form */}
      <section
        aria-labelledby="connect-relation-heading"
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Link2
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-[var(--text-muted)]"
            />
            <h2
              id="connect-relation-heading"
              className="text-[13.5px] font-medium text-[var(--text-primary)]"
            >
              Conectar Conceitos no Grafo
            </h2>
          </div>
          <span className="font-mono text-[11px] text-[var(--text-muted)]">
            {relationType === "prerequisite"
              ? "Semântica: Origem é pré-requisito para Destino"
              : "Aresta direcional tipada"}
          </span>
        </div>

        <form onSubmit={handleCreate} className="space-y-3">
          {formError ? (
            <div
              role="alert"
              className="rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-[12px] text-[#F29BA2]"
            >
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-4">
              <FieldLabel htmlFor="rel-source" required>
                Conceito de origem
              </FieldLabel>
              <Select
                id="rel-source"
                value={sourceConceptId}
                onChange={(e) => setSourceConceptId(e.target.value)}
                required
              >
                <option value="">Selecionar origem...</option>
                {sortedConcepts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.categoryName})
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-3">
              <FieldLabel htmlFor="rel-type" required>
                Tipo de relação
              </FieldLabel>
              <Select
                id="rel-type"
                value={relationType}
                onChange={(e) =>
                  setRelationType(e.target.value as RelationType)
                }
              >
                {RELATION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {RELATION_TYPE_META[type].label} ({type})
                  </option>
                ))}
              </Select>
            </div>

            <div className="md:col-span-5">
              <FieldLabel htmlFor="rel-target" required>
                Conceito de destino
              </FieldLabel>
              <Select
                id="rel-target"
                value={targetConceptId}
                onChange={(e) => setTargetConceptId(e.target.value)}
                required
              >
                <option value="">Selecionar destino...</option>
                {sortedConcepts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.categoryName})
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
            <div className="flex-1 min-w-0">
              <FieldLabel htmlFor="rel-desc">
                Descrição técnica da relação
              </FieldLabel>
              <Input
                id="rel-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Ex.: fBM soma múltiplas oitavas de Perlin Noise para criar relevo multi-escala."
              />
            </div>

            <Button
              variant="primary"
              size="md"
              type="submit"
              disabled={isCreating || concepts.length < 2}
              className="shrink-0"
            >
              {isCreating ? (
                <Loader2 size={13} className="animate-spin" aria-hidden="true" />
              ) : (
                <Link2 size={13.5} strokeWidth={1.5} aria-hidden="true" />
              )}
              <span>Conectar</span>
            </Button>
          </div>
        </form>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setTypeFilter("")}
            aria-pressed={typeFilter === ""}
            className={cn(
              "h-7 px-2.5 rounded-md text-[12px] border cursor-pointer transition-colors",
              typeFilter === ""
                ? "bg-[var(--bg-surface-3)] border-[var(--border-default)] text-[var(--text-primary)] font-medium"
                : "bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]",
            )}
          >
            Todas ({relations.length})
          </button>

          {RELATION_TYPES.map((type) => {
            const meta = RELATION_TYPE_META[type];
            const count = relations.filter(
              (r) => r.relationType === type,
            ).length;
            const active = typeFilter === type;
            return (
              <button
                key={type}
                type="button"
                onClick={() => setTypeFilter(active ? "" : type)}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[12px] border cursor-pointer transition-colors",
                  active
                    ? "bg-[var(--bg-surface-3)] border-[var(--border-strong)] text-[var(--text-primary)] font-medium"
                    : "bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]",
                )}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: meta.color }}
                  aria-hidden="true"
                />
                <span>{meta.label}</span>
                <span className="font-mono text-[10.5px] tabular-nums text-[var(--text-muted)]">
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative md:w-[260px] shrink-0">
          <Search
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar relações..."
            aria-label="Filtrar relações por conceito ou descrição"
            className="pl-8"
          />
        </div>
      </div>

      {/* Relations List */}
      {filteredRelations.length === 0 ? (
        <EmptyState
          title="Nenhuma relação encontrada"
          description="Conecte dois conceitos acima ou limpe o filtro de tipo."
        />
      ) : (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)]">
                  <th className="py-2.5 pl-4 pr-3 micro-label font-medium">
                    Origem → Destino
                  </th>
                  <th className="py-2.5 px-3 micro-label font-medium">Tipo</th>
                  <th className="py-2.5 px-3 micro-label font-medium hidden md:table-cell">
                    Descrição
                  </th>
                  <th className="py-2.5 pl-3 pr-4 micro-label font-medium text-right">
                    Ação
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredRelations.map((rel) => {
                  const meta = RELATION_TYPE_META[rel.relationType];
                  return (
                    <tr
                      key={rel.id}
                      className="hover:bg-[var(--bg-surface-2)] transition-colors duration-150"
                    >
                      <td className="py-2.5 pl-4 pr-3 min-w-[260px]">
                        <div className="flex flex-wrap items-center gap-1.5 text-[13px]">
                          <Link
                            href={`/conceitos/${rel.source.slug}`}
                            className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] hover:text-[var(--accent-tech)] transition-colors"
                          >
                            <CategoryDot
                              color={rel.source.categoryAccentColor}
                            />
                            <span>{rel.source.name}</span>
                          </Link>
                          <ArrowRight
                            size={12}
                            strokeWidth={1.5}
                            aria-hidden="true"
                            className="text-[var(--text-muted)] shrink-0"
                          />
                          <Link
                            href={`/conceitos/${rel.target.slug}`}
                            className="inline-flex items-center gap-1.5 font-medium text-[var(--text-primary)] hover:text-[var(--accent-tech)] transition-colors"
                          >
                            <CategoryDot
                              color={rel.target.categoryAccentColor}
                            />
                            <span>{rel.target.name}</span>
                          </Link>
                        </div>
                        {rel.description ? (
                          <p className="md:hidden mt-1 text-[12px] text-[var(--text-secondary)]">
                            {rel.description}
                          </p>
                        ) : null}
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] font-mono text-[11px] text-[var(--text-secondary)]">
                          <span
                            className="h-1.5 w-1.5 rounded-full shrink-0"
                            style={{ backgroundColor: meta.color }}
                            aria-hidden="true"
                          />
                          <span>{meta.label}</span>
                        </span>
                      </td>

                      <td className="py-2.5 px-3 hidden md:table-cell text-[12px] text-[var(--text-secondary)] max-w-[420px]">
                        {rel.description || (
                          <span className="text-[var(--text-muted)]">—</span>
                        )}
                      </td>

                      <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleting(rel);
                          }}
                          aria-label={`Excluir relação ${rel.source.name} para ${rel.target.name}`}
                          title="Excluir relação"
                          className="h-7 w-7 hover:text-[#F29BA2]"
                        >
                          <Trash2 size={13.5} strokeWidth={1.5} />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-2 border-t border-[var(--border-subtle)] font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
            Exibindo {filteredRelations.length} de {relations.length} relações
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
        title="Excluir relação"
        description="A aresta será removida do grafo de conhecimento e do Prompt Builder."
        itemLabel={
          deleting
            ? `${deleting.source.name} → [${RELATION_TYPE_META[deleting.relationType].label}] → ${deleting.target.name}`
            : ""
        }
        isDeleting={isDeleting}
        error={deleteError}
      />
    </div>
  );
}
