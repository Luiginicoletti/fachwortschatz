import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART14: Record<string, ConceptTranslationEn> = {
  "hi-z-ssr": {
    "summary": "Screen space reflections where the ray walks a mip pyramid of depth and skips empty blocks instead of testing one pixel at a time.",
    "technicalExplanation": "Hi-Z is a pyramid built from the depth buffer: each texel holds the depth closest to the camera among the 2x2 texels one level below (min with standard depth, max with reverse-Z). A level L texel covers 2^L x 2^L pixels. If the ray stays in front of that value while crossing the cell, there is no surface there to hit, so the whole block can be skipped. Traversal runs in screen space, where depth after the perspective divide changes linearly along the ray. Through empty space, cost grows roughly with the logarithm of distance; close to surfaces the ray stays on fine levels and cost approaches linear marching. The method only sees the visible layer of the depth buffer: anything off screen or hidden is missing from the reflection.",
    "howItWorks": "1. Build the depth pyramid every frame, after the geometry pass. 2. Reflect the view vector about the normal and project the ray to (u, v, depth). 3. Start at level 0 and look at the current cell. 4. If the ray crosses the cell border before reaching the stored depth, move to the border and go up one level. 5. Otherwise, move to that depth and go down one level. 6. A hit occurs when this happens at the finest level. Then test thickness, sample the color and, on failure, use a fallback such as an environment map. 1D example with 64 pixels and a wall starting at pixel 40: the ray hits at x = 62.5 in 13 iterations, against 63 pixel-by-pixel samples.",
    "problemsSolved": [
      "How do I get long reflections in real time without testing hundreds of pixels per ray?",
      "Why does my screen space reflection skip thin objects when I increase the march step?"
    ],
    "whenToUse": [
      "Wet floors, polished metal and glass in scenes that already have a depth buffer and normals",
      "Long on-screen rays, where linear marching needs too many samples",
      "Pipelines with compute or fullscreen passes that can generate depth mips"
    ],
    "whenNotToUse": [
      "A flat mirror that must show what is off screen: prefer planar reflection",
      "Scenes made almost entirely of very rough surfaces, where a reflection probe is enough",
      "Hardware where building the pyramid costs more than it saves on short rays"
    ],
    "advantages": [
      "Skips empty regions without jumping over visible geometry",
      "Pixel-accurate hits, since it ends on the finest level",
      "The same pyramid can serve occlusion culling or ambient occlusion if the min/max rule matches"
    ],
    "limitations": [
      "Cannot reflect objects off screen, behind the camera or hidden by others",
      "The pyramid treats each surface as solid all the way back: without a thickness test, rays that should pass behind an object leave streaks",
      "Near surfaces and at grazing angles the ray burns many iterations and may hit the cap",
      "Averaging or bilinear filtering of depth creates depths that do not exist and breaks the skipping"
    ],
    "applications": [
      "Floors and puddles in games",
      "Water and glass surfaces",
      "Real-time interior and product visualization",
      "Screen space stage of hybrid ray traced reflections"
    ],
    "aiBasicPrompt": "Implement Hi-Z SSR: inputs are color, depth, normals and camera matrices. Build the min depth pyramid, walk the ray up and down levels and return color and confidence. Verify with a mirror floor and a cube resting on it.",
    "aiAdvancedPrompt": "Implement a Hi-Z SSR pass. Inputs: HDR color, depth, normals, roughness, projection and inverse matrices, environment map. Build R32F mips with min (max for reverse-Z), handling odd sizes without dropping texels. Trace in (u, v, depth) with unfiltered reads, start at level 0, use an epsilon when crossing cell borders, a configurable iteration cap and a view space thickness test. Output: reflected color and a confidence that fades at screen edges and on misses, blended with the environment map. Criteria: an iteration heatmap in debug mode, hits matching a 1-pixel march on a test scene and no streaks behind thin objects.",
    "aiCaveats": [
      "With reverse-Z the reduction becomes max and depth comparisons flip",
      "Reading mips with linear filtering blends depths; use integer or nearest reads",
      "Linearly interpolating view space depth on screen is wrong; use projected depth or 1/z",
      "At non power of two resolutions, a plain 2x2 reduction drops the last row or column"
    ]
  },
  "stochastic-ssr": {
    "summary": "An SSR variant that draws each ray direction from the material's specular lobe and filters the noise, giving blurry reflections on rough surfaces.",
    "technicalExplanation": "The reflection on a rough surface is an integral: light from many directions weighted by the BRDF. SSSR estimates it by Monte Carlo with very few rays. Each pixel draws a half vector H by GGX importance sampling, reflects the view direction about H and marches that ray through the depth buffer. With alpha = roughness² and uniform u, cos θ = sqrt((1 - u) / (1 + (alpha² - 1)u)). In Frostbite, neighboring pixels reuse each other's hits (ray reuse) with weight w = local BRDF / ray PDF, and the radiance is sum(color·w) / sum(w), then multiplied by the preintegrated BRDF. This normalization lowers variance at the cost of bias. A temporal filter accumulates frames. The method only sees what is on screen, so rays that leave it need a fallback.",
    "howItWorks": "1. Read depth, normal and roughness. Pixels above the roughness threshold use the environment map.\n2. Draw H with low-discrepancy or blue noise numbers and reflect the view direction.\n3. March the ray, usually over a depth pyramid (Hi-Z), and store the hit and the PDF.\n4. In the resolve pass, combine neighboring hits. Example: colors 10, 2 and 0 with weights 0.5, 2 and 1.5 give (5 + 4 + 0) / 4 = 2.25.\n5. Reproject the history, clamp its color to the current neighborhood and blend.",
    "problemsSolved": [
      "How can a wet floor or brushed metal reflect the scene with a blur that varies per pixel?",
      "How can a reflection stay sharp near the contact point and blur with distance?",
      "How can I get rough reflections without shooting hundreds of rays per pixel?"
    ],
    "whenToUse": [
      "Renderers with per-pixel depth, normal and roughness and a range of material roughness",
      "Curved or normal-mapped surfaces, where planar reflections do not fit",
      "Pipelines that already have motion vectors and temporal accumulation"
    ],
    "whenNotToUse": [
      "When the reflection must show off-screen or hidden objects",
      "For a single flat mirror, where planar reflections are exact",
      "On hardware with no headroom for tracing, resolve and denoising every frame"
    ],
    "advantages": [
      "Per-pixel roughness and normals, with contact hardening and specular elongation",
      "Reuses the G-buffer without drawing the scene again",
      "Allows tracing at half resolution and reconstructing at full resolution"
    ],
    "limitations": [
      "Anything off screen or behind objects is missing from the depth buffer, so the reflection fails there",
      "Few samples produce noise; small intense highlights keep flickering",
      "Temporal accumulation can leave trails when the camera, objects or lights change",
      "The depth buffer has no thickness, so a ray can accept or miss hits behind thin objects"
    ],
    "applications": [
      "Wet streets and puddles",
      "Polished interior floors",
      "Brushed metal and glossy plastic",
      "Vehicle paint"
    ],
    "aiBasicPrompt": "Implement SSSR. Inputs: color, depth, normal and roughness. Output: a reflection texture. Use GGX importance sampling, one ray per pixel and temporal accumulation. Acceptance: roughness 0 gives a sharp reflection and blur grows with roughness.",
    "aiAdvancedPrompt": "Implement SSSR as separate passes. Inputs: HDR color, depth, normal, roughness, motion vectors and environment map. Trace at half resolution with GGX importance sampling (alpha = roughness²) and per-frame blue noise, marching a depth pyramid. Store hit and PDF. In the resolve, reuse rays with normalized BRDF/PDF weights. Filter over time with reprojection and neighborhood clamping. Parameters: roughness threshold, thickness, max steps. Output: color and confidence; low confidence falls back to the environment map. Acceptance: a still camera converges without flicker.",
    "aiCaveats": [
      "Check the space of ray, normal and position (view or world) and the depth convention, standard or reversed-Z",
      "Do not mix up perceptual roughness with alpha = roughness²; the mistake changes the lobe width",
      "A PDF near zero creates huge weights and bright pixels; reject rays below the horizon and clamp weights",
      "Resize and reset the history buffers on window resize and camera cuts"
    ]
  },
  "hybrid-reflections": {
    "summary": "Reflections that try screen space tracing (SSR) first and cast a ray into the 3D scene only where the screen has no answer.",
    "technicalExplanation": "SSR marches the reflected ray against the depth buffer. It is cheap, but it only knows the nearest visible surface at each pixel. It fails when the ray leaves the screen, passes behind an object or would hit something the camera cannot see. The hybrid turns those failures into ray tracing requests against the scene BVH. Cost is roughly: reflective pixels × SSR cost + misses × (BVH traversal + hit shading). The savings depend on the fraction SSR resolves. The weak point is the seam: both sources must return radiance in the same units and with similar lighting. Above a roughness limit, many renderers skip the ray and use reflection probes or the environment map.",
    "howItWorks": "1) The G-buffer provides depth, normal and roughness. 2) Pixels that are too rough leave the list. 3) The reflected ray is built and marched through the depth buffer, often with Hi-Z. 4) A reliable hit reads the screen color. 5) Leaving the screen, occlusion or a doubtful hit puts the pixel on the ray tracing list. 6) The BVH hit is shaded, or the environment map answers if nothing is hit. 7) A denoiser filters the result. Example: 1920×1080 with 40% reflective pixels gives 829,440 rays; if SSR resolves 70%, 248,832 remain for the BVH.",
    "problemsSolved": [
      "Why does the reflection on the floor vanish when the object leaves the frame?",
      "How can I reflect off-screen objects without paying for a hardware ray on every pixel?"
    ],
    "whenToUse": [
      "The GPU supports ray tracing and the budget covers a fraction of the rays, not all of them",
      "Polished floors, glass and metal in scenes where the camera exposes SSR failures",
      "SSR already resolves many pixels but leaves visible holes"
    ],
    "whenNotToUse": [
      "The target hardware has no ray tracing and there is no software alternative",
      "The reflection comes from a single flat mirror, where planar reflections are enough",
      "Surfaces are rough and probes already give the expected result"
    ],
    "advantages": [
      "Reflects off-screen and hidden objects",
      "Spends BVH rays only where SSR fails",
      "On screen hits, shows the same geometry and lighting as the main image"
    ],
    "limitations": [
      "Color and detail change at the seam when the BVH hit uses simplified lighting or materials",
      "BVH geometry that differs from the rasterized one (LOD, animated meshes) causes self-intersection and offset reflections",
      "Cost varies with the camera angle: looking down or into a mirror changes the miss fraction",
      "Color read from the screen carries the specular seen by the camera, which is wrong for the ray direction"
    ],
    "applications": [
      "Reflections on floors and wet streets in games",
      "Real-time architectural visualization",
      "Cars and shop windows in configurators",
      "Cinematics in game engines"
    ],
    "aiBasicPrompt": "Implement hybrid reflections: trace in screen space first and, when the ray leaves the screen or is occluded, trace against the BVH. Inputs: depth, normal, roughness and HDR color. Output: a reflection texture. Include a debug mode that colors each pixel by the source used (SSR, RT, environment).",
    "aiAdvancedPrompt": "Implement a hybrid reflection pass in compute. Inputs: depth, normals, roughness, HDR color, camera matrices, BVH and environment map. Parameters: roughness cutoff, depth thickness and maximum step count. March SSR, classify each ray as hit, off-screen, behind a surface or not converged, and compact the failures into a buffer for indirect dispatch. Keep linear HDR radiance in both sources. Criteria: an object behind the camera shows up in the reflection; the debug mode reports the fraction per source; turning SSR off (all RT) gives a close image, with no visible step at the seam.",
    "aiCaveats": [
      "Comparing nonlinear depth with a thickness in meters produces false hits: linearize first",
      "Mixing view space and world space between SSR and the BVH shifts the reflection",
      "Without a ray origin offset, the surface reflects itself",
      "The ray counter and the indirect dispatch arguments must be reset every frame"
    ]
  },
  "reflection-probes": {
    "summary": "Cubemaps captured at points in a scene that give nearby objects local reflections. Unreal calls the same idea Reflection Captures.",
    "technicalExplanation": "A probe stores in a cubemap the radiance arriving at one point from every direction. During shading, the reflected direction R = D - 2(D·N)N looks up the cubemap, and roughness picks a prefiltered mip. The image is only correct at the capture point: away from it you get parallax error, reduced by projecting R onto a box or sphere. Baked probes cannot see moving objects; realtime probes pay up to six renders per update, one per face. Each 128x128 RGBA16F face takes 128 KiB, and a cubemap with mips is close to 1 MiB.",
    "howItWorks": "Place the probe and define its influence volume, a box or a sphere. Render the scene six times from the center with a 90 degree FOV, then prefilter the mips for several roughness levels. Per pixel, find the probes that cover it, compute each weight and blend. Example: a small sphere with radius 2 and fade 1 has weight (2 - 1.5) / 1 = 0.5 at a point 1.5 from its center. The large probe covering the room gets the remaining 0.5.",
    "problemsSolved": [
      "How do I make a polished floor reflect the room it is in, and not just the sky?",
      "How do I reflect things that are off screen without ray tracing?"
    ],
    "whenToUse": [
      "Interiors and areas whose local lighting differs from the sky",
      "Fallback for pixels where SSR or ray tracing find no answer",
      "Modest hardware with a mostly static environment"
    ],
    "whenNotToUse": [
      "A flat mirror that needs an exact image: use planar reflection",
      "Sharp reflections of objects moving close to the surface",
      "Scenes whose lighting changes constantly with no budget to recapture"
    ],
    "advantages": [
      "A baked probe costs only texture sampling and blending",
      "Reflects what is off screen and behind the camera",
      "Roughness comes from mip selection, with no extra rays"
    ],
    "limitations": [
      "Parallax: the reflection slides or fails to touch the object when the pixel is far from the capture center",
      "Light leaking: a probe whose volume crosses walls lights the neighboring room",
      "Memory grows linearly with probe count and with the square of face resolution",
      "A bake goes stale when geometry or lights change"
    ],
    "applications": [
      "Game interiors and architectural visualization",
      "Cars and metals in open world scenes",
      "Puddles and wet floors as an SSR fallback",
      "3D viewers on the web"
    ],
    "aiBasicPrompt": "Add a reflection probe to my scene. Inputs: position, influence volume in world units and face resolution. Output: a prefiltered cubemap applied to materials inside the volume. Verify that a smooth metal sphere at the center shows the surrounding objects in the correct direction.",
    "aiAdvancedPrompt": "Implement a reflection probe system. Inputs: a list of probes (center, world-space box, fade distance, priority), face resolution and baked or realtime mode. Capture six faces with 90 degree FOV and aspect 1, in linear HDR, without tone mapping. Generate roughness-prefiltered mips. In the shader, compute R in world space, apply box projection, blend probes by weight and give the remaining weight to the sky. In realtime mode, update one face per frame. Acceptance: no seam when crossing volumes, weights sum to 1 and texture memory is reported.",
    "aiCaveats": [
      "R must be in the same space as the cubemap; using view space makes the reflection rotate with the camera",
      "Tone mapping or sRGB applied during capture gets applied again in the final pass",
      "Capturing the reflective object itself can block the scene with its own faces, especially on double-sided meshes; hide it during capture",
      "Recreating render targets on every update leaks GPU memory; reuse them and call dispose"
    ]
  },
  "box-projected-cubemaps": {
    "summary": "Fixes parallax in a local cubemap: intersect the reflected ray with a box that approximates the room, then sample toward the hit point.",
    "technicalExplanation": "A cubemap stores the scene seen from one point C and is indexed by direction only. Sampling with the reflection vector R assumes the environment is infinitely far, so the reflection does not shift when the shaded point moves. The correction replaces that assumption with a proxy box. For a point P inside the box, each axis has one plane ahead: t = (plane - P) / R, taking max if R > 0 and min if R < 0. The exit is t = the smallest of the three, H = P + t*R, and the lookup direction is D = H - C. The cost is a few divisions, a min and a max per pixel per probe. The result is exact only where the real geometry matches the box.",
    "howItWorks": "1) Capture the cubemap at C and fit the box (boxMin, boxMax) to the room walls. 2) In the shader, compute R = reflect(-V, N) in world space. 3) On each axis, take the larger of (boxMin - P)/R and (boxMax - P)/R. 4) t is the smallest of the three. 5) Sample with P + t*R - C. Example: box from -5 to 5, C at the origin, P = (3, 0, 0), R = (0.6, 0, 0.8). On x, t = 2/0.6 ≈ 3.33. On z, t = 5/0.8 = 6.25. Use 3.33, so H = (5, 0, 2.67). Sample (5, 0, 2.67) instead of (0.6, 0, 0.8). For an oriented box, move P and R into box space first.",
    "problemsSolved": [
      "Why does the window reflected on my floor not line up with the window as the camera moves?",
      "How can indoor reflections stay attached to the walls without ray tracing?"
    ],
    "whenToUse": [
      "Rooms, corridors and other interiors shaped roughly like a box",
      "Floors and polished surfaces that need stable reflections, including off-screen objects",
      "As a local fallback when screen space reflections miss"
    ],
    "whenNotToUse": [
      "Open environments, sky and distant scenery, where the infinite cubemap is already the right approximation",
      "Concave or L-shaped rooms, or rooms full of furniture, which one box cannot represent",
      "Mirrors that must reflect moving objects accurately"
    ],
    "advantages": [
      "Lines up reflected walls, floor and ceiling with the room geometry",
      "Costs little shader arithmetic and no memory beyond the cubemap",
      "Covers directions that are not visible on screen"
    ],
    "limitations": [
      "Objects away from the box faces, such as furniture, get projected onto the walls and look flat or displaced",
      "The capture sees the scene from C only: surfaces hidden from there are missing from the cubemap",
      "With P outside the box, t can be negative or there is no hit, and the reflection rotates or stretches",
      "Roughness-prefiltered cubemaps were blurred as seen from C, so the blur after correction ignores the distance to the hit point"
    ],
    "applications": [
      "Waxed floor and glass reflections in indoor games",
      "Room reflection probes in engines such as Unity",
      "Real-time architectural visualization on the web",
      "Local image-based specular lighting"
    ],
    "aiBasicPrompt": "Add box projection to the cubemap reflection in my shader. Inputs: fragment position, reflection vector, boxMin, boxMax and capture position, all in world space. Output: corrected lookup direction. Check that P=(3,0,0), R=(0.6,0,0.8), a box from -5 to 5 and capture at the origin give (5,0,2.67).",
    "aiAdvancedPrompt": "Implement parallax-corrected cubemaps with an oriented box. Inputs: fragment position and normal, view direction, world-to-box matrix (local box from -1 to 1), world capture position and a prefiltered cubemap. Transform position and R to box space without renormalizing R afterwards, compute the exit t with the slab planes, rebuild H = P + t*R in world space and sample with H - C, picking the mip from roughness. Fade to the global probe for fragments outside the box. Acceptance: while the camera moves, reflected corners stay fixed under the real room corners, and a debug mode using uncorrected R shows the difference.",
    "aiCaveats": [
      "Position, R, box and capture point must share one space. Mixing view and world space makes the reflection follow the camera.",
      "The capture position C and the box center are different things. Subtract C, the point the cubemap was rendered from.",
      "Taking the smallest t across all six planes includes negative values. Take the larger one per axis first, then the smallest of the three.",
      "Cubemap axis conventions differ between APIs and engines. Check whether X must be flipped in your case."
    ]
  },
  "reflection-fallback-hierarchy": {
    "summary": "Ranks reflection sources by quality and fills, per pixel, what each one cannot resolve, using a confidence weight to blend SSR, probes and sky.",
    "technicalExplanation": "No single reflection source covers every case. SSR only sees what is on screen, probes are approximate captures and the sky ignores local geometry. Each layer returns a radiance and a confidence w from 0 to 1. Compositing runs from best to worst and spends a budget: contribution = (1 - a)·w·color, then a = a + (1 - a)·w, where a is the coverage resolved so far. The last layer uses w = 1, so the weights sum to 1, with no black holes and no energy counted twice. SSR confidence drops near the screen edge, without a valid hit or on rough surfaces. Once a reaches 1, later layers can be skipped. Order and sources depend on the engine: ray tracing, when present, takes over where the screen trace fails.",
    "howItWorks": "1. Trace SSR and compute its confidence from the hit, distance to the screen edge and roughness. 2. If coverage is still incomplete and the budget allows, trace a ray against the scene. 3. Otherwise sample the reflection probes that contain the point, weighted by distance to the influence volume boundary. 4. The sky takes whatever is left. Single channel example: SSR color 1.0 with w 0.6; probe color 0.4 with w 0.5; sky color 0.2 with w 1. Effective weights are 0.6, 0.2 and 0.2. The result is 0.6 + 0.08 + 0.04 = 0.72.",
    "problemsSolved": [
      "Why does a reflection vanish or turn black when the reflected object leaves the screen?",
      "How do I avoid a hard line between the sharp reflection and the cubemap?",
      "How can I spend ray tracing only on pixels the screen cannot resolve?"
    ],
    "whenToUse": [
      "Pipelines that use SSR and need a value for every reflective pixel",
      "Scenes mixing interiors and exteriors, where local probes and sky take turns",
      "Games with quality levels that toggle layers by hardware"
    ],
    "whenNotToUse": [
      "A simple scene where one environment map is enough",
      "A single dominant flat mirror, better served by a planar reflection",
      "Offline path tracing, which already traces the full path"
    ],
    "advantages": [
      "Every pixel gets a defined value",
      "Smooth transitions when confidence varies continuously",
      "Expensive layers can run only where coverage is incomplete"
    ],
    "limitations": [
      "Sources with different exposure, units or roughness prefiltering leave a visible seam",
      "A probe without parallax correction shifts the reflection where SSR hands over to the cubemap",
      "Sky as last resort leaks light into interiors lacking probes or occlusion",
      "SSR confidence changes with the camera, so reflections can flicker without temporal filtering"
    ],
    "applications": [
      "Wet floors and puddles in games",
      "Metal and glass in interiors",
      "Real-time architectural visualization",
      "Cars in outdoor scenes"
    ],
    "aiBasicPrompt": "Composite the final reflection from SSR, a reflection probe and the sky. Each layer provides a color and a confidence from 0 to 1. Accumulate from best to worst using the remaining weight. The sky closes with confidence 1. Check that the weights sum to 1.",
    "aiAdvancedPrompt": "Implement a reflection resolve pass. Inputs: SSR color and confidence, probes with influence volumes and box correction, sky cubemap, roughness, normal. Output: linear HDR radiance and the coverage of each layer. Lower SSR confidence near the screen edge and above a configurable roughness limit. Accumulate with share = (1 - a)·w. Use the same roughness prefiltering and exposure for every source. Criteria: weights sum to 1 on every pixel, and a debug view coloring the dominant layer shows no hard steps as the camera moves.",
    "aiCaveats": [
      "Blending in sRGB instead of linear HDR changes brightness across the transition",
      "Adding layers without subtracting coverage double counts reflected energy",
      "Filtering SSR with black color and zero alpha without premultiplying darkens the edges",
      "A view-space probe direction with a cubemap captured in world space makes the reflection rotate with the camera"
    ]
  },
  "planar-reflections": {
    "summary": "Renders the scene again from a camera mirrored across the plane and applies the image to flat water, mirrors or polished floors.",
    "technicalExplanation": "On a flat surface, a reflection is the same as viewing the scene from a mirrored camera. With the plane n·p + d = 0 and unit n, each point maps to p' = p - 2(n·p + d)n. The reflection matrix has determinant -1, which flips triangle winding and requires swapping the cull face. Geometry behind the mirror must be clipped or it shows up in the reflection. Oblique clipping does this by replacing the projection near plane with the mirror plane, with no extra clip plane, but it distorts the far plane and affects depth precision. The cost is one more scene render per plane.",
    "howItWorks": "1. Define the mirror plane in world space. 2. Mirror the camera: with water at y = 1 (n = (0,1,0), d = -1), a camera at (0,4,8) moves to (0,-2,8). In practice, use view' = view · R, where R is the reflection matrix of the plane. 3. Bring the plane into the mirrored camera space and adjust the projection so it becomes the near plane. 4. Flip culling and render the scene into a texture, leaving out the mirror itself. 5. In the surface shader, sample the texture with projective coordinates and blend it with the material color using Fresnel. Ripples are a small offset of those coordinates.",
    "problemsSolved": [
      "How do I make a mirror that shows objects outside the screen?",
      "How do I reflect the whole scene in a lake or polished floor without the holes of screen space reflections?"
    ],
    "whenToUse": [
      "One or a few large flat surfaces, such as a lake, a mirror or a lobby floor",
      "When the reflection must show what is off screen or facing away from the camera",
      "When the budget allows drawing the scene again"
    ],
    "whenNotToUse": [
      "Curved surfaces, or many surfaces on different planes",
      "Very rough materials, where a prefiltered probe does the job for less",
      "Scenes already bound by draw calls or shading cost"
    ],
    "advantages": [
      "Geometrically correct reflection on the plane, with parallax",
      "Does not depend on what the main camera sees",
      "Works with plain rasterization, no ray tracing"
    ],
    "limitations": [
      "Each plane needs one more scene pass, with its draw calls and shading",
      "Valid for a single plane: relief and large waves reveal that the reflection is a distorted image",
      "The oblique near plane destroys the original far plane and can reduce depth buffer precision",
      "A low resolution texture aliases and shimmers at grazing angles"
    ],
    "applications": [
      "Calm water in games and visualizations",
      "Mirrors in interiors",
      "Polished floors in architectural visualization",
      "Product displays with a reflective base"
    ],
    "aiBasicPrompt": "Implement a planar reflection for a mirror. Inputs: plane (unit normal and d), main camera and scene. Output: reflection texture applied to the surface. Check: a cube 1 unit in front of the mirror appears reflected 1 unit behind it.",
    "aiAdvancedPrompt": "Implement Planar Reflections for water on the plane y = h. Inputs: h, view and projection matrices, resolution scale (default 0.5) and normal map distortion strength. Outputs: a reflection render target and a shader that samples it with projective coordinates and blends by Fresnel. Mirror the camera with view · R (R = reflection matrix), apply an oblique near plane (Lengyel's method) in camera space, flip culling and exclude the water itself from the pass. Checks: submerged objects do not appear in the reflection; the waterline of a pole crossing the surface meets its reflection; resizing does not leak render targets.",
    "aiCaveats": [
      "Lengyel's method needs the clip plane in camera space; passing the world plane clips the wrong geometry",
      "With view' = view · R the winding flips and the cull face must be swapped; if the mirrored camera is built with lookAt, as in the three.js Reflector, winding is unchanged and the image comes out flipped horizontally",
      "The oblique near plane formula depends on the depth convention: OpenGL code (z from -1 to 1) must change for WebGPU (0 to 1) or reversed-Z",
      "Dispose of the render target and recreate it when the screen is resized"
    ]
  },
  "glossy-reflections": {
    "summary": "Blurred reflections on micro-rough surfaces: reflected rays spread into a lobe around the mirror direction, and the lobe widens as roughness increases.",
    "technicalExplanation": "The surface is modeled as microfacets, each a perfect mirror. Reflected radiance integrates incoming light weighted by the specular BRDF and n·l around the mirror direction. This is specular reflection, not diffuse. The normal distribution, usually GGX with alpha = roughness², sets the lobe width. Half of the samples drawn from D(h)·cos(θh) lie within atan(alpha) of the normal, and at normal incidence the reflected ray deviates about twice as much. Blur grows with the distance between the surface and the reflected object, so reflections are sharp at contact points and soft far from them. In real time, the integral is either estimated with rays plus denoising, or read from a prefiltered cubemap combined with a BRDF lookup table (split sum).",
    "howItWorks": "With rays: draw a half vector h from GGX, mirror the view direction about h, trace the ray, weight by BRDF·(n·l) over the pdf of the reflected direction and accumulate samples across space and time. With a prefiltered environment: each cubemap mip stores the environment convolved for one roughness; in the shader, look up along the reflected direction, pick the mip from roughness and multiply by the LUT term indexed by roughness and n·v. Example: roughness 0.5 gives alpha 0.25, a median half vector of 14° and a ray deflected by 28°. An object 2 m away blurs over a radius of about 1.07 m; at 10 cm, about 5 cm.",
    "problemsSolved": [
      "How do I make a waxed floor or brushed metal reflect softly instead of like a mirror?",
      "How can one environment serve materials of different roughness without tracing hundreds of rays per pixel?"
    ],
    "whenToUse": [
      "PBR materials with varying roughness: metal, plastic, polished floors, wet asphalt",
      "Scenes where viewers read the material from how sharp its reflection is",
      "Real-time specular image-based lighting (IBL)"
    ],
    "whenNotToUse": [
      "Mirrors and calm water, where a sharp reflection is enough",
      "Very rough surfaces, where diffuse irradiance or a low-resolution probe already does the job"
    ],
    "advantages": [
      "Ties the look of the reflection to one physical parameter, roughness",
      "A prefiltered cubemap costs only a few texture reads per pixel",
      "Ray-based versions capture stretching and contact hardening"
    ],
    "limitations": [
      "Prefiltering assumes n = v = r and loses stretched reflections at grazing angles",
      "A cubemap has no position: without parallax correction the reflection slides and blur ignores the true distance to the object",
      "Few rays per pixel produce noise, and temporal filtering ghosts when the camera or objects move",
      "Blurring a sharp screen-space reflection bleeds color across different depths"
    ],
    "applications": [
      "Floors and countertops in architectural visualization",
      "Paint and metals in product configurators",
      "Wet streets in games",
      "Metallic materials in web 3D viewers"
    ],
    "aiBasicPrompt": "Implement glossy reflections in a PBR material using a prefiltered cubemap. Inputs: normal, view direction, roughness from 0 to 1 and F0. Output: linear specular color. Verify with a row of spheres from roughness 0 to 1: blur must grow with no jumps between mips.",
    "aiAdvancedPrompt": "Implement specular IBL with split sum and GGX (alpha = roughness²). Build the prefiltered cubemap with importance sampling, one mip per roughness step, in a linear HDR texture, plus a 2D LUT indexed by n·v and roughness that returns a scale and bias for F0. In the shader, combine prefiltered(r, mip) * (F0 * scale + bias). Parameters: resolution, mip count, samples per texel. Criteria: in a white environment the output equals the LUT term; roughness 0 reproduces the environment; no seams between faces and no isolated bright dots in the high mips.",
    "aiCaveats": [
      "Check whether the code feeds roughness or alpha = roughness² into GGX; mixing them changes the blur width",
      "Prefilter and sample in linear HDR, with r in world space, the same space as the cubemap",
      "When generating mips at runtime, release intermediate render targets and textures"
    ]
  },
  "specular-highlights": {
    "summary": "Bright spots that are direct reflections of light sources on a surface. Material roughness decides whether they come out small and intense or wide and faint.",
    "technicalExplanation": "The highlight depends on the half vector H = normalize(L + V), where L points to the light and V to the camera. The surface is modeled as microfacets, and only those aligned with H reflect L toward V. The distribution D(n·h) describes the specular lobe. In GGX, D = α² / (π((n·h)²(α² − 1) + 1)²), with α = roughness². The peak is 1/(πα²), so lower roughness packs the energy into a tall, narrow lobe. Blinn-Phong uses (n·h)^n, which is simpler and has a shorter tail than GGX. In a Cook-Torrance BRDF, D is multiplied by visibility and Fresnel, and the result is then multiplied by light radiance and n·l.",
    "howItWorks": "1. Add L and V and normalize to get H. 2. Compute n·h, n·l and n·v. 3. Evaluate D for the roughness. 4. Multiply by visibility, Fresnel, light and n·l. Example using D alone in GGX: at roughness 0.2, α = 0.04, the peak is about 199 and drops to half when H is 1.5° away from the normal. At roughness 0.5, α = 0.25, the peak is about 5.1 and the half point sits at 9.6°. The highlight gets far wider and almost 40 times weaker at its center.",
    "problemsSolved": [
      "How do I make a surface look polished, wet or metallic under a lamp?",
      "How do I control the size of the shine that shows up on an object?",
      "How do I show the relief and curvature of a part when diffuse light is weak?"
    ],
    "whenToUse": [
      "Sun, point lights and spotlights on materials in real time",
      "PBR materials whose roughness varies through a texture",
      "Stylized looks or modest hardware, where Blinn-Phong is enough"
    ],
    "whenNotToUse": [
      "Matte surfaces where the lobe is so wide and faint that nobody notices it",
      "Reflecting the surrounding scene, which calls for environment maps, probes or SSR",
      "Unlit styles or lighting already painted into the texture"
    ],
    "advantages": [
      "Costs only a few operations per pixel per light",
      "Conveys material and shape with a single roughness parameter",
      "Follows camera and light with no precomputation"
    ],
    "limitations": [
      "A point light on a nearly smooth material produces a highlight smaller than a pixel, which flickers or vanishes",
      "The plain formula has no shadowing, so specular light leaks without a shadow map",
      "Area lights need their own approximations, such as LTC or a representative point adjustment",
      "In HDR the peak goes into the hundreds and clips without tone mapping"
    ],
    "applications": [
      "Car paint and metal parts in product configurators",
      "Water, wet floors and ice in games",
      "Character eyes and skin",
      "CAD viewing to reveal curvature"
    ],
    "aiBasicPrompt": "Add a Blinn-Phong specular highlight to this fragment shader. Inputs: normal, light direction, view direction, light color and a shininess exponent. The shine must disappear when n·l <= 0 and get smaller as the exponent goes up.",
    "aiAdvancedPrompt": "Implement the Cook-Torrance specular term in GLSL: GGX D, height-correlated Smith-GGX visibility and Schlick Fresnel. Inputs: N, L, V in the same space, perceptual roughness in [0,1], f0 in linear RGB and light radiance. Use α = roughness² and clamp roughness to a minimum that avoids division by zero. Output linear HDR, with no tone mapping. Check that D equals 1/(πα²) when N = H, that n·l <= 0 returns zero and that raising roughness lowers the peak.",
    "aiCaveats": [
      "L and V must point away from the surface and be in the same space as N",
      "Passing roughness straight in as GGX α changes the highlight width; the usual PBR mapping is α = roughness²",
      "The Blinn-Phong exponent is not interchangeable with the reflection-vector Phong exponent: the lobe width differs",
      "Shading in sRGB instead of linear color distorts the intensity and falloff of the shine"
    ]
  },
  "specular-anti-aliasing": {
    "summary": "Turns normal variation inside a pixel into extra roughness, so narrow highlights stop flickering when the camera or the object moves.",
    "technicalExplanation": "A pixel covers a patch of surface with many normals. At low roughness the specular lobe is narrower than that spread, so a single sample at the center hits or misses the highlight from frame to frame. The fix is to integrate the normal distribution over the pixel, approximated by a wider lobe: variances add. For GGX, α'² = α² + min(2σ²(|∂n/∂x|² + |∂n/∂y|²), κ), with σ² = 1/(2π), κ = 0.18 and α = roughness². For normal maps, the variation lost in the mipmaps has to come from the texture: Toksvig estimates it from the shortening of the averaged normal, and LEAN mapping stores slope moments that can be filtered linearly.",
    "howItWorks": "1) In the fragment shader, take the screen-space derivatives of the normal (dFdx and dFdy). 2) Sum their squares and multiply by 2σ² ≈ 0.318. 3) Clamp the result to 0.18. 4) Add it to α² and use the new value in the BRDF. Example: roughness 0.2 gives α² = 0.0016. With |∂n/∂x| = |∂n/∂y| = 0.2 the term is 0.318 × 0.08 ≈ 0.0255, and effective roughness rises to 0.41. With a normal map, Toksvig's formula is ft = |Na| / (|Na| + s(1 − |Na|)): an averaged normal of length 0.99 lowers a Blinn-Phong exponent s = 100 to about 50.",
    "problemsSolved": [
      "Why do the highlights on my metal model flicker when the camera moves?",
      "Why does an object get shinier and grainier when it is far away?",
      "How do I stop sparkles on edges and screws without making the whole material rougher?"
    ],
    "whenToUse": [
      "Smooth or metallic materials on meshes with high curvature, thin bevels or subpixel detail.",
      "Normal maps with high-frequency bumps seen from a distance or at grazing angles.",
      "HDR scenes with bloom, where a single very bright pixel turns into a blinking halo."
    ],
    "whenNotToUse": [
      "Surfaces that are already rough, where the lobe is wider than the normal variation.",
      "Flat mirrors without a normal map, where nothing varies inside the pixel."
    ],
    "advantages": [
      "The geometric version costs a few operations per pixel, with no extra texture or history.",
      "Works within a single frame, without the ghosting of temporal methods.",
      "Keeps the authored roughness wherever the normal does not vary."
    ],
    "limitations": [
      "Screen-space derivatives are computed on 2×2 pixel blocks, so the estimate looks blocky and breaks at triangle edges.",
      "The geometric version cannot recover variation already removed by normal map mipmaps.",
      "A widened isotropic lobe blurs anisotropic highlights and can flatten the material.",
      "Toksvig relies on the length of the averaged normal: renormalized normals or two-channel compression lose that information."
    ],
    "applications": [
      "Car paint and polished metal in product configurators.",
      "Weapons, armor and mechanical parts with bevels in games.",
      "Wet floors and asphalt seen at grazing angles.",
      "CAD visualization with dense tessellation."
    ],
    "aiBasicPrompt": "Add geometric specular anti-aliasing to my GGX shader. Inputs: interpolated normal and roughness. Output: filtered roughness, using screen-space derivatives of the normal and a 0.18 cap on the added term. Check: on a flat surface the value does not change.",
    "aiAdvancedPrompt": "Implement specular anti-aliasing in my PBR material. Inputs: geometric normal, normal map, perceptual roughness. Compute α = roughness², add to α² the term min(2σ²(|dFdx(n)|² + |dFdy(n)|²), κ) with σ² = 1/(2π) and κ = 0.18, then convert back. For the normal map, precompute normal variance v = (1 − |Na|)/|Na| per mip level (Toksvig) before renormalizing and add 2v to α². Expose a toggle. Check: with a slowly moving camera, frame-to-frame luminance change in the highlights drops, and a plane without a normal map looks identical.",
    "aiCaveats": [
      "α in the formula is perceptual roughness squared; adding variance straight to perceptual roughness gives the wrong result.",
      "Normal derivatives must be taken in the same space for every pixel; tangent space changes across mirrored UVs and seams.",
      "MSAA shades once per pixel per triangle and does not remove flicker that starts inside the surface."
    ]
  }
};
