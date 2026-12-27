"use client";

import { useCallback, useEffect, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { useI18n } from "@/i18n/provider";
import { usePrefersReducedMotion } from "./demos/canvas-utils";
import {
  DEMO_METADATA,
  DEMO_REGISTRY,
  isValidDemoKey,
  type DemoKey,
  type DemoLegendItem,
  type TelemetryItem,
} from "./demos";

export interface ConceptVisualDemoProps {
  demoKey?: string | null;
  conceptName: string;
}

const DEMO_METADATA_EN: Record<
  DemoKey,
  {
    algorithmLabel: string;
    interactionHint: string;
    legendLabels: string[];
  }
> = {
  "particle-system": {
    algorithmLabel: "Emission · rate × Δt",
    interactionHint: "Tap to move the emitter. Set emission to zero and watch the last particles fade.",
    legendLabels: ["Emitter", "New particle", "End of life"],
  },
  "curl-noise": {
    algorithmLabel: "u = (∂ψ/∂y, −∂ψ/∂x)",
    interactionHint: "Tap to release tracers. Show vectors and raise the frequency to compare vortex sizes.",
    legendLabels: ["Flow", "Tracers"],
  },
  advection: {
    algorithmLabel: "Semi-Lagrangian transport",
    interactionHint: "Drag to paint. Pause and step through the motion to see ink cross periodic boundaries.",
    legendLabels: ["Blue ink", "Amber ink", "Overlap"],
  },
  "glass-drops": {
    algorithmLabel: "Coalescence · r³ = r₁³ + r₂³",
    interactionHint:
      "Tap the same spot twice to merge drops. Lower the critical radius to make them slide.",
    legendLabels: [],
  },
  "poisson-disk": {
    algorithmLabel: "O(n) · r/√2 grid · k=30 candidates",
    interactionHint:
      "Click the canvas to restart sampling from a new seed point.",
    legendLabels: ["Accepted sample", "Active frontier", "Exclusion radius"],
  },
  voronoi: {
    algorithmLabel: "Exact half-plane clipping · L₂",
    interactionHint:
      "Drag any site to deform cells or click empty space to insert a new site.",
    legendLabels: ["Generator site", "Centroid", "Cell edge"],
  },
  delaunay: {
    algorithmLabel: "2D Bowyer-Watson · empty circumcircle property",
    interactionHint:
      "Click to insert vertices; hover over any triangle to inspect its circumcircle.",
    legendLabels: ["Vertex", "Circumcircle", "Circumcenter"],
  },
  "fbm-noise": {
    algorithmLabel: "2D Quintic Perlin · Marching Squares",
    interactionHint:
      "Hover over the terrain to inspect normalized elevation; adjust octaves and persistence.",
    legendLabels: ["Primary contour", "High elevation", "Secondary iso-level"],
  },
  "spring-damper": {
    algorithmLabel: "m·x'' + c·x' + k·x = 0 · RK4 sub-step",
    interactionHint:
      "Drag the mass vertically and release, or click the canvas to apply an impulse.",
    legendLabels: ["Displacement x(t)", "Equilibrium x=0", "Mass m=1.0"],
  },
  boids: {
    algorithmLabel: "Separation · Alignment · Cohesion",
    interactionHint:
      "Move the cursor over the canvas to act as an obstacle or flock attractor.",
    legendLabels: ["Agent", "Perception radius", "Cursor field"],
  },
  astar: {
    algorithmLabel: "f(n) = g(n) + h(n) · 2D grid",
    interactionHint:
      "Click and drag to draw or erase walls; drag the S (start) and G (goal) nodes.",
    legendLabels: ["Optimal path", "Explored (closed)", "Frontier (open)"],
  },
  "gerstner-waves": {
    algorithmLabel: "Circular orbits · dispersion ω = √(gk)",
    interactionHint:
      "Adjust amplitude and steepness to observe sharp crests and orbital decay with depth.",
    legendLabels: [
      "Trochoidal surface",
      "Particle + orbit",
      "Sinusoidal reference",
    ],
  },
  "sdf-raymarch": {
    algorithmLabel: "Exact signed distance · smooth union smin",
    interactionHint:
      "Move the cursor to steer the ray and drag emitter O to test new angles.",
    legendLabels: ["Safe circle d(p)", "Ray step", "Hit + normal"],
  },
  fresnel: {
    algorithmLabel: "F(θ) = F₀ + (1 − F₀)(1 − cos θ)⁵",
    interactionHint:
      "Hover over the curve to inspect grazing angle θ or select a base F₀ material.",
    legendLabels: ["F(θ) curve", "Inspected angle", "Base reflectance F₀"],
  },
};

function LegendGlyph({ item }: { item: DemoLegendItem }) {
  if (item.shape === "line") {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-[1.5px] w-3 rounded-full shrink-0"
        style={{ backgroundColor: item.color }}
      />
    );
  }
  if (item.shape === "ring") {
    return (
      <span
        aria-hidden="true"
        className="inline-block h-2.5 w-2.5 rounded-full border shrink-0"
        style={{ borderColor: item.color }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className="inline-block h-2 w-2 rounded-full shrink-0"
      style={{ backgroundColor: item.color }}
    />
  );
}

export function ConceptVisualDemo({
  demoKey,
  conceptName,
}: ConceptVisualDemoProps) {
  const { locale, t } = useI18n();
  const reducedMotion = usePrefersReducedMotion();
  const [userPlayOverride, setUserPlayOverride] = useState<boolean | null>(
    null,
  );
  const [resetSignal, setResetSignal] = useState(0);
  const [unavailable, setUnavailable] = useState<DemoKey | null>(null);
  const [telemetryState, setTelemetryState] = useState<{
    key: DemoKey;
    items: TelemetryItem[];
  } | null>(null);

  const isPlaying = userPlayOverride ?? !reducedMotion;

  const handlePlayingChange = useCallback((playing: boolean) => {
    setUserPlayOverride(playing);
  }, []);

  const handleTogglePlay = useCallback(() => {
    setUserPlayOverride((prev) => !(prev ?? !reducedMotion));
  }, [reducedMotion]);

  const handleReset = useCallback(() => {
    setResetSignal((n) => n + 1);
  }, []);

  const validKey = isValidDemoKey(demoKey) ? demoKey : null;

  // On a streamed route the browser may look for the anchor before it exists.
  useEffect(() => {
    if (validKey && window.location.hash === "#lab") {
      document.getElementById("lab")?.scrollIntoView({ behavior: "instant" });
    }
  }, [validKey]);

  const handleAvailability = useCallback(
    (ready: boolean) => setUnavailable(ready ? null : validKey),
    [validKey],
  );

  const handleTelemetry = useCallback(
    (items: TelemetryItem[]) => {
      if (!validKey) return;
      setTelemetryState({ key: validKey, items });
    },
    [validKey],
  );

  if (!validKey) {
    return null;
  }

  const baseMeta = DEMO_METADATA[validKey];
  const enOverlay = locale === "en" ? DEMO_METADATA_EN[validKey] : null;
  const algorithmLabel = enOverlay?.algorithmLabel ?? baseMeta.algorithmLabel;
  const interactionHint =
    enOverlay?.interactionHint ?? baseMeta.interactionHint;
  const legendItems: DemoLegendItem[] = baseMeta.legend.map((item, idx) => ({
    ...item,
    label: enOverlay?.legendLabels[idx] ?? item.label,
  }));

  const DemoComponent = DEMO_REGISTRY[validKey];
  const disabled = unavailable === validKey;
  const telemetry =
    telemetryState?.key === validKey ? telemetryState.items : [];

  return (
    <section
      id="lab"
      aria-label={
        locale === "en"
          ? `Interactive demonstration of ${conceptName}`
          : `Demonstração interativa de ${conceptName}`
      }
      className="w-full scroll-mt-[192px] md:scroll-mt-[120px]"
    >
      <Panel padding="none" surface={1} className="overflow-hidden">
        {/* Cabeçalho técnico minimalista */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="micro-label">{t.demos.interactiveLab}</span>
              <span
                aria-hidden="true"
                className="text-[11px] text-[var(--text-muted)]"
              >
                /
              </span>
              <span className="font-mono text-[11px] text-[var(--text-secondary)] truncate">
                {algorithmLabel}
              </span>
            </div>
            <h3 className="mt-0.5 font-mono text-[13px] font-medium tracking-[-0.01em] text-[var(--text-primary)] truncate">
              {baseMeta.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {telemetry.length > 0 ? (
              <div
                aria-live="off"
                className="hidden md:flex items-center gap-3 pr-2 mr-0.5 border-r border-[var(--border-subtle)]"
              >
                {telemetry.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-baseline gap-1 font-mono text-[11px] tabular-nums"
                  >
                    <span className="text-[var(--text-muted)]">
                      {item.label}
                    </span>
                    <span className="text-[var(--text-primary)]">
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            ) : null}

            <Button
              variant="secondary"
              size="sm"
              disabled={disabled}
              onClick={handleTogglePlay}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? t.demos.pause : t.demos.play}
              className="font-mono text-[11px]"
            >
              {isPlaying ? (
                <>
                  <Pause size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>{t.demos.pause}</span>
                </>
              ) : (
                <>
                  <Play size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>{t.demos.play}</span>
                </>
              )}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              disabled={disabled}
              onClick={handleReset}
              aria-label={t.demos.reset}
              className="font-mono text-[11px]"
            >
              <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
              <span className="hidden sm:inline">{t.demos.reset}</span>
            </Button>
          </div>
        </header>

        {/* Área do canvas + controles específicos da demo */}
        <DemoComponent
          key={validKey}
          isPlaying={isPlaying}
          onPlayingChange={handlePlayingChange}
          resetSignal={resetSignal}
          reducedMotion={reducedMotion}
          onTelemetry={handleTelemetry}
          onAvailabilityChange={handleAvailability}
        />

        {/* Rodapé com legenda de parâmetros e instrução de interação */}
        {!disabled && (
          <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3.5 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
            {legendItems.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
                {legendItems.map((item) => (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]"
                  >
                    <LegendGlyph item={item} />
                    {item.label}
                  </span>
                ))}
              </div>
            )}

            <p className="text-[11px] text-[var(--text-muted)] leading-[1.4]">
              {reducedMotion && !isPlaying
                ? `${t.demos.reducedMotionNotice} `
                : ""}
              {interactionHint}
            </p>
          </footer>
        )}
      </Panel>
    </section>
  );
}
