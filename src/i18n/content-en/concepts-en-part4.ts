import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART4: Record<string, ConceptTranslationEn> = {
  "day-night-cycle": {
    summary:
      "Derives sun and moon direction and intensity from date, time, and geographic coordinates, and uses them to drive direct light, sky, shadows, and exposure.",
    technicalExplanation:
      "Solar position is a function of instant and place. The date yields the declination δ and the equation of time; with longitude these give true solar time and the hour angle H. For latitude φ, sin(elevation)=sin φ·sin δ+cos φ·cos δ·cos H, and azimuth follows from an analogous atan2 relation. NOAA's general equations use a Fourier series on the fractional year; the NOAA calculator follows Meeus's Astronomical Algorithms, using the Julian century and a refraction correction near the horizon. The moon needs its own, longer series, and its phase modulates intensity. Civil, nautical, and astronomical twilight correspond to elevations of −6°, −12°, and −18°.",
    howItWorks:
      "Convert the scene clock to UTC, compute elevation and azimuth, turn them into a direction vector, and apply it to the directional light. Derive color and intensity from elevation (the optical path through the atmosphere grows near the horizon), update the sky model and exposure, and blend from sun to moon during twilight so the key light does not pop. The example implements NOAA's general equations and checks solstice, noon, and midnight at the equator.",
    problemsSolved: [
      "How to place a scene's sun consistently with a real date, time, and location?",
      "How to make shadows, sky color, and exposure change together through the day?",
      "How to switch between sun and moon without a visible lighting pop?",
    ],
    whenToUse: [
      "Outdoor scenes that represent a real place at different times.",
      "Visualizations where shadow direction must be plausible for the location.",
    ],
    whenNotToUse: [
      "Fixed-time scenes, where a prefiltered environment and a static light are enough.",
      "Art direction that requires a sun position physically impossible for the location.",
    ],
    advantages: [
      "A single time parameter drives light, sky, shadows, and exposure consistently.",
      "Reproduces real dates and locations without per-hour manual tuning.",
    ],
    limitations: [
      "Direct sunlight and moonlight differ by several orders of magnitude; without exposure control, night goes black or day clips.",
      "Simplified formulas lose accuracy near the horizon and at high latitudes.",
      "Prefiltered environment and shadows must be refreshed when the time changes.",
    ],
    applications: [
      "Time-of-day lighting for outdoor scenes",
      "Sun and shadow studies",
      "Interactive stadium and architecture visualization",
    ],
    aiBasicPrompt:
      "Use Physical Day-Night Cycle to solve the problem: How to place a scene's sun consistently with a real date, time, and location? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Physical Day-Night Cycle in the context of time-of-day lighting for outdoor scenes. Compute sun elevation and azimuth from a UTC instant, latitude, and longitude with a declared sign convention; derive light direction, color, and intensity, and handle twilight with a continuous transition to the moon. Update exposure and the shadow camera together with the direction. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Do not mix local time, time zone, and UTC: the error shifts the sun by 15° per hour.",
      "Geometric and apparent elevation differ by atmospheric refraction near the horizon.",
      "Physically proportional intensities require an HDR pipeline and variable exposure.",
    ],
  },
  "shadow-mapping": {
    summary:
      "Produces dynamic shadows by rendering scene depth from the light's point of view and comparing it with the depth of each visible fragment.",
    technicalExplanation:
      "In a first pass the scene is drawn from the light's camera and only depth is written to a texture. In the main pass each fragment is transformed into the light's clip space; if its depth is greater than the stored one, an occluder lies between it and the light. Finite resolution and precision cause acne (banded self-shadowing); constant, slope-scaled, or normal-offset bias fixes it, but too much detaches the shadow from the object (peter-panning). PCF averages the results of several neighboring comparisons, not the depths, to soften the edge. Texel density depends on how tightly the shadow camera volume is fitted.",
    howItWorks:
      "Fit the shadow camera volume to the region that must receive shadows, render occluders into the depth texture, and in the lighting shader project the fragment, apply bias, and compare. Culling for the shadow pass is done against the light's volume, not the main camera's: an object outside the view can still cast a shadow into it. The example reduces the problem to a 1D map and shows acne without bias, the fix with bias, and shadow under the occluder.",
    problemsSolved: [
      "How to get dynamic shadows from arbitrary objects in real time?",
      "How to remove self-shadowing bands without detaching the shadow from the object?",
      "How to keep the shadow of an object that lies outside the camera's view?",
    ],
    whenToUse: [
      "Directional or spot lights with moving occluders and receivers.",
      "Scenes where the light direction changes, such as a day-night cycle.",
    ],
    whenNotToUse: [
      "Fully static scenes, where precomputed shadows cost less at runtime.",
      "Many simultaneous shadowed lights: each one needs at least one depth pass.",
    ],
    advantages: [
      "Works with any rasterizable geometry, with no mesh preprocessing.",
      "Predictable cost: one depth pass per light and a few fetches per fragment.",
    ],
    limitations: [
      "Aliasing and loss of detail when few texels cover a large screen area.",
      "Bias is a trade-off between acne and peter-panning and depends on the scene.",
      "Large volumes need cascades or bigger maps, with memory and fill cost.",
    ],
    applications: [
      "Sun shadows in outdoor scenes",
      "Shadows for characters and dynamic objects",
      "Interactive architectural visualization",
    ],
    aiBasicPrompt:
      "Use Shadow Mapping to solve the problem: How to get dynamic shadows from arbitrary objects in real time? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Shadow Mapping in the context of sun shadows in outdoor scenes. Fit the light's orthographic volume to the receiving region, declare map resolution, constant bias, and normal bias, and use PCF in the comparison. Keep in the shadow pass the occluders outside the camera frustum whose shadow falls inside it. Show one case with acne and one with peter-panning before tuning. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Culling occluders by the main camera frustum removes shadows that should appear in frame.",
      "PCF filters the comparison result; blurring the depth texture produces wrong shadows.",
      "Bias depends on scene scale and on the shadow camera's near–far range.",
    ],
  },
  "panini-projection": {
    summary:
      "Camera projection that allows a wide horizontal field of view while keeping verticals straight and avoiding the edge stretching imposed by rectilinear perspective.",
    technicalExplanation:
      "In rectilinear perspective a direction with azimuth φ lands at tan φ: scale grows quickly toward the edges and diverges at 90°. Panini projects the scene onto a vertical cylinder and then projects the cylinder onto a plane from a point on the view axis, at distance d behind the cylinder axis. For azimuth φ and altitude θ, S=(d+1)/(d+cos φ), h=S·sin φ, and v=S·tan θ. With d=0 it reduces to rectilinear; d=1 is the classic Panini; large d approaches orthographic cylindrical. Verticals and radial lines through the image center stay straight; off-center horizontals curve.",
    howItWorks:
      "As a full-screen pass, invert the mapping: for each output pixel, find the matching view direction and sample the rectilinear image rendered with a larger field of view. Alternatively, reproject vertices in the vertex shader, which requires a sufficiently tessellated mesh. Compensate scale to fill the frame. The example applies the general formula, compares the edge position at 75° against rectilinear, and checks that h does not depend on altitude.",
    problemsSolved: [
      "How to widen the field of view without stretching objects at the frame edges?",
      "How to keep posts, goalposts, and columns straight in a wide-angle view?",
    ],
    whenToUse: [
      "Cameras with a wide horizontal field of view in scenes with strong verticals.",
      "Panoramic views of architecture, stadiums, and interiors.",
    ],
    whenNotToUse: [
      "Narrow fields of view, where the difference from rectilinear is imperceptible.",
      "Scenes with many long horizontals far from the center, which will appear curved.",
    ],
    advantages: [
      "Reduces lateral stretching at wide fields of view.",
      "A single parameter d interpolates continuously from rectilinear perspective.",
    ],
    limitations: [
      "Off-center horizontals curve.",
      "As a resampling of a rectilinear image, it loses resolution at the center and cannot reach 180°.",
      "Picking and culling must account for the mapping, not the original projection matrix.",
    ],
    applications: [
      "Wide-angle cameras in interactive visualization",
      "First-person games with a high field of view",
      "Panorama rendering",
    ],
    aiBasicPrompt:
      "Use Panini Projection to solve the problem: How to widen the field of view without stretching objects at the frame edges? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Panini Projection in the context of wide-angle cameras in interactive visualization. Declare the d parameter and the target field of view, choose between a resampling pass and vertex reprojection, and compensate scale to fill the frame. Convert pointer coordinates through the inverse mapping before casting rays, and verify that d=0 reproduces rectilinear perspective. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "The camera projection matrix no longer describes the final image; raycasting and culling need correction.",
      "Resampling in post-process requires rendering a wider field of view than the one displayed.",
      "Per-vertex reprojection distorts long edges of coarsely tessellated meshes.",
    ],
  },
  "post-processing": {
    summary:
      "Applies effects to the already rendered image through a chain of full-screen passes that read from and write to render targets.",
    technicalExplanation:
      "The scene is drawn to an off-screen target, preferably floating-point and in linear radiance, instead of straight to the canvas. Each pass draws a full-screen triangle whose fragment shader reads the previous pass's output and, when needed, depth, and writes to the other of two alternating targets. Order is meaningful: effects that depend on radiance, such as depth-based fog and bloom, come before tone mapping; conversion to the output color space comes after; filters that work on perceptual luma, such as FXAA, go last. Each pass costs in proportion to the target's pixel count.",
    howItWorks:
      "Create the composer with a target sized to the drawing buffer, add the pass that renders the scene, then the effects, and finally the output pass with tone mapping and color conversion. Resize targets with the canvas and dispose of them on teardown. Wide passes such as blurs can run at reduced resolution, and several effects can be merged into one shader. The example models the chain with two alternating buffers and shows that swapping blur and tone mapping changes the result.",
    problemsSolved: [
      "How to apply bloom, fog, and anti-aliasing to the finished scene image?",
      "In what order should effects, tone mapping, and color conversion be chained?",
      "How to bound the cost of several full-screen passes on weak devices?",
    ],
    whenToUse: [
      "Effects that depend on the whole image or on each pixel's neighborhood.",
      "When the same treatment must apply to every material in the scene.",
    ],
    whenNotToUse: [
      "When the effect fits in the material itself, such as distance fog in the surface shader.",
      "On fill-rate-bound devices with no budget for extra full-resolution passes.",
    ],
    advantages: [
      "Decouples effects from scene materials and geometry.",
      "Cost is independent of object count; it depends only on resolution.",
    ],
    limitations: [
      "Every full-resolution pass costs fill rate and memory for intermediate targets.",
      "Canvas anti-aliasing does not apply to off-screen targets; a multisampled target or an AA pass is needed.",
      "Screen-space effects only see what is visible in the frame.",
    ],
    applications: [
      "Bloom, fog, and color grading",
      "Image-filter anti-aliasing",
      "Lens distortions and alternative projections",
    ],
    aiBasicPrompt:
      "Use Post-Processing to solve the problem: How to apply bloom, fog, and anti-aliasing to the finished scene image? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Post-Processing in the context of bloom, fog, and color grading. Render the scene to a linear floating-point target, order passes so that radiance-space effects precede tone mapping, and perform color conversion exactly once in the output pass. Resize targets with the drawing buffer, dispose of them on teardown, and report each pass's resolution. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "With a composer, the renderer's tone mapping does not apply to intermediate targets; it must live in the output pass.",
      "Applying sRGB conversion in more than one pass washes out the image.",
      "Target size must follow the effective device pixel ratio, not the CSS size.",
    ],
  },
  bloom: {
    summary:
      "Spreads light from very bright image regions onto neighboring pixels, imitating the halo that lenses and the eye produce around intense sources.",
    technicalExplanation:
      "The effect works on the HDR image in linear radiance. A bright pass isolates what exceeds a threshold, usually with a soft knee to avoid a hard cut. The result is progressively downsampled through a chain of half-resolution levels, blurred at each level; the levels are then upsampled and summed, yielding a wide halo cheaply because the smaller levels hold few pixels. The halo is added to the scene before tone mapping. On an image already clamped to [0,1] a lamp cannot be told apart from a white wall, and everything light starts to glow.",
    howItWorks:
      "Render the scene to a floating-point target, extract regions above the threshold, build the blurred downsample chain, recombine by upsampling from the smallest level to the largest, and add to the scene with a strength. Threshold, radius, and strength are the usual controls. The example runs these steps on a 1D row and checks that the halo falls off with distance from the bright pixel and that an image with no values above the threshold is left unchanged.",
    problemsSolved: [
      "How to make floodlights, flames, and emissive surfaces look intense on an SDR display?",
      "How to get a wide halo without an expensive full-resolution blur?",
    ],
    whenToUse: [
      "HDR scenes with emissive sources or specular highlights above reference white.",
      "Night scenes with localized artificial lighting.",
    ],
    whenNotToUse: [
      "Pipelines without HDR, where the threshold cannot tell light from a bright surface.",
      "Interfaces and text rendered into the same image, which lose sharpness under the halo.",
    ],
    advantages: [
      "Conveys intensity beyond the range the display can show.",
      "The downsampled chain makes a large blur radius cheap.",
    ],
    limitations: [
      "Isolated very bright pixels flicker between frames if the downsample is not filtered.",
      "Excessive strength lowers contrast and washes out the image.",
      "Several intermediate targets consume memory and texture bandwidth.",
    ],
    applications: [
      "Floodlights and night lighting",
      "Fire, sparks, and emissive particles",
      "Specular sun glints on water and metal",
    ],
    aiBasicPrompt:
      "Use Bloom to solve the problem: How to make floodlights, flames, and emissive surfaces look intense on an SDR display? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Bloom in the context of floodlights and night lighting. Work on a linear HDR target, declare threshold, knee, level count, and strength, and add the halo before tone mapping. Filter the downsample to avoid flicker from isolated pixels, and control which objects glow through their emissive value rather than ad hoc masks. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "Applying bloom after tone mapping makes every light area glow.",
      "The threshold is relative to exposure: changing exposure changes what glows.",
      "Reducing the level count shortens the halo; it is not only a cost setting.",
    ],
  },
  "anti-aliasing": {
    summary:
      "Family of techniques that reduce the jaggies caused by sampling the scene at a single point per pixel; MSAA and FXAA are the two most common in real time.",
    technicalExplanation:
      "An edge crossing a pixel covers it partially, but a single sample can only answer inside or outside, which yields the staircase. MSAA stores several coverage and depth samples per pixel, runs the fragment shader once per primitive and pixel, and the resolve averages them: it smooths geometry edges, but not aliasing generated inside the shader, such as thin specular or alpha testing, and it multiplies target memory. FXAA is a single pass over the final image: it detects local luma contrast, estimates the edge direction, and blends along it; it is cheap and hits any source of aliasing, at the cost of blurring fine detail and having no subpixel information.",
    howItWorks:
      "For MSAA, request antialias on the context when drawing straight to the canvas, or use a multisampled target when rendering off-screen, resolving before the following passes. For FXAA, add the pass at the end of the chain, after tone mapping and color conversion, because the edge criterion uses perceptual luma. The example measures an edge's coverage error with one center sample and with four rotated-grid samples, and implements the contrast test FXAA uses to decide where to act.",
    problemsSolved: [
      "How to reduce the staircase on geometry edges without rendering at higher resolution?",
      "When to prefer MSAA and when to prefer FXAA?",
      "How to keep anti-aliasing when rendering to off-screen targets for post-processing?",
    ],
    whenToUse: [
      "MSAA: forward rendering with many geometry edges and available memory.",
      "FXAA: constrained devices or post-processing chains where multisampled targets cost too much.",
    ],
    whenNotToUse: [
      "MSAA as a fix for specular shimmer or alpha testing: the shader still runs with one sample.",
      "FXAA over crisp text and UI, which become blurred.",
    ],
    advantages: [
      "MSAA preserves texture sharpness, because shading is not resampled.",
      "FXAA costs a single pass and is independent of scene complexity.",
    ],
    limitations: [
      "MSAA multiplies target memory and bandwidth by the sample count.",
      "FXAA blurs high-frequency detail and does not remove temporal shimmer.",
      "Resolving MSAA in HDR before tone mapping can leave high-contrast edges still aliased.",
    ],
    applications: [
      "Geometry edges in 3D scenes",
      "Final pass of post-processing chains",
      "Per-device quality tiers",
    ],
    aiBasicPrompt:
      "Use Anti-Aliasing to solve the problem: How to reduce the staircase on geometry edges without rendering at higher resolution? Explain the choice and deliver an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Anti-Aliasing in the context of geometry edges in 3D scenes. Compare MSAA on a multisampled target with FXAA as the final pass, declaring sample count, target format, and the pass position relative to tone mapping. Identify which kinds of aliasing each technique does not solve, and measure frame time and memory in both cases. State units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not make performance claims without measurements.",
    aiCaveats: [
      "The context's antialias option only applies to the default framebuffer; off-screen targets need their own samples.",
      "FXAA before conversion to the output space misdetects edges.",
      "On high-density displays, raising the device pixel ratio and applying AA compete for the same budget.",
    ],
  },
};
