import * as THREE from "three";
import { createRng } from "../canvas-utils";
import { glassFrag, glassVert } from "./shaders";
import { CAPACITY } from "./simulation";

// A fixed, asymmetric skyline makes the inversion inside a drop easy to see.
// The same texture feeds the background and the lenses, with no DOM capture.
function skyline(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  for (const [offset, color] of [
    [0, "#101d34"],
    [0.35, "#42668d"],
    [0.56, "#efaf88"],
    [0.66, "#476583"],
    [1, "#071120"],
  ] as const)
    sky.addColorStop(offset, color);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const random = createRng(123);
  const horizon = Math.round(height * 0.65);
  for (let layer = 0; layer < 3; layer++) {
    ctx.fillStyle = ["#465675", "#263e5a", "#14283f"][layer];
    ctx.beginPath();
    ctx.moveTo(0, horizon);
    for (let x = 0; x <= width + 4; x += 4) {
      const u = x / width;
      const peak = Math.abs(Math.sin(u * 4 + layer * 0.6 - 0.9));
      const ridge = Math.sin(x / 19 + layer) + Math.cos(x / 9);
      ctx.lineTo(
        x,
        horizon -
          height * (0.36 - layer * 0.105) * peak -
          ridge * 4 -
          random() * 4,
      );
    }
    ctx.lineTo(width, horizon);
    ctx.fill();
  }
  for (let x = 0; x < width; x += 5 + random() * 16) {
    const y = horizon - random() ** 2 * 19;
    ctx.fillStyle = "#0d1b31";
    ctx.fillRect(x, y, 12, horizon - y);
    ctx.fillStyle = random() > 0.4 ? "#ffd498" : "#bdeaff";
    ctx.shadowColor = ctx.fillStyle;
    ctx.shadowBlur = 7;
    ctx.fillRect(x, y + 1, 3, 2);
    ctx.shadowBlur = 0;
  }
  for (let y = horizon; y < height; y++) {
    ctx.globalAlpha = 0.8 * ((height - y) / (height - horizon));
    ctx.drawImage(
      canvas,
      0,
      horizon * 2 - y - 1,
      width,
      1,
      (random() - 0.5) * 13,
      y,
      width,
      1,
    );
  }
  ctx.globalAlpha = 1;
  const blurred = document.createElement("canvas");
  blurred.width = width;
  blurred.height = height;
  const out = blurred.getContext("2d")!;
  out.filter = "blur(3px)";
  out.drawImage(canvas, -5, -5, width + 10, height + 10);
  return new THREE.CanvasTexture(blurred);
}

export function createGlassRenderer(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
  dpr: number,
) {
  const context = canvas.getContext("webgl2", { alpha: false });
  if (!context) throw new Error("WebGL 2 unavailable");
  const renderer = new THREE.WebGLRenderer({ canvas, context });
  renderer.setPixelRatio(dpr);
  renderer.setSize(width, height, false);
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera();
  const backdrop = skyline(width, height);
  backdrop.colorSpace = THREE.SRGBColorSpace;
  scene.background = backdrop;

  const data = new Float32Array(CAPACITY * 8);
  const instances = new THREE.InstancedInterleavedBuffer(data, 8);
  instances.setUsage(THREE.DynamicDrawUsage);
  const geometry = new THREE.InstancedBufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      [-1, -1, 0, -1, 1, 0, 1, 1, 0, 1, -1, 0],
      3,
    ),
  );
  geometry.setIndex([0, 1, 2, 0, 2, 3]);
  geometry.setAttribute(
    "aA",
    new THREE.InterleavedBufferAttribute(instances, 4, 0),
  );
  geometry.setAttribute(
    "aB",
    new THREE.InterleavedBufferAttribute(instances, 4, 4),
  );
  const material = new THREE.RawShaderMaterial({
    glslVersion: THREE.GLSL3,
    vertexShader: glassVert,
    fragmentShader: glassFrag,
    uniforms: {
      scene: { value: backdrop },
      viewport: { value: new THREE.Vector2(width, height) },
      targetSize: { value: new THREE.Vector2(canvas.width, canvas.height) },
      key2D: { value: new THREE.Vector2(-0.7, -1) },
      kicker2D: { value: new THREE.Vector2(1, 0.6) },
      keyColor: { value: new THREE.Vector3(0.85, 0.94, 1) },
      kickerColor: { value: new THREE.Vector3(1, 0.77, 0.54) },
    },
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  });
  const drops = new THREE.Mesh(geometry, material);
  drops.frustumCulled = false;
  scene.add(drops);
  return {
    data,
    draw(count: number) {
      geometry.instanceCount = count;
      instances.needsUpdate = true;
      renderer.render(scene, camera);
    },
    dispose() {
      backdrop.dispose();
      geometry.dispose();
      material.dispose();
      // The same canvas can acquire another renderer on resize.
      if (!context.isContextLost()) renderer.resetState();
      renderer.dispose();
    },
  };
}
