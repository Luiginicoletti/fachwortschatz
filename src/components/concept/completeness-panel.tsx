"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  SearchCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/components/ui/cn";
import { Panel } from "@/components/ui/panel";
import type { CompletenessReport, CompletenessTier } from "@/domain/types";

export interface CompletenessPanelProps {
  report: CompletenessReport;
  className?: string;
}

const TIER_META: Record<
  CompletenessTier,
  { label: string; color: string; description: string }
> = {
  completo: {
    label: "Completo",
    color: "#38B97E",
    description: "Cobertura editorial pronta para referência e uso técnico.",
  },
  bom: {
    label: "Consistente",
    color: "#6BA4FF",
    description: "Base técnica sólida com poucos itens pendentes de curadoria.",
  },
  parcial: {
    label: "Parcial",
    color: "#E2A83B",
    description: "Conteúdo útil, porém requer pesquisa adicional em campos-chave.",
  },
  incompleto: {
    label: "Incompleto",
    color: "#E06C75",
    description: "Entrada inicial com lacunas relevantes pendentes de curadoria.",
  },
};

export function CompletenessPanel({
  report,
  className,
}: CompletenessPanelProps) {
  const [showFilledFields, setShowFilledFields] = useState(false);
  const tier = TIER_META[report.tier];

  return (
    <Panel
      padding="none"
      surface={1}
      className={cn("overflow-hidden", className)}
      aria-labelledby="completeness-panel-heading"
    >
      {/* Cabeçalho com percentual e status editorial */}
      <div className="px-4 py-3.5 border-b border-[var(--border-subtle)]">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <ClipboardCheck
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--text-muted)] shrink-0"
              />
              <span className="micro-label">Completude Editorial</span>
            </div>
            <h3
              id="completeness-panel-heading"
              className="mt-1 text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
            >
              Rastreabilidade de curadoria
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-secondary)]">
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: tier.color }}
                aria-hidden="true"
              />
              {tier.label}
            </span>
            <span
              className="font-mono text-[18px] font-semibold tracking-[-0.02em] tabular-nums text-[var(--text-primary)]"
              aria-label={`Completude editorial de ${report.percentage} por cento`}
            >
              {report.percentage}%
            </span>
          </div>
        </div>

        {/* Barra de progresso hairline */}
        <div
          className="mt-3 h-1.5 w-full rounded-full bg-[var(--bg-surface-3)] overflow-hidden"
          role="progressbar"
          aria-valuenow={report.percentage}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Percentual de completude editorial"
        >
          <div
            className="h-full rounded-full transition-[width] duration-150 ease-[cubic-bezier(0.2,0,0,1)]"
            style={{
              width: `${Math.max(0, Math.min(100, report.percentage))}%`,
              backgroundColor: tier.color,
            }}
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>{tier.description}</span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
            {report.filledCount}/{report.totalCount} campos preenchidos
          </span>
        </div>
      </div>

      {/* Resumo por grupo editorial */}
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50">
        <p className="micro-label mb-2.5">Cobertura por dimensão</p>
        <div className="space-y-2">
          {report.groups.map((group) => {
            const isComplete = group.percentage === 100;
            return (
              <div key={group.group} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="text-[var(--text-secondary)] truncate">
                    {group.label}
                  </span>
                  <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)] shrink-0">
                    {group.filledCount}/{group.totalCount} ·{" "}
                    <span
                      className={
                        isComplete
                          ? "text-[#38B97E]"
                          : "text-[var(--text-secondary)]"
                      }
                    >
                      {group.percentage}%
                    </span>
                  </span>
                </div>
                <div className="h-1 w-full rounded-full bg-[var(--bg-surface-2)] overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${group.percentage}%`,
                      backgroundColor: isComplete ? "#38B97E" : "#6BA4FF",
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Campos pendentes de pesquisa */}
      <div className="px-4 py-3.5 border-b border-[var(--border-subtle)]">
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <div className="flex items-center gap-1.5">
            <SearchCheck
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className={
                report.pendingCount > 0 ? "text-[#E2A83B]" : "text-[#38B97E]"
              }
            />
            <h4 className="text-[12.5px] font-medium text-[var(--text-primary)]">
              Campos pendentes de pesquisa
            </h4>
          </div>
          <Badge variant={report.pendingCount > 0 ? "default" : "subtle"}>
            {report.pendingCount}
          </Badge>
        </div>

        {report.pendingFields.length === 0 ? (
          <div className="flex items-start gap-2 rounded-md border border-[rgba(56,185,126,0.22)] bg-[rgba(56,185,126,0.06)] px-3 py-2.5">
            <CheckCircle2
              size={15}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-[#38B97E] shrink-0 mt-0.5"
            />
            <p className="text-[12.5px] leading-[1.5] text-[var(--text-secondary)]">
              Todos os {report.totalCount} critérios editoriais auditados estão
              disponíveis para este conceito.
            </p>
          </div>
        ) : (
          <ul className="space-y-2" aria-label="Lista de campos pendentes de pesquisa">
            {report.pendingFields.map((field) => (
              <li
                key={field.key}
                className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)]/70 px-3 py-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <AlertCircle
                      size={13}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="text-[#E2A83B] shrink-0"
                    />
                    <span className="text-[12.5px] font-medium text-[var(--text-primary)] truncate">
                      {field.label}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--text-muted)] shrink-0">
                    {field.groupLabel}
                  </span>
                </div>
                <p className="mt-1 text-[12px] leading-[1.45] text-[var(--text-secondary)]">
                  {field.reason}
                </p>
                <p className="mt-1 text-[11.5px] leading-[1.45] text-[var(--text-muted)]">
                  Próximo passo: {field.researchHint}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Campos disponíveis (expansível para manter densidade limpa) */}
      <div className="px-4 py-3">
        <button
          type="button"
          onClick={() => setShowFilledFields((prev) => !prev)}
          aria-expanded={showFilledFields}
          className="flex w-full items-center justify-between gap-2 text-left cursor-pointer group"
        >
          <span className="text-[12.5px] font-medium text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
            Campos disponíveis ({report.filledFields.length})
          </span>
          {showFilledFields ? (
            <ChevronUp
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-[var(--text-muted)]"
            />
          ) : (
            <ChevronDown
              size={14}
              strokeWidth={1.5}
              aria-hidden="true"
              className="text-[var(--text-muted)]"
            />
          )}
        </button>

        {showFilledFields ? (
          <ul
            className="mt-2.5 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]"
            aria-label="Lista de campos disponíveis"
          >
            {report.filledFields.map((field) => (
              <li
                key={field.key}
                className="flex items-start justify-between gap-3 py-2 text-[12px]"
              >
                <div className="flex items-start gap-2 min-w-0">
                  <CheckCircle2
                    size={13}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-[#38B97E] shrink-0 mt-0.5"
                  />
                  <div className="min-w-0">
                    <span className="text-[var(--text-primary)] font-medium">
                      {field.label}
                    </span>
                    <p className="text-[11.5px] text-[var(--text-muted)] leading-[1.4]">
                      {field.reason}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                  peso {field.weight}
                </span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </Panel>
  );
}
