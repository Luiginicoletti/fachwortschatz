export const RELATIONS_EN_PART5: Record<string, string> = {
  "adaptive-quality::used_with::device-pixel-ratio":
    "Pixel ratio is usually the first parameter of each quality tier, since it changes the cost of every pass without reloading assets.",
  "adaptive-quality::complementary::level-of-detail":
    "Quality tiers adjust the scene's global budget; LOD picks each object's representation within that budget.",
  "adaptive-quality::used_with::shadow-mapping":
    "Shadow-map resolution and the number of shadow-casting lights are typical quality-tier parameters.",
  "adaptive-quality::used_with::post-processing":
    "Lower tiers may disable full-screen passes or reduce their resolution; the switch should preserve the overall look.",
  "adaptive-quality::related::on-demand-rendering":
    "With on-demand rendering there is no continuous frame stream; measured fps is only valid while the scene is actually animating.",
  "device-pixel-ratio::complementary::anti-aliasing":
    "A high DPR acts as supersampling and reduces aliasing; when lowering it, an anti-aliasing filter offsets part of the loss.",
  "device-pixel-ratio::used_with::render-targets":
    "Full-screen render targets are sized in physical pixels and must follow the drawing buffer whenever the DPR changes.",
  "device-pixel-ratio::related::post-processing":
    "The cost of each full-screen pass is proportional to the pixel count, which grows with the square of the DPR.",
  "device-pixel-ratio::complementary::on-demand-rendering":
    "One reduces work per frame, the other reduces the number of frames; together they lower GPU and energy use.",
  "vertex-shader::prerequisite::shader-warm-up":
    "Understanding the programmable stages and how a program is compiled and linked comes before deciding when to compile it.",
  "shader-warm-up::complementary::placeholder-textures":
    "Placeholder textures keep the warmed variants valid when the real images arrive; without them, warm-up would have to be redone.",
  "shader-warm-up::used_with::progressive-loading":
    "Each loading stage should have its programs compiled before the entry fade, so the transition does not coincide with a hitch.",
  "shader-warm-up::related::webgpu":
    "WebGPU creates pipelines explicitly and offers an asynchronous creation variant; the problem of compiling ahead of time is the same.",
  "shader-warm-up::used_with::gpu-instancing":
    "Instanced meshes use their own program variants; they must be in the warmed scene to avoid compiling on first appearance.",
  "placeholder-textures::used_with::progressive-loading":
    "The placeholder texture sustains the material while the real asset loads; the fade covers the difference between the two states.",
  "placeholder-textures::used_with::texture-atlas":
    "An atlas loaded later can replace the 1×1 placeholder without changing texture coordinates or the shader variant.",
  "placeholder-textures::used_with::normal-mapping":
    "A normal-map placeholder must encode the neutral normal (128, 128, 255), or lighting changes until the real map arrives.",
  "placeholder-textures::used_with::metalness-roughness-workflow":
    "Each channel of the metalness-roughness workflow needs its own neutral placeholder value, consistent with the material's scalar factors.",
  "progressive-loading::used_with::web-worker":
    "Heavy generation and decoding can proceed in a worker while the first version of the scene is already on screen.",
  "progressive-loading::related::level-of-detail":
    "Both swap representations with a smooth transition; progressive loading is driven by asset availability, LOD by visual importance.",
  "progressive-loading::used_with::gltf-glb":
    "glTF assets can be split by priority and loaded in stages, with secondary ones entering after the first frame.",
  "progressive-loading::related::on-demand-rendering":
    "During a fade the scene must be invalidated every frame; once it ends, on-demand rendering can go idle again.",
  "leva::used_with::adaptive-quality":
    "Exposing each tier's thresholds and parameters in a panel allows calibrating the profiles while watching fps on the real device.",
  "leva::used_with::post-processing":
    "Intensity, threshold, and radius of full-screen effects are tuned by visual trial, a typical control-panel use case.",
  "leva::used_with::procedural-generation":
    "A procedural generator's parameters can be bound to controls to regenerate the model and evaluate the result immediately.",
  "leva::used_with::day-night-cycle":
    "A time-of-day control allows inspecting shadows, sky, and exposure at any moment of the cycle without waiting for time to pass.",
  "leva::related::on-demand-rendering":
    "With on-demand rendering, every panel change must invalidate the frame, or the new value never reaches the screen.",
  "water-droplets-on-glass::used_with::particle-system": "Each particle carries a radius, position and velocity from impact onward.",
  "water-droplets-on-glass::used_with::signed-distance-field": "The outline joins a cap to a tail that grows with speed.",
  "water-droplets-on-glass::used_with::fresnel-effect": "Reflection strengthens at grazing angles along the rim.",
  "water-droplets-on-glass::used_with::gpu-instancing": "Each instance receives the position, radius and deformation of one drop.",
};
