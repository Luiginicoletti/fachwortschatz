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
  conceptSlug: string;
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
  "pbr-material": {
    algorithmLabel: "GGX · Smith · Schlick Fresnel",
    interactionHint:
      "Move the cursor to steer the light. Set metalness to zero and watch the reflection lose the material color.",
    legendLabels: [],
  },
  "surface-relief": {
    algorithmLabel: "Tangent space · height → offset",
    interactionHint:
      "Move the cursor to drag the light. Switch techniques at a low angle: the wall stays flat, only light and texture change.",
    legendLabels: [],
  },
  "sdf-shadow": {
    algorithmLabel: "penumbra ≈ min(d / (w·t))",
    interactionHint:
      "Move the cursor to change the sun. Increase the light size and watch shadows soften away from the object.",
    legendLabels: [],
  },
  "tone-mapping": {
    algorithmLabel: "Linear HDR × 2^EV → curve → sRGB",
    interactionHint:
      "Move the cursor to slide the divider. Raise the exposure and compare blown highlights on both sides.",
    legendLabels: ["No operator", "Chosen operator"],
  },
  lens: {
    algorithmLabel: "r′ = r(1 + k·r²) per wavelength",
    interactionHint:
      "Change one control at a time. Turn on the straight grid to see distortion near the edges.",
    legendLabels: [],
  },
  bloom: {
    algorithmLabel: "Threshold → separable blur → add",
    interactionHint:
      "Raise the threshold until only the sun glows. Turn on “Bloom only” to see the added layer.",
    legendLabels: [],
  },
  "depth-of-field": {
    algorithmLabel: "Thin lens · 72 rays per pixel",
    interactionHint:
      "Move the cursor to focus on what it points at. Open the aperture (f/1.4) and watch background lights become discs.",
    legendLabels: [],
  },
  atmosphere: {
    algorithmLabel: "Rayleigh ∝ λ⁻⁴ · Mie g = 0.80",
    interactionHint:
      "Bring the sun down to the horizon and watch the sky redden. Remove the air and only white haze remains.",
    legendLabels: [],
  },
  "light-shafts": {
    algorithmLabel: "Raymarching · Beer-Lambert · Henyey-Greenstein",
    interactionHint:
      "Move the cursor to change the sun. Lower the steps to see the noise caused by too few samples.",
    legendLabels: [],
  },
  "domain-warping": {
    algorithmLabel: "f(p + a·fbm(p + a·fbm(p)))",
    interactionHint:
      "Compare layers from 0 to 2. Move the cursor to push the pattern.",
    legendLabels: [],
  },
  iridescence: {
    algorithmLabel: "Δ = 2·n·d·cos θt",
    interactionHint:
      "Thin the film to about 20 nm: the bubble turns almost black. Thicken it and colors repeat in bands.",
    legendLabels: [],
  },
  clouds: {
    algorithmLabel: "Density raymarching · Beer-Lambert",
    interactionHint:
      "Move the cursor to drag the sun. Raise the density and watch the cloud base darken.",
    legendLabels: [],
  },
  refraction: {
    algorithmLabel: "n₁·sin θ₁ = n₂·sin θ₂",
    interactionHint:
      "Move the sphere over the city. At n = 1 it vanishes; with higher n the image flips.",
    legendLabels: [],
  },
  "inverse-kinematics": {
    algorithmLabel: "FABRIK · tip → base → tip",
    interactionHint:
      "Move the cursor to guide the tip. Use 1 iteration and watch the arm lag behind the target.",
    legendLabels: ["Target reached", "Out of reach", "Maximum reach"],
  },
  cloth: {
    algorithmLabel: "x′ = 2x − xₚᵣₑᵥ + a·Δt² · distance constraints",
    interactionHint:
      "Drag the cloth. Pull hard to tear the threads.",
    legendLabels: [],
  },
  hitstop: {
    algorithmLabel: "Game freeze · shake ∝ trauma²",
    interactionHint:
      "Click to strike. Compare the freeze at 0 and 110 ms: same animation, different weight.",
    legendLabels: [],
  },
  "catmull-rom": {
    algorithmLabel: "Knots tᵢ₊₁ = tᵢ + |Pᵢ₊₁ − Pᵢ|^α",
    interactionHint:
      "Drag the points. Bring two of them close and watch the uniform version form a loop.",
    legendLabels: ["Uniform α=0", "Centripetal α=0.5", "Chordal α=1", "Moving point"],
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
  conceptSlug,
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
          key={`${validKey}:${conceptSlug}`}
          conceptSlug={conceptSlug}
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
