"use client";

import { useState } from "react";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CategoryIcon } from "@/components/ui/category-icon";
import { cn } from "@/components/ui/cn";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import type { Category } from "@/domain/types";
import { ConfirmDeleteModal } from "./confirm-delete-modal";
import {
  CATEGORY_COLOR_PALETTE,
  CATEGORY_ICON_OPTIONS,
  extractApiError,
  slugifyText,
} from "./helpers";

export interface CategoriesTabProps {
  categories: Category[];
  onRefresh: () => Promise<void>;
  onFeedback: (type: "success" | "error", message: string) => void;
}

interface CategoryFormState {
  name: string;
  englishName: string;
  slug: string;
  description: string;
  accentColor: string;
  icon: string;
  sortOrder: number;
}

function emptyCategoryForm(nextSortOrder: number): CategoryFormState {
  return {
    name: "",
    englishName: "",
    slug: "",
    description: "",
    accentColor: "#6BA4FF",
    icon: "Layers",
    sortOrder: nextSortOrder,
  };
}

export function CategoriesTab({
  categories,
  onRefresh,
  onFeedback,
}: CategoriesTabProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<CategoryFormState>(() =>
    emptyCategoryForm(categories.length + 1),
  );
  const [slugTouched, setSlugTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [deleting, setDeleting] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyCategoryForm(categories.length + 1));
    setSlugTouched(false);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({
      name: cat.name,
      englishName: cat.englishName,
      slug: cat.slug,
      description: cat.description,
      accentColor: cat.accentColor,
      icon: cat.icon || "Layers",
      sortOrder: cat.sortOrder,
    });
    setSlugTouched(true);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    if (form.name.trim().length < 2 || form.englishName.trim().length < 2) {
      setFormError("Informe o nome em PT-BR e em inglês (mín. 2 caracteres).");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
      setFormError("Slug inválido. Use letras minúsculas, números e hífens.");
      return;
    }
    if (!/^#[0-9a-fA-F]{6}$/.test(form.accentColor.trim())) {
      setFormError("Cor de acento deve estar no formato #RRGGBB.");
      return;
    }

    setIsSaving(true);
    try {
      const endpoint = editing
        ? `/api/categories/${encodeURIComponent(editing.id)}`
        : "/api/categories";
      const method = editing ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          englishName: form.englishName.trim(),
          slug: form.slug.trim(),
          description: form.description.trim(),
          accentColor: form.accentColor.trim(),
          icon: form.icon.trim() || "Layers",
          sortOrder: Number.isFinite(form.sortOrder) ? form.sortOrder : 0,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractApiError(data, "Não foi possível salvar a categoria."),
        );
      }

      setModalOpen(false);
      await onRefresh();
      onFeedback(
        "success",
        editing
          ? `Categoria "${form.name.trim()}" atualizada.`
          : `Categoria "${form.name.trim()}" criada na taxonomia.`,
      );
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Erro ao salvar categoria.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    setDeleteError(null);

    try {
      const response = await fetch(
        `/api/categories/${encodeURIComponent(deleting.id)}`,
        { method: "DELETE" },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractApiError(data, "Não foi possível excluir a categoria."),
        );
      }

      const removedName = deleting.name;
      setDeleting(null);
      await onRefresh();
      onFeedback("success", `Categoria "${removedName}" removida.`);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Erro ao excluir categoria.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-[14px] font-medium text-[var(--text-primary)]">
            Taxonomia de Domínios
          </h2>
          <p className="text-[12.5px] text-[var(--text-secondary)] mt-0.5">
            Expanda ou reorganize categorias diretamente no banco sem alterar o
            código da aplicação.
          </p>
        </div>

        <Button variant="primary" size="md" onClick={openCreate}>
          <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
          <span>Nova Categoria</span>
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          title="Nenhuma categoria cadastrada"
          description="Crie a primeira categoria de domínio para classificar seus conceitos técnicos."
          action={
            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>Criar categoria</span>
            </Button>
          }
        />
      ) : (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)]">
                  <th className="py-2.5 pl-4 pr-3 micro-label font-medium">
                    Categoria
                  </th>
                  <th className="py-2.5 px-3 micro-label font-medium hidden md:table-cell">
                    Slug
                  </th>
                  <th className="py-2.5 px-3 micro-label font-medium hidden lg:table-cell">
                    Descrição
                  </th>
                  <th className="py-2.5 px-3 micro-label font-medium text-right">
                    Ordem
                  </th>
                  <th className="py-2.5 px-3 micro-label font-medium text-right">
                    Conceitos
                  </th>
                  <th className="py-2.5 pl-3 pr-4 micro-label font-medium text-right">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {categories.map((cat) => (
                  <tr
                    key={cat.id}
                    className="hover:bg-[var(--bg-surface-2)] transition-colors duration-150"
                  >
                    <td className="py-2.5 pl-4 pr-3 min-w-[220px]">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="h-2 w-2 rounded-full shrink-0"
                          style={{ backgroundColor: cat.accentColor }}
                          aria-hidden="true"
                        />
                        <CategoryIcon
                          name={cat.icon}
                          size={14}
                          className="text-[var(--text-muted)] shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                            {cat.name}
                          </div>
                          <div className="text-[11.5px] text-[var(--text-muted)] truncate">
                            {cat.englishName}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 hidden md:table-cell font-mono text-[11.5px] text-[var(--text-muted)] whitespace-nowrap">
                      {cat.slug}
                    </td>

                    <td className="py-2.5 px-3 hidden lg:table-cell text-[12px] text-[var(--text-secondary)] max-w-[340px]">
                      <span className="line-clamp-1">
                        {cat.description || "—"}
                      </span>
                    </td>

                    <td className="py-2.5 px-3 text-right font-mono text-[11.5px] tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                      {cat.sortOrder}
                    </td>

                    <td className="py-2.5 px-3 text-right font-mono text-[12px] tabular-nums text-[var(--text-primary)] whitespace-nowrap">
                      {cat.conceptCount ?? 0}
                    </td>

                    <td className="py-2.5 pl-3 pr-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => openEdit(cat)}
                          aria-label={`Editar categoria ${cat.name}`}
                          title="Editar categoria"
                          className="h-7 w-7"
                        >
                          <Pencil size={13.5} strokeWidth={1.5} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setDeleteError(null);
                            setDeleting(cat);
                          }}
                          aria-label={`Excluir categoria ${cat.name}`}
                          title="Excluir categoria"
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
        </div>
      )}

      {/* Create / Edit Category Modal */}
      <Modal
        open={modalOpen}
        onClose={isSaving ? () => {} : () => setModalOpen(false)}
        title={editing ? `Editar categoria: ${editing.name}` : "Nova Categoria"}
        description="Defina nome, cor identificadora (dot 6px e nós do grafo) e ícone técnico."
        size="md"
        footer={
          <>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setModalOpen(false)}
              disabled={isSaving}
            >
              Cancelar
            </Button>
            <Button
              variant="primary"
              size="sm"
              type="submit"
              form="category-crud-form"
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 size={13} className="animate-spin" aria-hidden="true" />
              ) : null}
              <span>{editing ? "Salvar categoria" : "Criar categoria"}</span>
            </Button>
          </>
        }
      >
        <form
          id="category-crud-form"
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          {formError ? (
            <div
              role="alert"
              className="rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-[12.5px] text-[#F29BA2]"
            >
              {formError}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel htmlFor="cat-name" required>
                Nome (PT-BR)
              </FieldLabel>
              <Input
                id="cat-name"
                value={form.name}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    name: val,
                    slug: !editing && !slugTouched ? slugifyText(val) : prev.slug,
                  }));
                }}
                placeholder="Ex.: Visão Computacional"
                required
              />
            </div>

            <div>
              <FieldLabel htmlFor="cat-en-name" required>
                Nome (Inglês)
              </FieldLabel>
              <Input
                id="cat-en-name"
                value={form.englishName}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, englishName: e.target.value }))
                }
                placeholder="Ex.: Computer Vision"
                required
              />
            </div>

            <div>
              <FieldLabel htmlFor="cat-slug" required>
                Slug
              </FieldLabel>
              <Input
                id="cat-slug"
                value={form.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setForm((prev) => ({
                    ...prev,
                    slug: e.target.value.toLowerCase(),
                  }));
                }}
                placeholder="visao-computacional"
                className="font-mono text-[12px]"
                required
              />
            </div>

            <div>
              <FieldLabel htmlFor="cat-order">Ordem de exibição</FieldLabel>
              <Input
                id="cat-order"
                type="number"
                min={0}
                max={9999}
                value={form.sortOrder}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    sortOrder: Number.parseInt(e.target.value || "0", 10),
                  }))
                }
                className="font-mono text-[12px] tabular-nums"
              />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="cat-desc">Descrição</FieldLabel>
            <Textarea
              id="cat-desc"
              value={form.description}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, description: e.target.value }))
              }
              rows={2}
              placeholder="Escopo técnico e tipos de conceitos agrupados neste domínio."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <FieldLabel htmlFor="cat-color">Cor identificadora</FieldLabel>
              <div className="flex items-center gap-2">
                <span
                  className="h-8 w-8 rounded-md border border-[var(--border-default)] shrink-0"
                  style={{ backgroundColor: form.accentColor }}
                  aria-hidden="true"
                />
                <Input
                  id="cat-color"
                  value={form.accentColor}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, accentColor: e.target.value }))
                  }
                  className="font-mono text-[12px]"
                  placeholder="#6BA4FF"
                />
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {CATEGORY_COLOR_PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, accentColor: hex }))
                    }
                    aria-label={`Selecionar cor ${hex}`}
                    className={cn(
                      "h-5 w-5 rounded border cursor-pointer transition-transform",
                      form.accentColor.toLowerCase() === hex.toLowerCase()
                        ? "border-[#F1F3F7] scale-110"
                        : "border-transparent hover:scale-105",
                    )}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="cat-icon">Ícone técnico</FieldLabel>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-default)] shrink-0">
                  <CategoryIcon
                    name={form.icon}
                    size={15}
                    color={form.accentColor}
                  />
                </div>
                <Select
                  id="cat-icon"
                  value={form.icon}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, icon: e.target.value }))
                  }
                >
                  {CATEGORY_ICON_OPTIONS.map((iconName) => (
                    <option key={iconName} value={iconName}>
                      {iconName}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <ConfirmDeleteModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
        title="Excluir categoria"
        description="A categoria só pode ser removida se não houver conceitos vinculados a ela."
        itemLabel={deleting ? `${deleting.name} (${deleting.slug})` : ""}
        warning={
          deleting && (deleting.conceptCount ?? 0) > 0
            ? `Esta categoria possui ${deleting.conceptCount} conceitos vinculados. Reatribua-os antes de excluir.`
            : undefined
        }
        isDeleting={isDeleting}
        error={deleteError}
      />
    </div>
  );
}
