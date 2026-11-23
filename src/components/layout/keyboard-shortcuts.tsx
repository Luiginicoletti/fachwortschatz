"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useWorkspaceStore } from "@/store/workspace.store";

interface NavigationShortcut {
  key: string;
  href: string;
  label: string;
  description: string;
}

const CHORD_TIMEOUT_MS = 1000;

const NAVIGATION_SHORTCUTS: readonly NavigationShortcut[] = [
  {
    key: "d",
    href: "/",
    label: "Dashboard (Visão Geral)",
    description: "Painel principal e progresso",
  },
  {
    key: "e",
    href: "/explorar",
    label: "Explorar Problemas",
    description: "O que você quer construir?",
  },
  {
    key: "b",
    href: "/biblioteca",
    label: "Biblioteca de Conceitos",
    description: "Catálogo filtrável de conceitos",
  },
  {
    key: "g",
    href: "/grafo",
    label: "Grafo de Conhecimento",
    description: "Mapa interativo de relações",
  },
  {
    key: "p",
    href: "/prompt-builder",
    label: "Prompt Builder",
    description: "Construtor de instruções para IA",
  },
  {
    key: "m",
    href: "/gerenciar",
    label: "Gerenciar Base",
    description: "CRUD editorial e Import/Export",
  },
];

const NAVIGATION_BY_KEY = new Map<string, string>(
  NAVIGATION_SHORTCUTS.map((item) => [item.key, item.href]),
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

  return (
    <>
      {gArmed ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 right-4 z-40 inline-flex items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface-1)] px-2.5 py-1.5 text-[11.5px] font-mono text-[var(--text-secondary)]"
        >
          <kbd className="kbd">G</kbd>
          <span>ir para...</span>
        </div>
      ) : null}

      <Modal
        open={helpOpen}
        onClose={closeHelp}
        title="Atalhos de Teclado"
        description="Navegação rápida estilo Linear em toda a bancada do Fachwortschatz."
        size="md"
        footer={
          <div className="flex w-full items-center justify-between gap-3">
            <span className="font-mono text-[11px] text-[var(--text-muted)]">
              Ignorados automaticamente em campos de texto.
            </span>
            <Button variant="secondary" size="sm" onClick={closeHelp}>
              Fechar
            </Button>
          </div>
        }
      >
        <div className="space-y-5">
          {/* Global shortcuts */}
          <div>
            <p className="micro-label mb-2">Geral</p>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)]/50 divide-y divide-[var(--border-subtle)]">
              <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                <div>
                  <p className="text-[13px] font-medium text-[var(--text-primary)]">
                    Paleta de Comandos &amp; Busca Global
                  </p>
                  <p className="text-[11.5px] text-[var(--text-muted)]">
                    Buscar conceitos, problemas ou rotas de qualquer tela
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

              <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                <div>
                  <p className="text-[13px] font-medium text-[var(--text-primary)]">
                    Referência de Atalhos
                  </p>
                  <p className="text-[11.5px] text-[var(--text-muted)]">
                    Abrir ou fechar esta janela
                  </p>
                </div>
                <kbd className="kbd shrink-0">?</kbd>
              </div>

              <div className="flex items-center justify-between gap-4 px-3 py-2.5">
                <div>
                  <p className="text-[13px] font-medium text-[var(--text-primary)]">
                    Fechar / Cancelar
                  </p>
                  <p className="text-[11.5px] text-[var(--text-muted)]">
                    Fecha modais, Command Palette, drawers e seleção do grafo
                  </p>
                </div>
                <kbd className="kbd shrink-0">Esc</kbd>
              </div>
            </div>
          </div>

          {/* Linear-style G + key navigation */}
          <div>
            <p className="micro-label mb-2">Navegação (Sequência G + Tecla)</p>
            <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)]/50 divide-y divide-[var(--border-subtle)]">
              {NAVIGATION_SHORTCUTS.map((item) => (
                <div
                  key={item.href}
                  className="flex items-center justify-between gap-4 px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[13px] font-medium text-[var(--text-primary)] truncate">
                        {item.label}
                      </span>
                      <span className="hidden sm:inline font-mono text-[11px] text-[var(--text-muted)]">
                        {item.href}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                      {item.description}
                    </p>
                  </div>
                  <div className="inline-flex items-center gap-1 shrink-0">
                    <kbd className="kbd">G</kbd>
                    <span
                      className="font-mono text-[10px] text-[var(--text-muted)]"
                      aria-hidden="true"
                    >
                      →
                    </span>
                    <kbd className="kbd">{item.key.toUpperCase()}</kbd>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
}
