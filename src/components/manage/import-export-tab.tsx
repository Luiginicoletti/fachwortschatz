"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileCode2,
  FileSpreadsheet,
  Loader2,
  Play,
  ShieldCheck,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { FieldLabel, Select } from "@/components/ui/input";
import type { Category } from "@/domain/types";
import type { ImportExecutionResult } from "@/services/import-export/codec";
import {
  buildCsvTemplate,
  buildJsonTemplate,
  extractApiError,
  triggerTextDownload,
} from "./helpers";

export interface ImportExportTabProps {
  categories: Category[];
  onRefresh: () => Promise<void>;
  onFeedback: (type: "success" | "error", message: string) => void;
}

type IoFormat = "json" | "csv";
type IoMode = "upsert" | "skip_existing";

export function ImportExportTab({
  categories,
  onRefresh,
  onFeedback,
}: ImportExportTabProps) {
  const sampleCategorySlug =
    categories[0]?.slug ?? "geometria-matematica-3d";

  const [format, setFormat] = useState<IoFormat>("json");
  const [mode, setMode] = useState<IoMode>("upsert");
  const [payload, setPayload] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);

  const [isRunningDryRun, setIsRunningDryRun] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [report, setReport] = useState<ImportExecutionResult | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const lower = file.name.toLowerCase();
    if (lower.endsWith(".csv")) {
      setFormat("csv");
    } else if (lower.endsWith(".json")) {
      setFormat("json");
    }

    const text = await file.text();
    setPayload(text);
    setFileName(file.name);
    setReport(null);
    setApiError(null);
    event.target.value = "";
  };

  const handleDownloadTemplate = (kind: IoFormat) => {
    if (kind === "json") {
      triggerTextDownload(
        buildJsonTemplate(sampleCategorySlug),
        "fachwortschatz-modelo.json",
        "application/json;charset=utf-8",
      );
    } else {
      triggerTextDownload(
        buildCsvTemplate(sampleCategorySlug),
        "fachwortschatz-modelo.csv",
        "text/csv;charset=utf-8",
      );
    }
  };

  const handleLoadExample = () => {
    const content =
      format === "json"
        ? buildJsonTemplate(sampleCategorySlug)
        : buildCsvTemplate(sampleCategorySlug);
    setPayload(content);
    setFileName(`modelo-${format}.${format}`);
    setReport(null);
    setApiError(null);
  };

  const executeImportCall = async (dryRun: boolean) => {
    if (!payload.trim()) {
      setApiError("Cole o conteúdo JSON/CSV ou selecione um arquivo primeiro.");
      return;
    }

    setApiError(null);
    if (dryRun) {
      setIsRunningDryRun(true);
    } else {
      setIsImporting(true);
    }

    try {
      const response = await fetch("/api/io/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          format,
          payload,
          dryRun,
          mode,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractApiError(data, "Falha ao processar payload de importação."),
        );
      }

      const typed = data as ImportExecutionResult;
      setReport(typed);

      if (!dryRun) {
        await onRefresh();
        const totalApplied =
          typed.applied.categories.created +
          typed.applied.categories.updated +
          typed.applied.concepts.created +
          typed.applied.concepts.updated +
          typed.applied.relations.created +
          typed.applied.recipes.created +
          typed.applied.recipes.updated;
        onFeedback(
          "success",
          `Importação concluída: ${totalApplied} registros criados/atualizados (${typed.errors.length} erros).`,
        );
      }
    } catch (err) {
      setApiError(
        err instanceof Error
          ? err.message
          : "Erro inesperado durante a importação.",
      );
    } finally {
      setIsRunningDryRun(false);
      setIsImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Export Section */}
      <section
        aria-labelledby="export-heading"
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4 space-y-4"
      >
        <div>
          <p className="micro-label mb-1">Portabilidade & Backup</p>
          <h2
            id="export-heading"
            className="text-[14px] font-medium text-[var(--text-primary)]"
          >
            Exportar Base de Conhecimento e Modelos
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)] max-w-[68ch]">
            Baixe a base completa (categorias, conceitos, tags, referências,
            relações e receitas) em JSON estruturado, ou a planilha de conceitos
            em CSV compatível com RFC 4180.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* JSON Export Card */}
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5 flex flex-col justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <FileCode2
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--accent-tech)] mt-0.5 shrink-0"
              />
              <div>
                <h3 className="text-[13px] font-medium text-[var(--text-primary)]">
                  Bundle Completo JSON
                </h3>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5 leading-[1.45]">
                  Inclui categorias, conceitos, bibliotecas, tags, referências,
                  relações do grafo e receitas de prompt.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/api/io/export?format=json"
                download
                className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-md text-[12.5px] font-medium bg-[#F1F3F7] text-[#090A0D] hover:bg-[#DCE1EA] transition-colors"
              >
                <Download size={13.5} strokeWidth={1.75} aria-hidden="true" />
                <span>Exportar JSON</span>
              </a>
              <Button
                variant="secondary"
                size="md"
                onClick={() => handleDownloadTemplate("json")}
              >
                <span>Baixar modelo JSON</span>
              </Button>
            </div>
          </div>

          {/* CSV Export Card */}
          <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)] p-3.5 flex flex-col justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <FileSpreadsheet
                size={16}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[#38B97E] mt-0.5 shrink-0"
              />
              <div>
                <h3 className="text-[13px] font-medium text-[var(--text-primary)]">
                  Tabela de Conceitos CSV
                </h3>
                <p className="text-[12px] text-[var(--text-secondary)] mt-0.5 leading-[1.45]">
                  Formato tabular com listas separadas por{" "}
                  <code className="font-mono text-[11px] text-[var(--text-primary)]">
                    |
                  </code>{" "}
                  para edição rápida em planilhas e ingestão em lote.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href="/api/io/export?format=csv"
                download
                className="inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-md text-[12.5px] font-medium bg-[var(--bg-surface-3)] text-[var(--text-primary)] border border-[var(--border-default)] hover:border-[var(--border-strong)] transition-colors"
              >
                <Download size={13.5} strokeWidth={1.5} aria-hidden="true" />
                <span>Exportar CSV</span>
              </a>
              <Button
                variant="secondary"
                size="md"
                onClick={() => handleDownloadTemplate("csv")}
              >
                <span>Baixar modelo CSV</span>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Import Section */}
      <section
        aria-labelledby="import-heading"
        className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] p-4 space-y-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="micro-label mb-1">Ingestão Validada com Zod</p>
            <h2
              id="import-heading"
              className="text-[14px] font-medium text-[var(--text-primary)]"
            >
              Importar Conhecimento (JSON / CSV)
            </h2>
            <p className="mt-0.5 text-[12.5px] text-[var(--text-secondary)] max-w-[68ch]">
              Cole o conteúdo abaixo ou selecione um arquivo{" "}
              <code className="font-mono text-[11.5px]">.json</code> /{" "}
              <code className="font-mono text-[11.5px]">.csv</code>. Execute
              primeiro o Dry-Run para inspecionar erros por linha antes de
              persistir no PostgreSQL.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,.csv,application/json,text/csv"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
              aria-label="Selecionar arquivo JSON ou CSV para importação"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={13.5} strokeWidth={1.5} aria-hidden="true" />
              <span>Selecionar arquivo</span>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLoadExample}>
              <span>Carregar exemplo</span>
            </Button>
          </div>
        </div>

        {/* Format & Mode Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <span className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
              Formato do payload
            </span>
            <div
              className="grid grid-cols-2 gap-1 p-1 rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-subtle)]"
              role="radiogroup"
              aria-label="Formato de importação"
            >
              {(["json", "csv"] as const).map((fmt) => {
                const active = format === fmt;
                return (
                  <button
                    key={fmt}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setFormat(fmt);
                      setReport(null);
                    }}
                    className={cn(
                      "h-7 rounded font-mono text-[12px] uppercase cursor-pointer transition-colors",
                      active
                        ? "bg-[var(--bg-surface-3)] text-[var(--text-primary)] border border-[var(--border-default)]"
                        : "text-[var(--text-muted)] hover:text-[var(--text-secondary)] border border-transparent",
                    )}
                  >
                    {fmt}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="io-mode">
              Estratégia para slugs existentes
            </FieldLabel>
            <Select
              id="io-mode"
              value={mode}
              onChange={(e) => {
                setMode(e.target.value as IoMode);
                setReport(null);
              }}
            >
              <option value="upsert">
                Upsert — atualizar existentes e criar novos
              </option>
              <option value="skip_existing">
                Skip Existing — manter existentes e criar apenas novos
              </option>
            </Select>
          </div>
        </div>

        {/* Payload Textarea */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <FieldLabel htmlFor="io-payload" className="mb-0">
              Conteúdo {format.toUpperCase()}
              {fileName ? (
                <span className="ml-2 font-mono text-[11px] text-[var(--text-muted)]">
                  ({fileName})
                </span>
              ) : null}
            </FieldLabel>
            {payload ? (
              <button
                type="button"
                onClick={() => {
                  setPayload("");
                  setFileName(null);
                  setReport(null);
                  setApiError(null);
                }}
                className="text-[11.5px] text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                Limpar conteúdo
              </button>
            ) : null}
          </div>
          <textarea
            id="io-payload"
            value={payload}
            onChange={(e) => {
              setPayload(e.target.value);
              setReport(null);
              setApiError(null);
            }}
            rows={10}
            spellCheck={false}
            placeholder={
              format === "json"
                ? '{\n  "concepts": [ ... ],\n  "categories": [ ... ],\n  "relations": [ ... ]\n}'
                : "slug,name,ptName,acronym,categorySlug,conceptType,complexity,editorialStatus,summary,..."
            }
            className="w-full p-3 rounded-md bg-[var(--bg-surface-2)] border border-[var(--border-default)] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] font-mono text-[12px] leading-[1.55] resize-y focus:outline-none focus:border-[var(--border-focus)]"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="secondary"
            size="md"
            onClick={() => void executeImportCall(true)}
            disabled={isRunningDryRun || isImporting || !payload.trim()}
          >
            {isRunningDryRun ? (
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            ) : (
              <ShieldCheck size={14} strokeWidth={1.5} aria-hidden="true" />
            )}
            <span>Validar (Dry-Run)</span>
          </Button>

          <Button
            variant="primary"
            size="md"
            onClick={() => void executeImportCall(false)}
            disabled={isRunningDryRun || isImporting || !payload.trim()}
          >
            {isImporting ? (
              <Loader2 size={14} className="animate-spin" aria-hidden="true" />
            ) : (
              <Play size={13.5} strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>Confirmar Importação</span>
          </Button>
        </div>

        {/* API Error */}
        {apiError ? (
          <div
            role="alert"
            className="rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3.5 py-2.5 text-[12.5px] text-[#F29BA2]"
          >
            {apiError}
          </div>
        ) : null}

        {/* Validation / Execution Report */}
        {report ? (
          <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface-2)] overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                {report.errors.length === 0 ? (
                  <CheckCircle2
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-[#38B97E]"
                  />
                ) : (
                  <AlertTriangle
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-[#E2A83B]"
                  />
                )}
                <h3 className="text-[13px] font-medium text-[var(--text-primary)]">
                  {report.dryRun
                    ? "Resultado da Validação (Dry-Run — nada foi gravado)"
                    : "Importação Executada no Banco"}
                </h3>
              </div>

              <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                modo: {report.mode}
              </span>
            </div>

            {/* Summary KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 divide-x divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
              <div className="px-4 py-2.5">
                <p className="micro-label">Linhas analisadas</p>
                <p className="mt-0.5 font-mono text-[16px] font-semibold tabular-nums text-[var(--text-primary)]">
                  {report.validation.totalRows}
                </p>
              </div>
              <div className="px-4 py-2.5">
                <p className="micro-label">Válidas</p>
                <p className="mt-0.5 font-mono text-[16px] font-semibold tabular-nums text-[#38B97E]">
                  {report.validation.validCount}
                </p>
              </div>
              <div className="px-4 py-2.5">
                <p className="micro-label">Erros</p>
                <p
                  className={cn(
                    "mt-0.5 font-mono text-[16px] font-semibold tabular-nums",
                    report.errors.length > 0
                      ? "text-[#F29BA2]"
                      : "text-[var(--text-primary)]",
                  )}
                >
                  {report.errors.length}
                </p>
              </div>
              <div className="px-4 py-2.5">
                <p className="micro-label">Avisos</p>
                <p className="mt-0.5 font-mono text-[16px] font-semibold tabular-nums text-[#E2A83B]">
                  {report.warnings.length}
                </p>
              </div>
            </div>

            {/* Per-section Impact Table */}
            <div className="p-4 space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-[12px]">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)]">
                      <th className="py-1.5 pr-3 micro-label font-medium">
                        Seção
                      </th>
                      <th className="py-1.5 px-3 micro-label font-medium text-right">
                        Criados
                      </th>
                      <th className="py-1.5 px-3 micro-label font-medium text-right">
                        Atualizados
                      </th>
                      <th className="py-1.5 pl-3 micro-label font-medium text-right">
                        Ignorados
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)] font-mono tabular-nums">
                    {(
                      [
                        ["Categorias", report.applied.categories],
                        ["Conceitos", report.applied.concepts],
                        ["Relações", report.applied.relations],
                        ["Receitas", report.applied.recipes],
                      ] as const
                    ).map(([label, stats]) => (
                      <tr key={label}>
                        <td className="py-1.5 pr-3 font-sans text-[var(--text-primary)]">
                          {label}
                        </td>
                        <td className="py-1.5 px-3 text-right text-[#38B97E]">
                          +{stats.created}
                        </td>
                        <td className="py-1.5 px-3 text-right text-[var(--accent-tech)]">
                          ~{stats.updated}
                        </td>
                        <td className="py-1.5 pl-3 text-right text-[var(--text-muted)]">
                          {stats.skipped}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Warnings */}
              {report.warnings.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="micro-label text-[#E2A83B]">Avisos</p>
                  <ul className="space-y-1 text-[12px] text-[#E2A83B]">
                    {report.warnings.map((warning, idx) => (
                      <li
                        key={idx}
                        className="rounded border border-[rgba(226,168,59,0.22)] bg-[rgba(226,168,59,0.06)] px-3 py-1.5"
                      >
                        {warning}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/* Per-Row Errors */}
              {report.errors.length > 0 ? (
                <div className="space-y-1.5">
                  <p className="micro-label text-[#F29BA2]">
                    Erros por linha ({report.errors.length})
                  </p>
                  <ul className="space-y-1.5 max-h-[240px] overflow-y-auto">
                    {report.errors.map((err, idx) => (
                      <li
                        key={`${err.section}-${err.row}-${idx}`}
                        className="rounded border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-[12px]"
                      >
                        <div className="flex items-center gap-2 font-mono text-[11px] text-[#F29BA2]">
                          <span>{err.section}</span>
                          <span>·</span>
                          <span>linha {err.row}</span>
                          <span>·</span>
                          <span className="text-[var(--text-primary)]">
                            {err.identifier}
                          </span>
                        </div>
                        <ul className="mt-1 list-disc list-inside text-[var(--text-secondary)] space-y-0.5">
                          {err.errors.map((msg, msgIdx) => (
                            <li key={msgIdx}>{msg}</li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
