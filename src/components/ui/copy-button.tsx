"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { Button, type ButtonSize, type ButtonVariant } from "./button";
import { cn } from "./cn";

export interface CopyButtonProps {
  text: string;
  label?: string;
  copiedLabel?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  ariaLabel?: string;
  className?: string;
}

export function CopyButton({
  text,
  label,
  copiedLabel,
  variant = "secondary",
  size = "sm",
  ariaLabel,
  className,
}: CopyButtonProps) {
  const { locale, t } = useI18n();
  const resolvedLabel = label ?? t.common.copy;
  const resolvedCopiedLabel = copiedLabel ?? t.common.copied;

  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleCopy = useCallback(async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand("copy");
        document.body.removeChild(textarea);
      }

      setCopied(true);
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1800);
    } catch {
      setCopied(false);
    }
  }, [text]);

  const isIconOnly = size === "icon";

  return (
    <>
      <Button
        variant={variant}
        size={size}
        onClick={handleCopy}
        aria-label={ariaLabel ?? (copied ? resolvedCopiedLabel : resolvedLabel)}
        className={cn(
          copied && "border-[rgba(56,185,126,0.35)] text-[#38B97E]",
          className,
        )}
      >
        {copied ? (
          <Check size={14} strokeWidth={1.75} aria-hidden="true" />
        ) : (
          <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
        )}
        {!isIconOnly ? (
          <span>{copied ? resolvedCopiedLabel : resolvedLabel}</span>
        ) : null}
      </Button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied
          ? locale === "en"
            ? "Content copied to clipboard."
            : "Conteúdo copiado para a área de transferência."
          : ""}
      </span>
    </>
  );
}
