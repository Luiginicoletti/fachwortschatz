import type { RecipeTranslationEn } from "./types";

export const RECIPES_EN: Record<string, RecipeTranslationEn> = {
  "terreno-procedural-realista": {
    title: "Realistic Procedural Terrain",
    goal: "Build a reproducible terrain with multiscale relief, well-spaced rocks and vegetation, consistent texturing on steep slopes, and levels of detail for navigation.",
    extraConstraints:
      "Declare meters, seed, and parameters. Generate heights in global coordinates to avoid discontinuities between regions. Triangulate in XZ while preserving Y height; do not promise the absence of thin triangles. Reject vegetation by slope and water without violating the minimum radius. Erosion is under validation: implement it as an optional stage with soil, sediment, and water mass balance and explicit boundaries. Deliver the terrain relief without erosion first. Measure generation time, memory, draw calls, and worst-case framing cost; test continuity, determinism, and border culling.",
  },
  "agua-oceano-webgpu": {
    title: "Realistic Ocean & Water in WebGPU",
    goal: "Render an animated ocean surface with sharp crests, coherent normals, angle-dependent reflection, and controlled transparency, distinguishing wave animation from hydrodynamic simulation.",
    extraConstraints:
      "Detect navigator.gpu and device limits; handle missing adapters, validation errors, and device.lost. WebGPU is under validation and requires testing on a real GPU. Evaluate wave phases at rest coordinates with declared dispersion and Σ|qka| < 1; derive analytical normals and document height queries at displaced XZ coordinates. Apply Fresnel without duplicating the term already present in the material. Foam advection is a visual mask using separate ping-pong buffers. Declare the depth buffer convention; do not copy WebGL formulas into reversed-Z. Do not use GLSL ShaderMaterial directly with WebGPURenderer. Include resize, disposal, exposure, and a readable fallback message when the API is unavailable.",
  },
  "simulador-off-road-4x4": {
    title: "4x4 Off-Road Simulator with Suspension",
    goal: "Create a drivable prototype of a rigid chassis with four independent raycast suspensions, stable terrain contact, and spatial engine audio.",
    extraConstraints:
      "Use kg, m, and s; expose mass, center of mass, inertia, suspension travel, k, and c per wheel. Exclude the chassis from raycasts and apply forces at the exact contact points, accounting for angular velocity and moving ground. Test approximate equilibrium ΣF = mg, airborne wheel, ramp, step, and high-speed impact. Separate suspension, steering, traction, and friction; do not present the approximation as a validated tire model. Run physics on a fixed timestep with visual interpolation and an explicit spiral-of-death/lag policy. Unlock audio on user gesture and recycle dust particles within a fixed capacity. Log substeps and stability across two display refresh rates.",
  },
  "cardume-interativo": {
    title: "Interactive Fish School with Collective Behavior",
    goal: "Animate a school that coordinates motion through local neighborhoods, reacts to the cursor or a predator, and keeps visual orientation aligned with velocity.",
    extraConstraints:
      "Implement separation, alignment, and cohesion over a snapshot of the previous step, with explicit acceleration and speed caps. Use a spatial grid for neighbor candidates and measure cell occupancy and neighborhood cost before promising scale. Define foraging, cruising, and fleeing states with explicit priority; the predator supplies additional steering. Handle obstacles and boundaries without claiming guaranteed collision avoidance. Batch meshes with updated instance matrices and bounding volumes. Test an isolated agent, coincident positions, reversed update order, and growing population sizes; provide pause and reduced-motion controls.",
  },
  "mundo-aberto-60-fps": {
    title: "Open World Optimized for 60 FPS",
    goal: "Design a navigable environment with a measurable frame budget, prioritizing spatial culling, instancing, and detail reduction wherever projected screen error allows.",
    extraConstraints:
      "Treat 60 FPS as a 16.67 ms per-frame target under declared hardware, resolution, and scenario—never as a universal guarantee. Report p50/p95/p99 percentiles, CPU/GPU timings when available, triangle counts, draw calls, and estimated memory. Use region-based batching, conservative bounds, LOD with hysteresis, and priority-based loading/cancellation; make the region streaming architecture explicit even without a dedicated editorial entry. Compare idle, rapid traversal, and worst-case framing. Do not claim performance gains from pooling or ECS without profiling. Separate download budget from GPU memory and validate resource disposal.",
  },
  "apresentacao-automotiva-pbr": {
    title: "Cinematic PBR Automotive Showcase",
    goal: "Present an automobile with distinct material responses, coherent clearcoat, controlled studio reflections, and a smooth camera trajectory.",
    extraConstraints:
      "Differentiate pigmented paint, bare metal, rubber, and glass; use clearcoat for the varnish layer without forcing metalness = 1 across the entire body. Verify ORM channel packing, linear normal maps, and sRGB baseColor; declare required glTF extensions. Prefilter the HDRI to match the BRDF and use studio light panels for legible reflections. Apply exposure, tone mapping, and output color-space transfer exactly once. Traverse the camera by arc length whenever constant speed is required. Suspend rendering only when both camera and scene are idle; respect prefers-reduced-motion. Test head-on and grazing angles, progressive loading, and asset load failures.",
  },
};
