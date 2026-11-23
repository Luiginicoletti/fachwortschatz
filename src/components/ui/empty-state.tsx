import type { ReactNode } from "react";
import { Inbox, type LucideIcon } from "lucide-react";
import { cn } from "./cn";

export interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center px-6 py-10",
        "rounded-lg border border-dashed border-[var(--border-default)] bg-[var(--bg-surface-1)]",
        className,
      )}
    >
      <div
        className="flex h-9 w-9 items-center justify-center rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-muted)] mb-3"
        aria-hidden="true"
      >
        <Icon size={16} strokeWidth={1.5} />
      </div>
      <h3 className="text-[14px] font-medium text-[var(--text-primary)] tracking-[-0.01em]">
        {title}
      </h3>
      {description ? (
        <p className="mt-1 text-[13px] leading-[1.55] text-[var(--text-secondary)] max-w-[46ch]">
          {description}
        </p>
      ) : null}
      {action ? (
        <div className="mt-4 flex items-center justify-center gap-2">
          {action}
        </div>
      ) : null}
    </div>
  );
}
