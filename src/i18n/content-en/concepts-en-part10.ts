import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART10: Record<string, ConceptTranslationEn> = {
  "hdr-rendering": {
    "summary": "Computes the image in linear values that may exceed 1, stores it in a float buffer and applies exposure and tone mapping for the display only at the end.",
    "technicalExplanation": "The scene buffer is scene-referred: each pixel holds a linear quantity proportional to light, with no ceiling at 1. An 8-bit target clips everything above 1 and loses the difference between a white wall and the sun. You do not need 32 bits per channel. Real-time renderers usually use RGBA16F (8 bytes per pixel, maximum 65504) or R11G11B10F (4 bytes, no alpha and no negatives, maximum 65024 in R and G and 64512 in B). At 1920×1080 that is about 16.6 MB or 8.3 MB, against 33.2 MB for RGBA32F. Output follows this order: linear color × exposure, tone mapping, transfer encoding (sRGB on an SDR screen). HDR rendering does not require an HDR monitor.",
    "howItWorks": "1. Load color textures as sRGB so they reach the shader as linear values. 2. Render the scene into an RGBA16F or R11G11B10F target. 3. Run energy-dependent effects such as bloom on the linear buffer. 4. Multiply by exposure. 5. Apply the tone mapping curve. 6. Encode for the display. Example with exposure 0.25 and Reinhard x/(1+x): luminance 4 becomes 1 and then 0.5; luminance 16 becomes 4 and then 0.8. An 8-bit target would have clipped both to 1 and they would look identical.",
    "problemsSolved": [
      "Why do the sky and lamps turn into flat white patches in my scene?",
      "How can I lower the exposure and get blown-out detail back?",
      "Why does bloom pick up white walls along with the light sources?"
    ],
    "whenToUse": [
      "Scenes with sun, emissives, or interior and exterior in the same frame",
      "Pipelines with bloom, auto exposure, motion blur or depth of field",
      "PBR lighting with intensities in physical units"
    ],
    "whenNotToUse": [
      "UI, flat 2D art or unlit styles where no value goes above 1",
      "Very constrained GPUs where the extra pass and larger buffer break the budget"
    ],
    "advantages": [
      "Keeps intensity differences between highlights",
      "Lets you change exposure and curve without recomputing lighting",
      "Bloom and blurs work on the real energy of the sources"
    ],
    "limitations": [
      "RGBA16F doubles memory and bandwidth compared with RGBA8",
      "Half floats overflow above 65504; physical units such as sun lux need pre-exposure",
      "R11G11B10F has no alpha or sign and blue has less precision, which can cause hue-shifted banding",
      "A single Inf or NaN pixel spreads into blocks or blotches through bloom"
    ],
    "applications": [
      "3D games with PBR lighting",
      "Architectural visualization with windows and sunlight",
      "Product configurators with strong reflections",
      "Virtual production and CGI compositing"
    ],
    "aiBasicPrompt": "Convert my renderer to HDR: draw the scene into a linear RGBA16F target and add a final pass with exposure, tone mapping and sRGB encoding. Check that an emissive of 16 and a wall of 1 reach the screen with different values.",
    "aiAdvancedPrompt": "Implement a scene-referred HDR pipeline. Inputs: scene, exposure in stops (EV) and format (RGBA16F or R11G11B10F, with a check that it is renderable). Outputs: linear buffer and final sRGB image. Order: linear lighting, bloom, exposure 2^EV, tone mapping, sRGB exactly once. Apply pre-exposure if lights use physical units. Discard NaN and Inf before bloom. Criteria: a pixel of value 16 reads back above 1 from the scene buffer; lowering 2 stops widens the on-screen difference between 4 and 16; the UI is drawn after tone mapping and keeps its colors.",
    "aiCaveats": [
      "In WebGL 2, rendering to R11F_G11F_B10F or RGBA32F requires the EXT_color_buffer_float extension; for RGBA16F either that one or EXT_color_buffer_half_float is enough",
      "Without decoding sRGB textures to linear, lighting math is wrong even in a float buffer",
      "Applying sRGB or tone mapping twice washes out the image",
      "R11G11B10F clamps negatives to zero and stores no alpha; avoid it in passes that depend on either"
    ]
  },
  "aces": {
    "summary": "The Academy's color management standard: it brings cameras and CG into common linear spaces and produces each display's image through an output transform.",
    "technicalExplanation": "ACES separates the scene from the display. Values are scene-referred: proportional to light in the scene and allowed to exceed 1. Interchange uses ACES2065-1, linear with AP0 primaries. Rendering and compositing use ACEScg, linear with AP1 primaries, and grading usually happens in ACEScct, a log encoding in AP1. The Input Transform (formerly IDT) takes camera data to ACES2065-1. The Output Transform takes ACES to a specific display: a rendering step (tone and gamut), then display encoding. In ACES 1 this was RRT + ODT, with tone mapping on AP1 RGB channels. ACES 2 applies the tone scale only to lightness J of a color appearance model (JMh) and compresses chroma and gamut in separate steps.",
    "howItWorks": "1. Each source enters through its Input Transform; sRGB textures are linearized and converted to AP1. 2. Lighting and compositing happen in linear ACEScg. 3. Grading works on scene data, before the output. 4. The Output Transform for the monitor, projector or HDR display produces the final signal. Example: going from AP0 to AP1 is a 3x3 matrix. The AP0 pixel (0.5, 0.2, 0.1) becomes about (0.657, 0.187, 0.103) in ACEScg. Gray (0.18, 0.18, 0.18) stays put, because each matrix row sums to 1 and both spaces share the same white point.",
    "problemsSolved": [
      "How do I make 3D renders and footage from different cameras match in one composite?",
      "How do I deliver the same film in SDR and HDR without regrading from scratch?"
    ],
    "whenToUse": [
      "Productions that mix several cameras, CG and VFX across studios",
      "Delivery to several displays, such as SDR, cinema and HDR",
      "Archiving a display-independent master"
    ],
    "whenNotToUse": [
      "UI and brand colors that must reach the screen at their exact sRGB values",
      "Simple web projects with one source and sRGB output, where a single tone mapper is enough"
    ],
    "advantages": [
      "One shared working space for different sources",
      "A wide working gamut that keeps saturated colors outside sRGB",
      "Changing displays means swapping the output transform while the scene stays as is"
    ],
    "limitations": [
      "An sRGB texture or color used as if it were ACEScg comes out with wrong saturation and hue",
      "The Output Transform changes contrast and saturation: an input sRGB hex will not reappear unchanged on screen",
      "ACES 1 and ACES 2 produce different images; projects and LUTs must pin the version",
      "One-line ACES curves used in real time are approximations and do not reproduce the full Output Transform"
    ],
    "applications": [
      "Film and series pipelines",
      "VFX rendering and compositing",
      "Color grading with SDR and HDR deliverables",
      "Master archiving"
    ],
    "aiBasicPrompt": "Set up my render project for ACES: color textures converted from sRGB to ACEScg, lighting in linear ACEScg and an sRGB Output Transform at the end. Return the color space of every input and confirm that data textures are not converted.",
    "aiAdvancedPrompt": "Build an ACES pipeline with OpenColorIO using an official ACES config. Inputs: type and color space of each texture, clip and render, plus the target displays. Outputs: a conversion table per input, ACEScg as the working space, one display and view per screen, and a pinned ACES version. Do not convert normal, roughness or mask maps. Verify that 0.18 gray in ACES2065-1 stays 0.18 in ACEScg and that the Output Transform is applied exactly once, with no extra tone mapping or gamma after it.",
    "aiCaveats": [
      "Check the primaries: AP0 is for interchange and AP1 for rendering and grading; swapping them shifts color",
      "Do not apply sRGB gamma or tone mapping after the Output Transform, which already encodes for the display",
      "RRT and ODT are ACES 1 names; in ACES 2 configs look for Output Transform, display and view",
      "Keep intermediate buffers in floating point; 8 bits clips values above 1"
    ]
  },
  "filmic-tone-curve": {
    "summary": "An S-shaped curve with a toe, a near-linear section and a shoulder that maps HDR color to the output range, imitating film: dense shadows and highlights that compress gradually.",
    "technicalExplanation": "The curve takes exposed linear color and handles three regions. The toe, near black, has a lower slope than the middle and deepens the shadows. The near-linear section sets midtone contrast. The shoulder lowers the slope near white to compress highlights. In Hable's Uncharted 2 version, f(x) = (x(Ax+CB)+DE) / (x(Ax+B)+DF) - E/F and the output is f(x)/f(W), where W is the white point. A drives the shoulder, B and C the linear section, and D, E and F the toe. The curve must be increasing, map 0 to 0 and W to 1. sRGB encoding follows, unless the curve already includes gamma.",
    "howItWorks": "1. Multiply linear color by exposure. 2. Pick the joints and the white point: toe up to (0.2, 0.1), line up to (0.6, 0.7), W = 1.2. 3. The line has slope m = 1.5. 4. The toe is a power y0·(x/x0)^n with n = m·x0/y0 = 3, so x = 0.1 outputs 0.0125. 5. The shoulder is the mirrored power from (W, 1), exponent 3, so x = 0.9 outputs 0.9625. 6. Apply the curve to R, G and B, then encode for the display.",
    "problemsSolved": [
      "How do I stop skies and lamps from turning into flat white patches in my render?",
      "How do I get deep blacks and cinematic contrast without clipping shadow detail?",
      "How can I adjust shadows without touching the highlights?"
    ],
    "whenToUse": [
      "HDR rendering to an SDR display when art direction needs separate control of shadows and highlights.",
      "A game or visualization where the contrast of a ready-made operator does not fit.",
      "A curve baked into a LUT together with color grading."
    ],
    "whenNotToUse": [
      "Data or product color visualization where output must match input.",
      "A pipeline that already outputs through ACES or AgX, since a second curve compresses twice.",
      "An image that is already SDR and gamma encoded."
    ],
    "advantages": [
      "Toe and shoulder can be tuned without redrawing the whole curve.",
      "Low cost: a few operations per channel, or one LUT fetch.",
      "The piecewise power version has an analytic inverse per segment."
    ],
    "limitations": [
      "Applied per channel, it shifts the hue and saturation of intense colors.",
      "Hable's rational parameters are coupled: changing one affects more than one region.",
      "Everything above W clips, and wrong exposure pushes the whole scene into the toe or the shoulder."
    ],
    "applications": [
      "Game post-processing.",
      "Real-time architectural visualization.",
      "Cutscenes and photo mode.",
      "Display LUT generation."
    ],
    "aiBasicPrompt": "Implement Hable's filmic curve in a shader: take linear HDR color and exposure, return linear 0 to 1 output as f(x)/f(W) with W = 11.2. Check that black maps to 0 and W maps to 1.",
    "aiAdvancedPrompt": "Build a tone mapping pass with a three-segment filmic curve (toe, line, shoulder). Inputs: linear HDR texture, exposure in EV, x0, y0, x1, y1 and W. Output: SDR color. Solve the power exponents so value and slope match at the joints, apply per channel and do sRGB encoding exactly once at the end. Optionally bake a 1D LUT with denser sampling near black. Accept if the curve is monotonic over 1024 samples, f(0) = 0, f(W) = 1 and the slope difference at the joints is below 0.01.",
    "aiCaveats": [
      "The curve expects linear color; applied after sRGB gamma it crushes shadows.",
      "Hable's A to F curve outputs linear values and needs sRGB encoding; the Hejl and Burgess-Dawson curve already includes gamma. Do not swap them without revisiting that step.",
      "Without clamping input at W, the shoulder power gets a negative base and can produce NaN in the shader."
    ]
  },
  "agx": {
    "summary": "Display transform that compresses HDR with a sigmoid curve in log space and pushes heavily exposed colors toward white.",
    "technicalExplanation": "AgX, created by Troy Sobotka, turns linear scene color into display color with three ideas. An inset matrix moves the primaries toward gray. Each channel is log2 encoded over a fixed window and then shaped by a sigmoid curve. An outset matrix restores part of the saturation. In the three.js version, x = clamp((log2(v) + 12.47393) / 16.5, 0, 1), which covers 16.5 stops, from -10 to +6.5 around 0.18 middle gray. Because the inset gives all three channels some value even for a pure color, they all climb the curve as exposure rises and the color converges to white. Cost per pixel is fixed: a few matrices, one log2, one polynomial and one power.",
    "howItWorks": "1) Apply exposure and convert to linear Rec.2020. 2) Multiply by the inset matrix. 3) Take log2 and normalize to 0..1. 4) Apply the sigmoid (a degree 6 polynomial in three.js). 5) Optionally apply a look (slope, power, saturation). 6) Apply the outset matrix, raise to 2.2 and convert back to linear sRGB. Example: 0.18 gray becomes x ≈ 0.606 and leaves the curve at ≈ 0.497. In Rec.2020, before the conversion back to sRGB, a pure red (1, 0, 0) comes out near (0.62, 0.14, 0.10). With 64 times more light it comes out near (1.00, 0.94, 0.92).",
    "problemsSolved": [
      "How do I stop very strong colored lights from turning into flat blobs of saturated color?",
      "How do I show a scene with sun, fire and shadows on a normal screen without blowing out the highlights?",
      "How do I make my browser render look like Blender's view transform?"
    ],
    "whenToUse": [
      "HDR scenes with colored emissives, neon, fire or a very bright sky.",
      "Pipelines that need a look close to Blender 4.0 or later.",
      "Photoreal rendering where highlights should lose saturation gradually."
    ],
    "whenNotToUse": [
      "UI, text or brand colors that must come out with exact values.",
      "HDR output on a capable monitor using the three.js version, which only produces LDR.",
      "Stylized art that relies on saturated primaries even under strong light."
    ],
    "advantages": [
      "Highlights move to white gradually, without abrupt color clipping.",
      "Constant cost per pixel, suited to a final GPU pass.",
      "It has been Blender's default view transform since 4.0, which helps match DCC and engine."
    ],
    "limitations": [
      "The image has less contrast and saturation than with curves such as ACES, and often needs a look or color grading.",
      "Shader versions are approximations: three.js and Blender do not produce identical pixels.",
      "Values more than 6.5 stops above middle gray are clipped at the curve input.",
      "The three.js version handles colors outside the sRGB gamut with a simple clamp."
    ],
    "applications": [
      "Final rendering in games and web 3D viewers.",
      "Product visualization with strong studio lights.",
      "Scenes with fire, explosions and glowing signs.",
      "Previewing assets authored in Blender."
    ],
    "aiBasicPrompt": "Enable AgX tone mapping in my renderer's final pass. Input: linear HDR color. Output: LDR color, with the sRGB conversion done exactly once. Expose exposure as a parameter. Check that a red emissive turns nearly white as exposure increases.",
    "aiAdvancedPrompt": "Implement AgX as the final fragment shader. Input: linear sRGB HDR texture and an exposure uniform. Order: exposure, convert to linear Rec.2020, inset matrix, log2 clamped to [-12.47393, 4.026069] and normalized, sigmoid, outset matrix, pow 2.2, back to linear sRGB, clamp and sRGB encoding. Use the matrices from three.js AgXToneMapping and respect GLSL column-major order. Criteria: 0.18 gray leaves the sigmoid near 0.497; gray input stays neutral; red (64, 0, 0) in Rec.2020 comes out with G and B above 0.9.",
    "aiCaveats": [
      "GLSL matrices are column-major. Pasting rows as columns tints the neutrals.",
      "Input must be linear. A texture or buffer already in sRGB gives a washed out image.",
      "Do not apply gamma twice: AgX's pow 2.2 returns linear values before the output sRGB encoding.",
      "Do not stack AgX with another tone mapper in the same pipeline."
    ]
  },
  "color-grading": {
    "summary": "Artistic adjustment of an image's color, by tonal range or channel, to set mood and visual unity, using controls such as lift, gamma, gain, offset and saturation.",
    "technicalExplanation": "It is a function applied to every pixel. In the ASC CDL standard, each RGB channel goes through out = (in × slope + offset)^power, then saturation blends the result with luma: out = Y + sat × (c − Y), where Y = 0.2126R + 0.7152G + 0.0722B (Rec. 709). Slope scales from black, offset shifts the whole range, and power bends the midtones while 0 and 1 stay put. Lift, gamma and gain are the related controls colorists work with: they act mostly on shadows, midtones and highlights, but the ranges overlap and the formula differs between programs. The result depends on the color space where the math runs (linear, log or sRGB).",
    "howItWorks": "1) Choose the working space, usually log or a display-ready signal. 2) Multiply each channel by slope and add offset. 3) Clamp to 0-1 and raise to power. 4) Compute luma and apply saturation. Example: in = 0.5, slope 1.2, offset 0.05 and power 1.1 give 0.65 and then about 0.623. Saturation 0.5 on (0.6, 0.4, 0.2), with Y ≈ 0.428, brings red to 0.514. In real time, the chain is usually baked into a 3D LUT.",
    "problemsSolved": [
      "How do I give my scene a cold, warm or washed-out mood without repainting textures or changing lights?",
      "How do I make different shots or levels feel like parts of the same work?",
      "How do I carry the same color adjustment from one program to another?"
    ],
    "whenToUse": [
      "Setting the mood of a scene, film or game level",
      "Matching shots after fixing exposure and white balance",
      "Passing color decisions between set, editorial and finishing"
    ],
    "whenNotToUse": [
      "To repair wrong exposure or white balance, which should be fixed first",
      "When color must be faithful, as in product catalogs or data visualization",
      "To isolate an object or region, which needs a mask or secondary correction"
    ],
    "advantages": [
      "Changes the look without touching assets or lighting",
      "Low per-pixel cost, constant once baked into a LUT",
      "ASC CDL parameters are ten portable numbers"
    ],
    "limitations": [
      "The same values give different results in linear, log and sRGB",
      "The 0-1 clamp in CDL v1.2 cuts HDR values above 1",
      "Pushing shadows or saturation causes banding and noise on 8-bit sources",
      "CDL is global: no masks, hue curves or color selection"
    ],
    "applications": [
      "Film and video finishing",
      "Game post-processing",
      "Photo presets",
      "On-set color preview"
    ],
    "aiBasicPrompt": "Implement ASC CDL color grading in a shader: RGB input, parameters slope, offset, power (vec3) and saturation (float), RGB output. With neutral values (1, 0, 1, 1) the image must come out identical.",
    "aiAdvancedPrompt": "Implement a real-time color grading pass. Input: scene texture and ASC CDL parameters (per-channel slope, offset, power, plus saturation). Document which color space the grade runs in and convert explicitly before and after. Per-channel order: in × slope + offset, clamp 0-1, pow, then saturation with Rec. 709 weights. Add an option to bake the result into a 3D LUT and sample it with the half-texel correction. Verify: neutral parameters leave pixels in 0-1 unchanged, saturation 0 yields gray, and LUT versus direct math differs by less than 2/255.",
    "aiCaveats": [
      "State the input color space; otherwise the agent grades linear HDR and the clamp cuts highlights",
      "pow of a negative base returns NaN in shaders; clamp before raising",
      "Lift, gamma and gain have no single formula; do not assume values from one program carry to another",
      "Applying the sRGB conversion twice washes out the image"
    ]
  },
  "color-lut": {
    "summary": "A 3D table that replaces each RGB color with a precomputed one. It applies a complex grade or look with one texture read per pixel.",
    "technicalExplanation": "A 3D LUT stores the output of a color → color function on an N x N x N grid over the RGB cube. For an input c in [0,1], the grid position is c * (N - 1) and the result is interpolated from nearby points: trilinear uses 8, tetrahedral uses 4. N = 33 gives 35937 entries, about 140 KB in RGBA8, and the per-pixel cost does not depend on how many adjustments were baked in. The table is valid only for the domain and color space it was built for. It cannot do operations that depend on neighbors or screen position, such as blur or vignette.",
    "howItWorks": "1) Generate an identity image holding every grid color. 2) Grade it and save it as .cube or a 3D texture. 3) In the shader, convert the color to the space the LUT expects. 4) Move the coordinate to texel centers: uvw = c * (N - 1) / N + 0.5 / N. 5) Sample the texture. Example with N = 33 and input (0.40, 0.70, 0.20): the position is (12.8, 22.4, 6.4), the cell is (12, 22, 6) and the fractions are (0.8, 0.4, 0.4). In tetrahedral mode the weights of c000, c100, c110 and c111 are 0.2, 0.4, 0, 0.4.",
    "problemsSolved": [
      "How do I bring a look made in a color editor into my game?",
      "How do I apply many color adjustments without paying for each one on every pixel?"
    ],
    "whenToUse": [
      "A grade authored by an artist in an external tool and reproduced in real time",
      "Swapping or blending looks by scene, weather or game state",
      "An expensive color conversion, or one with no simple formula, measured and stored as a table"
    ],
    "whenNotToUse": [
      "A simple adjustment such as exposure or gain that a multiply handles",
      "A correction that depends on screen position or neighboring pixels",
      "A transform with sharp jumps, which a sparse grid cannot represent"
    ],
    "advantages": [
      "Constant per-pixel cost for any grade complexity",
      "The artist changes the look by swapping a file, with no shader edits",
      "Captures cross-channel mixing that per-channel 1D curves cannot"
    ],
    "limitations": [
      "Inputs outside the domain are clipped; linear HDR needs a shaper curve (log, for instance) before the lookup",
      "Without the half-texel adjustment the table ends are offset and blacks and whites shift",
      "A LUT built in sRGB and applied to linear values gives wrong contrast and colors",
      "A small or 8-bit grid can cause banding in gradients"
    ],
    "applications": [
      "Color grading in games and 3D viewers",
      "Look preview on set and on camera monitors",
      "Color space conversion in compositing and finishing",
      "Color filters in photo and video apps"
    ],
    "aiBasicPrompt": "Add a post-processing pass that applies a .cube file as a 3D texture. Inputs: an image already in sRGB and the LUT. Apply the half-texel adjustment and a strength parameter from 0 to 1. With the identity LUT, the output must differ from the input by at most 1/255.",
    "aiAdvancedPrompt": "Implement 3D LUT color grading. Inputs: scene color, a .cube file (LUT_3D_SIZE, DOMAIN_MIN, DOMAIN_MAX, red changing fastest), strength 0-1 and the color space the LUT expects. Output: color in the target space. Run the pass after tone mapping when the LUT is display-referred. Provide hardware trilinear and in-shader tetrahedral with texelFetch, selectable. Validate: identity with max error 1/255, the 8 cube corners equal to the table entries, and 100 colors compared against a CPU reference.",
    "aiCaveats": [
      "State which space the LUT was made in; a .cube file does not record primaries or transfer curve",
      "In .cube red changes fastest; in CLF blue does, so the wrong reader swaps channels",
      "GPU linear filtering on a 3D texture is trilinear; tetrahedral needs unfiltered fetches in the shader",
      "Release the previous texture when swapping LUTs to avoid leaking GPU memory"
    ]
  },
  "auto-exposure": {
    "summary": "Measures the luminance of the HDR frame and adjusts exposure over time, mimicking how the eye adapts when moving between dark and bright places.",
    "technicalExplanation": "Exposure is a factor that multiplies linear HDR color before tone mapping. The simple form is exposure = 0.18 / L_adapted, where 0.18 is the target middle gray. Metering averages log2 luminance, because an arithmetic mean is dominated by a few very bright pixels. A log-luminance histogram also lets you discard dark and bright percentiles. Adaptation is an exponential filter with state carried across frames: current += (target - current) * (1 - exp(-dt * speed)). Using dt keeps the result independent of frame rate. Separate speeds for brightening and darkening, plus minimum and maximum EV limits, shape the behavior.",
    "howItWorks": "1. Compute the luminance of each pixel in the HDR buffer (usually downsampled). 2. Bin log2(L) into a histogram, for instance 256 bins in a compute shader. 3. Ignore the extreme percentiles and average the rest. 4. Move the adapted value toward the target. 5. Apply exposure before tone mapping. Example: the scene jumps from L = 1 to L = 16, that is, from 0 to 4 relative EV. With a speed of ln 2 per second, after 1 s the value is 2 EV (L = 4, exposure 0.045). After 2 s it is 3 EV (L = 8, exposure 0.0225). The final target is 0.01125.",
    "problemsSolved": [
      "How do I make the screen brighten gradually when the player walks into a cave?",
      "How do I keep a dark interior and then a sunny exterior readable without setting exposure by hand?"
    ],
    "whenToUse": [
      "HDR scenes where the camera moves between places with very different luminance",
      "Worlds with a day and night cycle or lighting that changes at runtime",
      "Experiences where glare and adaptation are part of the feel"
    ],
    "whenNotToUse": [
      "Product viewers and tools where color must stay stable",
      "Scenes with fixed lighting and similar luminance from every angle, where a manual value gives the same result for free",
      "Captures and visual tests that need reproducible frames with no history"
    ],
    "advantages": [
      "Removes per-environment manual tuning",
      "A histogram with percentiles resists suns, lamps and black areas",
      "Adaptation speeds and EV limits give artistic control"
    ],
    "limitations": [
      "A snow or night scene gets pulled to middle gray without exposure compensation or EV limits",
      "A single value per frame cannot handle a bright window and a dark room in the same image",
      "Temporal state must be reset on camera cuts and teleports, or the transition shows",
      "Reading the result back on the CPU in the same frame stalls the pipeline"
    ],
    "applications": [
      "First-person games with indoor and outdoor transitions",
      "Driving simulators entering and leaving tunnels",
      "Open worlds with a day and night cycle",
      "Real-time architectural walkthroughs"
    ],
    "aiBasicPrompt": "Implement auto exposure in my HDR renderer. Input: linear color and dt in seconds. Output: an exposure factor applied before tone mapping. Acceptance: when a dark scene is swapped for a bright one, brightness converges smoothly and identically at 30 and 144 fps.",
    "aiAdvancedPrompt": "Implement histogram-based auto exposure in a compute shader. Inputs: linear HDR texture, dt, minEV, maxEV, low and high percentiles, speed up and speed down, compensation in EV. Output: exposure in a storage buffer read by the tone mapping pass, with no CPU readback. Use 256 bins of log2 luminance, clear the histogram every frame, keep a separate black bin, adapt with 1 - exp(-dt * speed) and allow a reset on cuts. Acceptance: with uniform luminance L and no compensation, the pre-curve output is 0.18 within the width of one bin.",
    "aiCaveats": [
      "Meter linear HDR color before tone mapping and sRGB conversion",
      "With pre-exposure, divide the measured luminance by the factor used in that frame, or the loop oscillates",
      "Guard log2 against zero and NaN, which poison the adapted state permanently",
      "Do not mix luminance in cd/m² with relative values when converting to EV100"
    ]
  },
  "ev100-exposure": {
    "summary": "A logarithmic exposure scale referenced to ISO 100. It folds aperture, shutter and ISO into one number and turns scene luminance into the HDR image multiplier.",
    "technicalExplanation": "EV100 = log2(N²/t · 100/S), where N is the f-number, t the shutter time in seconds and S the ISO. One unit is one stop: twice or half the light. The value describes the chosen exposure, and photometry ties it to the scene. For a reflected-light meter, EV100 = log2(L · 100/K), with L in cd/m² and K = 12.5. In the saturation-based model used by Filament, the brightest luminance that does not clip is Lmax = 1.2 · 2^EV100, and linear color is multiplied by 1/Lmax before tone mapping. A higher EV100 darkens the image. ISO changes EV100, but the aperture and shutter pair still decides depth of field and motion blur.",
    "howItWorks": "1. Get EV100 from the camera settings or from the measured average luminance. At f/16, 1/125 s and ISO 100: log2(256 · 125) = log2(32000) ≈ 14.97.\n2. Apply compensation: EV100 - EC. EC = +1 doubles brightness.\n3. Compute Lmax = 1.2 · 2^EV100 = 38400 cd/m².\n4. Multiply each linear pixel by 1/38400. A 4096 cd/m² pixel becomes about 0.107.\n5. Tone map the result and convert it to the display color space.",
    "problemsSolved": [
      "How do I use real sun and lamp intensities without the screen turning white?",
      "How do I match in a render the brightness of a photo taken at a given aperture, shutter and ISO?",
      "How can one number tell me whether two camera setups give an equally bright image?"
    ],
    "whenToUse": [
      "Scenes with lights in photometric units (lux, lumens, cd/m²).",
      "Indoor to outdoor transitions, where brightness spans many stops.",
      "Matching live footage by reusing the real camera settings."
    ],
    "whenNotToUse": [
      "Stylized scenes with arbitrary intensities, where a plain exposure multiplier is enough.",
      "UI and unlit sprites that are already in display range."
    ],
    "advantages": [
      "Uses the same scale as photographers and light meters.",
      "Adding or subtracting 1 has a predictable one-stop effect.",
      "Keeps physical light intensity apart from image brightness control."
    ],
    "limitations": [
      "Lights without physical units give a black or clipped image under a realistic EV100.",
      "K varies by manufacturer (12.5 or 14) and the 1.2 factor comes from a sensor model, so engines can differ in brightness.",
      "High luminances can overflow half float buffers if exposure is only applied in post.",
      "Metering from the scene average fails on frames dominated by black or white."
    ],
    "applications": [
      "Physical camera in game engines.",
      "Target and limits for auto exposure.",
      "Film and VFX previsualization.",
      "Architectural visualization with measured sunlight."
    ],
    "aiBasicPrompt": "Write a function that takes f-number, shutter time in seconds and ISO, computes EV100 and returns the multiplier 1/(1.2 · 2^EV100) for linear HDR color. Test f/16, 1/125, ISO 100: EV100 ≈ 14.97.",
    "aiAdvancedPrompt": "Add physical exposure to the renderer. Inputs: N, t in seconds, ISO, compensation EC in stops and lights in lux or cd/m². Compute EV100 = log2(N²/t · 100/S) - EC and multiply linear color by 1/(1.2 · 2^EV100) before tone mapping, exactly once. With a half float target, apply exposure in the lighting shader to avoid infinity. Output: CPU function, uniform and GLSL snippet. Verify: f/16, 1/125, ISO 100 gives a multiplier ≈ 2.604e-5; doubling ISO or EC = +1 doubles brightness.",
    "aiCaveats": [
      "Signs are easy to flip: higher EV100 darkens, higher ISO lowers EV100 and positive EC brightens.",
      "t is the time in seconds (1/125), not the denominator 125.",
      "Applying exposure in lighting and again in post darkens the image twice.",
      "The incident-light meter constant C (lux) is different; do not use K = 12.5 with illuminance."
    ]
  },
  "local-exposure": {
    "summary": "Adjusts exposure region by region in an HDR image: it lowers the contrast between bright and dark areas while keeping fine detail, before tone mapping.",
    "technicalExplanation": "Log luminance is split into two layers: L = log2(Y) = B + D. The base B is a smoothed version that respects edges, built with a bilateral filter or a bilateral grid. Detail is D = L - B. Only the base is compressed around middle grey, M = log2(0.18): L' = M + (B - M) · c + D · s, with separate c values for highlights and shadows, and s = 1 to keep detail intact. The result becomes a per-pixel gain, g = 2^(L' - L), applied to linear RGB. A plain blur in place of the bilateral filter bleeds light across strong edges and creates halos. Global exposure still sets the overall level; local exposure shrinks the dynamic range the tone curve has to fit.",
    "howItWorks": "1. Compute linear luminance and take log2. 2. Build the base: with a bilateral grid, splat pixels into a 3D grid (x, y, luminance), blur it and slice it back. 3. Extract detail. 4. Compress the base around middle grey. 5. Add detail back and convert to a gain. Example in stops relative to grey: base +4, detail +0.5 and c = 0.6 give 4 · 0.6 + 0.5 = 2.9. The pixel was at 4.5, so the gain is 2^-1.6 ≈ 0.33. In a shadow with base -5, detail -0.2 and c = 0.8, the result is -4.2 against -5.2: a gain of 2.",
    "problemsSolved": [
      "How can I see a room interior and the view through its window in the same image?",
      "Why does changing exposure always blow out the sky or crush the shadows?",
      "How do I compress contrast without making the image look flat?"
    ],
    "whenToUse": [
      "Scenes showing interior and exterior together, or harsh sun with deep shade.",
      "Physically based lighting where one global exposure cannot cover the scene range.",
      "SDR output that must keep texture in highlights and shadows."
    ],
    "whenNotToUse": [
      "Low dynamic range scenes where a global tone curve is enough.",
      "When hard contrast is the artistic intent, as with silhouettes.",
      "Tight GPU budgets on weak devices with no room for extra passes."
    ],
    "advantages": [
      "Keeps texture where global compression would flatten it.",
      "Gives separate control over highlights and shadows.",
      "The base can be computed at low resolution, which lowers cost."
    ],
    "limitations": [
      "At strong edges, halos show up if the base leaks from one side to the other, and gradient reversal if it becomes sharper than the original image.",
      "Strong compression, with c far below 1, makes the image flat and artificial.",
      "A brute-force bilateral filter costs pixel count times kernel area and is impractical in real time at large radii.",
      "A low-resolution base can flicker when small light sources move."
    ],
    "applications": [
      "Games that move between dark interiors and sunlit exteriors.",
      "Architectural visualization with windows.",
      "Showing HDR photographs on SDR displays.",
      "Computational photography on phones."
    ],
    "aiBasicPrompt": "Implement local exposure as a post-processing pass on linear HDR, before tone mapping. Split base and detail in log2 luminance with an edge-preserving filter. Verify that with both contrasts set to 1 the output matches the input.",
    "aiAdvancedPrompt": "Build a local exposure pass for linear HDR. Inputs: RGB texture, global exposure and the parameters highlightContrast (default 0.8), shadowContrast (0.8), detailStrength (1) and middle grey (0.18). Compute log2 luminance, build a bilateral grid (x, y, luminance) in a compute shader, blur it, slice the base with trilinear interpolation and compress only the base around grey. Apply the gain 2^(L' - L) to RGB. Output: HDR texture. Criteria: identity with parameters at 1, no visible halo on an 8-stop edge, protection against log of zero and cost measured in ms.",
    "aiCaveats": [
      "Work on linear luminance before the tone curve; applying it to encoded sRGB gives the wrong gain.",
      "Clamp log2 input to a positive minimum, or black pixels produce -Infinity and NaN.",
      "Multiply RGB by the gain; compressing each channel separately shifts hue.",
      "Apply global exposure before placing middle grey, or the shadow and highlight split is offset."
    ]
  },
  "lens-flare": {
    "summary": "Spots, rings and streaks that a very bright source leaves on an image through internal reflections, scattering and diffraction inside the lens.",
    "technicalExplanation": "In a real lens, part of the light reflects off glass surfaces instead of passing through. A path with two reflections heads toward the sensor again and forms a ghost. With n interfaces there are n(n-1)/2 possible pairs. Uncoated glass with index 1.5 reflects about 4% per surface at normal incidence, so a ghost carries near 0.04² = 0.16% of the light before spreading over its area. That is why only very intense HDR sources make it visible. The aperture cuts the ghost shapes and its diffraction produces the starburst. There are two ways to render it: trace rays through the lens prescription (Hullin et al., 2011) or approximate it in screen space by sampling the bright parts of the image mirrored through the center.",
    "howItWorks": "Screen-space version: 1) downsample the HDR image and subtract a threshold, max(c - t, 0). 2) Mirror the UV: uv = 1 - p. 3) Add samples along the vector toward the center: uv + i * (0.5 - uv) * spacing. 4) Add a ring-shaped halo, blur, and composite additively in HDR before tone mapping. One-axis example: a source at x = 0.7 with spacing 0.25 yields ghosts at 0.30, 0.23 and 0.10, all on the side opposite the source.",
    "problemsSolved": [
      "How do I make the sun or a headlight feel too bright for the camera?",
      "How do I create those balls and rings of light seen in shots facing the sun?"
    ],
    "whenToUse": [
      "Scenes with sun, headlights or spotlights where the camera is part of the visual language",
      "Cinematics and renders that imitate a specific lens",
      "Games that need a cheap flare derived from the existing HDR buffer"
    ],
    "whenNotToUse": [
      "First-person views meant to look like the human eye",
      "Interfaces, technical visualization or scenes where pixel readability matters",
      "Off-screen sources that must flare, if you only have the screen-space version"
    ],
    "advantages": [
      "The screen-space version costs a few low-resolution passes and does not depend on object count",
      "Bright sources in the image flare with no manual tagging",
      "It suggests brightness beyond what the display can show"
    ],
    "limitations": [
      "Screen space only sees what is in the frame: the flare pops out when the source leaves the screen",
      "A low threshold turns white skies and specular highlights into ghosts",
      "Sampling outside the 0 to 1 range repeats or smears edges without a weight or clamp",
      "Physical ray tracing needs the lens prescription and its cost grows with the number of ghosts"
    ],
    "applications": [
      "Sun and headlights in racing games",
      "Cinematics and VFX compositing",
      "Photographic lens simulation",
      "Stage lights and spotlights"
    ],
    "aiBasicPrompt": "Implement a screen-space lens flare over a linear HDR buffer: threshold, 4 ghosts mirrored through the center and additive compositing before tone mapping. Input: scene texture. Output: texture with flare. Check: a source on the right produces ghosts on the left.",
    "aiAdvancedPrompt": "Build a screen-space lens flare pass. Inputs: linear HDR color and resolution. Output: HDR with the flare added. Steps: downsample to half resolution, max(c - threshold, 0), ghosts from mirrored UV with count, spacing and a weight that fades to zero at the edge, halo with aspect-corrected radius, separable Gaussian blur and additive compositing before tone mapping. Expose threshold, count, spacing, radius and intensity. Accept if: intensity 0 returns the original image, a dot at x = 0.7 with spacing 0.25 produces ghosts at 0.30, 0.23 and 0.10, and the halo stays circular at 16:9.",
    "aiCaveats": [
      "Applying it after tone mapping loses the difference between white and an intense source",
      "The halo turns elliptical if the distance to center ignores aspect ratio",
      "8-bit intermediate targets clip values above 1 and leave nothing past an HDR threshold",
      "Recreate and dispose render targets on resize to avoid leaking GPU memory"
    ]
  },
  "anamorphic-flare": {
    "summary": "A horizontal streak across very bright sources, imitating the flare of anamorphic cinema lenses. In real time it comes from a bloom blurred only horizontally.",
    "technicalExplanation": "Anamorphic lenses use cylindrical elements, curved along one axis only, to squeeze the image in width. Strong light reflected and scattered by those surfaces spreads along a single axis and forms a streak, usually horizontal. Its color depends on the lens and coatings; blue is common but not a rule. In rendering, the effect is a one-directional filter: keep what exceeds a threshold in the HDR buffer, blur it in x only, tint it and add it to the image. A cheap way is a pyramid that shrinks only the width: each level doubles the filter reach, and all downsample levels together cost less than one buffer the size of the first. It is an artistic approximation: it does not trace rays through the lens or conserve energy.",
    "howItWorks": "1. Halve the height and apply the threshold: br = max(r, g, b); c = c * max(0, br - T) / br. With T = 1, a pixel with br = 8 becomes br = 7. 2. Shrink only the width, several times, with a horizontal filter. In KinoStreak, 1920 px goes through 960, 480, 240, 120, 60, 30 and 15. 3. Walk back up the pyramid by interpolating: output = lerp(fine level, wide level, stretch). A stretch near 1 favors the wide levels and lengthens the streak. 4. Multiply by tint and intensity and add to the original HDR image, before tone mapping.",
    "problemsSolved": [
      "How do I make that horizontal blue line from sci-fi movies on headlights and lamps?",
      "How do I stretch a light's glow sideways without blurring the whole screen?"
    ],
    "whenToUse": [
      "Cinematic-looking scenes with a few small, very intense sources such as headlights, neon and lasers",
      "Cutscenes and photo modes that imitate a camera with an anamorphic lens",
      "Pipelines that already have an HDR buffer and a bloom stage"
    ],
    "whenNotToUse": [
      "Scenes with large bright areas, such as snow or daytime sky, where streaks cover the image",
      "Looks that imitate the human eye or spherical lenses, which lack this artifact",
      "Interfaces and games where the streak hides targets or text"
    ],
    "advantages": [
      "Cost follows buffer resolution, not the number of lights",
      "Direct control over threshold, length, color and intensity",
      "Works with any bright source, including specular highlights"
    ],
    "limitations": [
      "It works in screen space: a light that leaves the frame or gets occluded loses its streak at once",
      "One-pixel bright spots make the streak flicker as the camera moves",
      "In an LDR buffer the threshold cannot tell a lamp from a white wall",
      "A pyramid with few samples can show steps in long streaks"
    ],
    "applications": [
      "Headlights and flashlights in night scenes",
      "Neon signs and cyberpunk cities",
      "Spaceship engines and energy weapons",
      "Cinematics and product renders with a film look"
    ],
    "aiBasicPrompt": "Implement an anamorphic flare as a post-process: take the HDR buffer, keep pixels above a threshold, blur horizontally only, tint blue and add before tone mapping. Acceptance: a bright dot produces a horizontal streak with no visible vertical widening.",
    "aiAdvancedPrompt": "Build an anamorphic streak pass. Inputs: linear HDR color, threshold, stretch (0 to 1), tint and intensity. Output: HDR color with the streak added. Prefilter at half height with br = max(r,g,b) and c *= max(0, br - threshold) / max(br, 1e-5). Build a pyramid that shrinks only the width down to about 16 px, then upsample, combining levels with a lerp by stretch. Reuse and release render targets every frame. Acceptance: with intensity 0 the output equals the input; a single bright dot gives a symmetric horizontal streak; nothing below the threshold streaks; resizing the screen leaks no memory.",
    "aiCaveats": [
      "Apply it in linear HDR before tone mapping; afterwards the threshold loses meaning",
      "The filter step is measured in texels of the source level; using the screen size breaks the streak length",
      "With a fixed number of levels, the streak keeps its pixel length and looks shorter relative to the screen at 4K; stopping the pyramid at a fixed width, such as 16 px, preserves the proportion",
      "Release temporary render targets and recreate them on resize, or GPU memory leaks"
    ]
  },
  "depth-of-field": {
    "summary": "Blurs whatever is off the focal plane. Each pixel's blur size comes from its distance, the focus distance, the focal length and the lens aperture.",
    "technicalExplanation": "A lens focuses a single plane. A point off that plane becomes a disc on the sensor, the circle of confusion (CoC). For a thin lens, with all lengths in the same unit: c = A · |d − S| / d · f / (S − f), where A = f / N is the aperture diameter, N the f-number, f the focal length, S the focus distance and d the point's depth. CoC is zero at d = S. Behind the focus it approaches the limit A · f / (S − f). In front it grows without bound as d nears zero. The sign of d − S separates near and far fields, which occlude differently: near blur spreads over a sharp background, while far blur must not pull color from in-focus objects. The shape of the disc is the bokeh.",
    "howItWorks": "1) Turn the depth buffer into linear depth, measured along the camera axis. 2) Compute the signed CoC and convert millimetres to pixels: c · image width / sensor width. With f = 50 mm, f/2, focus at 2 m, a 36 mm sensor and 1920 px: at 4 m the diameter is 0.32 mm ≈ 17 px; at 1 m it is 0.64 mm ≈ 34 px. 3) Downsample color to half resolution, keeping the CoC. 4) Blur far and near fields separately, sampling a disc sized by the CoC. 5) Dilate the near CoC and compute its opacity so the edge can spread. 6) Composite over the sharp image: far first, then near.",
    "problemsSolved": [
      "How do I blur the background to make a character stand out, like in a portrait photo?",
      "How do I shift focus from one object to another during a scene?",
      "Why does my blur leave a sharp outline around out-of-focus foreground objects?"
    ],
    "whenToUse": [
      "Cutscenes, photo mode and product views, where directing the eye matters.",
      "Renders that must mimic a camera with focal length, aperture and focus distance.",
      "Aiming down sights and item inspection, to isolate the plane of interest."
    ],
    "whenNotToUse": [
      "Gameplay where the player must read the whole scene and autofocus may pick the wrong target.",
      "VR, where the user can look anywhere and blur cannot follow gaze without eye tracking.",
      "Tight GPU budgets, such as entry-level mobile."
    ],
    "advantages": [
      "Guides the eye and conveys scale and depth.",
      "Driven by camera settings that photographers already know.",
      "As a post process, cost depends on resolution and blur radius, little on geometry."
    ],
    "limitations": [
      "There is only one depth per pixel: glass, particles and volumes get the wrong CoC.",
      "The screen holds nothing behind a near object, so its blurred edge uses color made up from neighbors.",
      "Cost grows with radius; too few samples at large radii cause rings and noise.",
      "Treating the nonlinear depth buffer value as distance puts focus in the wrong place."
    ],
    "applications": [
      "Game cinematics and photo mode.",
      "3D product viewers and configurators.",
      "Film and architectural rendering.",
      "Miniature effect (fake tilt-shift) on aerial views."
    ],
    "aiBasicPrompt": "Implement depth of field as a post process. Inputs: HDR color, depth buffer, focus distance, focal length, f-number and sensor width. Output: blurred image before tone mapping. Acceptance: objects at the focus distance match the input exactly.",
    "aiAdvancedPrompt": "Implement DoF with a signed thin-lens CoC (negative in front of focus). Inputs: linear HDR color, depth, camera near/far, focus S, focal length f, f-number N, sensor width and maximum radius in pixels. Linearize depth, compute CoC in pixels, downsample to half resolution, blur near and far fields in separate passes with disc sampling, dilate the near CoC and composite at full resolution. Acceptance: CoC is 0 at d = S; no halo of sharp objects over the blurred background; a blurred near edge spreads over an in-focus background; CoC debug view.",
    "aiCaveats": [
      "Keep f, S and d in one unit; focal length in mm with a scene in metres yields absurd CoC.",
      "The formula gives a diameter; kernels usually want a radius, half of it.",
      "Convert CoC to pixels of the resolution where the blur runs, or half resolution doubles the effect.",
      "Release intermediate render targets on resize."
    ]
  },
  "bokeh": {
    "summary": "The look of out-of-focus points of light: their shape follows the lens aperture and their size follows the circle of confusion at each depth.",
    "technicalExplanation": "A point away from the focus plane lands on the sensor as an image of the aperture. For a thin lens with focal length f, f-number N, focus at S and a point at distance d, the circle of confusion diameter is c = (f/N) · f/(S − f) · |d − S| / d. The diaphragm sets the shape: n straight blades draw an n-sided polygon, while curved blades or a wide-open aperture get close to a circle. The point's energy spreads over that area, so brightness per pixel is proportional to 1/c². The effect therefore needs linear HDR color: only sources far above white stay visible once spread. Real lenses also clip the disk toward the frame edges (cat's eye shape).",
    "howItWorks": "1. Read the pixel depth and compute c. Example: f = 50 mm, N = 2, focus at 2 m and a light at 10 m give c ≈ 0.513 mm. On a 36 mm sensor with a 1920 px image, that is about 27 px across.\n2. Build a kernel shaped like the aperture (disk or polygon) and scale it to radius c/2.\n3. Either splat each point's color over that shape (scatter, with sprites) or collect neighbors inside it (gather).\n4. Handle foreground and background as layers to avoid bleeding at silhouettes.\n5. Composite in linear HDR and tone map afterwards.",
    "problemsSolved": [
      "How do I turn blurred background lights into disks or hexagons like in a photo?",
      "Why does my blur look like Gaussian fog and wash out the bright points?"
    ],
    "whenToUse": [
      "Cinematics, photo mode and product renders with small, intense lights out of focus.",
      "When 3D has to match footage shot with a specific lens."
    ],
    "whenNotToUse": [
      "Scenes without high-contrast points, where a plain disk blur looks almost the same.",
      "Tight GPU budgets or gameplay that needs the whole scene sharp."
    ],
    "advantages": [
      "Leads the eye to the subject and gives a photographic look.",
      "Shape, rotation and blade count become art direction controls."
    ],
    "limitations": [
      "Gather cost grows with the radius area: doubling the radius needs about 4 times the samples for the same density.",
      "Too few samples leave rings and dotting inside the disk; half resolution cuts cost and aliases the edge.",
      "A post-process has no color behind objects, which causes halos and edge bleeding.",
      "Transparent surfaces without their own depth get the blur of whatever is behind them."
    ],
    "applications": [
      "Photo mode and cutscenes in games.",
      "Offline renderers with a thin lens or lens model.",
      "VFX compositing to match CG with footage.",
      "Product and jewelry visualization."
    ],
    "aiBasicPrompt": "Add bokeh to my depth of field. Inputs: linear HDR color and depth. Output: blurred color before tone mapping. Parameters: blades (0 = disk, 6 = hexagon), rotation and maximum radius in pixels. Check: an out-of-focus emissive point shows up as a hexagon with crisp edges.",
    "aiAdvancedPrompt": "Implement a half-resolution bokeh pass. Inputs: linear HDR color, linear depth in meters, focal length and sensor width in mm, f-number and focus distance. Compute a signed CoC with the thin lens formula and convert it to pixels. Split foreground and background, gather samples inside an n-blade polygon with configurable rotation and a maximum radius, then blend with the sharp image by CoC. Check: with 50 mm, f/2, focus at 2 m, a light at 10 m, a 36 mm sensor and 1920 px width, the measured diameter is 27 px ± 2, and the point's total energy is preserved within 5%.",
    "aiCaveats": [
      "Z-buffer depth must be linearized and use the same unit as the focus distance.",
      "c is a diameter in mm on the sensor: convert to pixels of the pass resolution and halve it to get the radius.",
      "Running after tone mapping or on an LDR buffer makes the disks vanish.",
      "Half-resolution targets must be resized and disposed on resize."
    ]
  },
  "motion-blur": {
    "summary": "Imitates a camera's exposure time by smearing each pixel along the path it travelled on screen while the shutter was open.",
    "technicalExplanation": "A real camera integrates light while the shutter is open. The shutter angle sets the exposed fraction of the frame: t = (angle / 360) / fps. At 24 fps, 180° gives 1/48 s. In real time, a post-process approximates that integral with N samples along the screen velocity v: color = average of C(uv + v × s × angle/360), with s in [-0.5, 0.5]. For camera movement, v comes from depth: rebuild the world position, project it with the previous frame's view-projection matrix and subtract. Pure rotation shifts pixels regardless of distance; translation produces a shift proportional to 1/z. Cost grows with pixels × N.",
    "howItWorks": "1. Read the pixel depth. 2. Go back to world space with the inverse of the current view-projection. 3. Project that position with the previous matrix. 4. v = current position - previous one, in UV. 5. Multiply by angle/360 and clamp the maximum length. 6. Average N color samples along v. Example: width 1920, horizontal FOV 90°, focal length 960 px. The camera moves 0.1 m sideways in one frame. A central point 4 m away shifts 24 px; at 180° the streak is 12 px. At 40 m, only 1.2 px.",
    "problemsSolved": [
      "How do I make a fast camera turn look filmed instead of jumping from frame to frame?",
      "How do I convey speed in a racing or flying game?",
      "How do I match a render to the streaks of footage shot with a 180° shutter?"
    ],
    "whenToUse": [
      "Cutscenes and film-like visuals at 24 or 30 fps",
      "Games where the player should feel the camera's speed",
      "CG composited over footage with visible streaks"
    ],
    "whenNotToUse": [
      "VR and AR, where head-driven blur is uncomfortable",
      "Competitive games where players must read targets while turning",
      "Tools, technical visualization and captures that need sharpness"
    ],
    "advantages": [
      "A single screen pass, with cost independent of triangle count",
      "Reuses depth and camera matrices",
      "Shutter angle is a control that keeps its meaning at any frame rate"
    ],
    "limitations": [
      "Camera-only velocity treats moving objects as static and wrongly blurs whatever follows the camera",
      "The average only sees the current frame: hidden and off-screen areas are missing, which causes halos or stretched edges",
      "Too few samples on long streaks show repeated copies",
      "A cut or teleport produces a huge velocity if the previous matrix is not reset"
    ],
    "applications": [
      "Racing games",
      "Real-time cinematics",
      "Virtual production",
      "Visual effects compositing"
    ],
    "aiBasicPrompt": "Implement camera motion blur as a post-process. Inputs: color, depth, current and previous view-projection. Parameters: shutter angle (default 180°) and sample count. Acceptance: with a still camera, the output equals the input.",
    "aiAdvancedPrompt": "Write a camera motion blur pass. Inputs: linear HDR color, depth, inverse of the current view-projection and the previous view-projection, without jitter. For each pixel, rebuild the world position, reproject it, compute v in UV, multiply by shutterAngle/360 and clamp to a maximum in pixels. Average N samples centered on the pixel, before tone mapping. Handle the depth convention (0..1 or -1..1, reversed-Z) and zero v on camera cuts. Output: blurred color. Acceptance: a still camera leaves the image unchanged; doubling the angle doubles the streak; a pure rotation gives the same v for near and far objects at the same pixel.",
    "aiCaveats": [
      "Check the API's depth range and UV Y axis; a wrong sign blurs a still camera or blurs the wrong way",
      "Matrices carrying TAA jitter produce false velocity",
      "Define v per frame and scale it by the angle; a fixed pixel length changes the exposure when fps varies",
      "Average in linear HDR color; after tone mapping, bright lights lose their streaks"
    ]
  },
  "per-object-motion-blur": {
    "summary": "A post-process that smears each moving object along its screen-space velocity, read from a per-pixel vector buffer that accounts for object motion as well as camera motion.",
    "technicalExplanation": "Each vertex is projected twice: with the current matrices (P, V, M) and with last frame's. The NDC difference, converted to pixels, is that point's screen velocity. Keeping each object's previous M (and the previous pose for skinned meshes) is what captures its own motion; with only depth and camera data, everything looks static in the world. Blur length is v × (shutter time / frame time): a 180° shutter gives 0.5. A gather that uses only the pixel's own velocity cannot spread an object past its silhouette. McGuire et al. fix this with the largest velocity in each k×k tile (TileMax) and across the 3×3 neighboring tiles (NeighborMax), where k is the maximum blur radius.",
    "howItWorks": "1) Write a velocity buffer: an object moving 0.05 in NDC on a 1920 px wide screen travels 0.05 × 960 = 48 px. 2) Apply the shutter: at 0.5, the blur is 24 px long, or 12 px on each side. 3) Clamp that half velocity to radius k, say 20 px. 4) TileMax keeps the longest vector of each 20×20 tile. 5) NeighborMax takes the largest of the 3×3 tiles. 6) Each pixel samples color along that vector and weights samples by depth and velocity, so the background does not bleed over a sharp object in front. Tiles with near-zero velocity exit without blurring.",
    "problemsSolved": [
      "How do I blur a car speeding by without blurring the still scenery?",
      "Why do wheels and character arms stay sharp when the camera is still and only they move?",
      "How can a fast object leave a trail past its own edge without rendering several subframes?"
    ],
    "whenToUse": [
      "Scenes with vehicles, strikes, projectiles or rotors moving fast relative to the camera",
      "Film-like rendering at 24 or 30 fps",
      "Pipelines that already produce motion vectors for TAA or temporal upscaling"
    ],
    "whenNotToUse": [
      "Competitive games or VR, where blur hurts readability and comfort",
      "Offline renders that can accumulate many time samples and get the correct result",
      "Scenes where only the camera moves: depth reprojection is enough"
    ],
    "advantages": [
      "Separates each object's motion from camera motion",
      "Sampling cost depends on resolution and tap count, hardly on geometry",
      "TileMax and NeighborMax let still regions be skipped"
    ],
    "limitations": [
      "The frame does not contain what is behind the object, so background revealed at the edges is estimated",
      "One linear vector per pixel is wrong for fast rotation, such as propellers that trace arcs",
      "A single dominant velocity per neighborhood fails when objects cross in different directions",
      "Transparency and shader vertex displacement come out wrong unless they write their own previous velocity"
    ],
    "applications": [
      "Racing and action games",
      "Real-time cinematics",
      "Product visualization with spinning parts",
      "Visual effects compositing with a vector pass"
    ],
    "aiBasicPrompt": "Implement per-object motion blur. Inputs: color, depth and a velocity buffer in pixels. Parameters: shutter (0 to 1) and sample count. Output: blurred color. Acceptance: with a still camera, only the moving object blurs.",
    "aiAdvancedPrompt": "Implement per-object motion blur in the style of McGuire et al. (2012). Inputs: linear HDR color, linear depth and velocity from the current and previous MVP matrices, without jitter. Parameters: shutter, maximum radius k in pixels and an odd sample count. Passes: TileMax with k×k tiles, 3×3 NeighborMax and reconstruction with depth and velocity weights. Output: HDR color. Verify: a still object over a moving background stays sharp; a fast object spreads past its silhouette; zero velocity returns the input image; show a debug view of each buffer.",
    "aiCaveats": [
      "Update each object's previous matrix after the frame; on teleport or spawn, set it equal to the current one to avoid a streak across the screen",
      "Remove TAA jitter before computing velocity, or a still image blurs",
      "Check the buffer unit (NDC, UV or pixels) and the sign of the Y axis",
      "In an 8-bit format velocity needs scale and bias, and small motions quantize to zero"
    ]
  },
  "camera-shake": {
    "summary": "Adds small rotation and position offsets to the camera, driven by smooth noise, to convey impacts, explosions or the sway of a handheld operator.",
    "technicalExplanation": "Gameplay or animation keeps driving the base camera. Shake is an offset computed every frame and added only at render time, never accumulated into state. Each axis reads its own seeded smooth noise n_i(t) in [-1, 1]: offset_i = max_i · s · n_i(t·f), with f in Hz. In the trauma model, events add to a value T clamped to [0, 1], T decays over time and intensity is s = T² (or T³), which keeps weak and strong hits clearly apart. For a handheld look, s stays constant and low, with low, medium and high frequency layers. In a 3D scene rotation reads better than translation, which can push the view through geometry near walls. The cost is a few noise samples per frame.",
    "howItWorks": "1) Each impact does T = min(1, T + amount). 2) Every frame, T = max(0, T - decay·dt). 3) Compute s = T². 4) Sample one noise per axis at t·f. 5) Multiply by the maximum angle or distance and add to the base pose before building the view matrix. Example: a 0.5 hit followed by a 0.3 hit gives T = 0.8 and s = 0.64. With a 10° maximum roll, the current limit is 6.4°. At T = 0.4 the limit drops to 1.6°, one quarter. With a decay of 1 per second, T = 0.8 reaches zero in 0.8 s.",
    "problemsSolved": [
      "How do I make an explosion or a hit feel heavy on screen?",
      "How do I give a virtual camera the feel of handheld footage?",
      "How do I stack several hits without the screen shaking out of control?"
    ],
    "whenToUse": [
      "Impacts, explosions, gunfire and heavy footsteps the player should feel",
      "Cutscenes and shots that imitate documentary or handheld footage",
      "Signaling damage or nearby danger, with strength tied to distance"
    ],
    "whenNotToUse": [
      "In VR, where moving the view without head motion causes sickness",
      "While the player needs to aim precisely or read text",
      "In products with no option to reduce motion for sensitive people"
    ],
    "advantages": [
      "Costs only a few noise samples per frame",
      "Leaves camera logic untouched because it is a layer added at the end",
      "A single trauma value drives every axis and accumulates events"
    ],
    "limitations": [
      "Drawing new random values every frame changes the result with FPS and looks like electric jitter",
      "A frequency too high for the frame rate is undersampled and looks choppy",
      "Translation can push the near plane into walls",
      "The same angle looks much stronger with a narrow FOV or telephoto lens"
    ],
    "applications": [
      "Explosions and damage in action games",
      "Weapon firing and recoil",
      "Cutscenes with a handheld look",
      "Passing heavy vehicles and earthquakes"
    ],
    "aiBasicPrompt": "Implement camera shake with trauma in [0, 1]: addTrauma(amount), linear decay per second, intensity = trauma², smooth noise with one seed per axis. Apply it as a render-time offset. At trauma 0 the camera must match the base exactly.",
    "aiAdvancedPrompt": "Build a camera shake system. Inputs: base pose, dt, time, impact events with amount and position. Parameters: maximum angle per axis in degrees, maximum displacement in world units, frequency in Hz, decay per second, falloff radius, accessibility scale from 0 to 1. Output: yaw, pitch, roll and position offsets in camera local space, never written to the base pose. Include a continuous handheld mode with three frequency layers. Verify: trauma 0 leaves the pose unchanged, half the trauma gives a quarter of the amplitude, and the same time gives the same result at 30 and 144 FPS.",
    "aiCaveats": [
      "Do not write the offset back into the base pose: it accumulates and the camera drifts",
      "Apply displacement in camera local space, or the shake direction changes with where you look",
      "Convert degrees to radians when the API expects them",
      "Index the noise by accumulated time, not by frame count"
    ]
  },
  "chromatic-aberration": {
    "summary": "Color fringes on high-contrast edges, caused by dispersion in a lens. Renderers imitate it by sampling R, G and B at slightly different positions.",
    "technicalExplanation": "The refractive index of glass varies with wavelength, so each color focuses differently. In axial aberration the focus depth shifts and fringes can appear even at the center. In lateral aberration the magnification depends on color: fringing is zero on the optical axis and grows toward the edges. Post-processing usually imitates only the lateral kind. For each channel c it reads the image at uvc = center + (uv - center) · (1 + kc), with different k for R and B and kG = 0. The basic cost is three texture reads per pixel. Smoother variants take more samples along the offset and weight them with a spectral LUT.",
    "howItWorks": "1. Compute the vector d from the screen center to the pixel. 2. Scale d per channel: 1 + k for red, 1 for green, 1 - k for blue. 3. Sample the scene at the three positions and build the color from one channel of each. Example: on a 1920 px wide screen with k = 0.004, the right edge has d.x = 0.5. The red read shifts by 0.002 in UV, or 3.84 px, and the blue read shifts the same amount the other way. The total R to B separation is 7.68 px. At the center it is zero.",
    "problemsSolved": [
      "How can I make a render look like it was captured through a real lens?",
      "How do I add color fringes at the screen edges for a hit, damage or glitch effect?"
    ],
    "whenToUse": [
      "Photographic or cinematic styling at low intensity",
      "Short impact, stun or interference effects",
      "Matching 3D elements to footage that already has fringes"
    ],
    "whenNotToUse": [
      "Text, UI and data displays, which lose sharpness",
      "Technical imagery where each pixel color must stay accurate",
      "VR, where the compositor already pre-compensates for the headset lenses"
    ],
    "advantages": [
      "Short implementation in a single screen pass",
      "Needs no depth buffer or motion vectors",
      "Intensity is easy to animate at runtime"
    ],
    "limitations": [
      "With only three samples, large offsets become separate red and blue copies instead of a gradient",
      "A fixed UV offset covers a different number of pixels at each resolution",
      "Near the border, reads leave the 0-1 range and repeat or stretch pixels depending on the wrap mode",
      "It does not reproduce axial aberration, which depends on distance from the focal plane"
    ],
    "applications": [
      "Game post-processing",
      "Visual effects compositing",
      "Camera and lens simulation",
      "On-screen damage feedback"
    ],
    "aiBasicPrompt": "Write a radial chromatic aberration post-processing shader. Input: scene texture and a strength uniform. Output: color with R and B sampled at opposite scales around the center. With strength = 0 the image must come out unchanged.",
    "aiAdvancedPrompt": "Implement a lateral chromatic aberration pass. Inputs: scene texture, resolution, strength defined as a fraction of the half width, and a sample count N from 3 to 16. Spread the N samples along d = uv - center, between scales 1 - strength and 1 + strength, weight each with a spectral curve and normalize the weights per channel. Use clamp sampling. Criteria: a uniform white scene stays white, the center does not change, strength = 0 returns the original image and the fringe at the edge spans strength × width pixels between the extremes.",
    "aiCaveats": [
      "Applying the same offset everywhere ignores that lateral fringing is zero at the center",
      "If spectral weights are not normalized per channel, even flat areas change color",
      "Computing d in UV without accounting for aspect ratio changes the falloff shape when it depends on radius",
      "Reading and writing the same render target in the pass creates a feedback loop in WebGL"
    ]
  },
  "vignette": {
    "summary": "Gradual darkening toward the image corners that mimics light falloff at the edge of a lens. In rendering, it is a radial factor multiplied into the color.",
    "technicalExplanation": "Each pixel gets a factor that is 1 at the center and drops with distance from it: output = color × factor. Natural falloff in an ideal lens follows the cos⁴ law: E(θ) = E(0) × cos⁴θ, where θ is the off-axis angle. With r = distance on the sensor from the center and f = focal length, focused at infinity, tan θ = r/f and the factor is 1/(1 + (r/f)²)². Short lenses darken corners more. Real lenses depart from this law because they also block rays inside the lens barrel (optical vignetting) and at hoods or filters (mechanical vignetting). Many artistic effects drop the physics and use a smoothstep over the radius, with free intensity and softness. Since it removes light, the multiplication belongs in linear color.",
    "howItWorks": "1) Turn the pixel UV into a position relative to the center. 2) Correct for aspect ratio to choose between a circle and an ellipse. 3) Compute the factor with cos⁴ or a curve over the radius. 4) Blend: factor = 1 + (factor - 1) × intensity. 5) Multiply linear RGB before tone mapping. Example: on a 36 × 24 mm sensor, the corner sits 21.63 mm from the center. At f = 24 mm, (r/f)² ≈ 0.8125 and the factor ≈ 0.304, a 1.72 stop loss. At f = 50 mm, the factor ≈ 0.710, a 0.50 stop loss.",
    "problemsSolved": [
      "How do I pull the eye to the middle of the scene without changing the lighting?",
      "How do I make a render look like it was shot through a real lens?",
      "How do I remove dark corners from photos before stitching a panorama?"
    ],
    "whenToUse": [
      "Cinematic or photorealistic cameras that simulate a lens",
      "Directing attention in scenes, cutscenes or product viewers",
      "Signaling game state, such as damage or focus, with animated color and intensity"
    ],
    "whenNotToUse": [
      "Interfaces, text and HUD, which lose contrast in the corners",
      "Images used for measurement or color comparison",
      "Over footage that already has the original lens vignette, since the effect doubles"
    ],
    "advantages": [
      "Costs a few operations per pixel, with no neighbor sampling",
      "Can share a pass with other color effects",
      "The cos⁴ model adapts on its own to focal length and sensor size"
    ],
    "limitations": [
      "Applied to sRGB values, the same formula produces a different light falloff",
      "In 8 bits, the smooth gradient can show banding without dithering",
      "Computed on UV without aspect correction, it becomes an ellipse on wide screens",
      "cos⁴ describes an ideal lens and does not reproduce the optical vignetting of a specific one"
    ],
    "applications": [
      "Post-processing in games and 3D engines",
      "Physical camera simulation in rendering",
      "Photo correction and panorama stitching",
      "Camera calibration in computer vision"
    ],
    "aiBasicPrompt": "Write a vignette pass as a fragment shader. Inputs: linear HDR texture, intensity from 0 to 1 and screen aspect ratio. Output: linear color darkened at the corners, circular in shape. Check that the center matches the input and that intensity 0 changes nothing.",
    "aiAdvancedPrompt": "Implement a physical vignette in a fragment shader, in the HDR pass before tone mapping. Inputs: linear texture, sensor width and height in mm, focal length in mm and intensity from 0 to 1. Map UV to a sensor position, compute factor = 1/(1 + (r/f)²)² and blend it with 1 by intensity. Output: linear RGB with alpha preserved. Criteria: factor 1 at the center; on a 36 × 24 mm sensor the corner is about 0.304 at 24 mm and 0.710 at 50 mm; the result does not change with resolution.",
    "aiCaveats": [
      "Check the color space: multiply in linear, before the sRGB conversion",
      "Do not mix units: sensor radius and focal length must both be in mm",
      "UV runs from 0 to 1: subtract 0.5 and scale by the sensor, or the center lands on a corner",
      "smoothstep with edge0 greater than or equal to edge1 is undefined in GLSL"
    ]
  },
  "film-grain": {
    "summary": "Animated, luminance-weighted noise that imitates the grain of silver halide film. It runs in post-processing, usually after tone mapping.",
    "technicalExplanation": "In film, the picture itself is made of grains with random size and position. The texture is part of the image, not a layer on top of it. Newson et al. model this with a Boolean model: disks whose centers follow a Poisson process. For a tone u between 0 and 1 and disks of radius r, the density is λ = ln(1/(1-u)) / (π r²). At a single point, coverage is 0 or 1, with variance u(1-u): zero at black and white, largest in the middle. Real-time renderers use the approximation out = color + intensity * w(L) * n, where n is zero-mean noise, L is luminance and w is the response curve. The cost is one full-screen pass, O(pixels).",
    "howItWorks": "1. Apply tone mapping and color grading.\n2. Generate noise n in [-0.5, 0.5] per grain cell, with a seed that changes every frame.\n3. Compute the pixel luminance L.\n4. Compute the weight, for example w = 2√(L(1-L)).\n5. Add intensity * w * n to the color and clamp to [0, 1].\nExample with intensity 0.04 and n = 0.5: at L = 0.5, w = 1 and the output is 0.52. At L = 0.1, w = 0.6 and the output is 0.112.",
    "problemsSolved": [
      "How do I make my render look like it was shot on film?",
      "How do I break up the smooth digital look of a computer generated image?"
    ],
    "whenToUse": [
      "Art direction that calls for an analog film look",
      "Compositing CGI over footage that already has grain",
      "Restoring grain removed by denoising or compression"
    ],
    "whenNotToUse": [
      "Small text, interfaces and data visualization, where noise hurts legibility",
      "Low bitrate video, because fresh noise every frame is expensive to encode",
      "When the only goal is hiding banding: dithering with about 1 quantization step is enough"
    ],
    "advantages": [
      "Fixed cost per pixel, independent of the scene",
      "Gives texture to gradients and flat surfaces",
      "The response curve controls where the grain shows"
    ],
    "limitations": [
      "Per-pixel noise changes apparent size with resolution: define grain relative to image height",
      "If added before TAA or temporal upscaling, the history blurs the grain or leaves trails",
      "Clamping to [0, 1] shifts the mean near black and white when the weight does not fall to zero",
      "The physical model runs a Monte Carlo simulation per pixel and costs far more than adding noise"
    ],
    "applications": [
      "Game post-processing",
      "VFX compositing with filmed plates",
      "Video color finishing",
      "Analog style photo filters"
    ],
    "aiBasicPrompt": "Write a film grain fragment shader that takes the tone-mapped image, the frame index and an intensity. Add zero-mean noise weighted by luminance. Acceptance: with intensity 0 the output equals the input, and the mean of a 0.5 gray moves by no more than 1/255.",
    "aiAdvancedPrompt": "Implement a film grain pass after tone mapping and TAA. Inputs: display-space color, resolution, frame index, intensity, grain size relative to image height and response curve exponent. Compute L with Rec. 709 weights, generate noise per grain cell with an integer hash seeded by the frame, and apply w(L) = (4L(1-L))^exponent. Output: color clamped to [0, 1]. Verify: intensity 0 is identity, grain covers the same screen fraction at 1080p and 4K, and the standard deviation measured on 0.5 gray is higher than on 0.05 and 0.95.",
    "aiCaveats": [
      "A float time seed loses precision in long sessions: use the frame index as an integer",
      "sin() based hashes in GLSL vary across GPUs and can show patterns",
      "Applying it in linear HDR before tone mapping makes grain strength change with exposure",
      "Adding noise does not reproduce the physical grain model, only an approximate look"
    ]
  },
  "lens-distortion": {
    "summary": "Bends the image into barrel or pincushion shapes by moving each point according to its distance from the center. Used to mimic lenses or to correct real camera photos.",
    "technicalExplanation": "With coordinates centered on the optical axis and divided by the focal length in pixels, the Brown-Conrady model computes xd = x·(1 + k1·r² + k2·r⁴ + k3·r⁶), plus tangential terms p1 and p2 for decentered lenses; yd is analogous. Mapping ideal to distorted, k1 < 0 gives barrel and k1 > 0 gives pincushion. A shader walks the output pixels and computes where to read from, so it applies the map backwards: there, a positive k on the lookup coordinate produces barrel. The general case has no simple inverse, so it is usually solved by iteration. The distorted radius must keep increasing with r, or the image folds over itself. With only k1 = -0.2, this happens beyond r ≈ 1.29.",
    "howItWorks": "1. Turn UV into centered coordinates and correct for aspect ratio so the radius is circular.\n2. Compute r² = x² + y².\n3. Multiply the coordinate by s = 1 + k1·r² + k2·r⁴. In this lookup, k1 > 0 gives barrel.\n4. Go back to UV and sample the scene texture there.\n5. Handle reads outside [0,1] with zoom, cropping or an oversized render.\nExample in the ideal-to-distorted direction: with k1 = -0.2, an ideal point at r = 0.5 moves to 0.475 and one at r = 1 moves to 0.8. To undo 0.475, iterate r = rd / (1 + k1·r²) starting at rd: 0.4974, 0.4997, 0.5000.",
    "problemsSolved": [
      "How do I make my render look shot on a wide-angle lens or a GoPro?",
      "Why do straight lines look curved in my photo, and how do I straighten them?",
      "How do I line up 3D objects over video from a real camera?"
    ],
    "whenToUse": [
      "Mimicking lenses in cutscenes, security cameras, scopes or visors",
      "Compositing CG over footage from a calibrated lens",
      "Pre-distorting the image to cancel the optics of a VR headset"
    ],
    "whenNotToUse": [
      "UI and text that must stay sharp and straight",
      "Fisheye close to 180°, which needs a model based on ray angle",
      "Scenes where aiming or clicks must match the screen and you will not distort the coordinates too"
    ],
    "advantages": [
      "Costs one texture read per pixel in a fullscreen pass",
      "Few coefficients, which can come from a real calibration",
      "A single k1 already covers the basic artistic effect"
    ],
    "limitations": [
      "Resampling blurs areas where the image is magnified",
      "Creating barrel or correcting pincushion leaves edges without data, which need zoom or an oversized render",
      "Calibrated coefficients hold for one zoom and focus setting, and normalization must match the calibration",
      "Outside the calibrated range the polynomial can fold the image"
    ],
    "applications": [
      "Game post-processing",
      "Visual effects and matchmoving",
      "Augmented reality",
      "Computer vision and photogrammetry",
      "Virtual reality headsets"
    ],
    "aiBasicPrompt": "Write a lens distortion fragment shader. Inputs: scene texture, resolution and k (-0.3 to 0.3). Center the UV with height from -0.5 to 0.5, correct aspect ratio, sample at centered_uv·(1 + k·r²) and return the color. With k = 0 the output must match the input; k > 0 must produce barrel.",
    "aiAdvancedPrompt": "Implement Brown-Conrady distortion (k1, k2, p1, p2, k3) as a fullscreen pass. Inputs: HDR scene, fx, fy, cx, cy in pixels and coefficients in the ideal-to-distorted direction. Since the shader starts from the distorted pixel, invert the model by iteration with a configurable step count, or build a UV map once and reuse it. Compute the minimum zoom that removes empty edges. Output: the image and a CPU function that distorts points for UI and picking. Criterion: distorting then inverting a grid of points returns to the origin with error below 0.1 pixel.",
    "aiCaveats": [
      "The sign of k flips between distorting points and computing the lookup coordinate in a shader",
      "OpenCV coefficients use coordinates divided by fx and fy, not 0 to 1 UV",
      "The OpenCV vector order is k1, k2, p1, p2, k3",
      "Fixed-point iteration can diverge with strong distortion or far from the center"
    ]
  },
  "sharpening": {
    "summary": "A filter that boosts local contrast at edges so the image looks crisper, typically after TAA or upscaling. It does not bring back lost detail.",
    "technicalExplanation": "The filter compares each pixel with its neighbourhood and adds the difference back. For unsharp masking: output = original + amount × (original − blurred). This amplifies high frequencies, noise included, and produces halos at high gain. AMD's CAS uses a cross-shaped kernel with a negative weight w on the 4 neighbours: output = (e + w·(b+d+f+h)) / (1 + 4w). The weight follows local contrast: A = √(min(mn, 1−mx) / mx), where mn and mx come from the neighbourhood, and w = −A / lerp(8, 5, sharpness). Where contrast is already high or the signal sits near 0 or 1, A drops and sharpening eases off. The cost per pixel is fixed and no history is needed.",
    "howItWorks": "1. Run after tone mapping, on linear colour between 0 and 1. 2. Read the pixel and its neighbours. 3. Find the local minimum and maximum. 4. Compute the negative weight. 5. Combine, normalise and clamp. CAS example on one channel: e = 0.6, neighbours 0.4, 0.4, 0.6 and 0.6, sharpness 0. mn = 0.4, mx = 0.6, A = √(0.4/0.6) ≈ 0.816, w = −A/8 ≈ −0.102. Output = (0.6 − 0.102×2.0) / (1 − 0.408) ≈ 0.669. The bright side of the edge got brighter.",
    "problemsSolved": [
      "How do I make the picture less blurry after temporal anti-aliasing?",
      "How do I offset the softness of rendering at a lower resolution and scaling up?"
    ],
    "whenToUse": [
      "After TAA, which softens detail while accumulating frames",
      "After a spatial upscaler or dynamic resolution",
      "On scenes with fine textures seen at mid distance"
    ],
    "whenNotToUse": [
      "On noisy or grainy images, since the filter amplifies both",
      "When the upscaler already runs its own sharpening pass",
      "To repair heavy defocus or motion blur"
    ],
    "advantages": [
      "One pass over the image, with no history or motion vectors",
      "The contrast-adaptive variant reduces clipping on strong edges",
      "Users can tune strength with a single control"
    ],
    "limitations": [
      "High strength creates bright and dark halos around edges",
      "Amplifies noise, leftover aliasing and shimmer",
      "Applied to unbounded HDR, very bright pixels cause ringing and negative values",
      "Cannot reconstruct information lost in sampling"
    ],
    "applications": [
      "Final pass in games using TAA",
      "Output of spatial upscaling, such as RCAS in FSR 1",
      "Photo development and export",
      "Real-time viewers in the browser"
    ],
    "aiBasicPrompt": "Write a post-processing sharpening shader using a 3×3 unsharp mask. Input: colour texture in [0,1] and an amount uniform. Output: colour with alpha preserved, clamped to [0,1]. With amount = 0 the output must match the input exactly.",
    "aiAdvancedPrompt": "Implement a contrast adaptive sharpening (CAS) pass without upscaling. Input: linear texture in [0,1] after tone mapping and a sharpness uniform in [0,1]. For each pixel, texelFetch the centre and the 4 cross neighbours, with coordinates clamped to the texture edges, compute mn and mx, A = sqrt(clamp(min(mn, 1−mx)/mx, 0, 1)) guarding mx = 0, w = −A/mix(8, 5, sharpness), output = clamp((e + w·sum)/(1 + 4w), 0, 1). Convert to sRGB only afterwards. Check: flat areas stay unchanged and black pixels produce no NaN.",
    "aiCaveats": [
      "CAS expects linear input; it works poorly on sRGB or gamma 2.2 data",
      "Handle mx = 0 before dividing, or black pixels produce NaN",
      "Add film grain after sharpening, otherwise the filter amplifies it",
      "Use the texel size of the input texture, not the canvas size in CSS pixels"
    ]
  },
  "physical-camera": {
    "summary": "Sets image exposure with the controls of a real camera: aperture in f-stops, shutter time in seconds and ISO sensitivity.",
    "technicalExplanation": "The scene is computed in photometric units, with luminance L in cd/m². The camera folds three settings into one number: EV100 = log2(N²/t × 100/S), where N is the f-number, t the time in seconds and S the ISO. With the saturation-based calibration used by Filament, the luminance that saturates the sensor is Lmax = 1.2 × 2^EV100, and the pixel gets L / Lmax before tone mapping. Each 1 EV (one stop) doubles or halves the light. Since N is squared, one stop of aperture multiplies N by √2. The same settings can also drive effects: N controls depth of field, t motion blur and S noise, if the engine wires them up.",
    "howItWorks": "1. Light the scene with intensities in physical units. 2. Read N, t and S. 3. Compute EV100. At f/16, 1/100 s and ISO 100: log2(256 × 100) ≈ 14.64. 4. Get the factor 1 / (1.2 × 2^EV100), here ≈ 1/30720. 5. Multiply the linear HDR color by it: 4000 cd/m² becomes ≈ 0.130. 6. Apply tone mapping and convert to the output space. Switching to f/8 and 1/400 s keeps EV100 and brightness but narrows the depth of field.",
    "problemsSolved": [
      "How can I use in a 3D scene the same settings a photographer would use on set?",
      "How can I keep real sun and lamp intensities without the image blowing out or going black?",
      "How do I brighten the image by exactly one stop without touching the lights?"
    ],
    "whenToUse": [
      "Scenes with lights in lux, lumens or candela.",
      "Architecture or product visualization that must match real photos.",
      "Cinematics where the artist thinks in aperture, shutter and ISO."
    ],
    "whenNotToUse": [
      "Stylized games with arbitrary light values, where an exposure multiplier is enough.",
      "Scenes whose brightness swings widely without artist control: prefer auto exposure."
    ],
    "advantages": [
      "Light and camera values can come from reference tables and photos.",
      "Lighting stays fixed while only the camera is adjusted.",
      "The same parameters can drive exposure, focus blur and motion blur."
    ],
    "limitations": [
      "Lights without physical units at EV100 near 14 give an almost black frame.",
      "Sun-level values can overflow a half-float (16-bit) target; apply exposure before writing the buffer.",
      "High-ISO noise does not appear by itself: it needs a grain pass.",
      "Calibration differs between engines (lens and meter constants), so the same EV100 can yield different brightness."
    ],
    "applications": [
      "Architectural visualization with physical sun and sky.",
      "Product configurators and renders.",
      "Cinematics and virtual production.",
      "Photo modes in games."
    ],
    "aiBasicPrompt": "Implement physical camera exposure: inputs f-number, shutter time in seconds and ISO; output a factor that multiplies the linear HDR color before tone mapping. Test: doubling ISO doubles the factor.",
    "aiAdvancedPrompt": "Add a physical camera to my renderer. Inputs: N (f-number), t (seconds), S (ISO) and compensation EC in stops. Compute EV100 = log2(N²/t × 100/S) - EC and exposure = 1 / (1.2 × 2^EV100). Apply it to linear HDR before bloom and tone mapping, or inside lighting if the target is 16-bit. List which lights use physical units and convert the rest. Verify: f/16, 1/100 s, ISO 100 gives EV100 ≈ 14.64; f/8 at 1/400 s gives the same image.",
    "aiCaveats": [
      "t is in seconds: 1/125 s is 0.008, and passing 125 inverts the result.",
      "Applying exposure twice (in lighting and in post) darkens the image.",
      "Exposure belongs in linear space, never after the sRGB conversion.",
      "In Godot, exposure_shutter_speed is the reciprocal of the time (100 means 1/100 s)."
    ]
  },
  "cine-camera": {
    "summary": "A virtual camera described like a film camera: sensor gate in mm, lens, anamorphic squeeze, frame aspect ratio and shutter angle set the framing and the motion trail.",
    "technicalExplanation": "On-set parameters turn into two renderer outputs: the projection and the exposure time. The w x h gate (filmback) and focal length f, in mm, give the field of view: hFOV = 2·atan(w·s / (2f)) and vFOV = 2·atan(h / (2f)), where s is the anamorphic lens squeeze (1 for a spherical lens). The desqueezed image has aspect (w·s)/h. When that differs from the output aspect, you have to choose between cropping, adding bars or showing more of the scene. A shutter angle is a fraction of the frame: t = (angle / 360) / fps. At 180° and 24 fps, t = 1/48 s, and motion blur covers half the movement between two frames. Changing fps keeps that fraction. The angle does not affect FOV, and w and h must use the same unit as f.",
    "howItWorks": "1. Pick a gate, say 24 x 20 mm, a 50 mm focal length and squeeze 2. 2. Effective width is 24 · 2 = 48 mm, and the aspect is 48/20 = 2.40:1. 3. hFOV = 2·atan(48/100) ≈ 51.3° and vFOV = 2·atan(20/100) ≈ 22.6°. 4. Build the projection matrix from vFOV and the 2.40 aspect. 5. On a 1920 x 1080 16:9 screen, keep the frame as 1920 x 800 with 140 px bars above and below. 6. At 180° and 24 fps, exposure is 1/48 s. An object moving 40 px per frame leaves a 20 px trail.",
    "problemsSolved": [
      "How do I make my 3D framing match the camera used on the real shoot?",
      "How do I give my render the wide format and motion trail of a movie?"
    ],
    "whenToUse": [
      "Cinematics, previs and animation where the director thinks in film lenses and formats",
      "Compositing CG over live footage with the same gate, focal length and shutter",
      "Virtual production, when the engine camera must mirror the set camera"
    ],
    "whenNotToUse": [
      "Gameplay or viewer cameras where a plain FOV is easier to tune",
      "Orthographic views, CAD and interfaces, which have no lens or exposure",
      "Targets with no motion blur and no fixed format, where shutter angle changes nothing"
    ],
    "advantages": [
      "Takes the same numbers as the camera report, with no hand conversion to FOV",
      "Shutter angle keeps blur proportional when fps changes",
      "Gate and lens presets keep shots consistent with each other"
    ],
    "limitations": [
      "Changing the gate at a fixed focal length changes FOV and breaks approved framing",
      "Squeeze in the FOV only widens the view. Oval bokeh, horizontal flare and lens breathing are separate effects",
      "Pinhole projection has no lens distortion, which needs its own pass to match footage",
      "An aspect different from the output forces crop or bars, and UI can fall outside the visible area"
    ],
    "applications": [
      "Cinematic sequences in game engines",
      "Film previs and layout",
      "VFX integration with match-moving",
      "Virtual production on LED walls"
    ],
    "aiBasicPrompt": "Implement a function that takes sensor width and height (mm), focal length (mm), anamorphic squeeze, fps and shutter angle, and returns hFOV, vFOV, aspect ratio and exposure time. Test: 24, 20, 50, 2, 24, 180 must give 51.3°, 22.6°, 2.40 and 1/48 s.",
    "aiAdvancedPrompt": "Build a cine camera on top of the project's perspective camera. Inputs: w x h gate in mm, focal length, squeeze s, fps, shutter angle and viewport size in px. Compute vFOV = 2·atan(h/(2f)) and aspect = w·s/h. Update the projection matrix only when a value changes. Fit the viewport with letterbox or pillarbox, never stretch. Pass angle/360 to motion blur as the velocity vector scale. Verify: with 24 x 20 mm, 50 mm and s = 2 at 1920 x 1080, the active area is 1920 x 800; an object at 40 px per frame blurs 20 px at 180°.",
    "aiCaveats": [
      "The projection aspect must match the viewport aspect. If they differ, the image stretches; if both use the window aspect, the gate framing is lost",
      "Camera APIs differ between vertical and horizontal FOV, and between degrees and radians",
      "Do not apply squeeze twice: once in the FOV and again by scaling the final image",
      "If the blur pass already uses measured frame time, do not multiply the angle/360 scale by dt again"
    ]
  },
  "focal-length-sensor-size": {
    "summary": "Focal length and sensor size together set the field of view. Perspective compression comes from the camera-to-subject distance, not from the lens.",
    "technicalExplanation": "In the pinhole model focused at infinity, field of view is fov = 2·atan(s / (2f)), where s is the sensor width, height or diagonal and f is the focal length, both in mm. Only the ratio s/f matters. Crop factor is the full-frame diagonal (43.3 mm) divided by the sensor diagonal; f × crop gives the focal length with the same diagonal angle on full frame. Perspective depends only on camera position: two objects of equal real size separated by g, the first at distance d, show a relative size of d / (d + g). As d grows the ratio approaches 1 and the background looks stacked against the subject. A telephoto seems to compress because you have to step back to keep the same framing.",
    "howItWorks": "1. Pick the axis (horizontal, vertical or diagonal) and take the sensor measure along it. 2. Compute fov = 2·atan(s / (2f)). A 36×24 mm sensor at f = 50 mm gives 39.6° horizontally and 27.0° vertically. 3. Convert to the unit your API expects and rebuild the projection matrix. 4. To keep the subject the same size when changing focal length, scale the distance by the same ratio: going from 50 to 100 mm, double the distance (dolly zoom). An object 2 m behind the subject goes from 2/(2+2) = 0.50 relative size to 4/(4+2) = 0.67.",
    "problemsSolved": [
      "How do I make a virtual camera frame like a real 35 mm lens?",
      "Why does the same 50 mm lens look tighter on a smaller sensor?",
      "How do I make the background feel closer to a character without changing their size on screen?"
    ],
    "whenToUse": [
      "Matching a 3D render to real footage or photos",
      "Exposing camera controls in mm to artists or cinematographers",
      "Animating a dolly zoom that holds the subject size"
    ],
    "whenNotToUse": [
      "Orthographic projection, as in CAD or isometric games",
      "Fisheye lenses or angles near 180°, where the pinhole model breaks down",
      "VR headsets, where the device dictates the field of view"
    ],
    "advantages": [
      "Same vocabulary as photography and film",
      "A single atan expression, computed only when settings change",
      "Compares different sensors through equivalent focal length"
    ],
    "limitations": [
      "When sensor and render aspect ratios differ you must choose which axis to crop; mixing horizontal and vertical fov changes the framing",
      "Close focusing increases the effective image distance and narrows the angle (focus breathing), which the formula ignores",
      "Nominal focal length leaves out lens distortion, which changes the angle toward the edges"
    ],
    "applications": [
      "Cinematic cameras in game engines",
      "Match moving and compositing CGI over video",
      "Architectural visualization",
      "Photo modes in games"
    ],
    "aiBasicPrompt": "Write a function that takes focal length in mm and sensor height in mm and returns the vertical fov in degrees. Apply it to a perspective camera and update the projection matrix. Test: 24 mm height at 50 mm gives about 27.0°.",
    "aiAdvancedPrompt": "Implement a camera control in mm. Inputs: focal length (mm), sensor width and height (mm), viewport aspect, fit mode (crop or contain) and subject position. Outputs: vertical fov in degrees, diagonal crop factor and an updated projection matrix. Add a dolly zoom that moves the camera with d2 = d1 × tan(fov1/2) / tan(fov2/2). Criteria: 36×24 mm at 50 mm gives 39.6° horizontal and 27.0° vertical; during the dolly zoom the subject height in pixels varies by less than 1 px; document the unit of every variable.",
    "aiCaveats": [
      "PerspectiveCamera.fov in Three.js is vertical and in degrees; do not pass the horizontal angle or radians",
      "In Three.js, filmGauge defaults to 35 and refers to the larger frame dimension; setFocalLength alone does not reproduce a 36×24 sensor",
      "Sensor and focal length are in mm while subject distance is in scene units; keep them apart",
      "Do not raise the focal length to compress perspective without moving the camera back: that only crops the image"
    ]
  },
  "white-balance": {
    "summary": "Correction that removes the color cast of the lighting so a white object comes out neutral. It applies chromatic adaptation from the scene white to the output white.",
    "technicalExplanation": "White balance is chromatic adaptation under the von Kries model: move the color into a space close to cone responses, scale each channel by a gain, and move back. With a matrix M (Bradford is the usual choice), source white Ws and destination white Wd in XYZ: A = inv(M) · diag((M·Wd)/(M·Ws)) · M. The invariant is A·Ws = Wd. The matrix works on linear light and can be built once per frame, costing one 3x3 product per pixel. Temperature moves the white along the blue-yellow axis and tint along the green-magenta axis. The correction is global: with two differently colored lights, only one becomes neutral.",
    "howItWorks": "1) Estimate or pick the white of the illumination, as xy or Kelvin plus tint. 2) Convert it to XYZ with Y = 1. 3) Take source and destination to LMS with the Bradford matrix. 4) Divide destination by source, channel by channel. 5) Compose the matrix, including linear RGB to XYZ and back. 6) Apply it per pixel before tone mapping. Example: from incandescent light (A: 1.0985, 1, 0.3558) to D65 (0.9505, 1, 1.0888), the Bradford gains are about 0.79, 1.15 and 3.20. Blue rises sharply because the source has little of it.",
    "problemsSolved": [
      "Why does white paper look orange in photos taken under an incandescent bulb?",
      "How do I remove a blue or green cast without ruining the other colors?",
      "How do I make shots taken under different lights look like the same scene?"
    ],
    "whenToUse": [
      "Fixing a photo, video or texture captured under light with a color cast",
      "Adjusting temperature and tint in post-processing before color grading",
      "Converting colors between spaces with different white points, such as D50 and D65"
    ],
    "whenNotToUse": [
      "When the cast is intentional, such as a sunset or a candlelit room",
      "When the scene mixes very different lights and needs per-region correction"
    ],
    "advantages": [
      "Costs one 3x3 matrix per pixel",
      "Maps the source white exactly to the destination white",
      "Keeps light neutralization separate from stylistic grading choices"
    ],
    "limitations": [
      "Applying the gains to gamma-encoded sRGB instead of linear light skews midtones and saturated colors",
      "It cannot recover a channel clipped by the sensor or the texture",
      "Large gains amplify noise, especially in blue under warm light",
      "One global matrix cannot neutralize two illuminants at once"
    ],
    "applications": [
      "Digital cameras and RAW development",
      "Post-processing volumes in engines such as Unity",
      "Conversion between D50 and D65 color profiles",
      "Preparing photos for photogrammetry and textures"
    ],
    "aiBasicPrompt": "Implement white balance with Bradford chromatic adaptation. Input: a linear RGB color and the scene white in xy. Output: linear RGB adapted to D65. Acceptance: the color of the scene white comes out with R = G = B, with error below 0.001.",
    "aiAdvancedPrompt": "Build a white balance pass for HDR post-processing. Inputs: a linear RGB texture with sRGB primaries, the scene white in xy (or temperature and tint converted to xy) and a D65 destination. On the CPU, compose a single 3x3 matrix: RGB to XYZ, Bradford, diagonal gains, inverse Bradford, XYZ to RGB. In the shader, apply the matrix before tone mapping, with no gamma. Output: an HDR texture. Acceptance: a D65 source yields the identity with error below 0.001; the source white comes out neutral; the matrix is rebuilt only when parameters change.",
    "aiCaveats": [
      "Check the input space: decode sRGB to linear before the matrix",
      "RGB to XYZ matrices depend on the primaries; do not use the sRGB one on ACEScg data",
      "The given white is that of the light to neutralize; swapping source and destination inverts the correction",
      "The matrix can produce negative components for saturated colors; handle them before pow or log"
    ]
  }
};
