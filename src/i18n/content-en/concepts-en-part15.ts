import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART15: Record<string, ConceptTranslationEn> = {
  "cascaded-shadow-maps": {
    "summary": "Splits the camera frustum into depth ranges and gives each one its own shadow map, with more texels per meter close to the viewer.",
    "technicalExplanation": "With a single shadow map over a large scene, many nearby pixels land in the same texel and shadow edges turn blocky (perspective aliasing). CSM cuts the frustum into m slices with planes parallel to the near plane and fits a light projection to each. The near slice covers a small area, so its texels are small in world space. Splits combine two series, for i from 0 to m: log_i = n·(f/n)^(i/m) and uni_i = n + (f - n)·i/m. The practical split is C_i = λ·log_i + (1 - λ)·uni_i. λ = 1 favors the near range, λ = 0 gives equal parts. Cost grows with m: each cascade is a depth pass that redraws shadow casters, plus memory for m maps. The method does not fix projective aliasing on surfaces nearly parallel to the light.",
    "howItWorks": "1. Compute the splits. With n = 1, f = 100, m = 4 and λ = 0.5, the bounds are 1, 14.5, 30.3, 53.4 and 100.\n2. For each slice, move its 8 corners to light space and build an orthographic projection around them. Extend the near plane to include casters outside the slice.\n3. To avoid shimmering, keep the projection size constant and move its bounds in one-texel steps: width / resolution.\n4. Render one depth map per cascade.\n5. In the shader, pick the cascade from the pixel's view-space depth, project with its matrix and run the shadow test.",
    "problemsSolved": [
      "How do I get sharp sun shadows near the character in a level that spans kilometers?",
      "Why does my directional shadow turn into jagged blocks when the camera gets close?"
    ],
    "whenToUse": [
      "Directional light (sun) outdoors or with long view distance",
      "Perspective camera where one frame shows both near and far shadows",
      "When a single shadow map would need an impractical resolution"
    ],
    "whenNotToUse": [
      "Small bounded scene where one fitted shadow map already looks sharp",
      "Draw call budget already at the limit, since each cascade redraws casters",
      "Local point light, which calls for a cube map or atlas instead of camera slices"
    ],
    "advantages": [
      "Puts resolution where the screen needs it",
      "Works with ordinary rasterization and accepts PCF or other filters",
      "Cascade count, distance and resolution can be tuned per platform"
    ],
    "limitations": [
      "A visible jump in sharpness appears at cascade borders without a transition",
      "Edges shimmer when the projection changes size or moves by fractions of a texel",
      "Each cascade needs its own bias because world-space texel size differs",
      "Casters between the light and the slice vanish if the light near plane is too tight"
    ],
    "applications": [
      "Sunlight in open-world games",
      "Flight and driving simulators",
      "Outdoor architectural and city visualization",
      "Terrain viewers on the web"
    ],
    "aiBasicPrompt": "Implement cascaded shadow maps for one directional light in my renderer. Inputs: camera, light direction, m = 4, resolution 2048, λ = 0.5. Output: per-cascade matrices and a shader that selects the cascade. Check: a debug mode tints each cascade and the colors change at the computed distances.",
    "aiAdvancedPrompt": "Implement stable CSM for a directional light. Inputs: near, shadow far (shorter than the camera far), m, resolution, λ, light direction and caster AABB. Compute splits with the practical scheme. For each slice, bound its corners with a sphere, build an orthographic projection as wide as the diameter and round its center to multiples of diameter/resolution in light space. Extend the near plane using the caster AABB. Scale bias by each cascade's texel size. Outputs: matrices, split bounds and a shader with PCF and border blending. Check: while the camera rotates and moves, edges of static shadows do not shimmer.",
    "aiCaveats": [
      "Compare depth in the same space as the splits: positive linear view-space z, not the depth buffer value",
      "NDC z runs from -1 to 1 on WebGL and from 0 to 1 on WebGPU, which changes the projection matrix and the conversion before the comparison",
      "Texel rounding fails if the projection changes size every frame",
      "Dispose of old render targets when changing resolution or cascade count to avoid leaking GPU memory"
    ]
  },
  "cascade-blending": {
    "summary": "In a band before each cascade ends, blends its visibility with the next cascade's to hide the seam left by the jump in shadow resolution.",
    "technicalExplanation": "Neighboring cascades cover different areas, so texel size jumps at the split and shadow sharpness changes along a visible line. Near the end of cascade i, the shader computes t = saturate((d - start) / width), where d is view depth and start = end - width. The result is V = (1 - t)·V_i + t·V_i+1, mixing visibilities after the depth comparison, never raw depths. Cascade i+1 must cover the whole band. Only band pixels sample two cascades, which doubles their filtering cost. The dithered variant picks a single cascade per pixel, i+1 when noise < t: it keeps one lookup and trades the seam for grain.",
    "howItWorks": "1) Select cascade i from the pixel's view depth. 2) Compute start = end - width; before it, sample only cascade i. 3) Inside the band, project the pixel with the matrices of i and i+1, apply each cascade's bias and filter both. 4) Interpolate the visibilities by t. Example: the cascade spans 10 to 30 m and the band is 20% of those 20 m, so 4 m, starting at 26 m. At d = 29 m, t = 0.75. With V_i = 0.8 and V_i+1 = 0.4, V = 0.25·0.8 + 0.75·0.4 = 0.5. With dithering, about 75% of the pixels at that depth use i+1.",
    "problemsSolved": [
      "Why is there a line on the ground where the shadow changes sharpness?",
      "How can I hide the border between near and far shadows without filtering twice across the whole screen?"
    ],
    "whenToUse": [
      "Cascaded shadows with a visible seam on large surfaces such as floors and walls.",
      "A moving camera, where the split line slides across the scene.",
      "Pipelines with TAA, which accumulates the grain of the dithered variant."
    ],
    "whenNotToUse": [
      "The seam does not show because the cascades have similar texel density or the split is out of view.",
      "The GPU budget cannot afford the second lookup and dithering noise is unacceptable.",
      "The scene uses a single shadow map."
    ],
    "advantages": [
      "Removes the hard line at the resolution change.",
      "The extra cost is limited to pixels in the band.",
      "Band width is a direct control between smoothness and cost."
    ],
    "limitations": [
      "It adds no resolution: the shadow still loses detail, only gradually.",
      "A wide band increases the pixels with two lookups and shortens the range where the fine cascade is used alone.",
      "If cascade i+1 does not cover the band, the sample falls outside the map and produces false light or shadow.",
      "Dithering without temporal accumulation shows up as stipple."
    ],
    "applications": [
      "Sun shadows in open-world games.",
      "Architectural visualization with large floors.",
      "Web 3D scenes with a directional light and few cascades.",
      "Flight and driving simulators."
    ],
    "aiBasicPrompt": "Add blending between cascades to my shadow shader. Inputs: view depth, cascade limits and a band fraction. Output: visibility from 0 to 1. Sample two cascades only inside the band. Check that no visible step remains at the split.",
    "aiAdvancedPrompt": "Implement cascade blending in the CSM shader. Inputs: view depth, end of each cascade, matrices, per-cascade bias and band fraction (start at 0.1). In the band, compute t with saturate, sample i and i+1 with the same world-space filter radius and interpolate the visibilities. On the last cascade, fade to visibility 1. Include a dithered mode that picks one cascade per pixel with per-frame blue noise when TAA is available. Add a debug view that colors index and t, and confirm that V is continuous at every split.",
    "aiCaveats": [
      "Each cascade needs its own matrix and bias; reusing those of cascade i on i+1 causes acne or offset shadows.",
      "The band must use the same metric as selection: mixing view depth with radial distance moves the seam.",
      "Sampling mipmapped textures inside divergent branches breaks derivatives; compute them beforehand or pass explicit gradients.",
      "Noise must come from the pixel position; world-locked or time-fixed noise leaves a static pattern under TAA."
    ]
  },
  "virtual-shadow-maps": {
    "summary": "A very high virtual resolution shadow map split into pages that are allocated and drawn only where visible pixels need them, then reused across frames.",
    "technicalExplanation": "It applies the virtual memory idea to shadow mapping. In Unreal Engine 5 each map has 16384 x 16384 virtual texels, cut into 128 x 128 texel pages, which gives 128 x 128 = 16384 pages. A page table translates virtual addresses into a physical pool shared by all lights. Memory and cost grow with the number of pages requested and redrawn, not with the virtual resolution. Directional lights use a clipmap: levels of equal resolution, each covering twice the radius of the previous one (by default levels 6 to 22, from 64 cm to about 40 km). Unchanged pages stay cached. Moving or rotating a light invalidates all of its pages; moving an object invalidates the pages its bounds cover.",
    "howItWorks": "1) Using the depth buffer, each visible pixel is projected into light space and flags the page and level it needs. 2) Flagged pages missing from the cache get a block in the physical pool. 3) Only those pages are rasterized. 4) During shading, the page table maps the pixel to a physical texel and the depths are compared. Example: a point 700 cm away falls in level 10, with a 1024 cm radius. The level is 2048 cm wide, each page covers 16 cm and each texel 0.125 cm. If nothing changes in the next frame, the page is reused without redrawing.",
    "problemsSolved": [
      "How can I get sharp shadows up close that still exist kilometers away without a huge shadow map in memory?",
      "How do I avoid redrawing shadows for the whole scene every frame when almost nothing moves?",
      "How do I reduce aliasing and visible quality jumps between cascades in an open world?"
    ],
    "whenToUse": [
      "Large scenes with dense geometry, especially with Nanite in Unreal Engine 5.",
      "Worlds where most geometry and lights stay still between frames.",
      "Platforms with a current GPU, such as PS5, Xbox Series and DirectX 12 PCs."
    ],
    "whenNotToUse": [
      "Mobile, web or older hardware, where cascaded shadow maps are cheaper and more predictable.",
      "Scenes with lots of non-Nanite geometry, which is far more expensive to draw into pages.",
      "Scenes where the light rotates constantly or nearly everything deforms, so the cache helps little."
    ],
    "advantages": [
      "Texel density close to screen pixel density, near and far.",
      "Memory and drawing scale with visible pages.",
      "Caching across frames lowers the cost in stable scenes."
    ],
    "limitations": [
      "When requested pages exceed the physical pool, artifacts appear; enlarge the pool, lower resolution or use fewer shadowed lights.",
      "World Position Offset and Pixel Depth Offset materials invalidate pages every frame, as with wind-animated foliage.",
      "Bounds that are too small cut shadows off; bounds that are too large invalidate pages for nothing.",
      "Grazing light and very large local lights can exhaust the virtual resolution."
    ],
    "applications": [
      "Open world games with a dynamic sun",
      "Large scale architectural visualization",
      "Virtual production and real-time cinematics",
      "Scenes with multi-million polygon assets"
    ],
    "aiBasicPrompt": "Explain why my Unreal Engine 5 scene spends so much on Virtual Shadow Maps. Input: a description of lights, meshes and materials. Output: likely causes and how to confirm each one in the Cached Page view, where green is a cached page and red is a redrawn page.",
    "aiAdvancedPrompt": "Write a JavaScript simulator of shadow map paging for a directional light. Inputs: visible points on the light plane (cm), camera position, clipmap levels 6 to 22, a 16384 texel map, 128 texel pages, pool size and AABBs of objects that moved. Outputs per frame: pages requested, reused, redrawn, invalidated and left without room in the pool. Acceptance: in a static scene the second frame redraws zero pages, and moving an object invalidates only the pages covered by its old and new bounds.",
    "aiCaveats": [
      "In Unreal, per-light Shadow Bias and Slope Bias do not apply to VSM; use r.Shadow.Virtual.NormalBias.",
      "Page coordinates must be anchored to the world in light space; anchored to the camera, any movement invalidates the cache.",
      "Unreal units are centimeters; computing levels in meters shifts the choice by about 7 levels.",
      "To debug caching, compare against r.Shadow.Virtual.Cache 0."
    ]
  },
  "pcf-soft-shadows": {
    "summary": "Compares a point's depth against several neighboring shadow map texels and averages the pass or fail results, smoothing the jagged edges of the shadow.",
    "technicalExplanation": "A shadow map stores the depth of the occluder closest to the light. Filtering those depths before the comparison yields a value with no geometric meaning and a result that is still binary. PCF swaps the order: it compares each texel with the receiver depth and then filters the zeros and ones. Visibility is v = Σ wᵢ·[d_receiver - bias ≤ dᵢ], with Σ wᵢ = 1. The width of the transition depends on the kernel radius and the world size of a texel, not on the distance between occluder and receiver. Cost grows with sample count: an N×N kernel does N² fetches per pixel. With linear filtering, GPU comparison samplers typically compare 4 texels and blend the results bilinearly in a single fetch.",
    "howItWorks": "1. Project the visible point into light space to get uv and depth.\n2. Pick offsets around uv in texel multiples: a grid or a Poisson disk.\n3. At each sample, compare the receiver depth, minus the bias, with the stored one.\n4. Average the results and multiply direct light by that value.\nExample: receiver at 0.50, 3×3 kernel, 3 texels at 0.30 and 6 at 0.50. 6 of 9 pass, so v ≈ 0.67. The average depth would be 0.433 and would give full shadow.",
    "problemsSolved": [
      "How do I remove the staircase edges from real-time shadows?",
      "Why does linear filtering on the depth texture not soften my shadow?",
      "How can I get soft shadow edges at a cost I can control?"
    ],
    "whenToUse": [
      "Shadow mapped scenes where jagged edges are visible to the camera",
      "Lights where a fixed-width penumbra is acceptable",
      "As the per-cascade filter in open scenes"
    ],
    "whenNotToUse": [
      "Shadows must be sharp at contact and widen with distance: use PCSS",
      "Very wide penumbrae, which need too many samples and show banding or noise",
      "Ray-traced shadows, which already sample the light's area"
    ],
    "advantages": [
      "Easy to add on top of an existing shadow map",
      "Uses the GPU's comparison samplers",
      "Quality and cost are tuned by sample count and radius"
    ],
    "limitations": [
      "Uniform penumbra width, with no contact hardening",
      "A large kernel increases acne and needs more bias, which detaches the shadow from the object",
      "Cannot use prefiltered mipmaps, because the comparison depends on each pixel's depth",
      "Across cascades, the same texel radius maps to different world widths and the seam shows"
    ],
    "applications": [
      "Sun shadows in games",
      "Real-time architectural visualization",
      "Web product configurators",
      "Base filter inside PCSS and cascaded shadow maps"
    ],
    "aiBasicPrompt": "Add 3×3 PCF to my shadow map shader. Input: depth texture, light-space coordinate and texel size. Output: visibility from 0 to 1. Compare each sample before averaging. Check: edge pixels get intermediate values and interiors are 0 or 1.",
    "aiAdvancedPrompt": "Implement PCF in the lighting pass. Inputs: shadow map, light matrix, normal, map resolution and filter radius in world units. Convert the radius to texels per cascade. Use a comparison sampler and 16 Poisson disk samples with per-pixel rotation. Combine constant bias, slope bias and normal offset. Treat samples outside the map as lit. Output: visibility from 0 to 1. Check for no acne on a floor at grazing light, no detached shadow at contact and matching edge width across cascades.",
    "aiCaveats": [
      "Averaging depths before comparing is not PCF and leaves a hard edge",
      "Offsets in uv must be divided by the map resolution; screen pixel units give the wrong radius",
      "Check the comparison direction in APIs using reverse-Z",
      "A bias tuned for 1 sample often fails with a wider radius"
    ]
  },
  "pcss": {
    "summary": "Shadow-map shadows with variable edges: it measures blocker distance and widens the PCF filter, giving crisp contact and soft shadows far from the caster.",
    "technicalExplanation": "PCSS extends shadow mapping with PCF. Soft edges come from a light with area, and their width grows with the gap between blocker and receiver. Assuming light, blocker and receiver are parallel, similar triangles give w = (dReceiver - dBlocker) * wLight / dBlocker, using linear distances measured from the light. PCF uses a kernel proportional to w: near contact w approaches zero and the shadow hardens. Per-pixel cost is the search samples plus the filter samples; the original paper used 36 and 64. It is an approximation: a single map, rendered from the light center, cannot see what other parts of the light would see, and averaging blockers treats them all as one plane.",
    "howItWorks": "1) Render the shadow map from the light center. 2) Blocker search: over a region that depends on light size and receiver distance, average only the depths smaller than the receiver's. If there are none, the point is lit. 3) Penumbra: with a light 2 wide, blocker at 4 and receiver at 6, w = (6 - 4) * 2 / 4 = 1. With the blocker at 5.8, w ≈ 0.07. 4) Convert w to shadow-map UV units. 5) Run PCF with a kernel of that width: the fraction of samples passing the depth test is the light visibility.",
    "problemsSolved": [
      "How do I make a shadow sharp at the foot of an object and blurry at its tip?",
      "How can I fake the shadow of a large light without rendering many shadow maps?"
    ],
    "whenToUse": [
      "Sun or area light shadows where contact hardening matters",
      "A renderer that already does shadow mapping with PCF and has GPU headroom for more texture reads",
      "Dynamic scenes with no geometry preprocessing"
    ],
    "whenNotToUse": [
      "Mobile GPUs or a tight fragment shader budget",
      "Hard or uniformly soft edges, where fixed-radius PCF is enough",
      "When physically correct penumbrae are required: use ray tracing"
    ],
    "advantages": [
      "Uses a single shadow map",
      "Independent of geometric complexity and needs no preprocessing",
      "Only the shader's shadow lookup changes"
    ],
    "limitations": [
      "Few samples over a wide kernel produce noise or banding, which calls for per-pixel rotation and temporal filtering",
      "Averaging blockers at very different depths gets the width wrong and causes halos and light leaks",
      "Wide kernels worsen shadow acne because a slanted receiver sits deeper than neighboring texels",
      "Search and filter cost grows with light size"
    ],
    "applications": [
      "Character and prop shadows in games",
      "Architectural visualization with sunlight",
      "Web product viewers",
      "Real-time previews in DCC and CAD tools"
    ],
    "aiBasicPrompt": "Implement PCSS in GLSL on top of my shadow mapping: blocker search, penumbra estimation and variable-radius PCF. Inputs: shadow map, light-space coordinate and light size. Output: visibility from 0 to 1. Accept it if the shadow is crisp at contact and widens with distance.",
    "aiAdvancedPrompt": "Write pcssVisibility(shadowMap, uv, zReceiver, lightSizeUV, nearPlane) in GLSL. Linearize depths before w = (zR - zB) * wLight / zB. Derive the search radius from light size and (zR - nearPlane) / zR. Use Poisson disk samples with per-pixel rotation, separate counts for search and PCF, and an early return when no blocker is found. Expose the bias. Provide a debug view of penumbra width and check that it is 0 at contact and grows with the blocker-receiver gap.",
    "aiCaveats": [
      "Perspective projection depth is not linear: convert it before applying the formula",
      "Light size must go from world units to shadow-map UV; with cascades the scale changes per cascade",
      "A directional light has no position: replace the division by dBlocker with an apparent angle, w = (zR - zB) * tan(angle)",
      "A comparison sampler returns only the test result; the blocker search needs raw depth"
    ]
  },
  "contact-shadows": {
    "summary": "Short shadows computed by ray marching the depth buffer from each pixel toward the light, recovering the fine contact that shadow maps miss.",
    "technicalExplanation": "This is the short, local use of screen-space shadows. For every pixel and every enabled light, a ray of limited reach walks toward the light and compares its depth with the depth buffer. If the ray passes behind a surface, within an assumed thickness, the pixel is occluded. Cost grows with pixels × samples × lights. The sample count is fixed, so spacing is length / N: longer rays produce gaps and noise. The depth buffer holds only the visible surface, with no real thickness and nothing outside the screen. That is why the result complements the shadow map instead of replacing it.",
    "howItWorks": "1) Reconstruct the pixel position from depth. 2) Take a short step toward the light and project the point to the screen. 3) Compute d = ray depth - scene depth. 4) If bias < d < thickness, mark it shadowed and stop. 5) Combine with the shadow map, for example by taking the minimum visibility. Example: the floor is at 10, a pebble at 9.8, and the ray moves 0.05 closer to the camera per step. At step 1 it is at 9.95 over the floor (d = -0.05). At step 2 it is at 9.9 over the pebble (d = 0.1): with bias 0.01 and thickness 0.3, the pixel is shadowed.",
    "problemsSolved": [
      "Why do my objects look like they float even with shadows on?",
      "How do I shade pebbles, creases and gaps that vanish in the shadow map?"
    ],
    "whenToUse": [
      "To close the gap between object and ground left by shadow map bias.",
      "For small details under a main light when the depth buffer is already available.",
      "For geometry that is not drawn into the shadow map but writes depth."
    ],
    "whenNotToUse": [
      "For long shadows or occluders outside the screen.",
      "When the shadow map or virtual shadow map already gives sharp contact.",
      "With many overlapping lights on a tight GPU budget."
    ],
    "advantages": [
      "Screen-resolution detail without a larger shadow map.",
      "Cost does not depend on triangle count beyond building the depth buffer.",
      "Reduces the floating object look."
    ],
    "limitations": [
      "Off-screen or hidden occluders cast nothing, so shadows can vanish as the camera moves.",
      "Thickness is a guess: too high creates halos, too low leaves holes.",
      "Low bias causes self-shadowing; high bias detaches the shadow from the object.",
      "Few samples over a long ray produce noise and gaps."
    ],
    "applications": [
      "Character feet and wheels on the ground",
      "Grass, gravel and debris",
      "Buttons, seams and folds in clothing and armor",
      "Objects resting on tables and shelves"
    ],
    "aiBasicPrompt": "Add contact shadows to the directional light: a short depth buffer ray march toward the light, combined with the shadow map. Expose length, samples and thickness. Accept it if a cube resting on the floor shows no gap.",
    "aiAdvancedPrompt": "Implement a contact shadow pass. Inputs: depth buffer, projection and inverse projection matrices, light direction in view space. Output: single channel visibility mask. Parameters: length in world units, sample count, bias, thickness. Jitter the ray start per pixel, stop at the first hit and at screen edges. Combine with the shadow map using min, on direct light only. Accept if: a resting cube shows no gap; length 0 reproduces the original image; a flat floor has no self-shadowing; the pass cost is measured in ms.",
    "aiCaveats": [
      "Ray, position and light direction must share one space; mixing world and view space offsets the shadow.",
      "Compare linear depth; with non-linear or reversed-Z depth, bias and thickness change meaning.",
      "Length may be a screen fraction or world units; Unreal defaults to screen space.",
      "Do not apply the mask to ambient or indirect light."
    ]
  },
  "screen-space-shadows": {
    "summary": "Marches a ray through the depth buffer from each visible pixel toward the light and darkens the pixel when an on-screen surface blocks it. Complements shadow maps with fine detail.",
    "technicalExplanation": "The depth buffer acts as a height field seen from the camera. For each pixel you reconstruct position P and test the segment P + t·L, with L pointing to the light. Each sample is projected to the screen and compared with the depth stored there. With linear depth increasing away from the camera, the pixel is occluded when bias < z_ray - z_scene < thickness. Thickness is a guess: the buffer stores only the front face and does not say where the object ends. Cost is up to width × height × N reads: 1920 × 1080 with N = 16 is about 33 million per light. It does not depend on triangle count, but it only knows what is on screen. So it usually covers short distances or details the shadow map misses, and the two are combined by taking the minimum visibility.",
    "howItWorks": "1. Render depth and reconstruct each pixel position. 2. Take N steps toward the light, up to a maximum length. 3. Project each sample and read depth at that point. 4. If the ray is behind the surface, within the thickness, mark it shadowed and stop. 5. Combine with the shadow map and filter the noise. Example: floor at depth 10, a box at depth 8 on pixels 6 and 7, a ray that rises 0.5 per pixel. From pixel 3, the third step puts the ray at 8.5 on pixel 6, which is 0.5 behind the box: shadow.",
    "problemsSolved": [
      "How do I get back the fine shadows that vanish in the shadow map, such as on pebbles, leaves and folds?",
      "How do I make objects look grounded without raising shadow resolution?"
    ],
    "whenToUse": [
      "A depth buffer is available and the shadow map cannot resolve small detail.",
      "A dominant light such as the sun needs crisp contact between object and ground.",
      "Distant relief or vegetation would look flat beyond the reach of the shadow map."
    ],
    "whenNotToUse": [
      "The shadow must come from objects off screen or behind the camera.",
      "The fill rate budget is tight, as on mobile GPUs with many lights."
    ],
    "advantages": [
      "Captures pixel-scale detail without rendering the scene again from the light.",
      "Works with animated or deformed geometry that wrote depth, with no extra structure."
    ],
    "limitations": [
      "Occluders off screen or hidden behind another surface do not exist for the ray, so shadows disappear as the camera moves.",
      "A fixed thickness is wrong in both directions: too large creates halos behind thin objects, too small lets light leak.",
      "Long steps skip thin objects and cause banding; with fixed N, longer rays get noisier.",
      "Depth precision far from the camera causes self-shadowing unless the bias scales with distance."
    ],
    "applications": [
      "Contact shadows for characters and props.",
      "Sun shadow detail on terrain and vegetation.",
      "Small shadows on relief materials that write depth.",
      "Support for local lights with low-resolution shadow maps."
    ],
    "aiBasicPrompt": "Write a screen-space shadow pass. Inputs: depth buffer, projection matrices and light direction. Output: a visibility mask from 0 to 1. Use 16 steps, with max length, thickness and bias as uniforms. Test: a box on a plane must shadow the side facing away from the light.",
    "aiAdvancedPrompt": "Implement screen-space shadows as a pass after the depth pre-pass. Inputs: depth, projection matrix and its inverse, light direction in view space. Parameters: step count (8 to 32), ray length in world units, thickness, depth-proportional bias and per-pixel jitter. Compare linear depths, never the raw nonlinear buffer value. End the ray when it leaves the screen and return lit. Output: visibility combined with the shadow map through min(). Verify: a box on a plane casts a continuous shadow; a plane with no occluder shows no acne at grazing angles; a debug view shows the mask alone.",
    "aiCaveats": [
      "The light must be in the same space as the reconstructed position. A world-space direction with a view-space position makes shadows rotate with the camera.",
      "The depth convention (reversed-Z, NDC range, negative view Z) flips the sign of the comparison.",
      "Bias and thickness in world units depend on scene scale.",
      "Jitter without temporal or spatial filtering leaves visible noise in the shadow."
    ]
  },
  "distance-field-shadows": {
    "summary": "Shadows computed by marching a ray toward the light through a signed distance field (SDF). The smallest ratio of clearance to distance travelled sets how much light reaches the point.",
    "technicalExplanation": "An SDF returns, for any point, the distance to the nearest surface. A ray leaves the shaded point toward the light and advances by exactly that distance at each step (sphere tracing). A distance near zero means full occlusion. When the ray only grazes something, the ratio h/t (clearance over distance travelled) approximates how much of a cone aimed at the light stays clear. Visibility is the minimum of k·h/t, clamped to 0..1. k is about 1/tan(θ), where θ is the angular radius of the light, so a high k gives a hard edge. Cost grows with pixels, lights and steps, and there is no shadow map resolution involved. Accuracy depends on the field: large voxels lose thin parts and round off corners.",
    "howItWorks": "1. Start at the shaded point with a small offset tMin so the ray does not hit its own surface. 2. Evaluate h = SDF(origin + direction·t). 3. If h is almost zero, return 0. 4. Update res = min(res, k·h/t). 5. Add h to t and repeat until t exceeds tMax or the step limit is reached. Example with k = 8: consecutive samples (t, h) = (1, 1), (2, 0.1) and (2.1, 0.14) give 8, 0.4 and 0.53. The minimum is 0.4, so the point receives 40% of the light. Engines usually read the SDF from 3D textures built offline for each mesh.",
    "problemsSolved": [
      "How do I get soft shadows that stay sharp at contact and blur with distance?",
      "How do I shadow faraway objects without adding more shadow map cascades?",
      "How do I cast shadows in a procedural scene that has no triangles?"
    ],
    "whenToUse": [
      "Ray marched scenes described by SDFs.",
      "Mid and far range shadows, with cascaded shadow maps near the camera.",
      "Area lights in environments made mostly of rigid geometry."
    ],
    "whenNotToUse": [
      "Skinned characters or foliage heavily deformed in the vertex shader.",
      "Thin geometry such as railings, wires and leaves below the voxel size.",
      "Projects without memory for 3D textures or GPU budget for per-pixel marching."
    ],
    "advantages": [
      "Penumbra for roughly the cost of a single ray per pixel per light.",
      "Sharpness controlled by one parameter tied to the light size.",
      "Reaches far without rendering the geometry again from the light's point of view."
    ],
    "limitations": [
      "An offline SDF does not follow skinning or World Position Offset, which produces wrong shadows and self-shadowing.",
      "Non-uniform scale distorts distances and the ray can pass through the occluder.",
      "k·h/t only approximates the cone: it only looks at the smallest ratio and can show banding between steps.",
      "Grazing rays advance in tiny steps and exhaust the iteration limit."
    ],
    "applications": [
      "Distant tree and building shadows in open worlds.",
      "Shadertoy scenes and procedural demos.",
      "Soft area lights in static environments.",
      "Shading terrain defined by a height field or an SDF."
    ],
    "aiBasicPrompt": "Add soft shadows to an SDF ray marcher. Inputs: map(p) function, point, unit light direction and k. Output: visibility from 0 to 1. Pass criteria: an occluder in the path returns 0 and a clear ray returns 1.",
    "aiAdvancedPrompt": "Implement softShadow(ro, rd, tMin, tMax, k) in GLSL by sphere tracing over map(p), using res = min(res, k*h/t), an early exit when h < epsilon and a configurable step limit. Start at ro = p + n*bias. Keep ro, rd and the SDF in the same space and unit. If the SDF has non-uniform scale, multiply the step by a conservative factor. Include a debug mode that colors the step count. Pass criteria: sharp edge at contact, penumbra that widens with occluder distance and no self-shadowing on an isolated plane.",
    "aiCaveats": [
      "A world space ray against a local space SDF also requires converting distances by the scale.",
      "Without a bias or tMin, the surface shadows itself on the first step.",
      "Smooth unions, displacement and noise can make the SDF overestimate distance, so the ray skips occluders.",
      "A minimum step clamp that is too large makes the ray jump through thin parts."
    ]
  },
  "capsule-shadows": {
    "summary": "Cheap soft character shadows: capsules attached to the bones stand in for the mesh, and the shader computes analytically how much light each one blocks.",
    "technicalExplanation": "Each body part becomes a capsule: a segment between two points plus a radius, driven by the skeleton. For every receiver pixel the shader evaluates distances to these shapes, with no mesh rendered into a shadow map. For direct light, it compares the smallest distance d between the ray to the light and the segment against the radius r; the penumbra grows with the distance t to the occluder, with half width w ≈ t·tan(θ), where θ is the light's angular radius. For indirect light, it estimates the cosine-weighted blocked fraction of the hemisphere; for a sphere above the horizon, occlusion ≈ cos(φ)·(r/dist)². Cost scales with covered pixels × capsules evaluated, hence tile culling and often half resolution with a depth-aware upsample.",
    "howItWorks": "1) Attach a few capsules and spheres to the bones. 2) Each frame, update their endpoints in world space. 3) For each screen tile, list the capsules whose influence reaches it. 4) At each pixel, find the closest points between the light ray and the segment. 5) Turn that into visibility: clamp(0.5 + (d − r)/(2w)), an approximation valid while w ≤ r. Example: d = 0.30, r = 0.25, t = 1 and tan(θ) = 0.1 give w = 0.1 and visibility 0.75. 6) Multiply the capsule visibilities and apply the result to the lighting.",
    "problemsSolved": [
      "How can a character look grounded in an area lit only by indirect light?",
      "How can I get very soft shadows for many characters without rendering their meshes into shadow maps?"
    ],
    "whenToUse": [
      "Animated characters over baked lighting or probes, where a dynamic directional shadow is missing.",
      "Large area lights, where the wide penumbra hides the simplified shape.",
      "Scenes with a tight GPU budget for skeletal mesh shadows."
    ],
    "whenNotToUse": [
      "When the silhouette must be crisp, such as close up under strong sun.",
      "For objects that capsules fit poorly, such as capes, wide weapons and foliage."
    ],
    "advantages": [
      "The penumbra comes from the formula, with no multi-sample filtering.",
      "Follows animation by updating only each capsule's endpoints.",
      "The same proxy serves direct light and indirect light occlusion."
    ],
    "limitations": [
      "The shadow takes the shape of the capsules: fingers, loose clothing and props disappear.",
      "The character sits inside its own capsules and can get too dark; self-shadowing must be excluded or clamped.",
      "Multiplying visibilities over-darkens where capsules overlap, as at joints; the linear ramp also over-darkens when w > r.",
      "In Unreal, direct capsule shadows are not rendered for lights that use Virtual Shadow Maps."
    ],
    "applications": [
      "Characters in lightmapped game interiors.",
      "Indirect shadows for NPCs under sky light.",
      "Soft avatar shadows in real-time scenes.",
      "Contact occlusion between feet and floor."
    ],
    "aiBasicPrompt": "Implement capsule shadows in a fragment shader. Inputs: pixel world position, unit light direction, light angular radius and an array of capsules (a, b, radius). Output: visibility from 0 to 1. Accept when a capsule away from the light path returns 1 and the penumbra widens with distance.",
    "aiAdvancedPrompt": "Add capsule shadows to a renderer with animated characters. Inputs: bone matrices, capsule list per bone, depth and normal G-buffer, dominant light direction and angular radius. Update endpoints in world space every frame, cull per tile using a maximum influence radius, compute at half resolution and upsample guided by depth. Combine visibilities by multiplication with a configurable floor. Output: shadow mask and GPU time versus capsule count. Accept when the mask has no seams between tiles and equals 1 outside the influence radius.",
    "aiCaveats": [
      "Capsules and pixel position must be in the same space; non-uniform bone scale distorts the radius.",
      "The radius must use scene units; mixing centimeters and meters erases or blows up the shadow.",
      "Handle zero-length segments and rays parallel to the segment to avoid division by zero.",
      "Without a range limit, every pixel tests every capsule and cost explodes with crowds."
    ]
  },
  "shadow-bias": {
    "summary": "A depth tolerance in the shadow map test that stops surfaces from shadowing themselves without detaching shadows from their casters.",
    "technicalExplanation": "A shadow map stores one depth per texel, sampled at its center. A surface tilted relative to the light changes depth across that texel, so some fragments land behind the stored value and shadow themselves (shadow acne). The worst error along one axis is about (s/2)·tan θ, where s is the texel size in world units and θ is the angle between the normal and the light. Bias has a constant part for numeric precision and a part proportional to slope. In Direct3D with a UNORM buffer: bias = DepthBias·r + SlopeScaledDepthBias·MaxDepthSlope, where r is the smallest step of the format. DepthBiasClamp caps the result at grazing angles. Too much bias causes peter panning: occluders thinner or closer than the offset stop casting shadows.",
    "howItWorks": "1. Render the map from the light with tight near and far planes so precision is not wasted. 2. Apply the bias in the rasterizer state of that pass or in the shader comparison. 3. Add the constant term to the slope term and apply the clamp. 4. Compare the receiver depth with the stored one. Example: a 20 m frustum over 2048 texels gives s ≈ 9.8 mm. At 60°, (s/2)·tan 60° ≈ 8.5 mm. A fixed 2 mm bias still leaves acne. At 80° the same formula gives 27.7 mm, and the shadow can already come loose from the base of the object. A wide PCF filter reaches farther neighbors and needs more tolerance.",
    "problemsSolved": [
      "Why is my lit surface covered in dark stripes or moiré?",
      "Why does the shadow look like it floats, detached from the base of the object?",
      "How do I tune shadows for flat ground and grazing walls at the same time?"
    ],
    "whenToUse": [
      "In any renderer using shadow mapping with directional, spot or point lights",
      "When acne gets worse on surfaces nearly parallel to the light direction",
      "With cascades, where each has its own texel size and needs its own tuning"
    ],
    "whenNotToUse": [
      "For ray traced shadows, which use no shadow map; there the issue is the ray origin",
      "To hide aliasing or jagged edges, which call for more resolution, a better frustum or filtering"
    ],
    "advantages": [
      "Nearly free: one addition in the rasterizer or shader",
      "The slope term adds tolerance only where the surface needs it",
      "Supported by the rasterizer state of graphics APIs"
    ],
    "limitations": [
      "No single value works: it changes with scene scale, resolution, near/far range and filter radius",
      "The constant term depends on the depth format; with float buffers it scales with the exponent of the primitive depth",
      "At grazing angles tan θ grows without bound and, without a clamp, the shadow vanishes or shifts",
      "An offset larger than the occluder thickness or distance erases contact shadows"
    ],
    "applications": [
      "Sun shadows on terrain and open scenes",
      "Characters standing on the ground, where peter panning shows",
      "Architectural visualization with walls lit at grazing angles",
      "Cascaded shadow maps in games and web viewers"
    ],
    "aiBasicPrompt": "Fix shadow acne and peter panning in my shadow mapping. Input: shaders, depth buffer format, map resolution and light frustum. Apply constant plus slope-scaled bias with a clamp. Output: code and the values used. Pass criterion: ground without stripes and shadow touching the base of a cube.",
    "aiAdvancedPrompt": "Audit the bias in my shadow mapping. Inputs: API, depth format (UNORM or float, reversed-Z or not), resolution, frustum extent and near/far per cascade, PCF radius. Compute the texel in world units, s = width / resolution, and derive the slope bias, on the order of (s/2)·tan θ, widened by the filter radius, with a clamp. Convert to buffer units and check the sign. Output: parameters per cascade and a debug view. Pass criterion: sphere and plane without acne from 0° to 80° and a gap under a cube smaller than 2 texels.",
    "aiCaveats": [
      "A bias in meters must be converted to the depth range of the map; the same number changes effect when near/far change",
      "With reversed-Z both the bias sign and the comparison flip",
      "Rasterizer depthBias units are not meters and do not behave the same across formats",
      "A value tuned on one cascade can cause acne or peter panning on another"
    ]
  },
  "ambient-occlusion": {
    "summary": "Estimates how much of the hemisphere above each point is free of nearby geometry and uses that value to darken ambient light in corners, creases and contacts.",
    "technicalExplanation": "AO is a scalar accessibility value per surface point: AO(p, n) = (1/π) ∫ V(p, ω) max(0, n·ω) dω, integrated over the hemisphere around normal n. V is 0 when a ray in direction ω hits geometry within a maximum distance and 1 otherwise. AO = 1 means fully open and AO = 0 fully closed. The term depends only on geometry, not on light positions or colors. That makes it an approximation of indirect lighting: it assumes ambient light arrives equally from every direction and ignores bounces. Multiply the ambient or indirect diffuse term by AO. Direct light already gets its visibility from shadows.",
    "howItWorks": "For each visible point or texel: 1) take position and normal; 2) generate directions over the hemisphere with density proportional to the cosine; 3) test each direction for geometry within the maximum radius; 4) divide the unblocked rays by the total. With 64 rays and 16 blocked, AO = 48/64 = 0.75. With ambient 0.4 and albedo 0.5, the ambient term drops from 0.20 to 0.15. The value can be baked into a texture or vertices, or computed in real time in screen space, with distance fields or with ray tracing.",
    "problemsSolved": [
      "Why do objects look flat and floating under constant ambient light?",
      "How can I darken creases and corners without placing lights by hand?",
      "How can I suggest contact between objects without simulating global illumination?"
    ],
    "whenToUse": [
      "Scenes lit by broad diffuse light, such as overcast skies, interiors or image-based lighting",
      "Renderers with an ambient term or probes that miss small-scale occlusion",
      "Viewing models, CAD or scans where shape must stay readable"
    ],
    "whenNotToUse": [
      "When a lightmap or path tracer already computes indirect visibility, since the darkening is applied twice",
      "As a replacement for direct light shadows, which depend on light direction",
      "In flat, unshaded art styles where the gradient looks out of place"
    ],
    "advantages": [
      "Improves shape and contact readability with a single scalar per point",
      "Independent of lights, so it can be precomputed for static geometry",
      "Works with any material model that keeps the ambient term separate"
    ],
    "limitations": [
      "Carries no color or energy: it misses bounces and can over-darken bright cavities",
      "The maximum radius is in scene units: too large darkens whole closed rooms, too small only marks the corners",
      "Few samples produce noise or banding and need a filter, which can blur detail",
      "Baked AO does not follow moving objects"
    ],
    "applications": [
      "Games and real-time engines",
      "Texture baking for PBR assets",
      "Offline rendering and film production",
      "Architectural and product visualization",
      "Inspection of CAD models and scanned meshes"
    ],
    "aiBasicPrompt": "Add ambient occlusion (AO) to my renderer. Input: scene, positions and normals. Output: a 0 to 1 factor per pixel, applied only to ambient light, with radius and intensity controls. Criterion: corners darken and open surfaces stay at 1.",
    "aiAdvancedPrompt": "Implement AO (accessibility) for my scene. First state whether the geometry is static or dynamic and choose baking, screen space or ray tracing, with reasons. Inputs: position and normal in the same coordinate space, maximum radius in scene units, sample count and intensity. Use cosine-weighted sampling and an origin bias to avoid self-occlusion. Output: a linear-space AO texture and a debug view showing AO alone. Apply it only to the ambient and indirect diffuse terms. Criteria: open plane ≈ 1.0; point at the foot of a tall wall ≈ 0.5; geometry beyond the radius leaves the value unchanged.",
    "aiCaveats": [
      "Do not multiply the whole final color by AO: direct light, emissive and specular reflections need their own handling",
      "The AO texture is linear data: do not sample it as sRGB",
      "Check the convention: some code stores occlusion (1 = closed) instead of accessibility (1 = open)",
      "Radius and bias depend on scene scale; values tuned in meters break in scenes modeled in centimeters"
    ]
  },
  "baked-ao": {
    "summary": "Computes offline how much ambient light reaches each point of a mesh and stores it in a texture or in vertices for cheap real-time lookup.",
    "technicalExplanation": "Ambient occlusion at a point p with normal n is the cosine-weighted fraction of the hemisphere that stays visible: AO(p) = (1/π) ∫ V(p,ω) (n·ω) dω. V is 1 if the ray escapes and 0 if it hits geometry, usually within a maximum distance. Baking solves this integral ahead of time with rays and writes a number from 0 to 1 per texel or per vertex. At run time it costs one fetch. The value attenuates indirect light, not direct light. The invariant is geometry: the data holds only while the occluders keep the same relative position. It does not depend on the camera or on light direction.",
    "howItWorks": "1. Prepare non-overlapping UVs, or use vertex attributes. 2. For each texel, recover the surface position and normal. 3. Cast rays over the hemisphere with density proportional to the cosine. 4. AO = unblocked rays / total. With 64 rays and 16 blocked, AO = 48/64 = 0.75. 5. Dilate UV island borders so filtering and mipmaps do not pull in the background. 6. In the shader, multiply the indirect light: with indirect 0.8, AO 0.75 and strength 1, the result is 0.6.",
    "problemsSolved": [
      "How can I darken crevices and corners of a model without computing it every frame?",
      "Why does my object look flat and floating when only ambient light hits it?"
    ],
    "whenToUse": [
      "Static or rigid geometry, such as environments, props and parts of one object",
      "Weak hardware, such as mobile and web, with no budget for screen-space AO",
      "Transferring detail from a high-poly model into the low-poly texture"
    ],
    "whenNotToUse": [
      "Occlusion between objects that move relative to each other",
      "Heavily deforming meshes, such as character joints",
      "Scenes generated or edited at run time, with no offline step"
    ],
    "advantages": [
      "Run-time cost of one texture or attribute fetch",
      "Offline ray-traced quality, with no temporal noise or screen-space artifacts",
      "Includes occluders that are off screen or behind the camera"
    ],
    "limitations": [
      "It does not react to motion: the dark patch stays after the occluder leaves",
      "Overlapping or mirrored UVs make different points share one value",
      "Per vertex, resolution is that of the mesh and details smaller than a triangle vanish",
      "A thin margin between UV islands causes dark or light seams in the mipmaps"
    ],
    "applications": [
      "PBR materials for game assets",
      "Product viewers on the web",
      "Static architectural scenes",
      "Stylized models and terrain with vertex AO"
    ],
    "aiBasicPrompt": "Bake AO for this static mesh into a 1024x1024 texture using the second, non-overlapping UV set. Apply the map to indirect light only. Check that inner corners come out darker than open faces.",
    "aiAdvancedPrompt": "Implement an AO baker. Inputs: mesh with positions, normals and non-overlapping UVs, resolution, rays per texel, maximum distance and margin in texels. Use cosine-weighted sampling, a BVH and an origin offset along the normal to avoid self-intersection. Output: linear grayscale texture with a dilated margin. Acceptance: an isolated plane gives 1.0; a point at distance 2 from the center of a radius 1 sphere, aligned with the normal, gives 0.75 with error below 0.01.",
    "aiCaveats": [
      "The AO map is linear data: do not load it as sRGB",
      "In glTF occlusion lives in the R channel; in an ORM texture do not read G or B",
      "Do not multiply AO into direct light or bake it into base color",
      "Maximum distance uses scene units: rescaling the model changes the result"
    ]
  },
  "specular-occlusion": {
    "summary": "Dims environment specular reflections where nearby geometry blocks the reflected direction, as in crevices and corners.",
    "technicalExplanation": "Image-based lighting samples the environment along the reflection vector without knowing whether geometry is in the way, so crevices end up reflecting the sky. Specular occlusion estimates a factor in [0,1] for that indirect term. Regular AO measures the hemisphere for diffuse light, while specular visibility depends on view angle and roughness. Lagarde's empirical fit is so = clamp((NoV + ao)^(2^(-16·r - 1)) - 1 + ao, 0, 1), where NoV is the cosine between normal and view and r is roughness (alpha in Filament, perceptual in Three.js). At high r the result tends to ao. At low r occlusion weighs less head-on and more at grazing angles. Methods such as GTSO use the bent normal to account for where the open space is.",
    "howItWorks": "1) Read AO (baked or screen space), roughness r and NoV. 2) Compute the exponent e = 2^(-16·r - 1). 3) Compute so = clamp((NoV + ao)^e - 1 + ao, 0, 1). 4) Multiply only the indirect specular by so. Example with ao = 0.5: at r = 1 the exponent is nearly 0 and so ≈ 0.50. At r = 0 the exponent is 0.5: head-on (NoV = 1), so = √1.5 - 0.5 ≈ 0.72; grazing (NoV = 0.1), so = √0.6 - 0.5 ≈ 0.27. With ao = 1 the factor is 1. Direct light is still handled by shadow maps.",
    "problemsSolved": [
      "Why do the crevices in my model shine as if they could see the sky?",
      "How do I stop the environment map from leaking reflections into cavities?"
    ],
    "whenToUse": [
      "PBR materials with IBL or reflection probes and AO available",
      "Models with grooves, seams and low-roughness cavities",
      "When the budget does not allow tracing rays along the reflection"
    ],
    "whenNotToUse": [
      "When reflections already come from ray tracing with correct visibility",
      "To shadow direct light, which needs shadow maps",
      "Scenes with only convex surfaces and no AO"
    ],
    "advantages": [
      "Costs a few operations per pixel",
      "Reuses the AO the pipeline already computes",
      "Reduces light leaking in cavities"
    ],
    "limitations": [
      "Lagarde's formula is empirical and has no physical basis",
      "Scalar AO does not say which side is blocked, so it can darken a reflection that leaves through the opening",
      "Screen-space AO errors such as halos and noise are amplified on smooth surfaces"
    ],
    "applications": [
      "Weapons, vehicles and machines with panels and bolts",
      "Characters: mouths, nostrils and clothing folds",
      "Interiors lit by reflection probes",
      "Product viewers on the web"
    ],
    "aiBasicPrompt": "Add specular occlusion to my PBR shader. Inputs: AO, roughness and NoV. Apply Lagarde's factor only to environment specular. Success check: with AO = 1 the image does not change.",
    "aiAdvancedPrompt": "Implement specular occlusion in the PBR fragment shader. Inputs: ao in [0,1], perceptual roughness in [0,1] (Three.js convention), N and V normalized in the same space. Compute NoV = max(dot(N,V), 0) and so = clamp(pow(NoV + ao, exp2(-16*roughness - 1)) - 1 + ao, 0, 1). Multiply indirect specular (IBL and probes) by so, leaving direct light and diffuse untouched. Add a debug view that shows so. Checks: so = 1 when ao = 1; at roughness = 1, so differs from ao by less than 0.001.",
    "aiCaveats": [
      "Check whether the roughness is perceptual or alpha (perceptual squared); swapping them changes the result",
      "N and V must be normalized and in the same coordinate space",
      "The AO map is linear data; decoding it as sRGB darkens too much",
      "Do not apply the factor to direct light, which has its own shadows"
    ]
  },
  "ssao": {
    "summary": "Uses the depth buffer to estimate how much nearby geometry blocks ambient light at each pixel, darkening corners, crevices and contact points.",
    "technicalExplanation": "The depth buffer acts as a partial map of the scene. For each pixel you reconstruct the view-space position P and test N points s_i around it. Each point is projected to the screen: if the surface stored there is in front of it, it counts as an occluder. AO = 1 - sum(occluded_i × weight_i) / N. Crytek's 2007 version sampled a sphere, so half the points fell inside flat walls and turned them gray. Orienting a hemisphere along the normal avoids that. Cost grows with pixels × N and barely depends on triangle count. The result is a heuristic: it sees only what is on screen, and only the nearest layer. The factor should attenuate indirect light, not direct light.",
    "howItWorks": "1. Render depth and normals. 2. Build a kernel of hemisphere points, denser near the origin. 3. Reconstruct P and rotate the kernel around the normal with 4×4 noise. 4. For each sample s = P + radius × k_i, project s and read the scene depth. 5. If the scene is in front of s by more than the bias, add a range-check weight: smoothstep(0, 1, radius / |P.z - scene_z|). 6. AO = 1 - sum / N. 7. Blur to remove the noise. Example: with N = 16 and 6 occluded samples of weight 1, AO = 1 - 6/16 = 0.625.",
    "problemsSolved": [
      "How do I darken corners and crevices without baking lightmaps?",
      "Why do objects seem to float above the floor under ambient light?",
      "How do I get soft contact shading in a dynamic scene?"
    ],
    "whenToUse": [
      "Scenes with moving or procedural geometry, where baked AO does not work",
      "Pipelines that already have depth and normals available",
      "When only a few milliseconds are available and an approximation is enough"
    ],
    "whenNotToUse": [
      "Static scenes whose lightmaps already include occlusion",
      "When you need faithful occlusion from off-screen or hidden objects",
      "Mobile GPUs with no fill-rate headroom"
    ],
    "advantages": [
      "Handles dynamic scenes with no preprocessing",
      "Cost is tied to resolution and sample count",
      "Plugs in as a post-processing pass"
    ],
    "limitations": [
      "Occluders off screen or behind another surface are ignored, so the shading changes with the camera",
      "Low sample counts cause noise and banding; a blur that ignores depth bleeds across edges",
      "Without a range check, dark halos appear around foreground objects",
      "Radius and bias are in scene units and need retuning when the scale changes"
    ],
    "applications": [
      "Games with deferred rendering",
      "Architecture and CAD viewers",
      "Web product configurators",
      "Lighting preview in 3D editors"
    ],
    "aiBasicPrompt": "Implement SSAO as a post-processing pass. Inputs: depth buffer, view-space normals and projection matrix. Output: an AO texture in [0,1]. Use a hemisphere kernel, radius, bias and blur. Acceptance: an isolated plane must give AO ≈ 1.",
    "aiAdvancedPrompt": "Implement SSAO with a hemisphere kernel. Inputs: depth, view-space normals, projection and its inverse. Exposed parameters: sample count (start at 16), radius in scene units, bias, intensity. Reconstruct position from depth, rotate the kernel per pixel with 4×4 noise, apply a range check and a blur that respects depth edges. Apply AO to indirect light only. Outputs: the AO texture and a debug mode that shows it alone. Acceptance: an isolated plane gives AO ≈ 1, the base of a box on the floor darkens, and a distant object in front creates no halo.",
    "aiCaveats": [
      "Depth buffer values are nonlinear: convert to view space before comparing",
      "Mixing world-space normals with view-space positions makes occlusion rotate with the camera",
      "Recreate render targets on resize and dispose the old ones to avoid leaking GPU memory",
      "Multiplying AO into the final color also darkens direct light"
    ]
  },
  "hbao": {
    "summary": "Screen-space ambient occlusion that marches the depth buffer in several directions and uses the horizon angle to estimate how covered each point is.",
    "technicalExplanation": "The depth buffer is treated as a heightfield seen from the camera. For each pixel P and screen direction θ, the method finds the horizon: the highest elevation h(θ) from P to samples within a radius R. Elevation is measured against the view-space XY plane, and t(θ) is the elevation of the tangent plane, derived from the normal. Occlusion for one direction is sin h(θ) - sin t(θ), and the result is the average over directions. An attenuation W(r) = 1 - r², where r = distance/R, avoids jumps when an occluder enters the radius. An angle bias raises t and discards false occlusion on coarsely tessellated meshes. Cost grows with pixels × directions × steps. Only what is on screen, in the first depth layer, exists.",
    "howItWorks": "1. Rebuild P in view space from depth and projection. 2. Project radius R onto the screen. 3. Rotate the directions by a random per-pixel angle and jitter the sample offsets. 4. In each direction, start at the tangent angle plus bias and march. When a sample raises the horizon, add W(r) times the gain in occlusion. Example with t = 0, R = 1: a sample at d = 0.4 and height 0.4 gives h = 45°, sin h = 0.707, r² = 0.32, contribution 0.68 × 0.707 ≈ 0.481. With 3 other flat directions, AO ≈ 0.120 and visibility ≈ 0.880. 5. Apply a bilateral blur that respects depth edges.",
    "problemsSolved": [
      "How do I darken corners and crevices in a dynamic scene without baking lightmaps?",
      "How do I get screen-space occlusion that tells a nearby wall apart from a flat surface?",
      "How do I show contact between objects using only the frame's depth?"
    ],
    "whenToUse": [
      "Dynamic scenes where baked AO cannot follow moving objects",
      "Pipelines that already have a linearizable depth buffer and budget for a screen pass plus blur",
      "When hemisphere-sampled SSAO shows noise or over-darkening"
    ],
    "whenNotToUse": [
      "When off-screen or hidden occluders must count",
      "On mobile GPUs without spare fill rate and texture bandwidth",
      "When AO must be close to a ray-traced reference; evaluate GTAO or ray-traced AO"
    ],
    "advantages": [
      "Reads depth geometry per direction, with an integral defined by horizon angles",
      "Works with dynamic scenes and needs no precomputation",
      "Quality scales with directions, steps, radius and resolution"
    ],
    "limitations": [
      "Halos and missing occlusion: the depth buffer holds one layer and nothing outside the frustum",
      "A large radius with a fixed sample count skips thin occluders and adds noise",
      "Interpolated normals and low tessellation create false occlusion; the bias that fixes it also erases shallow detail",
      "Half resolution cuts cost but can flicker and bleed at edges without depth-aware upsampling"
    ],
    "applications": [
      "3D games with deferred rendering or a depth prepass",
      "CAD and model viewers that need to reveal shape and fit",
      "Real-time architectural visualization",
      "Point clouds and dense meshes without baked lighting"
    ],
    "aiBasicPrompt": "Implement HBAO as a screen pass. Inputs: depth, view-space normals and projection matrix. Output: a 0 to 1 visibility texture. Expose radius, directions, steps and bias. Acceptance: a plane with no occluders returns 1 and an inner corner returns less than 1.",
    "aiAdvancedPrompt": "Implement HBAO in the current pipeline. Inputs: depth, view-space face normals, projection. Rebuild view-space positions, project radius R (scene units) to pixels, rotate 8 directions with per-pixel noise and march 4 to 8 jittered steps. Accumulate (1 - r²) × gain in sin h - sin t, with a configurable angle bias. Apply a separable depth-aware bilateral blur and use the result on indirect light only. Output: 0 to 1 visibility and a debug view. Acceptance: a tilted plane stays at 1, with no darkening; the effect keeps the same size in scene units as the camera moves away; report GPU time at 1080p.",
    "aiCaveats": [
      "Check the view-space z sign; OpenGL cameras look down -Z and ignoring this inverts the horizon",
      "Non-linear depth must be converted before measuring angles and distances",
      "The radius is in scene units; with the wrong scale the effect vanishes or covers everything",
      "HBAO+ is NVIDIA's variant with interleaved sampling and a different estimator; do not label a custom implementation as HBAO+"
    ]
  },
  "gtao": {
    "summary": "Screen-space ambient occlusion that finds horizon angles in the depth buffer and solves the cosine-weighted visibility integral analytically.",
    "technicalExplanation": "The depth buffer is treated as a heightfield seen from the camera. The cosine-weighted visibility integral is split into slices that rotate around the view vector. Each slice needs only two signed horizon angles, h1 and h2, and the angle γ of the normal projected onto the slice plane. The inner arc has a closed form: a(h) = (cos γ + 2h sin γ - cos(2h - γ))/4. Visibility is the average over slices of |projected n| × (a(h1) + a(h2)). With a correct heightfield and enough samples, the result converges to ray-traced AO of that same heightfield. Anything the camera cannot see is left out. A cubic polynomial in AO and albedo restores part of the multiple-bounce light that plain AO removes.",
    "howItWorks": "1. Reconstruct the view-space position from depth. 2. For each slice, project the normal onto the plane and measure γ. 3. March both ways on screen and keep the highest elevation angle on each side. 4. Clamp h1 and h2 to the normal's hemisphere and apply the arc formula. 5. Average the slices, then filter spatially and accumulate over time. Example: with γ = 0 and horizons 60° from the view vector, each arc is (1 - cos 120°)/4 = 0.375 and visibility is 0.75. With albedo 0.5 and AO 0.5, the bounce fit returns about 0.68.",
    "problemsSolved": [
      "How do I darken corners and crevices in real time without SSAO's over-occlusion and stay close to ray tracing?",
      "How do I stop AO from making corners of bright surfaces too dark?"
    ],
    "whenToUse": [
      "A depth buffer and normals are available, and AO must work for dynamic objects.",
      "The budget allows a compute or fragment pass with spatial and temporal filtering."
    ],
    "whenNotToUse": [
      "The scene is static and AO baked into a lightmap or texture is enough.",
      "The occlusion comes from objects off screen or far away."
    ],
    "advantages": [
      "The inner integral is analytic, so the cost is in the depth reads.",
      "It tracks ray tracing more closely than empirical SSAO estimates.",
      "The bounce fit costs a few operations and uses the pixel's albedo."
    ],
    "limitations": [
      "It sees only the visible depth layer: off-screen or hidden occluders vanish and reappear as the camera moves.",
      "The depth buffer carries no thickness: leaves and poles over-occlude or leave halos, and the thickness heuristic only softens this.",
      "Few slices produce noise, and temporal accumulation ghosts on moving objects if history rejection fails.",
      "The bounce fit assumes neighbors share the pixel's albedo."
    ],
    "applications": [
      "Dynamic AO in 3D games.",
      "Specular occlusion (GTSO) for probe reflections.",
      "Bent normals to sample ambient light along the least occluded direction.",
      "Real-time product and architecture viewers."
    ],
    "aiBasicPrompt": "Implement a GTAO pass that takes linear depth and view-space normals and returns visibility in [0,1]. Use 2 slices and 2 samples per side. Acceptance: a plane with no occluders must average close to 1.",
    "aiAdvancedPrompt": "Implement GTAO in compute. Inputs: depth, view-space normals, projection matrix, radius in world units, slice and step counts. Build depth mips, find h1 and h2 per slice, clamp to the hemisphere of the projected normal, use the cosine-weighted analytic arc, fade near the end of the radius, and apply a depth-aware spatial filter with per-frame rotation and temporal reprojection. Output: visibility in [0,1] and, optionally, the cubic bounce fit using albedo. Acceptance: an open plane ≈ 1 and a side-by-side comparison with ray-traced AO of the same scene.",
    "aiCaveats": [
      "Check the sign of view-space z and normals: mixing conventions flips the horizon or darkens open planes.",
      "The radius is in world units; convert it to pixels using depth and cap it to avoid cache thrashing.",
      "Apply AO to indirect light. Multiplying direct light too darkens shadowed areas twice.",
      "16-bit depth loses precision at long range and can cause self-occlusion on flat surfaces."
    ]
  },
  "ray-traced-ambient-occlusion": {
    "summary": "Computes ambient occlusion by casting rays over each point's hemisphere against the 3D geometry. It reaches off-screen occluders, but the raw result is noisy.",
    "technicalExplanation": "Ambient occlusion here is the cosine-weighted fraction of the hemisphere around a point that stays open: A = (1/π) ∫ V(ω) cos θ dω, where V is 0 if the ray hits something within the maximum distance and 1 otherwise. Monte Carlo estimates the integral. If directions are drawn with density cos θ / π, the cosine and π cancel and the estimate is just the average of V. Error falls as 1/√N, so halving the noise takes 4 times as many rays. Real-time renderers trace few rays per pixel and then filter spatially and temporally. Cost grows with pixels × rays and with acceleration structure traversal.",
    "howItWorks": "1. For each pixel, get the surface position and normal. 2. Push the origin slightly along the normal so the ray does not hit its own surface. 3. Sample directions on the hemisphere with cosine weighting. 4. Trace each ray up to the maximum distance; any hit is enough, so there is no need to find the closest one. 5. Divide unblocked rays by the total: with 8 rays and 2 hits, the result is 6/8 = 0.75. 6. Filter the noise using neighbors with similar depth and normal plus history from earlier frames. 7. Apply the factor to indirect light.",
    "problemsSolved": [
      "How do I darken corners and crevices without the shading vanishing when the occluder leaves the screen?",
      "How do I get correct ambient occlusion on moving objects without precomputing textures?"
    ],
    "whenToUse": [
      "A renderer with hardware ray tracing and an acceleration structure already built for other effects",
      "Dynamic scenes where screen-space artifacts are visible",
      "As a reference to compare SSAO, HBAO or GTAO against"
    ],
    "whenNotToUse": [
      "Targets without GPU ray tracing or with a tight frame budget",
      "Static scenes where AO baked into textures is enough",
      "When path-traced global illumination already accounts for occlusion of indirect light"
    ],
    "advantages": [
      "Accounts for geometry off screen and hidden behind other objects",
      "Works with dynamic scenes without precomputation",
      "Converges to the reference integral as samples increase"
    ],
    "limitations": [
      "Few rays per pixel produce Monte Carlo noise; filtering can blur fine contacts or leave trails behind moving objects",
      "It only sees what is in the acceleration structure: stale deformations or ignored alpha cutouts give wrong occlusion",
      "A poorly offset origin causes self-intersection; too large an offset erases contact shading",
      "The maximum distance is in world units and must be tuned to the scene scale"
    ],
    "applications": [
      "Ray-traced games on PC and consoles",
      "Architectural visualization",
      "Model preview in 3D tools",
      "AO map baking"
    ],
    "aiBasicPrompt": "Implement RTAO: inputs are position, normal and the scene with an acceleration structure; output is per-pixel visibility from 0 to 1. Use cosine-weighted rays and a configurable maximum distance. Check that an open plane returns 1.",
    "aiAdvancedPrompt": "Implement a GPU RTAO pass. Inputs: G-buffer depth, normals and motion vectors, plus the acceleration structure. Output: a visibility texture in [0,1]. Parameters: rays per pixel, maximum distance in world units and origin offset along the normal. Use cosine sampling with a sequence that varies per pixel and frame, stop at the first hit, and apply temporal filtering with history rejection followed by a spatial filter guided by depth and normal. Criteria: an open plane gives 1; a ceiling at h=0.5 with maximum distance 1 converges to 0.25; raw error falls as 1/√N.",
    "aiCaveats": [
      "Position, normal and rays must share one coordinate space; convert G-buffer data to scene space before tracing",
      "Reusing the same seed every frame stops temporal accumulation from reducing noise",
      "Multiplying AO into direct light darkens lit areas; apply it to indirect light",
      "Update the acceleration structure when geometry moves or deforms"
    ]
  },
  "distance-field-ao": {
    "summary": "Computes sky occlusion by tracing a few cones against signed distance fields of the scene. It reaches several meters and sees occluders that are off screen.",
    "technicalExplanation": "A signed distance field (SDF) gives, at any point, the distance to the nearest surface. While marching along an axis, the cone radius at distance t is t·tan(θ). Cone visibility is the minimum along the way of clamp(d / (t·tan θ), 0, 1), where d is the SDF value. It is a cheap approximation that needs no prefiltering. A handful of cones cover the hemisphere around the normal. Their average gives occlusion, and the visibility-weighted sum of directions gives the bent normal. Cost grows with pixels, cones, steps and overlapping objects. That is why the Unreal implementation works at reduced resolution, filters over time and uses a global SDF for the far part of each trace.",
    "howItWorks": "1. Each rigid mesh gets an SDF generated offline. 2. For each low resolution pixel, cones are oriented around the normal (9 in Wright's talk). 3. Each cone advances along its axis by the distance read from the SDF, up to a maximum distance. 4. The smallest d / cone radius ratio is kept. Example: tan θ = 0.5 and t = 2 m give a 1 m radius; if the nearest surface is 0.5 m away, visibility is at most 0.5. 5. The cones are combined, filtered, upsampled and applied to sky lighting.",
    "problemsSolved": [
      "How do I darken large corners and openings lit by the sky without baking lightmaps?",
      "How can an off-screen object keep blocking ambient light?"
    ],
    "whenToUse": [
      "Dynamic outdoor scenes with sky lighting and medium-range occluders",
      "Lighting that changes at runtime, which rules out baked AO",
      "Engines that already keep mesh SDFs for shadows or collision"
    ],
    "whenNotToUse": [
      "Scenes dominated by skinned characters or deforming meshes",
      "Hardware with no spare GPU time and memory for 3D textures",
      "Very fine contact detail, where SSAO or GTAO do better"
    ],
    "advantages": [
      "Does not depend on what is visible in the depth buffer",
      "Works with moving rigid objects and changing light",
      "Produces a bent normal, useful for diffuse and specular sky light"
    ],
    "limitations": [
      "SDF resolution is limited: corners round off and thin walls lose accuracy",
      "Skinning, deformation and vertex animation do not appear in the precomputed field",
      "The 2015 implementation did not support non-uniform instance scale",
      "3D textures take GPU memory; Wright cites about 300 MB per level as typical"
    ],
    "applications": [
      "Sky lighting in open worlds",
      "Interiors and architecture with dynamic lighting",
      "Specular occlusion of sky reflections",
      "Large-scale instanced vegetation"
    ],
    "aiBasicPrompt": "Implement DFAO in a fragment shader over an analytic SDF. Inputs: position and normal. Trace cones in the normal hemisphere and return AO between 0 and 1. A plane with no occluders must return 1.",
    "aiAdvancedPrompt": "Implement a compute DFAO pass. Inputs: depth, normals, rigid mesh SDFs with their matrices and a global SDF in clipmaps. Outputs: AO and bent normal. Parameters: cone count, half angle, maximum distance, bias in meters and the switch distance to the global SDF. Compute at reduced resolution, accumulate over time with depth rejection and upsample with a bilateral filter. Acceptance: an isolated plane returns 1; an off-screen occluder keeps darkening; scale between local and world space is handled correctly.",
    "aiCaveats": [
      "An SDF sampled in local space must be converted to world units using the instance scale",
      "Without a bias along the ray, the surface occludes itself",
      "Very wide cones over-occlude when small objects sit near the axis",
      "Temporal accumulation leaves lagging occlusion behind moving objects"
    ]
  },
  "micro-shadowing": {
    "summary": "Darkens direct light in normal map crevices using the ambient occlusion map and the n·l angle, with no extra geometry and no ray tracing.",
    "technicalExplanation": "A normal map tilts the normal but cannot tell whether a neighboring ridge blocks the light. Micro-shadowing reads AO (V, from 0 to 1) as a visibility cone around the normal. Under cosine weighting V = sin²θ, so cos²θ = 1 - V, where θ is half the aperture. Light inside the cone reaches the point in full. Outside it, a hard cutoff leaves dark blotches, so the Call of Duty: WWII notes use a soft falloff: vis = saturate((n·l)² / (1 - AO)). The factor multiplies direct light together with the shadow map term. It costs a few operations per pixel per light. It is an approximation: AO and a normal do not say where the blocker is, so the result ignores light azimuth and never casts the outline of one bump onto another.",
    "howItWorks": "1. Read the pixel's material AO and the normal already perturbed by the normal map.\n2. Compute n·l with the light direction and clamp it to zero.\n3. Compute vis = saturate((n·l)² / (1 - AO)). If AO = 1, use vis = 1.\n4. Multiply direct radiance by vis and by the shadow map term. Indirect light keeps its own AO.\nExample: AO = 0.5 gives cos θ ≈ 0.707 (a 45° cone). With n·l = 0.8 the light is inside the cone and vis = 1. With n·l = 0.5, vis = 0.25 / 0.5 = 0.5. The effect shows most under grazing light, near the terminator.",
    "problemsSolved": [
      "Why do the gaps in my brick wall stay bright in sunlight, even with a normal map?",
      "How do I shadow pores and cracks too small for the shadow map?",
      "How can AO affect direct light without painting it into the albedo?"
    ],
    "whenToUse": [
      "Materials whose normal map and AO describe the same relief, such as stone, brick, leather and cloth",
      "Scenes with a low sun where surface relief needs contrast",
      "Detail smaller than a shadow map texel with no budget for ray marching"
    ],
    "whenNotToUse": [
      "The relief must cast shadows with shape and direction: use parallax occlusion mapping with self-shadowing or real geometry",
      "The AO was hand painted with no relation to the normal map",
      "The scene is lit almost entirely by indirect light, which the factor does not touch"
    ],
    "advantages": [
      "A few operations per pixel, with no extra pass or texture when AO already exists",
      "Restores contrast in cavities where the shadow map lacks resolution",
      "Works with moving lights, since it depends only on n·l and AO"
    ],
    "limitations": [
      "Ignores azimuth: two lights with the same n·l darken equally even if only one is blocked",
      "AO that includes whole-mesh or scene occlusion darkens large areas and stacks with the shadow map",
      "Mipmaps average AO and normals, so the shading changes with distance"
    ],
    "applications": [
      "Walls, rocks and ground in games with a dynamic sun",
      "Uncharted 4 environments, with their own falloff curve",
      "Wrinkles and pores on clothing and characters",
      "Scanned materials whose AO matches the normal map"
    ],
    "aiBasicPrompt": "Add micro-shadowing to my PBR shader. Inputs: material AO, normal map normal and light direction. Compute vis = saturate((n·l)² / (1 - AO)) and multiply direct light only. Handle AO = 1 without dividing by zero. Show before and after.",
    "aiAdvancedPrompt": "Implement micro-shadowing in the fragment shader. Inputs: linear AO in [0,1], perturbed normal N and L in the same space, shadow map term. Output: direct radiance = BRDF * max(N·L,0) * shadow * vis, with vis = saturate(max(N·L,0)² / max(1 - AO, 1e-4)). Apply it per light, leave indirect lighting unchanged and expose a 0 to 1 opacity that blends from 1 to vis. Acceptance: with AO = 1 the image matches the original; with AO = 0.5 and N·L = 0.5, vis = 0.5; a debug mode shows vis in grayscale.",
    "aiCaveats": [
      "N and L must be in the same space (tangent or world); mixing them shifts the shadows",
      "AO is linear data: sampling the texture as sRGB changes the cone aperture",
      "Applying vis to indirect light as well counts occlusion twice",
      "Without a guard, AO = 1 divides by zero and can produce NaN when N·L = 0"
    ]
  }
};
