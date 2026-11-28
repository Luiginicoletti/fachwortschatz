import type { RelationType } from "@/domain/enums";
import type { ConceptDetail } from "@/domain/types";
import { DEFAULT_LOCALE, getEnumLabels, type Locale } from "@/i18n";

export type PromptBuilderMode = "concise" | "detailed" | "architecture";

export interface PromptBuilderInput {
  goal: string;
  targetStack: string;
  concepts: ConceptDetail[];
  extraConstraints?: string;
  mode?: PromptBuilderMode;
  includeCodeExpectations?: boolean;
  includeCaveats?: boolean;
  locale?: Locale;
}

export interface PromptActiveRelation {
  relationId: string;
  sourceSlug: string;
  sourceName: string;
  targetSlug: string;
  targetName: string;
  relationType: RelationType;
  relationLabel: string;
  description: string;
}

export interface PromptConceptSuggestion {
  slug: string;
  name: string;
  ptName: string;
  categoryName: string;
  categoryAccentColor: string;
  relationType: RelationType;
  reason: string;
  requiredBySlugs: string[];
  requiredByNames: string[];
}

export interface GeneratedPromptOutput {
  prompt: string;
  mode: PromptBuilderMode;
  activeRelations: PromptActiveRelation[];
  missingPrerequisites: PromptConceptSuggestion[];
  recommendedComplements: PromptConceptSuggestion[];
  keywords: string[];
  recommendedLibraries: Array<{ name: string; ecosystem: string; url?: string }>;
  stats: {
    conceptCount: number;
    activeRelationCount: number;
    missingPrerequisiteCount: number;
    caveatCount: number;
    characterCount: number;
    estimatedTokens: number;
  };
}

function uniqueStrings(values: string[]): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const val of values) {
    const trimmed = val.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      result.push(trimmed);
    }
  }
  return result;
}

/**
 * Extracts graph edges between selected concepts and identifies:
 * - missingPrerequisites: concepts where (prereq -> selected) via `prerequisite`
 *   (per seed convention: source is prerequisite knowledge for target)
 * - recommendedComplements: frequently paired `used_with` / `complementary` neighbors not yet selected
 */
function analyzeConceptGraph(
  selected: ConceptDetail[],
  locale: Locale,
): {
  activeRelations: PromptActiveRelation[];
  missingPrerequisites: PromptConceptSuggestion[];
  recommendedComplements: PromptConceptSuggestion[];
  orderedConcepts: ConceptDetail[];
} {
  const enumLabels = getEnumLabels(locale);
  const sortLocale = locale === "en" ? "en" : "pt-BR";
  const isEn = locale === "en";

  const selectedBySlug = new Map(selected.map((c) => [c.slug, c]));
  const seenEdgeIds = new Set<string>();
  const activeRelations: PromptActiveRelation[] = [];

  const missingPrereqMap = new Map<string, PromptConceptSuggestion>();
  const complementMap = new Map<string, PromptConceptSuggestion>();

  // For topological-like ordering: track prerequisites within selected set
  const selectedPrereqDeps = new Map<string, Set<string>>();
  for (const c of selected) {
    selectedPrereqDeps.set(c.slug, new Set());
  }

  for (const concept of selected) {
    for (const rel of concept.relations) {
      const neighbor = rel.concept;
      const isSelectedNeighbor = selectedBySlug.has(neighbor.slug);
      const relationLabel = enumLabels.relationType[rel.relationType].label;

      if (isSelectedNeighbor) {
        if (!seenEdgeIds.has(rel.relationId)) {
          seenEdgeIds.add(rel.relationId);
          const sourceSlug =
            rel.direction === "outgoing" ? concept.slug : neighbor.slug;
          const sourceName =
            rel.direction === "outgoing" ? concept.name : neighbor.name;
          const targetSlug =
            rel.direction === "outgoing" ? neighbor.slug : concept.slug;
          const targetName =
            rel.direction === "outgoing" ? neighbor.name : concept.name;

          activeRelations.push({
            relationId: rel.relationId,
            sourceSlug,
            sourceName,
            targetSlug,
            targetName,
            relationType: rel.relationType,
            relationLabel,
            description: rel.description,
          });

          if (rel.relationType === "prerequisite") {
            selectedPrereqDeps.get(targetSlug)?.add(sourceSlug);
          }
        }
        continue;
      }

      // Missing prerequisite: source -> target where relationType === "prerequisite"
      // When viewed from target (`concept`), `direction === "incoming"` means `neighbor` is prerequisite for `concept`.
      if (rel.relationType === "prerequisite" && rel.direction === "incoming") {
        const existing = missingPrereqMap.get(neighbor.slug);
        if (existing) {
          if (!existing.requiredBySlugs.includes(concept.slug)) {
            existing.requiredBySlugs.push(concept.slug);
            existing.requiredByNames.push(concept.name);
          }
        } else {
          const fallbackReason = isEn
            ? `${neighbor.name} is a direct prerequisite to implement ${concept.name} with technical rigor.`
            : `${neighbor.name} é pré-requisito direto para implementar ${concept.name} com rigor técnico.`;

          missingPrereqMap.set(neighbor.slug, {
            slug: neighbor.slug,
            name: neighbor.name,
            ptName: neighbor.ptName,
            categoryName: neighbor.categoryName,
            categoryAccentColor: neighbor.categoryAccentColor,
            relationType: "prerequisite",
            reason: rel.description || fallbackReason,
            requiredBySlugs: [concept.slug],
            requiredByNames: [concept.name],
          });
        }
      } else if (
        rel.relationType === "used_with" ||
        rel.relationType === "complementary"
      ) {
        const existing = complementMap.get(neighbor.slug);
        if (existing) {
          if (!existing.requiredBySlugs.includes(concept.slug)) {
            existing.requiredBySlugs.push(concept.slug);
            existing.requiredByNames.push(concept.name);
          }
        } else {
          const fallbackReason = isEn
            ? `Frequently paired (${relationLabel.toLowerCase()}) with ${concept.name}.`
            : `Frequentemente combinado (${relationLabel.toLowerCase()}) com ${concept.name}.`;

          complementMap.set(neighbor.slug, {
            slug: neighbor.slug,
            name: neighbor.name,
            ptName: neighbor.ptName,
            categoryName: neighbor.categoryName,
            categoryAccentColor: neighbor.categoryAccentColor,
            relationType: rel.relationType,
            reason: rel.description || fallbackReason,
            requiredBySlugs: [concept.slug],
            requiredByNames: [concept.name],
          });
        }
      }
    }
  }

  // Order concepts: prerequisites first (Kahn-style fallback preserving user order)
  const orderedConcepts: ConceptDetail[] = [];
  const placed = new Set<string>();
  const remaining = [...selected];

  let progressed = true;
  while (remaining.length > 0 && progressed) {
    progressed = false;
    for (let i = 0; i < remaining.length; i += 1) {
      const candidate = remaining[i];
      const deps = selectedPrereqDeps.get(candidate.slug) ?? new Set();
      const allDepsPlaced = Array.from(deps).every((dep) => placed.has(dep));
      if (allDepsPlaced) {
        orderedConcepts.push(candidate);
        placed.add(candidate.slug);
        remaining.splice(i, 1);
        progressed = true;
        break;
      }
    }
  }
  // Append any cycle members in original order
  for (const leftover of remaining) {
    orderedConcepts.push(leftover);
  }

  // Prioritize active relations: prerequisite -> used_with -> complementary -> alternative -> related
  const relOrder: RelationType[] = [
    "prerequisite",
    "used_with",
    "complementary",
    "alternative",
    "related",
  ];
  activeRelations.sort((a, b) => {
    const diff =
      relOrder.indexOf(a.relationType) - relOrder.indexOf(b.relationType);
    if (diff !== 0) return diff;
    return a.sourceName.localeCompare(b.sourceName, sortLocale);
  });

  const missingPrerequisites = Array.from(missingPrereqMap.values()).sort(
    (a, b) =>
      b.requiredBySlugs.length - a.requiredBySlugs.length ||
      a.name.localeCompare(b.name, sortLocale),
  );

  // Exclude anything already in missingPrerequisites from complements
  const recommendedComplements = Array.from(complementMap.values())
    .filter((item) => !missingPrereqMap.has(item.slug))
    .sort(
      (a, b) =>
        b.requiredBySlugs.length - a.requiredBySlugs.length ||
        a.name.localeCompare(b.name, sortLocale),
    )
    .slice(0, 6);

  return {
    activeRelations,
    missingPrerequisites,
    recommendedComplements,
    orderedConcepts,
  };
}

export function generateStructuredPrompt(
  input: PromptBuilderInput,
): GeneratedPromptOutput {
  const locale: Locale = input.locale ?? DEFAULT_LOCALE;
  const isEn = locale === "en";
  const enumLabels = getEnumLabels(locale);

  const mode: PromptBuilderMode = input.mode ?? "detailed";
  const includeCodeExpectations = input.includeCodeExpectations ?? true;
  const includeCaveats = input.includeCaveats ?? true;

  const {
    activeRelations,
    missingPrerequisites,
    recommendedComplements,
    orderedConcepts,
  } = analyzeConceptGraph(input.concepts, locale);

  const inferredTechnologies = uniqueStrings(
    orderedConcepts.flatMap((c) => c.technologies),
  );
  const inferredLanguages = uniqueStrings(
    orderedConcepts.flatMap((c) => c.languages),
  );
  const keywords = uniqueStrings(orderedConcepts.flatMap((c) => c.aiKeywords));

  const libraryMap = new Map<
    string,
    { name: string; ecosystem: string; url?: string }
  >();
  for (const concept of orderedConcepts) {
    for (const lib of concept.libraries) {
      const key = `${lib.name.toLowerCase()}::${lib.ecosystem.toLowerCase()}`;
      if (!libraryMap.has(key)) {
        libraryMap.set(key, lib);
      }
    }
  }
  const recommendedLibraries = Array.from(libraryMap.values());

  const lines: string[] = [];

  if (isEn) {
    lines.push("# Structured Technical Implementation Instruction");
    lines.push("");
    lines.push(
      "> Act as a senior software and graphics/systems engineer. Follow this specification strictly, honoring the exact role of each technique, layer boundaries, and the numerical and architectural constraints below.",
    );
    lines.push("");

    // 1. Objective
    lines.push("## 1. Objective");
    lines.push("");
    lines.push(input.goal.trim());
    lines.push("");

    // 2. Target Stack
    lines.push("## 2. Target Stack");
    lines.push("");
    if (input.targetStack.trim()) {
      lines.push(`- **Requested stack:** ${input.targetStack.trim()}`);
    } else {
      lines.push(
        "- **Requested stack:** Not explicitly specified — propose the most coherent stack for the technologies below and declare all dependencies before writing code.",
      );
    }
    if (inferredLanguages.length > 0) {
      lines.push(
        `- **Compatible languages:** ${inferredLanguages.slice(0, 8).join(", ")}`,
      );
    }
    if (inferredTechnologies.length > 0) {
      lines.push(
        `- **Related APIs / Runtimes:** ${inferredTechnologies.slice(0, 10).join(", ")}`,
      );
    }
    if (recommendedLibraries.length > 0) {
      const formattedLibs = recommendedLibraries
        .slice(0, 8)
        .map((lib) => `${lib.name} (${lib.ecosystem})`)
        .join(", ");
      lines.push(`- **Reference libraries:** ${formattedLibs}`);
    }
    lines.push("");

    // 3. Selected Concepts & Role of Each Technique
    lines.push("## 3. Selected Concepts & Role of Each Technique");
    lines.push("");
    lines.push(
      "Each technique below owns a clearly bounded responsibility in the solution (ordered from foundational prerequisites to higher layers):",
    );
    lines.push("");

    for (let i = 0; i < orderedConcepts.length; i += 1) {
      const c = orderedConcepts[i];
      const titleLabel = c.acronym ? `${c.name} (${c.acronym})` : c.name;
      const typeLabel = enumLabels.conceptType[c.conceptType].label;
      const complexityLabel = enumLabels.complexity[c.complexity].label;

      lines.push(`### 3.${i + 1}. ${titleLabel}`);
      lines.push(
        `- **Classification:** ${c.category.name} · ${typeLabel} · ${complexityLabel} complexity`,
      );
      if (c.summary) {
        lines.push(`- **Role in the solution:** ${c.summary}`);
      }
      if (c.problemsSolved.length > 0) {
        const relevantProblems =
          mode === "concise"
            ? c.problemsSolved.slice(0, 1)
            : c.problemsSolved.slice(0, 2);
        lines.push(`- **Problems solved:** ${relevantProblems.join(" | ")}`);
      }
      if (mode !== "concise" && c.howItWorks) {
        lines.push(`- **Expected mechanism:** ${c.howItWorks}`);
      }
      if (c.whenToUse.length > 0 && mode !== "concise") {
        lines.push(
          `- **Application criteria:** ${c.whenToUse.slice(0, 2).join("; ")}`,
        );
      }
      if (mode === "architecture" && c.aiAdvancedPrompt) {
        lines.push(`- **Architectural directive:** ${c.aiAdvancedPrompt}`);
      } else if (mode === "detailed" && c.aiBasicPrompt) {
        lines.push(`- **Core technical directive:** ${c.aiBasicPrompt}`);
      }
      if (c.aiKeywords.length > 0) {
        lines.push(
          `- **Exact technical vocabulary:** \`${c.aiKeywords.slice(0, 8).join("`, `")}\``,
        );
      }
      lines.push("");
    }

    // 4. Architecture & How Techniques Interconnect
    lines.push("## 4. Architecture & How Techniques Interconnect");
    lines.push("");

    if (activeRelations.length > 0) {
      lines.push(
        "Integrate the modules while explicitly preserving the contracts and dependencies mapped in the knowledge graph:",
      );
      lines.push("");
      for (const rel of activeRelations) {
        const detail = rel.description ? ` — ${rel.description}` : "";
        lines.push(
          `- **${rel.sourceName}** → **${rel.targetName}** (*${rel.relationLabel}*)${detail}`,
        );
      }
      lines.push("");
    } else if (orderedConcepts.length > 1) {
      lines.push(
        "The selected concepts belong to distinct layers without a direct registered graph edge; establish explicit typed data boundaries between them:",
      );
      lines.push("");
      for (let i = 0; i < orderedConcepts.length; i += 1) {
        const c = orderedConcepts[i];
        lines.push(
          `- **Stage ${i + 1} — ${c.name} (${c.category.name}):** isolate state, configuration parameters, and typed inputs/outputs before coupling into the next stage.`,
        );
      }
      lines.push("");
    } else if (orderedConcepts.length === 1) {
      const only = orderedConcepts[0];
      lines.push(
        `Structure the implementation around **${only.name}**, separating the pure algorithmic/mathematical core from the presentation, rendering, and configuration layer.`,
      );
      lines.push("");
    }

    if (orderedConcepts.length > 1) {
      const pipelineFlow = orderedConcepts.map((c) => c.name).join(" → ");
      lines.push(
        `- **Suggested composition & validation order:** ${pipelineFlow}`,
      );
      lines.push("");
    }

    if (missingPrerequisites.length > 0) {
      lines.push(
        "> **Note on unselected prerequisites:** If not already present in the codebase, ensure compatibility or state explicit assumptions for: " +
          missingPrerequisites
            .map(
              (p) =>
                `**${p.name}** (prerequisite for ${p.requiredByNames.join(", ")})`,
            )
            .join("; ") +
          ".",
      );
      lines.push("");
    }

    // 5. Implementation Requirements
    lines.push("## 5. Implementation Requirements");
    lines.push("");
    lines.push(
      "1. **Modular, strictly typed architecture:** separate tunable parameters, computational/mathematical core, and scene/UI or runtime integration.",
    );
    lines.push(
      "2. **Explicit contracts:** declare physical/spatial units, coordinate systems, deterministic seeds (when applicable), and resource disposal policies (buffers, textures, listeners).",
    );
    if (includeCodeExpectations) {
      lines.push(
        "3. **Verifiable incremental delivery:** present the file layout and data contracts first, followed by the complete, working implementation with zero silent placeholders or unfinished TODOs.",
      );
      lines.push(
        "4. **Instrumentation & observability:** expose minimal controls or telemetry metrics to inspect each technique's critical parameters at runtime.",
      );
    }
    if (input.extraConstraints && input.extraConstraints.trim()) {
      lines.push("");
      lines.push("### Additional Project Constraints");
      lines.push(input.extraConstraints.trim());
    }
    lines.push("");

    // 6. Constraints & Technical Caveats
    let totalCaveats = 0;
    if (includeCaveats) {
      lines.push("## 6. Constraints & Technical Caveats");
      lines.push("");
      lines.push(
        "Avoid classic implementation pitfalls and respect the known bounds of each technique:",
      );
      lines.push("");

      for (const c of orderedConcepts) {
        const conceptCaveats = uniqueStrings([
          ...c.aiCaveats,
          ...(mode === "concise" ? c.limitations.slice(0, 1) : c.limitations),
          ...(mode === "architecture" ? c.whenNotToUse.slice(0, 2) : []),
        ]);

        if (conceptCaveats.length === 0) continue;

        lines.push(`### ${c.name}`);
        for (const caveat of conceptCaveats) {
          lines.push(`- ${caveat}`);
          totalCaveats += 1;
        }
        lines.push("");
      }

      if (totalCaveats === 0) {
        lines.push(
          "- Validate numerical stability, edge cases, memory footprint, and graceful degradation on constrained hardware.",
        );
        lines.push("");
      }
    }

    // 7. Verification & Quality Criteria
    lines.push("## 7. Verification & Quality Criteria");
    lines.push("");
    lines.push(
      "Before considering the implementation complete, explicitly verify and report:",
    );
    lines.push("");
    lines.push(
      `- [ ] **Technical fidelity:** all concepts (${orderedConcepts.map((c) => c.name).join(", ")}) are genuinely implemented in their specified roles rather than merely referenced in comments.`,
    );
    lines.push(
      "- [ ] **Edge cases & stability:** test extreme inputs, zero/null values, viewport resizing, variable frame rates, and external resource/API failures.",
    );
    lines.push(
      "- [ ] **Lifecycle management:** zero memory leaks, dangling GPU buffers, event listeners, or active timers upon unmount/reset.",
    );
    lines.push(
      "- [ ] **Measurable verification:** include test cases or an objective benchmark checklist (e.g., determinism, numerical stability, frame time/memory budget, or draw calls in the target scenario).",
    );
    if (keywords.length > 0) {
      lines.push(
        `- [ ] **Terminological consistency:** code, comments, and parameters consistently use exact terminology (${keywords.slice(0, 10).join(", ")}).`,
      );
    }

    const prompt = lines.join("\n").trim();

    return {
      prompt,
      mode,
      activeRelations,
      missingPrerequisites,
      recommendedComplements,
      keywords,
      recommendedLibraries,
      stats: {
        conceptCount: orderedConcepts.length,
        activeRelationCount: activeRelations.length,
        missingPrerequisiteCount: missingPrerequisites.length,
        caveatCount: totalCaveats,
        characterCount: prompt.length,
        estimatedTokens: Math.ceil(prompt.length / 4),
      },
    };
  }

  // -------------------------------------------------------------------------
  // Portuguese (PT-BR) default output
  // -------------------------------------------------------------------------
  lines.push("# Instrução Técnica Estruturada para Implementação");
  lines.push("");
  lines.push(
    "> Atue como engenheiro de software e gráficos/sistemas sênior. Siga esta especificação de forma rigorosa, respeitando os papéis exatos de cada técnica, o acoplamento entre camadas e as restrições numéricas e arquiteturais abaixo.",
  );
  lines.push("");

  // 1. Objetivo
  lines.push("## 1. Objetivo");
  lines.push("");
  lines.push(input.goal.trim());
  lines.push("");

  // 2. Stack Alvo
  lines.push("## 2. Stack Alvo");
  lines.push("");
  if (input.targetStack.trim()) {
    lines.push(`- **Stack solicitada:** ${input.targetStack.trim()}`);
  } else {
    lines.push(
      "- **Stack solicitada:** Não especificada explicitamente — proponha a stack mais coerente com as tecnologias abaixo e declare todas as dependências antes de codificar.",
    );
  }
  if (inferredLanguages.length > 0) {
    lines.push(
      `- **Linguagens compatíveis com as técnicas:** ${inferredLanguages.slice(0, 8).join(", ")}`,
    );
  }
  if (inferredTechnologies.length > 0) {
    lines.push(
      `- **APIs / Runtimes relacionados:** ${inferredTechnologies.slice(0, 10).join(", ")}`,
    );
  }
  if (recommendedLibraries.length > 0) {
    const formattedLibs = recommendedLibraries
      .slice(0, 8)
      .map((lib) => `${lib.name} (${lib.ecosystem})`)
      .join(", ");
    lines.push(`- **Bibliotecas de referência:** ${formattedLibs}`);
  }
  lines.push("");

  // 3. Conceitos & Papel Específico de Cada Técnica
  lines.push("## 3. Conceitos & Papel Específico de Cada Técnica");
  lines.push("");
  lines.push(
    "Cada técnica abaixo desempenha uma responsabilidade delimitada na solução (ordenadas das bases/pré-requisitos para camadas superiores):",
  );
  lines.push("");

  for (let i = 0; i < orderedConcepts.length; i += 1) {
    const c = orderedConcepts[i];
    const titleLabel = c.acronym ? `${c.name} (${c.acronym})` : c.name;
    const ptLabel = c.ptName ? ` — *${c.ptName}*` : "";
    const typeLabel = enumLabels.conceptType[c.conceptType].label;
    const complexityLabel = enumLabels.complexity[c.complexity].label;

    lines.push(`### 3.${i + 1}. ${titleLabel}${ptLabel}`);
    lines.push(
      `- **Classificação:** ${c.category.name} · ${typeLabel} · Complexidade ${complexityLabel}`,
    );
    if (c.summary) {
      lines.push(`- **Papel na solução:** ${c.summary}`);
    }
    if (c.problemsSolved.length > 0) {
      const relevantProblems =
        mode === "concise"
          ? c.problemsSolved.slice(0, 1)
          : c.problemsSolved.slice(0, 2);
      lines.push(
        `- **Problema que resolve:** ${relevantProblems.join(" | ")}`,
      );
    }
    if (mode !== "concise" && c.howItWorks) {
      lines.push(`- **Mecanismo esperado:** ${c.howItWorks}`);
    }
    if (c.whenToUse.length > 0 && mode !== "concise") {
      lines.push(
        `- **Critério de aplicação:** ${c.whenToUse.slice(0, 2).join("; ")}`,
      );
    }
    if (mode === "architecture" && c.aiAdvancedPrompt) {
      lines.push(`- **Diretriz arquitetural específica:** ${c.aiAdvancedPrompt}`);
    } else if (mode === "detailed" && c.aiBasicPrompt) {
      lines.push(`- **Diretriz técnica base:** ${c.aiBasicPrompt}`);
    }
    if (c.aiKeywords.length > 0) {
      lines.push(
        `- **Vocabulário técnico exato:** \`${c.aiKeywords.slice(0, 8).join("`, `")}\``,
      );
    }
    lines.push("");
  }

  // 4. Arquitetura e Como as Técnicas se Relacionam
  lines.push("## 4. Arquitetura e Como as Técnicas se Relacionam");
  lines.push("");

  if (activeRelations.length > 0) {
    lines.push(
      "Integre os módulos respeitando explicitamente os contratos e dependências mapeados no grafo de conhecimento:",
    );
    lines.push("");
    for (const rel of activeRelations) {
      const detail = rel.description ? ` — ${rel.description}` : "";
      lines.push(
        `- **${rel.sourceName}** → **${rel.targetName}** (*${rel.relationLabel}*)${detail}`,
      );
    }
    lines.push("");
  } else if (orderedConcepts.length > 1) {
    lines.push(
      "Os conceitos selecionados pertencem a camadas distintas sem aresta direta cadastrada no grafo; defina fronteiras explícitas de dados entre eles:",
    );
    lines.push("");
    for (let i = 0; i < orderedConcepts.length; i += 1) {
      const c = orderedConcepts[i];
      lines.push(
        `- **Etapa ${i + 1} — ${c.name} (${c.category.name}):** isole estado, parâmetros e entradas/saídas tipadas antes de acoplar ao estágio seguinte.`,
      );
    }
    lines.push("");
  } else if (orderedConcepts.length === 1) {
    const only = orderedConcepts[0];
    lines.push(
      `Estruture a implementação ao redor de **${only.name}**, separando núcleo algorítmico/matemático puro da camada de apresentação/renderização e configuração.`,
    );
    lines.push("");
  }

  if (orderedConcepts.length > 1) {
    const pipelineFlow = orderedConcepts.map((c) => c.name).join(" → ");
    lines.push(`- **Ordem sugerida de composição e validação:** ${pipelineFlow}`);
    lines.push("");
  }

  if (missingPrerequisites.length > 0) {
    lines.push(
      "> **Nota sobre pré-requisitos não selecionados explicitamente:** Caso ainda não estejam implementados no projeto, garanta compatibilidade ou declare suposições explícitas para: " +
        missingPrerequisites
          .map(
            (p) =>
              `**${p.name}** (pré-requisito de ${p.requiredByNames.join(", ")})`,
          )
          .join("; ") +
        ".",
    );
    lines.push("");
  }

  // 5. Requisitos de Implementação
  lines.push("## 5. Requisitos de Implementação");
  lines.push("");
  lines.push(
    "1. **Arquitetura modular e tipada:** separe parâmetros configuráveis, núcleo computacional/matemático e integração de cena/UI ou runtime.",
  );
  lines.push(
    "2. **Contratos explícitos:** declare unidades físicas/espaciais, sistemas de coordenadas, sementes determinísticas (quando aplicável) e políticas de descarte de recursos (buffers, texturas, listeners).",
  );
  if (includeCodeExpectations) {
    lines.push(
      "3. **Entrega incremental verificável:** apresente primeiro o plano de arquivos e contratos de dados, depois a implementação completa e funcional sem placeholders ou TODOs silenciosos.",
    );
    lines.push(
      "4. **Instrumentação e observabilidade:** exponha controles ou métricas mínimas para inspecionar os parâmetros críticos de cada técnica em execução.",
    );
  }
  if (input.extraConstraints && input.extraConstraints.trim()) {
    lines.push("");
    lines.push("### Restrições Adicionais do Projeto");
    lines.push(input.extraConstraints.trim());
  }
  lines.push("");

  // 6. Restrições e Cuidados Técnicos (aiCaveats + limitations + whenNotToUse)
  let totalCaveats = 0;
  if (includeCaveats) {
    lines.push("## 6. Restrições e Cuidados Técnicos (Anti-Armadilhas)");
    lines.push("");
    lines.push(
      "Evite os erros clássicos de implementação e respeite os limites conhecidos de cada técnica:",
    );
    lines.push("");

    for (const c of orderedConcepts) {
      const conceptCaveats = uniqueStrings([
        ...c.aiCaveats,
        ...(mode === "concise" ? c.limitations.slice(0, 1) : c.limitations),
        ...(mode === "architecture" ? c.whenNotToUse.slice(0, 2) : []),
      ]);

      if (conceptCaveats.length === 0) continue;

      lines.push(`### ${c.name}`);
      for (const caveat of conceptCaveats) {
        lines.push(`- ${caveat}`);
        totalCaveats += 1;
      }
      lines.push("");
    }

    if (totalCaveats === 0) {
      lines.push(
        "- Valide estabilidade numérica, casos de borda, uso de memória e degradação graciosa em hardware restrito.",
      );
      lines.push("");
    }
  }

  // 7. Critérios de Qualidade e Verificação
  lines.push("## 7. Critérios de Qualidade e Verificação");
  lines.push("");
  lines.push(
    "Antes de considerar a implementação concluída, valide e reporte explicitamente:",
  );
  lines.push("");
  lines.push(
    `- [ ] **Fidelidade técnica:** todos os conceitos (${orderedConcepts.map((c) => c.name).join(", ")}) estão efetivamente aplicados com o papel especificado e não apenas mencionados em comentários.`,
  );
  lines.push(
    "- [ ] **Casos de borda e estabilidade:** testar entradas extremas, valores nulos/zero, redimensionamento, taxa de quadros variável e falhas de recursos externos/API.",
  );
  lines.push(
    "- [ ] **Gestão de ciclo de vida:** nenhum vazamento de memória, buffers GPU, event listeners ou timers pendentes ao desmontar/reiniciar.",
  );
  lines.push(
    "- [ ] **Verificação mensurável:** incluir casos de teste ou roteiro objetivo de medição (ex.: determinismo, estabilidade numérica, custo de tempo/memória ou draw calls no cenário declarado).",
  );
  if (keywords.length > 0) {
    lines.push(
      `- [ ] **Consistência terminológica:** código, comentários e parâmetros usam terminologia precisa (${keywords.slice(0, 10).join(", ")}).`,
    );
  }

  const prompt = lines.join("\n").trim();

  return {
    prompt,
    mode,
    activeRelations,
    missingPrerequisites,
    recommendedComplements,
    keywords,
    recommendedLibraries,
    stats: {
      conceptCount: orderedConcepts.length,
      activeRelationCount: activeRelations.length,
      missingPrerequisiteCount: missingPrerequisites.length,
      caveatCount: totalCaveats,
      characterCount: prompt.length,
      estimatedTokens: Math.ceil(prompt.length / 4),
    },
  };
}
