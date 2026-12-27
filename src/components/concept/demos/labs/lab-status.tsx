"use client";

import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n/provider";

/** Cobre a área do canvas enquanto o lab carrega ou quando ele falha. */
export function LabStatus({
  failed,
  onRetry,
}: {
  failed: boolean;
  onRetry: () => void;
}) {
  const en = useI18n().locale === "en";
  return (
    <div
      role="status"
      className="absolute inset-0 grid place-content-center justify-items-center gap-3 bg-[var(--bg-canvas)] px-5 text-center text-sm text-[var(--text-secondary)]"
    >
      {failed ? (
        <>
          {en
            ? "The lab could not start. Check your connection and WebGL 2 support."
            : "Não foi possível iniciar o lab. Confira a conexão e o suporte a WebGL 2."}
          <Button onClick={onRetry}>
            {en ? "Try again" : "Tentar novamente"}
          </Button>
        </>
      ) : en ? (
        "Loading lab…"
      ) : (
        "Carregando lab…"
      )}
    </div>
  );
}
