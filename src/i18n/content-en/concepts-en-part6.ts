import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART6: Record<string, ConceptTranslationEn> = {
  "gpu-particles": {
    "summary": "Keeps particle state in GPU buffers or textures and updates it in parallel with shaders, with approximate collision against the scene depth buffer.",
    "technicalExplanation": "State (position, velocity, age) lives in GPU memory and the CPU sends only per-frame parameters. Each particle is one shader invocation that reads the previous state and writes the new one, so cost grows with N. Texture-based GPGPU cannot read and write the same texture in one pass, so it keeps two and swaps them each frame (ping-pong). Compute shaders use storage buffers, updated in place or in pairs. One million particles with two 32-bit vec4s take 32 MB, or 64 MB with ping-pong. Collision projects the particle to the screen and compares its depth with the scene depth. The depth buffer only knows the nearest visible surface, so collision is approximate and depends on the camera.",
    "howItWorks": "1) Allocate the buffers and initialize state. 2) An emit pass revives dead particles. 3) Simulation reads buffer A, adds forces and integrates into B. 4) Project the new position and sample scene depth. 5) If the particle is behind the surface, within a thickness, and moving into it, reflect: v' = v - (1 + e)(v·n)n. 6) Draw from B, then swap A and B. Example: wall at 5 m, particle at 4.9 m moving at 6 m/s, dt = 1/30. It would reach 5.1 m, 0.1 m inside a 0.5 m thickness. With e = 0.5 the velocity becomes -3 m/s.",
    "problemsSolved": [
      "How can I animate hundreds of thousands of sparks or drops without stalling the CPU?",
      "How can particles bounce off floors and walls without a collider for every object?"
    ],
    "whenToUse": [
      "Many small particles with the same rules, such as sparks, rain, dust and light debris",
      "Visual collision where occasional errors do not affect gameplay",
      "Forces computed per particle, such as gravity, wind and noise fields"
    ],
    "whenNotToUse": [
      "A few dozen particles, where a CPU loop is simpler",
      "Collision that drives game rules or must match across all clients",
      "Particles that must collide off screen or behind visible objects"
    ],
    "advantages": [
      "Updates state in parallel without uploading positions from the CPU each frame",
      "Draws straight from the simulation buffers",
      "Collides with any opaque geometry present in the depth buffer"
    ],
    "limitations": [
      "The depth buffer misses off-screen and hidden surfaces, so particles pass through them",
      "Without a thickness, anything moving behind an object collides; with a small one, fast particles tunnel in a single step",
      "Reading results on the CPU needs an asynchronous copy and adds latency",
      "Transparent particles need sorting or order-independent blending"
    ],
    "applications": [
      "Sparks, embers and shrapnel in games",
      "Rain and snow that hit the scenery",
      "Dust and magic effects driven by curl noise",
      "Interactive visualization of vector fields"
    ],
    "aiBasicPrompt": "Implement GPU particles with position and velocity in two ping-pong buffers. Inputs: particle count, gravity and dt. Output: points drawn straight from the buffer. Acceptance: 100k particles with no per-frame position upload from the CPU.",
    "aiAdvancedPrompt": "Implement a WebGPU compute shader particle system with ping-pong storage buffers for position, age and velocity. Inputs: maxParticles, emission rate, dt, restitution, thickness, the frame depth texture, and view and projection matrices. Convert depth to view space before comparing. Reflect velocity only when the particle is moving into the surface. Skip collision off screen. Acceptance: with a visible plane, particles bounce without passing through at 60 Hz, and those moving far behind an object do not collide.",
    "aiCaveats": [
      "Comparing non-linear buffer depth with view-space z gives wrong hits; convert to the same space and unit",
      "Normals reconstructed from depth break at silhouette edges and cause odd bounce directions",
      "If particles write to the depth used for collision, they collide with themselves",
      "16-bit floats for world positions jitter far from the origin; use 32 bits or emitter-relative coordinates"
    ]
  },
  "node-based-vfx": {
    "summary": "An architecture where an effect is built from emitters, modules, parameters and events wired as a graph or stack, as in Unreal's Niagara and Unity's VFX Graph.",
    "technicalExplanation": "The effect becomes data plus an execution flow. A system groups emitters. Each emitter has stages (spawn, particle initialization, update, render), and each stage is an ordered list of modules that read and write attributes such as position, velocity and age. Order matters: applying a force before or after integration changes the result. Parameters are scoped (system, emitter, particle) and expose controls to the game. Events link emitters: a death or collision in one spawns particles in another. Per-frame cost grows with live particles × module work, plus the cost of drawing them. Niagara arranges modules in a stack and lets you write them as graphs or HLSL. VFX Graph uses contexts holding blocks, fed by operator nodes. Niagara events only work with CPU simulation.",
    "howItWorks": "1. The system advances time and updates each emitter. 2. The spawn stage decides how many particles are born: at 100 per second and dt = 0.02 s, that is 2 this frame. 3. Initialization writes the starting attributes. 4. Update modules run top to bottom. With vy = 20, gravity 10 and dt = 0.25, velocity drops to 17.5 and then position rises by 4.375. 5. Particles whose age reaches their lifetime are removed. 6. An event carries source data, such as position, to the emitter that reacts. 7. The renderer draws the survivors as sprites, meshes or ribbons. At steady state, alive ≈ rate × lifetime: 100 per second living 2 s gives 200.",
    "problemsSolved": [
      "How can an artist build explosions and spells without programming each effect from scratch?",
      "How do I make sparks appear exactly where and when another particle hits or dies?",
      "How can I reuse the same wind or gravity behavior across many effects?"
    ],
    "whenToUse": [
      "Many different effects that share behaviors",
      "Artists need to tune parameters and see the result in the editor",
      "Layered effects, such as flash, smoke and debris fired together"
    ],
    "whenNotToUse": [
      "One or two fixed effects where a hand-written particle loop is enough",
      "Debris that affects gameplay and needs rigid bodies in the physics engine",
      "Deterministic game logic that depends on the exact position of each particle"
    ],
    "advantages": [
      "Modules are reused across effects",
      "Visual iteration without recompiling game code",
      "The effect lives in data: the artist edits the description without touching runtime code"
    ],
    "limitations": [
      "In Niagara, events do not work on GPU emitters and require Persistent IDs on the emitter that generates them",
      "In VFX Graph, GPU Events were experimental up to version 17.0 (Unity 6.0) and had to be enabled in the preferences",
      "Mixing local and world space makes particles follow the object when they should be left behind",
      "Large graphs hide cost: overdraw from transparent sprites can outweigh the simulation"
    ],
    "applications": [
      "Explosions with flash, smoke and debris",
      "Sparks and dust on impacts",
      "Spells and abilities in games",
      "Rain, snow and ambience",
      "Effects in virtual production and cinematics"
    ],
    "aiBasicPrompt": "Create a fireworks effect in JavaScript with two emitters defined as data: rocket and sparks. The rocket's death spawns 30 sparks at its position. Take dt and gravity as inputs. Test that all 30 sparks start at the rocket's final position.",
    "aiAdvancedPrompt": "Implement a VFX runtime with a system, emitters and ordered module stacks per stage (spawn, initialize, update, render). Inputs: effect JSON, dt in seconds and exposed parameters. Output: attribute buffers and live particle count per emitter. Use a fixed-capacity pool per emitter, a fractional spawn accumulator and an event queue delivered after all updates. State whether each emitter simulates in local or world space. Verify: 100/s with a 2 s lifetime settles near 200 alive, and capacity is never exceeded.",
    "aiCaveats": [
      "Truncating rate × dt without carrying the fraction stops spawning at low rates",
      "State the unit: Unreal uses centimeters and Unity uses meters by convention",
      "Events produced and consumed in the same loop make results depend on emitter order",
      "On the GPU, reading particles back to the CPU adds latency; do not build gameplay on it"
    ]
  },
  "flipbook-textures": {
    "summary": "A frame sequence stored as a grid in one texture and played on a particle quad. It replays precomputed fire, smoke and explosions for a few texture samples per pixel.",
    "technicalExplanation": "The motion is simulated or filmed ahead of time and stored as a grid of columns × rows. At runtime the shader only picks a cell: frame = floor(t × fps), column = frame mod columns, row = floor(frame / columns). UV = (uv + (column, row)) / (columns, rows), with the vertical origin depending on the API. For smoothness, sample frames i and i+1 and blend with f = frac(t × fps). Plain blending ghosts when shapes move. Motion vectors fix this: a second texture stores the (x, y) displacement between frames. The current frame reads uv − v × f × s and the next reads uv + v × (1 − f) × s, where s is the distortion strength. Memory grows with frame count × per-frame resolution. An 8×8 grid in 2048×2048 gives 64 frames of 256×256.",
    "howItWorks": "1. Render or simulate the sequence and pack the grid, left to right and top to bottom. 2. Give each particle an age. For loops, add a random start frame to p so they do not pulse together. 3. Compute the continuous position: p = age × fps. With fps = 24 and age 0.4 s, p = 9.6: frame 9, next 10, f = 0.6. In a 4×4 grid, frame 9 sits in column 1, row 2, counting from zero. 4. For loops, wrap by the frame count. For explosions, clamp to the last one. 5. Sample both frames, warping the UVs by the motion vectors if you have them. 6. Interpolate the colors by f.",
    "problemsSolved": [
      "How do I show a detailed explosion without simulating fluid at runtime?",
      "How do I play smoke in slow motion without visible frame jumps?",
      "How do I make a 2D sprite play an animation inside a particle?"
    ],
    "whenToUse": [
      "Fire, smoke, explosions and splashes repeated across many particles",
      "Platforms where volumetric simulation breaks the frame budget",
      "Large, slow effects where motion vectors let you store fewer frames"
    ],
    "whenNotToUse": [
      "The fluid must react to obstacles, wind or the player",
      "The camera orbits close to the effect and the flat quad shows",
      "The animation is long and one-off, where video or simulation use memory better"
    ],
    "advantages": [
      "Low, predictable shader cost: one or two color samples",
      "Offline render quality inside a game",
      "One texture serves thousands of particles"
    ],
    "limitations": [
      "Per-frame resolution drops as the grid grows: 8×8 in 2048 leaves 256 pixels per frame",
      "Mipmaps and bilinear filtering pull texels from the neighbor cell and draw edge lines without transparent padding",
      "The view is fixed at bake time: lighting and perspective do not follow the camera without extra maps",
      "Large overlapping sprites cause heavy overdraw"
    ],
    "applications": [
      "Explosions and impacts in games",
      "Torch and campfire flames",
      "Dust clouds and tire smoke",
      "Water splashes"
    ],
    "aiBasicPrompt": "Write a flipbook shader. Inputs: grid texture, columns, rows, fps and particle age. Output: current frame color blended with the next. Test with a 4×4 grid, fps 24 and age 0.4 s: frames 9 and 10, blend 0.6.",
    "aiAdvancedPrompt": "Implement a flipbook with motion vectors for particles. Inputs: color atlas, vector atlas with the same layout (RG, centered at 0.5, no sRGB), columns, rows, p = age × fps and strength s. Compute i = floor(p) and f = frac(p). Decode v = rg × 2 − 1. Sample frame i at uv − v × f × s and frame i+1 at uv + v × (1 − f) × s, with s in the same units as the cell UVs, then lerp by f. Clamp UVs to the cell. Support looping or holding the last frame. Verify that f = 0 reproduces frame i undistorted and that no lines appear between cells.",
    "aiCaveats": [
      "Vectors imported as sRGB are biased, since the neutral 0.5 is read as 0.21; heavy compression adds noise to the warp",
      "The v origin differs between APIs, so rows may play in the wrong order",
      "Strength s depends on the bake scale; a wrong value makes the image jitter at every frame change",
      "Without clamping the index, the frame after the last wraps to the first in explosions that should end"
    ]
  },
  "soft-particles": {
    "summary": "Lowers each particle fragment's alpha as it gets close to opaque geometry, which removes the hard line where a sprite cuts into the scene.",
    "technicalExplanation": "A sprite is a flat plane. Where it crosses the floor or a wall, the depth test keeps or rejects each fragment with nothing in between, so a straight seam appears. The fix reads the opaque scene depth at the same pixel and measures the gap to the fragment: fade = saturate((zScene - zParticle) / fadeDistance), finalAlpha = alpha * fade. Both z values must be linear view-space distances in the same unit. A perspective depth buffer is not linear: for depth d in [0,1], z = near*far / (far - d*(far - near)). The cost is one texture fetch and a few operations per fragment. Particle overdraw stays the same.",
    "howItWorks": "1) Draw the opaque geometry and expose its depth as a texture. 2) Draw particles with blending and depth writes off. 3) In the fragment shader, sample the texture at the fragment's screen coordinate. 4) Convert the value to linear distance. 5) Subtract the particle distance, divide by the fade distance and clamp to [0,1]. 6) Multiply the alpha. Example: wall at 10 m, fragment at 9.7 m, fade of 0.5 m: (10 - 9.7) / 0.5 = 0.6. Alpha 0.8 becomes 0.48. Lorach suggests replacing the linear ramp with an S-shaped contrast curve, which avoids a visible break at both ends.",
    "problemsSolved": [
      "How do I get rid of the straight line where smoke touches the ground?",
      "How can sprite dust and mist blend into walls and objects without looking like flat cards?"
    ],
    "whenToUse": [
      "Sprite smoke, dust, mist and steam that touch geometry.",
      "Scenes that already produce a depth texture of the opaque objects.",
      "Large, low-frequency effects where the cut is easy to see."
    ],
    "whenNotToUse": [
      "Small or opaque sparks and debris, where the cut is barely visible.",
      "Hardware where the extra work to obtain scene depth does not fit the frame budget.",
      "Smoke that needs real volume, self-shadowing and parallax: use volumetrics."
    ],
    "advantages": [
      "Low per-fragment cost and a few lines of shader code.",
      "No change to the particle simulation or geometry.",
      "The fade distance gives artists direct control."
    ],
    "limitations": [
      "It only sees what is in the depth texture: water and glass that do not write to it produce no fade. If they write to the depth buffer after the copy, the hard cut returns.",
      "With MSAA, multisampled depth needs a resolve or per-sample reads, or jagged edges remain.",
      "It does not fix a sprite popping out when it crosses the camera near plane; a separate camera fade is needed.",
      "Too large a fade distance thins the effect near the ground and erases low particles."
    ],
    "applications": [
      "Smoke and impact dust in games.",
      "Low ground fog built from sprites.",
      "Explosions and fire next to walls and terrain.",
      "Dust kicked up by wheels and footsteps."
    ],
    "aiBasicPrompt": "Add soft particles to the particle material: read the scene depth texture, linearize it, and multiply alpha by saturate((zScene - zParticle) / fadeDistance). Acceptance: smoke crosses the floor with no visible line.",
    "aiAdvancedPrompt": "Implement soft particles (depth fade). Inputs: depth texture of opaque geometry, near, far, render target size, fade distance in world units. Output: fragment alpha multiplied by saturate((zScene - zParticle) / fadeDistance), with both z values linear in view space. Do not sample the same texture that is attached as a writable depth target. Handle a perspective camera and report whether the project uses reversed-Z or logarithmic depth. Acceptance: a debug mode shows the fade in grayscale, 0 at the intersection and 1 from fadeDistance onward.",
    "aiCaveats": [
      "Subtracting a raw depth buffer value from a view-space distance gives a wrong fade that changes with the camera.",
      "Reversed-Z, logarithmic depth and orthographic cameras need a different linearization formula.",
      "Sampling a depth texture still attached to the framebuffer with writes enabled causes a feedback loop.",
      "If the render target resolution differs from the depth texture, the screen coordinate must use the current target size."
    ]
  },
  "fluid-simulation": {
    "summary": "Computes how a liquid or gas moves by solving Navier-Stokes on particles, on a grid or on both, producing flow, waves and splashes.",
    "technicalExplanation": "The incompressible model has two equations: ∂u/∂t + (u·∇)u = -∇p/ρ + ν∇²u + g and ∇·u = 0. The first accelerates the fluid through pressure, viscosity and external forces. The second requires as much volume to leave each region as enters it. On a grid, as in Stam's Stable Fluids, semi-Lagrangian advection stays stable with large steps but smears detail, and pressure comes from a Poisson equation. In SPH, each particle sums its neighbors within radius h using a kernel: ρi = Σ mj W(ri - rj, h). A spatial grid for neighbor search avoids the O(n²) cost. PIC/FLIP hybrids carry velocity on particles and solve pressure on the grid. Surface tension needs its own term, and foam is usually a layer of secondary particles.",
    "howItWorks": "On a grid, each step applies forces, advects velocity and projects the field to zero divergence. Take one cell with dx = 1: 1 m/s enters from the left, 3 m/s leaves on the right and nothing crosses the top or bottom. Divergence is 3 - 1 = 2. The correction puts 0.5 on each face: left inflow becomes 1.5, right outflow 2.5, and 0.5 now flows in from the top and from the bottom. In equals out at 2.5. An SPH step finds neighbors, sums density, computes pressure and viscosity, then integrates. In FLIP, particles send velocity to the grid, the grid solves pressure and returns the change.",
    "problemsSolved": [
      "How do I make water fill a container, pour and splash without animating it by hand?",
      "How do I make a liquid flow around obstacles without visibly losing volume?"
    ],
    "whenToUse": [
      "Free-surface liquid that changes shape, such as pouring, splashing or a dam break",
      "Player interaction with the fluid changes the outcome",
      "Offline shots where volume and swirls must look plausible"
    ],
    "whenNotToUse": [
      "Ocean or lake seen from afar: procedural waves cost far less",
      "Short repeated splash: ballistic particles or a flipbook are enough",
      "Engineering predictions with measured error: use a validated CFD solver"
    ],
    "advantages": [
      "Behavior emerges from the equations and reacts to obstacles",
      "SPH conserves mass by construction and handles splashes well",
      "Grids make incompressibility easier to enforce"
    ],
    "limitations": [
      "Too large a time step makes SPH blow up; the limit shrinks with smaller h and stiffer fluid",
      "Stable Fluids dissipates vorticity, so the fluid looks viscous",
      "Building a surface from particles is a separate cost and can flicker between frames",
      "On a 3D grid, doubling resolution multiplies the cell count by 8"
    ],
    "applications": [
      "Liquids in film and VFX",
      "Interactive water and mud in games",
      "Grid-based smoke for effects",
      "Teaching visualizations of flow"
    ],
    "aiBasicPrompt": "Implement a 2D MAC grid fluid in JavaScript: inputs N, dx, dt and gravity; output face velocities. Apply forces, semi-Lagrangian advection and pressure projection with solid walls. Accept it if maximum divergence drops below 0.001 after projection.",
    "aiAdvancedPrompt": "Implement a 2D FLIP/PIC solver in JavaScript. Inputs: particle positions and velocities, MAC grid resolution, dt, gravity and FLIP fraction (default 0.95). Steps: transfer velocity to the grid, save the old grid, apply gravity, project pressure only in fluid cells (p = 0 in air), return v = α(vp + Δvgrid) + (1-α)vgrid and advect. Use SI units. Outputs: particles and maximum divergence per step. Accept it if no particle leaves the box and occupied area varies by less than 5% in a dam-break test.",
    "aiCaveats": [
      "Check units: h, dx, dt, mass and rest density must be consistent with each other",
      "Sample u and v at their staggered MAC positions; treating both as cell-centered shifts the field",
      "Too few pressure iterations leave divergence behind and the liquid loses volume",
      "On the GPU, release buffers and textures when recreating the simulation"
    ]
  },
  "smoke-fire-simulation": {
    "summary": "Solves a fluid on a 3D grid that carries temperature, density and fuel, so hot gas rises, burns and curls into eddies.",
    "technicalExplanation": "This is an incompressible voxel fluid solver with extra fields: temperature T, smoke density rho and fuel. Temperature and density feed back as a vertical force: f = -alpha·rho + beta·(T - Tamb). Combustion consumes fuel, releases heat and produces soot; in flames the gas also expands. Semi-Lagrangian advection is stable but wipes out small vortices. Vorticity confinement reinforces them: w = curl(u), N = normalized grad|w|, f = eps·h·(N × w), where h is the cell size. Cost follows the voxel count: doubling resolution on each axis gives 8 times as many cells, before counting the smaller time step.",
    "howItWorks": "Each step: 1) the source injects fuel, heat and density; 2) combustion burns fuel above ignition and the temperature cools; 3) buoyancy and confinement are added to velocity; 4) velocity and scalars are advected; 5) pressure projection removes divergence, or enforces expansion where fuel burns; 6) the volume is ray marched. Example: with alpha = 0.5, beta = 0.01, rho = 2, T = 600 K and Tamb = 300 K, buoyancy is -1 + 3 = 2 m/s². Over 0.1 s the vertical velocity gains 0.2 m/s.",
    "problemsSolved": [
      "How do I make smoke that rises, rolls and flows around obstacles convincingly?",
      "Why does my simulated smoke turn into a smooth blob with no swirls?",
      "How do I make a flame start from fuel, heat the air and turn into smoke?"
    ],
    "whenToUse": [
      "Explosions, fires and smoke columns seen up close that interact with the scene",
      "Offline generation of flipbooks and volumes to play back in a game",
      "Real-time effects with a few small domains and spare GPU time"
    ],
    "whenNotToUse": [
      "Distant or background smoke, where a flipbook is far cheaper",
      "Many small sources scattered across a map",
      "Applications that need predictive fire physics for safety engineering"
    ],
    "advantages": [
      "Swirls, buoyancy and collision all come from the same velocity field",
      "Cooling, buoyancy and confinement parameters steer the look",
      "Semi-Lagrangian advection tolerates large time steps without blowing up"
    ],
    "limitations": [
      "Memory and time grow with grid volume and cap the resolution",
      "Numerical dissipation blurs detail, and too high an eps adds noise and unphysical churning",
      "The domain is a finite box: smoke reaching the border is clipped or piles up",
      "Changing resolution or time step changes the result, so a low-res preview does not predict the final one"
    ],
    "applications": [
      "Fire and explosion effects in film",
      "Interactive smoke in games",
      "Flipbook libraries for real-time VFX",
      "Visualization of hot gas plumes"
    ],
    "aiBasicPrompt": "Implement 2D grid smoke in JavaScript with density, temperature and velocity. Apply buoyancy, semi-Lagrangian advection and pressure projection. Pass criterion: a hot source at the bottom makes a rising plume, and with no heat or density the velocity stays zero.",
    "aiAdvancedPrompt": "Implement a 3D GPU fire and smoke solver using 3D textures. Inputs: fuel source, obstacles, dt, alpha, beta, eps, ignition temperature and cooling rate. Steps: combustion, buoyancy, vorticity confinement with f = eps·h·(N × w), semi-Lagrangian advection of velocity, temperature, density and fuel, expansion in the burning zone and pressure projection. Outputs: temperature and density volumes for ray marching. Verify: residual divergence outside combustion below a set threshold, no NaN over 1000 steps, and eps = 0 giving less enstrophy than eps > 0.",
    "aiCaveats": [
      "Check units: h in meters, T in kelvin and velocity in m/s; during advection convert velocity to cells by dividing by h",
      "A standard projection zeroes divergence and cancels combustion expansion; add the divergence source to the pressure equation",
      "On the GPU, reads and writes need separate ping-pong textures, and all of them must be released when the effect is destroyed",
      "Guard the normalization of grad|w| against division by zero"
    ]
  },
  "impact-effects": {
    "summary": "Each physics contact becomes an event that picks particles, decal, sound and flash by surface type and scales them by how hard the hit was.",
    "technicalExplanation": "The physics engine reports a contact: point, normal, relative velocity or impulse, and the materials involved. The impact system consumes that event and looks up a table keyed by surface type (metal, concrete, wood) that names particles, decal, sound and light. The point places the effect, the normal orients it and the impulse sets its intensity, for example s = clamp((J - Jmin) / (Jmax - Jmin), 0, 1). Jmin discards light touches. Reacting only when contact begins keeps a resting body from firing endlessly; a cooldown per object pair spaces out rapid bounces and a per-frame cap limits total effects. Cost grows with accepted events and live particles, so emitters, decals and audio voices come from pools. Collision stays in the physics engine; the effect only reads its result.",
    "howItWorks": "1. The collision-start callback provides point, normal, impulse and surface; a projectile raycast carries no impulse, so it is estimated as m·v. 2. Events below Jmin or inside the pair cooldown are dropped. 3. The surface selects the recipe; unknown surfaces fall back to a default. 4. Intensity comes from the impulse: a 2 kg body hits a static floor at 5 m/s with restitution 0.2, so J = m(1 + e)v = 12 N·s. With Jmin = 1 and Jmax = 21, s = 0.55. 5. A metal recipe capped at 40 sparks emits 22. 6. Effects spawn at the point, aligned to the normal, and return to the pool when done.",
    "problemsSolved": [
      "How do I make a bullet throw sparks off metal and dust off concrete?",
      "How do I make a hard crash louder and more visible than a light tap?",
      "How do I stop an object resting on the floor from repeating sound and dust forever?"
    ],
    "whenToUse": [
      "Games with shots, punches, falls or crashes on different materials",
      "Simulations where visual and audio feedback must follow contact strength",
      "Scenes with many rigid bodies that need a central effects budget"
    ],
    "whenNotToUse": [
      "One-off scripted impacts, better served by a handmade effect",
      "Continuous contact such as dragging or rolling, which needs a looping sound and its own emitter",
      "Scenes with no physics or collision query to produce the event"
    ],
    "advantages": [
      "A single entry point serves weapons, vehicles and debris",
      "Artists add surfaces by editing data, with no logic changes",
      "The per-frame budget bounds the worst case"
    ],
    "limitations": [
      "Impulse is measured in N·s and depends on mass; thresholds tuned for one scene scale fail in another",
      "Fast objects can pass through thin walls without a contact unless continuous detection is on",
      "Normal and point usually arrive in world space; a decal on a moving object must be converted to its local space",
      "The table grows with surfaces times impact types and needs a default recipe"
    ],
    "applications": [
      "Bullet marks and chips in action games",
      "Sparks and debris in vehicle collisions",
      "Dust from landings and heavy footsteps",
      "Hits in fighting games, with flash and camera shake",
      "Object breakage in destruction systems"
    ],
    "aiBasicPrompt": "Build an impact effects manager. Input: a contact with point, normal, impulse and surface. Output: particles and sound chosen from a table, with a default recipe. Accept when metal and concrete produce different effects and a touch below the threshold produces nothing.",
    "aiAdvancedPrompt": "Implement impact orchestration on top of the existing physics engine. React only when contact begins. Input per event: both body ids, world-space point and normal, impulse in N·s, surface and time in seconds. Data table per surface with particles, decal, sound, light and debris. Parameters: jMin, jMax, cooldown per pair and maximum effects per frame, favoring the largest impulses. Intensity s = clamp((J - jMin)/(jMax - jMin), 0, 1). Use pools. Test: 100 contacts in one frame respect the cap; the same pair within the cooldown fires once; the object count returns to its initial value after effects end.",
    "aiCaveats": [
      "Do not add impulses to the body in the callback if the engine already resolved the collision",
      "Do not confuse impulse (N·s) with force (N) or velocity when tuning thresholds",
      "Release or return geometries, materials, decals and voices to the pool; creating them per hit leaks memory",
      "Remove old or destroyed pairs from the cooldown map"
    ]
  },
  "screen-space-effects": {
    "summary": "Visual effects that read the already rendered frame and change it per pixel: heat shimmer, shockwaves and lens dirt.",
    "technicalExplanation": "The scene is drawn into a texture, and a later pass reads that texture at altered coordinates: color(uv) = scene(uv + offset). The offset comes from a formula (shock ring), from an animated noise texture (heat) or from particles writing vectors into a distortion buffer. Lens dirt moves no pixels: it multiplies bloom by a mask and adds the result to the image. Cost grows with covered pixels and texture reads, and barely depends on scene geometry. The central limit is that only what is in the frame exists: nothing off screen or hidden behind another object can be sampled.",
    "howItWorks": "1) Render the scene into a render target. 2) Build the UV offset. 3) Read the scene at uv + offset. 4) Composite the overlays. For a shockwave, measure the aspect-corrected distance d from the pixel to the center and apply the weight (1 - |d - radius|/width)² inside the ring. At 1920×1080, with d = 0.3556, radius 0.35, width 0.05 and strength 0.02, the weight is 0.79 and the pixel is read about 17 px closer to the center. Animating the radius makes the ring expand.",
    "problemsSolved": [
      "How do I make the air shimmer above fire, hot asphalt or an exhaust?",
      "How do I show an explosion wave bending the scenery without moving any geometry?",
      "How do I make bright lights reveal dust and smudges on the camera lens?"
    ],
    "whenToUse": [
      "Short, local distortion: heat, explosion, energy shield, portal",
      "Camera response to a hit, such as a shockwave centered on the impact point",
      "A physical lens feel over intense lights"
    ],
    "whenNotToUse": [
      "When refraction must show what is hidden by an opaque object or outside the screen",
      "In VR or stereo, for screen-locked lens overlays, which have no consistent depth between the eyes",
      "When the fill rate budget on a mobile GPU is already exhausted"
    ],
    "advantages": [
      "Cost is nearly independent of the scene's triangle count",
      "Reacts to anything in the frame without changing materials",
      "Intensity and duration are easy to animate per event"
    ],
    "limitations": [
      "Offsets near the border read outside the texture and stretch or repeat pixels",
      "Without a depth test, an object in front of the distortion gets dragged into it",
      "UV distances without aspect correction turn the ring into an ellipse",
      "Reading and writing the same texture in one pass creates a feedback loop, so a second target is needed"
    ],
    "applications": [
      "Heat over fire, engines and deserts",
      "Shockwaves from explosions and hits",
      "Lens dirt combined with bloom",
      "Shields, portals and see-through cloaking",
      "Water drops on the camera"
    ],
    "aiBasicPrompt": "Create a fullscreen shockwave pass. Inputs: scene texture, center in UV, time, speed, width and strength. Output: distorted color. Correct for aspect. Acceptance: the ring is circular at 16:9 and the image outside it matches the original exactly.",
    "aiAdvancedPrompt": "Implement a screen-space distortion pass. Inputs: scene color, depth, a signed RG distortion buffer (particles add vectors) and up to 8 shockwaves (UV center, radius, width, strength). Sum the offsets, correct for aspect and clamp the final UV to [0,1]. Reject the offset when the sample is closer to the camera than the emitter. Apply lens dirt by multiplying the mask by bloom. Output: final color. Acceptance: strength 0 returns the original image, the ring is circular, no foreground object bleeds into the distortion, and render targets are resized and disposed along with the canvas.",
    "aiCaveats": [
      "Strength in UV units changes in pixels with resolution and aspect: state the unit",
      "A world-space center must be projected to UV every frame and dropped when it is behind the camera",
      "An unsigned 8-bit distortion buffer needs an encoding with an exact zero, otherwise the whole screen shifts",
      "Render targets recreated on resize without dispose leak GPU memory"
    ]
  },
  "vehicle-physics": {
    "summary": "Simulates a car as a rigid body driven by tire forces computed from slip, the load on each wheel and engine torque.",
    "technicalExplanation": "The chassis is a rigid body, and almost every control force comes from the tire contacts. Each wheel measures slip ratio κ = (ωR - vx)/|vx| and slip angle α = atan2(vy, |vx|) in the wheel frame. Pacejka's Magic Formula turns slip into force: F = Fz·D·sin(C·atan(Bx - E(Bx - atan(Bx)))); with this α, Fy takes the opposite sign to vy. Force rises almost linearly, peaks and then falls off. The load Fz shifts with acceleration: ΔFz = m·a·h/L between axles. Longitudinal and lateral forces share the same grip, approximately sqrt(Fx² + Fy²) ≤ μ·Fz. On the drivetrain side, drive force is T(rpm)·gear·differential·efficiency/R.",
    "howItWorks": "Each fixed step: 1) suspension gives the contact and load Fz of each wheel; 2) the contact point velocity is projected onto the wheel axes; 3) κ and α are computed; 4) the tire curve yields Fx and Fy, limited by grip; 5) engine and brake torque minus Fx·R update ω; 6) forces are applied to the chassis at the contact points, which produces roll and pitch. Example: R = 0.3 m, ω = 70 rad/s and vx = 20 m/s give κ = 0.05. With B=10, C=1.9, D=1, E=0.97 and Fz = 3000 N, Fx ≈ 2207 N.",
    "problemsSolved": [
      "How do I make a car drift, oversteer or lock its wheels in a consistent way?",
      "Why does my game car turn as if it were on rails?",
      "How do I make gears and engine speed change how hard the car pulls away?"
    ],
    "whenToUse": [
      "Racing or driving games where grip, braking and car setup affect the outcome",
      "Training or control research simulators that need plausible per-wheel forces",
      "Prototypes where surfaces such as asphalt, rain and ice must change handling"
    ],
    "whenNotToUse": [
      "Background cars or traffic, which can follow a spline",
      "Arcade handling with direct response, where a kinematic model with tuned lateral friction is enough",
      "Parking maneuvers without slip, solved by bicycle model geometry"
    ],
    "advantages": [
      "Understeer, oversteer and lockup emerge from the forces, with no script per case",
      "Changes to mass, center of gravity, gears and tires have predictable effects",
      "Switching surfaces only takes a few different coefficients"
    ],
    "limitations": [
      "κ divides by vx and α depends on vy/vx: near zero κ blows up, α jumps between extremes and the parked car jitters, so you need a minimum speed or a low-speed model",
      "The wheel has little inertia and the tire is very stiff: with a large step ω oscillates and needs substeps",
      "Pacejka coefficients depend on units (kN or N, degrees or radians, percent or fraction) and cannot be copied between models without conversion",
      "The simple formula ignores temperature, wear, camber and the tire's transient response"
    ],
    "applications": [
      "Racing games and sim racing",
      "Driving simulators",
      "Developing and testing control for autonomous vehicles",
      "Drivable vehicles in open worlds"
    ],
    "aiBasicPrompt": "Implement 4-wheel car physics with a rigid body and a fixed step. Inputs: throttle, brake and steering. Compute slip ratio, slip angle and tire force per wheel. Output: forces on the chassis. Pass criterion: parked with no input, it neither jitters nor creeps.",
    "aiAdvancedPrompt": "Implement a fixed-step vehicle model with substeps. Parameters: mass, center of gravity, wheelbase, wheel radius and inertia, torque curve by rpm, gear ratios, differential, efficiency, and B, C, D, E per surface. Per wheel: take Fz from suspension, compute κ and α in the wheel frame, get Fx and Fy from the Magic Formula, apply a combined μ·Fz limit and update ω from engine torque, brake and tire reaction. Handle vx near zero. Tests: steady-state braking load transfer equals m·a·h/L, a locked wheel gives κ = -1, and a parked car stays stable for 10 s. State the units of every coefficient.",
    "aiCaveats": [
      "Check whether α is in radians or degrees and Fz in N or kN before using published coefficients",
      "Project the contact point velocity onto the steered wheel axes, including the chassis ω × r term",
      "Without a combined limit, braking while turning produces more force than the tire can deliver",
      "Do not add formula-based load transfer on top of the load the simulated suspension already produces"
    ]
  },
  "soft-body-dynamics": {
    "summary": "Simulation of bodies that deform under forces, such as jelly, rubber and soft tissue, using mass-spring systems, finite elements (FEM) or position constraints (PBD/XPBD).",
    "technicalExplanation": "The body becomes a set of vertices with mass, linked by elements that resist deformation. Mass-spring uses edges with force k·(L - L0): cheap, but stiffness depends on mesh topology. FEM splits the volume into tetrahedra, computes the deformation gradient F and derives forces from an elastic energy Ψ(F), with material parameters such as Young's modulus and Poisson's ratio. PBD corrects positions to satisfy constraints, such as distance and volume, then derives velocity from the displacement. In PBD, stiffness changes with time step and iteration count. XPBD reduces that dependence with a compliance α (inverse stiffness) scaled by dt²: α̃ = α/dt².",
    "howItWorks": "One XPBD step: 1) apply external forces to velocity and predict the position p = x + v·dt; 2) reset the multiplier λ of each constraint; 3) for each constraint C, compute Δλ = (-C - α̃λ)/(sum of w·|∇C|² + α̃), with w = 1/mass, and move the particles; 4) handle collisions; 5) set v = (p - x)/dt and x = p. Example: two 1 kg particles, rest length 1 m, distance 1.5 m, α = 0.001 and dt = 1/60 s. α̃ = 3.6 and Δλ = -0.5/5.6. The distance drops to 1.321 m. With α = 0 it returns to 1 m.",
    "problemsSolved": [
      "How do I make an object wobble like jelly when it hits the floor?",
      "How do I deform a character or a tire on contact without hand-animating every frame?"
    ],
    "whenToUse": [
      "Objects whose deformation depends on runtime contact and forces",
      "Games and VFX that need a stable, controllable response, with PBD or XPBD",
      "Analyses or effects where material behavior must be accurate, with FEM"
    ],
    "whenNotToUse": [
      "Objects that barely deform in practice: a rigid body costs less",
      "Fixed, repeatable deformation that blend shapes or a cached animation can cover",
      "Many distant objects, where a vertex shader is enough"
    ],
    "advantages": [
      "Reacts to collisions and forces without prior animation",
      "XPBD is simple to implement and stays stable at game time steps",
      "FEM uses physical material parameters instead of springs tuned by trial and error"
    ],
    "limitations": [
      "Mass-spring with explicit integration blows up when dt exceeds the order of √(m/k)",
      "PBD and XPBD with few iterations leave stiff objects too soft, because corrections travel slowly across the mesh",
      "Inverted or badly flattened tetrahedra produce wrong forces and jitter in many FEM models",
      "Thin or fast objects pass through colliders without continuous detection"
    ],
    "applications": [
      "Characters, creatures and jelly-like objects in games",
      "Tires and rubber parts in simulators",
      "Soft tissue simulation in surgical training",
      "Secondary muscle and fat deformation in VFX"
    ],
    "aiBasicPrompt": "Implement a 2D soft body in JavaScript with XPBD: the input is a polygon of particles with mass; use distance constraints on edges and an area constraint inside, plus gravity and a floor. Output: positions per frame. Criterion: at rest, area stays within 5% of the initial value.",
    "aiAdvancedPrompt": "Implement a 3D XPBD soft body solver on a tetrahedral mesh. Inputs: vertices in meters, tetrahedra, mass in kg, edge and volume compliance, dt and substep count. Per substep: predict positions, reset λ, solve distance and volume with α̃ = α/dt², collide with a plane and update velocities. Output: positions and total volume per frame. Criteria: with α = 0 and no gravity, a perturbed cube recovers its volume with error below 1%; linear momentum is conserved without external forces; no NaN over 10,000 frames; no allocation inside the loop.",
    "aiCaveats": [
      "Check that α is divided by dt² using the substep dt, not the frame dt",
      "A zero-mass or pinned particle uses w = 0; do not divide by mass without testing it",
      "Simulate in world space in meters; centimeter scale changes the effect of gravity and compliance",
      "On the GPU, solving constraints that share a vertex in parallel needs graph coloring or averaged Jacobi"
    ]
  },
  "destruction-system": {
    "summary": "Coordinates a structural collapse: it accumulates damage, checks what is still supported, swaps the intact mesh for chunks and wakes only the bodies that broke loose.",
    "technicalExplanation": "The structure becomes a support graph: each node is a pre-fractured chunk, each edge is a bond with its own health, and some nodes are anchors fixed to the world. Damage lowers the health of bonds near the hit and adds up across hits; at zero the bond breaks. A search from the anchors then marks what is still supported. Every island with no path to an anchor becomes a dynamic body. With an adjacency list, the search costs O(n + m) for n chunks and m bonds. While nothing is broken, the engine draws one intact mesh and simulates at most one static collider, so destruction only costs something when it happens. The test checks connectivity and ignores load: a canopy held by a single bond stays up.",
    "howItWorks": "Before runtime, the mesh is fractured and bonds are created between neighboring chunks. At runtime: 1) a shot, impact or explosion produces damage with a position, radius and strength; 2) bonds inside the radius lose health; 3) if any broke, the intact mesh is swapped for the chunks at the same transform; 4) a search starts from the anchors; 5) each loose island becomes a rigid body with mass, inherited velocity and an impulse; 6) resting bodies sleep or leave the simulation. Example: a bond with 100 health takes two hits of 60. It has 40 left after the first and breaks on the second.",
    "problemsSolved": [
      "How do I make a building fall when its lower supports are blown up?",
      "How do I damage a wall little by little until it gives way?",
      "How can I have many breakable objects without simulating every piece all the time?"
    ],
    "whenToUse": [
      "Levels where players bring down walls, bridges or buildings and the result depends on where they hit",
      "Large objects that must survive several hits before giving way",
      "Scenes with many breakables that stay intact most of the time"
    ],
    "whenNotToUse": [
      "A collapse that always plays the same way in a cutscene: a pre-simulated animation is cheaper and predictable",
      "Small objects that just vanish into shards: swap the model for particles",
      "Engineering structural analysis, which needs stresses and strains from finite elements"
    ],
    "advantages": [
      "The collapse responds to where and how hard the damage lands",
      "Intact structures cost one mesh and a simple collider",
      "The support logic is small, testable and separate from the physics solver"
    ],
    "limitations": [
      "Connectivity does not measure load: impossible overhangs stay up",
      "A missing bond or a wrong anchor leaves chunks floating or drops everything",
      "Many bodies activated in one frame cause CPU spikes in the solver and collision detection",
      "Overlapping colliders at activation push chunks apart and the object bursts"
    ],
    "applications": [
      "Destructible walls and cover in shooters",
      "Building and bridge demolition",
      "Real-time collapse effects",
      "Training and visualization of disaster scenarios"
    ],
    "aiBasicPrompt": "Implement structural support for a destructible object. Input: chunks, bonds with health, anchors and damage events. Output: islands with no path to an anchor. Test: breaking the only support must release everything above it.",
    "aiAdvancedPrompt": "Design a destruction system on top of a rigid body engine. Inputs: a pre-fractured mesh, a bond graph with health, anchors and {position, radius, strength} events in the object's local space. Apply damage with distance falloff, accumulate it across events, find islands by searching from the anchors, swap the intact mesh for the chunks with no visual pop and activate one body per island with inherited velocity. Parameters: health per bond, maximum bodies activated per frame, time before sleep. Test: the same event sequence yields the same islands; no unsupported chunk stays static.",
    "aiCaveats": [
      "Convert the hit point to the object's local space before measuring distances; non-uniform scale distorts the radius.",
      "On mesh swap, copy position, rotation, scale and velocity, or chunks jump on the first frame.",
      "Treat anchors as explicit data: with none, the whole structure is one loose island.",
      "Release the geometry, materials and physics bodies of removed chunks to avoid memory leaks."
    ]
  },
  "voronoi-fracture": {
    "summary": "Splits a mesh into Voronoi cells ahead of time and joins the fragments with bonds that break when load passes a limit, producing physical destruction.",
    "technicalExplanation": "Given n seeds s_i inside the volume, cell i holds the points p with |p - s_i| <= |p - s_j| for every j. Each cell is an intersection of half-spaces bounded by bisector planes, so it is convex. Once clipped by a concave mesh, a piece may stop being convex or split into islands. Seed density sets shard size: clustering seeds at the impact point gives small splinters there and large blocks farther away. Physics runs on a graph: nodes are fragments, edges join neighbors that share a face. A common rule gives each bond a limit proportional to contact area, F_max = σ·A. As edges break, each connected component of the graph becomes a separate rigid body.",
    "howItWorks": "1. Scatter seeds inside the mesh bounds. 2. For each seed, cut the volume with the plane halfway to each neighbor and cap the cut with interior faces. 3. Build a convex hull, mass (density × volume) and interior material for each piece. 4. Bond pieces that share faces. 5. At runtime, the object stays a single body until an impact. 6. Compare the load with each bond limit, remove the ones exceeded and split the groups. Example: in a 2×1×1 m box with seeds at x = 0.5 and x = 1.5, the cut sits at x = 1 and the shared face is 1 m². With σ = 5 kPa, the bond breaks above 5000 N.",
    "problemsSolved": [
      "How do I make a wall break into pieces when something hits it?",
      "How do I get irregular shards without modeling each one by hand?",
      "How do I keep an object whole until something hits it hard?"
    ],
    "whenToUse": [
      "Stone, concrete, ice and other materials that break into chunks",
      "Destructible objects known before runtime and fractured in the asset pipeline",
      "Scenes where only the struck parts should come loose"
    ],
    "whenNotToUse": [
      "Metal that dents or cloth that tears: these need deformation",
      "Splintering wood or radially cracking glass without dedicated seeds or patterns",
      "Distant destruction where a flipbook or model swap is enough"
    ],
    "advantages": [
      "Convex pieces for convex solids, cheap to collide",
      "The cells cover the volume with no gaps or overlap",
      "Seed distribution controls shard size"
    ],
    "limitations": [
      "A precomputed pattern is fixed: the same object always breaks along the same faces",
      "Interior faces need their own UVs, normals and material, and add triangles and memory",
      "Hundreds of loose bodies raise collision cost within a single frame",
      "Open or self-intersecting meshes produce cuts with holes"
    ],
    "applications": [
      "Destructible walls and pillars in games",
      "Demolition and impacts in visual effects",
      "Breaking rock and ice",
      "Set props such as vases and crates"
    ],
    "aiBasicPrompt": "Implement Voronoi fracture. Input: a box in meters and N seeds with a fixed random seed. Output: N closed convex polyhedra. Check: the sum of their volumes differs from the box volume by less than 0.1%.",
    "aiAdvancedPrompt": "Implement pre-fracture with breakable bonds. Inputs: closed mesh in local space, units in meters, N seeds, optional clustering point, density in kg/m³ and strength σ in Pa. Outputs: fragments with convex hull, mass and interior faces in a separate material group, plus a bond graph storing each shared face area. At runtime, convert the impact to local space, break bonds whose load exceeds σ·A and create one body per connected component. Checks: volume conserved within 0.1% error and no separation at rest without an impact.",
    "aiCaveats": [
      "The impact point arrives in world space and the cells live in local space: convert it, scale included",
      "Nearly coincident seeds create thin slivers that jitter in the solver: enforce a minimum distance",
      "A convex hull of a concave piece overlaps its neighbors and makes the object burst when physics starts",
      "Force and impulse have different units (N and N·s): do not compare the engine impulse with a limit in newtons"
    ]
  },
  "debris-system": {
    "summary": "Secondary fragments (rubble, splinters, dust) spawned on impacts and fracture, with a capped count, pooled reuse and controlled removal.",
    "technicalExplanation": "Debris is the detail that accompanies the main broken piece. Cost grows with the number of active fragments: each rigid body goes through integration, collision detection and the solver. So the system works with a fixed budget N, preallocated in a pool. Each fragment moves through free, flying, sleeping and fading states. A body falls asleep when its kinetic energy divided by mass stays below a threshold for a minimum time, and wakes if something disturbs it. Dust and tiny chips are usually particles with no rigid body. Memory is O(N) and constant. In steady state, live fragments are about spawn rate × average lifetime: 100 fragments/s living 4 s need about 400 slots.",
    "howItWorks": "1. The impact reports point, normal and impulse. 2. The impulse sets how many fragments to request, up to a per-event cap. 3. Each request takes a free slot; if none exists, it recycles the oldest, the smallest or an off-camera one. 4. The fragment gets a velocity in a cone around the normal and a random spin. 5. Below the sleep threshold it leaves the simulation but is still drawn. 6. After resting, it shrinks or fades and returns the slot. Example: with a budget of 200, three blasts of 80 request 240, so 40 recycle the oldest ones.",
    "problemsSolved": [
      "How do I fill an impact with pieces without tanking the frame rate?",
      "How do I stop rubble from piling up in the scene forever?",
      "How do I make shards disappear without the player seeing them pop?"
    ],
    "whenToUse": [
      "Impacts, gunshots, explosions and demolitions that need secondary detail.",
      "Scenes where many events can happen at once and cost needs a ceiling.",
      "Platforms with a tight CPU budget, such as web and mobile."
    ],
    "whenNotToUse": [
      "When a fragment affects gameplay, such as blocking a path: it must not vanish or be recycled.",
      "When a few shards are seen from far away: a sprite or flipbook is enough.",
      "In precomputed film destruction, where cache playback avoids live simulation."
    ],
    "advantages": [
      "Predictable worst-case cost, set by the pool size.",
      "No allocation or garbage collection during the impact.",
      "Sleeping fragments cost almost no simulation and keep the trace of the event."
    ],
    "limitations": [
      "Piles with micro-contacts can jitter and never sleep, so a maximum lifetime is needed.",
      "A sleeping fragment can be left floating if its support is removed without waking it.",
      "Small fast chips pass through thin walls with discrete collision detection.",
      "Sleeping does not reduce draw calls: without instancing, every visible shard still costs rendering time."
    ],
    "applications": [
      "Bullet hits that throw concrete or wood chips.",
      "Destructible walls and props in games.",
      "Vehicle collision debris.",
      "Collapse rubble in VFX."
    ],
    "aiBasicPrompt": "Implement a debris system with a pool of 200 fragments. Input: impact point, normal and impulse. Output: per-fragment transforms. Recycle the oldest when the pool is full. Test: after 10 back-to-back impacts, live fragments never exceed 200.",
    "aiAdvancedPrompt": "Implement debris in JavaScript with a fixed pool of N slots and an InstancedMesh. Parameters: N, max per impact, sleep threshold (energy per mass), time below threshold, rest time, removal duration and max lifetime. States: free, flying, sleeping, fading. Integrate only flying ones. When the pool is exhausted, recycle off-camera fragments first, then the oldest. Output: instance matrices. Verify that no slot is allocated after setup, live fragments never exceed N and all return to free within max lifetime + removal duration.",
    "aiCaveats": [
      "Do not create and destroy meshes, geometries or materials per impact; it causes hitches and leaks GPU buffers if disposal is missed.",
      "The sleep threshold depends on scene units: a value tuned in meters fails in centimeters.",
      "When recycling a slot, reset velocity, rotation, age and opacity, or the new fragment inherits old state.",
      "InstancedMesh has no built-in per-instance opacity; shrinking the scale is simpler than fading."
    ]
  }
};
