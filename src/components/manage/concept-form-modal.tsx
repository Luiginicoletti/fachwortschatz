"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { FieldLabel, Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import {
  COMPLEXITY_LEVELS,
  COMPLEXITY_META,
  CONCEPT_TYPES,
  CONCEPT_TYPE_META,
  EDITORIAL_STATUSES,
  EDITORIAL_STATUS_META,
  MASTERY_STATUSES,
  MASTERY_STATUS_META,
  type ComplexityLevel,
  type ConceptType,
  type EditorialStatus,
  type MasteryStatus,
} from "@/domain/enums";
import type { Category, ConceptDetail, Tag } from "@/domain/types";
import {
  extractApiError,
  parseCommaOrLineList,
  parseLines,
  slugifyText,
} from "./helpers";

export interface ConceptFormModalProps {
  open: boolean;
  editingSlug: string | null;
  categories: Category[];
  tags: Tag[];
  onClose: () => void;
  onSaved: (message: string) => Promise<void> | void;
}

interface ConceptFormState {
  name: string;
  slug: string;
  ptName: string;
  acronym: string;
  categoryId: string;
  conceptType: ConceptType;
  complexity: ComplexityLevel;
  editorialStatus: EditorialStatus;
  masteryStatus: MasteryStatus;
  summary: string;
  technicalExplanation: string;
  howItWorks: string;
  problemsSolved: string;
  whenToUse: string;
  whenNotToUse: string;
  advantages: string;
  limitations: string;
  applications: string;
  technologies: string;
  languages: string;
  codeLanguage: string;
  codeExample: string;
  visualDemoKey: string;
  aiBasicPrompt: string;
  aiAdvancedPrompt: string;
  aiKeywords: string;
  aiCaveats: string;
  tagIds: string[];
}

function createEmptyState(defaultCategoryId: string): ConceptFormState {
  return {
    name: "",
    slug: "",
    ptName: "",
    acronym: "",
    categoryId: defaultCategoryId,
    conceptType: "tecnica",
    complexity: "intermediario",
    editorialStatus: "rascunho",
    masteryStatus: "nao_estudado",
    summary: "",
    technicalExplanation: "",
    howItWorks: "",
    problemsSolved: "",
    whenToUse: "",
    whenNotToUse: "",
    advantages: "",
    limitations: "",
    applications: "",
    technologies: "",
    languages: "",
    codeLanguage: "",
    codeExample: "",
    visualDemoKey: "",
    aiBasicPrompt: "",
    aiAdvancedPrompt: "",
    aiKeywords: "",
    aiCaveats: "",
    tagIds: [],
  };
}

function detailToFormState(detail: ConceptDetail): ConceptFormState {
  return {
    name: detail.name,
    slug: detail.slug,
    ptName: detail.ptName,
    acronym: detail.acronym ?? "",
    categoryId: detail.categoryId,
    conceptType: detail.conceptType,
    complexity: detail.complexity,
    editorialStatus: detail.editorialStatus,
    masteryStatus: detail.masteryStatus,
    summary: detail.summary,
    technicalExplanation: detail.technicalExplanation,
    howItWorks: detail.howItWorks,
    problemsSolved: detail.problemsSolved.join("\n"),
    whenToUse: detail.whenToUse.join("\n"),
    whenNotToUse: detail.whenNotToUse.join("\n"),
    advantages: detail.advantages.join("\n"),
    limitations: detail.limitations.join("\n"),
    applications: detail.applications.join("\n"),
    technologies: detail.technologies.join(", "),
    languages: detail.languages.join(", "),
    codeLanguage: detail.codeLanguage ?? "",
    codeExample: detail.codeExample ?? "",
    visualDemoKey: detail.visualDemoKey ?? "",
    aiBasicPrompt: detail.aiBasicPrompt,
    aiAdvancedPrompt: detail.aiAdvancedPrompt,
    aiKeywords: detail.aiKeywords.join(", "),
    aiCaveats: detail.aiCaveats.join("\n"),
    tagIds: detail.tags.map((t) => t.id),
  };
}

export function ConceptFormModal(props: ConceptFormModalProps) {
  if (!props.open) return null;
  return (
    <ConceptFormModalInner
      key={props.editingSlug ?? "__new__"}
      {...props}
    />
  );
}

function ConceptFormModalInner({
  open,
  editingSlug,
  categories,
  tags,
  onClose,
  onSaved,
}: ConceptFormModalProps) {
  const isEditing = Boolean(editingSlug);
  const defaultCategoryId = categories[0]?.id ?? "";

  const [form, setForm] = useState<ConceptFormState>(() =>
    createEmptyState(defaultCategoryId),
  );
  const [slugTouched, setSlugTouched] = useState(isEditing);
  const [isLoadingDetail, setIsLoadingDetail] = useState(isEditing);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!editingSlug) return;

    let cancelled = false;

    fetch(`/api/concepts/${encodeURIComponent(editingSlug)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(
            extractApiError(data, "Não foi possível carregar o conceito."),
          );
        }
        return data as ConceptDetail;
      })
      .then((detail) => {
        if (!cancelled) {
          setForm(detailToFormState(detail));
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Erro ao carregar dados do conceito.",
          );
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingDetail(false);
      });

    return () => {
      cancelled = true;
    };
  }, [editingSlug]);

  const updateField = <K extends keyof ConceptFormState>(
    key: K,
    value: ConceptFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const toggleTagId = (tagId: string) => {
    setForm((prev) => ({
      ...prev,
      tagIds: prev.tagIds.includes(tagId)
        ? prev.tagIds.filter((id) => id !== tagId)
        : [...prev.tagIds, tagId],
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedName = form.name.trim();
    const trimmedSlug = form.slug.trim();

    if (trimmedName.length < 2) {
      setError("Informe um nome técnico com ao menos 2 caracteres.");
      return;
    }
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(trimmedSlug)) {
      setError(
        "Slug inválido: use apenas letras minúsculas, números e hífens (ex.: perlin-noise).",
      );
      return;
    }
    if (!form.categoryId) {
      setError("Selecione uma categoria para o conceito.");
      return;
    }

    const payload = {
      name: trimmedName,
      slug: trimmedSlug,
      ptName: form.ptName.trim(),
      acronym: form.acronym.trim() ? form.acronym.trim() : null,
      categoryId: form.categoryId,
      conceptType: form.conceptType,
      complexity: form.complexity,
      editorialStatus: form.editorialStatus,
      masteryStatus: form.masteryStatus,
      summary: form.summary.trim(),
      technicalExplanation: form.technicalExplanation.trim(),
      howItWorks: form.howItWorks.trim(),
      problemsSolved: parseLines(form.problemsSolved),
      whenToUse: parseLines(form.whenToUse),
      whenNotToUse: parseLines(form.whenNotToUse),
      advantages: parseLines(form.advantages),
      limitations: parseLines(form.limitations),
      applications: parseLines(form.applications),
      technologies: parseCommaOrLineList(form.technologies),
      languages: parseCommaOrLineList(form.languages),
      codeLanguage: form.codeLanguage.trim() ? form.codeLanguage.trim() : null,
      codeExample: form.codeExample.trim() ? form.codeExample : null,
      visualDemoKey: form.visualDemoKey.trim()
        ? form.visualDemoKey.trim()
        : null,
      aiBasicPrompt: form.aiBasicPrompt.trim(),
      aiAdvancedPrompt: form.aiAdvancedPrompt.trim(),
      aiKeywords: parseCommaOrLineList(form.aiKeywords),
      aiCaveats: parseLines(form.aiCaveats),
      tagIds: form.tagIds,
    };

    setIsSubmitting(true);
    try {
      const endpoint = isEditing
        ? `/api/concepts/${encodeURIComponent(editingSlug!)}`
        : "/api/concepts";
      const method = isEditing ? "PATCH" : "POST";

      const response = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(
          extractApiError(
            data,
            isEditing
              ? "Não foi possível atualizar o conceito."
              : "Não foi possível criar o conceito.",
          ),
        );
      }

      await onSaved(
        isEditing
          ? `Conceito "${trimmedName}" atualizado com sucesso.`
          : `Conceito "${trimmedName}" criado com sucesso.`,
      );
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Erro inesperado ao salvar.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={isSubmitting ? () => {} : onClose}
      title={isEditing ? `Editar conceito: ${editingSlug}` : "Novo Conceito"}
      description="Preencha os campos estruturados de identificação, conhecimento técnico, código e diretrizes para IA."
      size="lg"
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancelar
          </Button>
          <Button
            variant="primary"
            size="sm"
            type="submit"
            form="concept-crud-form"
            disabled={isSubmitting || isLoadingDetail}
          >
            {isSubmitting ? (
              <Loader2 size={13} className="animate-spin" aria-hidden="true" />
            ) : null}
            <span>{isEditing ? "Salvar alterações" : "Criar conceito"}</span>
          </Button>
        </>
      }
    >
      {isLoadingDetail ? (
        <div className="py-12 flex items-center justify-center gap-2 text-[13px] text-[var(--text-muted)]">
          <Loader2 size={15} className="animate-spin" aria-hidden="true" />
          <span>Carregando entrada completa...</span>
        </div>
      ) : (
        <form
          id="concept-crud-form"
          onSubmit={handleSubmit}
          className="space-y-6"
        >
          {error ? (
            <div
              role="alert"
              className="rounded-md border border-[var(--danger-border)] bg-[var(--danger-soft)] px-3 py-2 text-[12.5px] text-[#F29BA2]"
            >
              {error}
            </div>
          ) : null}

          {/* Section 1: Identificação */}
          <fieldset className="space-y-3">
            <legend className="micro-label pb-1.5 border-b border-[var(--border-subtle)] w-full">
              1. Identificação & Status Editorial
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="cf-name" required>
                  Nome técnico (termo original)
                </FieldLabel>
                <Input
                  id="cf-name"
                  value={form.name}
                  onChange={(e) => {
                    const nextName = e.target.value;
                    updateField("name", nextName);
                    if (!isEditing && !slugTouched) {
                      updateField("slug", slugifyText(nextName));
                    }
                  }}
                  placeholder="Ex.: Bounding Volume Hierarchy"
                  required
                />
              </div>

              <div>
                <FieldLabel htmlFor="cf-slug" required>
                  Slug (URL)
                </FieldLabel>
                <Input
                  id="cf-slug"
                  value={form.slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    updateField("slug", e.target.value.toLowerCase());
                  }}
                  placeholder="ex.: bounding-volume-hierarchy"
                  className="font-mono text-[12px]"
                  required
                />
              </div>

              <div>
                <FieldLabel htmlFor="cf-ptname">Nome em PT-BR</FieldLabel>
                <Input
                  id="cf-ptname"
                  value={form.ptName}
                  onChange={(e) => updateField("ptName", e.target.value)}
                  placeholder="Ex.: Hierarquia de Volumes Envolventes"
                />
              </div>

              <div>
                <FieldLabel htmlFor="cf-acronym">Sigla / Acrônimo</FieldLabel>
                <Input
                  id="cf-acronym"
                  value={form.acronym}
                  onChange={(e) => updateField("acronym", e.target.value)}
                  placeholder="Ex.: BVH, PBR, LOD"
                  className="font-mono text-[12px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="sm:col-span-2 lg:col-span-2">
                <FieldLabel htmlFor="cf-category" required>
                  Categoria
                </FieldLabel>
                <Select
                  id="cf-category"
                  value={form.categoryId}
                  onChange={(e) => updateField("categoryId", e.target.value)}
                  required
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <FieldLabel htmlFor="cf-type">Tipo</FieldLabel>
                <Select
                  id="cf-type"
                  value={form.conceptType}
                  onChange={(e) =>
                    updateField("conceptType", e.target.value as ConceptType)
                  }
                >
                  {CONCEPT_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {CONCEPT_TYPE_META[t].label}
                    </option>
                  ))}
                </Select>
              </div>

              <div>
                <FieldLabel htmlFor="cf-complexity">Complexidade</FieldLabel>
                <Select
                  id="cf-complexity"
                  value={form.complexity}
                  onChange={(e) =>
                    updateField(
                      "complexity",
                      e.target.value as ComplexityLevel,
                    )
                  }
                >
                  {COMPLEXITY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {COMPLEXITY_META[lvl].label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="sm:col-span-1 lg:col-span-2">
                <FieldLabel htmlFor="cf-status">Status Editorial</FieldLabel>
                <Select
                  id="cf-status"
                  value={form.editorialStatus}
                  onChange={(e) =>
                    updateField(
                      "editorialStatus",
                      e.target.value as EditorialStatus,
                    )
                  }
                >
                  {EDITORIAL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {EDITORIAL_STATUS_META[st].label}
                    </option>
                  ))}
                </Select>
              </div>

              <div className="sm:col-span-1 lg:col-span-2">
                <FieldLabel htmlFor="cf-mastery">Status de Domínio</FieldLabel>
                <Select
                  id="cf-mastery"
                  value={form.masteryStatus}
                  onChange={(e) =>
                    updateField("masteryStatus", e.target.value as MasteryStatus)
                  }
                >
                  {MASTERY_STATUSES.map((ms) => (
                    <option key={ms} value={ms}>
                      {MASTERY_STATUS_META[ms].label}
                    </option>
                  ))}
                </Select>
              </div>
            </div>
          </fieldset>

          {/* Section 2: Conhecimento */}
          <fieldset className="space-y-3">
            <legend className="micro-label pb-1.5 border-b border-[var(--border-subtle)] w-full">
              2. Conhecimento Técnico
            </legend>

            <div>
              <FieldLabel htmlFor="cf-summary">
                Resumo técnico (Nível 1)
              </FieldLabel>
              <Textarea
                id="cf-summary"
                value={form.summary}
                onChange={(e) => updateField("summary", e.target.value)}
                rows={2}
                placeholder="Síntese precisa em 1–2 frases do que o conceito faz e onde atua."
              />
            </div>

            <div>
              <FieldLabel htmlFor="cf-explanation">
                Explicação técnica (Nível 2)
              </FieldLabel>
              <Textarea
                id="cf-explanation"
                value={form.technicalExplanation}
                onChange={(e) =>
                  updateField("technicalExplanation", e.target.value)
                }
                rows={3}
                placeholder="Formulação conceitual rigorosa, propriedades matemáticas ou arquiteturais."
              />
            </div>

            <div>
              <FieldLabel htmlFor="cf-how">
                Como funciona (Mecanismo interno)
              </FieldLabel>
              <Textarea
                id="cf-how"
                value={form.howItWorks}
                onChange={(e) => updateField("howItWorks", e.target.value)}
                rows={3}
                placeholder="Etapas algorítmicas, fluxo de dados ou modelo computacional."
              />
            </div>
          </fieldset>

          {/* Section 3: Problemas & Critérios (1 por linha) */}
          <fieldset className="space-y-3">
            <legend className="micro-label pb-1.5 border-b border-[var(--border-subtle)] w-full">
              3. Problemas, Critérios de Uso & Trade-offs (1 item por linha)
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <FieldLabel htmlFor="cf-problems">
                  Problemas que resolve (1 por linha)
                </FieldLabel>
                <Textarea
                  id="cf-problems"
                  value={form.problemsSolved}
                  onChange={(e) =>
                    updateField("problemsSolved", e.target.value)
                  }
                  rows={3}
                  placeholder={"Ex.:\nRaycasting lento em cenas com muitos triângulos\nBroad-phase de colisão em tempo real"}
                />
              </div>

              <div>
                <FieldLabel htmlFor="cf-whentouse">
                  Quando usar (1 por linha)
                </FieldLabel>
                <Textarea
                  id="cf-whentouse"
                  value={form.whenToUse}
                  onChange={(e) => updateField("whenToUse", e.target.value)}
                  rows={3}
                  placeholder="Cenários recomendados..."
                />
              </div>

              <div>
                <FieldLabel htmlFor="cf-whennottouse">
                  Quando NÃO usar (1 por linha)
                </FieldLabel>
                <Textarea
                  id="cf-whennottouse"
                  value={form.whenNotToUse}
                  onChange={(e) => updateField("whenNotToUse", e.target.value)}
                  rows={3}
                  placeholder="Anti-casos e limites..."
                />
              </div>

              <div>
                <FieldLabel htmlFor="cf-advantages">
                  Vantagens (1 por linha)
                </FieldLabel>
                <Textarea
                  id="cf-advantages"
                  value={form.advantages}
                  onChange={(e) => updateField("advantages", e.target.value)}
                  rows={2}
                />
              </div>

              <div>
                <FieldLabel htmlFor="cf-limitations">
                  Limitações (1 por linha)
                </FieldLabel>
                <Textarea
                  id="cf-limitations"
                  value={form.limitations}
                  onChange={(e) => updateField("limitations", e.target.value)}
                  rows={2}
                />
              </div>

              <div className="sm:col-span-2">
                <FieldLabel htmlFor="cf-applications">
                  Aplicações práticas (1 por linha)
                </FieldLabel>
                <Textarea
                  id="cf-applications"
                  value={form.applications}
                  onChange={(e) => updateField("applications", e.target.value)}
                  rows={2}
                />
              </div>
            </div>
          </fieldset>

          {/* Section 4: Tecnologias, Linguagens & Tags */}
          <fieldset className="space-y-3">
            <legend className="micro-label pb-1.5 border-b border-[var(--border-subtle)] w-full">
              4. Tecnologias, Linguagens & Tags
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="cf-technologies">
                  Tecnologias / APIs (vírgula ou linha)
                </FieldLabel>
                <Input
                  id="cf-technologies"
                  value={form.technologies}
                  onChange={(e) => updateField("technologies", e.target.value)}
                  placeholder="Three.js, WebGPU, WebGL2"
                />
              </div>

              <div>
                <FieldLabel htmlFor="cf-languages">
                  Linguagens (vírgula ou linha)
                </FieldLabel>
                <Input
                  id="cf-languages"
                  value={form.languages}
                  onChange={(e) => updateField("languages", e.target.value)}
                  placeholder="TypeScript, GLSL, WGSL, C++"
                />
              </div>
            </div>

            {tags.length > 0 ? (
              <div>
                <span className="block text-[12px] font-medium text-[var(--text-secondary)] mb-1.5">
                  Tags vinculadas ({form.tagIds.length})
                </span>
                <div className="flex flex-wrap gap-1.5 max-h-[120px] overflow-y-auto p-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
                  {tags.map((tag) => {
                    const active = form.tagIds.includes(tag.id);
                    return (
                      <button
                        key={tag.id}
                        type="button"
                        onClick={() => toggleTagId(tag.id)}
                        aria-pressed={active}
                        className={cn(
                          "inline-flex items-center gap-1.5 h-[22px] px-2 rounded font-mono text-[11px] border cursor-pointer transition-colors",
                          active
                            ? "bg-[var(--accent-tech-soft)] border-[var(--accent-tech-border)] text-[var(--text-primary)]"
                            : "bg-[var(--bg-surface-1)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]",
                        )}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ backgroundColor: tag.color }}
                          aria-hidden="true"
                        />
                        <span>{tag.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </fieldset>

          {/* Section 5: Código & Demo */}
          <fieldset className="space-y-3">
            <legend className="micro-label pb-1.5 border-b border-[var(--border-subtle)] w-full">
              5. Código & Demonstração Visual
            </legend>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="cf-code-lang">
                  Linguagem do exemplo
                </FieldLabel>
                <Input
                  id="cf-code-lang"
                  value={form.codeLanguage}
                  onChange={(e) => updateField("codeLanguage", e.target.value)}
                  placeholder="ts, glsl, wgsl, cpp, csharp"
                  className="font-mono text-[12px]"
                />
              </div>

              <div>
                <FieldLabel htmlFor="cf-demo-key">
                  Chave de demo interativa (opcional)
                </FieldLabel>
                <Input
                  id="cf-demo-key"
                  value={form.visualDemoKey}
                  onChange={(e) => updateField("visualDemoKey", e.target.value)}
                  placeholder="ex.: fbm-noise, boids, voronoi"
                  className="font-mono text-[12px]"
                />
              </div>
            </div>

            <div>
              <FieldLabel htmlFor="cf-code">Exemplo de código</FieldLabel>
              <Textarea
                id="cf-code"
                value={form.codeExample}
                onChange={(e) => updateField("codeExample", e.target.value)}
                rows={5}
                spellCheck={false}
                placeholder="// Trecho técnico conciso e verificável..."
                className="font-mono text-[12px] leading-[1.55]"
              />
            </div>
          </fieldset>

          {/* Section 6: Prompts IA */}
          <fieldset className="space-y-3">
            <legend className="micro-label pb-1.5 border-b border-[var(--border-subtle)] w-full">
              6. Diretrizes & Prompts para IA
            </legend>

            <div>
              <FieldLabel htmlFor="cf-ai-basic">Prompt base IA</FieldLabel>
              <Textarea
                id="cf-ai-basic"
                value={form.aiBasicPrompt}
                onChange={(e) => updateField("aiBasicPrompt", e.target.value)}
                rows={2}
                placeholder="Instrução direta para pedir implementação funcional dessa técnica."
              />
            </div>

            <div>
              <FieldLabel htmlFor="cf-ai-advanced">
                Prompt avançado / arquitetural IA
              </FieldLabel>
              <Textarea
                id="cf-ai-advanced"
                value={form.aiAdvancedPrompt}
                onChange={(e) =>
                  updateField("aiAdvancedPrompt", e.target.value)
                }
                rows={3}
                placeholder="Instrução aprofundada com restrições de performance, contratos e verificação."
              />
            </div>

            <div>
              <FieldLabel htmlFor="cf-ai-keywords">
                Palavras-chave técnicas (vírgula ou linha)
              </FieldLabel>
              <Input
                id="cf-ai-keywords"
                value={form.aiKeywords}
                onChange={(e) => updateField("aiKeywords", e.target.value)}
                placeholder="BVH, AABB, SAH, ray-box intersection"
              />
            </div>

            <div>
              <FieldLabel htmlFor="cf-ai-caveats">
                Cuidados / Anti-armadilhas IA (1 por linha)
              </FieldLabel>
              <Textarea
                id="cf-ai-caveats"
                value={form.aiCaveats}
                onChange={(e) => updateField("aiCaveats", e.target.value)}
                rows={3}
                placeholder="Erros frequentes que a IA deve evitar ao implementar esta técnica..."
              />
            </div>
          </fieldset>
        </form>
      )}
    </Modal>
  );
}
