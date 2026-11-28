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
import { useI18n } from "@/i18n/provider";

export interface CompletenessPanelProps {
  report: CompletenessReport;
  className?: string;
}

const TIER_COLORS: Record<CompletenessTier, string> = {
  completo: "#38B97E",
  bom: "#6BA4FF",
  parcial: "#E2A83B",
  incompleto: "#E06C75",
};

const TIER_DESCRIPTIONS: Record<
  "pt" | "en",
  Record<CompletenessTier, string>
> = {
  pt: {
    completo: "Cobertura editorial pronta para referência e uso técnico.",
    bom: "Base técnica sólida com poucos itens pendentes de curadoria.",
    parcial: "Conteúdo útil, porém requer pesquisa adicional em campos-chave.",
    incompleto: "Entrada inicial com lacunas relevantes pendentes de curadoria.",
  },
  en: {
    completo: "Editorial coverage ready for technical reference and production use.",
    bom: "Solid technical foundation with only a few curation items remaining.",
    parcial: "Useful reference, though key fields still need further research.",
    incompleto: "Initial entry with significant curation gaps pending research.",
  },
};

export function CompletenessPanel({
  report,
  className,
}: CompletenessPanelProps) {
  const { locale, t, enums } = useI18n();
  const [showFilledFields, setShowFilledFields] = useState(false);

  const tierColor = TIER_COLORS[report.tier];
  const tierLabel = enums.completenessTiers[report.tier];
  const tierDescription = TIER_DESCRIPTIONS[locale][report.tier];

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
              <span className="micro-label">{t.concept.completenessTitle}</span>
            </div>
            <h3
              id="completeness-panel-heading"
              className="mt-1 text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]"
            >
              {locale === "en"
                ? "Curation traceability"
                : "Rastreabilidade de curadoria"}
            </h3>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-secondary)]">
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: tierColor }}
                aria-hidden="true"
              />
              {tierLabel}
            </span>
            <span
              className="font-mono text-[18px] font-semibold tracking-[-0.02em] tabular-nums text-[var(--text-primary)]"
              aria-label={
                locale === "en"
                  ? `Editorial completeness ${report.percentage} percent`
                  : `Completude editorial de ${report.percentage} por cento`
              }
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
          aria-label={
            locale === "en"
              ? "Editorial completeness percentage"
              : "Percentual de completude editorial"
          }
        >
          <div
            className="h-full rounded-full transition-[width] duration-150 ease-[cubic-bezier(0.2,0,0,1)]"
            style={{
              width: `${Math.max(0, Math.min(100, report.percentage))}%`,
              backgroundColor: tierColor,
            }}
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[var(--text-muted)]">
          <span>{tierDescription}</span>
          <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
            {report.filledCount}/{report.totalCount}{" "}
            {t.concept.availableFields.toLowerCase()}
          </span>
        </div>
      </div>

      {/* Resumo por grupo editorial */}
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/50">
        <p className="micro-label mb-2.5">
          {locale === "en" ? "Coverage by dimension" : "Cobertura por dimensão"}
        </p>
        <div className="space-y-2">
          {report.groups.map((group) => {
            const isComplete = group.percentage === 100;
            const groupLabel =
              enums.completenessGroups[group.group] ?? group.label;
            return (
              <div key={group.group} className="space-y-1">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="text-[var(--text-secondary)] truncate">
                    {groupLabel}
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
              {t.concept.pendingFields}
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
              {locale === "en"
                ? `All ${report.totalCount} audited editorial criteria are documented for this concept.`
                : `Todos os ${report.totalCount} critérios editoriais auditados estão disponíveis para este conceito.`}
            </p>
          </div>
        ) : (
          <ul
            className="space-y-2"
            aria-label={t.concept.pendingFields}
          >
            {report.pendingFields.map((field) => {
              const fieldMeta = enums.completenessFields[field.key];
              const fieldLabel = fieldMeta?.label ?? field.label;
              const fieldHint = fieldMeta?.researchHint ?? field.researchHint;
              const groupLabel =
                enums.completenessGroups[field.group] ?? field.groupLabel;
              const fieldReason =
                locale === "en"
                  ? `Missing ${fieldLabel.toLowerCase()}.`
                  : field.reason;

              return (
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
                        {fieldLabel}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--text-muted)] shrink-0">
                      {groupLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] leading-[1.45] text-[var(--text-secondary)]">
                    {fieldReason}
                  </p>
                  <p className="mt-1 text-[11.5px] leading-[1.45] text-[var(--text-muted)]">
                    {locale === "en" ? "Next step: " : "Próximo passo: "}
                    {fieldHint}
                  </p>
                </li>
              );
            })}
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
            {t.concept.availableFields} ({report.filledFields.length})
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
            aria-label={t.concept.availableFields}
          >
            {report.filledFields.map((field) => {
              const fieldMeta = enums.completenessFields[field.key];
              const fieldLabel = fieldMeta?.label ?? field.label;
              const fieldReason =
                locale === "en"
                  ? `${fieldLabel} documented.`
                  : field.reason;

              return (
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
                        {fieldLabel}
                      </span>
                      <p className="text-[11.5px] text-[var(--text-muted)] leading-[1.4]">
                        {fieldReason}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono text-[10px] text-[var(--text-muted)] shrink-0">
                    {locale === "en" ? `weight ${field.weight}` : `peso ${field.weight}`}
                  </span>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </Panel>
  );
}
