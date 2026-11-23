import type { ButtonHTMLAttributes, Ref } from "react";
import { cn } from "./cn";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "sm" | "md" | "icon";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  ref?: Ref<HTMLButtonElement>;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#F1F3F7] text-[#090A0D] border border-transparent font-medium hover:bg-[#DCE1EA] active:bg-[#CFD6E2]",
  secondary:
    "bg-[var(--bg-surface-2)] text-[var(--text-primary)] border border-[var(--border-default)] font-medium hover:bg-[var(--bg-surface-3)] hover:border-[var(--border-strong)]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] border border-transparent hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]",
  danger:
    "bg-[var(--danger-soft)] text-[#F29BA2] border border-[var(--danger-border)] font-medium hover:bg-[rgba(224,108,117,0.2)] hover:text-[#F8C4C8]",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-7 px-2.5 text-[12px] leading-none rounded-md gap-1.5",
  md: "h-8 px-3 text-[13px] leading-none rounded-md gap-2",
  icon: "h-8 w-8 p-0 rounded-md justify-center",
};

export function buttonVariants({
  variant = "secondary",
  size = "md",
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}): string {
  return cn(
    "inline-flex items-center justify-center shrink-0 select-none whitespace-nowrap",
    "transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
    "cursor-pointer disabled:pointer-events-none disabled:opacity-45",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className,
  );
}

export function Button({
  variant = "secondary",
  size = "md",
  type = "button",
  className,
  ref,
  ...props
}: ButtonProps) {
  return (
    <button
      ref={ref}
      type={type}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
