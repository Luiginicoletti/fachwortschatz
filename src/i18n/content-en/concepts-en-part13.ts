import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART13: Record<string, ConceptTranslationEn> = {
  "hardware-ray-tracing": {
    "summary": "Dedicated GPU units that test rays against boxes and triangles, used by APIs such as DXR and Vulkan to trace rays in real time.",
    "technicalExplanation": "A ray is origin + t·direction. Testing every triangle costs O(n) per ray. With a BVH, a tree of boxes enclosing the geometry, a ray skips whole branches and typical cost approaches O(log n). RT units accelerate ray-box and ray-triangle tests. How much of the tree traversal is also fixed in silicon depends on vendor and generation. The application builds a two-level structure: BLAS for geometry and TLAS for transformed instances. Its internal format is opaque and chosen by the driver. Shading still runs on the programmable cores. Standard WebGPU does not expose this hardware: it has no acceleration structure API and no ray query in WGSL. In the browser, the option is to traverse your own BVH in a compute shader.",
    "howItWorks": "1. The driver builds one BLAS per mesh and a TLAS of instances. 2. A shader emits a ray with origin, direction, tMin and tMax. 3. Traversal tests the ray against node boxes and drops the ones it misses. 4. At the leaves it tests triangles and keeps the smallest valid t. 5. The shader gets a hit or a miss and shades. Example load: 1 ray per pixel at 1920×1080 is 2,073,600 rays per frame, about 124 million per second at 60 fps. Shadows and reflections add rays, so renderers use few samples and a denoiser.",
    "problemsSolved": [
      "How do I compute shadows and reflections of objects that are off screen?",
      "How can I cast millions of rays per frame without spending all shader time searching for intersections?"
    ],
    "whenToUse": [
      "Effects that need off-screen geometry, such as reflections, shadows and global illumination",
      "Native D3D12, Vulkan or Metal applications on a supporting GPU",
      "Large batches of visibility queries, such as light baking"
    ],
    "whenNotToUse": [
      "Web applications limited to standard WebGPU",
      "Targets with unsupported GPUs and no alternative rendering path",
      "When shadow maps or screen-space reflections already serve the scene within budget"
    ],
    "advantages": [
      "Intersection tests run much faster than the same traversal written in a shader",
      "Reaches geometry that screen-space techniques cannot see",
      "Standard APIs in DXR and Vulkan across vendors"
    ],
    "limitations": [
      "Deforming geometry requires BLAS updates or rebuilds, with a per-frame cost and lower quality after many refits",
      "Acceleration structures take video memory on top of vertex buffers",
      "Incoherent rays and alpha testing with any-hit shaders hurt performance",
      "Few samples per pixel produce noise and require denoising"
    ],
    "applications": [
      "Reflections and shadows in games",
      "Real-time global illumination",
      "Interactive path tracing in 3D tools",
      "Lightmap and ambient occlusion baking"
    ],
    "aiBasicPrompt": "Add ray query shadows to my Vulkan or D3D12 renderer. Inputs: meshes, instances, per-pixel world position and light direction. Output: a visibility mask. Verify that an off-screen cube still casts a shadow.",
    "aiAdvancedPrompt": "Implement hardware ray tracing with DXR 1.1 or VK_KHR_ray_query. Inputs: vertex and index buffers, instance matrices, G-buffer. Create one BLAS per mesh, a TLAS updated every frame, and the barriers between build and read. Detect support at runtime and keep a shadow map path. Parameters: tMin against self-intersection, tMax, instance mask and rays per pixel. Acceptance: with correct TLAS and matrices the shadow follows the moving object, the validation layer reports no errors, and the pass GPU time is measured with timestamps.",
    "aiCaveats": [
      "Do not invent ray tracing in WebGPU: the standard does not expose the hardware",
      "Check the instance matrix layout (3x4, row-major, in DXR and Vulkan) before blaming the shader",
      "A tMin of zero can cause self-intersection; the right value depends on scene scale",
      "Free scratch buffers and old BLAS only after the GPU has finished using them"
    ]
  },
  "ray-queries": {
    "summary": "Inline ray tracing: a compute, pixel or other shader stage traverses the acceleration structure and handles the result in place, with no shader tables.",
    "technicalExplanation": "A ray query is a local shader object that holds the state of a TLAS/BLAS traversal: RayQuery in HLSL (DXR 1.1) and rayQueryEXT in GLSL (VK_KHR_ray_query). The shader starts the query, advances traversal and reads the committed hit. Traversal commits opaque triangles on its own. Non-opaque triangles and procedural AABBs come back as candidates, and your code decides whether to accept them. Invariant: once traversal finishes, and without the accept-first-hit flag, the committed hit is the closest accepted one within [tMin, tMax], even when candidates arrive out of order. There are no separate ray generation, hit or miss shaders. The cost is that the implementation has less freedom to reschedule work, and the query state takes up a sizable amount of shader memory.",
    "howItWorks": "1) The application builds BLAS and TLAS and binds the TLAS to the shader. 2) The shader declares a query and initializes it with origin, direction, tMin, tMax, mask and flags (TraceRayInline or rayQueryInitializeEXT). Nothing is traversed yet. 3) A loop calls Proceed or rayQueryProceedEXT. 4) For each non-opaque candidate, the shader runs a test, such as texture alpha, then commits or skips it. 5) Afterwards it reads hit type, distance and indices. Example: there is an opaque wall at t=9, a hole in a leaf at t=3 and solid leaf at t=5. The hole is skipped, the leaf is committed and the result is t=5. For shadows, the accept-first-hit flag ends the search at any occluder.",
    "problemsSolved": [
      "How do I cast a shadow ray inside the compute or pixel shader that already does the lighting?",
      "How can I use ray tracing without setting up a separate pipeline with shader tables?"
    ],
    "whenToUse": [
      "Shadow, ambient occlusion and visibility rays with little work per hit",
      "Adding ray-traced effects to an existing compute or raster renderer",
      "Few materials, or material data the shader can reach in a uniform way"
    ],
    "whenNotToUse": [
      "Scenes with many different, complex hit shaders, where a ray tracing pipeline tends to scale better",
      "Targets without DXR Tier 1.1 or VK_KHR_ray_query support"
    ],
    "advantages": [
      "Works in many shader stages, including compute and pixel",
      "Needs no shader tables or dynamic shaders",
      "Uses the same acceleration structures as the ray tracing pipeline"
    ],
    "limitations": [
      "The shader writes traversal and material handling itself: shading a hit means fetching vertices, UVs and textures from instance and primitive indices",
      "Incoherent rays cause thread divergence, and the implementation has less room to regroup work",
      "The query state is large and can raise register use and lower GPU occupancy",
      "Non-opaque geometry returns control to the shader for every candidate and makes the ray more expensive"
    ],
    "applications": [
      "Ray-traced shadows in deferred lighting passes",
      "Ray-traced ambient occlusion",
      "Visibility tests for probes and light sampling",
      "Reflections with simplified shading in compute"
    ],
    "aiBasicPrompt": "Write a Vulkan compute shader using GLSL_EXT_ray_query that reads position and normal from a G-buffer, casts a ray toward the directional light and writes visibility 0 or 1. Use gl_RayFlagsTerminateOnFirstHitEXT. Acceptance: a cube on a plane casts a shadow with no self-shadowing.",
    "aiAdvancedPrompt": "Implement shadows with inline ray queries in HLSL (Shader Model 6.5). Inputs: TLAS, depth, normals, light direction, material alpha textures. Output: R8 visibility texture. Use RayQuery with TraceRayInline and a Proceed loop; for non-opaque candidates, fetch UVs from the instance and primitive indices, test alpha >= 0.5 and only then call CommitNonOpaqueTriangleHit. Offset the origin along the normal by an epsilon in world units. Check for ray tracing Tier 1.1 support before creating the pipeline. Acceptance: cutout foliage casts correct holes and lit surfaces show no acne.",
    "aiCaveats": [
      "Origin, direction and TLAS must share one space; reconstructing position in view space and tracing in world space gives wrong hits",
      "Without tMin or a normal offset, the ray hits its own surface",
      "With non-opaque geometry a single Proceed call is not enough: you need the loop and an explicit commit of the candidate",
      "Do not assume support in standard WebGL or WebGPU; check the target API before generating code"
    ]
  },
  "bounding-volume-hierarchy": {
    "summary": "A tree of nested boxes over the geometry. A query that misses a node's box discards every triangle below it in a single test.",
    "technicalExplanation": "Each node stores a box (usually an AABB) that encloses everything below it; leaves hold the primitives. A BVH splits the list of objects, so each primitive lives in exactly one leaf, although sibling boxes may overlap. A binary tree with n leaves has 2n - 1 nodes. A query only visits boxes it hits: in well distributed scenes the cost grows roughly with log n, and the worst case stays linear. Tree quality comes from the surface area heuristic (SAH): cost = C_trav + (A_left/A_parent)·N_left·C_isect + (A_right/A_parent)·N_right·C_isect. The area ratio estimates the chance that a ray hitting the parent also hits the child.",
    "howItWorks": "1) Compute the AABB and centroid of each primitive. 2) At a node, sort centroids into buckets (12 in pbrt) and evaluate SAH at each boundary. 3) Split at the lowest cost, or make a leaf if that is cheaper. 4) Recurse on the children. 5) To query, descend with a stack, visit the nearer child first and skip boxes beyond the current hit. Example: unit cubes at x = 0, 1, 10 and 11, C_trav = 0.5 and C_isect = 1. A 2+2 split costs 0.5 + 2·(10/50)·2 = 1.3; a 1+3 split costs 3.38; a single leaf costs 4.",
    "problemsSolved": [
      "How can I test a ray against millions of triangles without checking each one?",
      "How do I quickly find which part of a heavy mesh the mouse clicked?",
      "How can I find potentially colliding pairs without comparing everything with everything?"
    ],
    "whenToUse": [
      "Ray tracing and path tracing over meshes with many triangles.",
      "Many ray, distance or intersection queries against the same geometry.",
      "Scenes whose objects vary widely in size and density."
    ],
    "whenNotToUse": [
      "A few dozen objects, where a plain loop is simpler and faster.",
      "Geometry that changes completely every frame and receives few queries.",
      "Similar-sized particles looking for neighbors within a fixed radius: a uniform grid is usually enough."
    ],
    "advantages": [
      "Discards whole subtrees with a single box test.",
      "Bounded memory, since each primitive appears in only one leaf.",
      "Supports refitting: boxes are updated without rebuilding when vertices move a little."
    ],
    "limitations": [
      "Refitting keeps the topology; after large deformation boxes overlap and queries stay slow until you rebuild.",
      "Long diagonal triangles produce mostly empty boxes and heavy overlap.",
      "SAH construction costs CPU time and freezes the UI if run on the main thread during loading.",
      "The tree lives in mesh local space: a world space ray needs the inverse transform."
    ],
    "applications": [
      "Ray tracing acceleration in offline renderers and on GPUs with RT support.",
      "Mesh picking and selection in 3D editors and viewers.",
      "Broad phase and mesh tests in collision detection.",
      "Closest point queries for SDF generation."
    ],
    "aiBasicPrompt": "Implement an AABB BVH for an indexed mesh (positions, indices) and a raycast(origin, dir) function that returns the closest triangle and distance t. Compare it with brute force on 1000 random rays: results must match.",
    "aiAdvancedPrompt": "Build a binary BVH with a binned surface area heuristic. Inputs: positions and indices in mesh local space, bin count (default 12), C_trav = 0.5, C_isect = 1, maximum triangles per leaf. Output: nodes in a flat array (min, max, child or primitive range) and the triangle permutation. Handle coincident centroids without infinite recursion. Traversal uses a stack, visits the nearer child first and prunes by tMax. Include refit(). Verify against brute force on 10,000 rays and report box and triangle tests per ray.",
    "aiCaveats": [
      "A slab test with a zero direction component can produce NaN when the origin lies on a box face; test that case.",
      "Move the ray into local space; if you renormalize the direction after scaling, convert t back to world units.",
      "If construction reorders indices or triangles, the returned faceIndex no longer matches the original without a map.",
      "After moving vertices, refit or rebuild; stale boxes cause missed hits."
    ]
  },
  "tlas-blas": {
    "summary": "Two-level ray tracing hierarchy: a BLAS holds the geometry of one object, and the TLAS places instances of those BLASes in the scene with a transform.",
    "technicalExplanation": "A BLAS (bottom level) is a search structure, usually an opaque driver-built BVH, over triangles or boxes in object space. The TLAS (top level) is a second structure over instances. Each instance points to a BLAS and carries a 3x4 object-to-world matrix, a custom index and an 8-bit mask. On entering an instance, the ray goes through the inverse matrix: o' = M⁻¹·o, d' = M⁻¹·d (no translation on d). If d' is left unnormalized, the parameter t means the same in both spaces. Geometry is stored once: 1000 copies of a 100k-triangle mesh need 1 BLAS and 1000 instances, against 100 million triangles if flattened.",
    "howItWorks": "1) Build one BLAS per mesh and compact the static ones. 2) Fill a buffer with one record per instance (64 bytes in Vulkan). 3) Build the TLAS over that buffer. 4) Each frame, move rigid objects by changing matrices only and rebuild the TLAS. 5) For deforming meshes, update (refit) the BLAS, which needs the ALLOW_UPDATE flag (DXR and Vulkan) and unchanged topology. Example: an instance with scale 2 at x = 10, and a ray leaving x = 0 toward +x. In object space it starts at x = -5 with direction 0.5. A unit sphere is hit at t = 8, the same t as in world space, at point x = 8.",
    "problemsSolved": [
      "How can I ray trace a scene with moving objects without rebuilding all the geometry every frame?",
      "How can I place thousands of copies of a model in a scene without multiplying memory?"
    ],
    "whenToUse": [
      "Ray traced scenes in DXR, Vulkan or Metal with moving rigid objects.",
      "Scenes with heavily repeated meshes, such as forests, cities and debris.",
      "Deforming characters and cloth, each with its own refitted BLAS."
    ],
    "whenNotToUse": [
      "Raster-only projects that never query rays against the scene.",
      "Screen-space effects that already meet the quality target at lower cost."
    ],
    "advantages": [
      "Moving a rigid object costs a matrix change and a TLAS build, which is small compared with the geometry.",
      "Instances share one BLAS.",
      "Each BLAS can follow its own policy: compact, update or rebuild."
    ],
    "limitations": [
      "A refit keeps the old tree. Large deformations inflate its boxes and tracing stays slow until a rebuild.",
      "An update cannot change the primitive count or the topology.",
      "Instances whose BLASes overlap in space make a ray enter several and pay for each traversal.",
      "In DXR and Vulkan the instance matrix is 3x4 row-major; in Metal it is 4x3 column-major. Copying in the wrong order misplaces objects."
    ],
    "applications": [
      "Ray traced reflections, shadows and global illumination in games.",
      "Path tracing of architecture and product scenes.",
      "Rendering instanced vegetation and crowds.",
      "Visibility queries with ray queries."
    ],
    "aiBasicPrompt": "Organize the ray tracing scene into a TLAS and BLASes. Input: a list of meshes and of objects with transforms. Output: one BLAS per unique mesh and one instance per object. Acceptance: the BLAS count equals the unique mesh count and moving an object rebuilds no BLAS.",
    "aiAdvancedPrompt": "Implement acceleration structure management in Vulkan or DXR. Inputs: meshes marked static or deformable and instances with object-to-world matrices. Rules: static BLASes prefer fast trace and get compacted; deformable BLASes use ALLOW_UPDATE, refit every frame and rebuild when accumulated displacement passes a configurable limit; the TLAS is rebuilt every frame; add barriers between BLAS build, TLAS build and tracing. Output: GPU build times and memory per structure. Acceptance: no validation layer errors and hits matching a reference scene built from scratch.",
    "aiCaveats": [
      "Check matrix order: DXR and Vulkan take 3x4 row-major; Metal takes 4x3 column-major.",
      "Without a barrier between build and trace, rays read an unfinished structure.",
      "Concurrent builds must not share the same scratch buffer region.",
      "After refitting a BLAS, update or rebuild the TLAS, because instance bounds changed."
    ]
  },
  "ray-traced-global-illumination": {
    "summary": "Traces rays against scene geometry to compute indirect light, the light that bounces off surfaces before reaching the visible point, and follows changes in lights and objects.",
    "technicalExplanation": "Light leaving a point is Lo = Le + ∫ f · Li · cos(θ) dω over the hemisphere. Li comes from other surfaces, so the equation is recursive. Monte Carlo estimates the integral as the average of f · Li · cos(θ) / pdf. On a diffuse surface with pdf = cos(θ)/π this becomes albedo · average(Li). Error falls with 1/√N, so halving the noise takes 4 times as many rays. With few rays per pixel, real-time renderers reuse samples: temporal accumulation, denoising, resampling (ReSTIR GI) or probe caches (DDGI). Ray tracing solves visibility, but every hit still has to be shaded.",
    "howItWorks": "1) The G-buffer supplies position, normal and material. 2) Directions are sampled over the hemisphere and each ray walks the BVH. 3) At the hit, compute the outgoing light: emission, direct light with a shadow ray and, for more bounces, another ray or a cache. A ray that misses reads the sky. 4) Average and filter the noise. Example: albedo 0.5 and 4 rays. Two hit a wall of radiance 2 and two hit a sky of radiance 1. The average is 1.5 and the indirect output is 0.5 · 1.5 = 0.75.",
    "problemsSolved": [
      "How do I make a colored wall tint nearby objects when the light changes at runtime?",
      "How do I light a room where the sun enters through a gap without placing fake lights?",
      "Why does the ambient light stay bright inside a room after the door closes?"
    ],
    "whenToUse": [
      "Scenes with dynamic lighting or geometry where lightmaps do not work",
      "Ray tracing hardware with frame budget left for denoising",
      "Interiors where bounced light dominates the image"
    ],
    "whenNotToUse": [
      "Static scenes on modest hardware, where lightmaps deliver the result cheaply",
      "Targets without hardware ray tracing and no headroom to trace in compute",
      "Visual styles with flat ambient light, where bounces do not show"
    ],
    "advantages": [
      "Responds to moving lights and objects without baking",
      "Ray visibility includes off-screen geometry",
      "Produces color bleeding and indirect occlusion from the same computation"
    ],
    "limitations": [
      "Few rays give noisy results, and temporal history causes ghosting when light changes quickly",
      "Sparse probe grids leak light through thin walls and lose contact detail",
      "Animated geometry requires BVH updates, which cost GPU time and memory",
      "Secondary rays are incoherent and cause shader divergence and cache misses"
    ],
    "applications": [
      "Games with a day and night cycle",
      "Interactive architectural visualization",
      "Destructible environments",
      "Lighting previews in virtual production"
    ],
    "aiBasicPrompt": "Implement a ray traced diffuse global illumination pass. Inputs: G-buffer and acceleration structure. Output: indirect light texture, 1 ray per pixel with one bounce. Validate in a Cornell box: faces turned toward the colored walls must pick up their color.",
    "aiAdvancedPrompt": "Implement diffuse RTGI in a deferred renderer. Inputs: position, normal, albedo, motion vectors, TLAS and lights. Per pixel, trace N rays (parameter, default 1) with pdf = cos(θ)/π, origin offset along the normal, a shadow ray at the hit and the sky on a miss. Store the average of Li (irradiance/π) without albedo, accumulate over time with depth and normal rejection, filter spatially and multiply by albedo. Output: linear HDR texture. Criterion: with a still camera over many frames the mean must approach a one-bounce path traced reference, and a furnace test must not gain energy.",
    "aiCaveats": [
      "Applying π twice: with a cosine pdf and an albedo/π BRDF the weight is just the albedo",
      "A ray origin without offset self-intersects, and a large offset loses contact",
      "Adding RTGI on top of constant ambient or diffuse IBL counts the same light twice",
      "Accumulating in an LDR format or in sRGB space clips values and skews the average"
    ]
  },
  "ray-traced-reflections": {
    "summary": "Computes reflections by tracing rays against the 3D scene geometry, so off-screen objects show up. Material roughness controls how widely the rays spread.",
    "technicalExplanation": "Each visible point in the G-buffer casts a reflection ray against an acceleration structure (BVH). For a mirror, the direction is r = d - 2(d·n)n. For rough surfaces, the direction is sampled from the BRDF, usually GGX, and the contribution is divided by the sample probability (pdf). With less than one ray per pixel the result is noisy and needs spatial reconstruction, temporal accumulation and filtering. SEED's PICA PICA demo traced 1/4 ray per pixel (half resolution). Cost grows with ray count, hit shading and number of bounces. Because the ray queries the scene rather than the image, the hit can be outside the camera view or hidden behind another object, as long as that object is in the acceleration structure.",
    "howItWorks": "1. Read position, normal and roughness from the G-buffer. 2. Build the direction: mirrored for smooth surfaces, sampled from the BRDF for rough ones; reject or regenerate samples below the horizon. 3. Offset the origin along the normal and trace. 4. On a hit, shade the material and test shadows; on a miss, read the sky or environment map. 5. For reflections inside reflections, repeat up to a limit. 6. Denoise and composite with direct lighting. Example: at 1920×1080 with half resolution on each axis, that is 960×540 = 518,400 primary reflection rays per frame.",
    "problemsSolved": [
      "How do I make a floor reflect an object that is off screen?",
      "Why do reflections vanish when I tilt the camera, and how do I stop that?",
      "How do I get reflections that blur more as the material gets rougher?"
    ],
    "whenToUse": [
      "The hardware supports ray tracing and the frame budget can pay for the rays",
      "Smooth or semi-smooth surfaces cover large areas: wet floors, glass, cars, metal",
      "Dynamic or off-screen objects must appear in the reflection"
    ],
    "whenNotToUse": [
      "The target is mobile or WebGL without access to hardware ray tracing",
      "Materials are mostly very rough and probes or environment maps are enough",
      "The only reflection is one flat mirror in a simple scene, where planar reflection is cheaper"
    ],
    "advantages": [
      "Shows off-screen and occluded geometry",
      "Correct depth and parallax, with no box or sphere proxies",
      "Follows the normal and roughness of curved surfaces"
    ],
    "limitations": [
      "Few rays per pixel produce noise; filtering can blur detail and leave trails in motion",
      "Divergent rays from rough surfaces lose coherence and cost more",
      "No origin offset causes self-intersection; too large an offset detaches the reflection at contact points",
      "With a single bounce, a mirror inside a mirror turns black or uses a fallback"
    ],
    "applications": [
      "Wet floors and puddles in games",
      "Car paint and shop windows",
      "Architectural visualization with glass and polished marble",
      "Hybrid reflections, screen space first and rays where it fails"
    ],
    "aiBasicPrompt": "Add ray-traced reflections to the renderer. Input: G-buffer (position, normal, roughness) and scene BVH. Output: a reflected radiance texture. Acceptance: an object outside the camera view appears in the mirror floor.",
    "aiAdvancedPrompt": "Implement a hybrid ray-traced reflection pass. Inputs: G-buffer, motion vectors, acceleration structure, environment map. Parameters: resolution scale (default 0.5 per axis), maximum roughness to trace (use probes above it), maximum bounces (1), maximum ray length. Sample the GGX BRDF with a low-discrepancy sequence, store pdf and hit distance, reconstruct at full resolution, accumulate over time and filter. Output: linear HDR radiance. Acceptance: an off-screen object is visible in the reflection, there is no self-intersection, and, with filtering and extreme-value clamping disabled, the accumulated image with a still camera converges on the traced surfaces to a one-bounce path-traced reference.",
    "aiCaveats": [
      "Check that origin, normal and BVH share one space (world); a view-space normal makes reflections rotate with the camera",
      "Objects culled from the frustum must stay in the TLAS or they will not appear in reflections",
      "Skinned animation requires updating the BLAS, otherwise the reflection shows the old pose",
      "Do not divide by the pdf without clamping extreme values; fireflies appear. Clamping darkens the result slightly, so disable it when comparing with the reference"
    ]
  },
  "ray-traced-shadows": {
    "summary": "Shadows computed with rays from the visible point to the light. Sampling the light's area gives penumbrae that widen as the blocker moves away from the receiver.",
    "technicalExplanation": "A shadow is a visibility test: a ray goes from the shaded point to a point on the light, and any geometry in between blocks that sample. For an area light, visibility is the fraction of unblocked samples, V ≈ (1/N)·Σv, with v equal to 0 or 1. Multiplying V by the unshadowed lighting is an approximation; the unbiased estimator weights each sample by the BRDF, the cosines and the distance. With light and blocker parallel to the floor, penumbra width is L·h/(H−h): L is the light size, H its height and h the blocker height. Cost grows with pixels × lights × N, while noise with independent samples drops only with 1/√N.",
    "howItWorks": "1) Get the position and normal of the visible point from the G-buffer or the primary ray. 2) Pick a point on the light using blue noise or stratified sampling. 3) Offset the origin along the normal to avoid self-intersection and end the ray at the sample. 4) Trace and stop at the first opaque hit. 5) Average, then filter in space and time. A 2D example: a light of width 1 at height 4 and a blocker at height 1 give a penumbra of 1·1/3 ≈ 0.33. A point that sees 65% of the light may return 0.75 when tested with 4 samples.",
    "problemsSolved": [
      "How do I get a shadow that is sharp at contact and soft far from the object?",
      "How can a window or light panel cast shadows without being treated as a point?",
      "How do I get rid of jagged and detached shadows without tuning shadow map resolution?"
    ],
    "whenToUse": [
      "The GPU has hardware ray tracing and shadow quality matters to the image.",
      "Lights have a visible size and the penumbra must change with distance.",
      "Offline rendering or a reference image to check shadow maps against."
    ],
    "whenNotToUse": [
      "Targets include phones or browsers without access to hardware ray tracing.",
      "Many large lights with less than one ray per pixel available and no denoiser.",
      "Hard, distant shadows where cascaded shadow maps are already enough."
    ],
    "advantages": [
      "The penumbra follows from the geometry and the light size.",
      "No dependence on shadow map resolution or projection.",
      "The same test works for point, directional and area lights."
    ],
    "limitations": [
      "Few samples give noise, and the denoiser may blur contacts or leave trails behind moving objects.",
      "An origin with no offset causes acne; a large offset, in scene units, detaches the shadow from the object.",
      "Alpha-tested geometry needs a shader or a candidate loop and makes each ray more expensive.",
      "Animated meshes require acceleration structure updates, and geometry missing from it casts no shadow."
    ],
    "applications": [
      "Sun shadows in DXR or Vulkan games.",
      "Area lights in architectural visualization.",
      "Product rendering in path tracers.",
      "Ground truth for tuning rasterized shadows."
    ],
    "aiBasicPrompt": "Implement ray-traced shadows for a rectangular light. Inputs: G-buffer position and normal, light corners and acceleration structure. Output: visibility texture in [0,1], 1 ray per pixel. Accept when the shadow is sharp at contact and widens with distance.",
    "aiAdvancedPrompt": "Write a shadow pass with ray queries for an area light. Inputs: depth, normal, TLAS, light rectangle, frame index. Parameters: N samples per pixel, normal offset in scene units, tMax equal to the distance to the sample minus a small margin. Use animated blue noise, end at the first opaque hit, and output visibility and blocker distance for the denoiser. Check: with high N, penumbra width on a test plane matches L·h/(H−h); a zero-size light gives a hard shadow; no acne on lit flat surfaces.",
    "aiCaveats": [
      "Check that origin, direction and TLAS are in the same coordinate space.",
      "A tMax beyond the sample lets geometry behind the light cast shadows.",
      "Reusing the same random sequence every frame stops temporal accumulation from converging.",
      "Do not apply the visibility to ambient or indirect light."
    ]
  },
  "ray-traced-translucency": {
    "summary": "Traces rays through glass, water and other dielectrics, computing refraction, internal reflection and the light absorbed along the path inside the material.",
    "technicalExplanation": "At each interface the ray splits into a reflected part and a transmitted part. Snell's law, n1·sin θ1 = n2·sin θ2, gives the new direction, and the Fresnel equations give the reflected fraction F (about 0.04 for glass with n = 1.5 seen head on). The transmitted share is 1 − F. When leaving a denser medium, if (n1/n2)·sin θ1 > 1 there is no transmitted ray: this is total internal reflection. Inside the medium, Beer-Lambert attenuates light per channel with T = exp(−σa·d), where d is the distance travelled between interfaces. This covers clear and tinted materials. A milky look requires simulating scattering in the volume, and frosted glass needs a microfacet BSDF with many samples.",
    "howItWorks": "1. The ray hits the surface and the sign of dot(direction, normal) tells whether it is entering or leaving. 2. Pick n1 and n2 and compute F. 3. Under total internal reflection the ray only reflects. 4. Otherwise the path tracer picks reflection with probability F or refraction with 1 − F. 5. For the inside segment, multiply the path weight by exp(−σa·d). Example: with σa = 0.5 per cm and d = 2 cm, exp(−1) ≈ 0.37 of the light in that channel gets through. For glass with n = 1.5 the critical angle is asin(1/1.5) ≈ 41.8°. 6. Repeat until the ray leaves the scene or hits the bounce limit.",
    "problemsSolved": [
      "How do I render a glass that distorts what is behind it?",
      "How do I make a liquid darker and more saturated where it is thicker?",
      "How do I show off-screen objects through a transparent one?"
    ],
    "whenToUse": [
      "Glass, gems and liquids where distortion and thickness are clearly visible",
      "Scenes with several transparent layers or off-screen objects visible through refraction",
      "Reference images to validate screen-space approximations"
    ],
    "whenNotToUse": [
      "Thin flat windows, where alpha blending or unbent transmission is enough",
      "Real-time budgets without ray tracing hardware or room for several bounces",
      "Skin, wax and marble, which depend on subsurface scattering"
    ],
    "advantages": [
      "Uses the actual scene geometry, including what the camera cannot see",
      "Handles entry, exit and total internal reflection in the same loop",
      "Absorption follows the real distance travelled"
    ],
    "limitations": [
      "Each interface can spawn two rays; without random selection or a cap, cost grows exponentially with depth",
      "A low bounce limit leaves black areas where internal reflection is frequent",
      "Open meshes or flipped normals give the wrong n1/n2 pair and absorption distance",
      "Straight shadow rays do not bend at the interface; caustics need another technique"
    ],
    "applications": [
      "Product visualization of bottles, perfume and lenses",
      "Jewelry, with repeated internal reflections in gems",
      "Water and glass in ray-traced games",
      "Offline rendering for film and architecture"
    ],
    "aiBasicPrompt": "Implement glass traversal in a path tracer: take direction, normal and IOR; return the reflected or refracted direction using Fresnel and total internal reflection. Test: with IOR 1.5, internal rays above 41.8° must only reflect.",
    "aiAdvancedPrompt": "Add dielectrics to the path tracer. Inputs: IOR, RGB absorption coefficient per scene unit, maximum bounces. Decide entry or exit from the sign of dot(d, n). Pick reflection with probability F, otherwise refract. Apply exp(−σa·d) only on inside segments. Offset the new ray origin to the correct side of the surface. Outputs: radiance and the count of paths cut by the limit. Check: IOR 1 with σa = 0 leaves the background unchanged; a 2-unit slab with σa = 0.5, seen head on and ignoring Fresnel, transmits 0.37.",
    "aiCaveats": [
      "Normalize direction and normal, and flip the normal when the ray is leaving the medium",
      "σa is per unit length: convert if the scene uses meters and the material was authored in centimeters",
      "For refraction the origin epsilon must go to the transmitted side; on the wrong side the ray hits the same face again",
      "Overlapping volumes, such as ice in a filled glass, require medium priority tracking"
    ]
  },
  "ray-traced-caustics": {
    "summary": "Traces light paths that reflect or refract off specular surfaces and accumulates where they land, producing the focused bright patterns seen under glass, water and metal.",
    "technicalExplanation": "A caustic is a path from the light through one or more specular surfaces to a diffuse surface. A path tracer starting at the camera rarely finds it when the light is small, so the result is noise. The usual fix is to reverse direction: emit photons from the light, each carrying a share of the flux, follow them through reflection and refraction (Snell's law, Fresnel) and record the hit on the first diffuse receiver. Irradiance comes from density: E ≈ ΣΦ / (π r²), where Φ is the flux of each photon and r the gather radius. The brightness appears because the same power falls on a smaller area. A large radius blurs the pattern; a small one with few photons looks grainy. In real time, photons are drawn on screen as elliptical footprints and filtered over time.",
    "howItWorks": "1. From the light, emit photons only toward the specular objects and split among the photons the flux the light sends in those directions. 2. At each specular hit, reflect or refract and attenuate by the material. 3. At the first diffuse hit after a specular one, store position, direction and flux. 4. Estimate irradiance by gathering within radius r or by splatting each photon footprint. Example: 50 photons of 0.002 W inside a disc of r = 0.05 m add up to 0.1 W over 0.00785 m², so E ≈ 12.7 W/m². 5. Add it to direct lighting and reduce noise with temporal history. 6. Emit more photons where the screen needs detail.",
    "problemsSolved": [
      "How do I show the light pattern a drinking glass casts on a table?",
      "How do I draw the moving bright lines on a pool floor that follow the waves?",
      "Why does my path tracer show scattered white dots under a glass sphere instead of a patch of light?"
    ],
    "whenToUse": [
      "Glass, water or polished metal are central to the scene and the light pattern helps the material read.",
      "The light or the specular object moves, so a precomputed texture would be wrong.",
      "The GPU supports ray tracing and the frame budget has room."
    ],
    "whenNotToUse": [
      "The caustic is a background detail: a projected animated texture is much cheaper.",
      "The scene is static and a baked lightmap is enough.",
      "The target lacks hardware ray tracing, as many phones do."
    ],
    "advantages": [
      "The pattern follows the actual geometry, light and index of refraction.",
      "It reuses the acceleration structure already built for other ray-traced effects.",
      "It reaches paths that camera-based path tracing samples very poorly."
    ],
    "limitations": [
      "Density estimation is biased: the gather radius trades blur for grain.",
      "Photons spread over large areas leave gaps, and temporal reprojection smears when water moves fast.",
      "Cost grows with photon count, bounce count and splatting overdraw.",
      "Large lights and rough surfaces wash out the pattern, which then costs a lot for a barely visible effect."
    ],
    "applications": [
      "Pool floors and underwater scenes in games",
      "Rendering jewelry, glassware and bottles",
      "Product and architectural visualization with glass",
      "Visual studies of reflectors and lenses"
    ],
    "aiBasicPrompt": "Implement photon-traced caustics for a glass sphere (index 1.5) above a plane. Inputs: light position and flux, photon count. Output: an irradiance texture on the plane. Accept it if the focal spot is brighter than direct light without the sphere.",
    "aiAdvancedPrompt": "Implement a GPU caustics pass using photon tracing. Inputs: TLAS, lights with flux in watts, specular materials with index of refraction and roughness. Parameters: photons per frame, maximum bounces, photon radius or footprint, temporal history weight. Emit only toward specular objects, apply Snell and Fresnel, handle total internal reflection, store only paths with at least one specular event and splat with additive blending, compensating for footprint area. Check that total energy on the receiver does not exceed emitted flux, and that doubling photons keeps mean brightness and lowers variance.",
    "aiCaveats": [
      "Each photon carries the flux of the sampled beam divided by the number of photons emitted. Without this, brightness changes with photon count.",
      "Adding caustics on top of shadow rays that pass through glass as transparent counts the same light twice.",
      "A ray origin without offset causes self-intersection on the refracting surface; the index ratio must invert when leaving the glass.",
      "The gather radius is in world units: a value that works in meters fails in a centimeter scene."
    ]
  },
  "importance-sampling": {
    "summary": "Draws more samples where the integrand contributes more and divides each one by its PDF, cutting Monte Carlo noise without changing the expected value.",
    "technicalExplanation": "Monte Carlo estimates the integral of f as the average of f(x)/p(x), with x drawn from density p. The average is correct for any p that is positive wherever f is nonzero. What p changes is the variance. The closer p is to the shape of f, the less f(x)/p(x) fluctuates, and with f ≥ 0 and p proportional to f the variance is zero. That would require knowing the integral already, so renderers use an approximation: the BRDF lobe, the cosine or the light directions. Error still falls as 1/√N; the gain is in the constant. A bad p, small where f is large, raises variance and produces very bright pixels (fireflies).",
    "howItWorks": "1. Pick a p that resembles f and is easy to sample. 2. Generate a uniform u and invert the CDF to get x. 3. Sum f(x)/p(x) and divide by N. Example: integrate x² over [0,1], which equals 1/3. With uniform samples the variance is 4/45 ≈ 0.089. With p = 2x, x = √u and each sample is worth x/2; variance drops to 1/72 ≈ 0.014, 6.4 times lower. In path tracing, lights and BRDF are two strategies. Multiple importance sampling (MIS) weights each one, for instance with the power heuristic: w_a = p_a² / (p_a² + p_b²).",
    "problemsSolved": [
      "How do I reduce path tracing noise without casting many more rays?",
      "Why does a small bright light fill the image with bright specks?",
      "How do I choose the next ray direction on a glossy surface?"
    ],
    "whenToUse": [
      "Integrands concentrated in small regions, such as low-roughness reflections or small lights",
      "HDR environment map lighting with a bright sun or windows",
      "Prefiltering environment maps for image-based lighting"
    ],
    "whenNotToUse": [
      "When the integral has a cheap closed form, such as one point light on a surface",
      "When the integrand is nearly constant over the domain and uniform sampling is enough",
      "When you cannot evaluate the PDF of the samples you generate"
    ],
    "advantages": [
      "Lower variance for the same sample count",
      "The estimator stays unbiased if p covers the whole support of f",
      "MIS combines strategies without knowing which one is best at each point"
    ],
    "limitations": [
      "Solid-angle and area PDFs must be converted before comparing them: p_ω = p_A · r² / |cos θ|",
      "A sample with near-zero p and large f makes fireflies; p equal to zero where f is nonzero biases the result",
      "A p that follows only the BRDF or only the light ignores the other factor and visibility",
      "CDF tables for environment maps cost memory and must be rebuilt when the map changes"
    ],
    "applications": [
      "Offline and real-time path tracing",
      "GGX BRDF sampling",
      "HDR environment map sampling",
      "Direct lighting with many lights",
      "Image-based lighting precomputation"
    ],
    "aiBasicPrompt": "Implement cosine-weighted hemisphere importance sampling. Inputs: a normal and two uniform numbers in [0,1). Outputs: a direction and PDF = cos θ / π. Check that the mean cos θ of the samples is close to 2/3.",
    "aiAdvancedPrompt": "Add direct lighting with MIS to a path tracer. Inputs: hit point, normal, BRDF and a list of area lights. At each vertex, take one sample from the light and one from the BRDF, convert both PDFs to solid angle and combine them with the power heuristic (β = 2). Do not count emission twice and handle perfectly specular BRDFs outside MIS. Acceptance: at high sample counts the image mean must match the version without MIS, and MSE at low sample counts must be lower on the test scenes.",
    "aiCaveats": [
      "Check that the PDF you divide by belongs to the distribution that generated the direction, in the same measure",
      "Guard divisions by a near-zero PDF; clamping the result reduces fireflies but adds bias",
      "Verify that directions and the normal are in the same space, local or world"
    ]
  },
  "blue-noise-sampling": {
    "summary": "Picks random numbers for neighboring pixels so that the error becomes high-frequency noise, less visible and easier to filter at low sample counts.",
    "technicalExplanation": "Blue noise is a signal with little energy at low frequencies. In rendering at 1 sample per pixel, independent random numbers (white noise) spread error across all frequencies and form blotches. A blue noise texture tiled over the screen gives neighboring pixels very different values, so a low-pass filter, such as the denoiser blur or the eye, removes much of the error. Per-pixel error does not shrink: its arrangement across the image changes. A void-and-cluster mask also keeps the property under thresholding: pixels with value < t form well spaced points for any t. The gain is largest with few samples and few dimensions. At high sample counts, low-discrepancy sequences are usually the better choice.",
    "howItWorks": "1) Build a mask offline, for example 64x64, with void-and-cluster: each lit pixel spreads Gaussian energy exp(-d²/(2σ²)) with wrap-around edges, σ ≈ 1.5. 2) Move points from the tightest cluster to the largest void until it settles. 3) Rank pixels by removal and insertion order and divide by the total. 4) In the shader, read the mask at (x mod 64, y mod 64) and use the value as the random number. With a 0.25 threshold, 1024 of the 4096 texels turn on, without clumps. 5) To animate, use spatiotemporal masks (STBN), which are also blue noise over time at each pixel.",
    "problemsSolved": [
      "How can a 1 sample per pixel image look less blotchy?",
      "How do I hide banding in a gradient or a low step count raymarch?",
      "How should I jitter rays so the denoiser cleans the result better?"
    ],
    "whenToUse": [
      "Stochastic effects at 1 or a few samples per pixel, such as soft shadows and ambient occlusion",
      "Dithering before quantizing color or alpha",
      "Ray start jitter in volumes and screen space reflections"
    ],
    "whenNotToUse": [
      "Reference renders with hundreds of samples, where convergence matters more than the error pattern",
      "High-dimensional integrals, such as long paths in path tracing",
      "Final images that get upscaled or lossy compressed, which breaks the per-pixel pattern"
    ],
    "advantages": [
      "Costs one texture fetch per value",
      "Error is less visible for the same ray count",
      "Gives spatial filters and TAA a better input"
    ],
    "limitations": [
      "The mask repeats: small tiles show a periodic pattern",
      "Adding the golden ratio or offsetting the texture each frame keeps only one of the two qualities, spatial or temporal",
      "Moving pixels under TAA lose the temporal benefit",
      "Mask generation is expensive: the naive version grows with the square of the texel count"
    ],
    "applications": [
      "Ray traced shadows at 1 ray per pixel",
      "Real-time ambient occlusion and stochastic reflections",
      "Fog and cloud raymarching",
      "Dithered transparency and LOD transitions"
    ],
    "aiBasicPrompt": "Replace the per-pixel random number in my shader with a blue noise texture tiled over the screen. Input: current shader and a 64x64 single channel texture. Output: code that reads it with no filtering and no sRGB conversion. Criterion: at 1 sample, error after a 4x4 blur is lower than with white noise.",
    "aiAdvancedPrompt": "Implement blue noise sampling in my stochastic effect. Inputs: shader, resolution, samples per pixel, sampled dimensions and whether TAA is on. Generate or load spatiotemporal masks (STBN) and index them by (x mod L, y mod L, frame mod T). Use texelFetch or nearest filtering on linear data. For several dimensions, use vector textures or distinct spatial offsets and document the correlation. Outputs: code, a toggle between white and blue noise, and an error capture against an accumulated reference. Criterion: same mean as the reference after many frames and lower MSE after a blur.",
    "aiCaveats": [
      "Bilinear filtering, mipmaps, texture compression or sRGB change the values and destroy the spectrum",
      "Normalized UV coordinates stretch the mask; index by integer pixels",
      "Reusing one value for two dimensions puts the samples on a diagonal",
      "Half resolution with upscaling enlarges the noise and moves it to lower frequencies"
    ]
  },
  "denoising": {
    "summary": "Filtering that reconstructs a clean image from a Monte Carlo render with few samples per pixel, using scene data to keep edges sharp.",
    "technicalExplanation": "The error of a Monte Carlo estimator falls as 1/√N: halving the noise takes 4 times as many samples. A denoiser trades that variance for some bias by combining pixels that are likely to see the same lighting. An edge-aware filter computes the output as sum(h·w·c) / sum(h·w), where h is the spatial kernel, c is the neighbor color and w drops when color, normal or position differ from the center pixel. Normal and position come from the G-buffer and are far less noisy than the color. Two families are common: analytic filters, such as the à-trous wavelet and SVGF, which adds temporal accumulation and variance estimation, and neural networks, such as Open Image Denoise, which takes the color and optionally albedo and normal.",
    "howItWorks": "1. Render the noisy color and store normal, position and albedo per pixel. 2. Divide color by albedo so you filter lighting without blurring texture. 3. Apply a 5x5 kernel with weights 1/16, 1/4, 3/8, 1/4, 1/16 on each axis, multiplied by the edge weights. 4. Repeat while doubling the spacing (1, 2, 4, 8, 16): 5 passes of 25 reads cover a width of 125 pixels. 5. Multiply by albedo. A 1D example: values 0.2, 0.8, 0.5, 5 and 5, with the last two on another surface (weight 0). The center becomes (0.2 + 4·0.8 + 6·0.5) / 11 ≈ 0.58.",
    "problemsSolved": [
      "How do I remove the grain from a path traced render without waiting for thousands of samples?",
      "How do I smooth noise without blurring outlines and textures?"
    ],
    "whenToUse": [
      "Real-time path tracing or ray traced effects at about 1 sample per pixel",
      "Offline renders and previews with a limited time per frame",
      "Lightmap bakes with few samples"
    ],
    "whenNotToUse": [
      "Reference images used to validate a renderer, which must converge without filter bias",
      "Scenes that already converge within the time budget",
      "Noise caused by numerical error or a bug, which the filter only hides"
    ],
    "advantages": [
      "Greatly lowers the sample count needed for a usable image",
      "Cost depends on resolution and little on scene complexity",
      "Runs as a separate stage after the renderer"
    ],
    "limitations": [
      "Adds bias: contact shadows, caustics and fine detail can disappear",
      "Reflections and transparency mislead the guides, since normal and depth belong to the first surface",
      "Temporal accumulation with wrong reprojection leaves ghosting and lagging light",
      "Fireflies at low sample counts turn into large blotches after filtering"
    ],
    "applications": [
      "Path tracing in games",
      "Film and animation rendering",
      "Architecture and product visualization",
      "Lightmap baking"
    ],
    "aiBasicPrompt": "Implement an à-trous denoiser in a compute shader. Inputs: noisy HDR color, normal and depth. Output: color filtered in 5 passes. Check that noise drops on flat areas and that geometric edges stay sharp.",
    "aiAdvancedPrompt": "Implement an edge-aware denoiser using the à-trous wavelet. Inputs: linear HDR radiance, albedo, world-space normal and world position. Divide radiance by max(albedo, 0.001), run 5 passes of 5x5 with step 2^i and kernel 1/16, 1/4, 3/8, 1/4, 1/16, with separate exponential weights for color, normal and position and sigmas exposed as parameters, then multiply by albedo at the end. Use ping-pong textures. Acceptance: RMSE against a converged reference is lower than that of the noisy input, with no visible halo at edges.",
    "aiCaveats": [
      "Filter in linear HDR, before tone mapping",
      "The position sigma depends on scene scale: a value tuned in meters fails in a scene in centimeters",
      "Do not read and write the same texture between passes, use ping-pong",
      "A NaN or infinity in one pixel spreads to its neighborhood on every pass"
    ]
  },
  "svgf": {
    "summary": "A denoiser for path tracing at about 1 sample per pixel: it accumulates reprojected frames and filters harder where variance signals more noise.",
    "technicalExplanation": "SVGF separates albedo from lighting and removes noise from the light only. Each pixel stores color and the luminance moments (m1, m2), blended with history: c = alpha*current + (1-alpha)*previous, with alpha = 0.2 in the paper. The variance var = m2 - m1² measures how much the pixel still fluctuates. It steers a five-level 5x5 à-trous filter whose step doubles at each level. A neighbor's weight is wz*wn*wl: depth, normal and luminance. In wl = exp(-|lp - lq| / (4*sqrt(var) + eps)), high variance accepts different neighbors and low variance keeps detail. Cost depends on resolution and little on the scene: the paper reports about 10 ms at 1920x1080 on a Titan X Pascal.",
    "howItWorks": "1. Divide color by the G-buffer albedo. 2. Reproject each pixel with motion vectors and reject history when depth, normal or mesh ID disagree. 3. Blend color and moments. E.g. m1 = 0.5, m2 = 0.29 and a new luminance of 1.0 give m1 = 0.6, m2 = 0.432 and var = 0.072. 4. With fewer than 4 frames of history, estimate variance over a 7x7 window. 5. Run five à-trous passes that filter color and variance; variance goes through a 3x3 Gaussian before it enters wl. 6. The first pass output becomes the color history. 7. Multiply by albedo.",
    "problemsSolved": [
      "How do I clean up a path-traced image with only 1 sample per pixel in real time?",
      "How do I remove noise without blurring object edges and sharp shadows?",
      "How do I stop the image from flickering between frames?"
    ],
    "whenToUse": [
      "Global illumination, soft shadows or occlusion computed with few rays per pixel",
      "A renderer with a noise-free G-buffer: depth, normals, mesh IDs and motion vectors",
      "When you need an open denoiser you can read and tune, with no neural network"
    ],
    "whenNotToUse": [
      "Stochastic depth of field, motion blur or transparency on primary rays",
      "Offline rendering that can afford thousands of samples per pixel",
      "When a ready vendor denoiser such as NRD already covers your signal and platform"
    ],
    "advantages": [
      "Sets filter strength per pixel from measured variance",
      "Temporal accumulation raises the effective sample count without tracing more rays",
      "Needs only buffers a hybrid renderer usually has"
    ],
    "limitations": [
      "Moving shadows can detach from their caster because history does not notice the lighting changed",
      "Noisy specular reflections come out blurred, and luminance-only variance can smear color",
      "In very dark regions with almost no useful samples, variance is unreliable and noise flickers",
      "Subpixel geometry in the G-buffer makes the weights reject neighbors, so noise remains"
    ],
    "applications": [
      "Path-traced global illumination in games",
      "Ray-traced soft shadows from area lights",
      "Diffuse reflections with few rays",
      "Interactive previews in architecture and product tools"
    ],
    "aiBasicPrompt": "Implement an SVGF denoiser in compute shaders. Inputs: 1 sample per pixel color, albedo, depth, normals, mesh IDs and motion vectors. Output: filtered color. Success: with a still camera, error against an accumulated reference must be lower than the input's.",
    "aiAdvancedPrompt": "Implement SVGF as separate passes. Inputs: direct and indirect lighting at 1 spp, albedo, depth and its gradient, world-space normals, mesh IDs, motion vectors and history. Demodulate albedo. Reproject with a per-tap consistency test. Accumulate color and moments with alpha = 0.2. Use 7x7 spatial variance when history is shorter than 4 frames. Run 5 passes of 5x5 à-trous with sigma_z = 1, sigma_n = 128, sigma_l = 4. Feed back the first pass output. Output: remodulated color and a variance map. Success: report RMSE against a reference, still and moving, and GPU time per pass.",
    "aiCaveats": [
      "Depth, gradient and normals must be in the same space for the two frames you compare; a wrong unit or space rejects history across the whole screen",
      "Without clamping var = m2 - m1² to zero, floating point error yields the square root of a negative number and a NaN that history spreads",
      "History and moments need floating point buffers swapped every frame and recreated on resize",
      "Camera-only motion vectors leave trails on animated objects"
    ]
  },
  "nrd-denoising": {
    "summary": "NVIDIA library that denoises real-time ray tracing with spatio-temporal filters: ReBLUR and ReLAX for diffuse and specular, SIGMA for shadows.",
    "technicalExplanation": "At about 1 path per pixel, every pixel is a noisy estimate. NRD lowers variance by reusing samples from earlier frames (through motion vectors) and from neighbors that the G-buffer marks as the same surface (depth, normal, roughness). ReBLUR uses a recurrent blur, ReLAX is an à-trous filter, and SIGMA handles shadows only, one light at a time. The ray hit distance (hitT) guides how the signal is treated. Material color stays out of the filter: radiance is divided by albedo beforehand (for specular, by a preintegrated BRDF) and multiplied back afterwards. The library is API agnostic and only describes compute dispatches that the application runs.",
    "howItWorks": "1) The path tracer writes diffuse and specular radiance separately, with hitT. 2) It writes the guides: IN_MV (old = new + MV), IN_NORMAL_ROUGHNESS and IN_VIEWZ. 3) Material is demodulated: radiance 0.40 with albedo 0.80 becomes 0.50. 4) Inputs are packed with NRD.hlsli functions; ReBLUR compresses hitT. 5) NRD accumulates over time and filters in space. 6) The application unpacks and remodulates: 0.50 × 0.80 = 0.40. For shadows, the ray goes from the point to the light; SIGMA_FrontEnd_PackPenumbra turns the occluder distance into a penumbra radius, stored in IN_PENUMBRA.",
    "problemsSolved": [
      "How do I clean up grainy ray tracing at one path per pixel without rendering offline?",
      "How do I keep textures sharp while filtering noisy lighting?",
      "How do I smooth shadows traced with very few samples per light?"
    ],
    "whenToUse": [
      "Real-time path tracing or ray-traced effects at about 1 sample per pixel",
      "An engine that provides motion vectors, normal, roughness and viewZ",
      "Ray-traced shadows from sun, moon, spot or omni lights (SIGMA)"
    ],
    "whenNotToUse": [
      "Offline or still rendering, where accumulating more samples is affordable",
      "A renderer with no access to a G-buffer or motion vectors",
      "WebGL targets, which cannot run the library's compute passes"
    ],
    "advantages": [
      "Separate filters per signal type: diffuse, specular, occlusion and shadow",
      "Graphics API agnostic, with an optional NRI-based integration layer",
      "Published cost on an RTX 4080 at 1440p: 2.55 ms for ReBLUR diffuse and specular, 0.40 ms for SIGMA"
    ],
    "limitations": [
      "Disocclusions reset history, so noise returns in newly visible areas",
      "Fireflies (a high-energy sample divided by a tiny PDF) become blotches the filter removes poorly",
      "Wrong motion vectors, scale or viewZ space cause ghosting and history rejection",
      "History and transient textures use GPU memory that grows with resolution"
    ],
    "applications": [
      "Ray-traced global illumination in games",
      "Specular reflections with varying roughness",
      "Soft shadows from the sun and local lights",
      "Interactive path-traced visualization"
    ],
    "aiBasicPrompt": "Integrate NRD into my path tracer. Inputs: diffuse and specular radiance with hitT, motion vectors, normal with roughness, and viewZ. Use REBLUR_DIFFUSE_SPECULAR. Output: both signals filtered and remodulated. Success: with a still camera the image settles without losing texture detail.",
    "aiAdvancedPrompt": "Integrate REBLUR_DIFFUSE_SPECULAR and SIGMA_SHADOW through NRD Integration. Demodulate diffuse by albedo and specular by the preintegrated BRDF (NRD_MaterialFactors). Pass hitT without the primary segment and without dividing by PDF; compress it with REBLUR_FrontEnd_CompressHitDist. IN_MV is unjittered, with old = new + MV. Linear roughness = sqrt(alpha). Enable CommonSettings::enableValidation. Success: the validation layer shows no suspected jitter in motion vectors, moving objects leave no trails, and output is compared side by side with an accumulated reference.",
    "aiCaveats": [
      "IN_MV follows old = new + MV and must be unjittered; a flipped sign causes ghosting",
      "IN_VIEWZ is view-space Z in the same space as the matrices given to NRD, not nonlinear depth",
      "For hitT, do not sum all path segment lengths or divide by the PDF",
      "Do not invent resource or setting names: check NRDDescs.h and NRD.hlsli for your version, since the API changes between releases"
    ]
  }
};
