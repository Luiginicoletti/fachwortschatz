import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART9: Record<string, ConceptTranslationEn> = {
  "foliage-wind-animation": {
    "summary": "Sways trees and meadows by combining trunk, branch and leaf motion, with gusts that sweep across the scene as waves and vary the wind strength.",
    "technicalExplanation": "The plant is treated as a hierarchy. The trunk bends slowly over a long reach. Branches oscillate at a medium frequency, each with its own phase. Leaves flutter fast and by small amounts. In the cheap model, the offsets are added in the vertex shader: p = p0 + trunk + branch + leaf. A gust is an envelope travelling along the wind, g = f(dot(pos, dir) - c*t), where c is the gust speed. A point d meters downwind therefore gets the same gust d/c seconds later. Pushing vertices sideways stretches the mesh, so the main bend returns each vertex to its original distance from the pivot. A more faithful model chains rotations at the joints, and each branch inherits its parent's motion. Cost grows with the number of simulated levels, which can be reduced with distance.",
    "howItWorks": "1. Store branch and leaf weight and phase on each mesh vertex.\n2. Evaluate the gust at the plant position. With c = 6 m/s, a tree 12 m downwind reacts 2 s later.\n3. Bend the trunk with a weight that grows with height. With h/H squared, mid height moves 1/4 as far as the top.\n4. Add the branch oscillation and the leaf flutter.\n5. Restore length. A tip at 8 m pushed 0.6 m ends up 8.022 m from the pivot. Scaling by 8/8.022 moves it to (0.598, 7.978).\n6. Far from the camera, fade out leaf motion and then branch motion.",
    "problemsSolved": [
      "How do I make a forest sway without animating a skeleton for every tree?",
      "How do I show a gust running across a field instead of everything moving at once?",
      "Why do my trees look like rubber when the wind gets strong?"
    ],
    "whenToUse": [
      "Many instanced trees, bushes or clumps that must react to the same wind.",
      "Scenes with plants seen both up close and far away, where detail can drop with distance.",
      "When visible gusts help communicate wind direction and strength."
    ],
    "whenNotToUse": [
      "When the plant must break, be cut or respond to forces with accurate physics.",
      "Vegetation so distant that the sway is smaller than a pixel.",
      "A hero tree with art-directed animation, where bones give more control."
    ],
    "advantages": [
      "Runs in the vertex shader and works with instancing.",
      "Each hierarchy level has its own amplitude and frequency, which are easy to tune.",
      "Different phases keep plants and branches from moving in unison."
    ],
    "limitations": [
      "Summed sines have no inertia: the plant does not keep swinging after a gust passes.",
      "Shadows, depth prepass and motion vectors need the same offset, or you get static shadows and ghosting.",
      "Culling bounds must include the maximum amplitude, or canopies vanish at the screen edge.",
      "Restoring the distance to the pivot does not preserve each triangle size, so leaves distort under large bends."
    ],
    "applications": [
      "Forests and fields in open world games.",
      "Architectural visualization with moving gardens.",
      "WebGL nature scenes with instanced vegetation.",
      "Weather previews, from breeze to storm."
    ],
    "aiBasicPrompt": "Write a vertex shader for instanced trees with three wind layers: trunk, branch and leaf. Inputs: direction, strength, time and per-vertex weights. Output: displaced position. Check: with strength 0 the mesh matches the original exactly.",
    "aiAdvancedPrompt": "Implement hierarchical foliage wind animation for instanced trees. Inputs: unit wind direction in world space, strength, gust speed c and gust length, time, instance pivot and, per vertex, branch and leaf weight and phase. The gust is g = f(dot(pivot, dir) - c*t). Add trunk bending (growing with height), branch sway and leaf flutter, then restore the distance to the pivot. Convert the wind into object space when instances are rotated. Use the same code in the shadow pass. Check: two trees d meters apart along the wind show the same envelope with a d/c delay.",
    "aiCaveats": [
      "Adding a world-space wind to a local position makes rotated trees bend in different directions.",
      "Deriving phase only from vertex position can tear the mesh where leaf and branch have separate vertices.",
      "Multiplying time by a frequency that changes with wind strength causes phase jumps.",
      "Weights painted in vertex colors may be read with color conversion or another scale and change the amplitude."
    ]
  },
  "vertex-wind": {
    "summary": "Simulates wind on vegetation by displacing vertices in the vertex shader with waves, weighted by height and by masks painted into vertex colors.",
    "technicalExplanation": "Each vertex gets final position = rest + main bending + detail flutter. Nothing is simulated or stored between frames: the result depends on time, wind, position and masks, at a per-vertex cost. Main bending grows with height and is zero at the base; restoring the distance to the origin keeps the plant from stretching. For detail, fast waves move leaf edges and branches, with amplitude scaled by vertex color and a different phase per plant, branch and leaf. In the Crysis method (GPU Gems 3), red controls leaf edges, green the phase and blue the stiffness, and smoothed triangle waves replace sine.",
    "howItWorks": "1. Paint masks on the mesh (0 = pinned, 1 = free). 2. Send the shader time and a wind vector that oscillates with a per-plant phase; if constant, the bend is static. 3. Compute the bend factor: f = z·scale + 1, f = f², bf = f² − f. With z = 2 and scale 0.1: f = 1.44 and bf ≈ 0.634. 4. Add wind·bf in XY. With wind (0.5, 0), the tip (0, 0, 2) moves to x ≈ 0.317. 5. Restore length 2: x ≈ 0.313 and z ≈ 1.975. 6. Add flutter: wave(time + phase)·mask·amplitude along the normal. 7. Repeat the displacement in the shadow pass.",
    "problemsSolved": [
      "How do I make leaves and branches sway without rigging every plant with bones?",
      "How do I keep the trunk planted while the canopy moves?",
      "How do I stop all trees from swaying in sync?"
    ],
    "whenToUse": [
      "Dense instanced vegetation: grass, bushes, tree canopies",
      "Ambient motion that does not need physically accurate response",
      "Background flags or curtains with edges pinned by a mask"
    ],
    "whenNotToUse": [
      "Branches that must rotate around their own pivot with large amplitude",
      "Objects whose deformed shape CPU physics or raycasts must know",
      "Motion with inertia and collision, such as foreground cloth"
    ],
    "advantages": [
      "No bones or per-plant state on the CPU",
      "Works with instancing: phase comes from each instance position",
      "Predictable cost, proportional to the vertices processed"
    ],
    "limitations": [
      "Displacement does not update normals, so lighting is wrong at large amplitudes",
      "Shadows, depth and motion vectors need the same displacement, or you get frozen shadows and ghosting",
      "The bounding box stays at rest, so culling can drop plants at the screen edge",
      "Bend scale depends on units and up axis: values tuned for meters and Z-up break in centimeters or Y-up"
    ],
    "applications": [
      "Forests and fields in games",
      "Architectural visualization with landscaping",
      "Web scenes with instanced vegetation",
      "Background vegetation in virtual production"
    ],
    "aiBasicPrompt": "Write a wind vertex shader for a plant. Inputs: position, vertex color as mask, time, wind vector. Output: displaced position. Pass criteria: the base stays still, mask 0 does not flutter and two neighboring instances do not swing in phase.",
    "aiAdvancedPrompt": "Implement wind for instanced vegetation in the vertex shader. Inputs: local position, normal, vertex color (R edge, G phase, B branch stiffness), instance matrix, time, world-space wind vector. Parameters: bend scale, detail amplitude and frequency, engine up axis. Apply length-preserving main bending, then flutter with smoothed waves. Convert the wind into the same space as the position. Output: color pass and shadow pass shaders sharing one function. Pass criteria: base stays still, shadow follows the mesh, no sync between instances.",
    "aiCaveats": [
      "AI often adds world-space wind to a local position: rotated instances then bend in different directions",
      "Check the up axis and mesh origin; with a centered pivot the base moves too",
      "Require the same displacement in shadow and depth passes, plus bounds padding for culling",
      "Importers may convert vertex colors from sRGB to linear and change the mask weights"
    ]
  },
  "pivot-painter": {
    "summary": "Stores the pivot, orientation and parent of each model part in textures so the vertex shader can rotate branches and twigs around their own bases without a skeleton.",
    "technicalExplanation": "A plant merged into one mesh loses track of where each branch starts. Pivot Painter, Epic's tool for 3ds Max and Unreal, keeps that information in textures: one texel per part, holding pivot position and parent index, with direction and length in a second texture. A UV channel maps each vertex to its texel. In the shader each rotation follows p' = P + R·(p - P), where P is the pivot. The hierarchy composes these rotations: twig, then branch, then trunk. The cost is a few texture reads and one rotation per level, per vertex. Epic's sample foliage function covers up to 4 levels. The texels are data: interpolation, mipmaps, sRGB or lossy compression corrupt pivots and indices.",
    "howItWorks": "1) In 3ds Max, split the model into parts and set the pivot and parent of each one. 2) The script writes the textures and the UV channel. 3) In the vertex shader, the UV leads to the part's texel and the parent index leads one level up. 4) Each level computes a wind angle and rotates the vertex around its rest pivot, from child to root. Example: a vertex at (2,0,3) rotates 90° about Z around the twig pivot (1,0,3) and lands at (1,1,3). It then rotates 90° around the branch pivot (0,0,2) and ends at (-1,1,3).",
    "problemsSolved": [
      "How do I make each tree branch sway from its own base without building bones?",
      "How do I animate many plants in the wind without updating the mesh on the CPU?",
      "How do I make a twig follow its branch and still move on its own?"
    ],
    "whenToUse": [
      "Trees and shrubs seen up close, where uniform sway looks rubbery.",
      "Models with many rigid parts and a fixed hierarchy, instanced many times.",
      "Unreal projects that can use the Pivot Painter 2 material functions."
    ],
    "whenNotToUse": [
      "Grass and distant foliage, where a height-based offset is enough.",
      "When the response depends on collision or stateful physics, which calls for bones or simulation.",
      "Meshes that bend continuously, with no parts that have a clear base."
    ],
    "advantages": [
      "Hierarchical motion without a skeleton or skinning.",
      "The data lives on the GPU and serves every instance of the mesh.",
      "The same data supports other effects, such as growth or piece-by-piece assembly."
    ],
    "limitations": [
      "A space or axis mismatch between 3ds Max, the engine and the instance makes parts rotate around the wrong point.",
      "Each level adds texture reads and instructions per vertex, in shadow passes too.",
      "Shader displacement does not move collision, and bounds need padding to avoid wrong culling.",
      "LODs that drop the UV channel or merge parts break the link to the texels."
    ],
    "applications": [
      "Wind on trees and shrubs in open environments.",
      "Part-by-part growth of vines and plants.",
      "Animated assembly and disassembly of objects with many pieces.",
      "Branches reacting to a global gust force."
    ],
    "aiBasicPrompt": "Write a vertex shader that animates a tree with hierarchical pivots read from a texture. Inputs: part texel UV, pivot and parent texture, wind direction and strength, time. Output: rotated position and normal. Acceptance: at strength 0 the mesh matches the rest pose.",
    "aiAdvancedPrompt": "Implement the Pivot Painter technique with up to 4 levels. Inputs: position, normal, index UV, float texture with pivot in RGB and parent in A, direction and length texture, world-space wind. Read texels with no filtering or mipmaps. For each vertex, build the chain to the root and apply rotations from child to root around rest pivots, taking pivots to world space with the instance matrix. Rotate normals and tangents too. Acceptance: vertices on a part's pivot move only through ancestor motion, zero wind leaves the mesh unchanged, and the shadow pass uses the same deformation.",
    "aiCaveats": [
      "Sampling with bilinear filtering or mipmaps blends pivots and indices of neighboring parts.",
      "The Pivot Painter 2 parent index may be packed as a float; decode it before using it as an integer.",
      "Check units (cm in Unreal) and axis orientation between the tool and the engine.",
      "Rotating only the position leaves lighting wrong; rotate normals and tangents as well."
    ]
  },
  "grass-interaction": {
    "summary": "Bends grass away from players, NPCs and vehicles. It uses collision spheres in the shader or a trail texture that keeps the mark and recovers over time.",
    "technicalExplanation": "The root stays pinned and displacement grows from base to tip. With spheres, each vertex measures the distance d from the blade root to center c and compares it with radius R: weight = saturate(1 - d/R), direction = normalize(root.xz - c.xz). Cost grows with vertices x actors. With a trail, actors are drawn into a world-aligned render target (direction and strength) and grass takes one read per vertex, so its cost does not depend on actor count. The memory persists across frames: strength = max(previous - rate * dt, new stamp). Rotating the blade instead of only pushing the tip keeps it from stretching: height = L cos θ, offset = L sin θ.",
    "howItWorks": "1. Define an XZ area that follows the camera, for example 32 m across 512 texels (6.25 cm per texel). 2. Each frame, reduce the stored strength by rate * dt. 3. Stamp each actor with a radial direction and strength 1 - d/R. 4. In the vertex shader, convert the world-space root to UV, read the texel and rotate the blade by θ = θmax * strength. Example: R = 1 m, root 0.25 m from the actor, strength 0.75; with θmax = 80°, θ = 60°. A 0.6 m blade now stands 0.30 m tall with its tip 0.52 m to the side. At a rate of 0.5 per second, the strength is 0.25 one second after the actor leaves.",
    "problemsSolved": [
      "How do I make grass part when a character walks through it?",
      "How do I keep tire tracks or footprints in vegetation for a few seconds?"
    ],
    "whenToUse": [
      "Third-person games where the character walks through vegetation close to the camera",
      "Vehicles or creatures that should leave a visible trail",
      "Many actors at once, using the trail texture"
    ],
    "whenNotToUse": [
      "Grass seen from so far away that the bend covers less than a pixel",
      "Static cards with no vertices along their height to curve",
      "When gameplay needs exact per-blade physics on the CPU"
    ],
    "advantages": [
      "Runs in the vertex shader with no CPU blade simulation",
      "A trail texture gives persistence and recovery with one read per vertex",
      "Works with instanced grass because it uses the world position of the root"
    ],
    "limitations": [
      "Mixing local and world space makes the bend rotate with the instance or appear offset",
      "A 2D XZ texture cannot separate heights: an actor on a bridge bends the grass below",
      "A camera-following window shimmers unless it moves in whole texel steps",
      "Pushing only in XZ stretches the blade; shadows and depth need the same deformation"
    ],
    "applications": [
      "Open-world exploration",
      "Vehicle tracks through fields",
      "Stealth games with tall grass",
      "Impact effects and local gusts"
    ],
    "aiBasicPrompt": "Implement grass that bends around the player in the vertex shader. Inputs: player world position, radius in meters and maximum angle. The root does not move and the blade keeps its length. Acceptance: displacement is zero outside the radius.",
    "aiAdvancedPrompt": "Implement grass interaction with a ping-pong trail texture aligned to world XZ. Inputs: actor list (position, radius), area size, resolution, recovery rate per second, θmax. Store direction and strength; update with strength = max(previous - rate*dt, stamp). Move the window in whole texels and clear texels that enter. In the vertex shader use the instance root in world space, rotate by θmax*strength and apply the same in shadow passes. Acceptance: full recovery in 1/rate seconds at both 30 and 144 fps, constant blade length.",
    "aiCaveats": [
      "Without a float or half float target, negative directions must be remapped and the neutral clear color is no longer black",
      "Reading and writing the same texture in one pass is invalid; alternate two targets",
      "Decaying per frame instead of by dt changes trail duration with frame rate",
      "Dispose the render targets when the scene is destroyed"
    ]
  },
  "grass-instancing": {
    "summary": "Draws grass fields by repeating a short blade with instancing, splitting terrain into tiles, culling per tile and thinning density with distance.",
    "technicalExplanation": "Instancing cuts draw calls, but vertex cost remains: visible blades × vertices per blade. The field is split into tiles, each with a bounding box tested against the frustum. Position, height, rotation and bend come from a hash of the blade index and tile coordinates, so almost nothing is stored. A common shape is the quadratic Bézier curve, P(t) = (1-t)²·P0 + 2(1-t)t·P1 + t²·P2, sampled in the vertex shader. With distance, only a fraction f of the blades is drawn and width is multiplied by 1/f, which roughly preserves covered area. For scale on memory, 1 million 4×4 matrices take 64 MB, against 16 MB at 16 bytes per blade.",
    "howItWorks": "1. Split the terrain into tiles, for example 8 m × 8 m; at 32 blades/m², each tile holds 2048. 2. Every frame, drop tiles outside the frustum or past the maximum distance. 3. Pick f from distance: 1 near, 0.5 mid, 0.25 far. 4. Issue an instanced draw with 2048·f instances: 2048, 1024 or 512. Blade order is shuffled so that any prefix covers the tile evenly. 5. In the vertex shader, derive the root and attributes from the index, read terrain height, build the curve and apply wind, with zero weight at the root. 6. Change f gradually by shrinking the blades that are about to leave.",
    "problemsSolved": [
      "How do I cover a large terrain with grass without one draw call per tuft?",
      "How do I keep the field looking full in the distance without paying for every blade?",
      "How do I draw hundreds of thousands of blades without storing each position?"
    ],
    "whenToUse": [
      "Open fields where the camera sees lots of grass both near and far.",
      "Terrain described by a heightmap and density maps.",
      "When each blade must react to wind or characters."
    ],
    "whenNotToUse": [
      "A few hand-placed tufts, which plain instancing already handles.",
      "Grass seen only from very far away, where the terrain texture is enough.",
      "Vertex-bound or overdraw-bound hardware where textured cards are cheaper."
    ],
    "advantages": [
      "Few draw calls for many blades.",
      "Low memory, since geometry is shared and attributes are derived.",
      "Distant cost is controlled by the fraction f and by per-tile culling."
    ],
    "limitations": [
      "Blades thinner than a pixel shimmer; widening them, using MSAA or blending into the ground color reduces it.",
      "Per-tile culling still processes off-screen blades in edge tiles and ignores occlusion.",
      "The tile box must include blade height and wind displacement, or tiles vanish at the screen edge.",
      "Hashing large world coordinates in float32 loses precision; use integer tile and blade indices."
    ],
    "applications": [
      "Meadows and prairies in open-world games.",
      "Lawns in architecture and landscaping visualization.",
      "Crops and ground vegetation in simulators.",
      "WebGL or WebGPU scenes with dense vegetation."
    ],
    "aiBasicPrompt": "Implement instanced grass on flat terrain. Input: field size, tile size, blades per m². Output: one instanced draw per visible tile, with low-triangle blades positioned from their index. Criterion: draw count equals visible tile count and the pattern does not change when the camera moves.",
    "aiAdvancedPrompt": "Implement a procedural grass system. Inputs: heightmap, density map, tile size in meters, blades/m², LOD distances. Each blade is a quadratic Bézier built in the vertex shader, with root, height, rotation and bend from an integer hash of (tile, index). Frustum cull by tile box, including height and wind. Lower the fraction f with distance, multiply width by 1/f with a maximum, and transition without popping. Add wind weighted by t² so the root stays fixed. Output: per-frame counts of visible tiles, instances and triangles. Criterion: no blade moves between frames and distant triangles drop in proportion to f.",
    "aiCaveats": [
      "The base geometry's bounding box does not represent the tile: set a box per tile or the engine will cull visible grass.",
      "Hashing with Math.random or with the visible-tile order makes blades jump every frame.",
      "Instance buffers of unloaded tiles must be freed, or GPU memory keeps growing.",
      "Normals must follow the bend and wind, or lighting looks wrong."
    ]
  },
  "foliage-translucency": {
    "summary": "Two-sided shading for thin leaves that adds the light passing through the blade, so a leaf against the sun glows instead of turning dark.",
    "technicalExplanation": "A leaf is a plane with no volume, yet it both reflects and transmits light. The shader adds two terms. On the front, the usual BRDF with the normal turned toward the camera (flip N on back faces). Behind, a transmission term that depends on light opposite the visible face, saturate(dot(-N, L)*w + (1-w)), and on how directly the eye looks toward the source, saturate(dot(V, -L))^p, with L and V pointing away from the surface. The result is multiplied by a transmission color and a transmission map (1 = thin, the inverse of thickness) that darkens thick veins and brightens the thin blade. Nothing simulates scattering inside the tissue, so the cost is a few operations per light. Shadowing needs separate care, because the leaf must not block all the light that crosses it.",
    "howItWorks": "1. Draw the card without face culling and flip the normal on back faces. 2. Light the front as usual. 3. Compute the wrapped back diffuse: saturate(dot(-N, L)*0.6 + 0.4). 4. Compute the against-the-sun glow: saturate(dot(V, -L))^4. 5. Blend both with a weight k: 0 keeps only the view-dependent glow, 1 keeps only the wrap. 6. Multiply by transmission color, map and visible light. Example with k = 0.5 and the camera facing the leaf: a sun behind the leaf and 60° off axis gives wrap 0.7 and glow 0.5^4 = 0.0625, so the blend is 0.38. With the sun directly behind it is 1; with the sun next to the camera it is 0.",
    "problemsSolved": [
      "Why do my leaves turn black when the sun is behind them?",
      "How do I make leaves glow against the sun without simulating the material interior?",
      "Why is the back side of my leaves lit the wrong way round?"
    ],
    "whenToUse": [
      "Canopies, bushes and grass seen against the sun or from below",
      "Thin materials on single-polygon cards, such as leaves and petals",
      "Vegetation-heavy scenes where full subsurface scattering costs too much"
    ],
    "whenNotToUse": [
      "Thick objects such as fruit, trunks or skin, which call for subsurface scattering",
      "Distant vegetation covering few pixels that already uses impostors with baked lighting",
      "Reference renders where transmission must be physical and energy conserving"
    ],
    "advantages": [
      "Costs a few operations per pixel and needs no extra pass",
      "Reuses a single plane for both sides",
      "Artists control color and veins through textures"
    ],
    "limitations": [
      "It is an approximation: added carelessly to diffuse, the leaf returns more energy than it receives",
      "If the shadow map makes the leaf shadow itself, the back term vanishes exactly when facing the sun",
      "Alpha testing on distant mipmaps loses coverage and the canopy looks thin",
      "Disabling face culling raises overdraw in dense canopies"
    ],
    "applications": [
      "Trees and forests in open-world games",
      "Grass and crops at sunset",
      "Close-up petals and leaves in cinematics",
      "Landscape and architecture visualization"
    ],
    "aiBasicPrompt": "Write a two-sided leaf shader. Inputs: normal, light direction, view direction, albedo, transmission color and thickness map. Flip the normal on back faces and add a transmitted light term. Pass criterion: with the sun behind, the leaf lights up and thick veins stay darker than the blade.",
    "aiAdvancedPrompt": "Implement foliage translucency in an alpha-tested vegetation material. Inputs: normalized N, L and V in the same space (world), with L and V pointing away from the surface; albedo, transmission color, transmission map (1 = thin), shadow factor. Flip N on back faces. Back = lerp(saturate(dot(V,-L))^p, saturate(dot(-N,L)*0.6+0.4), k), times color, map and light. Expose p (default 4), k (0 to 1) and intensity. Apply shadows cast by other objects without letting the leaf's self-shadow cancel transmission. Pass criteria: light aligned with N and V gives back term 0; light aligned behind gives 1 before color; a debug mode shows the back term alone.",
    "aiCaveats": [
      "Mixing a tangent-space normal with a world-space L gives lighting that ignores the actual orientation of the leaf",
      "Flipping the normal twice (the engine already flips it for two-sided materials) swaps front and back",
      "Read the transmission color as sRGB and shade in linear; the thickness map is linear data",
      "Check the map convention: thickness and transmission are inverses of each other"
    ]
  },
  "alpha-to-coverage": {
    "summary": "Turns fragment alpha into an MSAA coverage mask, smoothing the edges of cut-out leaves and fences without sorting geometry.",
    "technicalExplanation": "With MSAA, each pixel holds N samples, each with its own color and depth. Alpha-to-coverage turns the fragment shader's output alpha into a mask with roughly alpha × N bits set, then ANDs it with the triangle's coverage. The resolve averages the samples, which reads as partial transparency. Every sample runs a normal depth test, so draw order does not matter. 4x MSAA gives only 5 levels: 0, 25, 50, 75 and 100%. The exact bit pattern depends on the hardware. Layers with the same alpha tend to land on the same samples, so two leaves at 50% still cover 50% of the pixel, where alpha blending would give 75%. Without MSAA there are no samples to spread the alpha across, and the smoothing is gone.",
    "howItWorks": "1. Create a multisampled render target (e.g. 4 samples) and enable A2C on the pipeline. 2. In the fragment shader, sample the texture alpha. 3. For crisp edges, rescale it around the cutoff: a = (alpha - cutoff) / fwidth(alpha) + 0.5, clamped to 0..1. 4. The GPU turns a into a mask: with alpha 0.6, cutoff 0.5 and fwidth 0.4, a = 0.75, so 3 of 4 samples. 5. Covered samples go through the depth test and write color. 6. The resolve averages the 4 samples. For distant foliage, build mipmaps that keep the fraction of texels above the cutoff, or the canopy thins out.",
    "problemsSolved": [
      "How do I get rid of jagged edges on alpha cut-out leaves?",
      "How can I draw thousands of soft-edged leaves without sorting triangles?",
      "Why does my fence or grille shimmer and stair-step when the camera moves?"
    ],
    "whenToUse": [
      "Foliage, grass, hair cards, and fences or grilles cut out by a texture.",
      "Forward renderers that already use MSAA, as many VR and mobile apps do.",
      "Many overlapping layers where depth sorting is expensive or breaks."
    ],
    "whenNotToUse": [
      "Glass, smoke and water, which need alpha blending or order-independent transparency.",
      "Pipelines without MSAA, such as deferred with TAA, where dithered or hashed alpha test fits better."
    ],
    "advantages": [
      "No geometry sorting, and depth writes stay on.",
      "Smooths the edge inside the texture, which MSAA alone misses with alpha test.",
      "Adds little cost when MSAA is already on."
    ],
    "limitations": [
      "Only N+1 coverage levels exist, so wide gradients show steps or noise.",
      "Overlapping layers reuse the same samples and do not build up opacity.",
      "Plain alpha mipmaps lose coverage with distance and vegetation disappears.",
      "Partial alpha output can interfere with early-Z, and MSAA adds memory and bandwidth."
    ],
    "applications": [
      "Tree and bush canopies in games.",
      "Instanced grass fields.",
      "Fences, mesh screens and grilles in architectural scenes.",
      "Hair and fur cards on VR avatars."
    ],
    "aiBasicPrompt": "Enable alpha-to-coverage on the foliage material. Input: RGBA texture and a 4x MSAA render target. Output: smoothed edges with no alpha blending and depth write on. Check: a zoomed capture of an edge shows intermediate shades.",
    "aiAdvancedPrompt": "Implement alpha-to-coverage for foliage. Inputs: RGBA atlas, alpha cutoff (default 0.5), 4x MSAA. In the pipeline, enable alphaToCoverage and keep depth test and depth write, with no blending. In the fragment shader, compute a = clamp((alpha - cutoff) / max(fwidth(alpha), 0.0001) + 0.5, 0, 1). Build each alpha mip so it keeps the fraction of texels above the cutoff found in mip 0. Outputs: shader, pipeline setup and mip script. Check: average coverage at 5 m and 100 m differs by less than 5% and edges show no stair-stepping.",
    "aiCaveats": [
      "Without a multisampled render target the flag smooths nothing; check the sample count.",
      "Output alpha must be the real alpha; an earlier discard at 0.5 removes the edge levels below the cutoff.",
      "The mask pattern varies across GPUs, so do not compare images pixel by pixel.",
      "Alpha written to the target can make the canvas see-through; force the channel or use an opaque canvas."
    ]
  },
  "dithered-lod-transition": {
    "summary": "LOD switch where a screen-space noise pattern keeps or discards each pixel, so the two levels fill in for each other without any transparency.",
    "technicalExplanation": "During the transition both LODs are drawn as opaque geometry. A factor t goes from 0 to 1 and every pixel has a threshold n(x,y) in [0,1), taken from a Bayer matrix, blue noise or a hash. The new LOD keeps the pixel when n < t. The old one keeps it when n >= t. The tests are complementary: where silhouettes match, each pixel belongs to exactly one LOD, with no holes or overlap. Depth is still written and no transparent sorting is needed. The price is two meshes while the band lasts, plus fragment discard, which can limit early-z. In motion, TAA smooths the pattern. Without a temporal filter the stipple is visible.",
    "howItWorks": "1. Pick the distance or time band in which both LODs coexist. 2. Compute t inside the band. E.g. band from 40 m to 50 m, object at 42.5 m, t = 0.25. 3. In the fragment shader, read threshold n from the pixel's screen position. A 4x4 Bayer matrix has 16 thresholds, (i + 0.5)/16. 4. On the new LOD, discard if n >= t. On the old one, discard if n < t. 5. With t = 0.25, each 4x4 block shows 4 pixels of the new LOD and 12 of the old. 6. Outside the band, draw a single LOD with no discard.",
    "problemsSolved": [
      "How do I stop a tree from changing shape abruptly as the camera gets closer?",
      "How do I fade between two models without transparency sorting problems?"
    ],
    "whenToUse": [
      "Foliage, rocks and props where the LOD switch is visible",
      "Deferred pipelines, where alpha blending is hard to fit in",
      "Switches between a mesh and an impostor with different silhouettes"
    ],
    "whenNotToUse": [
      "Output with no temporal filter and large pixels, where the stipple is distracting",
      "Scenes already bound by vertices or draw calls, where drawing two LODs hurts",
      "LODs that geomorphing or virtualized geometry already handle with no visible jump"
    ],
    "advantages": [
      "Keeps geometry opaque, with normal depth and shadows",
      "Needs no object sorting or extra buffer",
      "Works between meshes whose topologies do not correspond"
    ],
    "limitations": [
      "Inside the transition band, vertex, draw call and pixel costs rise because both LODs are drawn",
      "If the two LODs use non-complementary patterns, you get holes or contested pixels",
      "Where silhouettes or depths differ, one LOD can cover the other and the mix looks uneven",
      "With TAA, the pattern can cause noise or ghosting on moving leaves"
    ],
    "applications": [
      "Instanced forests and vegetation",
      "City props seen from afar",
      "Switching to impostors in open worlds",
      "Fading objects in and out during streaming"
    ],
    "aiBasicPrompt": "Implement dithered LOD crossfade in my shader. Inputs: factor t from 0 to 1 and a flag marking the new or old LOD. Output: per-pixel discard using a 4x4 Bayer matrix in screen coordinates. Both LODs must use complementary tests, leaving no holes.",
    "aiAdvancedPrompt": "Add dithered LOD transitions to the renderer. Inputs: band start and end distances and both LODs of each object. Compute t on the CPU and pass it per instance. In the fragment shader, use a Bayer or blue noise threshold indexed by gl_FragCoord with complementary tests. Apply the same discard in the depth prepass. Define the shadow pattern separately. Outside the band, draw one LOD with no discard variant. Verify that at t = 0.25 a quarter of the pixels come from the new LOD and that identical meshes show no holes.",
    "aiCaveats": [
      "Use render target pixel coordinates. Object UVs make the pattern scale with distance",
      "The depth prepass needs the same discard, or a color pass with an equal depth test leaves holes",
      "Noise that changes every frame can confuse TAA and add grain",
      "When t depends only on distance, an object resting inside the band stays stippled. A timed transition with a fixed duration avoids this"
    ]
  },
  "procedural-scattering": {
    "summary": "Spreads plants, trees and rocks across terrain using height, slope and density map rules, so nobody has to place each one by hand.",
    "technicalExplanation": "The system separates candidates from acceptance. It first generates well spaced points, using a jittered grid or Poisson disk sampling. It then computes a final density from 0 to 1 at each point: d = height_mask × slope_mask × painted_map × noise. The point becomes an instance if a pseudorandom number is below d. Slope is acos(n.y), with a unit normal n and Y up. The seed depends on the cell, so the same world can be rebuilt chunk by chunk without storing every position. Cost grows with the candidate count, area / cell², even where almost nothing is accepted. Per-point rules cannot see neighbors: spacing between species and clearance around roads need masks or an extra pass.",
    "howItWorks": "1. Split the terrain into cells. With 4 m cells, 1 km² has 62,500 candidates.\n2. Draw a position inside each cell from a hash of its coordinates. Limited to the central half, the jitter guarantees 2 m between points.\n3. Read height, normal and masks at that point.\n4. Multiply the rules. Example: height 1, slope 0.5, map 0.6 and noise 1 give d = 0.3.\n5. Accept if the random draw is below d. With d = 0.3 over the whole km², about 18,750 instances come out.\n6. Randomize rotation and scale, then send the matrices to instancing.",
    "problemsSolved": [
      "How do I cover kilometers of terrain with vegetation without placing plants one by one?",
      "How do I keep trees off cliffs, out of water and below the snow line?",
      "How do I get the same forest on every load without saving millions of positions?"
    ],
    "whenToUse": [
      "Open worlds or large terrains with repeated vegetation and debris",
      "Terrain that still changes during production and needs objects redistributed",
      "Runtime generation in chunks around the camera"
    ],
    "whenNotToUse": [
      "Small or composed scenes where an artist directs every object",
      "Gameplay objects that need exact, reviewed positions",
      "Rigid layouts such as orchards or street furniture aligned to roads"
    ],
    "advantages": [
      "Stores rules, seeds and maps instead of a list of transforms",
      "Changes to terrain or rules propagate to every instance",
      "Cells are independent, so work can run in parallel and on demand"
    ],
    "limitations": [
      "A jittered grid shows a pattern when jitter is small and clumps when it spans the whole cell",
      "Mixing world meters with density map UVs shifts or stretches the distribution",
      "Floating point hashes on the GPU can diverge from the CPU and split visuals from collision",
      "Scattering does not cut draw cost: instancing, culling and LOD are still required"
    ],
    "applications": [
      "Forests, shrubs and ground cover in open world games",
      "Rocks and debris at the foot of slopes",
      "Landscapes for architectural visualization",
      "Environments for simulation and training"
    ],
    "aiBasicPrompt": "Write a JavaScript function that takes a terrain (height and normal at x,z), a seed and a cell size in meters, and returns tree positions filtered by maximum height and slope. The same seed must give the same output.",
    "aiAdvancedPrompt": "Implement chunked procedural scattering for a Y-up terrain in meters. Inputs: heightmap, 0..1 density map, chunk bounds, seed, cell size, height range and slope range in degrees with soft falloff. Generate candidates on a jittered grid using an integer hash of global cell coordinates. Output: a Float32Array of instancing matrices with random Y rotation and scale. Verify: no duplicates or gaps between neighboring chunks, minimum distance holds across borders, no instance outside the ranges and identical results across two runs.",
    "aiCaveats": [
      "Check whether slope is in degrees or radians and which normal axis points up",
      "Unseeded Math.random() changes the forest on every load; hash the cell instead",
      "Seeding from the cell index within the chunk repeats the same pattern in every chunk",
      "When unloading chunks, dispose instance buffers and geometry to avoid leaks"
    ]
  },
  "biome-rules": {
    "summary": "Rules that pick the biome and plant species at each terrain point from climate, elevation, slope, moisture, soil and sun exposure.",
    "technicalExplanation": "The terrain becomes a set of fields sampled per point (x, z): elevation, slope, moisture, temperature, soil and sun exposure. There are two levels. The first classifies the biome, often with a discretized Whittaker diagram: a table indexed by mean temperature and annual precipitation. The second scores each species, for example s = fT(temperature) · fM(moisture) · fS(slope), with every f between 0 and 1. The product acts as a veto: one zero factor excludes the species. The value of s drives density or planting probability. Cost is O(points × species). Hard cutoffs create abrupt borders, so use gradual bands and low-frequency noise.",
    "howItWorks": "1) Generate or import the heightmap and derive slope from its gradient. 2) Compute temperature and moisture. Example: 20 °C at sea level, minus 6.5 °C per km, gives 7 °C at 2000 m. 3) Look up the biome table. 4) For each species in the biome, evaluate its curves. At 7 °C and moisture 0.4, a pine that is ideal at those values scores 1 and 1. On a 30° slope, with a ramp falling from 25° to 40°, it scores (40 - 30) / 15 ≈ 0.67. 5) Scatter candidates, for instance with Poisson disk sampling, and accept each with probability s. 6) Resolve competition: large trees first, then shrubs and ground cover.",
    "problemsSolved": [
      "How do I make pines grow only on mountains and reeds only near water?",
      "How do I populate an open world without hand painting every plant?",
      "How do I keep vegetation consistent when the terrain changes?"
    ],
    "whenToUse": [
      "Large terrains where hand painting does not scale",
      "Worlds whose landform still changes during production",
      "Procedural generation with many species and transitions between climates"
    ],
    "whenNotToUse": [
      "Small scenes or gardens with a hand-set composition",
      "Levels where each tree serves gameplay or framing"
    ],
    "advantages": [
      "After a terrain edit, you only recompute the distribution",
      "A few parameters control many instances",
      "With a fixed seed, the result is reproducible"
    ],
    "limitations": [
      "Slope and elevation depend on units: a normalized heightmap without a meter scale gives wrong angles",
      "Hard thresholds produce vegetation bands that follow the contour lines and flip the biome on tiny input changes",
      "Static rules do not simulate succession, shading between plants or seed dispersal"
    ],
    "applications": [
      "Forests and meadows in open-world games",
      "Film and animation environments",
      "Flight and training simulators",
      "Landscape design visualization"
    ],
    "aiBasicPrompt": "Write a JavaScript function that takes elevation (m), slope (degrees) and moisture (0 to 1) and returns the biome and a density from 0 to 1. Use gradual bands. Test: slope above the limit must give density 0.",
    "aiAdvancedPrompt": "Implement a biome system in JavaScript. Inputs: heightmap in meters, cell size in meters, moisture map 0 to 1, sea-level temperature, seed, and a species list with trapezoidal bands for temperature, moisture and slope. Compute slope with central differences, temperature with a 6.5 °C per km lapse rate, and suitability as the product of the factors. Output: instance list (species, x, z) with a minimum spacing per species. Acceptance: the same seed yields the same list, no instance has suitability 0, and no pair breaks the spacing.",
    "aiCaveats": [
      "Confirm the up axis and heightmap unit before computing slope",
      "Sun exposure by slope aspect flips between the northern and southern hemispheres",
      "Use a seed and world coordinates for noise, otherwise seams appear between tiles",
      "Thresholds produced by AI are illustrative and are not ecological data"
    ]
  },
  "ground-cover": {
    "summary": "A layer of low vegetation and debris (clover, ferns, roots, fallen leaves) instanced over the terrain to hide flat-looking ground and give the understory density.",
    "technicalExplanation": "The floor is split into layers (ferns, clover, leaf litter), each with a density map from 0 to 1 driven by painting, slope, moisture or terrain material. A threshold pattern laid out in world space turns density into points: a cell gets an instance when density exceeds its threshold. The pattern is deterministic, so the same spot grows the same plant when the camera returns. Cost grows with radius² / spacing²: doubling the radius or halving the spacing quadruples the candidates. Near the camera there is geometry; far away the terrain texture has to match its color. Alpha-cut leaves and fronds pile up overdraw, which often costs as much as the triangle count.",
    "howItWorks": "1) Generate or paint one density map per layer. 2) Walk a world-anchored grid around the camera. 3) Compare accumulated density with the cell threshold to pick at most one layer. 4) Apply jitter, rotation and scale from a hash of the cell. 5) Snap to terrain height and normal, then draw with instancing and cull by tile. Example: 0.5 m spacing within a 30 m radius gives about π·30²/0.25 ≈ 11,300 cells; a density of 0.4 yields about 4,500 instances.",
    "problemsSolved": [
      "How do I stop the forest floor from looking like a flat texture?",
      "How do I cover a large map with small plants without placing each one?"
    ],
    "whenToUse": [
      "Camera close to the ground in a forest, meadow or swamp",
      "Large terrains where hand placement is not viable",
      "Terrain material transitions that need volume to look natural"
    ],
    "whenNotToUse": [
      "Distant aerial views where the terrain texture is enough",
      "Hardware with no fill rate to spare for many alpha-cut layers",
      "Small authored scenes where a few hand-placed pieces give more control"
    ],
    "advantages": [
      "Hides tiling and seams in the terrain texture",
      "A few instanced meshes cover large areas",
      "Rules and maps let you repopulate the world when the terrain changes"
    ],
    "limitations": [
      "Overdraw from overlapping cards, worst at grazing angles",
      "Pop-in at the radius edge without a fade or LOD transition",
      "Plants float or sink if the sampled height differs from the rendered mesh",
      "Per-instance shadows for thousands of small plants are expensive"
    ],
    "applications": [
      "Forest understory in open-world games",
      "Fallen leaves and roots around tree trunks",
      "Landscape design visualization",
      "Film and virtual production environments"
    ],
    "aiBasicPrompt": "Create ground cover over a heightmap terrain: three layers (ferns, clover, leaf litter) instanced around the camera. Inputs: heightmap and one density map per layer. Output: instances resting on the terrain. Check: moving the camera away and back reproduces the same positions.",
    "aiAdvancedPrompt": "Implement ground cover in world-anchored tiles. Inputs: heightmap, normals, one density map per layer, spacing, radius and seed. Pick at most one layer per cell by testing accumulated density against a threshold pattern; derive jitter, rotation and scale from a hash of (cell, seed). Reject slopes above a limit. Draw with instancing, cull per tile, dither-fade at the edge and dispose the buffers of unloaded tiles. Checks: identical result after a round trip, stable memory over a long flight, and instance and draw call counts shown on screen.",
    "aiCaveats": [
      "Seeding randomness with the buffer index changes the plants as the camera moves; use the integer world cell",
      "Check units and up axis when sampling the heightmap; map UVs and world position must agree",
      "Update the bounding volume of each instanced tile, or culling drops visible plants",
      "Dispose buffers and textures of tiles that leave the radius"
    ]
  },
  "rock-debris-scattering": {
    "summary": "Spreads boulders, pebbles, logs and debris over terrain, with many small pieces and few large ones, clustered, tilted to the ground and partly buried.",
    "technicalExplanation": "Each piece is an instance whose position, scale, rotation and sink depth come from rules. Sizes follow a skewed distribution. A common model is a truncated power law, where the count of pieces larger than D falls roughly as D^-a. Inverse sampling: D = (Dmin^-a - u(Dmin^-a - Dmax^-a))^(-1/a), with u in [0,1). Masks decide position: slope (angle between normal n and vertical), distance to cliffs, and noise. Clustering uses parent points (large pieces) with smaller children around them. The piece's up axis blends world up and n: normalize(lerp(up, n, k)). Embedding pushes the piece against n by a fraction of its height, which hides the contact seam and prevents floating rocks.",
    "howItWorks": "1) Generate candidate points for the large pieces with a minimum spacing. 2) Filter them by slope and biome masks. 3) Draw a diameter: with Dmin=0.1 m, Dmax=2 m and a=2, u=0.5 gives 0.14 m, u=0.9 gives 0.31 m and u=0.99 gives 0.90 m. Only about 3.8% exceed 0.5 m. 4) Around each large rock, add smaller children, denser near it and on the downhill side. 5) Draw a yaw angle and tilt toward the normal: k near 1 for logs and slabs, lower for blocks. 6) Bury a fraction of the height, say 30%. 7) Clear vegetation under each large footprint and draw everything with instancing.",
    "problemsSolved": [
      "How do I fill a valley with rocks without placing each one by hand?",
      "Why do my scattered rocks look like they float and are all the same size?"
    ],
    "whenToUse": [
      "Cliff bases, riverbeds, trails and forest floors that need many repeated pieces.",
      "Large worlds where the terrain changes and the layout must be regenerated.",
      "To hide hard transitions between terrain and large rocks."
    ],
    "whenNotToUse": [
      "Hero compositions close to the camera, where an artist places every rock.",
      "Debris that must fall, roll or stack at runtime: use rigid body simulation.",
      "Fine gravel seen only from afar, which a texture or normal map covers at lower cost."
    ],
    "advantages": [
      "A few meshes give wide variety through scale, rotation and sink depth.",
      "Results are reproducible when the seed and masks are fixed.",
      "Instances of one mesh share geometry and cut draw calls."
    ],
    "limitations": [
      "Without overlap tests rocks intersect, and piles look impossible because nothing enforces physical balance.",
      "Aligning to the normal at a single point fails for long pieces: a log cuts through the relief or hangs at the ends.",
      "Thousands of small pieces cost memory, shadow time and overdraw without culling and LOD.",
      "Collision on every pebble is expensive and snags characters."
    ],
    "applications": [
      "Talus fields below cliffs in open world games.",
      "Riverbeds and shores with pebbles.",
      "Fallen logs and branches on forest floors.",
      "Rubble in ruined environments."
    ],
    "aiBasicPrompt": "Scatter rocks over a heightfield. Inputs: terrain height and normal, a seed, 3 meshes. Use many small and few large rocks, bury 20 to 40% of the height and use instancing. Check that no base sits above the ground.",
    "aiAdvancedPrompt": "Implement a deterministic debris scatter over a heightfield in meters. Inputs: seed, density mask, maximum slope, Dmin, Dmax, exponent a, meshes with known pivot and height. Draw D from the truncated power law, place large pieces with a minimum spacing and spawn smaller children around them, shifted downhill. Tilt toward the normal with a per-type factor k, add random yaw and bury a fraction of the height. Output: instance matrices per mesh. Check that the same seed gives the same result, D stays in [Dmin, Dmax] and the share above 0.5 m matches the formula.",
    "aiCaveats": [
      "Check the up axis and units: Unreal uses Z and centimeters, Three.js defaults to Y.",
      "The burial offset depends on the pivot: a base pivot and a center pivot need different math.",
      "Composing non-uniform scale and rotation in the wrong order shears the piece. Compose as translate, rotate, scale.",
      "When regenerating terrain tiles, seed per cell and dispose of old instance buffers."
    ]
  },
  "terrain-blending": {
    "summary": "Softens the joint between a mesh (rock, trunk) and the terrain by mixing ground color and normal into the object's base according to its distance to the ground.",
    "technicalExplanation": "Two intersecting meshes show a hard line because color, normal and roughness jump from one pixel to the next. The object's shader computes a weight w from ground proximity and interpolates its attributes toward the terrain's. In the height approach, d = pixel z - H(x, y), the terrain height at that point, and w = 1 - smoothstep(0, width, d). H and the ground material come from world space textures, such as a Runtime Virtual Texture, or from a heightmap. The depth approach compares the depth of the already drawn terrain with the fragment depth. It is simple, but it measures along the view ray: over flat ground, 0.1 m of height reads as 0.1 m from above and 0.2 m with the camera 30 degrees above the horizon, so the band changes with the camera. Blending the normal matters as much as blending color.",
    "howItWorks": "1. Render the terrain first and store height, color and normal in a top-down texture (or reuse the heightmap and layers). 2. In the object shader, use world XY position to read that data. 3. Compute d = z - H and t = clamp(d / width, 0, 1). 4. w = 1 - t²(3 - 2t). 5. Interpolate color and roughness by w; interpolate the normal and renormalize. Example: H = 10.0 m, z = 10.1 m, width 0.4 m. t = 0.25, w = 0.844. With albedo 0.5 on the rock and 0.2 on the ground, the pixel is 0.247.",
    "problemsSolved": [
      "How do I make a rock look sunk into the ground instead of resting on top of it?",
      "How do I remove the hard line where a trunk goes through the terrain?"
    ],
    "whenToUse": [
      "Rocks, roots, trunks and ruins planted in terrain with layered materials",
      "Scenes with many scattered objects, where hand painting each joint does not scale",
      "Editable terrain, where the joint must adjust on its own"
    ],
    "whenNotToUse": [
      "Moving objects that leave the ground and should not pick up its material",
      "Joints between arbitrary objects where there is no height field to query",
      "Stylized art where the crisp outline is intended"
    ],
    "advantages": [
      "Hides the seam without modeling or painting transitions",
      "The same asset works across biomes because it reads the local ground",
      "The height variant does not depend on camera angle"
    ],
    "limitations": [
      "H(x, y) holds one height per point: caves, overhangs and bridges get the wrong ground",
      "Top-down projection stretches textures on vertical faces; wide bands call for triplanar",
      "The depth variant varies with view angle and fails where the depth copy does not contain the terrain",
      "It only changes shading: geometry and silhouette still intersect"
    ],
    "applications": [
      "Rocks and debris in open worlds",
      "Tree bases in forests",
      "Roads and trails over terrain",
      "Building foundations and ruins"
    ],
    "aiBasicPrompt": "Add terrain blending to my rock mesh shader. Inputs: world position, terrain height, color and normal in top-down textures, width of 0.4 m. Output: blended color and normal. Acceptance: at the base the pixel matches the ground and above 0.4 m it matches the rock.",
    "aiAdvancedPrompt": "Implement height-based mesh-terrain blending in the object shader. Inputs: terrain heightmap, albedo, normal and roughness with world origin and scale; object attributes; parameters width (m), edge noise and normal strength. Compute d = z - H(xy), w = 1 - smoothstep(0, width, d), add world space noise to d and renormalize the normal. Offer a dithered depth blend as an alternative and document the differences. Output: shader and a debug view showing w. Acceptance: with zero noise, w = 1 at d <= 0, w = 0 at d >= width, and identical result when the camera rotates.",
    "aiCaveats": [
      "Check the up axis and units: Y-up and Z-up swap the sampling coordinates",
      "An 8-bit heightmap creates steps in the band; use 16-bit or float",
      "Mind the half texel and scale when turning world XY into UV, or the height shifts on slopes",
      "A transparency depth blend on an opaque rock brings sorting errors; prefer dithering"
    ]
  },
  "landscape-layers": {
    "summary": "Paints terrain with several material layers, such as grass, rock and sand, using a weight map that says how much of each one shows at every point.",
    "technicalExplanation": "Each layer has its own tiling material (albedo, normal, roughness). A splat map (weight map) covers the terrain at low resolution and stores a 0 to 1 weight per layer, one per channel, so an RGBA texture holds 4. Per pixel the shader computes color = Σ(wᵢ · cᵢ) / Σwᵢ. With weight blending the weights add up to 1 and order does not matter; with alpha blending each layer covers the ones before it. Cost grows with the number of layers sampled in a pixel: 4 layers with 3 textures each mean 12 samples, plus the splat map. That is why engines cap or split layers: Unity URP handles 4 per pass, and Unreal compiles for each landscape component only the layers it uses.",
    "howItWorks": "1. Each material is sampled with repeating UVs, for example one tile every 4 m. 2. The splat map is sampled with UVs that span the terrain once. 3. The brush raises one layer's weight and lowers the others so the sum stays 1. 4. The shader multiplies each sample by its weight and adds them. Example: weights 0.5 grass, 0.3 rock and 0.2 sand, with red 0.10, 0.30 and 0.60, give 0.05 + 0.09 + 0.12 = 0.26. Painting +0.4 rock takes rock to 0.7 and multiplies the others by 0.3/0.7.",
    "problemsSolved": [
      "How do I paint grass, dirt and rock on one terrain without authoring a single huge texture?",
      "How do I move from sand to grass without a hard seam?"
    ],
    "whenToUse": [
      "Large terrains where an artist paints where each material goes",
      "Surfaces with a few repeating materials that vary from area to area",
      "When height and slope rules need to generate the material distribution"
    ],
    "whenNotToUse": [
      "Small objects with unique UVs, where a directly painted texture is enough",
      "Single-material terrain, where the splat map and layer loop only add cost"
    ],
    "advantages": [
      "Reuses tiling textures and stores only weights per position",
      "The distribution can be repainted without redoing textures",
      "The same weights can drive vegetation and footstep sounds"
    ],
    "limitations": [
      "Linear blending of different photos produces washed-out bands; use per-layer heights to shape the transition",
      "The splat map has few texels per meter, so thin borders look blurry or stair-stepped",
      "Top-down UVs stretch on steep slopes; triplanar fixes it with up to 3 times more samples",
      "Averaging normals softens the relief in the transition and shortens the vector; renormalizing fixes only the length"
    ],
    "applications": [
      "Open-world game terrain",
      "Dirt paths and trails over grass",
      "Transitions between beach, field and mountain",
      "Snow or mud covering parts of a map"
    ],
    "aiBasicPrompt": "Create a terrain shader that blends grass, rock and sand with an RGB splat map. Inputs: 3 tiling albedo textures, the splat map and the tile scale. Output: color = weighted sum divided by the sum of weights. Check: a texel with weight 1 in one channel shows only that layer.",
    "aiAdvancedPrompt": "Implement landscape layers with 4 layers. Inputs: RGBA splat map as linear data, texture arrays for albedo (sRGB), normal and ORM, tile scale in meters per layer and one height map per layer. Derive tiling UVs from world position and splat map UVs from 0 to 1 across the terrain. Apply height blending with a contrast parameter, normalize the weights, guard against a zero sum and renormalize the final normal. Outputs: albedo, normal, roughness. Check: weights add to 1 at every pixel, no black areas appear and a debug mode shows each channel alone.",
    "aiCaveats": [
      "Load the splat map as linear data; sRGB decoding distorts the weights",
      "Handle a zero weight sum, or the division yields NaN or black pixels",
      "Count textures per shader: WebGL2 only guarantees 16 fragment shader units, so use texture arrays",
      "Tiling UVs and splat map UVs use different scales and must not be swapped"
    ]
  }
};
