import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART11: Record<string, ConceptTranslationEn> = {
  "fft-ocean": {
    "summary": "Builds an ocean surface by summing thousands of waves drawn from a statistical spectrum and evaluating them all at once with an inverse FFT on a periodic grid.",
    "technicalExplanation": "Height is a sum of sinusoids: h(x,t) = Σ h̃(k,t)·e^(ik·x), with k = 2πn/L on an N×N grid. A spectrum (Phillips, JONSWAP) sets how much energy each wave vector k gets from the wind. In deep water each wave rotates at ω = √(g·|k|), so long waves travel faster. To keep the height real, h̃(k,t) = h̃0(k)·e^(iωt) + conj(h̃0(−k))·e^(−iωt). Direct summation costs O(N⁴) per frame; a 2D FFT brings it down to O(N²·log N). The result repeats every L meters. The model is linear: it has no breaking waves and no interaction with shores or objects.",
    "howItWorks": "1) Once, draw two Gaussian numbers for each k and scale them by √(P(k)/2) to get h̃0(k). 2) Each frame, rotate the amplitudes with ω = √(g·|k|). 3) Run a 2D inverse FFT to get height. 4) Extra FFTs give slopes (for normals) and horizontal displacement, which sharpens the crests. 5) Where the Jacobian of that displacement turns negative, the mesh folds over: use it as a foam mask. Example: with L = 256 m and n = 8, the wavelength is 32 m, ω ≈ 1.39 rad/s and the period ≈ 4.5 s.",
    "problemsSolved": [
      "How do I make an open sea with waves of many sizes without animating each one by hand?",
      "How can I add up tens of thousands of waves per frame in real time?",
      "How do I turn a calm sea into a rough one just by changing the wind?"
    ],
    "whenToUse": [
      "Deep open ocean seen from ships, distant beaches or an aerial camera",
      "Scenes where the sea state must follow wind speed and direction",
      "When the GPU can run compute shaders or multi-pass fragment shaders"
    ],
    "whenNotToUse": [
      "Lakes, pools or small effects, where a few Gerstner waves or normal maps are enough",
      "Water that must react to boats, obstacles or characters",
      "Waves breaking on a beach, which need a different model near the shore"
    ],
    "advantages": [
      "Thousands of waves at O(N²·log N) cost",
      "Any frame is computed directly from time t, with no accumulated error",
      "Height, normals, displacement and foam all come from the same spectrum"
    ],
    "limitations": [
      "The pattern repeats every L meters and tiling shows in high views; add cascades with different L sizes",
      "Strong horizontal displacement makes the surface pass through itself at the crests",
      "Querying height at a point (buoyancy) needs a GPU readback or a CPU recompute, and horizontal displacement requires an iterative search",
      "Linear deep-water theory: no breaking, no refraction by the seabed, no wakes"
    ],
    "applications": [
      "Open sea in sailing games",
      "Ocean shots in films such as Titanic and Waterworld",
      "Maritime simulators",
      "Ocean backdrops in GPU-powered 3D web visualizations"
    ],
    "aiBasicPrompt": "Implement a Tessendorf FFT ocean with grid N=256 and patch size L=250 m. Inputs: wind speed and direction, time. Outputs: height and normal textures. Accept it if the imaginary part of the height is close to zero and the patch edges match with no seam.",
    "aiAdvancedPrompt": "Implement an FFT ocean in compute shaders with N=256 and 3 cascades of different sizes, with non-overlapping k bands. Inputs: wind U (m/s), direction, fetch (m), choppiness scale λ, time. Generate h̃0 once with a JONSWAP spectrum and directional spreading; each frame evolve it with ω = √(g·|k|) and use inverse FFTs for height, x/z displacement and derivatives. Outputs: displacement, normal and Jacobian foam mask textures. Validate: the FFT against a direct DFT at N=8 (error < 1e-4), a real-valued height and larger waves as U increases.",
    "aiCaveats": [
      "Keep one index convention between spectrum and FFT; misplaced negative frequencies produce a checkerboard or a nonsense sea",
      "The k = 0 term divides by zero: set it to zero",
      "Use meters, seconds and g = 9.81; an inverse FFT that divides by N² changes the wave height",
      "On the GPU, use floating-point textures for the spectrum and the FFT passes"
    ]
  },
  "shoreline-waves": {
    "summary": "Waves that feel the seabed near a beach: they slow down, shorten, grow, break and turn into a foamy sheet that runs up and down the sand.",
    "technicalExplanation": "Depth h drives the wave. The period T stays fixed. From linear dispersion, ω² = g·k·tanh(k·h): as h drops, wavenumber k grows, wavelength shrinks and speed c = ω/k falls, approaching √(g·h) in shallow water. Energy flux is conserved until breaking, so H = H0·√(cg0/cg), where cg is group velocity; in shallow water this becomes H ∝ h^(-1/4). The crest breaks when H/h gets close to 0.78, a reference value that in practice varies with seabed slope. After breaking, depth caps the wave height and what is left becomes swash, the back-and-forth of water on the beach face. Linear theory is only approximate near breaking.",
    "howItWorks": "1. Get h per point from a bathymetry map and the distance to the coast from an SDF. 2. Solve dispersion for k. 3. Accumulate phase along the travel direction, φ = ∫k dx − ω·t, so crests bunch up without jumps. 4. Compute H from shoaling and cap it at 0.78·h. 5. Where the cap is active, emit foam and lean the crest forward. 6. On the sand, animate the edge of the water sheet as a body slowed by gravity. Example: T = 8 s and H0 = 1 m give c = 8.9 m/s at h = 10 m and 4.3 m/s at h = 2 m. The wave breaks near h = 1.64 m.",
    "problemsSolved": [
      "How do I make waves slow down and crowd together as they reach the beach?",
      "How do I decide where a wave should break and leave foam?",
      "How do I make water advance and retreat on sand without a flat plane slicing the terrain?"
    ],
    "whenToUse": [
      "Scenes with a visible beach where an open-ocean surface would cut through the terrain",
      "Gently sloping seabed with a coastline known at authoring or load time",
      "Budgets that cannot afford a fluid solver for the surf zone"
    ],
    "whenNotToUse": [
      "Open sea or deep water, where the bottom does not affect the waves",
      "Plunging barrels that must interact with bodies: use particle or 3D simulation",
      "Coastal engineering studies, which need validated models such as Boussinesq solvers"
    ],
    "advantages": [
      "Low per-vertex cost with no state between frames",
      "Bathymetry places breaking and foam with no hand painting",
      "Parameters with physical meaning: deep-water height, period and slope"
    ],
    "limitations": [
      "A heightfield stores one value per (x, z), so it cannot represent an overturning barrel",
      "Computing phase as k(h)·x with varying k distorts crest spacing, and the error grows with distance x from the origin; k must be integrated",
      "H/h grows without bound as h approaches zero: without a floor on h and a cap on H you get spikes and NaN",
      "Refraction and diffraction in bays and around breakwaters do not appear without a separate direction field"
    ],
    "applications": [
      "Beaches in open-world games",
      "Islands and coastlines in sailing simulators",
      "Educational views of coastal processes",
      "Web scenes with the camera close to the sand"
    ],
    "aiBasicPrompt": "Implement beach waves in a water shader. Inputs: depth map in meters, period T in seconds and height H0 in meters. Reduce speed and wavelength with depth, cap H at 0.78·h and spawn foam where the cap is active. Accept if the foam follows the coastline contour.",
    "aiAdvancedPrompt": "Implement a surf zone on a heightfield. Inputs: bathymetry in meters, coast SDF, T, H0, gamma (default 0.78). Outputs: displacement, normal, foam mask and wet sand mask. Solve ω² = g·k·tanh(k·h) by iteration or a 1D lookup table, with a floor on h. Precompute travel time to the coast by integrating 1/c and use phase ω·(remaining time + t). Use H = min(H0·√(cg0/cg), gamma·h). Animate swash with deceleration g·sin(beta). Accept if T is the same at every depth, crests get closer toward the beach and there is no NaN at h = 0.",
    "aiCaveats": [
      "Keep meters and seconds: view-space depth from the depth buffer is not vertical water depth",
      "The 0.78 value comes from solitary wave theory; do not treat it as exact for every slope",
      "Do not change the period with depth; only wavelength, speed and height change",
      "If foam uses a history texture, ping-pong it and dispose the render targets when the scene is destroyed"
    ]
  },
  "flow-maps": {
    "summary": "A texture holding one 2D vector per point that shifts UVs over time, so water bends around rocks and shores with its own local direction and speed.",
    "technicalExplanation": "A flow map stores the 2D flow velocity in R and G, decoded as f = rg * 2 - 1. The shader moves no geometry: it shifts the texture lookup, uv' = uv - f * strength * p. If p grew without bound, the texture would stretch into smears. So p = frac(t) restarts every cycle, and two samples half a cycle apart take turns with weight w = 1 - |1 - 2p|. Each layer restarts while its weight is zero, and the two weights always add to 1. The cost is one flow map fetch and two fetches of the animated texture, plus one for noise if it lives in a separate texture. The field is painted or generated ahead of time, so the flow does not react to moving objects unless the map is updated at runtime.",
    "howItWorks": "1) Sample the flow map at the surface UVs and decode the vector. E.g. R = 0.7 and G = 0.5 give f ≈ (0.4, 0). 2) Compute pA = frac(t) and pB = frac(t + 0.5). At t = 1.25: pA = 0.25 and pB = 0.75. 3) Shift the UVs: phase A moves 0.1 against the vector and phase B moves 0.3, which makes the pattern appear to travel along it. 4) Add 0.5 to the phase B UVs so the layers do not repeat the same patch. 5) Compute the weights: 0.5 and 0.5. 6) Blend the two normals by weight and renormalize. 7) Add low-frequency noise to t so the whole surface does not pulse at once.",
    "problemsSolved": [
      "How do I make river water go around rocks without simulating the fluid?",
      "How can each part of a surface move in its own direction and speed with a single texture?",
      "How do I keep a distorted texture animating forever without it stretching?"
    ],
    "whenToUse": [
      "Rivers, canals and swamps with steady flow around fixed obstacles",
      "Lava, sludge or clouds that follow paths chosen by an artist",
      "When the frame budget cannot afford a fluid simulation"
    ],
    "whenNotToUse": [
      "The water has to react to characters or moving objects",
      "Open ocean dominated by waves that displace geometry",
      "Patterns with sharp shapes that cannot survive blending two copies"
    ],
    "advantages": [
      "Local control of direction and speed from a low resolution texture",
      "Needs no extra vertices and no state between frames",
      "Reuses the existing normal map and reflection and refraction shader"
    ],
    "limitations": [
      "The flow is visual only: it does not displace geometry or push objects",
      "Blending the phases lowers contrast and can pulse or show ghosting",
      "Strong gradients in the map shear and stretch the texture",
      "A map read as sRGB or heavily compressed bends the vectors"
    ],
    "applications": [
      "Rivers and rapids in games",
      "Guiding players with the current, as in the Left 4 Dead 2 swamps",
      "Debris floating on dirty water, as in Portal 2",
      "Flowing lava in environments",
      "Visualizing 2D vector fields"
    ],
    "aiBasicPrompt": "Write a flow map water shader. Inputs: flowMap (RG), tiling normalMap, time, speed and strength. Use two phases offset by 0.5 with triangle weights. Output: the tangent space normal. Verify that the weights add to 1.",
    "aiAdvancedPrompt": "Implement a water fragment shader with a flow map and two-phase blending. Inputs: linear flowMap (RG = direction, no sRGB), noise in the A channel, tiling normalMap, uTime, uSpeed, uFlowStrength, uTiling and uJump. Steps: f = rg * 2 - 1; t = uTime * uSpeed + noise; pA = fract(t), pB = fract(t + 0.5); uv = (uv - f * uFlowStrength * p) * uTiling + phase + (t - p) * uJump; weights 1 - abs(1 - 2p). Scale the normal slope by length(f). Accept if: weights add to 1, no visible jump at restart, and, with uJump = 0, a neutral map causes no noticeable drift.",
    "aiCaveats": [
      "The sign and axes of the vector depend on the UV convention of the tool that made the map; test with flow only in +U and only in +V",
      "Import the flow map as linear data; sRGB conversion moves the zero point",
      "8 bits cannot store 0.5: 128/255 causes a slow drift in water that should be still",
      "Strength is measured in UV before tiling; changing the UV scale changes the speed in meters"
    ]
  },
  "refraction": {
    "summary": "The bending of light as it crosses between two media, such as air and water. It follows Snell's law and in real time is usually approximated by distorting the image of the scene behind the surface.",
    "technicalExplanation": "Snell's law states n1 sin θ1 = n2 sin θ2, with angles measured from the normal. The index of refraction is about 1.0 for air and 1.333 for water. A ray entering water bends toward the normal. A ray leaving it bends away, and beyond 48.6° nothing is transmitted: total internal reflection. Fresnel gives the reflected share, about 2% at normal incidence. The screen-space version does not trace the ray: it renders the scene without water into a texture and samples it with a UV offset driven by the surface normal. It is cheap, but it can only show what is already on screen, and the offset is a visual approximation that lacks the real ray geometry.",
    "howItWorks": "1) Render opaque objects into a color texture and a depth texture. 2) Draw the water and compute the fragment screen UV. 3) Offset it: uv2 = uv + normal.xz * strength. With normal.x = 0.2 and strength = 0.05, the UV moves 0.01, or 19 pixels on a 1920 wide target. 4) Read depth at uv2. If something there is in front of the water, fall back to the original uv. 5) Blend with the reflection using Fresnel. For the exact ray: at 45° in air, sin θ2 = 0.707 / 1.333 = 0.530, so θ2 = 32°.",
    "problemsSolved": [
      "How do I make the pool floor look wobbly when the water moves?",
      "How can I show what is submerged without the water looking like a flat, still pane of glass?"
    ],
    "whenToUse": [
      "Shallow or clear water where the bed and submerged objects are visible",
      "Glass, ice and other transparent materials with an uneven surface",
      "Web games and visualizations that cannot afford ray tracing"
    ],
    "whenNotToUse": [
      "Opaque, murky or very deep water where the bottom is not visible",
      "Lenses and precision optics, which require tracing rays through the geometry",
      "Scenes where the refracted object is almost always off screen"
    ],
    "advantages": [
      "One opaque scene pass and a few texture reads per fragment",
      "Reacts to waves through the same normal used for lighting",
      "Works with any opaque geometry already drawn"
    ],
    "limitations": [
      "There is no data off screen: near the borders the offset repeats or stretches pixels",
      "Without a depth test, objects in front of the water leak into the refraction",
      "Transparent objects missing from the scene texture vanish behind the water",
      "A fixed UV offset ignores water thickness and over-distorts the shoreline"
    ],
    "applications": [
      "Lakes, rivers and pools in games",
      "Windows, bottles and drinking glasses",
      "Underwater view looking up at the surface",
      "Heat haze and force field distortion"
    ],
    "aiBasicPrompt": "Add screen-space refraction to the water in my scene. Inputs: opaque scene texture and surface normal. Output: the background color distorted by the waves, with a strength uniform. Check: with strength 0 the background matches the original.",
    "aiAdvancedPrompt": "Implement refraction in the water shader. Inputs: opaque scene color and depth, surface normal, fragment depth and a strength uniform. Compute uv2 = uv + normal.xz * strength, fading the offset to zero as water thickness approaches zero (difference of linearized depths). If the depth at uv2 is in front of the water, use uv. Blend with the reflection using Schlick with F0 = 0.02. Output: final fragment color. Check: no object in front of the water shows up in the refraction, the shoreline does not jitter and strength 0 reproduces the background undistorted.",
    "aiCaveats": [
      "Check the normal's space: normal.xz works for horizontal water in world space, not for any surface",
      "Compare linearized depths in the same unit, never the raw depth buffer value against a distance in meters",
      "Do not sample the texture you are writing to: copy the opaque scene to another render target",
      "In GLSL refract(), I and N are unit vectors and eta is n1/n2, about 0.75 from air to water"
    ]
  },
  "caustics": {
    "summary": "Bright light patterns on the floor of pools and shallow seas, formed when a wavy surface refracts sunlight. Real-time renderers usually approximate them with rasterization.",
    "technicalExplanation": "Each patch of the surface acts as a lens. The wave normal sets the refracted ray (Snell, air/water ≈ 1/1.33). Where neighboring rays converge, the same energy lands on a smaller area and the floor gets brighter. For a grid of rays, relative intensity is I = triangle area under flat water / refracted triangle area. With the sun overhead and gentle waves, in 1D: I ≈ 1 / |1 + 0.25·d·h''|, where d is depth, h'' is wave curvature and 0.25 ≈ 1 - 1/1.33. Crests (h'' < 0) focus and troughs spread. A denominator near zero produces the bright lines, where the approximation diverges and must be clamped. Photon mapping reaches the same effect offline by gathering photons traced from the light.",
    "howItWorks": "1) Get water height and normal (sum of waves, height map or FFT). 2) Draw a dense grid from the light's view; in the vertex shader, refract the sun ray and find where it hits the floor. 3) In the fragment shader, compare the area before and after with dFdx/dFdy and accumulate the result in a render target with additive blending. 4) When shading the floor, project that texture and multiply it into direct light. Example: waves with 2 cm amplitude and 0.5 m wavelength have h'' ≈ -3.16 1/m at the crest. At 0.8 m depth, I ≈ 1 / (1 - 0.63) ≈ 2.7 in 1D. At the trough, I ≈ 0.61.",
    "problemsSolved": [
      "How do I make those lines of light that dance on a pool floor?",
      "How do I make a shallow seabed react to the waves moving above it?"
    ],
    "whenToUse": [
      "Pools, rivers and shallow seas with a visible floor and direct sun",
      "Real-time scenes where the light must follow simulated waves",
      "Submerged objects that should receive the same pattern as the floor"
    ],
    "whenNotToUse": [
      "Murky or deep water, or overcast skies, where the pattern nearly vanishes",
      "When you need physically correct caustics through curved glass or metal; use ray tracing or photon mapping",
      "Floors far from the camera, where the detail turns into shimmer"
    ],
    "advantages": [
      "Follows the real wave shape when computed from the surface",
      "The cost of generating the pattern depends on the grid and caustic texture, not on screen resolution",
      "A looping texture works as a very cheap fallback"
    ],
    "limitations": [
      "Assumes a known receiver (plane or depth map); walls and overlapping objects need extra passes and shadows",
      "A low-resolution grid or texture aliases and makes the lines flicker",
      "A looping texture ignores the waves and shows repetition"
    ],
    "applications": [
      "Swimming pools in games and architectural visualization",
      "Reefs and diving in games",
      "Interactive WebGL water demos",
      "Virtual aquariums"
    ],
    "aiBasicPrompt": "Add water caustics to the floor of my scene. Input: surface normals, sun direction and depth. Output: an intensity texture projected onto the floor. Check: with flat water, the floor has a uniform intensity of 1.",
    "aiAdvancedPrompt": "Implement rasterized caustics using area ratios. Inputs: water height map, world-space sun direction, IOR 1.33, depth of a flat floor. Pass 1: dense grid, refract in the vertex shader, compute old area / new area with dFdx/dFdy in the fragment shader and write to a float render target with additive blending. Pass 2: project the texture onto the floor and multiply it into direct light. Parameters: grid and target resolution, maximum intensity. Check: flat water gives 1; brightness gathers under crests at depths short of the focus.",
    "aiCaveats": [
      "GLSL refract expects normalized vectors and eta = 1/1.33 for air to water; with a flipped normal the refracted ray goes up and never hits the floor",
      "Dividing by an area near zero produces NaN or blown-out pixels; clamp the denominator",
      "Normals, sun and floor must share one space and one unit",
      "Release render targets when resizing or destroying the scene"
    ]
  },
  "depth-based-water-color": {
    "summary": "Computes water color from the distance light travels through it: the background is attenuated per RGB channel (Beer-Lambert) and blended with the light scattered by the water.",
    "technicalExplanation": "By the Beer-Lambert law, the fraction of the background that reaches the camera is T = exp(-sigma * d), evaluated per channel. d is the path inside the water in meters, and sigma is the extinction coefficient in 1/m (absorption plus scattering). The final color is background * T + waterColor * (1 - T). In pure water, absorption is about 0.34 at 650 nm, 0.057 at 550 nm and 0.0092 at 450 nm, so red disappears first. Bright sand under shallow water looks turquoise, and with more depth only the scattered color remains, usually a dark blue. In real time, d comes from the difference between the linear depth of the scene and that of the surface.",
    "howItWorks": "1. Render the opaque objects and keep their color and depth.\n2. In the water fragment, convert scene depth to linear distance and subtract the surface distance.\n3. Divide by the cosine between the view ray and the camera axis to get d along the ray.\n4. Compute T = exp(-sigma * d) per channel.\n5. Blend: background * T + waterColor * (1 - T).\nExample with sigma = (0.34, 0.057, 0.0092): at d = 1 m, T ≈ (0.71, 0.94, 0.99). At d = 10 m, T ≈ (0.03, 0.57, 0.91).",
    "problemsSolved": [
      "How do I make water clear at the shore and dark where it is deep?",
      "Why does my water look like flat blue plastic?"
    ],
    "whenToUse": [
      "Oceans, lakes, rivers and pools with a visible bottom.",
      "Scenes where depth varies and the player should read it from color.",
      "When an opaque depth pass is already available."
    ],
    "whenNotToUse": [
      "Opaque or very muddy water where the bottom never shows and a fixed color is enough.",
      "Volumes that need light shafts and spatially varying scattering: use a volumetric method."
    ],
    "advantages": [
      "Costs a few texture reads and one exponential per pixel.",
      "Gives physical per-channel control: sigma sets hue and clarity.",
      "Works with any bottom shape without painting depth maps."
    ],
    "limitations": [
      "Subtracting raw depth buffer values without linearizing gives wrong distances.",
      "d is measured along the view: color changes with camera angle and ignores the sunlight path to the bottom.",
      "With refraction, the offset UV can sample an object in front of the water and cause halos.",
      "sigma is in 1/m: in a scene using another unit the water turns clear or nearly black."
    ],
    "applications": [
      "Tropical beaches and lagoons in games.",
      "Pools and fountains in architectural visualization.",
      "Maps where color shows where the player can wade.",
      "Oceans in web 3D experiences."
    ],
    "aiBasicPrompt": "Write a water fragment shader that reads scene color and depth, computes d in meters, applies T = exp(-sigma * d) per RGB channel and returns background * T + waterColor * (1 - T). With d = 0 the output must equal the background.",
    "aiAdvancedPrompt": "Implement depth-based water color. Inputs: opaque color and depth textures, near, far, screen UV, water normal, sigma (vec3, 1/m) and waterColor (linear vec3). Linearize both depths, convert the difference into length along the ray and apply Beer-Lambert per channel. Add refraction by offsetting the UV with the normal; if the offset sample is in front of the surface, fall back to the original UV. Output linear RGB. Verify: d = 0 returns the background; with sigma = (0.34, 0.057, 0.0092) and d = 10, T ≈ (0.03, 0.57, 0.91).",
    "aiCaveats": [
      "Linearize depth according to the projection (perspective, orthographic, reversed-Z or logarithmic).",
      "Blend in linear space; in sRGB the midtones come out wrong.",
      "Water cannot sample the depth target it is writing to: copy the opaque pass first.",
      "Clamp d to zero or more and give sky pixels with no bottom a maximum distance."
    ]
  },
  "underwater-fog": {
    "summary": "Attenuates each pixel's color with distance through water and adds light scattered by the medium, using one coefficient per channel. Distant objects lose red, contrast and brightness.",
    "technicalExplanation": "Water absorbs and scatters light. Each channel follows I = J·exp(-βD·d) + B·(1 - exp(-βB·d)). J is the color without water, d is the path length in meters inside water, B is the water color at infinity, βD attenuates the direct signal and βB controls how backscatter builds up. Akkaynak and Treibitz showed that βD and βB differ, unlike in the atmospheric fog model. In clear ocean water red drops first; in turbid coastal water the most penetrating band shifts toward green. Turbidity increases scattering. Per-pixel fog lowers contrast but does not blur: forward-scattering blur needs a separate pass. The cost is two exponentials per channel.",
    "howItWorks": "1. Reconstruct the fragment position from depth. 2. Measure d only over the submerged segment: if the camera or the point is out of the water, clip the ray at the surface. 3. Compute transmittance exp(-β·d) per channel. 4. Blend scene and water. Example with β = (0.45, 0.07, 0.04) per meter and d = 5 m: transmittance is (0.105, 0.705, 0.819). A 0.8 gray in water (0.02, 0.2, 0.3) becomes (0.102, 0.623, 0.709). 5. Optionally, dim incoming light by how deep the point is below the surface.",
    "problemsSolved": [
      "How do I make a scene look submerged, with the background fading into blue or green?",
      "Why should red objects lose their color as they move away underwater?"
    ],
    "whenToUse": [
      "Submerged cameras in games, visualizations or simulators",
      "A lake, pool or sea floor seen through water",
      "When visibility has to change with the water type"
    ],
    "whenNotToUse": [
      "When you need light shafts and shadows inside the volume; use ray-marched volumetric fog",
      "Above-water scenes where no part of the view ray is submerged"
    ],
    "advantages": [
      "Low, fixed cost per pixel",
      "Per-channel coefficients give the color shift over distance",
      "Works in forward shading or as a depth-based post process"
    ],
    "limitations": [
      "Assumes uniform water, so local clouds of sediment do not show up",
      "Does not blur the image or produce god rays or caustics",
      "Coefficients are per meter: a scene at another scale looks far too thick or too thin",
      "Three RGB channels only approximate attenuation that varies with wavelength"
    ],
    "applications": [
      "Games with diving",
      "Underwater vehicle simulators",
      "Synthetic data for underwater computer vision",
      "Virtual aquariums"
    ],
    "aiBasicPrompt": "Implement an underwater fog shader. Inputs: linear scene color, distance in meters through water, water color and RGB beta. Output: color*exp(-beta*d) + water*(1-exp(-beta*d)). Check that d=0 returns the original color.",
    "aiAdvancedPrompt": "Implement underwater fog as a full-screen pass. Inputs: linear HDR color, depth, inverse matrices, water plane height, RGB betaD and betaB in 1/m, water color B and scene units per meter. Reconstruct position, intersect the ray with the plane and use only the submerged segment as d. Output: J*exp(-betaD*d) + B*(1-exp(-betaB*d)), before tone mapping. Criteria: d=0 keeps the color; very large d converges to B; a camera crossing the surface applies no fog to the segment in air.",
    "aiCaveats": [
      "Apply it in linear space before tone mapping; blending in sRGB gives wrong results",
      "Turn nonlinear depth into a view or world position; d is the distance along the ray, not z",
      "A transparent surface that writes no depth gets the distance of what is behind it",
      "Convert scene units to meters before applying beta"
    ]
  },
  "water-foam": {
    "summary": "Creates foam, spray and bubbles where water churns: breaking crests, shores and wakes. It uses surface masks or secondary particles.",
    "technicalExplanation": "Whitewater is water mixed with air. On an ocean surface, the usual breaking signal is the Jacobian of the horizontal displacement: J = Jxx*Jzz - Jxz*Jzx, with Jxx = 1 + λ ∂Dx/∂x. J = 1 means undeformed water, J < 1 means compression, and J < 0 means the mesh has folded over itself. Foam appears where J drops below a threshold and needs memory: a buffer that decays over time. For particle fluids, Ihmsen et al. spawn diffuse particles from trapped air, crest curvature and kinetic energy, then classify them as spray, foam or bubbles by the number of fluid neighbors.",
    "howItWorks": "1. Compute the derivatives of the horizontal displacement and the Jacobian. 2. Turn it into coverage: c = clamp((threshold - J) / threshold, 0, 1). 3. Accumulate: f = max(f * e^(-Δt/τ), c), in a pair of textures read and written in turns. 4. Blend the foam texture into the water material with weight f. Example: a Gerstner wave with A = 1 m, k = 0.8 rad/m and λ = 1. At the crest J = 1 - 0.8 = 0.2. With threshold 0.5, c = 0.6. With τ = 3 s, after 3 s without new breaking 0.6 / e ≈ 0.22 remains.",
    "problemsSolved": [
      "How do I turn waves white only where they break?",
      "How do I leave a trail behind a boat that fades away?",
      "How do I add spray and bubbles to a water simulation that looks too smooth?"
    ],
    "whenToUse": [
      "Rough ocean with visible crests, built with FFT or Gerstner waves.",
      "Water meeting beaches, rocks or hulls.",
      "Offline particle simulations that need detail below the fluid resolution."
    ],
    "whenNotToUse": [
      "A calm lake or still pool with no breaking.",
      "Water seen from so far away that an average coverage tint is enough.",
      "No budget for an extra texture pass or particles."
    ],
    "advantages": [
      "The Jacobian reuses the derivatives needed for the normal of the displaced surface.",
      "A decaying buffer creates trails without particles.",
      "The diffuse particle method runs as a post-process and leaves the fluid unchanged."
    ],
    "limitations": [
      "The Jacobian only detects horizontal compression. With λ = 0 it stays at 1 and no foam appears.",
      "Shore and wake foam do not come from the Jacobian and need a depth mask or their own emitter.",
      "A screen-space or camera-locked buffer loses or drags the trail when the camera moves.",
      "Diffuse particles can reach millions and dominate memory and render time."
    ],
    "applications": [
      "Open ocean in games",
      "Boat wakes",
      "Surf on beaches",
      "Waterfalls and impacts in visual effects"
    ],
    "aiBasicPrompt": "Add crest foam to my ocean shader. Input: horizontal wave displacement. Compute the Jacobian, produce coverage below an adjustable threshold and let it decay over time. Check: with λ = 0 no foam appears.",
    "aiAdvancedPrompt": "Implement GPU ocean foam. Inputs: derivatives of Dx and Dz with respect to the rest position (meters per meter), λ, threshold, τ in seconds and Δt. Output: a 0 to 1 coverage texture, ping-ponged, locked to the same periodic grid as the waves. Use J = Jxx*Jzz - Jxz*Jzx and f = max(f_previous * exp(-Δt/τ), clamp((threshold - J)/threshold, 0, 1)), with 0 < threshold <= 1. Checks: the result after 3 s matches at 30 and 60 fps; with λ = 0 the texture stays zero; moving the camera does not shift the trail.",
    "aiCaveats": [
      "Without derivatives in consistent units (meters per meter), the threshold changes meaning when the patch size changes.",
      "A fixed per-frame decay shortens the trail on high refresh rate screens; use exp(-Δt/τ).",
      "Reading and writing the same texture in one render pass raises an error in WebGL and WebGPU; alternate two and dispose both when the scene is destroyed."
    ]
  },
  "water-reflections": {
    "summary": "Compositing water reflections: merges sky, planar mirror and SSR into one reflected color, then weighs it by Fresnel against the refracted light.",
    "technicalExplanation": "The surface splits light into a reflected and a transmitted part. The final color is C = F·R + (1-F)·T, where T comes from refraction and depth-based color. F uses Schlick's approximation: F = F0 + (1-F0)(1-cosθ)^5, with F0 ≈ 0.02 between air and water (index 1.33). Looking straight down, water reflects about 2%; at grazing angles it approaches 100%. R does not come from a single source. It is built in layers with confidence weights: the sky or environment map covers everything, a planar mirror adds the scene above one plane, and SSR takes over where the ray hits something visible on screen. Each layer does R = mix(R, source, w), with w between 0 and 1. The effective layer weights always add up to 1, so no energy is counted twice.",
    "howItWorks": "1) Build the water normal from waves and normal maps. 2) Get the reflected direction r = reflect(-v, n). If r points below the horizon, bend it upward. 3) Start R with the sky sampled along r. 4) Blend in the planar mirror, reading its texture at screen coordinates offset by the normal and using alpha as the weight. 5) Blend in SSR by its confidence, which fades near screen edges and on missed intersections. 6) Compute F and blend with T. Example: at 60° from the normal, cosθ = 0.5 and F = 0.02 + 0.98·0.5^5 ≈ 0.051. At 80°, F ≈ 0.40.",
    "problemsSolved": [
      "How do I make a lake reflect the sky, the shore and the boats at once?",
      "Why does the water reflection vanish or cut off at the screen edges?",
      "Why does my water look like a metal mirror when seen from above?"
    ],
    "whenToUse": [
      "Lakes, rivers, pools and seas viewed by the camera at a low angle",
      "Scenes where nearby objects must show up in the reflection and the sky must fill the rest",
      "Projects with quality tiers, where each source can be turned on or off"
    ],
    "whenNotToUse": [
      "Small or distant water, where an environment map with Fresnel is enough",
      "Scenes that can afford ray-traced reflections, which replace most of the layers",
      "Puddles and wet ground, which call for a wet surface model"
    ],
    "advantages": [
      "There is always a fallback color, so SSR misses do not turn into holes",
      "Cost is tuned per source: mirror resolution, SSR steps, map size",
      "Fresnel links reflection and refraction with a single physical weight"
    ],
    "limitations": [
      "A planar mirror renders the scene again and is valid for one plane only; tall waves detach the reflection",
      "SSR cannot see what is off screen, behind the camera or occluded, and the switch to the fallback can show",
      "A sun present in the sky map and also in an analytic specular highlight gets added twice",
      "High-frequency normals in the distance shimmer unless roughness grows with distance"
    ],
    "applications": [
      "Lakes and rivers in open-world games",
      "Oceans under a dynamic sky",
      "Architectural visualization with pools and reflecting basins",
      "Water scenes on the web with WebGL"
    ],
    "aiBasicPrompt": "Implement reflection compositing in the water shader: sky as the base, SSR on top weighted by confidence, and Schlick Fresnel with F0 = 0.02 against the refracted color. Pass criterion: a top-down view shows the bottom; a grazing view shows the sky.",
    "aiAdvancedPrompt": "Write the water reflection stage. Inputs: world-space normal, view direction, environment map, planar texture with alpha, SSR result (color and confidence) and transmitted color. Output: linear HDR color. Compose R = sky, then mix in planar by alpha, then mix in SSR by confidence. Apply F = 0.02 + 0.98(1-cosθ)^5. Lower SSR confidence near screen edges. Fix rays that point downward. Expose a debug mode that tints each source. Pass criterion: no black pixels when SSR misses, and F ≈ 0.051 at 60° from the normal.",
    "aiCaveats": [
      "Check the normal space: a tangent-space normal used as world space tilts the whole reflection",
      "The mirrored camera must clip everything below the water plane, or submerged objects appear in the reflection",
      "Composite in linear HDR and tone map afterwards",
      "Resize and dispose the planar and SSR render targets when the window size changes"
    ]
  },
  "water-ripples": {
    "summary": "Local circular waves from raindrops, wakes and impacts, simulated on a heightfield with the 2D wave equation and two ping-pong textures.",
    "technicalExplanation": "The surface is a grid of heights h. The wave equation says each point accelerates in proportion to local curvature: ∂²h/∂t² = c² ∇²h. In finite differences: h(t+1) = 2h - h(t-1) + C² (sum of 4 neighbors - 4h), where C = c Δt / Δx. The explicit scheme needs C² ≤ 1/2 in 2D; above that the heights blow up. At the limit C² = 1/2 it reduces to sum/2 - h(t-1), the classic form popularized by Hugo Elias. A damping factor slightly below 1 drains energy. On an N×N grid, propagation costs O(N²) per step, regardless of the number of drops. The model moves all wavelengths at nearly the same speed, while real ripples are dispersive.",
    "howItWorks": "1) Keep the current and previous states in two float buffers. 2) Add the disturbance (drop, hull, impact) to the height with a smooth profile a few texels wide. 3) For each texel, compute sum of 4 neighbors / 2 - previous value, then multiply by damping. 4) Write it over the previous buffer and swap roles. 5) Derive the normal from height differences for lighting and refraction. Example without damping: one texel at height 1 and a zeroed previous buffer. After step 1 the center is 0 and its 4 neighbors are 0.5. After step 2 the center is 4 × 0.5 / 2 - 1 = 0, the diagonals are 0.5 and the texels two cells away in a straight line are 0.25.",
    "problemsSolved": [
      "How do I make rain draw overlapping circles on a puddle?",
      "How do I leave a trail on water behind a boat or character?",
      "How do I make water react to a user's click or touch?"
    ],
    "whenToUse": [
      "A bounded area near the camera, such as a pool, puddle or tank",
      "Interactive disturbances at positions known only at run time",
      "Many simultaneous drops, since cost depends on the grid"
    ],
    "whenNotToUse": [
      "Open ocean, where FFT or Gerstner waves cover the area for less",
      "Splashes, breaking waves or water that leaves the surface",
      "A few fixed decorative rings, which a radial sine in a shader handles"
    ],
    "advantages": [
      "Interference and edge reflections come out of the update itself",
      "Each texel reads only neighbors, which suits the GPU",
      "Propagation cost per step is the same with one drop or a thousand"
    ],
    "limitations": [
      "World-space wave speed depends on texel size and step rate",
      "A heightfield cannot represent waves that fold over",
      "Simple borders reflect waves; open water needs an absorbing band"
    ],
    "applications": [
      "Rain on puddles and lakes",
      "Wakes behind boats and characters",
      "Interactive pools on the web",
      "Projectile and stone impacts on water"
    ],
    "aiBasicPrompt": "Implement water ripples with the 2D wave equation on two 256×256 float textures in ping-pong. Input: clicks in UV coordinates. Output: a surface lit with normals derived from height. Check: one click creates a ring that expands, reflects off the edge and fades out.",
    "aiAdvancedPrompt": "Build a GPU ripple simulation. Inputs: a list of drops (uv, radius, strength) and the position of a moving object. State: an RG float or half float texture holding height and velocity, in two alternating render targets. Step: velocity += (average of 4 neighbors - height) × 2; velocity × 0.995; height += velocity. Use a fixed time step independent of FPS. Apply drops with a cosine profile several texels wide. Outputs: height and normal textures, with texel size in world units. Checks: no NaN after 10,000 steps, same wave speed at 30 and 144 FPS, and a visibly circular ring.",
    "aiCaveats": [
      "Reading and writing the same texture in one pass is an invalid feedback loop; alternate two targets",
      "8-bit textures quantize small heights and leave residue; use float or half float, and enable EXT_color_buffer_float on WebGL 2",
      "At C² = 1/2 a single-texel drop produces a checkerboard; use a smooth profile",
      "One step per frame makes waves run faster on 144 Hz screens; use a fixed step"
    ]
  },
  "wet-surfaces": {
    "summary": "Adjusts a PBR material when water soaks into its pores: the diffuse color darkens and the surface gets smoother, driven by porosity and wetness level.",
    "technicalExplanation": "Two values drive the effect: porosity p (how much the material absorbs) and wetness w (how much water reached it). Water inside the pores makes scattering more forward directed, so light goes through more events before leaving and loses more energy. A film on top sends part of that light back through total internal reflection, which darkens it too. In Lagarde's real-time approximation, diffuse is multiplied by lerp(1, f, w), with f = lerp(1, 0.2, p) for dielectrics, and roughness drops. Metal and smooth glass absorb no water: p ≈ 0, so their diffuse color stays. The air-water interface has F0 ≈ 0.02, below the 0.04 of a common dielectric: the extra shine comes from a smoother surface, not a higher F0.",
    "howItWorks": "1. Compute w per pixel from a painted mask, height above the waterline or rain exposure. 2. Read p from a texture or estimate it from roughness, set to zero on metals. 3. Compute f = lerp(1, 0.2, p) and multiply diffuse albedo by lerp(1, f, w). 4. Lower roughness. In gloss (1 - roughness), Lagarde uses lerp(1, gloss, lerp(1, f, 0.5w)). 5. Light as usual. Example with p = 0.5, w = 1, albedo 0.5 and roughness 0.8: f = 0.6, albedo becomes 0.3; gloss 0.2 becomes 1 + (0.2 - 1) × 0.8 = 0.36, so roughness is 0.64. With p = 0, this step changes nothing.",
    "problemsSolved": [
      "How do I make beach sand look soaked where the wave has passed?",
      "How do I make stone, concrete or clothing look wet without painting another texture?"
    ],
    "whenToUse": [
      "Beach strips, banks and objects that move in and out of water",
      "Rain on porous materials such as asphalt, brick, soil and bare wood",
      "Animated dry-to-wet transitions with gradual drying"
    ],
    "whenNotToUse": [
      "Puddles with a visible sheet of water, which need their own flat layer",
      "Thin cloth or paper against the light, where wetting increases transmission",
      "Static, always-wet scenes where the texture can already hold the result"
    ],
    "advantages": [
      "Costs a few operations per pixel with no extra pass",
      "Reuses the dry material maps",
      "Porosity makes neighboring materials react differently to the same water"
    ],
    "limitations": [
      "The 0.2 factor and the 0.5 weight on gloss are empirical, not derived from an optical simulation",
      "A monochrome darkening factor ignores the gain in color saturation",
      "Estimating porosity from roughness fails on rough waterproof materials such as matte plastic",
      "A height mask in local coordinates moves and rotates with the object: use world space"
    ],
    "applications": [
      "Sand at the swash line",
      "Weather systems in games",
      "Hulls, rocks and pillars near water",
      "Characters coming out of water"
    ],
    "aiBasicPrompt": "Add wetness to my PBR material. Inputs: linear albedo, roughness, porosity and wetness from 0 to 1. Darken diffuse and lower roughness according to porosity. Acceptance: with wetness = 0 the image is identical to the original.",
    "aiAdvancedPrompt": "Implement wet surfaces in the PBR shader. Inputs: linear albedo, perceptual roughness, metalness, porosity and per-pixel wetness (0 to 1). Use p = porosity × (1 - metalness), f = lerp(1, 0.2, p), albedo × lerp(1, f, wetness), gloss = lerp(1, gloss, lerp(1, f, 0.5 × wetness)). Apply before lighting and leave F0 unchanged. For the beach, derive wetness from world-space height with a soft band and drying over time. Acceptance: wetness = 0 changes nothing; metal and porosity 0 keep their albedo.",
    "aiCaveats": [
      "Apply the factor to albedo in linear space; doing it in sRGB gives the wrong darkening",
      "Lagarde's model works in gloss; switching to roughness without converting makes the wet surface duller",
      "Do not raise F0 to add shine: water reflects about 2% at normal incidence",
      "Without a visible light or environment reflection, the roughness drop barely shows"
    ]
  }
};
