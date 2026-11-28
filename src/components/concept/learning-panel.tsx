"use client";

import { useCallback, useState, type KeyboardEvent } from "react";
import {
  AlertCircle,
  BookMarked,
  Check,
  Clock,
  Eye,
  Loader2,
  Save,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { FieldLabel, Textarea } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import type { ConceptDetail, ConceptNote } from "@/domain/types";
import type { Locale } from "@/i18n";
import { useI18n } from "@/i18n/provider";

export interface LearningPanelProps {
  slug: string;
  initialNote: ConceptNote | null;
  viewCount: number;
  lastViewedAt: Date | string | null;
  className?: string;
}

type SaveState = "idle" | "saving" | "saved" | "error";

function formatTimestamp(
  value: Date | string | null,
  locale: Locale,
): string | null {
  if (!value) return null;
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale === "en" ? "en-US" : "pt-BR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function LearningPanel({
  slug,
  initialNote,
  viewCount,
  lastViewedAt,
  className,
}: LearningPanelProps) {
  const { locale, t } = useI18n();

  const [content, setContent] = useState(initialNote?.content ?? "");
  const [personalExamples, setPersonalExamples] = useState(
    initialNote?.personalExamples ?? "",
  );
  const [savedSnapshot, setSavedSnapshot] = useState({
    content: initialNote?.content ?? "",
    personalExamples: initialNote?.personalExamples ?? "",
  });
  const [noteUpdatedAt, setNoteUpdatedAt] = useState<Date | string | null>(
    initialNote?.updatedAt ?? null,
  );
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isDirty =
    content !== savedSnapshot.content ||
    personalExamples !== savedSnapshot.personalExamples;

  const handleSave = useCallback(async () => {
    if (saveState === "saving") return;

    setSaveState("saving");
    setErrorMessage(null);

    try {
      const response = await fetch(
        `/api/concepts/${encodeURIComponent(slug)}/learning`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            noteContent: content,
            personalExamples,
          }),
        },
      );

      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(
          body?.error ??
            (locale === "en"
              ? "Unable to save your personal notes."
              : "Não foi possível salvar suas anotações."),
        );
      }

      const updated = (await response.json()) as ConceptDetail;
      const persistedContent = updated.note?.content ?? content;
      const persistedExamples =
        updated.note?.personalExamples ?? personalExamples;

      setContent(persistedContent);
      setPersonalExamples(persistedExamples);
      setSavedSnapshot({
        content: persistedContent,
        personalExamples: persistedExamples,
      });
      setNoteUpdatedAt(updated.note?.updatedAt ?? new Date().toISOString());
      setSaveState("saved");
    } catch (error) {
      setSaveState("error");
      setErrorMessage(
        error instanceof Error
          ? error.message
          : locale === "en"
            ? "Network error while saving notes."
            : "Erro de rede ao salvar anotações.",
      );
    }
  }, [content, locale, personalExamples, saveState, slug]);

  const handleTextareaKeyDown = useCallback(
    (event: KeyboardEvent<HTMLTextAreaElement>) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        if (isDirty) {
          void handleSave();
        }
      }
    },
    [handleSave, isDirty],
  );

  const formattedNoteUpdated = formatTimestamp(noteUpdatedAt, locale);
  const formattedLastViewed = formatTimestamp(lastViewedAt, locale);

  return (
    <Panel
      padding="none"
      surface={1}
      className={cn("overflow-hidden", className)}
      aria-labelledby="learning-panel-heading"
    >
      {/* Cabeçalho do painel de aprendizado */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 border-b border-[var(--border-subtle)]">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <BookMarked
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-[var(--text-muted)] shrink-0"
            />
            <span className="micro-label">{t.concept.learningTitle}</span>
          </div>
          <h3
            id="learning-panel-heading"
            className="mt-1 text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
          >
            {locale === "en"
              ? "Technical study notebook"
              : "Caderno técnico de estudo"}
          </h3>
        </div>

        {/* Telemetria discreta de leitura */}
        <div className="flex items-center gap-3 font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
          <span
            className="inline-flex items-center gap-1.5"
            title={`${viewCount} ${t.concept.viewCount}`}
          >
            <Eye size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>{viewCount}</span>
          </span>
          {formattedLastViewed ? (
            <span
              className="hidden sm:inline-flex items-center gap-1.5"
              title={
                locale === "en"
                  ? `Last viewed on ${formattedLastViewed}`
                  : `Último acesso em ${formattedLastViewed}`
              }
            >
              <Clock size={12} strokeWidth={1.5} aria-hidden="true" />
              <span>{formattedLastViewed}</span>
            </span>
          ) : null}
        </div>
      </div>

      {/* Formulário de anotações persistidas */}
      <div className="p-4 space-y-4">
        <div>
          <FieldLabel htmlFor="concept-personal-notes">
            {t.concept.notesLabel}
          </FieldLabel>
          <Textarea
            id="concept-personal-notes"
            value={content}
            onChange={(event) => {
              setContent(event.target.value);
              if (saveState === "saved" || saveState === "error") {
                setSaveState("idle");
              }
            }}
            onKeyDown={handleTextareaKeyDown}
            rows={4}
            placeholder={t.concept.notesPlaceholder}
            className="min-h-[108px] leading-[1.55]"
          />
        </div>

        <div>
          <FieldLabel htmlFor="concept-personal-examples">
            {t.concept.examplesLabel}
          </FieldLabel>
          <Textarea
            id="concept-personal-examples"
            value={personalExamples}
            onChange={(event) => {
              setPersonalExamples(event.target.value);
              if (saveState === "saved" || saveState === "error") {
                setSaveState("idle");
              }
            }}
            onKeyDown={handleTextareaKeyDown}
            rows={4}
            placeholder={t.concept.examplesPlaceholder}
            className="min-h-[108px] font-mono text-[12.5px] leading-[1.55]"
          />
        </div>

        {errorMessage ? (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-[12px] text-[#F29BA2]"
          >
            <AlertCircle size={14} strokeWidth={1.5} aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-[var(--border-subtle)]">
          <div
            className="flex items-center gap-2 text-[12px]"
            role="status"
            aria-live="polite"
          >
            {saveState === "saving" ? (
              <span className="inline-flex items-center gap-1.5 text-[var(--text-secondary)]">
                <Loader2
                  size={13}
                  strokeWidth={1.5}
                  className="animate-spin"
                  aria-hidden="true"
                />
                <span>{t.common.saving}</span>
              </span>
            ) : saveState === "saved" && !isDirty ? (
              <span className="inline-flex items-center gap-1.5 text-[#38B97E]">
                <Check size={13} strokeWidth={1.75} aria-hidden="true" />
                <span>{t.common.saved}</span>
              </span>
            ) : isDirty ? (
              <span className="text-[#E2A83B]">
                {locale === "en" ? "Unsaved changes" : "Alterações não salvas"}
              </span>
            ) : formattedNoteUpdated ? (
              <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                {locale === "en"
                  ? `Saved on ${formattedNoteUpdated}`
                  : `Salvo em ${formattedNoteUpdated}`}
              </span>
            ) : (
              <span className="text-[var(--text-muted)]">
                {locale === "en" ? (
                  <>
                    Shortcut <kbd className="kbd">⌘S</kbd> to save
                  </>
                ) : (
                  <>
                    Atalho <kbd className="kbd">⌘S</kbd> para salvar
                  </>
                )}
              </span>
            )}
          </div>

          <Button
            variant={isDirty ? "primary" : "secondary"}
            size="sm"
            onClick={() => void handleSave()}
            disabled={!isDirty || saveState === "saving"}
          >
            <Save size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>{t.concept.saveNotes}</span>
          </Button>
        </div>
      </div>
    </Panel>
  );
}
