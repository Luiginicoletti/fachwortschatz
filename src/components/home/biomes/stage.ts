import * as THREE from "three";
import { createCloth } from "./cloth";
import { createCrowd } from "./crowd";
import { createFire } from "./fire";
import { createGrass } from "./grass";
import { createLight } from "./light";
import { createParticles } from "./particles";
import { createVitrine, damp, disposeObject } from "./shared";
import { createTerrain } from "./terrain";
import type {
  Biome,
  BiomeEnv,
  BiomeFactory,
  BiomeKey,
  BiomePointer,
} from "./types";
import { createWater } from "./water";

const FACTORIES: Record<BiomeKey, BiomeFactory> = {
  water: createWater,
  fire: createFire,
  terrain: createTerrain,
  grass: createGrass,
  crowd: createCrowd,
  cloth: createCloth,
  light: createLight,
  particles: createParticles,
};

const CAMERA_FOV = 27;
const CAMERA_DISTANCE = 7.6;
const CAMERA_AZIMUTH = THREE.MathUtils.degToRad(33);
const CAMERA_ELEVATION = THREE.MathUtils.degToRad(23);
const MAX_PIXEL_RATIO = 2;
const MAX_BUFFER_EDGE = 4096;
const COMPACT_CARD = 220;
const COMPACT_LABEL_RESERVE = 34;

export interface StageCard {
  key: BiomeKey;
  element: HTMLElement;
}

export interface StageOptions {
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  cards: StageCard[];
  reducedMotion: boolean;
  onReady: () => void;
}

export interface Stage {
  dispose(): void;
}

interface CardRuntime {
  key: BiomeKey;
  element: HTMLElement;
  scene: THREE.Scene;
  root: THREE.Group;
  biome: Biome;
  pointer: BiomePointer;
  targetX: number;
  targetY: number;
  visible: boolean;
  rect: { x: number; y: number; width: number; height: number };
}

function createCamera(): THREE.PerspectiveCamera {
  const camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1, 0.5, 30);
  const horizontal = Math.cos(CAMERA_ELEVATION) * CAMERA_DISTANCE;
  camera.position.set(
    Math.sin(CAMERA_AZIMUTH) * horizontal,
    Math.sin(CAMERA_ELEVATION) * CAMERA_DISTANCE,
    Math.cos(CAMERA_AZIMUTH) * horizontal,
  );
  // Olha um pouco abaixo do centro para o cubo subir e liberar o rótulo do card.
  camera.lookAt(0, -0.22, 0);
  camera.updateMatrixWorld();
  return camera;
}

/**
 * Um único WebGLRenderer desenha todos os cards: o canvas cobre a grade e cada
 * bioma é renderizado no recorte (scissor) do seu card. Isso evita um contexto
 * WebGL por card e mantém uma única fila de quadros.
 */
export function createStage(options: StageOptions): Stage | null {
  const { canvas, host, cards, reducedMotion, onReady } = options;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }

  renderer.setClearColor(0x000000, 0);
  renderer.autoClear = false;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const camera = createCamera();
  const env: BiomeEnv = { pointScale: { value: 1 }, reducedMotion };
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const inverseRoot = new THREE.Matrix4();

  const runtimes: CardRuntime[] = [];
  const cleanups: Array<() => void> = [];

  let pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
  let hostWidth = 0;
  let hostHeight = 0;
  let disposed = false;
  let frameHandle = 0;
  let lastTime = 0;
  let elapsed = 0;
  let dirty = true;
  let ready = false;
  let slowFrames = 0;
  let frameSkip = false;
  let frameParity = false;

  function measure(): void {
    const hostRect = host.getBoundingClientRect();
    hostWidth = Math.max(1, Math.round(hostRect.width));
    hostHeight = Math.max(1, Math.round(hostRect.height));

    const largestEdge = Math.max(hostWidth, hostHeight);
    const cap = Math.min(MAX_BUFFER_EDGE, renderer.capabilities.maxTextureSize);
    const effectiveRatio = Math.min(pixelRatio, cap / largestEdge);

    renderer.setPixelRatio(effectiveRatio);
    renderer.setSize(hostWidth, hostHeight, false);

    let cardHeight = 1;
    for (const runtime of runtimes) {
      const rect = runtime.element.getBoundingClientRect();
      runtime.rect.x = rect.left - hostRect.left;
      runtime.rect.y = rect.top - hostRect.top;
      runtime.rect.width = rect.width;
      runtime.rect.height = rect.height;
      cardHeight = Math.max(cardHeight, rect.height);
    }
    if (cardHeight < COMPACT_CARD) cardHeight -= COMPACT_LABEL_RESERVE;

    const tanHalfFov = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);
    env.pointScale.value = (cardHeight * effectiveRatio) / (2 * tanHalfFov);
    dirty = true;
  }

  function updatePointer(runtime: CardRuntime, dt: number): void {
    const pointer = runtime.pointer;
    const targetX = pointer.active ? runtime.targetX : 0;
    const targetY = pointer.active ? runtime.targetY : 0;
    pointer.x = damp(pointer.x, targetX, 9, dt);
    pointer.y = damp(pointer.y, targetY, 9, dt);

    runtime.root.rotation.y = pointer.x * 0.3;
    runtime.root.rotation.x = -pointer.y * 0.11;
    runtime.root.updateMatrixWorld(true);

    // Converte o ponteiro do espaço do card para o do viewport quadrado do cubo.
    const { width, height } = runtime.rect;
    const reserve = height < COMPACT_CARD ? COMPACT_LABEL_RESERVE : 0;
    const side = Math.max(1, height - reserve);
    ndc.set(
      (runtime.targetX * width) / side,
      (runtime.targetY * height - reserve) / side,
    );
    raycaster.setFromCamera(ndc, camera);
    inverseRoot.copy(runtime.root.matrixWorld).invert();
    pointer.origin.copy(raycaster.ray.origin).applyMatrix4(inverseRoot);
    pointer.direction
      .copy(raycaster.ray.direction)
      .transformDirection(inverseRoot);
  }

  function renderCard(runtime: CardRuntime): void {
    const { rect } = runtime;
    if (rect.width < 2 || rect.height < 2) return;
    const bottom = hostHeight - rect.y - rect.height;
    // Em cards pequenos o cubo encolhe e sobe para não ficar atrás do rótulo.
    const reserve = rect.height < COMPACT_CARD ? COMPACT_LABEL_RESERVE : 0;
    const side = rect.height - reserve;
    renderer.setViewport(
      rect.x + (rect.width - side) / 2,
      bottom + reserve,
      side,
      side,
    );
    renderer.setScissor(rect.x, bottom, rect.width, rect.height);
    renderer.clear();
    renderer.render(runtime.scene, camera);
  }

  function trackPerformance(dt: number): void {
    if (dt > 0.026) slowFrames += 1;
    else slowFrames = Math.max(0, slowFrames - 2);
    if (slowFrames < 90) return;

    slowFrames = 0;
    if (pixelRatio > 1) {
      pixelRatio = Math.max(1, pixelRatio - 0.5);
      measure();
    } else {
      frameSkip = true;
    }
  }

  function frame(now: number): void {
    if (disposed) return;
    frameHandle = requestAnimationFrame(frame);
    if (document.hidden || !ready) {
      lastTime = now;
      return;
    }

    if (frameSkip) {
      frameParity = !frameParity;
      if (frameParity) return;
    }

    const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
    lastTime = now;

    if (reducedMotion) {
      if (!dirty) return;
      dirty = false;
      renderer.setScissorTest(true);
      for (const runtime of runtimes) {
        updatePointer(runtime, 0);
        runtime.biome.update(0, elapsed, runtime.pointer);
        renderCard(runtime);
      }
      return;
    }

    elapsed += dt;
    trackPerformance(dt);

    renderer.setScissorTest(true);
    for (const runtime of runtimes) {
      if (!runtime.visible) continue;
      updatePointer(runtime, dt);
      runtime.biome.update(dt, elapsed, runtime.pointer);
      renderCard(runtime);
    }
  }

  function buildCard(card: StageCard): CardRuntime {
    const scene = new THREE.Scene();
    const root = new THREE.Group();
    scene.add(root);
    root.add(createVitrine());

    const biome = FACTORIES[card.key](root, env);
    const runtime: CardRuntime = {
      key: card.key,
      element: card.element,
      scene,
      root,
      biome,
      pointer: {
        active: false,
        x: 0,
        y: 0,
        origin: new THREE.Vector3(0, 5, 5),
        direction: new THREE.Vector3(0, -0.6, -0.8).normalize(),
      },
      targetX: 0,
      targetY: 0,
      visible: true,
      rect: { x: 0, y: 0, width: 0, height: 0 },
    };

    const handleMove = (event: PointerEvent) => {
      const rect = card.element.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      runtime.targetX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      runtime.targetY = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      runtime.pointer.active = true;
    };
    const handleLeave = () => {
      runtime.pointer.active = false;
    };

    if (!reducedMotion) {
      card.element.addEventListener("pointermove", handleMove);
      card.element.addEventListener("pointerenter", handleMove);
      card.element.addEventListener("pointerleave", handleLeave);
      card.element.addEventListener("pointercancel", handleLeave);
      cleanups.push(() => {
        card.element.removeEventListener("pointermove", handleMove);
        card.element.removeEventListener("pointerenter", handleMove);
        card.element.removeEventListener("pointerleave", handleLeave);
        card.element.removeEventListener("pointercancel", handleLeave);
      });
    }

    return runtime;
  }

  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const runtime = runtimes.find((r) => r.element === entry.target);
        if (runtime) runtime.visible = entry.isIntersecting;
      }
      dirty = true;
    },
    { rootMargin: "80px" },
  );

  const resizeObserver = new ResizeObserver(() => measure());
  resizeObserver.observe(host);

  const handleContextLost = (event: Event) => {
    event.preventDefault();
    ready = false;
  };
  const handleContextRestored = () => {
    ready = true;
    dirty = true;
  };
  canvas.addEventListener("webglcontextlost", handleContextLost);
  canvas.addEventListener("webglcontextrestored", handleContextRestored);

  // Monta um bioma por tarefa para não travar a thread principal de uma vez,
  // compila os shaders antes do primeiro quadro e só então revela o canvas.
  let buildIndex = 0;
  function buildNext(): void {
    if (disposed) return;
    if (buildIndex < cards.length) {
      const runtime = buildCard(cards[buildIndex]);
      runtimes.push(runtime);
      visibilityObserver.observe(runtime.element);
      renderer.compile(runtime.scene, camera);
      buildIndex += 1;
      window.setTimeout(buildNext, 0);
      return;
    }

    measure();
    if (reducedMotion) {
      // Deixa as simulações assentarem antes do quadro estático.
      elapsed = 6;
      for (const runtime of runtimes) {
        updatePointer(runtime, 0);
        for (let step = 0; step < 90; step += 1) {
          runtime.biome.update(1 / 60, elapsed, runtime.pointer);
        }
      }
    }
    ready = true;
    dirty = true;
    lastTime = performance.now();
    onReady();
  }

  frameHandle = requestAnimationFrame(frame);
  window.setTimeout(buildNext, 0);

  return {
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameHandle);
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);
      for (const cleanup of cleanups) cleanup();
      for (const runtime of runtimes) {
        runtime.biome.dispose();
        disposeObject(runtime.scene);
      }
      renderer.dispose();
    },
  };
}
