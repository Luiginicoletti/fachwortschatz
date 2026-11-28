import type { ConceptTranslationEn } from "./types";

export const CONCEPTS_EN_PART1: Record<string, ConceptTranslationEn> = {
  "poisson-disk-sampling": {
    summary:
      "Distributes samples with a minimum pairwise separation distance, avoiding both random clumping and the visible regularity of a grid.",
    technicalExplanation:
      "In a Euclidean domain, any two distinct samples must satisfy ||pi - pj|| ≥ r. Bridson's algorithm maintains an active list and tests candidates inside an annulus of radii r and 2r; a background grid with cell size r/√d accelerates neighborhood rejection. The resulting distribution exhibits blue-noise characteristics, though enforcing a minimum distance alone proves neither maximality nor spectral uniformity.",
    howItWorks:
      "Pick an initial seed, generate candidates around active points, and accept only those inside the domain that respect the exclusion radius. Remove a point from the active list once its attempts are exhausted. The example implements global rejection sampling for a bounded count: it enforces separation, but it is not Bridson's algorithm and does not guarantee filling the domain.",
    problemsSolved: [
      "How to distribute trees naturally without artificial clumping?",
      "How to prevent rocks from overlapping on a procedural terrain?",
    ],
    whenToUse: [
      "Vegetation placement requiring a minimum spacing in world units.",
      "Sample generation for meshes and points of interest without grid alignment.",
    ],
    whenNotToUse: [
      "When exactly N points are strictly required in an area incompatible with the radius.",
      "When strongly varying density requires a spatially adaptive distance metric.",
    ],
    advantages: [
      "Direct control over minimum pairwise spacing.",
      "Eliminates perceptible grid alignment artifacts.",
    ],
    limitations: [
      "The exclusion radius bounds the maximum feasible sample count.",
      "Naive rejection sampling degrades in dense domains; Bridson's algorithm requires an auxiliary grid.",
    ],
    applications: ["Vegetation distribution", "Rock and resource placement"],
    aiBasicPrompt:
      "Use Poisson Disk Sampling to solve the problem: How to distribute trees naturally without artificial clumping? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Poisson Disk Sampling in the context of vegetation distribution. Use a reproducible seed, radius in meters, and a bounded domain. Compare naive rejection sampling against Bridson's algorithm; report sample count achieved, total attempts, and minimum pairwise distance. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not label a jittered grid as Poisson disk sampling without verifying minimum separation.",
      "Do not promise an exact sample count or maximal coverage with a finite number of attempts.",
    ],
  },
  "voronoi-diagram": {
    summary:
      "Partitions a domain into cells whose points are closer to one site than to any other under a specified distance metric.",
    technicalExplanation:
      "Under the Euclidean metric, a site's cell is the intersection of the half-planes defined by the perpendicular bisectors with all other sites. In 2D its edges are line segments or rays; cells along the convex hull remain unbounded until clipped. Its combinatorial dual is the Delaunay triangulation for sites in general position; cocircular sites require explicit degeneracy handling.",
    howItWorks:
      "Assign each position the index of the nearest site. For vector geometry, construct cells clipped to a bounding domain; for a texture, compute the closest site per texel. The example rasterizes cell labels without constructing polygonal cell boundaries.",
    problemsSolved: [
      "How to partition a map into regions of influence around the nearest resource point?",
      "How to create cellular patterns for rocks and surface cracks?",
    ],
    whenToUse: [
      "Proximity-based spatial partitions.",
      "Cellular textures and territory assignment.",
    ],
    whenNotToUse: [
      "When rivers or roads must obstruct Euclidean proximity.",
      "When boundaries must follow artistic direction independent of site locations.",
    ],
    advantages: [
      "Simple geometric membership definition.",
      "Direct duality with Delaunay neighborhood connectivity.",
    ],
    limitations: [
      "Output depends strictly on the chosen metric and site placement.",
      "Robust construction must handle ties, duplicate sites, and unbounded cells.",
    ],
    applications: ["Influence maps", "Cellular textures"],
    aiBasicPrompt:
      "Use Voronoi Diagram to solve the problem: How to partition a map into regions of influence around the nearest resource point? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Voronoi Diagram in the context of influence maps. Declare the distance metric and tie-breaking rule. Clip cells to the domain and handle duplicate sites; compare raster assignment against polygonal cell construction. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not present a Voronoi partition as a physical fracture simulation.",
      "The dual is a unique triangulation only in the absence of cocircular degeneracies.",
    ],
  },
  "delaunay-triangulation": {
    summary:
      "Triangulates a point set while satisfying the empty-circumcircle condition, making it well suited for interpolating surfaces from irregular samples.",
    technicalExplanation:
      "In 2D, no site may lie strictly inside the circumcircle of any Delaunay triangle. Among all triangulations of the same point set in general position, it maximizes the minimum angle—though this does not eliminate thin triangles imposed by the input points themselves. A 2.5D triangulation computes connectivity in the XZ plane and attaches elevation to the vertices. Boundary constraints require constrained Delaunay triangulation or explicit clipping.",
    howItWorks:
      "Incremental algorithms locate the region affected by a newly inserted point and restore the Delaunay property via edge flips or cavity retriangulation. Robust libraries rely on exact or adaptive orientation and incircle predicates. The example uses Delaunator to build 2D connectivity and verifies empty circumcircles across the sample set; its didactic tolerance does not replace robust geometric predicates.",
    problemsSolved: [
      "How to construct a terrain mesh from scattered elevation measurements?",
      "How to connect points into a surface without manually authoring each triangle?",
    ],
    whenToUse: [
      "Height interpolation over irregularly distributed samples.",
      "Unconstrained planar meshes, or constrained domains using an appropriate constrained triangulator.",
    ],
    whenNotToUse: [
      "Surfaces with overhangs, caves, or multiple heights at the same XZ coordinates.",
      "When plain Delaunay connectivity must preserve roads or breaklines without additional constraints.",
    ],
    advantages: [
      "Locally verifiable criterion via the incircle test.",
      "Improves triangle angles compared to arbitrary triangulations of the same point set.",
    ],
    limitations: [
      "Poorly distributed input points still produce degenerate or skinny elements.",
      "Naive floating-point predicates fail near collinear or cocircular degeneracies.",
    ],
    applications: ["2.5D terrain reconstruction", "Spatial interpolation"],
    aiBasicPrompt:
      "Use Delaunay Triangulation to solve the problem: How to construct a terrain mesh from scattered elevation measurements? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Delaunay Triangulation in the context of 2.5D terrain reconstruction. Use Delaunator or d3-delaunay for XZ connectivity while preserving vertex indices and Y elevation. Validate winding orientation, indices, duplicate handling, and circumcircles; explain the limitations of tolerance-based checks. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not promise the elimination of all thin triangles.",
      "Do not confuse planar 2D triangulation with volumetric 3D tetrahedralization.",
    ],
  },
  "signed-distance-field": {
    summary:
      "Represents a surface as the zero level set of a function measuring the signed distance to its boundary.",
    technicalExplanation:
      "Adopting negative values inside the volume, a sphere of radius r centered at c has d(p) = ||p - c|| − r. An exact Euclidean SDF satisfies ||∇d|| = 1 wherever it is differentiable. CSG union via min and intersection via max preserve sign and surface boundaries, but do not always yield exact Euclidean distances across the entire domain. Sphere tracing requires conservative distance estimates or a known Lipschitz bound to avoid overshooting surfaces.",
    howItWorks:
      "Evaluate the function at a query point to classify interior, exterior, and proximity to the boundary. Estimate surface normals from the gradient and combine primitives for implicit modeling. The example performs sphere tracing against a sphere with normalized ray direction, hit tolerance, and step cap.",
    problemsSolved: [
      "How to represent a smooth shape without storing triangle meshes?",
      "How to compute surface proximity and normals for an implicit shape?",
    ],
    whenToUse: [
      "Procedural modeling and simple CSG boolean operations.",
      "Ray intersection queries with conservative distance bounds.",
    ],
    whenNotToUse: [
      "When arbitrary deformations invalidate the distance bound without correction.",
      "When an explicit mesh is needed for immediate export and no surface extractor is available.",
    ],
    advantages: [
      "Combines geometric primitives using simple scalar operations.",
      "Supports distance and normal queries without explicit mesh topology.",
    ],
    limitations: [
      "Non-uniform transformations require rescaling the distance bound.",
      "Evaluation cost grows with the CSG expression tree and ray-marching step count.",
    ],
    applications: ["Implicit modeling", "Surface ray marching"],
    aiBasicPrompt:
      "Use Signed Distance Field to solve the problem: How to represent a smooth shape without storing triangle meshes? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Signed Distance Field in the context of implicit modeling. Build sphere and box primitives, central-difference normals, and bounded sphere tracing. Distinguish exact SDFs, conservative distance bounds, and arbitrary scalar fields. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not treat an arbitrary density field as a safe step length for sphere tracing.",
      "Explicitly specify sign convention, scale, and ray direction normalization.",
    ],
  },
  "perlin-noise": {
    summary:
      "Continuously interpolated pseudorandom gradient noise used as a spatially coherent scalar field.",
    technicalExplanation:
      "Each lattice vertex receives a deterministic gradient vector; dot products with local offset vectors are interpolated across the cell. Improved Noise uses the fade curve fade(t) = 6t⁵ − 15t⁴ + 10t³, whose first and second derivatives vanish at the endpoints. The output is neither white noise nor an erosion simulation; implementations backed by a 256-entry permutation table typically repeat every 256 cells along each axis.",
    howItWorks:
      "Locate the enclosing lattice cell, compute dot-product contributions at its corners, and blend them using the fade curve. The example implements a 1D variant with integer hashing and no external dependencies; the noise evaluates to zero at integer coordinates.",
    problemsSolved: [
      "How to vary terrain elevation smoothly without random jumps between vertices?",
      "How to animate irregular yet continuous motion?",
    ],
    whenToUse: [
      "Coherent height, density, or displacement fields.",
      "Base building block for multi-octave fractal synthesis.",
    ],
    whenNotToUse: [
      "When statistically independent, uncorrelated sampling is required.",
      "When noise alone is expected to generate physically consistent drainage networks.",
    ],
    advantages: [
      "Deterministic local evaluation at arbitrary coordinates.",
      "Direct spatial frequency control via coordinate scaling.",
    ],
    limitations: [
      "Can expose axis-aligned grid anisotropy.",
      "Output range and normalization depend on dimension and implementation details.",
    ],
    applications: ["Heightfields", "Procedural motion"],
    aiBasicPrompt:
      "Use Perlin Noise to solve the problem: How to vary terrain elevation smoothly without random jumps between vertices? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Perlin Noise in the context of heightfields. Use genuine gradient noise, a documented seed, and world-unit scaling. Validate continuity across cell boundaries and avoid sampling exclusively at integer coordinates. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not call interpolated random lattice values Perlin noise without distinguishing value noise.",
      "Do not present a 1D variant as a full 3D Improved Noise implementation.",
    ],
  },
  "fractal-brownian-motion": {
    summary:
      "In computer graphics, sums a finite number of noise octaves with increasing frequencies and decreasing amplitudes to produce multiscale detail.",
    technicalExplanation:
      "A common synthesis form is Σ aᵢ n(fᵢp), where fᵢ₊₁ = λfᵢ and aᵢ₊₁ = gaᵢ; λ is lacunarity and g is gain. Self-similar approximations use g = λ⁻ᴴ. This finite procedural construction, conventionally called fBm in graphics, is not automatically an exact realization of the mathematical Gaussian stochastic process of the same name.",
    howItWorks:
      "Sample the same base noise across successive scales, weight each octave, and normalize by the amplitude sum when a stable output range is desired. Clamp frequencies below the available spatial resolution to prevent aliasing.",
    problemsSolved: [
      "How to combine large mountain ranges with fine surface detail in a terrain?",
      "How to control surface roughness procedurally without authoring every scale by hand?",
    ],
    whenToUse: [
      "Textures and terrains requiring detail across multiple spatial scales.",
      "Procedural cloud masks and layered material variation.",
    ],
    whenNotToUse: [
      "When mass conservation or hydrologically consistent watersheds are required.",
      "When the highest octave frequency exceeds the mesh or pixel sampling resolution.",
    ],
    advantages: [
      "Independent parameters for frequency progression and amplitude decay.",
      "Evaluation cost scales linearly with octave count.",
    ],
    limitations: [
      "Excessive octaves increase evaluation cost and introduce aliasing.",
      "Self-similarity does not reproduce all real geological structures.",
    ],
    applications: ["Multiscale terrain synthesis", "Procedural clouds"],
    aiBasicPrompt:
      "Use Fractal Brownian Motion to solve the problem: How to combine large mountain ranges with fine surface detail in a terrain? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Fractal Brownian Motion in the context of multiscale terrain synthesis. Expose octaves, lacunarity, gain, and base scale. Normalize explicitly and attenuate high octaves according to pixel footprint or mesh spacing; compare spectrum and evaluation time. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not conflate finite procedural octave synthesis with an exact stochastic fBm process.",
      "Dividing by the sum of amplitudes only bounds the output if the base noise has a known bounded amplitude.",
    ],
  },
  "domain-warping": {
    summary:
      "Distorts the input coordinates of a procedural field using another field, producing curved, less axis-aligned structures.",
    technicalExplanation:
      "Composing f(p + Aq(p)) deforms the input domain, whereas adding Aq(p) to the output merely shifts values. The displacement field q needs weakly correlated components to offset each axis independently. The derivative of the composition involves the Jacobian of q; large amplitudes can fold the domain and amplify spatial frequencies, causing aliasing and invalidating SDF distance bounds.",
    howItWorks:
      "Evaluate two or three offset fields, assemble a displacement vector, and sample the target field at the warped coordinates. The example uses periodic analytical functions to isolate the coordinate composition.",
    problemsSolved: [
      "How to reduce visible grid artifacts in procedural textures?",
      "How to form curved marble veins from continuous scalar fields?",
    ],
    whenToUse: [
      "Veins, cloud patterns, and organic biome transitions.",
      "Artistic transformation of base noise fields.",
    ],
    whenNotToUse: [
      "When a deformation must preserve Euclidean distances or volume.",
      "Inside SDFs used for sphere tracing without bounding the derivative norm.",
    ],
    advantages: [
      "Produces intricate patterns from simple base fields.",
      "Offers separate controls for warp scale and displacement strength.",
    ],
    limitations: [
      "Multiplies the number of underlying field evaluations.",
      "Excessive warp strength creates domain folding and undersampled high frequencies.",
    ],
    applications: ["Procedural marble", "Terrain masks"],
    aiBasicPrompt:
      "Use Domain Warping to solve the problem: How to reduce visible grid artifacts in procedural textures? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Domain Warping in the context of procedural marble. Clearly separate coordinate-domain warping from additive output mixing. Expose scale and strength, use decorrelated fields per axis, and estimate post-composition aliasing. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not treat a domain-warped SDF as an exact distance field.",
      "Do not reuse the same scalar offset for all axes without acknowledging directional correlation.",
    ],
  },
  "hydraulic-erosion": {
    summary:
      "Models sediment removal, transport, and deposition by flowing water to carve channels and valleys into heightfields.",
    technicalExplanation:
      "Grid-based models track terrain height, water depth, outflow flux, and suspended sediment per cell; droplet-based models trace particle paths with an approximate transport capacity. Erosion must remove material from the terrain bed and add it to suspended sediment; deposition performs the reverse transfer. Boundary fluxes and evaporation require explicit mass accounting. These simplified visual models are not calibrated geotechnical solvers.",
    howItWorks:
      "Inject rainfall, compute gradient-driven transport, cap erosion by available bed material, and deposit sediment when carrying capacity drops. Editorial note (under validation): selecting and reproducing a reference solver with mass-balance and boundary checks is pending; no validated code example is included in this entry yet.",
    problemsSolved: [
      "How to carve realistic drainage channels beyond noise-generated terrain relief?",
      "How to accumulate sediment in low-energy flow regions?",
    ],
    whenToUse: [
      "Offline preprocessing of terrains with valleys and alluvial deposits.",
      "Landscape generation with controllable visual flow parameters.",
    ],
    whenNotToUse: [
      "Geological hazard prediction without physical calibration and validation.",
      "Real-time updates of large terrains without a measured compute budget.",
    ],
    advantages: [
      "Couples terrain micro-relief directly to surface flow paths.",
      "Produces directional drainage structures absent from standalone noise.",
    ],
    limitations: [
      "Sensitive to spatial grid spacing, timestep, and boundary conditions.",
      "Numerical calibration and reference comparison for the code example remain pending.",
    ],
    applications: ["Procedural terrain sculpting", "Visual drainage studies"],
    aiBasicPrompt:
      "Use Hydraulic Erosion to solve the problem: How to carve realistic drainage channels beyond noise-generated terrain relief? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Hydraulic Erosion in the context of procedural terrain sculpting. Explicitly choose a droplet-based or grid-based formulation, track water and soil mass balance, and document boundary conditions. Deliver regression tests for conservation, numerical stability, and scale; flag that this entry is currently under validation. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not substitute visual plausibility for physical calibration.",
      "Do not mask mass loss with arbitrary height clamping.",
    ],
  },
  "fresnel-effect": {
    summary:
      "The fraction of light reflected at an interface depends on the angle of incidence, optical refractive indices, and polarization.",
    technicalExplanation:
      "For non-absorbing dielectrics at normal incidence, F0 = ((n1 − n2)/(n1 + n2))². Schlick's approximation, F = F0 + (1 − F0)(1 − cosθ)⁵, is widely used in real-time BRDFs. In microfacet models, θ is measured against the microfacet normal, typically represented by the halfway vector. Conductors (metals) require spectral reflectance and complex refractive indices; an artistic rim light is not a general solution to the Fresnel equations.",
    howItWorks:
      "Compute F0 for the pair of media and evaluate angular reflectance. On a smooth interface viewed by the camera, cosθ can come from N·V; combine reflection and transmission with energy conservation rather than adding arbitrary glow.",
    problemsSolved: [
      "How to make water reflect more strongly at grazing viewing angles?",
      "How to differentiate head-on transparency from oblique reflections on glass?",
    ],
    whenToUse: [
      "Water, glass, and microfacet-based PBR materials.",
      "Approximate energy split between reflected and transmitted light.",
    ],
    whenNotToUse: [
      "As a standalone replacement for a complete material shading model.",
      "Scalar Schlick reflectance for colored metals without proper spectral or RGB F0 parametrization.",
    ],
    advantages: [
      "Inexpensive angular reflectance approximation.",
      "F0 ties visual appearance directly to physical refractive indices.",
    ],
    limitations: [
      "Schlick's approximation does not cover full polarization or total internal reflection.",
      "Macro surface normal and microfacet normal are not interchangeable across all BRDF terms.",
    ],
    applications: ["Water surfaces", "Glass and clearcoat finishes"],
    aiBasicPrompt:
      "Use Fresnel Effect to solve the problem: How to make water reflect more strongly at grazing viewing angles? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Fresnel Effect in the context of water surfaces. Declare indices of refraction and evaluate Schlick's approximation with normalized vectors. Specify whether the cosine term is N·V for a smooth interface or V·H for microfacets; verify angular bounds and energy balance. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not add a second Fresnel term when the PBR material already computes it.",
      "Do not call an emissive rim-light outline a physically accurate Fresnel reflection.",
    ],
  },
  "triplanar-mapping": {
    summary:
      "Blends texture projections across three orthogonal planes weighted by surface orientation to reduce reliance on UV unwrapping.",
    technicalExplanation:
      "Projections sample the yz, xz, and xy coordinate pairs with weights proportional to |Nx|ᵖ, |Ny|ᵖ, and |Nz|ᵖ normalized by their sum, where p controls transition sharpness. Position and normal must reside in the same coordinate space; world-space coordinates maintain consistent scale across objects but cause textures to swim on moving meshes. Tangent-space normal maps require basis reorientation before blending.",
    howItWorks:
      "Sample the texture along all three orthogonal plane projections and blend the results using normalized normal weights. The example evaluates an analytical checkerboard pattern against a valid normal to demonstrate the blending logic without requiring a GPU.",
    problemsSolved: [
      "How to texture steep terrain cliffs without stretching UVs?",
      "How to preserve consistent texel scale on runtime-generated meshes?",
    ],
    whenToUse: [
      "Terrains, cliffs, and rocks where clean UV unwrapping is impractical.",
      "Procedural materials requiring consistent world-space scale.",
    ],
    whenNotToUse: [
      "Logos or artwork that require exact UV placement and orientation.",
      "Moving or deforming meshes where world-space projection would visibly slide.",
    ],
    advantages: [
      "Eliminates manual UV unwrapping in many procedural workflows.",
      "Prevents severe stretching caused by a single planar projection.",
    ],
    limitations: [
      "Typically requires three texture fetches per material map.",
      "Can blur diagonal transitions and requires specialized blending for normal maps.",
    ],
    applications: ["Terrain texturing", "Procedural rocks"],
    aiBasicPrompt:
      "Use Triplanar Mapping to solve the problem: How to texture steep terrain cliffs without stretching UVs? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Triplanar Mapping in the context of terrain texturing. Keep position and normal in the same coordinate space with physical scaling and normalized blend weights. Compare object-space vs. world-space projection; if using normal maps, reorient each sample before blending. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not naively average tangent-space normals sampled from three different projection bases.",
      "Triplanar projection does not eliminate visible texture tiling.",
    ],
  },
  "parallax-mapping": {
    summary:
      "Offsets texture coordinates according to the view direction and a height map to convey surface relief without modifying mesh geometry.",
    technicalExplanation:
      "In a single-layer approximation, the UV offset is proportional to Vxy/Vz in tangent space multiplied by the sampled height. The sign depends on whether the map encodes height or depth. Unlike geometric displacement, it alters neither silhouettes nor collisions, and dividing by Vz becomes ill-conditioned at grazing angles. Parallax Occlusion Mapping (POM) adds layered ray marching and intersection refinement at higher shader cost.",
    howItWorks:
      "Construct the tangent-space basis (TBN), transform the view vector into tangent space, and offset UVs with a bounded depth scale. The example fixes a positive-inward depth convention and clamps the Vz denominator; it does not implement self-occlusion.",
    problemsSolved: [
      "How to convey relief on brick walls without adding extra polygons?",
      "How to add apparent depth to grooves on a flat surface?",
    ],
    whenToUse: [
      "Fine surface relief on predominantly flat geometry.",
      "Materials where silhouette changes are unnecessary.",
    ],
    whenNotToUse: [
      "Rocks viewed in profile or relief that must participate in physical collisions.",
      "Grazing viewing angles with large height amplitudes and no artifact mitigation.",
    ],
    advantages: [
      "Adds convincing apparent depth at low geometric cost.",
      "Reuses existing height or displacement maps.",
    ],
    limitations: [
      "Does not alter true geometry, shadow silhouettes, or collision shapes.",
      "Can sample outside the valid UV domain and distort heavily at grazing angles.",
    ],
    applications: ["Brick walls", "Grooves and paved surfaces"],
    aiBasicPrompt:
      "Use Parallax Mapping to solve the problem: How to convey relief on brick walls without adding extra polygons? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Parallax Mapping in the context of brick walls. Declare the height/depth sign convention and the TBN basis. Deliver single-layer offset mapping first, then compare it with POM using an explicit layer budget, UV bounds handling, and grazing-angle safeguards. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not promise silhouette modification or geometric collision accuracy.",
      "Do not call single-sample offset mapping Parallax Occlusion Mapping.",
    ],
  },
  "vertex-shader": {
    summary:
      "Programmable GPU pipeline stage that computes clip-space vertex positions and attributes to be interpolated for rasterization.",
    technicalExplanation:
      "Under a standard transform, p_clip = P · V · M · p_local. The perspective divide by w happens after the vertex stage and must not be applied prematurely in a way that breaks clipping. Deforming positions without updating normals produces inconsistent lighting; GPU-only deformation leaves CPU bounding volumes and raycast queries stale. A fragment shader processes candidate fragments rather than strictly one invocation per final pixel.",
    howItWorks:
      "Read vertex attributes, apply deformation in a declared coordinate space, and project into clip space. The example builds a complete WebGL ShaderMaterial with a Y-axis wave, analytical normals, and output color-space/tone-mapping transforms. Construction runs headlessly; compiling and viewing the output requires a WebGLRenderer context and a sufficiently subdivided mesh.",
    problemsSolved: [
      "How to animate surface waves without re-uploading every vertex from the CPU each frame?",
      "How to preserve coherent lighting normals while deforming a surface?",
    ],
    whenToUse: [
      "Wind sway in foliage and animated mesh waves.",
      "Per-vertex spatial transformations and attribute computation.",
    ],
    whenNotToUse: [
      "Generating new mesh topology in a stage that only processes existing vertices.",
      "When CPU systems require the deformed geometry and no matching CPU evaluation exists.",
    ],
    advantages: [
      "Parallelizes vertex transformations across GPU cores.",
      "Avoids per-frame CPU-to-GPU vertex buffer uploads.",
    ],
    limitations: [
      "Deformation fidelity is bounded by mesh tessellation.",
      "Requires keeping normals, bounding volumes, and CPU queries synchronized when needed.",
    ],
    applications: ["Surface deformation", "Vegetation wind animation"],
    aiBasicPrompt:
      "Use Vertex Shader to solve the problem: How to animate surface waves without re-uploading every vertex from the CPU each frame? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Vertex Shader in the context of surface deformation. Explicitly declare local, world, view, and clip spaces; provide a testable mathematical core first, then integrate it in GLSL or WGSL. Update normals and expand bounding volumes for the maximum displacement amplitude. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "GLSL ShaderMaterial belongs to WebGLRenderer; do not assume direct compatibility with WebGPURenderer.",
      "Deforming vertices in a shader does not automatically update CPU physics colliders.",
    ],
  },
  "image-based-lighting": {
    summary:
      "Estimates incident lighting from all directions using a radiometric environment representation, typically an HDR image.",
    technicalExplanation:
      "The rendering equation integrates incident radiance times the BRDF and cosine factor over the hemisphere. IBL uses a directional environment map to approximate that incident radiance. Prefiltering by roughness (PMREM) and a split-sum specular integration LUT make real-time evaluation practical. A distant environment map contains no local parallax and cannot resolve local geometric occlusion; assigning a scene background alone does not automatically light PBR materials.",
    howItWorks:
      "Convert the environment into a sampleable format, prefilter it for the target BRDF, and bind it to the scene's lighting pipeline. The example integrates hemispherical diffuse irradiance via solid-angle quadrature for a uniform radiance environment, verifying E = πL.",
    problemsSolved: [
      "How to produce coherent studio reflections on bare metal and clearcoat?",
      "How to light a 3D object using radiometric data from an HDR panorama?",
    ],
    whenToUse: [
      "Product visualization lit by a distant environment.",
      "Ambient illumination and reflections on PBR materials.",
    ],
    whenNotToUse: [
      "When accurate reflection parallax of nearby objects is required.",
      "As a replacement for local contact shadows.",
    ],
    advantages: [
      "Encodes complex multi-directional lighting in a single image asset.",
      "Prefiltering amortizes hemispherical integration per pixel.",
    ],
    limitations: [
      "Distant environment maps ignore spatial variation across the scene.",
      "Misoriented or improperly exposed HDRIs distort material appearance.",
    ],
    applications: ["Product lighting", "HDR environments"],
    aiBasicPrompt:
      "Use Image-Based Lighting to solve the problem: How to produce coherent studio reflections on bare metal and clearcoat? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Image-Based Lighting in the context of product lighting. Use linear HDR radiance, explicit orientation, and PMREM matching the active renderer. Verify a uniform environment against E = πL and keep scene background, IBL lighting, and local shadows distinct. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not apply gamma encoding to linear radiance data prior to integration.",
      "Environment prefiltering must match the specular BRDF model in use.",
    ],
  },
  "tone-mapping": {
    summary:
      "Compresses high-dynamic-range scene luminance into a display's output gamut while preserving a controlled visual appearance.",
    technicalExplanation:
      "Exposure scales scene-linear radiance values prior to the tonal curve. A simple Reinhard operator maps x / (1 + x), keeping all non-negative inputs below 1. Tone mapping and the display output transfer function (such as sRGB encoding) are distinct pipeline stages; applying either twice crushes contrast or shifts color. Per-channel tone curves can alter saturation and hue.",
    howItWorks:
      "Accumulate lighting in linear working space, apply exposure and a chosen tone-mapping operator, and encode to the output display color space exactly once. The example applies per-channel Reinhard followed by explicit sRGB transfer, without conflating it with an ACES pipeline.",
    problemsSolved: [
      "How to display intense specular highlights without clipping them all to flat white?",
      "How to adjust scene exposure while preserving midtone detail?",
    ],
    whenToUse: [
      "Rendering HDR scenes for SDR displays.",
      "Comparing exposures and controlling highlight roll-off.",
    ],
    whenNotToUse: [
      "On non-color data textures such as normal, depth, or roughness maps.",
      "On an already tone-mapped image without knowing its color space.",
    ],
    advantages: [
      "Compresses wide dynamic ranges gracefully.",
      "Provides consistent exposure control across scenes.",
    ],
    limitations: [
      "Cannot recover detail that has already clipped prior to tone mapping.",
      "Different operators noticeably shift contrast and perceived material reflectance.",
    ],
    applications: ["HDR scene presentation", "Post-processing pipelines"],
    aiBasicPrompt:
      "Use Tone Mapping to solve the problem: How to display intense specular highlights without clipping them all to flat white? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Tone Mapping in the context of HDR scene presentation. Declare scene-linear and output color spaces, apply exposure before the curve, and perform the output transfer exactly once. Test black, middle gray, and bright highlights, identifying the curve by its actual name. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Tone mapping is not gamma correction.",
      "An approximate filmic curve is not equivalent to the full ACES color pipeline.",
    ],
  },
  "screen-space-reflections": {
    summary:
      "Reconstructs reflections by marching reflected rays against the depth and color buffers of the currently rendered frame.",
    technicalExplanation:
      "The reconstructed surface position and normal define a reflected ray that is projected into screen space and compared against scene depth. Assumed surface thickness and ray step size govern light leaks versus missed intersections. Because the technique only sees geometry present in screen buffers, it cannot reflect off-screen objects or surfaces hidden behind the frontmost depth layer. Temporal reprojection reduces noise but can introduce ghosting.",
    howItWorks:
      "Render depth, normals, and scene color, march the reflected ray in the chosen space, and blend the result by confidence with an environment fallback. Editorial note (under validation): validating a full pass with depth reconstruction, viewport resize, and camera motion is pending; no approved executable example is available yet.",
    problemsSolved: [
      "How to reflect dynamic on-screen objects without full ray tracing?",
      "How to enhance floor reflections by reusing already rendered buffers?",
    ],
    whenToUse: [
      "Supplemental local reflections paired with an environment fallback.",
      "Smooth surfaces where screen-space visibility limits are acceptable.",
    ],
    whenNotToUse: [
      "Mirrors that must display off-screen or behind-camera scenery.",
      "As the sole reflection source across varied camera framings.",
    ],
    advantages: [
      "Reuses existing G-buffer and frame color data.",
      "Captures dynamic scene objects visible within the viewport.",
    ],
    limitations: [
      "Lacks information for off-screen or occluded geometry.",
      "Temporal stability and visual validation of the reference pass remain pending.",
    ],
    applications: ["Floor reflections", "Real-time water surfaces"],
    aiBasicPrompt:
      "Use Screen Space Reflections to solve the problem: How to reflect dynamic on-screen objects without full ray tracing? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Screen Space Reflections in the context of floor reflections. Reconstruct positions using the actual depth buffer convention, enforce explicit thickness and step budgets, and blend smoothly into an IBL fallback. Test off-screen edges, disocclusion, and camera motion; keep the editorial status marked as under validation. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not fabricate geometry absent from the rendered screen buffers.",
      "Do not present WebGL's SSRPass as a universal pass for WebGPU.",
    ],
  },
  "path-tracing": {
    summary:
      "Estimates light transport by integrating stochastic scattering paths between the camera, surfaces, and light emitters.",
    technicalExplanation:
      "Each sample contributes radiance weighted by BSDF evaluations, cosine factors, and sampling probability density functions (PDFs). Direct light sampling and multiple importance sampling (MIS) reduce variance. Russian roulette with proper reweighting terminates paths without introducing truncation bias. Fixed bounce limits, firefly clamping, and denoising can all introduce bias, so describing every path tracer as strictly unbiased is inaccurate.",
    howItWorks:
      "Trace camera rays, intersect scene geometry, accumulate emission, and sample subsequent scattering events from the BSDF. Accumulate linear samples over time and monitor convergence error. Editorial note (under validation): reproducing a minimal integrator with an area emitter and verifying convergence is pending before publishing code.",
    problemsSolved: [
      "How to capture indirect multi-bounce reflections without baking illumination?",
      "How to generate a ground-truth reference image to evaluate real-time approximations?",
    ],
    whenToUse: [
      "Reference rendering and progressive interactive visualization.",
      "Scenes where physically faithful light transport outweighs initial Monte Carlo noise.",
    ],
    whenNotToUse: [
      "Strict low-latency frame budgets on hardware lacking sufficient ray throughput.",
      "When no strategy exists for sample accumulation and camera-change resets.",
    ],
    advantages: [
      "Unifies diverse light-transport phenomena within a single integrator.",
      "Sampling error can be systematically analyzed via variance and convergence.",
    ],
    limitations: [
      "Monte Carlo noise decreases slowly, typically proportional to 1/√N samples.",
      "The reference integrator and quantitative convergence test for this entry remain pending.",
    ],
    applications: ["Reference rendering", "Progressive visualization"],
    aiBasicPrompt:
      "Use Path Tracing to solve the problem: How to capture indirect multi-bounce reflections without baking illumination? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Path Tracing in the context of reference rendering. Include linear sample accumulation, explicit PDFs, direct light sampling, and properly reweighted Russian roulette. Compare mean and variance on a simple test scene, explicitly documenting bounce cutoffs, clamps, and bias sources. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not claim an estimator is unbiased when using firefly clamping or a hard bounce cap.",
      "Sample accumulation must reset whenever the camera or scene state changes.",
    ],
  },
  "spring-damper-system": {
    summary:
      "Combines a restoring force proportional to displacement with energy dissipation proportional to relative velocity.",
    technicalExplanation:
      "For a single degree of freedom, m x'' + c x' + k x = F_external, with stiffness k in N/m and damping c in N·s/m. The damping ratio is ζ = c / (2√(km)); values below, equal to, or above 1 correspond to underdamped, critically damped, and overdamped regimes. High stiffness introduces short characteristic time scales, requiring substeps or an appropriate integrator. Real vehicle suspensions also involve travel limits, preload, and unilateral ground contact forces.",
    howItWorks:
      "Measure displacement from rest and relative velocity, compute −kx − cv, and integrate with a fixed timestep dt. The example simulates gravity-free oscillation about equilibrium; semi-implicit Euler is stable here only for the chosen parameters and dt.",
    problemsSolved: [
      "How to make a suspension oscillate and dissipate energy after an impact?",
      "How to smooth camera motion without frame-rate-dependent interpolation?",
    ],
    whenToUse: [
      "Simplified vehicle suspension and secondary motion.",
      "Cameras and UI motion requiring physically parametrized response.",
    ],
    whenNotToUse: [
      "Arbitrarily stiff springs integrated with large timesteps.",
      "Structural engineering predictions without validated constitutive models and integrators.",
    ],
    advantages: [
      "Parameters carry clear physical meaning in SI units.",
      "Natural frequency and damping behavior can be tuned independently.",
    ],
    limitations: [
      "Inadequate numerical integration injects artificial energy and destabilizes.",
      "A linear spring does not automatically model bump stops or nonlinear damping.",
    ],
    applications: ["Vehicle suspension", "Secondary motion"],
    aiBasicPrompt:
      "Use Spring-Damper System to solve the problem: How to make a suspension oscillate and dissipate energy after an impact? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Spring-Damper System in the context of vehicle suspension. Declare sprung mass, travel limits, k, c, dt, and SI units. Model bump stops and unilateral contact force separately, and compare total energy and step response across multiple dt values. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not use absolute chassis velocity for damping when the ground itself is moving.",
      "Numerical stiffness does not disappear merely by using a fixed timestep.",
    ],
  },
  "rigid-body-dynamics": {
    summary:
      "Describes the translation and rotation of non-deforming solids under forces, torques, and contact constraints.",
    technicalExplanation:
      "Translation obeys F = ma; general 3D rotation involves the inertia tensor and includes the gyroscopic term ω × Iω when expressed in the body frame. Impulses alter linear and angular momentum instantaneously. Mass, center of mass, and inertia distribution are distinct physical properties. A visual mesh is not a physics collider, and iterative contact solvers enforce constraints only approximately within a finite iteration budget.",
    howItWorks:
      "Accumulate forces and torques, integrate linear and angular velocities and poses, detect contacts, and resolve impulses or constraints. The example reduces the problem to a planar rigid body receiving an eccentric impulse to demonstrate linear and angular momentum changes without building a full physics engine.",
    problemsSolved: [
      "How to make a crate tip over when struck off-center?",
      "How to distinguish a heavy object from one with high rotational inertia?",
    ],
    whenToUse: [
      "Vehicles, projectiles, and interactive solid objects.",
      "Collisions where elastic or plastic deformation is negligible.",
    ],
    whenNotToUse: [
      "Cloth, soft bodies, or plastic deformation as the primary physical effect.",
      "When collision geometry cannot be adequately approximated by the chosen physics engine.",
    ],
    advantages: [
      "Compact state with few degrees of freedom per body.",
      "Mature engines provide contact resolution, joints, and sleeping.",
    ],
    limitations: [
      "Discrete contact and friction models are approximations.",
      "Extreme mass or scale ratios degrade solver stability.",
    ],
    applications: ["Solid-body simulation", "Vehicle chassis"],
    aiBasicPrompt:
      "Use Rigid Body Dynamics to solve the problem: How to make a crate tip over when struck off-center? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Rigid Body Dynamics in the context of solid-body simulation. Separate rigid body, collider, and visual mesh; declare center of mass and inertia tensor. Verify central and eccentric impulses against momentum conservation, and rely on an established solver for general contact. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Moving a visual mesh directly does not apply a physical force to the rigid body.",
      "Do not visually scale a collider without updating mass and inertia properties.",
    ],
  },
  "raycast-suspension": {
    summary:
      "Approximates each wheel's ground contact with a ray query and applies the resulting suspension force to the chassis at the contact point.",
    technicalExplanation:
      "The ray hit distance minus the wheel radius estimates hub-to-ground distance along the suspension axis. Compression equals rest length minus current length, clamped to available travel. Damping uses relative velocity projected onto the suspension axis, where the attachment point's velocity includes ω × r. Forces must be applied off-center to produce roll and pitch torques. A single ray lacks tire volume and contact patch area, and cannot negotiate every narrow step.",
    howItWorks:
      "Cast one ray per wheel excluding the chassis itself, compute compression and relative velocity, and apply spring-damper forces only while grounded. The example computes a single axial force on flat ground without modeling lateral traction or tire dynamics.",
    problemsSolved: [
      "How to simulate four independent suspensions without four full physical wheel bodies?",
      "How to produce realistic chassis roll from asymmetric wheel compression?",
    ],
    whenToUse: [
      "Interactive vehicle simulations requiring approximate contact at low solver cost.",
      "Suspension prototypes with independent per-wheel tuning.",
    ],
    whenNotToUse: [
      "Tire-mechanics validation or traversing steps smaller than the wheel radius.",
      "Detailed lateral wheel contact against curbs or obstacles.",
    ],
    advantages: [
      "Minimal ray queries and constraint overhead per vehicle.",
      "Suspension travel and damping behavior are straightforward to inspect and tune.",
    ],
    limitations: [
      "Rays cannot represent tire volume or contact patch footprint.",
      "Friction, traction, and bump stops require separate models.",
    ],
    applications: ["Simplified off-road vehicles", "Vehicle dynamics prototypes"],
    aiBasicPrompt:
      "Use Raycast Suspension to solve the problem: How to simulate four independent suspensions without four full physical wheel bodies? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Raycast Suspension in the context of simplified off-road vehicles. Cast four rays excluding the chassis, compute per-wheel point velocity including angular motion, and apply forces at contact points. Separate suspension from friction/traction, clamp travel, and validate mg equilibrium and step traversal. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not label a simplified raycast traction model as a Pacejka tire model.",
      "Applying suspension forces at the center of mass eliminates essential roll and pitch torques.",
    ],
  },
  "continuous-collision-detection": {
    summary:
      "Searches for collisions continuously along motion trajectories between states to prevent fast objects from tunneling past discrete checks.",
    technicalExplanation:
      "Rather than testing only start and end poses, CCD estimates the earliest time of impact (TOI) of moving volumes. Linear sweeps handle translational motion, whereas fast rotation requires conservative bounds or dedicated rotational algorithms. Enabling CCD in a physics engine does not guarantee exact resolution for every shape or angular velocity and increases query cost.",
    howItWorks:
      "Build a swept bounding volume to gather candidate pairs, solve for TOI, and advance or clamp motion up to first contact. The example solves analytically for a moving sphere crossing a plane—a case where discrete end-of-step testing would react too late.",
    problemsSolved: [
      "How to stop a fast projectile from tunneling through a thin wall between frames?",
      "How to compute the exact instant of first contact during rapid displacement?",
    ],
    whenToUse: [
      "Bodies that are fast or small relative to the simulation timestep.",
      "Motion regimes where tunneling artifacts are visible or game-breaking.",
    ],
    whenNotToUse: [
      "Enabled blindly on all slow-moving bodies without profiling the cost.",
      "As a workaround for initial interpenetration or a poorly tuned contact solver.",
    ],
    advantages: [
      "Substantially reduces tunneling artifacts.",
      "Provides a time of impact rather than only a boolean overlap check.",
    ],
    limitations: [
      "More expensive than discrete collision detection.",
      "High angular velocities and complex concave shapes still require careful handling.",
    ],
    applications: ["Fast projectiles", "Tunneling prevention"],
    aiBasicPrompt:
      "Use Continuous Collision Detection to solve the problem: How to stop a fast projectile from tunneling through a thin wall between frames? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Continuous Collision Detection in the context of fast projectiles. Declare supported shapes, translation, and rotational limits. Test thin walls, grazing tangential motion, and initial overlap, keeping TOI detection separate from contact resolution. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not confuse CCD with merely raising the rendering frame rate.",
      "CCD activation flags and supported shape pairs are engine-specific and must be verified.",
    ],
  },
  "gerstner-waves": {
    summary:
      "Models trochoidal surface waves by displacing vertices both horizontally and vertically, producing sharper crests than pure vertical sine waves.",
    technicalExplanation:
      "For unit wave direction D, phase θ = k D·x − ωt, amplitude a, and steepness factor q, horizontal displacement is q a D cosθ and vertical displacement is a sinθ. In deep water, linear dispersion gives ω² = gk; finite depth modifies this relation. Summing multiple Gerstner components is a practical visual approximation. Keeping Σ|qka| < 1 provides a conservative sufficient condition to prevent surface loops and self-intersection.",
    howItWorks:
      "Evaluate every wave phase at the undisplaced rest coordinates and sum displacements without feeding deformed positions into subsequent waves. Differentiate analytically to compute smooth surface normals. Buoyancy and collisions must query the same wave model while accounting for horizontal displacement.",
    problemsSolved: [
      "How to create sharp ocean crests without simulating a full 3D fluid volume?",
      "How to animate ocean waves smoothly and continuously in space and time?",
    ],
    whenToUse: [
      "Parametric ocean and lake surfaces.",
      "Real-time visual water with predictable GPU cost.",
    ],
    whenNotToUse: [
      "Breaking waves, splashes, or detailed fluid-solid coupling.",
      "Shallow-water shoaling without adjusting the dispersion relation.",
    ],
    advantages: [
      "Few intuitive parameters with embarrassingly parallel evaluation.",
      "Closed-form analytical derivatives yield exact, smooth normals.",
    ],
    limitations: [
      "Does not simulate foam generation or general fluid mass conservation.",
      "Excessive steepness produces self-intersecting loops.",
    ],
    applications: ["Ocean surfaces", "Lake waves"],
    aiBasicPrompt:
      "Use Gerstner Waves to solve the problem: How to create sharp ocean crests without simulating a full 3D fluid volume? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Gerstner Waves in the context of ocean surfaces. Declare coordinate axes, amplitudes, wavelengths, and dispersion relation. Sum all wave phases at rest positions, derive analytical normals, and enforce Σ|qka| < 1; if buoyancy is included, invert or approximate the horizontal displacement consistently. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not market procedural Gerstner displacement as computational fluid dynamics (CFD).",
      "Surface height evaluated at rest XZ differs from the height at the displaced world XZ coordinate.",
    ],
  },
  "particle-system": {
    summary:
      "Models an effect as many individual elements with independent state, emission rules, evolution, and finite lifetimes.",
    technicalExplanation:
      "Each particle typically stores position, velocity, age, and lifetime. Rate-based emission must accumulate fractional spawns across steps; rounding particles per frame makes visual density vary with FPS. Physics integration, visual property updates, and rendering are separate concerns. Independent particles do not constitute a hydrodynamic fluid simulation, even when styled as smoke or water.",
    howItWorks:
      "Accumulate rate × dt, spawn the integer count, integrate active particles, and recycle expired slots. The example uses a fixed-capacity pool, ballistic motion, and deterministic emission without drawing sprites or claiming fluid physics.",
    problemsSolved: [
      "How to emit continuous dust trails behind vehicle wheels?",
      "How to keep rainfall density invariant when the frame rate fluctuates?",
    ],
    whenToUse: [
      "Dust, sparks, rain, and effects composed of independent elements.",
      "Lightweight debris animation without complex inter-particle contact.",
    ],
    whenNotToUse: [
      "Incompressible fluids requiring pressure or inter-particle interaction.",
      "Dense alpha-blended effects without measuring fill-rate and overdraw budgets.",
    ],
    advantages: [
      "Simple per-element state and lifecycle model.",
      "Scales cleanly from CPU pools to GPU compute buffers as counts grow.",
    ],
    limitations: [
      "Alpha blending and overdraw often cost more than simulation.",
      "Naive all-pairs particle interaction scales quadratically O(N²).",
    ],
    applications: ["Vehicle dust trails", "Rain and sparks"],
    aiBasicPrompt:
      "Use Particle System to solve the problem: How to emit continuous dust trails behind vehicle wheels? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Particle System in the context of vehicle dust trails. Separate emission, integration, and rendering; use a fractional spawn accumulator, lifetimes in seconds, and a fixed-capacity pool. Test pool saturation and verify identical total emission across different render frame rates. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Billboarded smoke sprites are not a Navier-Stokes fluid solver.",
      "Transparent particles require measuring overdraw and draw-order sorting.",
    ],
  },
  advection: {
    summary:
      "Transports a physical or visual quantity along a velocity field, such as smoke density carried by airflow.",
    technicalExplanation:
      "For a passive scalar in an incompressible flow, ∂φ/∂t + u·∇φ = 0. The conservative form is ∂φ/∂t + ∇·(uφ) = 0, which coincides with the former when ∇·u = 0. Semi-Lagrangian advection backtraces trajectories and interpolates the previous field. Its practical stability under large timesteps implies neither mass conservation nor accuracy: repeated interpolation introduces numerical diffusion.",
    howItWorks:
      "For each destination cell, estimate the departure point x − dt·u(x), sample the previous state, and write to a separate output buffer. The example uses a 1D periodic domain with linear interpolation, avoiding in-place reads of partially updated data.",
    problemsSolved: [
      "How to transport smoke density through a wind velocity field?",
      "How to move a foam mask coherently without regenerating its pattern every frame?",
    ],
    whenToUse: [
      "Transporting density, dye, or temperature over known velocity fields.",
      "The advection stage of grid-based fluid solvers.",
    ],
    whenNotToUse: [
      "When strict mass conservation is mandatory without a conservative transport scheme.",
      "As a substitute for the pressure-projection step that enforces incompressibility.",
    ],
    advantages: [
      "Semi-Lagrangian schemes are straightforward and remain stable under large displacements.",
      "Decouples transport logic from how the velocity field is generated.",
    ],
    limitations: [
      "Repeated interpolation blurs fine detail via numerical diffusion.",
      "Boundary conditions and velocity divergence alter total quantity balance.",
    ],
    applications: ["Smoke transport", "Water foam masks"],
    aiBasicPrompt:
      "Use Advection to solve the problem: How to transport smoke density through a wind velocity field? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Advection in the context of smoke transport. Declare conservative vs. non-conservative form, grid spacing, units, and boundary conditions. Use ping-pong buffers and compare exact translation against numerical diffusion and mass balance over multiple steps. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Numerical stability does not guarantee accuracy or mass conservation.",
      "Never read from and write to the same buffer in place during advection.",
    ],
  },
  "curl-noise": {
    summary:
      "Constructs swirling velocity fields by taking the curl of a spatial potential, useful for driving coherent particle motion.",
    technicalExplanation:
      "In 3D, setting u = ∇ × A for a smooth vector potential A yields ∇·(∇ × A) = 0 identically in the continuum. In 2D, a stream function gives u = (∂ψ/∂y, −∂ψ/∂x). Finite-difference approximations, boundary masks, or post-hoc modulation can break divergence-freeness. This purely kinematic field solves neither pressure, viscosity, nor fluid-solid interaction.",
    howItWorks:
      "Evaluate spatial derivatives of a smooth potential, form the curl velocity field, and advect particles through it. The example uses an analytical sinusoidal 2D stream function so numerical divergence can be verified directly.",
    problemsSolved: [
      "How to swirl particles organically without clumping them into artificial sinks?",
      "How to create fluid-like motion without running a full Navier-Stokes solver?",
    ],
    whenToUse: [
      "Artistic smoke, magic trails, and turbulent particle motion.",
      "Flow fields where low visual compressibility is desired.",
    ],
    whenNotToUse: [
      "Quantitative prediction of real physical fluid flow.",
      "When obstacle boundaries cannot be encoded through a boundary-compatible potential.",
    ],
    advantages: [
      "Produces continuous, controllable swirling motion.",
      "Analytical potentials avoid expensive finite-difference derivative samples.",
    ],
    limitations: [
      "Does not conserve momentum or energy like a full physical fluid solver.",
      "Multiplying the output velocity by an arbitrary spatial mask can reintroduce divergence.",
    ],
    applications: ["Smoke particles", "Artistic wind fields"],
    aiBasicPrompt:
      "Use Curl Noise to solve the problem: How to swirl particles organically without clumping them into artificial sinks? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Curl Noise in the context of smoke particles. Construct the velocity field as the curl of a smooth potential, document discretization and boundary handling, and measure numerical divergence. Explicitly distinguish kinematic curl flow from a Navier-Stokes solution. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Taking the curl of a scalar field in 3D is mathematically invalid—a vector potential is required.",
      "Normalizing or masking the velocity field after taking the curl can destroy its divergence-free property.",
    ],
  },
  "boids-algorithm": {
    summary:
      "Generates emergent collective motion through local rules of separation, alignment, and cohesion among neighboring agents.",
    technicalExplanation:
      "Each agent combines a repulsive force to prevent crowding, an alignment force matching neighbors' average velocity, and a cohesion force toward the local center of mass. Acceleration, speed, and perception radius must be explicitly bounded. Naive all-pairs neighbor queries cost O(N²); spatial grids reduce candidates under favorable distributions without universally guaranteeing linear scaling. Reading from the previous step's snapshot prevents update-order bias.",
    howItWorks:
      "Read positions and velocities from a snapshot, query local neighbors, and accumulate the three weighted rules. Integrate all agents into a fresh state buffer, treating obstacle avoidance as an explicit separate rule. The example runs in 2D with direct neighbor iteration.",
    problemsSolved: [
      "How to animate a coordinated fish school without keyframing each fish individually?",
      "How to maintain local spacing among agents without a central leader?",
    ],
    whenToUse: [
      "Visual fish schools, bird flocks, and agent swarms.",
      "Exploratory simulations of decentralized local coordination.",
    ],
    whenNotToUse: [
      "When strict collision-free guarantees are required.",
      "As a calibrated biological model without experimental validation.",
    ],
    advantages: [
      "Three compact local rules yield rich emergent group dynamics.",
      "Weight tuning produces diverse collective behaviors.",
    ],
    limitations: [
      "Can oscillate, clump tightly, or clip through obstacles.",
      "Naive pairwise search does not scale to large populations.",
    ],
    applications: ["Interactive fish schools", "Flocking birds"],
    aiBasicPrompt:
      "Use Boids Algorithm to solve the problem: How to animate a coordinated fish school without keyframing each fish individually? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Boids Algorithm in the context of interactive fish schools. Implement separation, alignment, and cohesion with local perception radii and bounded acceleration/speed. Update synchronously from a previous-step snapshot and add spatial hashing before scaling population size; model predators and obstacles as explicit steering forces. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Boids does not guarantee zero inter-agent collisions.",
      "Do not mutate agent positions in place while querying neighbors during the same step.",
    ],
  },
  "steering-behaviors": {
    summary:
      "Translates local movement goals—such as seeking, fleeing, or arriving—into bounded accelerations that steer autonomous agents.",
    technicalExplanation:
      "In seek, a desired velocity points toward the target and is compared against current velocity. A response time τ converts velocity error into acceleration: a = (v_desired − v) / τ. Arrival tapers the desired speed as the agent enters a slowing radius. Summing steering forces without prioritization can cancel critical obstacle avoidance; local steering and global path planning solve distinct problems.",
    howItWorks:
      "Compute desired velocity, clamp acceleration, and integrate with dt in seconds. The example implements 2D arrival with a stopping tolerance and distance-proportional deceleration.",
    problemsSolved: [
      "How to make an agent decelerate smoothly as it approaches a target?",
      "How to combine fleeing from a predator with goal-directed movement?",
    ],
    whenToUse: [
      "Local motion control for mobile autonomous agents.",
      "Following waypoints produced by a global graph pathfinder.",
    ],
    whenNotToUse: [
      "As a global planner inside mazes prone to local minima.",
      "When a vehicle has non-holonomic kinematic constraints ignored by the controller.",
    ],
    advantages: [
      "Produces continuous, easily tunable trajectories.",
      "Behaviors can be composed via weights or priority arbitration.",
    ],
    limitations: [
      "Agents can become trapped behind obstacles without global path planning.",
      "Poorly tuned gains or response times cause oscillation and overshoot.",
    ],
    applications: ["Smooth agent arrival", "Fleeing and pursuit"],
    aiBasicPrompt:
      "Use Steering Behaviors to solve the problem: How to make an agent decelerate smoothly as it approaches a target? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Steering Behaviors in the context of smooth agent arrival. Implement seek, flee, and arrival with explicit units and response time τ. Separate global route planning from local avoidance, cap acceleration, and test a target coincident with the agent's position. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "A velocity difference is not an acceleration without dividing by a time scale.",
      "Do not assume naive force summation preserves obstacle-avoidance priority.",
    ],
  },
  "inverse-kinematics": {
    summary:
      "Computes joint configurations that place an end-effector at a target position or orientation while respecting mechanical constraints.",
    technicalExplanation:
      "Forward kinematics maps joint angles to the end-effector pose; inverse kinematics solves the reverse problem and may admit zero, one, or multiple solutions. A planar two-link chain admits a closed-form solution via the law of cosines. For general chains, CCD, FABRIK, and Jacobian-based methods offer distinct trade-offs in convergence and joint-limit handling. IK solves purely for geometric poses, not joint torques or dynamic balance.",
    howItWorks:
      "Specify link lengths, target pose, and solution branch; project unreachable targets onto the reachable workspace or signal failure explicitly. The example solves a planar two-link arm analytically and validates the result via forward kinematics.",
    problemsSolved: [
      "How to keep a character's feet planted on uneven terrain?",
      "How to articulate a robotic or character arm to reach a target object?",
    ],
    whenToUse: [
      "Foot placement and hand-reach adaptation layered atop base animations.",
      "Articulated manipulators and rigging tools.",
    ],
    whenNotToUse: [
      "When joint torques, dynamic balance, or physical contact forces are the primary goal.",
      "Without defining joint limits and a consistent branch-selection policy.",
    ],
    advantages: [
      "Allows authoring end-effector motion directly in task space.",
      "Reduces manual keyframing for environment-adaptive poses.",
    ],
    limitations: [
      "Singularities and out-of-reach targets require explicit fallback policies.",
      "Solutions can flip abruptly between alternate joint branches.",
    ],
    applications: ["Terrain foot placement", "Articulated arms"],
    aiBasicPrompt:
      "Use Inverse Kinematics to solve the problem: How to keep a character's feet planted on uneven terrain? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Inverse Kinematics in the context of terrain foot placement. Specify degrees of freedom, link lengths, joint limits, and unreachable-target handling. Validate solutions with forward kinematics and maintain branch continuity across frames. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not confuse inverse kinematics (poses) with inverse dynamics (forces and torques).",
      "In IK, the acronym CCD stands for Cyclic Coordinate Descent, distinct from Continuous Collision Detection.",
    ],
  },
  "catmull-rom-spline": {
    summary:
      "An interpolating cubic spline defined by neighboring control points, used for smooth trajectories that pass directly through key waypoints.",
    technicalExplanation:
      "In the uniform variant, each span between P1 and P2 also uses P0 and P3 to estimate endpoint tangents. Centripetal parametrization, with knot intervals proportional to the square root of chord distance, prevents cusps and self-intersections within segments under its assumptions. Advancing the curve parameter uniformly does not yield constant spatial speed; constant speed requires approximate arc-length reparametrization.",
    howItWorks:
      "Select four control points per segment, evaluate the cubic basis, and traverse spans using an explicit endpoint policy. The example implements the uniform variant to demonstrate interpolation; a constant-speed camera requires an additional arc-length lookup table.",
    problemsSolved: [
      "How to move a camera through key waypoints without abrupt direction changes?",
      "How to build a smooth trajectory that passes exactly through chosen control points?",
    ],
    whenToUse: [
      "Camera rails and smooth agent trajectories.",
      "Path authoring where curves must interpolate user-placed waypoints.",
    ],
    whenNotToUse: [
      "When the trajectory must stay strictly inside the convex hull of its control points.",
      "When control points are sparse or duplicated without a parametrization policy.",
    ],
    advantages: [
      "Interpolates all interior control points directly.",
      "Provides local control over individual curve spans.",
    ],
    limitations: [
      "Can overshoot control-point bounds between segments.",
      "Linear parameter increments do not automatically produce constant travel speed.",
    ],
    applications: ["Cinematic camera paths", "Agent trajectories"],
    aiBasicPrompt:
      "Use Catmull-Rom Spline to solve the problem: How to move a camera through key waypoints without abrupt direction changes? Explain the choice and provide an executable example with clearly identified parameters.",
    aiAdvancedPrompt:
      "Implement Catmull-Rom Spline in the context of cinematic camera paths. Declare uniform vs. centripetal parametrization, handle duplicate points and endpoints, and build an arc-length lookup table for constant speed. Decouple curve position from camera orientation. Declare units, dependencies, and execution environment. Include a reproducible nominal case and edge case; do not claim performance without measurements.",
    aiCaveats: [
      "Do not claim that advancing t linearly produces constant spatial speed.",
      "The uniform formula in the example does not implement the centripetal variant.",
    ],
  },
};
