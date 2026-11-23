import type { SimulationLinkDatum, SimulationNodeDatum } from "d3-force";
import type {
  ComplexityLevel,
  ConceptType,
  EditorialStatus,
  MasteryStatus,
  RelationType,
} from "@/domain/enums";
import type { Category, GraphData, GraphEdge, GraphNode } from "@/domain/types";

/**
 * Nó do Knowledge Graph compatível com `GraphNode` (`src/domain/types.ts` / `/api/graph`)
 * e extensível para payloads enriquecidos (como `problemsSolved` no mini-grafo ou API).
 */
export interface GraphNodeData extends GraphNode {
  id: string;
  slug: string;
  name: string;
  ptName: string;
  acronym: string | null;
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  categoryAccentColor: string;
  conceptType: ConceptType;
  complexity: ComplexityLevel;
  masteryStatus: MasteryStatus;
  editorialStatus: EditorialStatus;
  isFavorite: boolean;
  summary: string;
  degree: number;
  problemsSolved?: string[];
}

/**
 * Aresta direcional tipada compatível com `GraphEdge` (`src/domain/types.ts` / `/api/graph`).
 * Para `relationType === "prerequisite"`, `source` é o pré-requisito e `target` é o conceito dependente.
 */
export interface GraphEdgeData extends GraphEdge {
  id: string;
  source: string;
  target: string;
  relationType: RelationType;
  description: string;
}

/**
 * Categoria compatível com `Category` (`src/domain/types.ts`) e formatos compactos.
 */
export interface GraphCategoryData
  extends Partial<Omit<Category, "id" | "slug" | "name" | "accentColor">> {
  id: string;
  slug: string;
  name: string;
  accentColor: string;
}

/**
 * Payload completo aceito pelo KnowledgeGraphCanvas (compatível com `/api/graph` e mini-grafos).
 */
export interface GraphPayload extends GraphData {
  nodes: GraphNodeData[];
  edges: GraphEdgeData[];
  categories?: GraphCategoryData[];
}

export type GraphDepthFilter = "all" | 1 | 2 | 3;

export type GraphRelationGroupKey =
  | "prerequisites"
  | "unlocks"
  | "complementary"
  | "used_with"
  | "alternative"
  | "related";

export interface GraphInspectorRelationItem {
  edgeId: string;
  relationType: RelationType;
  description: string;
  node: GraphNodeData;
  isVisibleInGraph: boolean;
}

export interface GraphInspectorRelationGroup {
  key: GraphRelationGroupKey;
  label: string;
  color: string;
  dashed: boolean;
  items: GraphInspectorRelationItem[];
}

export interface GraphSimulationNode extends SimulationNodeDatum {
  id: string;
  data: GraphNodeData;
  radius: number;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  fx?: number | null;
  fy?: number | null;
}

export interface GraphSimulationLink
  extends SimulationLinkDatum<GraphSimulationNode> {
  id: string;
  sourceId: string;
  targetId: string;
  relationType: RelationType;
  description: string;
  curveFactor: number;
}
