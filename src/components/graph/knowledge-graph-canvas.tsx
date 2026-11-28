"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useRouter } from "next/navigation";
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  type Simulation,
} from "d3-force";
import {
  Filter,
  GitBranch,
  Maximize2,
  Minus,
  Plus,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { CategoryDot } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/components/ui/cn";
import { useI18n } from "@/i18n/provider";
import { useLearningEntries } from "@/store/learning.store";
import { GraphInspector } from "./graph-inspector";
import {
  GRAPH_EDGE_STYLES,
  computeEdgeCurveFactors,
  computeNodeRadius,
  computePrerequisiteChain,
  deriveGraphCategories,
  deterministicUnitHash,
  filterGraphSubgraph,
  getNextExpandedDepth,
  groupNodeRelations,
  searchGraphNodes,
} from "./graph-utils";
import type {
  GraphDepthFilter,
  GraphNodeData,
  GraphPayload,
  GraphSimulationLink,
  GraphSimulationNode,
} from "./types";

export interface KnowledgeGraphCanvasProps {
  data: GraphPayload;
  compact?: boolean;
  focusSlug?: string;
  initialDepth?: GraphDepthFilter;
  className?: string;
  onSelectConcept?: (node: GraphNodeData | null) => void;
  onNavigateConcept?: (slug: string) => void;
}

interface CameraState {
  x: number;
  y: number;
  scale: number;
}

interface LabelBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const MIN_ZOOM = 0.25;
const MAX_ZOOM = 3.2;

function subscribeReducedMotion(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getReducedMotionSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getReducedMotionServerSnapshot(): boolean {
  return false;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function resolveLinkEnd(
  end: string | number | GraphSimulationNode,
): GraphSimulationNode | null {
  if (typeof end === "object" && end !== null && "x" in end) {
    return end;
  }
  return null;
}

function computeQuadraticControlPoint(
  sx: number,
  sy: number,
  tx: number,
  ty: number,
  curveFactor: number,
): { cx: number; cy: number; dist: number } {
  const dx = tx - sx;
  const dy = ty - sy;
  const dist = Math.hypot(dx, dy);
  if (dist < 0.001) {
    return { cx: sx, cy: sy, dist: 0 };
  }
  const mx = (sx + tx) * 0.5;
  const my = (sy + ty) * 0.5;
  const nx = -dy / dist;
  const ny = dx / dist;
  const offset = clamp(dist * curveFactor, -46, 46);
  return { cx: mx + nx * offset, cy: my + ny * offset, dist };
}

function pointOnQuadBezier(
  t: number,
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p2x: number,
  p2y: number,
): { x: number; y: number } {
  const mt = 1 - t;
  return {
    x: mt * mt * p0x + 2 * mt * t * cx + t * t * p2x,
    y: mt * mt * p0y + 2 * mt * t * cy + t * t * p2y,
  };
}

function tangentOnQuadBezier(
  t: number,
  p0x: number,
  p0y: number,
  cx: number,
  cy: number,
  p2x: number,
  p2y: number,
): { dx: number; dy: number } {
  const mt = 1 - t;
  return {
    dx: 2 * mt * (cx - p0x) + 2 * t * (p2x - cx),
    dy: 2 * mt * (cy - p0y) + 2 * t * (p2y - cy),
  };
}

function boxesOverlap(a: LabelBox, b: LabelBox): boolean {
  return a.x1 < b.x2 && a.x2 > b.x1 && a.y1 < b.y2 && a.y2 > b.y1;
}

export function KnowledgeGraphCanvas({
  data,
  compact = false,
  focusSlug,
  initialDepth,
  className,
  onSelectConcept,
  onNavigateConcept,
}: KnowledgeGraphCanvasProps) {
  const router = useRouter();
  const { locale, t } = useI18n();
  // Domínio é estado pessoal (localStorage); o desenho lê via ref para não
  // reiniciar a simulação quando o visitante muda um status.
  const { entries: learningEntries } = useLearningEntries();
  const learningEntriesRef = useRef(learningEntries);
  const depthOptions = useMemo<Array<{ value: GraphDepthFilter; label: string }>>(
    () => [
      { value: "all", label: t.graph.depthOptions.all },
      { value: 1, label: t.graph.depthOptions.depth1 },
      { value: 2, label: t.graph.depthOptions.depth2 },
      { value: 3, label: t.graph.depthOptions.depth3 },
    ],
    [t.graph.depthOptions],
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    getReducedMotionSnapshot,
    getReducedMotionServerSnapshot,
  );

  const initialFocusNode = useMemo(() => {
    if (!focusSlug) return null;
    return (
      data.nodes.find((n) => n.slug === focusSlug || n.id === focusSlug) ?? null
    );
  }, [data.nodes, focusSlug]);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    () => initialFocusNode?.id ?? null,
  );
  const [inspectorOpen, setInspectorOpen] = useState<boolean>(
    () => Boolean(initialFocusNode) && !compact,
  );
  const [activeCategorySlug, setActiveCategorySlug] = useState<string | null>(
    null,
  );
  const [depth, setDepth] = useState<GraphDepthFilter>(
    () => initialDepth ?? (compact && initialFocusNode ? 1 : "all"),
  );
  const [highlightPrerequisites, setHighlightPrerequisites] =
    useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchFocused, setSearchFocused] = useState<boolean>(false);
  const [searchHighlightIdx, setSearchHighlightIdx] = useState<number>(0);
  const [showCategoryChips, setShowCategoryChips] = useState<boolean>(
    () => !compact,
  );
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [cursorMode, setCursorMode] = useState<
    "grab" | "grabbing" | "pointer"
  >("grab");

  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const viewportRef = useRef<{ width: number; height: number; dpr: number }>({
    width: 800,
    height: 540,
    dpr: 1,
  });
  const cameraRef = useRef<CameraState>({ x: 0, y: 0, scale: 1 });
  const targetCameraRef = useRef<CameraState | null>(null);
  const fontsRef = useRef<{ sans: string; mono: string }>({
    sans: 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  });

  const simRef = useRef<Simulation<
    GraphSimulationNode,
    GraphSimulationLink
  > | null>(null);
  const simNodesRef = useRef<GraphSimulationNode[]>([]);
  const simLinksRef = useRef<GraphSimulationLink[]>([]);
  const savedPositionsRef = useRef<Map<string, { x: number; y: number }>>(
    new Map(),
  );

  const hoveredNodeIdRef = useRef<string | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const renderScheduledRef = useRef<boolean>(false);
  const hasFittedInitialRef = useRef<boolean>(false);
  const pendingCenterNodeIdRef = useRef<string | null>(
    initialFocusNode?.id ?? null,
  );

  // Estado de ponteiro para pan, drag de nó, clique e duplo-clique
  const pointerStateRef = useRef<{
    activePointerId: number | null;
    mode: "none" | "pan" | "node";
    dragNode: GraphSimulationNode | null;
    startScreenX: number;
    startScreenY: number;
    lastScreenX: number;
    lastScreenY: number;
    moved: boolean;
    lastClickNodeId: string | null;
    lastClickTime: number;
  }>({
    activePointerId: null,
    mode: "none",
    dragNode: null,
    startScreenX: 0,
    startScreenY: 0,
    lastScreenX: 0,
    lastScreenY: 0,
    moved: false,
    lastClickNodeId: null,
    lastClickTime: 0,
  });

  const allNodesById = useMemo(() => {
    const map = new Map<string, GraphNodeData>();
    for (const node of data.nodes) {
      map.set(node.id, node);
    }
    return map;
  }, [data.nodes]);

  const categories = useMemo(
    () => deriveGraphCategories(data.nodes, data.categories),
    [data.nodes, data.categories],
  );

  const effectiveSelectedNodeId =
    selectedNodeId && allNodesById.has(selectedNodeId)
      ? selectedNodeId
      : initialFocusNode && !selectedNodeId && compact
        ? initialFocusNode.id
        : null;

  const selectedNode = effectiveSelectedNodeId
    ? (allNodesById.get(effectiveSelectedNodeId) ?? null)
    : null;

  const prerequisiteChain = useMemo(() => {
    if (!effectiveSelectedNodeId) return null;
    return computePrerequisiteChain(effectiveSelectedNodeId, data.edges);
  }, [effectiveSelectedNodeId, data.edges]);

  const { visibleNodes, visibleEdges, visibleNodeIdSet } = useMemo(
    () =>
      filterGraphSubgraph({
        nodes: data.nodes,
        edges: data.edges,
        categorySlug: activeCategorySlug,
        focusNodeId: effectiveSelectedNodeId,
        depth,
        highlightPrerequisites,
        prerequisiteChainNodeIds: prerequisiteChain?.nodeIds ?? null,
      }),
    [
      data.nodes,
      data.edges,
      activeCategorySlug,
      effectiveSelectedNodeId,
      depth,
      highlightPrerequisites,
      prerequisiteChain,
    ],
  );

  const relationGroups = useMemo(() => {
    if (!effectiveSelectedNodeId) return [];
    return groupNodeRelations(
      effectiveSelectedNodeId,
      allNodesById,
      data.edges,
      visibleNodeIdSet,
    );
  }, [effectiveSelectedNodeId, allNodesById, data.edges, visibleNodeIdSet]);

  const searchResults = useMemo(
    () => searchGraphNodes(data.nodes, searchQuery, 6),
    [data.nodes, searchQuery],
  );

  // Refs sincronizadas para o loop de desenho Canvas (evita recriar simulação ao clicar/filtrar destaque)
  const visualStateRef = useRef({
    selectedNodeId: effectiveSelectedNodeId,
    focusSlugNodeId: initialFocusNode?.id ?? null,
    highlightPrerequisites,
    prerequisiteChain,
    reducedMotion,
    compact,
  });

  useEffect(() => {
    visualStateRef.current = {
      selectedNodeId: effectiveSelectedNodeId,
      focusSlugNodeId: initialFocusNode?.id ?? null,
      highlightPrerequisites,
      prerequisiteChain,
      reducedMotion,
      compact,
    };
  }, [
    effectiveSelectedNodeId,
    initialFocusNode,
    highlightPrerequisites,
    prerequisiteChain,
    reducedMotion,
    compact,
  ]);

  const screenToWorld = useCallback((sx: number, sy: number) => {
    const cam = cameraRef.current;
    return {
      x: (sx - cam.x) / cam.scale,
      y: (sy - cam.y) / cam.scale,
    };
  }, []);

  const findNodeAtScreen = useCallback(
    (sx: number, sy: number): GraphSimulationNode | null => {
      const world = screenToWorld(sx, sy);
      const hitPadding = 5 / Math.max(cameraRef.current.scale, 0.5);
      const nodes = simNodesRef.current;

      // Itera de trás para frente para priorizar nós desenhados por cima
      for (let i = nodes.length - 1; i >= 0; i -= 1) {
        const node = nodes[i];
        const dx = world.x - node.x;
        const dy = world.y - node.y;
        const hitR = node.radius + hitPadding;
        if (dx * dx + dy * dy <= hitR * hitR) {
          return node;
        }
      }
      return null;
    },
    [screenToWorld],
  );

  // Função principal de desenho 2D HiDPI
  const drawFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const { width, height, dpr } = viewportRef.current;
    if (width <= 0 || height <= 0) return;

    const cam = cameraRef.current;
    const nodes = simNodesRef.current;
    const links = simLinksRef.current;
    const hoveredId = hoveredNodeIdRef.current;
    const {
      selectedNodeId: activeSelectedId,
      focusSlugNodeId,
      highlightPrerequisites: highlightPrereqs,
      prerequisiteChain: prereqChain,
      compact: isCompact,
    } = visualStateRef.current;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Fundo técnico sólido #090A0D
    ctx.fillStyle = "#090A0D";
    ctx.fillRect(0, 0, width, height);

    // 2. Grid de pontos ultra-sutil rgba(255,255,255,0.035) em coordenadas do mundo
    let gridStep = 28;
    while (gridStep * cam.scale < 18) gridStep *= 2;
    while (gridStep * cam.scale > 56) gridStep *= 0.5;

    const worldLeft = -cam.x / cam.scale;
    const worldTop = -cam.y / cam.scale;
    const worldRight = (width - cam.x) / cam.scale;
    const worldBottom = (height - cam.y) / cam.scale;

    const startX = Math.floor(worldLeft / gridStep) * gridStep;
    const startY = Math.floor(worldTop / gridStep) * gridStep;

    ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
    for (let gx = startX; gx <= worldRight; gx += gridStep) {
      const px = gx * cam.scale + cam.x;
      for (let gy = startY; gy <= worldBottom; gy += gridStep) {
        const py = gy * cam.scale + cam.y;
        ctx.fillRect(px - 0.6, py - 0.6, 1.2, 1.2);
      }
    }

    // Conjunto de destaque por hover/seleção ou cadeia de pré-requisitos
    const activeFocusId = hoveredId ?? activeSelectedId;
    const prereqModeActive =
      Boolean(highlightPrereqs && activeSelectedId && prereqChain);

    const highlightedNodeIds = new Set<string>();
    const highlightedEdgeIds = new Set<string>();

    if (prereqModeActive && prereqChain) {
      for (const id of prereqChain.nodeIds) highlightedNodeIds.add(id);
      for (const id of prereqChain.edgeIds) highlightedEdgeIds.add(id);
    } else if (activeFocusId) {
      highlightedNodeIds.add(activeFocusId);
      for (const link of links) {
        if (link.sourceId === activeFocusId || link.targetId === activeFocusId) {
          highlightedEdgeIds.add(link.id);
          highlightedNodeIds.add(link.sourceId);
          highlightedNodeIds.add(link.targetId);
        }
      }
    }

    const hasHighlightContext = prereqModeActive || Boolean(activeFocusId);

    ctx.save();
    ctx.translate(cam.x, cam.y);
    ctx.scale(cam.scale, cam.scale);

    // 3. Arestas curvas com setas direcionais (desenha atenuadas primeiro, depois destacadas)
    const drawEdge = (link: GraphSimulationLink, isHighlighted: boolean) => {
      const source = resolveLinkEnd(link.source);
      const target = resolveLinkEnd(link.target);
      if (!source || !target) return;

      const style = GRAPH_EDGE_STYLES[link.relationType];
      const { cx, cy, dist } = computeQuadraticControlPoint(
        source.x,
        source.y,
        target.x,
        target.y,
        link.curveFactor,
      );
      if (dist < 1) return;

      const strokeColor = isHighlighted
        ? style.highlightColor
        : hasHighlightContext
          ? style.dimColor
          : style.color;

      const lineWidth =
        (isHighlighted ? style.highlightWidth : style.width) /
        Math.sqrt(Math.max(cam.scale, 0.55));

      // Recuo nas extremidades para parar rente ao anel dos nós
      const startPad = source.radius + 3;
      const endPad = target.radius + 4.5;
      if (dist <= startPad + endPad + 2) return;

      const tStart = clamp(startPad / dist, 0.02, 0.4);
      const tEnd = clamp(1 - endPad / dist, 0.6, 0.98);

      const pStart = pointOnQuadBezier(
        tStart,
        source.x,
        source.y,
        cx,
        cy,
        target.x,
        target.y,
      );
      const pEnd = pointOnQuadBezier(
        tEnd,
        source.x,
        source.y,
        cx,
        cy,
        target.x,
        target.y,
      );

      // Sub-ponto de controle aproximado para o segmento [tStart, tEnd]
      const tMid = (tStart + tEnd) * 0.5;
      const pMid = pointOnQuadBezier(
        tMid,
        source.x,
        source.y,
        cx,
        cy,
        target.x,
        target.y,
      );
      const subCx = 2 * pMid.x - 0.5 * (pStart.x + pEnd.x);
      const subCy = 2 * pMid.y - 0.5 * (pStart.y + pEnd.y);

      ctx.beginPath();
      ctx.moveTo(pStart.x, pStart.y);
      ctx.quadraticCurveTo(subCx, subCy, pEnd.x, pEnd.y);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = lineWidth;
      if (style.dashed) {
        ctx.setLineDash([4.5 / Math.sqrt(Math.max(cam.scale, 0.6)), 4 / Math.sqrt(Math.max(cam.scale, 0.6))]);
      } else {
        ctx.setLineDash([]);
      }
      ctx.stroke();

      // Seta direcional precisa alinhada à tangente final
      const showArrow =
        link.relationType === "prerequisite" ||
        isHighlighted ||
        cam.scale >= 0.72;

      if (showArrow) {
        const tangent = tangentOnQuadBezier(
          tEnd,
          source.x,
          source.y,
          cx,
          cy,
          target.x,
          target.y,
        );
        const angle = Math.atan2(tangent.dy, tangent.dx);
        const arrowLen =
          style.arrowSize / Math.sqrt(Math.max(cam.scale, 0.65));
        const spread = 0.44;

        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.moveTo(pEnd.x, pEnd.y);
        ctx.lineTo(
          pEnd.x - arrowLen * Math.cos(angle - spread),
          pEnd.y - arrowLen * Math.sin(angle - spread),
        );
        ctx.lineTo(
          pEnd.x - arrowLen * Math.cos(angle + spread),
          pEnd.y - arrowLen * Math.sin(angle + spread),
        );
        ctx.closePath();
        ctx.fillStyle = strokeColor;
        ctx.fill();
      }
    };

    for (const link of links) {
      if (!highlightedEdgeIds.has(link.id)) {
        drawEdge(link, false);
      }
    }
    for (const link of links) {
      if (highlightedEdgeIds.has(link.id)) {
        drawEdge(link, true);
      }
    }
    ctx.setLineDash([]);

    // 4. Nós como círculos cirúrgicos com anel da categoria (zero glow)
    const invScaleSqrt = 1 / Math.sqrt(Math.max(cam.scale, 0.6));

    for (const node of nodes) {
      const isSelected = node.id === activeSelectedId;
      const isHovered = node.id === hoveredId;
      const isFocusAnchor = isCompact && node.id === focusSlugNodeId;
      const isPrereqChainNode =
        prereqModeActive && Boolean(prereqChain?.nodeIds.has(node.id));
      const isHighlighted =
        isSelected ||
        isHovered ||
        isFocusAnchor ||
        highlightedNodeIds.has(node.id);
      const isDimmed = hasHighlightContext && !isHighlighted;

      ctx.save();
      ctx.globalAlpha = isDimmed ? 0.2 : 1;

      // Anel externo técnico para nó selecionado / cadeia de pré-requisitos
      if (isSelected || isHovered || isPrereqChainNode) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, node.radius + 4.2, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected
          ? "#F1F3F7"
          : isPrereqChainNode
            ? "#E2A83B"
            : "rgba(241, 243, 247, 0.48)";
        ctx.lineWidth = (isSelected ? 1.25 : 1.0) * invScaleSqrt;
        ctx.stroke();
      }

      // Núcleo escuro mate
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle =
        isSelected || isHovered ? "#151820" : "#0F1116";
      ctx.fill();

      // Anel da cor da categoria
      ctx.strokeStyle =
        isPrereqChainNode && !isSelected
          ? "#E2A83B"
          : node.data.categoryAccentColor;
      ctx.lineWidth =
        (isSelected || isHovered ? 2.4 : 1.75) * invScaleSqrt;
      ctx.stroke();

      // Ponto interno de precisão
      ctx.beginPath();
      ctx.arc(
        node.x,
        node.y,
        isSelected ? Math.max(2.6, node.radius * 0.28) : 2.1,
        0,
        Math.PI * 2,
      );
      ctx.fillStyle =
        isSelected ||
        learningEntriesRef.current[node.data.slug]?.mastery === "implementei"
          ? "#F1F3F7"
          : node.data.categoryAccentColor;
      ctx.fill();

      ctx.restore();
    }

    ctx.restore();

    // 5. Labels nítidas em espaço de tela (LOD por zoom + colisão anti-poluição)
    const placedBoxes: LabelBox[] = [];
    const { sans, mono } = fontsRef.current;

    // Prioriza selecionado, hovered, vizinhos/cadeia e depois maior grau
    const labelCandidates = [...nodes].sort((a, b) => {
      const score = (n: GraphSimulationNode): number => {
        if (n.id === activeSelectedId) return 1000;
        if (n.id === hoveredId) return 900;
        if (isCompact && n.id === focusSlugNodeId) return 850;
        if (highlightedNodeIds.has(n.id)) return 700 + n.data.degree;
        return n.data.degree;
      };
      return score(b) - score(a);
    });

    ctx.textAlign = "center";
    ctx.textBaseline = "top";

    for (const node of labelCandidates) {
      const isSelected = node.id === activeSelectedId;
      const isHovered = node.id === hoveredId;
      const isPriority =
        isSelected ||
        isHovered ||
        (isCompact && node.id === focusSlugNodeId) ||
        highlightedNodeIds.has(node.id);

      // Regras de LOD por zoom
      if (!isPriority) {
        if (hasHighlightContext && cam.scale < 1.15) continue;
        if (cam.scale < 0.55 && node.data.degree < 7) continue;
        if (cam.scale < 0.78 && node.data.degree < 4) continue;
        if (cam.scale < 0.96 && node.data.degree < 2) continue;
      }

      const sx = node.x * cam.scale + cam.x;
      const sy = node.y * cam.scale + cam.y;

      // Culling de viewport
      if (sx < -120 || sx > width + 120 || sy < -60 || sy > height + 60) {
        continue;
      }

      const fontSize = isSelected || isHovered ? 12 : 11;
      const fontWeight = isSelected || isHovered ? 600 : 500;
      ctx.font = `${fontWeight} ${fontSize}px ${sans}`;

      const showAcronym =
        Boolean(node.data.acronym) &&
        (isSelected || isHovered || cam.scale >= 1.35);
      const rawName = node.data.name;
      const label =
        rawName.length > 28 && !isSelected && !isHovered
          ? `${rawName.slice(0, 26)}…`
          : rawName;

      const textWidth = ctx.measureText(label).width;
      const labelY = sy + node.radius * cam.scale + 6;

      const box: LabelBox = {
        x1: sx - textWidth * 0.5 - 6,
        y1: labelY - 2,
        x2: sx + textWidth * 0.5 + 6,
        y2: labelY + fontSize + (showAcronym ? 15 : 4),
      };

      // Evita sobreposição visual, preservando sempre selecionado e hovered
      if (!isSelected && !isHovered) {
        let collides = false;
        for (const existing of placedBoxes) {
          if (boxesOverlap(box, existing)) {
            collides = true;
            break;
          }
        }
        if (collides) continue;
      }

      placedBoxes.push(box);

      const isDimmed = hasHighlightContext && !isPriority;
      ctx.save();
      ctx.globalAlpha = isDimmed ? 0.3 : 1;

      // Fundo matte discreto para legibilidade sobre arestas
      const padX = 5;
      const padY = 2;
      const pillX = sx - textWidth * 0.5 - padX;
      const pillY = labelY - padY;
      const pillW = textWidth + padX * 2;
      const pillH = fontSize + padY * 2 + 1;

      ctx.fillStyle =
        isSelected || isHovered
          ? "rgba(15, 17, 22, 0.94)"
          : "rgba(9, 10, 13, 0.76)";
      ctx.beginPath();
      ctx.roundRect(pillX, pillY, pillW, pillH, 3);
      ctx.fill();

      if (isSelected) {
        ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.fillStyle =
        isSelected || isHovered
          ? "#F1F3F7"
          : isPriority
            ? "#DCE1EA"
            : "#9CA3B2";
      ctx.fillText(label, sx, labelY);

      if (showAcronym && node.data.acronym) {
        ctx.font = `500 9.5px ${mono}`;
        ctx.fillStyle = "#747C8C";
        ctx.fillText(node.data.acronym.toUpperCase(), sx, labelY + fontSize + 4);
      }

      ctx.restore();
    }
  }, []);

  // Loop de animação sob demanda (60fps enquanto ativo, 0% CPU em repouso)
  const scheduleRender = useCallback(() => {
    if (renderScheduledRef.current) return;
    renderScheduledRef.current = true;

    const tick = () => {
      renderScheduledRef.current = false;
      let needsNextFrame = false;

      // Suavização de câmera quando há transição alvo
      const targetCam = targetCameraRef.current;
      if (targetCam) {
        if (visualStateRef.current.reducedMotion) {
          cameraRef.current = { ...targetCam };
          targetCameraRef.current = null;
          setZoomPercent(Math.round(cameraRef.current.scale * 100));
        } else {
          const cam = cameraRef.current;
          const lerp = 0.2;
          cam.x += (targetCam.x - cam.x) * lerp;
          cam.y += (targetCam.y - cam.y) * lerp;
          cam.scale += (targetCam.scale - cam.scale) * lerp;

          const done =
            Math.abs(targetCam.x - cam.x) < 0.35 &&
            Math.abs(targetCam.y - cam.y) < 0.35 &&
            Math.abs(targetCam.scale - cam.scale) < 0.002;

          if (done) {
            cameraRef.current = { ...targetCam };
            targetCameraRef.current = null;
            setZoomPercent(Math.round(cameraRef.current.scale * 100));
          } else {
            needsNextFrame = true;
          }
        }
      }

      drawFrame();

      if (needsNextFrame) {
        renderScheduledRef.current = true;
        rafIdRef.current = window.requestAnimationFrame(tick);
      } else {
        rafIdRef.current = null;
      }
    };

    rafIdRef.current = window.requestAnimationFrame(tick);
  }, [drawFrame]);

  useEffect(() => {
    learningEntriesRef.current = learningEntries;
    scheduleRender();
  }, [learningEntries, scheduleRender]);

  // Ajusta a câmera para enquadrar todos os nós visíveis
  const fitToView = useCallback(
    (animate = true) => {
      const nodes = simNodesRef.current;
      const { width, height } = viewportRef.current;
      if (nodes.length === 0 || width <= 0 || height <= 0) return;

      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;

      for (const n of nodes) {
        minX = Math.min(minX, n.x - n.radius - 32);
        maxX = Math.max(maxX, n.x + n.radius + 32);
        minY = Math.min(minY, n.y - n.radius - 28);
        maxY = Math.max(maxY, n.y + n.radius + 42);
      }

      const contentW = Math.max(120, maxX - minX);
      const contentH = Math.max(120, maxY - minY);

      const padX = compact ? 36 : 72;
      const padTop = compact ? 52 : 84;
      const padBottom = compact ? 44 : 64;
      const availW = Math.max(120, width - padX * 2);
      const availH = Math.max(120, height - padTop - padBottom);

      const nextScale = clamp(
        Math.min(availW / contentW, availH / contentH),
        MIN_ZOOM,
        compact ? 1.35 : 1.5,
      );

      const cx = (minX + maxX) * 0.5;
      const cy = (minY + maxY) * 0.5;
      const targetCam: CameraState = {
        x: width * 0.5 - cx * nextScale,
        y: padTop + availH * 0.5 - cy * nextScale,
        scale: nextScale,
      };

      if (animate && !visualStateRef.current.reducedMotion) {
        targetCameraRef.current = targetCam;
      } else {
        targetCameraRef.current = null;
        cameraRef.current = targetCam;
        setZoomPercent(Math.round(nextScale * 100));
      }
      scheduleRender();
    },
    [compact, scheduleRender],
  );

  // Centraliza a câmera sobre um nó específico
  const centerOnNode = useCallback(
    (nodeId: string, minScale?: number) => {
      const node = simNodesRef.current.find((n) => n.id === nodeId);
      const { width, height } = viewportRef.current;
      if (!node || width <= 0 || height <= 0) return;

      const desiredScale = clamp(
        Math.max(cameraRef.current.scale, minScale ?? (compact ? 1.05 : 1.15)),
        MIN_ZOOM,
        MAX_ZOOM,
      );

      const targetCam: CameraState = {
        x: width * 0.5 - node.x * desiredScale,
        y: height * 0.5 - node.y * desiredScale,
        scale: desiredScale,
      };

      if (!visualStateRef.current.reducedMotion) {
        targetCameraRef.current = targetCam;
      } else {
        targetCameraRef.current = null;
        cameraRef.current = targetCam;
        setZoomPercent(Math.round(desiredScale * 100));
      }
      scheduleRender();
    },
    [compact, scheduleRender],
  );

  const zoomAtPoint = useCallback(
    (factor: number, screenX?: number, screenY?: number) => {
      targetCameraRef.current = null;
      const cam = cameraRef.current;
      const { width, height } = viewportRef.current;
      const pivotX = screenX ?? width * 0.5;
      const pivotY = screenY ?? height * 0.5;

      const nextScale = clamp(cam.scale * factor, MIN_ZOOM, MAX_ZOOM);
      const worldX = (pivotX - cam.x) / cam.scale;
      const worldY = (pivotY - cam.y) / cam.scale;

      cameraRef.current = {
        x: pivotX - worldX * nextScale,
        y: pivotY - worldY * nextScale,
        scale: nextScale,
      };
      setZoomPercent(Math.round(nextScale * 100));
      scheduleRender();
    },
    [scheduleRender],
  );

  const selectNodeById = useCallback(
    (
      nodeId: string | null,
      options: {
        openInspector?: boolean;
        centerCamera?: boolean;
        clearBlockingFilters?: boolean;
      } = {},
    ) => {
      const {
        openInspector = true,
        centerCamera = false,
        clearBlockingFilters = false,
      } = options;

      if (!nodeId) {
        setSelectedNodeId(null);
        setInspectorOpen(false);
        setHighlightPrerequisites(false);
        onSelectConcept?.(null);
        scheduleRender();
        return;
      }

      const node = allNodesById.get(nodeId) ?? null;
      if (!node) return;

      if (clearBlockingFilters) {
        if (activeCategorySlug && node.categorySlug !== activeCategorySlug) {
          setActiveCategorySlug(null);
        }
        if (depth !== "all" && !visibleNodeIdSet.has(nodeId)) {
          setDepth("all");
        }
      }

      setSelectedNodeId(nodeId);
      if (openInspector) {
        setInspectorOpen(true);
      }
      onSelectConcept?.(node);

      if (centerCamera) {
        const existsNow = simNodesRef.current.some((n) => n.id === nodeId);
        if (existsNow) {
          centerOnNode(nodeId);
        } else {
          pendingCenterNodeIdRef.current = nodeId;
        }
      } else {
        scheduleRender();
      }
    },
    [
      activeCategorySlug,
      allNodesById,
      centerOnNode,
      depth,
      onSelectConcept,
      scheduleRender,
      visibleNodeIdSet,
    ],
  );

  // Lê fontes Geist / JetBrains Mono computadas para o contexto Canvas 2D
  useEffect(() => {
    const styles = window.getComputedStyle(document.documentElement);
    const bodyStyles = window.getComputedStyle(document.body);
    const sans = bodyStyles.fontFamily || styles.getPropertyValue("--font-sans");
    const mono = styles.getPropertyValue("--font-mono");
    fontsRef.current = {
      sans:
        sans && sans.trim().length > 0
          ? sans.trim()
          : 'ui-sans-serif, system-ui, sans-serif',
      mono:
        mono && mono.trim().length > 0
          ? mono.trim()
          : "ui-monospace, SFMono-Regular, monospace",
    };
    scheduleRender();
  }, [scheduleRender]);

  // ResizeObserver HiDPI
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const updateSize = () => {
      const rect = container.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

      viewportRef.current = { width, height, dpr };
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      if (!hasFittedInitialRef.current && simNodesRef.current.length > 0) {
        hasFittedInitialRef.current = true;
        fitToView(false);
      } else {
        scheduleRender();
      }
    };

    updateSize();

    const observer = new ResizeObserver(() => {
      updateSize();
    });
    observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, [fitToView, scheduleRender]);

  // Construção e execução da simulação d3-force quando o subgrafo visível muda
  useEffect(() => {
    if (simRef.current) {
      simRef.current.stop();
      simRef.current = null;
    }

    const categoryIndexBySlug = new Map<string, number>();
    categories.forEach((cat, idx) => categoryIndexBySlug.set(cat.slug, idx));
    const totalCategories = Math.max(1, categories.length);
    const clusterRadius = compact ? 110 : 190;

    const curveFactors = computeEdgeCurveFactors(visibleEdges);

    const simNodes: GraphSimulationNode[] = visibleNodes.map((node) => {
      const saved = savedPositionsRef.current.get(node.id);
      const radius = computeNodeRadius(node.degree, compact);

      let initX: number;
      let initY: number;

      if (saved) {
        initX = saved.x;
        initY = saved.y;
      } else if (focusSlug && (node.slug === focusSlug || node.id === focusSlug)) {
        initX = 0;
        initY = 0;
      } else {
        const catIdx = categoryIndexBySlug.get(node.categorySlug) ?? 0;
        const baseAngle = (catIdx / totalCategories) * Math.PI * 2;
        const h1 = deterministicUnitHash(`${node.id}:a`);
        const h2 = deterministicUnitHash(`${node.id}:r`);
        const angle = baseAngle + (h1 - 0.5) * 0.9;
        const r = clusterRadius * (0.35 + h2 * 0.95);
        initX = Math.cos(angle) * r;
        initY = Math.sin(angle) * r;
      }

      return {
        id: node.id,
        data: node,
        radius,
        x: initX,
        y: initY,
      };
    });

    const simLinks: GraphSimulationLink[] = visibleEdges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceId: edge.source,
      targetId: edge.target,
      relationType: edge.relationType,
      description: edge.description,
      curveFactor: curveFactors.get(edge.id) ?? 0.085,
    }));

    simNodesRef.current = simNodes;
    simLinksRef.current = simLinks;

    const simulation = forceSimulation<GraphSimulationNode>(simNodes)
      .force(
        "link",
        forceLink<GraphSimulationNode, GraphSimulationLink>(simLinks)
          .id((d) => d.id)
          .distance((link) => {
            if (link.relationType === "prerequisite") {
              return compact ? 72 : 94;
            }
            return compact ? 86 : 112;
          })
          .strength((link) =>
            link.relationType === "prerequisite" ? 0.55 : 0.38,
          ),
      )
      .force(
        "charge",
        forceManyBody<GraphSimulationNode>()
          .strength((d) => (compact ? -210 : -300) - d.data.degree * 14)
          .distanceMax(compact ? 320 : 460),
      )
      .force("center", forceCenter(0, 0).strength(0.08))
      .force("x", forceX<GraphSimulationNode>(0).strength(0.048))
      .force("y", forceY<GraphSimulationNode>(0).strength(0.048))
      .force(
        "collide",
        forceCollide<GraphSimulationNode>()
          .radius((d) => d.radius + (compact ? 18 : 26))
          .iterations(2),
      )
      .alphaDecay(0.032)
      .velocityDecay(0.4);

    // Pré-aquece sincronicamente para layout estável já no primeiro frame
    simulation.stop();
    const warmupTicks = reducedMotion ? 180 : 90;
    for (let i = 0; i < warmupTicks; i += 1) {
      simulation.tick();
    }

    // Salva posições para continuidade suave ao trocar filtros
    for (const node of simNodes) {
      savedPositionsRef.current.set(node.id, { x: node.x, y: node.y });
    }

    simRef.current = simulation;

    if (!reducedMotion) {
      simulation.on("tick", () => {
        for (const node of simNodes) {
          savedPositionsRef.current.set(node.id, { x: node.x, y: node.y });
        }
        scheduleRender();
      });
      simulation.alpha(0.22).restart();
    }

    // Enquadramento inicial ou centralização pendente
    const pendingCenterId = pendingCenterNodeIdRef.current;
    if (pendingCenterId && simNodes.some((n) => n.id === pendingCenterId)) {
      pendingCenterNodeIdRef.current = null;
      hasFittedInitialRef.current = true;
      if (compact && depth !== "all") {
        fitToView(false);
      } else {
        centerOnNode(pendingCenterId);
      }
    } else if (simNodes.length > 0) {
      hasFittedInitialRef.current = true;
      fitToView(!reducedMotion);
    } else {
      scheduleRender();
    }

    return () => {
      simulation.stop();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
        renderScheduledRef.current = false;
      }
    };
  }, [
    visibleNodes,
    visibleEdges,
    categories,
    compact,
    focusSlug,
    reducedMotion,
    depth,
    fitToView,
    centerOnNode,
    scheduleRender,
  ]);

  // Re-renderiza quando estado visual (seleção, destaque de pré-requisitos) muda
  useEffect(() => {
    scheduleRender();
  }, [
    effectiveSelectedNodeId,
    highlightPrerequisites,
    prerequisiteChain,
    scheduleRender,
  ]);

  // Listener nativo de wheel com `{ passive: false }` para zoom centrado no cursor
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const sx = event.clientX - rect.left;
      const sy = event.clientY - rect.top;
      const zoomIntensity = event.ctrlKey ? 0.01 : 0.0018;
      const factor = Math.exp(-event.deltaY * zoomIntensity);
      zoomAtPoint(factor, sx, sy);
    };

    canvas.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      canvas.removeEventListener("wheel", handleWheel);
    };
  }, [zoomAtPoint]);

  // Atalhos globais de teclado (Escape limpa seleção; +/-/0 para câmera)
  useEffect(() => {
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if (event.key === "Escape") {
        if (searchFocused) {
          setSearchFocused(false);
          searchInputRef.current?.blur();
          return;
        }
        if (selectedNodeId || inspectorOpen) {
          selectNodeById(null);
        }
        return;
      }

      if (isTyping || compact) return;

      if (event.key === "+" || event.key === "=") {
        event.preventDefault();
        zoomAtPoint(1.22);
      } else if (event.key === "-") {
        event.preventDefault();
        zoomAtPoint(1 / 1.22);
      } else if (event.key === "0") {
        event.preventDefault();
        fitToView(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    compact,
    fitToView,
    inspectorOpen,
    searchFocused,
    selectNodeById,
    selectedNodeId,
    zoomAtPoint,
  ]);

  // Handlers de ponteiro (Pan, Drag de nó, Clique, Duplo-Clique, Hover)
  const handlePointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const sx = event.clientX - rect.left;
    const sy = event.clientY - rect.top;

    targetCameraRef.current = null;
    canvas.setPointerCapture(event.pointerId);

    const hitNode = findNodeAtScreen(sx, sy);
    const state = pointerStateRef.current;
    state.activePointerId = event.pointerId;
    state.startScreenX = sx;
    state.startScreenY = sy;
    state.lastScreenX = sx;
    state.lastScreenY = sy;
    state.moved = false;

    if (hitNode) {
      state.mode = "node";
      state.dragNode = hitNode;
      hitNode.fx = hitNode.x;
      hitNode.fy = hitNode.y;
      setCursorMode("grabbing");
    } else {
      state.mode = "pan";
      state.dragNode = null;
      setCursorMode("grabbing");
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const sx = event.clientX - rect.left;
    const sy = event.clientY - rect.top;

    const state = pointerStateRef.current;

    if (state.activePointerId === event.pointerId && state.mode !== "none") {
      const dx = sx - state.lastScreenX;
      const dy = sy - state.lastScreenY;
      const totalDist = Math.hypot(
        sx - state.startScreenX,
        sy - state.startScreenY,
      );

      if (totalDist > 4) {
        if (!state.moved && state.mode === "node" && !reducedMotion) {
          simRef.current?.alphaTarget(0.24).restart();
        }
        state.moved = true;
      }

      if (state.mode === "pan") {
        cameraRef.current.x += dx;
        cameraRef.current.y += dy;
        scheduleRender();
      } else if (state.mode === "node" && state.dragNode) {
        const world = screenToWorld(sx, sy);
        state.dragNode.fx = world.x;
        state.dragNode.fy = world.y;
        state.dragNode.x = world.x;
        state.dragNode.y = world.y;
        savedPositionsRef.current.set(state.dragNode.id, {
          x: world.x,
          y: world.y,
        });
        scheduleRender();
      }

      state.lastScreenX = sx;
      state.lastScreenY = sy;
      return;
    }

    // Hover fora de drag
    const hitNode = findNodeAtScreen(sx, sy);
    const nextHoverId = hitNode?.id ?? null;
    if (hoveredNodeIdRef.current !== nextHoverId) {
      hoveredNodeIdRef.current = nextHoverId;
      setCursorMode(nextHoverId ? "pointer" : "grab");
      scheduleRender();
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const state = pointerStateRef.current;
    if (state.activePointerId !== event.pointerId) return;

    if (canvas && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }

    const draggedNode = state.dragNode;
    const wasMoved = state.moved;
    const mode = state.mode;

    if (mode === "node" && draggedNode) {
      draggedNode.fx = null;
      draggedNode.fy = null;
      if (wasMoved && !reducedMotion) {
        simRef.current?.alphaTarget(0);
      }

      if (!wasMoved) {
        const now = Date.now();
        const isDoubleClick =
          state.lastClickNodeId === draggedNode.id &&
          now - state.lastClickTime < 320;

        state.lastClickNodeId = draggedNode.id;
        state.lastClickTime = now;

        if (isDoubleClick) {
          if (depth !== "all" && draggedNode.id === effectiveSelectedNodeId) {
            setDepth((prev) => getNextExpandedDepth(prev));
          } else if (onNavigateConcept) {
            onNavigateConcept(draggedNode.data.slug);
          } else {
            router.push(`/conceitos/${draggedNode.data.slug}`);
          }
        } else {
          selectNodeById(draggedNode.id, { openInspector: true });
        }
      }
    } else if (mode === "pan" && !wasMoved) {
      if (compact) {
        setInspectorOpen(false);
      } else {
        selectNodeById(null);
      }
    }

    state.activePointerId = null;
    state.mode = "none";
    state.dragNode = null;
    state.moved = false;
    setCursorMode(hoveredNodeIdRef.current ? "pointer" : "grab");
  };

  const handlePointerLeave = () => {
    if (pointerStateRef.current.mode === "none" && hoveredNodeIdRef.current) {
      hoveredNodeIdRef.current = null;
      setCursorMode("grab");
      scheduleRender();
    }
  };

  // Busca instantânea
  const handleJumpToNode = (node: GraphNodeData) => {
    setSearchQuery("");
    setSearchFocused(false);
    setSearchHighlightIdx(0);
    searchInputRef.current?.blur();
    selectNodeById(node.id, {
      openInspector: true,
      centerCamera: true,
      clearBlockingFilters: true,
    });
  };

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setSearchHighlightIdx((prev) =>
        searchResults.length > 0 ? (prev + 1) % searchResults.length : 0,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setSearchHighlightIdx((prev) =>
        searchResults.length > 0
          ? (prev - 1 + searchResults.length) % searchResults.length
          : 0,
      );
    } else if (event.key === "Enter" && searchResults.length > 0) {
      event.preventDefault();
      const target =
        searchResults[Math.min(searchHighlightIdx, searchResults.length - 1)];
      if (target) handleJumpToNode(target);
    } else if (event.key === "Escape") {
      event.preventDefault();
      setSearchFocused(false);
      searchInputRef.current?.blur();
    }
  };

  const handleResetAll = () => {
    setActiveCategorySlug(null);
    setHighlightPrerequisites(false);
    setSearchQuery("");
    if (compact && initialFocusNode) {
      setDepth(initialDepth ?? 1);
      setSelectedNodeId(initialFocusNode.id);
      setInspectorOpen(false);
    } else {
      setDepth("all");
      selectNodeById(null);
    }
    fitToView(true);
  };

  const handleFocusNeighborhood = () => {
    if (!effectiveSelectedNodeId) return;
    setDepth(1);
    pendingCenterNodeIdRef.current = effectiveSelectedNodeId;
  };

  const handleExpandOneLevel = () => {
    if (!effectiveSelectedNodeId || depth === "all") return;
    setDepth((prev) => getNextExpandedDepth(prev));
  };

  const handleInspectorSelectNode = (nodeId: string) => {
    selectNodeById(nodeId, {
      openInspector: true,
      centerCamera: true,
      clearBlockingFilters: true,
    });
  };

  const isPrereqToggleEnabled = Boolean(effectiveSelectedNodeId);
  const prerequisiteUpstreamCount = prerequisiteChain?.upstreamCount ?? 0;

  return (
    <div
      className={cn(
        "relative flex w-full overflow-hidden bg-[#090A0D] text-[var(--text-primary)] select-none",
        compact
          ? "h-[420px] rounded-lg border border-[var(--border-subtle)]"
          : "h-[calc(100dvh-52px)] min-h-[520px]",
        className,
      )}
    >
      {/* Palco principal do grafo */}
      <div
        ref={containerRef}
        className="relative flex-1 min-w-0 h-full overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={
            locale === "en"
              ? `Interactive knowledge graph displaying ${visibleNodes.length} concepts and ${visibleEdges.length} relations`
              : `Grafo de conhecimento interativo exibindo ${visibleNodes.length} conceitos e ${visibleEdges.length} relações`
          }
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          className={cn(
            "block w-full h-full touch-none",
            cursorMode === "grab" && "cursor-grab",
            cursorMode === "grabbing" && "cursor-grabbing",
            cursorMode === "pointer" && "cursor-pointer",
          )}
        />

        {/* Barra de controles flutuante — Topo Esquerdo */}
        <div
          className={cn(
            "pointer-events-none absolute top-3 left-3 right-3 z-20 flex flex-col items-start gap-2",
            !compact && "max-w-[calc(100%-24px)]",
          )}
        >
          {/* Linha 1: Busca + Toggle Pré-requisitos + Profundidade + Toggle Categorias */}
          <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#0F1116]/95 border border-[var(--border-default)] rounded-lg p-1.5 max-w-full">
            {/* Busca instantânea */}
            <div className="relative">
              <Search
                size={13}
                strokeWidth={1.5}
                aria-hidden="true"
                className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setSearchHighlightIdx(0);
                }}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => {
                  // Permite clique nos resultados antes de fechar
                  window.setTimeout(() => setSearchFocused(false), 140);
                }}
                onKeyDown={handleSearchKeyDown}
                placeholder={t.graph.searchPlaceholder}
                aria-label={t.graph.searchPlaceholder}
                className={cn(
                  "h-7 pl-7 pr-6 rounded bg-[var(--bg-surface-2)] text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]",
                  "border border-[var(--border-subtle)] hover:border-[var(--border-default)] focus:outline-none focus:border-[var(--border-focus)]",
                  "transition-[border-color] duration-150",
                  compact ? "w-[164px] sm:w-[196px]" : "w-[180px] sm:w-[228px]",
                )}
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label={t.common.clear}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer p-0.5"
                >
                  <X size={12} strokeWidth={1.5} />
                </button>
              ) : null}

              {/* Resultados da busca instantânea */}
              {searchFocused && searchQuery.trim().length > 0 ? (
                <div
                  role="listbox"
                  aria-label={t.graph.searchPlaceholder}
                  className="absolute left-0 top-full mt-1.5 w-[280px] max-w-[85vw] rounded-lg bg-[#0F1116] border border-[var(--border-default)] py-1 z-30 shadow-[0_12px_32px_rgba(0,0,0,0.5)]"
                >
                  {searchResults.length === 0 ? (
                    <p className="px-3 py-2 text-[12px] text-[var(--text-muted)]">
                      {t.common.noResults}
                    </p>
                  ) : (
                    searchResults.map((node, idx) => (
                      <button
                        key={node.id}
                        type="button"
                        role="option"
                        aria-selected={idx === searchHighlightIdx}
                        onMouseDown={(e) => {
                          e.preventDefault();
                          handleJumpToNode(node);
                        }}
                        className={cn(
                          "w-full text-left px-2.5 py-1.5 flex items-center justify-between gap-2 transition-colors cursor-pointer",
                          idx === searchHighlightIdx
                            ? "bg-[var(--bg-surface-3)]"
                            : "hover:bg-[var(--bg-surface-2)]",
                        )}
                      >
                        <div className="min-w-0 flex items-center gap-2">
                          <CategoryDot color={node.categoryAccentColor} size="sm" />
                          <div className="min-w-0">
                            <p className="text-[12px] font-medium text-[var(--text-primary)] truncate">
                              {node.name}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)] truncate">
                              {locale === "en" ? node.categoryName : node.ptName}
                            </p>
                          </div>
                        </div>
                        {node.acronym ? (
                          <span className="font-mono text-[10px] text-[var(--text-muted)] uppercase shrink-0">
                            {node.acronym}
                          </span>
                        ) : null}
                      </button>
                    ))
                  )}
                </div>
              ) : null}
            </div>

            <span
              className="h-4 w-px bg-[var(--border-subtle)] hidden sm:inline-block"
              aria-hidden="true"
            />

            {/* Toggle Destacar pré-requisitos */}
            <button
              type="button"
              onClick={() => {
                if (!isPrereqToggleEnabled) return;
                setHighlightPrerequisites((prev) => !prev);
              }}
              disabled={!isPrereqToggleEnabled}
              aria-pressed={highlightPrerequisites && isPrereqToggleEnabled}
              title={
                isPrereqToggleEnabled
                  ? locale === "en"
                    ? "Highlight the full recursive prerequisite chain for the selected concept"
                    : "Iluminar toda a cadeia recursiva de pré-requisitos do conceito selecionado"
                  : locale === "en"
                    ? "Select a concept to highlight its prerequisite chain"
                    : "Selecione um conceito para destacar sua cadeia de pré-requisitos"
              }
              className={cn(
                "inline-flex items-center gap-1.5 h-7 px-2.5 rounded text-[11.5px] font-medium border transition-[background-color,border-color,color] duration-150 whitespace-nowrap",
                !isPrereqToggleEnabled &&
                  "opacity-45 cursor-not-allowed bg-transparent border-[var(--border-subtle)] text-[var(--text-muted)]",
                isPrereqToggleEnabled &&
                  !highlightPrerequisites &&
                  "cursor-pointer bg-[var(--bg-surface-2)] border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
                isPrereqToggleEnabled &&
                  highlightPrerequisites &&
                  "cursor-pointer bg-[rgba(226,168,59,0.14)] border-[rgba(226,168,59,0.42)] text-[#F1F3F7]",
              )}
            >
              <GitBranch
                size={13}
                strokeWidth={1.5}
                className={cn(
                  highlightPrerequisites && isPrereqToggleEnabled
                    ? "text-[#E2A83B]"
                    : "text-[var(--text-muted)]",
                )}
              />
              <span>{t.graph.highlightPrereqs}</span>
              {highlightPrerequisites && isPrereqToggleEnabled ? (
                <span className="font-mono text-[10.5px] text-[#E2A83B] tabular-nums">
                  ({prerequisiteUpstreamCount})
                </span>
              ) : null}
            </button>

            {/* Expansão progressiva quando um nó está focado */}
            {effectiveSelectedNodeId ? (
              <>
                <span
                  className="h-4 w-px bg-[var(--border-subtle)] hidden sm:inline-block"
                  aria-hidden="true"
                />
                <div
                  role="group"
                  aria-label={t.graph.inspector.neighborhood}
                  className="inline-flex items-center rounded bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] p-0.5"
                >
                  {depthOptions.map((opt) => {
                    const active = depth === opt.value;
                    return (
                      <button
                        key={String(opt.value)}
                        type="button"
                        onClick={() => setDepth(opt.value)}
                        aria-pressed={active}
                        className={cn(
                          "h-6 px-2 rounded-[3px] text-[11px] font-mono tabular-nums transition-colors duration-150 cursor-pointer whitespace-nowrap",
                          active
                            ? "bg-[var(--bg-surface-3)] text-[var(--text-primary)]"
                            : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]",
                        )}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </>
            ) : null}

            {/* Botão para recolher/expandir chips de categoria */}
            {categories.length > 1 ? (
              <button
                type="button"
                onClick={() => setShowCategoryChips((prev) => !prev)}
                aria-expanded={showCategoryChips}
                aria-label={t.graph.categoriesBtn}
                className={cn(
                  "inline-flex items-center gap-1.5 h-7 px-2 rounded text-[11.5px] border transition-colors duration-150 cursor-pointer",
                  activeCategorySlug || showCategoryChips
                    ? "bg-[var(--bg-surface-2)] border-[var(--border-default)] text-[var(--text-primary)]"
                    : "bg-transparent border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )}
              >
                <Filter size={12} strokeWidth={1.5} />
                <span className="hidden sm:inline">{t.graph.categoriesBtn}</span>
              </button>
            ) : null}
          </div>

          {/* Linha 2: Chips compactos de categoria (dot 6px + botão "Todas") */}
          {showCategoryChips && categories.length > 1 ? (
            <div
              role="group"
              aria-label={t.graph.categoriesBtn}
              className="pointer-events-auto flex items-center gap-1 overflow-x-auto max-w-full bg-[#0F1116]/95 border border-[var(--border-subtle)] rounded-lg px-1.5 py-1"
            >
              <button
                type="button"
                onClick={() => setActiveCategorySlug(null)}
                aria-pressed={activeCategorySlug === null}
                className={cn(
                  "inline-flex items-center gap-1.5 h-6 px-2 rounded text-[11px] font-medium whitespace-nowrap border transition-colors duration-150 cursor-pointer shrink-0",
                  activeCategorySlug === null
                    ? "bg-[var(--bg-surface-3)] border-[var(--border-strong)] text-[var(--text-primary)]"
                    : "bg-transparent border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]",
                )}
              >
                <span>{t.common.all}</span>
                <span className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                  {data.nodes.length}
                </span>
              </button>

              {categories.map((cat) => {
                const active = activeCategorySlug === cat.slug;
                return (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() =>
                      setActiveCategorySlug((prev) =>
                        prev === cat.slug ? null : cat.slug,
                      )
                    }
                    aria-pressed={active}
                    className={cn(
                      "inline-flex items-center gap-1.5 h-6 px-2 rounded text-[11px] whitespace-nowrap border transition-colors duration-150 cursor-pointer shrink-0",
                      active
                        ? "bg-[var(--bg-surface-3)] border-[var(--border-strong)] text-[var(--text-primary)] font-medium"
                        : "bg-transparent border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-surface-2)] hover:text-[var(--text-primary)]",
                    )}
                  >
                    <CategoryDot color={cat.accentColor} size="sm" />
                    <span>{cat.name}</span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>

        {/* Estado vazio caso filtro não retorne nós */}
        {visibleNodes.length === 0 ? (
          <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center p-6">
            <div className="pointer-events-auto rounded-lg bg-[#0F1116] border border-[var(--border-default)] px-4 py-3 text-center space-y-2 max-w-xs">
              <p className="text-[13px] font-medium text-[var(--text-primary)]">
                {locale === "en"
                  ? "No concepts visible under current filters"
                  : "Nenhum conceito visível com os filtros atuais"}
              </p>
              <p className="text-[12px] text-[var(--text-muted)]">
                {locale === "en"
                  ? "Clear the category filter or reset the graph view."
                  : "Limpe o filtro de categoria ou redefina a visualização do grafo."}
              </p>
              <Button variant="secondary" size="sm" onClick={handleResetAll}>
                {t.graph.resetFilters}
              </Button>
            </div>
          </div>
        ) : null}

        {/* Legenda discreta dos tipos de relação — Canto Inferior Esquerdo */}
        <div className="pointer-events-auto absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-x-3 gap-y-1 bg-[#0F1116]/95 border border-[var(--border-subtle)] rounded-md px-2.5 py-1.5 max-w-[calc(100%-170px)]">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
            <svg
              width="16"
              height="8"
              viewBox="0 0 16 8"
              aria-hidden="true"
              className="shrink-0"
            >
              <line
                x1="0"
                y1="4"
                x2="12"
                y2="4"
                stroke="#E2A83B"
                strokeWidth="1.5"
              />
              <polygon points="11,1.5 16,4 11,6.5" fill="#E2A83B" />
            </svg>
            <span>{t.graph.legend.prerequisite}</span>
          </span>

          <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
            <span
              aria-hidden="true"
              className="inline-block w-3.5 border-t-[1.5px] border-[#6BA4FF]"
            />
            <span>
              {t.graph.legend.complementary} / {t.graph.legend.used_with}
            </span>
          </span>

          <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
            <span
              aria-hidden="true"
              className="inline-block w-3.5 border-t-[1.5px] border-dashed border-[#9CA3B2]"
            />
            <span>{t.graph.legend.alternative}</span>
          </span>

          {!compact ? (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
              <span
                aria-hidden="true"
                className="inline-block w-3.5 border-t border-[rgba(255,255,255,0.34)]"
              />
              <span>{t.graph.legend.related}</span>
            </span>
          ) : null}

          <span
            className="hidden sm:inline-block h-3 w-px bg-[var(--border-subtle)]"
            aria-hidden="true"
          />
          <span className="hidden sm:inline font-mono text-[10.5px] text-[var(--text-muted)] tabular-nums whitespace-nowrap">
            {visibleNodes.length} {t.graph.nodesLabel} · {visibleEdges.length}{" "}
            {t.graph.edgesLabel}
          </span>
        </div>

        {/* Controles de câmera (+/- / Fit / Reset) — Canto Inferior Direito */}
        <div
          role="group"
          aria-label={
            locale === "en"
              ? "Graph camera controls"
              : "Controles de câmera do grafo"
          }
          className="pointer-events-auto absolute bottom-3 right-3 z-20 inline-flex items-center gap-0.5 bg-[#0F1116]/95 border border-[var(--border-default)] rounded-md p-1"
        >
          <Button
            variant="ghost"
            size="icon"
            onClick={() => zoomAtPoint(1 / 1.24)}
            aria-label={t.graph.zoomOut}
            title={`${t.graph.zoomOut} (-)`}
            className="h-6 w-6"
          >
            <Minus size={13} strokeWidth={1.5} />
          </Button>
          <span
            className="font-mono text-[10.5px] text-[var(--text-muted)] tabular-nums w-10 text-center"
            aria-live="off"
          >
            {zoomPercent}%
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => zoomAtPoint(1.24)}
            aria-label={t.graph.zoomIn}
            title={`${t.graph.zoomIn} (+)`}
            className="h-6 w-6"
          >
            <Plus size={13} strokeWidth={1.5} />
          </Button>
          <span
            className="h-3.5 w-px bg-[var(--border-subtle)] mx-0.5"
            aria-hidden="true"
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={() => fitToView(true)}
            aria-label={t.graph.fitView}
            title={`${t.graph.fitView} (0)`}
            className="h-6 w-6"
          >
            <Maximize2 size={12} strokeWidth={1.5} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleResetAll}
            aria-label={t.graph.resetFilters}
            title={t.graph.resetFilters}
            className="h-6 w-6"
          >
            <RotateCcw size={12} strokeWidth={1.5} />
          </Button>
        </div>
      </div>

      {/* Painel lateral inspetor (drawer responsivo no mobile / overlay compacto no mini-grafo) */}
      {inspectorOpen && selectedNode ? (
        <GraphInspector
          node={selectedNode}
          relationGroups={relationGroups}
          depth={depth}
          highlightPrerequisites={highlightPrerequisites}
          prerequisiteChainCount={prerequisiteUpstreamCount}
          compact={compact}
          onClose={() => {
            if (compact) {
              setInspectorOpen(false);
            } else {
              selectNodeById(null);
            }
          }}
          onSelectNode={handleInspectorSelectNode}
          onFocusNeighborhood={handleFocusNeighborhood}
          onExpandOneLevel={handleExpandOneLevel}
          onToggleHighlightPrerequisites={() =>
            setHighlightPrerequisites((prev) => !prev)
          }
        />
      ) : null}
    </div>
  );
}
