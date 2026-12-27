import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART16: Record<string, ConceptTranslationEn> = {
  "albedo-base-color": {
    "summary": "The surface's own color, free of light, shadow and reflections. In metallic PBR it becomes diffuse color on non-metals and specular color on metals.",
    "technicalExplanation": "Albedo is the fraction of light a surface returns diffusely, per channel, from 0 to 1. For a Lambertian surface, radiance is L = albedo × E / π, where E is irradiance. Base color is the metallic PBR material parameter and is not always the same as albedo: diffuse = (1 − metallic) × baseColor and F0 = 0.04 × (1 − metallic) + baseColor × metallic. Metals have no diffuse term, so their base color sets a tinted F0. The texture is usually stored in sRGB and must be decoded to linear before lighting math. Adobe's PBR guide keeps non-metals between 30 and 240 sRGB (strict range 50 to 240) and clean metals between 180 and 255.",
    "howItWorks": "1. Read the texel, say sRGB (200, 100, 50). 2. Decode to linear: about (0.578, 0.127, 0.032). 3. Multiply by the material color factor, if any. 4. Split by metallic: at 0, diffuse is (0.578, 0.127, 0.032) and F0 is 0.04; at 1, diffuse is zero and F0 is (0.578, 0.127, 0.032). 5. The shader applies light, shadow, occlusion and reflections using these values. To capture it from a photo, divide the linear pixel by that of a gray card under the same light, then multiply by the card's reflectance.",
    "problemsSolved": [
      "How can I reuse one texture under different lighting without doubled shadows?",
      "Why does my material look blown out or too dark even with correct lights?",
      "How do I give a metal like gold or copper its color in a PBR material?"
    ],
    "whenToUse": [
      "Any PBR material whose color has to respond to scene lighting",
      "Photogrammetry and scans, after removing the capture lighting",
      "Recoloring or tinting an asset without rebuilding its other maps"
    ],
    "whenNotToUse": [
      "Unlit materials or textures with hand-painted lighting, where the image already is the final lit color",
      "Data such as normal, roughness or metallic, which is linear and has its own maps",
      "Surfaces that emit light, which need an emissive channel"
    ],
    "advantages": [
      "The same asset works by day, by night and indoors",
      "Measured values keep materials from different authors consistent",
      "Color can be edited without touching relief or gloss"
    ],
    "limitations": [
      "Light and shadow baked into the texture get applied again by the renderer",
      "Decoding sRGB twice darkens the color; skipping it washes the color out",
      "Without a reference card, a photo mixes surface color with the color and strength of the light",
      "Storing dark colors in 8-bit linear causes banding"
    ],
    "applications": [
      "Materials for games and real-time engines",
      "Scanned material libraries",
      "Photogrammetry of objects and terrain",
      "Product configurators with color options"
    ],
    "aiBasicPrompt": "Write a metallic PBR material shader that takes an sRGB base color texture, a linear color factor and metallic from 0 to 1. Decode the texture exactly once and output diffuse and F0. Check: at metallic 1, diffuse is zero.",
    "aiAdvancedPrompt": "Write a base color texture validator. Input: an 8-bit sRGB RGB array and a metallic mask of the same size. For each pixel, compute luminance in linear space and re-encode it to sRGB 0 to 255; on non-metals flag values outside 30 to 240 (strict mode: 50 to 240), and on metals flag values below 180. Output: the percentage of out-of-range pixels per class and a mask for inspection. Do not modify the texture. Leave pixels with metallic between 0.1 and 0.9 out of the statistics and count them separately. Test with three synthetic non-metal pixels: (10,10,10), (128,128,128) and (250,250,250) must yield 2 failures.",
    "aiCaveats": [
      "Check whether the loader already tags the texture as sRGB before converting again in the shader",
      "The color factor multiplies in linear space, after decoding",
      "Do not bake ambient occlusion, shadows or reflections into base color",
      "Treat rusty or dirty areas of a metal as non-metal"
    ]
  },
  "detail-normal-maps": {
    "summary": "A second fine normal map, tiled at high frequency and combined with the base normal map, that adds micro-relief visible up close without raising the main texture resolution.",
    "technicalExplanation": "The base normal map is unique to the object and stores medium-scale forms. The detail map is tiled with a multiplied UV and stores pores, fibers or grain. A 2048-texel base over 4 m gives 512 texels per meter. A 512 detail map repeating every 0.25 m gives 2048. Adding or averaging the vectors flattens the relief, so the blend is the critical step, always on tangent-space normals in [-1,1]. UDN: normalize(a.xy + b.xy, a.z). Whiteout: normalize(a.xy + b.xy, a.z*b.z). RNM (Reoriented Normal Mapping) rotates the detail to follow the base normal: t = a + (0,0,1), u = b*(-1,-1,1), r = normalize(t*dot(t,u) - u*t.z). With unit inputs, a flat detail returns the base and a flat base returns the detail. UDN and Whiteout are cheaper or simpler, but they do not reorient the detail.",
    "howItWorks": "1. Sample the base with the object UV and the detail with uv*scale. 2. Decode each from [0,1] to [-1,1] with n = c*2 - 1, and rebuild z if the format stores only X and Y. 3. Reduce detail strength by scaling xy and renormalizing. 4. Combine with UDN, Whiteout or RNM. 5. Take the result from tangent space to world space with the TBN and shade. Example: base (0.6, 0, 0.8), tilted 36.87°, and detail (0.28, 0, 0.96), tilted 16.26°. RNM gives (0.8, 0, 0.6), 53.13°, the sum of both angles. Whiteout gives about 48.9° and UDN 47.7°.",
    "problemsSolved": [
      "How do I stop a surface from looking smooth and blurry when the camera gets close?",
      "How do I merge two normal maps without one washing out the other?",
      "How do I get micro-relief on a large object without a huge texture?"
    ],
    "whenToUse": [
      "Surfaces seen up close, such as skin, leather, fabric, concrete and cast metal",
      "Large objects where a single normal map has low texel density",
      "Material libraries that reuse a few tileable patterns across many assets"
    ],
    "whenNotToUse": [
      "When the camera never gets close and the detail stays below one pixel",
      "When the relief must change the silhouette or self-occlude, which calls for displacement or parallax occlusion mapping",
      "On targets whose texture sample budget is already spent"
    ],
    "advantages": [
      "Raises apparent detail density with little memory",
      "One detail map serves many materials",
      "Strength and scale can be tuned per material without rebaking"
    ],
    "limitations": [
      "It only changes shading: silhouette, cast shadows and parallax stay flat",
      "Repetition shows if the pattern has large shapes or the tiling scale is low",
      "At a distance the high-frequency detail causes specular shimmer, and mipmapping averages the normals and loses the roughness they stood for",
      "Each layer costs at least one more texture sample per pixel"
    ],
    "applications": [
      "Skin pores on characters",
      "Fabric weave and leather grain in product configurators",
      "Concrete, asphalt and rock in environments",
      "Fine scratches and marks over the bake of hard-surface models"
    ],
    "aiBasicPrompt": "Add a detail normal map to my material. Inputs: base normal map, tileable detail map and detail UV scale. Combine them with RNM in tangent space. Verify that a flat detail map leaves the image unchanged.",
    "aiAdvancedPrompt": "Implement in the fragment shader the blend of a base normal map with a detail normal map. Inputs: two normal textures as linear data, detail uvScale, strength from 0 to 1 and fade distances. Decode to [-1,1], apply strength to xy and renormalize, combine with RNM (offer UDN as the cheap option) and transform with the TBN. Fade the detail with distance. Output: a unit normal. Criteria: flat detail or strength 0 reproduces the original material, a flat base reproduces the detail in RNM mode (UDN only approximates it), no tiling seams and no NaN.",
    "aiCaveats": [
      "Do not load normal maps as sRGB: they are linear data",
      "Check the green channel convention (OpenGL or DirectX) on both textures, or the detail shows up inverted in Y",
      "The RNM unpacking code in the article expects texture values in [0,1]. Do not also apply c*2 - 1 before it",
      "Both maps must share the same tangent space. A rotated detail UV requires rotating the sampled xy"
    ]
  },
  "roughness-maps": {
    "summary": "Grayscale texture that sets microsurface roughness at each point, which decides whether reflections look sharp or blurred.",
    "technicalExplanation": "Each texel stores a roughness from 0 (smooth) to 1 (rough). It stands for bumps smaller than a pixel, which neither geometry nor the normal map shows. In the GGX model used by glTF and Filament, alpha = roughness² controls how spread out the microfacet normals are. The distribution peaks at 1 / (π alpha²): low roughness packs the highlight into a small bright spot, high roughness spreads and dims it. In glTF the map lives in the G channel of metallicRoughnessTexture, in linear space, multiplied by roughnessFactor. The B channel of the same image holds metalness. Glossiness is the inverted convention: usually roughness = 1 - glossiness, though the curve can differ between tools.",
    "howItWorks": "1. The shader samples the texel with the UVs, with no sRGB decoding. 2. It multiplies the G channel by the factor: texel 128 gives 128/255 = 0.502, and with factor 0.8 roughness is 0.402. 3. It computes alpha = roughness² ≈ 0.161. 4. Alpha drives the specular BRDF for direct lights. 5. For the environment, roughness picks a level of a prefiltered map: higher means a blurrier reflection. For scale, going from 0.2 to 0.6 lowers the GGX peak 81 times.",
    "problemsSolved": [
      "How can parts of one object look matte and others polished without several materials?",
      "How do I show fingerprints, scratches and water marks that only appear in reflections?",
      "Why does my material look like uniform plastic even with a good color texture?"
    ],
    "whenToUse": [
      "PBR materials whose finish varies within one piece",
      "Wear, dirt and wetness that change shine without changing shape",
      "Assets that must respond consistently under different lighting"
    ],
    "whenNotToUse": [
      "Surfaces with a uniform finish: a scalar factor is enough and saves memory",
      "Unlit styles, which ignore specular response",
      "Visible relief that should change shading or silhouette: use a normal map or displacement"
    ],
    "advantages": [
      "Adds finish variation without extra geometry",
      "Shares one image with metalness (and optionally occlusion in the R channel)",
      "A single texture sample in the shader"
    ],
    "limitations": [
      "If the texture is read as sRGB, 0.502 becomes about 0.216 and the surface looks much smoother than intended",
      "Mipmap averaging ignores normal variation: at distance highlights shimmer or look too smooth without specular anti-aliasing",
      "Values near 0 produce tiny aliased highlights and numerical trouble; Filament clamps minimum roughness in the shader",
      "Block compression or swapped channels in packed textures cause blotches or wrong shine"
    ],
    "applications": [
      "Brushed or scratched metals",
      "Wet floors and puddles",
      "Plastic, leather and wood with areas worn by touch",
      "Screens and glass with fingerprints"
    ],
    "aiBasicPrompt": "Add a roughness map to my PBR material. Input: texture in the G channel, linear space, and roughnessFactor. Output: roughness = G × factor. Verify that texel 128 with factor 0.8 yields 0.402.",
    "aiAdvancedPrompt": "Implement textured roughness in a GGX PBR shader. Inputs: metallicRoughnessTexture (G = roughness, B = metalness, no sRGB decoding), roughnessFactor and UVs. Compute perceptualRoughness = G × factor, apply a minimum (for example 0.045 with fp32) and alpha = perceptualRoughness². Use alpha for direct light and perceptualRoughness to select the prefiltered environment mip. Acceptance: provide a grayscale roughness debug view and test that texel 128 with factor 1 gives 0.502.",
    "aiCaveats": [
      "Do not load the map as sRGB: color uses sRGB, roughness is linear",
      "Do not square twice: check whether the engine already converts to alpha",
      "When importing a gloss map, invert it first and compare the curve with the source tool"
    ]
  },
  "height-maps": {
    "summary": "Grayscale image that stores the height of each point on a surface. A shader or mesh reads it for bumps, parallax, displacement or material blending.",
    "technicalExplanation": "A height map is a scalar field h(u,v) stored in a texture, usually normalized from 0 (low) to 1 (high). The value has no unit: real height is h × scale + bias. The map alone changes nothing on screen; whatever reads it decides the effect. Bump mapping uses the derivative of h to tilt the normal. Parallax shifts UVs according to the view angle. Displacement moves vertices along the normal: p' = p + n × (h × scale + bias). Slope depends on the ratio between height scale and the physical size of a texel. Because it holds a single height per point, it cannot represent overhangs or caves. It is linear data, with no sRGB conversion. At 8 bits there are only 256 levels: over a 1 m range, each step is about 3.9 mm.",
    "howItWorks": "1) Sample h at the point's UV. 2) Convert to world units: with h = 192/255 ≈ 0.753, scale 0.1 m and bias -0.05 m, the height is ≈ 0.025 m. 3) For lighting, read the neighbors and compute the slope: dx = scale × (hRight - hLeft) / (2 × spacing), same for dy. 4) The tangent space normal is normalize(-dx, -dy, 1). With neighbors 0.4 and 0.6, scale 0.02 m and texels 0.01 m apart, dx = 0.2 and the normal is ≈ (-0.196, 0, 0.981). 5) For geometric relief, apply the height to every vertex of a subdivided mesh and recompute the normals.",
    "problemsSolved": [
      "How do I give a brick wall depth without modeling every brick?",
      "How do I make sand fill the cracks between stones first when two materials blend?",
      "How do I build a terrain from a grayscale image?"
    ],
    "whenToUse": [
      "When parallax, displacement or height blending need to know what is high and what is low",
      "For terrains where each position on the plane has a single height",
      "When relief will be edited or generated from noise and normals derived from it"
    ],
    "whenNotToUse": [
      "When only the lighting of fine relief matters and a normal map does it with fewer shader reads",
      "For shapes with overhangs, tunnels or surfaces folded over themselves",
      "For detail that must change the silhouette on a mesh without enough vertices to displace"
    ],
    "advantages": [
      "A single channel, easy to paint, generate in code and combine",
      "The same data serves bump, parallax, displacement, terrain collision and blending",
      "Lets you derive normals that agree with the relief"
    ],
    "limitations": [
      "8 bits cause visible terraces at large scales or on gentle slopes; use 16-bit or floating point",
      "Lossy block compression can add steps and blocky patterns to the relief",
      "The image does not carry the height scale: changing UV tiling changes the apparent slope",
      "Parallax leaves the silhouette unchanged, and displacement needs subdivision, which costs vertices and memory"
    ],
    "applications": [
      "Terrain in games and simulators",
      "Walls, floors and cobblestones with parallax",
      "Height-based material blending, such as snow or sand in crevices",
      "Displacement of scanned surfaces in offline rendering"
    ],
    "aiBasicPrompt": "Write a function that takes a grid of heights from 0 to 1, the scale in meters and the sample spacing, and returns the normal at each point using central differences. Clamp at the borders. Test: a linear ramp must give the same normal everywhere in the interior.",
    "aiAdvancedPrompt": "Implement a WebGL material that reads a linear single-channel height map and offers two modes: bump, deriving the normal with central differences in the fragment shader, and displacement in the vertex shader with p' = p + n × (h × scale + bias). Inputs: texture, scale and bias in meters, physical tile size. Slope must account for tile size. In displacement mode, subdivide the mesh and use normals that match the relief. Pass criterion: with a linear ramp of known slope, the computed normal is within 1 degree of the analytic one and there are no cracks between neighboring faces.",
    "aiCaveats": [
      "Load the texture as linear data; sRGB decoding distorts the heights",
      "State the unit of the scale and divide the difference by real spacing, or relief strength changes with resolution",
      "Check the convention: a map with black as high turns the relief inside out",
      "In three.js, displacementMap moves vertices without recomputing normals; bumpMap only affects lighting and is ignored when a normalMap is set"
    ]
  },
  "ggx-microfacet-brdf": {
    "summary": "Specular reflection model that treats a surface as tiny mirrors. The GGX distribution gives a tight highlight with a long tail, controlled by roughness.",
    "technicalExplanation": "The surface is a collection of mirror microfacets. Only those whose normal matches the half vector h = normalize(l + v) reflect light from l to v. The Cook-Torrance model is f = D·G·F / (4·(n·l)·(n·v)). D says how many facets face h. In GGX (Trowbridge-Reitz), D = α² / (π·((n·h)²·(α² − 1) + 1)²), with α = roughness². Smith G removes facets hidden by others, both as light arrives and as it leaves. F is Fresnel, usually the Schlick approximation: F0 + (1 − F0)·(1 − v·h)^5. The integral of D·(n·h) over the hemisphere equals 1. Cost is constant per light per pixel. The model counts a single bounce, so very rough surfaces lose energy.",
    "howItWorks": "1. Compute h = normalize(l + v) and the cosines n·l, n·v, n·h and v·h. 2. Square the roughness to get α. 3. Evaluate D, the visibility term V = G / (4·(n·l)·(n·v)) and F. 4. Multiply D·V·F, then by the light radiance and n·l. Example: roughness 0.5, F0 = 0.04 and n = v = l. Then α = 0.25, D = 1/(π·0.0625) ≈ 5.093, V = 0.25 and F = 0.04. The result is f ≈ 0.0509.",
    "problemsSolved": [
      "How do I make a material go from polished to matte consistently under any light?",
      "Why does my highlight look like plastic, with an edge that cuts off abruptly?",
      "How do I make one material work in day, night and environment-map lighting?"
    ],
    "whenToUse": [
      "Metal and dielectric PBR materials, real time or offline",
      "Scenes where one material must hold up under different lighting",
      "Pipelines that exchange assets in the metalness-roughness convention"
    ],
    "whenNotToUse": [
      "Toon or flat styles where the artist draws the highlight",
      "Purely diffuse surfaces, where the specular term barely shows",
      "Very limited hardware where Blinn-Phong is good enough for the look"
    ],
    "advantages": [
      "Long tail that matches measurements better than Beckmann on several surfaces",
      "Cheap closed form with well-known importance sampling",
      "Parameters with physical meaning: roughness and F0"
    ],
    "limitations": [
      "Single bounce between microfacets: rough metals darken without energy compensation",
      "Roughness near 0 makes sub-pixel highlights that flicker and can overflow fp16",
      "Tools differ on α = roughness or α = roughness², which changes how the same asset looks",
      "Cannot represent diffraction, thin films or stacked layers without extra terms"
    ],
    "applications": [
      "Materials in games and real-time engines",
      "Offline rendering and path tracing",
      "Product visualization, such as cars and jewelry",
      "Prefiltering environment maps for image-based lighting"
    ],
    "aiBasicPrompt": "Implement GGX specular in GLSL for one directional light: inputs n, v, l, roughness and F0; output RGB radiance. Use α = roughness². With roughness 0.5, F0 = 0.04 and n = v = l, the BRDF should be about 0.0509.",
    "aiAdvancedPrompt": "Write a PBR fragment shader with Cook-Torrance specular: GGX D, Smith height-correlated visibility and Schlick Fresnel. Inputs: normalized world-space normal, view and light vectors, linear baseColor, metallic, roughness and light color. F0 = mix(0.04, baseColor, metallic); Lambert diffuse goes to zero on metals. Clamp roughness to a minimum, guard divisions by zero and saturate the cosines. Output linear HDR. Validate: the integral of D·(n·h) over the hemisphere is 1, and a white furnace test of the specular term alone, with F = 1, never returns more energy than comes in.",
    "aiCaveats": [
      "Check that n, v and l are normalized and in the same space",
      "Do not divide by 4·(n·l)·(n·v) again if the visibility function already includes it",
      "At mediump precision, 1 − (n·h)² loses digits and the highlight shows banding",
      "Colors and lights must be linear, with sRGB conversion only at the output"
    ]
  },
  "parallax-occlusion-mapping": {
    "summary": "Marches the view ray through a height map in tangent space to find the visible texel, faking relief with occlusion without adding geometry.",
    "technicalExplanation": "The polygon is the top of a shallow volume, and the height map says how far the surface sinks at each UV. The fragment shader brings the view vector V into tangent space, where x and y follow the texture's U and V, and looks for the first hit between the ray and that height field. The maximum UV offset is V.xy/V.z × heightScale, so it grows at grazing angles. A linear search walks N layers, as in steep parallax, and POM then interpolates between the last sample above the surface and the first one below it. The cost is up to N + 1 height map reads per pixel. Thin features that fall between two samples are missed. The silhouette and the depth buffer remain those of the polygon unless the shader writes depth.",
    "howItWorks": "1. Get V (surface to eye) with the TBN matrix. 2. Pick N, using more layers at grazing angles. 3. Step the UV against V.xy and the ray depth by 1/N until the ray passes the surface. 4. Interpolate between the last two samples. 5. Read albedo and normal at the new UV. 6. Optionally march from the hit toward the light for self-shadowing. Example: V = (0.6, 0, 0.8), heightScale 0.1, constant depth 0.6, N = 4 and u = 0.5. The ray crosses between layers 0.50 and 0.75, interpolation gives 0.60 and u = 0.455.",
    "problemsSolved": [
      "How do I give bricks or cobblestones depth without subdividing the mesh?",
      "Why don't the stones in my texture hide each other when the camera tilts?",
      "How can the relief in a texture cast shadows on itself?"
    ],
    "whenToUse": [
      "Nearly flat surfaces seen up close and at an angle, such as sidewalks, walls and floors",
      "Low or medium frequency relief with a height map available",
      "When geometry for true displacement would cost too much memory or too many vertices"
    ],
    "whenNotToUse": [
      "When the relief must change the silhouette or collide with objects",
      "Distant surfaces or shallow relief, where normal mapping is enough",
      "GPUs with little fragment headroom and the surface covering much of the screen"
    ],
    "advantages": [
      "Shows parallax and occlusion within the relief using the same mesh",
      "Supports self-shadowing by marching the same height map toward the light",
      "Sample count can scale with view angle and distance"
    ],
    "limitations": [
      "The silhouette stays straight and exposes the flat geometry at edges",
      "Too few layers cause stair steps and lose thin detail at grazing angles",
      "Without depth output, intersections with other objects look wrong",
      "Bad tangents, or mirrored UVs without the bitangent sign, flip the direction of the offset"
    ],
    "applications": [
      "Brick walls and paving in games",
      "Terrain near the camera with stones and cracks",
      "Carved lettering on signs",
      "Architectural visualization of cladding"
    ],
    "aiBasicPrompt": "Implement parallax occlusion mapping in a fragment shader. Inputs: UV, tangent-space view vector, depth map and heightScale. Output: the offset UV used for albedo and normal. Check: when the camera tilts, raised parts hide the grooves.",
    "aiAdvancedPrompt": "Implement POM in tangent space. Inputs: UV, TBN, camera and light positions, height map (white = top, converted to depth 1 - h), heightScale, minLayers 8 and maxLayers 32. Choose the layer count from the view angle, run a linear search and interpolate the last two samples. Compute dFdx and dFdy of the original UV and use textureGrad for the reads. Add self-shadowing by marching toward the light. Fade to normal mapping with distance. Outputs: final UV and shadow factor. Check: with heightScale 0 the image matches normal mapping, and a head-on view does not shift the UV.",
    "aiCaveats": [
      "Check whether the map stores height or depth; the wrong convention inverts the relief",
      "Transform V and L to tangent space and normalize per pixel before marching",
      "Reads inside the loop with offset UVs can pick the wrong mip; pass the gradients of the original UV",
      "In an atlas the ray can read the neighbor tile; clamp the UV to the tile rectangle"
    ]
  },
  "displacement-mapping": {
    "summary": "Moves surface geometry according to a height or vector map. The relief exists in the mesh, so it shows up on the silhouette.",
    "technicalExplanation": "Each surface point is moved before rasterization. In the scalar form, p' = p + n * (h * scale + bias), where h comes from the map (0 to 1) and n is the unit normal. In vector displacement, an RGB map stores (dx, dy, dz), usually in tangent space: p' = p + T*dx + B*dy + N*dz, which allows overhangs that fold over themselves. Only vertices move, so mesh resolution caps the detail: a 2K map on a 4-vertex quad yields just 4 samples. The original normal is no longer valid and needs a matching normal map or recomputation.",
    "howItWorks": "1. Subdivide the mesh, in the model or with tessellation, until vertex spacing matches the smallest feature. 2. In the vertex shader, or the stage after tessellation, sample the map at the vertex UV. 3. Add the offset to the position. Example: h = 0.75, scale = 0.2 and bias = -0.1 give 0.75 * 0.2 - 0.1 = 0.05 units along the normal. 4. Fix the normal. 5. Apply the same offset in the shadow pass and enlarge the bounding volume used for culling.",
    "problemsSolved": [
      "How do I make a texture's relief show up on the object's outline?",
      "How do I build 3D terrain from a grayscale image?",
      "How do I make a surface's bumps cast shadows on itself?"
    ],
    "whenToUse": [
      "Relief large enough to change the silhouette, such as rocks and terrain.",
      "Close-up or grazing views, where parallax mapping gives itself away.",
      "Sculpted detail baked from a dense mesh onto a base mesh."
    ],
    "whenNotToUse": [
      "Fine pores and scratches seen from afar: a normal map is cheaper.",
      "Low-vertex meshes with no subdivision available; WebGL and WebGPU have no tessellation stage.",
      "Precise CPU collision without repeating the same offset there."
    ],
    "advantages": [
      "Silhouette, occlusion and shadows reflect the relief.",
      "One base mesh and one map give several variations by changing the scale.",
      "Vertex density can follow distance through tessellation."
    ],
    "limitations": [
      "Needs many vertices, costing memory and vertex shader time, paid again in the shadow pass.",
      "Duplicated vertices at UV seams or hard edges, with different h or n, open cracks.",
      "8-bit height has only 256 levels and shows stair steps at large scales.",
      "CPU raycasting and culling still see the original mesh."
    ],
    "applications": [
      "Terrain from height maps",
      "Close-up stone, brick and cobblestone",
      "Sculpted film characters and creatures",
      "Waves on water surfaces"
    ],
    "aiBasicPrompt": "Apply scalar displacement mapping to a subdivided plane in three.js using a height map. Expose displacementScale and displacementBias as controls. Acceptance: at a grazing camera angle, the plane's outline shows the relief.",
    "aiAdvancedPrompt": "Implement displacement in a vertex shader. Inputs: mesh with position, normal, tangent and uv; linear height map; uScale and uBias in object units. Compute p' = p + n*(h*uScale+uBias), rebuild the normal with finite differences between neighboring samples using the real texel size on the object, apply the same offset in the shadow material and expand the bounding sphere. Acceptance: with uScale = 0 and uBias = 0 the image matches the original and, with relief on, the shadow follows the silhouette.",
    "aiCaveats": [
      "In three.js, displacementMap is scalar; vector displacement needs a custom shader.",
      "A height map is linear data: keep NoColorSpace, with no sRGB conversion.",
      "Vertex shaders have no automatic derivatives: pick the mip level explicitly.",
      "A scale in object units changes along with the model's scale."
    ]
  },
  "tessellation": {
    "summary": "Splits the patches of a mesh into many triangles on the GPU, with density chosen per edge, so geometric detail appears only where the screen needs it.",
    "technicalExplanation": "The base mesh stores coarse patches and the GPU generates vertices during the frame. In Direct3D 11, the hull shader sets the tessellation factors, a fixed-function stage creates (u, v) points on the patch and the domain shader computes each position. OpenGL calls the programmable stages control and evaluation shaders. With a uniform factor n, one triangle becomes about 1.5n² triangles in Direct3D 11, so doubling the factor quadruples the cost. Direct3D 11 caps edge factors at 64. Subdivision adds no shape by itself: relief comes from a height map or a curved surface evaluated at the new points. WebGL 2 and WebGPU lack these stages.",
    "howItWorks": "1) Estimate the on-screen size of each edge. A 2 m edge parallel to the screen and 10 m from the camera, with a 1000 px focal length, covers about 200 px. 2) With a target of 8 px per segment, the factor is 25. 3) The GPU subdivides the patch using the factors. 4) Each point interpolates the patch vertices and moves by the sampled height. In WebGPU, a compute shader picks the factors and writes triangles into buffers for an indirect draw, or the vertex shader displaces grids pre-subdivided at several levels, chosen by distance. WebGL 2 is left with those grids and CPU subdivision.",
    "problemsSolved": [
      "How can a wall or terrain show real relief without loading a mesh with millions of triangles?",
      "How can nearby surfaces get more triangles and distant ones fewer?",
      "Why does the silhouette stay straight even with a strong normal map?"
    ],
    "whenToUse": [
      "Displacement that must change the silhouette and shadow correctly on surfaces seen up close.",
      "Terrain and curved surfaces whose density varies a lot with distance.",
      "Native pipelines (Direct3D 11/12, Vulkan, OpenGL 4) where the stages exist."
    ],
    "whenNotToUse": [
      "Shallow detail seen head-on: a normal map or parallax occlusion mapping is cheaper.",
      "Meshes that are already dense, where new triangles would be smaller than a pixel.",
      "When the target is WebGL 2 and a few pre-subdivided mesh levels are enough."
    ],
    "advantages": [
      "The stored and animated mesh stays small.",
      "Density adapts per edge and per frame.",
      "Fractional factors give gradual transitions without visible popping."
    ],
    "limitations": [
      "Different factors on the two sides of a shared edge open cracks; so do UVs or normals that differ at a seam and change the displacement.",
      "Triangles a few pixels wide waste shading work, since the GPU shades fragments in 2x2 blocks.",
      "Displacement leaves the original volume, so culling may drop visible patches unless bounds are expanded.",
      "CPU collision and ray casting still see the base mesh."
    ],
    "applications": [
      "Terrain relief close to the camera",
      "Brick, stone and cobblestone surfaces",
      "Catmull-Clark subdivision surfaces on characters",
      "Deformable water and snow surfaces"
    ],
    "aiBasicPrompt": "Implement adaptive-density displacement for a plane in WebGL 2: grids pre-subdivided at 4 levels, chosen by distance, with height read in the vertex shader. Inputs: height map and amplitude in meters. Acceptance: no visible cracks between blocks at different levels.",
    "aiAdvancedPrompt": "Implement adaptive tessellation in WebGPU with a compute shader. Inputs: indexed triangle mesh, height map, camera, target pixels per segment and maximum factor. Outputs: vertex buffers and indirect draw arguments. Compute each factor only from the two endpoints of the edge, in canonical order, so neighbors match. Cap the total output and lower factors before the buffer overflows. Expand bounds by the amplitude. Acceptance: a wireframe view shows no cracks while the camera moves and segments stay near the target.",
    "aiCaveats": [
      "WebGL 2 and WebGPU expose no hull or domain shader; code that declares them will not compile.",
      "Deriving the factor from the triangle center gives neighbors different values and opens cracks; compute it per edge.",
      "In Direct3D 11, an edge factor of 0 or NaN culls the whole patch.",
      "State the unit of the amplitude and recompute normals after displacing, or lighting looks flat."
    ]
  },
  "micro-displacement": {
    "summary": "Geometry displacement at pixel scale: each base triangle is subdivided into microtriangles whose vertices are moved, so silhouette and occlusion change.",
    "technicalExplanation": "A coarse mesh holds the overall shape and a scalar field holds the detail. Each microvertex comes from barycentric coordinates (u, v, w): p = interp(P) + interp(D) * d, with d in [0,1] and D left unnormalized. Level n has 4^n microtriangles and (2^n+1)(2^n+2)/2 microvertices. Because d is bounded, the surface stays between triangle P and triangle P + D, which gives a bounding volume for culling and ray tracing. NVIDIA's micromesh format (displaced micro-mesh) goes up to level 5 (1024 microtriangles) and stores d as unorm11. A micropolygon is a polygon about a pixel wide or smaller (quads in REYES, triangles in Nanite). The detail is real geometry, generated or traversed by the hardware or the renderer.",
    "howItWorks": "1. Build the base mesh and a displacement vector D per vertex. 2. Pick a subdivision level from screen size or accepted error. 3. Sample the height map or bake one value per microvertex. 4. Interpolate P and D and add D * d. 5. Where neighbors use different levels, collapse edges so no cracks open. Example: P0=(0,0,0), P1=(1,0,0), P2=(0,1,0), D along z = 0.1, 0.1 and 0.3. With weights (0.25, 0.25, 0.5) and d=0.5, the base position is (0.25, 0.5, 0), D is 0.2 along z and the final point is (0.25, 0.5, 0.1).",
    "problemsSolved": [
      "How do I show pores, cracks and stones that also appear on the silhouette?",
      "How can I have millions of detail triangles without storing every vertex and index?"
    ],
    "whenToUse": [
      "Close-ups of rock, brick, skin or scanned sculpture where a flat silhouette gives the normal map away.",
      "Ray tracing dense surfaces whose expanded mesh BVH does not fit in memory.",
      "Unreal Nanite meshes that need detail from a displacement map."
    ],
    "whenNotToUse": [
      "Distant surfaces, where a normal map looks almost the same at lower cost.",
      "Targets without hardware or engine support, such as WebGL 2, which has no tessellation stage."
    ],
    "advantages": [
      "Silhouette, occlusion and shadows follow the relief.",
      "One scalar per microvertex takes far less space than full positions and indices.",
      "Density can vary per triangle with distance."
    ],
    "limitations": [
      "Scalar displacement along D cannot create overhangs that fold over themselves.",
      "Mismatched edge levels and differing values at UV seams open cracks.",
      "Subpixel triangles cause aliasing and redundant shading in the rasterizer.",
      "A single spike requires a longer D, lowers quantization precision and inflates the bounding volume."
    ],
    "applications": [
      "Rock and terrain surfaces in games with virtualized geometry.",
      "Scanned museum pieces and photogrammetry assets.",
      "Skin and creatures in film rendering.",
      "Ray tracing of assets with high triangle counts."
    ],
    "aiBasicPrompt": "Implement micro-displacement on the CPU: take a triangle with 3 positions, 3 displacement vectors, a level n and a function d(u,v) in [0,1]. Return vertices and indices. Acceptance: 4^n triangles and (2^n+1)(2^n+2)/2 vertices.",
    "aiAdvancedPrompt": "Implement adaptive micro-displacement. Inputs: indexed base mesh, displacement vector per vertex, height map in [0,1], camera and target error in pixels. Outputs: level per triangle (0 to 5), edge reduction flags and positions p = interp(P) + interp(D) * d without normalizing D. Neighbors may differ by at most 1 level. Check: no open edges between adjacent triangles, 4^n count before edge reduction and every vertex inside the volume between P and P + D.",
    "aiCaveats": [
      "D and d must share the mesh space and units; non-uniform object scale changes the relief.",
      "The base mesh normal does not describe the relief: compute it from the displaced surface or use a matching normal map.",
      "Displaced micro-mesh is discontinued: NVIDIA archived the toolkit in 2025 and the VK_NV_displacement_micromap extension is deprecated; for new projects, evaluate RTX Mega Geometry.",
      "In Unreal, ray tracing uses the Fallback Mesh by default, so Nanite detail may be missing there."
    ]
  },
  "height-based-blending": {
    "summary": "Blends materials by comparing each height map together with the paint mask. Mud fills the cracks between cobblestones first and only later covers the tops of the stones.",
    "technicalExplanation": "A plain lerp uses only the mask t and leaves a see-through band where both materials overlap. In a height blend, each layer i gets a score s_i = h_i + w_i, where h_i is the texture height and w_i the mask weight (1-t and t for two layers). The threshold is m = max(s_i) - d, and the final weight is b_i = max(s_i - m, 0), divided by the sum of all b_i. The parameter d sets the transition width: a small d gives a hard edge, a large d approaches a soft mix. Final weights sum to 1. The extra cost is one height sample per layer, which can live in the alpha channel of another texture. Geometry is unchanged.",
    "howItWorks": "1) Sample height and color of each material at the same texel. 2) Add the height to the mask weight. 3) Subtract d from the largest sum. 4) Clamp negatives and normalize. 5) Apply the same weights to albedo, normal and roughness. Example with d = 0.2, t = 0.5 and mud at h = 0.3. On top of a stone (h = 0.8) the sums are 1.3 and 0.8, the threshold is 1.1 and the weights are 0.2 and 0: only stone shows. In a crack (h = 0.2) the sums are 0.7 and 0.8, the threshold is 0.6 and the weights are 0.1 and 0.2: 2/3 mud shows.",
    "problemsSolved": [
      "How do I make mud fill the gaps between stones first?",
      "How do I get rid of the transparent fade between two terrain textures?",
      "How do I make sand, snow or moss advance following the relief of the material below?"
    ],
    "whenToUse": [
      "Terrain transitions between materials with distinct relief, such as rock and sand",
      "Vertex color or splat map painting that needs irregular edges",
      "Buildup driven by one parameter, such as rising mud, snow or water"
    ],
    "whenNotToUse": [
      "Materials without relief, such as smooth paint, where a lerp is enough",
      "When there is no reliable height map and you cannot make one",
      "When the goal is to change the silhouette, which calls for displacement"
    ],
    "advantages": [
      "Edges follow the shape of stones and grains without painting detailed masks",
      "Costs few operations beyond the texture samples",
      "The parameter d controls edge hardness"
    ],
    "limitations": [
      "Heights from different materials use arbitrary scales; without range and offset tuning one layer dominates",
      "With d near zero the edge aliases and shimmers at distance, and with d = 0 every weight is zero and normalization becomes 0/0",
      "Distant mips average the heights and change the shape of the transition",
      "Each active layer needs its own texture samples, which adds up with many layers"
    ],
    "applications": [
      "Multi-layer game terrain",
      "Cobblestone with mud, sand or snow in the joints",
      "Walls with worn plaster revealing brick",
      "Vertex painting on modular assets"
    ],
    "aiBasicPrompt": "Write a fragment shader that mixes stone and mud with a height blend. Inputs: albedo and height for each material, a mask t from 0 to 1 and width d = 0.2. Output: final color. Check: at t = 0.5 mud shows in the cracks and the stone tops stay clean.",
    "aiAdvancedPrompt": "Implement a height blend (heightlerp) for 4 terrain layers. Per-layer inputs: albedo, normal, roughness, height in 0..1, height scale and offset; weights from an RGBA splat map; width d with a 0.01 minimum. Compute s_i = h_i*scale_i + offset_i + w_i, m = max(s_i) - d only over layers with w_i > 0, b_i = max(s_i - m, 0), normalized. Layers with w_i = 0 must have b_i = 0. Apply the same b_i to albedo, roughness and normal, then renormalize the normal. Output: GBuffer. Check: weights sum to 1 on every pixel, an unpainted layer never appears and a debug mode shows b_i as colors.",
    "aiCaveats": [
      "With s_i = h_i + w_i a layer with weight 0 can still appear if its height is very high; exclude that layer from the maximum and zero its final weight",
      "Do not read the height map as sRGB: it is linear data",
      "Blending normals by weighted sum requires renormalizing the vector",
      "Check whether the map stores height or depth, since the inverted sense puts mud on top"
    ]
  },
  "curvature-maps": {
    "summary": "A grayscale texture that records where a surface is convex, flat or concave, used as a mask to highlight edges and shade crevices.",
    "technicalExplanation": "Curvature measures how much the normal turns per unit of distance along the surface. On a circle or sphere of radius r it equals 1/r, so its unit is 1/length and it changes with model scale. A per-edge estimate is k = dot(n1 - n0, p1 - p0) / |p1 - p0|², positive on convex areas and negative on concave ones. Mean curvature, (k1 + k2) / 2, summarizes the two principal directions. To become a texture, the value is scaled, clamped and offset: g = 0.5 + 0.5 * clamp(k * scale, -1, 1). Mid gray is flat, bright is an edge and dark is a crevice. It is linear data, not sRGB, and describes shape only: it depends on neither light nor camera.",
    "howItWorks": "The baker visits the texels of the UV layout, finds the matching point on the mesh and measures how the normals change around it, using the mesh itself, a high-poly mesh or a normal map. The value is normalized and stored. Example with scale 1, units in meters and k measured in the direction that crosses the edge or groove: on a rounded edge of 2 m radius, k = 0.5 and the gray is 0.75. On a flat face, k = 0 and the gray is 0.5. In a groove of 2 m radius, k = -0.5 and the gray is 0.25. In the material, the part above 0.5 becomes a wear mask and the part below becomes a dirt mask.",
    "problemsSolved": [
      "How do I make paint chip only on the edges without painting each one by hand?",
      "How do I collect dirt in the crevices of a model automatically?",
      "How do I bring out the relief of an object that looks flat under diffuse light?"
    ],
    "whenToUse": [
      "Generating procedural wear and dirt masks from geometry",
      "Texturing many assets with the same smart material",
      "Strengthening shape readability in hand-painted styles"
    ],
    "whenNotToUse": [
      "Darkening areas occluded by other parts, which is the job of ambient occlusion",
      "On meshes that deform heavily and change curvature during animation",
      "When the texture tiles and does not follow the shape of the object"
    ],
    "advantages": [
      "Costs one texture sample at runtime",
      "Separates convex from concave in a single channel",
      "Fits in one channel of a texture packed with other masks"
    ],
    "limitations": [
      "The result depends on model scale and normalization range: assets baked differently get different wear strength",
      "Automatic min and max normalization can create seams between UDIMs",
      "Noise, irregular triangulation and UV seams show up as lines and blotches in the mask",
      "In 8 bits, gentle curvature falls on a few levels near 0.5 and causes banding"
    ],
    "applications": [
      "Edge wear on painted metal",
      "Dirt and rust in the crevices of props and vehicles",
      "Smart material masks in texturing tools",
      "Relief highlighting when viewing scanned meshes"
    ],
    "aiBasicPrompt": "Write a GLSL shader that reads a linear curvature map (0.5 = flat) and produces two masks: wear for values above 0.5 and dirt for values below. Expose strength and contrast for each. Acceptance: with a uniform 0.5 texture, both masks are zero.",
    "aiAdvancedPrompt": "Implement a per-vertex curvature bake for an indexed triangle mesh. Inputs: positions, smooth normals, indices and a scale parameter in length units. For each edge compute dot(n1 - n0, p1 - p0) / |p1 - p0|², average it at both end vertices and encode 0.5 + 0.5 * clamp(k * scale, -1, 1). Weld vertices duplicated by UV seams first and skip zero-length edges. Output: a Float32Array with one value per vertex. Acceptance: a sphere of radius 2 gives k = 0.5 within 1%, the same sphere with flipped normals gives -0.5 and a plane gives gray 0.5.",
    "aiCaveats": [
      "Agents often load the map as sRGB, which moves the neutral point away from 0.5",
      "Computing in object space without accounting for model scale changes the value, which is inverse to length",
      "Vertices split by UV seams or hard edges break the neighborhood unless welded",
      "The gray convention and the normal map Y channel vary between tools and must be checked"
    ]
  },
  "layered-materials": {
    "summary": "Builds a surface from an ordered stack of reusable PBR materials, each with its own coverage mask, such as metal, paint and dirt.",
    "technicalExplanation": "Keep two things apart: the library, where each material (steel, paint, dust) is defined once, and the stack, which sets the order and mask of each layer on an asset. There are two models. With parameter mixing, the stack interpolates albedo, roughness, metallic and normal before lighting, and one BSDF is evaluated. With a layered BSDF, each layer has its own optical response. A common approximation, used by OpenPBR, is f = f_top + (1 - E_top) · f_base, where E_top is the directional albedo of the top layer. The first is cheap and suits opaque layers side by side. The second represents varnish over paint, with two reflections. Sampling cost grows with the number of layers evaluated per pixel.",
    "howItWorks": "1) Author library materials with the same channels and conventions. 2) Define the stack bottom to top: base, coating, wear, dirt. 3) Give each layer a 0 to 1 mask, painted, derived from curvature or occlusion, or procedural. 4) Composite per pixel: r = r·(1 - m) + r_layer·m. Example: steel with roughness 0.3, paint 0.5 with mask 1 and dust 0.9 with mask 0.25. After paint, r = 0.5. After dust, r = 0.5·0.75 + 0.9·0.25 = 0.6. 5) Feed the result to the lighting model, or bake it to textures if the stack never changes at runtime.",
    "problemsSolved": [
      "How do I reuse the same steel, paint and dirt on many objects without painting unique textures for each?",
      "How do I show chipped paint revealing the metal underneath, with control per region?",
      "How do I change a material once and update every asset that uses it?"
    ],
    "whenToUse": [
      "Large assets, such as vehicles and buildings, that need high texel density from tiling materials.",
      "Families of objects with variations in color, wear or dirt.",
      "Coated surfaces, such as varnish or paint over metal."
    ],
    "whenNotToUse": [
      "The object is small or unique and one baked PBR set does the job with fewer samples.",
      "The target has a tight sampler and bandwidth budget, such as entry-level phones.",
      "The surface is a single material with no spatial variation."
    ],
    "advantages": [
      "Library materials are edited in one place and propagate.",
      "Low resolution masks combine with high density tiling detail.",
      "Variations come from swapping layers and masks, without new full texture sets."
    ],
    "limitations": [
      "Each active layer adds texture reads and instructions per pixel, even where its mask barely shows.",
      "Interpolating parameters does not reproduce optical layering: varnish over a rough base loses the second reflection.",
      "Normals cannot just be added or interpolated without renormalizing.",
      "Filtered masks create in-between metallic values and fringes at edges."
    ],
    "applications": [
      "Vehicles and weapons with paint, scratches and dust.",
      "Environment walls and floors with moss, moisture and grime.",
      "Material libraries shared across artists.",
      "Car paint and varnished wood in offline rendering."
    ],
    "aiBasicPrompt": "Implement a layered PBR shader with base, paint and dirt. Inputs: albedo, roughness, metallic per layer and a 0 to 1 mask for paint and dirt. Composite bottom to top and light once. Verify that a mask of 0 shows only the layer below.",
    "aiAdvancedPrompt": "Design a material layers system. Inputs: a material library (linear albedo, normal, roughness, metallic, height), and an ordered layer list per asset with mask, tiling and tint. Output: one set of PBR attributes per pixel, shaded by a single BSDF. Allow at most 4 layers, skip samples where the mask is 0 and measure the cost of the branch, renormalize the normal, read masks as linear data and offer baking to textures. Criteria: all masks at 0 return the base; top mask at 1 returns the top layer; baked and runtime results differ by less than 2/255.",
    "aiCaveats": [
      "Albedo is color and usually stored as sRGB; masks, roughness and metallic are linear data. Importing a mask as sRGB changes coverage.",
      "Check the normal convention (OpenGL or DirectX green axis) before combining layers from different sources.",
      "The (1 - E_top) formula is an approximation: it ignores multiple bounces between interfaces and absorption inside the layer.",
      "Dynamic branches that skip layers break implicit derivatives; sample with explicit gradients."
    ]
  },
  "material-blending": {
    "summary": "Mixes the PBR properties of two or more materials per pixel, using masks that set how much of each one shows on the surface.",
    "technicalExplanation": "Each material is a set of parameters (base color, roughness, metallic, normal). A mask t in [0,1] combines each of them before lighting: p = (1 - t)·a + t·b. With N layers, weights are non-negative and add up to 1. Color should be blended in linear space: halfway between black and white is 0.5 linear, about 188 in 8-bit sRGB. Normals are vectors: interpolate, renormalize, and to add detail use a method such as Reoriented Normal Mapping. Blending parameters is an approximation: it does not match shading both materials and blending the results, especially when roughness values differ a lot. That second option costs one BRDF evaluation per layer.",
    "howItWorks": "1. Sample the maps of each material. 2. Get t from a mask texture, vertex color, height, slope or noise. 3. Convert color to linear. 4. Interpolate every property with the same t. 5. Renormalize the normal. 6. Light once. Example: paint with roughness 0.3 and metallic 0, bare metal with roughness 0.6 and metallic 1. At t = 0.25, roughness is 0.75·0.3 + 0.25·0.6 = 0.375 and metallic is 0.25.",
    "problemsSolved": [
      "How do I make a surface change from one material to another without a hard seam?",
      "How do I add rust, dirt or peeling paint to parts of an object without painting a unique texture for it?"
    ],
    "whenToUse": [
      "Transitions between ground types such as dirt, grass and rock.",
      "Mask-driven wear and dirt variation over tileable materials.",
      "Reusing a few materials across many objects."
    ],
    "whenNotToUse": [
      "Optically stacked layers, such as varnish over paint, which call for a layered model such as clear coat.",
      "Small localized detail, where a decal is cheaper.",
      "Hardware with a tight texture sample budget, where baking the result into one map set pays off."
    ],
    "advantages": [
      "One mask drives all properties consistently.",
      "Tileable materials keep high texel density over large areas.",
      "Lighting runs once, on the already blended parameters."
    ],
    "limitations": [
      "Each layer adds texture samples per pixel.",
      "Linear interpolation gives a soft band; edges such as sand between stones need a height map.",
      "Intermediate metallic at the border does not correspond to a physical material.",
      "Blending color in sRGB or normals without renormalizing darkens or flattens the transition."
    ],
    "applications": [
      "Game terrain.",
      "Walls with broken plaster over brick.",
      "Vehicles and machinery with worn paint and rust.",
      "Snow, moss or puddle build-up."
    ],
    "aiBasicPrompt": "Write a fragment shader that blends two PBR materials (base color, roughness, metallic, normal) with a mask in [0,1]. Blend color in linear space and renormalize the normal. A mask of 0 must output material A exactly and 1 must output material B.",
    "aiAdvancedPrompt": "Implement blending of up to 4 PBR materials in a shader. Inputs: base color (sRGB), normal (tangent space) and ORM (linear) maps per layer, plus a linear RGBA mask. Normalize weights to add up to 1, define the behavior when the sum is 0, interpolate base color in linear space, roughness, metallic and AO, renormalize the normal and compute lighting only once. Output: final material parameters. Acceptance: weight 1 on a layer reproduces the original material, and a debug view shows the weights.",
    "aiCaveats": [
      "Base color is stored in sRGB and must be linearized before the lerp; roughness, metallic, normal and mask are linear data.",
      "Normals encoded in [0,1] must be decoded to [-1,1] and renormalized, with the same Y axis convention in all layers.",
      "Weights from compressed or filtered textures may not add up to 1 and need renormalizing.",
      "Samplers per shader are limited; pack channels or use texture arrays."
    ]
  },
  "vertex-color-blending": {
    "summary": "Weights painted on mesh vertices tell the shader where each material shows up, with no dedicated mask texture required.",
    "technicalExplanation": "Each vertex stores a color attribute, usually RGBA, and rasterization interpolates it across the triangle. The shader reads each channel as a mask weight: c = lerp(A, B, w), with w from 0 to 1. For three materials, chain the calls: lerp(lerp(base, B, R), C, G), where the last layer covers the earlier ones. Textures still repeat through their own UVs; only the weights come from the mesh. At 8 bits per channel, RGBA costs 4 bytes per vertex (400 KB for 100,000 vertices). Mask resolution equals vertex density: with vertices 1 m apart, you cannot paint a 10 cm spot.",
    "howItWorks": "1. Subdivide the mesh where the transition needs shape. 2. Paint one channel per layer in the DCC tool or editor. 3. Export the color attribute with the geometry. 4. Pass the color from the vertex shader to the fragment shader. 5. In the fragment shader, sample the materials and blend albedo, roughness and normal with the same weight, then renormalize the normal. Example: a point with barycentrics (0.5, 0.3, 0.2), in a triangle where only the first vertex has R = 1, gets R = 0.5. With stone 0.4 and moss 0.2, the color is 0.3.",
    "problemsSolved": [
      "How can I paint moss, mud or wear in chosen spots on a model that uses a repeating texture?",
      "How can I vary the material of a reused wall or rock without making a new texture for each copy?"
    ],
    "whenToUse": [
      "Broad transitions between tileable materials on environments, rocks, walls and mesh terrain",
      "Per-instance variation painted in the editor, in engines that store vertex colors per instance",
      "Projects with a tight budget for texture memory and mask samples"
    ],
    "whenNotToUse": [
      "Low poly meshes that cannot take more vertices but need fine detail",
      "Sharp outlines that must not depend on topology, such as signs or cracks, which call for a mask texture or a decal"
    ],
    "advantages": [
      "The mask costs a few bytes per vertex and needs no extra texture sample",
      "No dedicated second UV set is needed",
      "Artists paint directly on the model and see the result in place"
    ],
    "limitations": [
      "Mask detail is limited by vertex spacing, and triangle shapes show through the transition",
      "A linear lerp leaves a washed-out band between materials; combining the weight with height maps improves the edge",
      "LODs and mesh simplification can shift or drop the paint and cause visible popping",
      "Each visible layer adds texture samples to the fragment shader"
    ],
    "applications": [
      "Moss and damp at the base of stone walls",
      "Dirt paths over grass on mesh-based terrain",
      "Rust and peeling paint on metal parts",
      "Artist-placed puddles on floors"
    ],
    "aiBasicPrompt": "Write a shader that blends two tileable materials using the vertex color R channel as the weight. Inputs: two albedo textures and the color attribute. Acceptance: R = 0 shows only A, R = 1 only B, and R = 0.5 the linear average.",
    "aiAdvancedPrompt": "Implement PBR vertex color blending with three layers (base, B on the R channel, C on the G channel). Inputs per layer: albedo, roughness, normal and height; parameters: UV scale and a transition width greater than zero. Treat vertex color as linear data with no sRGB conversion. Modulate the weights by height to break up the edge, blend every map with the same final weight and renormalize the normal. Add a debug mode that displays R and G. Acceptance: R = G = 0 shows only the base; R = 1 and G = 0 only B; G = 1 only C, for any R.",
    "aiCaveats": [
      "In glTF, COLOR_0 multiplies base color. A standard viewer will tint the model with your weights unless a custom material replaces that behavior",
      "Applying sRGB conversion to the weights changes the blend curve: check that the importer treats the attribute as linear",
      "The interpolated values depend on triangulation; a quad with one painted corner changes shape if its diagonal flips",
      "Alpha only exists if the attribute has 4 components and the exporter keeps it"
    ]
  },
  "detail-textures": {
    "summary": "A second high-frequency texture, tiled many times over the base material, that brings back grain and pores when the camera gets close and base texels grow large.",
    "technicalExplanation": "Texel density (texels per metre) sets sharpness. A 2048 base over 4 m gives 512 texels/m. At 0.5 m, at 1080p with a 60° vertical FOV, the screen asks for about 1870 pixels/m, so each texel covers 3.7 pixels. The detail texture repeats at a smaller scale and adds the missing frequency without enlarging the base. It is neutral at 0.5 and only modulates: multiply 2x gives base × d × 2; overlay gives 2 × base × d when base < 0.5, otherwise 1 − 2(1 − base)(1 − d). With d = 0.5 the base passes through unchanged. The same detail can also alter normal and smoothness. The cost is extra texture reads per pixel.",
    "howItWorks": "1. Author a tileable pattern with no large shapes and a 0.5 average. 2. Sample the base with the regular UV and the detail with UV × tiling. Example: a 4 m wall, a 512 detail repeated every 0.25 m, tiling 16, or 2048 texels/m. 3. Combine with multiply 2x or overlay. With base 0.30 and detail 0.60, overlay gives 2 × 0.30 × 0.60 = 0.36. 4. Weight the effect with a mask: output = lerp(base, combined, mask). 5. Far away, mipmaps pull the detail toward its own average; if that is 0.5, the effect fades without shifting the tone.",
    "problemsSolved": [
      "Why does the wall look blurry up close even with a large texture?",
      "How can I show pores, weave or grain without an 8K texture on every object?"
    ],
    "whenToUse": [
      "Surfaces the camera sees up close, such as walls, floors, skin, cloth and first-person weapons",
      "Large objects where the base texture cannot reach the target texel density",
      "Several materials that can share one grain pattern"
    ],
    "whenNotToUse": [
      "Assets always seen from afar, where the detail mip has already collapsed to its average",
      "When the blur comes from bad compression or mip settings on the base, which should be fixed first",
      "Relief that must change the silhouette, which calls for displacement"
    ],
    "advantages": [
      "Raises apparent density with a texture that is small in memory",
      "One detail texture can serve many materials",
      "A mask varies the grain across regions of one object"
    ],
    "limitations": [
      "Costs extra texture reads per pixel, which hurts on mobile GPUs",
      "High tiling exposes repetition, especially when the pattern has blotches or strong shapes",
      "Hides missing resolution only up to a point; closer still, the detail itself blurs",
      "If the average is not neutral, the material changes brightness or roughness between near and far"
    ],
    "applications": [
      "Concrete, plaster and stone grain in environments",
      "Skin pores on characters",
      "Fabric and leather weave",
      "Fine scratches on weapon and vehicle metal",
      "Terrain ground seen at eye level"
    ],
    "aiBasicPrompt": "Add a detail map to this material: inputs are base albedo, a tileable grayscale detail texture, tiling and a 0 to 1 intensity. Combine them with an overlay blend. Check: with intensity 0 or detail 0.5, the output equals the base.",
    "aiAdvancedPrompt": "Implement detail textures in a PBR shader. Inputs: base albedo, normal and roughness, grayscale detail albedo, detail normal, mask, tiling and intensity. Sample the detail at UV × tiling with mipmaps, repeat wrapping and anisotropic filtering. Use an overlay blend on albedo, neutral at 0.5, applied in the color space where that 0.5 was authored; combine normals with reoriented normal mapping or by adding derivatives; offset roughness around 0.5 and clamp to 0..1. Output: the material plus a texel density debug view. Verify that mask 0 reproduces the original material pixel for pixel.",
    "aiCaveats": [
      "A 0.5-neutral data texture flagged as sRGB reaches the shader as 0.214 and darkens the material",
      "Channel layouts differ: the HDRP detail map packs R albedo, G normal Y, B smoothness and A normal X",
      "Derive tiling from scale in metres; stretched UVs make the grain change size between objects",
      "Adding normals as colors flattens the relief; use a proper combination formula"
    ]
  },
  "trim-sheets": {
    "summary": "A texture laid out as strips that tile horizontally. Many architectural pieces map their UVs onto those strips and share one material.",
    "technicalExplanation": "The sheet stacks strips (molding, baseboard, bevel, metal) that tile along U and have a fixed height in V. The geometry adapts to the texture: each face is unwrapped onto a strip, and its length becomes repetition along U. With density d (texels per meter) and sheet width W, a face L meters long spans u = L·d/W. A strip with h usable texels represents h/d meters. Memory cost does not grow with the number of pieces that use the sheet. Padding between strips prevents bleeding, but it halves at each mip level: 8 px becomes 1 px at mip 3. The price of reuse is that no piece gets unique detail, such as its own AO or localized grime.",
    "howItWorks": "1) Pick a density, say 512 px/m, and list the surfaces in the kit. 2) Split a 2048×2048 sheet into padded strips: a 256 px strip with 8 px of padding on each side has 240 usable px, or 0.47 m of height. 3) Paint each strip so it tiles horizontally, and author color, normal and roughness on the same layout. 4) While modeling, align each face to the U axis and fit V inside a strip. A 4 m wall uses u from 0 to 1; a 10 m wall uses 0 to 2.5, with wrapping on in U. 5) Bevels painted into the normal map give edges volume without extra geometry.",
    "problemsSolved": [
      "How do I texture many building pieces without making a texture for each one?",
      "How do I keep the same sharpness on walls, beams and baseboards of different sizes?",
      "How do I cut texture memory and material switches in a modular scene?"
    ],
    "whenToUse": [
      "Architectural kits with moldings, ledges, beams and long panels",
      "Large environments with many piece variations and a tight memory budget",
      "Small teams that need to texture many assets in one style"
    ],
    "whenNotToUse": [
      "Unique assets seen up close, such as characters or hero props",
      "Organic shapes whose UVs do not line up with straight strips",
      "Surfaces that need their own baked AO or wear"
    ],
    "advantages": [
      "One material serves many pieces",
      "Consistent texel density across assets",
      "New pieces only need modeling and UVs"
    ],
    "limitations": [
      "At distant mips, neighboring strips bleed into each other if padding is small",
      "Repetition along U shows on long unbroken runs",
      "Curves and wide faces need extra cuts in the mesh to fit the strips",
      "Changing strip heights or order later breaks the UVs of every piece"
    ],
    "applications": [
      "Modular architecture kits in games",
      "Open-world environments",
      "Panels and pipes in sci-fi sets",
      "Web 3D scenes with few textures to download"
    ],
    "aiBasicPrompt": "Plan a 2048×2048 trim sheet for a kit with wall, baseboard, molding and beam. Return a table with strip, V position, height in px, padding and height in meters at 512 px/m. The heights must add up to no more than 2048.",
    "aiAdvancedPrompt": "Write a function that takes quads with length and height in meters, a strip table (y, height, pad in px), the sheet width and the density in texels per meter, and returns UVs for each vertex. U follows the length and may exceed 1; V stays inside the strip minus padding. Pick the strip with the closest height and report the V distortion. Use the V origin of the target engine. Test: 10 m on a 2048 px sheet at 512 px/m must give u = 2.5; no V may leave its strip; distortion above 10% must be listed.",
    "aiCaveats": [
      "The V origin differs between tools and formats (glTF uses the top, OpenGL the bottom); check it before converting px to UV",
      "Wrapping must repeat in U; clamp mode smears the edge on long faces",
      "Rotated or mirrored UVs change the tangent space and can invert normal map relief",
      "Size padding for the mip levels that will actually be seen, not just mip 0"
    ]
  },
  "tileable-textures": {
    "summary": "A texture whose opposite edges match, so it can repeat in U and V with no visible seam and cover large areas with little memory.",
    "technicalExplanation": "The texture behaves as a periodic function: T(u, v) = T(u + 1, v) = T(u, v + 1). With repeat wrap mode the GPU uses only the fractional part of the UV, so u = 3.25 reads the same point as u = 0.25. Repeat only copies the image; the content is what removes the seam. The right edge has to continue into the left one, and the top into the bottom, in both value and trend, like any two neighboring texels. This applies to every map of the material, and they must share one layout. Memory cost depends on tile size, not on the area covered. Density is texels per meter = resolution / world width of the tile. A seamless tile can still look repetitive: strong blotches return every period and form a grid.",
    "howItWorks": "1. Author periodic content from the start: in noise, take lattice indices modulo the period; in painting, whatever leaves one side enters the other.\n2. For photos, offset the image by half its width and height to bring the borders to the center, then retouch the seam. Another option is Moisan's periodic component, computed with an FFT.\n3. Set repeat wrap on both axes and generate mipmaps.\n4. Scale the UVs. Example: a 10 m floor with a 2 m tile uses UVs from 0 to 5. At 1024 px per tile that is 512 texels per meter, and u = 3.25 lands on texel 256.\n5. Check a 3x3 grid, up close and from far away.",
    "problemsSolved": [
      "How do I cover a huge floor or wall without making a giant texture?",
      "Why is there a line where the texture starts repeating?"
    ],
    "whenToUse": [
      "Large, uniform surfaces such as concrete, brick, sand, grass and fabric.",
      "Materials reused across many objects at a constant texel density.",
      "Noise and flow maps that scroll continuously in a shader."
    ],
    "whenNotToUse": [
      "Unique assets with details in specific places, such as a face, a sign or an object with its own bake.",
      "Images with perspective, directional shadow or one large standout object, which give the repetition away.",
      "UVs inside an atlas, where sampler repeat wraps the whole atlas instead of the sub-region."
    ],
    "advantages": [
      "Fixed memory for any covered area.",
      "High texel density without raising resolution.",
      "One material serves many meshes."
    ],
    "limitations": [
      "Periodic repetition shows at a distance or at grazing angles, even with no seam.",
      "In WebGL 1, repeat mode requires power-of-two texture sides.",
      "Filters run without wrapping (blur, normal map generation from height) bring the seam back at the edges.",
      "Without continuous UVs at matching scale on neighboring faces, the joint shows on the mesh."
    ],
    "applications": [
      "Floors, walls and terrain in games.",
      "Materials for architectural visualization.",
      "Detail layers over base textures.",
      "Repeating backgrounds in interfaces and 2D games."
    ],
    "aiBasicPrompt": "Make the input image a tileable texture. Input: square PNG. Output: PNG of the same size. Offset by half the width and height, fix the seam in the center and deliver a 3x3 preview. Acceptance: the mean difference between opposite edges does not exceed the mean between neighboring columns and rows.",
    "aiAdvancedPrompt": "Generate a tileable PBR set (albedo, normal, roughness, height) at N x N, N a power of two, representing a tile of L meters. Use periodic noise with lattice indices modulo the period, and run every filter and derivative with circular pixel access, including the normal computed from height. Output: the four maps, the density N / L in texels per meter and a 3x3 preview. Acceptance: for each map, the difference between the first and last column and row stays within the range of differences between interior neighbors; no global lighting gradient in the albedo; repeat wrap on U and V.",
    "aiCaveats": [
      "Turning on repeat wrap does not make an image seamless; the content has to be periodic.",
      "Mirrored repeat joins the edges but creates visible symmetry and needs care with vector direction in normal maps.",
      "Image models often return edges that do not close: measure the difference between opposite sides before accepting.",
      "Rotating UVs in the shader keeps periodicity in UV space, but the tile no longer lines up with the mesh."
    ]
  },
  "clear-coat": {
    "summary": "A second specular lobe that simulates a thin layer of varnish over the base material, as in car paint, lacquered wood and carbon fiber.",
    "technicalExplanation": "The material gets an extra air-to-varnish interface with its own specular BRDF: dielectric, isotropic, F0 = ((1.5 − 1)/(1.5 + 1))² = 0.04, and a roughness independent of the base. Light reflected by the coat never reaches the base. The result is therefore base × (1 − Fc) + fc, where Fc is the coat Schlick Fresnel times the layer strength and fc is its specular lobe. Fresnel rises from 0.04 head on to nearly 1 at grazing angles. The layer has zero thickness in this model, so there is no geometric refraction or colored absorption. The main cost is a second specular evaluation per light and a second environment map sample.",
    "howItWorks": "1. Evaluate the base (diffuse and specular) as usual. 2. Compute the coat lobe with its own roughness and normal. Filament uses a GGX distribution, Kelemen visibility 0.25/(L·H)² and Schlick with F0 = 0.04. 3. Compute Fc = Schlick × strength. At L·H = 1, Fc = 0.04. At L·H = 0.2, Fc ≈ 0.355. 4. Multiply the base by 1 − Fc and add the coat specular. 5. Do the same for the environment map: one blurred read for the base and a second, almost sharp one for the coat.",
    "problemsSolved": [
      "How do I make car paint with a sharp reflection on top of a dull metallic color?",
      "How do I varnish wood or carbon fiber without making the whole material smooth?",
      "How do I give a wet or lacquered look to a surface that stays rough underneath?"
    ],
    "whenToUse": [
      "Car paint, lacquers, enamels and plastics with a transparent film",
      "Surfaces showing two reflections with different roughness",
      "A flake or weave normal map under a smooth outer surface"
    ],
    "whenNotToUse": [
      "Single-interface surfaces where roughness and metalness are enough",
      "Small or distant objects on a tight mobile GPU budget",
      "Thick glass or resin where refraction, parallax or absorption must be visible"
    ],
    "advantages": [
      "Separates the outer gloss from the base color and roughness",
      "Few parameters: strength, roughness and coat normal",
      "Standardized in glTF by the KHR_materials_clearcoat extension"
    ],
    "limitations": [
      "No thickness: no refraction, internal shadowing or absorption tint",
      "The 1 − Fc term ignores multiple bounces between coat and base, so energy is approximate",
      "Unless the base F0 is recomputed for the coat interface, the base reflection is too strong",
      "The second lobe raises the cost per pixel and per light"
    ],
    "applications": [
      "Cars in product configurators",
      "Helmets, musical instruments and varnished furniture",
      "Carbon fiber on sports parts",
      "Packaging and cards with a lacquered finish"
    ],
    "aiBasicPrompt": "Add clear coat to the PBR shader. Inputs: coat strength (0 to 1) and coat roughness. Output: base × (1 − Fc) + coat specular, with F0 = 0.04. Acceptance: at strength 0 the image is identical to the previous one.",
    "aiAdvancedPrompt": "Implement clear coat in the PBR shader. Inputs: clearcoat, clearcoatRoughness, coat normal and the already evaluated base. Use GGX with alpha = roughness², Kelemen visibility and Schlick with F0 = 0.04. Attenuate base diffuse, specular and emissive by 1 − Fc. Apply it to both direct lights and the environment map. Without a dedicated normal texture, use the interpolated geometric normal. Acceptance: strength 0 changes no pixel; Fc = 0.04 head on; the coat reflection stays sharp over a base with roughness 0.8.",
    "aiCaveats": [
      "In glTF, without clearcoatNormalTexture the coat does not inherit the base normal map",
      "In glTF, strength comes from the R channel and roughness from the G channel of the textures",
      "Coating only the direct lights leaves the material dull in environment-lit scenes",
      "Roughness near 0 causes aliasing and numeric blowups; Filament clamps perceptual roughness to at least 0.089 on mobile GPUs and 0.045 on desktop"
    ]
  },
  "anisotropy": {
    "summary": "Gives a material a different roughness along each surface direction, which stretches the specular highlight as on brushed metal, satin or a machined disc.",
    "technicalExplanation": "Parallel grooves make microfacet normals vary a lot across them and little along them. The highlight therefore stretches perpendicular to the grooves. Anisotropic GGX uses two roughness values: at along tangent t and ab along bitangent b. The distribution is D(h) = 1 / (π at ab ((t·h)²/at² + (b·h)²/ab² + (n·h)²)²). With at = ab it reduces to isotropic GGX. Smith visibility also takes at and ab. In glTF, alpha = roughness², ab = alpha and at = mix(alpha, 1, strength²). This is unrelated to anisotropic filtering, which deals with sampling textures seen at grazing angles.",
    "howItWorks": "1) Build the t, b, n basis at the point, with tangents that match the UVs. 2) Orient t by the direction read from the texture, if any, and add the rotation angle: t points where roughness increases, which is across the grooves. 3) Compute at and ab. With roughness 0.4 and strength 0.5: alpha = 0.16, ab = 0.16 and at = 0.16 + (1 - 0.16) × 0.25 = 0.37. 4) Project h, light and view onto t, b, n. 5) Evaluate D, visibility and Fresnel. 6) For ambient light, an isotropic prefiltered map is not enough: the usual approximation bends the normal used to compute the reflection vector.",
    "problemsSolved": [
      "How do I get that stretched highlight on brushed metal?",
      "Why does the bottom of my stainless steel pan look like plastic, with a round highlight?",
      "How do I make the reflection swirl in circles, as on a lathed metal knob?"
    ],
    "whenToUse": [
      "Brushed, machined or lathed metal with a visible finish direction",
      "Satin, carbon fiber and other materials with aligned threads",
      "glTF assets that declare KHR_materials_anisotropy"
    ],
    "whenNotToUse": [
      "Surfaces with no preferred direction, such as matte molded plastic or bead-blasted metal",
      "Grooves large enough to show on screen, which call for a normal map or geometry",
      "Objects that are small on screen, where the stretched highlight cannot be seen"
    ],
    "advantages": [
      "Reproduces the directional highlight without modeling each groove",
      "A direction texture creates radial or circular patterns",
      "Reduces to isotropic GGX when strength is zero"
    ],
    "limitations": [
      "Depends on tangents: UV seams, mirrored UVs or missing tangents break the highlight direction",
      "Ambient lighting from a prefiltered map is only approximate",
      "Interpolating angles in a texture fails at the 360 degree wrap; store the direction as an XY vector",
      "Costs more than isotropic GGX, with extra dot products and usually one more texture"
    ],
    "applications": [
      "Stainless steel appliances and panels",
      "Machined wheels, discs and knobs in product configurators",
      "Carbon fiber panels in racing games",
      "Satin fabrics in fashion visualization"
    ],
    "aiBasicPrompt": "Add anisotropy to my metallic PBR material. Inputs: roughness, strength from 0 to 1 and rotation in radians from the tangent. Output: an anisotropic GGX shader. Check: at strength 0 the image matches the isotropic one, and rotating by 90 degrees rotates the highlight by 90 degrees.",
    "aiAdvancedPrompt": "Implement KHR_materials_anisotropy in my PBR shader. Inputs: world space n, t, b basis, roughness, anisotropyStrength, anisotropyRotation and anisotropyTexture (RG = direction in [-1,1], B = strength). Use alpha = roughness², at = mix(alpha, 1, strength²), ab = alpha, anisotropic GGX D and correlated Smith visibility. Read the texture as linear data, apply the rotation to the direction and reorthogonalize t against n. Output: shader code and a test scene with a sphere and a disc. Checks: strength 0 matches isotropic GGX; the highlight elongates along t; no NaN at grazing angles.",
    "aiCaveats": [
      "Do not confuse it with the texture anisotropy setting, which is sampling filtering",
      "The highlight stretches across the grooves; the glTF direction marks increased roughness, not the groove",
      "The direction texture is linear data; decoding it as sRGB distorts the vectors",
      "h, t, b, light and view must be in the same coordinate space"
    ]
  },
  "sheen": {
    "summary": "A BRDF layer that mimics light scattered by the microfibers of fabrics such as velvet, giving a soft glow at grazing angles.",
    "technicalExplanation": "Sheen is a second specular lobe added on top of the base material. The model used by glTF treats fabric as microfacets with the Charlie distribution (Estevez and Kulla): D = (2 + 1/α) · sin(θh)^(1/α) / 2π, where θh is the angle between the normal and the half vector and α = sheenRoughness². D is zero when H = N and peaks at 90°, the opposite of a smooth GGX lobe. Because it depends on H, the highlight moves with both light and camera, unlike a rim term driven by view angle alone. To avoid adding energy, the base is multiplied, in the simplified glTF form, by 1 − max(sheenColor) · E(N·V), where E is the sheen's directional albedo, read from a table.",
    "howItWorks": "1) Compute H = normalize(L + V) and N·H. 2) Evaluate the Charlie D. At roughness 0.5, α = 0.25; for N·H = 0.8, sin²θh = 0.36 and D = 6 · 0.36² / 2π ≈ 0.124. At θh = 90°, D ≈ 0.955. 3) Multiply by a visibility term: the fitted Charlie one from the paper, or Ashikhmin's, 1 / (4(N·L + N·V − N·L·N·V)). 4) Multiply by sheenColor in linear space. 5) Scale the base: with max(sheenColor) = 0.5 and E = 0.2, the base keeps 90%. 6) Add both and apply N·L and light radiance.",
    "problemsSolved": [
      "How do I stop velvet or felt from looking like matte plastic?",
      "How do I get that soft bright edge on fabric without painting light into the texture?"
    ],
    "whenToUse": [
      "Velvet, suede, felt, cotton and upholstery.",
      "glTF assets that need the same fabric across renderers.",
      "Surfaces with short fuzz, where strand geometry would cost too much."
    ],
    "whenNotToUse": [
      "Long fur or fringes visible on the silhouette: use geometry, shells or strands.",
      "Smooth leather, plastic or metal with no fibrous layer.",
      "Very tight shader budgets where a stylized rim is enough."
    ],
    "advantages": [
      "Cheap: one analytic lobe and an albedo lookup per material.",
      "Its own color and roughness, independent of the base roughness.",
      "Standardized in glTF as KHR_materials_sheen, ratified by Khronos."
    ],
    "limitations": [
      "It does not change the silhouette or create fibers or shadows between strands.",
      "Ashikhmin visibility is cheaper but stops conserving energy when combined with albedo scaling.",
      "The Estevez and Kulla layering loses some energy, and the paper's terminator softening breaks reciprocity."
    ],
    "applications": [
      "Character clothing in games.",
      "Web configurators for furniture and upholstery.",
      "Fashion visualization and 3D catalogs.",
      "Curtains, rugs and fabrics in architectural rendering."
    ],
    "aiBasicPrompt": "Add sheen to the fabric material in my glTF asset using KHR_materials_sheen. Inputs: linear sheenColorFactor and sheenRoughnessFactor from 0 to 1. Check that with color [0,0,0] the image matches the original.",
    "aiAdvancedPrompt": "Implement a sheen lobe in the PBR shader following KHR_materials_sheen. Inputs: unit N, V, L in the same space, linear sheenColor, sheenRoughness. Use α = roughness², the Charlie D, Charlie or Ashikhmin visibility, and scale the base by 1 − max(sheenColor) · E(N·V). Treat the color texture as sRGB and take roughness from alpha. Accept when D(N·H = 0.8, roughness 0.5) ≈ 0.124, no NaN at minimum α, and no energy gain in a white furnace test with Charlie visibility (Ashikhmin does not guarantee it).",
    "aiCaveats": [
      "sheenRoughness 0 sends 1/α to infinity: clamp α to a minimum.",
      "The color texture is sRGB and roughness comes from alpha; reading the R channel gives wrong results.",
      "sheenColorFactor defaults to [0,0,0], which disables the layer.",
      "Under environment lighting, sheen needs its own prefiltering and lookup table; reusing the GGX ones distorts the glow."
    ]
  },
  "thin-film-iridescence": {
    "summary": "Colors that shift with viewing angle, caused by interference between light reflected from the two faces of a film a few hundred nanometers thick.",
    "technicalExplanation": "Some light reflects off the top of the film and some off the bottom. The two waves add with optical path difference OPD = 2·n·d·cos(θt), where n is the film IOR, d its thickness and θt the angle inside the film (Snell's law). The phase is 2π·OPD/λ, plus π for each reflection going from a lower to a higher IOR. Each wavelength is reinforced or cancelled, and the reflected spectrum becomes a color. As the view tilts, cos(θt) drops and the peaks move to shorter wavelengths. Sampling only three RGB wavelengths causes spectral aliasing. Belcour and Barla integrate the spectral response analytically and use it as the Fresnel term of a microfacet BRDF.",
    "howItWorks": "1. Get cos(θt) from Snell's law. 2. Compute OPD = 2·n·d·cos(θt). 3. Add the phase changes of both interfaces. 4. Combine the reflections (Airy formula) and integrate over the visible spectrum. Example: a bubble with n = 1.33 and d = 300 nm seen head on has OPD = 798 nm. There is one phase inversion, so reinforcement occurs at OPD/1.5 = 532 nm (green) and cancellation at OPD/2 = 399 nm (violet). At 45 degrees, OPD falls to about 676 nm and the peak moves to 451 nm (blue).",
    "problemsSolved": [
      "How do I make a soap bubble or oil slick show colors that change as the camera moves?",
      "How do I reproduce the colored sheen of heat-tinted metal or a lens with anti-reflective coating?"
    ],
    "whenToUse": [
      "Bubbles, oil on water, oxide layers on metal and optical coatings.",
      "glTF materials that need the same effect across viewers, through KHR_materials_iridescence.",
      "Surfaces whose color should depend on angle and thickness, varied by texture."
    ],
    "whenNotToUse": [
      "Color produced by periodic grooves, as on a CD: that is diffraction and needs another model.",
      "Thick layers, such as varnish tens of micrometers deep: interference is not visible and clear coat is enough.",
      "Stylized effects where an angle-based gradient does the job at lower cost."
    ],
    "advantages": [
      "Thickness and IOR are physical and produce the colors without a painted palette.",
      "It plugs in as the BRDF Fresnel term and respects base roughness.",
      "A thickness texture creates blotches and bands without extra geometry."
    ],
    "limitations": [
      "Thickness is in nanometers. Passing micrometers or unmapped 0 to 1 values gives wrong colors.",
      "RGB approximations drift from a spectral reference, and the Belcour and Barla model misses colors when IOR varies strongly with wavelength.",
      "Fast per-pixel thickness changes shimmer at a distance.",
      "It costs more than Schlick Fresnel, since phase and spectral sensitivity are evaluated per pixel and per light."
    ],
    "applications": [
      "Soap bubbles in games and visualizations.",
      "Insect wings, coated shells and stylized feathers.",
      "Car paint and packaging with iridescent finishes.",
      "Lenses and visors with optical coatings."
    ],
    "aiBasicPrompt": "Write a GLSL thin-film iridescence function. Inputs: cosine of the incidence angle, film IOR, thickness in nm and base F0. Output: linear RGB reflectance. With 300 nm thickness and IOR 1.33, the color must change as the view tilts.",
    "aiAdvancedPrompt": "Implement iridescence in a PBR shader following KHR_materials_iridescence. Inputs: iridescenceFactor, iridescenceIor (default 1.3), minimum thickness 100 nm and maximum 400 nm, factor texture in the R channel and thickness texture in G, base F0 and N·V. Compute OPD = 2·n·d·cos(θt), return 1 on total internal reflection and integrate the spectral response analytically (Belcour and Barla, orders 1 and 2). Output: linear RGB F that replaces the BRDF Fresnel according to the factor. Acceptance: factor 0 matches the material without the extension pixel for pixel.",
    "aiCaveats": [
      "Thickness is in nm; convert to meters for the phase if your spectral fit uses meters.",
      "Use the cosine inside the film (Snell) in the OPD, not N·V directly.",
      "The thickness texture is linear data: do not apply sRGB decoding.",
      "Without a thickness texture, glTF uses the maximum thickness, not the minimum."
    ]
  },
  "multi-scatter-energy-compensation": {
    "summary": "Returns the energy that single-bounce microfacet specular throws away, so rough materials stop turning dark.",
    "technicalExplanation": "The usual microfacet BRDF (GGX with Smith) counts only light that hits one microfacet and leaves. Whatever the shadowing term blocks disappears, although on a real surface it bounces again and part of it escapes. Let E(μ) be the directional albedo of the lobe with F = 1: the missing part is 1 − E(μ), and it grows with roughness. Kulla-Conty adds the lobe fms = (1 − E(μo))(1 − E(μi)) / (π(1 − Eavg)), where Eavg = 2∫E(μ)μ dμ. It is reciprocal and its albedo is exactly 1 − E(μo). For metals, a factor based on average Fresnel accounts for absorption on the extra bounces. A cheaper real-time version just scales the original lobe by 1 + F0(1/E − 1). It approximates the total energy without simulating paths between microfacets.",
    "howItWorks": "1. Precompute E(μ, roughness) in a 2D table by integrating GGX with F = 1 (Imageworks uses 32×32), and Eavg in a 1D table. 2. In the shader, look up E for the view angle. 3. In the full form, also look up E for the light, evaluate fms, apply the Fresnel factor and add it to the specular. 4. In the scaled form, multiply the specular by 1 + F0(1/E − 1). Example: with α = 1 and μ = 0.8, E ≈ 0.35, so 65% of the energy is lost. With F0 = 0.9 the factor is ≈ 2.66. 5. Check with the white furnace test: under a uniform white environment and F = 1 the sphere should vanish into the background.",
    "problemsSolved": [
      "Why does my rough metal look darker and duller than the polished one?",
      "How do I make the sphere disappear against a white background at any roughness?"
    ],
    "whenToUse": [
      "Metals with medium or high roughness, where the darkening shows",
      "PBR renderers that already have a BRDF LUT for environment lighting",
      "Matching materials against a path-traced reference"
    ],
    "whenNotToUse": [
      "Near-smooth surfaces, where E is close to 1 and the gain is invisible",
      "Non-photorealistic styles with no energy conservation requirement",
      "When you need the correct angular spread of the bounces, which calls for a random walk on the microfacets"
    ],
    "advantages": [
      "Restores brightness and saturation in rough metals",
      "Low cost: a few table reads and operations per pixel",
      "The scaled form reuses the environment lighting LUT"
    ],
    "limitations": [
      "The extra lobe is an approximation and does not reproduce where light really goes after several bounces",
      "The table is only valid for the distribution, G term and roughness mapping used to build it",
      "Mixing up roughness and α = roughness² when indexing the table gives wrong compensation without any apparent error",
      "Fixing specular alone does not guarantee conservation between specular and diffuse"
    ],
    "applications": [
      "Brushed, cast and oxidized metals in games",
      "Film look development",
      "Product visualization with satin finishes",
      "Real-time engines using metallic-roughness PBR"
    ],
    "aiBasicPrompt": "Add energy compensation to the GGX specular in my shader. Inputs: F0, roughness, NoV and the BRDF LUT. Output: specular multiplied by 1 + F0(1/E − 1). Validate with a white furnace test: F0 = 1 must not darken as roughness increases.",
    "aiAdvancedPrompt": "Implement Kulla-Conty in my renderer. Generate offline a 32×32 E(μ, roughness) table and Eavg(roughness) using the same D, G and α as the shader. Per-pixel inputs: NoV, NoL, roughness, F0. Output: f_ss + fms, with fms = (1 − E(NoV))(1 − E(NoL)) / (π(1 − Eavg)) multiplied by the average Fresnel factor for metals. Guard 1 − Eavg near zero. Acceptance: in a white furnace test with F = 1, albedo stays between 0.98 and 1.02 for roughness 0.1, 0.5 and 1.0 at several angles, and the BRDF remains reciprocal.",
    "aiCaveats": [
      "Check which LUT channel holds E with F = 1; order and parameterization differ between engines",
      "Store the LUT as a linear texture with clamping; sRGB or repeat corrupts edge values",
      "The 1 + F0(1/E − 1) form and the Kulla-Conty lobe are alternatives: applying both creates energy",
      "Measure the furnace test in linear space with tone mapping off"
    ]
  },
  "transmission": {
    "summary": "Material model that lets light pass through a surface, as in glass, while keeping reflections and tinting or absorbing what you see through it.",
    "technicalExplanation": "Transmission is not alpha. Alpha says how much of the surface exists, so it fades the reflection too. Transmission acts only on light that was not reflected: Fresnel takes the specular share F and, of the remaining (1 - F), a fraction t passes through while (1 - t) becomes diffuse. Base color tints what crosses the surface. A thin surface has no macroscopic bending, and roughness blurs the background. With a volume, the ray refracts at the interface and is attenuated along its path x by the Beer-Lambert law: T(x) = c^(x/d) per channel, where c is the attenuation color and d is the distance at which white light takes that color. Metals do not transmit.",
    "howItWorks": "1. Compute F from the IOR and view angle. With IOR 1.5 seen head-on, F ≈ 0.04. 2. Fetch what is behind: in real time, usually a copy of the opaque scene, blurred according to roughness. 3. With a volume, refract the ray and use thickness to estimate the path x. 4. Attenuate per channel: c = (0.5, 0.8, 0.9), d = 0.1 m and x = 0.2 m give T = (0.25, 0.64, 0.81). 5. Multiply background, base color, T, t and (1 - F). In red, with white background and base color and t = 1, you get 0.96 × 0.25 = 0.24. 6. Add the specular reflection on top.",
    "problemsSolved": [
      "How do I make glass that is see-through but still shows reflections?",
      "Why does my colored liquid look the same in thin and thick parts?"
    ],
    "whenToUse": [
      "Glass, clear plastic, liquids and gems in a PBR pipeline.",
      "glTF assets that need the same material across different viewers.",
      "Objects whose color should deepen with thickness."
    ],
    "whenNotToUse": [
      "Cutouts such as gauze, grilles and leaves: use alpha as coverage.",
      "Wax, skin or marble, where light scatters inside: use translucency or subsurface scattering.",
      "Tight mobile budgets with many overlapping transparent layers."
    ],
    "advantages": [
      "Reflections stay strong even when the material is fully transparent.",
      "Color, roughness and IOR follow the same model as opaque materials.",
      "Distance-based absorption ties tone variation to the object's shape."
    ],
    "limitations": [
      "In rasterizers, a copy of only the opaque scene means one pane of glass does not show through another.",
      "A thickness texture is an estimate taken at the entry point and fails at grazing angles and on concave shapes.",
      "The volume model assumes a homogeneous medium and a closed mesh.",
      "The extra scene pass and the roughness blur cost fill rate and GPU memory."
    ],
    "applications": [
      "Product configurators with bottles, lenses and packaging",
      "Architectural visualization of windows and partitions",
      "Digital jewelry",
      "Liquids in glasses and vials in games"
    ],
    "aiBasicPrompt": "Create a PBR glass material using transmission (not alpha), IOR 1.5 and adjustable roughness. Inputs: base color, transmission from 0 to 1, roughness. Accept it if reflections stay visible at transmission 1 and the background blurs as roughness increases.",
    "aiAdvancedPrompt": "Implement a transmissive material compatible with KHR_materials_transmission, KHR_materials_ior and KHR_materials_volume. Inputs: opaque scene texture with mips, normal, view vector, baseColor, transmission, roughness, ior, thickness, attenuationColor, attenuationDistance. Output: linear HDR color. Refract the ray, project the exit point to screen space, pick the mip from roughness and apply volume attenuation T = c^(x/d). Check: c = 0.5, d = 1 and x = 2 give T = 0.25; ior = 1 produces no bending; metallic = 1 does not transmit.",
    "aiCaveats": [
      "thicknessFactor is in mesh space and follows node scale; attenuationDistance is in world space.",
      "In glTF a transmissive material uses alphaMode OPAQUE unless it also has cutout or coverage.",
      "Composite in linear space before tone mapping; tinting in sRGB changes the absorption.",
      "On resize, dispose of the old opaque-scene render target to avoid leaking GPU memory."
    ]
  },
  "subsurface-scattering": {
    "summary": "Light enters a translucent solid, scatters inside and leaves somewhere else, giving skin, wax, milk and marble their soft look.",
    "technicalExplanation": "A BRDF assumes light leaves at the point where it entered. SSS uses a BSSRDF, which relates light entering at xi to light leaving at xo. In practice the surface is assumed locally flat and a diffusion profile R(r) describes how much light reappears at distance r from the entry point. The normalized profile by Christensen and Burley is R(r) = A (e^(-r/d) + e^(-r/(3d))) / (8 π d r), where A is the albedo and d is a length tied to the mean free path. The integral of R(r) 2 π r dr over the plane equals A, so the blur redistributes energy without creating light. Each RGB channel has its own d: in skin, red travels farthest. The profile-free alternative is a random walk inside the mesh, which follows the geometry better and costs more.",
    "howItWorks": "1) Light crosses the surface and is scattered and absorbed inside. 2) To shade point xo, the renderer samples entry points xi around it. 3) It computes irradiance at each xi, shadows included. 4) It weights each sample by R(distance from xi to xo), per channel, and divides by the sample's probability density. Example with d = 1 mm: the fraction of reflected energy leaving within radius r is 1 - 0.25 e^(-r/d) - 0.75 e^(-r/(3d)). About 37% leaves within 1 mm and 71% within 3 mm. If the object is viewed from so far that 3 mm covers less than a pixel, the effect nearly vanishes and plain diffuse is enough.",
    "problemsSolved": [
      "How do I stop a character's skin from looking like plastic or plaster?",
      "How do I render wax, milk or marble where light bleeds into the shadow?",
      "How do I make ears and fingers glow red when backlit?"
    ],
    "whenToUse": [
      "Skin, wax, milk, marble, jade and food seen up close.",
      "When the scattering distance, projected on screen, spans several pixels.",
      "Offline path tracing, where a random walk fits the budget."
    ],
    "whenNotToUse": [
      "Metals and opaque materials whose scattering is tiny compared with a pixel.",
      "Thin leaves and backlit cloth, where a thickness-based translucency term is cheaper.",
      "Clear glass and water, which need transmission with refraction."
    ],
    "advantages": [
      "Softens the light-to-shadow transition with a different tint per channel.",
      "The diffusion profile needs few artist parameters: albedo and scattering distance.",
      "The same material works for path tracing and real-time approximations."
    ],
    "limitations": [
      "Scattering distance is in world units: in a mesh measured in meters, a value meant as millimeters scatters a thousand times too far.",
      "The diffusion profile assumes a flat surface and a homogeneous medium, and errs at corners, noses and thin parts.",
      "Random walk needs a closed mesh; holes and overlapping faces cause artifacts.",
      "Sampling many entry points takes time and produces noise."
    ],
    "applications": [
      "Character skin in film and games.",
      "Candles, soap and wax figures.",
      "Marble, jade and translucent stone.",
      "Milk, cheese, fruit and other food."
    ],
    "aiBasicPrompt": "Add subsurface scattering to the skin material. Inputs: albedo map and scattering distance in millimeters per RGB channel, red being the largest. Convert to scene units. Output: the adjusted material. Check: with zero distance the result matches the original diffuse.",
    "aiAdvancedPrompt": "Implement the Christensen-Burley normalized profile R(r) = A (e^(-r/d) + e^(-r/(3d))) / (8 π d r) per channel. Inputs: albedo A, length d in world units, diffuse irradiance, position and normal. Sample radii by numerically inverting the CDF 1 - 0.25 e^(-r/d) - 0.75 e^(-r/(3d)), divide by the pdf, reject samples from other objects and keep specular out of the filter. Output: diffuse radiance. Check: the numeric integral of R(r) 2 π r dr gives A within 1%, and a uniformly lit plane keeps its brightness.",
    "aiCaveats": [
      "Confirm the scene unit before setting the distance; object scale changes the result.",
      "Blurring the final image wrongly smears specular and texture too; keep diffuse separate.",
      "Thickness-based terms such as Three.js MeshSSSNodeMaterial imitate translucency and do not evaluate a BSSRDF."
    ]
  },
  "screen-space-subsurface-scattering": {
    "summary": "Simulates light spreading under skin by blurring diffuse lighting on screen, with a diffusion profile per color channel and depth-aware weights.",
    "technicalExplanation": "In skin, light enters at one point and leaves a few millimeters away. The technique treats this as a convolution of diffuse irradiance with a profile R(r), where r is the distance on the surface, estimated from the depth buffer. In Burley's model, R(r) = A·s·(e^(-s·r) + e^(-s·r/3)) / (8·π·r): A is the albedo and s, inversely proportional to the scattering distance, differs per channel. Red travels farthest. Weights are normalized to sum to 1, which conserves energy. Specular stays out of the blur. Cost grows with skin pixels times samples. The separable variant (SSSS) replaces the 2D disk with two 1D passes.",
    "howItWorks": "1. In the lighting pass, write skin diffuse to a buffer separate from specular and tag those pixels in the stencil. 2. Convert the scattering radius from mm to pixels. With the camera at 500 mm, a 40° vertical FOV and 1080 rows, one pixel covers 2·500·tan(20°)/1080 ≈ 0.34 mm, so 3 mm is about 9 pixels. At 2 m it is about 2. 3. Read neighbors on a disk (Burley) or along a horizontal and then a vertical line (separable). 4. Weight each sample by its 3D distance so the background does not leak in. 5. Divide by the weight sum, apply albedo and add specular.",
    "problemsSolved": [
      "How do I stop a character's skin from looking like plastic or stone?",
      "How do I soften shadows on skin with a reddish edge without tracing rays inside the object?"
    ],
    "whenToUse": [
      "Close-up faces and hands, with skin, wax or marble",
      "A renderer that already has a depth buffer and keeps diffuse apart from specular",
      "Many meshes sharing the material, since cost follows visible pixels"
    ],
    "whenNotToUse": [
      "Distant characters, where the scattering radius is smaller than a pixel",
      "Light passing through ears or leaves against the sun, which needs a thickness-based transmission term",
      "Budgets with no room for an extra pass and render targets"
    ],
    "advantages": [
      "Cost scales with skin pixels on screen",
      "Needs no non-overlapping UVs or texture-space pass",
      "The separable version needs only two 1D convolutions"
    ],
    "limitations": [
      "Light from hidden or off-screen parts is not in the buffer",
      "Few samples cause banding or noise, which call for per-pixel rotation and TAA",
      "A screen-parallel disk samples grazing surfaces poorly",
      "Very large kernels in close-ups scatter the reads and hurt the texture cache"
    ],
    "applications": [
      "Character skin in games",
      "Real-time avatars and digital humans",
      "Visualization of wax, marble and food",
      "Look dev preview before path tracing"
    ],
    "aiBasicPrompt": "Implement screen-space subsurface scattering for skin. Inputs: diffuse buffer, linear depth, skin mask and radius in mm. Output: blurred diffuse added to untouched specular. Acceptance: the shadow edge turns reddish and the background does not bleed into the silhouette.",
    "aiAdvancedPrompt": "Implement a screen-space SSS pass with Burley's normalized profile. Inputs: linear HDR diffuse irradiance, separate specular, linear depth, albedo, skin stencil, RGB scattering distance in mm and projection matrix. Output: composited HDR color. Generate samples by numerically inverting the CDF of the longest-reaching channel, with Fibonacci spiral angles and per-pixel rotation. Weight by R(3D distance)/pdf and normalize per channel. Check: constant input comes out unchanged, a depth step does not leak, and the radius in pixels halves when camera distance doubles.",
    "aiCaveats": [
      "A radius fixed in pixels or UVs is wrong: convert from world units using depth and projection",
      "Blurring the final color wipes out specular highlights and pores",
      "Applying albedo both before and after without a square root or split exponent darkens and oversaturates skin",
      "Sampling without testing the mask mixes hair, clothes and background into the skin"
    ]
  },
  "translucency": {
    "summary": "Lets light pass diffusely through thin or semi-opaque materials such as leaves, paper, wax and ears, without showing a sharp image of what lies behind.",
    "technicalExplanation": "Some of the light that is not reflected enters the material, scatters and leaves the other side with no defined direction. A common real-time approximation (Barré-Brisebois and Bouchard, GDC 2011) adds a backlight term: H = normalize(L + N*d), I = pow(saturate(dot(V, -H)), p) * s, T = attenuation * (I + ambient) * thickness. In this formula, thickness is 1 where the object is thin and 0 where it is solid. The map can be baked as ambient occlusion with inverted normals and then inverted. The term is cheap, but it does not simulate the light path or conserve energy on its own. For leaves and paper, glTF uses a diffuse BTDF that shares energy with diffuse reflection.",
    "howItWorks": "1. Bake the thickness map: flip the normals, compute ambient occlusion and invert the result. 2. Add N*d to the light vector L and normalize. 3. Measure how well the view vector V aligns with the opposite of that vector. 4. Raise it to power p and multiply by scale s. 5. Add ambient, then multiply by thickness and attenuation. 6. Multiply by albedo and light color and add to the regular lighting. Example: light behind the object, in line with the camera, gives I = 1*s. With s = 2, ambient = 0.1, thickness = 0.8 and attenuation = 0.5: T = 0.5 * (2 + 0.1) * 0.8 = 0.84.",
    "problemsSolved": [
      "How do I make a leaf light up when the sun is behind it?",
      "How do I get a glow in thin parts of an ear, a candle or wax without ray tracing?"
    ],
    "whenToUse": [
      "Leaves, paper, thin fabric and lampshades lit from behind.",
      "Wax, jade and ears when a convincing glow is enough and GPU budget is tight.",
      "Scenes with many objects where a subsurface scattering blur costs too much."
    ],
    "whenNotToUse": [
      "Glass and water, where the background shows through with refraction: use transmission.",
      "Close-up skin, where lateral diffusion matters: use subsurface scattering.",
      "Metals and thick opaque materials."
    ],
    "advantages": [
      "Few instructions per light.",
      "Direct artistic control through distortion, power, scale and ambient.",
      "Works in forward and deferred, with parameters stored in the G-buffer."
    ],
    "limitations": [
      "Baked thickness does not follow morphed meshes or animation that changes the volume.",
      "The approximation works best on convex shapes and misses many concavities.",
      "The added term can output more energy than came in when scale is high.",
      "Without transmission shadows, light passes through objects that should block it."
    ],
    "applications": [
      "Vegetation in games.",
      "Curtains, flags and lampshades.",
      "Candles, wax and pale stone statues.",
      "Character ears and fingers against the light."
    ],
    "aiBasicPrompt": "Add translucency to this leaf material. Inputs: albedo, normal, light vector, view vector and a thickness texture (1 = thin). Output: a color added to diffuse. The leaf must light up against the light and change little under front lighting.",
    "aiAdvancedPrompt": "Implement the Barré-Brisebois and Bouchard term in my shader. Inputs: normalized N, V, L in the same space, attenuation, light color, albedo and a thinness texture (1 = thin, 0 = solid). Exposed parameters: distortion, power, scale, ambient. Compute H = normalize(L + N*distortion), I = pow(saturate(dot(V, -H)), power)*scale, output = albedo*color*attenuation*(I + ambient)*thinness. Apply per light. Check: with the light behind and in line with the camera, thinness 0 gives black and thinness 1 gives the peak; show a debug view of the term alone.",
    "aiCaveats": [
      "L, V and N must be in the same space, and V points from the surface to the camera.",
      "Check the map convention: the formula expects 1 in thin areas, and many maps store thickness the other way round.",
      "The thickness texture is linear data and must not be decoded as sRGB.",
      "The term does not refract the background. Turning on alpha blending does not produce translucency."
    ]
  },
  "texture-bombing": {
    "summary": "Splits UV space into cells and draws a stamp with pseudorandom position and rotation in each, covering large areas without the visible grid of tiling.",
    "technicalExplanation": "The shader computes color from UV alone, with no extra geometry. With p = uv * scale, floor(p) gives the cell, and a hash of the cell gives the stamp's position, rotation, variant and priority. The hash is deterministic, so every pixel agrees on each stamp. The invariant is reach: a cell-sized stamp whose corner is offset within [0, 1] can only spill into the cells to the right and above. Each pixel therefore tests 4 cells (its own, left, below and diagonal). Allowing offsets in any direction would require 9. Cost grows with cells visited × stamps per cell. To rotate a stamp, its opaque content must fit inside a circle one cell in diameter.",
    "howItWorks": "1. p = uv * scale. With uv = (0.6, 0.3) and scale 4, p = (2.4, 1.2), cell (2, 1).\n2. Visit (2,1), (1,1), (2,0) and (1,0).\n3. For each one, hash a stamp corner in [0, 1]. If (1,1) draws (0.8, 0.1), its stamp starts at (1.8, 1.1) and the pixel's local coordinate is (0.6, 0.1), inside it.\n4. Rotate the local coordinate around (0.5, 0.5) and sample the stamp.\n5. Among samples with alpha above zero, keep the highest priority.\n6. If there is none, keep the background.",
    "problemsSolved": [
      "How do I cover a large terrain or wall without the eye catching the texture repeating?",
      "How do I scatter leaves, pebbles or stains over a surface without creating a decal for each one?"
    ],
    "whenToUse": [
      "Separate elements over a background, such as flowers, pebbles, drops or splashes.",
      "Large areas where a unique texture would cost too much memory.",
      "Procedural variation that must stay stable from frame to frame."
    ],
    "whenNotToUse": [
      "Strictly aligned patterns such as bricks and tiles, which break under free rotation.",
      "Continuous materials with no separable elements, where stochastic texturing with blending works better.",
      "Shaders with a tight texture fetch budget."
    ],
    "advantages": [
      "Low memory use: a small stamp atlas covers any area.",
      "Density, variant and rotation change by parameter, without repainting the texture.",
      "Needs no geometry or scene objects."
    ],
    "limitations": [
      "Each pixel visits 4 or 9 cells, with dependent texture reads in each.",
      "Coordinates that jump between cells pick the wrong mip and cause seams, so explicit derivatives are needed.",
      "Stamps larger than a cell get clipped unless the neighborhood grows.",
      "With one stamp per cell, the grid can still show."
    ],
    "applications": [
      "Leaves, stones and flowers over a terrain material.",
      "Pores, freckles and scales on creature materials.",
      "Raindrops, rust and splashes on surfaces.",
      "Animated patterns such as stars or ripples on a plane."
    ],
    "aiBasicPrompt": "Write a GLSL texture bombing fragment shader. Inputs: uv, scale, a stamp atlas with alpha and a background color. Hash position and rotation per cell and visit 4 cells. Output: color. Check that no stamp appears clipped.",
    "aiAdvancedPrompt": "Implement texture bombing in GLSL ES 3.0. Inputs: uv, scale, an atlas of N variants with transparent borders, density in [0,1], seed. Per cell, use an integer hash to derive a corner in [0,1], angle, variant and priority. Visit the current, left, lower and diagonal cells. Keep the artwork inside the circle of diameter 1. Use textureGrad with dFdx and dFdy of the scaled uv, rotated by the same angle and adjusted to the atlas scale. Acceptance: no clipped stamps, no seams between cells and a stable pattern while the camera moves.",
    "aiCaveats": [
      "Rotating UV without rotating the derivatives and, for normal maps, the sampled XY vector gives wrong filtering and lighting.",
      "A float sin() hash loses precision at large coordinates and differs across GPUs; prefer an integer hash.",
      "An atlas without padding between variants bleeds one stamp's color into the next at smaller mips."
    ]
  },
  "stochastic-texturing": {
    "summary": "Picks random patches of a texture on a triangle grid and blends three of them per pixel, hiding repetition while keeping contrast.",
    "technicalExplanation": "A triangle grid covers the UV plane. Each vertex defines a hexagonal tile with a random offset into the texture, and each pixel blends 3 samples with barycentric weights w1+w2+w3 = 1. A linear average of independent patches scales the variance by w1²+w2²+w3² (1/3 at the triangle center), which washes out contrast. Heitz and Neyret remap the histogram to a Gaussian, blend with G = Σwi(Gi - 0.5) / √(Σwi²) + 0.5, then map back through an inverse transform stored in a lookup table. Mikkelsen's variant skips the precomputation: it samples the original texture and sharpens the weights to recover contrast. The cost is 3 fetches per map instead of 1 for plain repetition, plus the table lookups in the histogram version.",
    "howItWorks": "1) Skew the UVs to find the pixel's triangle and barycentric weights. 2) Hash each of the 3 vertices into an offset. 3) Fetch the texture 3 times with the derivatives of the original UVs (textureGrad), so the mip level does not jump at tile edges. 4) In the histogram version, blend with the variance-preserving operator; in hex tiling, blend with sharpened, renormalized weights. 5) In the histogram version, apply the inverse lookup table. Example of the operator on one channel with mean 0.5: samples 0.8, 0.7 and 0.5 with weights 0.5, 0.3 and 0.2. A plain average gives 0.71. The weighted deviation is 0.21 and √(Σw²) ≈ 0.616, so the result is 0.5 + 0.21/0.616 ≈ 0.84.",
    "problemsSolved": [
      "How can a small texture cover a huge terrain without a visible repeating pattern?",
      "Why does blending shifted copies of the same texture make the ground look blurry and flat?"
    ],
    "whenToUse": [
      "Large stochastic surfaces seen from afar, such as grass, sand, rock, rust and moss",
      "When 3 fetches per map fit the budget and memory for a larger texture is tight",
      "When normal maps need to vary without repeating, by blending derivatives"
    ],
    "whenNotToUse": [
      "Precisely structured patterns such as bricks, tiles or planks, which come out cut and overlapped",
      "Bandwidth-bound GPUs where tripling the fetches of several maps does not fit the frame",
      "Small surfaces where the repetition never shows on screen"
    ],
    "advantages": [
      "No visible repetition across a large area from one small texture",
      "No need to generate and store a large synthesized texture",
      "The hex tiling variant works on the original texture and can rotate each tile"
    ],
    "limitations": [
      "Blending channels independently can create colors absent from the texture. The histogram version reduces this by working in a decorrelated color space",
      "The histogram version needs per-texture precomputation of a Gaussianized texture and an inverse table",
      "Large, high-contrast features show up as translucent ghosts in the transitions",
      "Rotating tiles of a normal map also requires rotating the sampled vector or derivative"
    ],
    "applications": [
      "Terrain in games and simulators",
      "Walls, concrete and asphalt in architectural visualization",
      "Normal map detail on large surfaces",
      "Moss, rust and grime layers in materials"
    ],
    "aiBasicPrompt": "Write a GLSL shader that applies hex tiling to a tileable albedo texture. Inputs: sampler and UV. Output: color. Use 3 samples with textureGrad. Acceptance: on a plane with 50 repeats, no periodic pattern should be visible.",
    "aiAdvancedPrompt": "Implement stochastic texturing in GLSL ES 3.00 with two options: (a) hex tiling without precomputation, with weights raised to an adjustable gamma exponent; (b) Heitz and Neyret histogram-preserving blending, with a script that builds the Gaussianized texture and the inverse table. Inputs: UV, sampler, grid scale. Outputs: color and debug weights. Use textureGrad with the derivatives of the original UVs and make sure sRGB decoding is not applied to the table or the Gaussianized texture by mistake. Acceptance: mean and standard deviation of the result within 5% of the source texture and no seams at any distance.",
    "aiCaveats": [
      "Calling texture() with offset UVs produces discontinuous derivatives and mip lines along triangle edges",
      "Albedo, normal and roughness need the same offsets and weights, or the maps drift apart",
      "Normal maps must not be blended like color: convert to derivatives or renormalize",
      "A sin() hash on large coordinates loses precision and differs between GPUs; prefer an integer hash"
    ]
  },
  "decals": {
    "summary": "A local texture layer applied over a 3D surface, such as a bullet hole, stain or logo, without changing the original texture or mesh.",
    "technicalExplanation": "A decal keeps local detail separate from the base material. In the projected form, an oriented box (the decal box) defines where it exists. Each surface point P is moved into box space: q = inverse(M_decal) × P. With a unit cube, if |q.x|, |q.y| and |q.z| are at most 0.5 the point is inside and uv = q.xy + 0.5. The texture alpha blends color, normal or roughness with what is already there. The angle between the normal and the projection axis limits stretching on side faces. Cost grows with covered pixels and overlapping layers. The alternative is to build geometry clipped from the mesh and draw it slightly above the surface.",
    "howItWorks": "1) Place the box at the hit point, with one axis aligned to the normal. 2) For each covered point, get its world position (in screen space, rebuilt from depth). 3) Convert it to box space and discard what falls outside. 4) Discard or fade steeply angled surfaces. 5) Sample the texture and blend by alpha. Example: a 2 × 2 m box centered at (2, 0, 3) on the floor, with u along +X and v along −Z. Point (2.5, 0, 2.5) sits a quarter of the size along each in-plane axis, so uv = (0.75, 0.75).",
    "problemsSolved": [
      "How do I mark shots, footprints or stains on walls without editing their texture?",
      "How do I break up the repetition of a tiled floor by adding dirt only in some spots?",
      "How do I put a logo on a 3D model without redoing its UVs?"
    ],
    "whenToUse": [
      "Marks created at runtime, such as impacts, tracks and splashes",
      "One-off details over repeated materials, such as signs, cracks and graffiti",
      "Customizing models with logos and stickers"
    ],
    "whenNotToUse": [
      "The detail covers nearly the whole surface: paint it into the texture or use material layers",
      "The mark must change silhouette or collision: edit the geometry",
      "Hundreds of marks pile up in one area on a weak GPU: accumulate them into a texture"
    ],
    "advantages": [
      "Leaves the original texture and mesh untouched",
      "Reuses one image in many places, each with its own position, rotation and scale",
      "Can be spawned, faded and removed at runtime"
    ],
    "limitations": [
      "Projection stretches the texture on faces nearly parallel to the axis and bleeds through thin walls if the box is too deep",
      "A world-space box does not follow skinned meshes and can paint objects that move through it",
      "Geometry coincident with the surface z-fights without a depth offset",
      "In screen space, depth jumps break UV derivatives and mip selection, leaving lines along edges"
    ],
    "applications": [
      "Bullet holes and blast marks in games",
      "Footprints and tire tracks",
      "Dirt, leaks and signage in environments",
      "Prints in product configurators"
    ],
    "aiBasicPrompt": "Add decals to the scene: when a mesh is clicked, apply a texture with alpha at the hit point, aligned to the normal, with configurable size. Acceptance: the mark shows without z-fighting and does not appear on the opposite side of the object.",
    "aiAdvancedPrompt": "Implement projected decals with a decal box. Inputs: RGBA texture, position, rotation, size (width, height, depth) in world units and a maximum angle. In the shader, rebuild position from depth, move it to local space with the inverse decal matrix, discard outside the unit cube and use uv = q.xy + 0.5. Fade by the angle between normal and axis. Handle mips at depth edges. Acceptance: a point at 1/4 of the size in x and y yields uv = (0.75, 0.75) and nothing is painted outside the box.",
    "aiCaveats": [
      "Check coordinate spaces: position, normal and the inverse decal matrix must be in the same space",
      "The clip space depth range differs between WebGL and WebGPU and changes position reconstruction",
      "When removing a mesh decal, call dispose on geometry and material that are not shared"
    ]
  },
  "deferred-decals": {
    "summary": "Projects decals into the material buffers of a deferred renderer using scene depth, so lighting treats them as part of the surface.",
    "technicalExplanation": "A decal is a volume, usually a box. For each covered pixel, the shader reads depth, reconstructs the surface position and moves it into the box's local space with the inverse decal matrix. If any axis falls outside [-0.5, 0.5], the pixel is discarded. The two axes perpendicular to the projection become UVs. The result changes albedo, normal or roughness before lighting, so light is not computed twice. There are two common layouts: blend straight into the G-buffer after geometry, or write to a separate DBuffer before the base pass, which materials then sample. The second needs a depth prepass and works better with baked lighting. Cost grows with the pixels covered by the boxes and with their overlap.",
    "howItWorks": "1. Draw opaque geometry (or, with a DBuffer, a depth prepass).\n2. Draw each decal's box.\n3. At each pixel, reconstruct position from depth.\n4. Transform to local space and discard what leaves the box. Example: a box at (10, 0, 5) with size (2, 1, 4) and point (10.5, 0.2, 4) gives local (0.25, 0.2, -0.25) and UV (0.75, 0.25).\n5. Discard surfaces whose normal points too far from the projection axis.\n6. Blend the textures into the chosen channels using the decal alpha.",
    "problemsSolved": [
      "How do I stick bullet holes, dirt or paint on any surface without editing the mesh?",
      "How do I make a mark react to scene lights like the floor it sits on?"
    ],
    "whenToUse": [
      "A deferred renderer, or one with a depth prepass, with many local details",
      "Marks spawned at runtime, such as impacts and footprints",
      "Breaking up texture repetition in large environments"
    ],
    "whenNotToUse": [
      "A forward renderer without a depth prepass on a tile-based mobile GPU",
      "Transparent surfaces, which are not in opaque depth",
      "Fixed detail that must follow a deforming mesh, where mesh decals fit better"
    ],
    "advantages": [
      "Follows visible geometry without creating new triangles",
      "Lighting runs once, on the already modified material",
      "Can change only some channels, such as roughness for a puddle"
    ],
    "limitations": [
      "Projection stretches on faces nearly parallel to the box axis; angle rejection helps but leaves hard edges",
      "At depth edges, UV derivatives jump and the chosen mip can produce thin lines",
      "The decal hits any object inside the box, such as a passing character, unless masked",
      "With a DBuffer, the depth prepass is expensive on tile-based mobile GPUs"
    ],
    "applications": [
      "Bullet holes, scorch marks and blood in games",
      "Road markings and signage",
      "Dirt, cracks and leaks in environments",
      "Puddles and damp stains"
    ],
    "aiBasicPrompt": "Implement a box deferred decal: inputs are depth, inverse view-projection, inverse decal matrix and an RGBA texture. Reconstruct position, discard outside [-0.5, 0.5] and blend into albedo. Check: the decal stays fixed on the surface as the camera moves.",
    "aiAdvancedPrompt": "Implement a deferred decal pass in the current renderer. Inputs: scene depth, surface normal, camera matrices and, per decal, world matrix, albedo, normal and roughness textures, alpha and maximum angle. Output: G-buffer or DBuffer channels, with a per-channel write mask. Do not read and write the same target in one pass. Handle the camera inside the box, reject by angle using the geometric normal and compute UV gradients to avoid mip lines. Check: no pixels outside the box, no lines at silhouettes, and GPU time measured with 100 decals.",
    "aiCaveats": [
      "Check the depth convention (reversed-Z, 0 to 1 or -1 to 1 range) before reconstructing position",
      "With the camera inside the box, drawing only front faces makes the decal disappear",
      "Encoded G-buffer normals cannot be linearly blended unless the format allows it",
      "In Unity URP, the DBuffer technique is not supported on OpenGL and OpenGL ES"
    ]
  },
  "mesh-decals": {
    "summary": "Polygon strips and patches with their own UVs, placed slightly in front of a mesh to add bolts, cracks, trims and grime without cutting the base geometry.",
    "technicalExplanation": "This is floating geometry: a separate mesh follows the surface at a small distance h and uses alpha to blend into it. Since it has its own UVs, it can reuse an atlas, wrap around edges and follow curves with no projection. The risk is z-fighting. In an n-bit integer depth buffer with perspective, the smallest separation resolvable at distance z is about z² / (near · 2ⁿ). With near = 0.1 m and 24 bits, that is 0.06 mm at 10 m and 6 mm at 100 m. Polygon offset adds factor × slope + r × units to depth without moving any vertex; r is the buffer's smallest resolvable step. In deferred engines, a mesh decal usually tests depth without writing it and changes only the G-buffer.",
    "howItWorks": "1. Model the strip or patch over the detail area, following the surface. 2. Map its UVs to an atlas or trim sheet with alpha. 3. Move vertices along the normal: P' = P + n · h, for example h = 0.002 m. 4. Render after opaque geometry, with depth test on and depth write off. 5. Blend only the channels you need, such as color, normal or roughness. 6. If it flickers, increase h or use a negative polygon offset (with conventional depth). At 10 m, with near 0.1 m and 24 bits, 2 mm span about 34 depth steps. At 100 m they span 0.34 of a step and the patch starts to shimmer.",
    "problemsSolved": [
      "How do I add bolts, seams and plates to a model without subdividing the whole mesh?",
      "How do I reuse the same sharp detail on many objects without a unique texture for each?"
    ],
    "whenToUse": [
      "Small, local details on hard surfaces, environments and vehicles.",
      "Details that must wrap around edges or follow a curve.",
      "When many objects can share one detail atlas."
    ],
    "whenNotToUse": [
      "Detail that changes the silhouette or needs its own shadow: model it into the base mesh.",
      "Marks spawned at runtime in unpredictable places, such as bullet hits: projected decals fit better.",
      "Grime covering most of the surface: blend materials or vertex colors instead."
    ],
    "advantages": [
      "High texel density with no unique texture per object.",
      "The artist controls placement and UVs, with no projection stretching.",
      "The base mesh stays simple and easy to edit."
    ],
    "limitations": [
      "Z-fighting at distance: depth precision degrades with z², and base mesh LODs can poke through the decal.",
      "The gap shows at grazing angles when h is large.",
      "Overlapping alpha causes overdraw and depends on draw order.",
      "If the base deforms, the decal needs the same skin weights or it slides and clips."
    ],
    "applications": [
      "Bolts, seams and vents on ships, vehicles and machines.",
      "Labels, warning stripes and logos.",
      "Cracks and wear on walls.",
      "Road markings that follow curves."
    ],
    "aiBasicPrompt": "Create a mesh decal: a patch with atlas UVs and alpha, offset 2 mm along the wall normal. Draw it after opaque geometry with depthWrite off. Accept it if nothing flickers with the camera between 0.5 m and 20 m.",
    "aiAdvancedPrompt": "Implement a mesh decal system. Inputs: base mesh, decal meshes with UVs into an atlas (color, normal, roughness, alpha), gap h in meters, camera near and far. Do: offset vertices along the normal, configurable polygon offset, depth test on and depth write off, draw order by layer, and blending only for the channels present. Handle base mesh LODs and skinned meshes. Output: the material and a function computing the minimum h as z² / (near · 2^bits) plus a margin. Accept it if there is no z-fighting up to the set maximum distance and alpha edges show no halo.",
    "aiCaveats": [
      "h is in scene units: if the model was imported in cm, 0.002 is not 2 mm.",
      "The sign of polygon offset and depth bias flips with reversed-Z.",
      "An object-space offset gets multiplied by scale; non-uniform scale also requires the normal matrix.",
      "A normal map on the decal needs tangents consistent with its UVs, including mirrored islands."
    ]
  },
  "edge-wear": {
    "summary": "A mask that concentrates wear on convex edges and friction zones to reveal the layer underneath, such as metal under chipped paint or wood under varnish.",
    "technicalExplanation": "Wear is a mask w from 0 to 1 that blends two layers: value = lerp(surface, base, w), applied to color, roughness, metalness and height together. Placement comes from signed curvature, usually baked to a texture. In the convention where 0.5 is flat, convex = clamp((c - 0.5) * 2) isolates the exposed edges. Noise breaks up the uniform line, a smoothstep threshold shapes the chip border, and ambient occlusion reduces the effect in crevices. Friction zones without an edge, such as the middle of a door handle, do not show up in curvature and need painting or their own mask. Curvature depends on the bake: its width is measured in texels or object units, and it changes with resolution, scale and normals.",
    "howItWorks": "1. Bake curvature and ambient occlusion from the model. 2. Isolate convexity: c = 0.7 gives (0.7 - 0.5) * 2 = 0.4. 3. Modulate with noise: with strength 0.5 and noise 0.25, the factor is 0.75 and the value drops to 0.3. 4. Apply smoothstep(0.2, 0.6): 0.3 becomes about 0.16, while 0.4 would become 0.5. 5. Multiply by occlusion and combine with painted friction masks using max. 6. Use w to interpolate paint and metal in each PBR channel. If the paint has thickness, lower the height where w is high.",
    "problemsSolved": [
      "How do I make paint chip only on the corners of a model?",
      "How can I make a 3D object look used without painting every edge by hand?"
    ],
    "whenToUse": [
      "Props, vehicles, weapons and painted metal or wood parts that must show use.",
      "Many assets that share one material with adjustable wear.",
      "Models with non-overlapping UVs, where curvature can be baked per object."
    ],
    "whenNotToUse": [
      "New or clean objects, or materials with no underlying layer to reveal.",
      "Parts seen from far away, where the wear line is thinner than a pixel.",
      "Heavily deforming meshes whose contact zones change with pose, without an animated mask."
    ],
    "advantages": [
      "Follows the shape of the model and reapplies after a new bake.",
      "Cheap at runtime when baked: one texture read and a few interpolations.",
      "A single parameter can range the wear from new to heavily used."
    ],
    "limitations": [
      "Curvature does not know where contact happens: convex edges that are sheltered or hidden inside the part wear too.",
      "A noisy bake, UV seams or low resolution produce broken and asymmetric lines.",
      "Mirrored or stacked UVs repeat the same wear on several parts.",
      "Per-vertex curvature depends on mesh density and smears the effect over large triangles."
    ],
    "applications": [
      "Chipped painted metal on game vehicles and machines.",
      "Worn corners on wooden furniture and floors.",
      "Frayed leather and fabric on raised folds.",
      "Mask generators in texturing tools."
    ],
    "aiBasicPrompt": "Create a painted metal PBR material with edge wear. Inputs: curvature map (0.5 = flat), noise and AO. Output: a 0..1 mask that blends paint and metal in color, roughness and metalness. Acceptance: flat and concave areas have a mask of 0.",
    "aiAdvancedPrompt": "Implement edge wear in a PBR fragment shader. Inputs: baked curvature in linear space (0.5 = flat), AO, object-space triplanar noise, an optional friction mask and uniforms wearAmount, breakup, threshold and softness. Compute convex = clamp((c - 0.5) * 2), break it up with noise, apply smoothstep, multiply by AO, combine with friction using max and scale the result by wearAmount. Blend albedo, roughness, metalness and height with the same mask. Acceptance: wearAmount = 0 reproduces intact paint; a flat face with no friction gives 0; the pattern does not slide when the object moves; include a debug mode that displays the mask.",
    "aiCaveats": [
      "Loading curvature or masks as sRGB shifts the 0.5 midpoint and changes the threshold; use linear data.",
      "Check the bake convention: some tools flip the sign or split convex and concave into separate maps.",
      "World-space noise makes chips slide across moving objects.",
      "Deriving curvature in real time with dFdx/dFdy of the normal gives a faceted result that varies with distance."
    ]
  },
  "weathering": {
    "summary": "Ages materials by simulating or painting rust, patina, fading and erosion according to how exposed each surface point is over time.",
    "technicalExplanation": "Weathering is the change a material undergoes from outside agents: water, oxygen, sunlight, friction and dirt. In practice, each point gets an age a between 0 and 1 that depends on time and exposure, and that age blends the new and the aged material: p = mix(p_new, p_old, a). This applies to color, roughness, metalness and height. A simple model is a = 1 - exp(-k·t·e), with rate k, time t and exposure e. It is an art control with no chemical calibration. Exposure comes from curvature maps, ambient occlusion, normal orientation and noise. Physically based approaches simulate transport: γ-ton tracing emits particles that carry weathering agents and change the properties of the surfaces they hit. Metallic patinas have been modeled as stacked layers edited by operators such as coat, erode and polish.",
    "howItWorks": "1) Bake curvature, ambient occlusion and position. 2) Build one mask per effect: convex edges wear, cavities collect dirt, upward faces fade, rust runs down with gravity. 3) Break up regularity with noise. 4) Turn time and exposure into age: with k = 0.1 per year and t = 10, an exposed point (e = 1) reaches a ≈ 0.63 and a sheltered one (e = 0.2) a ≈ 0.18. 5) Blend the PBR channels with that mask. Steel at roughness 0.3 and rust at 0.8 give ≈ 0.62 at the exposed point. 6) For erosion that changes the silhouette, displace the geometry.",
    "problemsSolved": [
      "How do I make a brand new 3D object look old and used?",
      "How can rust appear only where it would really form?",
      "How do I animate a surface aging over the years?"
    ],
    "whenToUse": [
      "Sets and props that must show time, use and exposure to the elements",
      "Many assets that should receive the same rule-based aging",
      "Time passage driven by a single age parameter"
    ],
    "whenNotToUse": [
      "New products in a catalog or configurator, where the material should look clean",
      "Engineering predictions of corrosion or service life: artistic masks have no predictive value",
      "Objects seen from so far that the wear covers less than a pixel"
    ],
    "advantages": [
      "Adds variation and history to uniform materials",
      "Geometry-driven masks adapt to different meshes",
      "An age parameter changes intensity without repainting"
    ],
    "limitations": [
      "Curvature and ambient occlusion only describe shape: without extra data they do not know where water runs or where the sun hits",
      "UV-space masks lose definition at low texel density and show seams",
      "Object-space noise changes scale when the model is scaled, and world-space noise slides when it moves",
      "Displacing geometry for erosion needs enough vertices and recomputed normals"
    ],
    "applications": [
      "Game props and environments",
      "Digital film sets",
      "Visual reconstruction of heritage objects and patinated statues",
      "Architectural previews of aged facades"
    ],
    "aiBasicPrompt": "Write a shader that ages a metal with a rust mask. Inputs: curvature, ambient occlusion, noise and an age from 0 to 1. Outputs: base color, roughness and metalness. Check: at age 0 the result is identical to the original metal.",
    "aiAdvancedPrompt": "Implement procedural weathering for PBR materials. Inputs: baked curvature (convex positive), ambient occlusion (1 = open), world-space normal and position, noise, years t and a rate k per effect. Compute separate exposure for rust, fading and dirt, turn it into age with a = 1 - exp(-k·t·e) and layer the results over the base material. Outputs: linear base color, roughness, metalness and a debug view of each mask. Checks: t = 0 leaves the material unchanged, age never decreases as t grows, rust has metalness 0 and an upward face fades more than a downward one.",
    "aiCaveats": [
      "Confirm the curvature map convention: mid gray usually means flat, and a flipped sign puts wear in the cavities",
      "Masks are linear data: do not load them as sRGB",
      "Rust and patina are non-metallic compounds: changing only the color and keeping metalness 1 gives a tinted metal",
      "Define which axis is up before using the normal for sun, rain or snow"
    ]
  },
  "grime-dirt-masks": {
    "summary": "Masks derived from ambient occlusion and cavity decide where dirt builds up on a material, concentrating it in corners, joints and crevices.",
    "technicalExplanation": "The mask is a 0 to 1 value per texel or vertex that blends the clean material toward the dirty one. Its input comes from geometry: ambient occlusion (AO) says how enclosed a point is, and cavity marks fine recesses. AO is usually 1 in open areas, so you use 1 - AO. A common model is m = saturate(smoothstep(a, b, max(1 - AO, cavity) + (noise - 0.5)·k)·amount). Noise breaks up the smooth outline of the bake. The same m should drive albedo, roughness and, if needed, metallic and normal, because dirt is a different material sitting on the surface. This is a visual heuristic: no particles, water or gravity are simulated.",
    "howItWorks": "1. Bake AO and a cavity or curvature map from the mesh. 2. Invert AO and combine it with cavity, using max or a clamped sum. 3. Add noise or a grunge texture. 4. Shape the contrast with smoothstep. 5. Blend the channels. Example: AO = 0.4, cavity = 0.2, noise = 0.7, k = 0.4. The base is 0.6, or 0.68 with noise. smoothstep(0.3, 0.8, 0.68) ≈ 0.855. A linear albedo of 0.5 blended with 0.1 dirt becomes 0.158, and roughness going from 0.3 toward 0.9 reaches 0.813.",
    "problemsSolved": [
      "How do I get dirt into corners and crevices without hand painting every asset?",
      "How do I stop a PBR model from looking factory new?",
      "How can I reuse one aging rule across many objects?"
    ],
    "whenToUse": [
      "Props, mechanical parts and architecture with clear joints and recesses",
      "Asset libraries that need a consistent wear pattern",
      "Layered materials with a dirt control adjustable at runtime"
    ],
    "whenNotToUse": [
      "Dirt with a specific shape, such as a stain or footprint: use a decal or paint it",
      "Flat open surfaces, where AO and cavity carry no signal",
      "Parts that move a lot and expose areas the bake treated as closed"
    ],
    "advantages": [
      "Follows the shape of the model without manual painting",
      "Costs a few shader operations and texture samples",
      "One parameter drives the range from clean to filthy"
    ],
    "limitations": [
      "Baked AO ignores gravity and rain: streaks and dust on top need the world space normal or position",
      "Overlapping or mirrored UVs share a texel and get identical or wrong dirt",
      "A per-vertex mask misses crevices smaller than the vertex spacing",
      "Screen-space AO changes with the camera, so dirt pops in and out"
    ],
    "applications": [
      "Game props",
      "Industrial and urban environments",
      "Vehicles and machinery",
      "Product configurators with wear states"
    ],
    "aiBasicPrompt": "Add a dirt mask to my PBR material. Inputs: AO map, cavity map and a noise texture. Output: blended albedo and roughness. Acceptance: at intensity 0 the material matches the original.",
    "aiAdvancedPrompt": "Implement a dirt mask in the shader. Inputs: AO (1 = open), cavity mask (1 = crevice), noise in [0,1], clean albedo and roughness, dirt color and roughness. Compute m = clamp(smoothstep(lo, hi, max(1 - AO, cavity) + (noise - 0.5)*breakup)*amount, 0, 1). Expose lo, hi, breakup and amount. Sample masks as linear data with no sRGB decode. Blend in linear space. Outputs: albedo, roughness and a debug view of m. Acceptance: amount = 0 changes no pixels; AO = 1 with cavity = 0 gives m = 0 when breakup/2 < lo.",
    "aiCaveats": [
      "Masks flagged as sRGB get decoded and shift the threshold; load them as linear data",
      "Check the map convention: inverting AO or cavity by mistake dirties the exposed areas",
      "Baking AO into albedo while lighting also applies AO darkens corners twice",
      "Changing only color leaves dirt with the gloss of the material below; adjust roughness and metallic"
    ]
  },
  "rain-puddles": {
    "summary": "Collects water in the low, flat parts of a material and swaps roughness, normal and F0 there for those of a smooth water layer that reflects the environment.",
    "technicalExplanation": "A puddle is a mask computed in the shader. A global water level is compared with the height of each point: m = saturate((level - height) / edge). The mask is then multiplied by a slope factor that is 1 on upward-facing surfaces and drops to 0 as the geometric normal tilts. Where m = 1, the visible interface is water: near-zero roughness, a flat normal and F0 ≈ 0.02 (IOR 1.33). Fresnel makes the reflection weak when seen from above and strong at grazing angles. Height decides the puddle shape and the level decides how far it spreads. Darkening and saturating the surrounding material is a separate part of the effect (wet surfaces) and can use its own parameter, so the ground stays wet after the puddle dries.",
    "howItWorks": "1) Read height h (0 to 1) from a height map or a painted mask. 2) Compute m = saturate((level - h) / edge). With level 0.45 and edge 0.10, h = 0.30 gives 1, h = 0.40 gives 0.5 and h = 0.50 gives 0. 3) Multiply m by a slope factor such as saturate((up - 0.95) / 0.04), where up is the vertical component of the world-space geometric normal. 4) Blend by m: roughness toward the water value (asphalt 0.80, water 0.05 and m = 0.5 give 0.425), normal toward vertical or a ripple normal, and F0 toward 0.02. Renormalize the normal. 5) Light with the usual BRDF and supply reflections from a cubemap, SSR or a planar reflection.",
    "problemsSolved": [
      "How do I make water collect in holes and cracks when it rains in my game?",
      "How can puddles grow and dry out without modeling water meshes?",
      "How do I make asphalt reflect lights only in some spots after rain?"
    ],
    "whenToUse": [
      "Floors, streets and flat roofs in scenes with dynamic weather",
      "Shallow puddles with no visible volume or fluid interaction",
      "When the material already has a height map or a spare channel for a painted mask"
    ],
    "whenNotToUse": [
      "Deep water with bottom refraction, waves or buoyancy",
      "Water running down walls and ramps, which needs animated drops and streaks",
      "Distant cameras or styles without reflections, where darkening the material is enough"
    ],
    "advantages": [
      "A single level parameter animates filling and drying",
      "Costs a few instructions and reuses the material BRDF",
      "Needs no extra geometry or transparency"
    ],
    "limitations": [
      "The mask does not conserve volume or know where water drains",
      "Measuring slope with the normal-mapped normal breaks puddles into speckles; use the world-space geometric normal",
      "SSR misses anything off screen and needs a fallback such as a reflection probe",
      "Height from a tiled texture repeats the same puddle shape; add world-scale variation"
    ],
    "applications": [
      "Neon-lit night streets in urban games",
      "Dynamic weather in open worlds",
      "Wet tracks in racing games",
      "Architectural visualization of rainy exteriors"
    ],
    "aiBasicPrompt": "Add rain puddles to the ground material. Inputs: height map, water level (0 to 1) and world-space geometric normal. Inside puddles use roughness 0.05, a flat normal and F0 0.02. Acceptance: at level 0 nothing changes and ramps collect no water.",
    "aiAdvancedPrompt": "Implement puddles in the existing PBR shader. Inputs: height h, level L, edge width b, slope thresholds, base roughness and F0. Mask m = saturate((L - h) / b) times a slope factor from the world-space geometric normal. Using m, blend roughness toward 0.05, F0 toward 0.02 and the normal toward vertical, then renormalize. Keep albedo wetness on a separate parameter. Reflections come from the environment map already in use. Output: code plus a debug view of m. Test: L = 0.45, b = 0.1 and h = 0.4 on a flat floor give m = 0.5.",
    "aiCaveats": [
      "Check that the height map stores 0 at the bottom of cracks; invert it if it is a depth map",
      "Check the scene up axis (Y in Three.js, Z in Unreal) before the slope test",
      "Do not set water F0 through metalness; adjust the material F0 or IOR",
      "If your material uses roughness and the source code uses gloss or smoothness, invert the blend"
    ]
  },
  "snow-accumulation": {
    "summary": "Covers the upward-facing parts of a material with snow, using the world-space normal and, when needed, exposure to the sky.",
    "technicalExplanation": "The snow mask comes from two factors. Inclination measures how much the surface faces up: d = dot(N, U), with N and U normalized and in the same space (usually world space). Exposure e, from 0 to 1, says whether the sky is visible from that point. A common form is mask = smoothstep(a, b, d) * e, which then blends color, roughness and normal between the base and the snow. Ohlsson and Seipel (2004) multiply exposure, obtained with a technique similar to shadow mapping, by an inclination term equal to cos θ plus noise. The normal alone knows nothing about what is overhead, so the ground under a roof would get snow too. The inclination term costs one dot product per fragment.",
    "howItWorks": "1. Bring the normal (with or without the normal map) into world space. 2. Compute d = dot(N, U). A 45° ramp gives d ≈ 0.707. 3. Apply smoothstep(0.5, 0.8, d): t ≈ 0.69 and the mask ≈ 0.77. A wall (d = 0) stays bare. 4. Add a little noise to d to break up the edge. 5. Multiply by exposure: with e = 0.5 the mask drops to ≈ 0.39. 6. Blend the material parameters. 7. Optionally, displace vertices in proportion to the mask to give the snow thickness.",
    "problemsSolved": [
      "How do I make a scene snowy without painting a new texture for every object?",
      "How do I keep snow on top of rocks and roofs and off the walls?",
      "How can the cover build up gradually as the weather changes?"
    ],
    "whenToUse": [
      "Scenes with dynamic weather, where coverage changes at runtime.",
      "Many assets that need snow without unique textures.",
      "Objects that rotate or get repositioned and must keep snow facing up."
    ],
    "whenNotToUse": [
      "Snow that must keep footprints or tire tracks, which calls for a persistent deformation map.",
      "Snowdrifts with their own volume and silhouette, which work better modeled or simulated.",
      "Scenes where winter is permanent and the snow can simply be painted into the textures."
    ],
    "advantages": [
      "Works on any mesh with normals, with no dedicated UVs for the snow.",
      "A single global parameter controls the amount of snow.",
      "The inclination term is cheap per fragment."
    ],
    "limitations": [
      "Without an exposure term, snow shows up under awnings and bridges and inside houses.",
      "The mask only changes shading. The silhouette stays the same without geometry displacement.",
      "Displacing meshes with hard edges or duplicated vertices opens cracks.",
      "With a top-down occlusion map, its resolution limits the edge and causes aliasing."
    ],
    "applications": [
      "Season and weather systems in games.",
      "Mountains and terrain with slope-dependent snow.",
      "Architectural visualization of winter scenes.",
      "Variation for reused props in snowy levels."
    ],
    "aiBasicPrompt": "Add snow to this material. Build the mask from dot(world-space normal, up vector), soften it with smoothstep and blend color and roughness. Expose a 0 to 1 amount parameter. Check that vertical walls stay free of snow.",
    "aiAdvancedPrompt": "Implement snow accumulation in the existing PBR shader. Inputs: world-space normal (geometric and normal-mapped), world position, amount from 0 to 1, thresholds a and b, noise scale in world units. Mask = smoothstep(a, b, dot(N, U) + noise) * exposure * amount. Exposure comes from a top-down orthographic depth map, with a bias and several samples. Blend albedo, roughness and normal. Output: a debug mode that shows the mask. Criteria: amount 0 leaves the image unchanged; rotating the object keeps snow on top; no snow appears under a roof.",
    "aiCaveats": [
      "Mixing a view-space or object-space normal with a world up vector makes the snow move with the camera or rotate with the object.",
      "The up axis is Y in some engines and Z in others. Check before hardcoding the vector.",
      "With non-uniform scale, transform the normal by the inverse transpose and renormalize.",
      "Noise sampled in UV space changes size from object to object. Use world position."
    ]
  },
  "moss-age-layers": {
    "summary": "A material layer that covers a surface in moss based on moisture, slope, occlusion and age, driving color, roughness, normal and height from one mask.",
    "technicalExplanation": "It is a material blend driven by a mask c in [0,1] built from local signals. A simple model: up = smoothstep(0.3, 0.9, n.y), with n in world space; shelter = max(up, 1 - AO), where AO = 1 means exposed; g = moisture × shelter × age; c = smoothstep(0, 0.2, g - 0.8 × noise). Each channel is interpolated: out = lerp(base, moss, c). Invariants: zero age or moisture gives c = 0, and c never drops as age rises. Nothing biological is simulated: age is an art parameter with no time unit. The per-pixel cost comes mainly from the extra moss texture and noise samples.",
    "howItWorks": "1. Read the world-space geometric normal, the AO and a moisture map or value. 2. Compute up and shelter. 3. Multiply by moisture and age. 4. Subtract noise to break the edge into patches. 5. Blend color, roughness and normal by c and add c × thickness to height. Example: n.y = 0.6 gives up = 0.5; AO = 0.4 gives shelter 0.6; with moisture 0.8 and age 0.75, g = 0.36. With noise 0.35, g - 0.28 = 0.08 and c ≈ 0.352.",
    "problemsSolved": [
      "How do I get moss on the tops and crevices of rocks and ruins without painting every object by hand?",
      "How do I age a whole scene with a single control?"
    ],
    "whenToUse": [
      "Many reused assets need to look exposed to the same environment.",
      "Moss should react to the object's rotation and position in the scene.",
      "Age or moisture changes at runtime or between level variants."
    ],
    "whenNotToUse": [
      "Moss is seen up close and needs a fluffy silhouette; use geometry or cards.",
      "Art direction decides where each patch goes; use vertex painting or decals."
    ],
    "advantages": [
      "Reuses the base material and adapts coverage to each instance.",
      "One age or moisture parameter changes many objects at once.",
      "The same mask keeps color, roughness, normal and height consistent."
    ],
    "limitations": [
      "An up-facing normal rule does not know about a roof overhead: moss shows up in dry covered areas unless a shelter or moisture mask stops it.",
      "Screen-space AO changes with the camera and makes moss appear and vanish; the mask needs baked AO.",
      "Adding height in shading leaves the silhouette unchanged; that requires geometric displacement.",
      "Each layer adds texture samples, and triplanar projection triples them."
    ],
    "applications": [
      "Rocks and cliffs in game terrain.",
      "Ruins, walls and statues in abandoned environments.",
      "Fallen logs and roots in forests.",
      "Variation across modular architecture assets."
    ],
    "aiBasicPrompt": "Add a moss layer to my PBR material. Inputs: world normal, baked AO, moisture and age in [0,1]. Outputs: color, roughness and normal blended by a mask. Acceptance: at age 0 the result is identical to the original material.",
    "aiAdvancedPrompt": "Implement procedural moss in my PBR shader. Inputs: world-space geometric normal, baked AO (1 = exposed), moisture map, age in [0,1], world-space noise and moss textures. Compute up = smoothstep(0.3, 0.9, n.y), shelter = max(up, 1 - AO), g = moisture × shelter × age and c = smoothstep(0, 0.2, g - 0.8 × noise). Blend albedo and roughness in linear space by c and renormalize the normal. Expose slope limits, noise scale and edge width. Show the mask in a debug view and check that age 0 gives c = 0 and that c never drops as age rises.",
    "aiCaveats": [
      "Confirm the scene's up axis: in Z-up projects use n.z instead of n.y.",
      "Do not use a tangent-space or object-space normal for the mask; moss would follow the object's rotation.",
      "Check whether the map stores AO or inverted occlusion before using 1 - AO.",
      "Treat the color texture as sRGB and AO, roughness and moisture as linear data."
    ]
  },
  "procedural-materials": {
    "summary": "Materials whose color, roughness, relief and other maps come from parameterized functions and node graphs instead of relying only on painted or photographed images.",
    "technicalExplanation": "A procedural material is a function: it takes coordinates (UV or 3D position), a seed and parameters, and returns PBR channels. The same input gives the same output. Common building blocks are noise (Perlin, Worley), geometric patterns, ramps and blend operations. A good graph computes a shared mask or height and derives color, roughness and normal from it, so the channels agree. There are two ways to use it: bake the result into textures (fixed memory and lookup cost) or evaluate it in the shader per pixel (almost no texture memory, GPU cost proportional to pixels × octaves). No image border exists, but numeric precision and the noise period limit the usable area.",
    "howItWorks": "1. Pick coordinates and scale. 2. Sum noise octaves (fBm), doubling frequency and halving amplitude. With three samples 0.6, 0.4 and 0.8 and weights 0.5, 0.25 and 0.125, the sum is 0.5; divided by 0.875 it gives n ≈ 0.571. 3. Use n as a mask: roughness between 0.3 and 0.9 becomes 0.3 + 0.6 × 0.571 ≈ 0.643. 4. Derive color through a ramp and the normal from the height variation. 5. Drop octaves finer than the pixel to avoid aliasing. 6. Bake to textures or evaluate in the shader.",
    "problemsSolved": [
      "How do I make many versions of rust, stone or wood without painting each texture?",
      "How do I cover a large surface without the same image visibly repeating?",
      "How do I change the wear or scale of a material without redoing the maps?"
    ],
    "whenToUse": [
      "Material families that vary by parameters or seed.",
      "Natural or regular surfaces such as stone, concrete, worn metal and brick.",
      "When output resolution or texture memory budget may still change."
    ],
    "whenNotToUse": [
      "Specific authored content such as a face, a label or a mural.",
      "A heavy shader on a weak GPU when the maps can be baked.",
      "When a photographic reference must be matched faithfully."
    ],
    "advantages": [
      "Non-destructive editing through parameters.",
      "Reproducible variations from a seed.",
      "One graph exports several resolutions."
    ],
    "limitations": [
      "Frequencies above one cycle per two pixels shimmer; mipmaps do not protect math done in the shader.",
      "Large coordinates in 32-bit float lose precision and the pattern turns blocky.",
      "Seams appear if the noise is not periodic and the baked result is tiled.",
      "Evaluated in real time, every octave and layer adds per-pixel cost."
    ],
    "applications": [
      "Material libraries for games and architecture.",
      "Large-scale terrain and rock.",
      "Mask-driven wear, dirt and rust.",
      "Product configurators with adjustable finishes."
    ],
    "aiBasicPrompt": "Create a procedural stone material. Inputs: UV, seed and scale. Outputs: base color, roughness in [0,1] and height, all derived from the same 4-octave fBm. Criterion: the same seed gives identical values.",
    "aiAdvancedPrompt": "Implement a procedural rusty metal material in a shader (procedural texturing with a node material or GLSL). Inputs: object-space position in meters, seed, scale in cycles per meter, rust amount in [0,1]. Outputs: linear baseColor, metallic, roughness, height and a normal derived from height. All channels use the same rust mask. Fade octaves whose period drops below 2 pixels using screen-space derivatives. Criterion: rust 0 shows only metal, 1 only oxide, and nothing shimmers as the camera moves away.",
    "aiCaveats": [
      "Base color is color and needs the right space (sRGB in the texture, linear in math); roughness, metallic and normal are linear data.",
      "A UV pattern stretches with the UVs; a world-space pattern slides when the object moves.",
      "sin()-based hashes can differ across GPUs; prefer an integer hash when you need reproducibility.",
      "Substance graphs exported as images lose their parameters."
    ]
  }
};
