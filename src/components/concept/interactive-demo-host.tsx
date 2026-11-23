"use client";

import { useCallback, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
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
  const reducedMotion = usePrefersReducedMotion();
  const [userPlayOverride, setUserPlayOverride] = useState<boolean | null>(null);
  const [resetSignal, setResetSignal] = useState(0);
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

  const meta = DEMO_METADATA[validKey];
  const DemoComponent = DEMO_REGISTRY[validKey];
  const telemetry = telemetryState?.key === validKey ? telemetryState.items : [];

  return (
    <section
      aria-label={`Demonstração interativa de ${conceptName}`}
      className="w-full"
    >
      <Panel padding="none" surface={1} className="overflow-hidden">
        {/* Cabeçalho técnico minimalista */}
        <header className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-1)]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="micro-label">Laboratório interativo</span>
              <span
                aria-hidden="true"
                className="text-[11px] text-[var(--text-muted)]"
              >
                /
              </span>
              <span className="font-mono text-[11px] text-[var(--text-secondary)] truncate">
                {meta.algorithmLabel}
              </span>
            </div>
            <h3 className="mt-0.5 font-mono text-[13px] font-medium tracking-[-0.01em] text-[var(--text-primary)] truncate">
              {meta.title}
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
                    <span className="text-[var(--text-muted)]">{item.label}</span>
                    <span className="text-[var(--text-primary)]">{item.value}</span>
                  </div>
                ))}
              </div>
            ) : null}

            <Button
              variant="secondary"
              size="sm"
              onClick={handleTogglePlay}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? "Pausar simulação" : "Iniciar simulação"}
              className="font-mono text-[11px]"
            >
              {isPlaying ? (
                <>
                  <Pause size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>Pausar</span>
                </>
              ) : (
                <>
                  <Play size={13} strokeWidth={1.5} aria-hidden="true" />
                  <span>Executar</span>
                </>
              )}
            </Button>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleReset}
              aria-label="Reiniciar simulação"
              className="font-mono text-[11px]"
            >
              <RotateCcw size={13} strokeWidth={1.5} aria-hidden="true" />
              <span className="hidden sm:inline">Reset</span>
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
        />

        {/* Rodapé com legenda de parâmetros e instrução de interação */}
        <footer className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-3.5 py-2 border-t border-[var(--border-subtle)] bg-[var(--bg-canvas)]">
          <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
            {meta.legend.map((item) => (
              <span
                key={item.label}
                className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-secondary)]"
              >
                <LegendGlyph item={item} />
                {item.label}
              </span>
            ))}
          </div>

          <p className="text-[11px] text-[var(--text-muted)] leading-[1.4]">
            {reducedMotion && !isPlaying
              ? "Animação pausada por preferência de movimento reduzido. "
              : ""}
            {meta.interactionHint}
          </p>
        </footer>
      </Panel>
    </section>
  );
}
