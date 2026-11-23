"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface PromptTrayItem {
  slug: string;
  name: string;
  categoryName?: string;
  accentColor?: string;
}

export interface WorkspaceState {
  promptTray: PromptTrayItem[];
  commandPaletteOpen: boolean;
  sidebarMobileOpen: boolean;

  addConcept: (item: PromptTrayItem) => void;
  removeConcept: (slug: string) => void;
  toggleConcept: (item: PromptTrayItem) => void;
  clearTray: () => void;
  hasConcept: (slug: string) => boolean;

  openCommandPalette: () => void;
  closeCommandPalette: () => void;
  toggleCommandPalette: () => void;
  setCommandPaletteOpen: (open: boolean) => void;

  setSidebarMobileOpen: (open: boolean) => void;
  toggleSidebarMobile: () => void;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      promptTray: [],
      commandPaletteOpen: false,
      sidebarMobileOpen: false,

      addConcept: (item) =>
        set((state) => {
          const exists = state.promptTray.some((c) => c.slug === item.slug);
          if (exists) {
            return {
              promptTray: state.promptTray.map((c) =>
                c.slug === item.slug ? { ...c, ...item } : c,
              ),
            };
          }
          return { promptTray: [...state.promptTray, item] };
        }),

      removeConcept: (slug) =>
        set((state) => ({
          promptTray: state.promptTray.filter((c) => c.slug !== slug),
        })),

      toggleConcept: (item) =>
        set((state) => {
          const exists = state.promptTray.some((c) => c.slug === item.slug);
          if (exists) {
            return {
              promptTray: state.promptTray.filter((c) => c.slug !== item.slug),
            };
          }
          return { promptTray: [...state.promptTray, item] };
        }),

      clearTray: () => set({ promptTray: [] }),

      hasConcept: (slug) => get().promptTray.some((c) => c.slug === slug),

      openCommandPalette: () => set({ commandPaletteOpen: true }),
      closeCommandPalette: () => set({ commandPaletteOpen: false }),
      toggleCommandPalette: () =>
        set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
      setCommandPaletteOpen: (open) => set({ commandPaletteOpen: open }),

      setSidebarMobileOpen: (open) => set({ sidebarMobileOpen: open }),
      toggleSidebarMobile: () =>
        set((state) => ({ sidebarMobileOpen: !state.sidebarMobileOpen })),
    }),
    {
      name: "fachwortschatz-workspace-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        promptTray: state.promptTray,
      }),
    },
  ),
);
