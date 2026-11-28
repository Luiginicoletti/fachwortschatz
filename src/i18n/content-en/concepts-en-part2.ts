import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART2: Record<string, ConceptTranslationEn> = {
  "gpu-instancing": {
    summary:
      "Reuses shared geometry and material to draw many instances with per-instance attributes in fewer draw calls.",
    technicalExplanation:
      "An instanced draw call repeats processing of the same geometry while varying the instance index, transform matrix, and other per-instance attributes. It reduces CPU submission overhead and state changes, while vertex, fragment, and transparency costs remain. In Three.js, InstancedMesh shares geometry and materials and stores per-instance matrices; multiple materials or render passes can still issue more than one draw call.",
    howItWorks:
      "Batch compatible objects, populate per-instance matrices, and flag the buffer for GPU upload. Recompute bounding volumes after updating instances, and split batches by spatial region when finer-grained culling is needed. The example constructs a real headless batch in Three.js; a renderer can add it directly to a scene.",
    problemsSolved: [
      "How to draw thousands of trees without issuing one draw call per tree?",
      "How to give distinct positions and scales to objects sharing the same mesh?",
    ],
    whenToUse: [
      "Foliage, rocks, and repeated assets sharing a compatible material.",
      "Scenes bottlenecked by CPU draw-call submission overhead.",
    ],
    whenNotToUse: [
      "Objects with distinct geometries and materials without a batching strategy.",
      "Scenes already bottlenecked by fill rate or transparency overdraw.",
    ],
    advantages: [
      "Reduces draw-call submissions and geometry duplication.",
      "Supports custom per-instance attributes.",
    ],
    limitations: [
      "Vertex and pixel shading costs remain.",
      "Aggregated bounding volumes can degrade culling efficiency.",
    ],
    applications: ["Large-scale foliage", "Batched fish schools"],
    aiBasicPrompt:
      "Use GPU Instancing to solve the problem: How to draw thousands of trees without issuing one draw call per tree? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement GPU Instancing in the context of large-scale foliage. Use InstancedMesh with updated matrices and bounding volumes, group by material and spatial region, and measure draw calls alongside CPU/GPU frame time. Handle transforms and selection via instanceId. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Instancing does not automatically reduce fragment or triangle counts.",
      "Do not promise a single total draw call when multiple groups, materials, or passes are involved.",
    ],
  },
  "level-of-detail": {
    summary:
      "Selects asset representations of varying complexity according to visual importance and projected screen-space error.",
    technicalExplanation:
      "Distance is a simple proxy; projected size also depends on field of view and object scale. A pixel-error policy provides tighter quality control. Hysteresis prevents rapid level oscillation near thresholds; dithering or crossfade transitions reduce popping at the cost of extra passes or overdraw. Visual LOD does not automatically replace collision shapes or simulation state.",
    howItWorks:
      "Prepare equivalent representations at multiple resolutions, choose transition thresholds, and maintain state for hysteresis. The example switches between three distance levels using a 10% hysteresis band.",
    problemsSolved: [
      "How to avoid spending thousands of triangles on distant objects?",
      "How to reduce visible mesh popping when the camera oscillates near a threshold?",
    ],
    whenToUse: [
      "Large worlds containing objects across a wide range of projected screen sizes.",
      "Assets with coherent simplified representations.",
    ],
    whenNotToUse: [
      "A small number of large objects that remain close to the camera.",
      "Cases where switching breaks silhouettes or animations without a compatible simplified version.",
    ],
    advantages: [
      "Reduces geometric cost where detail is barely perceptible.",
      "Can combine geometry, material complexity, and animation update rate.",
    ],
    limitations: [
      "Requires multiple asset variants and additional memory.",
      "Transitions and shadows can expose level switches.",
    ],
    applications: ["Open worlds", "Distant foliage"],
    aiBasicPrompt:
      "Use Level of Detail to solve the problem: How to avoid spending thousands of triangles on distant objects? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Level of Detail in the context of open worlds. Define LOD levels by projected screen-space error or justify distance thresholds, include hysteresis, and measure triangle and memory reductions. Verify silhouettes, shadows, and animation bounds. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "LOD does not unload GPU or memory resources on its own.",
      "Swapping a visual model must not reset or erase the object's logical simulation state.",
    ],
  },
  "frustum-culling": {
    summary:
      "Skips submitting objects whose bounding volume lies completely outside the camera's visible view frustum.",
    technicalExplanation:
      "A convex frustum is defined by six inward-facing planes. For a bounding sphere with center c and radius r, an object can be rejected if n·c + d < −r for any normalized plane. Testing intersection against all half-spaces is conservative: occasional false positives are acceptable, whereas false negatives incorrectly hide visible objects. Depth range and projection conventions affect plane extraction.",
    howItWorks:
      "Update the camera matrix and world-space object bounds, test them against the six frustum planes, and discard completely exterior objects. The example uses an orthographic view box equivalent to six planes to test bounding spheres.",
    problemsSolved: [
      "How to prevent objects behind the camera from consuming draw calls?",
      "How to discard entire scenery chunks outside the viewport?",
    ],
    whenToUse: [
      "Expansive scenes with known conservative bounding volumes.",
      "Spatial hierarchies that support group-level rejection.",
    ],
    whenNotToUse: [
      "As a replacement for occlusion culling of objects hidden behind walls.",
      "With bounding volumes that ignore vertex-shader displacements or skinning deformations.",
    ],
    advantages: [
      "Inexpensive geometric rejection test.",
      "Does not depend on GPU pixel visibility queries.",
    ],
    limitations: [
      "Does not cull occluded objects inside the frustum.",
      "Overly loose bounds cause false positives and diminish savings.",
    ],
    applications: [
      "World chunk culling",
      "Object visibility filtering",
      "Generation-time culling: with a fixed camera and bounded parallax, build procedural geometry only inside the maximum visible angular aperture (plus a safety margin), keeping outside it only what still casts shadows into the frame",
    ],
    aiBasicPrompt:
      "Use Frustum Culling to solve the problem: How to prevent objects behind the camera from consuming draw calls? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Frustum Culling in the context of world chunk culling. Extract planes consistent with the actual projection and depth conventions, normalize them, and maintain conservative bounds after deformation. Compare per-object and per-region culling without introducing false negatives. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not confuse being inside the frustum with being unoccluded and visible.",
      "Instanced batches share aggregated bounding volumes in many engines.",
    ],
  },
  webgpu: {
    summary:
      "Web platform API for configuring GPU resources, pipelines, and command buffers for rendering and general-purpose compute.",
    technicalExplanation:
      "Adapter, device, and queue represent hardware capabilities, the logical GPU device, and command submission. Buffers, bind groups, and pipelines explicitly declare resource layouts and data access; WGSL is the standardized shader language for the API. Resources enforce usage flags, alignment rules, and device limits. Availability depends on browser, OS, driver, and secure context, so it must be feature-detected at runtime rather than assumed.",
    howItWorks:
      "Feature-detect navigator.gpu, request an adapter and device, create resources and pipelines, and submit command buffers. Handle validation errors and device.lost recovery. Editorial pending item: validate a live example on a WebGPU-capable device, including buffer readback and device-loss recovery; no approved code example is included yet in this entry.",
    problemsSolved: [
      "How to integrate thousands of particles in a compute shader inside the browser?",
      "How to organize buffers and pipelines with explicit control over GPU execution?",
    ],
    whenToUse: [
      "Parallel GPU compute and rendering when target devices support the required features.",
      "Projects with runtime capability detection and a graceful degradation strategy.",
    ],
    whenNotToUse: [
      "When the target environment lacks WebGPU support and no fallback exists.",
      "Small workloads where buffer transfers and synchronization outweigh parallel speedup.",
    ],
    advantages: [
      "Unified, explicit API for both rendering and compute workloads.",
      "Built-in validation and per-device limit querying.",
    ],
    limitations: [
      "Portability requires testing real hardware features and limits.",
      "Manual code validation and device-loss recovery verification are still pending.",
    ],
    applications: ["Parallel particle simulation", "Ocean rendering"],
    aiBasicPrompt:
      "Use WebGPU to solve the problem: How to integrate thousands of particles in a compute shader inside the browser? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement WebGPU in the context of parallel particle simulation. Feature-detect support and device limits, use proper layouts and usage flags, and include validation error scopes, device.lost handling, and a fallback path. Minimize GPU-to-CPU readbacks and validate on real GPU hardware before marking the example verified. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not classify WebGPU as a rendering algorithm.",
      "Do not port GLSL from ShaderMaterial directly without adapting it to the chosen renderer and shader language.",
    ],
  },
  "a-star-pathfinding": {
    summary:
      "Finds a minimum-cost path by ordering the search frontier by the sum of accumulated cost and a heuristic estimate to the goal.",
    technicalExplanation:
      "Node priority is f(n) = g(n) + h(n). With non-negative edge costs, an admissible heuristic, and proper handling of node reopening, A* guarantees an optimal path. A consistent (monotonic) heuristic simplifies closed-set management. Manhattan distance fits orthogonal grids with a known minimum step cost; allowing diagonals or lower-cost terrain requires adapting the heuristic accordingly.",
    howItWorks:
      "Track best known costs and predecessors, pop the frontier node with the lowest f-score, and relax its outgoing edges. Reconstruct the path once the goal is popped from the frontier with its finalized cost. The example uses a sorted array—sufficient for a small grid—instead of a binary heap.",
    problemsSolved: [
      "How to find a short path around obstacles?",
      "How to guide graph search toward the goal without sacrificing minimum-cost optimality?",
    ],
    whenToUse: [
      "Point-to-point routing on graphs or grids with a defined target.",
      "Environments where an informative, admissible heuristic is available.",
    ],
    whenNotToUse: [
      "Graphs with negative edge weights.",
      "Thousands of agents querying the same destination where a shared distance or flow field is better suited.",
    ],
    advantages: [
      "Heuristic guidance significantly reduces node expansions on many maps.",
      "Guarantees an optimal path under explicit assumptions.",
    ],
    limitations: [
      "Can consume substantial memory for open and closed sets.",
      "A weak heuristic degrades toward Dijkstra's exploration cost.",
    ],
    applications: ["Agent navigation", "Route planning"],
    aiBasicPrompt:
      "Use A* Pathfinding to solve the problem: How to find a short path around obstacles? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement A* Pathfinding in the context of agent navigation. Specify the graph, edge costs, and heuristic, prove admissibility, and support node reopening. Compare path cost against Dijkstra and test an unreachable goal, start equal to goal, and stale entries in the priority queue. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not use Manhattan distance without verifying the permitted movement set and minimum edge cost.",
      "Stopping as soon as the goal is discovered—rather than popped—can return a suboptimal route.",
    ],
  },
  "dijkstra-algorithm": {
    summary:
      "Computes shortest-path costs from a source node across graphs with non-negative edge weights, without requiring a goal heuristic.",
    technicalExplanation:
      "The frontier is ordered strictly by accumulated path cost; when a node is popped with its lowest valid cost, its outgoing edges relax neighbor estimates. With a binary heap, a typical implementation runs in O((V + E) log V). A* with h = 0 induces the exact same priority order. Reversing directed edges and running Dijkstra from a target yields a shared cost field usable by many agents navigating toward that goal.",
    howItWorks:
      "Initialize the source at cost zero, extract the minimum-cost node, skip stale queue entries, and relax neighbors. The example computes shortest distances across a small directed graph and leaves unreachable nodes absent from the map.",
    problemsSolved: [
      "How to compute the travel cost from a source to every destination on a map?",
      "How to route across weighted terrain when no reliable heuristic exists?",
    ],
    whenToUse: [
      "Non-negative edge weights and multi-target queries.",
      "Building distance/flow fields and serving as a correctness reference for A*.",
    ],
    whenNotToUse: [
      "Graphs with negative edge weights without an appropriate algorithm.",
      "Single-target searches where a strong heuristic could prune most of the search space.",
    ],
    advantages: [
      "Does not require designing or proving a heuristic.",
      "Produces a complete shortest-path tree from the source.",
    ],
    limitations: [
      "Expands more nodes than A* on many single-destination problems.",
      "Dynamic graph mutations may require recomputing the search.",
    ],
    applications: ["Cost maps / distance fields", "Weighted route planning"],
    aiBasicPrompt:
      "Use Dijkstra's Algorithm to solve the problem: How to compute the travel cost from a source to every destination on a map? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Dijkstra's Algorithm in the context of cost maps. Enforce non-negative edge weights, use a priority queue, and discard stale queue entries. Cross-check results against A* with a zero heuristic and preserve predecessors for path reconstruction. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not apply Dijkstra's algorithm to graphs containing negative edge weights.",
      "To route toward a goal on a directed graph, building a reverse cost field requires inverting edge directions.",
    ],
  },
  "finite-state-machine": {
    summary:
      "Structures behavior into a finite set of discrete states with explicit transitions triggered by events and guard conditions.",
    technicalExplanation:
      "A deterministic FSM defines a single active state and a transition function for each valid state-event pair. Guard conditions alongside entry and exit actions complete the model. Ambiguous transitions require documented priority rules. Combining multiple orthogonal concerns into a flat state space causes state explosion; orthogonal regions or hierarchical state machines mitigate this.",
    howItWorks:
      "Declare valid events and transitions, centralize state updates, and run side effects once on state entry or exit. The example treats unhandled events as no-ops and models patrol, chase, and flee transitions.",
    problemsSolved: [
      "How to prevent an NPC from accidentally chasing and patrolling at the same time?",
      "How to inspect and trace why an agent switched behavior?",
    ],
    whenToUse: [
      "Behaviors with a small set of mutually exclusive modes.",
      "Object lifecycles and animation state controllers.",
    ],
    whenNotToUse: [
      "Hundreds of independent state combinations without hierarchy.",
      "Long-horizon action planning driven by dynamic goals.",
    ],
    advantages: [
      "Transitions are straightforward to test, log, and reason about.",
      "The current state provides clear runtime diagnostics.",
    ],
    limitations: [
      "Prone to combinatorial state explosion as modes multiply.",
      "Scattering transition logic across the codebase makes control flow opaque.",
    ],
    applications: ["NPC behavior states", "Animation state lifecycles"],
    aiBasicPrompt:
      "Use Finite State Machine to solve the problem: How to prevent an NPC from accidentally chasing and patrolling at the same time? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Finite State Machine in the context of NPC behavior states. Enumerate all states, events, guards, and invalid transitions; define transition priorities and entry/exit side effects. Log the cause of every transition and test event sequences. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "An FSM does not imply machine learning.",
      "Simultaneous events require an explicit priority rule or event queue.",
    ],
  },
  "behavior-tree": {
    summary:
      "Composes decisions and actions in a hierarchical tree whose nodes return Success, Failure, or Running on each tick.",
    technicalExplanation:
      "A Sequence advances while children succeed; a Fallback/Selector tries alternatives while children fail. Running represents multi-tick ongoing actions. Memory nodes resume the active child, whereas reactive variants re-evaluate higher-priority branches each tick and must halt preempted actions. A blackboard can share state across nodes, but it does not eliminate the need for clear contracts and cleanup.",
    howItWorks:
      "Tick the root node at a defined cadence, propagate return statuses, and persist per-node execution state where required. The example implements a minimal reactive selector and memoryless sequence with a two-tick action; production systems should implement halt semantics for preemption.",
    problemsSolved: [
      "How to reuse a sequence of actions across different NPC archetypes?",
      "How to prioritize fleeing and resume patrolling without maintaining a massive transition table?",
    ],
    whenToUse: [
      "Hierarchical composition of modular, reusable actions.",
      "Behaviors involving actions with variable multi-tick durations.",
    ],
    whenNotToUse: [
      "When cancellation contracts for asynchronous actions are missing.",
      "Simple linear flows that a small FSM already expresses more clearly.",
    ],
    advantages: [
      "Modular hierarchical composition and visual inspection.",
      "First-class Running status for ongoing multi-frame actions.",
    ],
    limitations: [
      "Execution semantics vary across libraries and engines.",
      "Interaction between reactivity and memory nodes can produce subtle bugs without instrumentation.",
    ],
    applications: ["NPC decision-making", "Agent action orchestration"],
    aiBasicPrompt:
      "Use Behavior Tree to solve the problem: How to reuse a sequence of actions across different NPC archetypes? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Behavior Tree in the context of NPC decision-making. Specify Sequence and Selector semantics, memory versus reactive execution, Running propagation, and halt/cancellation hooks. Demonstrate priority preemption and avoid restarting side effects on every tick. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not treat Running as equivalent to Failure.",
      "Do not assume every behavior tree library automatically halts preempted actions.",
    ],
  },
  "physically-based-rendering": {
    summary:
      "A family of shading models and authoring practices that approximate light-matter interaction using physically grounded parameters and energy conservation.",
    technicalExplanation:
      "Real-time PBR materials typically pair a microfacet specular BRDF (normal distribution, Fresnel, and geometry masking-shadowing terms) with an appropriate diffuse response. Energy conservation bounds the sum of reflected, transmitted, and absorbed light. PBR is not an exact simulation of physical reality: BRDFs, lighting, layering, and multiple scattering are frequently approximated. Plausible results require consistent linear lighting and color management.",
    howItWorks:
      "Select a material parameterization, configure base color, metalness, and roughness, and evaluate lighting in linear color space. The example instantiates a physical automotive paint material with a dielectric clearcoat layer headlessly without requiring a graphics context.",
    problemsSolved: [
      "How to keep a material's appearance consistent across different lighting environments?",
      "How to represent automotive paint with a clearcoat layer distinct from the pigmented base?",
    ],
    whenToUse: [
      "Materials requiring optically plausible light response.",
      "Assets shared across authoring tools and lighting environments.",
    ],
    whenNotToUse: [
      "As a guarantee of photorealism without proper lighting, exposure, and scene scale.",
      "When art direction deliberately calls for non-physical stylized shading.",
    ],
    advantages: [
      "Parameters map intuitively to physical material properties.",
      "Strong interoperability across compatible PBR pipelines.",
    ],
    limitations: [
      "Simplified real-time models omit complex optical phenomena.",
      "Incorrect color spaces or texture channels break physical plausibility.",
    ],
    applications: ["Product visualization materials", "Automotive rendering"],
    aiBasicPrompt:
      "Use Physically Based Rendering to solve the problem: How to keep a material's appearance consistent across different lighting environments? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Physically Based Rendering in the context of product visualization materials. Specify the BRDF and workflow, distinguish bare metal from pigmented paint, and apply clearcoat where appropriate. Test under both neutral environment and directional lighting; verify color spaces and energy conservation. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "PBR is neither a single fixed algorithm nor synonymous with path tracing.",
      "Painted metal does not require setting metalness = 1 on the pigmented coat.",
    ],
  },
  "metalness-roughness-workflow": {
    summary:
      "Parameterizes PBR materials via base color, metalness, and roughness following standardized glTF channel conventions.",
    technicalExplanation:
      "In glTF 2.0, metallicRoughnessTexture stores roughness in the G channel and metalness in the B channel, both encoded as linear data. Base color uses sRGB transfer encoding for RGB while alpha remains linear. For dielectrics, baseColor drives diffuse reflectance; for metals, it tints specular reflectance. Intermediate metalness values typically represent subpixel blending or transitions rather than a universal semi-metallic material class.",
    howItWorks:
      "Export maps into the expected channels, multiply by material scalar factors, and assign the proper color spaces. The example decodes a normalized ORM texel, demonstrating that the R occlusion channel is a packing convention with its own evaluation formula.",
    problemsSolved: [
      "How to prevent a roughness texture from being decoded as an sRGB color image?",
      "How to export a material consistently from Blender to a glTF viewer?",
    ],
    whenToUse: [
      "glTF asset pipelines and metallic-roughness PBR shaders.",
      "Channel packing to minimize texture fetches and memory usage.",
    ],
    whenNotToUse: [
      "When importing specular-glossiness maps without converting their conventions.",
      "Copying packed texture channels across engines without verifying their channel contracts.",
    ],
    advantages: [
      "Compact texture footprint with broad cross-tool interoperability.",
      "Channel packing reduces memory usage and texture sampling overhead.",
    ],
    limitations: [
      "Swapped channels or wrong transfer functions can be subtle to diagnose visually.",
      "Does not by itself capture anisotropy, transmission, or multi-layer coatings.",
    ],
    applications: ["glTF material authoring", "Packed ORM texture pipelines"],
    aiBasicPrompt:
      "Use Metalness-Roughness Workflow to solve the problem: How to prevent a roughness texture from being decoded as an sRGB color image? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Metalness-Roughness Workflow in the context of glTF material authoring. Document glTF channels, scalar factors, and color spaces. Treat baseColor as sRGB color and ORM maps as linear data; test a dielectric, bare metal, and transition edges. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Never apply sRGB decoding to roughness or metalness maps.",
      "Glossiness and roughness may follow different perceptual curves; naive 1 − x inversion requires justification.",
    ],
  },
  "normal-mapping": {
    summary:
      "Perturbs the shading normal using a texture to convey fine surface detail without increasing geometric complexity.",
    technicalExplanation:
      "A tangent-space normal map encodes a unit vector—typically mapping [−1, 1] into RGB [0, 1]. The TBN basis transforms that vector into the lighting space; tangent handedness and Y-channel orientation (OpenGL vs. DirectX) must match the baker. The texture stores linear data and the resulting vector must be renormalized after filtering and transformation. Geometric normals and mesh silhouettes remain unchanged.",
    howItWorks:
      "Decode the texel from [0, 1] to [−1, 1], transform it using the tangent basis consistent with the bake, and normalize. The example uses an explicit orthonormal basis and a flat normal to verify orientation without assuming mesh UVs.",
    problemsSolved: [
      "How to depict fine grooves and surface pores without adding polygons?",
      "How to transfer high-resolution sculpt detail onto a lightweight low-poly mesh?",
    ],
    whenToUse: [
      "Visual surface microdetail on materials and simplified assets.",
      "High-to-low-poly normal baking workflows.",
    ],
    whenNotToUse: [
      "Surface relief that must alter silhouettes or collision geometry.",
      "Normal maps whose coordinate space or Y-axis convention is unknown.",
    ],
    advantages: [
      "Rich lighting detail at low geometric cost.",
      "Integrates cleanly with standard PBR maps and workflows.",
    ],
    limitations: [
      "Does not modify the mesh silhouette.",
      "Tangent bases mismatched with the baker produce visible seams and shading artifacts.",
    ],
    applications: ["Surface microdetail", "Low-poly asset workflows"],
    aiBasicPrompt:
      "Use Normal Mapping to solve the problem: How to depict fine grooves and surface pores without adding polygons? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Normal Mapping in the context of surface microdetail. Declare the normal-map space, Y-channel convention, and tangent basis standard. Sample as linear data, reconstruct the TBN basis, and verify flat normals and UV seams against the same convention used during baking. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Never apply sRGB color conversion to a normal map.",
      "Normal mapping creates neither real geometry nor true relief self-shadowing.",
    ],
  },
  "gltf-glb": {
    summary:
      "Khronos standard for transmitting 3D scenes, meshes, materials, and animations; GLB is its single-file binary container.",
    technicalExplanation:
      "glTF organizes binary data through buffers, bufferViews, and accessors alongside scene graphs of nodes, meshes, and materials. A JSON .gltf file can reference external or embedded data, whereas GLB packs JSON and binary chunks into one container. Its coordinate system is right-handed, Y-up, with meters as the linear unit. Extensions declare optional capabilities; loader support for core glTF does not imply support for every extension.",
    howItWorks:
      "Pack aligned binary data, describe bufferViews and accessors, and attach the mesh to a scene node. The example generates a self-contained in-memory glTF 2.0 triangle with float32 positions, min/max bounds, and a base64 data URI buffer.",
    problemsSolved: [
      "How to transfer a 3D model with materials and animations reliably between tools?",
      "How to distribute 3D assets in a standardized runtime format for the web?",
    ],
    whenToUse: [
      "Delivering runtime 3D assets to web viewers and interactive applications.",
      "Interchanging scenes with well-defined, mutually supported extensions.",
    ],
    whenNotToUse: [
      "As a full replacement for native authoring files and non-destructive edit history.",
      "When relying on extensions unsupported by the target consumer.",
    ],
    advantages: [
      "Open specification with broad ecosystem support.",
      "Supports compact binary buffers and standardized compression extensions.",
    ],
    limitations: [
      "Does not preserve every proprietary feature of DCC authoring tools.",
      "Exported assets still require texture and geometry optimization.",
    ],
    applications: ["3D asset interchange", "Web scene delivery"],
    aiBasicPrompt:
      "Use glTF / GLB to solve the problem: How to transfer a 3D model with materials and animations reliably between tools? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement glTF / GLB in the context of 3D asset interchange. Export glTF 2.0, validate accessors, byte alignment, min/max bounds, and extensions with the glTF Validator. Document units and coordinate conventions while enforcing download and memory budgets. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "GLB does not automatically mean the asset is compressed or lightweight.",
      "Core glTF loader support does not imply support for every glTF extension.",
    ],
  },
  "spatial-audio": {
    summary:
      "Renders sound sources with directional and distance cues relative to a listener while respecting the playback model.",
    technicalExplanation:
      "Interaural time and level differences alongside spectral filtering enable sound localization. Web Audio's PannerNode provides equalpower and HRTF panning models; HRTF applies directional impulse responses approximating head and pinna acoustics, whose effectiveness varies across listeners and playback hardware. Stereo panning is not equivalent to full 3D positioning. Mapping camera transforms to the audio listener must preserve orientation and axis conventions.",
    howItWorks:
      "Update source and listener positions and orientations, select the panning and attenuation models, and resume the AudioContext on user gesture when required. The example demonstrates only the equal-power stereo panning core, where summed signal power stays constant.",
    problemsSolved: [
      "How to signal via audio which side an off-screen vehicle is approaching from?",
      "How to keep sound direction consistent as the listener rotates?",
    ],
    whenToUse: [
      "Diegetic sound sources anchored in a 3D world.",
      "Interactions where directional audio provides meaningful spatial feedback.",
    ],
    whenNotToUse: [
      "Non-diegetic music or UI audio that should remain independent of camera orientation.",
      "As a guarantee of precise 3D localization over arbitrary loudspeakers.",
    ],
    advantages: [
      "Conveys spatial orientation beyond the visual field of view.",
      "Shares transforms directly with the 3D scene graph.",
    ],
    limitations: [
      "Generic HRTFs vary in localization accuracy across individual listeners.",
      "Large numbers of active spatialized sources and convolutions increase audio DSP load.",
    ],
    applications: ["Vehicle engine and tire audio", "Interactive 3D environments"],
    aiBasicPrompt:
      "Use Spatial Audio to solve the problem: How to signal via audio which side an off-screen vehicle is approaching from? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Spatial Audio in the context of vehicle sound sources. Specify listener coordinates, HRTF versus equalpower strategy, and active voice limits. Include user-gesture AudioContext unlocking and orientation updates; test front/back localization and camera rotation on appropriate playback hardware. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not describe simple stereo panning as HRTF.",
      "Avoid applying listener transforms twice when combining engine audio utilities with camera transforms.",
    ],
  },
  "distance-attenuation": {
    summary:
      "Reduces sound amplitude as source-to-listener distance increases, using either an idealized physical law or an explicit artistic curve.",
    technicalExplanation:
      "For an ideal point source in a free field, acoustic intensity falls off as 1/r² and pressure amplitude as 1/r. Web Audio provides linear, inverse, and exponential distance models parameterized by refDistance, maxDistance, and rolloffFactor. These curves only compute scalar gain—they do not model reverberation, barriers, or full atmospheric absorption. Spatial units must stay consistent with the 3D scene.",
    howItWorks:
      "Measure the source-to-listener distance and evaluate the chosen attenuation model with reference and clamp parameters. The example implements Web Audio's inverse distance gain formula, clamping distances below refDistance.",
    problemsSolved: [
      "How to make an engine grow quieter as it moves farther away?",
      "How to prevent infinite gain spikes when the listener gets very close to a sound source?",
    ],
    whenToUse: [
      "Point sound sources situated in a 3D world.",
      "Controlling audibility radius under a consistent scene unit scale.",
    ],
    whenNotToUse: [
      "To simulate acoustic barriers between source and listener.",
      "When treating large reverberant spaces as point sources without declaring the approximation.",
    ],
    advantages: [
      "Cheap and predictable gain calculation.",
      "Integrates directly with existing 3D positioning.",
    ],
    limitations: [
      "Idealized free-field falloff ignores walls and reflections.",
      "Inconsistent scene scale makes attenuation curves feel unnatural.",
    ],
    applications: ["Distance-based engine volume", "Localized ambient emitters"],
    aiBasicPrompt:
      "Use Distance Attenuation to solve the problem: How to make an engine grow quieter as it moves farther away? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Distance Attenuation in the context of distance-based engine volume. Use meters or declare an equivalent unit scale, and distinguish pressure amplitude from acoustic intensity. Configure refDistance and rolloff, verify near and far behavior, and avoid unintentionally applying attenuation twice. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "An amplitude gain of 1/r is not the same as an intensity falloff of 1/r².",
      "Different distance models handle maxDistance differently.",
    ],
  },
  "audio-occlusion": {
    summary:
      "Approximates how obstacles between a sound source and listener alter sound through scene-dependent gain reduction and filtering.",
    technicalExplanation:
      "A line-of-sight test can detect an intervening barrier, though real sound also diffracts around edges and arrives via reflections. A common real-time approximation lowers overall gain and attenuates high frequencies when the direct path is blocked. This is a perceptual heuristic rather than a wave-equation solver. Throttled queries and smoothed parameter transitions prevent excessive CPU cost and audible clicks when crossing occlusion boundaries.",
    howItWorks:
      "Cast rays against simplified acoustic geometry, estimate obstruction, and smoothly interpolate gain and low-pass cutoff frequency. The example implements a one-pole low-pass filter over a sample buffer, representing only the spectral filtering component of an occluded state.",
    problemsSolved: [
      "How to muffle an engine sound when it moves behind a wall?",
      "How to avoid abrupt timbre jumps when walking through a doorway?",
    ],
    whenToUse: [
      "Perceptual acoustic approximations in games and interactive visualizations.",
      "Scenes with simplified proxy geometry dedicated to acoustic queries.",
    ],
    whenNotToUse: [
      "Architectural sound-insulation prediction.",
      "Scenarios where a single ray fails to capture portals, diffraction, and multiple propagation paths.",
    ],
    advantages: [
      "Reuses existing geometric raycasting infrastructure.",
      "Combining gain and low-pass filtering yields strong perceptual cues.",
    ],
    limitations: [
      "A single raycast can cause unnatural binary on/off transitions.",
      "Does not automatically model wave diffraction or multipath propagation.",
    ],
    applications: ["Sound behind obstacles", "Indoor spaces with walls and portals"],
    aiBasicPrompt:
      "Use Audio Occlusion to solve the problem: How to muffle an engine sound when it moves behind a wall? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Audio Occlusion in the context of sound behind obstacles. Separate acoustic proxy geometry, query update cadence, and parameter smoothing. Model gain and filter cutoffs per material, compare open versus closed doorways, and document the absence of physical diffraction. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not equate visual line-of-sight blockage with complete silence.",
      "Avoid discontinuous jumps in gain or filter cutoff that introduce audible clicks.",
    ],
  },
  "convolution-reverb": {
    summary:
      "Convolves an audio signal with an environment's impulse response to reproduce its approximate acoustic signature.",
    technicalExplanation:
      "For a linear time-invariant (LTI) system, y[n] = Σ h[k] x[n − k]. An impulse response (IR) captures early reflections and the reverberant tail for a specific source-receiver placement. Direct time-domain convolution costs operations proportional to the length of h per sample; partitioned FFT convolution lowers computational cost with latency trade-offs. Web Audio's ConvolverNode accepts an AudioBuffer and includes a normalize flag that alters perceived output gain.",
    howItWorks:
      "Load and decode an impulse response buffer, configure the convolver node, and balance dry and wet paths. Editorial pending item: select an explicitly licensed IR and verify normalization, latency, and browser auditioning before publishing approved code.",
    problemsSolved: [
      "How to make an engine sound respond realistically to a tunnel's acoustics?",
      "How to reproduce the measured reverberation of a real room?",
    ],
    whenToUse: [
      "Static acoustic environments well approximated by an impulse response.",
      "Spaces with a distinctive reverb tail where a suitable IR is available.",
    ],
    whenNotToUse: [
      "Exact dynamic acoustic propagation with continuously moving sources and geometry.",
      "When IR memory footprint or convolution latency exceeds the runtime budget.",
    ],
    advantages: [
      "Capable of reproducing measured characteristics of real spaces.",
      "Clean separation between dry direct signal and wet acoustic response.",
    ],
    limitations: [
      "A single static IR represents only one source-listener configuration.",
      "IR licensing, auditory verification, and integration example are still pending.",
    ],
    applications: ["Tunnel reverberation", "Interior room acoustics"],
    aiBasicPrompt:
      "Use Convolution Reverb to solve the problem: How to make an engine sound respond realistically to a tunnel's acoustics? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Convolution Reverb in the context of tunnel reverberation. Use a properly licensed IR, configure ConvolverNode.normalize deliberately, and control dry/wet gain staging without clipping. Measure latency and CPU cost, test smooth crossfading between spaces, and keep auditory validation explicit. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not generate a random noise tail and label it a measured room impulse response.",
      "A single impulse response does not capture spatial variation throughout an entire room.",
    ],
  },
  "entity-component-system": {
    summary:
      "Decouples entity identity, pure data components, and systems that process matching component subsets.",
    technicalExplanation:
      "An entity can be reduced to a lightweight identifier. Components store plain data, and systems query intersections such as Position ∩ Velocity. Archetypes and sparse sets are storage strategies rather than mandatory aspects of the pattern. Adding or removing components during active iteration can invalidate queries; command buffers defer structural mutations. ECS can enable cache-friendly batch processing, but it does not guarantee speed without suitable memory layout and query design.",
    howItWorks:
      "Assign entity IDs, store data per component type, and execute systems in an explicit order. The example uses plain Maps for clarity to update only entities possessing both position and velocity; it does not implement archetypes or multithreading.",
    problemsSolved: [
      "How to compose agents with varied capabilities without deep inheritance hierarchies?",
      "How to update all moving simulation objects without coupling logic to the scene graph?",
    ],
    whenToUse: [
      "Large populations of entities with dynamic, varied combinations of capabilities.",
      "Clean separation between simulation state and visual rendering.",
    ],
    whenNotToUse: [
      "Small applications where ECS scaffolding costs more complexity than it saves.",
      "When adopted solely as an automatic promise of high performance.",
    ],
    advantages: [
      "Flexible data-driven composition without rigid class trees.",
      "Systems declare explicit component input and output sets.",
    ],
    limitations: [
      "Execution ordering and cross-system write conflicts require clear contracts.",
      "Structural component changes can trigger reallocations or synchronization overhead.",
    ],
    applications: ["Agent simulation", "World entity architecture"],
    aiBasicPrompt:
      "Use Entity Component System to solve the problem: How to compose agents with varied capabilities without deep inheritance hierarchies? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Entity Component System in the context of agent simulation. Define entity IDs, components, and systems decoupled from visual meshes. Specify system execution order and deferred structural changes; adopt archetypes or sparse sets only after identifying real query patterns. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "ECS is neither synonymous with an array of objects nor tied to any single library.",
      "Do not promise cache efficiency without inspecting actual memory layout and access patterns.",
    ],
  },
  "data-oriented-design": {
    summary:
      "Organizes data layouts and transformations around actual access and processing patterns rather than object-oriented class hierarchies.",
    technicalExplanation:
      "Structure of Arrays (SoA) separates fields into contiguous buffers, whereas Array of Structures (AoS) groups fields per element. The optimal layout depends on which fields are read together, batch sizes, and target hardware. TypedArrays make numeric format and byte width explicit in JavaScript and streamline GPU buffer uploads. Contiguous layouts alone do not eliminate algorithmic, allocation, or memory-bandwidth bottlenecks.",
    howItWorks:
      "Identify hot transformations, co-locate fields accessed together, and iterate over contiguous batches. The example stores positions and velocities of three bodies in separate TypedArrays without claiming comparative benchmark wins over plain objects.",
    problemsSolved: [
      "How to update thousands of positions without traversing objects packed with unrelated fields?",
      "How to share a consistent memory layout between CPU simulation and GPU buffers?",
    ],
    whenToUse: [
      "Tight numeric loops operating over many homogeneous elements.",
      "Data pipelines requiring predictable serialization and GPU buffer uploads.",
    ],
    whenNotToUse: [
      "Without profiling the critical path first.",
      "When operations always touch all fields of a small number of objects and restructuring only adds complexity.",
    ],
    advantages: [
      "Explicit memory layout and predictable footprint.",
      "Facilitates batch processing and zero-copy or low-overhead buffer interoperability.",
    ],
    limitations: [
      "Can make authoring and domain-level invariants harder to express.",
      "Actual speedups depend on the JavaScript engine and workload profile.",
    ],
    applications: ["Particle state updates", "Agent simulation buffers"],
    aiBasicPrompt:
      "Use Data-Oriented Design to solve the problem: How to update thousands of positions without traversing objects packed with unrelated fields? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Data-Oriented Design in the context of particle state updates. Start from real query patterns and profiling data, compare AoS versus SoA on representative inputs, and report memory bytes and allocations. Define index stability and element-removal contracts. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Using TypedArrays does not automatically guarantee a speedup.",
      "Do not attribute every performance gain to CPU caching without measuring other costs.",
    ],
  },
  "fixed-update-loop": {
    summary:
      "Advances simulation in constant time increments while rendering runs asynchronously using the available frame interval.",
    technicalExplanation:
      "A time accumulator collects wall-clock deltas and consumes integer multiples of dt. The residual fraction α = accumulator / dt interpolates between the previous and current simulation states, introducing up to one step of visual latency. Clamping accumulated time or substeps prevents a spiral of death, though dropping excess lag breaks strict 1:1 coupling between simulated and wall time. A fixed timestep improves predictability without guaranteeing bit-exact determinism across platforms or libraries.",
    howItWorks:
      "Accumulate elapsed frame time, step the simulation while at least one full dt remains, and interpolate the rendered state. The example compares 60 Hz and 144 Hz frame sequences spanning the same total duration under constant velocity to verify matching final states.",
    problemsSolved: [
      "How to keep physics behavior consistent across 60 Hz and 144 Hz displays?",
      "How to render smooth motion when the simulation steps less frequently than the display refresh rate?",
    ],
    whenToUse: [
      "Physics and simulation logic sensitive to integration step size.",
      "Replays that require a well-defined discrete time sequence.",
    ],
    whenNotToUse: [
      "As a standalone guarantee of cross-machine networked determinism.",
      "Without an explicit policy for pauses, backgrounded tabs, and frame-time spikes.",
    ],
    advantages: [
      "Keeps the numerical integrator's step size constant.",
      "Decouples simulation tick rate from display refresh rate.",
    ],
    limitations: [
      "Multiple substeps increase CPU load and can build up backlog.",
      "Visual interpolation requires storing the previous simulation snapshot.",
    ],
    applications: ["Vehicle physics loop", "Agent simulation scheduling"],
    aiBasicPrompt:
      "Use Fixed Update Loop to solve the problem: How to keep physics behavior consistent across 60 Hz and 144 Hz displays? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Fixed Update Loop in the context of a vehicle physics loop. Use an accumulator, state snapshots, and interpolation, with dt in seconds and an explicit substep cap. Document how discarded lag is handled and compare frame sequences covering the same total duration. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "A fixed rendering FPS is not the same as a fixed simulation timestep.",
      "True determinism also depends on input ordering, iteration order, and floating-point arithmetic.",
    ],
  },
  "object-pooling": {
    summary:
      "Maintains pre-allocated object instances for reuse, reducing frequent allocation and disposal churn on hot paths.",
    technicalExplanation:
      "A pool defines fixed or bounded capacity, acquisition, release, and complete state reset. A free-index stack provides O(1) acquire and release without linear scans. Incomplete resets leak event listeners, stale references, or leftover state from prior owners. In generational garbage-collected runtimes, pools are not universally faster: they retain memory persistently and can increase complexity and old-generation GC pressure.",
    howItWorks:
      "Pre-allocate slots, pop a free index on acquire, initialize all fields, and push the index back exactly once on release. The example uses a free-index stack and detects both capacity exhaustion and double-release bugs.",
    problemsSolved: [
      "How to reduce allocation spikes when spawning and destroying projectiles?",
      "How to cap active particle counts without allocating objects unboundedly?",
    ],
    whenToUse: [
      "High-churn objects with measured allocation or construction cost.",
      "Workloads with a known upper bound or explicit saturation policy.",
    ],
    whenNotToUse: [
      "Indiscriminately on every object type without evidence of GC pressure.",
      "Complex lifecycle resources lacking a reliable full-reset mechanism.",
    ],
    advantages: [
      "Predictable memory capacity and allocation behavior.",
      "Can reduce GC pause spikes on allocation-heavy hot paths.",
    ],
    limitations: [
      "Retains allocated memory even when few slots are active.",
      "Incomplete state resets cause subtle, hard-to-reproduce bugs.",
    ],
    applications: ["Particle pools", "Reusable projectiles"],
    aiBasicPrompt:
      "Use Object Pooling to solve the problem: How to reduce allocation spikes when spawning and destroying projectiles? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Object Pooling in the context of particle pools. Define capacity, saturation behavior, complete state reset, and resource ownership. Detect double-release bugs and measure allocations and GC pauses with and without pooling before keeping the abstraction. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "An object pool must not mask leaks of underlying GPU resources.",
      "Indiscriminate pooling can retain excess memory and degrade generational GC behavior.",
    ],
  },
  "render-targets": {
    summary:
      "Offscreen GPU resources that capture render-pass output so the resulting image can be sampled in subsequent passes.",
    technicalExplanation:
      "A render target binds color attachments—and optionally depth/stencil attachments—with specific dimensions, pixel formats, and multisampling settings. Reading from a texture while simultaneously writing to it in the same pass is invalid unless explicitly supported; iterative passes use ping-pong target pairs. Format, resolution, and sample count govern memory footprint and bandwidth. Resizing and disposal must track viewport lifecycle.",
    howItWorks:
      "Create the target, redirect a render pass to it, restore the previous render target, and sample the output texture in the next pass. The example configures and resizes a real Three.js WebGLRenderTarget headlessly; actual GPU memory allocation occurs when bound by a renderer.",
    problemsSolved: [
      "How to feed a rendered reflection image into a material shader?",
      "How to store intermediate pass output for downstream post-processing?",
    ],
    whenToUse: [
      "Post-processing pipelines, planar reflections, and texture-based GPU simulations.",
      "Offscreen rendering at an independent resolution.",
    ],
    whenNotToUse: [
      "When no downstream stage consumes the intermediate image.",
      "Simultaneously reading and writing the same attachment without a valid strategy.",
    ],
    advantages: [
      "Enables modular composition of independent rendering passes.",
      "Allows per-effect control over resolution and pixel format.",
    ],
    limitations: [
      "Consumes GPU memory proportional to resolution, format, and attachments.",
      "Extra pass switches increase memory bandwidth and fill-rate cost.",
    ],
    applications: ["Post-processing pipelines", "Reflection buffers"],
    aiBasicPrompt:
      "Use Render Targets to solve the problem: How to feed a rendered reflection image into a material shader? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Render Targets in the context of post-processing pipelines. Specify every pass, its attachments, pixel format, and resolution; avoid read-write feedback loops and restore the prior render target. Calculate memory budgets, handle resize and disposal, and distinguish headless configuration from real GPU validation. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Constructing a render target object does not prove its texture format is renderable on every GPU.",
      "Intermediate HDR render targets should not have display tone mapping applied prematurely.",
    ],
  },
  "depth-texture": {
    summary:
      "Stores projected surface depth values in a sampleable texture for downstream passes such as spatial reconstruction and occlusion effects.",
    technicalExplanation:
      "Under perspective projection, a standard depth buffer stores non-linear depth rather than linear camera distance. Near and far clip planes govern precision distribution; an excessively small near plane wastes most depth resolution. Position reconstruction requires the inverse projection matrix and the API's clip-space depth convention; reversed-Z and logarithmic depth need dedicated formulas. Transparent objects that skip depth writes will be absent from the buffer.",
    howItWorks:
      "Attach a DepthTexture to a render target, render depth-writing geometry, and reconstruct linear distances in consuming shaders. The example verifies converting conventional WebGL [0, 1] perspective depth back into positive view-space camera distance.",
    problemsSolved: [
      "How to compute the distance between a soft particle and the opaque surface behind it?",
      "How to reconstruct 3D surface positions for screen-space reflections and effects?",
    ],
    whenToUse: [
      "Soft-particle depth fade, SSAO, SSR, and depth-based picking.",
      "Post-processing passes that require knowledge of visible scene geometry.",
    ],
    whenNotToUse: [
      "Assuming normalized depth buffer values represent linear distances in meters.",
      "Reusing a linearization formula without verifying projection and renderer depth conventions.",
    ],
    advantages: [
      "Reuses existing per-pixel geometric depth information.",
      "Avoids storing full 3D position buffers in many rendering pipelines.",
    ],
    limitations: [
      "Captures only the frontmost depth-writing surface, omitting occluded layers.",
      "Precision depends heavily on projection setup and buffer bit depth.",
    ],
    applications: ["Soft-particle depth fading", "Screen-space position reconstruction"],
    aiBasicPrompt:
      "Use Depth Texture to solve the problem: How to compute the distance between a soft particle and the opaque surface behind it? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Depth Texture in the context of soft-particle depth fading. Declare the graphics API, projection type, and depth range convention. Reconstruct distance via inverse projection or a validated linearization formula; test near/far extremes, viewport resizing, and transparent geometry. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not copy a standard WebGL depth formula to reversed-Z or logarithmic depth pipelines without adaptation.",
      "A depth texture is a single surface layer, not full volumetric scene information.",
    ],
  },
  raycasting: {
    summary:
      "Computes intersections between a ray and scene geometry for object picking, directional sensors, or distance queries.",
    technicalExplanation:
      "A ray r(t) = o + td requires a normalized direction vector when t represents Euclidean distance. Mouse picking maps canvas-relative pointer coordinates into normalized device coordinates (NDC) before constructing the camera ray. Intersection tests depend on material face-culling side and up-to-date world transforms. Raycasting against visual render meshes is distinct from querying a physics engine's broad phase or simplified colliders; large meshes often require a BVH acceleration structure.",
    howItWorks:
      "Define origin and direction (or derive them from camera and pointer coordinates), update world matrices, and test candidate objects. The example runs a real Three.js Raycaster against a box mesh headlessly in Node.js without a WebGL context.",
    problemsSolved: [
      "How to pick a 3D object under the mouse cursor?",
      "How to measure the distance from a directional sensor to the nearest surface?",
    ],
    whenToUse: [
      "Interactive 3D picking and line-of-sight or distance sensors.",
      "Point-ray queries against meshes or BVH-accelerated geometry.",
    ],
    whenNotToUse: [
      "As a substitute for volumetric swept collision detection on fast-moving bodies.",
      "Testing every high-poly mesh every frame without broad-phase filtering.",
    ],
    advantages: [
      "Returns hit point, distance, and struck face metadata.",
      "Simple API aligned with camera-based screen picking.",
    ],
    limitations: [
      "An infinitesimal ray has zero volume.",
      "Vertex-shader-only deformations are invisible to CPU mesh raycasts.",
    ],
    applications: ["3D object picking", "Directional distance sensors"],
    aiBasicPrompt:
      "Use Raycasting to solve the problem: How to pick a 3D object under the mouse cursor? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Raycasting in the context of 3D object picking. Compute NDC from the canvas bounding rect, normalize ray direction, and ensure world matrices are current. Filter candidates via layers, accelerate dense meshes with a BVH, and test backfaces and deformed objects. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Window-relative cursor coordinates produce wrong NDC when the canvas does not fill the viewport.",
      "Visual raycasters and physics raycasts may query entirely different geometry.",
    ],
  },
  "on-demand-rendering": {
    summary:
      "Renders new frames only when the scene, camera, or visual assets change, saving GPU and battery work during idle periods.",
    technicalExplanation:
      "An invalidation function schedules a single pending frame and coalesces multiple state updates occurring before it executes. In React Three Fiber, frameloop='demand' and invalidate enforce this contract; external imperative mutations must invoke invalidation explicitly. Damped camera controls and active animations continue modifying the scene and must keep requesting frames until settled. Simulation timing must never depend accidentally on repaint count.",
    howItWorks:
      "Route resize, input, and asset-load events through a central invalidator that queues at most one pending frame and goes idle once settled. The example injects a testable queue callback that maps directly to requestAnimationFrame in browsers.",
    problemsSolved: [
      "How to reduce GPU usage when a 3D product viewer is idle?",
      "How to coalesce multiple rapid state changes into a single rendered frame?",
    ],
    whenToUse: [
      "3D editors, product configurators, and mostly static scenes.",
      "Applications prioritizing battery life and low idle power draw.",
    ],
    whenNotToUse: [
      "Continuously animated simulations without an invalidation strategy.",
      "Codebases where visual mutations bypass the render scheduler.",
    ],
    advantages: [
      "Eliminates redundant GPU work while idle.",
      "Coalesces bursty updates into a single draw pass.",
    ],
    limitations: [
      "Forgotten invalidations leave stale frames on screen.",
      "Damping and transitions require careful rescheduling until fully settled.",
    ],
    applications: ["3D product viewers", "Interactive 3D editors"],
    aiBasicPrompt:
      "Use On-Demand Rendering to solve the problem: How to reduce GPU usage when a 3D product viewer is idle? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement On-Demand Rendering in the context of 3D product viewers. Implement invalidation coalescing across camera movement, resize, asset loads, and imperative mutations. Keep scheduling frames during damping or animations and prove zero draw activity once settled. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Watch for hidden continuous animation loops running inside other components.",
      "On-demand rendering does not automatically pause physics loops, audio nodes, or timers.",
    ],
  },
  "monte-carlo-simulation": {
    summary:
      "Estimates quantities through random sampling, enabling numerical evaluation of integrals and systems with uncertain inputs.",
    technicalExplanation:
      "To integrate f over a domain using a sampling density p that is strictly positive across the relevant support, the unbiased estimator is the sample mean of f(X) / p(X). Under standard finite-variance assumptions, standard error decays at O(N⁻¹/²). Drawing from a convenient distribution without dividing by its PDF changes the integral being estimated. Fixed PRNG seeds make runs reproducible, but deterministic pseudorandomness does not remove statistical estimation error.",
    howItWorks:
      "Define the target quantity and sampling PDF, draw samples, accumulate the running mean and variance, and report uncertainty. The example integrates x² over [0, 1] using uniform sampling and computes the sample standard error via Welford's update.",
    problemsSolved: [
      "How to estimate an integral that lacks a tractable analytical solution?",
      "How to quantify output variability under uncertain input parameters?",
    ],
    whenToUse: [
      "High-dimensional integrals and uncertainty quantification.",
      "Stochastic rendering and probabilistic modeling experiments.",
    ],
    whenNotToUse: [
      "Low-dimensional smooth integrals where deterministic quadrature converges far faster.",
      "Rare-event regimes that naive sampling fails to cover.",
    ],
    advantages: [
      "Flexible across complex domains and embarrassingly parallel.",
      "Provides empirical variance and uncertainty alongside the estimate.",
    ],
    limitations: [
      "Slow O(N⁻¹/²) convergence leaves residual noise.",
      "Infinite variance or correlated samples invalidate standard error formulas.",
    ],
    applications: ["Numerical integration", "Uncertainty analysis"],
    aiBasicPrompt:
      "Use Monte Carlo Simulation to solve the problem: How to estimate an integral that lacks a tractable analytical solution? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Monte Carlo Simulation in the context of numerical integration. Specify the integrand, sampling PDF, independence assumptions, and PRNG seed. Compute sample variance and standard error, validate against a closed-form reference, and apply importance sampling only with accurate PDF weights and full support coverage. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Adding more samples will never fix a biased estimator.",
      "A statistical confidence interval is not a deterministic hard bound on maximum error.",
    ],
  },
  "fourier-transform": {
    summary:
      "Decomposes a signal into complex frequency components, exposing amplitude and phase rather than time- or space-domain values alone.",
    technicalExplanation:
      "The N-point Discrete Fourier Transform (DFT) computes X[k] = Σ x[n] exp(−i 2π k n / N) under a chosen sign and normalization convention. Frequency bin spacing is fs / N, and the highest alias-free frequency for a properly band-limited signal is the Nyquist frequency fs / 2. Finite block lengths introduce spectral leakage whenever signal frequencies do not align with integer bin periods. The FFT is a family of fast algorithms for computing this exact same DFT.",
    howItWorks:
      "Sample at a known rate, apply an appropriate window function, and compute inner products against complex sinusoids. The example evaluates a direct O(N²) DFT on a bin-aligned sine wave and verifies its complex spectrum.",
    problemsSolved: [
      "How to identify which frequencies dominate an engine sound?",
      "How to separate spatial frequency scales in a texture or wave field?",
    ],
    whenToUse: [
      "Spectral analysis, frequency-domain filtering, and additive synthesis.",
      "Fast convolution and spectral ocean wave models.",
    ],
    whenNotToUse: [
      "When exact transient timestamps are needed without time-localized analysis (such as STFT or wavelets).",
      "Undersampled signals that have already suffered irreversible aliasing.",
    ],
    advantages: [
      "Separates periodic frequency components and preserves phase information.",
      "Turns time-domain convolution into pointwise spectral multiplication.",
    ],
    limitations: [
      "Windowing and sampling rate strongly affect spectral interpretation.",
      "Transforming a whole block discards fine time localization unless windowed.",
    ],
    applications: ["Audio spectral analysis", "Spectral wave synthesis"],
    aiBasicPrompt:
      "Use Fourier Transform to solve the problem: How to identify which frequencies dominate an engine sound? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Fourier Transform in the context of audio spectral analysis. Specify sample rate, windowing, sign convention, and normalization. Compare bin-aligned versus non-aligned sinusoids; explain Nyquist, aliasing, and frequency resolution before interpreting peaks. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "The FFT is not a different mathematical transform from the DFT.",
      "Zero padding interpolates frequency bins without creating additional physical frequency resolution.",
    ],
  },
  "fast-fourier-transform": {
    summary:
      "A family of algorithms that accelerates DFT computation by exploiting size factorizations and symmetries of complex roots of unity.",
    technicalExplanation:
      "Cooley-Tukey decomposes a DFT into smaller sub-transforms recombined via twiddle factors, typically achieving O(N log N) complexity. Radix-2 requires power-of-two lengths, while other FFT variants handle composite or prime sizes. Inverse transforms require matching sign and 1/N scaling conventions. Real-valued spectral ocean synthesis requires Hermitian symmetry and physically coherent dispersion; running an inverse FFT on arbitrary noise is insufficient.",
    howItWorks:
      "Select the algorithm and complex buffer layout, run butterfly stages or a vetted library, and verify forward/inverse round-trip accuracy. Editorial pending item: validate the implementation and scaling against a direct DFT, including Hermitian symmetry and spatial derivatives for a spectral ocean; no approved code example is included yet.",
    problemsSolved: [
      "How to compute large frequency spectra without the quadratic cost of a direct DFT?",
      "How to synthesize thousands of wave components efficiently on a grid?",
    ],
    whenToUse: [
      "Large transform sizes in audio DSP, image processing, and spectral simulation.",
      "Partitioned convolution and periodic-grid ocean synthesis.",
    ],
    whenNotToUse: [
      "Evaluating only a handful of target frequencies where direct evaluation is simpler.",
      "Without a strictly documented complex layout, sign convention, and scaling factor.",
    ],
    advantages: [
      "Dramatically lowers complexity for large N.",
      "Backed by mature, heavily tested DSP libraries.",
    ],
    limitations: [
      "Complex layout and normalization mismatches are frequent bug sources.",
      "Reference DFT cross-checking and ocean integration remain pending.",
    ],
    applications: ["Spectral ocean synthesis", "Fast audio convolution"],
    aiBasicPrompt:
      "Use Fast Fourier Transform to solve the problem: How to compute large frequency spectra without the quadratic cost of a direct DFT? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Fast Fourier Transform in the context of spectral ocean synthesis. Use a vetted library or declared radix, cross-check against a direct DFT, and test round-trip identity, impulse, and sinusoid inputs. For ocean surfaces, enforce Hermitian symmetry, physical units, and wave dispersion; do not mark verified prior to reference comparison. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Not every FFT algorithm requires power-of-two input lengths.",
      "An inverse FFT without matching normalization scales amplitudes by a factor of N.",
    ],
  },
  "gradient-descent": {
    summary:
      "Iteratively updates parameters opposite the gradient to minimize a differentiable objective function.",
    technicalExplanation:
      "The update rule θₖ₊₁ = θₖ − η∇f(θₖ) depends critically on the step size (learning rate) η and local curvature. For smooth convex functions with an L-Lipschitz gradient, proper step-size choices yield convergence guarantees; on non-convex objectives it may settle at local stationary points rather than a global optimum. Parameter scaling, ill-conditioning, and analytical gradient bugs frequently dominate optimization behavior.",
    howItWorks:
      "Formulate the objective, compute its gradient, choose a stable step size, and iterate until reaching a tolerance or iteration cap. The example minimizes a two-parameter convex quadratic and validates both gradient descent progress and convergence to the known analytical minimum.",
    problemsSolved: [
      "How to fit curve parameters to minimize approximation error?",
      "How to optimize lighting or material parameters against a differentiable loss function?",
    ],
    whenToUse: [
      "Differentiable objectives with exact or reliably estimated gradients.",
      "Continuous parameter fitting and inverse problems.",
    ],
    whenNotToUse: [
      "Purely discrete combinatorial objectives without continuous relaxation.",
      "When a guaranteed global minimum of a non-convex objective is required without stronger assumptions.",
    ],
    advantages: [
      "Low memory footprint in its basic first-order form.",
      "Scales smoothly to high-dimensional parameter spaces when gradients are cheap.",
    ],
    limitations: [
      "Sensitive to step-size tuning and problem conditioning.",
      "Can stall in flat plateaus or converge only to local minima.",
    ],
    applications: ["Parameter fitting", "Differentiable rendering optimization"],
    aiBasicPrompt:
      "Use Gradient Descent to solve the problem: How to fit curve parameters to minimize approximation error? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Gradient Descent in the context of parameter fitting. Declare the objective, analytical gradient, parameter scaling, and step-size rule. Verify gradients via finite differences and report loss and gradient-norm history; distinguish local stationarity from global optimality. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Gradient descent is not exclusively a neural-network training technique.",
      "Do not increase the learning rate arbitrarily to chase faster convergence—overshooting causes divergence.",
    ],
  },
};
