"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eraser } from "lucide-react";
import { getCanvasPoint, prepareHiDPICanvas, useCanvasSize } from "./canvas-utils";
import { DemoControlBar, DemoSegmented } from "./demo-controls";
import { DEMO_PALETTE, type DemoComponentProps } from "./types";

type HeuristicKind = "manhattan" | "euclidean";

const COLS = 28;
const ROWS = 14;
const TOTAL = COLS * ROWS;

interface AStarSearch {
  openSet: Set<number>;
  closedSet: Set<number>;
  cameFrom: Int32Array;
  gScore: Float32Array;
  fScore: Float32Array;
  path: number[];
  done: boolean;
  found: boolean;
}

function cellIndex(c: number, r: number): number {
  return r * COLS + c;
}

function createDefaultWalls(): Uint8Array {
  const walls = new Uint8Array(TOTAL);
  // Barreira arquitetônica em C invertido + chicana para evidenciar o comportamento de f = g + h
  for (let r = 2; r <= 11; r++) walls[cellIndex(10, r)] = 1;
  for (let c = 6; c <= 10; c++) walls[cellIndex(c, 2)] = 1;
  for (let c = 6; c <= 10; c++) walls[cellIndex(c, 11)] = 1;

  for (let r = 0; r <= 8; r++) walls[cellIndex(17, r)] = 1;
  for (let r = 5; r <= 13; r++) walls[cellIndex(21, r)] = 1;
  return walls;
}

function computeHeuristic(
  idxA: number,
  idxB: number,
  kind: HeuristicKind,
): number {
  const ax = idxA % COLS;
  const ay = Math.floor(idxA / COLS);
  const bx = idxB % COLS;
  const by = Math.floor(idxB / COLS);
  const dx = Math.abs(ax - bx);
  const dy = Math.abs(ay - by);
  return kind === "manhattan" ? dx + dy : Math.hypot(dx, dy);
}

function createSearch(
  start: number,
  goal: number,
  heuristic: HeuristicKind,
): AStarSearch {
  const cameFrom = new Int32Array(TOTAL).fill(-1);
  const gScore = new Float32Array(TOTAL).fill(Infinity);
  const fScore = new Float32Array(TOTAL).fill(Infinity);

  gScore[start] = 0;
  fScore[start] = computeHeuristic(start, goal, heuristic);

  return {
    openSet: new Set([start]),
    closedSet: new Set(),
    cameFrom,
    gScore,
    fScore,
    path: [],
    done: false,
    found: false,
  };
}

function reconstructPath(cameFrom: Int32Array, current: number): number[] {
  const path: number[] = [current];
  let curr = current;
  let guard = 0;
  while (cameFrom[curr] !== -1 && guard < TOTAL + 2) {
    curr = cameFrom[curr];
    path.push(curr);
    guard++;
  }
  path.reverse();
  return path;
}

const DIRS: readonly [number, number][] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

function stepAStar(
  search: AStarSearch,
  walls: Uint8Array,
  goal: number,
  heuristic: HeuristicKind,
): void {
  if (search.done) return;
  if (search.openSet.size === 0) {
    search.done = true;
    search.found = false;
    return;
  }

  // Seleciona o nó no openSet com menor fScore (desempate por menor h = maior g)
  let current = -1;
  let bestF = Infinity;
  let bestG = -1;

  for (const node of search.openSet) {
    const f = search.fScore[node];
    const g = search.gScore[node];
    if (f < bestF - 1e-6 || (Math.abs(f - bestF) <= 1e-6 && g > bestG)) {
      bestF = f;
      bestG = g;
      current = node;
    }
  }

  if (current === -1) {
    search.done = true;
    return;
  }

  if (current === goal) {
    search.done = true;
    search.found = true;
    search.path = reconstructPath(search.cameFrom, current);
    return;
  }

  search.openSet.delete(current);
  search.closedSet.add(current);

  const cx = current % COLS;
  const cy = Math.floor(current / COLS);

  for (const [dx, dy] of DIRS) {
    const nx = cx + dx;
    const ny = cy + dy;
    if (nx < 0 || nx >= COLS || ny < 0 || ny >= ROWS) continue;
    const neighbor = cellIndex(nx, ny);
    if (walls[neighbor] === 1 || search.closedSet.has(neighbor)) continue;

    const tentativeG = search.gScore[current] + 1;
    if (tentativeG < search.gScore[neighbor]) {
      search.cameFrom[neighbor] = current;
      search.gScore[neighbor] = tentativeG;
      search.fScore[neighbor] =
        tentativeG + computeHeuristic(neighbor, goal, heuristic);
      search.openSet.add(neighbor);
    }
  }
}

export function AStarDemo({
  isPlaying,
  resetSignal,
  reducedMotion,
  onTelemetry,
}: DemoComponentProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const size = useCanvasSize(containerRef);

  const [heuristic, setHeuristic] = useState<HeuristicKind>("manhattan");

  const wallsRef = useRef<Uint8Array>(createDefaultWalls());
  const startRef = useRef<number>(cellIndex(4, 7));
  const goalRef = useRef<number>(cellIndex(24, 7));
  const searchRef = useRef<AStarSearch>(
    createSearch(cellIndex(4, 7), cellIndex(24, 7), "manhattan"),
  );
  const dragModeRef = useRef<"none" | "wall-add" | "wall-remove" | "start" | "goal">("none");
  const lastTelemetryRef = useRef(0);

  const emitTelemetry = useCallback(
    (s: AStarSearch, force = false) => {
      if (!onTelemetry) return;
      const now = performance.now();
      if (!force && now - lastTelemetryRef.current < 100) return;
      lastTelemetryRef.current = now;
      onTelemetry([
        { label: "explorados", value: String(s.closedSet.size) },
        {
          label: "caminho",
          value: s.found ? `${Math.max(0, s.path.length - 1)} passos` : s.done ? "sem rota" : "buscando",
        },
        { label: "h", value: heuristic === "manhattan" ? "L₁" : "L₂" },
      ]);
    },
    [heuristic, onTelemetry],
  );

  const getGridMetrics = useCallback(() => {
    const padX = 14;
    const padY = 14;
    const availW = Math.max(100, size.width - padX * 2);
    const availH = Math.max(100, size.height - padY * 2);
    const cell = Math.floor(Math.min(availW / COLS, availH / ROWS));
    const gridW = cell * COLS;
    const gridH = cell * ROWS;
    const originX = Math.floor((size.width - gridW) * 0.5);
    const originY = Math.floor((size.height - gridH) * 0.5);
    return { cell, gridW, gridH, originX, originY };
  }, [size.height, size.width]);

  const renderFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = prepareHiDPICanvas(canvas, size);
    if (!ctx) return;

    ctx.fillStyle = DEMO_PALETTE.bgCanvas;
    ctx.fillRect(0, 0, size.width, size.height);

    const { cell, gridW, gridH, originX, originY } = getGridMetrics();
    const walls = wallsRef.current;
    const search = searchRef.current;
    const start = startRef.current;
    const goal = goalRef.current;

    ctx.save();

    // Fundo da grade
    ctx.fillStyle = DEMO_PALETTE.bgCanvasAlt;
    ctx.fillRect(originX, originY, gridW, gridH);

    // Células exploradas (closedSet)
    ctx.fillStyle = "rgba(107, 164, 255, 0.16)";
    for (const idx of search.closedSet) {
      const c = idx % COLS;
      const r = Math.floor(idx / COLS);
      ctx.fillRect(originX + c * cell + 1, originY + r * cell + 1, cell - 2, cell - 2);
    }

    // Células na fronteira (openSet)
    ctx.fillStyle = "rgba(226, 168, 59, 0.24)";
    for (const idx of search.openSet) {
      const c = idx % COLS;
      const r = Math.floor(idx / COLS);
      ctx.fillRect(originX + c * cell + 1, originY + r * cell + 1, cell - 2, cell - 2);
    }

    // Paredes
    for (let i = 0; i < TOTAL; i++) {
      if (walls[i] !== 1) continue;
      const c = i % COLS;
      const r = Math.floor(i / COLS);
      const x = originX + c * cell;
      const y = originY + r * cell;
      ctx.fillStyle = "#1E2330";
      ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
      ctx.strokeStyle = "rgba(255, 255, 255, 0.11)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 1.5, y + 1.5, cell - 3, cell - 3);
    }

    // Linhas hairline da grade
    ctx.strokeStyle = DEMO_PALETTE.gridMinor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let c = 0; c <= COLS; c++) {
      const px = originX + c * cell + 0.5;
      ctx.moveTo(px, originY);
      ctx.lineTo(px, originY + gridH);
    }
    for (let r = 0; r <= ROWS; r++) {
      const py = originY + r * cell + 0.5;
      ctx.moveTo(originX, py);
      ctx.lineTo(originX + gridW, py);
    }
    ctx.stroke();

    // Caminho ótimo
    if (search.path.length > 1) {
      ctx.strokeStyle = DEMO_PALETTE.accentGreen;
      ctx.lineWidth = 2;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      for (let i = 0; i < search.path.length; i++) {
        const idx = search.path[i];
        const cx = originX + (idx % COLS + 0.5) * cell;
        const cy = originY + (Math.floor(idx / COLS) + 0.5) * cell;
        if (i === 0) ctx.moveTo(cx, cy);
        else ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    // Marcadores S (início) e G (destino)
    const drawMarker = (idx: number, label: string, color: string) => {
      const c = idx % COLS;
      const r = Math.floor(idx / COLS);
      const x = originX + c * cell;
      const y = originY + r * cell;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x + 2, y + 2, cell - 4, cell - 4, 3);
      ctx.fill();

      ctx.font = `600 ${Math.max(10, Math.floor(cell * 0.52))}px var(--font-jetbrains-mono), monospace`;
      ctx.fillStyle = DEMO_PALETTE.bgCanvas;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, x + cell * 0.5, y + cell * 0.53);
    };

    drawMarker(start, "S", DEMO_PALETTE.accentGreen);
    drawMarker(goal, "G", DEMO_PALETTE.accentAmber);

    ctx.restore();
    emitTelemetry(search);
  }, [emitTelemetry, getGridMetrics, size]);

  const restartSearch = useCallback(
    (solveImmediately: boolean) => {
      const s = createSearch(startRef.current, goalRef.current, heuristic);
      if (solveImmediately) {
        let guard = 0;
        while (!s.done && guard < TOTAL * 4) {
          stepAStar(s, wallsRef.current, goalRef.current, heuristic);
          guard++;
        }
      }
      searchRef.current = s;
      renderFrame();
      emitTelemetry(s, true);
    },
    [emitTelemetry, heuristic, renderFrame],
  );

  // Reset completo (restaura labirinto padrão)
  useEffect(() => {
    wallsRef.current = createDefaultWalls();
    startRef.current = cellIndex(4, 7);
    goalRef.current = cellIndex(24, 7);
    restartSearch(reducedMotion || !isPlaying);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  // Recalcula ao trocar heurística
  useEffect(() => {
    restartSearch(!isPlaying);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heuristic]);

  useEffect(() => {
    renderFrame();
  }, [size, renderFrame]);

  // Loop de expansão passo a passo
  useEffect(() => {
    if (!isPlaying) return;

    if (searchRef.current.done) {
      searchRef.current = createSearch(startRef.current, goalRef.current, heuristic);
    }

    let rafId = 0;
    const tick = () => {
      const s = searchRef.current;
      if (!s.done) {
        for (let k = 0; k < 2 && !s.done; k++) {
          stepAStar(s, wallsRef.current, goalRef.current, heuristic);
        }
        renderFrame();
        if (s.done) emitTelemetry(s, true);
      }
      if (!s.done) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [emitTelemetry, heuristic, isPlaying, renderFrame]);

  const hitTestCell = (clientX: number, clientY: number): number | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const pt = getCanvasPoint({ clientX, clientY }, canvas);
    const { cell, originX, originY } = getGridMetrics();
    const c = Math.floor((pt.x - originX) / cell);
    const r = Math.floor((pt.y - originY) / cell);
    if (c < 0 || c >= COLS || r < 0 || r >= ROWS) return null;
    return cellIndex(c, r);
  };

  const applyCellEdit = (idx: number) => {
    const mode = dragModeRef.current;
    if (mode === "start") {
      if (idx !== goalRef.current && wallsRef.current[idx] === 0) {
        startRef.current = idx;
        restartSearch(!isPlaying);
      }
      return;
    }
    if (mode === "goal") {
      if (idx !== startRef.current && wallsRef.current[idx] === 0) {
        goalRef.current = idx;
        restartSearch(!isPlaying);
      }
      return;
    }
    if (idx === startRef.current || idx === goalRef.current) return;
    const desired = mode === "wall-add" ? 1 : 0;
    if (wallsRef.current[idx] !== desired) {
      wallsRef.current[idx] = desired;
      restartSearch(!isPlaying);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const idx = hitTestCell(e.clientX, e.clientY);
    if (idx === null) return;
    const canvas = canvasRef.current;
    if (canvas) canvas.setPointerCapture(e.pointerId);

    if (idx === startRef.current) {
      dragModeRef.current = "start";
    } else if (idx === goalRef.current) {
      dragModeRef.current = "goal";
    } else {
      dragModeRef.current = wallsRef.current[idx] === 1 ? "wall-remove" : "wall-add";
      applyCellEdit(idx);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragModeRef.current === "none") return;
    const idx = hitTestCell(e.clientX, e.clientY);
    if (idx !== null) applyCellEdit(idx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (canvas && canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
    dragModeRef.current = "none";
  };

  const handleClearWalls = () => {
    wallsRef.current.fill(0);
    restartSearch(!isPlaying);
  };

  return (
    <div className="flex flex-col">
      <div
        ref={containerRef}
        className="relative h-[300px] sm:h-[340px] w-full bg-[#090A0D] overflow-hidden select-none"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          role="img"
          aria-label="Grade interativa de pathfinding A*. Desenhe paredes ou arraste os nós S e G."
          className="block h-full w-full cursor-pointer touch-none"
        />
      </div>
      <DemoControlBar>
        <DemoSegmented
          label="Heurística"
          value={heuristic}
          options={[
            { value: "manhattan", label: "Manhattan" },
            { value: "euclidean", label: "Euclidiana" },
          ]}
          onChange={setHeuristic}
        />
        <button
          type="button"
          onClick={handleClearWalls}
          className="inline-flex items-center gap-1.5 h-6 px-2 rounded font-mono text-[11px] bg-[var(--bg-surface-2)] border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--border-default)] transition-colors duration-150 cursor-pointer"
        >
          <Eraser size={12} strokeWidth={1.5} aria-hidden="true" />
          Limpar paredes
        </button>
      </DemoControlBar>
    </div>
  );
}
