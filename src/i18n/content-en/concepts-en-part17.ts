import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART17: Record<string, ConceptTranslationEn> = {
  "hlod": {
    "summary": "Merges groups of nearby objects into a single simplified proxy mesh for distant views, cutting both draw calls and triangles.",
    "technicalExplanation": "Regular LOD swaps each object's mesh, yet 1000 distant objects still cost 1000 items to test and draw. HLOD arranges the scene as a tree: every inner node holds a proxy standing in for all its descendants, with merged and simplified geometry and usually materials baked into one. Each node carries a geometric error in meters. Projected to the screen: errorPx = error × screenHeightPx / (2 × distance × tan(fov/2)). If errorPx is within the limit, draw the proxy and skip the subtree; otherwise descend to the children. What gets drawn is always a cut through the tree. The price is memory and disk for proxies plus offline build time, paid again when content changes.",
    "howItWorks": "1. Offline, group nearby objects (grid, octree or hand-made clusters). 2. For each group, merge the meshes, simplify them and bake materials into an atlas. 3. Store the proxy's geometric error and repeat for the levels above. 4. At runtime, walk the tree from the root, comparing error in pixels with the limit. Example with a 1080 px screen, 60° fov and a 16 px limit: a district with 8 m error seen from 1000 m projects to 7.5 px and becomes 1 draw. At 300 m it projects to 25 px, so it opens into 4 groups with 1 m error. At 50 m each group projects to 19 px and opens into 25 buildings, 100 draws in total.",
    "problemsSolved": [
      "How do I show a whole city on the horizon without thousands of draw calls?",
      "How do I keep something visible where the original objects are not loaded yet?"
    ],
    "whenToUse": [
      "Open worlds, cities and industrial plants with many static objects seen from afar",
      "Geospatial datasets too large for memory, streamed in tiles",
      "Scenes where per-object LOD is in place and draw calls are still high"
    ],
    "whenNotToUse": [
      "Objects that move, open or break individually",
      "Small scenes where the camera never gets far from the groups",
      "Many copies of one mesh that instancing already draws in a few calls"
    ],
    "advantages": [
      "A whole group becomes one draw call with one material",
      "Fewer nodes to test during culling and LOD selection",
      "The proxy stands in while detailed content is not in memory"
    ],
    "limitations": [
      "A merged proxy is culled and shaded as one block: you cannot hide a single object",
      "Instances turn into duplicated geometry in the proxy, and baked atlases take memory and disk",
      "Editing, moving or destroying an object leaves the proxy stale until the next build",
      "Swapping proxy and children pops visibly without a low error limit, hysteresis or a transition"
    ],
    "applications": [
      "Distant skylines and city blocks in open-world games",
      "3D cities and photogrammetry in maps using 3D Tiles",
      "Viewing industrial plants and large CAD models",
      "Stand-ins for unloaded cells in world streaming"
    ],
    "aiBasicPrompt": "Implement HLOD for static objects: group them by grid cell, generate a merged and simplified proxy per cell, and show either the proxy or the originals based on distance. Report draw calls before and after.",
    "aiAdvancedPrompt": "Build an HLOD pipeline. Inputs: static meshes with transforms and materials, cell size, screen height, fov and maximum error in pixels. Offline: build a quadtree, merge and simplify each node, bake colors into an atlas and store the geometric error in meters. At runtime: traverse the tree, compute error in pixels from the distance to the bounding volume, apply hysteresis and hide a parent only once all its children are loaded. Verify: no object appears twice or goes missing, and the distant view uses at most one draw call per selected node.",
    "aiCaveats": [
      "Apply world transforms before merging, including the normal matrix and flipped winding under negative scale",
      "Measure distance to the node's bounding volume; using the center delays refinement of large groups",
      "Keep geometric error in the same unit as distance, with parent error larger than child error",
      "Free the buffers and textures of unloaded tiles to avoid leaking GPU memory"
    ]
  },
  "virtual-geometry": {
    "summary": "Splits dense meshes into clusters at several levels of detail and, each frame, loads and draws only those needed to keep the error below one pixel.",
    "technicalExplanation": "The mesh becomes a DAG of clusters (up to 128 triangles each in Nanite). Each level groups neighboring clusters, simplifies the group with its boundary locked and cuts it into new clusters. Groupings change between levels, so no edge stays locked forever. Every node stores an error that only grows toward the root. A cluster is drawn when its own projected error fits the limit and its parent's does not: errorPx ≈ error · H / (2 · d · tan(fov/2)). Because the test is local and monotonic, the GPU can evaluate clusters in parallel and still get a crack-free cut. Cost then follows screen pixels more than scene triangles.",
    "howItWorks": "Offline: the mesh is split into clusters, then grouped, simplified to about half and split again until only the root remains. Example: 4 clusters of 128 (512 triangles) become 256 triangles in 2 clusters. At runtime: the GPU picks the cut by error, culls what is off camera or occluded (two-pass Hi-Z), rasterizes IDs into a visibility buffer (small triangles in a compute software rasterizer) and shades materials afterwards. Missing geometry pages are requested from disk. With 0.01 m error at 1080p and 60° fov, 10 m gives 0.94 px, so the simplified level is good enough; 5 m gives 1.87 px, so it is not.",
    "problemsSolved": [
      "How do I show multi-million polygon models without authoring every LOD by hand?",
      "How do I avoid the visible pop when an object switches level of detail?",
      "How do I use scenes whose geometry does not fit in GPU memory?"
    ],
    "whenToUse": [
      "Scenes with many dense assets, such as scans and high-resolution sculpts",
      "Large worlds where the same object is seen both very close and very far",
      "An engine that already ships it, such as Nanite in Unreal Engine 5"
    ],
    "whenNotToUse": [
      "Low triangle count scenes, where the fixed cost of the pipeline does not pay off",
      "Unsupported targets, such as forward rendering, VR stereo or MSAA with Nanite",
      "Translucent content or morph targets, which Nanite does not accept"
    ],
    "advantages": [
      "Detail varies across a single object without swapping the whole mesh",
      "Draw cost grows slowly with asset density",
      "Only visible geometry at the requested level has to be resident"
    ],
    "limitations": [
      "Foliage, strands and porous surfaces simplify poorly and cause heavy overdraw",
      "World Position Offset deformation is limited and needs a maximum displacement for culling",
      "Ray tracing uses a fallback mesh by default, which can differ from the rasterized geometry",
      "A custom renderer needs a simplifier, DAG builder, streaming and a rasterizer"
    ],
    "applications": [
      "Games with photogrammetry environments",
      "Virtual production and real-time film",
      "Visualization of architecture and heavy CAD models",
      "Viewing digitized heritage objects"
    ],
    "aiBasicPrompt": "Explain how to enable Nanite on the static meshes of my Unreal Engine 5 project. Input: asset list with triangle counts and materials. Output: which to enable, which to leave out and why. Check in the Nanite visualization mode that the chosen ones are not rendering the fallback mesh.",
    "aiAdvancedPrompt": "Implement a virtualized geometry prototype. Inputs: indexed mesh, pixel error limit (default 1), resolution and fov. Offline: clusters of up to 128 triangles, groups of neighbors, 50% simplification with the group boundary locked, re-split and a monotonic error per group. At runtime: select in compute the clusters with projected parentError > limit and projected clusterError <= limit. Output: serialized DAG and visible cluster list. Acceptance: no cracks at any distance, a test confirming parent error >= child error and a triangle count that drops with distance.",
    "aiCaveats": [
      "Compare projected error and limit in the same unit: an error in meters needs distance, fov and screen height",
      "All clusters of a group must use the same error and sphere for the decision, or cracks appear",
      "Measure distance to the bounding sphere and handle a camera inside it to avoid dividing by zero",
      "Nanite's supported feature list changes between Unreal versions; check the docs for your version"
    ]
  },
  "meshlets": {
    "summary": "Splits a mesh into small groups of triangles, each with its own bounds, so the GPU can discard invisible groups before rasterizing them.",
    "technicalExplanation": "A meshlet is a block with a cap on vertices and triangles (NVIDIA suggests 64 and 126), using 8-bit local indices into a vertex list. Each block stores a bounding sphere and a normal cone: a mean axis and cutoff = sin(α), where α is the largest angle between a normal and the axis. With v = center - camera and radius r, every triangle faces away if dot(v, axis) ≥ cutoff·|v| + r. The sphere also drives frustum and occlusion tests. Culling cost grows with the meshlet count, and the gain depends on how many get rejected. If the block's normals reach 90° or more from the axis, the cone rejects nothing.",
    "howItWorks": "1) Offline, group neighboring triangles within the limits. A 1,000,000 triangle mesh yields at least 7,937 meshlets of 126. 2) Compute a sphere and a cone for each. 3) At runtime, a task or compute shader tests every meshlet against the frustum, the cone and, if present, Hi-Z. 4) Only survivors reach the mesh shader or become indirect draws. Cone example: with α = 30°, cutoff = 0.5. Ignoring the radius, a meshlet with dot(v/|v|, axis) = 0.7 is culled, and one with 0.3 is drawn.",
    "problemsSolved": [
      "How do I stop the GPU from processing the parts of a dense model the camera cannot see?",
      "How do I drop pieces of a large object when only part of it is on screen?"
    ],
    "whenToUse": [
      "Dense static meshes such as CAD, photogrammetry and scenes with millions of triangles.",
      "GPU-driven pipelines with mesh shaders, or compute plus indirect draws.",
      "Large objects that are often partly off screen or occluded."
    ],
    "whenNotToUse": [
      "Low-triangle scenes bound by pixel shading or CPU.",
      "Targets without mesh shaders or compute to build the draw list.",
      "Meshes heavily deformed at runtime without updated bounds."
    ],
    "advantages": [
      "Finer culling than per object.",
      "Culling runs on the GPU, with no CPU walk over triangles.",
      "The same cluster works as the unit for LOD and streaming."
    ],
    "limitations": [
      "Cone and sphere live in object space: non-uniform scale or skinning breaks the test unless bounds are adjusted.",
      "Vertices on meshlet borders are duplicated and processed more than once.",
      "Highly curved or noisy surfaces produce wide cones that rarely cull.",
      "A win over the classic vertex pipeline is not guaranteed and varies by GPU."
    ],
    "applications": [
      "Viewing large CAD models.",
      "Virtualized geometry with cluster hierarchies.",
      "Game environments with many dense objects.",
      "3D scan viewers."
    ],
    "aiBasicPrompt": "Split an indexed mesh into meshlets of at most 64 vertices and 126 triangles. Input: positions and indices. Output: meshlets with vertices, local indices, sphere and normal cone. Check: every triangle appears exactly once.",
    "aiAdvancedPrompt": "Implement GPU meshlet culling. Inputs: meshlets built with meshoptimizer (max 64 vertices, 126 triangles, cone_weight 0.25), model matrix and camera. In a compute or task shader, test the sphere against the 6 frustum planes and the cone with dot(center - camera, axis) ≥ cutoff·distance + radius. Output: a compact list of visible meshlets and indirect draw arguments. Acceptance: the image with culling on matches the image with culling off pixel for pixel; show the number of meshlets rejected by each test.",
    "aiCaveats": [
      "Bring center and axis into the camera's space and multiply the radius by the largest scale; non-uniform scale needs separate handling for the cone.",
      "Disable the cone test for double-sided materials.",
      "If axis and cutoff are quantized to 8 bits, round conservatively so visible triangles are never culled.",
      "8-bit local indices cap each meshlet at 256 vertices. In meshoptimizer up to v0.25, the triangle limit must be divisible by 4: use 124 instead of 126."
    ]
  },
  "mesh-simplification": {
    "summary": "Reduces a mesh's triangle count by collapsing edges, starting with those that change the shape least. The error can include UVs, normals and colors.",
    "technicalExplanation": "An edge collapse merges two vertices; inside a manifold mesh it removes one vertex and two triangles. The quadric error metric (Garland and Heckbert, 1997) stores a 4x4 matrix Q per vertex, the sum of p·pᵀ over the planes p = (a, b, c, d) of the adjacent faces, with unit normal (a, b, c). The cost of placing the vertex at v = (x, y, z, 1) is vᵀQv, the sum of squared distances to those planes. On collapse, Q = Q1 + Q2, with no need to revisit the original mesh. Pairs sit in a priority queue keyed by cost, cheapest first. The cost is an approximation and does not bound the maximum distance to the original. UVs, normals and colors must enter the metric or become constraints, or textures will distort.",
    "howItWorks": "1. Compute Q for each vertex from its face planes. 2. For each edge, add Q1 + Q2 and pick the position v with the lowest vᵀQv: the solution of a 3x3 system or, if it is singular, an endpoint or the midpoint. 3. Queue edges by cost. 4. Collapse the cheapest, drop degenerate faces and update the neighbors. 5. Stop at a triangle count or an error limit. Example: with planes z = 0 (twice) and x = 0, endpoints (0,0,0) and (1,0,0) cost 0 and 1, and the midpoint costs 0.25. The first one wins.",
    "problemsSolved": [
      "How do I cut the triangles of a scanned model without losing its silhouette?",
      "How can I automatically make lighter versions of a model for when it is far away?",
      "How do I make a heavy 3D file load and render faster on the web?"
    ],
    "whenToUse": [
      "Building LOD chains for static models in the asset pipeline.",
      "Cleaning up dense photogrammetry, scan or sculpt meshes.",
      "Creating proxies for collision, shadows or distant objects."
    ],
    "whenNotToUse": [
      "Low poly models, where every edge defines the shape.",
      "When you need clean quad topology for deformation or editing: retopologize instead.",
      "Every frame on the CPU for large meshes: build the levels ahead of time."
    ],
    "advantages": [
      "Controls the output by triangle count or by error.",
      "Keeps corners and curvature better than uniform vertex clustering.",
      "Runs offline and adds no per-frame computation."
    ],
    "limitations": [
      "UV seams and hard normals duplicate vertices and can stall the reduction short of the target.",
      "Simplifying neighboring parts separately opens cracks unless borders are locked.",
      "Foliage, wires and loose pieces lose area and vanish at low levels.",
      "Skin weights and morph targets left out of the metric break deformation."
    ],
    "applications": [
      "LODs for games and web viewers",
      "Preparing scans and photogrammetry",
      "Cluster hierarchies in virtualized geometry",
      "Optimizing CAD models for real time"
    ],
    "aiBasicPrompt": "Simplify this indexed mesh to 25% of its triangles using edge collapse with quadric error metrics. Preserve borders and UV seams. Return the new index buffer, the final triangle count and the resulting error.",
    "aiAdvancedPrompt": "Generate 50%, 25% and 10% LODs for a glTF mesh with meshoptimizer. Input: positions, indices, normals and UVs. Use meshopt_simplifyWithAttributes with weights for normals (about 1) and UVs (tune to density), a relative target_error per level, and meshopt_SimplifyLockBorder if the mesh is one piece of a larger set. Convert the error to object units with meshopt_simplifyScale. Check: report triangles and error per level, fail if a level ends more than 10% above target, and confirm there are no out of range indices or degenerate triangles.",
    "aiCaveats": [
      "meshoptimizer's target_error is relative to the mesh extents, not in meters.",
      "The index target may not be reached: read the returned size instead of assuming the requested count.",
      "Welding vertices by position alone erases UV seams and hard normals.",
      "Collapses can flip triangles if the implementation does not compare normals before and after."
    ]
  },
  "gpu-driven-rendering": {
    "summary": "The GPU tests scene visibility in compute shaders and writes its own draw commands. The CPU stops issuing one draw call per object.",
    "technicalExplanation": "The scene lives in GPU buffers: transforms, bounding volumes, meshes and materials. A compute shader reads them, rejects what cannot be seen and writes indirect draw arguments, which the API consumes without the CPU reading the result. The CPU only uploads changes and records a few commands, so its cost no longer grows with the visible object count. The GPU now pays O(n) culling per view. A multi-draw cannot rebind textures between draws, so materials must be fetched by index (bindless or texture arrays) and geometry must sit in shared buffers.",
    "howItWorks": "1. The CPU uploads only scene changes. 2. A compute shader tests each instance against the frustum and, optionally, a depth pyramid (Hi-Z). 3. Survivors may be split into clusters that are tested again. 4. Each visible item reserves a slot with an atomic counter and writes its command. 5. An indirect draw with a count reads the buffer. Example: if 1,200 of 10,000 instances pass, the counter ends at 1,200 and only those commands run.",
    "problemsSolved": [
      "How can I draw hundreds of thousands of objects without the CPU becoming the bottleneck?",
      "How can I skip offscreen or hidden geometry without reading data back from the GPU?"
    ],
    "whenToUse": [
      "Scenes with many objects or clusters where CPU draw call time dominates the frame",
      "Several views per frame, such as shadow cascades, that repeat culling",
      "Dense geometry that benefits from per-cluster culling"
    ],
    "whenNotToUse": [
      "Scenes with a few hundred draws, where instancing and CPU culling are enough",
      "Targets without compute shaders or indirect drawing",
      "Projects whose game logic needs visibility results on the CPU in the same frame"
    ],
    "advantages": [
      "CPU time almost independent of the visible object count",
      "Fine-grained culling per cluster or triangle that the CPU cannot afford",
      "Visibility data stays on the GPU, with no round-trip synchronization"
    ],
    "limitations": [
      "Occlusion against last frame's depth fails when the camera or objects move; a second pass is needed to recover newly visible items",
      "Debugging is hard: the draw list only exists on the GPU and a bad index renders garbage or crashes the driver",
      "Without multi-draw indirect count, you keep zero-instance commands or issue one indirect draw per batch",
      "Transparent objects that need sorting fit poorly into a list compacted in parallel"
    ],
    "applications": [
      "Open worlds with many prop and vegetation instances",
      "Cluster-based virtualized geometry",
      "Crowds and dense cities",
      "Shadow passes with many views"
    ],
    "aiBasicPrompt": "Convert my renderer to GPU-driven drawing: a compute shader frustum culls instances (input: transforms and bounding spheres) and writes indirect draw arguments. The CPU must not loop over objects. Show a visible instance counter.",
    "aiAdvancedPrompt": "Implement a GPU-driven pipeline in my engine. Inputs: global vertex and index buffers, mesh table, instances (matrix, bounding sphere, meshId, materialId). Passes: compute frustum culling; two-phase occlusion with a depth pyramid reduced with the conservative operator for the Z convention in use; compaction with an atomic counter; multi-draw indirect with count, or the fallback the API supports. Materials fetched by index. Output: draw commands and tested versus drawn statistics. Acceptance: image matches the unculled renderer while the camera moves, and CPU time stays flat from 1k to 100k instances.",
    "aiCaveats": [
      "Frustum planes and spheres must share a space; non-uniform scale requires the largest axis for the radius",
      "Reset the counter before each dispatch and add the barrier between the compute write and the indirect argument read",
      "Check the target for indirect count and non-zero firstInstance support; APIs and GPUs differ",
      "With reversed-Z, both the Hi-Z reduction and the comparison flip"
    ]
  },
  "indirect-draw": {
    "summary": "The draw command reads its arguments from a GPU buffer. A compute shader can then decide how much to draw without sending the result back to the CPU.",
    "technicalExplanation": "In a direct draw, the CPU passes index and instance counts as arguments. In an indirect draw, it records only the call, with a buffer and an offset, and the GPU reads the values when it executes. In WebGPU, drawIndexedIndirect reads five 32-bit integers (20 bytes): indexCount, instanceCount, firstIndex, baseVertex and firstInstance. drawIndirect reads four. The CPU still encodes the pass and picks pipelines and bind groups. What it no longer needs to know is the quantity. Multi-draw indirect goes further: one call consumes an array of records, and the Count variant also reads from a buffer how many records to run. Vulkan and OpenGL have this. In standard WebGPU, each indirect call issues one draw.",
    "howItWorks": "1) Create a buffer with INDIRECT and STORAGE usage. 2) Each frame, reset instanceCount and keep indexCount fixed. 3) A compute shader tests each instance against the frustum; for each visible one, it does atomicAdd on instanceCount and writes the id to a compact list. 4) In the render pass, drawIndexedIndirect(buffer, 0) uses the total. 5) The vertex shader looks up the id in the list by instance_index. Example: with 1000 cubes and 240 visible, the record is [36, 240, 0, 0, 0] and the GPU draws 240 × 12 = 2880 triangles.",
    "problemsSolved": [
      "How do I draw only what a compute shader approved without reading the result back on the CPU?",
      "How do I draw a number of particles that only the GPU knows?",
      "How do I cut the CPU cost of issuing thousands of draw calls?"
    ],
    "whenToUse": [
      "Instance or meshlet culling done in a compute shader.",
      "Particles or procedural geometry whose count is produced on the GPU.",
      "Scenes with many draws on an API with multi-draw indirect."
    ],
    "whenNotToUse": [
      "The CPU already knows the count and there are few draws.",
      "The target has no compute shaders, such as WebGL 2.",
      "You hope to speed up shading or overdraw: indirect drawing does not change per-pixel cost."
    ],
    "advantages": [
      "Avoids GPU-to-CPU readback and the stall it causes.",
      "Compute writes the same argument buffer that the draw reads.",
      "With multi-draw, CPU cost barely grows with the number of draws."
    ],
    "limitations": [
      "Bad arguments are hard to debug: the CPU cannot see the values without copying and mapping the buffer.",
      "In WebGPU, a nonzero firstInstance without the indirect-first-instance feature turns the draw into a no-op, with no error.",
      "A draw with zero instanceCount is still issued and has command overhead.",
      "Each different mesh or material still needs its own record and, without bindless, state changes on the CPU."
    ],
    "applications": [
      "Culling instanced vegetation and crowds.",
      "GPU particle systems.",
      "Meshlet rendering and GPU-driven rendering.",
      "Procedural geometry generated in compute."
    ],
    "aiBasicPrompt": "Implement an instanced draw with drawIndexedIndirect in WebGPU. A compute shader takes the positions, does frustum culling and writes instanceCount. Verify by copying the buffer and checking the count against a JS test.",
    "aiAdvancedPrompt": "Implement GPU culling in WebGPU for N instances of one mesh. Inputs: a storage buffer with one bounding sphere per instance and 6 frustum planes in world space. Outputs: a compact list of visible ids and a 20-byte buffer with INDIRECT | STORAGE | COPY_DST | COPY_SRC usage. Reset instanceCount every frame before the dispatch, compact with atomicAdd and draw with drawIndexedIndirect at offset 0. Keep firstInstance at 0. Acceptance: for a fixed camera, the instanceCount read back equals the CPU reference culling, with no validation errors.",
    "aiCaveats": [
      "Forgetting to reset instanceCount accumulates earlier frames and overflows the id list.",
      "The offset is in bytes and a multiple of 4; with several indexed records the stride is 20 bytes.",
      "Planes and spheres must share one coordinate space, with the radius multiplied by the instance scale.",
      "Do not assume multi-draw in standard WebGPU: issue one drawIndexedIndirect per record."
    ]
  },
  "hierarchical-instanced-meshes": {
    "summary": "Groups instances of one mesh into a cluster tree, so culling and LOD selection happen per group without testing every copy.",
    "technicalExplanation": "Plain instancing draws many copies in few calls but does not know which ones are visible. Here a spatial tree stores in each node a bounding volume and a contiguous range of the instance buffer. A node outside the frustum rejects its whole range, a node inside accepts it, and only a crossing node descends. Invariant: a parent volume contains its children and each instance belongs to one leaf. CPU cost grows with visited nodes, not with the instance total. The price is granularity: culling and LOD apply to the cluster, so some off-screen instances get submitted. In Unreal this is the HISM component, suited to thousands of instances that do not move.",
    "howItWorks": "1) Sort instances by position and split them until each leaf holds few. 2) Store matrices in tree order, so each node becomes a start and a count. 3) Each frame, test the root against the frustum and maximum distance. 4) Reject, accept or descend. 5) Pick the LOD from the cluster distance or screen size and merge neighboring ranges with the same LOD. 6) Issue one draw per range. Example: 4096 instances, 4 children per node, leaves of 64. If the view covers exactly the first quarter, 5 tests (root and 4 children) accept 1024 instances, against 4096 one-by-one tests.",
    "problemsSolved": [
      "How do I draw a forest with thousands of trees without processing the ones behind the camera?",
      "Why does my InstancedMesh draw every copy when only a corner is on screen?"
    ],
    "whenToUse": [
      "Thousands of static copies spread over an area larger than the view, such as trees, rocks and poles",
      "Scenes limited by vertex cost from off-screen or distant instances",
      "Hardware where per-instance GPU culling is expensive or unavailable"
    ],
    "whenNotToUse": [
      "Many instances move, since the tree must be updated or rebuilt",
      "Few instances, or nearly all of them always visible",
      "The scene already uses per-instance GPU culling or virtualized geometry such as Nanite"
    ],
    "advantages": [
      "Rejects thousands of instances with one test",
      "Allows a different LOD per region while keeping instancing",
      "Cuts vertex work without creating one object per copy"
    ],
    "limitations": [
      "A partly visible cluster also submits its instances outside the frustum",
      "LOD changes per group, which shows as a block pop when clusters are large",
      "Very small leaves multiply draws and cancel the instancing gain",
      "Moving or removing instances leaves volumes and buffer order stale"
    ],
    "applications": [
      "Vegetation on open terrain",
      "Scattered rocks and debris",
      "Repeated street furniture",
      "Modular pieces in large environments"
    ],
    "aiBasicPrompt": "Group this mesh's instances into a spatial tree and frustum cull per cluster. Input: matrices and the mesh bounding sphere. Output: visible ranges (start, count). Show drawn instance counts before and after.",
    "aiAdvancedPrompt": "Implement hierarchical instancing for a static mesh. Inputs: world-space matrices, mesh local AABB, camera, LOD distances and maximum leaf size (parameter). Build the tree once, reorder the buffer so each node is a contiguous range, and compute AABBs that account for rotation and scale. Each frame, return ranges per LOD with neighbors merged. Criteria: no visible instance may be missing compared with a brute-force test; log nodes tested, instances submitted and draw calls; no per-frame allocation.",
    "aiCaveats": [
      "Compute node volumes with each instance's scale and rotation; positions alone clip meshes at the edges",
      "Matrices and frustum must be in the same space, including the parent object's transform",
      "Reordering the buffer changes instance indices; keep a remap table for picking and updates",
      "In WebGL, drawing a range that does not start at zero requires moving the attribute offset or compacting the buffer"
    ]
  },
  "octahedral-impostors": {
    "summary": "An impostor that stores views of an object in an atlas indexed by octahedral mapping and blends the views nearest to the camera direction to avoid popping.",
    "technicalExplanation": "A 3D direction has only two degrees of freedom, so it fits in a square. Octahedral mapping divides the vector by |x|+|y|+|z|, projects the sphere onto an octahedron and folds the lower half into the corners. Each point of an N x N grid in that square becomes a prerendered view with color, normal and depth. At runtime the object-to-camera direction, in object space, goes through the same mapping and lands in a grid triangle; its three corners are the views to blend, using barycentric weights. The hemi-octahedral variant covers only the upper hemisphere and makes better use of the atlas when nobody looks from below. Geometry cost is one quad; the cost moves to memory (2048² in RGBA8 is 16 MiB per map, without mips) and to three samples per map per pixel.",
    "howItWorks": "1. Offline, compute the object's bounding sphere. 2. For each grid point, decode the direction and render the object with an orthographic camera, writing albedo with alpha, normal and depth into the atlas. 3. At runtime, face a quad toward the camera and bring the view direction (object to camera) into object space. 4. Encode the direction and find the triangle. Example with N = 9: direction (5, 8, 3) becomes uv (0.656, 0.594) and grid (5.25, 4.75). Views (5,4), (5,5) and (6,5) get weights 0.25, 0.5 and 0.25. 5. Project the ray onto each view's plane to get UVs, correct parallax with depth, blend and light with the normal.",
    "problemsSolved": [
      "How do I show thousands of distant trees or buildings without drawing each mesh?",
      "How do I stop an image-based distant object from popping when the camera circles it?"
    ],
    "whenToUse": [
      "Rigid vegetation, rocks and buildings seen from afar in large numbers.",
      "The last LOD level when the camera can orbit or fly over the object."
    ],
    "whenNotToUse": [
      "Objects the camera sees up close, where per-view resolution and blending show.",
      "Characters and objects that deform or animate, since the atlas holds a single pose."
    ],
    "advantages": [
      "Each instance costs a few triangles, whatever the source mesh.",
      "Transitions between views are continuous, without the hard swap of a single-view impostor.",
      "With normal and depth in the atlas, the object responds to lighting and can write depth."
    ],
    "limitations": [
      "Blending views causes ghosting on thin branches and self-occluding parts, even with parallax correction.",
      "Without padding between frames, mips mix neighboring views in the atlas.",
      "An atlas with several maps takes a lot of texture memory per object type.",
      "Three fetches per map and the overdraw of cutout quads weigh on the fragment shader."
    ],
    "applications": [
      "Forests in open-world games.",
      "Distant skylines and city blocks.",
      "Rock and debris fields.",
      "HLOD proxies in large scene visualization."
    ],
    "aiBasicPrompt": "Build an octahedral impostor for the given mesh: generate an N x N view atlas with albedo, alpha and normal, and a shader that blends the 3 neighboring views. Verify that the weights sum to 1 and that a full orbit shows no popping.",
    "aiAdvancedPrompt": "Implement instanced hemi-octahedral impostors. Inputs: mesh, N, atlas resolution, padding per frame. Baker: bounding sphere, orthographic camera per decoded direction, maps for albedo+alpha, object-space normal and depth. Runtime: view direction in object space (include instance rotation), grid triangle, barycentric weights, ray projection onto each view plane, depth parallax, same three frames across the quad. Acceptance: weights sum to 1, encode/decode round trip error below 1e-6, silhouette close to the mesh at the switch distance, no bleeding between frames in mips.",
    "aiCaveats": [
      "Use the view direction in object space; without the instance rotation the wrong view is picked.",
      "Do not select frames per vertex: all four quad vertices need the same trio.",
      "Check which axis is up in the mapping, since swapping Y and Z shifts the views.",
      "Baked normals must be transformed to world space before lighting."
    ]
  },
  "billboards": {
    "summary": "Textured quads whose orientation is recomputed from the camera, used to draw particles, icons, labels or distant vegetation with very few triangles.",
    "technicalExplanation": "A billboard is a quad whose basis (right, up, forward) comes from the camera. Each vertex is P = C + x·right + y·up, with C at the center. Screen-aligned billboards take right and up from the first two rows of the view matrix rotation, shared by every quad. Spherical ones use forward = normalize(camPos - C), right = normalize(cross(worldUp, forward)) and up = cross(forward, right), one basis per object. Cylindrical ones lock the up axis and project forward onto the horizontal plane. Each item costs 4 vertices and 2 triangles; the real expense is usually filling overlapping transparent pixels.",
    "howItWorks": "1. Store the center C and the 2D corners (x, y) of the quad. 2. Pick a mode. 3. Build right and up. 4. Compute P = C + x·width·right + y·height·up, then apply view and projection. Example: C = (0,0,0) with the camera at (3,4,0). Spherical gives forward = (0.6, 0.8, 0), right = (0, 0, -1) and up = (-0.8, 0.6, 0): the quad tilts about 53° to face the camera. Cylindrical gives forward = (1, 0, 0) and keeps up = (0, 1, 0): the quad stays upright.",
    "problemsSolved": [
      "How can I show thousands of sparks or distant leaves without modeling each one in 3D?",
      "How can a label or icon stay readable from any camera angle?",
      "How can a flat tree turn toward the viewer without tipping over when seen from above?"
    ],
    "whenToUse": [
      "Roughly symmetric particles, smoke, glows and halos.",
      "Labels, markers and icons anchored to points in a scene.",
      "Distant vegetation or props seen from near eye level."
    ],
    "whenNotToUse": [
      "Close-up objects, where the lack of parallax and volume shows.",
      "Asymmetric shapes that must look different from each angle; use impostors with several captured views.",
      "Nearby objects in VR: stereo vision exposes the flat plane."
    ],
    "advantages": [
      "Only 2 triangles per item.",
      "Orientation can be computed in the vertex shader, with no CPU matrix updates.",
      "Works well with instancing and texture atlases."
    ],
    "limitations": [
      "The spherical basis breaks down when forward is parallel to world up: the cross product is zero and normalization fails.",
      "Cylindrical billboards seen from above turn edge-on and vanish.",
      "Overlapping transparent quads cause overdraw and need back-to-front sorting with alpha blending.",
      "The quad cuts through the ground and other geometry along a visible straight line."
    ],
    "applications": [
      "Particle systems in games.",
      "Labels in data visualization and 3D maps.",
      "Background forests and crowds.",
      "Lamp halos and stars."
    ],
    "aiBasicPrompt": "Implement billboards in Three.js: take a list of positions and a texture, create one Sprite per position sized in world units, and confirm each one keeps facing you while the camera orbits.",
    "aiAdvancedPrompt": "Write a vertex shader for instanced billboards with three modes: screen-aligned, spherical and Y-axis cylindrical. Inputs: per-instance center, size in world units, quad corner, viewMatrix, projectionMatrix and cameraPosition. Output: gl_Position. Handle forward parallel to up with a fallback axis. Pass condition: with the camera at 80° elevation, cylindrical mode keeps up = (0,1,0) and spherical mode keeps dot(forward, direction to camera) ≈ 1.",
    "aiCaveats": [
      "In GLSL's column-major view matrix, right is (V[0][0], V[1][0], V[2][0]) and up is (V[0][1], V[1][1], V[2][1]); reading the columns inverts the rotation.",
      "Center and camera position must be in the same space; convert first if the parent is rotated or scaled.",
      "A Three.js Sprite is screen-aligned and cannot act as a cylindrical billboard without a custom shader.",
      "With sizeAttenuation false on a perspective camera, scale no longer means world size."
    ]
  },
  "silhouette-detail": {
    "summary": "Spend polygons where they change the model's outline and leave interior relief to normal maps, so the shape stays recognizable on a small budget.",
    "technicalExplanation": "The silhouette is made of edges between a face turned toward the camera and one turned away. A geometric error there shows against the background. A normal map changes shading but leaves that outline as it is. For an arc of on-screen radius r approximated at n segments per full circle, the maximum deviation is e = r * (1 - cos(π / n)). Doubling n cuts the error to about a quarter. Since the silhouette depends on the view, a static asset has to protect the outlines of the likely views. View-dependent methods refine at run time where the normal is close to perpendicular to the view direction.",
    "howItWorks": "1. Set the distances and angles the object will be seen from. 2. Pick a maximum error in pixels. 3. For each curve on the outline, compute the segments: n = ceil(π / acos(1 - e / r)). With r = 200 px, 16 segments miss by 3.84 px, 32 by 0.96 px, and a 0.5 px limit needs 45. 4. Remove loops that affect neither the outline nor deformation or shading. 5. Move fine relief into a normal map. 6. Build the LODs while protecting the outline, and compare the black mask of each LOD with the original.",
    "problemsSolved": [
      "Why does my model have a faceted outline even with a good normal map?",
      "Where should I spend triangles so the object stays recognizable?",
      "How do I cut polygons without the object changing shape at a distance?"
    ],
    "whenToUse": [
      "Props, characters and parts with curves seen against the background.",
      "LOD creation and retopology under a fixed triangle budget.",
      "Objects identified by shape, such as weapons, vehicles and trees."
    ],
    "whenNotToUse": [
      "Flat surfaces or ones always seen head on, where interior relief matters more.",
      "Virtualized geometry pipelines that already refine by pixel error and need no manual LODs."
    ],
    "advantages": [
      "Improves the perceived shape without raising the triangle count.",
      "Avoids small triangles in areas a normal map can handle."
    ],
    "limitations": [
      "The outline moves with the camera: optimizing for one view can leave another faceted.",
      "Removed loops can harm shading and deformation during animation.",
      "Geometric error metrics with no view term cannot tell which edge will be on the outline."
    ],
    "applications": [
      "Game prop modeling",
      "Character and vehicle LOD chains",
      "3D models for web and mobile",
      "View-dependent simplification"
    ],
    "aiBasicPrompt": "Reduce this model to the given triangle budget. Preserve the outline seen by the listed cameras, move interior relief into a normal map, and deliver before and after silhouettes for each view.",
    "aiAdvancedPrompt": "Inputs: source mesh, triangle budget, cameras (position, vertical FOV, resolution) and maximum outline error in pixels. Distribute segments along outline curves with n = ceil(π / acos(1 - e / r)), with r projected to pixels. Protect open borders, hard edges, UV seams and joint loops. Simplify the interior first. Outputs: mesh, normal map and a per-camera report. Acceptance: render binary masks of the source and the result, and confirm that the maximum distance between outlines does not exceed e and that the triangles fit the budget.",
    "aiCaveats": [
      "Checking only the front view hides facets in profile and from above.",
      "Pixel error depends on resolution and FOV: a value in world units does not give the same result everywhere.",
      "Per-pixel relief such as basic parallax mapping does not cut the outline."
    ]
  },
  "bevel-chamfer": {
    "summary": "Replaces hard edges with a flat or rounded strip so normals change gradually and the border catches a specular highlight.",
    "technicalExplanation": "At a hard edge the normal jumps from one face to the other. The band of in-between normals has almost no area, so a light reflection rarely shows up there. A chamfer cuts the edge with one flat face. A multi-segment bevel approximates an arc. For an arc of radius r between faces whose normals differ by θ, each face is set back by d = r·tan(θ/2). At 90 degrees, d = r and the flat chamfer is r·√2 wide. Cost grows with segments: for a box whose corners are split into n² triangles, the total is 12 + 24n + 8n², which gives 12 with no bevel, 44 at n = 1 and 156 at n = 3.",
    "howItWorks": "1) Pick the edges, usually those above an angle limit. 2) Set each neighbouring face back by d. 3) Bridge the two new borders with a strip of one or more segments and close the corners. 4) Fix the normals, with smoothing or weighted normals, so the large faces stay flat. Example: 1 cm radius, edge 2 m away, camera with a 50 degree vertical FOV and 1080 px height. A pixel covers about 1.7 mm, so the flat 1.41 cm strip, seen face-on, spans close to 8 px. At 20 m it is under 1 px and tends to shimmer.",
    "problemsSolved": [
      "Why does my cube look like fake digital plastic, with no glint on its corners?",
      "How do I make a hard object look manufactured, with edges that pick up light?"
    ],
    "whenToUse": [
      "Hard-surface props seen up close, such as furniture, machines and weapons",
      "High-poly meshes used as the source for a normal map bake",
      "Edges that form the silhouette and need to look rounded"
    ],
    "whenNotToUse": [
      "Distant objects where the strip covers less than a pixel",
      "Mass instances on a tight vertex budget",
      "Edges that must meet with no visible gap, such as modules placed face to face"
    ],
    "advantages": [
      "Creates a highlight line that follows light and camera",
      "Makes the shape easier to read without extra textures",
      "Changes the silhouette, which a normal map cannot"
    ],
    "limitations": [
      "Multiplies triangles and vertices: a 12-triangle box becomes 44 with a single segment",
      "A width larger than the geometry allows makes faces intersect; limit the value or clamp it",
      "Unapplied non-uniform object scale makes the width differ per axis",
      "Thin strips produce sliver triangles and specular aliasing at a distance"
    ],
    "applications": [
      "Hard-surface work for games and product visualisation",
      "Architecture and furniture rendering",
      "Mechanical parts coming from CAD",
      "High-poly to low-poly baking"
    ],
    "aiBasicPrompt": "Replace the hard-edged boxes in the scene with the Three.js RoundedBoxGeometry, using a radius in scene units and 2 segments. Keep the outer dimensions and report the triangle count before and after.",
    "aiAdvancedPrompt": "Write a function that takes width, height, depth, radius in metres and segment count and returns a rounded box BufferGeometry with positions, normals and UVs. Keep the radius below half the smallest dimension. Flat faces must have constant normals and the strips must use arc normals, with no visible seams. Check that the bounding box keeps the requested size, every normal has length 1 and no triangle has zero area. Report triangle counts for 1, 2 and 4 segments.",
    "aiCaveats": [
      "The radius is in scene units: 0.01 is 1 cm only if the unit is the metre",
      "Apply object scale before bevelling or the width gets distorted",
      "When swapping geometries at runtime, call dispose() on the old one",
      "Smoothing all normals without weighting makes flat faces look puffy"
    ]
  },
  "weighted-normals": {
    "summary": "Builds each vertex normal as a weighted average of the surrounding face normals, by area or corner angle, so large flat faces do not pick up shading gradients.",
    "technicalExplanation": "A vertex normal is n = normalize(Σ wᵢ·nᵢ), where nᵢ is the unit normal of each incident face. The choice of wᵢ sets the shading. Equal weights depend on how the mesh was triangulated. Area weights let large faces dominate: next to a narrow bevel, the vertex normal stays close to the flat face normal, so the flat face shades flat and the curvature is packed into the bevel. Corner angle weights do not change when a face is subdivided within its own plane. For triangles, the unnormalized cross product e1×e2 has length equal to twice the area, so summing it is area weighting. Vertex positions and triangle count stay the same.",
    "howItWorks": "1. Compute the unit normal and area of every face. 2. At each vertex, or each group split by hard edges, sum wᵢ·nᵢ over the incident faces. 3. Normalize the sum and store it as a custom normal. Example: a vertex touches a flat face of area 10 with normal (0,0,1) and a bevel of area 1 with normal (0.707,0,0.707). Equal weights tilt the normal 22.5° away from the flat face. Area weights give the sum (0.707, 0, 10.707), and the tilt drops to about 3.8°.",
    "problemsSolved": [
      "Why do the flat faces of my beveled model show smudges and shading gradients?",
      "How can I make rounded edges look smooth on a low poly model without adding support loops?"
    ],
    "whenToUse": [
      "Hard surface models with narrow bevels next to large flat faces.",
      "Real-time props and architecture modules where extra loops cost too many triangles.",
      "When generating or editing meshes in code and you need stable recomputed normals."
    ],
    "whenNotToUse": [
      "Organic surfaces with very uneven triangle sizes, where area weighting pulls the normal toward the big ones.",
      "Edges that must stay crisp: use split normals through duplicated vertices or edges marked sharp."
    ],
    "advantages": [
      "Improves shading without moving vertices or adding triangles.",
      "The cost is paid at authoring or load time; the shader reads the normal like any other.",
      "A single linear pass over the faces is enough."
    ],
    "limitations": [
      "Recomputing normals in the engine or on import erases the custom normals.",
      "A normal map baked with different vertex normals or tangent basis shows blotches; bake after setting the normals.",
      "Skinning or morphing changes areas and angles, so the stored normals no longer match the original weights."
    ],
    "applications": [
      "Hard surface weapons, vehicles and props in games.",
      "Modular architecture kits.",
      "Mechanical parts in web product visualization.",
      "Procedural meshes with bevels generated in code."
    ],
    "aiBasicPrompt": "Write a function that takes positions and triangle indices and returns area-weighted vertex normals. Sum the unnormalized cross products and normalize only at the end. Test: a cube with separate vertices per face must return the axis normals.",
    "aiAdvancedPrompt": "Implement weighted normals for an indexed mesh. Inputs: positions, indices, mode (area, angle, area_angle) and hard edge angle in degrees. Output: positions, indices and normals, duplicating vertices where the angle between adjacent faces exceeds the limit. Skip degenerate triangles and never emit NaN when the sum is zero. Verify: every normal has length 1 within 1e-6; in angle mode, subdividing a face within its plane leaves normals unchanged; in area mode, a narrow bevel keeps the normals of the large faces within a few degrees of the face normal.",
    "aiCaveats": [
      "Normalizing each face normal before summing removes the area weight.",
      "Vertices duplicated for UVs or materials sum only some faces and create a seam; group by position without merging hard edges.",
      "Under non-uniform scale, transform normals by the normal matrix (inverse transpose) and renormalize.",
      "On non-indexed BufferGeometry, Three.js computeVertexNormals returns flat per-triangle normals."
    ]
  },
  "smoothing-groups": {
    "summary": "They mark which neighboring faces share vertex normals. Where groups differ, lighting shows a hard edge; where they match, the surface looks smooth.",
    "technicalExplanation": "Lighting uses the normal at each face corner, interpolated across the triangle. In 3ds Max, each face stores a 32-bit mask. Two faces meeting at a vertex smooth together when (a & b) != 0. The corner normal is the normalized sum of the face normals in that set. With no common bit, the same point gets different normals (split normals). Positions stay put, but the GPU buffer must duplicate the vertex, since each vertex carries one normal. A cube with 8 positions and all edges hard becomes 24 vertices and keeps its 12 triangles. In OBJ files, an s number line starts a group and s off or s 0 turns it off.",
    "howItWorks": "1. Compute each face normal with a cross product. 2. At each vertex, gather the faces that share a group. 3. Sum the normals of each set and normalize. 4. Create one GPU vertex per distinct normal. Example: at a cube corner, faces +X and +Y are in group 1 and face +Z in group 2. +X and +Y get (0.707, 0.707, 0). +Z keeps (0, 0, 1). The corner becomes 2 vertices. An automatic alternative is the crease angle: an edge turns hard when the angle between face normals exceeds a threshold, such as 30°.",
    "problemsSolved": [
      "Why does my cube look puffy, with shading smears at the corners?",
      "How do I keep a cylinder smooth on the side and crisp at the cap without adding polygons?",
      "Why does my exported model look fully faceted in the engine?"
    ],
    "whenToUse": [
      "Hard-surface models with curves and corners in the same mesh",
      "Low-poly architecture and mechanical parts without a normal map",
      "Importing formats or tools that use groups, such as OBJ and 3ds Max"
    ],
    "whenNotToUse": [
      "Organic meshes without corners, where a single group is enough",
      "Corners that need a rounded highlight: use a bevel with weighted normals",
      "A fully faceted style, which can use flat shading in the shader"
    ],
    "advantages": [
      "Controls how edges look without moving or adding faces",
      "No fragment shader cost, since only the exported normals change",
      "A bitmask is compact and cheap to test"
    ],
    "limitations": [
      "Each hard edge duplicates vertices in the GPU buffer and lowers vertex cache reuse",
      "The silhouette does not change: a low-sided cylinder still has a polygonal outline",
      "Overlapping masks can join faces transitively, and tools handle this differently",
      "In OBJ, explicit normals (vn) supersede groups, and importers may ignore the s line"
    ],
    "applications": [
      "Hard-surface game props",
      "Architectural visualization",
      "CAD parts converted to meshes",
      "Export pipelines for game engines"
    ],
    "aiBasicPrompt": "Write a function that takes positions, triangles and one smoothing group per triangle and returns per-vertex positions and normals, duplicating vertices on hard edges. Check: a cube with one group per side yields 24 vertices.",
    "aiAdvancedPrompt": "Implement normal generation from 32-bit smoothing group masks. Inputs: positions (Float32Array), indices (Uint32Array), groups (Uint32Array, one per triangle). At each position, join faces whose masks overlap, including transitively; mask 0 stays isolated. Weight each face by its corner angle and normalize. Outputs: positions, normals, indices and a map from new vertex to original. Tests: a cube with six distinct groups yields 24 vertices; with one group, 8; zero area produces no NaN.",
    "aiCaveats": [
      "Degenerate triangles give a zero normal and NaN on normalization",
      "Welding vertices by position only after the computation undoes the hard edges",
      "Non-uniform scale requires transforming normals by the inverse transpose matrix",
      "With normal maps, changing hard edges after baking means baking again"
    ]
  },
  "kitbashing": {
    "summary": "Building a new model by combining ready-made 3D parts: panels, pipes, bolts and modules are placed, scaled and unified instead of modeled from scratch.",
    "technicalExplanation": "Kitbashing is composition. Each placed part is a reference to a mesh plus a transform (position, rotation, scale). As long as the references are kept, geometry memory grows with the number of unique meshes, while processed triangles grow with the number of copies. With instancing, copies sharing a mesh and material go out in one draw call. Merging everything into a single mesh reduces the object count, but duplicates the vertices of every copy and hurts per-part culling. Intersecting parts remain separate shells: hidden faces still cost rasterization and UV space, and there is no continuous topology. The name comes from model making, where pieces from different plastic kits are combined. The result is convincing when scale, texel density, bevels and materials are consistent.",
    "howItWorks": "1. Gather a kit with standard units, pivots and texel density.\n2. Block out the large shape with simple volumes.\n3. Replace the volumes with large parts, then medium ones, then details.\n4. Unify materials and hide seams with edge pieces or decals.\n5. Choose the output: keep instances, merge meshes, or remesh and bake to a low poly.\nExample: 200 parts in total, copies of 8 meshes with 500 triangles each, one material per mesh. The scene draws 100,000 triangles, stores 4,000 unique ones and, with instancing, takes 8 draw calls instead of 200.",
    "problemsSolved": [
      "How do I make a detailed building or ship without modeling every bolt?",
      "How can I try several silhouettes for a concept in a few hours?",
      "How do I build many set variations from a few assets?"
    ],
    "whenToUse": [
      "Concept art and blockouts that need many fast iterations",
      "Hard surfaces with repeating detail: sci-fi, industrial, architecture",
      "Environments where the same parts can be instanced"
    ],
    "whenNotToUse": [
      "Continuous organic shapes that will deform in animation",
      "3D printing or simulation without first uniting the parts into a closed solid",
      "Hero objects seen up close, where seams and repetition show"
    ],
    "advantages": [
      "Cuts modeling, UV and texturing time because the part arrives finished",
      "Stays non-destructive: swapping or moving a part is immediate",
      "Repeated meshes allow instancing"
    ],
    "limitations": [
      "Intersections create hidden faces, overdraw and wrong contact shading in bakes",
      "Mirroring with negative scale reverses triangle winding once the transform is applied",
      "Non-uniform scale distorts bevels and changes texel density",
      "Parts from different sources bring mismatched units, axes and materials, which adds draw calls"
    ],
    "applications": [
      "Modular game environments",
      "Concept art for vehicles, robots and cities",
      "Set dressing in film and animation",
      "Physical model making and miniatures"
    ],
    "aiBasicPrompt": "Assemble a sci-fi industrial outpost using only the parts in the listed kit. Input: mesh names and dimensions in meters. Output: a list of instances with mesh, position, rotation and uniform scale. Acceptance: no floating parts and at most 3 materials.",
    "aiAdvancedPrompt": "Write a kitbashing assembler. Inputs: part catalog (mesh, bounding box, sockets with position and normal, material), blockout volume and seed. Output: instances grouped by mesh and material, each with a 4x4 matrix. Rules: snap socket to socket with opposing normals, uniform scale between 0.8 and 1.2, reject box overlap above 10% of the smaller volume, place large parts before small ones. Mirrored placements use a dedicated mirrored mesh. Acceptance: the same seed yields the same output and the group count equals the number of mesh and material pairs used.",
    "aiCaveats": [
      "The agent may invent part names; validate every reference against the catalog",
      "Parts placed by origin alone will float if pivots are not standardized; use boxes or sockets",
      "Check units and up axis: a centimeter, Z-up kit comes out 100 times too big and lying down in a meter, Y-up scene",
      "The kit license may restrict redistribution or AI use"
    ]
  },
  "modular-assets": {
    "summary": "A kit of interchangeable pieces with standard sizes and pivots that snap to a grid to assemble many different environments.",
    "technicalExplanation": "A modular kit is a set of pieces that share a contract. Each piece fits inside a footprint, a box whose sides are multiples of a base cell, and touches its edge only where it connects to another piece. The pivot always sits in the same place (the bottom center, for instance), so position = k × snap step keeps the fit, as do 90° turns on pieces with a square base. Footprints that are multiples of each other close up: 512 works with 256, but 384 next to 256 leaves gaps or overlaps. Memory grows with the number of unique pieces, while variety comes from combinations. Repeated meshes can be instanced, and separate pieces can be culled.",
    "howItWorks": "1. Pick the cell, say 256 units, from the character, the doors and the floor height. 2. Test the kit with gray boxes before final art. 3. Model wall, corner, floor, door and dead end inside the footprint, with matching edges and the agreed pivot. 4. Build the level with snapping, often at half a cell (128). A 512 room with its left edge at x = 0 ends at x = 512, where the hallway starts, with no gap. 5. Add variation with decals, materials, props and by mixing kits.",
    "problemsSolved": [
      "How do I build many levels or buildings without modeling every space from scratch?",
      "How do I avoid gaps and overlaps when joining walls and floors?",
      "How can a small art team keep several level designers supplied?"
    ],
    "whenToUse": [
      "Interiors, dungeons, cities and bases with repeated structure",
      "Projects whose layout changes a lot during production",
      "Procedural level generation from pieces with connection rules"
    ],
    "whenNotToUse": [
      "Organic landscapes and unique shapes, where the grid shows through",
      "A single scene or hero piece, where the kit cost does not pay off",
      "A landmark seen up close that needs its own silhouette"
    ],
    "advantages": [
      "A few meshes and materials produce many layouts",
      "A fix to one piece reaches every copy",
      "Fast blockout and iteration with snapping"
    ],
    "limitations": [
      "Visible repetition tires players, especially on eye-catching details",
      "Changing a pivot or footprint late means fixing many placed instances",
      "Many separate pieces raise draw calls without instancing or merging",
      "Joints can show normal seams, baked lighting seams or z-fighting on coplanar faces"
    ],
    "applications": [
      "Dungeons and interiors in RPGs",
      "City facades and blocks",
      "Station and spaceship corridors in science fiction games",
      "Web room and architecture configurators"
    ],
    "aiBasicPrompt": "Create a modular kit with wall, corner, floor and door. 256 unit cell, bottom center pivot, 90° rotations. Deliver a table with each piece name and footprint, plus a test that assembles a 2×2 room with no gaps or overlaps.",
    "aiAdvancedPrompt": "Implement a modular level assembler. Inputs: piece catalog (id, footprint in cells, sockets per edge, mesh) and a placement list (id, cell x/z, rotation in multiples of 90°). Outputs: per-instance matrices grouped by id and an error report. Use a 256 unit cell and a bottom center pivot. Reject overlapping cells and incompatible neighboring sockets. Pass criterion: on a 20 piece test layout, zero overlaps, zero incompatible sockets, positions exactly on the grid and one draw call per mesh and material pair.",
    "aiCaveats": [
      "Check units and up axis: meters with Y up and centimeters with Z up break the fit",
      "Rotating a rectangular piece by 90° swaps width and depth around the pivot and can push it off the grid",
      "Do not accumulate float positions; store integer cell indices and convert at the end",
      "Scaling a piece to hide a gap distorts texel density and misaligns the rest of the kit"
    ]
  },
  "occlusion-culling": {
    "summary": "Skips objects that are completely hidden behind nearer ones by testing visibility before spending vertex and pixel work on them.",
    "technicalExplanation": "The depth buffer already resolves visibility per pixel, but only after the GPU has processed the object's vertices. Occlusion culling decides earlier, per object, using a bounding volume (box or sphere). If the whole projected volume lies behind the occluder depth, the object is dropped. The test must be conservative: when in doubt, draw. A false visible costs time; a false hidden leaves a hole in the image. It only pays off when the test is cheaper than the work it avoids. Common forms are GPU occlusion queries, a depth pyramid (Hi-Z), CPU rasterization of occluders, and a potentially visible set (PVS) precomputed per camera region.",
    "howItWorks": "1. Pick large occluders such as walls, buildings and terrain. 2. Write their depth. 3. Project each candidate's bounding volume to get its screen rectangle and nearest point. 4. Compare: if the candidate's nearest point is behind the occluder on every pixel of the rectangle, discard it. Example: a wall at 10 m covers columns 2 to 7. A box at 25 m in columns 3 to 6 is discarded. Another at 25 m in columns 6 to 9 is drawn, because columns 8 and 9 are open. With occlusion queries, the result arrives in a later frame, so the previous visibility is reused.",
    "problemsSolved": [
      "Why is the scene slow when almost everything is hidden behind walls?",
      "How can I stop drawing rooms and buildings the camera cannot see?"
    ],
    "whenToUse": [
      "Interiors, cities and canyons, where few objects show up each frame.",
      "Hidden objects that are expensive in vertices, draw calls or shaders.",
      "Static scenes where a PVS can be computed ahead of time."
    ],
    "whenNotToUse": [
      "Open fields or aerial views, where little is hidden.",
      "Small scenes, where testing costs more than drawing."
    ],
    "advantages": [
      "Cuts draw calls, vertices and pixels for objects that never show.",
      "With a conservative test on current-frame data, the final image is unchanged."
    ],
    "limitations": [
      "Query results lag, so revealed objects can pop in one or more frames late.",
      "Waiting for a query result in the same frame stalls the CPU or GPU.",
      "Loose bounding boxes let hidden objects pass as visible.",
      "A precomputed PVS does not follow doors or walls that move or get destroyed."
    ],
    "applications": [
      "Indoor games with rooms and corridors.",
      "Street-level city visualization.",
      "Walkthroughs of CAD and BIM models with many internal parts.",
      "GPU-driven rendering with per-instance or per-cluster tests."
    ],
    "aiBasicPrompt": "Add occlusion culling to my scene. Input: a list of objects with bounding boxes and a camera. Output: the list of visible ones. Run frustum culling first, stay conservative and report the draw calls saved. The image must match with culling on and off.",
    "aiAdvancedPrompt": "Implement occlusion culling with WebGL 2 occlusion queries. Inputs: objects with AABBs, camera and depth buffer. Use ANY_SAMPLES_PASSED_CONSERVATIVE, draw last frame's visible objects first, front to back, each inside its own query, then test the boxes of hidden ones with color and depth writes off. Read results only when QUERY_RESULT_AVAILABLE is true, never blocking. Treat as visible any new object or one whose box crosses the near plane. Delete queries of removed objects. Acceptance: no visible object stays missing for more than a few frames, and a panel shows draw calls and frame time with and without culling.",
    "aiCaveats": [
      "Comparing linear depth against non-linear depth buffer values culls the wrong objects.",
      "A box crossing the near plane can return zero samples while the camera is inside it.",
      "Creating a new query every frame without deleteQuery piles up GPU memory until garbage collection.",
      "Off-screen objects still need frustum culling."
    ]
  },
  "hi-z-occlusion": {
    "summary": "Discards hidden objects on the GPU by comparing each bounding box with a pyramid that stores the farthest depth of every screen region.",
    "technicalExplanation": "The Z pyramid (HZB) is a mip chain of the depth buffer. Each texel keeps the farthest depth among the texels it covers one level below: max with standard depth, min with reverse-Z. The invariant is conservative: if an object's nearest point lies behind that value everywhere the object lands, none of its pixels would pass the depth test. For a rectangle of w x h pixels, level ceil(log2(max(w, h))) caps the lookup at 2x2 texels, a constant cost per object. The permitted error is drawing something hidden. The guarantee holds only if the depth being read matches the camera and scene under test.",
    "howItWorks": "1) Reduce the depth buffer level by level, in 2x2 blocks, to build the pyramid. 2) Project the bounding box to get a screen rectangle and its nearest depth. 3) Pick the level: a 37x20 pixel rectangle uses ceil(log2 37) = 6, with 64 pixel texels. 4) Read the covered texels and take the largest. If the object is at 0.45 and the largest is 0.30, discard it; if one texel sees the sky (1.0), draw it. In the two-phase version, the first phase tests against last frame's pyramid and draws what passes. The second rebuilds the pyramid, retests the rejects and draws those that became visible.",
    "problemsSolved": [
      "How do I stop drawing thousands of objects that sit behind walls or hills?",
      "How can I test visibility on the GPU without waiting for the result to return to the CPU?",
      "How do I discard hidden geometry in a dynamic scene without precomputing visibility?"
    ],
    "whenToUse": [
      "Scenes with heavy overlap, such as cities, interiors and dense vegetation",
      "Pipelines where a compute shader writes the indirect draw arguments",
      "Many instances or meshlets with a high vertex cost"
    ],
    "whenNotToUse": [
      "Open or top-down views where little hides anything",
      "Scenes with few objects, where building the pyramid costs more than drawing",
      "APIs without compute shaders and indirect draws, such as WebGL 2"
    ],
    "advantages": [
      "Needs no hand-made occluders or precomputation",
      "The test reads few texels however large the object is on screen",
      "Runs on the GPU and feeds indirect draws with no CPU readback"
    ],
    "limitations": [
      "Last frame's pyramid used alone makes newly revealed objects vanish for a frame when the camera or occluder moves",
      "A small hole in an occluder carries the far distance up to the coarse levels and weakens culling",
      "Boxes crossing the near plane have no valid screen rectangle and must be treated as visible",
      "At odd resolutions, reducing only 2x2 blocks drops the last row or column and can cull visible objects"
    ],
    "applications": [
      "Instance and cluster culling in GPU-driven renderers",
      "Cities and interiors in games",
      "Shadow passes, with a pyramid from the light's point of view",
      "Viewing CAD and BIM models with many internal parts"
    ],
    "aiBasicPrompt": "Implement Hi-Z occlusion culling in WebGPU: inputs are the depth buffer and object bounding boxes; output is one visibility flag per object. Accept it if a cube behind a wall is discarded and a cube beside the wall is still drawn.",
    "aiAdvancedPrompt": "Implement two-phase occlusion culling in WebGPU. Inputs: world-space boxes, view and projection matrices, an indirect argument buffer. Build the pyramid in compute with max (min if using reverse-Z), covering the edges of odd dimensions. Phase 1: frustum test and test against the previous pyramid with the previous camera; draw what passes. Phase 2: rebuild the pyramid, retest the rejects and draw what passes. Treat boxes crossing the near plane as visible. Accept it if the image is identical with culling on and off, including during fast camera turns, and the instance count drops behind occluders.",
    "aiCaveats": [
      "Check the depth convention: with reverse-Z the reduction becomes min and the comparison flips",
      "Test against the previous pyramid with the previous matrices, or the rectangle lands in the wrong place",
      "Round the rectangle outward and clamp it to the screen; truncating edges culls visible objects",
      "Do not sample the pyramid with linear filtering: read exact texels"
    ]
  },
  "distance-culling": {
    "summary": "Stops drawing objects beyond a distance limit from the camera, or too small on screen, saving draw calls and vertices where almost nothing would be seen.",
    "technicalExplanation": "Each object is tested by the distance d from the camera to the center of its bounding sphere. With a fixed limit, drop it if d > dmax. With a screen-size rule, estimate the projected diameter: px ≈ r·H / (d·tan(fov/2)), where r is the radius, H the viewport height in pixels and fov the vertical angle. Drop it if px < pmin. The cutoff sits at dc = r·H / (tan(fov/2)·pmin), so large objects survive farther out. The test costs O(n) per frame, compares squares without a square root and can run on the CPU or in a compute shader. It knows nothing about objects behind the camera or hidden: that is the job of frustum and occlusion culling.",
    "howItWorks": "1) Store a world-space center and radius for each object. 2) Set a limit per class: maximum distance, minimum pixels or both. 3) Each frame, compute d² to the camera. 4) Discard what exceeds the limit and submit the rest. 5) Use two thresholds (hide at 100 m, show again at 95 m) to avoid flicker at the edge. Example: H = 1080, fov = 60°, r = 0.5 m and pmin = 2 px give dc ≈ 468 m. A rock with a 5 m radius would only drop near 4.7 km.",
    "problemsSolved": [
      "How do I stop spending draw calls on pebbles and props that barely show up far away?",
      "How do I keep the frame rate up in an open world full of small objects?"
    ],
    "whenToUse": [
      "Large scenes with many small details such as debris, plants and props",
      "When fog, terrain or resolution already hide distant content",
      "As a cheap first filter before more expensive occlusion tests"
    ],
    "whenNotToUse": [
      "Landmarks, horizon silhouettes and objects gameplay must show",
      "Small interiors, where almost everything is within range",
      "When the disappearance is noticeable and an LOD or impostor works better"
    ],
    "advantages": [
      "Short to implement and very cheap per object",
      "Removes the whole object: draw call, vertices and fragments",
      "Tunable per category and per quality level"
    ],
    "limitations": [
      "Objects appear or vanish abruptly (popping) without a fade; hysteresis only stops flicker at the edge",
      "A fixed distance ignores fov and resolution: through a scope, objects that look large disappear",
      "Measuring from the model origin cuts long objects such as walls and bridges too early",
      "With an instanced batch, one test per batch cannot separate the instances"
    ],
    "applications": [
      "Debris, rocks and ground vegetation in open worlds",
      "Interior props seen from outside a building",
      "Distant particles and decals",
      "Quality presets on WebGL and mobile"
    ],
    "aiBasicPrompt": "Add distance culling to my scene: take the object list (world-space center and radius) and the camera, hide those beyond maxDistance and use 5% hysteresis to prevent flicker. Check that the draw call count drops as the camera moves away.",
    "aiAdvancedPrompt": "Implement distance culling with a screen-size rule. Inputs: world-space bounding sphere per object or instance, camera position, vertical fov in radians, viewport height in physical pixels, minPixels and maxDistance per category. Compute px ≈ r·H/(d·tan(fov/2)), compare squares and apply hysteresis between hiding and showing. Test every instance, not only the batch. Outputs: visible list and counters. Acceptance: with H=1080, fov=60°, r=0.5 and minPixels=2, the cutoff is 468 units, and landmarks flagged as permanent never disappear.",
    "aiCaveats": [
      "Update the limit when fov or resolution changes; use framebuffer pixels, not CSS pixels",
      "Multiply the local radius by the object scale before testing",
      "Shadows and reflections may need their own limit, or they vanish together or are left orphaned",
      "Hiding an object frees no memory: geometry and textures stay loaded"
    ]
  },
  "world-streaming": {
    "summary": "Loads and unloads pieces of the world as the player moves, so only the nearby region occupies memory, even on maps far larger than the available RAM.",
    "technicalExplanation": "The world is split into cells on disk. A streaming source (player or camera) decides which ones must be resident. With cell side s and load radius R, the average number of cells touching the circle is 1 + 4R/s + π(R/s)². For s = 128 m and R = 256 m that is about 21.6. Memory scales with this count times the weight of each cell, not with map size. The other limit is a deadline: a cell must be ready before it becomes visible. With speed v and a latency t for reading, decompression and activation, the load radius needs at least v·t of margin beyond the visible distance. At 30 m/s and 2 s, that is 60 m. An unload radius larger than the load radius (hysteresis) prevents reloading the same cell while the player moves along a boundary.",
    "howItWorks": "1. At build time, objects are assigned to grid cells and each cell becomes a package. 2. On each update, measure the distance from the source to the closest point of each nearby cell. 3. Cells within R enter a load queue, ordered by distance and movement direction. 4. Reading and decompression run off the main thread; object creation and GPU uploads are spread over several frames. 5. Cells beyond the unload radius free CPU and GPU memory. Far away, an HLOD stands in for them. Example: s = 128 m, R = 256 m, player at the center of a cell: 21 cells are loaded, because the 4 corners of the 5×5 block are about 272 m away.",
    "problemsSolved": [
      "How do I fit a huge map into the memory of the device?",
      "How do I remove loading screens between areas of the game?",
      "How can the game start without reading or downloading the whole world first?"
    ],
    "whenToUse": [
      "The full world exceeds the memory budget or takes too long to load at once.",
      "The player crosses the space continuously and only sees part of it at any moment.",
      "A large web scene must show the first area before downloading the rest."
    ],
    "whenNotToUse": [
      "The whole scene fits comfortably in memory: a single load is simpler and does not hitch.",
      "The game is split into short stages with natural transitions, where switching levels is enough.",
      "The player teleports constantly without warning, leaving no time to preload the destination."
    ],
    "advantages": [
      "Resident memory depends on radius and local density, not on map size.",
      "Startup is faster because only the surroundings are loaded.",
      "The team can work on separate parts of the world."
    ],
    "limitations": [
      "If the player outruns the reads, you get holes, popping objects or ground without collision.",
      "Creating objects, compiling shaders and uploading textures on the main thread causes frame spikes even with asynchronous reads.",
      "Unloading without freeing GPU geometry, textures and buffers makes memory grow on every lap of the map.",
      "References across cells and player-modified state are lost unless stored outside the cell."
    ],
    "applications": [
      "Open-world games",
      "Flight and driving simulators",
      "3D city and globe viewers on the web",
      "Persistent multiplayer worlds",
      "Virtual tours of large facilities"
    ],
    "aiBasicPrompt": "Implement world streaming on a 2D grid: inputs are player position, cell side, load radius and a larger unload radius; outputs are the lists of cells to load and unload. Verify that walking back and forth across a boundary does not reload cells.",
    "aiAdvancedPrompt": "Build a world streaming manager. Inputs: source position and velocity, cell side, load and unload radii, maximum concurrent loads and a per-frame activation budget in ms. Prioritize by distance and movement direction, cancel requests that left the radius, read and decode in a worker and free GPU resources on unload. Output: a state per cell (absent, loading, ready, visible). Criterion: on a fixed route at top speed, no cell within the visible distance is ever unready, and memory returns to its initial value when the route is repeated.",
    "aiCaveats": [
      "Check units: Unreal distances are in centimeters, while the sample code uses meters.",
      "Measuring from the cell center instead of the closest point unloads cells the player can still reach.",
      "Use Math.floor to find the cell at negative coordinates; truncation merges two cells at the origin.",
      "Far from the origin float32 loses precision (about 8 mm at 100 km in meters); use a floating origin."
    ]
  },
  "virtual-texturing": {
    "summary": "Splits huge textures and their mips into fixed pages and keeps on the GPU only those that visible pixels sample, translating addresses through a page table.",
    "technicalExplanation": "It is virtual memory applied to textures. Every mip is cut into fixed-size pages. A physical cache, an always-resident texture, holds loaded pages in slots. The page table maps (virtual page, mip) to a slot: physical = slot × slot_size + border + in_page_fraction × payload. The border duplicates neighboring texels so filtering does not bleed into an unrelated page. Video memory is bounded by the cache size plus the table, not by the texture size. You pay with an extra lookup per sample and with latency: the CPU only learns what is missing after a frame has been rendered.",
    "howItWorks": "1. A feedback pass writes the wanted page and mip per pixel, usually at reduced resolution. 2. The CPU reads the buffer, removes duplicates and requests missing pages. 3. Pages are loaded, converted and copied into slots, evicting the least recently used. 4. The table is updated. A missing page points to a coarser resident mip. Example: a 1024×1024 page grid, payload 120, border 4, slot 128. At uv (0.3, 0.7) the page is (307, 716) and the fraction (0.2, 0.8). In slot (5, 2) the physical texel is (668, 356).",
    "problemsSolved": [
      "How do I use a single 100,000-pixel terrain texture without running out of video memory?",
      "How can every surface in a level have its own texture with no visible repetition?",
      "How do I load only the part of a texture the camera actually sees?"
    ],
    "whenToUse": [
      "Large worlds with lots of unique texturing that exceeds the VRAM budget.",
      "Assets with very large textures where only part is visible at a time.",
      "Projects with fast storage and a pipeline that already builds bordered pages."
    ],
    "whenNotToUse": [
      "Scenes whose textures fit comfortably in video memory.",
      "Games with a few tiling textures, where the extra sampling cost does not pay off.",
      "Targets where feedback cannot be read back without stalling the GPU."
    ],
    "advantages": [
      "Memory follows what is on screen, capped by the cache size.",
      "Loads per page, so one visible corner does not pull in a whole mip.",
      "Many textures share the same physical cache."
    ],
    "limitations": [
      "Pages arrive late, so textures look blurry or pop on camera cuts and fast turns.",
      "Anisotropic filtering is limited by the border width, and wider borders cost memory.",
      "Each sample needs at least two texture fetches plus address math.",
      "A cache too small for the scene keeps swapping pages (thrashing)."
    ],
    "applications": [
      "Open-world terrain with unique painting.",
      "Lightmaps and environment textures in game engines.",
      "Viewers for satellite imagery and very large maps.",
      "Characters and props with high-resolution texture sets."
    ],
    "aiBasicPrompt": "Implement virtual texturing address translation. Inputs: uv, mip, page table, payload and border. Output: texel in the physical cache and the mip used. If the page is missing, fall back to a coarser mip. Test: slot (5,2), payload 120, border 4, uv (0.3, 0.7) on 1024 pages must give (668, 356).",
    "aiAdvancedPrompt": "Implement software virtual texturing in WebGL2 or WebGPU. Inputs: a texture pre-cut into bordered pages per mip, page size, cache size and maximum uploads per frame. Add a reduced-resolution feedback pass with page and mip, read it back asynchronously, deduplicate, prioritize coarse mips and pages covering more pixels, evict by LRU and keep the root mip resident. Derive the mip from virtual uv derivatives. Acceptance: no empty texels, no seams between pages, constant VRAM while the camera moves and a debug view that colors the resident mip.",
    "aiCaveats": [
      "Compute derivatives and mip from the virtual uv. Physical uv derivatives jump at page boundaries.",
      "8-bit page table coordinates address only 256 slots per axis, and low-precision floats miss texels on large textures.",
      "A synchronous feedback read stalls the pipeline. Use an asynchronous copy and accept a few frames of delay.",
      "Compress each page with its border included and aligned to 4×4 blocks."
    ]
  },
  "runtime-virtual-texturing": {
    "summary": "The GPU composites terrain material, roads and decals into pages of a virtual texture, only where the camera needs them, and reuses the result in later frames.",
    "technicalExplanation": "RVT is a shading cache addressed by world position. A huge virtual texture is split into mipmapped pages; only the needed ones occupy a physical pool, and a page table translates virtual addresses to physical ones. Pages are not read from disk: the GPU renders them with an orthographic projection, combining terrain layers, splines and decals. The expensive work is paid once per page, and each screen pixel only does the table lookup and the sample. The invariant: cached content must not depend on the camera, and any change to the source requires invalidating the affected pages. Scale example: 4096 m at 32 texels/m gives 131072 texels per side, or 1024 x 1024 pages of 128 texels at mip 0.",
    "howItWorks": "1. A volume defines the covered world area. 2. Shading produces feedback listing the requested pages and mips. 3. Missing pages are queued, with a cap on updates per frame. 4. The GPU composites each page and writes color, normal and roughness into the pool, evicting unused pages. 5. The page table then points to the new block; until then a coarser mip is used. Example: at 32 texels/m, a 128-texel page covers 4 m, so the point (10 m, 6 m) falls in page (2, 1) of mip 0. At mip 1 a page covers 8 m and the same point falls in (1, 0).",
    "problemsSolved": [
      "How do I give a terrain many material layers without paying every texture sample on every pixel every frame?",
      "How do I make rocks and roads blend into the ground without a visible seam?",
      "How can I cover a large map in decals without redrawing all of them every frame?"
    ],
    "whenToUse": [
      "Large terrains with multi-layer materials that rarely change",
      "Many decals, splines and fixed marks on the ground",
      "Static objects that need to read terrain color and height to blend into it"
    ],
    "whenNotToUse": [
      "Content that animates every frame, such as skinned meshes or waves",
      "Camera-dependent effects, such as precomputed specular reflection",
      "Small scenes with cheap materials, where the pool and table cost more than they save"
    ],
    "advantages": [
      "Per-pixel material cost barely grows with the number of composited layers",
      "Texel memory depends on the physical pool, not the world area; only the page table grows with the area",
      "The composited texture of the whole area does not have to be stored on disk"
    ],
    "limitations": [
      "The projection is planar along the volume's vertical axis, so cliffs and vertical faces come out stretched",
      "After a camera cut or teleport, pages arrive over several frames and the ground looks blurry",
      "A pool that is too small keeps evicting and rebuilding the same pages",
      "Runtime compression adds artifacts to normals and smooth gradients"
    ],
    "applications": [
      "Open-world landscapes",
      "Roads, trails and rivers integrated into terrain",
      "Blending the base of rocks and buildings into the ground",
      "Persistent marks such as craters and static footprints"
    ],
    "aiBasicPrompt": "Implement an RVT page cache for a terrain. Inputs: area in meters, texels per meter, page size and pool capacity. Output: page address for a position and mip. Check that two reads from the same page composite it only once.",
    "aiAdvancedPrompt": "Design an RVT for terrain. Inputs: volume bounds, texels per meter, page size with a filtering border, physical pool and maximum pages composited per frame. Outputs: feedback pass, mipmapped page table, orthographic GPU compositing of layers and decals, LRU eviction and invalidation by world-space rectangle. Keep the coarsest mip resident as a fallback. Criteria: no invalid texel on screen, no seams between pages, a new decal shows at every mip and a teleport converges without exceeding the per-frame cap.",
    "aiCaveats": [
      "Map world to RVT UV using the volume's origin, rotation and scale; swapped axes mirror the terrain",
      "Invalidate pages at every mip touched by a change, including the border",
      "Without page borders, bilinear or anisotropic filtering bleeds texels from atlas neighbors",
      "Free the pool, page table and feedback buffers when changing levels"
    ]
  },
  "mipmapping": {
    "summary": "A chain of smaller, prefiltered copies of a texture. The GPU samples the level that matches the pixel footprint, which cuts aliasing and scattered memory reads.",
    "technicalExplanation": "When a texture is seen from far away, one pixel covers many texels, and reading just one or four of them causes shimmering and moiré. A mipmap does the averaging ahead of time: level 0 is the original and each next level has half the width and height, down to 1x1. The GPU estimates how many texels a one pixel step crosses (rho), using screen-space UV derivatives, and takes lambda = log2(rho). A full chain has floor(log2(largest side)) + 1 levels and uses about 4/3 of the level 0 memory. Bandwidth drops because neighboring pixels now read neighboring texels, which suits the cache.",
    "howItWorks": "1. Build the chain: each texel of the next level filters a region of the previous one, for example the average of a 2x2 block. 2. In the shader, the GPU compares the UVs of neighboring pixels. 3. It converts the difference to texels and takes rho as the longer of the two steps (x and y). 4. It computes lambda = log2(rho). On a 1024x1024 texture, rho = 4 gives lambda 2, the 256x256 level. 5. With rho = 6, lambda ≈ 2.585: trilinear filtering takes one bilinear sample from level 2 and one from level 3, then blends them with weight 0.585 toward level 3.",
    "problemsSolved": [
      "Why does a distant floor or wall shimmer when the camera moves?",
      "How do I avoid moiré patterns on textures seen from far away?",
      "How do I stop wasting bandwidth on a 4K texture for an object a few pixels wide?"
    ],
    "whenToUse": [
      "Textures on 3D surfaces seen at varying distances",
      "Terrain, floors and walls that recede to the horizon",
      "Scenes where texture cache and GPU bandwidth matter"
    ],
    "whenNotToUse": [
      "UI and text always drawn at native resolution, one texel per pixel",
      "Lookup or data textures, where averaging texels changes their meaning",
      "Render targets read pixel for pixel at the same size"
    ],
    "advantages": [
      "Reduces minification aliasing at a fixed cost per sample",
      "Improves cache locality and lowers bandwidth",
      "Is supported natively by texture hardware"
    ],
    "limitations": [
      "A full chain takes about 33% more memory",
      "At grazing angles the level follows the most compressed axis and the texture blurs; anisotropic filtering reduces this",
      "In atlases, small levels bleed texels from neighboring tiles unless there is padding",
      "Averaging normals shortens the vector and loses the roughness of fine detail"
    ],
    "applications": [
      "Materials in games and 3D viewers",
      "Terrain and maps with long view distances",
      "Texture streaming, which loads the small levels first",
      "Image pyramids used in effects such as bloom"
    ],
    "aiBasicPrompt": "Enable mipmaps on the textures in this 3D scene. Generate the full chain down to 1x1 and use trilinear filtering for minification. Leave data textures unchanged. Check that a distant surface stops shimmering while the camera moves.",
    "aiAdvancedPrompt": "Audit the texture pipeline. Input: a list of textures with size, format and use (color, normal, data, atlas). For each one, decide whether it needs mipmaps, generate floor(log2(largest side)) + 1 levels, filter sRGB color in linear space, renormalize normals and add padding in atlases. In WebGPU, generate the levels with your own passes. Output: the changed code and a memory table before and after. Acceptance: memory with mips is close to 4/3 of the base, and a debug view that tints each level shows higher levels in the distance.",
    "aiCaveats": [
      "Averaging sRGB values directly darkens the small levels: convert to linear first",
      "rho is measured in texels: forgetting to multiply UVs by the texture size picks the wrong level",
      "Derivatives jump at UV seams and at fract() in shaders, leaving blurry lines: pass explicit gradients",
      "Creating a WebGPU texture with mipLevelCount above 1 does not fill the levels: your code has to generate them"
    ]
  },
  "texture-streaming": {
    "summary": "Keeps in GPU memory only the mip levels the camera needs, loading larger ones on demand and dropping the surplus to stay within a fixed budget.",
    "technicalExplanation": "Each texture has a mip chain in which every level holds 1/4 of the texels of the one before. Level 0 takes about 3/4 of the memory: in BC7 (1 byte per texel), a 4096² texture uses 16 MiB at level 0 and about 21.3 MiB for the full chain. The streamer estimates how many screen pixels the texture covers and derives the wanted mip: max(0, floor(log2(texture_side / pixels))). Residency is the set of levels currently on the GPU. Small levels stay resident, so there is always something to sample while the large ones arrive. When the requests add up to more than the budget (pool), the system lowers the resolution of the lowest priority textures.",
    "howItWorks": "1) Load the small mips of every texture first. 2) For each visible object, project its size on screen. A 2 m object at 4 m, with a 60° vertical FOV at 1080p, covers about 468 px. With a 4096 texture mapped once, log2(4096/468) ≈ 3.13, so mip 3 is enough (512², about 0.33 MiB including the smaller levels). 3) Sort requests by priority and fit them into the budget. 4) Read levels asynchronously and upload them to the GPU. 5) Release levels that are no longer needed, with some margin to avoid reloading every frame.",
    "problemsSolved": [
      "How can I use many 4K textures without running out of video memory?",
      "How can I show the scene early, before every texture has downloaded at full resolution?",
      "How can I stop spending memory on detail for distant objects?"
    ],
    "whenToUse": [
      "Large scenes whose total texture data exceeds the available memory.",
      "Web apps or games where time to first image matters.",
      "A moving camera that keeps changing which objects need detail."
    ],
    "whenNotToUse": [
      "A small scene whose textures fit comfortably in memory and load fast.",
      "UI, fonts and data textures, which must be complete from the first use.",
      "Instant camera cuts without preloading, where the blur would be visible."
    ],
    "advantages": [
      "Memory use follows what is visible and has a ceiling.",
      "The first image shows up early, with low resolution textures.",
      "The same content runs on weaker hardware by lowering the budget."
    ],
    "limitations": [
      "Textures look blurry and then pop to sharp when disk or network lags.",
      "Distance-based requests are wrong for tiled or stretched UVs and non-uniform scale unless texel density is taken into account.",
      "In WebGL2, changing TEXTURE_BASE_LEVEL restricts sampling but does not return the memory of a texture created with texStorage2D. Freeing it requires recreating the texture.",
      "A budget that is too small makes levels load and unload endlessly."
    ],
    "applications": [
      "Open world games.",
      "Web product and architecture viewers using glTF and KTX2.",
      "3D globes and maps.",
      "Virtual tours of high resolution scans."
    ],
    "aiBasicPrompt": "Implement mip streaming for the scene textures: ship KTX2 with full mip chains, load the small mips first and request larger ones based on each object's screen size. Respect a memory budget in MB and display the resident bytes.",
    "aiAdvancedPrompt": "Build a mip residency manager. Inputs: a list of KTX2 textures (side, bytes and offset per level), each object's bounding sphere and UV density, the camera, viewport height and a budget in MB. Per-frame output: highest resident level per texture and a load queue prioritized by screen pixels. Keep levels up to 64 px always resident, cap the bytes uploaded per frame, use one level of hysteresis before dropping, and free the old GPU texture. Acceptance: resident bytes never exceed the budget, counting both copies during a swap, and a still camera triggers no new loads.",
    "aiCaveats": [
      "The KTX2 level index is listed from level 0, but the level data in the file goes from smallest to largest. Read using the index offsets.",
      "Transcoding Basis Universal costs CPU time; do it in a worker and limit uploads per frame.",
      "Count bytes per compression block (16 bytes per 4x4 block in BC7 or ASTC 4x4), not width x height x 4.",
      "When swapping a texture, call dispose or destroy on the old one, or memory only grows."
    ]
  }
};
