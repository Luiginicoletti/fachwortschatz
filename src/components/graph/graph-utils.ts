import type { RelationType } from "@/domain/enums";
import type {
  GraphCategoryData,
  GraphDepthFilter,
  GraphEdgeData,
  GraphInspectorRelationGroup,
  GraphInspectorRelationItem,
  GraphNodeData,
  GraphRelationGroupKey,
} from "./types";

export const GRAPH_EDGE_STYLES: Record<
  RelationType,
  {
    color: string;
    dimColor: string;
    highlightColor: string;
    dashed: boolean;
    width: number;
    highlightWidth: number;
    arrowSize: number;
  }
> = {
  prerequisite: {
    color: "rgba(226, 168, 59, 0.78)",
    dimColor: "rgba(226, 168, 59, 0.14)",
    highlightColor: "#E2A83B",
    dashed: false,
    width: 1.4,
    highlightWidth: 2.1,
    arrowSize: 6.5,
  },
  complementary: {
    color: "rgba(107, 164, 255, 0.45)",
    dimColor: "rgba(107, 164, 255, 0.10)",
    highlightColor: "#6BA4FF",
    dashed: false,
    width: 1.15,
    highlightWidth: 1.85,
    arrowSize: 5,
  },
  used_with: {
    color: "rgba(107, 164, 255, 0.45)",
    dimColor: "rgba(107, 164, 255, 0.10)",
    highlightColor: "#6BA4FF",
    dashed: false,
    width: 1.15,
    highlightWidth: 1.85,
    arrowSize: 5,
  },
  alternative: {
    color: "rgba(156, 163, 178, 0.46)",
    dimColor: "rgba(156, 163, 178, 0.10)",
    highlightColor: "#9CA3B2",
    dashed: true,
    width: 1.15,
    highlightWidth: 1.75,
    arrowSize: 4.8,
  },
  related: {
    color: "rgba(255, 255, 255, 0.18)",
    dimColor: "rgba(255, 255, 255, 0.05)",
    highlightColor: "rgba(241, 243, 247, 0.62)",
    dashed: false,
    width: 1.0,
    highlightWidth: 1.6,
    arrowSize: 4.5,
  },
};

export function normalizeQuery(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function deriveGraphCategories(
  nodes: GraphNodeData[],
  provided?: GraphCategoryData[],
): Array<GraphCategoryData & { count: number }> {
  const counts = new Map<string, number>();
  for (const node of nodes) {
    counts.set(node.categorySlug, (counts.get(node.categorySlug) ?? 0) + 1);
  }

  if (provided && provided.length > 0) {
    return provided
      .map((cat) => ({
        ...cat,
        count: counts.get(cat.slug) ?? cat.conceptCount ?? 0,
      }))
      .filter((cat) => cat.count > 0);
  }

  const map = new Map<string, GraphCategoryData & { count: number }>();
  for (const node of nodes) {
    const existing = map.get(node.categorySlug);
    if (existing) {
      existing.count += 1;
    } else {
      map.set(node.categorySlug, {
        id: node.categoryId,
        slug: node.categorySlug,
        name: node.categoryName,
        accentColor: node.categoryAccentColor,
        count: 1,
      });
    }
  }

  return Array.from(map.values()).sort((a, b) =>
    a.name.localeCompare(b.name, "pt-BR"),
  );
}

/**
 * Calcula todos os nós a até `maxDepth` saltos (grafo não direcionado) a partir de `rootId`.
 */
export function computeNeighborhoodIds(
  rootId: string,
  edges: GraphEdgeData[],
  maxDepth: number,
): Set<string> {
  const adjacency = new Map<string, Set<string>>();
  for (const edge of edges) {
    let sSet = adjacency.get(edge.source);
    if (!sSet) {
      sSet = new Set();
      adjacency.set(edge.source, sSet);
    }
    sSet.add(edge.target);

    let tSet = adjacency.get(edge.target);
    if (!tSet) {
      tSet = new Set();
      adjacency.set(edge.target, tSet);
    }
    tSet.add(edge.source);
  }

  const visited = new Set<string>([rootId]);
  let frontier: string[] = [rootId];

  for (let depth = 0; depth < maxDepth; depth += 1) {
    const nextFrontier: string[] = [];
    for (const current of frontier) {
      const neighbors = adjacency.get(current);
      if (!neighbors) continue;
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          visited.add(neighbor);
          nextFrontier.push(neighbor);
        }
      }
    }
    if (nextFrontier.length === 0) break;
    frontier = nextFrontier;
  }

  return visited;
}

/**
 * Calcula toda a cadeia recursiva upstream de pré-requisitos de `targetNodeId`.
 * Convenção: em `prerequisite`, `source` é o pré-requisito de `target`.
 */
export function computePrerequisiteChain(
  targetNodeId: string,
  edges: GraphEdgeData[],
): {
  nodeIds: Set<string>;
  edgeIds: Set<string>;
  upstreamCount: number;
} {
  const incomingPrereqs = new Map<string, GraphEdgeData[]>();
  for (const edge of edges) {
    if (edge.relationType !== "prerequisite") continue;
    const list = incomingPrereqs.get(edge.target);
    if (list) {
      list.push(edge);
    } else {
      incomingPrereqs.set(edge.target, [edge]);
    }
  }

  const nodeIds = new Set<string>([targetNodeId]);
  const edgeIds = new Set<string>();
  const queue: string[] = [targetNodeId];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;
    const prereqEdges = incomingPrereqs.get(current);
    if (!prereqEdges) continue;

    for (const edge of prereqEdges) {
      edgeIds.add(edge.id);
      if (!nodeIds.has(edge.source)) {
        nodeIds.add(edge.source);
        queue.push(edge.source);
      }
    }
  }

  return {
    nodeIds,
    edgeIds,
    upstreamCount: Math.max(0, nodeIds.size - 1),
  };
}

/**
 * Filtra os nós e arestas visíveis conforme categoria, nó em foco, profundidade e destaque de pré-requisitos.
 */
export function filterGraphSubgraph(params: {
  nodes: GraphNodeData[];
  edges: GraphEdgeData[];
  categorySlug: string | null;
  focusNodeId: string | null;
  depth: GraphDepthFilter;
  highlightPrerequisites: boolean;
  prerequisiteChainNodeIds: Set<string> | null;
}): {
  visibleNodes: GraphNodeData[];
  visibleEdges: GraphEdgeData[];
  visibleNodeIdSet: Set<string>;
} {
  const {
    nodes,
    edges,
    categorySlug,
    focusNodeId,
    depth,
    highlightPrerequisites,
    prerequisiteChainNodeIds,
  } = params;

  let allowedIds: Set<string>;

  if (focusNodeId && depth !== "all") {
    allowedIds = computeNeighborhoodIds(focusNodeId, edges, depth);
  } else {
    allowedIds = new Set(nodes.map((n) => n.id));
  }

  if (categorySlug) {
    const categoryAllowed = new Set<string>();
    for (const node of nodes) {
      if (
        allowedIds.has(node.id) &&
        (node.categorySlug === categorySlug || node.id === focusNodeId)
      ) {
        categoryAllowed.add(node.id);
      }
    }
    allowedIds = categoryAllowed;
  }

  // Quando o modo de destacar pré-requisitos está ativo, garante visibilidade da cadeia inteira
  if (highlightPrerequisites && prerequisiteChainNodeIds) {
    for (const id of prerequisiteChainNodeIds) {
      allowedIds.add(id);
    }
  }

  const visibleNodes = nodes.filter((n) => allowedIds.has(n.id));
  const visibleNodeIdSet = new Set(visibleNodes.map((n) => n.id));
  const visibleEdges = edges.filter(
    (e) => visibleNodeIdSet.has(e.source) && visibleNodeIdSet.has(e.target),
  );

  return { visibleNodes, visibleEdges, visibleNodeIdSet };
}

/**
 * Calcula curvaturas individuais para que múltiplas arestas entre o mesmo par de nós não se sobreponham.
 */
export function computeEdgeCurveFactors(
  edges: GraphEdgeData[],
): Map<string, number> {
  const pairGroups = new Map<string, GraphEdgeData[]>();
  for (const edge of edges) {
    const [a, b] =
      edge.source < edge.target
        ? [edge.source, edge.target]
        : [edge.target, edge.source];
    const key = `${a}::${b}`;
    const list = pairGroups.get(key);
    if (list) {
      list.push(edge);
    } else {
      pairGroups.set(key, [edge]);
    }
  }

  const factors = new Map<string, number>();
  for (const group of pairGroups.values()) {
    if (group.length === 1) {
      factors.set(group[0].id, 0.085);
      continue;
    }

    const total = group.length;
    group.forEach((edge, idx) => {
      const centered = idx - (total - 1) / 2;
      const base = centered === 0 ? 0.06 : centered * 0.2;
      const directionSign = edge.source < edge.target ? 1 : -1;
      factors.set(edge.id, base * directionSign);
    });
  }

  return factors;
}

/**
 * Agrupa as relações de um nó selecionado para o GraphInspector.
 */
export function groupNodeRelations(
  nodeId: string,
  allNodesById: Map<string, GraphNodeData>,
  allEdges: GraphEdgeData[],
  visibleNodeIdSet: Set<string>,
): GraphInspectorRelationGroup[] {
  const buckets: Record<GraphRelationGroupKey, GraphInspectorRelationItem[]> = {
    prerequisites: [],
    unlocks: [],
    complementary: [],
    used_with: [],
    alternative: [],
    related: [],
  };

  const seenPerBucket: Record<GraphRelationGroupKey, Set<string>> = {
    prerequisites: new Set(),
    unlocks: new Set(),
    complementary: new Set(),
    used_with: new Set(),
    alternative: new Set(),
    related: new Set(),
  };

  const pushItem = (
    bucket: GraphRelationGroupKey,
    neighborId: string,
    edge: GraphEdgeData,
  ) => {
    if (seenPerBucket[bucket].has(neighborId)) return;
    const neighbor = allNodesById.get(neighborId);
    if (!neighbor) return;
    seenPerBucket[bucket].add(neighborId);
    buckets[bucket].push({
      edgeId: edge.id,
      relationType: edge.relationType,
      description: edge.description,
      node: neighbor,
      isVisibleInGraph: visibleNodeIdSet.has(neighborId),
    });
  };

  for (const edge of allEdges) {
    const isSource = edge.source === nodeId;
    const isTarget = edge.target === nodeId;
    if (!isSource && !isTarget) continue;

    if (edge.relationType === "prerequisite") {
      if (isTarget) {
        pushItem("prerequisites", edge.source, edge);
      } else {
        pushItem("unlocks", edge.target, edge);
      }
      continue;
    }

    const neighborId = isSource ? edge.target : edge.source;
    if (edge.relationType === "complementary") {
      pushItem("complementary", neighborId, edge);
    } else if (edge.relationType === "used_with") {
      pushItem("used_with", neighborId, edge);
    } else if (edge.relationType === "alternative") {
      pushItem("alternative", neighborId, edge);
    } else {
      pushItem("related", neighborId, edge);
    }
  }

  for (const key of Object.keys(buckets) as GraphRelationGroupKey[]) {
    buckets[key].sort((a, b) => a.node.name.localeCompare(b.node.name, "pt-BR"));
  }

  const definitions: Array<{
    key: GraphRelationGroupKey;
    label: string;
    color: string;
    dashed: boolean;
  }> = [
    {
      key: "prerequisites",
      label: "Pré-requisitos",
      color: "#E2A83B",
      dashed: false,
    },
    {
      key: "unlocks",
      label: "Desbloqueia",
      color: "#E2A83B",
      dashed: false,
    },
    {
      key: "complementary",
      label: "Complementares",
      color: "#6BA4FF",
      dashed: false,
    },
    {
      key: "used_with",
      label: "Usados em conjunto",
      color: "#6BA4FF",
      dashed: false,
    },
    {
      key: "alternative",
      label: "Alternativas",
      color: "#9CA3B2",
      dashed: true,
    },
    {
      key: "related",
      label: "Relacionados",
      color: "rgba(255, 255, 255, 0.36)",
      dashed: false,
    },
  ];

  return definitions
    .map((def) => ({
      ...def,
      items: buckets[def.key],
    }))
    .filter((group) => group.items.length > 0);
}

/**
 * Busca nós por nome técnico, tradução PT-BR, sigla, slug ou categoria (sem acentos).
 */
export function searchGraphNodes(
  nodes: GraphNodeData[],
  rawQuery: string,
  limit = 7,
): GraphNodeData[] {
  const q = normalizeQuery(rawQuery);
  if (!q) return [];

  const scored: Array<{ node: GraphNodeData; score: number }> = [];

  for (const node of nodes) {
    const name = normalizeQuery(node.name);
    const ptName = normalizeQuery(node.ptName);
    const acronym = node.acronym ? normalizeQuery(node.acronym) : "";
    const slug = normalizeQuery(node.slug);
    const cat = normalizeQuery(node.categoryName);

    let score = 0;
    if (name === q || acronym === q || slug === q) {
      score = 100;
    } else if (name.startsWith(q) || acronym.startsWith(q)) {
      score = 80;
    } else if (ptName.startsWith(q)) {
      score = 70;
    } else if (name.includes(q) || slug.includes(q)) {
      score = 55;
    } else if (ptName.includes(q)) {
      score = 45;
    } else if (cat.includes(q)) {
      score = 25;
    }

    if (score > 0) {
      scored.push({ node, score: score + Math.min(node.degree, 12) * 0.25 });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return a.node.name.localeCompare(b.node.name, "pt-BR");
  });

  return scored.slice(0, limit).map((item) => item.node);
}

/**
 * Hash determinístico simples para posicionar nós inicialmente sem aleatoriedade entre renders.
 */
export function deterministicUnitHash(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 10000) / 10000;
}

export function computeNodeRadius(degree: number, compact: boolean): number {
  const base = compact ? 5.5 : 6.5;
  const scale = compact ? 2.0 : 2.5;
  const max = compact ? 14 : 17;
  return Math.min(max, base + Math.sqrt(Math.max(0, degree)) * scale);
}

export function getNextExpandedDepth(current: GraphDepthFilter): GraphDepthFilter {
  if (current === 1) return 2;
  if (current === 2) return 3;
  return "all";
}
