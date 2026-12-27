"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import type { PointerEvent as ReactPointerEvent } from "react";
import { cn } from "@/components/ui/cn";
import { CopyButton } from "@/components/ui/copy-button";
import { useI18n } from "@/i18n/provider";

const PIX_KEY = "8dd4655a-59a6-4631-b3e7-caec6c3d0c83";
const CLOSE_DELAY_MS = 220;
const SEEN_KEY = "fachwortschatz-support-seen-v1";

let seenInMemory = false;
const seenListeners = new Set<() => void>();

function subscribeSeen(listener: () => void) {
  seenListeners.add(listener);
  return () => seenListeners.delete(listener);
}

function readSeen(): boolean {
  if (seenInMemory) return true;
  try {
    return window.localStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

function markSeen() {
  if (readSeen()) return;
  seenInMemory = true;
  try {
    window.localStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Sem localStorage, vale só até recarregar a página.
  }
  seenListeners.forEach((listener) => listener());
}

function CoffeeCup({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <g stroke="#090A0D" strokeWidth="2" strokeLinejoin="round">
        <path d="M10 7.5 11.2 3h9.6L22 7.5" fill="#fff" />
        <path d="M8.2 11.5h15.6l-1.7 15.6a2.2 2.2 0 0 1-2.2 1.9h-7.8a2.2 2.2 0 0 1-2.2-1.9z" fill="#fff" />
        <rect x="6" y="7.5" width="20" height="4.5" rx="1.6" fill="#fff" />
      </g>
      <path
        d="M16 24.6c-2.9-1.9-4.3-3.4-4.3-5.2 0-1.4 1-2.4 2.2-2.4.9 0 1.7.5 2.1 1.3.4-.8 1.2-1.3 2.1-1.3 1.2 0 2.2 1 2.2 2.4 0 1.8-1.4 3.3-4.3 5.2z"
        fill="#E5484D"
      />
    </svg>
  );
}

export function SupportTab() {
  const { t } = useI18n();
  const panelId = useId();
  const rootRef = useRef<HTMLElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const open = hovered || pinned;
  const seen = useSyncExternalStore(subscribeSeen, readSeen, () => true);

  const cancelClose = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => cancelClose, [cancelClose]);

  useEffect(() => {
    if (!open) return;

    const close = () => {
      cancelClose();
      setHovered(false);
      setPinned(false);
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, cancelClose]);

  // No toque não existe hover: a aba abre e fecha só pelo clique.
  const handlePointerEnter = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cancelClose();
    setHovered(true);
    markSeen();
  };

  const handlePointerLeave = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cancelClose();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      setHovered(false);
    }, CLOSE_DELAY_MS);
  };

  return (
    <aside
      ref={rootRef}
      aria-label={t.support.label}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={cn(
        "fixed right-0 top-1/2 z-30 flex items-center -translate-y-1/2 transition-transform duration-200 ease-[var(--ease-snappy)]",
        open ? "translate-x-0" : "translate-x-[232px]",
      )}
    >
      <button
        type="button"
        aria-label={t.support.label}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => {
          setPinned((value) => !value);
          markSeen();
        }}
        className={cn(
          "flex h-[68px] w-10 shrink-0 cursor-pointer flex-col items-center justify-center gap-1 rounded-l-lg bg-[#FFDD00] text-[var(--text-inverse)] lg:h-[76px] lg:w-12",
          !seen && !open && "support-nudge",
        )}
      >
        <CoffeeCup className="h-8 w-8 lg:h-9 lg:w-9" />
        <span className="text-[10.5px] font-semibold leading-none lg:text-[11.5px]" aria-hidden="true">
          {t.support.tab}
        </span>
      </button>

      <div
        id={panelId}
        inert={!open}
        className={cn(
          "max-h-[calc(100dvh-16px)] w-[232px] overflow-y-auto rounded-l-lg border border-r-0 border-[var(--border-default)] bg-[var(--bg-surface-3)] p-4",
          open && "shadow-[0_12px_32px_rgba(0,0,0,0.45)]",
        )}
      >
        <p className="text-[14px] font-medium leading-[1.35] text-[var(--text-primary)]">
          {t.support.title}
        </p>
        <p className="mt-1 text-[12.5px] leading-[1.5] text-[var(--text-secondary)]">
          {t.support.description}
        </p>
        <Image
          src="/apoio/pix-qrcode.svg"
          alt={t.support.qrAlt}
          width={200}
          height={200}
          unoptimized
          className="mt-3 h-auto w-full rounded-md"
        />
        <p className="micro-label mt-3">{t.support.keyLabel}</p>
        <p className="mt-1 break-all font-mono text-[11px] leading-[1.5] text-[var(--text-secondary)]">
          {PIX_KEY}
        </p>
        <CopyButton
          text={PIX_KEY}
          label={t.support.copyKey}
          className="mt-3 w-full justify-center"
        />
      </div>
    </aside>
  );
}
