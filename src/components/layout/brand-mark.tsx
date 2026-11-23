import { cn } from "@/components/ui/cn";

export interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export function BrandMark({ compact = false, className }: BrandMarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <span
        className="inline-flex h-6 w-6 items-center justify-center rounded bg-[var(--bg-surface-2)] border border-[var(--border-default)] shrink-0"
        aria-hidden="true"
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Left architectural bracket */}
          <path
            d="M4.25 2.75H2.5V13.25H4.25"
            stroke="#747C8C"
            strokeWidth="1.25"
            strokeLinecap="square"
          />
          {/* Right architectural bracket */}
          <path
            d="M11.75 2.75H13.5V13.25H11.75"
            stroke="#747C8C"
            strokeWidth="1.25"
            strokeLinecap="square"
          />
          {/* Geometric lowercase f */}
          <path
            d="M10.25 4.25H8.65C7.85 4.25 7.45 4.68 7.45 5.45V12.25"
            stroke="#F1F3F7"
            strokeWidth="1.45"
            strokeLinecap="square"
          />
          <path
            d="M5.9 7.75H9.65"
            stroke="#6BA4FF"
            strokeWidth="1.45"
            strokeLinecap="square"
          />
        </svg>
      </span>
      {!compact ? (
        <span className="font-mono text-[13.5px] font-medium tracking-[-0.03em] text-[var(--text-primary)] leading-none">
          fachwortschatz
        </span>
      ) : null}
    </span>
  );
}
