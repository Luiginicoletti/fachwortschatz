"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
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

export function ElementGrid({ elements }: ElementGridProps) {
  const { t } = useI18n();
  const hostRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cardRefs = useRef<Map<BiomeKey, HTMLAnchorElement>>(new Map());
  const [sceneReady, setSceneReady] = useState(false);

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
        const cards = elements.flatMap((element) => {
          const node = cardRefs.current.get(element.key);
          return node ? [{ key: element.key, element: node }] : [];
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
  }, [elements]);

  return (
    <div ref={hostRef} className="relative">
      <ul className="grid grid-cols-2 lg:grid-cols-4 gap-3">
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
                aria-label={`${t.home.openElement} ${name}: ${element.conceptCount} ${countLabel}`}
                className={cn(
                  "group relative block aspect-square rounded-lg overflow-hidden touch-manipulation",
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

                <span className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 px-3 pb-2.5 sm:px-3.5 sm:pb-3">
                  <span className="min-w-0">
                    <span className="block text-[14px] sm:text-[15px] font-medium tracking-[-0.01em] leading-[1.3] text-[var(--text-primary)] truncate">
                      {name}
                    </span>
                    <span className="block font-mono text-[11px] tabular-nums leading-[1.4] text-[var(--text-muted)]">
                      {element.conceptCount} {countLabel}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="shrink-0 mb-0.5 text-[var(--text-muted)] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
                  />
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
