"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Droplets,
  Flag,
  Flame,
  Mountain,
  Sparkles,
  Sprout,
  Sun,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useI18n } from "@/i18n/provider";
import type { Stage } from "./biomes/stage";
import type { BiomeKey } from "./biomes/types";

export interface ElementCardData {
  key: BiomeKey;
  tagSlug: string;
  conceptCount: number;
}

export interface ElementGridProps {
  elements: ElementCardData[];
  /** Mostra as técnicas do elemento sem sair da página. */
  onSelect: (tagSlug: string) => void;
}

const FALLBACK_ICONS: Record<BiomeKey, LucideIcon> = {
  water: Droplets,
  fire: Flame,
  terrain: Mountain,
  grass: Sprout,
  crowd: Users,
  cloth: Flag,
  light: Sun,
  particles: Sparkles,
};

export function ElementGrid({ elements, onSelect }: ElementGridProps) {
  const { t } = useI18n();
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRefs = useRef<Map<BiomeKey, HTMLAnchorElement>>(new Map());
  const [sceneReady, setSceneReady] = useState(false);
  // Cada navegação traz um array novo; a cena só recomeça se os cards mudarem.
  const elementKeys = elements.map((element) => element.key).join(",");

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;

    let cancelled = false;
    let stage: Stage | null = null;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    // O three.js só é baixado no cliente, depois que os cards já estão na tela.
    import("./biomes/stage")
      .then(({ createStage }) => {
        if (cancelled) return;
        const cards = elementKeys.split(",").flatMap((value) => {
          const key = value as BiomeKey;
          const node = cardRefs.current.get(key);
          return node ? [{ key, element: node }] : [];
        });
        stage = createStage({
          canvas,
          host,
          cards,
          reducedMotion,
          onReady: () => {
            if (!cancelled) setSceneReady(true);
          },
        });
      })
      .catch(() => {
        // Sem WebGL os cards continuam funcionando com o ícone estático.
      });

    return () => {
      cancelled = true;
      stage?.dispose();
      setSceneReady(false);
    };
  }, [elementKeys]);

  return (
    <div ref={hostRef} className="relative">
      <ul className="grid grid-cols-4 lg:grid-cols-8 gap-2 sm:gap-2.5">
        {elements.map((element) => {
          const name = t.home.elements[element.key];
          const Icon = FALLBACK_ICONS[element.key];
          const countLabel =
            element.conceptCount === 1
              ? t.home.techniqueOne
              : t.home.techniqueMany;

          return (
            <li key={element.key}>
              <Link
                ref={(node) => {
                  if (node) cardRefs.current.set(element.key, node);
                  else cardRefs.current.delete(element.key);
                }}
                href={`/biblioteca?tag=${encodeURIComponent(element.tagSlug)}`}
                onClick={(event) => {
                  // Nova aba ou janela: deixa o link seguir para a Biblioteca.
                  if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                  event.preventDefault();
                  onSelect(element.tagSlug);
                }}
                aria-label={`${t.home.openElement} ${name}: ${element.conceptCount} ${countLabel}`}
                className={cn(
                  "group relative block aspect-[3/4] rounded-lg overflow-hidden touch-manipulation",
                  "border border-[var(--border-default)] bg-[var(--bg-surface-1)]",
                  "transition-[border-color,background-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                  "hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface-2)]",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 flex items-center justify-center pb-8",
                    "text-[var(--text-muted)] transition-opacity duration-500",
                    sceneReady ? "opacity-0" : "opacity-60",
                  )}
                >
                  <Icon size={36} strokeWidth={1.25} />
                </span>

                <span className="absolute inset-x-0 bottom-0 z-10 px-0.5 pb-2 text-center sm:px-1.5 sm:pb-2.5">
                  <span className="block truncate text-[11px] sm:text-[13px] font-medium tracking-[-0.01em] leading-[1.3] text-[var(--text-primary)]">
                    {name}
                  </span>
                  <span className="hidden font-mono text-[10.5px] tabular-nums leading-[1.4] text-[var(--text-muted)] sm:block">
                    {element.conceptCount} {countLabel}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 h-full w-full",
          "transition-opacity duration-700 ease-out",
          sceneReady ? "opacity-100" : "opacity-0",
        )}
      />
    </div>
  );
}
