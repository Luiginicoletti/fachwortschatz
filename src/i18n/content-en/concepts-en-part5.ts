import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART5: Record<string, ConceptTranslationEn> = {
  "adaptive-quality": {
    summary:
      "Picks an initial quality tier from the detected GPU and corrects it at runtime from the measured frame time.",
    technicalExplanation:
      "A quality tier is a named set of cost parameters: pixel ratio, shadow resolution, post-processing passes, instance density. The initial choice relies on device hints such as the renderer string exposed by WEBGL_debug_renderer_info, which makes it possible to recognize software rasterizers (SwiftShader, llvmpipe) and GPU families; browsers may generalize or omit that value, so it is a heuristic, not a measurement. The runtime correction watches average fps over windows and switches tiers using separate thresholds for stepping down and stepping up (hysteresis) plus a cooldown, which prevents oscillation. Under vsync, fps saturates at the display rate and reveals nothing about remaining headroom; stepping up is always a trial that may be reverted.",
    howItWorks:
      "Define three to five tiers ordered by cost; a stadium scene, for instance, may ship maximum, integrated-GPU laptop, mobile, and economy profiles. At startup, classify the renderer and device type to choose the starting tier. For each window of frames, compute average fps, discard windows captured while the tab was hidden or assets were loading, step down one tier when it falls below the lower threshold and step up when it exceeds the upper one. The example classifies renderer strings and demonstrates the dead band between thresholds.",
    problemsSolved: [
      "How to keep the same scene smooth on a desktop with a dedicated GPU and on an entry-level phone?",
      "How to react when device detection is wrong and real fps falls below expectations?",
    ],
    whenToUse: [
      "Web 3D experiences open to unknown hardware.",
      "Scenes whose cost parameters can change without reloading assets.",
    ],
    whenNotToUse: [
      "Fixed, known hardware where a single measured profile is enough.",
      "When tier switches cause visual jumps more distracting than the fps drop.",
    ],
    advantages: [
      "Corrects initial detection errors with real runtime data.",
      "Concentrates cost decisions in a few testable profiles.",
    ],
    limitations: [
      "The renderer string may be generalized or missing.",
      "Measuring fps under vsync does not reveal how much headroom exists.",
    ],
    applications: [
      "3D websites for a broad audience",
      "Scenes with a software-rendering fallback",
    ],
    aiBasicPrompt:
      "Use Adaptive Quality to solve the problem: How to keep the same scene smooth on a desktop with a dedicated GPU and on an entry-level phone? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Adaptive Quality in the context of 3D websites for a broad audience. Define tiers ordered by cost, choose the initial one from the detected renderer with a fallback when the extension is unavailable, and adjust at runtime from average fps over windows, with separate thresholds and a cooldown. Ignore measurements taken while the tab is hidden or assets are loading. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not treat the renderer string as reliable identification; some browsers generalize it.",
      "Do not switch tiers based on a single slow frame; use windows, hysteresis, and a cooldown.",
    ],
  },
  "device-pixel-ratio": {
    summary:
      "Relates CSS pixels to physical pixels; capping this factor is the most direct control over a scene's per-pixel cost.",
    technicalExplanation:
      "window.devicePixelRatio reports how many physical pixels correspond to one CSS pixel and varies with the display, browser zoom, and moving the window between monitors. A canvas drawing buffer has its own width and height, independent of its CSS size; for sharpness on high-density displays it is sized as CSS size × DPR. Because the fragment count grows with the square of the factor, going from DPR 2 to 3 multiplies pixel work by 2.25. Capping the DPR, or lowering it at runtime, reduces fragment-shader cost, memory bandwidth, and render-target size without touching geometry or logic; the price is reduced sharpness and more aliasing.",
    howItWorks:
      "Read the canvas CSS size and the DPR, apply a cap (for example 2 on desktop and lower on weak devices), and set the drawing buffer to the rounded product. Recompute on resize and whenever the DPR changes. In Three.js, renderer.setPixelRatio followed by setSize performs this calculation. The example computes the buffer with a DPR cap and with a total pixel budget.",
    problemsSolved: [
      "How to reduce a scene's per-pixel cost without touching geometry or materials?",
      "How to avoid a blurry image on high-density displays?",
    ],
    whenToUse: [
      "Scenes bottlenecked by fill rate or full-screen passes.",
      "Devices with a high-density display and a modest GPU.",
    ],
    whenNotToUse: [
      "When the bottleneck is CPU, draw calls, or vertex count.",
      "Canvases with fine text, where the loss of sharpness is unacceptable.",
    ],
    advantages: [
      "A single number changes the cost of every pass.",
      "Reversible at runtime, with no asset reload.",
    ],
    limitations: [
      "Reduces sharpness and accentuates aliasing.",
      "Does not relieve CPU or geometry bottlenecks.",
    ],
    applications: ["Resolution cap on phones", "Fps-driven dynamic resolution"],
    aiBasicPrompt:
      "Use Device Pixel Ratio to solve the problem: How to reduce a scene's per-pixel cost without touching geometry or materials? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Device Pixel Ratio in the context of a resolution cap on phones. Size the drawing buffer as CSS size × capped DPR, recompute on resize and on DPR change, and keep render targets consistent with the buffer. Compare pixel counts with and without the cap and measure frame time in both cases. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "The DPR is neither an integer nor constant: it changes with zoom and when switching monitors.",
      "Do not confuse the canvas CSS size with the drawing buffer size.",
    ],
  },
  "shader-warm-up": {
    summary:
      "Compiles and links shader programs before the first visible frame, avoiding hitches when a material appears for the first time.",
    technicalExplanation:
      "Compiling and linking a GLSL program is expensive and, on many drivers, only completes when the program is first used. Renderers such as Three.js generate programs on demand, per combination of material, lights, shadows, fog, and geometry features; every new combination entering the scene triggers compilation in the middle of a frame. Warm-up walks the scene ahead of time and requests every program. With the KHR_parallel_shader_compile extension, the browser can compile in parallel and the application polls COMPLETION_STATUS_KHR without blocking; querying link status the traditional way forces a synchronous wait. Warm-up only covers the variants present at the time of the call: changing the configuration later, for example by adding a map or a light, creates another program.",
    howItWorks:
      "Build the scene with all materials and lights in their final configuration, including objects that will only enter later, and call the ahead-of-time compilation; in Three.js, renderer.compile or renderer.compileAsync, which awaits completion without blocking when the parallel extension exists. Only then show the first frame. The example simulates a program cache keyed by variant and shows that a variant that was not warmed up still compiles during a frame.",
    problemsSolved: [
      "How to avoid the hitch at the moment a new object appears in the scene?",
      "How to hide compilation cost behind the loading screen?",
    ],
    whenToUse: [
      "Scenes with many distinct materials or elements that enter after startup.",
      "Experiences where smoothness in the first seconds matters.",
    ],
    whenNotToUse: [
      "Scenes with one or two simple materials, where compilation is imperceptible.",
      "When the final variants depend on data that has not arrived yet.",
    ],
    advantages: [
      "Trades unpredictable hitches for predictable loading time.",
      "With parallel compilation, the main thread stays responsive.",
    ],
    limitations: [
      "Only covers variants that exist at the time of the call.",
      "Increases time to first frame.",
    ],
    applications: [
      "3D scene loading screens",
      "Late entry of elements without hitches",
    ],
    aiBasicPrompt:
      "Use Shader Warm-up to solve the problem: How to avoid the hitch at the moment a new object appears in the scene? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Shader Warm-up in the context of 3D scene loading screens. Build the scene in its final light and material configuration, compile asynchronously before the first frame, and use KHR_parallel_shader_compile when available, with a synchronous fallback. List the warmed variants and verify that no compilation happens in subsequent frames. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Warming up does not prevent recompilation when the material configuration changes afterwards.",
      "Querying LINK_STATUS right after linking blocks the thread; with the parallel extension, poll COMPLETION_STATUS_KHR.",
    ],
  },
  "placeholder-textures": {
    summary:
      "Creates materials with minimal 1×1-pixel textures from the start and replaces only the content once the real image finishes loading.",
    technicalExplanation:
      "In renderers that generate shaders per configuration, the presence of a map on a material defines a program variant, for example through a USE_MAP define. A material created without a map that receives one later changes variant and requires a new compilation, precisely when the texture arrives and the scene is already visible. Assigning a 1×1 texture with a channel-neutral value from the start (white for color, (128, 128, 255) for a tangent-space normal, consistent values for roughness and metalness) pins the final variant. When the real image arrives, the reference or data source is swapped: there is a GPU upload, but the program stays the same. The replacement must preserve the parameters that enter the program key, such as the UV channel used by the map.",
    howItWorks:
      "Create one 1×1 texture per role (color, normal, mask), share it across materials, and build the scene with it. Compile the shaders. When each load completes, point the material property or uniform at the real texture, with the same settings as the placeholder. The example models the variant key and compares a material born without a map against a prepared one.",
    problemsSolved: [
      "How to swap asynchronously loaded textures without recompiling shaders?",
      "How to display the scene before every image has finished downloading?",
    ],
    whenToUse: [
      "Materials whose textures arrive after the first frame.",
      "Together with shader pre-compilation.",
    ],
    whenNotToUse: [
      "When all assets are loaded before the scene is built.",
      "If the neutral value produces a misleading intermediate state and there is no fade to cover it.",
    ],
    advantages: [
      "The shader variant stays stable from material creation.",
      "Negligible memory cost: four bytes per placeholder texture.",
    ],
    limitations: [
      "Uploading the real texture still consumes frame time.",
      "Requires correct neutral values for each map type.",
    ],
    applications: [
      "Texture streaming in web scenes",
      "Shared materials with an atlas loaded later",
    ],
    aiBasicPrompt:
      "Use Placeholder Textures to solve the problem: How to swap asynchronously loaded textures without recompiling shaders? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Placeholder Textures in the context of texture streaming in web scenes. Create neutral 1×1 textures per map type, assign them at material creation, compile the shaders, and switch to the real textures without changing the material configuration. Verify that the number of compiled programs does not change after the swaps. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Swapping null for a texture changes the shader variant; swapping one texture for another does not.",
      "The neutral tangent-space normal is (0.5, 0.5, 1), neither black nor white.",
    ],
  },
  "progressive-loading": {
    summary:
      "Shows the essential part of the scene first and introduces secondary elements as they become ready, with a smooth opacity transition.",
    technicalExplanation:
      "Loading is split into stages by visual priority: structure and lighting first, expensive detail later. Each stage has a state (pending, ready, visible) and a ready timestamp; entry uses a monotonic opacity curve, typically smoothstep, so nothing appears abruptly (popping). The fade can be done with transparency, with dithering plus alpha test, or by blending inside the shader itself; true transparency requires sorting and may change depth writes. To keep the entry from causing a hitch, the stage's shaders and uploads must be finished before the fade begins. Duration is measured in elapsed time, not in frames.",
    howItWorks:
      "List the stages and each one's dependencies. Show the scene when the first is complete. For every following stage, wait for assets and compilation, record the ready timestamp, and animate opacity from 0 to 1 over a few hundred milliseconds; at the end, disable transparency if it is no longer needed. The example computes the opacity of two stages that become ready at different times.",
    problemsSolved: [
      "How to show the scene within a few seconds without waiting for every asset?",
      "How to make late elements enter without popping in?",
    ],
    whenToUse: [
      "Scenes with heavy assets that are not needed for the first impression.",
      "Slow connections or devices with slow decoding.",
    ],
    whenNotToUse: [
      "When the late element is essential to understanding or operating the scene.",
      "In deterministic captures that always require the same initial frame.",
    ],
    advantages: [
      "Reduces time to first useful image.",
      "Spreads uploads and compilations over time.",
    ],
    limitations: [
      "Intermediate states must look intentional.",
      "Fading through transparency brings sorting and overdraw costs.",
    ],
    applications: [
      "Crowd and banners entering after the structure in a stadium scene",
      "3D websites with a tight loading-time budget",
    ],
    aiBasicPrompt:
      "Use Progressive Loading to solve the problem: How to show the scene within a few seconds without waiting for every asset? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Progressive Loading in the context of 3D websites with a tight loading-time budget. Split assets into stages by visual priority, show the scene once the first completes, and make each subsequent stage enter with a time-based smoothstep fade, only after its shaders are compiled and textures uploaded to the GPU. Handle a stage's loading failure without blocking the others. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Starting the fade before compiling shaders and uploading textures turns the transition into a hitch.",
      "Base duration on elapsed time, not on frame count.",
    ],
  },
  leva: {
    summary:
      "React library that generates a control panel from a schema of values, for tuning scene parameters live.",
    technicalExplanation:
      "The useControls hook takes a schema object and returns the current values; each control type is inferred from the value (number, range with minimum and maximum, color, vector, boolean, select) and folders group parameters. Values live in a shared store, so different components contribute to the same panel. Every change re-renders the component using the hook, which suits tuning well but is costly when the value feeds a per-frame loop; for those cases, the control's onChange option delivers the value without re-rendering. lil-gui and Tweakpane fill the same role without depending on React, binding controls to properties of plain objects.",
    howItWorks:
      "Declare parameters with useControls inside the component that consumes them, group them into folders, and use the returned values as props or uniforms. For values read every frame, register onChange on the control. In production, hide the panel with the hidden prop of the Leva component. The snippet declares light controls with a collapsed folder; it depends on React and does not run in plain Node, but the default-value behavior was checked against leva 0.10.1.",
    problemsSolved: [
      "How to tune dozens of visual parameters without rebuilding on every attempt?",
      "How to give whoever handles art direction direct access to the scene's values?",
    ],
    whenToUse: [
      "React or React Three Fiber projects in the visual tuning phase.",
      "Procedural scenes with many interdependent parameters.",
    ],
    whenNotToUse: [
      "Applications without React; lil-gui or Tweakpane avoid the dependency.",
      "As the final interface for the product's end user.",
    ],
    advantages: [
      "Declarative schema with control-type inference.",
      "A single panel fed by several components.",
    ],
    limitations: [
      "Coupled to React.",
      "Panels with more than two hundred parameters require strict folder organization.",
    ],
    applications: [
      "Tuning lighting, camera, and post-processing",
      "Exploring procedural generation parameters",
    ],
    aiBasicPrompt:
      "Use Leva to solve the problem: How to tune dozens of visual parameters without rebuilding on every attempt? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Leva in the context of tuning lighting, camera, and post-processing. Declare controls with useControls grouped into folders, use onChange for values consumed every frame, and hide the panel outside debug mode. Explain when lil-gui or Tweakpane would be the better choice. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "useControls values trigger a re-render; in per-frame loops, prefer onChange or refs.",
      "Hide or remove the panel in the production build.",
    ],
  },
  "water-droplets-on-glass": {
    "summary": "A drop clings to the window, merges with a neighbor and begins to slide. Use a pinning threshold to model that transition and render each bead as a tiny lens.",
    "technicalExplanation": "Gravity pulls water down. Surface irregularities can pin the contact line between glass, water and air while the contact angles vary. This behavior is known as contact angle hysteresis. The lab approximates the onset of sliding with a critical radius in pixels. Glass texture changes the local threshold and a wet trail makes the next drop slide more easily. A moving drop slows gradually as it enters a region with stronger grip.",
    "howItWorks": "For similarly shaped caps, volume scales with r³. Two 8 px drops merge into a drop of radius ∛(8³ + 8³) ≈ 10.08 px. At a local threshold of 9 px, each stays pinned on its own but the pair slides together. The merged velocity is the volume-weighted average. A grid narrows neighbor searches at each step. A sliding drop sheds some of its volume as beads along its trail. In the shader a distance field joins the head and tail. Its gradient guides inverted background sampling, with mipmaps to filter fine details inside the lens.",
    "problemsSolved": [
      "How can raindrops stick to the screen and slide when they merge?",
      "How can I refract a scene through droplets on glass in Three.js?"
    ],
    "whenToUse": [
      "Droplets clinging to a virtual camera lens.",
      "Close views of rain on windows or windshields."
    ],
    "whenNotToUse": [
      "Measuring flow rates or contact angles in physical units.",
      "Airborne spray before it hits the pane."
    ],
    "advantages": [
      "The same state drives motion, lens size and tail length.",
      "The grid reduces pair tests when droplets are dispersed."
    ],
    "limitations": [
      "The critical radius depends on display scale. The model limits drop size and approximates evaporation.",
      "The lens only sees the background texture. Mirrored sampling near the edges can repeat objects."
    ],
    "applications": [
      "Front pane of an interactive aquarium",
      "Wet camera lenses in games",
      "Rain on windshields"
    ],
    "aiBasicPrompt": "Simulate droplets on vertical glass with positions and radii in pixels. Accept clicks and an adjustable critical radius. Show two pinned 8 px beads merging, exceeding a 9 px threshold and sliding. Disable evaporation for this test.",
    "aiAdvancedPrompt": "Build a front pane in TypeScript and Three.js that receives impacts (x, y, radius, speed). Use 1/120 s steps, a spatial grid and a wetness map. Conserve volume and momentum on contact and subtract the volume shed along trails. Render instanced SDF lenses with mipmapped background refraction. Test pause, touch, WebGL context loss and merging across cells. Compare volumes before and after merging with evaporation and size limits disabled.",
    "aiCaveats": [
      "Adding radii creates artificial volume.",
      "Keep pointer and simulation Y axes consistent. Flip Y for texture reads if needed.",
      "Keep the background texture separate from the draw target to avoid feedback."
    ]
  },
};
