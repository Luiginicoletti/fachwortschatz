"use client";

import { useMemo, useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { MasteryStatus } from "@/domain/enums";

/**
 * Estado pessoal de aprendizado do visitante. Vive só no `localStorage` do
 * navegador: o corpus é público e igual para todos, mas domínio, favoritos,
 * notas e histórico de leitura pertencem a cada pessoa.
 */
export interface LearningEntry {
  mastery?: MasteryStatus;
  favorite?: boolean;
  note?: string;
  personalExamples?: string;
  noteUpdatedAt?: string;
  viewCount?: number;
  lastViewedAt?: string;
}

export type LearningEntries = Record<string, LearningEntry>;

export interface LearningNoteInput {
  note: string;
  personalExamples: string;
}

export interface LearningState {
  entries: LearningEntries;
  setMastery: (slug: string, mastery: MasteryStatus) => void;
  setFavorite: (slug: string, favorite: boolean) => void;
  toggleFavorite: (slug: string) => void;
  saveNote: (slug: string, input: LearningNoteInput) => void;
  recordView: (slug: string) => void;
  clearAll: () => void;
}

export const DEFAULT_MASTERY: MasteryStatus = "nao_estudado";

/** Remove campos no valor padrão; devolve `null` se nada sobrar para gravar. */
function compactEntry(entry: LearningEntry): LearningEntry | null {
  const compact: LearningEntry = {};
  if (entry.mastery && entry.mastery !== DEFAULT_MASTERY) {
    compact.mastery = entry.mastery;
  }
  if (entry.favorite) compact.favorite = true;
  if (entry.note) compact.note = entry.note;
  if (entry.personalExamples) {
    compact.personalExamples = entry.personalExamples;
  }
  if (compact.note || compact.personalExamples) {
    compact.noteUpdatedAt = entry.noteUpdatedAt;
  }
  if (entry.viewCount && entry.viewCount > 0) {
    compact.viewCount = entry.viewCount;
    compact.lastViewedAt = entry.lastViewedAt;
  }
  return Object.keys(compact).length > 0 ? compact : null;
}

function withEntry(
  entries: LearningEntries,
  slug: string,
  patch: LearningEntry,
): LearningEntries {
  const next = { ...entries };
  const compact = compactEntry({ ...entries[slug], ...patch });
  if (compact) next[slug] = compact;
  else delete next[slug];
  return next;
}

export const useLearningStore = create<LearningState>()(
  persist(
    (set) => ({
      entries: {},

      setMastery: (slug, mastery) =>
        set((state) => ({
          entries: withEntry(state.entries, slug, { mastery }),
        })),

      setFavorite: (slug, favorite) =>
        set((state) => ({
          entries: withEntry(state.entries, slug, { favorite }),
        })),

      toggleFavorite: (slug) =>
        set((state) => ({
          entries: withEntry(state.entries, slug, {
            favorite: !state.entries[slug]?.favorite,
          }),
        })),

      saveNote: (slug, input) =>
        set((state) => ({
          entries: withEntry(state.entries, slug, {
            note: input.note,
            personalExamples: input.personalExamples,
            noteUpdatedAt: new Date().toISOString(),
          }),
        })),

      recordView: (slug) =>
        set((state) => ({
          entries: withEntry(state.entries, slug, {
            viewCount: (state.entries[slug]?.viewCount ?? 0) + 1,
            lastViewedAt: new Date().toISOString(),
          }),
        })),

      clearAll: () => set({ entries: {} }),
    }),
    {
      name: "fachwortschatz-learning-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ entries: state.entries }),
    },
  ),
);

const EMPTY_ENTRIES: LearningEntries = Object.freeze({}) as LearningEntries;
const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

/**
 * Entradas pessoais seguras para hidratação: vazias no servidor e no primeiro
 * render do cliente, reais logo depois de montar. `ready` indica quando o
 * conteúdo do `localStorage` já está aplicado.
 */
export function useLearningEntries(): {
  entries: LearningEntries;
  ready: boolean;
} {
  const ready = useIsClient();
  const stored = useLearningStore((state) => state.entries);
  return { entries: ready ? stored : EMPTY_ENTRIES, ready };
}

/** Campos pessoais que o servidor devolve neutros e o cliente sobrepõe. */
export interface LearningFields {
  slug: string;
  masteryStatus: MasteryStatus;
  isFavorite: boolean;
  viewCount?: number;
  lastViewedAt?: Date | string | null;
}

export function applyLearning<T extends LearningFields>(
  item: T,
  entries: LearningEntries,
): T {
  const entry = entries[item.slug];
  const masteryStatus = entry?.mastery ?? DEFAULT_MASTERY;
  const isFavorite = Boolean(entry?.favorite);
  const viewCount = entry?.viewCount ?? 0;
  const lastViewedAt = entry?.lastViewedAt ?? null;

  const unchanged =
    item.masteryStatus === masteryStatus &&
    item.isFavorite === isFavorite &&
    (!("viewCount" in item) || item.viewCount === viewCount) &&
    (!("lastViewedAt" in item) || item.lastViewedAt === lastViewedAt);
  if (unchanged) return item;

  return {
    ...item,
    masteryStatus,
    isFavorite,
    ...("viewCount" in item ? { viewCount } : {}),
    ...("lastViewedAt" in item ? { lastViewedAt } : {}),
  };
}

/** Lista com o estado pessoal aplicado; reaproveita objetos não alterados. */
export function useLearningOverlay<T extends LearningFields>(
  items: readonly T[],
): T[] {
  const { entries } = useLearningEntries();
  return useMemo(
    () => items.map((item) => applyLearning(item, entries)),
    [items, entries],
  );
}
