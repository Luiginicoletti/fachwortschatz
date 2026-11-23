"use client";

import { AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export interface ConfirmDeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  itemLabel: string;
  warning?: string;
  confirmLabel?: string;
  isDeleting?: boolean;
  error?: string | null;
}

export function ConfirmDeleteModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  itemLabel,
  warning,
  confirmLabel = "Excluir permanentemente",
  isDeleting = false,
  error = null,
}: ConfirmDeleteModalProps) {
  return (
    <Modal
      open={open}
      onClose={isDeleting ? () => {} : onClose}
      title={title}
      description={description}
      size="sm"
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isDeleting}
          >
            Cancelar
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => void onConfirm()}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <Loader2 size={13} className="animate-spin" aria-hidden="true" />
            ) : null}
            <span>{confirmLabel}</span>
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="rounded-md border border-[var(--border-default)] bg-[var(--bg-surface-2)] px-3 py-2.5 font-mono text-[12.5px] text-[var(--text-primary)]">
          {itemLabel}
        </div>

        {warning ? (
          <div className="flex items-start gap-2 rounded-md border border-[rgba(226,168,59,0.28)] bg-[rgba(226,168,59,0.08)] px-3 py-2 text-[12px] text-[#E2A83B]">
            <AlertTriangle
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className="shrink-0 mt-0.5"
            />
            <span>{warning}</span>
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-[12px] text-[#F29BA2]"
          >
            {error}
          </div>
        ) : null}
      </div>
    </Modal>
  );
}
