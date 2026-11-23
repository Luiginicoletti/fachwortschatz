import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

export interface PanelProps extends HTMLAttributes<HTMLDivElement> {
  padding?: "none" | "sm" | "md";
  surface?: 1 | 2;
  interactive?: boolean;
}

const PADDING_CLASSES = {
  none: "",
  sm: "p-3",
  md: "p-4",
} as const;

export function Panel({
  padding = "md",
  surface = 1,
  interactive = false,
  className,
  children,
  ...props
}: PanelProps) {
  return (
    <div
      className={cn(
        "rounded-lg border border-[var(--border-subtle)]",
        surface === 1 ? "bg-[var(--bg-surface-1)]" : "bg-[var(--bg-surface-2)]",
        interactive &&
          "transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)] hover:border-[var(--border-default)] hover:bg-[var(--bg-surface-2)]",
        PADDING_CLASSES[padding],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface SectionHeaderProps {
  title: string;
  eyebrow?: string;
  description?: string;
  action?: ReactNode;
  bordered?: boolean;
  className?: string;
}

export function SectionHeader({
  title,
  eyebrow,
  description,
  action,
  bordered = false,
  className,
}: SectionHeaderProps) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4",
        bordered && "pb-3 border-b border-[var(--border-subtle)]",
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow ? <p className="micro-label mb-1">{eyebrow}</p> : null}
        <h2 className="text-[16px] font-medium tracking-[-0.015em] leading-[1.35] text-[var(--text-primary)]">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 text-[13px] leading-[1.5] text-[var(--text-secondary)] max-w-[68ch]">
            {description}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0 flex items-center gap-2">{action}</div> : null}
    </div>
  );
}
