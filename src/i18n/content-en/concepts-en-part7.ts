import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART7: Record<string, ConceptTranslationEn> = {
  "msaa": {
    "summary": "Hardware anti-aliasing that tests coverage and depth at several samples per pixel but usually runs the fragment shader once, then averages the samples.",
    "technicalExplanation": "Each pixel stores N color and depth samples at fixed positions inside it. The rasterizer tests the triangle at each position and builds an N-bit coverage mask. The fragment shader runs once per pixel per triangle, and its color goes to the covered samples that pass the depth and stencil test. At the end, the resolve combines them: color = sum(samples) / N. Shading cost grows only at edges, where several triangles share a pixel. Color and depth memory and bandwidth grow with N: at 1920x1080, with 4 bytes of color and 4 of depth per sample, 4x takes about 66 MB before any compression. SSAA, by contrast, shades every sample. Aliasing born inside a triangle, such as specular sparkle or discard cutouts, stays as it was.",
    "howItWorks": "1. Create color and depth targets with N samples and a pipeline with the same N. 2. For each triangle, test the N positions of each pixel. 3. If any is covered, run the fragment shader once, normally with attributes interpolated at the center. 4. Depth test per sample and write the color to those that pass. 5. Resolve into a 1-sample texture. Example at 4x: a white triangle covers 3 samples of a pixel over a black background. The resolve gives (1+1+1+0)/4 = 0.75. Without MSAA the pixel would be 0 or 1, depending on the center.",
    "problemsSolved": [
      "How can I smooth jagged geometry edges without rendering the whole scene at a higher resolution?",
      "How can I reduce shimmering on thin edges without relying on previous frames?"
    ],
    "whenToUse": [
      "Forward rendering with many silhouettes and thin edges, such as CAD, architecture and VR",
      "Tile-based GPUs, where the resolve can happen in tile memory",
      "When the image must stay sharp with no temporal accumulation trails"
    ],
    "whenNotToUse": [
      "Deferred shading with a wide G-buffer, where every texture would need N samples",
      "The dominant aliasing comes from shaders, specular highlights or alpha testing",
      "Memory and bandwidth already limit the frame on a desktop or headset"
    ],
    "advantages": [
      "Shades less than SSAA for the same number of coverage samples",
      "Uses no history, so it produces no ghosting",
      "Supported in hardware by current graphics APIs"
    ],
    "limitations": [
      "Only handles geometry edges and depth intersections; texture, specular and discard aliasing remain",
      "Resolving linear HDR before tone mapping leaves high-contrast edges still jagged",
      "Attributes interpolated at the center can be extrapolated outside the triangle on edge pixels; centroid fixes it but affects derivatives",
      "On tile-based GPUs, storing the multisample target to memory and resolving in a separate pass wastes bandwidth"
    ],
    "applications": [
      "Games with a forward or forward+ renderer",
      "Virtual reality applications",
      "CAD and 3D model viewers in the browser",
      "Vector drawing and GPU-rendered interfaces"
    ],
    "aiBasicPrompt": "Enable 4x MSAA in my renderer. State the API in use, create color and depth with 4 samples, set the pipeline to the same count and resolve before post-processing. Verify that a diagonal edge shows intermediate shades.",
    "aiAdvancedPrompt": "Implement MSAA in my renderer. Inputs: API (WebGL2, WebGPU, Vulkan or D3D), color format, resolution and sample count (default 4). Outputs: multisample color and depth targets, pipelines with the same count, resolve into a 1-sample texture and a switch to turn it off. On tile-based GPUs, resolve at the end of the render pass and discard the samples. With HDR, consider tone mapping each sample before averaging. Acceptance: capture a white edge over black and confirm at 4x the levels 0, 0.25, 0.5, 0.75 and 1 in linear values; report memory and GPU time with and without MSAA.",
    "aiCaveats": [
      "Pipeline and attachment sample counts must match, or the API rejects the draw",
      "Turning on sample shading runs the fragment shader per sample and brings cost close to SSAA",
      "WebGPU fixes the 4 sample positions in its specification; in WebGL2 they depend on the hardware and the API cannot query them",
      "Average in linear space; averaging sRGB-encoded values darkens edges"
    ]
  },
  "fxaa": {
    "summary": "Post-processing pass that finds edges by luma contrast in the finished image and blends pixels along them to soften jagged lines at low cost.",
    "technicalExplanation": "FXAA works on the final color alone, with no geometry, depth or history. For each pixel it reads the luma of the center and its N, S, E and W neighbors and computes range = max - min. If range < max(minThreshold, max × threshold), the pixel is left untouched. FXAA 3.11 defaults to a threshold of 0.166 and a minimum of 0.0833. For the remaining pixels it decides whether the edge is horizontal or vertical, searches for both ends of it and shifts a bilinear texture read by less than one pixel, perpendicular to the edge. Since no new geometry samples are taken, subpixel detail lost during rasterization does not come back. Cost grows with resolution and with the number of edges, not with triangle count.",
    "howItWorks": "1. Run the pass after tone mapping, with color in a perceptual (nonlinear) space.\n2. Store luma in alpha, for example sqrt(dot(rgb, (0.299, 0.587, 0.114))) with rgb still linear, or use green as luma.\n3. Test local contrast. With luma between 0.50 and 0.55, range = 0.05 < max(0.0833, 0.55 × 0.166 ≈ 0.091) and the pixel is skipped. Between 0.2 and 1.0, range = 0.8 ≥ 0.166 and the pixel is processed.\n4. Compare second differences in the 3×3 block to pick a horizontal or vertical edge.\n5. Walk along the edge in both directions until the contrast changes.\n6. Derive the offset from the distance to the nearest end. A subpixel term handles dots and thin lines.\n7. Sample the texture with bilinear filtering at the offset position.",
    "problemsSolved": [
      "How can I smooth jagged edges without rendering the scene with more samples?",
      "How can I reduce aliasing in a deferred renderer where MSAA is expensive?",
      "How can I hide stair-stepping on weak GPUs by touching only the final image?"
    ],
    "whenToUse": [
      "GPUs with little headroom, such as mobile and WebGL",
      "Deferred or effect-heavy pipelines where MSAA is not available",
      "When there are no motion vectors or history for TAA"
    ],
    "whenNotToUse": [
      "Scenes with wires, fences or foliage that shimmer in motion",
      "Images with text and HUD already composited, which would get blurred",
      "When the budget allows SMAA, TAA or MSAA and sharpness matters"
    ],
    "advantages": [
      "A single screen pass that is easy to add at the end of the pipeline",
      "Cost does not grow with the scene triangle count",
      "Also softens aliasing produced by shaders and alpha testing"
    ],
    "limitations": [
      "Blurs high-contrast textures and text, because texture contrast looks like an edge",
      "It is not temporal: subpixel shimmer remains from frame to frame",
      "With linear or HDR input, the thresholds no longer match what the eye sees",
      "The search along an edge has a finite reach, so very long steps stay partly jagged"
    ],
    "applications": [
      "Games on modest hardware",
      "WebGL and Three.js scenes with post-processing",
      "Real-time 3D and CAD viewers",
      "Low quality option in graphics settings"
    ],
    "aiBasicPrompt": "Add FXAA as the last post-processing pass, after tone mapping. Input: the scene texture in nonlinear color and the texel size. Output: the smoothed image. Verify with an on/off toggle that diagonal edges improve.",
    "aiAdvancedPrompt": "Implement or integrate FXAA 3.11 in the pipeline. Input: nonlinear LDR color with bilinear filtering and luma in alpha (or green as luma), plus 1/resolution in framebuffer pixels. Expose edgeThreshold (default 0.166), edgeThresholdMin (0.0833) and subpix (0.75). Composite text and HUD after the pass. Update the texel size on resize, accounting for device pixel ratio. Acceptance: flat areas match the input exactly, a diagonal staircase gains intermediate tones, and a debug view paints the pixels detected as edges.",
    "aiCaveats": [
      "The texel size must use the real framebuffer resolution, including device pixel ratio; CSS pixels give offset sampling",
      "Running before tone mapping or in linear space breaks edge detection",
      "Storing luma in alpha conflicts with a transparent canvas; keep the original alpha or use green",
      "On resize, dispose of old render targets to avoid leaking GPU memory"
    ]
  },
  "smaa": {
    "summary": "A post-process that finds edges in the image, recognizes the shape of each jagged step and blends neighbors by the area the original line would cover.",
    "technicalExplanation": "SMAA builds on MLAA. Aliasing forms L, Z and U patterns along edges. Once a pattern is identified, you can estimate the line that produced it and use the area it covers in each pixel as a blend weight. For a line rising 1 pixel over d pixels (d even), the weight of pixel i is |0.5 - (i + 0.5)/d|. SMAA adds edge detection with local contrast adaptation, diagonal searches and corner handling. The 1x mode only sees the final image, so it cannot recover detail smaller than a pixel. That is what S2x (with MSAA 2x), T2x (with jitter and temporal reprojection) and 4x (both) are for.",
    "howItWorks": "It runs three passes. 1) Edge detection from luma, color or depth; with luma, an edge is dropped if a neighboring contrast exceeds twice its own. 2) Blend weights: search for both ends of each line, read the crossing edges and look up a precomputed area texture; a second texture speeds up the search. 3) Neighborhood blending: each pixel is interpolated with its neighbor using those weights. Example: in a Z pattern with d = 4, the weights are 0.375 and 0.125 on one side of the edge, and 0.125 and 0.375 on the other. A black pixel with weight 0.375 against a white one ends up at 0.375.",
    "problemsSolved": [
      "How do I remove jagged edges without blurring every texture?",
      "How do I smooth edges in a deferred renderer, where MSAA is expensive?",
      "How do I reduce shimmering on thin lines by combining a post-process with extra samples?"
    ],
    "whenToUse": [
      "When FXAA is too blurry and the budget allows three screen passes",
      "In deferred pipelines or engines without a velocity buffer, using 1x",
      "In scenes with text, outlined art or crisp textures that TAA would soften"
    ],
    "whenNotToUse": [
      "When the main problem is temporal flicker from subpixel geometry or specular and TAA is already viable",
      "On very weak GPUs, where a single FXAA pass is all that fits in the frame",
      "When a temporal upscaler already handles anti-aliasing"
    ],
    "advantages": [
      "Keeps more sharpness than single-pass filters such as FXAA",
      "Uses the stencil buffer to limit the weight pass to edge pixels",
      "Offers quality presets and three edge detection sources"
    ],
    "limitations": [
      "The 1x mode cannot rebuild wires, cables or glints smaller than a pixel",
      "Needs two helper textures and two intermediate render targets",
      "In T2x, wrong reprojection or velocity causes ghosting",
      "Depth detection is fast but misses texture and shadow edges"
    ],
    "applications": [
      "Anti-aliasing in games with deferred rendering",
      "A middle graphics option between FXAA and TAA",
      "3D and CAD viewers with crisp lines and outlines",
      "Post-process injection into older games"
    ],
    "aiBasicPrompt": "Add SMAA 1x to my renderer as the last step before the UI. Input: the final LDR image with gamma applied. Output: the antialiased image. Use the reference implementation and add an on/off toggle to compare slanted edges.",
    "aiAdvancedPrompt": "Integrate SMAA 1x as three passes (luma edges, weights, blending) using SMAA.hlsl from iryoku/smaa or a faithful port. Inputs: LDR color, areaTex, searchTex and resolution. Parameters: threshold 0.1, 16 search steps, 8 diagonal steps, corner rounding 25. Read color in gamma space for detection, clear edgesTex and blendTex every frame, use linear filtering with clamp and mask the weight pass with stencil. Acceptance: a debug view shows edgesTex and blendTex, and areas without edges match the input pixel for pixel.",
    "aiCaveats": [
      "Reading color as sRGB (linearized) during luma or color edge detection misses edges in dark areas",
      "areaTex and searchTex must match the shader version, with no sRGB and no mipmaps; a flipped Y axis breaks the patterns",
      "Wrong coordinates or resolution in SMAA_RT_METRICS misalign the searches, especially after a window resize",
      "Running SMAA after UI, text or film grain alters those elements"
    ]
  },
  "taa": {
    "summary": "Accumulates samples from many frames in a history buffer and constrains that history to the current neighborhood to smooth aliasing without leaving trails.",
    "technicalExplanation": "Each pixel keeps a history and blends it with the current frame as an exponential moving average: output = α·current + (1 − α)·history. With α = 0.1, a sample from n frames ago weighs 0.1·0.9ⁿ, and old content drops to half in about 6.6 frames. This spreads the cost of many samples per pixel over time. The hard part is stale history: disocclusion, lighting changes and bad reprojection cause ghosting. The usual fix restricts history to colors that are plausible in the current 3x3 neighborhood, using min and max (clamping or clipping) or mean ± γ·standard deviation (variance clipping). A tight box cuts trails but brings flicker back. A wide box is stable but ghosts more.",
    "howItWorks": "1. Each frame is rendered with a different subpixel offset. 2. History is read at the reprojected pixel position. 3. The 3x3 neighborhood of the current frame defines a color range. 4. History is pulled into that range. 5. The result is blended with the current frame and becomes the next history. Grayscale example: history 1.0 (a white object that has moved away), current 0.1, neighborhood between 0 and 0.2. Without clamping the output is 0.1·0.1 + 0.9·1.0 = 0.91. With clamping, history becomes 0.2 and the output is 0.19.",
    "problemsSolved": [
      "How do I reduce jagged edges that shimmer when the camera moves?",
      "How do I get multi-sample quality while paying for about one sample per frame?",
      "How do I stabilize specular sparkles and noisy effects across frames?"
    ],
    "whenToUse": [
      "Deferred renderers, where MSAA is expensive and does not address shading aliasing.",
      "Scenes with low sample count stochastic effects such as shadows, ambient occlusion or reflections.",
      "Pipelines that already output depth and motion vectors."
    ],
    "whenNotToUse": [
      "UI, text and thin lines that must stay sharp, which should be drawn after TAA.",
      "Content without reliable motion vectors, such as many moving transparent layers.",
      "When a single frame must be correct on its own, with no dependence on earlier frames."
    ],
    "advantages": [
      "Handles geometric and shading aliasing in one pass.",
      "Cost scales with resolution and depends little on geometry count.",
      "Is the foundation for temporal upscaling."
    ],
    "limitations": [
      "Ghosting appears when invalid history still fits inside the neighborhood box, common over high contrast or textured backgrounds.",
      "Subpixel details can be clipped away on some frames and flicker.",
      "Repeated history resampling blurs the image in motion.",
      "In HDR, one very bright pixel dominates the average if blending is linear with no weighting or tonemapping."
    ],
    "applications": [
      "Real-time 3D games",
      "Engines with deferred rendering",
      "Temporal denoising of ray traced effects",
      "Interactive architectural visualization"
    ],
    "aiBasicPrompt": "Implement a TAA pass. Inputs: jittered current color, history and motion vectors. Output: resolved color. Blend with α = 0.1 and clamp history to the min and max of the 3x3 neighborhood. Verify that a moving object leaves no visible trail.",
    "aiAdvancedPrompt": "Implement the TAA resolve shader. Inputs: jittered HDR color, depth, motion vectors in UV units and a history buffer at the same resolution. Read history at the position reprojected with the motion vector of the 3x3 neighbor closest to the camera in depth, compute the 3x3 mean and standard deviation in YCoCg and apply variance clipping with γ = 1. Blend with α = 0.1, weighting by 1/(1 + luminance). Use the current color when the UV leaves the screen, on the first frame and after a camera cut. Output: resolved color and new history, ping-ponged. Criteria: a static edge converges, no NaN, no trail after a cut.",
    "aiCaveats": [
      "Reading and writing the same history texture in one pass is invalid: use two and swap them.",
      "Recreate history when the resolution changes and release the old textures.",
      "Motion vectors must exclude jitter and match the units and sign the shader expects.",
      "An 8-bit history bands and stalls convergence with a small α: use a floating point format."
    ]
  },
  "temporal-reprojection": {
    "summary": "Finds where each visible point was in the previous frame, using motion vectors, and reuses the value already computed there, as long as that sample is still valid.",
    "technicalExplanation": "The same surface point usually shows up in consecutive frames. Reverse reprojection starts at the current pixel and computes where it was before: prevUv = uv - v, where v = currentUv - previousUv. For static geometry, v follows from depth and the camera matrices of both frames. Moving and deforming objects also need their previous transform or pose. The history is then blended: output = α·current + (1 - α)·history. Reprojection only aligns the data. It does not prevent ghosting by itself: the sample has to be tested against screen bounds, depth, normal or ID, and its color is usually limited to the current neighborhood. Newly revealed areas (disocclusions) have no valid history.",
    "howItWorks": "1. In the current frame, project each vertex with the current and previous matrices, interpolate both positions, divide by w in the fragment and write the UV difference to a velocity buffer. 2. In the resolve pass, read v at the pixel and compute prevUv = uv - v. 3. If prevUv falls off screen, drop the history. 4. Compare the depth expected in the previous frame with the depth stored there; a mismatch means disocclusion. 5. Sample the old color with a bilinear or bicubic filter and clamp it to the range of the current neighbors. 6. Blend and keep the result for the next frame. Example: history 0.8, current 0.2 and α = 0.1 give 0.1·0.2 + 0.9·0.8 = 0.74.",
    "problemsSolved": [
      "How can I reuse last frame's work when the camera has moved?",
      "How can I gather several samples per pixel without paying for all of them in one frame?",
      "How can I cut the noise of an effect that traces very few rays per pixel?"
    ],
    "whenToUse": [
      "In TAA and temporal upscaling, to accumulate jittered samples.",
      "In denoising of ray traced shadows, ambient occlusion and reflections with few samples.",
      "For expensive shading that stays stable across frames and can be cached."
    ],
    "whenNotToUse": [
      "When the signal changes fast without surface motion, such as flickering lights or video on a screen.",
      "When much of the image has no reliable velocity, as with many transparent layers.",
      "For single frame captures or right after a camera cut."
    ],
    "advantages": [
      "Spreads sampling cost over several frames.",
      "The pass cost grows with pixel count, not with scene complexity.",
      "Serves as a shared base for anti-aliasing, upscaling and denoising."
    ],
    "limitations": [
      "Disocclusions and screen edges have no history, so aliasing or noise shows there.",
      "Transparency, particles, reflections and shadows move differently from the surface that writes the motion vector.",
      "Resampling the history every frame with a bilinear filter builds up blur.",
      "It needs history and velocity buffers, which cost memory and bandwidth."
    ],
    "applications": [
      "Temporal Anti-Aliasing",
      "Temporal upscaling",
      "Real-time ray tracing denoising",
      "Cross-frame shading cache"
    ],
    "aiBasicPrompt": "Implement temporal reprojection in a fullscreen pass. Inputs: current color, history and velocity in UV units. Output: color accumulated with α = 0.1. Drop history that falls off screen. Check: with camera and scene still, the output converges without shimmering.",
    "aiAdvancedPrompt": "Implement a temporal reprojection resolve. Inputs: current HDR color, history, velocity in UV units (current minus previous, without jitter), current and previous depth, camera matrices of both frames. Compute prevUv = uv - v. Reject history that is off screen or whose stored linear depth differs from the expected one beyond a configurable relative threshold. Clamp history color to the min and max of the current 3x3 neighborhood. Blend with a configurable α and use α = 1 on camera cuts. Add a debug view of disocclusions. Check: an object crossing the screen leaves no visible trail.",
    "aiCaveats": [
      "Check the sign convention and unit of the velocity (UV, NDC or pixels) and the Y axis direction; a mistake here only shows under motion.",
      "Remove jitter from the matrices when computing velocity, or a still scene gets false motion.",
      "Compare depths in the same space: the current point must be expressed in the previous camera space.",
      "Use two alternating history targets, recreate and invalidate both on resize, and dispose of the old ones."
    ]
  },
  "subpixel-jitter": {
    "summary": "Offsets the camera projection by a different fraction of a pixel each frame, so temporal accumulation samples different points inside every pixel.",
    "technicalExplanation": "A regular frame always samples the scene at pixel centers, so edges and features smaller than a pixel fall between samples. Jitter shifts the projected image by (jx, jy), in pixels, within [-0.5, 0.5]; the sampled point inside the pixel moves the opposite way. In NDC the shift is (2*jx/width, -2*jy/height), at render resolution and with screen Y pointing down, and it goes into the projection matrix, so it is the same at every depth. The benefit only shows up when a temporal pass (TAA or an upscaler) combines the frames. A Halton sequence with bases 2 and 3 covers the pixel evenly. FSR2 suggests a cycle of ceil(8*n²) phases, where n is display width divided by render width.",
    "howItWorks": "1) Each frame, advance the index and wrap at the end of the cycle. 2) Compute Halton(i, 2) - 0.5 and Halton(i, 3) - 0.5. For i = 1, 2, 3 this gives (0, -0.167), (-0.25, 0.167) and (0.25, -0.389). 3) Convert to NDC: with jx = 0.25 and width 1920, the shift is 0.00026. 4) Apply the shift as a translation after the projection (translation matrix * projection) and render the whole scene. 5) Pass the same (jx, jy) to the temporal resolve. 6) Produce motion vectors without jitter, or tell the resolve they include it.",
    "problemsSolved": [
      "How do I smooth jagged edges without rendering several samples per pixel every frame?",
      "How do I recover detail smaller than a pixel when rendering at low resolution?"
    ],
    "whenToUse": [
      "When implementing TAA with a history buffer.",
      "When integrating temporal upscalers such as FSR2.",
      "In renderers that accumulate samples of a still scene over many frames."
    ],
    "whenNotToUse": [
      "With no temporal pass afterwards: the image just shakes.",
      "On UI, text and HUD, which should be drawn after the resolve without jitter."
    ],
    "advantages": [
      "Nearly free: it only changes the projection matrix.",
      "Spreads the cost of supersampling across frames.",
      "Leaves geometry and materials untouched."
    ],
    "limitations": [
      "When history is rejected (disocclusion, fast motion), a pixel has few samples and shows aliasing or flicker.",
      "A wrong sign or unit for the jitter in the resolve blurs the image or makes it vibrate.",
      "Rendering at lower resolution needs a negative mip bias, or textures look blurry."
    ],
    "applications": [
      "Temporal anti-aliasing in games.",
      "Temporal upscaling (FSR2, DLSS, XeSS).",
      "Progressive refinement in 3D viewers.",
      "Sample accumulation in ray tracing."
    ],
    "aiBasicPrompt": "Add subpixel jitter to my renderer: each frame, take Halton(2,3) minus 0.5 (in pixels), apply it to the projection as (2*jx/width, -2*jy/height) and check that a point moves exactly jx pixels on screen.",
    "aiAdvancedPrompt": "Implement the jitter for a TAA. Inputs: unjittered projection matrix, render and display resolution, frame index. Outputs: jittered matrix and offset (jx, jy) in pixels. Use Halton(2,3) with ceil(8*n²) phases, n = display width / render width. Keep the unjittered matrix for motion vectors and draw UI after the resolve. Acceptance: a still camera and scene produce zero motion vectors, and the mean offset over one cycle is close to zero.",
    "aiCaveats": [
      "The Y sign depends on the API and texture convention; test with a fixed offset.",
      "Do not stack the offset on last frame's matrix: always start from the original projection.",
      "In ray tracing, the jitter goes into ray generation: add the offset to the pixel center with the opposite sign to the one used in the projection."
    ]
  },
  "motion-vectors": {
    "summary": "A buffer with one 2D vector per pixel telling where the visible point was in the previous frame. TAA, temporal upscalers, motion blur and frame generation read it.",
    "technicalExplanation": "For each pixel, the vector is the difference between two projections of the same surface point: mv = previous_uv - current_uv. The current position uses this frame's matrices and pose. The previous one uses last frame's camera, object matrix, bones, morph targets and vertex shader displacement. Camera and object motion end up summed in one vector. Sign, Y axis and unit (pixels, UV or NDC) differ between APIs and SDKs. Keep subpixel jitter out of the calculation so a still scene yields zero. For static geometry, the vector can be derived from depth and the camera matrices. Moving objects need their own previous-frame data. The cost is a two-channel target, usually 16-bit float, plus transforming vertices twice.",
    "howItWorks": "1. Keep last frame's unjittered view-projection and each object's transforms. 2. In the vertex shader, compute the current and previous clip positions. 3. In the fragment shader, divide each by w and convert to UV. 4. Store previous_uv - current_uv, scaled by resolution if the consumer expects pixels. Example at width 1920: the point is at NDC x 0.10 now and was at 0.08. In UV that is 0.55 and 0.54. The vector is -0.01 in UV, or -19.2 pixels. 5. The consumer samples history at current_uv + mv.",
    "problemsSolved": [
      "How do I know where this pixel was in the previous frame?",
      "How can I accumulate samples over several frames without ghosting when things move?",
      "How do I blur the image along the direction each object is moving?"
    ],
    "whenToUse": [
      "When implementing TAA or integrating a temporal upscaler such as FSR, XeSS or DLSS.",
      "For motion blur that must handle each object's own movement.",
      "To reuse noisy results across frames, such as ambient occlusion or reflections."
    ],
    "whenNotToUse": [
      "When every frame is independent and you only run MSAA, FXAA or SMAA 1x.",
      "If only the camera moves and depth is enough to reproject inside the pass itself."
    ],
    "advantages": [
      "Covers camera, object and deformation motion in one format.",
      "Computed from geometry, with no motion estimation from the image.",
      "One buffer serves several temporal effects."
    ],
    "limitations": [
      "It holds the motion of only one surface per pixel: transparency, particles, reflections and shadows move differently and ghost.",
      "The vector does not say whether the point was visible before. Disocclusions need a depth test or history rejection.",
      "Animated textures and shader effects with no previous position produce wrong vectors.",
      "At edges, the background vector can win over the object's. Many temporal resolve passes dilate the vector using the texel closest to the camera."
    ],
    "applications": [
      "Temporal anti-aliasing",
      "Temporal upscaling",
      "Frame generation",
      "Per-pixel motion blur",
      "Temporal denoising"
    ],
    "aiBasicPrompt": "Add a motion vector pass to my renderer. Input: current and previous matrices. Output: an RG16F texture with previous_uv - current_uv, without jitter. Verify that a still camera and scene produce zero in every pixel.",
    "aiAdvancedPrompt": "Implement a velocity buffer. Inputs: unjittered current and previous view-projection, plus each object's previous model matrix, bones and morph targets. Output: RG16F with previous_uv - current_uv and a debug view. Derive the background with no geometry from camera rotation. On the first frame, teleports and cuts, set previous state equal to current or flag a history reset. Acceptance: sampling the previous frame at uv + mv lines up with the current one in non-disoccluded areas, with under 1 pixel of error for rigid and animated objects and a rotating camera.",
    "aiCaveats": [
      "Check the target SDK for vector direction, Y axis, unit and scale factor.",
      "If the matrices include jitter, a still scene will not give zero. Remove the jitter or tell the SDK.",
      "Update previous state once per frame, after drawing. With instancing, an index must refer to the same object in both frames.",
      "When resize recreates render targets, dispose the old ones and reset history."
    ]
  },
  "temporal-super-resolution": {
    "summary": "Unreal Engine 5's built-in temporal upscaler: it renders jittered frames at a lower resolution and accumulates their samples into a high-resolution history.",
    "technicalExplanation": "Each frame is rendered at reduced resolution with the sampling grid shifted by a subpixel jitter. Motion vectors and depth reproject the history, and the current frame is added to it. With a per-axis resolution fraction p, each frame provides p² samples per output pixel. Gathering 1 sample per pixel takes 1000 / (p² · fps) ms: at 50% and 60 fps that is 4 frames, about 67 ms. Where history is no longer valid (disocclusion, shading change, camera cut), it is rejected and the image is temporarily poorer. TSR runs after depth of field, so motion blur and bloom already work at the higher resolution. It does not depend on one vendor's hardware.",
    "howItWorks": "1. The engine renders the scene at a fraction of the output. E.g. 50% of 3840×2160 is 1920×1080, or 2.07 million pixels instead of 8.29 million. 2. The jitter moves the sample positions every frame. 3. TSR uses velocity and depth to find the same surface point in the history. 4. Shading rejection compares history with the current frame and decides how much to reuse. 5. The new sample is accumulated into the history, which on Epic and Cinematic is 200% of the output per axis. 6. The history is downsampled to output resolution and passed to the rest of post-processing.",
    "problemsSolved": [
      "How can a game run at 4K without shading all 8 million pixels every frame?",
      "How can jagged edges and shimmering fine detail be reduced without losing sharpness?"
    ],
    "whenToUse": [
      "Unreal Engine 5 projects bound by per-pixel GPU cost",
      "A single upscaling path for PC, Mac and consoles",
      "Together with dynamic resolution to hold a frame rate target"
    ],
    "whenNotToUse": [
      "CPU-bound or geometry-bound scenes, where fewer pixels barely help",
      "Hardware without Shader Model 5, outside the supported platforms",
      "Reference captures that need every pixel shaded in its own frame"
    ],
    "advantages": [
      "Fewer pixels shaded per frame",
      "Works on GPUs from several vendors",
      "Also handles anti-aliasing"
    ],
    "limitations": [
      "Objects without correct velocity (translucency, material animation) leave trails or blur",
      "Disocclusions and camera cuts need several frames to converge, longer at low fps or resolution",
      "A 200% history makes its update about 4x more expensive and uses more memory",
      "Thin geometry at grazing angles can produce moiré and flicker"
    ],
    "applications": [
      "4K games rendered from 1080p",
      "Dynamic resolution on PlayStation 5 and Xbox Series S|X",
      "Nanite and Lumen scenes where per-pixel cost dominates",
      "Real-time visualization and virtual production"
    ],
    "aiBasicPrompt": "Set up TSR in an Unreal Engine 5 project with 4K output. Provide the console commands for 50%, 58% and 66% screen percentage and measure frame cost with stat GPU for each. Success criterion: a table of GPU ms per setting.",
    "aiAdvancedPrompt": "Diagnose ghosting and blur with TSR in a UE5 project. Inputs: a scene capture, the list of translucent and animated materials, target fps and output resolution. Use r.TSR.Visualize to locate history rejection. Check velocity on translucency, the Has Pixel Animation option and the Previous Frame Switch node for World Position Offset. Compare r.TSR.History.ScreenPercentage at 100 and 200. Outputs: cause per artifact, fix and cost in ms measured with stat GPU. Success criterion: no trail on the same camera path.",
    "aiCaveats": [
      "r.ScreenPercentage sets render resolution; r.TSR.History.ScreenPercentage sets history resolution, from 100 to 200. They are different values",
      "The percentage is per axis: 50% means a quarter of the pixels",
      "r.TSR variables change between engine versions; check the project's version",
      "An animated material without velocity can be mistaken for flicker and leave a trail"
    ]
  },
  "dlss": {
    "summary": "NVIDIA upscaler that runs a neural network on Tensor Cores to reconstruct a high-resolution frame from lower-resolution frames.",
    "technicalExplanation": "DLSS Super Resolution is temporal reconstruction. The engine renders at a lower resolution and offsets the camera by a subpixel amount each frame (jitter). The network combines color, depth, motion vectors and history to estimate the frame at output resolution. Performance mode scales by 2 per axis, so only 1/4 of the pixels are shaded: 1920x1080 for 4K. That is where the speedup comes from, minus the fixed cost of the network, which depends on output resolution, model and GPU. The DLSS family also includes Ray Reconstruction and Frame Generation, which are separate features. It only runs on NVIDIA RTX GPUs.",
    "howItWorks": "1. Pick a mode: Quality 1.5x, Balanced 1.724x, Performance 2x, Ultra Performance 3x per axis.\n2. Apply Halton jitter to the projection. Phases ≈ 8 × scale²: at 2x, 32 phases.\n3. Render color, depth and motion vectors at the internal resolution.\n4. Set mip bias = log2(render width / output width) - 1. At 2x that is -2.\n5. Call DLSS before tone mapping, passing jitter and exposure.\n6. Run post effects and UI at output resolution.",
    "problemsSolved": [
      "How can a game run at 4K when the GPU cannot shade every pixel in time?",
      "How can heavy ray tracing stay on without losing frame rate?",
      "How can aliasing and shimmering be reduced without paying for supersampling?"
    ],
    "whenToUse": [
      "DirectX 11, DirectX 12 or Vulkan applications on RTX GPUs where pixel shading dominates the frame.",
      "Renderers that already have, or can produce, correct jitter, depth and motion vectors.",
      "DLAA (1x scale) when there is GPU headroom and only antialiasing is needed."
    ],
    "whenNotToUse": [
      "The bottleneck is CPU or geometry work: lowering internal resolution barely changes frame time.",
      "The audience uses AMD, Intel or mobile GPUs, or runs in the browser, where the SDK is not available.",
      "The image must be reproducible pixel by pixel, as in measurement or scientific visualization."
    ],
    "advantages": [
      "Shades only a fraction of the output pixels.",
      "Does antialiasing and upscaling in one pass.",
      "The model can be updated without redoing the engine integration."
    ],
    "limitations": [
      "Wrong or missing motion vectors on particles, water or shader animation cause ghosting.",
      "Thin geometry can drop out of the low-resolution input and come back with holes or flicker.",
      "It is proprietary, needs RTX hardware, and the network costs GPU time and VRAM, more at high resolutions and with heavier presets."
    ],
    "applications": [
      "AAA games with ray tracing or path tracing.",
      "Real-time architectural visualization.",
      "PC simulators and virtual reality.",
      "Viewports of 3D tools running on RTX GPUs."
    ],
    "aiBasicPrompt": "Integrate DLSS Super Resolution into my renderer. Inputs: color, depth, motion vectors and jitter at render resolution. Output: color at display resolution. Expose the quality modes and verify that a still camera converges without shaking.",
    "aiAdvancedPrompt": "Integrate DLSS Super Resolution (NGX or Streamline) into my DirectX 12 or Vulkan engine. Query the optimal render resolution per mode. Generate Halton jitter with 8 × scale² phases, motion vectors in render-resolution pixels (RG16F or RG32F) pointing to the previous frame, and mip bias log2(render/output) - 1. Evaluate before tone mapping with correct exposure and signal a reset on camera cuts. Pass criteria: no shaking with a still camera, no trails on animated objects, and GPU time measured per mode.",
    "aiCaveats": [
      "Motion vectors in UV or NDC need scaling to pixels; a flipped sign or Y axis smears moving images.",
      "Jitter is reported in render-resolution pixels, between -0.5 and 0.5; the wrong convention makes the image shake.",
      "Without a history reset on camera cuts or scene changes, the old frame bleeds into the new one.",
      "Check current documentation for presets and GPU requirements: they change between SDK versions."
    ]
  },
  "xess": {
    "summary": "Intel's temporal upscaler: a neural network rebuilds the final-resolution image from smaller jittered frames, running on XMX or DP4a.",
    "technicalExplanation": "The game renders each frame with fewer pixels and offsets the camera by a fraction of a pixel (jitter), so samples land on different positions over time. XeSS aligns the history using motion vectors, and a neural network decides how to blend it with the current frame. Shading cost falls with the square of the scale factor: at 2.0x per axis you shade 1/4 of the pixels. The price is a fixed inference cost that depends on output resolution and GPU. The network runs on XMX, the matrix units in Arc GPUs, or on DP4a, a dot product of four 8-bit integers, through HLSL shaders on other GPUs with Shader Model 6.4. XeSS takes the place of TAA.",
    "howItWorks": "1) Pick a preset and ask the SDK for the input resolution. 2) Jitter the projection matrix every frame. 3) Render color, depth and motion vectors. 4) Run XeSS before tone mapping. 5) Apply post-processing and UI at final resolution. Example: a 2560x1440 output in Balanced (2.0x) takes a 1280x720 input. The mip bias is log2(1280/2560) = -1. The jitter sequence needs at least 8 · 2² = 32 samples.",
    "problemsSolved": [
      "How do I keep frame rate at 1440p or 4K without shading every pixel?",
      "How do I recover fine detail from a low-resolution render without jagged edges?"
    ],
    "whenToUse": [
      "The game is bound by per-pixel GPU cost",
      "The engine already produces jitter, depth and motion vectors for TAA",
      "You want a neural upscaler that also runs outside Intel GPUs"
    ],
    "whenNotToUse": [
      "The bottleneck is the CPU or geometry",
      "The engine cannot provide reliable motion vectors",
      "The target is a WebGL browser app with no access to the native SDK"
    ],
    "advantages": [
      "Cuts the number of shaded pixels",
      "Handles temporal anti-aliasing in the same pass",
      "Offers a Native AA mode (1.0x) for anti-aliasing only"
    ],
    "limitations": [
      "Wrong or missing motion vectors on particles and transparency cause ghosting",
      "Inference has a cost, and on a weak GPU or at a low scale factor the gain can vanish",
      "Camera cuts require a history reset, or the previous scene bleeds through",
      "Preset scale factors changed in SDK 1.3, so hardcoded values go stale"
    ],
    "applications": [
      "3D PC games",
      "Intel integrated and handheld GPUs",
      "Ray tracing modes on a tight budget",
      "Real-time visualization on D3D12 or Vulkan"
    ],
    "aiBasicPrompt": "Integrate XeSS Super Resolution into my D3D12 renderer in place of TAA. Inputs: color, depth, motion vectors and jitter. Output: color at final resolution. Validate with a still and a moving camera, with no visible ghosting.",
    "aiAdvancedPrompt": "Integrate XeSS-SR into the renderer. Get the input resolution for the chosen preset from the SDK. Apply Halton jitter in [-0.5, 0.5] with at least 8 · (output_width / input_width)² phases. Provide motion vectors in pixels, from the current frame to the previous one, without jitter. Apply a mip bias of log2(input / output). Run before tone mapping, reset history on cuts and draw UI afterwards. Acceptance: still and moving captures show no shimmer or trails, and GPU time is lower than native rendering.",
    "aiCaveats": [
      "Check the motion vector convention: units, Y axis direction and whether jitter is included",
      "Do not hardcode scale, mip bias or jitter length per preset: query the SDK version in use",
      "Do not apply grain, motion blur or UI before XeSS",
      "Do not assume XMX on other vendors' GPUs; on D3D11, XeSS runs only on Intel Arc"
    ]
  },
  "fsr": {
    "summary": "AMD's open upscaler: render at a lower resolution and rebuild the output. FSR 1 is spatial; FSR 2 and later accumulate previous frames.",
    "technicalExplanation": "Per-pixel cost grows with resolution: at 2x per axis, the scene is shaded with 1/4 of the output pixels. FSR 1 uses only the current frame: EASU resamples with an approximate Lanczos filter steered by edge direction, and RCAS sharpens afterwards. It cannot recover detail missing from the input, which must already be anti-aliased. FSR 2 is temporal: the camera gets subpixel jitter and the algorithm reprojects history with motion vectors and depth, gathering samples over several frames. FSR 3 pairs temporal upscaling with frame generation, and FSR 4 replaces the upscaler heuristics with a machine learning model that has stricter hardware requirements.",
    "howItWorks": "1) Render at a lower resolution: for 3840x2160 in Performance mode (2x), that is 1920x1080. 2) FSR 1: after anti-aliasing and tone mapping, EASU reads 12 texels, estimates edge direction, stretches the kernel and clamps the result to the min and max of the 4 nearest texels; RCAS sharpens with a 5-tap cross filter. 3) FSR 2+: jitter with ceil(8 × scale²) phases (32 at 2x), feed color, depth and motion vectors, reproject history, reject what became invalid, accumulate and sharpen. 4) Draw the UI at output resolution.",
    "problemsSolved": [
      "How do I keep the frame rate at 4K without shading every pixel?",
      "How do I enlarge a small rendered image without bilinear blur?",
      "How do I upscale on GPUs from several vendors without dedicated AI hardware?"
    ],
    "whenToUse": [
      "When per-pixel GPU cost is the bottleneck",
      "FSR 1 when the engine provides no motion vectors or jitter",
      "FSR 2+ when the engine supplies color, depth, motion vectors and jitter"
    ],
    "whenNotToUse": [
      "When the CPU or vertex work is the bottleneck: lowering resolution barely changes frame time",
      "FSR 1 on an aliased or noisy image",
      "When text and thin lines must be exact at native resolution"
    ],
    "advantages": [
      "Open source under the MIT license in versions 1 and 2",
      "FSR 1 is a post-processing pass that is easy to integrate",
      "FSR 2+ also replaces the engine's temporal anti-aliasing"
    ],
    "limitations": [
      "FSR 1 enlarges the aliasing and flicker already in the input",
      "In temporal mode, wrong or missing motion vectors cause ghosting on particles, transparencies and animated textures",
      "RCAS outputs NaN on negative input and expects [0, 1] color in perceptual space",
      "FSR 4 does not run on all the hardware that runs FSR 1 to 3"
    ],
    "applications": [
      "PC and console games",
      "Handhelds and integrated GPUs",
      "Dynamic resolution to hold frame time",
      "Real-time 3D viewing on high-density screens"
    ],
    "aiBasicPrompt": "Integrate FSR 1 into my renderer. Input: anti-aliased, tone-mapped color in sRGB [0, 1]. Output: screen resolution. Passes: EASU then RCAS, with UI drawn last. Validate by comparing captures against bilinear and native.",
    "aiAdvancedPrompt": "Integrate an FSR 2 or 3 temporal upscaler into my renderer. Render-resolution inputs: linear color, depth, unjittered motion vectors in the scale the API expects, exposure and a reactive mask for transparencies. Jitter the projection with ceil(8 × scale²) phases and use mip bias log2(render/output) - 1. Reset history on camera cuts. Expose the 1.5x, 1.7x and 2x modes. Criteria: a still image converges without shimmering, moving objects leave no trail and GPU time stays below native.",
    "aiCaveats": [
      "State which FSR version to use: FSR 1 and FSR 2+ need different inputs",
      "Check motion vector sign and units; a wrong motionVectorScale blurs everything in motion",
      "Do not run RCAS on linear HDR without converting to [0, 1]; apply film grain after upscaling"
    ]
  },
  "dynamic-resolution-scaling": {
    "summary": "Adjusts the internal resolution of the 3D scene from measured GPU time so the frame fits its budget. The image is then rescaled to the output resolution.",
    "technicalExplanation": "DRS is a feedback loop: its input is the GPU time of past frames and its output is the per-axis scale s. Pixel count grows with s², so if all cost were per pixel, the scale that hits the target would be s_new = s × √(T_target / T_gpu). Geometry, shadows and other fixed costs do not shrink with s, so the controller approaches the value in steps. It uses headroom below the budget, a dead zone to avoid oscillation, minimum and maximum bounds, and a fast drop when frames run over. It only raises the frame rate when the bottleneck is GPU work that depends on resolution. The controller reduces dropped frames but cannot guarantee they disappear: measurements arrive late and a spike can slip through.",
    "howItWorks": "1) Allocate render targets at the maximum size. 2) Measure GPU time with timer queries and smooth over a few frames. 3) Compare with the target, for example 15 ms in a 16.7 ms budget. 4) With s = 1.0 and 20 ms measured, s_new = √(15 / 20) ≈ 0.87; at 1920×1080 that is about 1663×935. 5) Limit the step: drop fast, rise slowly and ignore small changes. 6) Draw the scene into a smaller viewport of the target, clamp UVs to the used area and upscale. 7) Draw the UI at native resolution.",
    "problemsSolved": [
      "How do I hold 60 fps when explosions and heavy effects overload the graphics card?",
      "How can my game run smoothly on different machines without players touching graphics settings?"
    ],
    "whenToUse": [
      "The bottleneck is per-pixel GPU cost and load varies widely between scenes.",
      "Hitting the target frame rate matters more than constant sharpness.",
      "The pipeline already has an upscale pass, such as TAA upsampling, FSR or DLSS."
    ],
    "whenNotToUse": [
      "The game is CPU-bound or vertex-bound: lowering resolution wins back no time.",
      "The output needs exact pixels, such as captures, CAD tools or pixel art.",
      "The platform has no reliable GPU time measurement."
    ],
    "advantages": [
      "Trades sharpness for frame time only when load rises.",
      "Keeps the UI sharp because it is drawn at native resolution.",
      "With a viewport, the scale changes without reallocating textures."
    ],
    "limitations": [
      "Passes that read the target with 0 to 1 UVs sample the unused area and bleed color at the edges.",
      "GPU time arrives one or more frames late, so short spikes blow the budget.",
      "With vsync, the frame interval hides GPU headroom; the controller needs a GPU timer.",
      "Temporal effects break if history and motion vectors ignore that the scale changed."
    ],
    "applications": [
      "Console games with a fixed 30 or 60 fps target",
      "VR applications, where a missed frame causes discomfort",
      "Phone and laptop games under thermal or battery limits",
      "Web 3D viewers on high-density displays"
    ],
    "aiBasicPrompt": "Implement dynamic resolution (DRS) in my renderer. Input: GPU time per frame and a target in ms. Output: a per-axis scale between 0.5 and 1.0 applied to the 3D scene, with the UI at native resolution. Acceptance: under heavy pixel load, GPU time returns below target within 1 second.",
    "aiAdvancedPrompt": "Implement a DRS controller. Inputs: GPU time from asynchronous timer queries, a target with headroom below the budget, minimum and maximum scale. Compute the ideal scale as s × √(target / measured), use a dead zone of about 5%, drop fast, rise slowly and react immediately after consecutive over-budget frames. Allocate targets at maximum size and change only the viewport; adjust UVs with the actual integer pixel ratio. Update TAA and motion vectors with each frame's scale. If no timer exists, keep a fixed scale. Verify with an artificial load test that the scale converges without oscillating and that no color bleeds at the edges.",
    "aiCaveats": [
      "Do not use the requestAnimationFrame interval as GPU time: with vsync it is pinned to the display rate.",
      "In WebGL and WebGPU the GPU timer is optional; detect support before relying on it.",
      "The scale is per axis: 0.5 means a quarter of the pixels, not half.",
      "Resizing the canvas or recreating targets on every adjustment causes hitches; change the viewport."
    ]
  },
  "frame-generation": {
    "summary": "Creates synthetic frames between rendered ones using optical flow and motion vectors. Displayed FPS goes up, but input response does not follow.",
    "technicalExplanation": "With interpolation, generated frame G sits between real frames N and N+1. N+1 must therefore be finished before G can be shown, and it is held back to keep pacing even. With one generated frame and a real frame interval T, the screen updates every T/2 and the extra delay is about T/2 plus the generation cost. Input and simulation stay at the real rate: 120 displayed FPS built from 60 real ones respond like 60 at best. Motion vectors describe geometry. Optical flow, estimated from the images, covers shadows, reflections and particles that the vectors do not track. Tools that shorten the render queue, such as NVIDIA Reflex, offset part of the delay, but they also work without generation.",
    "howItWorks": "1. The game renders frame N+1 and hands over color, depth and motion vectors. 2. An optical flow pass compares N and N+1. 3. Each pixel of the in-between frame fetches color from both neighbors, half the displacement to each side. Newly revealed regions exist in only one of them and need a mask or a fill. 4. The HUD is composited separately so it does not warp. 5. Presentation shows G and then N+1 at even intervals. Example: at 60 real FPS, T = 16.7 ms and the screen shows 120 FPS, one frame every 8.3 ms. If generation costs 3.3 ms of GPU time, the real rate drops to 50 and the displayed rate is 100.",
    "problemsSolved": [
      "How can motion look smoother on a 120 Hz or faster display without rendering twice as many frames?",
      "How can displayed FPS go up when the CPU is the bottleneck?"
    ],
    "whenToUse": [
      "Games with smooth camera motion and an already high real rate; AMD recommends at least 60 FPS before interpolation for FSR 3",
      "High refresh rate displays, preferably with variable refresh",
      "CPU-bound scenes where the GPU has headroom"
    ],
    "whenNotToUse": [
      "Low real frame rate; AMD advises avoiding less than 30 FPS before interpolation",
      "Competitive games where every millisecond of response matters",
      "Benchmarks or performance targets that must measure actually rendered frames"
    ],
    "advantages": [
      "Improves perceived smoothness of motion",
      "Needs no extra simulation or draw call work per generated frame",
      "Reuses data that a temporal renderer already produces"
    ],
    "limitations": [
      "Adds latency because the real frame is held back",
      "Disocclusions, thin objects, transparency and text can ghost or warp",
      "Costs GPU time and video memory, which can lower the real rate",
      "Camera cuts without a reset signal blend two unrelated scenes"
    ],
    "applications": [
      "AAA games with heavy ray tracing",
      "Flight simulators and CPU-bound games",
      "PC performance modes on high refresh monitors",
      "Real-time visualization with continuous camera motion"
    ],
    "aiBasicPrompt": "Explain and implement a 2D frame interpolation prototype: inputs are two frames and a motion field in pixels; output is the middle frame. Test with a square that moves 8 px and check that it appears shifted by 4 px.",
    "aiAdvancedPrompt": "Integrate 2x frame generation into a renderer that already outputs color, depth and motion vectors. Inputs: HUD-less color, depth, motion vectors in the sign and scale the SDK expects, camera matrix without jitter and a reset flag on cuts. Outputs: the in-between frame and evenly paced presentation, with the HUD composited afterwards. Verifiable criteria: log real and displayed FPS separately, measure click-to-photon latency with the feature on and off, and review generated frames on disocclusions, particles, HUD and camera cuts.",
    "aiCaveats": [
      "Do not present displayed FPS as rendered FPS or as a responsiveness gain",
      "Wrong sign, scale or space in motion vectors (pixels or UV, with or without jitter) produces trails",
      "Interpolating the HUD with the scene warps text and crosshairs",
      "Do not confuse it with upscaling: generating frames and raising resolution are separate passes"
    ]
  }
};
