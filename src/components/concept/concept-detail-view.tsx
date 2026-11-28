"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Code2,
  Compass,
  Cpu,
  ExternalLink,
  FileCode2,
  GitBranch,
  Layers,
  MinusCircle,
  Network,
  Plus,
  ShieldAlert,
  Sparkles,
  Star,
  Tag as TagIcon,
  Terminal,
  Wrench,
} from "lucide-react";
import {
  KnowledgeGraphCanvas,
  type GraphPayload,
} from "@/components/graph";
import { Badge, CategoryDot } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { CopyButton } from "@/components/ui/copy-button";
import { Select } from "@/components/ui/input";
import { Panel } from "@/components/ui/panel";
import {
  MASTERY_STATUSES,
  type MasteryStatus,
  type RelationType,
} from "@/domain/enums";
import type { ConceptDetail, ConceptRelationNeighbor } from "@/domain/types";
import { useI18n } from "@/i18n/provider";
import { useWorkspaceStore } from "@/store/workspace.store";
import { CompletenessPanel } from "./completeness-panel";
import { ConceptVisualDemo } from "./interactive-demo-host";
import { LearningPanel } from "./learning-panel";
import { IS_READ_ONLY } from "@/domain/read-only";

export interface ConceptDetailViewProps {
  concept: ConceptDetail;
  localGraphData: GraphPayload;
}

const SECTION_NAV_IDS = [
  { id: "nivel-1-descoberta", num: "01", key: "discovery" },
  { id: "nivel-2-compreensao", num: "02", key: "understanding" },
  { id: "nivel-3-aplicacao", num: "03", key: "application" },
  { id: "relacoes-e-notas", num: "04", key: "relationsNotes" },
] as const;

const RELATION_GROUP_ORDER: RelationType[] = [
  "prerequisite",
  "complementary",
  "used_with",
  "alternative",
  "related",
];

const RELATION_GROUP_COPY: Record<
  "pt" | "en",
  Record<RelationType, { title: string; subtitle: string }>
> = {
  pt: {
    prerequisite: {
      title: "Pré-requisitos",
      subtitle: "Fundamentos necessários e conceitos desbloqueados",
    },
    complementary: {
      title: "Complementares",
      subtitle: "Técnicas que ampliam qualidade ou estabilidade juntas",
    },
    used_with: {
      title: "Usados em conjunto",
      subtitle: "Combinações recorrentes em pipelines reais",
    },
    alternative: {
      title: "Alternativas",
      subtitle: "Abordagens concorrentes com trade-offs distintos",
    },
    related: {
      title: "Relacionados",
      subtitle: "Conceitos próximos no mesmo espaço de problema",
    },
  },
  en: {
    prerequisite: {
      title: "Prerequisites",
      subtitle: "Required foundations and unlocked concepts",
    },
    complementary: {
      title: "Complementary",
      subtitle: "Techniques that jointly improve quality or stability",
    },
    used_with: {
      title: "Used Together",
      subtitle: "Recurring combinations in production pipelines",
    },
    alternative: {
      title: "Alternatives",
      subtitle: "Competing approaches with distinct trade-offs",
    },
    related: {
      title: "Related",
      subtitle: "Neighboring concepts in the same problem space",
    },
  },
};

function stripLevelPrefix(label: string): string {
  return label.replace(/^\d+\s*[·•-]\s*/, "");
}

const emptySubscribe = () => () => {};

function useIsClient(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
}

function splitParagraphs(text: string): string[] {
  return text
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function ConceptDetailView({
  concept,
  localGraphData,
}: ConceptDetailViewProps) {
  const router = useRouter();
  const isClient = useIsClient();
  const { locale, t, enums } = useI18n();

  const [isFavorite, setIsFavorite] = useState(concept.isFavorite);
  const [masteryStatus, setMasteryStatus] = useState<MasteryStatus>(
    concept.masteryStatus,
  );
  const [viewCount, setViewCount] = useState(concept.viewCount);
  const [lastViewedAt, setLastViewedAt] = useState<Date | string | null>(
    concept.lastViewedAt,
  );
  const [isUpdatingLearning, setIsUpdatingLearning] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>(
    SECTION_NAV_IDS[0].id,
  );

  const sectionNavItems = useMemo(
    () =>
      SECTION_NAV_IDS.map((item) => ({
        id: item.id,
        num: item.num,
        label: stripLevelPrefix(t.concept.levels[item.key]),
      })),
    [t.concept.levels],
  );

  const promptTray = useWorkspaceStore((state) => state.promptTray);
  const toggleConcept = useWorkspaceStore((state) => state.toggleConcept);

  const isInPromptTray = useMemo(
    () => isClient && promptTray.some((item) => item.slug === concept.slug),
    [concept.slug, isClient, promptTray],
  );

  // Dispara view tracking silencioso uma única vez por slug no mount
  const trackedSlugRef = useRef<string | null>(null);
  useEffect(() => {
    if (IS_READ_ONLY) return;
    if (trackedSlugRef.current === concept.slug) return;
    trackedSlugRef.current = concept.slug;

    let cancelled = false;
    void fetch(`/api/concepts/${encodeURIComponent(concept.slug)}/learning`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ recordView: true }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((updated: ConceptDetail | null) => {
        if (!cancelled && updated) {
          setViewCount(updated.viewCount);
          setLastViewedAt(updated.lastViewedAt);
        }
      })
      .catch(() => {
        // Telemetria silenciosa não interrompe a experiência de leitura
      });

    return () => {
      cancelled = true;
    };
  }, [concept.slug]);

  // Observa seção ativa para destacar a navegação rápida dos 3 Níveis
  useEffect(() => {
    if (typeof window === "undefined" || !("IntersectionObserver" in window)) {
      return;
    }

    const elements = SECTION_NAV_IDS.map((item) =>
      document.getElementById(item.id),
    ).filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );
        if (visible[0]?.target.id) {
          setActiveSectionId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-115px 0px -65% 0px",
        threshold: 0,
      },
    );

    for (const element of elements) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, []);

  const handleToggleFavorite = useCallback(async () => {
    if (isUpdatingLearning) return;
    const nextValue = !isFavorite;
    setIsFavorite(nextValue);
    setIsUpdatingLearning(true);

    try {
      const response = await fetch(
        `/api/concepts/${encodeURIComponent(concept.slug)}/learning`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ isFavorite: nextValue }),
        },
      );
      if (!response.ok) {
        setIsFavorite(!nextValue);
      }
    } catch {
      setIsFavorite(!nextValue);
    } finally {
      setIsUpdatingLearning(false);
    }
  }, [concept.slug, isFavorite, isUpdatingLearning]);

  const handleMasteryChange = useCallback(
    async (nextStatus: MasteryStatus) => {
      const previous = masteryStatus;
      setMasteryStatus(nextStatus);
      setIsUpdatingLearning(true);

      try {
        const response = await fetch(
          `/api/concepts/${encodeURIComponent(concept.slug)}/learning`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ masteryStatus: nextStatus }),
          },
        );
        if (!response.ok) {
          setMasteryStatus(previous);
        }
      } catch {
        setMasteryStatus(previous);
      } finally {
        setIsUpdatingLearning(false);
      }
    },
    [concept.slug, masteryStatus],
  );

  const handleTogglePromptBuilder = useCallback(() => {
    toggleConcept({
      slug: concept.slug,
      name: concept.name,
      categoryName: concept.category.name,
      accentColor: concept.category.accentColor,
    });
  }, [
    concept.category.accentColor,
    concept.category.name,
    concept.name,
    concept.slug,
    toggleConcept,
  ]);

  const groupedRelations = useMemo(() => {
    const byType = new Map<RelationType, ConceptRelationNeighbor[]>();
    for (const rel of concept.relations) {
      const list = byType.get(rel.relationType) ?? [];
      list.push(rel);
      byType.set(rel.relationType, list);
    }

    const copy = RELATION_GROUP_COPY[locale];
    return RELATION_GROUP_ORDER.map((type) => ({
      type,
      title: copy[type].title,
      subtitle: copy[type].subtitle,
      meta: enums.relationType[type],
      items: byType.get(type) ?? [],
    })).filter((group) => group.items.length > 0);
  }, [concept.relations, enums.relationType, locale]);

  const conceptTypeMeta = enums.conceptType[concept.conceptType];
  const complexityMeta = enums.complexity[concept.complexity];
  const editorialMeta = enums.editorialStatus[concept.editorialStatus];
  const masteryMeta = enums.masteryStatus[masteryStatus];

  const technicalParagraphs = useMemo(
    () => splitParagraphs(concept.technicalExplanation),
    [concept.technicalExplanation],
  );
  const howItWorksParagraphs = useMemo(
    () => splitParagraphs(concept.howItWorks),
    [concept.howItWorks],
  );

  const hasCodeExample = Boolean(concept.codeExample?.trim());
  const hasBasicPrompt = Boolean(concept.aiBasicPrompt?.trim());
  const hasAdvancedPrompt = Boolean(concept.aiAdvancedPrompt?.trim());
  const hasDistinctPtName =
    Boolean(concept.ptName?.trim()) &&
    concept.ptName.trim().toLowerCase() !== concept.name.trim().toLowerCase();

  return (
    <article className="space-y-8 pb-12 min-w-0">
      {/* Barra superior sticky de navegação rápida pelos 3 Níveis + ações */}
      <div className="sticky top-[52px] z-10 -mx-6 lg:-mx-8 px-6 lg:px-8 py-2.5 bg-[var(--bg-canvas)] border-b border-[var(--border-subtle)]">
        <div className="flex flex-wrap items-center justify-between gap-3 min-w-0">
          {/* Âncoras dos 3 Níveis + Relações & Notas */}
          <nav
            aria-label={
              locale === "en"
                ? "Concept level navigation"
                : "Navegação por níveis do conceito"
            }
            className="flex items-center gap-1 overflow-x-auto max-w-full"
          >
            {sectionNavItems.map((item) => {
              const active = activeSectionId === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={() => setActiveSectionId(item.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-md text-[12px] whitespace-nowrap border transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.2,0,0,1)]",
                    active
                      ? "bg-[var(--bg-surface-2)] border-[var(--border-default)] text-[var(--text-primary)] font-medium"
                      : "bg-transparent border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-1)] hover:text-[var(--text-primary)]",
                  )}
                >
                  <span
                    className={cn(
                      "font-mono text-[10.5px] tabular-nums",
                      active
                        ? "text-[var(--accent-tech)]"
                        : "text-[var(--text-muted)]",
                    )}
                  >
                    {item.num}
                  </span>
                  <span>{item.label}</span>
                </a>
              );
            })}
          </nav>

          {/* Ações rápidas persistidas */}
          <div className="flex flex-wrap items-center gap-2 min-w-0 max-w-full">
            {IS_READ_ONLY ? null : (
              <>
            {/* Favoritar */}
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void handleToggleFavorite()}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? locale === "en"
                    ? "Remove concept from favorites"
                    : "Remover conceito dos favoritos"
                  : locale === "en"
                    ? "Add concept to favorites"
                    : "Adicionar conceito aos favoritos"
              }
              className={cn(
                isFavorite &&
                  "border-[rgba(226,168,59,0.35)] text-[var(--text-primary)]",
              )}
            >
              <Star
                size={13}
                strokeWidth={1.5}
                aria-hidden="true"
                className={
                  isFavorite
                    ? "text-[#E2A83B] fill-[#E2A83B]"
                    : "text-[var(--text-muted)]"
                }
              />
              <span className="hidden sm:inline">
                {isFavorite ? t.concept.favorited : t.concept.favorite}
              </span>
            </Button>

            {/* Seletor de Domínio */}
            <div className="relative inline-flex items-center max-w-full">
              <span
                className="pointer-events-none absolute left-2.5 z-[1] h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: masteryMeta.color }}
                aria-hidden="true"
              />
              <Select
                aria-label={t.concept.masteryLabel}
                value={masteryStatus}
                onChange={(event) =>
                  void handleMasteryChange(event.target.value as MasteryStatus)
                }
                wrapperClassName="w-auto max-w-full"
                className="h-7 pl-6 pr-7 text-[12px] w-auto min-w-[136px] max-w-full"
              >
                {MASTERY_STATUSES.map((status) => (
                  <option
                    key={status}
                    value={status}
                    className="bg-[#0F1116] text-[#F1F3F7]"
                  >
                    {enums.masteryStatus[status].label}
                  </option>
                ))}
              </Select>
            </div>
              </>
            )}

            {/* + Prompt Builder */}
            <Button
              variant={isInPromptTray ? "secondary" : "primary"}
              size="sm"
              onClick={handleTogglePromptBuilder}
              aria-pressed={isInPromptTray}
              className={cn(
                isInPromptTray &&
                  "border-[var(--accent-tech-border)] bg-[var(--accent-tech-soft)] text-[var(--text-primary)] hover:bg-[rgba(107,164,255,0.18)]",
              )}
            >
              {isInPromptTray ? (
                <>
                  <Check
                    size={13}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="text-[var(--accent-tech)]"
                  />
                  <span>{t.library.inTray}</span>
                </>
              ) : (
                <>
                  <Plus size={13} strokeWidth={1.75} aria-hidden="true" />
                  <span>{t.nav.promptBuilder}</span>
                </>
              )}
            </Button>

            {/* Abrir no Grafo */}
            <Link
              href={`/grafo?focus=${encodeURIComponent(concept.slug)}`}
              className={buttonVariants({ variant: "secondary", size: "sm" })}
            >
              <Network size={13} strokeWidth={1.5} aria-hidden="true" />
              <span className="hidden md:inline">{t.concept.openInGraph}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* NÍVEL 1 — DESCOBERTA (Essencial)                                  */}
      {/* ================================================================= */}
      <section
        id="nivel-1-descoberta"
        aria-labelledby="heading-nivel-1"
        className="scroll-mt-[116px] space-y-6"
      >
        {/* Metadados + Cabeçalho Editorial */}
        <header className="space-y-4 pb-6 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent-tech)]">
              {locale === "en"
                ? `Level ${t.concept.levels.discovery}`
                : `Nível ${t.concept.levels.discovery}`}
            </span>
            <span
              aria-hidden="true"
              className="text-[var(--text-muted)] text-[11px]"
            >
              /
            </span>
            <Link
              href={`/biblioteca?category=${encodeURIComponent(concept.category.slug)}`}
              className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] hover:border-[var(--border-default)] hover:bg-[var(--bg-surface-2)] transition-colors"
            >
              <CategoryDot
                color={concept.category.accentColor}
                label={concept.category.name}
                size="sm"
              />
            </Link>
            <Badge variant="default" title={conceptTypeMeta.description}>
              {conceptTypeMeta.label}
            </Badge>
            <span
              title={editorialMeta.description}
              className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[11px] font-medium text-[var(--text-secondary)] leading-none whitespace-nowrap"
            >
              <span
                className="h-1.5 w-1.5 rounded-full shrink-0"
                style={{ backgroundColor: editorialMeta.color }}
                aria-hidden="true"
              />
              <span>{editorialMeta.label}</span>
            </span>
            <div className="inline-flex items-center h-[22px] px-2 rounded bg-[var(--bg-surface-1)] border border-[var(--border-subtle)]">
              <span
                className="inline-flex items-center gap-1.5 text-[12px] text-[var(--text-secondary)]"
                aria-label={`${t.concept.complexity}: ${complexityMeta.label}`}
                title={`${t.concept.complexity}: ${complexityMeta.label}`}
              >
                <span
                  className="inline-flex items-end gap-[2px] h-3.5"
                  aria-hidden="true"
                >
                  {[1, 2, 3].map((step, index) => (
                    <span
                      key={step}
                      className={cn(
                        "w-[3px] rounded-[1px]",
                        index === 0 ? "h-1.5" : index === 1 ? "h-2.5" : "h-3.5",
                      )}
                      style={{
                        backgroundColor:
                          step <= complexityMeta.level
                            ? complexityMeta.color
                            : "rgba(255, 255, 255, 0.12)",
                      }}
                    />
                  ))}
                </span>
                <span className="leading-none text-[12px]">
                  {complexityMeta.label}
                </span>
              </span>
            </div>
            <a
              href="#completude-editorial"
              className="inline-flex items-center gap-1.5 h-[22px] px-2 rounded bg-[var(--bg-surface-1)] border border-[var(--border-subtle)] font-mono text-[11px] tabular-nums text-[var(--text-muted)] hover:border-[var(--border-default)] hover:text-[var(--text-secondary)] transition-colors ml-auto"
              title={t.concept.completenessTitle}
            >
              <span>{t.library.columns.completeness}</span>
              <span className="text-[var(--text-primary)]">
                {concept.completeness.percentage}%
              </span>
            </a>
          </div>

          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h1
                id="heading-nivel-1"
                className="text-[26px] sm:text-[30px] font-semibold tracking-[-0.025em] leading-[1.18] text-[var(--text-primary)]"
              >
                {concept.name}
              </h1>
              {concept.acronym ? (
                <span className="inline-flex items-center h-6 px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-default)] font-mono text-[12px] font-medium tabular-nums text-[var(--text-secondary)]">
                  {concept.acronym}
                </span>
              ) : null}
            </div>

            {locale === "pt" && concept.ptName ? (
              <p className="text-[15px] text-[var(--text-secondary)] leading-[1.45]">
                {concept.ptName}
              </p>
            ) : locale === "en" && hasDistinctPtName ? (
              <p className="font-mono text-[11.5px] text-[var(--text-muted)] leading-[1.4]">
                pt-BR: {concept.ptName}
              </p>
            ) : null}
          </div>

          {/* Definição simples e objetiva */}
          <p className="text-[15px] leading-[1.68] text-[var(--text-primary)]/90 max-w-[68ch]">
            {concept.summary ||
              (locale === "en"
                ? "Executive summary pending editorial curation."
                : "Resumo executivo pendente de curadoria editorial.")}
          </p>
        </header>

        {/* Destaque Editorial: Problemas que esta técnica resolve */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] gap-4">
          <Panel padding="none" surface={1} className="overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2">
                <Compass
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[var(--accent-tech)] shrink-0"
                />
                <h2 className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">
                  {t.concept.problemsSolved}
                </h2>
              </div>
              <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                {concept.problemsSolved.length}
              </span>
            </div>

            {concept.problemsSolved.length > 0 ? (
              <ol className="divide-y divide-[var(--border-subtle)]">
                {concept.problemsSolved.map((problem, index) => (
                  <li
                    key={`${problem}-${index}`}
                    className="flex items-start gap-3 px-4 py-3"
                  >
                    <span className="font-mono text-[11px] tabular-nums text-[var(--accent-tech)] pt-0.5 shrink-0">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-[14px] leading-[1.55] text-[var(--text-primary)]/90 max-w-[68ch]">
                      {problem}
                    </span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="px-4 py-4 text-[13px] text-[var(--text-muted)]">
                {locale === "en"
                  ? "Solved problems list pending editorial curation."
                  : "Lista de problemas resolvidos pendente de curadoria."}
              </p>
            )}
          </Panel>

          {/* Onde utilizar + Tags clicáveis */}
          <div className="space-y-4">
            <Panel padding="none" surface={1} className="overflow-hidden">
              <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-subtle)]">
                <div className="flex items-center gap-2">
                  <Layers
                    size={15}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-[var(--text-muted)] shrink-0"
                  />
                  <h2 className="text-[14px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">
                    {t.concept.whereToUse}
                  </h2>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">
                  {concept.applications.length}
                </span>
              </div>

              {concept.applications.length > 0 ? (
                <ul className="px-4 py-3 space-y-2">
                  {concept.applications.map((app, index) => (
                    <li
                      key={`${app}-${index}`}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.55] text-[var(--text-secondary)]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 rounded-full bg-[var(--text-muted)] shrink-0"
                      />
                      <span>{app}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-3.5 text-[13px] text-[var(--text-muted)]">
                  {locale === "en"
                    ? "Practical applications pending curation."
                    : "Aplicações práticas pendentes de curadoria."}
                </p>
              )}
            </Panel>

            {/* Tags clicáveis */}
            <Panel padding="sm" surface={1}>
              <div className="flex items-center gap-1.5 mb-2.5">
                <TagIcon
                  size={13}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[var(--text-muted)]"
                />
                <span className="micro-label">{t.concept.tagsTaxonomy}</span>
              </div>
              {concept.tags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {concept.tags.map((tag) => (
                    <Link
                      key={tag.id}
                      href={`/biblioteca?tag=${encodeURIComponent(tag.slug)}`}
                      className={cn(
                        "inline-flex items-center gap-1.5 h-[22px] px-2 rounded",
                        "font-mono text-[11px] leading-none whitespace-nowrap",
                        "bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)]",
                        "hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] transition-colors",
                      )}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full shrink-0"
                        style={{ backgroundColor: tag.color }}
                        aria-hidden="true"
                      />
                      <span>#{tag.name}</span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="text-[12.5px] text-[var(--text-muted)]">
                  {locale === "en"
                    ? "No tags associated yet."
                    : "Nenhuma tag associada ainda."}
                </p>
              )}
            </Panel>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* NÍVEL 2 — COMPREENSÃO (Entenda como funciona)                     */}
      {/* ================================================================= */}
      <section
        id="nivel-2-compreensao"
        aria-labelledby="heading-nivel-2"
        className="scroll-mt-[116px] pt-8 border-t border-[var(--border-subtle)] space-y-6"
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent-tech)]">
            {locale === "en"
              ? `Level ${t.concept.levels.understanding}`
              : `Nível ${t.concept.levels.understanding}`}
          </p>
          <h2
            id="heading-nivel-2"
            className="mt-1 text-[20px] font-semibold tracking-[-0.02em] leading-[1.3] text-[var(--text-primary)]"
          >
            {t.concept.understandTitle}
          </h2>
        </div>

        {/* Explicação técnica aprofundada + Como funciona */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Panel padding="md" surface={1} className="space-y-3">
            <div className="flex items-center gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
              <BookOpen
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--text-muted)]"
              />
              <h3 className="text-[14px] font-medium text-[var(--text-primary)]">
                {t.concept.technicalExplanation}
              </h3>
            </div>
            {technicalParagraphs.length > 0 ? (
              <div className="space-y-3 max-w-[68ch]">
                {technicalParagraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-[14.5px] leading-[1.68] text-[var(--text-secondary)] whitespace-pre-line"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-[var(--text-muted)]">
                {locale === "en"
                  ? "In-depth technical explanation pending curation."
                  : "Explicação técnica aprofundada pendente de curadoria."}
              </p>
            )}
          </Panel>

          <Panel padding="md" surface={1} className="space-y-3">
            <div className="flex items-center gap-2 pb-2.5 border-b border-[var(--border-subtle)]">
              <Cpu
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--text-muted)]"
              />
              <h3 className="text-[14px] font-medium text-[var(--text-primary)]">
                {t.concept.howItWorks}
              </h3>
            </div>
            {howItWorksParagraphs.length > 0 ? (
              <div className="space-y-3 max-w-[68ch]">
                {howItWorksParagraphs.map((paragraph, index) => (
                  <p
                    key={index}
                    className="text-[14.5px] leading-[1.68] text-[var(--text-secondary)] whitespace-pre-line"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ) : (
              <p className="text-[13px] text-[var(--text-muted)]">
                {locale === "en"
                  ? "Internal mechanism description pending curation."
                  : "Descrição do mecanismo interno pendente de curadoria."}
              </p>
            )}
          </Panel>
        </div>

        {/* Demonstração visual interativa embutida (quando disponível) */}
        {concept.visualDemoKey ? (
          <ConceptVisualDemo
            demoKey={concept.visualDemoKey}
            conceptName={concept.name}
          />
        ) : null}

        {/* Comparações limpas lado a lado (2 colunas hairline) */}
        <div className="space-y-4">
          {/* Quando utilizar vs Quando NÃO utilizar */}
          <div className="grid grid-cols-1 md:grid-cols-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] overflow-hidden">
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[#38B97E] shrink-0"
                />
                <h3 className="text-[14px] font-medium text-[var(--text-primary)]">
                  {t.concept.whenToUse}
                </h3>
              </div>
              {concept.whenToUse.length > 0 ? (
                <ul className="space-y-2">
                  {concept.whenToUse.map((item, index) => (
                    <li
                      key={`${item}-${index}`}
                      className="flex items-start gap-2 text-[13.5px] leading-[1.55] text-[var(--text-secondary)] max-w-[68ch]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-[#38B97E] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-[var(--text-muted)]">
                  {locale === "en"
                    ? "Adoption criteria pending curation."
                    : "Critérios de adoção pendentes de curadoria."}
                </p>
              )}
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <MinusCircle
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[#E06C75] shrink-0"
                />
                <h3 className="text-[14px] font-medium text-[var(--text-primary)]">
                  {t.concept.whenNotToUse}
                </h3>
              </div>
              {concept.whenNotToUse.length > 0 ? (
                <ul className="space-y-2">
                  {concept.whenNotToUse.map((item, index) => (
                    <li
                      key={`${item}-${index}`}
                      className="flex items-start gap-2 text-[13.5px] leading-[1.55] text-[var(--text-secondary)] max-w-[68ch]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-[#E06C75] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-[var(--text-muted)]">
                  {locale === "en"
                    ? "Counter-indications pending curation."
                    : "Contra-indicações pendentes de curadoria."}
                </p>
              )}
            </div>
          </div>

          {/* Vantagens vs Limitações */}
          <div className="grid grid-cols-1 md:grid-cols-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-1)] divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)] overflow-hidden">
            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <ArrowUpRight
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[var(--accent-tech)] shrink-0"
                />
                <h3 className="text-[14px] font-medium text-[var(--text-primary)]">
                  {t.concept.advantages}
                </h3>
              </div>
              {concept.advantages.length > 0 ? (
                <ul className="space-y-2">
                  {concept.advantages.map((item, index) => (
                    <li
                      key={`${item}-${index}`}
                      className="flex items-start gap-2 text-[13.5px] leading-[1.55] text-[var(--text-secondary)] max-w-[68ch]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-[var(--accent-tech)] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-[var(--text-muted)]">
                  {locale === "en"
                    ? "Technical advantages pending curation."
                    : "Vantagens técnicas pendentes de curadoria."}
                </p>
              )}
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center gap-2">
                <ArrowDownRight
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[#E2A83B] shrink-0"
                />
                <h3 className="text-[14px] font-medium text-[var(--text-primary)]">
                  {t.concept.limitations}
                </h3>
              </div>
              {concept.limitations.length > 0 ? (
                <ul className="space-y-2">
                  {concept.limitations.map((item, index) => (
                    <li
                      key={`${item}-${index}`}
                      className="flex items-start gap-2 text-[13.5px] leading-[1.55] text-[var(--text-secondary)] max-w-[68ch]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-[#E2A83B] shrink-0"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[13px] text-[var(--text-muted)]">
                  {locale === "en"
                    ? "Limitations and trade-offs pending curation."
                    : "Limitações e trade-offs pendentes de curadoria."}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Mini Knowledge Graph embutido + Listas clicáveis de Relações */}
        <div id="relacoes-grafo" className="scroll-mt-[116px] space-y-4">
          <Panel padding="none" surface={1} className="overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--border-subtle)]">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <GitBranch
                    size={14}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-[var(--text-muted)]"
                  />
                  <span className="micro-label">{t.concept.miniGraphTitle}</span>
                </div>
                <h3 className="mt-0.5 text-[14px] font-medium text-[var(--text-primary)]">
                  {locale === "en"
                    ? `Conceptual neighborhood of ${concept.name}`
                    : `Vizinhança conceitual de ${concept.name}`}
                </h3>
              </div>

              <Link
                href={`/grafo?focus=${encodeURIComponent(concept.slug)}`}
                className={buttonVariants({ variant: "secondary", size: "sm" })}
              >
                <Network size={13} strokeWidth={1.5} aria-hidden="true" />
                <span>
                  {locale === "en"
                    ? "Explore full screen"
                    : "Explorar em tela cheia"}
                </span>
              </Link>
            </div>

            <div className="h-[360px] sm:h-[400px] w-full">
              <KnowledgeGraphCanvas
                data={localGraphData}
                compact
                focusSlug={concept.slug}
                initialDepth={1}
                onNavigateConcept={(targetSlug) => {
                  router.push(`/conceitos/${encodeURIComponent(targetSlug)}`);
                }}
              />
            </div>
          </Panel>

          {/* Listas clicáveis de Relações agrupadas por tipo */}
          {groupedRelations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {groupedRelations.map((group) => (
                <Panel
                  key={group.type}
                  padding="none"
                  surface={1}
                  className="overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-subtle)]">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="h-2 w-2 rounded-full shrink-0"
                        style={{ backgroundColor: group.meta.color }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <h4 className="text-[13.5px] font-medium text-[var(--text-primary)] truncate">
                          {group.title}
                        </h4>
                        <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                          {group.subtitle}
                        </p>
                      </div>
                    </div>
                    <Badge variant="subtle">{group.items.length}</Badge>
                  </div>

                  <ul className="divide-y divide-[var(--border-subtle)]">
                    {group.items.map((rel) => {
                      const directionLabel =
                        rel.relationType === "prerequisite"
                          ? rel.direction === "incoming"
                            ? enums.relationType.prerequisite.label
                            : locale === "en"
                              ? "Unlocks"
                              : "Desbloqueia"
                          : null;

                      return (
                        <li key={rel.relationId}>
                          <Link
                            href={`/conceitos/${encodeURIComponent(rel.concept.slug)}`}
                            className="block px-4 py-3 hover:bg-[var(--bg-surface-2)] transition-colors group"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <CategoryDot
                                    color={rel.concept.categoryAccentColor}
                                    size="sm"
                                  />
                                  <span className="text-[13.5px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
                                    {rel.concept.name}
                                  </span>
                                  {rel.concept.acronym ? (
                                    <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                                      ({rel.concept.acronym})
                                    </span>
                                  ) : null}
                                </div>
                                {locale === "pt" && rel.concept.ptName ? (
                                  <p className="mt-0.5 text-[12px] text-[var(--text-muted)]">
                                    {rel.concept.ptName}
                                  </p>
                                ) : locale === "en" ? (
                                  <p className="mt-0.5 text-[11.5px] text-[var(--text-muted)]">
                                    {rel.concept.categoryName}
                                  </p>
                                ) : null}
                              </div>

                              <div className="flex items-center gap-1.5 shrink-0">
                                {directionLabel ? (
                                  <Badge variant="subtle">
                                    {directionLabel}
                                  </Badge>
                                ) : null}
                                <ArrowUpRight
                                  size={13}
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                  className="text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors"
                                />
                              </div>
                            </div>

                            {rel.description ? (
                              <p className="mt-1.5 text-[12.5px] leading-[1.5] text-[var(--text-secondary)]">
                                {rel.description}
                              </p>
                            ) : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </Panel>
              ))}
            </div>
          ) : (
            <Panel padding="md" surface={1}>
              <p className="text-[13px] text-[var(--text-muted)]">
                {t.concept.noRelations}
              </p>
            </Panel>
          )}
        </div>
      </section>

      {/* ================================================================= */}
      {/* NÍVEL 3 — APLICAÇÃO (Transforme conhecimento em instrução)        */}
      {/* ================================================================= */}
      <section
        id="nivel-3-aplicacao"
        aria-labelledby="heading-nivel-3"
        className="scroll-mt-[116px] pt-8 border-t border-[var(--border-subtle)] space-y-6"
      >
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent-tech)]">
            {locale === "en"
              ? `Level ${t.concept.levels.application}`
              : `Nível ${t.concept.levels.application}`}
          </p>
          <h2
            id="heading-nivel-3"
            className="mt-1 text-[20px] font-semibold tracking-[-0.02em] leading-[1.3] text-[var(--text-primary)]"
          >
            {locale === "en"
              ? "Turn knowledge into implementation & AI instructions"
              : "Transforme conhecimento em instrução e implementação"}
          </h2>
        </div>

        {/* Contexto de desenvolvimento: tecnologias, linguagens e bibliotecas */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Panel padding="md" surface={1} className="space-y-3">
            <div className="flex items-center gap-2">
              <Wrench
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--text-muted)]"
              />
              <h3 className="micro-label">{t.concept.technologies}</h3>
            </div>
            {concept.technologies.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {concept.technologies.map((tech) => (
                  <Badge key={tech} variant="default">
                    {tech}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-[12.5px] text-[var(--text-muted)]">
                {locale === "en" ? "Pending curation." : "Pendente de curadoria."}
              </p>
            )}
          </Panel>

          <Panel padding="md" surface={1} className="space-y-3">
            <div className="flex items-center gap-2">
              <Code2
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--text-muted)]"
              />
              <h3 className="micro-label">{t.concept.languages}</h3>
            </div>
            {concept.languages.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {concept.languages.map((lang) => (
                  <Badge key={lang} variant="accent">
                    {lang}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-[12.5px] text-[var(--text-muted)]">
                {locale === "en" ? "Pending curation." : "Pendente de curadoria."}
              </p>
            )}
          </Panel>

          <Panel padding="md" surface={1} className="space-y-3">
            <div className="flex items-center gap-2">
              <Layers
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--text-muted)]"
              />
              <h3 className="micro-label">{t.concept.libraries}</h3>
            </div>
            {concept.libraries.length > 0 ? (
              <ul className="space-y-2">
                {concept.libraries.map((lib) => (
                  <li
                    key={`${lib.name}-${lib.ecosystem}`}
                    className="flex items-center justify-between gap-2 text-[12.5px]"
                  >
                    {lib.url ? (
                      <a
                        href={lib.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-[var(--text-primary)] hover:text-[var(--accent-tech)] transition-colors min-w-0 truncate"
                      >
                        <span className="truncate font-medium">{lib.name}</span>
                        <ExternalLink
                          size={11}
                          strokeWidth={1.5}
                          aria-hidden="true"
                          className="shrink-0 text-[var(--text-muted)]"
                        />
                      </a>
                    ) : (
                      <span className="text-[var(--text-primary)] font-medium truncate">
                        {lib.name}
                      </span>
                    )}
                    <span className="font-mono text-[10.5px] text-[var(--text-muted)] shrink-0">
                      {lib.ecosystem}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[12.5px] text-[var(--text-muted)]">
                {locale === "en"
                  ? "No libraries registered yet."
                  : "Nenhuma biblioteca registrada ainda."}
              </p>
            )}
          </Panel>
        </div>

        {/* Exemplo de código */}
        <Panel padding="none" surface={1} className="overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
            <div className="flex items-center gap-2 min-w-0">
              <FileCode2
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--text-muted)] shrink-0"
              />
              <span className="text-[13px] font-medium text-[var(--text-primary)]">
                {t.concept.codeExample}
              </span>
              {hasCodeExample && concept.codeLanguage ? (
                <Badge variant="default">{concept.codeLanguage}</Badge>
              ) : null}
            </div>

            {hasCodeExample && concept.codeExample ? (
              <CopyButton
                text={concept.codeExample}
                label={locale === "en" ? "Copy code" : "Copiar código"}
                copiedLabel={locale === "en" ? "Code copied" : "Código copiado"}
              />
            ) : null}
          </div>

          {hasCodeExample && concept.codeExample ? (
            <pre className="p-4 overflow-x-auto bg-[var(--bg-canvas)] font-mono text-[12.5px] leading-[1.65] text-[var(--text-primary)] tabular-nums">
              <code>{concept.codeExample}</code>
            </pre>
          ) : (
            <div className="flex items-center gap-2.5 px-4 py-5 bg-[var(--bg-canvas)]/60 text-[13px] text-[var(--text-muted)]">
              <AlertTriangle
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[#E2A83B] shrink-0"
              />
              <span>{t.concept.codePendingNotice}</span>
            </div>
          )}
        </Panel>

        {/* Instruções para Agentes de IA */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal
                size={15}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--accent-tech)]"
              />
              <h3 className="text-[15px] font-medium tracking-[-0.01em] text-[var(--text-primary)]">
                {t.concept.aiPromptsTitle}
              </h3>
            </div>

            <Link
              href="/prompt-builder"
              className="text-[12px] font-mono text-[var(--accent-tech)] hover:underline"
            >
              {locale === "en"
                ? "Combine in Prompt Builder →"
                : "Combinar no Prompt Builder →"}
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Prompt básico */}
            <Panel padding="none" surface={1} className="overflow-hidden flex flex-col">
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
                <span className="micro-label">{t.concept.basicPrompt}</span>
                {hasBasicPrompt ? (
                  <CopyButton
                    text={concept.aiBasicPrompt}
                    label={t.common.copy}
                    copiedLabel={t.common.copied}
                  />
                ) : null}
              </div>
              <div className="p-4 flex-1 bg-[var(--bg-canvas)]/60">
                {hasBasicPrompt ? (
                  <p className="font-mono text-[12.5px] leading-[1.65] text-[var(--text-primary)]/90 whitespace-pre-wrap break-words">
                    {concept.aiBasicPrompt}
                  </p>
                ) : (
                  <p className="text-[12.5px] text-[var(--text-muted)]">
                    {locale === "en"
                      ? "Basic prompt pending curation."
                      : "Prompt básico pendente de curadoria."}
                  </p>
                )}
              </div>
            </Panel>

            {/* Prompt avançado elaborado */}
            <Panel padding="none" surface={1} className="overflow-hidden flex flex-col">
              <div className="flex items-center justify-between gap-2 px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-2)]">
                <div className="flex items-center gap-1.5">
                  <Sparkles
                    size={12}
                    strokeWidth={1.5}
                    aria-hidden="true"
                    className="text-[var(--accent-tech)]"
                  />
                  <span className="micro-label">{t.concept.advancedPrompt}</span>
                </div>
                {hasAdvancedPrompt ? (
                  <CopyButton
                    text={concept.aiAdvancedPrompt}
                    label={t.common.copy}
                    copiedLabel={t.common.copied}
                  />
                ) : null}
              </div>
              <div className="p-4 flex-1 bg-[var(--bg-canvas)]/60">
                {hasAdvancedPrompt ? (
                  <p className="font-mono text-[12.5px] leading-[1.65] text-[var(--text-primary)]/90 whitespace-pre-wrap break-words">
                    {concept.aiAdvancedPrompt}
                  </p>
                ) : (
                  <p className="text-[12.5px] text-[var(--text-muted)]">
                    {locale === "en"
                      ? "Advanced prompt pending curation."
                      : "Prompt avançado pendente de curadoria."}
                  </p>
                )}
              </div>
            </Panel>
          </div>

          {/* Termos técnicos adicionais (aiKeywords) + Cuidados (aiCaveats) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Panel padding="md" surface={1} className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-[13px] font-medium text-[var(--text-primary)]">
                  {t.concept.keywordsTitle}
                </h4>
                {concept.aiKeywords.length > 0 ? (
                  <CopyButton
                    text={concept.aiKeywords.join(", ")}
                    label={locale === "en" ? "Copy terms" : "Copiar termos"}
                    copiedLabel={t.common.copied}
                    variant="ghost"
                  />
                ) : null}
              </div>

              {concept.aiKeywords.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {concept.aiKeywords.map((keyword) => (
                    <span
                      key={keyword}
                      className="inline-flex items-center h-[24px] px-2 rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] font-mono text-[11.5px] text-[var(--text-primary)]/90"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-[12.5px] text-[var(--text-muted)]">
                  {locale === "en"
                    ? "Additional prompt keywords pending curation."
                    : "Vocabulário adicional para prompts pendente de curadoria."}
                </p>
              )}
            </Panel>

            <Panel padding="md" surface={1} className="space-y-3">
              <div className="flex items-center gap-2">
                <ShieldAlert
                  size={15}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="text-[#E2A83B] shrink-0"
                />
                <h4 className="text-[13px] font-medium text-[var(--text-primary)]">
                  {t.concept.caveatsTitle}
                </h4>
              </div>

              {concept.aiCaveats.length > 0 ? (
                <ul className="space-y-2">
                  {concept.aiCaveats.map((caveat, index) => (
                    <li
                      key={`${caveat}-${index}`}
                      className="flex items-start gap-2.5 text-[13px] leading-[1.55] text-[var(--text-secondary)]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 rounded-full bg-[#E2A83B] shrink-0"
                      />
                      <span>{caveat}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-[12.5px] text-[var(--text-muted)]">
                  {locale === "en"
                    ? "Common AI pitfalls pending curation."
                    : "Armadilhas comuns de geração com IA pendentes de curadoria."}
                </p>
              )}
            </Panel>
          </div>
        </div>

        {/* Referências verificáveis */}
        <Panel padding="none" surface={1} className="overflow-hidden">
          <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-2">
              <ExternalLink
                size={14}
                strokeWidth={1.5}
                aria-hidden="true"
                className="text-[var(--text-muted)]"
              />
              <h3 className="text-[14px] font-medium text-[var(--text-primary)]">
                {t.concept.referencesTitle}
              </h3>
            </div>
            <Badge variant="subtle">{concept.references.length}</Badge>
          </div>

          {concept.references.length > 0 ? (
            <ul className="divide-y divide-[var(--border-subtle)]">
              {concept.references.map((ref) => (
                <li key={ref.id}>
                  <a
                    href={ref.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[var(--bg-surface-2)] transition-colors group"
                  >
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[13.5px] font-medium text-[var(--text-primary)] group-hover:text-[var(--accent-tech)] transition-colors">
                          {ref.title}
                        </span>
                        <Badge variant="default">
                          {enums.referenceKind[ref.kind].label}
                        </Badge>
                        {ref.verified ? (
                          <span className="inline-flex items-center gap-1 h-[20px] px-1.5 rounded bg-[rgba(56,185,126,0.1)] border border-[rgba(56,185,126,0.28)] font-mono text-[10.5px] text-[#38B97E]">
                            <Check
                              size={10}
                              strokeWidth={2}
                              aria-hidden="true"
                            />
                            <span>{t.concept.verifiedBadge}</span>
                          </span>
                        ) : (
                          <Badge variant="subtle">
                            {t.concept.unverifiedBadge}
                          </Badge>
                        )}
                      </div>
                      <p className="font-mono text-[11.5px] text-[var(--text-muted)] truncate">
                        {ref.sourceName ? `${ref.sourceName} · ` : ""}
                        {ref.url}
                      </p>
                    </div>

                    <ExternalLink
                      size={14}
                      strokeWidth={1.5}
                      aria-hidden="true"
                      className="text-[var(--text-muted)] group-hover:text-[var(--text-primary)] transition-colors shrink-0"
                    />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-4 py-4 text-[13px] text-[var(--text-muted)]">
              {t.concept.noReferences}
            </p>
          )}
        </Panel>
      </section>

      {/* ================================================================= */}
      {/* APRENDIZADO, NOTAS PESSOAIS & COMPLETUDE EDITORIAL                */}
      {/* ================================================================= */}
      <section
        id="relacoes-e-notas"
        aria-labelledby="heading-notas-curadoria"
        className="scroll-mt-[116px] pt-8 border-t border-[var(--border-subtle)] space-y-5"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--accent-tech)]">
              {t.concept.levels.relationsNotes}
            </p>
            <h2
              id="heading-notas-curadoria"
              className="mt-1 text-[20px] font-semibold tracking-[-0.02em] leading-[1.3] text-[var(--text-primary)]"
            >
              {locale === "en"
                ? "Personal learning & editorial audit"
                : "Aprendizado pessoal & auditoria editorial"}
            </h2>
          </div>

          <a
            href="#relacoes-grafo"
            className="text-[12px] font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            {locale === "en"
              ? `↑ View mini-graph & relations (${concept.relations.length})`
              : `↑ Ver mini-grafo e relações (${concept.relations.length})`}
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-4 items-start">
          {IS_READ_ONLY ? null : (
            <LearningPanel
              slug={concept.slug}
              initialNote={concept.note}
              viewCount={viewCount}
              lastViewedAt={lastViewedAt}
            />
          )}

          <div id="completude-editorial" className="scroll-mt-[116px]">
            <CompletenessPanel report={concept.completeness} />
          </div>
        </div>
      </section>
    </article>
  );
}
