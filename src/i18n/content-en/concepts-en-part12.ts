import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART12: Record<string, ConceptTranslationEn> = {
  "physical-sky-atmosphere": {
    "summary": "Computes sky and sun color from solar elevation and air density by simulating the light that atmospheric layers scatter and absorb.",
    "technicalExplanation": "The planet is a sphere (Earth: 6360 km) wrapped in a shell of air (top at 6460 km). Each medium has an altitude profile: Rayleigh falls off as exp(-h/8 km), Mie as exp(-h/1.2 km), and ozone, which only absorbs, follows a tent centered at 25 km. Transmittance is T = exp(-∫σt ds). The color in a direction is the integral along the view ray of σs × phase × transmittance to the viewer × transmittance to the sun, plus multiple scattering. Bruneton precomputes these integrals into tables. Hillaire uses small LUTs that are cheap to rebuild, so the atmosphere can change at runtime.",
    "howItWorks": "1) Transmittance LUT: for each altitude and zenith angle, integrate extinction up to the top (256×64 in Hillaire's paper). 2) Multiple scattering LUT (32×32). 3) Sky-view LUT: the sky in latitude and longitude, with more texels near the horizon. 4) Aerial perspective volume for geometry. 5) The sun disk is composited afterwards. Vertical example: at sea level, RGB T ≈ (0.94, 0.86, 0.76). At the horizon it drops to ≈ (0.07, 0.006, 0.00003), so the sun turns red.",
    "problemsSolved": [
      "How do I make the sky shift from blue to orange by itself as the sun goes down?",
      "How do I keep sun, sky and distant haze colors consistent through a day and night cycle?",
      "How do I show the atmosphere both from the ground and from space?"
    ],
    "whenToUse": [
      "Outdoor scenes with a day and night cycle or adjustable time of day.",
      "Large worlds, flight or planetary views.",
      "Architectural visualization that needs sun and sky consistent with the solar angle."
    ],
    "whenNotToUse": [
      "A stylized or fixed sky, where a gradient or an HDRI is enough.",
      "Interior scenes with no visible sky or meaningful outdoor light.",
      "Fully overcast skies, which call for a cloud model or a captured sky."
    ],
    "advantages": [
      "Sun elevation drives sky color and direct light consistently.",
      "Physical parameters let you author other atmospheres.",
      "With LUTs, per-pixel cost stays low."
    ],
    "limitations": [
      "The clear-sky model has no clouds. They need a separate system.",
      "Three RGB channels approximate the spectrum and shift color in dense atmospheres or with a low sun.",
      "Mixing meters and kilometers in the coefficients puts optical depth off by a factor of 1000.",
      "Near the ground, float32 ray math at planet scale loses precision and causes banding at the horizon."
    ],
    "applications": [
      "Open-world games with day and night cycles.",
      "Flight simulators and planetary visualization.",
      "Architectural visualization with a Sun & Sky system.",
      "Film and virtual production for outdoor environments."
    ],
    "aiBasicPrompt": "Implement a physical sky with Rayleigh and Mie scattering. Input: sun direction and view direction. Output: HDR radiance in linear RGB. The sky must be blue with a high sun and reddish near the horizon.",
    "aiAdvancedPrompt": "Implement the Hillaire 2020 atmosphere: ground at 6360 km, top at 6460 km, scale heights of 8 km (Rayleigh) and 1.2 km (Mie), tent-shaped ozone at 25 km. Build a 256×64 transmittance LUT, 32×32 multiple scattering, 200×100 sky-view and 32×32×32 aerial perspective. Rebuild each LUT only when its inputs change. Output linear HDR and tone map at the end. Test: vertical transmittance from the ground ≈ (0.94, 0.86, 0.76).",
    "aiCaveats": [
      "Check units: the usual coefficients are in 1e-6 per meter, while model distances are in km.",
      "Do not gamma encode the LUTs or store radiance in 8-bit textures.",
      "Test rays that hit the ground: without that intersection, sunlight reaches the air through the planet.",
      "Dispose of LUT render targets and textures when the sky is destroyed."
    ]
  },
  "rayleigh-scattering": {
    "summary": "Scattering of light by molecules far smaller than its wavelength. It grows with λ⁻⁴, which makes the sky blue and the low sun reddish.",
    "technicalExplanation": "It applies when the particle is much smaller than the wavelength, as N₂ and O₂ are for visible light. The scattering coefficient follows β(λ) = β₀ · λ⁻⁴ and drops with altitude along with air density: β(λ, h) = β(λ, 0) · exp(-h / H), with H ≈ 8 km. At sea level, for 680, 550 and 440 nm, β ≈ 5.8, 13.6 and 33.1 × 10⁻⁶ m⁻¹. Direction follows the phase function P(θ) = 3/(16π) · (1 + cos²θ), symmetric front to back, with half the intensity at 90°. Clean air absorbs very little, so Rayleigh extinction equals scattering. The direct light that survives is T = exp(-τ), where τ is the integral of β along the path.",
    "howItWorks": "1. At each point on the view ray, compute the density exp(-h / H).\n2. Integrate density from the sun to the point and from the point to the camera.\n3. Multiply by each channel's β and apply exp(-τ).\n4. Accumulate sunlight × transmittance × β × density × phase × step length.\nExample: looking straight up, τ = β · H, about 0.046 for red and 0.265 for blue, so 95% and 77% get through. With the sun on the horizon the path is about 38 times longer: 17% of red and 0.004% of blue survive.",
    "problemsSolved": [
      "How do I get a blue sky at noon and an orange one at sunset without hand-painted gradients?",
      "Why do distant mountains look bluish, and how can I reproduce it?"
    ],
    "whenToUse": [
      "A physical sky with a day and night cycle, where color must follow sun elevation.",
      "Scenes with a far horizon, flight or views from space.",
      "Deriving the color of direct sunlight from the sun's elevation."
    ],
    "whenNotToUse": [
      "A fixed stylized sky, where a gradient or cubemap is cheaper.",
      "Cloud droplets, fog or smoke: the particles are large and call for Mie or another model.",
      "Interiors and short-range scenes, where the air has no visible effect."
    ],
    "advantages": [
      "Produces daytime and sunset colors from a few physical parameters.",
      "Coefficients and phase function are closed-form and cheap per sample.",
      "The same integral drives the sky, aerial perspective and sun color."
    ],
    "limitations": [
      "Single scattering alone leaves the twilight sky too dark; higher orders are missing.",
      "β is in 1/m. Feeding it unconverted scene units either erases the effect or saturates everything.",
      "Three wavelengths in RGB only approximate the spectrum and can shift color, especially at the horizon.",
      "Without precomputed tables, ray marching costs view steps × light steps per pixel."
    ],
    "applications": [
      "Dynamic skies in open-world games.",
      "Flight simulators and virtual globes.",
      "Aerial perspective over large terrains.",
      "Visualizing planets with different atmospheres."
    ],
    "aiBasicPrompt": "Write a sky fragment shader with Rayleigh scattering. Inputs: view direction and sun direction. Output: linear RGB radiance. Use β = (5.8, 13.6, 33.1)e-6 m⁻¹ and H = 8000 m. Acceptance: blue zenith at noon and a reddish horizon with the sun at 1°.",
    "aiAdvancedPrompt": "Implement single-scattering Rayleigh in a shader over a spherical shell with planet radius 6360 km and top 6420 km. Inputs: camera position in meters, view direction, sun direction and irradiance. Parameters: β = (5.8, 13.6, 33.1)e-6 m⁻¹, H = 8000 m, 16 view steps and 8 light steps. Use phase 3/(16π)(1+cos²θ), transmittance on both legs and planet shadowing. Outputs: linear HDR radiance and camera transmittance. Acceptance: with the sun at the zenith blue exceeds red; with the sun at 1° the sea-level sun transmittance is higher for red than for blue; for view directions 10° or more above the horizon, doubling the step counts changes the result by less than 5%.",
    "aiCaveats": [
      "Check units: β in 1/m requires positions and altitudes in meters.",
      "Do not apply the phase function to transmittance, only to light scattered toward the camera.",
      "Test the light ray against the planet, or the sky stays bright at night.",
      "Compute in linear HDR and apply exposure and tone mapping at the end."
    ]
  },
  "mie-scattering": {
    "summary": "Light scattering by particles about as large as the wavelength or larger, strongly biased forward. It produces the bright glow around the sun and whitish haze.",
    "technicalExplanation": "Mie theory solves Maxwell's equations for a homogeneous sphere. The size parameter x = 2πr/λ sets the regime: when x is much smaller than 1, Rayleigh applies; around 1 and above, the lobe concentrates forward, and color depends little on λ for aerosols of mixed sizes. Droplets, dust and other aerosols fall here. The exact solution is an expensive, oscillating series, so real-time rendering uses an approximate phase function. Henyey-Greenstein is p(θ) = (1 - g²) / (4π (1 + g² - 2g cosθ)^1.5), where g, between -1 and 1, equals the mean cosine of the scattering angle. It integrates to 1 over the sphere, so it only distributes direction. The amount of light comes from the scattering and extinction coefficients.",
    "howItWorks": "At each sample along the camera ray: 1) read aerosol density, which in skies usually falls off exponentially with altitude; 2) compute cosθ between the view ray and the direction to the sun; 3) evaluate the phase function; 4) multiply by the scattering coefficient, the sunlight reaching the point and the transmittance back to the camera; 5) accumulate times the step length. With g = 0.76, the phase is about 2.43 looking at the sun, 0.017 at 90 degrees and 0.0062 facing away. The front to back ratio is close to 394, which is why a glow appears around the sun.",
    "problemsSolved": [
      "How do I draw the whitish glow around the sun in a procedural sky?",
      "Why do headlights in fog look much brighter when they point toward me?",
      "How can I make dust and mist light up when seen against the light?"
    ],
    "whenToUse": [
      "Physical skies with a solar aureole and a hazy horizon.",
      "Volumetric fog, dust, smoke and light shafts viewed toward the source.",
      "Clouds, combining more than one lobe to get a silver lining and some backscatter."
    ],
    "whenNotToUse": [
      "Clean air and molecular particles: the blue of the sky calls for Rayleigh.",
      "Rainbows, glories or the 22 degree halo: Henyey-Greenstein does not produce them, and the 22 degree halo comes from ice crystals.",
      "Stylized mist with no dependence on sun direction, where distance fog is enough."
    ],
    "advantages": [
      "A single parameter g controls the lobe width.",
      "Few operations per sample in analytic form.",
      "Henyey-Greenstein allows closed-form inversion sampling of directions in path tracing."
    ],
    "limitations": [
      "Henyey-Greenstein misses the narrow forward peak and the backscattering of real droplets.",
      "With g near 1 the peak gets very high and causes fireflies or HDR blowout without clamping or tone mapping.",
      "Coefficients are in inverse distance units: using per-meter values in a scene measured in kilometers gets density wrong by 1000.",
      "A single-scattering model makes dense clouds and fog too dark."
    ],
    "applications": [
      "Sky and atmosphere in game engines.",
      "Fog and volumetric lighting.",
      "Real-time clouds.",
      "Visibility simulation with dust and fog."
    ],
    "aiBasicPrompt": "Write a GLSL function phaseHG(cosTheta, g) for Henyey-Greenstein, normalized with 1/(4π), and use it in a fog with a glow around the sun. Inputs: normalized view direction and direction to the sun. Acceptance: with g = 0 the result is constant in every direction.",
    "aiAdvancedPrompt": "Implement aerosol single scattering by ray marching in a fragment shader. Inputs: camera ray, direction to the sun, solar irradiance, scattering and extinction coefficients per meter, scale height, g and step count. Outputs: in-scattered radiance and transmittance. Use exponential density with altitude, the Henyey-Greenstein phase function, transmittance toward the sun per sample, and clip the march distance with scene depth. Acceptance: the phase integrates to 1 over the sphere within 0.1%; g = 0 does not vary with direction; doubling the step count changes the pixel by less than 2%.",
    "aiCaveats": [
      "Check the sign of cosθ: with the ray leaving the camera and the vector pointing to the sun, the peak is at cosθ = 1. Flipping one vector moves the glow to the opposite side.",
      "Do not multiply the phase by λ^-4; that dependence belongs to Rayleigh.",
      "Keep extinction separate from scattering: aerosols also absorb.",
      "Apply the phase only to the in-scattered term, never to transmittance."
    ]
  },
  "aerial-perspective": {
    "summary": "Blends distant objects with light scattered by the air: the longer the path, the lower the contrast and the closer the surface gets to the sky color in that direction.",
    "technicalExplanation": "The air between camera and surface does two things. It attenuates light leaving the surface (transmittance T) and adds sunlight and skylight scattered toward the camera (in-scattering S). Per RGB channel, in linear color, the result is L = L0 * T + S. Transmittance is T = exp(-τ), where τ is extinction integrated along the ray. In a homogeneous medium, τ = β * d and S = Lair * (1 - T), where Lair is the color of the air at infinite distance. The invariant: at d = 0 the object is unchanged, and at large d only Lair remains. Rayleigh scattering has a larger β in blue, so far mountains turn bluish. In a real atmosphere, density falls with altitude and S depends on the angle to the sun, so you integrate along the ray or sample precomputed tables.",
    "howItWorks": "1. Reconstruct the distance d in meters from the camera to the pixel using depth. 2. Compute T = exp(-β * d) per channel. With sea level Rayleigh β of (5.8, 13.6, 33.1) * 10⁻⁶ per meter and d = 10 km, T ≈ (0.94, 0.87, 0.72). 3. Compute final = color * T + Lair * (1 - T). A black rock picks up 6% of Lair in red, 13% in green and 28% in blue. 4. For a physical sky, Hillaire stores S and T in a 3D texture fitted to the view frustum (32 x 32 x 32 by default, covering 32 km) and applies it after lighting.",
    "problemsSolved": [
      "How do I make distant mountains actually look far away?",
      "How do I stop terrain on the horizon from looking cut out and pasted onto the sky?",
      "How do I make the color of the distant landscape follow the sunset?"
    ],
    "whenToUse": [
      "Outdoor scenes with kilometers of visibility, such as terrain, cities and flight",
      "Dynamic skies where horizon and geometry must change together",
      "When mountain scale must read without nearby references"
    ],
    "whenNotToUse": [
      "Interiors and scenes a few dozen meters deep, where clear air has no visible effect",
      "Local fog with its own shape and shadows, which calls for volumetric fog",
      "Technical visualization where colors must be read unchanged"
    ],
    "advantages": [
      "Conveys distance and scale with a few operations per pixel in the homogeneous model",
      "Ties geometry to the sky when both use the same atmosphere parameters",
      "A low resolution 3D table avoids full ray marching at every pixel"
    ],
    "limitations": [
      "The homogeneous model ignores density falloff with altitude and breaks when the camera climbs high",
      "Blending toward a fixed color misses the glow near the sun and the color change with view direction",
      "A 32 slice 3D table loses accuracy when the air is dense and the change happens close to the camera",
      "Applying the effect to sky pixels as well counts the atmosphere twice"
    ],
    "applications": [
      "Open world terrain",
      "Flight simulators",
      "Geographic and city visualization",
      "Film matte painting and compositing",
      "Landscape backdrops in games"
    ],
    "aiBasicPrompt": "Add aerial perspective to my shader. Inputs: linear surface color, distance in meters, per channel β and horizon air color. Output: color * T + airColor * (1 - T), with T = exp(-β * d), before tone mapping. Check: at d = 0 the color is unchanged and at very large d it equals the air color.",
    "aiAdvancedPrompt": "Implement aerial perspective from a physical atmosphere as a pass after lighting. Inputs: depth, camera matrices, sun direction, planet radius and Rayleigh and Mie coefficients per km or per meter, with the unit stated. Build a 3D texture fitted to the view frustum, 32 x 32 x 32 covering 32 km, with in-scattering in RGB and mean transmittance in A, integrating exponential density over altitude. Composite color * A + RGB in linear HDR and leave sky pixels untouched. Checks: zero depth leaves the color unchanged, transmittance never increases with distance and no seam shows at the horizon.",
    "aiCaveats": [
      "Check units: β in 1/m with distance in km is off by a factor of a thousand",
      "Use distance along the ray, not linear depth on the camera axis, which differs toward screen edges",
      "Composite in linear HDR color before tone mapping",
      "A single mean transmittance in the alpha channel loses the difference in attenuation between R, G and B"
    ]
  },
  "height-fog": {
    "summary": "Fog whose density depends on altitude: it grows linearly below a chosen top and drops to zero above it, filling valleys and leaving high ground clear.",
    "technicalExplanation": "Density is a function of height: rho(y) = k * max(H - y, 0), where H is the top of the layer and k is in 1/m² when y is in meters. What hides the pixel is the optical depth tau, the integral of rho along the segment from camera to surface, and transmittance is T = exp(-tau). Since y changes linearly along the ray and rho is piecewise linear, the integral has a closed form: tau = L * (F(d1) - F(d0)) / (d1 - d0), with d = H - y and F(d) = max(d, 0)² / 2. The cost per pixel is constant, with no ray marching. Here linear describes the density profile over height. The linear fog of older graphics APIs is a different thing: it interpolates the fog factor over distance.",
    "howItWorks": "1. Reconstruct the point position in world space. 2. Compute d0 = H - cameraY, d1 = H - pointY and the ray length L. 3. Take the average of max(d, 0) between d0 and d1; if d0 ≈ d1, use max(d0, 0). 4. Compute tau = k * average * L. 5. Blend: color = scene * T + fogColor * (1 - T). Example: H = 100 m, k = 0.00002, camera at 150 m, point at 50 m and L = 1000 m. The average is 12.5 m, tau = 0.25 and T ≈ 0.78, about 22% fog.",
    "problemsSolved": [
      "How do I keep mist in the valleys without washing out the mountain tops?",
      "How do I keep the fog below the camera once it climbs past the top, without rendering a volume?",
      "How do I add depth to a terrain without turning everything at one distance the same gray?"
    ],
    "whenToUse": [
      "A low mist layer with a clear top in large outdoor scenes",
      "A GPU budget that cannot afford volumetric fog",
      "Art direction that asks for a controllable height limit"
    ],
    "whenNotToUse": [
      "Fog with light shafts and shadows inside it: use volumetric fog",
      "Local fog banks with their own shape and motion",
      "Planetary-scale atmosphere, where density falls off exponentially with altitude"
    ],
    "advantages": [
      "Exact integral in a few operations per pixel",
      "No sampling noise or banding",
      "Layer top and density gain are easy to tune"
    ],
    "limitations": [
      "A peak above H stays clear only if the ray misses the layer: seen from the valley, it gets fogged",
      "Density grows without bound going down, so deep chasms saturate to a flat color",
      "The layer is flat and endless horizontally, with no relief or swirls",
      "Without dedicated handling, the sky (depth at the far plane) and transparent objects do not match the rest"
    ],
    "applications": [
      "Morning mist in open-world game valleys",
      "Pits and swamps in game levels",
      "Terrain and site model visualization that conveys altitude",
      "Stylized scenes with faded building bases"
    ],
    "aiBasicPrompt": "Add height fog with linear density: zero above height H and growing below it with gain k. Evaluate the analytic integral along the camera-to-fragment ray. Expose H, k and color. Acceptance: with the camera above H, a point also above H gets no fog.",
    "aiAdvancedPrompt": "Implement a height fog shader. Inputs: camera and fragment positions in world space (Y up, meters), H, k (1/m²) and a linear color. Density rho(y) = k * max(H - y, 0). Compute tau = L * average of max(H - y, 0) over the segment, in closed form with F(d) = max(d,0)²/2, and handle near-horizontal rays without dividing by zero. Output: mix(scene, color, 1 - exp(-tau)) before tone mapping. Define how the sky behaves. Acceptance: compare against a 1000-step numerical integration, with error below 0.001, including rays that cross H.",
    "aiCaveats": [
      "Using view-space height makes the fog rotate with the camera",
      "Using Z depth instead of ray length makes the fog change toward screen edges",
      "Sampling density only at the fragment is wrong when the ray enters or leaves the layer",
      "k depends on scene units: switching from meters to centimeters means dividing k by 10000"
    ]
  },
  "exponential-height-fog": {
    "summary": "Fog whose density falls off exponentially with height. Its integral along the view ray has a closed form, so each pixel costs a few operations and needs no ray marching.",
    "technicalExplanation": "Density is d(y) = a·e^(-b·y): a is the density at y = 0 and b is the falloff per unit of height. For a ray with origin o, unit direction r and length t, the optical depth is the integral of d along it: tau = a·e^(-b·o.y)·(1 - e^(-b·r.y·t)) / (b·r.y). Transmittance is T = e^(-tau) and the final color is scene·T + fogColor·(1 - T). As r.y approaches 0 the expression becomes a·e^(-b·o.y)·t, and code must handle that limit to avoid dividing by zero. It holds for a medium of constant color, with no shadows and no horizontal variation. The cost is fixed, whatever the distance.",
    "howItWorks": "1) Rebuild the pixel's world position from depth. 2) Get the ray from the camera to it: t and r. 3) Evaluate tau with the closed form. 4) Blend scene color with fog color using T = e^(-tau). Example: a = 0.02 per meter, b = 0.1 per meter, camera 10 m up, ground point 200 m away (r.y = -0.05). Density at the camera is 0.00736, the height factor is 1.718 and tau ≈ 2.53. T ≈ 0.08, so the pixel is 92% fog. A level 200 m ray at 10 m would give tau ≈ 1.47 and 77%.",
    "problemsSolved": [
      "How do I make fog pool in the valleys while the peaks stay visible?",
      "How can fog change smoothly as the camera climbs or descends, without marching the ray?"
    ],
    "whenToUse": [
      "Outdoor scenes with varied terrain seen over long distances",
      "A tight GPU budget that cannot afford volumetric fog",
      "A global fog base underneath a local volumetric effect"
    ],
    "whenNotToUse": [
      "When the fog must receive shadows or light shafts",
      "Smoke, fog banks or volumes with their own shape and motion",
      "Planets seen from far away, where height is radial instead of the y axis"
    ],
    "advantages": [
      "Constant cost per pixel, with no sampling and no noise",
      "Direct control through two parameters: base density and height falloff",
      "Works as a post-processing pass or inside the material shader"
    ],
    "limitations": [
      "Far below the reference height with a large b, e^(-b·y) overflows 32-bit float; clamp the exponent",
      "a and b depend on world units: going from meters to centimeters means dividing both by 100",
      "Transparent surfaces are missing from the depth buffer and must apply fog in their own shader",
      "Sky pixels have no finite distance and need a maximum t or separate handling"
    ],
    "applications": [
      "Misty valleys in open-world games",
      "A low fog layer over water or swamps",
      "Atmospheric depth in web terrain viewers",
      "The Exponential Height Fog component in Unreal Engine"
    ],
    "aiBasicPrompt": "Implement exponential height fog in a fragment shader. Inputs: fragment world position, camera position, density a, falloff b and fog color. Use the analytic integral along the ray. Acceptance: a horizontal ray produces no NaN and the fog is denser near the ground.",
    "aiAdvancedPrompt": "Write an exponential height fog post-processing pass with y up. Inputs: linear HDR color, depth buffer, inverse view-projection matrix, a (1/m), b (1/m), reference y, start distance, max opacity and color. Compute tau from the closed-form integral of a·e^(-b·(y - yRef)) along the ray, use the series limit when |b·Δy| < 1e-4, clamp the exponent and apply T = e^(-tau) before tone mapping. Acceptance: T differs by less than 1e-3 from a 2000-step numerical march.",
    "aiCaveats": [
      "Agents often use tau itself as the blend factor; the correct one is 1 - e^(-tau)",
      "Check the project's up axis: y up in Three.js, z up in Unreal",
      "The integral needs a normalized direction when t is a distance; with an unnormalized vector, t runs from 0 to 1 and the length enters only once",
      "Apply fog in linear space, before tone mapping and sRGB conversion"
    ]
  },
  "volumetric-fog": {
    "summary": "Fog treated as a participating medium: along each view ray, scene light is attenuated and light from the sources is scattered toward the camera.",
    "technicalExplanation": "Foggy air is a participating medium with absorption σa and scattering σs coefficients, per unit distance. Extinction is σt = σa + σs. Transmittance is T = exp(-∫σt ds) (Beer-Lambert). The final color is L = T·L_surface + ∫T(s)·σs·Σ p(θ)·V·L_light ds, where V is light visibility (shadow) and p is the phase function. Henyey-Greenstein, p = (1-g²) / (4π·(1+g²-2g·cosθ)^1.5), takes θ between the light's travel direction and the direction to the camera: g > 0 favors forward scattering and produces halos when you look toward a light. Real-time models usually keep single scattering only. Cost grows with rays × steps × lights.",
    "howItWorks": "1) For each pixel, clip the ray at the surface depth. 2) Split the segment into steps. 3) At each sample, read density and derive σs and σt. 4) Add up each light, weighted by shadow and phase, to get S = σs·p·V·L. 5) Integrate the step: Ts = exp(-σt·d) and Sint = (S - S·Ts)/σt. 6) Accumulate color += T·Sint, then T *= Ts. 7) Composite color + T·surface. Example: σt = 0.05/m and a 10 m step give Ts ≈ 0.607; after two steps, T ≈ 0.368.",
    "problemsSolved": [
      "How do I make a spotlight beam visible in the air?",
      "How do I show bands of light and shadow when sunlight comes through a window or between trees?",
      "How do I make fog take on the color of each nearby lamp?"
    ],
    "whenToUse": [
      "Scenes where lights and shadows must be visible in the air, such as dusty rooms, forests and night streets.",
      "Fog with varying density, such as low smoke or mist banks.",
      "When the GPU budget allows several samples per ray or per cell."
    ],
    "whenNotToUse": [
      "Distant uniform fog, which an analytic distance or height formula handles far more cheaply.",
      "Weak hardware with little fill-rate headroom.",
      "When you only want rays around a sun that is visible on screen."
    ],
    "advantages": [
      "Fog responds to the position, color and shadows of lights.",
      "Density, scattering color and anisotropy are controls with physical meaning.",
      "Transmittance composites consistently with surfaces at any depth."
    ],
    "limitations": [
      "Too few steps cause banding; jitter trades the bands for noise, which needs spatial or temporal filtering.",
      "Single scattering ignores light that bounces several times, so dense fog looks too dark.",
      "σ is per unit distance: rescaling the scene without adjusting coefficients changes opacity.",
      "Reduced-resolution rendering bleeds across edges without depth-aware upsampling."
    ],
    "applications": [
      "Flashlight and headlight beams in games",
      "Stage lighting and virtual concerts",
      "Interiors with light coming through windows",
      "Horror and exploration environments",
      "Architectural visualization with atmosphere"
    ],
    "aiBasicPrompt": "Add volumetric fog to my scene: march each ray up to the surface depth, use Beer-Lambert for transmittance and add light from one shadowed source. Expose density, color and step count. With density 0, the image must match the original.",
    "aiAdvancedPrompt": "Implement a volumetric fog pass. Inputs: depth, scene color, camera matrices, shadow map and lights. Parameters: σs, σa (per world unit), Henyey-Greenstein g, step count and max distance. Reconstruct the ray in world space, jitter per pixel, integrate each step with (S - S·Ts)/σt and composite color = inScatter + T·scene. Output: texture with in-scattering in RGB and transmittance in A. Checks: σ = 0 leaves the image unchanged; a homogeneous medium at distance d gives T = exp(-σt·d); occluders cast shadow shafts in the air.",
    "aiCaveats": [
      "Using nonlinear depth or view-space Z as the ray length gives wrong transmittance toward screen edges.",
      "When σt = 0, (S - S·Ts)/σt divides by zero; clamp σt to a minimum.",
      "Check the sign of cosθ in the phase function: if flipped, the halo shows up with the light behind you.",
      "Compositing on gamma-encoded color or after tone mapping distorts the blend; do it in linear HDR."
    ]
  },
  "froxel-fog": {
    "summary": "Volumetric fog computed on a 3D grid aligned to the camera frustum (froxels): in-scattered light is evaluated per cell and accumulated along depth.",
    "technicalExplanation": "A froxel is a frustum-shaped voxel: x and y follow the screen, z splits depth. Each cell holds scattering σs, extinction σt and the light scattered toward the camera, including shadows and the phase function. Slices are usually exponential, z(k) = near·(far/near)^(k/N), to spend resolution close to the viewer. One pass accumulates, front to back, the light L and the transmittance T = exp(-∫σt ds). The final pixel is color = scene·T + L, reading the volume at that pixel's depth. Cost follows the froxel and light counts far more than screen resolution: 160×90×64 is 921,600 cells, about 7 MiB per RGBA16F texture.",
    "howItWorks": "1) Write the medium's density, color and emission into a 3D texture from a compute shader. 2) For every froxel, sum into S, per light: intensity × shadow map visibility × phase function × σs. 3) Blend with last frame's reprojected volume to reduce noise. 4) March each column in z: a slice of thickness d adds T·(S - S·exp(-σt·d))/σt, then T is multiplied by exp(-σt·d). 5) Sample the volume while shading the scene. E.g. near 0.5 m, far 128 m, N = 64: slice 32 starts at 8 m.",
    "problemsSolved": [
      "How do I get light shafts and shadows to show up inside fog in real time?",
      "How can many lights illuminate fog without a long ray march in every pixel?",
      "How do I apply the same fog to both opaque and transparent objects?"
    ],
    "whenToUse": [
      "Fog, dust or smoke of varying density lit by several local lights",
      "Scenes where transparencies and particles must receive the same fog as opaque surfaces",
      "Renderers with compute shaders and writable 3D textures, such as WebGPU"
    ],
    "whenNotToUse": [
      "Uniform or height-only fog without shadows: the analytic formula is cheaper",
      "Clouds and sharp-edged shapes: the grid is too coarse and they need a dedicated ray march",
      "Hardware with no memory or bandwidth budget for per-frame 3D textures"
    ],
    "advantages": [
      "Lighting cost is decoupled from screen resolution",
      "A single 3D lookup fogs any surface or particle",
      "Merges many lights, shadows and density volumes into one buffer"
    ],
    "limitations": [
      "Low resolution causes light leaking at thin edges and loses shadow detail",
      "Temporal accumulation leaves trails when lights or volumes move fast",
      "Range ends at the volume; distant fog needs another method",
      "Far slices are thick: with near 0.5 m, far 128 m and 64 slices, the last one is about 10.6 m"
    ],
    "applications": [
      "Volumetric fog in games",
      "Light shafts in dusty interiors",
      "Local smoke defined by density volumes",
      "Dense atmosphere in forests and caves"
    ],
    "aiBasicPrompt": "Implement froxel fog in WebGPU: a 160×90×64 frustum-aligned grid, exponential slices, one directional light with a shadow map. Input: camera, density and light. Output: a light and transmittance volume applied to the scene. Check: visible shafts behind an occluder.",
    "aiAdvancedPrompt": "Implement froxel fog with compute shaders. Inputs: current and previous matrices, fog near and far, shadow maps, light list, σs, σa and Henyey-Greenstein g. Passes: density, per-froxel scattering with z jitter, temporal reprojection with a configurable weight and rejection outside the volume, analytic front-to-back integration per slice. Output: a 3D texture with light (rgb) and transmittance (a); composite scene·T + L. Check: in a homogeneous unshadowed medium, the last texel matches (S/σt)·(1-exp(-σt·D)), D = far - near, within 1%.",
    "aiCaveats": [
      "Linear view-space depth differs from distance along the ray; toward the screen edges, scale slice thickness by the ray length",
      "Writing and reading must use the same slice function and its inverse, or the fog slides in depth",
      "σs and σt are per unit of distance; changing scene scale changes apparent density",
      "Reprojection needs the previous frame matrix and must discard samples outside the volume"
    ]
  },
  "god-rays": {
    "summary": "A technique that draws visible beams of light between occluders, using a screen-space radial blur or a ray march that samples the shadow map.",
    "technicalExplanation": "A shaft is light scattered by the medium toward the camera and carved by shadow. With ray marching, each pixel integrates L = Σ T(t) · σs · p(θ) · V(x) · Li · Δt, where T = exp(-σt·t) is transmittance, σs the scattering coefficient, p the phase function and V the visibility read from the shadow map. Cost is pixels × steps. The screen-space approximation ignores the volume: it smears an occlusion mask toward the light's projected position and sums samples with geometric decay, L = exposure · Σ decay^i · weight · sample_i. It is cheap but only knows what is in the frame.",
    "howItWorks": "Radial blur: 1) render the light source bright and the occluders black, preferably at reduced resolution; 2) project the light to screen coordinates; 3) at each pixel, take N steps toward it, summing samples; 4) add the result to the scene. Example with decay 0.5, weight 1, exposure 0.4 and samples 1, 0, 1, 1: (1 + 0 + 0.25 + 0.125) · 0.4 = 0.55. Ray march: walk from the camera to the scene depth, test each point against the shadow map and accumulate visible light attenuated by transmittance.",
    "problemsSolved": [
      "How do I get beams of light through windows, foliage or cracks in real time?",
      "How do I show there is dust or haze in the air of a scene lit by a strong light?"
    ],
    "whenToUse": [
      "A strong sun or lamp is in frame behind trees, windows or ruins (radial blur).",
      "Shafts must exist with the light off screen or to the side (shadow-mapped ray march).",
      "Dusty interiors or fog where a beam guides the player's eye."
    ],
    "whenNotToUse": [
      "The scene already has shadowed volumetric fog: shafts come out of it, and a second pass would count the light twice.",
      "The art direction calls for clean air with no participating medium.",
      "The GPU budget has no room for an extra full-screen pass."
    ],
    "advantages": [
      "Once the mask exists, the radial blur does not depend on scene geometry.",
      "The ray march respects 3D shadows, including off-frame occluders covered by the shadow map.",
      "Both work well at reduced resolution."
    ],
    "limitations": [
      "With radial blur, shafts vanish or pop when the light leaves the screen, and its projected position goes to infinity when the light is perpendicular to the view.",
      "Occluders crossing the screen edge make shafts flicker because samples fall outside the image.",
      "Background shafts can bleed over foreground objects in the radial blur.",
      "In the ray march, too few steps cause banding; jitter turns bands into noise that needs filtering."
    ],
    "applications": [
      "Sunsets through trees in games.",
      "Window light in churches, warehouses and dungeons.",
      "Flashlight and spotlight beams in smoke.",
      "Underwater scenes lit from the surface."
    ],
    "aiBasicPrompt": "Implement god rays as a post-process: take the scene and the light position in UV; build an occlusion mask and a radial blur with samples, density, weight, decay and exposure. Acceptance: an occluder in front of the light produces dark streaks that point at it.",
    "aiAdvancedPrompt": "Implement ray-marched light shafts at half resolution. Inputs: depth, camera matrices, the directional light's shadow map, σs, σt, Henyey-Greenstein g and step count. For each pixel, rebuild the ray in world space, clip it at scene depth, jitter the start, read visibility from the shadow map and accumulate with transmittance exp(-σt·t). Use a depth-aware upsample. Acceptance: σs = 0 leaves the image unchanged; doubling the steps changes mean brightness by under 5%; shafts persist with the light off screen.",
    "aiCaveats": [
      "Do not mix UV, pixels and NDC when projecting the light, and handle a light behind the camera, where the projection flips.",
      "Keep distances and σ in the same world unit; rescaling the scene changes apparent density.",
      "Add the effect in a linear HDR buffer, before tone mapping.",
      "Dispose and recreate render targets on resize to avoid leaking GPU memory."
    ]
  },
  "crepuscular-rays": {
    "summary": "Beams of light and shadow that seem to spread from a Sun hidden by clouds or mountains. The rays are nearly parallel, and perspective makes them appear to converge.",
    "technicalExplanation": "Sunlight reaches Earth as nearly parallel rays. Clouds or terrain block part of it and leave lit and shadowed columns of air. You see the difference because air, droplets and dust scatter light inside the lit columns. Parallel lines in 3D project to lines that meet at a vanishing point. For these rays, that point is the Sun's position in the image: with Sun direction s = (x, y, z) and focal length f, it sits at (f·x/z, f·y/z), measured from the image center and with z > 0. On the opposite side of the sky, the same shadows converge toward the antisolar point and are called anticrepuscular rays. Beams near the Sun are usually stronger because aerosols scatter strongly in the forward direction.",
    "howItWorks": "1. A cloud with gaps lets part of the direct light through. 2. Each gap defines a prism of lit air stretched along the Sun direction. 3. Particles in that volume redirect light to the observer, while shadowed air sends less. 4. Perspective projection fans the beams out from the Sun. Example: camera looking down +z, f = 1000 px and Sun direction (0.3, 0.2, 1). The vanishing point is (300, 200). A ray through (2, 0, 10) appears at (200, 0). Following it toward the Sun, at z = 100 it appears at (290, 180), and at z = 1000 at (299, 198).",
    "problemsSolved": [
      "Why do sunbeams fan out from behind a cloud if the Sun is so far away?",
      "How do I orient light shafts in a scene so they agree with the Sun position?",
      "What are those bands converging on the horizon opposite the sunset?"
    ],
    "whenToUse": [
      "Sunrise or sunset scenes with clouds or mountains covering part of the Sun",
      "Hazy, dusty or humid air where a visible volume of light makes sense",
      "Compositions where the beams should lead the eye to the source"
    ],
    "whenNotToUse": [
      "A sky with nothing to cast shadows, since there is no contrast to form beams",
      "Scenes without a participating medium, such as the vacuum of space",
      "A tight GPU budget where a sky gradient already conveys the time of day"
    ],
    "advantages": [
      "They reveal the Sun direction even when the disk is hidden",
      "They give the atmosphere a sense of depth and scale",
      "In real time, a screen-space approximation reuses the rendered image"
    ],
    "limitations": [
      "The effect needs contrast: thick uniform fog with heavy multiple scattering washes the beams out",
      "The screen-space radial approximation fails when the Sun leaves the frame or is behind the camera",
      "Too few samples in the blur or ray march cause banding and flicker",
      "Anticrepuscular rays are fainter and can vanish under aggressive tone mapping"
    ],
    "applications": [
      "Skies in open-world games",
      "Landscape photography and painting",
      "Lighting previsualization for film and architecture",
      "Teaching perspective and atmospheric optics"
    ],
    "aiBasicPrompt": "Add crepuscular rays to the sunset scene. Input: rendered image, occlusion mask and Sun position in UV. Output: image with the beams added. Acceptance: beams point at the projected Sun and disappear when the mask blocks all the light.",
    "aiAdvancedPrompt": "Implement crepuscular rays as a post-process. Inputs: HDR color, depth and world-space Sun direction. Project the direction with w = 0 through the view-projection matrix and disable the effect when w <= 0. Build a half-resolution mask (visible sky = light, geometry = black). Accumulate samples along the pixel-to-Sun segment with configurable sample count, density, decay, weight and exposure. Add the result before tone mapping. Acceptance: beams converge at the vanishing point within 2 px and intensity fades to zero without a jump as the Sun leaves the screen.",
    "aiCaveats": [
      "The Sun is a direction: project it with w = 0 and check the sign of w, or the rays show up mirrored",
      "Do not tilt the rays in 3D to fake the fan; the perspective camera already does it",
      "The UV Y-axis convention differs between APIs and can flip the blur center",
      "Adding the beams after tone mapping clips the highlights"
    ]
  },
  "volumetric-clouds": {
    "summary": "Clouds computed by ray marching a 3D density field, with light attenuated inside the volume, self-shadowing and shapes generated from noise.",
    "technicalExplanation": "A cloud is a participating medium: each point has a density that sets the extinction coefficient σt (1/m). The fraction of light crossing a segment is T = exp(-∫σt ds), the Beer-Lambert law, and transmittances of consecutive segments multiply. At each sample, a second march toward the sun measures shadowing, and a phase function (Henyey-Greenstein) tells how much light turns toward the camera. Extinction alone looks too dark, so games approximate multiple scattering. The Beer-powder term, exp(-d)·(1 - exp(-2d)), mimics the dark edges seen from the sun side. Cost grows with pixels × view steps × light samples.",
    "howItWorks": "1. Intersect the camera ray with the cloud layer. 2. Take long steps with a cheap density until you hit cloud, step back and refine. 3. Density comes from 3D Perlin-Worley noise, shaped by coverage and height and eroded with Worley. 4. At each dense sample, march a few steps toward the sun. 5. Add light × current T, then multiply T by exp(-σt·Δs). 6. Stop when T is near zero. Example: σt = 0.05/m and a 20 m step give exp(-1) ≈ 0.368 per step. After 3 steps, T ≈ 0.050 and opacity is 0.950.",
    "problemsSolved": [
      "How do I make clouds the camera can fly through instead of a picture painted on the sky?",
      "How do I make clouds change color and shading as the sun moves?"
    ],
    "whenToUse": [
      "Dynamic skies with a day-night cycle or changing weather.",
      "Flight or a camera that gets close to and enters the clouds.",
      "A GPU with room for a ray marching pass and temporal accumulation."
    ],
    "whenNotToUse": [
      "A fixed sky seen from the ground, where a skybox or HDRI does it with one texture read.",
      "Weak mobile hardware with no budget for dozens of 3D texture samples per pixel."
    ],
    "advantages": [
      "Parallax, lighting and coverage change in real time.",
      "A few tiling noise textures produce many cloud shapes.",
      "The same density can drive cloud shadows on the ground."
    ],
    "limitations": [
      "Long steps cause banding and miss thin wisps. Jitter trades bands for noise, which needs temporal filtering.",
      "Temporal reprojection leaves trails with wind, fast cameras or geometry in front of the clouds.",
      "At planet scale, float32 coordinates in meters lose precision and the noise jitters far from the origin.",
      "Multiple scattering approximations and Beer-powder are visual fits and do not conserve energy."
    ],
    "applications": [
      "Open-world game skies.",
      "Flight simulators.",
      "Weather tools and lighting previsualization.",
      "WebGL and WebGPU atmosphere demos."
    ],
    "aiBasicPrompt": "Write a volumetric cloud shader in WebGL 2: ray march a layer between two altitudes, density from 3D noise, shadowing by marching toward the sun, and Beer-Lambert. Expose coverage, density and sun direction. Check: coverage 0 shows only the sky.",
    "aiAdvancedPrompt": "Implement volumetric clouds. Inputs: camera ray, scene depth, sun, 3D Perlin-Worley (shape) and Worley (detail) textures, coverage map. Output: scattered light and transmittance. Use adaptive stepping, a few light samples in a cone, Henyey-Greenstein, Beer-powder that depends on the angle to the sun, analytic per-step integration, blue noise jitter, reduced-resolution temporal reprojection and early exit when T < 0.01. Check: doubling the step count barely changes the image and geometry occludes the clouds.",
    "aiCaveats": [
      "Keep σt in 1/m and step length in meters. Mixed units make the cloud transparent or black.",
      "Use the analytic per-step integral. With a plain sum, brightness changes with step size whether T is updated before or after adding the light.",
      "Clamp the march to scene depth, or clouds draw over mountains.",
      "Release history render targets and 3D textures on resize or scene disposal."
    ]
  },
  "cloud-shadows": {
    "summary": "Attenuates direct sunlight by cloud transmittance, stored in a 2D map projected onto the scene, producing patches of shade that drift with the wind.",
    "technicalExplanation": "Every point in the scene receives direct sunlight multiplied by the transmittance T = exp(-τ), where τ is the optical depth of the clouds along the path to the sun. Instead of marching a ray per pixel, T is computed into a 2D map aligned with the sun direction, or a scrolling noise texture is used as the directional light cookie. A point P looks up the map where the ray P + L·d crosses the layer: d = (h - P.y) / L.y, with L the unit vector toward the sun and h the layer altitude. For a flat layer the slanted path gives τ = τ_vertical / L.y, so a low sun lengthens the offset and darkens the shadow. The shadow attenuates only the direct solar term. Sky light stays, otherwise shaded areas turn black. The cost at the surface is one texture read.",
    "howItWorks": "1. Produce cloud density: a tileable noise texture or the same volume used for the visible clouds. 2. Store transmittance or optical depth as seen by the sun in the map. 3. In the shader, move the point along L up to height h and subtract the wind offset. 4. Read the map and multiply the direct sunlight. Example: clouds at 1000 m and the sun at 30° (L.y = 0.5). The ray travels d = 2000 m and the shadow lands 1732 m to the side of the cloud. With vertical τ = 1, the slanted path gives τ = 2 and T ≈ 0.135. With a 10 m/s wind, the pattern moves 600 m in one minute.",
    "problemsSolved": [
      "How do I make patches of shade cross the terrain as clouds move?",
      "How can I break up the flat lighting of a large landscape without rendering clouds as geometry into a shadow map?"
    ],
    "whenToUse": [
      "Wide outdoor scenes with terrain, vegetation or cities seen from afar",
      "Skies with dynamic clouds whose shadows must match what is visible overhead",
      "Weather that changes cloud coverage during play"
    ],
    "whenNotToUse": [
      "Interiors or small scenes where direct sun barely shows",
      "A static, fully overcast sky, where lowering sun intensity is enough"
    ],
    "advantages": [
      "Costs one texture read per shaded point",
      "The same map serves surfaces, particles and volumetric effects",
      "Covers distances that geometry shadow maps handle poorly"
    ],
    "limitations": [
      "A 2D map knows nothing about receiver height: aircraft above the clouds get shadowed unless the shader tests altitude",
      "With the sun near the horizon, d grows with 1/L.y, the projection stretches and the map loses resolution",
      "A large coverage area on a small texture blurs edges; tiling shows when seen from high up",
      "A planar projection ignores planet curvature"
    ],
    "applications": [
      "Open world games with day cycle and weather",
      "Flight simulators and terrain visualization",
      "Outdoor landscape and architecture rendering",
      "Particle lighting under cloudy skies"
    ],
    "aiBasicPrompt": "Add cloud shadows to the sunlight in my scene. Input: point position, sun direction and a tileable noise texture. Output: a 0 to 1 factor that multiplies only direct sunlight. Scroll the pattern with a wind vector in m/s. Acceptance: ambient light is unchanged and the patches travel in the wind direction.",
    "aiAdvancedPrompt": "Implement cloud shadows with a cloud shadow map used as a cookie texture on the directional light. Inputs: world position in meters, direction L toward the sun, layer altitude h, tileable optical depth map, tile size in meters, wind in m/s, time and opacity. Project the point with d = (h - P.y) / L.y, compute T = exp(-τ/L.y) and apply it to direct sun only. Return 1 above the layer and fade the effect as L.y approaches 0. Acceptance: with h = 1000 and the sun at 30°, the shadow lands 1732 m beside the cloud; the visible sky and the shadow use the same wind.",
    "aiCaveats": [
      "Do not multiply ambient light or the final pixel color by the transmittance",
      "Keep position, altitude, tile size and wind in the same unit and world space; a floating origin requires compensating the UV offset",
      "Handle a sun at the horizon before dividing by L.y to avoid infinite UVs",
      "If the map was already computed along the sun direction, do not apply the 1/L.y factor again"
    ]
  },
  "sky-dome": {
    "summary": "A dome-shaped shell centered on the camera that shows sky gradient, clouds and celestial bodies by view direction, always behind the rest of the scene.",
    "technicalExplanation": "The sky is so far away that only the view direction matters. Color is a function C(d), with d a unit vector in world space. The dome is the shell that yields one d per pixel: it follows the camera position but not its rotation, so there is no parallax. d.y gives elevation (0 at the horizon, 1 at the zenith) and drives the gradient, for example color = mix(horizon, zenith, pow(max(d.y,0), k)). For an equirectangular panorama, u = atan2(d.z, d.x)/(2π) + 0.5 and v = asin(d.y)/π + 0.5. The radius does not change the image as long as the shell stays between near and far. To sit behind everything, the vertex shader sets gl_Position = clip.xyww, giving depth 1.0, with a LEQUAL test and depth writes off.",
    "howItWorks": "1. Build a sphere or hemisphere seen from inside. 2. Every frame, center it on the camera, or strip the translation from the view matrix. 3. Pass the local vertex direction to the fragment shader and normalize it there. 4. Compute the gradient from elevation d.y. With horizon 0.8, zenith 0.2 (one channel), k = 0.5 and d.y = 0.25: t = 0.5 and the color is 0.5. 5. Add the sun disc where dot(d, sunDir) exceeds the cosine of its angular radius. 6. Blend clouds by alpha. 7. Draw after opaque geometry so the depth test rejects covered sky.",
    "problemsSolved": [
      "How do I fill the background of an open world without modeling miles of sky?",
      "How do I keep the sun and horizon in place while the player walks?",
      "How do I shift sky colors from day to night without swapping images?"
    ],
    "whenToUse": [
      "Outdoor scenes with visible sky and a free camera",
      "Sky with gradient, sun and clouds driven by runtime parameters",
      "Panoramas where only the upper hemisphere shows"
    ],
    "whenNotToUse": [
      "Indoor scenes where the sky is never seen",
      "Clouds the camera must fly through, which call for volumetric clouds",
      "Nearby mountains or buildings that need parallax"
    ],
    "advantages": [
      "Almost no geometry cost",
      "Gradient and celestial bodies come from a direction, with no texture",
      "Cloud, star and sun layers can be animated separately"
    ],
    "limitations": [
      "No parallax or depth: nothing on the dome can be walked around",
      "Equirectangular textures crowd texels at the poles and can show a seam where u jumps from 1 to 0",
      "A hemisphere cut at the horizon leaves a gap when the camera climbs and looks down",
      "Dark gradients on an 8-bit target show banding without dithering"
    ],
    "applications": [
      "Open-world game skies",
      "Day and night cycles",
      "Flight and driving simulators",
      "Exterior architectural visualization"
    ],
    "aiBasicPrompt": "Create a shader sky dome: a sphere seen from inside, centered on the camera, with a gradient from horizonColor to zenithColor by the elevation of the normalized direction. Draw it behind the scene without writing depth. Check: walking 1000 units does not change the sky on screen.",
    "aiAdvancedPrompt": "Implement a procedural sky dome. Inputs: horizonColor, zenithColor and groundColor in linear space, exponent k, unit world-space sunDir, sun angular radius in radians and an optional cloud texture. Output: HDR color before tone mapping. Use the world direction normalized in the fragment shader, with no camera translation. Force depth to the far plane (z = w), with a LEQUAL test and depth writes off; adapt this if the project uses reversed-Z. Apply dithering if the target is 8-bit. Checks: no change when the camera translates, sun fixed in the world when it rotates, and no sky pixel over opaque objects.",
    "aiCaveats": [
      "Computing the direction from world position without subtracting the camera position makes the horizon move",
      "Interpolating vertex-normalized directions distorts the gradient: normalize in the fragment shader",
      "With reversed-Z the far plane is 0, so the z = w trick puts the sky in front of everything",
      "Applying scene fog to the dome using its radius paints the whole sky in fog color"
    ]
  },
  "star-field": {
    "summary": "Draws the night sky from a star catalog: real positions, brightness and color, rotating with place and time, with the Milky Way in a separate texture.",
    "technicalExplanation": "Each star is a point at infinite distance, so only its direction matters. The catalog gives right ascension α and declination δ, and the unit vector is (cos δ cos α, cos δ sin α, sin δ). A single rotation, driven by local sidereal time and latitude, brings the whole sky into the observer frame. Sidereal time advances about 360.986° per solar day. Magnitude is logarithmic and inverted: relative flux = 10^(-0.4·m), so 5 magnitudes are a factor of 100. Color comes from the B-V index or temperature. The Milky Way and nebulae are diffuse light and go in as a map with the bright stars removed. The cost is one vertex per star: the Bright Star Catalogue has about 9 thousand entries, down to magnitude 6.5.",
    "howItWorks": "At load time, turn each α and δ into a unit vector and each magnitude into a linear intensity. Every frame, compute sidereal time: GMST in degrees ≈ 280.4606 + 360.985647·D, with D in days since J2000.0, then add east longitude. Build the rotation from that angle and the latitude. Draw the points behind the scene, ignoring camera translation, with additive blending, and discard what falls below the horizon. Example: Sirius (α 101.29°, δ -16.72°) seen from Tokyo on 2000-01-01 at 12:00 UT1 sits 24.7° high.",
    "problemsSolved": [
      "How do I show constellations in the right place for a city, date and time?",
      "How do I make the night sky rotate believably without painting a texture for every moment?",
      "Why do my random stars all look alike and flat?"
    ],
    "whenToUse": [
      "Day and night cycles where place and date matter",
      "Planetariums, astronomy apps and educational visualization",
      "Night scenes where the user can narrow the field of view and a texture would blur"
    ],
    "whenNotToUse": [
      "Stylized or alien skies, where procedural noise is enough",
      "Urban scenes with heavy light pollution, where almost no star shows",
      "A distant backdrop always seen at low resolution, where a cubemap is simpler"
    ],
    "advantages": [
      "Recognizable constellations that match date and place",
      "Points stay sharp at any field of view",
      "A few thousand vertices and one draw call cover the naked-eye sky"
    ],
    "limitations": [
      "Stars smaller than a pixel flicker when the camera moves; they need a minimum size with adjusted intensity",
      "Brightness spans more than a thousandfold, so without HDR and tone mapping faint stars vanish or bright ones clip",
      "J2000.0 coordinates without precession correction drift about 0.36° in 26 years",
      "The catalog has no planets or Moon, which need their own ephemerides"
    ],
    "applications": [
      "Interactive planetariums and sky atlases",
      "Open-world games with a day and night cycle",
      "Flight and marine navigation simulators",
      "Previsualization of night locations for film"
    ],
    "aiBasicPrompt": "Create a WebGL star field from an array of {raDeg, decDeg, mag}. Inputs: latitude, east longitude and UTC date. Output: points rotated by local sidereal time, with flux 10^(-0.4·mag). Check: the celestial pole sits at an altitude equal to the latitude.",
    "aiAdvancedPrompt": "Implement a night sky with the Yale Bright Star Catalogue. Preprocess α, δ, V magnitude and B-V into a buffer (unit vector, linear flux, color). Parameters: latitude, east longitude, UT1 instant, exposure and minimum point size in pixels. Compute GMST from J2000.0 and apply a single rotation matrix in the vertex shader, ignoring camera translation. Use additive blending into an HDR target, attenuate near the horizon through the atmosphere and draw the Milky Way as a map without bright stars. Check: the altitude of Sirius in Tokyo, 2000-01-01 12:00 UT1, is 24.7° ± 0.2°, and the integrated brightness of each star does not change with resolution.",
    "aiCaveats": [
      "Check units: right ascension often comes in hours (1 h = 15°) and trigonometric functions expect radians",
      "Verify the longitude sign and the mapping from equatorial axes to the engine's Y-up; a flipped longitude rotates the sky to the wrong hour, and a swapped axis mirrors it",
      "Compute the Julian Date in double on the CPU; in float32 in the shader the resolution drops to 0.25 day and the sky jumps about 90°",
      "Do not scale flux by point size alone without normalizing by area, or brightness comes out wrong"
    ]
  },
  "moonlight": {
    "summary": "Sunlight reflected by the Moon: a faint directional light, slightly warmer than sunlight. The bluish look of night comes from perception and is applied in tone mapping.",
    "technicalExplanation": "Moonlight is sunlight reflected by a dark surface, with a mean albedo of roughly 7% to 14% depending on the definition, that reflects more red than blue. Physically it is a bit warmer than sunlight. A full Moon delivers about 0.05 to 0.3 lux on the ground, hundreds of thousands of times less than the Sun, and brightness drops sharply away from full phase. On a diffuse surface, L = E * albedo / π: with 0.1 lux and albedo 0.18, L ≈ 0.0057 cd/m². At that level rods dominate, color nearly vanishes and peak sensitivity moves to shorter wavelengths (the Purkinje effect). A display is far brighter than the scene, so the renderer has to simulate that perception.",
    "howItWorks": "1. Point a directional light along the Moon direction (a disk about 0.5° wide) and scale its intensity by phase. 2. Render in linear HDR with the physical light color, with no blue tint. 3. Compute photopic luminance Y and scotopic luminance V per pixel. 4. Get s in [0, 1] from a smooth transition over log10(Y), from -2 to 0.6. 5. Blend: chromaticity = (1-s)*(0.25, 0.25) + s*original and luminance = 0.4468*(1-s)*V + s*Y. 6. Apply exposure and tone mapping. Example: Y = 0.04 cd/m² gives s ≈ 0.136, so the color is almost fully shifted toward blue.",
    "problemsSolved": [
      "How do I make a scene look moonlit without looking like daytime painted blue?",
      "Why does my physically correct night render come out warm, saturated and like late afternoon?"
    ],
    "whenToUse": [
      "Day and night cycles in outdoor scenes with a physical sky.",
      "Night scenes where the Moon is the main light source and shadows need a clear direction."
    ],
    "whenNotToUse": [
      "Urban or indoor settings where artificial light exceeds moonlight by orders of magnitude.",
      "Radiometric visualization or sensor data, where a perceptual shift would falsify values."
    ],
    "advantages": [
      "Reuses the same directional light and shadow path as the Sun.",
      "Keeping physics and perception apart lets you change exposure without relighting.",
      "Lamps and fire keep their warm color because the blend depends on pixel luminance."
    ],
    "limitations": [
      "There is no single accepted mesopic photometry for imaging: the s curve and the blue point (0.25, 0.25) in Jensen's model are empirical, the latter taken from paintings.",
      "Real illuminance with daytime exposure gives a black frame; unbounded auto exposure turns night into day.",
      "Dark gradients band on 8-bit output without dithering.",
      "The color shift does not reproduce loss of visual acuity or dark adaptation over time."
    ],
    "applications": [
      "Open world games with day and night cycles.",
      "Previsualization of night scenes in film and animation.",
      "Night driving, flight and navigation simulators.",
      "Planetariums and astronomy visualizations."
    ],
    "aiBasicPrompt": "Add moonlight to the scene: a faint directional light along the Moon direction, nearly neutral in color, rendered in linear HDR. Apply blue only in post-processing, weighted by pixel luminance. Check that a lamp in the scene still looks orange.",
    "aiAdvancedPrompt": "Implement moonlight in two stages. Lighting: a directional light with Moon direction and phase as inputs, peak illuminance of 0.25 lux at full phase and a linear color slightly warmer than the Sun. Perception: an HDR post-processing pass before tone mapping that computes s = smoothstep(-2, 0.6, log10(Y)) with Y in cd/m², blends chromaticity toward (0.25, 0.25) by 1-s and uses 0.4468*V as scotopic luminance. Document the scale between scene units and cd/m². Acceptance: pixels above 4 cd/m² match the input and pixels below 0.01 cd/m² output x = y = 0.25.",
    "aiCaveats": [
      "Do not tint the directional light blue and then apply the Purkinje shift: the blue is counted twice.",
      "The shader needs luminance in cd/m²; taking log10 of arbitrary engine units moves the whole transition.",
      "Work in linear color before computing Y and guard log10 against zero.",
      "Engine directional light intensity may be lux or a unitless number; confirm before using 0.25."
    ]
  },
  "weather-system": {
    "summary": "A central manager that holds the weather state and gradually blends sky, light, fog, wind, rain and materials between sunny, cloudy and stormy.",
    "technicalExplanation": "The system separates the decision (which weather comes next) from the presentation (how it looks). Each state is a preset of numbers: cloud coverage, sun intensity, fog density, wind, rain rate. During a transition each parameter follows p = p0 + (p1 − p0)·s(u), where u = elapsed/duration clamped to [0,1] and s(u) = 3u² − 2u³. Only the manager writes these values; sky, particles, audio and materials just read them. Accumulated quantities such as wetness and puddles are not interpolated: they are integrated over time, rising with rain and falling slowly afterwards. The manager costs O(number of parameters) per frame; the real expense is in the effects it drives.",
    "howItWorks": "1) Define a preset for each state. 2) Pick the next one by script, region or weighted random transitions (a Markov chain). 3) On change, snapshot the current values as the source, so a change made mid-transition does not jump. 4) Each frame, compute u, apply s(u) and publish the result to a shared block (uniforms). 5) Update wetness separately. Example: coverage goes from 0.2 to 1.0 over 20 s; at 5 s, u = 0.25, s = 0.156 and coverage is 0.325.",
    "problemsSolved": [
      "How do I go from a sunny day to a storm without the sky and lighting popping?",
      "How do I make rain, wind, sound and wet ground change together and stay consistent?"
    ],
    "whenToUse": [
      "Worlds with a day and night cycle where weather changes during a session",
      "Several effects must react to the same atmospheric state",
      "Weather that affects gameplay, such as visibility or slippery ground"
    ],
    "whenNotToUse": [
      "Scenes with one fixed weather, where baked lighting is enough",
      "Physical weather forecasting or simulation, which needs fluid and thermodynamic models"
    ],
    "advantages": [
      "One source of truth for every effect",
      "New weather types are added as data, with no new code",
      "Small state that is easy to save and sync over the network"
    ],
    "limitations": [
      "Values with very different scales, such as illuminance from 100000 to 5000 lux, look uneven when blended linearly; blend in log or EV space",
      "Baked indirect light, environment maps and reflections go stale when the sky changes",
      "Rain and clouds stacked during a storm can blow the GPU budget exactly in the worst case",
      "Blending presets does not guarantee plausible states: rain may start before the clouds arrive unless parameters have their own delays"
    ],
    "applications": [
      "Open world games",
      "Flight and driving simulators",
      "Architectural visualization with weather variations",
      "Training scenes for computer vision"
    ],
    "aiBasicPrompt": "Build a weather manager with sunny, cloudy and stormy states. Each is a preset (clouds, sun, fog, wind, rain). setWeather(name, seconds) blends smoothly. Acceptance: no parameter jumps when the state changes, even in the middle of another transition.",
    "aiAdvancedPrompt": "Implement a weather system decoupled from rendering. Inputs: presets per state, a transition weight matrix, a seed, dt. Per-frame output: a parameter object (cloud coverage, illuminance in lux, fog density, wind in m/s, rain from 0 to 1, wetness from 0 to 1). Use smoothstep, blend illuminance in log space, allow a delay per parameter (clouds before rain) and integrate wetness with separate wetting and drying rates. Acceptance: the same seed and dt values produce the same sequence; interrupting a transition causes no step.",
    "aiCaveats": [
      "Agents often blend from the previous preset instead of the current values, which causes a jump on interrupted transitions",
      "Calling lerp(a, b, k*dt) every frame depends on framerate and never exactly reaches the target; use accumulated time",
      "Fix the units (lux, m/s, density per meter) so sky, fog and particles do not mix scales",
      "Recreating particle systems or materials on each change without disposing the old ones leaks GPU buffers; change intensity and reuse them"
    ]
  },
  "rain-snow-particles": {
    "summary": "A particle system that simulates rain and snow falling in a volume around the camera, with stretched streaks, wind-blown flakes and splashes on impact.",
    "technicalExplanation": "Precipitation only has to exist near the viewer. Particles live in a box that follows the camera and re-enter on the opposite side when they leave, so cost depends on density and box size, not on world size. Each drop moves at terminal velocity plus wind, with no need to integrate gravity. A 2 mm raindrop falls at about 6.5 m/s. Snowflakes fall at roughly 0.5 to 1.5 m/s and sway sideways. Rain is drawn as a billboard stretched along the velocity relative to the camera, with length ≈ |v| × exposure time. The usual bottleneck is transparent overdraw near the lens. Farther away, layers with scrolling textures replace individual particles.",
    "howItWorks": "1. Scatter N seeds in a box around the camera. 2. Each frame, add (terminal velocity + wind) × dt. For snow, also add a sideways sway with a random phase per flake. 3. Wrap the coordinates with a modulo so particles return to the box. 4. Draw rain as a quad aligned to velocity: at 6.5 m/s with a 1/60 s exposure, the streak is about 0.11 m long. 5. Compare drop height with scene height (a simple collider or a top-down height map). 6. When a drop crosses it, spawn a short splash at the impact point, using a sprite sequence with random size and mirroring, and send the drop back to the top.",
    "problemsSolved": [
      "How can I make it rain or snow over a large world without simulating the whole sky?",
      "How can I make rain look like fast streaks instead of falling dots?",
      "How can I show drops hitting the ground and rooftops?"
    ],
    "whenToUse": [
      "Real-time outdoor scenes whose weather changes intensity",
      "Games and visualizations where the camera travels across large areas",
      "Scenes where rain hitting nearby surfaces is visible"
    ],
    "whenNotToUse": [
      "Rain seen only in the distance, where a textured curtain or fog is enough",
      "Offline close-ups that need refraction and deformation of every drop",
      "Snow buildup or puddle formation, which call for surface techniques"
    ],
    "advantages": [
      "Cost is almost independent of world size",
      "Rain and snow share one system and differ by parameters",
      "The fall can be computed in the vertex shader from seed and time"
    ],
    "limitations": [
      "Without an overhead occlusion test, it rains indoors and under awnings",
      "Many transparent quads near the camera cause costly overdraw",
      "Thin particles smaller than a pixel flicker and vanish",
      "Screen-depth collision misses surfaces that are off screen or hidden"
    ],
    "applications": [
      "Dynamic weather in open-world games",
      "Night city scenes with rain under street lamps",
      "Driving and flight simulators",
      "Animations and web experiences with snow"
    ],
    "aiBasicPrompt": "Create particle rain in a 20 m box that follows the camera. Inputs: count, wind (m/s) and fall speed (m/s). Draw each drop as a streak aligned to its velocity. Check: after moving 100 m, the visible density stays the same.",
    "aiAdvancedPrompt": "Implement GPU rain and snow with instancing, computing position in the vertex shader from seed, time, wind and a box around the camera. Inputs: intensity 0 to 1, terminal velocity (rain ≈ 6.5 m/s, snow ≈ 1 m/s), exposure (s), top-down orthographic height map. Outputs: streaks of length |relative v| × exposure, flakes with sideways sway, short-lived splashes at the impact point. Check: no drops under roofs covered by the map; no density change while the camera moves; GPU time measured at intensity 1.",
    "aiCaveats": [
      "Do the wrap in world space, centered on the camera. Attaching particles to camera space makes the rain rotate with the view.",
      "JavaScript % and HLSL fmod keep the negative sign. Fix that before using them to wrap the box.",
      "Speeds in m/s need the scene scale and dt in seconds.",
      "If you reallocate buffers when the count changes, release the old ones; better to allocate the maximum and vary the number of instances drawn."
    ]
  },
  "wind-system": {
    "summary": "A global wind field that foliage, particles, smoke and clouds all query, so they react to the same direction, strength and gusts.",
    "technicalExplanation": "Wind is a function w(p, t) that returns a world-space vector in m/s. A common form adds three terms: base wind (unit direction d times speed s), gusts read from a noise map that scrolls with the wind, and local sources (explosion, rotor) with distance falloff: w = d·s·(1 + a·n(p − d·s·t)) + Σ local. The amplitude a sets gust strength. Every system queries the same w and responds in its own way: a particle feels drag, a plant bends according to its stiffness, a cloud translates. The field can be analytic, a 2D texture over the terrain, or a 3D volume simulated on the GPU. Cost grows with the number of local sources evaluated and with grid resolution.",
    "howItWorks": "1. Define direction, speed and gust amplitude in one place.\n2. For a point p, offset the map coordinate: q = p − d·s·t.\n3. Read n from the map, between -1 and 1.\n4. Compute the speed s·(1 + a·n). With s = 5 m/s, a = 0.4 and n = 0.5, the result is 6 m/s.\n5. Add the local sources. A 4 m/s radial source with a 10 m radius and linear falloff adds 2 m/s at 5 m from its center.\n6. Send the same parameters and the same time to CPU and shaders. A gust passing p reaches a point 10 m downwind 2 s later.",
    "problemsSolved": [
      "How do I make grass, trees and smoke lean the same way?",
      "How do I make a gust sweep across a field and hit each object at the right moment?",
      "How do I let an explosion push leaves and particles without scripting each effect?"
    ],
    "whenToUse": [
      "Outdoor scenes with several effects that depend on wind",
      "Dynamic weather that changes direction and strength at runtime",
      "Games where rotors, explosions or abilities disturb the environment"
    ],
    "whenNotToUse": [
      "Only one effect is animated and a direction uniform is enough",
      "Air must flow around obstacles with physical accuracy, which calls for fluid simulation",
      "Indoor or static scenes with nothing that reacts to air"
    ],
    "advantages": [
      "Consistent direction and gusts across systems",
      "One control for weather and art direction",
      "Each consumer can pick how detailed its sampling is"
    ],
    "limitations": [
      "An analytic field ignores walls and terrain: wind passes through a house and moves the plant inside",
      "Mixing local and world space makes rotated instances bend in different directions",
      "If time grows without bound in a 32-bit float, the map offset loses precision and the animation jitters",
      "Changing d or s when t is large makes the d·s·t term jump; accumulate the offset frame by frame"
    ],
    "applications": [
      "Vegetation and grass in open worlds",
      "Drift of smoke, snow, rain and dust",
      "Cloud motion and cloud shadows",
      "Cloth, ropes and hair",
      "Ambient audio that follows the gusts"
    ],
    "aiBasicPrompt": "Create a global wind module with direction, speed in m/s and gust amplitude. Expose windAt(worldPosition, time) and use the same function for grass and particles. Check: rotating the direction by 90 degrees turns both.",
    "aiAdvancedPrompt": "Implement global wind for the web. Inputs: unit XZ direction, speed in m/s, gust amplitude, a tileable gust map, meters per texel and up to N radial sources with radius and strength. Output: windAt(p, t) in JavaScript and the matching shader function, both in world space. Accumulate the map offset every frame (offset += d·s·dt) so wind changes cause no jumps. Connect vegetation, particles and clouds to the same source. Checks: CPU and GPU differ by less than 0.05 m/s at the same points, and a gust travels s meters per second.",
    "aiCaveats": [
      "Convert the vector to local space before bending rotated meshes",
      "State units: m/s in the field; converting to angle or displacement belongs to each consumer",
      "GPU texture filtering uses texel centers and limited precision; align the CPU sampling with it",
      "Vary the phase per instance so plants do not sway in sync"
    ]
  },
  "dust-haze": {
    "summary": "Fine airborne particles (aerosols) that reduce visibility, wash out distant contrast and scatter light toward the viewer.",
    "technicalExplanation": "Each ray loses light to extinction (absorption plus scattering) and gains ambient light scattered into the camera, called airlight. In a uniform medium: L = L0·T + A·(1 - T), with T = exp(-σ·d). Koschmieder's law links σ to visibility V: σ ≈ 3.912/V for a 2% contrast threshold. With the 5% threshold used for meteorological optical range, σ ≈ 3/V. Aerosols are close to or larger than the wavelength, so they follow Mie scattering: haze has little color dependence and a strong forward peak around the sun. Mineral dust absorbs more blue and shifts the sky toward ochre. Density falls with altitude, usually modeled as exp(-h/H).",
    "howItWorks": "1) Pick the scene visibility V and compute σ = 3.912/V. For V = 10 km, σ ≈ 0.391 per km. 2) Measure the distance d the ray travels inside the layer, in the same unit as V. 3) Compute transmittance T = exp(-σ·d). At 5 km, T ≈ 0.141. 4) Blend in linear space: color = surface·T + haze·(1 - T). 5) Light the haze color from sun and sky, using a forward-peaked phase function. 6) If height matters, integrate σ·exp(-h/H) along the ray instead of multiplying by d.",
    "problemsSolved": [
      "How do I make distant mountains look far away instead of crisp cutouts?",
      "How do I show a dusty or dry day, with a whitish sky around the sun?"
    ],
    "whenToUse": [
      "Open landscapes where distance has to read clearly",
      "Desert, polluted or dry-weather scenes with controlled visibility",
      "When one visibility setting should drive both sky and geometry"
    ],
    "whenNotToUse": [
      "Small interiors, where the effect barely shows over a few meters",
      "Local dust plumes with visible shape, which need particles or a volume",
      "Space scenes or places with no atmosphere"
    ],
    "advantages": [
      "One physical parameter, visibility in km, sets the strength",
      "The uniform form costs one exponential per pixel",
      "Strengthens depth and scale"
    ],
    "limitations": [
      "The closed form assumes constant density and lighting along the ray and ignores shadows inside the haze",
      "Blending in sRGB instead of linear shifts midtones and the horizon color",
      "Mixing scene meters with σ per km puts extinction off by a factor of 1000",
      "Applying fog on top of the sky's aerial perspective counts extinction twice"
    ],
    "applications": [
      "Open-world games",
      "Flight and driving simulators",
      "Architectural and urban visualization",
      "Film and animation"
    ],
    "aiBasicPrompt": "Add dust haze to the scene shader. Inputs: visibility in km, linear haze color and fragment distance. Use σ = 3.912/V and color = surface·T + haze·(1 - T). Test: at d = V, 2% of the contrast remains.",
    "aiAdvancedPrompt": "Implement aerosol haze as a post-processing pass. Inputs: linear HDR color, depth, camera position, sun direction, visibility V in km, scale height H and anisotropy g. Compute σ0 = 3.912/V, integrate σ0·exp(-h/H) analytically along the ray, get T and add airlight from ambient sky plus sun weighted by the Henyey-Greenstein phase. Handle sky pixels without duplicating an atmosphere already computed. Output: HDR color before tone mapping. Accept when a black target at distance V at ground level keeps 2% contrast and the halo grows when looking toward the sun.",
    "aiCaveats": [
      "Convert buffer depth into distance along the ray; do not use the nonlinear value",
      "Check that σ and distance use the same unit",
      "Near-horizontal rays divide by zero in the height integral; handle the limit"
    ]
  },
  "heat-shimmer": {
    "summary": "Screen-space distortion that mimics shimmering hot air: it offsets the scene lookup UVs with animated noise, limited by a heat mask and by depth.",
    "technicalExplanation": "The refractive index n of air follows its density: at fixed pressure, n - 1 is proportional to 1/T (T in kelvin). With n - 1 ≈ 0.000272 at 20 °C and 0.000239 at 60 °C the gap is small, but light crosses many moving parcels of hot air and arrives with a direction that changes over time. Real-time renderers do not trace that path. They render the scene to a texture and read each pixel from a shifted spot: color = scene(uv + noise(uv, t) · strength · mask). This is a screen-space approximation: it only rearranges visible pixels, bends no rays and does not create the inverted image of a mirage. The cost is one pass with a few texture reads per covered pixel.",
    "howItWorks": "1. Render the opaque scene into a render target with color and depth. 2. Draw the hot region as a plane, a volume or a screen mask, discarding pixels already covered by objects in front of it. 3. Sample a noise or normal map that scrolls upward over time. 4. Multiply by a strength in pixels and by the mask, which fades with height and at the edges. Example: noise (0.5, -1), strength 4 px and mask 0.75 give an offset of (1.5, -3) px. 5. Read the depth at the shifted point: if it lies in front of the hot region, keep the original UV. 6. Read the color and write the pixel.",
    "problemsSolved": [
      "How do I make the air above asphalt or desert sand wobble?",
      "How can I show that an exhaust or a campfire is hot without drawing smoke?",
      "Why does my heat effect distort the character standing in front of it?"
    ],
    "whenToUse": [
      "Asphalt, desert and rooftops under strong sun, seen from afar at a grazing angle",
      "Jet nozzles, exhaust pipes, campfires and lava",
      "When the scene already has a color pass that can be read as a texture"
    ],
    "whenNotToUse": [
      "Cold scenes or top-down cameras, with no long light path close to a hot surface",
      "When you need the inverted reflection of a mirage or optical accuracy",
      "In VR without testing: a different offset in each eye can cause discomfort"
    ],
    "advantages": [
      "Costs a few texture reads, only on covered pixels",
      "Artists control strength, speed and area directly",
      "Works over any geometry already rendered"
    ],
    "limitations": [
      "There is no data off screen: near the borders the lookup stretches the last row of pixels",
      "Without a depth test, foreground objects bleed into the distortion",
      "A fixed pixel strength looks different across resolutions and fields of view",
      "Transparent objects drawn after the scene copy are not distorted"
    ],
    "applications": [
      "Roads and tracks in racing games",
      "Vehicle jets and exhausts",
      "Desert and volcanic environments",
      "Campfires, forges and explosions"
    ],
    "aiBasicPrompt": "Build a heat shimmer post-process. Inputs: scene color texture, noise texture, time and heat mask. Offset the UV by at most 4 px, with the noise rising. Output: final color. Check that with mask 0 the image is identical to the original.",
    "aiAdvancedPrompt": "Implement screen-space heat shimmer. Inputs: scene color and linear depth, geometry or mask for the hot region, two-channel noise in [-1, 1], time. Parameters: strengthPx relative to a 1080 px tall image, rise speed, noise scale, maximum height, start distance. Fade by height, at the region edges and at the screen borders. If depth at the original pixel or at the shifted point is smaller than the hot region depth, use the original UV. Outputs: composited color and a debug mode showing the mask. Accept if strength 0 reproduces the scene pixel for pixel and an object in front does not deform.",
    "aiCaveats": [
      "Convert the pixel offset to UV by dividing by width and height; the same UV value on both axes skews with the aspect ratio",
      "Compare depths in the same space: a perspective depth buffer is not linear",
      "Do not read and write the same texture in one pass: use a separate render target",
      "Recreate the render target on resize and dispose of the old one to avoid leaking GPU memory"
    ]
  }
};
