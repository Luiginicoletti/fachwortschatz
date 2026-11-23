import type {
  InputHTMLAttributes,
  LabelHTMLAttributes,
  Ref,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "./cn";

const CONTROL_BASE = cn(
  "w-full bg-[var(--bg-surface-2)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]",
  "border border-[var(--border-default)] rounded-md",
  "text-[13px] leading-[1.45]",
  "transition-[border-color,background-color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
  "hover:border-[var(--border-strong)]",
  "focus:outline-none focus:border-[var(--border-focus)] focus:bg-[var(--bg-surface-2)]",
  "disabled:opacity-50 disabled:cursor-not-allowed",
);

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  ref?: Ref<HTMLInputElement>;
}

export function Input({ className, ref, ...props }: InputProps) {
  return (
    <input
      ref={ref}
      className={cn(CONTROL_BASE, "h-8 px-2.5", className)}
      {...props}
    />
  );
}

export interface TextareaProps
  extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  ref?: Ref<HTMLTextAreaElement>;
}

export function Textarea({ className, ref, ...props }: TextareaProps) {
  return (
    <textarea
      ref={ref}
      className={cn(
        CONTROL_BASE,
        "min-h-[84px] px-2.5 py-2 resize-y",
        className,
      )}
      {...props}
    />
  );
}

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  ref?: Ref<HTMLSelectElement>;
  wrapperClassName?: string;
}

export function Select({
  className,
  wrapperClassName,
  children,
  ref,
  ...props
}: SelectProps) {
  return (
    <div
      className={cn(
        "relative inline-flex items-center",
        wrapperClassName || "w-full",
      )}
    >
      <select
        ref={ref}
        className={cn(
          CONTROL_BASE,
          "h-8 pl-2.5 pr-8 appearance-none cursor-pointer",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={1.5}
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 text-[var(--text-muted)]"
      />
    </div>
  );
}

export interface FieldLabelProps extends LabelHTMLAttributes<HTMLLabelElement> {
  required?: boolean;
}

export function FieldLabel({
  children,
  required,
  className,
  ...props
}: FieldLabelProps) {
  return (
    <label
      className={cn(
        "block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5",
        className,
      )}
      {...props}
    >
      {children}
      {required ? (
        <span className="ml-1 text-[var(--danger)]" aria-hidden="true">
          *
        </span>
      ) : null}
    </label>
  );
}
