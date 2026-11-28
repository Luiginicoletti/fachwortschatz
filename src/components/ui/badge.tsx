"use client";

import type { HTMLAttributes, ReactNode } from "react";
import { Check, X } from "lucide-react";
import type {
  ComplexityLevel,
  EditorialStatus,
  MasteryStatus,
} from "@/domain/enums";
import { getEnumLabels, type Locale } from "@/i18n";
import { useI18n } from "@/i18n/provider";
import { cn } from "./cn";

export interface ComplexityMeterProps {
  complexity: ComplexityLevel;
  showLabel?: boolean;
  locale?: Locale;
  className?: string;
}

export function ComplexityMeter({
  complexity,
  showLabel = true,
  locale,
  className,
}: ComplexityMeterProps) {
  const i18n = useI18n();
  const activeLocale = locale ?? i18n.locale;
  const labels = locale ? getEnumLabels(locale) : i18n.enums;
  const meta = labels.complexity[complexity];
  const barHeights = ["h-1.5", "h-2.5", "h-3.5"] as const;
  const prefix = activeLocale === "en" ? "Complexity" : "Complexidade";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)]",
        className,
      )}
      aria-label={`${prefix}: ${meta.label}`}
      title={`${prefix}: ${meta.label}`}
    >
      <span
        className="inline-flex items-end gap-[2px] h-3.5"
        aria-hidden="true"
      >
        {[1, 2, 3].map((step, index) => {
          const active = step <= meta.level;
          return (
            <span
              key={step}
              className={cn("w-[3px] rounded-[1px]", barHeights[index])}
              style={{
                backgroundColor: active
                  ? meta.color
                  : "rgba(255, 255, 255, 0.12)",
              }}
            />
          );
        })}
      </span>
      {showLabel ? (
        <span className="leading-none text-[12px]">{meta.label}</span>
      ) : null}
    </span>
  );
}

export interface EditorialStatusBadgeProps {
  status: EditorialStatus;
  locale?: Locale;
  className?: string;
}

export function EditorialStatusBadge({
  status,
  locale,
  className,
}: EditorialStatusBadgeProps) {
  const i18n = useI18n();
  const labels = locale ? getEnumLabels(locale) : i18n.enums;
  const meta = labels.editorialStatus[status];

  return (
    <span
      title={meta.description}
      className={cn(
        "inline-flex items-center gap-1.5 h-[22px] px-2 rounded",
        "bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]",
        "text-[11px] font-medium text-[var(--text-secondary)] leading-none whitespace-nowrap",
        className,
      )}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.color }}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
}

export interface MasteryBadgeProps {
  status: MasteryStatus;
  locale?: Locale;
  className?: string;
}

export function MasteryBadge({
  status,
  locale,
  className,
}: MasteryBadgeProps) {
  const i18n = useI18n();
  const labels = locale ? getEnumLabels(locale) : i18n.enums;
  const meta = labels.masteryStatus[status];
  const isImplemented = status === "implementei";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 h-[22px] px-2 rounded",
        "bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]",
        "text-[11px] font-medium leading-none whitespace-nowrap",
        isImplemented
          ? "text-[var(--text-primary)] border-[var(--border-default)]"
          : "text-[var(--text-secondary)]",
        className,
      )}
    >
      {isImplemented ? (
        <span
          className="inline-flex items-center justify-center h-3 w-3 rounded-full bg-[#F1F3F7] text-[#090A0D] shrink-0"
          aria-hidden="true"
        >
          <Check size={9} strokeWidth={2.5} />
        </span>
      ) : (
        <span
          className="h-1.5 w-1.5 rounded-full shrink-0"
          style={{ backgroundColor: meta.color }}
          aria-hidden="true"
        />
      )}
      <span>{meta.label}</span>
    </span>
  );
}

export interface CategoryDotProps {
  color: string;
  label?: string;
  size?: "sm" | "md";
  className?: string;
}

export function CategoryDot({
  color,
  label,
  size = "sm",
  className,
}: CategoryDotProps) {
  const dotSize = size === "md" ? "h-2 w-2" : "h-1.5 w-1.5";

  if (!label) {
    return (
      <span
        className={cn("inline-block rounded-full shrink-0", dotSize, className)}
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)] min-w-0",
        className,
      )}
    >
      <span
        className={cn("inline-block rounded-full shrink-0", dotSize)}
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      <span className="truncate">{label}</span>
    </span>
  );
}

export interface TagChipProps {
  label: string;
  color?: string;
  active?: boolean;
  onClick?: () => void;
  onRemove?: () => void;
  className?: string;
}

export function TagChip({
  label,
  color,
  active = false,
  onClick,
  onRemove,
  className,
}: TagChipProps) {
  const { locale } = useI18n();
  const baseClasses = cn(
    "inline-flex items-center gap-1.5 h-[22px] px-2 rounded",
    "font-mono text-[11px] leading-none whitespace-nowrap",
    "border transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
    active
      ? "bg-[var(--accent-tech-soft)] border-[var(--accent-tech-border)] text-[var(--text-primary)]"
      : "bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)]",
    onClick && !active && "hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer",
    onClick && active && "cursor-pointer",
    className,
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={baseClasses}
      >
        {color ? (
          <span
            className="h-1.5 w-1.5 rounded-full shrink-0"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          />
        ) : null}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <span className={baseClasses}>
      {color ? (
        <span
          className="h-1.5 w-1.5 rounded-full shrink-0"
          style={{ backgroundColor: color }}
          aria-hidden="true"
        />
      ) : null}
      <span>{label}</span>
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={locale === "en" ? `Remove ${label}` : `Remover ${label}`}
          className="inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors cursor-pointer"
        >
          <X size={11} strokeWidth={1.5} />
        </button>
      ) : null}
    </span>
  );
}

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  variant?: "default" | "accent" | "subtle";
}

export function Badge({
  children,
  variant = "default",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 h-[20px] px-1.5 rounded font-mono text-[11px] leading-none tabular-nums whitespace-nowrap border",
        variant === "default" &&
          "bg-[var(--bg-surface-3)] border-[var(--border-subtle)] text-[var(--text-secondary)]",
        variant === "accent" &&
          "bg-[var(--accent-tech-soft)] border-[var(--accent-tech-border)] text-[var(--accent-tech)]",
        variant === "subtle" &&
          "bg-transparent border-[var(--border-subtle)] text-[var(--text-muted)]",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
