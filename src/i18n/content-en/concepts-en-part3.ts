import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART3: Record<string, ConceptTranslationEn> = {
  "web-worker": {
    summary:
      "Runs JavaScript on a thread separate from the main one, so heavy computation does not block input, layout, and rendering of the page.",
    technicalExplanation:
      "A dedicated worker has its own global scope, no DOM access, and talks to the page through messages. Data goes through structured cloning, which copies; transferable objects such as ArrayBuffer change owner without a copy and become detached (byteLength 0) on the sender. A typed array travels by transferring its underlying buffer. Creating the worker, loading its script, and serializing messages have their own cost, and the main thread still pays to consume the result, for example when uploading it to the GPU.",
    howItWorks:
      "Create the worker early, send parameters with postMessage, and return the result as typed arrays listed in the second argument so they are transferred rather than copied. On the page, arm a timer: if the worker fails or misses the deadline, terminate it and run the same function on the main thread. In a procedural stadium scene, geometry and a 3D noise texture were generated in a worker while the remaining resources downloaded, with a fallback after 10 s. The example uses Node's worker_threads as an executable analogue.",
    problemsSolved: [
      "How to generate heavy procedural geometry without freezing the page during load?",
      "How to return millions of floats from another thread without paying for a copy?",
    ],
    whenToUse: [
      "CPU work lasting tens of milliseconds or more with no DOM dependency.",
      "Work that can run in parallel with the download of other resources.",
    ],
    whenNotToUse: [
      "Short tasks where spawning the worker and exchanging messages costs more than the computation.",
      "Code that needs the DOM or a WebGL context bound to the main thread, without OffscreenCanvas.",
    ],
    advantages: [
      "Keeps input and animation responsive during computation.",
      "ArrayBuffer transfer returns the result without copying.",
    ],
    limitations: [
      "No shared memory by default; SharedArrayBuffer requires cross-origin isolation.",
      "The transferred buffer becomes unusable on the sender, and worker errors need explicit handling.",
    ],
    applications: [
      "Procedural mesh and texture generation at load time",
      "Decoding and preprocessing data off the main thread",
    ],
    aiBasicPrompt:
      "Use Web Worker to solve the problem: How to generate heavy procedural geometry without freezing the page during load? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Web Worker in the context of procedural mesh and texture generation at load time. Create the worker before other downloads, return typed arrays through the transfer list, and handle errors and timeouts with a fallback that runs the same function on the main thread. Measure main-thread blocking time with and without the worker. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not access the DOM or window inside the worker.",
      "Do not reuse a typed array after transferring its buffer.",
      "The cost may merely move to another thread or moment; measure total time and blocking time.",
    ],
  },
  "procedural-generation": {
    summary:
      "Builds geometry and content in code from parameters and seeds instead of loading a finished model; changing one measurement recomputes the whole result.",
    technicalExplanation:
      "A generator is a function mapping parameters and a seed to vertex, index, and instance buffers. With a seeded pseudorandom generator and a fixed consumption order, the same input yields the same output, enabling caching, tests, and defect reproduction. Parametric rules (measurements, counts, profiles) describe structure; noise and sampling add controlled variation. What is saved in download is paid in CPU time during generation and in memory for the result.",
    howItWorks:
      "Declare parameters with units and derive dependent dimensions from them. Walk the structure emitting positions, normals, and instance matrices, drawing variations from a seeded PRNG. Because the generator knows the scene, it can omit what will never be seen: in a stadium with a fixed camera and slight parallax, generating only the visible angular aperture, with separate margins for detail (±68°) and structure (±71°), took roughly 1.08 million triangles down to 707 thousand, keeping off-screen only what casts shadows into the frame. The example generates a deterministic grandstand.",
    problemsSolved: [
      "How to build an entire stadium without downloading a 3D model?",
      "How to change one measurement and have the whole structure recompute coherently?",
      "How to reproduce exactly the same random variation on another machine?",
    ],
    whenToUse: [
      "Regular or repetitive structures described by rules and measurements.",
      "Content that needs variations, fast iteration on proportions, or a small download.",
    ],
    whenNotToUse: [
      "Unique organic shapes that are cheaper to sculpt than to describe with rules.",
      "When on-device generation time exceeds downloading and decoding a finished asset.",
    ],
    advantages: [
      "Small download and parameter-driven iteration.",
      "Seed determinism simplifies testing and caching.",
      "The generator can adapt detail to the camera and the device.",
    ],
    limitations: [
      "CPU and memory cost on the client during generation.",
      "Rules handle artistic exceptions poorly; every special case becomes code.",
      "Changing the PRNG consumption order alters the entire output.",
    ],
    applications: [
      "Parametric architecture such as stadiums and grandstands",
      "Terrain and object distribution",
      "Seed-based scenery variations",
    ],
    aiBasicPrompt:
      "Use Procedural Generation to solve the problem: How to build an entire stadium without downloading a 3D model? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Procedural Generation in the context of parametric architecture such as stadiums and grandstands. Expose parameters with units, derive dependent dimensions, and use a seeded PRNG with a stable consumption order. Emit BufferGeometry and instance matrices, and restrict generation to what the camera can see, with a safety margin and preserving shadow casters. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not use Math.random when the result must be reproducible.",
      "State units and valid ranges for every parameter.",
      "Do not confuse procedural variation with physical simulation.",
    ],
  },
  blockout: {
    summary:
      "First version of a scene built only from simple volumes, used to validate scale, proportion, framing, and flow before investing in final art.",
    technicalExplanation:
      "Blockout separates spatial decisions from surface decisions. Boxes, ramps, and cylinders at real scale with a neutral material are enough to judge silhouette, distances, field of view, and path readability. Because each volume is cheap to move, mistakes cost little; after modeling, UVs, and materials, the same adjustment invalidates expensive work. Approved measurements (heights, widths, pivots, and the camera) become the contract final art must honor.",
    howItWorks:
      "Define the unit and reference metrics such as a person's height, step height, and passage width. Assemble the scene from primitives, place the real camera, and iterate until framing and proportions work. Record the measurements and only then replace blocks with detailed geometry, keeping origin and scale. In a procedural scene, the blockout can be the generator itself with detail switched off. The example treats blocks as data and validates them against metrics.",
    problemsSolved: [
      "How to settle proportion and framing before modeling details?",
      "How to find out early that a space is too narrow, too tall, or too far away?",
    ],
    whenToUse: [
      "The start of any scene or level whose layout may still change.",
      "Validating camera, scale, and pacing with stakeholders.",
    ],
    whenNotToUse: [
      "As a final visual deliverable or to evaluate final materials and lighting.",
      "When the layout is already fixed by external data such as a floor plan or scan.",
    ],
    advantages: [
      "Fast, cheap iteration on space.",
      "Exposes scale problems before expensive art.",
    ],
    limitations: [
      "Reveals neither rendering cost nor how final materials read.",
      "Requires discipline to preserve measurements when replacing blocks.",
    ],
    applications: [
      "Graybox level design",
      "Framing studies for 3D scenes on the web",
      "Proxies for collision and previsualization",
    ],
    aiBasicPrompt:
      "Use Blockout to solve the problem: How to settle proportion and framing before modeling details? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Blockout in the context of framing studies for 3D scenes on the web. Assemble the scene from real-scale primitives with the final camera and a neutral material, and keep measurements in a parameter table. Validate passage, step, and distance metrics and describe how each block will be replaced without changing origin and scale. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Work at real scale and state the unit.",
      "Do not judge final performance from the blockout.",
      "Preserve origin, scale, and camera when swapping blocks for final assets.",
    ],
  },
  "verlet-integration": {
    summary:
      "Integrates particle motion from the current and previous positions and enforces distance constraints by iterative relaxation; a common basis for real-time ropes and cloth.",
    technicalExplanation:
      "In position Verlet, x(t+Δt)=2x(t)−x(t−Δt)+a·Δt²: velocity is implicit in the difference between positions, and the scheme has second-order global error and is time-reversible with a constant step. Length constraints are satisfied by moving both endpoints to the rest distance over several passes (Gauss-Seidel relaxation). Moving a position automatically changes the implicit velocity, which simplifies collisions and pinned points. Apparent stiffness depends on iteration count and step size, not on a physical constant.",
    howItWorks:
      "For each free particle, compute the displacement since the previous frame, apply damping, and add acceleration times Δt². Then sweep the constraints a few times correcting particle pairs and reposition those that penetrate colliders, such as the pointer sphere. Pinned particles have zero weight. In a scene with about a hundred supporter banners, each banner is a small set of particles recomputed every frame and pushed by the cursor. The example simulates a 2D banner pinned at one end.",
    problemsSolved: [
      "How to simulate banners and flags that react to the cursor without a full physics engine?",
      "How to keep a rope's length without unstable stiff springs?",
    ],
    whenToUse: [
      "Visual cloth, ropes, and hair with hundreds or a few thousand particles.",
      "Direct interaction where positions are imposed by a pointer, colliders, or pinned points.",
    ],
    whenNotToUse: [
      "When stiffness, mass, and damping must correspond to measured physical quantities.",
      "With a variable time step and no correction of the implicit velocity term.",
    ],
    advantages: [
      "Simple, cheap, and stable for stiff constraints.",
      "Collisions and pinned points resolved by position projection.",
    ],
    limitations: [
      "Stiffness depends on iterations and time step.",
      "Sequential relaxation converges slowly on large meshes and depends on constraint order.",
      "A variable step corrupts the implicit velocity and introduces energy error.",
    ],
    applications: [
      "Banners, flags, and decorative cloth",
      "Ropes and chains",
      "Simple constraint-based ragdolls",
    ],
    aiBasicPrompt:
      "Use Verlet Integration to solve the problem: How to simulate banners and flags that react to the cursor without a full physics engine? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Verlet Integration in the context of banners, flags, and decorative cloth. Use position Verlet with a fixed step, explicit damping, and distance constraints relaxed over a stated number of iterations. Treat pinned points with zero weight and the pointer sphere as a projection collider. Measure the maximum constraint stretch. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Use a fixed step; position Verlet assumes constant Δt.",
      "Do not describe the iteration count as physical stiffness.",
      "Limit per-frame displacement so particles do not tunnel through colliders.",
    ],
  },
  "vertex-texture-fetch": {
    summary:
      "Reads a data texture in the vertex shader to position vertices, so the CPU sends only the compact simulation state and the GPU rebuilds the mesh.",
    technicalExplanation:
      "In WebGL 2, the vertex shader can sample textures; texelFetch reads one texel by integer coordinate, with no filtering or mipmaps, which suits data. A float texture (for example RGBA32F) stores one control point per texel: row for the object, column for the particle. Each vertex carries only static parameters, such as strip index and position along it, and computes its final position by interpolating neighboring texels. Normals come from analytic derivatives or differences between samples. Per-frame upload drops from the whole mesh to the particle set.",
    howItWorks:
      "Create a float DataTexture with NEAREST filtering, one row per strip. Each frame, write the simulated positions into the array and flag needsUpdate. In the vertex shader, locate the span from parameter u, fetch four consecutive texels, and evaluate Catmull-Rom; the tangent and the transverse direction give the normal for lighting. In a scene with about a hundred banners, per-frame upload fell from roughly 160 KB of vertices to 36 KB of particles. The example emulates the fetch and interpolation on the CPU and compares upload sizes.",
    problemsSolved: [
      "How to animate many deformable meshes without re-uploading every vertex each frame?",
      "How to rebuild a smooth curve and its normals on the GPU from a few particles?",
    ],
    whenToUse: [
      "Simulation with few control points and a much denser display mesh.",
      "Many similar objects whose state fits in rows of a texture.",
    ],
    whenNotToUse: [
      "Static meshes or deformations expressible with simple uniforms.",
      "When the CPU needs the final mesh, for example for exact collision or raycasting.",
    ],
    advantages: [
      "Reduces per-frame upload to the simulation state.",
      "Mesh density can change without altering the simulation.",
      "Pairs with instancing: one base geometry for every strip.",
    ],
    limitations: [
      "CPU bounding volumes do not follow the displacement; requires conservative bounds or disabled culling.",
      "Shadow and depth passes must repeat the same displacement.",
      "Sampling float with NEAREST is core WebGL 2, but linear filtering and rendering to float depend on extensions.",
    ],
    applications: [
      "Banners and cloth rebuilt on the GPU",
      "Particles and crowds driven by a state texture",
      "Surface displacement from a height map",
    ],
    aiBasicPrompt:
      "Use Vertex Texture Fetch to solve the problem: How to animate many deformable meshes without re-uploading every vertex each frame? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Vertex Texture Fetch in the context of banners and cloth rebuilt on the GPU. Store particles in an RGBA32F DataTexture with NEAREST filtering, one row per strip, and rebuild position and normal in the vertex shader with texelFetch and Catmull-Rom. Use an instanced base geometry, replicate the displacement in the shadow pass, and set conservative bounds for culling. Compare bytes uploaded per frame against the CPU-mesh approach. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Use NEAREST filtering and no mipmaps on data textures.",
      "Replicate the displacement in shadow and depth materials.",
      "Adjust or disable frustum culling, since the base geometry does not represent the final position.",
    ],
  },
  "billboard-impostor": {
    summary:
      "Replaces distant 3D objects with textured planes facing the camera, trading geometry for imagery to draw crowds and vegetation at low cost.",
    technicalExplanation:
      "A billboard is a quad whose basis is rebuilt from the camera: in spherical mode it faces the viewer on all axes; in cylindrical mode it rotates only about the vertical axis, which keeps people and trees upright. An impostor is a billboard showing a pre-rendered image of the object, usually picked from an atlas by angle or variation. Vertex cost drops to four per object, but pixel cost remains and can grow with overlapping cutouts. The illusion depends on distance, small parallax, and lighting consistent with the scene.",
    howItWorks:
      "Store one anchor point per object and expand the quad in the vertex shader using right and up vectors derived from the camera. Select the atlas frame per instance and discard transparent pixels with alpha test, which avoids sorting. Draw everything in a single instanced batch. In a grandstand, each supporter is a plane with an atlas sprite: from afar it reads as volume at a fraction of the cost. The example computes the spherical and cylindrical bases and checks the quad orientation.",
    problemsSolved: [
      "How to draw tens of thousands of supporters without modeling each one in 3D?",
      "How to keep distant objects readable with four vertices each?",
    ],
    whenToUse: [
      "Numerous, distant objects viewed from a narrow range of angles.",
      "The last level of detail for vegetation, crowds, and props.",
    ],
    whenNotToUse: [
      "Nearby objects, with evident parallax or viewed from above.",
      "Scenes already bottlenecked by fill rate, where overlapping cutouts make cost worse.",
    ],
    advantages: [
      "Minimal geometric cost per object.",
      "Pairs with instancing and an atlas in a single draw call.",
    ],
    limitations: [
      "The illusion breaks up close and under changing angles.",
      "Lighting and shadows do not match a real volume without specific handling.",
      "Transparency requires alpha test or sorting.",
    ],
    applications: [
      "Crowds in grandstands",
      "Distant trees and vegetation",
      "Camera-facing particles and effects",
    ],
    aiBasicPrompt:
      "Use Impostors to solve the problem: How to draw tens of thousands of supporters without modeling each one in 3D? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Impostors in the context of crowds in grandstands. Use an InstancedMesh of quads anchored at the base, a cylindrical billboard computed in the vertex shader, and a per-instance atlas frame. Discard transparency with alpha test, define the orientation in the shadow pass, and measure draw calls and overdraw. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "State whether the billboard is spherical or locked to the vertical axis.",
      "Do not promise reduced pixel cost; measure overdraw.",
      "In the shadow pass the camera is the light: define explicitly where the quad faces.",
    ],
  },
  "texture-atlas": {
    summary:
      "Packs several images into a single texture and addresses each by a UV rectangle, letting many objects share one material and draw batch.",
    technicalExplanation:
      "Switching textures between objects breaks batches; with an atlas, variation becomes a UV offset and scale, which can be per-instance attributes. The price lies in filtering: bilinear sampling and mipmaps blend texels from neighboring regions and cause bleeding at the edges. Mitigations are padding between regions, a half-texel inset, edge extrusion, and a cap on mip levels. Wrap-based repetition no longer applies per region and must be emulated in the shader. Total size is bounded by the device's maximum texture dimension.",
    howItWorks:
      "Pack images on a regular grid or with a rectangle packer and record each region. In the shader, compute uv·scale+offset with the values of the chosen frame. Reserve padding proportional to the smallest mip level in use. In a crowd of impostors, each instance draws a random frame from the supporter atlas and all are rendered with a single material. The example computes regions with a half-texel inset and verifies that none intrudes on its neighbor.",
    problemsSolved: [
      "How to vary the appearance of thousands of instances without switching textures?",
      "How to reduce requests and state changes caused by many small images?",
    ],
    whenToUse: [
      "Many sprites or small variations used by the same material.",
      "Instanced batches that need a distinct appearance per instance.",
    ],
    whenNotToUse: [
      "Textures that rely on wrap-based repetition.",
      "Large images that would exceed the maximum texture size or occupy memory even when only part is used.",
    ],
    advantages: [
      "Fewer state changes and the possibility of a single draw call.",
      "One download and one upload instead of many.",
    ],
    limitations: [
      "Bleeding between regions under filtering and mipmaps.",
      "No native per-region wrap.",
      "Updating one image requires rebuilding or re-uploading the atlas.",
    ],
    applications: [
      "Crowd and particle sprites",
      "Fonts and icons in game interfaces",
      "Animation flipbooks",
    ],
    aiBasicPrompt:
      "Use Texture Atlas to solve the problem: How to vary the appearance of thousands of instances without switching textures? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Texture Atlas in the context of crowd and particle sprites. Pack frames with padding, record each region's offset and scale, and pass them as a per-instance attribute. Apply a half-texel inset, cap mip levels according to the padding, and document the UV origin convention. Check for edge bleeding at different distances. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Reserve padding between regions and account for mipmaps.",
      "Do not use wrap repeat expecting per-region repetition.",
      "State the UV origin (bottom or top corner) and the flipY convention.",
    ],
  },
};
