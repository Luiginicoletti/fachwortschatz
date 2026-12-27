"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Rascunho da revisão humana dos conceitos "Em Validação". Vive só no
 * `localStorage`: o resultado é copiado daqui e aplicado ao corpus à mão.
 */
export type ReviewVerdict = "ok" | "problema";

export interface ReviewEntry {
  verdict: ReviewVerdict;
  note?: string;
}

export type ReviewEntries = Record<string, ReviewEntry>;

export interface ReviewState {
  active: boolean;
  pendingOnly: boolean;
  entries: ReviewEntries;
  toggleActive: () => void;
  togglePendingOnly: () => void;
  toggleVerdict: (slug: string, verdict: ReviewVerdict) => void;
  setNote: (slug: string, note: string) => void;
}

export const useReviewStore = create<ReviewState>()(
  persist(
    (set) => ({
      active: false,
      pendingOnly: false,
      entries: {},

      toggleActive: () => set((state) => ({ active: !state.active })),

      togglePendingOnly: () =>
        set((state) => ({ pendingOnly: !state.pendingOnly })),

      toggleVerdict: (slug, verdict) =>
        set((state) => {
          const entries = { ...state.entries };
          if (entries[slug]?.verdict === verdict) delete entries[slug];
          else entries[slug] = { verdict };
          return { entries };
        }),

      setNote: (slug, note) =>
        set((state) => {
          const entry = state.entries[slug];
          if (!entry) return state;
          return { entries: { ...state.entries, [slug]: { ...entry, note } } };
        }),
    }),
    {
      name: "fachwortschatz-review-v1",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

/** Texto para colar em uma mensagem ou issue com o resultado da revisão. */
export function formatReview(entries: ReviewEntries): string {
  const all = Object.entries(entries).sort(([a], [b]) => a.localeCompare(b));
  const approved = all.filter(([, entry]) => entry.verdict === "ok");
  const flagged = all.filter(([, entry]) => entry.verdict === "problema");
  return [
    `Revisão: ${approved.length} ok, ${flagged.length} com problema`,
    "",
    `OK: ${approved.map(([slug]) => slug).join(", ") || "nenhum"}`,
    "",
    "Com problema:",
    ...(flagged.length > 0
      ? flagged.map(([slug, { note }]) =>
          note?.trim() ? `- ${slug}: ${note.trim()}` : `- ${slug}`,
        )
      : ["nenhum"]),
  ].join("\n");
}
