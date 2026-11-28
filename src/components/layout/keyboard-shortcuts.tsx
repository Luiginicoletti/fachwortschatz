"use client";

import { IS_READ_ONLY } from "@/domain/read-only";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useI18n } from "@/i18n/provider";
import { useWorkspaceStore } from "@/store/workspace.store";

interface NavigationShortcut {
  id: string;
  key: string;
  href: string;
}

const CHORD_TIMEOUT_MS = 1000;

const NAVIGATION_ROUTES: readonly NavigationShortcut[] = [
  { id: "goHome", key: "h", href: "/" },
  { id: "goDashboard", key: "d", href: "/painel" },
  { id: "goExplorer", key: "e", href: "/explorar" },
  { id: "goLibrary", key: "b", href: "/biblioteca" },
  { id: "goGraph", key: "g", href: "/grafo" },
  { id: "goPromptBuilder", key: "p", href: "/prompt-builder" },
  { id: "goManage", key: "m", href: "/gerenciar" },
];

const NAVIGATION_BY_KEY = new Map<string, string>(
  NAVIGATION_ROUTES.filter(
    (item) => !(IS_READ_ONLY && item.href === "/gerenciar"),
  ).map((item) => [item.key, item.href]),
);

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  const tagName = target.tagName;
  if (
    tagName === "INPUT" ||
    tagName === "TEXTAREA" ||
    tagName === "SELECT" ||
    target.isContentEditable
  ) {
    return true;
  }

  return (
    target.closest(
      'input, textarea, select, [contenteditable="true"], [contenteditable=""], [role="textbox"]',
    ) !== null
  );
}

export function KeyboardShortcuts() {
  const router = useRouter();
  const { locale, t } = useI18n();
  const isEn = locale === "en";
  const commandPaletteOpen = useWorkspaceStore(
    (state) => state.commandPaletteOpen,
  );
  const sidebarMobileOpen = useWorkspaceStore(
    (state) => state.sidebarMobileOpen,
  );

  const [helpOpen, setHelpOpen] = useState(false);
  const [gArmed, setGArmed] = useState(false);

  const gArmedRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  const shortcutById = useMemo(() => {
    const map = new Map<string, (typeof t.shortcuts.items)[number]>();
    for (const item of t.shortcuts.items) {
      if (IS_READ_ONLY && item.id === "goManage") continue;
      map.set(item.id, item);
    }
    return map;
  }, [t]);

  const disarmChord = useCallback(() => {
    gArmedRef.current = false;
    setGArmed(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const closeHelp = useCallback(() => {
    setHelpOpen(false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing) {
        return;
      }

      if (isEditableElement(event.target)) {
        if (gArmedRef.current) {
          disarmChord();
        }
        return;
      }

      if (commandPaletteOpen || sidebarMobileOpen) {
        if (gArmedRef.current) {
          disarmChord();
        }
        return;
      }

      // If another dialog is open (e.g. CRUD modal), do not hijack shortcuts
      if (!helpOpen && document.querySelector('[role="dialog"]')) {
        if (gArmedRef.current) {
          disarmChord();
        }
        return;
      }

      // "?" opens/toggles the keyboard shortcuts modal
      if (
        event.key === "?" &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey
      ) {
        event.preventDefault();
        disarmChord();
        setHelpOpen((prev) => !prev);
        return;
      }

      // When help modal is open, let Modal handle Escape and ignore navigation chords
      if (helpOpen) {
        return;
      }

      // Ignore any modified keystrokes for Linear-style "g <key>" navigation
      if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) {
        if (gArmedRef.current) {
          disarmChord();
        }
        return;
      }

      const key = event.key.toLowerCase();

      if (gArmedRef.current) {
        const targetHref = NAVIGATION_BY_KEY.get(key);
        disarmChord();
        if (targetHref) {
          event.preventDefault();
          router.push(targetHref);
        }
        return;
      }

      if (key === "g") {
        gArmedRef.current = true;
        setGArmed(true);
        timerRef.current = window.setTimeout(() => {
          gArmedRef.current = false;
          setGArmed(false);
          timerRef.current = null;
        }, CHORD_TIMEOUT_MS);
      }
    };

    const handleWindowBlur = () => {
      if (gArmedRef.current) {
        disarmChord();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("blur", handleWindowBlur);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [commandPaletteOpen, sidebarMobileOpen, helpOpen, router, disarmChord]);

  const cmdKItem = shortcutById.get("cmdK");
  const helpItem = shortcutById.get("help");
  const escapeItem = shortcutById.get("escape");

  return (
    <>
      {gArmed ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface-1)] px-2.5 py-1.5 text-[11.5px] font-mono text-[var(--text-secondary)]"
        >
          <kbd className="kbd">G</kbd>
          <span>{t.shortcuts.chordArmed}</span>
        </div>
      ) : null}

      <Modal
        open={helpOpen}
        onClose={closeHelp}
        title={t.shortcuts.title}
        description={t.shortcuts.subtitle}
        size="md"
        footer={
          <div className="flex w-full items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              {t.shortcuts.hint}
            </span>
            <Button variant="secondary" size="sm" onClick={closeHelp}>
              {t.common.close}
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Global shortcuts */}
          <div>
            <p className="micro-label mb-2">{isEn ? "General" : "Geral"}</p>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)]/50 divide-y divide-[var(--border-subtle)]">
              {cmdKItem ? (
                <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                  <div>
                    <p className="text-[13px] font-medium text-[var(--text-primary)]">
                      {cmdKItem.label}
                    </p>
                    <p className="text-[11.5px] text-[var(--text-muted)]">
                      {cmdKItem.description}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 shrink-0">
                    <kbd className="kbd">⌘</kbd>
                    <kbd className="kbd">K</kbd>
                    <span className="px-1 font-mono text-[10px] text-[var(--text-muted)]">
                      /
                    </span>
                    <kbd className="kbd">Ctrl</kbd>
                    <kbd className="kbd">K</kbd>
                  </div>
                </div>
              ) : null}

              {helpItem ? (
                <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                  <div>
                    <p className="text-[13px] font-medium text-[var(--text-primary)]">
                      {helpItem.label}
                    </p>
                    <p className="text-[11.5px] text-[var(--text-muted)]">
                      {helpItem.description}
                    </p>
                  </div>
                  <kbd className="kbd shrink-0">?</kbd>
                </div>
              ) : null}

              {escapeItem ? (
                <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                  <div>
                    <p className="text-[13px] font-medium text-[var(--text-primary)]">
                      {escapeItem.label}
                    </p>
                    <p className="text-[11.5px] text-[var(--text-muted)]">
                      {escapeItem.description}
                    </p>
                  </div>
                  <kbd className="kbd shrink-0">Esc</kbd>
                </div>
              ) : null}
            </div>
          </div>

          {/* Linear-style G + key navigation */}
          <div>
            <p className="micro-label mb-2">
              {isEn
                ? "Navigation (G + Key Chord)"
                : "Navegação (Sequência G + Tecla)"}
            </p>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)]/50 divide-y divide-[var(--border-subtle)]">
              {NAVIGATION_ROUTES.map((route) => {
                const entry = shortcutById.get(route.id);
                return (
                  <div
                    key={route.href}
                    className="flex items-center justify-between gap-4 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                          {entry?.label ?? route.href}
                        </span>
                        <span className="hidden sm:inline font-mono text-[11px] text-[var(--text-muted)]">
                          {route.href}
                        </span>
                      </div>
                      {entry?.description ? (
                        <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                          {entry.description}
                        </p>
                      ) : null}
                    </div>
                    <div className="inline-flex items-center gap-1 shrink-0">
                      <kbd className="kbd">G</kbd>
                      <span
                        className="font-mono text-[10px] text-[var(--text-muted)]"
                        aria-hidden="true"
                      >
                        →
                      </span>
                      <kbd className="kbd">{route.key.toUpperCase()}</kbd>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
