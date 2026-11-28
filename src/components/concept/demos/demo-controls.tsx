"use client";

import type { ReactNode } from "react";
import { cn } from "@/components/ui/cn";
import { useI18n } from "@/i18n/provider";

const EN_CONTROL_LABELS: Record<string, string> = {
  Heurística: "Heuristic",
  Euclidiana: "Euclidean",
  "Raio R": "Radius R",
  "Raio r": "Radius r",
  Obstáculo: "Obstacle",
  Atrator: "Attractor",
  Pontos: "Points",
  "Circuncírculos vazios": "Empty circumcircles",
  Oitavas: "Octaves",
  Persistência: "Persistence",
  Lacunaridade: "Lacunarity",
  Água: "Water",
  Vidro: "Glass",
  Diamante: "Diamond",
  "Discos de exclusão": "Exclusion disks",
  "Passos máx": "Max steps",
  "Suavidade k": "Smoothness k",
  "Rigidez k": "Stiffness k",
  "Amortec. c": "Damping c",
  "Relaxação de Lloyd": "Lloyd relaxation",
};

function translateControlLabel(label: string, locale: "pt" | "en"): string {
  if (locale !== "en") return label;
  return EN_CONTROL_LABELS[label] ?? label;
}

export interface DemoControlBarProps {
  children: ReactNode;
  className?: string;
}

export function DemoControlBar({ children, className }: DemoControlBarProps) {
  const { t } = useI18n();
  return (
    <div
      role="region"
      aria-label={t.demos.controls.controlsTitle}
      className={cn(
        "flex flex-wrap items-center gap-x-5 gap-y-2.5 px-3.5 py-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-1)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export interface DemoSliderProps {
  id: string;
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  displayValue?: string;
  onChange: (value: number) => void;
  className?: string;
}

export function DemoSlider({
  id,
  label,
  value,
  min,
  max,
  step = 1,
  displayValue,
  onChange,
  className,
}: DemoSliderProps) {
  const { locale } = useI18n();
  const displayLabel = translateControlLabel(label, locale);
  const formatted = displayValue ?? String(value);

  return (
    <div className={cn("flex items-center gap-2.5 min-w-[168px]", className)}>
      <label
        htmlFor={id}
        className="font-mono text-[11px] text-[var(--text-secondary)] whitespace-nowrap select-none"
      >
        {displayLabel}
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className={cn(
          "h-1.5 w-24 sm:w-28 cursor-pointer appearance-none rounded-full bg-[var(--bg-surface-3)]",
          "accent-[#6BA4FF]",
          "[&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none",
          "[&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-[#F1F3F7]",
          "[&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-[#090A0D]",
          "[&::-webkit-slider-thumb]:transition-transform [&::-webkit-slider-thumb]:duration-150",
          "[&::-webkit-slider-thumb]:hover:scale-110",
          "[&::-moz-range-thumb]:h-3 [&::-moz-range-thumb]:w-3 [&::-moz-range-thumb]:rounded-full",
          "[&::-moz-range-thumb]:bg-[#F1F3F7] [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-[#090A0D]",
        )}
      />
      <span className="font-mono text-[11px] tabular-nums text-[var(--text-primary)] min-w-[42px] text-right">
        {formatted}
      </span>
    </div>
  );
}

export interface DemoToggleProps {
  label: string;
  pressed: boolean;
  onPressedChange: (pressed: boolean) => void;
  className?: string;
}

export function DemoToggle({
  label,
  pressed,
  onPressedChange,
  className,
}: DemoToggleProps) {
  const { locale } = useI18n();
  const displayLabel = translateControlLabel(label, locale);

  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onPressedChange(!pressed)}
      className={cn(
        "inline-flex items-center gap-1.5 h-6 px-2 rounded text-[11px] font-mono select-none cursor-pointer",
        "border transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
        pressed
          ? "bg-[var(--accent-tech-soft)] border-[var(--accent-tech-border)] text-[var(--text-primary)]"
          : "bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-default)] hover:text-[var(--text-primary)]",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "h-1.5 w-1.5 rounded-full transition-colors duration-150",
          pressed ? "bg-[#6BA4FF]" : "bg-[var(--text-muted)]",
        )}
      />
      {displayLabel}
    </button>
  );
}

export interface DemoSegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface DemoSegmentedProps<T extends string> {
  label: string;
  value: T;
  options: DemoSegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

export function DemoSegmented<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: DemoSegmentedProps<T>) {
  const { locale } = useI18n();
  const displayLabel = translateControlLabel(label, locale);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <span className="font-mono text-[11px] text-[var(--text-secondary)] select-none">
        {displayLabel}
      </span>
      <div
        role="group"
        aria-label={displayLabel}
        className="inline-flex items-center rounded border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-0.5"
      >
        {options.map((opt) => {
          const active = opt.value === value;
          return (
            <button
              key={opt.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(opt.value)}
              className={cn(
                "h-5 px-2 rounded-[3px] font-mono text-[11px] leading-none cursor-pointer select-none",
                "transition-[background-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                active
                  ? "bg-[var(--bg-surface-3)] text-[var(--text-primary)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
              )}
            >
              {translateControlLabel(opt.label, locale)}
            </button>
          );
        })}
      </div>
    </div>
  );
}
