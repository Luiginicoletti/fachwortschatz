"use client";

import { useMemo, useState } from "react";
import { Loader2, Plus, Search, Tag as TagIcon, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { EmptyState } from "@/components/ui/empty-state";
import { FieldLabel, Input } from "@/components/ui/input";
import type { Tag } from "@/domain/types";
import { ConfirmDeleteModal } from "./confirm-delete-modal";
import {
  CATEGORY_COLOR_PALETTE,
  extractApiError,
  slugifyText,
} from "./helpers";

export interface TagsTabProps {
  tags: Tag[];
  onRefresh: () => Promise<void>;
  onFeedback: (type: "success" | "error", message: string) => void;
}

export function TagsTab({ tags, onRefresh, onFeedback }: TagsTabProps) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [color, setColor] = useState<string>("#6BA4FF");
  const [isCreating, setIsCreating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [query, setQuery] = useState("");

  const [deleting, setDeleting] = useState<Tag | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return tags;
    return tags.filter(
      (tag) =>
        tag.name.toLowerCase().includes(q) ||
        tag.slug.toLowerCase().includes(q),
    );
  }, [tags, query]);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    const trimmedSlug = slug.trim() || slugifyText(trimmedName);

    if (!trimmedName) {
      setFormError("Informe o nome da tag.");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmedSlug)) {
      setFormError("Slug inválido. Use letras minúsculas, números e hífens.");
      return;
    }

    setIsCreating(true);
    try {
      const response = await fetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          slug: trimmedSlug,
          color,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(extractApiError(data, "Não foi possível criar a tag."));
      }

      setName("");
      setSlug("");
      setSlugTouched(false);
      await onRefresh();
      onFeedback("success", `Tag "${trimmedName}" criada.`);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erro ao criar tag.");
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
        `/api/tags/${encodeURIComponent(deleting.id)}`,
        { method: "DELETE" },
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractApiError(data, "Não foi possível excluir a tag."),
        );
      }

      const deletedName = deleting.name;
      setDeleting(null);
      await onRefresh();
      onFeedback("success", `Tag "${deletedName}" excluída.`);
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : "Erro ao excluir tag.",
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Inline Create Form */}
      <section
        aria-labelledby="create-tag-heading"
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4"
      >
        <div className="flex items-center gap-2 mb-3">
          <TagIcon
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="text-[var(--text-muted)]"
          />
          <h2
            id="create-tag-heading"
            className="text-[13.5px] font-medium text-[var(--text-primary)]"
          >
            Nova Tag Transversal
          </h2>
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

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
            <div className="sm:col-span-4">
              <FieldLabel htmlFor="tag-name" required>
                Nome
              </FieldLabel>
              <Input
                id="tag-name"
                value={name}
                onChange={(e) => {
                  const val = e.target.value;
                  setName(val);
                  if (!slugTouched) setSlug(slugifyText(val));
                }}
                placeholder="Ex.: tempo-real, gpu-driven"
                required
              />
            </div>

            <div className="sm:col-span-4">
              <FieldLabel htmlFor="tag-slug" required>
                Slug
              </FieldLabel>
              <Input
                id="tag-slug"
                value={slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  setSlug(e.target.value.toLowerCase());
                }}
                placeholder="tempo-real"
                className="font-mono text-[12px]"
                required
              />
            </div>

            <div className="sm:col-span-4 flex items-end gap-2">
              <div className="flex-1 min-w-0">
                <FieldLabel htmlFor="tag-color">Cor</FieldLabel>
                <div className="flex items-center gap-2">
                  <span
                    className="h-8 w-8 rounded-md border border-[var(--border-default)] shrink-0"
                    style={{ backgroundColor: color }}
                    aria-hidden="true"
                  />
                  <Input
                    id="tag-color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="font-mono text-[12px]"
                    placeholder="#6BA4FF"
                  />
                </div>
              </div>

              <Button
                variant="primary"
                size="md"
                type="submit"
                disabled={isCreating}
                className="shrink-0"
              >
                {isCreating ? (
                  <Loader2
                    size={13}
                    className="animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <Plus size={14} strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>Criar</span>
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {CATEGORY_COLOR_PALETTE.slice(0, 10).map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setColor(hex)}
                aria-label={`Cor ${hex}`}
                className={cn(
                  "h-4 w-4 rounded border cursor-pointer transition-transform",
                  color.toLowerCase() === hex.toLowerCase()
                    ? "border-[#F1F3F7] scale-110"
                    : "border-transparent hover:scale-105",
                )}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </form>
      </section>

      {/* Search */}
      <div className="flex items-center justify-between gap-3">
        <div className="relative flex-1 max-w-[320px]">
          <Search
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar tags..."
            aria-label="Filtrar tags cadastradas"
            className="pl-8"
          />
        </div>
        <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
          {filtered.length} de {tags.length} tags
        </span>
      </div>

      {/* Compact Tag List */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Nenhuma tag encontrada"
          description="Crie tags transversais para cruzar conceitos de diferentes domínios."
        />
      ) : (
        <div className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] divide-y divide-[var(--border-subtle)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((tag) => (
              <div
                key={tag.id}
                className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-r border-[var(--border-subtle)] hover:bg-[var(--bg-surface-2)] transition-colors"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-2 w-2 rounded-full shrink-0"
                    style={{ backgroundColor: tag.color }}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                      {tag.name}
                    </p>
                    <p className="font-mono text-[10.5px] text-[var(--text-muted)] truncate">
                      #{tag.slug}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    title="Conceitos marcados com esta tag"
                    className="font-mono text-[11px] tabular-nums px-1.5 py-0.5 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)]"
                  >
                    {tag.conceptCount ?? 0}
                  </span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setDeleteError(null);
                      setDeleting(tag);
                    }}
                    aria-label={`Excluir tag ${tag.name}`}
                    title="Excluir tag"
                    className="h-7 w-7 hover:text-[#F29BA2]"
                  >
                    <Trash2 size={13} strokeWidth={1.5} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <ConfirmDeleteModal
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleConfirmDelete}
        title="Excluir tag"
        description="A tag será desvinculada de todos os conceitos e removida do banco."
        itemLabel={deleting ? `${deleting.name} (#${deleting.slug})` : ""}
        isDeleting={isDeleting}
        error={deleteError}
      />
    </div>
  );
}
