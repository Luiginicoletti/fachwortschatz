import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART19: Record<string, ConceptTranslationEn> = {
  "global-illumination": {
    "summary": "Computes light arriving straight from sources and light bouncing between surfaces. Its theoretical basis is Kajiya's rendering equation.",
    "technicalExplanation": "The rendering equation gives the radiance leaving a point x toward wo: Lo = Le + ∫ fr · Li · cos θ dwi, integrated over the hemisphere. Le is emission, fr is the BRDF and Li is incoming radiance. In a vacuum, Li comes from the Lo of the first point visible along wi, so the equation is recursive. The series starts with emission, the second term is direct light and each further bounce adds another. With albedo below 1 the series converges. There is usually no closed-form solution: path tracing estimates the integral with Monte Carlo, and its error falls as 1/√N samples. Real-time techniques approximate the result with caches, probes or precomputed data.",
    "howItWorks": "1. Find the point seen through the pixel. 2. Add its emission. 3. Sample the light sources and test visibility to get direct light. 4. Pick a direction from the BRDF, trace a ray and repeat steps 3 and 4 at the new point, multiplying the path weight; do not add again the emission already sampled in step 3. 5. Terminate with Russian roulette and average many paths. In a closed room where every surface emits 1 and has albedo 0.5, the total is 1, 1.5, 1.75, 1.875 after 0 to 3 bounces and tends to 1/(1 - 0.5) = 2.",
    "problemsSolved": [
      "Why is the part of the room without direct light pitch black in my render?",
      "How do I make a red wall tint the white floor next to it?",
      "How can a room be lit only by the light coming through a window?"
    ],
    "whenToUse": [
      "Interiors where much of the visible light is indirect",
      "Architecture, product and film renders that must match photography",
      "Lighting prediction where physical values matter"
    ],
    "whenNotToUse": [
      "Stylized looks without bounced light, such as unlit or flat toon",
      "A tight frame budget where a constant ambient term or IBL is enough",
      "An isolated object under open sky, with no nearby surfaces to bounce light"
    ],
    "advantages": [
      "Soft shadows, color bleeding and interreflections come from one model",
      "Fewer fill lights placed by hand",
      "The result responds consistently when materials and lights change"
    ],
    "limitations": [
      "Path tracing is noisy; halving the error takes 4 times more samples",
      "Low-resolution probes and lightmaps leak light through thin walls",
      "Precomputed solutions become wrong when geometry or lights change",
      "Screen-space methods miss light from surfaces outside the screen"
    ],
    "applications": [
      "Architectural visualization",
      "Animated films and visual effects",
      "Games with lightmaps or real-time GI",
      "Product rendering",
      "Daylight analysis in building design"
    ],
    "aiBasicPrompt": "Add global illumination to my scene. Input: geometry, materials and lights. Output: an image with direct and indirect light. Expose the number of indirect bounces and confirm that an area without direct light stops being black once it goes above 0.",
    "aiAdvancedPrompt": "Implement a reference path tracer for my scene. Inputs: meshes, Lambertian BRDF, area lights, camera. Output: linear HDR radiance, tone mapped only for display. Use direct light sampling, cosine-weighted BRDF sampling, Russian roulette and progressive accumulation. Parameters: samples per pixel and maximum bounces. Criteria: in a furnace test with emission 1 and albedo 0.5 radiance converges to 2; quadrupling the samples cuts RMS error roughly in half.",
    "aiCaveats": [
      "Doing the math in sRGB instead of linear space distorts bounced light",
      "Adding constant ambient to GI counts the same light twice; multiplying by AO counts the same occlusion twice",
      "Forgetting to divide by the pdf or the Russian roulette probability biases brightness",
      "A secondary ray without an origin offset hits its own surface and causes acne"
    ]
  },
  "real-time-gi": {
    "summary": "Computes indirect light at runtime, so moving lights, objects and doors change the bounce. It fits in the frame by reusing data across space and time.",
    "technicalExplanation": "Indirect light at a point is the hemisphere integral of radiance from other surfaces times the BRDF and cos θ. Solving it per pixel every frame is expensive, so each family makes an approximation. SSGI traces on screen and misses what is outside it. Voxel GI traces cones through a voxelized scene and can leak light. Probes (DDGI) store irradiance in a grid, with cost tied to probes × rays. Surface caches (Lumen, surfels) store light on the geometry. ReSTIR GI reuses samples across pixels and frames. The budget is the limit: Lumen targets 4 ms at 60 fps and 8 ms at 30 fps on consoles, at 1080p internal resolution, for GI and reflections.",
    "howItWorks": "1. Set the budget: at 60 fps a frame has 16.7 ms, and 4 ms for GI is 24%. 2. Pick a scene representation: screen buffers, voxels, distance fields or a BVH. 3. Cast a few rays or cones and store the result in probes, a cache or reservoirs. 4. Accumulate over time: new = h·old + (1-h)·sample. With h = 0.97 it takes 76 frames to reach 90% of a change, about 1.3 s at 60 fps. 5. Filter and add to direct light. Example: 32×8×32 probes with 128 rays give 1,048,576 rays per frame, about half of 1 ray per pixel at 1080p.",
    "problemsSolved": [
      "How do I make light bounce when the sun moves or a door opens?",
      "How do I light a world that is generated or destroyed at runtime, without baking lightmaps?"
    ],
    "whenToUse": [
      "There is a day and night cycle, moving lights or changing geometry",
      "Content is procedural or editable by the player",
      "Bake times slow down lighting iteration"
    ],
    "whenNotToUse": [
      "The scene and lights are static and lightmaps do the job for less",
      "The target is mobile or WebGL with few spare milliseconds",
      "The image is offline and can afford full path tracing"
    ],
    "advantages": [
      "Indirect light responds to scene changes",
      "No bake step or lightmap UVs",
      "Static and dynamic objects can receive the same bounce"
    ],
    "limitations": [
      "Temporal accumulation delays the response and leaves trails when light changes suddenly",
      "Screen-space methods lose light from off-camera or hidden objects",
      "Coarse probes and voxels leak light through thin walls",
      "Caches, probes and the BVH cost GPU memory and update time"
    ],
    "applications": [
      "Games with a day and night cycle",
      "Destructible or player-built environments",
      "Interactive architectural visualization",
      "Previs in virtual production"
    ],
    "aiBasicPrompt": "Compare SSGI, voxel GI, DDGI probes, surface caching and ReSTIR GI for my scene. Inputs: target GPU, resolution, fps, world size and what moves. Output: one recommendation with a budget in ms and a test that confirms it.",
    "aiAdvancedPrompt": "Implement dynamic diffuse GI with a cached probe grid. Inputs: probe positions, rays per probe, hysteresis h, budget in ms and a trace function. Outputs: irradiance per probe and sampling with trilinear, normal and visibility weights. Update only the fraction of probes that fits the budget. Verify: a thin wall does not leak light; after the light is turned off, indirect light drops below 10% within N frames derived from h and the fraction of probes updated per frame; measured GPU time stays within budget.",
    "aiCaveats": [
      "Measure GPU time per pass; rays per frame do not predict milliseconds",
      "Multiply irradiance by albedo/π in linear space and do not count direct light twice",
      "Per-frame hysteresis changes the lag with frame rate; adjust h by delta time",
      "Release render targets and buffers on resize or scene change"
    ]
  },
  "baked-gi": {
    "summary": "Computes indirect light before runtime, in an offline bake, and stores the result in lightmaps that the shader only has to sample.",
    "technicalExplanation": "For each lightmap texel, the baker estimates the irradiance E arriving at that surface point by integrating hemisphere radiance weighted by the cosine. With N rays drawn in proportion to the cosine, E ≈ π × mean radiance. On a diffuse surface, outgoing light is albedo × E / π. The result does not depend on the camera, so every frame can reuse it. The invariant is a static scene: if geometry, materials or lights change, the data is wrong. Bake cost grows with texels × samples × bounces, and noise falls as 1/√N: four times the samples halves the noise. At runtime the cost is one texture read, while memory grows with covered area and texel density.",
    "howItWorks": "1) Build a second UV set with no overlaps and padding between charts. 2) For each texel, find the surface position and normal. 3) Cast rays over the hemisphere and follow the bounces, adding up incoming light. Example: out of 64 rays, 16 hit a wall of radiance 2 and the rest receive no light. The mean is 0.5, E = π × 0.5 ≈ 1.57, and a floor with albedo 0.8 returns 0.8 × 0.5 = 0.4. 4) Denoise and dilate the chart borders. 5) Save as HDR. 6) In the shader, sample the lightmap with the second UV set and combine it with albedo.",
    "problemsSolved": [
      "How do I get soft bounced light in a scene without paying for it every frame?",
      "How can an interior look convincingly lit on a phone or in the browser?"
    ],
    "whenToUse": [
      "Scenes with fixed geometry and lighting, such as architecture and game levels.",
      "Platforms with a small GPU budget, such as mobile, WebGL and VR.",
      "When multi-bounce quality matters more than changing light."
    ],
    "whenNotToUse": [
      "A continuous day and night cycle or lights the player moves.",
      "Worlds generated or destroyed at runtime.",
      "Projects where waiting for a new bake after each tweak blocks iteration."
    ],
    "advantages": [
      "Low and predictable runtime cost.",
      "Affords many rays and bounces because the work is offline.",
      "No noise or temporal lag between frames."
    ],
    "limitations": [
      "Moving objects do not use the lightmap and need light probes or volumes.",
      "Large texels or thin padding cause light leaks, seams and blotches.",
      "Lightmaps take memory: 1024 × 1024 in RGB half float is 6 MiB without compression or mips.",
      "An irradiance lightmap stores only the diffuse part and, without directional data, ignores the normal map."
    ],
    "applications": [
      "Interiors in architectural visualization.",
      "Static levels in mobile and VR games.",
      "Virtual tours and product configurators on the web."
    ],
    "aiBasicPrompt": "Prepare a global illumination bake for this static scene: separate what moves, generate non-overlapping lightmap UVs and deliver the shader that samples the lightmap. Check that no UV charts overlap.",
    "aiAdvancedPrompt": "Implement a diffuse lightmap baker. Inputs: static meshes with non-overlapping UV2, lights, albedos, resolution, samples per texel and bounce count. Output: a linear HDR irradiance texture and the shader that applies it as albedo × E / π. Use cosine hemisphere sampling, offset ray origins along the normal to avoid self-intersection, dilate chart borders and discard texels inside geometry. Acceptance: in a test scene with an analytic solution, error below 2%, and baking with 4 times the samples should cut noise roughly in half.",
    "aiCaveats": [
      "Check the unit convention: the lightmap may store E or E / π, and dividing by π twice darkens the scene.",
      "Store and filter in linear space; saving to 8-bit sRGB causes banding and clips values above 1.",
      "Do not add at runtime the direct light already in the bake, or it counts twice.",
      "Verify the lightmap UV attribute index in your engine; it differs across versions and tools."
    ]
  },
  "lightmaps": {
    "summary": "Textures that store precomputed lighting for a static scene. At runtime the shader just reads a texel and combines it with the material color.",
    "technicalExplanation": "A lightmap is a function over the surface: each texel stores the diffuse light arriving (irradiance) at one point of the geometry. A dedicated, non-overlapping UV set maps each point to a texel. At runtime, for a Lambertian surface, radiance = albedo / π × E. The cost of computing E, with shadows and bounces, moves to the bake. What you pay instead is memory: texels = area × density². A 4 m × 3 m wall at 16 texels/m takes 64 × 48 = 3072 texels, and doubling density multiplies that by 4. The result only holds for the geometry and lights present during the bake. The stored value does not depend on view direction, so specular reflections need another source, such as reflection probes. Directional mode writes a second texture with the dominant light direction so normal maps can react to the baked light.",
    "howItWorks": "1. Build lightmap UVs (often in the UV2 channel): cut the mesh into charts with no overlap and a margin between them. 2. Pack charts from many objects into atlases. 3. For each texel, find the world position and normal. 4. Add direct light, with a shadow test, and indirect light, usually by path tracing. Example: a 100 cd point light 2 m above the floor, unshadowed, gives E = 100 / 2² = 25 lux on the texel right below it. 5. Denoise and dilate chart borders to avoid seams. 6. In the shader, sample the lightmap with bilinear filtering and multiply by albedo / π. With albedo 0.5, radiance is 0.5 / π × 25 ≈ 3.98 cd/m².",
    "problemsSolved": [
      "How can I get bounced light and soft shadows on a phone or headset without computing them every frame?",
      "How can a fixed environment look offline-rendered while running in real time?"
    ],
    "whenToUse": [
      "Scenes with fixed geometry and lights, such as architecture and game levels",
      "Hardware with a tight per-frame GPU budget",
      "When bounce quality matters more than changing lights at runtime"
    ],
    "whenNotToUse": [
      "Continuous day and night cycles or moving lights",
      "Destructible or runtime-generated geometry",
      "Dynamic objects, which need light probes or another solution"
    ],
    "advantages": [
      "Low runtime cost, almost independent of how many lights were baked",
      "Allows expensive global illumination methods in the offline step",
      "Stable soft shadows and color bleeding with no temporal noise"
    ],
    "limitations": [
      "Moving a wall or light leaves old shadows behind until you rebake",
      "Charts with margins smaller than the filter and mip footprint bleed into each other",
      "Low texel density blurs or aliases contact shadows",
      "Large scenes use a lot of texture memory and bake time"
    ],
    "applications": [
      "Static levels in mobile and VR games",
      "Architectural visualization on the web",
      "Interiors lit mostly by indirect light",
      "Virtual tours and 3D museums"
    ],
    "aiBasicPrompt": "Add lightmaps to my static scene. Input: meshes with UV0 and an already baked lightmap texture. Generate or check a second non-overlapping UV set, apply the lightmap to the diffuse term only, and add a debug view that shows just the lightmap. Acceptance: no visible seams at chart borders.",
    "aiAdvancedPrompt": "Implement a lightmap baker. Inputs: static meshes, lights, albedo, density in texels per meter, samples per texel and bounce count. Outputs: linear HDR atlases and non-overlapping lightmap UVs (UV2). Rasterize position and normal per texel, add direct light with shadow rays and indirect light by path tracing, then denoise and dilate borders. Offer a directional lightmap mode storing the dominant direction. Acceptance: a texel under a point light with no bounces must match I × cos θ / d² within 1%, and the runtime must not add direct light from baked lights again.",
    "aiCaveats": [
      "Lightmaps hold linear and often HDR values: reading them as sRGB or clamping at 1.0 changes brightness",
      "Reusing a UV0 with overlapping or tiled charts makes different points share the same light",
      "Adding a baked light again at runtime counts it twice",
      "The π factor differs between engines: check whether a texel stores irradiance or irradiance / π"
    ]
  },
  "lumen-hybrid-gi": {
    "summary": "Unreal Engine 5's dynamic global illumination and reflections system, combining screen traces, distance fields or hardware ray tracing, and a surface cache.",
    "technicalExplanation": "Lumen splits the problem into two questions: where a ray hits and what light leaves that point. For the first, it tries the screen (screen traces) and, on failure, continues in the scene: software ray tracing against distance fields or hardware ray tracing against triangles. For the second, it reads the surface cache, an atlas of material and lighting for nearby surfaces, captured through cards (axis-aligned projections of each mesh). The cache updates gradually over several frames and reads from itself, so each update propagates one more diffuse bounce. In a closed, uniform environment with emitted light E and albedo a, the value tends to E / (1 - a). The final gather solves the first bounce with few rays, using probes placed on screen pixels, then filters the result.",
    "howItWorks": "1) At import, each mesh gets a distance field and cards (12 by default). 2) At runtime, cards near the camera store material and lighting in the surface cache. 3) Probes on pixels shoot rays. 4) Each ray tests the screen; on no hit, it continues through distance fields (the global field by default; Detail Tracing mode uses per-mesh fields for the first 2 m) or through hardware. 5) On a hit, it reads the cache; on a miss, it uses sky lighting. Sphere tracing example: a ray 1 m above the floor heading to a wall 4 m away advances 1 m per step and arrives in 4 steps.",
    "problemsSolved": [
      "How do I get indirect light that changes when I move the sun or open a door, without baking lightmaps?",
      "How can reflections in Unreal show objects that are off screen?",
      "How do I light an interior with several bounces in real time?"
    ],
    "whenToUse": [
      "Unreal Engine 5 scenes where lights, geometry or time of day change at runtime",
      "PC and current-generation console projects that want to drop lightmap baking",
      "Interiors and open worlds that need GI and reflections from one system"
    ],
    "whenNotToUse": [
      "VR, the mobile renderer, forward shading or last-generation consoles, which Lumen does not support",
      "Static scene on a tight GPU budget, where baked lightmaps cost less per frame",
      "High-quality mirrors on GPUs without hardware ray tracing"
    ],
    "advantages": [
      "Runtime changes to lights, emissives and geometry show up without a bake",
      "The surface cache shares material and lighting work across rays and frames",
      "The software path runs without a GPU that has dedicated ray tracing"
    ],
    "limitations": [
      "Walls thinner than 10 cm can leak light; single large meshes, such as a whole building, cause artifacts",
      "Areas without card coverage show pink in the visualization mode, bounce no light and look black in reflections",
      "Software ray tracing ignores World Position Offset and skinned meshes, and the Lumen Scene covers 200 m from the camera by default",
      "Updates are spread over frames, so sudden lighting changes take a while to reach the GI"
    ],
    "applications": [
      "Games with a day and night cycle",
      "Interactive architectural visualization",
      "Destructible or player-built environments",
      "Virtual production and cinematics in Unreal Engine"
    ],
    "aiBasicPrompt": "Set up Lumen in this UE5 project for dynamic GI and reflections. Input: map and target platform. Output: list of project and post process settings. Success: turning off the main light at runtime darkens the indirect light without a new bake.",
    "aiAdvancedPrompt": "Diagnose Lumen artifacts in this UE5 map. Inputs: map, platform, target FPS and screenshots of the problem. Check Generate Mesh Distance Fields, the Surface Cache view (pink areas), r.Lumen.Visualize.CardPlacement 1, walls thinner than 10 cm and large meshes to split into modular pieces. Raise Max Lumen Mesh Cards and Distance Field Resolution Scale only on affected meshes. Compare software and hardware ray tracing. Output: table with cause, fix and GPU cost in ms before and after. Success: no pink areas on visible surfaces and frame time within target.",
    "aiCaveats": [
      "Scene distances are in Unreal units (1 uu = 1 cm); do not pass meters to parameters that expect centimeters",
      "Screen traces depend on what is visible, so a result can change when the camera turns",
      "Defaults and options change between engine versions; check the documentation for the project's version",
      "Distance fields use the mesh's base material; overrides with another blend mode cause mismatches"
    ]
  },
  "multi-bounce-indirect": {
    "summary": "Adds up light that bounces several times between surfaces. In real time, each frame reuses the previous frame's lighting and gains one more bounce.",
    "technicalExplanation": "In a diffuse interior, the light surviving each bounce is scaled by the albedo ρ. Approximating the room as closed and uniform, the total is E·(1 + ρ + ρ² + ...) = E/(1 - ρ). With ρ = 0.8 the total is 5 times the direct light; with ρ = 0.2 it is 1.25 times. So the effect matters with bright walls and nearly vanishes with dark materials. In real time, instead of tracing long paths, the point hit by a ray is shaded with direct light plus the irradiance stored last frame (L_n = E + ρ·L_(n-1)). Each frame costs one bounce and the series converges over time. Without temporal smoothing, the remaining error falls as ρⁿ. It needs ρ < 1 to stay bounded.",
    "howItWorks": "1. Keep irradiance in a cache: probes, surfels, texels or screen. 2. For each sample, trace a ray and find the hit point. 3. Compute direct light there. 4. Add albedo times the previous frame's cached irradiance. 5. Blend the result into the cache with hysteresis h: new = h·old + (1 - h)·traced. Example with E = 1 and ρ = 0.8, no hysteresis: values go 1, 1.8, 2.44 and approach 5. The error drops below 5% after 14 updates. With h = 0.97 it takes 498 frames.",
    "problemsSolved": [
      "Why does the back of my room stay black when the window lights the front?",
      "How do I brighten an interior without adding fake lights or raising ambient light?",
      "How do I get several light bounces without tracing long paths every frame?"
    ],
    "whenToUse": [
      "Interiors, corridors and caves lit through a few openings",
      "Scenes with bright walls, where a single bounce leaves much of the energy out",
      "Dynamic GI that already keeps an irradiance cache across frames"
    ],
    "whenNotToUse": [
      "Open, dark exteriors, where extra bounces barely change the image",
      "Flickering lights or hard cuts that need a same-frame response",
      "A static scene where an offline bake already solves the bounces"
    ],
    "advantages": [
      "Per-frame cost stays close to that of a single bounce",
      "Recovers the energy and color mixing that one bounce misses",
      "Follows light and geometry changes without a new bake"
    ],
    "limitations": [
      "The response lags: with high albedo and high hysteresis, light takes hundreds of frames to settle",
      "Light leaks in the cache are fed back and can be amplified by up to 1/(1 - ρ)",
      "Albedo ≥ 1 or a normalization bug (a missing 1/π in Lambert, with ρ above 1/π) can make brightness grow without bound",
      "Screen-space reuse loses bounces from surfaces outside the image"
    ],
    "applications": [
      "Games with day and night cycles and interiors",
      "Lighting previews in architecture",
      "Destructible levels where doors and walls open up",
      "Virtual production with lights adjusted live"
    ],
    "aiBasicPrompt": "Add multiple bounces to my probe GI: when shading the ray hit point, add albedo times the previous frame's irradiance to the direct light. Validate in a closed box with albedo 0.5: the total should approach 2 times the direct light.",
    "aiAdvancedPrompt": "Implement temporal feedback of diffuse bounces in my renderer. Inputs: hit point (position, normal, linear albedo), direct light and the previous frame's irradiance cache. Output: cache updated with new = h·old + (1 - h)·traced, with h configurable. Read and write separate buffers (ping-pong), apply the Lambert 1/π normalization exactly once and clamp albedo below 1. Acceptance: in a closed room with albedo 0.8, converge to 5 times the direct light with under 5% error and return to zero when the light is switched off.",
    "aiCaveats": [
      "Accumulate bounces in linear radiance, before tone mapping and sRGB conversion",
      "Check whether cached irradiance already includes the π factor, so 1/π is not applied twice or skipped",
      "Do not read and write the same probe buffer in one pass",
      "Add any constant ambient term outside the loop, or it is fed back and counted many times"
    ]
  },
  "color-bleeding": {
    "summary": "Color carried by indirect light: light that hits a colored surface bounces off and tints nearby objects with that color.",
    "technicalExplanation": "A diffuse surface absorbs part of each band of the spectrum and reflects the rest in all directions. That fraction is its albedo. The reflected light reaches neighbors already colored. In radiosity: B_i = E_i + rho_i * sum_j(F_ij * B_j), where B is the radiosity leaving a patch, E its emission, rho its reflectance and F_ij the form factor, the fraction of energy leaving i that reaches j. The math runs per color channel. The effect grows with saturated albedo, surfaces that are close and face each other, and strong light on the bouncing surface. Each extra bounce multiplies by albedo again: indirect light gets weaker and, between surfaces of similar color, more saturated.",
    "howItWorks": "1. Direct light hits a red wall with albedo (0.8, 0.1, 0.1). With white irradiance 1, it returns (0.8, 0.1, 0.1). 2. A white floor, albedo 0.7, receives direct light 1 and sees the wall with form factor 0.25. 3. Irradiance on the floor becomes 1 + 0.25 * wall = (1.2, 1.025, 1.025). 4. Multiplied by 0.7, the floor returns (0.84, 0.718, 0.718). Red ends up about 17% above green and blue, so the white floor looks pink. Farther from the wall the form factor drops and the tint fades.",
    "problemsSolved": [
      "Why does my render look flat, with objects that do not affect each other?",
      "Why did the white ceiling turn greenish near the lawn?"
    ],
    "whenToUse": [
      "Interiors with strongly colored walls, floors or fabrics under bright light",
      "Compositing virtual objects into photos so they pick up the surrounding color",
      "Validating a global illumination renderer with the Cornell box"
    ],
    "whenNotToUse": [
      "Stylized or interface visuals where object color must stay exact",
      "Open scenes with neutral, distant surfaces, where the tint is barely visible"
    ],
    "advantages": [
      "Grounds objects in their environment and hints at how close surfaces are",
      "Comes for free in a path tracer that accumulates color at each bounce",
      "Can be precomputed into lightmaps for static scenes"
    ],
    "limitations": [
      "Requires indirect lighting: direct light plus constant ambient does not produce it",
      "Screen-space techniques lose color from surfaces off camera or occluded",
      "Low resolution lightmaps and probes blur the tint or leak it through thin walls",
      "Albedo near 1 or very saturated overdoes the tinting"
    ],
    "applications": [
      "Architectural and interior design visualization",
      "Scene lighting in film and animation",
      "Games with baked or real-time global illumination",
      "Renderer testing with the Cornell box"
    ],
    "aiBasicPrompt": "Add one diffuse light bounce to my renderer to get color bleeding. Input: a scene with RGB albedo per surface and one light. Output: direct plus indirect color in linear space. Check: in a Cornell box, the floor near the red wall turns reddish.",
    "aiAdvancedPrompt": "Implement diffuse indirect lighting with color bleeding. Inputs: geometry, linear albedo per material, lights and bounce count N (default 3). Work in linear RGB, multiplying throughput by albedo at each bounce, with cosine-weighted hemisphere sampling. Apply tone mapping and sRGB only at the end. Output: the image and a separate buffer with indirect light only. Verifiable check: in a Cornell box with white light and a neutral floor, floor R/G next to the red wall is higher than at the center, and with N = 0 both points have R/G equal to 1.",
    "aiCaveats": [
      "Add light in linear RGB; adding sRGB values distorts hue and intensity",
      "Do not apply the receiver albedo twice when compositing indirect light",
      "Do not fake it by painting the receiver albedo: the tint stops reacting to light",
      "In screen space, the color disappears when the wall leaves the frame"
    ]
  },
  "light-probes": {
    "summary": "Points placed around a scene that store indirect light as spherical harmonics. Moving objects interpolate nearby probes and blend into the baked lighting.",
    "technicalExplanation": "A probe samples the light arriving at one point from every direction. Instead of keeping a cubemap, it projects that light onto L2 spherical harmonics (SH): 9 coefficients per channel, 27 floats for RGB, 108 bytes in float32. After cosine convolution, done in the bake or the shader, evaluating the polynomial along the normal gives diffuse irradiance. SH is linear, so blending probes means taking a weighted sum of coefficients. In a tetrahedralized volume, the weights are the point's 4 barycentric coordinates: they add to 1, are all non-negative inside the tetrahedron and stay continuous across faces. The per-object cost is low and does not depend on how many lights were baked. L2 only captures smooth variation, so sharp shadows and reflections are lost.",
    "howItWorks": "1. Place probes where light changes: doorways, shadow edges, near colored walls. 2. At bake time, compute the light reaching each point and project it onto SH. 3. Build a Delaunay tetrahedralization of the positions. 4. At runtime, find the tetrahedron containing the object, starting from the previous one and walking through neighbors. 5. Compute the weights and blend the coefficients. Example: vertices (0,0,0), (1,0,0), (0,1,0), (0,0,1) and point (0.2, 0.3, 0.1) give weights 0.4, 0.2, 0.3, 0.1. If the first coefficient is 1, 2, 0 and 5, the result is 1.3.",
    "problemsSolved": [
      "How do I get a moving character to receive bounced light from a lightmapped level?",
      "Why does my dynamic object look pasted on top of the lit scene?",
      "How can I give indirect light to many small objects without lightmapping them?"
    ],
    "whenToUse": [
      "Scenes with baked lighting and moving characters, vehicles or items",
      "Small, detailed objects that would waste lightmap space",
      "Mobile or VR targets with no budget for real-time GI"
    ],
    "whenNotToUse": [
      "Lights or geometry that change a lot at runtime, since baked probes go stale",
      "Large static surfaces that need crisp contact shadows: use lightmaps",
      "Sharp specular reflections: use reflection probes"
    ],
    "advantages": [
      "Cheap shader evaluation with few coefficients per object",
      "Small memory footprint: about 108 KB for 1000 RGB L2 probes in float32",
      "Free placement, with higher density only where light varies"
    ],
    "limitations": [
      "Interpolation ignores walls: a probe on the other side can leak light into a room",
      "A single sample point per object ignores how light varies across large meshes",
      "L2 SH can ring under very bright sources and produce negative values on the opposite side",
      "Manual placement is laborious, and the scene must be rebaked when it changes"
    ],
    "applications": [
      "Characters in games with baked lighting",
      "Interactive items and doors in interiors",
      "Vegetation and small props",
      "Architectural visualization with movable objects"
    ],
    "aiBasicPrompt": "Implement light probe interpolation inside one tetrahedron. Input: 4 positions, 27 SH coefficients per probe and a point. Output: 4 barycentric weights and the 27 blended coefficients. Check that the weights add to 1 and that at a vertex the result equals that probe.",
    "aiAdvancedPrompt": "Implement a light probe system for dynamic objects. Inputs: world-space positions, RGB L2 SH per probe (27 floats), tetrahedron adjacency and each object's center. For each object, start from the cached tetrahedron and walk to the neighbor opposite the vertex with the most negative weight, with a step limit. Outside the volume, pick and document an extrapolation or clamping rule. Evaluate irradiance with the world-space normal, using the same SH convention as the bake. Criteria: weights add to 1 within 1e-5, color is continuous across faces and a constant environment returns the same color for any normal.",
    "aiCaveats": [
      "Check SH coefficient order and normalization: mismatched bake and shader conventions swap axes or rescale the light",
      "Do not apply the cosine convolution twice: know whether the coefficients store radiance or irradiance",
      "Positions and normals must be in the same space as the probes, usually world space",
      "Nearly flat tetrahedra have a determinant close to zero and produce unstable weights"
    ]
  },
  "irradiance-volumes": {
    "summary": "A 3D grid of probes holding the precomputed diffuse light of a space. Moving objects interpolate nearby probes and get indirect lighting that changes with position and surface normal.",
    "technicalExplanation": "Irradiance depends on position and surface normal: E(p, n). The volume samples this function on a 3D grid during preprocessing. Each probe stores the directional part compactly, for example as spherical harmonics up to band l = 2: 9 coefficients per channel, 27 numbers for RGB. At runtime a point reads the 8 probes of its cell, blends their coefficients with trilinear weights (which sum to 1) and evaluates the result along the normal. Diffuse radiance is albedo × E / π. Cost per point is constant, while memory grows with the cube of resolution: 32 × 8 × 32 probes with 27 16-bit values take about 442 KB. Greger and coauthors described the method in 1998.",
    "howItWorks": "1. Place a grid over the area where objects move. 2. At each point, capture the light arriving from all directions. 3. Convolve it with the cosine lobe and save the coefficients. 4. At runtime, locate the cell: g = (p - origin) / spacing. The integer part picks the cell and the fraction t gives the weights. 5. Blend the 8 probes and evaluate along the normal. One-axis example: 2 m spacing, point at x = 0.5 m, t = 0.25. If the probes hold 1.0 and 0.2, the result is 0.75 × 1.0 + 0.25 × 0.2 = 0.8.",
    "problemsSolved": [
      "How can a walking character pick up the bounced light of a level with precomputed lighting?",
      "How can ambient light change color and strength as an object moves from one room to another?"
    ],
    "whenToUse": [
      "Scenes with fixed geometry and lights plus dynamic objects that need indirect light.",
      "Hardware without the GPU budget to compute GI every frame.",
      "Particles, volumes and small objects that have no lightmap of their own."
    ],
    "whenNotToUse": [
      "Lights or walls that change a lot at runtime, with no rebake or probe updates.",
      "Contact shadows and detail smaller than the grid spacing.",
      "Sharp specular reflections, which call for reflection probes or ray tracing."
    ],
    "advantages": [
      "Constant runtime cost per point, however complex the baked scene was.",
      "Lights dynamic objects without lightmap UVs.",
      "Light varies with both position and surface orientation."
    ],
    "limitations": [
      "Trilinear interpolation ignores walls: probes on the other side leak light or darkness.",
      "Probes inside geometry turn black and darken their neighbors unless they are invalidated.",
      "Doubling resolution on all three axes multiplies memory and captures by 8.",
      "The bake goes stale when the scene changes, and dynamic objects bounce no light back into it."
    ],
    "applications": [
      "Characters and items in games with precomputed GI.",
      "Ambient lighting for particles and smoke.",
      "Interiors in web and mobile apps.",
      "Indirect lighting preview in engines and 3D tools."
    ],
    "aiBasicPrompt": "Implement an irradiance volume: a 3D grid of probes with spherical harmonics per channel. Inputs: world-space position and normal, grid origin and spacing. Output: RGB irradiance by trilinear interpolation of 8 probes. A point located on a probe must return exactly that probe's value.",
    "aiAdvancedPrompt": "Implement an irradiance volume for dynamic objects. Inputs: scene AABB in meters, spacing, static scene and lights. At bake time, capture each probe, project into 9 SH coefficients per channel, apply the cosine convolution exactly once and mark as invalid any probe whose rays hit many back faces. In the shader, offset the position along the normal, zero the weight of invalid probes and renormalize the weights. Output: diffuse radiance = albedo × E / π. Verify that a uniform white environment of radiance 1 returns E ≈ π for any normal, and that nothing jumps when crossing a cell face.",
    "aiCaveats": [
      "Position, normal and SH coefficients must share one space. A view-space normal makes the lighting rotate with the camera.",
      "Decide whether the coefficients hold radiance or irradiance. Applying the cosine convolution or the division by π twice changes brightness.",
      "With 3D textures, the first texel center sits at 0.5 / N. Use uvw = (g + 0.5) / N, with g in probe index units.",
      "A large normal bias reduces leaking but makes diffuse surfaces look specular."
    ]
  },
  "ddgi": {
    "summary": "A grid of probes traces rays every frame and stores irradiance and distance, giving diffuse indirect light that follows changes in the scene.",
    "technicalExplanation": "Each grid probe stores two small octahedral maps: irradiance per direction and, for visibility, the mean and mean squared distance to geometry. Every frame the probe casts a few rays, shades the hits and blends the result into its history: new = lerp(rays, old, hysteresis). The hits also read last frame's probes, which accumulates multiple bounces. During shading, the 8 probes around a point are combined using a trilinear weight, an orientation weight (reduces probes behind the surface) and a Chebyshev test: p = var / (var + (d - mean)²), where var = |mean² - mean of squares|. The test reduces light leaking through walls. Tracing cost grows with probes × rays and barely depends on screen resolution.",
    "howItWorks": "1. Trace N rays per probe. For example, a 32×8×32 grid has 8192 probes, and 64 rays each gives 524,288 rays per frame.\n2. Shade the hits with direct light plus indirect light read from the probes themselves.\n3. Blend irradiance and distances into the maps using hysteresis. At 0.97 it takes about 76 frames to reach 90% of a change.\n4. At each pixel, offset the point along the normal and view direction and read the 8 neighboring probes.\n5. Weight each one. With mean 3 m, variance 0.25 and the point at 4 m: p = 0.2, cubed 0.008. After the 0.05 floor and small-weight crushing, 0.003 remains.",
    "problemsSolved": [
      "How do I make bounced light change when I open a door or move a lamp?",
      "How can I get indirect light without baking lightmaps or unwrapping every object?",
      "How do I stop probe lighting from passing through walls into closed rooms?"
    ],
    "whenToUse": [
      "Games and visualizations with dynamic lights or geometry on ray tracing GPUs",
      "Interiors where classic probe leaking is visible",
      "Scenes where indirect light may lag a few frames"
    ],
    "whenNotToUse": [
      "Static scene and lights: baked lightmaps cost less at runtime",
      "Sharp reflections: irradiance maps only hold low frequency diffuse light",
      "Hardware without fast ray tracing and no budget to update probes"
    ],
    "advantages": [
      "Needs no lightmap UVs or bake step",
      "Dynamic objects and static surfaces share one indirect light source",
      "Update cost is controlled by probe and ray counts"
    ],
    "limitations": [
      "Hysteresis delays the response: a light switched off stays visible for several frames",
      "Details smaller than the probe spacing get no contact shadowing and usually need separate ambient occlusion",
      "Probes inside geometry or around thin walls cause blotches and leaks, so probes must be relocated or disabled",
      "Memory grows with volume: doubling density on all three axes multiplies the probe count by 8"
    ],
    "applications": [
      "Indirect lighting in games with a day and night cycle",
      "Destructible or player built environments",
      "Lighting preview in scene editors",
      "Architectural visualization with adjustable lights"
    ],
    "aiBasicPrompt": "Implement a DDGI volume: a probe grid with per frame rays, irradiance and distance maps, and sampling of the 8 neighboring probes. Input: scene and lights. Output: indirect irradiance per pixel. Verify by moving a light and checking that the bounce follows.",
    "aiAdvancedPrompt": "Implement DDGI with GPU ray tracing. Inputs: BVH, lights, probe origin, spacing and counts, rays per probe, hysteresis. Each frame: trace with randomly rotated directions, shade hits using last frame's probes, update octahedral irradiance maps (8×8) and mean and mean squared distance maps (16×16) with a 1 texel border. At query time combine trilinear weight, soft orientation weight and cubed Chebyshev, with normal and view bias. Acceptance: a closed room with bright outside light stays dark inside, and the converged image is compared against a path tracer.",
    "aiCaveats": [
      "Positions, distances and spacing must share one space and unit, and the surface bias should scale with probe spacing",
      "Without a duplicated border on the octahedral maps, bilinear filtering bleeds between probes and creates seams",
      "Variance comes from a subtraction: a low precision distance map causes noise and negative values, so take the absolute value",
      "Irradiance stored with a gamma curve must be decoded before use, and albedo applied only once"
    ]
  },
  "radiance-cache": {
    "summary": "Stores ray-traced lighting in world-space cells so that later paths and frames reuse the value instead of tracing more bounces.",
    "technicalExplanation": "It is a map from a scene point to already estimated radiance. The key comes from the position quantized into cells, usually larger far from the camera, and may include the normal so the two sides of a corner do not mix. A hash table stores only the visited cells. Each cell accumulates a sum and a sample count, and the mean is sum / count. When a secondary ray lands in a cell with data, the path tracer uses the value and ends the path. The price is bias: everything inside a cell gets the same light, and the value lags when the scene changes. In default SHaRC each entry takes 40 bytes; 2^22 entries are about 160 MiB.",
    "howItWorks": "1. Trace a sparse subset of paths (about 4% in SHaRC) to feed the cache. 2. At each hit, quantize the position: with 0.4 m cells, the point (1.23, 0.48, -0.31) becomes (3, 1, -1). 3. Hash it, find the entry and add the radiance with atomic operations. 4. Resolve: blend the new frame with history. With 8 samples averaging 2.0 and 2 new ones summing to 8, the mean becomes (16 + 8) / 10 = 2.4. 5. Free entries unused for many frames. 6. While rendering, query the cache at secondary hits and end the path if it holds a value.",
    "problemsSolved": [
      "How do I get multi-bounce indirect light without tracing the whole path at every pixel?",
      "How do I reuse lighting computed in earlier frames while the camera moves?"
    ],
    "whenToUse": [
      "Real-time path tracing with a budget of a few rays per pixel",
      "Large dynamic scenes where unwrapping UVs and baking lightmaps is not practical",
      "Diffuse multi-bounce lighting that changes slowly across space"
    ],
    "whenNotToUse": [
      "Reference rendering, where cache bias is not acceptable",
      "Sharp reflections and mirror-like surfaces, which depend on view direction",
      "Static scenes on weak hardware, where lightmaps cost less"
    ],
    "advantages": [
      "Shortens paths and lowers per-pixel cost",
      "Covers points outside the screen",
      "Needs no UV parameterization or manual probe placement"
    ],
    "limitations": [
      "Large cells leak light through thin walls and blur contact shadows",
      "Hash collisions and a full table degrade quality or performance",
      "Temporal accumulation delays the response to lights that switch or move",
      "float32 positions far from the origin lose precision and change cells"
    ],
    "applications": [
      "Global illumination in path-traced games",
      "Interactive architectural visualization",
      "Preview rendering in 3D authoring tools",
      "Early termination of secondary paths in GPU renderers"
    ],
    "aiBasicPrompt": "Implement a spatial hash radiance cache in JavaScript. Input: samples {position in meters, normal, RGB radiance} and a cell size. Output: mean RGB per cell and a query function that returns null for an empty cell. Test: two samples in one cell return their mean; opposite faces do not mix.",
    "aiAdvancedPrompt": "Design a world-space radiance cache for a GPU path tracer. Inputs: hits with position, geometric normal, camera distance and radiance. Define: a key with level of detail and quantized normal, verification by a second hash, probing with a step limit, accumulation and resolved buffers, temporal blending with a frame cap, and eviction of stale entries. Expose base cell size, entry count and thresholds. Verifiable criteria: cell and occupancy debug views, comparison against an uncached reference, no light crossing a test wall, and total memory reported in bytes.",
    "aiCaveats": [
      "Check scene units: a cell size chosen for meters fails in a centimeter scene",
      "Test the hash with negative coordinates: use floor, since truncation merges the cells on both sides of zero",
      "Zero the buffers at creation and handle a query miss by continuing the path, never by returning black",
      "Do not query the cache for rays shorter than the cell, which causes light leaks"
    ]
  },
  "surfel-gi": {
    "summary": "Covers visible surfaces with persistent discs (surfels) that gather indirect light through ray tracing and hand it back to nearby pixels.",
    "technicalExplanation": "A surfel is a disc with a position, normal and radius that approximates a patch of surface and stores irradiance. In EA's GIBS, surfels spawn from the G-buffer as geometry comes into view, persist off screen and follow moving objects. Radius grows with distance so screen size stays roughly constant, and the count comes from a fixed budget with recycling. Each pixel computes E(p) from nearby surfels, weighted by distance and orientation. Rays per surfel dominate the cost, so variance decides which surfels get more. Rays that hit other surfels read their stored light, which adds bounces over frames. A per-surfel depth map reduces light leaking through walls.",
    "howItWorks": "1) The screen is split into 16x16 tiles; the least covered pixel in each tile may spawn a surfel. 2) Surfels are inserted into a spatial grid. 3) Each one traces rays, evaluates direct light at the hit and adds the light reflected there, derived from the cached irradiance (E × albedo / π). 4) An adaptive moving average accumulates the result. 5) A pixel fetches the surfels in its cell and takes the weighted mean: with E = 2 (weight 0.6) and E = 1 (weight 0.2), it gets (1.2 + 0.2) / 0.8 = 1.75. 6) Surfels that stop contributing or are far away become more likely to be recycled.",
    "problemsSolved": [
      "How do I get indirect light that reacts to moving lights and objects without baking lightmaps?",
      "How can I spend fewer rays by reusing light computed in earlier frames?",
      "How do I get global illumination in large worlds without placing probes or authoring extra UVs?"
    ],
    "whenToUse": [
      "Dynamic scenes on GPUs with hardware ray tracing and a G-buffer.",
      "Large worlds where probe grids waste memory on empty space.",
      "Productions where bake times slow down art iteration."
    ],
    "whenNotToUse": [
      "Static scenes, where lightmaps are far cheaper at runtime.",
      "Targets without ray tracing or with only a few milliseconds of GPU budget.",
      "Sharp specular reflections, which a diffuse irradiance cache cannot represent."
    ],
    "advantages": [
      "Ray tracing work concentrates on surfaces the camera has seen.",
      "The cache survives when a surfel leaves the screen.",
      "No baking, proxy meshes or lightmap UVs."
    ],
    "limitations": [
      "Newly revealed areas start noisy and take several frames to converge.",
      "Large surfels can leak light through thin walls without the depth test.",
      "Transparent surfaces are not in the G-buffer and need a separate solution, such as probes.",
      "On skinned meshes each surfel follows only the highest weighted bone and can drift."
    ],
    "applications": [
      "Games with a changing time of day.",
      "Destructible environments.",
      "Open worlds with long view distances.",
      "Animated characters lit by the same solution as the scenery."
    ],
    "aiBasicPrompt": "Implement the surfel GI gather step. Inputs: pixel position and normal and a list of surfels (position, normal, radius, irradiance). Output: irradiance weighted by distance and orientation. Verify that a surfel outside its radius or with an opposing normal does not contribute.",
    "aiAdvancedPrompt": "Design a surfel GI pass with compute shaders and ray tracing. Inputs: G-buffer (depth, normal, transform ID), acceleration structure and lights. Include: spawning per 16x16 tile based on coverage, a fixed-size pool with an atomic recycling stack, a spatial grid, cosine-sampled rays with a variance-driven global budget, an adaptive moving average and a Chebyshev depth test. Output: diffuse irradiance texture. Criteria: the pool never overflows, a thin wall between a bright and a dark room shows no visible leak, and a static view converges without flicker. Report the cost in ms of each pass.",
    "aiCaveats": [
      "Surfel positions in world-space floats lose precision far from the origin; use camera-relative coordinates.",
      "Without recycling the pool runs out and leaves holes in the lighting.",
      "Do not multiply the accumulated irradiance by albedo twice when applying it.",
      "A history that is too long leaves light trails when a source moves or turns off."
    ]
  },
  "voxel-gi": {
    "summary": "Approximates real-time indirect light by turning the scene into voxels with prefiltered light and opacity, then gathering that energy with a few cones per visible point.",
    "technicalExplanation": "The scene becomes a voxel volume holding opacity and outgoing radiance, mipmapped in a dense grid, a clipmap or a sparse voxel octree. One cone stands in for a bundle of many rays: at distance t and aperture θ its diameter is d = 2·t·tan(θ/2), and the sample comes from level mip = log2(d / voxel size). Samples accumulate front to back: C += (1 - A)·a·c and A += (1 - A)·a. A few wide cones (about 5) cover diffuse light; one narrow cone along the reflection covers specular. Cost grows with pixels × cones × steps, plus voxelization and filtering. In a dense grid memory grows with n³: 256³ in RGBA8 takes 64 MiB, about 73 MiB with mipmaps.",
    "howItWorks": "1) Voxelize the geometry on the GPU, storing opacity, color and normal. 2) Inject direct light into the voxels, using the scene shadows. 3) Filter the upper levels, each summarizing 2×2×2 voxel blocks. 4) At every visible pixel, cast cones over the hemisphere, starting slightly off the surface. 5) At each step, read the mip that matches the cone diameter and composite. Example: a 0.25 m voxel, a 60° cone and t = 2 m give d ≈ 2.31 m and mip ≈ 3.21. 6) Sum the cones with cosine weights and apply albedo.",
    "problemsSolved": [
      "How do I make sunlight hitting the floor brighten the ceiling while doors and objects move?",
      "How do I get blurry reflections and indirect light without baking lightmaps?",
      "How do I light a room from emissive surfaces without adding a light for each one?"
    ],
    "whenToUse": [
      "Scenes with dynamic lights and geometry on hardware without ray tracing",
      "Bounded environments where one voxel volume covers what matters",
      "When diffuse, rough reflections and occlusion can come from one structure"
    ],
    "whenNotToUse": [
      "Static scene and lights: lightmaps are cheaper at runtime",
      "Sharp mirrors or very fine contact detail",
      "Devices with little GPU memory or no 3D texture writes"
    ],
    "advantages": [
      "Needs no precomputation and reacts to light and object changes",
      "Prefiltered cones give smooth results without the noise of a few rays",
      "One volume serves diffuse, rough specular and ambient occlusion"
    ],
    "limitations": [
      "Light leaks through walls thinner than the voxel of the sampled mip",
      "Averaging opacity underestimates occlusion: a half-filled block becomes half transparent",
      "Memory and voxelization cost rise quickly with resolution",
      "Details smaller than a voxel vanish or flicker when they move"
    ],
    "applications": [
      "Indirect light in games with a day and night cycle",
      "Interactive architectural visualization",
      "Rough reflections on glossy materials",
      "Scene-scale ambient occlusion"
    ],
    "aiBasicPrompt": "Implement diffuse voxel cone tracing: inputs are a mipmapped 3D texture of opacity and radiance plus pixel position and normal. Trace 5 cones and return irradiance and occlusion. Check that a sealed room with no light returns zero.",
    "aiAdvancedPrompt": "Implement VXGI in WebGPU. Inputs: meshes, a directional light with shadow map, a G-buffer. Outputs: indirect diffuse, rough specular and occlusion. Parameters: volume resolution (64 to 256), voxel size in meters, cone count and aperture, step relative to diameter, initial offset along the normal. Passes: three-axis voxelization with storage buffer atomics, light injection, mipmaps, half-resolution tracing and upsample. Criteria: a 2-voxel wall between light and room leaks no more than 5%, and each pass is timed with timestamp queries.",
    "aiCaveats": [
      "Check the world to texture coordinate mapping: origin, scale in meters and half texel",
      "Without an offset along the normal, the cone hits its own voxel and darkens the surface",
      "RGBA8 radiance clips HDR light; use RGBA16F or a scale. If radiance is already premultiplied by opacity, do not multiply by a again",
      "Clear and reuse the volume on each update instead of allocating textures without destroying them"
    ]
  },
  "ssgi": {
    "summary": "Approximates bounced light by marching rays against the depth buffer and reusing the color of visible pixels as indirect light sources.",
    "technicalExplanation": "Every visible pixel is a receiver, and the other pixels act as emitters. Starting from position and normal, hemisphere rays are marched against the depth buffer. With cosine-weighted sampling, diffuse irradiance divided by π is the mean of the radiance found, so the output is albedo × mean. Cost grows with pixels × rays × steps and barely depends on triangle count. One invariant limits everything: only what was rasterized and is closest to the camera exists. Objects off screen, hidden or facing away neither emit nor block light. The depth buffer stores no thickness either, so the hit test has to assume one.",
    "howItWorks": "1. Rebuild each pixel's position and normal from depth and the G-buffer. 2. Pick cosine-weighted directions on the hemisphere. 3. Step along each ray and compare its depth with the depth buffer; it hits if it went behind the surface by less than the thickness. 4. On a hit, read that pixel's radiance; on a miss, use the sky or a probe. 5. Average and multiply by albedo. Example: 4 rays, 1 hits a wall with radiance 2.0 and 3 take a 0.2 fallback: mean 0.65; with albedo 0.5 the result is 0.325. 6. Accumulate over time and denoise.",
    "problemsSolved": [
      "How can a colored wall tint the floor next to it without baking lightmaps?",
      "How do I get bounced light from moving objects without ray tracing hardware?",
      "How can a visible screen or neon sign light up a nearby corner?"
    ],
    "whenToUse": [
      "Dynamic scenes where the sources of indirect light are usually on screen.",
      "As a contact-scale detail layer over probes or lightmaps.",
      "In pipelines that already produce depth, normals and temporal history."
    ],
    "whenNotToUse": [
      "Interiors lit by openings or surfaces outside the frame.",
      "When the result must stay stable under any camera motion.",
      "When the scene is static and a lightmap does the job at a lower per-frame cost."
    ],
    "advantages": [
      "Works with dynamic geometry and lights, with no precomputation.",
      "Cost follows resolution and sampling far more than scene complexity.",
      "Captures short-range bounces that sparse probe grids miss."
    ],
    "limitations": [
      "Light vanishes when the emitter leaves the screen or gets covered, so ambient lighting shifts with the camera.",
      "Too large a thickness creates false hits behind thin objects; too small a value lets rays pass through surfaces.",
      "Few rays produce noise, and temporal accumulation ghosts at disocclusions.",
      "Adding the result on top of probes or lightmaps instead of replacing the fallback counts the same light twice."
    ],
    "applications": [
      "Color bleeding in games with movable scenery and lights.",
      "Light from visible emissive surfaces such as screens, neon and fire.",
      "Extra occlusion and bounce detail alongside light probes.",
      "Real-time lighting preview in engines."
    ],
    "aiBasicPrompt": "Implement a diffuse SSGI pass. Inputs: depth, normals, albedo and HDR scene color. Output: an indirect light texture. March 4 rays per pixel and use the sky on a miss. Check that a visible red wall tints the white floor beside it.",
    "aiAdvancedPrompt": "Implement half-resolution SSGI. Inputs: depth, view-space normals, albedo, previous-frame linear HDR radiance, motion vectors and projection matrices. Output: filtered indirect irradiance. Expose rays per pixel, step count, max distance and thickness in view-space units. Sample the hemisphere with cosine weighting, reproject history and reject samples on depth and normal differences, then apply an edge-aware spatial filter. On a miss, use a probe or the sky without counting it twice. Test: with a still camera the image converges; when the emitter leaves the screen, its contribution falls back without flicker.",
    "aiCaveats": [
      "Compare depths in one space: mixing nonlinear buffer depth with view-space Z breaks the hit test.",
      "Read radiance in linear HDR; using the tonemapped image darkens and skews the bounce.",
      "Feeding the result back as input accumulates bounces and can diverge if albedo reaches 1 or the weighting is wrong.",
      "Treat rays that leave the screen as misses; clamping samples to the edge smears colors."
    ]
  },
  "sky-light": {
    "summary": "Light arriving from the whole sky dome that fills in shadows, computed from a sky and ground gradient or from a capture of the environment.",
    "technicalExplanation": "The sky is treated as an infinitely distant source: radiance depends only on direction, never on the position of the shaded point. Irradiance on a surface with normal n is the integral of L(ω)·max(0, n·ω) over all directions. For a uniform sky and a uniform ground with no occlusion, the result is exact: E = lerp(Eground, Esky, 0.5 + 0.5·(n·up)). For a detailed sky, 9 spherical harmonic coefficients per color channel approximate the diffuse part well, while reflections use a cubemap prefiltered by roughness. The light has no idea what stands in the way: without a visibility term, the inside of a room receives as much sky as an open field.",
    "howItWorks": "1. Pick the source: two colors (sky and ground), an HDRI, or a capture of the distant scene. 2. Turn it into data that is cheap to sample: spherical harmonics for diffuse and prefiltered mips for specular. 3. In the shader, look it up with the normal and multiply by albedo/π. 4. Attenuate by sky occlusion. Example with sky 1.0 and ground 0.2: an upward face receives 1.0; a vertical wall, 0.6; a normal 60° from the zenith, 0.2 + 0.8·0.75 = 0.8.",
    "problemsSolved": [
      "How do I keep shadows from turning black in an outdoor scene?",
      "How do I make objects pick up blue from above and the ground tone from below?",
      "How can ambient lighting follow the time of day?"
    ],
    "whenToUse": [
      "Outdoor scenes, alongside a directional light that acts as the sun.",
      "Cheap fill on web and mobile, using a sky and ground gradient.",
      "Day and night cycles where the ambient has to change with the sky."
    ],
    "whenNotToUse": [
      "Closed interiors with no sky occlusion term.",
      "When the scene needs crisp shadows from a compact source such as the solar disk.",
      "When color bouncing between nearby objects is the main effect."
    ],
    "advantages": [
      "The gradient version costs one dot product and one interpolation per pixel.",
      "It gives the fill a direction, unlike a constant ambient light.",
      "A single source keeps the ambient consistent with the visible sky."
    ],
    "limitations": [
      "Without occlusion, light leaks into rooms and caves.",
      "A capture goes stale when the sky changes and has to be redone.",
      "Low-order spherical harmonics blur small bright sources and cannot produce sharp reflections.",
      "An HDRI that already contains the sun, added to a directional light, counts the sun twice."
    ],
    "applications": [
      "Game exteriors.",
      "Architectural visualization of facades and sites.",
      "3D product viewers on the web.",
      "Compositing CG over outdoor footage."
    ],
    "aiBasicPrompt": "Add sky light to my scene: take a sky color, a ground color and an up vector, blend them by 0.5 + 0.5·(n·up) and multiply by albedo. Check that a vertical wall receives the average of the two colors.",
    "aiAdvancedPrompt": "Implement sky light in the renderer. Inputs: an HDR cubemap in linear space, intensity, world-space normal and reflection direction, roughness, and sky visibility from 0 to 1. Project the environment onto 9 spherical harmonic coefficients per channel for diffuse and use roughness-prefiltered mips for specular. Rebuild the data only when the sky changes. Acceptance: in a uniform white environment of radiance 1, an unoccluded Lambertian surface with albedo 1 has outgoing radiance 1, within 1% error.",
    "aiCaveats": [
      "Compute n·up in one space: a view-space normal with a world up vector makes the light rotate with the camera.",
      "Blend and add in linear space; blending sRGB values darkens the midtones of the gradient.",
      "State whether the coefficients store radiance or irradiance, so the cosine or the 1/π is not applied twice.",
      "Three.js HemisphereLight does not cast shadows."
    ]
  },
  "skylight-occlusion": {
    "summary": "Attenuates sky light at each point by the fraction of sky visible from it, darkening crevices, corners and interiors that an unoccluded sky light would leave bright.",
    "technicalExplanation": "A sky light treats the sky as a distant source arriving from every direction. Without occlusion, each point receives its whole hemisphere. The correct irradiance is E = integral of L(ω) V(p,ω) cos θ dω, where V is 1 if the ray from p toward ω reaches the sky and 0 if it hits geometry. For a uniform sky, E = π L vis, with vis = (1/π) integral of V cos θ dω ranging from 0 to 1. A bent normal stores the average unoccluded direction, so the sky is sampled where it can actually be seen. What separates this from short-range ambient occlusion is scale: sky visibility has to see roofs, walls and buildings. Tracing V is expensive, so engines bake it into lightmaps, use distance fields or let the GI system solve it.",
    "howItWorks": "1. At each point, cast cosine-weighted directions over the hemisphere around the normal. 2. Test each ray against the scene with a lightmapper, ray tracing or distance fields. 3. The fraction that escapes is the visibility. The normalized average of the free directions is the bent normal. 4. During shading, look up sky light along the bent normal and multiply by visibility and diffuse albedo. Example: at the center of the floor of a well with radius 1 m and depth 3 m, vis = r²/(r² + d²) = 1/10. If the open ground gets 10 units from the sky, the bottom gets 1. The rest of the real brightness would come from wall bounces, which this term does not compute.",
    "problemsSolved": [
      "Why is the inside of my house lit as if it had no roof?",
      "How do I darken crevices and corners that only see a slice of the sky?",
      "Why do objects look flat in shade when only ambient light reaches them?"
    ],
    "whenToUse": [
      "Outdoor or mixed scenes that use a sky light or environment map as fill.",
      "Architecture with porches, alleys and rooms with openings, where the opening sets the brightness.",
      "Dynamic lighting without full GI, using distance fields for medium-scale occlusion."
    ],
    "whenNotToUse": [
      "When a path tracer or GI system already traces sky visibility: applying the term again darkens twice.",
      "Studio scenes or setups with no sky or environment contribution.",
      "When short screen-space AO is enough, as with a single convex object."
    ],
    "advantages": [
      "Restores depth cues in areas without direct sun.",
      "The value can be precomputed and is cheap to shade when the scene is static.",
      "With a bent normal, sky color and direction follow the visible opening."
    ],
    "limitations": [
      "It computes no bounces, so interiors can turn too black without GI or an artificial minimum.",
      "A bake does not react to doors, destruction or moving objects.",
      "Low lightmap or distance field resolution misses thin crevices and lets light leak through thin walls.",
      "A single bent normal poorly represents a point with two opposite openings: the average may point where there is no sky."
    ],
    "applications": [
      "Interiors lit through windows.",
      "Open worlds with a day and night cycle.",
      "Architectural visualization with an HDRI sky.",
      "Dense vegetation and canyons in terrain."
    ],
    "aiBasicPrompt": "Add sky occlusion to my renderer. Input: a static scene with positions, normals and a sky light. Compute the visible sky fraction per vertex with cosine-weighted rays and multiply only the diffuse sky light. Verify: an open plane gives 1 and the base of a long, tall wall gives 0.5.",
    "aiAdvancedPrompt": "Implement sky visibility with bent normals. Inputs: static mesh with normals, scene BVH, linear environment map, rays per point and maximum ray distance. Outputs: per vertex or texel, visibility in [0,1] and a unit bent normal in world space. Use cosine-weighted sampling and offset the ray origin along the normal to avoid self-intersection. In the shader, evaluate sky irradiance along the bent normal and multiply by visibility and albedo/π, leaving sun, emissive and local lights untouched. Criteria: open plane = 1; bottom of a well with r=1 and d=3 = 0.1 with error below 0.01, using a maximum distance longer than the distance to the well rim (√10 ≈ 3.16).",
    "aiCaveats": [
      "An object-space or tangent-space bent normal read as world space rotates the sky light with the mesh.",
      "A maximum ray distance that is too short misses the roof and turns the result into contact AO.",
      "Applying occlusion to direct light, or on top of GI that already accounts for the sky, darkens the scene twice."
    ]
  },
  "bent-normals": {
    "summary": "The average unoccluded direction at each surface point. It replaces the normal when looking up ambient light, so that light comes from the open side.",
    "technicalExplanation": "Ambient occlusion (AO) tells how much of the hemisphere is visible, but not where the opening is. A bent normal stores that direction: b = normalize(∫ V(ω) ω (n·ω) dω), where V is 1 if a ray along ω escapes and 0 if it hits geometry. Ambient diffuse becomes ≈ AO × irradiance(b) instead of irradiance(n). Paired with an aperture angle it forms a bent cone; with cosine-weighted AO, cos α = √(1 − AO). It is an approximation: all visibility is squeezed into one vector, and it breaks down when there are two separate openings.",
    "howItWorks": "At each texel, vertex or pixel, cast rays over the hemisphere around the normal or search the horizon in the depth buffer. Sum the directions that escape and normalize the sum. The escaping fraction is the AO. During shading, use b to read the sky irradiance map or spherical harmonics, then multiply by AO. Example: a tall wall covers half of the hemisphere. With cosine-weighted samples, AO = 0.5, b tilts 32.5° from the normal, away from the wall, and the cone has α = 45°.",
    "problemsSolved": [
      "How do I make sky light come from the right opening inside a crevice?",
      "How do I stop a corner from picking up the color of surroundings that its own wall hides?",
      "How can I estimate whether a reflection points toward a blocked side of the surface?"
    ],
    "whenToUse": [
      "Static objects with cavities, lit by a directional sky or environment map.",
      "Pipelines that already compute AO by baking or in screen space and can store one more direction.",
      "Approximate specular occlusion, intersecting the bent cone with the reflection lobe."
    ],
    "whenNotToUse": [
      "Uniform ambient light: direction does not change the result and AO is enough.",
      "Heavily deforming meshes, where the baked direction stops matching the geometry.",
      "When visibility is already ray traced as part of the lighting itself."
    ],
    "advantages": [
      "Adds direction to AO with no extra environment lookup: b simply replaces n in the existing read.",
      "Lighting can change at runtime without rebaking the geometry.",
      "The same data serves both diffuse and specular occlusion."
    ],
    "limitations": [
      "One vector cannot represent two opposite openings: the average may point at the occluder.",
      "Mixing tangent, object and world space between baker and shader rotates the ambient light without raising any error.",
      "The screen-space version misses occluders that are off screen or behind the visible surface.",
      "Banding and noise show up with 8 bits per channel or too few rays."
    ],
    "applications": [
      "Baked props and environments for games",
      "Sky light in rock cracks, cloth folds and machine interiors",
      "Specular occlusion in PBR materials",
      "Screen-space indirect occlusion alongside GTAO"
    ],
    "aiBasicPrompt": "Add bent normals to my ambient lighting shader. Inputs: normal n, tangent-space bent normal texture, AO and irradiance map. Output: diffuse = albedo × AO × irradiance(b). Check: with a flat texture (0.5, 0.5, 1) the result matches using n.",
    "aiAdvancedPrompt": "Implement a bent normal and AO baker. Inputs: mesh with UVs, resolution, rays per texel (default 256) and maximum distance in scene units. Sample the hemisphere with cosine weighting, offset the ray origin by an epsilon and accumulate only the directions that hit nothing. Outputs: normalized b in tangent space and linear AO. If no ray escapes, write b = n and AO = 0. Test: a point next to a tall wall should give AO ≈ 0.5 and a tilt of ≈ 32.5° away from it.",
    "aiCaveats": [
      "Match the coordinate space and green channel convention (OpenGL or DirectX) between baker and shader.",
      "Do not sample the texture as sRGB: it is linear data and must be remapped to the −1 to 1 range.",
      "Do not apply AO twice when the engine has already occluded the environment lighting."
    ]
  },
  "spherical-harmonics": {
    "summary": "A function basis on the sphere that condenses the diffuse light of an environment into a few coefficients. With 9 per color channel, irradiance for any normal is a short polynomial.",
    "technicalExplanation": "Spherical harmonics (SH) form an orthonormal basis on the sphere, the counterpart of the Fourier series. Band l has 2l+1 functions, and going up to l = L gives (L+1)² coefficients. Projection is L_lm = ∫ L(ω) Y_lm(ω) dω. Diffuse irradiance is the lighting convolved with the clamped cosine, which in SH becomes a per-band product: E(n) = Σ A_l L_lm Y_lm(n), with A0 = π, A1 = 2π/3 and A2 = π/4. This low-pass filter nearly removes every band above 2. So 9 coefficients per channel (27 numbers in RGB) are enough, with average error under 3% of the total light intensity for any physically valid distant lighting. The math assumes distant light and a Lambertian surface, and it does not compute occlusion.",
    "howItWorks": "1) For each environment map texel, compute the direction ω and solid angle dω. 2) Accumulate L_lm += color × Y_lm(ω) × dω over the 9 terms. 3) Multiply each band by A_l. 4) In the shader, evaluate the 9 basis functions at the normal, sum, and multiply by albedo/π. Example: a uniform white environment of radiance 1 gives L00 = 0.282095 × 4π ≈ 3.5449 and zero elsewhere. Then E = π × 3.5449 × 0.282095 ≈ 3.1416 for every normal, and a surface with albedo 0.5 reflects radiance 0.5.",
    "problemsSolved": [
      "How do I light a diffuse object with the whole sky without sampling hundreds of directions per pixel?",
      "How can I store the ambient light at many points of a scene in just a few numbers?"
    ],
    "whenToUse": [
      "Diffuse ambient light from a sky or HDR map",
      "Light probes placed around a scene and interpolated on dynamic objects",
      "When lighting setups must be blended or added cheaply"
    ],
    "whenNotToUse": [
      "Sharp specular reflections, which need high frequencies",
      "Hard shadows or small, very bright sources",
      "Nearby lights whose direction changes across the object"
    ],
    "advantages": [
      "9 coefficients per channel replace an irradiance cubemap",
      "Projection and interpolation are linear: just add coefficients",
      "Evaluation needs no texture fetch"
    ],
    "limitations": [
      "A directional light in L2 is inexact: at intensity 1 it gives 1.0625 facing the light, 0.0625 facing away and about -0.04 near 122°",
      "Intense HDR sources cause ringing and negative values; windowing reduces it and blurs the light",
      "A probe knows nothing about walls: interpolating across opposite sides leaks light"
    ],
    "applications": [
      "Light probes in games",
      "Sky light in rendering engines",
      "Lighting virtual objects in augmented reality",
      "Precomputed radiance transfer"
    ],
    "aiBasicPrompt": "Write a function that projects a linear equirectangular environment map onto 9 SH coefficients per channel, and another that returns irradiance for a unit normal. Test: a white environment of radiance 1 must give irradiance π for any normal, within 1%.",
    "aiAdvancedPrompt": "Implement diffuse ambient light with L2 SH. Input: a linear-space HDR equirectangular image and the scene axis convention. Output: 9 RGB vectors and a GLSL function that takes the normal in the same space used for projection. Weight each texel by dω = (2π/width)(π/height) sin θ. Apply A = π, 2π/3, π/4 exactly once and document whether stored coefficients already include it. Multiply by albedo/π. Verify: a uniform environment of 1 gives E = π; a directional light of intensity 1 gives E = 1.0625 toward the light and 0.0625 opposite.",
    "aiCaveats": [
      "Projection and evaluation need the same coefficient order, signs and up axis; the paper's formulas use z as the polar axis",
      "Applying A_l or 1/π twice, or not at all, changes brightness",
      "Summing texels without the sin θ factor overweights the poles",
      "Projecting sRGB values instead of linear ones distorts irradiance"
    ]
  },
  "hdri-lighting": {
    "summary": "Lighting a scene with a 360° high dynamic range panorama photographed at a real place, which keeps the intensity of the sky, the sun and the lamps.",
    "technicalExplanation": "The panorama is a radiance map: each pixel stores the linear light arriving from one direction. It only works as a light source if the strongest emitters are not clipped and no tone mapping is baked in. In equirectangular layout, a pixel covers the solid angle dΩ = (2π/W)(π/H) sin θ, with θ measured from the zenith, so pixels near the poles weigh less. The photo is relative: for physical values, measure the illuminance E on location and scale the map by k = measured E / map E, where E = Σ L cos θ dΩ over the upper hemisphere. Using it in a shader, with the prefiltered integral, is Image-Based Lighting.",
    "howItWorks": "1. On a tripod in manual mode, shoot the panorama angles in RAW with 30% overlap.\n2. Bracket every angle: 7 shots 2 EV apart add 12 EV of range over a single one.\n3. Merge the exposures in linear space, dividing value by shutter time: 0.8 at 1/100 s and 0.2 at 1/400 s both give 80.\n4. If the sun clips, shoot it separately through a strong ND filter and compensate for the filter.\n5. Stitch to equirectangular, level it and save a 32-bit EXR.\n6. Calibrate: if the map sums to E = 2 and the lux meter read 80000 lux, k = 40000.",
    "problemsSolved": [
      "How do I make a 3D object look lit by the same environment as a real photo?",
      "How do I reproduce the light of a sky or studio without placing dozens of lamps?"
    ],
    "whenToUse": [
      "Product and architecture visualization that needs believable natural light",
      "Compositing CG over footage, with the panorama captured on set",
      "A reference for comparing materials under known lighting"
    ],
    "whenNotToUse": [
      "Interiors where the object moves close to lamps and light changes with position",
      "A continuous day and night cycle, which calls for a procedural sky",
      "Art direction that needs separate control of every source"
    ],
    "advantages": [
      "Carries the color, direction and intensity of real light in one file",
      "Reflections and lighting come from the same source and stay consistent",
      "Ready-made captures change the mood without rebuilding lights"
    ],
    "limitations": [
      "Light is treated as coming from infinity: no parallax and no distance falloff",
      "A clipped sun in the capture gives weak shadows and wrong exposure",
      "On its own it casts no real-time shadows; the sun is usually extracted into a directional light",
      "Moving people, leaves and clouds cause ghosting during merging and stitching"
    ],
    "applications": [
      "Virtual product photography",
      "VFX integration of CG into live action",
      "Exterior architectural rendering",
      "Virtual production backdrops"
    ],
    "aiBasicPrompt": "Add HDRI lighting to the scene. Input: a linear equirectangular .hdr or .exr file. Use it as environment and background, with exposure and rotation controls. Acceptance: rotating the map rotates reflections and lighting together, and a chrome sphere shows the panorama.",
    "aiAdvancedPrompt": "Implement the preparation of a linear equirectangular HDRI for rendering. Inputs: a W x H float image and the measured illuminance in lux (optional). Compute E = Σ Y cos θ sin θ Δθ Δφ over the upper hemisphere and scale the map by k = lux / E. Extract the sun: pixels above a configurable threshold become a directional light whose direction is weighted by luminance and solid angle, and they are removed from the map to avoid double counting. Outputs: calibrated map, sun direction and sun illuminance. Acceptance: a uniform map of value 1 gives E ≈ π, and sun plus remainder conserves E.",
    "aiCaveats": [
      "Do not apply sRGB or tone mapping when loading the map; it is linear and tone mapping comes last",
      "Summing rows without the sin θ factor overweights the poles",
      "Half float tops out at 65504: a sun calibrated in cd/m2 overflows, so store the scale separately",
      "Keeping the sun in the map and adding a directional light doubles the energy"
    ]
  },
  "directional-light": {
    "summary": "A light source treated as infinitely far away: every point receives parallel rays from the same direction at the same intensity. It is the usual model for the sun and moon.",
    "technicalExplanation": "The light is defined by a direction, a color and an intensity. Position is irrelevant and there is no inverse-square falloff. At each point the illuminance is E = E⊥ · max(0, n·l), where n is the normal, l the unit vector from the surface toward the light, and E⊥ the illuminance on a plane facing the rays, in lux. Direct sunlight is on the order of 100,000 lux. The ideal model is a delta source: it has no area, casts hard shadows, and a random ray never hits it. For shadows, trace a ray along l or render a shadow map with an orthographic projection.",
    "howItWorks": "1. Normalize l, the vector from the surface to the light. It is the same across the whole scene.\n2. Compute cos = max(0, n·l).\n3. Test for shadow along l.\n4. Multiply the BRDF by E⊥, cos and visibility.\nExample: E⊥ = 100,000 lux with the sun 60° from the zenith gives 50,000 lux on a horizontal floor. For a diffuse surface with albedo 0.5, luminance is 0.5 / π · 50,000 ≈ 7,958 cd/m².",
    "problemsSolved": [
      "How do I light a whole outdoor scene like the sun does, without brightness changing from one side to the other?",
      "How do I make every shadow fall in the same direction?"
    ],
    "whenToUse": [
      "Sun or moon in outdoor scenes.",
      "A key light that must stay uniform across a large set.",
      "Sunlight entering through windows, paired with sky light or indirect lighting."
    ],
    "whenNotToUse": [
      "Bulbs, candles, headlights and other nearby sources, which call for point, spot or area lights.",
      "Diffuse light from an overcast sky, better represented by a sky light or HDRI.",
      "When the wide penumbra of a large source is essential to the look."
    ],
    "advantages": [
      "Low, constant shading cost per pixel, with no distance or attenuation terms.",
      "Simple controls: direction, color and intensity.",
      "Shadows use an orthographic projection, with no perspective distortion from the light camera."
    ],
    "limitations": [
      "A shadow map needs a finite orthographic volume. One map over a large world gives jagged shadows, hence cascades.",
      "The ideal model has zero penumbra. The real sun spans about 0.53°, which gives roughly 9 cm of penumbra 10 m from the occluder.",
      "On its own it leaves back faces and shadowed areas black: sky and indirect light are missing.",
      "Indoors, shadow map or geometry gaps let sunlight leak through walls and ceilings."
    ],
    "applications": [
      "Sun in open-world games.",
      "Architectural visualization with sunlight studies.",
      "Real-time day and night cycles.",
      "Key light in 3D product viewers."
    ],
    "aiBasicPrompt": "Add a directional sun light to my scene. Inputs: direction, color and intensity. Use the same l vector at every point, with no distance attenuation. Acceptance: translating an object without rotating it does not change its diffuse brightness outside shadows.",
    "aiAdvancedPrompt": "Implement a PBR directional light in my renderer. Inputs: azimuth and elevation in degrees, linear color and perpendicular illuminance in lux. Convert the angles into a unit vector l in the same space as the normals. Compute luminance = BRDF · E⊥ · max(0, n·l) · visibility, applying exposure before tone mapping. For shadows, use an orthographic projection fitted to the camera frustum, with cascades for long range, and a configurable bias. Acceptance: a horizontal floor with the sun 60° from the zenith gets half the illuminance of an overhead sun.",
    "aiCaveats": [
      "Check the vector sign: many APIs store the direction from the light into the scene, while shading uses the opposite.",
      "n and l must be in the same space (world or view), otherwise the light rotates with the camera.",
      "Intensity in lux requires matching exposure. A value of 100,000 without it blows the image out to white.",
      "If the engine orients the light by rotation, moving the light object does not change shading. If it uses position and target, as Three.js does, moving only one of them changes the direction; moving both together does not."
    ]
  },
  "analytic-light-types": {
    "summary": "Light sources described by formulas: a point light emits from one point, a spot limits it to a cone, and area lights emit from a surface with size.",
    "technicalExplanation": "An analytic light has a known position, shape and power, so the shader computes its contribution without having to find it in the scene. For a point light, illuminance is E = I·cos(θ)/d², with I in candela and I = Φ/(4π) for a flux Φ in lumens emitted in all directions. A spot multiplies E by an angular factor that goes from 1 inside the inner cone to 0 at the outer one. An area light adds up the whole surface: the specular highlight takes the shape of the source and the penumbra grows with its size. A one-sided diffuse rectangle has luminance L = Φ/(π·A). Far from the source, it behaves almost like a point. Shadows are not free: they need a shadow map or rays.",
    "howItWorks": "1. Compute the vector from the surface to the light and the distance d. 2. Apply 1/d², with a minimum for d and, in real time, a window clamp(1 - (d/r)⁴, 0, 1)² that brings the light to zero at radius r. 3. For a spot, compare the cosine of the angle to the axis with the inner and outer cosines. 4. Multiply by the BRDF and max(n·l, 0). 5. For a rectangle, integrate over the polygon, usually with LTC, or sample points and trace rays. Example: an 800 lm bulb has I = 800/(4π) ≈ 63.7 cd. At 2 m, facing it, E ≈ 15.9 lux. At 4 m, E ≈ 4 lux.",
    "problemsSolved": [
      "How do I light a scene with bulbs, flashlights and windows?",
      "How do I make a glowing panel leave a rectangular reflection on a polished floor?"
    ],
    "whenToUse": [
      "Small sources such as candles and bulbs: point light.",
      "Flashlights, headlights and stage lamps: spot light.",
      "Windows, softboxes and panels where the reflection shape matters: rect or area light."
    ],
    "whenNotToUse": [
      "The sun: use a directional light, with no distance falloff.",
      "A full sky or environment: use HDRI or image-based lighting.",
      "Thousands of small emissive meshes: many-light sampling scales better."
    ],
    "advantages": [
      "Predictable cost per light and per pixel.",
      "Artists control position, color and intensity directly.",
      "Photometric units let you use values from real bulbs."
    ],
    "limitations": [
      "Cost grows with the number of lights per pixel without tiled or clustered culling.",
      "1/d² blows up near the source and needs a minimum distance, in scene units.",
      "In three.js, RectAreaLight casts no shadows and only works with MeshStandardMaterial and MeshPhysicalMaterial.",
      "The radius window removes energy that physics would still deliver."
    ],
    "applications": [
      "Interior lighting in games",
      "Architectural visualization",
      "Flashlights and headlights",
      "Product lighting in 3D configurators"
    ],
    "aiBasicPrompt": "Add a point light, a spot light and a rect light to the scene. Expose position, color, intensity and, for the spot, the inner and outer angles. Acceptance: doubling the distance cuts illuminance to a quarter and nothing is lit outside the outer cone.",
    "aiAdvancedPrompt": "Implement point, spot and rect lights in a shader. Inputs: position, normal, BRDF, flux in lumens, range radius, cone cosines, four rectangle vertices. Use I = Φ/(4π), falloff 1/max(d², 0.0001) in meters, window clamp(1 - (d/r)⁴, 0, 1)², a squared angular factor and LTC for the rectangle. Output: linear radiance before tone mapping. Verify: 800 lm at 2 m at normal incidence gives about 15.9 lux; the contribution is zero for d ≥ r; the rectangle does not emit from its back face.",
    "aiCaveats": [
      "Positions and normal must be in the same space (world or view).",
      "Candela and lux falloff assumes distance in meters. A scene in centimeters is off by a factor of 10000.",
      "Spots compare cosines: the inner cone cosine is larger than the outer one.",
      "In three.js with WebGLRenderer, RectAreaLight requires RectAreaLightUniformsLib.init()."
    ]
  },
  "ltc-area-lights": {
    "summary": "Shades diffuse and specular light from polygonal emitters in real time, without sampling, by warping a cosine lobe to mimic the BRDF.",
    "technicalExplanation": "Shading with a polygonal light means integrating the BRDF over the spherical polygon seen from the point. GGX has no closed form for that. LTC starts from the clamped cosine, which Lambert's formula integrates over polygons, and applies a 3x3 matrix M that stretches and skews it until it resembles the BRDF. The key invariant: integrating the LTC over polygon P equals integrating the cosine over M⁻¹P. Matrices are fitted offline per roughness and view angle and stored in textures. The result is noise free, but the BRDF fit is approximate and there are no shadows, so visibility needs a separate technique. Cost grows with edges and lights per pixel.",
    "howItWorks": "1) Fetch M⁻¹ by roughness and view angle (the reference uses 64x64). 2) Move the vertices into the local frame of the point and multiply by M⁻¹. 3) Clip the polygon to the horizon z = 0. 4) Normalize the vertices and sum per edge: arc angle in radians times the z of the arc normal, all divided by 2π. 5) Scale by radiance, color and the tabulated Fresnel term. Example: a square of side 2, 1 unit above the point, gives 0.554 with identity M (diffuse) and 0.831 with M⁻¹ = diag(2, 2, 1), a tighter lobe.",
    "problemsSolved": [
      "How do I get a rectangular light panel to show the right reflection shape on a glossy floor?",
      "How do I light a scene with a window or a sign in real time without sampling noise?"
    ],
    "whenToUse": [
      "Visible panels, windows, screens and tubes on GGX materials",
      "A few large lights close to glossy surfaces",
      "Architecture and product visualization in WebGL or WebGPU"
    ],
    "whenNotToUse": [
      "Accurate soft shadows are the main effect and you have no separate shadow solution",
      "Hundreds of lights hit the same pixel",
      "The source is small or far away and a point light is enough"
    ],
    "advantages": [
      "No noise and no temporal accumulation",
      "Stretched highlights at grazing angles and a proper response to roughness",
      "Diffuse and specular share the same integration code"
    ],
    "limitations": [
      "No occlusion: light passes through objects unless a shadow system handles it",
      "The fit targets one BRDF; anisotropy or another model needs new tables",
      "Textured lights rely on a prefiltered texture and are only approximate",
      "A low-precision acos causes ringing with bright lights on smooth surfaces"
    ],
    "applications": [
      "Softboxes in product configurators",
      "Windows and fixtures in interior scenes",
      "Screens and neon signs in games",
      "Line and disk lights, through extensions of the method"
    ],
    "aiBasicPrompt": "Implement a rectangular area light with LTC in my PBR shader. Inputs: 4 vertices, radiance, roughness, F0, normal and view direction. Output: diffuse plus specular. Check that the reflection gets sharper as roughness goes down.",
    "aiAdvancedPrompt": "Implement LTC for quad lights with GGX using the tables from the selfshadow/ltc_code repository. Inputs: world-space vertices, N, V, P, roughness, F0 and linear RGB radiance. Follow the reference UV parameterization with its half-texel scale and bias, build the basis with T1 = normalize(V - N·dot(N,V)), clip to the horizon and handle one-sided and two-sided lights. Accept when the diffuse term for a square of side 2 at distance 1, with radiance and albedo 1, is 0.554 and the specular visually matches an unshadowed Monte Carlo render.",
    "aiCaveats": [
      "Mixing world-space vertices with view-space N or V puts the highlight in the wrong place",
      "Reversed vertex winding turns off a one-sided light",
      "Skipping horizon clipping darkens surfaces near the light",
      "Tables from different sources use different parameterization and normalization; do not mix them"
    ]
  },
  "ies-light-profiles": {
    "summary": "Files holding the measured intensity of a luminaire in every direction, used by a renderer to give a light the shape of the real fixture.",
    "technicalExplanation": "An IES file (ANSI/IES LM-63 format) is a text table of intensity in candela per vertical and horizontal angle, measured with a goniophotometer. In type C photometry, the usual one in architecture, vertical angle 0° points down. The renderer treats the source as a point with intensity I(θ, φ): illuminance is E = I(θ, φ) · cos(α) / d², where α is the incidence angle on the surface. Total flux is the integral of I · sin(θ) over θ and φ. On the GPU the table becomes a 1D profile (axial symmetry) or a 2D texture, and the extra cost is one lookup per light per pixel. The profile is a far field measurement, so it loses accuracy very close to large fixtures.",
    "howItWorks": "1) Read the header: multiplying factor, angle counts, photometric type and dimensions. 2) Read the vertical angles, the horizontal angles and the candela values, one horizontal plane at a time. 3) Apply the file factors and resample into a texture. 4) In the shader, move the light to point vector into luminaire local space, get θ and φ and interpolate I. Example: with 800 cd at 30° and 300 cd at 60°, the 45° direction gets 550 cd. With the light 3 m above the floor, the point in that direction has d² = 18 m², so E = 550 · 0.707 / 18 ≈ 21.6 lux.",
    "problemsSolved": [
      "How do I reproduce the light pattern a real fixture throws on a wall?",
      "How can I tell whether the specified fixtures give the room enough light?",
      "Why does my spotlight look like a smooth, fake cone?"
    ],
    "whenToUse": [
      "Architectural and interior visualization with catalog fixtures.",
      "Lighting studies where lux values must match the real product.",
      "Real time scenes that need varied beam shapes without reflector geometry."
    ],
    "whenNotToUse": [
      "Sun, sky or very distant sources, which are not luminaires.",
      "Projecting a colored image or animated pattern, which calls for a gobo or light function.",
      "Linear or panel fixtures seen up close, where the point approximation breaks."
    ],
    "advantages": [
      "Measured beam shape, with lobes and rings that are hard to tune by hand.",
      "Cheap in the shader: one lookup into a small table.",
      "Manufacturers publish the files with their products."
    ],
    "limitations": [
      "It stores no color or directional spectrum: color temperature is set separately.",
      "A point origin gives neither soft shadows nor the look of the fixture body.",
      "The file axis must be aligned with the light axis; a wrong convention rotates or flips the beam."
    ],
    "applications": [
      "Architectural visualization.",
      "Lighting design.",
      "Interiors and street lamps in games.",
      "Animated film and set previsualization."
    ],
    "aiBasicPrompt": "Add IES LM-63 file support to my point light. Read the angles and candela values, interpolate intensity from the direction relative to the light axis and apply 1/d² falloff. Test: at a tabulated angle the value must equal the one in the file.",
    "aiAdvancedPrompt": "Implement IES profiles in the renderer. Input: LM-63 text with TILT=NONE, type C photometry. Handle arbitrary line breaks, the multiplying factor, the ballast factor and the symmetry given by the last horizontal angle (0, 90, 180 or 360°). Reject types A and B and any TILT other than NONE with a clear error. Output: a 2D float texture (θ by φ) and a shader function returning candela in light local space, using scene units in meters. Acceptance: at tabulated angles the relative error stays under 1%, and floor illuminance matches I · cos(α) / d² at three points.",
    "aiCaveats": [
      "Values are candela. Normalizing by the maximum and scaling by the light intensity changes the fixture flux.",
      "Distances in centimeters with a formula in meters put illuminance off by a factor of 10,000.",
      "The file wraps lists across lines: parse tokens, not lines.",
      "Outside the file's vertical angle range intensity is zero; clamping to the last value leaks light upward."
    ]
  },
  "light-functions-gobos": {
    "summary": "Masks projected by the light itself (texture or material) that modulate its intensity to draw windows, foliage, clouds or caustics without modeling the blocker.",
    "technicalExplanation": "The light gets one more factor that depends on the direction or position as seen from it: L = I · attenuation · shadow · M(uv), where M is the mask. For a spot light, uv comes from a perspective projection in light space: u = 0.5 + 0.5·x / (z·tan θ), with θ as the cone half angle. Point lights use a cubemap indexed by direction. Directional lights project in parallel and repeat the texture at a size in meters. A cookie (or gobo) is a texture mask; a light function, in Unreal, is a material that computes M and can animate it. The mask does no occlusion test, so walls still need a shadow map. Cost is one sample per lit pixel, or an extra pass when the material is evaluated outside an atlas.",
    "howItWorks": "1) Transform the surface point into light space. 2) Reject points behind the light (z <= 0). 3) Divide x and y by z·tan θ and remap to 0..1. 4) Sample the mask and multiply that light's contribution. Example: spot with θ = 30° and point (1, 0.5, 4). tan 30° ≈ 0.577, so z·tan θ ≈ 2.309. u = 0.5 + 0.5·1/2.309 ≈ 0.717 and v = 0.5 + 0.5·0.5/2.309 ≈ 0.608. At 4 m the pattern is 2·4·0.577 ≈ 4.62 m wide; at 8 m, twice that.",
    "problemsSolved": [
      "How do I get a window or leaf shadow without modeling the geometry?",
      "How do I project a logo or a drawing with a spotlight in the scene?",
      "How do I fake passing cloud shadows or caustics on the floor?"
    ],
    "whenToUse": [
      "The blocker casting the shadow is off screen or does not exist",
      "Art direction wants to control the shape of the shadow",
      "The pattern has to move, like leaves in the wind or water"
    ],
    "whenNotToUse": [
      "The shadow must react to the shape and position of real objects",
      "You only need a fixture's angular falloff, which an IES profile covers",
      "All lighting must be baked and the engine does not bake this mask"
    ],
    "advantages": [
      "Replaces complex geometry and shadows with a texture read",
      "The artist controls the pattern and can animate it",
      "Affects every surface the light reaches without editing scene materials"
    ],
    "limitations": [
      "Projection ignores occlusion: without a shadow map the pattern goes through walls",
      "Edges have fixed resolution and alias or blur far from the light, where each texel covers more area",
      "In Unreal, light functions are not baked into lightmaps and need a Movable or Stationary light",
      "In Unity URP, area lights do not support cookies"
    ],
    "applications": [
      "Window and blinds light in interiors",
      "Tree canopy in forests",
      "Cloud shadows from a directional light",
      "Stage spotlights with patterns",
      "Caustics in underwater scenes"
    ],
    "aiBasicPrompt": "Add a gobo to a spot light in my scene. Input: a grayscale texture. Project it from the light and multiply only that spot's contribution. Done when the pattern follows the light as it rotates and never shows up behind it.",
    "aiAdvancedPrompt": "Implement cookies for spot, directional and point lights in my renderer. Inputs: world-to-light matrix, cone half angle, 2D texture (spot and directional) or cubemap (point), size in meters and offset for the directional light. Output: factor M in [0,1] that multiplies only that light's radiance, along with its shadow. Handle z <= 0, use mipmaps with stable derivatives and sample in linear space. Check: with θ = 30°, light-space point (1, 0.5, 4) must give uv ≈ (0.717, 0.608), and a white cookie must render identically to no cookie.",
    "aiCaveats": [
      "Mixing up world and light space leaves the pattern still while the light rotates",
      "Using the full cone angle in tan θ instead of the half angle changes the pattern scale",
      "Loading the mask as sRGB when it stores linear transmission darkens the midtones"
    ]
  },
  "emissive-lighting": {
    "summary": "A material that emits its own radiance and looks lit. In rasterization it only changes its own pixels: lighting neighbors takes GI, baking or a helper light.",
    "technicalExplanation": "Emission is the Le term of the rendering equation: Lo = Le + the integral of the BRDF times incoming light. Le is added to the surface color and does not depend on lights or shadows. For that light to reach another surface, some algorithm has to treat the emitter as a source: path tracing, lightmap baking or real-time GI. Plain forward or deferred shading only evaluates declared lights, so an emissive mesh glows while the wall next to it stays dark. For a one-sided diffuse emitter with radiance L and area A, the power is Φ = π · A · L. Doubling the area at fixed L doubles the emitted light. In physical units, L is measured in cd/m² (nits). The halo around it comes from bloom, a post-process that lights nothing.",
    "howItWorks": "1) The material defines an emissive color or texture and an intensity. 2) The shader converts the texture from sRGB to linear and adds color × texture × intensity to the lit result, in an HDR buffer. 3) Bloom and tone mapping bring the value to the screen. 4) GI, if present, gathers that radiance through rays, baking or a cache. Example: a disk of radius 0.5 m at 100 cd/m² lights a facing point 2 m away on its axis with E = π · L · R²/(R² + d²) = π · 100 · 0.25/4.25 ≈ 18.5 lux.",
    "problemsSolved": [
      "How do I make a screen, neon sign or LED look switched on even in the dark?",
      "Why doesn't the object I made glow light up the wall next to it?"
    ],
    "whenToUse": [
      "Screens, signs, visible bulbs, lava and indicators that must look lit",
      "Irregularly shaped light sources in scenes with path tracing, baking or real-time GI",
      "Small glowing details that do not need to light their surroundings"
    ],
    "whenNotToUse": [
      "As the key light of a scene with no GI or baking: use an analytic light",
      "A tiny, very bright emitter that must light the scene with little noise: use an explicit light",
      "When you need sharp shadows and direct control over range and direction"
    ],
    "advantages": [
      "The visible glow is cheap: one addition in the shader",
      "A texture controls which parts emit and in what color",
      "With GI, the mesh shape becomes the shape of the light source"
    ],
    "limitations": [
      "In rasterization without GI it lights no neighbors and casts no shadows",
      "Small, bright emitters cause noise in GI and path tracing",
      "Values above 1 clip in an 8-bit buffer: it needs HDR and tone mapping",
      "Baked light is frozen and does not follow an emitter that changes or moves"
    ],
    "applications": [
      "Panels and screens in game interiors",
      "Neon signs in night scenes",
      "Lava, crystals and magic effects",
      "Visible light fixtures in architectural visualization"
    ],
    "aiBasicPrompt": "Add emission to a PBR material: inputs are a linear color, an optional sRGB emissive texture and an intensity. Output in HDR, added after lighting. Verify that with all lights off the object is still visible and that intensity 0 makes it black.",
    "aiAdvancedPrompt": "Implement an emissive material in an HDR pipeline. Inputs: linear emissiveFactor, sRGB emissiveTexture, emissiveStrength (default 1). Compute color += factor × linear(texture) × strength after lighting and before bloom and tone mapping. State whether the renderer has GI or baking that gathers emission. If it does not, create a helper area or point light with flux Φ = π · A · L. Criteria: the neighboring wall is dark without GI, lit with GI or the helper light, and nothing is clamped to 1 before tone mapping.",
    "aiCaveats": [
      "Emission creates no light in plain rasterization. Bloom only spreads glow across the image",
      "The emissive texture is sRGB. Adding it without linear conversion shifts color and intensity",
      "In glTF the strength is unitless, but its product with factor and texture is in nits. Many engines ignore this: check",
      "A helper light on top of emissive GI counts the same energy twice"
    ]
  },
  "light-portals": {
    "summary": "Rectangles placed over the openings of an interior that steer the path tracer toward the visible sky, cutting noise from outdoor light.",
    "technicalExplanation": "Indoors, the sky only gets in through windows and doors. Directions drawn over the hemisphere or from environment map brightness mostly hit a wall and contribute nothing. A portal is a rectangle in the opening that emits no light: it only says where to sample. For a point drawn uniformly over area A, the solid angle density is pdf = r² / (A · cos θp), where r is the distance and θp the angle to the portal normal. Radiance comes from the environment in that direction, and a shadow ray still tests occlusion. The estimator f · L · cos θ / pdf stays unbiased as long as every lit direction has a nonzero pdf. Uniform portal sampling ignores a concentrated sun in the HDRI. Bitterli et al. (2015) sample in proportion to the environment map inside the opening, using one summed-area table per portal.",
    "howItWorks": "1. Put a rectangle over each opening that lets the sky in. 2. At each shading point, pick a portal and a point on it. 3. Build the direction to that point and convert the area density to solid angle. 4. Look up the environment in that direction and trace the shadow ray. 5. Combine with BSDF sampling through multiple importance sampling. Example: a 1 x 1 m window seen head-on from 4 m covers about 0.0615 sr, or 0.98% of the hemisphere (2π sr). Out of 64 uniform hemisphere directions, only 0.6 go through the window on average. With a portal, all 64 aim at it.",
    "problemsSolved": [
      "Why is my sky-lit interior render still grainy after thousands of samples?",
      "How do I make the renderer aim at the windows instead of wasting rays on walls?"
    ],
    "whenToUse": [
      "Interiors with small openings lit by a sky or HDRI in a path tracer.",
      "Lightmap baking of rooms where outdoor light dominates the noise.",
      "Scenes with a few openings that are roughly flat and rectangular."
    ],
    "whenNotToUse": [
      "Outdoor scenes, where the sky already fills most of the hemisphere.",
      "Rooms lit mainly by indoor lamps.",
      "Real-time rasterization with no stochastic sky sampling."
    ],
    "advantages": [
      "Less noise at the same sample count in interiors.",
      "The result stays unbiased when the densities are correct.",
      "Simple setup: one rectangle per opening."
    ],
    "limitations": [
      "Each sample costs more, and the gain vanishes if the portal fills much of the visible field.",
      "A portal smaller than its opening, or a missing one, leaves directions poorly sampled; if only portals sample the sky, light goes missing.",
      "Sampling the rectangle uniformly stays noisy with a small, very bright sun in the HDRI.",
      "It does not reduce noise from difficult multi-bounce paths between interior surfaces."
    ],
    "applications": [
      "Architectural visualization of daylit interiors.",
      "Offline rendering of film scenes inside houses and rooms.",
      "Global illumination baking for game environments.",
      "Daylight studies with path tracing."
    ],
    "aiBasicPrompt": "Add light portals to this path tracer. Input: a list of window rectangles (center, two axes in meters, inward normal). Output: portal-based sky sampling with a solid angle pdf. Check that the mean image matches the version without portals.",
    "aiAdvancedPrompt": "Implement portal sampling for environment light. Inputs: HDRI map, world-space rectangles (corner, u and v edges in meters, normal), shading point. Pick a portal with probability proportional to its estimated solid angle, draw a point, compute pdf = P(portal) · r² / (A · cos θp) and add the densities of every portal the direction crosses. Combine with BSDF sampling using MIS. Parameters: sample count and a portals on/off switch. Accept if the means of both modes differ by less than 1% at high sample counts and RMSE with portals is lower at equal time.",
    "aiCaveats": [
      "Convert the area pdf to solid angle; without r² / cos θp the image comes out too dark or too bright.",
      "Sum the pdfs of portals that overlap in the same direction, or MIS weights the energy wrong.",
      "Keep portals and scene in the same space and units, and reject samples when the point is on the outer side of the portal.",
      "A portal does not replace the shadow ray: frames, curtains and glass still affect visibility."
    ]
  },
  "practical-lights": {
    "summary": "Light sources visible in the frame, such as lamps, candles and screens, that belong to the set and justify or produce the lighting of a scene.",
    "technicalExplanation": "A practical light exists inside the story world and appears on screen. In 3D it usually has two parts: geometry with an emissive material, which shows the glow, and an analytic light (point, spot or area) that lights the surroundings. Without global illumination that handles emissives, the mesh glows but does not light its neighbors. For an isotropic point source, I = Φ / (4π), with Φ in lumens and I in candela. Illuminance is E = I·cos(θ) / d², so doubling the distance leaves a quarter of the light. Extra off-screen lights can reinforce the effect if they keep the same direction and color.",
    "howItWorks": "1. Place the visible object (lamp, candle, monitor). 2. Give the bulb an emissive material. 3. Put an analytic light inside or next to it, with the same color. 4. Set the intensity: an isotropic 800 lm source gives 800 / (4π) ≈ 63.7 cd, or about 15.9 lux on a surface facing it at 2 m. 5. Adjust shadows so the shade does not block light by mistake. 6. Set exposure so the bulb does not clip and the room stays readable.",
    "problemsSolved": [
      "How do I make room lighting look like it comes from objects the audience can see?",
      "Why does my lamp glow on screen but not light the table?",
      "How do I add focal points and depth to a night scene?"
    ],
    "whenToUse": [
      "Interiors and night scenes with lamps, candles, signs or screens",
      "Games and architectural visualization where the player or viewer looks for the light source",
      "When the camera moves a lot and off-screen fixtures would show up"
    ],
    "whenNotToUse": [
      "Daytime exteriors, where sun and sky dominate and a lamp barely registers",
      "Scenes with hundreds of small fixtures and no budget for culling or many-light sampling",
      "When a bright source in frame pulls attention from the subject"
    ],
    "advantages": [
      "Viewers can see where the light comes from",
      "Creates depth, color contrast and focal points",
      "One object serves as both set dressing and light source"
    ],
    "limitations": [
      "An emissive material alone gives no direct light in renderers without global illumination",
      "A point light inside a closed shade is blocked by its own mesh if that mesh casts shadows",
      "Each shadowed light costs shadow maps; a point light may need six faces",
      "The visible bulb clips easily when exposure is set for the room"
    ],
    "applications": [
      "Film and video",
      "Interior scenes in games",
      "Architectural visualization",
      "3D animation",
      "Product photography in a set"
    ],
    "aiBasicPrompt": "Add a practical light to this 3D lamp: an emissive material on the bulb and a point light at the same position and color. Input: bulb position and luminous flux in lumens. Check that the table receives light and that switching the lamp off turns both off.",
    "aiAdvancedPrompt": "Implement a practical light component. Inputs: bulb node, luminous flux in lumens, color temperature in kelvin, range and a shadow flag. Outputs: an emissive material and an analytic light driven by a single 0 to 1 dimmer. Convert lumens to candela with I = Φ / (4π) for an isotropic source and use 1/d² falloff. Exclude the bulb mesh and translucent shade from shadow casting when they block the light. Acceptance: at 800 lm, illuminance on a surface facing the lamp at 2 m is ≈ 15.9 lux, and at dimmer 0 the scene gets no contribution.",
    "aiCaveats": [
      "Check the intensity unit: candela, lumens and unitless values give very different results",
      "1/d² falloff depends on scene scale; the lux figure assumes meters",
      "Raising emissive strength to light more clips the bulb and can add noise to global illumination",
      "Combine emissive and analytic light with care: if the engine already lights from emissives, energy is counted twice"
    ]
  },
  "motivated-lighting": {
    "summary": "Lighting a scene so the light seems to come from a believable source in its world, such as a window, a lamp or a screen, even when a hidden fixture does the actual work.",
    "technicalExplanation": "Viewers infer the source from direction, color, quality (hard or soft) and change over time. Motivated lighting copies those cues from a source the scene shows or implies and leaves intensity free to serve exposure and contrast. The visible source is the motivation; the light that shapes the face can be another one, larger or out of frame. In a 3D engine the direction is L = normalize(P_source - P_subject), and a point light delivers E = I / d² (I in candela, d in meters, E in lux, at normal incidence). The hidden light can therefore sit farther along the same line as long as I grows with d². Being consistent does not require physical realism: the ratio between the hidden light and the source is an artistic choice.",
    "howItWorks": "1. Pick the source that justifies the light: window, lamp, fire, screen or something off frame. 2. Note its direction, color, hardness and flicker. 3. Place the key light in the same direction as seen from the subject. 4. Match the color temperature and set the apparent size to get the hardness. 5. Set intensity for exposure. Example: a 100 cd lamp 2 m away gives 25 lux on the face. To reach 100 lux with a fixture 4 m away on the same line, use 100 × 4² = 1600 cd. Since the fixture sits behind the lamp, exclude the lamp mesh from the fixture's shadows or shift the fixture a few degrees. 6. Toggle the hidden light and compare: it should reinforce the lamp without adding a second shadow in another direction.",
    "problemsSolved": [
      "How do I expose a face well without the light looking like it came from a studio?",
      "Why is the lamp in my 3D scene on, yet it barely lights the character unless the bulb blows out?",
      "How do I show where light comes from when the source is off frame?"
    ],
    "whenToUse": [
      "Narrative scenes, cinematics and games where the environment should feel lived in",
      "When the visible source is too weak to expose the subject",
      "To keep direction and color continuity across shots of one scene"
    ],
    "whenNotToUse": [
      "Technical or product views where even reading of shape matters more than where light comes from",
      "Openly theatrical or graphic styles that want unexplained light",
      "Real illuminance simulation, where hidden lights falsify the result"
    ],
    "advantages": [
      "Gives control over exposure and contrast while staying plausible",
      "Guides the eye and conveys time, place and mood through light",
      "Provides a clear test for keeping or cutting each light"
    ],
    "limitations": [
      "A hidden light far off the source direction creates shadows and specular highlights that give the trick away",
      "Extra shadow-casting lights raise per-frame cost in real time",
      "A hidden light without correct occlusion passes through walls into neighboring rooms",
      "With a free game camera, the hidden light can show up in reflections or stop making sense from another angle"
    ],
    "applications": [
      "Film and television",
      "Game cinematics and cutscenes",
      "Level lighting that guides the player",
      "3D animation and architectural visualization"
    ],
    "aiBasicPrompt": "Light the scene with motivated lighting. Input: positions of the subject and the visible sources. Output: a list of lights with position, color, intensity and the source that justifies each one. The key light must stay within 15 degrees of the source direction.",
    "aiAdvancedPrompt": "Build a motivated lighting rig for one shot in a 3D engine. Inputs: subject and camera positions, in-scene sources (position, color temperature in K, intensity in candela) and target contrast ratio. For each light return type, position, size, candela, color, shadows on or off and the source that motivates it. Compute candela with I = E × d² and report E in lux. Verify: angle between key light and source up to 15 degrees as seen from the subject, color temperature difference up to 300 K, no shadow pointing where no source exists and no leaking through walls.",
    "aiCaveats": [
      "Measure the angle in one coordinate space (world) and from the subject, not from the scene origin",
      "Check engine units: candela, lumens and unitless values change the number, and a centimeter scene changes d²",
      "I = E × d² holds for a point source at normal incidence; nearby area lights and tilted surfaces deviate from it",
      "The 15 degree and 300 K limits in the prompts are working criteria, not an industry standard"
    ]
  },
  "three-point-lighting": {
    "summary": "A three-light setup: the key shapes the form, the fill controls the shadows and the back light separates the subject from the background.",
    "technicalExplanation": "Each light has one job. The key is the strongest light on the front of the subject and sets the direction and main shadows. The fill comes from the side of the camera opposite the key and lifts the dark areas. The back light, or rim, sits behind and draws an outline. The main control is the key-to-fill ratio measured at the subject: 2:1 is soft (1 stop), 8:1 is dramatic (3 stops), with stops = log2(ratio). For point-like lights, illuminance follows E = I / d², so what counts is the light that reaches the subject rather than the number on the light's panel. Treat it as a starting point: a scene may call for fewer or more sources.",
    "howItWorks": "1. Lock the camera and subject. 2. Place the key 15 to 45 degrees to one side of the camera and 15 to 45 degrees above it. Tune it with the others off. 3. Add the fill on the opposite side, lower than the key, and set it by ratio. 4. Put the back light behind and above until the outline shows. Example: the key delivers 100 lux and the ratio is 4:1, so the fill must deliver 25 lux. At 3 m that takes I = 25 × 3² = 225 cd. A key at 2 m takes 100 × 2² = 400 cd.",
    "problemsSolved": [
      "How do I show the volume of a character or product that looks flat?",
      "How do I stop the subject from blending into a dark background?",
      "How do I brighten the shadow side without losing the shape?"
    ],
    "whenToUse": [
      "Portraits, interviews and character or product showcases",
      "A starting point for lighting a studio scene in 3D",
      "Cutscenes and selection screens with a controlled camera"
    ],
    "whenNotToUse": [
      "Open environments with a free camera, where the setup stops making sense from behind",
      "Scenes that must look lit only by the sources visible in the set",
      "Low-key silhouette or single-source looks"
    ],
    "advantages": [
      "Splits form, contrast and outline into three separate controls",
      "Needs few lights in real time",
      "Easy to repeat across shots and assets"
    ],
    "limitations": [
      "The setup is built for one camera: when you orbit, the back light can become a front light",
      "Each shadow-casting light adds shadow map passes; a shadowed point light may need six faces",
      "Too much fill flattens the image",
      "Without light linking, the back light also hits the floor and background"
    ],
    "applications": [
      "Portrait photography and video",
      "3D model turntables",
      "Product visualization",
      "Character close-ups in games and animation"
    ],
    "aiBasicPrompt": "Set up three-point lighting for the subject at the origin as seen by the current camera: key, shadowless fill and back light. Expose the key-to-fill ratio (default 4:1) and provide captures of each light on its own.",
    "aiAdvancedPrompt": "Implement a three-point rig. Inputs: subject position and radius, camera position, key illuminance at the subject, key-to-fill ratio and back light factor. Outputs: position and intensity of each light, with the key at 30 degrees azimuth and 30 degrees elevation, the fill on the opposite side and lower, the back light behind and above. Compute I = E × d² for point lights and cast shadows from the key only. Acceptance: measuring each light alone on the subject, unoccluded and facing it, the resulting ratio is within 5% of the requested one.",
    "aiCaveats": [
      "Key-to-fill and (key + fill)-to-fill are different ratio conventions; state which one you use",
      "Intensity units differ by light type and engine (candela, lumen, lux); a directional light does not fall off with distance",
      "Place the lights relative to the camera and subject, not along fixed world axes",
      "Ambient or HDRI light adds to the fill and changes the measured ratio"
    ]
  },
  "rim-light": {
    "summary": "A thin bright edge that separates an object from its background. It comes from a real light placed behind it or from a view-angle term in the shader.",
    "technicalExplanation": "In photography, a rim light is a source behind the subject. It shows only where the surface is seen nearly edge-on and still receives that light, so it depends on where the light, camera and object are, and on shadows. In a shader, the usual term is rim = pow(1 - saturate(dot(N, V)), p) * color * mask, added to the output. N is the normal, V points from the surface to the camera and p sets the width. This term has no idea where the light is: it glows in shadow, lights nothing nearby and does not conserve energy. To make it behave like backlight, multiply it by a direction, shadow or environment factor. Team Fortress 2 combines broad Phong lobes from scene lights, masked by (1 - N·V)^4, with an extra ambient-driven term on upward-facing normals.",
    "howItWorks": "1. Bring N and V into the same space and normalize both.\n2. Compute f = 1 - saturate(dot(N, V)).\n3. Raise it to p. With p = 4: facing the camera (N·V = 1) gives 0; at 60° (N·V = 0.5) it gives 0.0625; at N·V = 0.2 it gives 0.41; on the silhouette (N·V = 0) it gives 1.\n4. If the glow should come from one side, multiply by saturate(dot(N, Lrim)), where Lrim points from the surface to the light.\n5. Multiply by color, intensity and mask, then add in HDR before tone mapping.",
    "problemsSolved": [
      "How do I make a dark character stand out against an equally dark background?",
      "How can I make an object's edge glow when selected without adding another light to the scene?"
    ],
    "whenToUse": [
      "Silhouette readability in games, so characters and items stay visible on busy backgrounds.",
      "Stylized or toon looks where a bright edge is part of the art direction.",
      "Portraits and 3D shots with a light behind the subject to separate depth planes."
    ],
    "whenNotToUse": [
      "Photorealistic renders where every highlight needs a visible or plausible source.",
      "Outlines of constant pixel width: use an outline pass.",
      "Flat-faced objects such as crates, where each face lights up or stays dark almost as a whole."
    ],
    "advantages": [
      "Costs one dot product and one power per pixel, with no extra light or shadow map.",
      "Exponent, color and mask give artists direct control of the edge.",
      "Follows the camera and works with animated meshes."
    ],
    "limitations": [
      "Floors and walls seen at grazing angles light up as if they were edges.",
      "Width changes with curvature. On a sphere with p = 4, the term exceeds 0.5 only beyond 98.7% of the radius and may alias.",
      "Without a shadow or occlusion mask, cavities and interior areas glow.",
      "A world-space N with a view-space V gives a glow that slides when the camera turns."
    ],
    "applications": [
      "Character readability in action games.",
      "Highlighting selected or interactive objects.",
      "Portrait lighting and character lighting in animation.",
      "Showing a dark product against a dark backdrop."
    ],
    "aiBasicPrompt": "Add rim light to my material: rim = pow(1 - saturate(dot(N, V)), power) * color * intensity, with N and V normalized in the same space. Expose power, color and intensity. Acceptance: zero at the center of a sphere, maximum on the silhouette.",
    "aiAdvancedPrompt": "Implement a rim term in the fragment shader. Inputs: normal-mapped normal, surface-to-camera vector, surface-to-rim-light direction, mask texture, linear-space color, intensity and exponent. Compute pow(1 - saturate(dot(N, V)), p) * saturate(dot(N, L)) * mask * color * intensity and add it in HDR before tone mapping. Keep N, V and L in the same space. Output: the shader snippet and a rim-only debug view. Acceptance: on a sphere the center is zero, the side away from L stays dark, and orbiting the camera keeps the glow on the edge facing L.",
    "aiCaveats": [
      "A node or function named Fresnel only gives the angular weight. Physical reflectance depends on the material and BRDF.",
      "Without saturate, a negative N·V from a normal map pushes the base above 1 and blows out the glow. If rounding pushes N·V above 1, the base goes negative and pow is undefined in GLSL.",
      "With a perspective camera, V changes per pixel. Using the fixed camera direction shifts the edge near the sides of the screen."
    ]
  },
  "bounce-card-fill-light": {
    "summary": "Soft light from a reflector or a weak source that lifts the shadows cast by the key. The key to fill ratio sets the contrast.",
    "technicalExplanation": "Fill adds light to the side the key does not reach. The key:fill ratio compares the two illuminances on the subject, and each stop doubles it: 2:1 is 1 stop, 4:1 is 2, 8:1 is 3. Another convention, (key+fill):fill, compares the lit side with the shadow side: key 4 and fill 1 give 4:1 in the first and 5:1 in the second. Always state which one you use. A reflector emits no light of its own. For a round diffuse card of radius r, facing the point, on its axis at distance d, E_fill = E_card · ρ · r²/(r² + d²), where ρ is the albedo and E_card the illuminance reaching the card. A larger or closer card fills more.",
    "howItWorks": "1. Place the key and measure its illuminance on the subject with other lights off. 2. Pick a ratio: around 2:1 for an open look, 4:1 to 8:1 for a dramatic one. 3. Put the card on the shadow side, angled to catch the key and return it to the subject. 4. Adjust card distance, size or color until the ratio matches. Example: the key gives 1000 lux on both subject and card (E_card), ρ = 0.8 and r = 0.5 m. At 0.5 m the fill is 400 lux and the ratio 2.5:1. At 1 m it drops to 160 lux and 6.25:1.",
    "problemsSolved": [
      "How do I brighten the dark side of a face without losing its shape?",
      "How do I control the contrast of my scene without touching the main light?",
      "Why are the shadows in my render black and empty?"
    ],
    "whenToUse": [
      "Portraits, products and characters whose key leaves shadows too dense.",
      "Cinematics where contrast must be tuned shot by shot.",
      "Scenes with little or no indirect lighting that need art directed fill."
    ],
    "whenNotToUse": [
      "When indirect light or the sky already give the ratio you want.",
      "Silhouette or noir looks where the shadow should close.",
      "When the key is weak or misses the card position: there is nothing to bounce."
    ],
    "advantages": [
      "Controls contrast without changing the direction or intensity of the key.",
      "The card inherits the color and variation of the key, so the fill stays consistent with it.",
      "As a broad source it casts very soft shadows of its own."
    ],
    "limitations": [
      "A shadowless direct fill passes through geometry and brightens cavities that should stay dark.",
      "In a path tracer the card is an indirect source: few samples give noise, and with no diffuse bounce it contributes nothing.",
      "The measured ratio holds for one point. It changes when the subject moves relative to the card.",
      "A strong frontal fill flattens the shape and adds a second highlight to eyes and polished surfaces."
    ],
    "applications": [
      "Portrait and product photography",
      "Character lighting in cinematics",
      "Lookdev in offline rendering",
      "Interview video"
    ],
    "aiBasicPrompt": "Add a soft fill light on the side opposite the key. Inputs: scene, key and target key:fill ratio (default 4:1). Output: a large area light, with the key unchanged. Check: fill illuminance on the subject equals the key divided by the ratio, within 10%.",
    "aiAdvancedPrompt": "Build the fill for a subject with a bounce card. Inputs: key position and intensity, subject position, card albedo (0 to 1), size and target key:fill ratio. Create a diffuse plane on the shadow side, oriented to receive the key and reflect it onto the subject. Render separate passes: direct key only and card bounce only, both in linear values with no tone mapping. Compute the luminance ratio on a point of equal albedo and adjust distance or size until it is within 10% of the target. Outputs: card transform, measured ratio and stops, and the convention used.",
    "aiCaveats": [
      "State whether the ratio is key:fill or (key+fill):fill; mixing them gets the contrast wrong.",
      "Measure in linear space, before auto exposure and tone mapping; sRGB screenshot values do not give the ratio.",
      "Do not add a fill light to replace the card and keep the card too: the fill is counted twice.",
      "The r²/(r² + d²) formula holds only for a parallel, on axis diffuse disk; a tilted card delivers less."
    ]
  },
  "color-temperature": {
    "summary": "Describes the tint of a light by the temperature, in kelvin, of a blackbody with the same or closest color: low values look orange, high values bluish.",
    "technicalExplanation": "A blackbody emits a spectrum that depends only on its temperature T, given by Planck's law. The peak follows Wien: λ ≈ 2898/T µm. As T changes, the chromaticity traces a curve called the Planckian locus. Lights off the curve, such as LEDs, get a correlated color temperature (CCT): that of the nearest point on the locus. The distance to the curve, Duv, measures the green or magenta shift, and the CIE treats CCT as meaningful only up to about 0.05. Kelvin steps do not look even to the eye. The mired, M = 1,000,000/T, comes much closer to uniform steps. In a renderer, CCT sets chromaticity only; intensity is separate.",
    "howItWorks": "1) Pick T, say 2700 K. 2) Get x and y on the locus, either by integrating Planck's law against the CIE color matching functions or with the Kim spline (1667 to 25000 K). 3) Convert xyY with Y = 1 to linear RGB in the working space. 4) Clip negatives, normalize and multiply by intensity. In mireds, 2700 K is 370.4 and 3200 K is 312.5, a gap of 57.9. Going from 5600 K to 6100 K, the same 500 K, moves only 15 mireds.",
    "problemsSolved": [
      "How do I make candlelight look warm and an overcast sky look cool without guessing RGB values?",
      "How do I set up virtual lamps with the same number printed on real bulb packaging?",
      "How do I animate evening light without visible color jumps?"
    ],
    "whenToUse": [
      "Lights that mimic real sources: bulbs, flames, sun and sky.",
      "Day and night cycles and lighting controls for artists.",
      "White balance of a virtual camera or a photo."
    ],
    "whenNotToUse": [
      "Saturated lights such as neon, sirens or magic effects: set RGB directly, since the locus never reaches those colors.",
      "When object color rendition matters: CCT says nothing about the spectrum, so use spectral data."
    ],
    "advantages": [
      "A single number that matches lamp and camera specifications.",
      "Keeps lights within a plausible range of whites.",
      "The conversion is cheap and can be baked into a table."
    ],
    "limitations": [
      "Two sources with the same CCT can differ in spectrum and Duv and render objects differently.",
      "A 6500 K blackbody does not match D65, the sRGB white: it sits slightly off, with a faint tint.",
      "At low temperatures the color leaves the sRGB gamut and the negative channel has to be clipped.",
      "On screen the result depends on white balance and tone mapping, so 2700 K can look neutral after adaptation."
    ],
    "applications": [
      "Interior lighting in architectural visualization.",
      "Sun and sky in games with a day cycle.",
      "Fire, embers and glowing metal.",
      "White balance correction in photo and video."
    ],
    "aiBasicPrompt": "Write a function that takes a temperature in kelvin (1667 to 25000) and returns a linear sRGB color using the Kim spline of the Planckian locus. Test: 2700 K must give r > g > b and 6500 K must be nearly white.",
    "aiAdvancedPrompt": "Implement color temperature lights in my renderer. Inputs: T in kelvin (1667 to 25000), intensity in a photometric unit and a linear RGB filter. Compute xy with the Kim spline, convert to linear RGB in the working space, clip negatives and normalize by luminance (Y = 1) so that changing T does not change brightness. Interpolate animations in mireds (1e6/T). Apply the conversion before tone mapping, never to gamma encoded values. Acceptance: luminance varies by less than 1% between 3000 and 10000 K.",
    "aiCaveats": [
      "Convert to linear RGB; applying the color in encoded sRGB shifts both tint and energy.",
      "Normalizing by the largest channel changes luminance with T; normalize by Y when intensity is photometric.",
      "The Kim spline is valid from 1667 to 25000 K; outside that range it extrapolates into nonsense.",
      "Warm and cool name the appearance: 1800 K is the warm light and is physically the colder emitter."
    ]
  },
  "clustered-shading": {
    "summary": "Splits the view frustum into 3D cells, each with its own light list, so every pixel evaluates only the lights that can reach it.",
    "technicalExplanation": "Naive shading costs pixels × lights. This technique cuts the view frustum into a grid: screen tiles in x and y, plus depth slices. Each cell (cluster) stores the indices of lights whose volume of influence intersects it. The shader finds the pixel's cluster and loops over that list only. Cost becomes pixels × lights per cluster, plus light assignment. Slices are usually exponential, z(k) = near × (far/near)^(k/N), so nearby cells do not become too elongated. In forward rendering the list is read while drawing geometry, which supports transparency and MSAA. In deferred it is read in the pass that consumes the G-buffer. Every light needs a finite range.",
    "howItWorks": "1. Choose a grid, for example 16 × 9 × 24 = 3456 clusters. 2. On the CPU or in a compute shader, test each light volume against the cluster bounds in view space. 3. Write a compact index list and an (offset, count) pair per cluster. 4. In the fragment shader, get x and y from the screen position and the slice from k = floor(N × ln(z/near) / ln(far/near)). With near = 0.1, far = 100, N = 24 and z = 5, k = 13, a slice spanning 4.22 to 5.62. At 1920 × 1080, pixel (960, 540) falls in x = 8, y = 4, index 8 + 16×4 + 144×13 = 1944. 5. Accumulate only the lights in that list.",
    "problemsSolved": [
      "How can I put hundreds of dynamic lights in a scene without tanking the frame rate?",
      "How do I light glass and particles with many lights when deferred handles transparency poorly?",
      "Why do my per-tile light lists blow up where there is a large depth jump?"
    ],
    "whenToUse": [
      "Scenes with many local lights of limited range",
      "A forward renderer that needs MSAA or transparency with many lights",
      "Views with a wide depth range, where 2D tiles collect too many lights"
    ],
    "whenNotToUse": [
      "Scenes with few lights, where a plain loop is cheaper",
      "Lighting dominated by directional or ambient light, which touches every cluster",
      "Targets with no compute shaders and no CPU budget to rebuild lists each frame"
    ],
    "advantages": [
      "Tighter lists than 2D tiles at depth discontinuities",
      "The same structure serves forward and deferred",
      "The grid covers the visible volume, so transparent surfaces can query the lists too"
    ],
    "limitations": [
      "Lights with a large radius land in many clusters and erase the gain",
      "Shadows stay expensive: the technique selects lights, but each shadowed light still needs its shadow map",
      "Fixed-size buffers overflow in dense areas and lights vanish in visible blocks",
      "Cutting a light at its radius breaks the physical 1/d² falloff; without a smooth window an edge shows"
    ],
    "applications": [
      "Games with many dynamic lights",
      "Night city scenes and interiors full of fixtures",
      "Forward VR renderers using MSAA",
      "Assigning decals and reflection probes through the same grid"
    ],
    "aiBasicPrompt": "Implement clustered forward shading for point lights. Inputs: camera and a list of lights with position, color and radius. Output: a lit image using a 16×9×24 grid. Check: the image must match the one produced by looping over all lights.",
    "aiAdvancedPrompt": "Implement clustered shading in WebGPU. Inputs: lights (view-space position, radius, color), near, far, resolution and grid dimensions. A compute shader runs a sphere versus AABB test per cluster and writes indices to a storage buffer, with an (offset, count) pair per cluster and an overflow counter. The fragment shader uses exponential slices, k = floor(N × ln(z/near) / ln(far/near)), and a smooth window that brings each light to zero at its radius. Checks: negligible difference from the full loop, zero overflow, and a debug heatmap of lights per cluster. Rebuild the AABBs when projection or resolution changes.",
    "aiCaveats": [
      "Check that lights and AABBs share one space; under the OpenGL convention, used by Three.js, visible view-space z is negative",
      "Slicing needs linear view-space depth, never the nonlinear depth buffer value",
      "Verify the screen y origin, which differs between WebGPU and WebGL",
      "Handle index list overflow with a counter and an explicit cap"
    ]
  },
  "tiled-lighting": {
    "summary": "Splits the screen into blocks of pixels and builds, for each block, a list of the lights that reach it. Each pixel evaluates only the lights on its list.",
    "technicalExplanation": "Without culling, lighting cost grows as pixels × lights. The technique cuts the screen into tiles (16×16 pixels is common) and tests each light volume against each tile frustum. Cost becomes tiles × lights for culling, plus the sum over pixels of the lights listed in their tile. The test must be conservative: keeping an extra light only costs time, while dropping one that reaches the tile leaves visible blocks. Each light needs a finite range. The tile's minimum and maximum depth, read from the depth buffer, shortens the frustum. It works with deferred shading (tiled deferred) and with forward shading after a depth pre-pass (Forward+).",
    "howItWorks": "1) Render depth (depth pre-pass or G-buffer). 2) In a compute shader, reduce each tile's depth to zMin and zMax. 3) Build the tile frustum. 4) Test every light sphere against it and write the accepted indices to a buffer. 5) During shading, a pixel finds its tile with floor(x/16), floor(y/16) and loops over that list only. Example: 1920×1080 gives 120×68 = 8160 tiles. With 1000 lights that is 8.16 million tests. At an average of 20 lights per tile, shading does about 41 million evaluations instead of 2.07 billion.",
    "problemsSolved": [
      "How can a scene have hundreds of dynamic lights without wrecking the frame rate?",
      "Why does every pixel compute lights that never reach it?",
      "How can forward rendering handle many lights and keep MSAA?"
    ],
    "whenToUse": [
      "Scenes with tens to thousands of point or spot lights with limited range",
      "Pipelines with compute shaders that already have a depth pre-pass or G-buffer",
      "Forward renderers with MSAA or varied materials that need many lights"
    ],
    "whenNotToUse": [
      "Scenes with few lights, where the culling pass costs more than it saves",
      "Lights that cover the whole screen, since they land in every list",
      "Views with many depth discontinuities and many lights, where clustered shading culls better"
    ],
    "advantages": [
      "Per-pixel cost follows nearby lights, while the scene total mostly affects culling",
      "Works with both deferred and forward",
      "Culling runs in parallel on the GPU, one tile per thread group"
    ],
    "limitations": [
      "A tile with a near object and a far background has a wide zMin to zMax range and accepts lights in the empty gap",
      "Transparent surfaces are missing from opaque depth and need a second list or a frustum without the zMin bound",
      "Simple implementations give each tile a fixed list capacity, and overflow drops lights in blocks",
      "The sphere against planes test lets false positives through near frustum corners"
    ],
    "applications": [
      "Games with many street lamps, muzzle flashes, sparks and dynamic bulbs",
      "Night city scenes and interiors with many local sources",
      "Forward+ for transparent materials lit by many lights",
      "Interactive architectural visualization with many fixtures"
    ],
    "aiBasicPrompt": "Implement tiled light culling with 16×16 tiles. Inputs: depth buffer, projection matrix and lights (view-space position, radius). Output: a list of light indices per tile. Check that the image matches the loop over all lights.",
    "aiAdvancedPrompt": "Implement Forward+ with a depth pre-pass, a culling compute shader and shading that reads the tile list. Inputs: depth, inverse projection matrix, light buffer (view-space position, radius, color), tileSize=16 and maxLightsPerTile. Outputs: count and indices per tile, plus a lights-per-tile heatmap. Compute zMin and zMax per tile, test spheres against the frustum planes and handle transparents with a range that starts at the near plane. Acceptance: per-pixel difference against brute force below 1/255 when no tile overflows, and a visible counter of overflowed tiles.",
    "aiCaveats": [
      "Light positions and tile planes must be in the same space; mixing world and view space drops lights in blocks",
      "Convert zMin and zMax to linear view-space depth before comparing them with lights; in reversed-Z, the smallest buffer value is the farthest point",
      "Attenuation must reach zero at the culling radius, or square edges appear",
      "Recreate the list buffers when resolution changes and release the old ones"
    ]
  },
  "many-light-sampling": {
    "summary": "Organizes thousands of lights in a tree and evaluates or samples only those that matter most at each point, at a cost that grows far slower than the light count.",
    "technicalExplanation": "Summing every light costs O(N) per shading point, plus one shadow ray each. A light tree groups emitters and stores total power, a bounding box and an orientation cone in each node. That is enough to estimate what a group can contribute, usually something like power × cosine / d². Lightcuts picks a cut through the tree and replaces each group with a representative light, refining until an error limit is met. A stochastic light BVH walks down the tree, picks a child in proportion to its importance and divides the contribution by the probability: estimator = f(light) / p(light). The mean is the correct sum as long as every contributing light has p > 0. The error shows up as noise.",
    "howItWorks": "1. Build a binary tree with the lights as leaves, grouping by position and orientation. 2. At each node, add up power and merge boxes and cones. 3. At the shading point, compute the importance of both children. Example: the left one has power 80 at distance 4 (80/16 = 5) and the right one power 40 at distance 2 (40/4 = 10), so P left = 1/3. 4. With u = 0.6, go right and rescale: u = (0.6 - 1/3) / (2/3) = 0.4. 5. Repeat down to a leaf, multiplying the probabilities. If the next level gives the left child 0.6, p = 2/3 × 0.6 = 0.4. 6. Trace a shadow ray to that light only and divide the result by p. The lightcuts variant refines the node with the largest error bound until it drops below 2% of the estimated total.",
    "problemsSolved": [
      "How do I light a scene with thousands of lights without testing all of them at every pixel?",
      "Why does my path tracer get so noisy when the scene has many small lamps?"
    ],
    "whenToUse": [
      "Scenes with hundreds or thousands of emitters, such as night cities or emissive meshes",
      "Path tracing where uniform or power-only light picking is too noisy",
      "Shadowed lights where the visibility ray dominates the cost"
    ],
    "whenNotToUse": [
      "A handful of lights, where a plain loop is cheaper and noise-free",
      "Rasterization with finite-range unshadowed lights, where clustered or tiled shading is enough",
      "Low sample count images with no denoiser or temporal accumulation"
    ],
    "advantages": [
      "Cost per sample grows close to log N in a balanced tree",
      "Accounts for distance and orientation at the point, which a power-only table ignores",
      "Handles points, spheres and emissive triangles in one structure"
    ],
    "limitations": [
      "Importance ignores visibility: a strong light behind a wall keeps being picked and wastes the ray",
      "Moving lights require refitting or rebuilding the tree, and refitting loosens the boxes over time",
      "Near or inside a cluster box, d approaches zero. Without a floor on d² in scene units, importance blows up",
      "Lightcuts reuses one representative across the whole image and needs error bounds specific to each light and material type"
    ],
    "applications": [
      "Offline rendering of production scenes with many lamps",
      "Emissive meshes with thousands of triangles in path tracers",
      "Virtual point lights (VPLs) to approximate indirect lighting",
      "Generating initial candidates for ReSTIR"
    ],
    "aiBasicPrompt": "Implement a light BVH for point lights. Input: a list of {position, power} and a shading point. Output: the index of one light and its probability, using a single random number. Check that the probabilities of all leaves sum to 1.",
    "aiAdvancedPrompt": "Implement many-light sampling with a light tree in a path tracer. Inputs: emitters with position, power and orientation cone (axis, theta_o, theta_e), shading point and normal. Build the tree with a heuristic that weighs power, box area and cone spread. During descent use importance ≈ power × conservative orientation factor / max(d², floor), rescaling a single u at each level. Outputs: chosen light and pdf. Also expose pdf(light, point) for MIS. Acceptance: pdfs sum to 1, every visible light has pdf > 0, and the average of many samples converges to the exact sum with lower variance than uniform picking.",
    "aiCaveats": [
      "Positions, boxes and cones must be in the same space as the shading point, normally world space",
      "The pdf used for MIS must repeat the sampling descent exactly, distance floors included",
      "Zero importance from an overly tight cosine bound removes light and darkens the image silently",
      "Rescaling u at every level consumes float32 precision bits in deep trees"
    ]
  },
  "restir": {
    "summary": "Algorithm that resamples light candidates with reservoirs and reuses the choice across neighboring pixels and frames, cutting ray tracing noise at low ray counts.",
    "technicalExplanation": "RIS draws M candidates from a cheap pdf p, weights each one by w = p̂(x)/p(x) and picks one with probability proportional to w. The target function p̂ is usually the unshadowed contribution (BSDF × emission × geometry). The pick y is shaded as f(y) × W, where W = wsum / (M × p̂(y)). A reservoir stores only y, wsum, M and W, so memory per pixel is constant. Two reservoirs merge in O(1): the neighbor sample enters with weight p̂q(y) × W × M, evaluated at the current pixel q. This reuse lets each pixel benefit from far more candidates than it generated. Ignoring that pixels have different domains and visibility causes bias, which MIS weights correct. The 2020 paper covers direct lighting; GRIS (2022) extends the theory to full paths.",
    "howItWorks": "1. Each pixel draws light candidates (32 in the paper) and runs weighted reservoir sampling.\n2. A shadow ray tests the pick; an occluded one is discarded.\n3. The previous frame's reservoir, found by reprojection, is merged, with M capped at 20 times the current one.\n4. Neighbor reservoirs (5 points within 30 pixels in the biased version) are merged.\n5. The pixel shades the final sample and stores the reservoir.\nExample: weights 1, 3 and 6 add up to 10, so the odds are 10%, 30% and 60%. If weight 6 wins and p̂ = 6, W = 10 / (3 × 6) ≈ 0.556.",
    "problemsSolved": [
      "How can I light a scene with thousands of dynamic lights while tracing only a few rays per pixel?",
      "How can a pixel benefit from the good light samples its neighbors already found?"
    ],
    "whenToUse": [
      "Direct lighting from many moving emissive sources in real-time ray tracing.",
      "Interactive path tracing at about one sample per pixel ahead of a denoiser."
    ],
    "whenNotToUse": [
      "Scenes with a handful of analytic lights, where sampling all of them is simpler and cheaper.",
      "Hardware without fast ray tracing or memory for reservoir buffers.",
      "Offline rendering that needs independent samples and convergence without tuning correlation."
    ],
    "advantages": [
      "Constant memory and merge cost per reservoir.",
      "The basic version needs no light data structure built each frame.",
      "The paper reaches equal error 6 to 60 times faster than earlier methods in unbiased mode."
    ],
    "limitations": [
      "Biased mode darkens areas, mostly at shadow edges and geometric discontinuities.",
      "Correlated samples form blotches that denoisers handle poorly.",
      "Without an M cap, history dominates and the image reacts slowly to moving lights or objects.",
      "Disocclusions have no history and show more noise."
    ],
    "applications": [
      "Direct lighting in ray-traced games with many emitters.",
      "Global illumination with path reuse (ReSTIR GI and PT).",
      "Interactive viewing of night scenes with signs, screens and fireworks."
    ],
    "aiBasicPrompt": "Implement reservoir-based RIS for direct lighting: inputs are the point, normal and light list; draw 32 candidates, use unshadowed p̂, trace 1 shadow ray for the pick, and compare the mean of 1000 frames with the exact sum over lights.",
    "aiAdvancedPrompt": "Implement ReSTIR DI in compute shaders. Inputs: G-buffer, motion vectors, emissive light list and acceleration structure. Outputs: direct radiance and a reservoir buffer (sample, wsum, M, W). Steps: 32 candidates per pixel, visibility test, temporal reuse with M capped at 20x the current one, spatial reuse with 5 neighbors within 30 px, rejecting large normal and depth differences. Offer an unbiased mode with MIS weights and visibility rays. Acceptance: in unbiased mode with static lights, the average of many independent frames (temporal off) converges to the path-traced reference.",
    "aiCaveats": [
      "p̂q must be evaluated at the current pixel when merging; reusing the neighbor's wsum directly skews the result.",
      "Previous-frame positions and normals must be in the same space as the current ones, or reprojection accepts wrong neighbors.",
      "Without ping-pong buffers, spatial reuse reads reservoirs already overwritten in the same pass.",
      "Convert between area and solid angle pdfs consistently in both p and p̂."
    ]
  },
  "megalights-stochastic": {
    "summary": "Unreal Engine 5 direct lighting that samples a few lights per pixel, traces shadow rays toward them and cleans up the noise with a denoiser.",
    "technicalExplanation": "MegaLights estimates the direct lighting sum by sampling. Instead of shading every light, each pixel picks N lights with probability p_i tied to their importance, tests visibility with a ray and adds contribution_i / (N · p_i) for the visible ones. On average the result approaches the full sum; in a single frame it is noisy. The ray count is fixed, so tracing and shading cost barely grows with the number of lights. Quality is what degrades: when many lights matter at the same pixel, the samples are not enough and the denoiser blurs or ghosts. To choose well, the system keeps a per 8x8 tile list of lights that were visible last frame and reserves part of the samples, up to about 20%, to discover hidden lights.",
    "howItWorks": "1) Each pixel looks up the tile's visible light list from the previous frame. 2) It draws N samples with weighted reservoir sampling, weighted by the log of BRDF luminance and driven by spatiotemporal blue noise. 3) It traces one shadow ray per sample. 4) It shades only the visible ones. 5) A single denoiser filters diffuse and specular over time and space. Example: three lights with weights 6, 3 and 1 have p = 0.6, 0.3 and 0.1. They contribute 5, 2 and 4, and the third is occluded. With 1 sample the pixel gets 5/0.6 ≈ 8.33, 2/0.3 ≈ 6.67 or 0. The average is 0.6·8.33 + 0.3·6.67 = 7, equal to 5 + 2.",
    "problemsSolved": [
      "How do I put hundreds of shadowed area lights in a dynamic scene without cost rising with each light?",
      "How do I get soft shadows from many lamps in real time without baking lightmaps?"
    ],
    "whenToUse": [
      "Unreal Engine 5.5 or newer scenes with many overlapping dynamic local lights that need shadows",
      "Targets with hardware ray tracing, such as PS5, Xbox Series X|S and capable PCs",
      "Large area lights where one shadow map per light gets expensive"
    ],
    "whenNotToUse": [
      "Mobile, Switch, PS4 and Xbox One, which are not supported",
      "Projects that depend on the Forward Renderer",
      "Scenes with few lights, where the regular deferred path gives stable, noise free quality"
    ],
    "advantages": [
      "Nearly constant frame cost as the light count grows",
      "Ray traced area light shadows without a shadow map per light",
      "Fully dynamic lighting with no precomputation"
    ],
    "limitations": [
      "Many relevant lights at one pixel cause noise, blur and ghosting, especially in motion and at disocclusions",
      "Requires hardware ray tracing; shadows follow the simplified geometry in the acceleration structure, which can differ from the visible mesh",
      "The Virtual Shadow Maps alternative adds CPU, memory and GPU cost per light",
      "Water, clouds, heterogeneous volumes and local volumetrics are not supported, according to the documentation consulted"
    ],
    "applications": [
      "Interiors with many lamps and fixtures",
      "Night cities with signs, street lights and headlights",
      "Concerts and stages with animated spotlights",
      "Virtual cinematography scenes with several area lights"
    ],
    "aiBasicPrompt": "Set up MegaLights in my Unreal Engine 5 project. Input: target platform, engine version and local light count. Output: Project Settings steps, per light adjustments and an on/off test. Acceptance: GPU time and noise compared from the same camera, with still and moving captures.",
    "aiAdvancedPrompt": "Audit the lighting of an Unreal Engine 5 level that uses MegaLights. Input: version, platform, GPU budget in ms, light list and noisy captures. Check for lights inside geometry, loose attenuation radius, cone angles and barn doors, clusters of small lights that could become one area light, and per light Virtual Shadow Maps. Use r.MegaLights.Debug 1, r.MegaLights.Visualize and r.MegaLights.NumSamplesPerPixel. Output: table with issue, fix and before/after measurement. Acceptance: budget met and no visible ghosting along a defined camera path.",
    "aiCaveats": [
      "Constant cost applies to the sample budget; the BVH, overlapping instances and poorly bounded lights still cost time or quality",
      "Directional lights are outside MegaLights by default; enable r.MegaLights.DirectionalLights 1",
      "CVar names and feature support change across 5.x releases; check the docs for the project's version",
      "It does not compute indirect light; GI is still the job of Lumen or another system"
    ]
  },
  "light-leaking-prevention": {
    "summary": "Techniques that stop precomputed or probe-based lighting from passing through walls and brightening the side that should stay dark.",
    "technicalExplanation": "A probe grid stores light at sparse points, and each pixel interpolates the 8 probes around it. Trilinear interpolation only looks at positions, so a probe behind a thin wall joins the blend. The fix is to multiply each weight by a visibility term and renormalize. In DDGI a probe stores, per direction, the mean distance and the mean squared distance. With variance v = E[d²] - E[d]², a point at distance r > mean gets weight v / (v + (r - mean)²), the Chebyshev bound also used by variance shadow maps. The reference implementation also cubes this weight to increase contrast. A bias on the query point keeps a surface from occluding itself, but too much bias brings leaks back. Probes inside geometry must be moved, disabled or filled from valid neighbors.",
    "howItWorks": "1. At bake time or every frame, rays from the probe measure the distance to geometry. 2. Probes that see many backfaces are inside a solid: they are offset or turned off. 3. During shading, the point is pushed off the surface along the normal and toward the camera. 4. Each of the 8 probes gets trilinear weight times visibility. 5. Weights are renormalized. Example: mean 2.0 m and E[d²] = 4.01 give variance 0.01. For a point 2.5 m away, the weight is 0.01 / (0.01 + 0.25) ≈ 0.038. With trilinear weight 0.5 for that probe (irradiance 5.0) and 0.5 for a visible one (0.1), the result drops from 2.55 to ≈ 0.28.",
    "problemsSolved": [
      "Why does sunlight show up in the corner of a closed room?",
      "How do I stop a thin wall from letting the next room's brightness through?"
    ],
    "whenToUse": [
      "Probe-based global illumination in interiors where walls, floors and ceilings separate bright and dark spaces",
      "Scenes where probe spacing is wider than wall thickness",
      "Modular or procedural levels where placing every probe by hand is not practical"
    ],
    "whenNotToUse": [
      "Open scenes without dividers, where the visibility test costs time and changes nothing on screen",
      "When the stray light comes from a shadow map error (bias or cascade), which belongs to the shadow system"
    ],
    "advantages": [
      "Keeps a sparse grid usable without lighting up closed rooms",
      "The statistical test gives a smooth transition from two values per direction",
      "Probe relocation and classification cut down manual tweaking"
    ],
    "limitations": [
      "Mean and variance alone fail when one direction holds several depths, as in acute corners, and light still gets through",
      "A world-space bias depends on scene scale and probe spacing: too high leaks, too low leaves dark blotches",
      "If all 8 probes are occluded, renormalizing amplifies tiny weights and can bring the wrong light back",
      "Distance data takes extra memory and, in dynamic scenes, lags behind moving geometry"
    ],
    "applications": [
      "Game interiors lit by dynamic probes (DDGI)",
      "Unity Adaptive Probe Volumes, with Virtual Offset, Dilation and sampling bias",
      "Architectural visualization with bright and dark rooms side by side",
      "Baked irradiance volumes in browsers and custom engines"
    ],
    "aiBasicPrompt": "My probe volume leaks light through walls. Add a per-probe visibility weight to the shader, using mean distance and mean squared distance, and renormalize the 8 weights. Acceptance: a closed room next to a lit area stays dark.",
    "aiAdvancedPrompt": "Implement light leak prevention for a probe volume. Inputs: position, normal and view direction in world space (meters), 8 probes with irradiance and distance moments (E[d], E[d²]) per direction. Per probe: trilinear weight, backface weight and Chebyshev v / (v + (r - E[d])²) when r > E[d]; bias the query point in proportion to probe spacing and expose the factor. Renormalize and handle a zero sum. Classify and relocate probes by the fraction of rays hitting backfaces. Output: irradiance plus a debug view of each probe weight. Acceptance: a closed room with a 10 cm wall reads under 5% of the outside irradiance, with no dark blotches on open surfaces.",
    "aiCaveats": [
      "Use the same space and unit for the shading point, the probe and the stored distances",
      "Store radial distance to the probe; camera-axis depth gives wrong occlusion on diagonals",
      "Keep distance moments in floating point; 8 bits quantize the variance and cause banding",
      "Relocated probes should stay within their cell limit, or trilinear interpolation no longer matches the grid"
    ]
  },
  "photometric-units": {
    "summary": "Lumen, candela, lux and nit measure light weighted by the eye's sensitivity, so scene lights can be set with values from data sheets and light meters.",
    "technicalExplanation": "Photometry is radiometry weighted by the eye sensitivity curve V(λ): Φv = 683 ∫ Φe(λ) V(λ) dλ. Radiant watts become lumens (flux), W/sr becomes candela (intensity, lm/sr), W/m² becomes lux (illuminance, lm/m²) and W/(sr·m²) becomes nit (luminance, cd/m²). The constant 683 lm/W holds for 540 THz radiation, near 555 nm, and defines the candela in the SI. For an isotropic point source, I = Φ/(4π), and a surface receives E = I·cosθ/d². A diffuse surface with albedo ρ returns L = ρ·E/π. Lux describes light arriving; nit describes light leaving in a direction, which is what the camera records.",
    "howItWorks": "1. Pick the unit by source type: lumen or candela for point and spot, lux for directional (sun), nit for emissive surfaces and screens. 2. Turn flux into intensity: an isotropic 800 lm bulb gives 800/(4π) ≈ 63.7 cd. 3. Apply distance and angle: at 2 m, facing the light, E = 63.7/4 ≈ 15.9 lx. 4. Compute luminance: on diffuse paper with ρ = 0.8, L = 15.9 × 0.8/π ≈ 4.05 nits. 5. Apply camera exposure and tone mapping to bring these values into display range.",
    "problemsSolved": [
      "What number do I give a light so it looks like a real bulb?",
      "How do I keep sun, sky and lamps in proportion without tuning each intensity by eye?"
    ],
    "whenToUse": [
      "Scenes that mix sun, sky and artificial light under one exposure",
      "Architecture and product visualization checked against lux meter readings or luminaire data sheets",
      "Moving lights between tools, for example through glTF"
    ],
    "whenNotToUse": [
      "Stylized looks where the artist controls each light with no physical reference",
      "Spectral, infrared or sensor simulation, which needs radiometric units"
    ],
    "advantages": [
      "Manufacturer and meter values go straight into the scene",
      "Materials and lights stay consistent when the environment changes",
      "Exposure follows the logic of a real camera"
    ],
    "limitations": [
      "Without exposure, thousands of lux clip to white",
      "Sunlight and candles differ by several orders of magnitude and can lose precision or saturate half float buffers",
      "Lumen depends on human vision and says nothing about the source spectrum or color",
      "Scene scale must be in meters, or the 1/d² term gives wrong results"
    ],
    "applications": [
      "Game engines with physical lighting",
      "Architectural lighting design",
      "HDRI and sky calibration",
      "Emissive materials and HDR displays"
    ],
    "aiBasicPrompt": "Convert the lights in my scene to photometric units. Input: list of lights with type and real-world role. Output: lumen or candela for point and spot, lux for directional, nit for emissives. Check that an isotropic 800 lm source gives 63.7 cd.",
    "aiAdvancedPrompt": "Implement photometric unit lighting in my renderer. Inputs: scale in meters, point lights (lm), directional lights (lx), emissives (cd/m²), albedo and exposure settings. Compute I = Φ/(4π) for point lights, E = I·cosθ/d², diffuse BRDF ρ/π, and apply exposure before tone mapping, preferably on the CPU or early in the shader to keep precision. Output: code and a conversion table. Criterion: an 800 lm bulb 2 m from paper with albedo 0.8 yields about 15.9 lx and 4.05 nits.",
    "aiCaveats": [
      "Check which unit each API expects: the same intensity property can mean candela on one light and lux on another",
      "Do not divide spot lumens by 4π without checking how the engine treats the cone",
      "Do not turn electrical watts into lumens with 683 lm/W: efficacy depends on spectrum and lamp losses",
      "Apply exposure before writing to 16-bit buffers"
    ]
  }
};
