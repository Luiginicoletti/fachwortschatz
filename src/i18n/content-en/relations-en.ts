export const RELATIONS_EN: Record<string, string> = {
  "poisson-disk-sampling::complementary::voronoi-diagram":
    "Minimum-separation sites yield less clustered Voronoi cells; the tessellation still depends on the metric and site layout.",
  "poisson-disk-sampling::used_with::delaunay-triangulation":
    "Well-spaced samples can feed terrain triangulation, reducing clustering without guaranteeing minimum quality for every triangle.",
  "voronoi-diagram::complementary::delaunay-triangulation":
    "In general position on the Euclidean plane, Voronoi adjacencies form the geometric dual of the Delaunay triangulation.",
  "voronoi-diagram::related::signed-distance-field":
    "Both query spatial distances, but a site diagram does not automatically constitute a signed distance to a surface.",
  "signed-distance-field::complementary::raycasting":
    "Implicit surfaces can be queried via sphere tracing, whereas explicit meshes use ray-triangle intersection or equivalent acceleration structures.",
  "delaunay-triangulation::used_with::normal-mapping":
    "A triangulated terrain mesh can receive fine normal detail without increasing its geometric triangle count.",
  "perlin-noise::used_with::fractal-brownian-motion":
    "Perlin noise can serve as the base octave function; fBm also supports other coherent noise families.",
  "perlin-noise::used_with::domain-warping":
    "Gradient-noise fields can displace the input coordinates of another field, separating value variation from domain distortion.",
  "fractal-brownian-motion::complementary::domain-warping":
    "Multiscale fBm fields can provide both the distortion vector field and the final pattern sampled at the warped coordinates.",
  "fractal-brownian-motion::complementary::hydraulic-erosion":
    "Noise supplies the initial elevation relief; sediment transport and deposition add flow-dependent landform structures.",
  "domain-warping::related::hydraulic-erosion":
    "Warping coordinates alters terrain patterns, but it does not replace physical material transport from an erosion pass.",
  "perlin-noise::used_with::hydraulic-erosion":
    "An initial Perlin heightfield can be refined via hydraulic erosion with explicit boundary conditions and mass balance.",
  "fresnel-effect::prerequisite::physically-based-rendering":
    "Angle-dependent reflectance is one of the physical foundations underlying PBR reflection models.",
  "triplanar-mapping::complementary::normal-mapping":
    "Triplanar projections can sample normal maps provided each projection is reoriented into a shared basis before blending.",
  "parallax-mapping::complementary::normal-mapping":
    "UV offset conveys depth parallax, while the normal map adjusts local lighting response for the matching relief detail.",
  "vertex-shader::complementary::parallax-mapping":
    "The vertex stage can pass the tangent basis and view direction needed to evaluate parallax in the fragment shader.",
  "vertex-shader::used_with::triplanar-mapping":
    "Positions and normals provided by the vertex stage enable triplanar projection in an explicitly chosen local or world space.",
  "fresnel-effect::used_with::parallax-mapping":
    "Within a material, parallax shifts relief texture sampling while Fresnel governs angular reflectance—two distinct contributions.",
  "image-based-lighting::complementary::physically-based-rendering":
    "An HDR environment supplies incident radiance for PBR materials, with pre-filtering matched to their specular response.",
  "image-based-lighting::complementary::screen-space-reflections":
    "The environment map provides fallback reflections whenever SSR misses or lacks valid screen-space information.",
  "image-based-lighting::used_with::tone-mapping":
    "Integrated HDR radiance must be mapped to display range using an explicit exposure and tone-mapping policy.",
  "path-tracing::alternative::screen-space-reflections":
    "For reflections, a path tracer queries the full scene with rays, whereas SSR reconstructs an approximation limited to visible screen buffers.",
  "path-tracing::used_with::image-based-lighting":
    "A path tracer can importance-sample environment maps as distant emitters, weighting contributions by their sampling PDF.",
  "path-tracing::used_with::tone-mapping":
    "Light transport accumulates in linear radiance space; the tone-mapping curve is applied afterward for display output.",
  "spring-damper-system::prerequisite::raycast-suspension":
    "Restoring spring force and velocity damping form the axial force core of a raycast-approximated suspension.",
  "rigid-body-dynamics::prerequisite::raycast-suspension":
    "Each wheel's suspension force must alter the linear and angular momentum of a rigid chassis at its point of application.",
  "raycasting::prerequisite::raycast-suspension":
    "Ground ray queries supply contact distance and hit data used to compute suspension compression and force.",
  "rigid-body-dynamics::used_with::continuous-collision-detection":
    "Fast-moving rigid bodies may require swept motion queries to avoid tunneling past contacts between discrete steps.",
  "fixed-update-loop::complementary::spring-damper-system":
    "A controlled dt simplifies tuning stability and damping without eliminating the need to analyze numerical stiffness.",
  "fixed-update-loop::complementary::rigid-body-dynamics":
    "Constant timesteps keep integration and contact solver iterations predictable, with separate interpolation for rendering.",
  "continuous-collision-detection::related::raycasting":
    "Both query intersections along paths, but a zero-radius ray does not replace a general volumetric sweep.",
  "raycast-suspension::used_with::distance-attenuation":
    "Wheel-contact audio can be positioned at the raycast hit point and attenuated according to listener distance.",
  "gerstner-waves::used_with::vertex-shader":
    "Gerstner waves can displace vertices in parallel, with surface normals derived analytically from the same displacement derivatives.",
  "gerstner-waves::complementary::fresnel-effect":
    "Waves define surface geometry and normals; Fresnel governs how reflectivity varies with viewing angle across the water.",
  "gerstner-waves::used_with::advection":
    "Parametric surface waves can coexist with foam masks advected by a velocity field without forming a full fluid solver.",
  "particle-system::complementary::object-pooling":
    "Slot reuse fits frequent particle spawning and expiry when paired with explicit capacity bounds and state resets.",
  "particle-system::used_with::curl-noise":
    "A divergence-free curl field can drive swirling particle velocities without solving fluid pressure.",
  "advection::complementary::curl-noise":
    "A curl-derived velocity field can advect a scalar field; discretization and boundaries still affect numerical divergence.",
  "particle-system::related::advection":
    "Particles follow Lagrangian trajectories, whereas grid-stored scalars can be transported with a semi-Lagrangian scheme.",
  "gerstner-waves::used_with::depth-texture":
    "Scene depth helps soften the visual transition where the water surface meets submerged geometry under the right depth convention.",
  "boids-algorithm::related::steering-behaviors":
    "Boids combines three local flocking rules; steering behaviors also encompass seek, arrive, flee, and obstacle avoidance.",
  "steering-behaviors::used_with::catmull-rom-spline":
    "An agent can track target points along a spline while a steering controller bounds acceleration and corrects lateral error.",
  "inverse-kinematics::complementary::spring-damper-system":
    "IK solves end-effector joint poses while a damped spring can smooth target motion; kinematic pose and physical force remain distinct.",
  "catmull-rom-spline::used_with::on-demand-rendering":
    "A camera animated along a spline must invalidate frames while moving and can halt rendering once it stops.",
  "boids-algorithm::complementary::fixed-update-loop":
    "Snapshot updates with a fixed dt reduce order sensitivity and frame-rate dependence in flocking simulations.",
  "inverse-kinematics::related::rigid-body-dynamics":
    "Inverse kinematics solves joint configurations while dynamics computes force responses; both can coexist in characters interacting with contacts.",
  "gpu-instancing::complementary::level-of-detail":
    "Instance batches can be partitioned by LOD tier, cutting both draw-call count and geometric cost for distant objects.",
  "gpu-instancing::complementary::frustum-culling":
    "Grouping instances by spatial region preserves batching benefits without creating overly large aggregated bounding volumes.",
  "level-of-detail::complementary::frustum-culling":
    "Frustum culling discards objects outside the view; LOD reduces shading and vertex cost for those remaining visible.",
  "webgpu::used_with::gpu-instancing":
    "WebGPU render pipelines can bind per-instance buffers to draw repeated geometry via instanced draw commands.",
  "webgpu::used_with::render-targets":
    "WebGPU render-pass attachments store intermediate outputs; formats and usage flags must respect device limits.",
  "webgpu::complementary::data-oriented-design":
    "Contiguous, explicit data layouts map cleanly to GPU storage buffers and minimize CPU-to-GPU conversion overhead.",
  "gpu-instancing::used_with::boids-algorithm":
    "The flocking simulation computes per-agent positions and orientations that populate transform matrices for an instanced fish batch.",
  "webgpu::used_with::particle-system":
    "Compute shaders can update large particle buffers in parallel; portability depends on real device support and limits.",
  "a-star-pathfinding::alternative::dijkstra-algorithm":
    "A* guides search with a goal heuristic; Dijkstra orders solely by path cost and serves as the equivalent baseline when h = 0.",
  "finite-state-machine::alternative::behavior-tree":
    "Explicit state transitions and hierarchical status-returning trees are two distinct paradigms for structuring agent decision-making.",
  "a-star-pathfinding::complementary::steering-behaviors":
    "Pathfinding computes a global route; steering behaviors translate local waypoints along that route into smooth velocities and accelerations.",
  "finite-state-machine::used_with::steering-behaviors":
    "The active state chooses whether to patrol, chase, or flee, while the local steering controller executes the resulting motion.",
  "behavior-tree::used_with::a-star-pathfinding":
    "A navigation leaf node can request an A* path and return Running until traversal succeeds or fails.",
  "dijkstra-algorithm::complementary::boids-algorithm":
    "A shared Dijkstra cost field can steer a flock toward a common destination while Boids maintains local separation and alignment.",
  "finite-state-machine::used_with::boids-algorithm":
    "Behavioral states such as fleeing or feeding can modulate flock weights and targets without replacing local neighborhood rules.",
  "behavior-tree::used_with::steering-behaviors":
    "Behavior-tree leaf nodes can activate arrive or flee steering controllers with explicit cancellation and completion contracts.",
  "physically-based-rendering::related::metalness-roughness-workflow":
    "Metalness-roughness is a practical material parameterization within the broader family of PBR models.",
  "physically-based-rendering::complementary::normal-mapping":
    "Textured normals perturb the local surface orientation evaluated by the BRDF without altering mesh geometry or silhouettes.",
  "metalness-roughness-workflow::used_with::gltf-glb":
    "The core glTF 2.0 material model defines explicit scalar factors and texture channels for the metallic-roughness workflow.",
  "normal-mapping::used_with::gltf-glb":
    "glTF carries normal textures and tangent-space conventions that must match the asset's baking setup.",
  "metalness-roughness-workflow::related::fresnel-effect":
    "The workflow separates dielectric and metallic responses, which differ in normal-incidence reflectance and specular tinting.",
  "gltf-glb::used_with::gpu-instancing":
    "Loaded glTF assets can supply shared geometry and materials for instanced batches; loading glTF does not automatically create instances.",
  "spatial-audio::complementary::distance-attenuation":
    "Directional panning and distance-based amplitude falloff supply distinct, coordinated cues for sound localization.",
  "spatial-audio::complementary::audio-occlusion":
    "A spatialized source can also be muffled by obstacles using acoustic queries independent of directional panning.",
  "spatial-audio::complementary::convolution-reverb":
    "The direct path provides directional localization while the reverberant path approximates room response via an impulse response.",
  "distance-attenuation::complementary::audio-occlusion":
    "Distance and physical barriers contribute distinct attenuation gains; modeling both prevents overloading distance curves.",
  "audio-occlusion::used_with::raycasting":
    "Raycasting against acoustic proxy geometry estimates direct-path blockage without automatically modeling wave diffraction.",
  "convolution-reverb::related::fourier-transform":
    "By the convolution theorem, time-domain convolution can be computed via spectral multiplication with proper zero padding.",
  "convolution-reverb::used_with::fast-fourier-transform":
    "Partitioned convolution leverages FFTs to lower the cost of long impulse responses, trading off block latency.",
  "entity-component-system::complementary::data-oriented-design":
    "ECS decouples composition from processing; DOD guides memory layout and batch transforms, improving component storage.",
  "entity-component-system::used_with::fixed-update-loop":
    "Simulation systems can execute in an explicit deterministic order on every fixed timestep, isolated from rendering systems.",
  "entity-component-system::used_with::object-pooling":
    "High-churn entity IDs and component slots can be recycled with clean resets and generational guards against stale references.",
  "data-oriented-design::complementary::particle-system":
    "Contiguous arrays of position, velocity, and age streamline batch particle updates and GPU buffer uploads.",
  "fixed-update-loop::used_with::object-pooling":
    "Recycling pooled objects at explicit step boundaries prevents unexpected collection mutations during active iteration.",
  "data-oriented-design::complementary::gpu-instancing":
    "Contiguous transform and attribute buffers simplify filling per-instance GPU data with minimal format conversion.",
  "render-targets::complementary::depth-texture":
    "A render target can bind a sampleable depth attachment to enable spatial reconstruction in downstream passes.",
  "depth-texture::used_with::screen-space-reflections":
    "SSR marches reflected rays against reconstructed visible depth to locate approximate screen-space intersections.",
  "render-targets::used_with::screen-space-reflections":
    "Intermediate render targets store scene color, depth, reflection output, and optional temporal history for compositing.",
  "raycasting::used_with::on-demand-rendering":
    "A pointer raycast can update selection highlights and invalidate a single frame without running a continuous loop while idle.",
  "render-targets::used_with::advection":
    "Texture-based advection alternates source and destination targets (ping-pong) to avoid reading newly written values in the same step.",
  "depth-texture::used_with::particle-system":
    "Soft particles compare their depth against the scene depth buffer to fade out harsh intersections with opaque geometry.",
  "monte-carlo-simulation::prerequisite::path-tracing":
    "Path tracing estimates light-transport integrals stochastically, requiring proper PDFs, sample weights, and variance analysis.",
  "fourier-transform::prerequisite::fast-fourier-transform":
    "One must define the DFT, sign conventions, and expected spectrum before choosing a fast algorithm to compute it.",
  "fast-fourier-transform::alternative::gerstner-waves":
    "Spectral ocean synthesis via FFT is an alternative to parametric Gerstner wave sums; an FFT alone does not define an ocean model.",
  "gradient-descent::used_with::inverse-kinematics":
    "Some IK formulations minimize end-effector error via gradients; this still requires joint limits and singularity handling.",
  "gradient-descent::used_with::physically-based-rendering":
    "Material parameters can be fitted against reference images when a differentiable objective and parameter derivatives exist.",
  "monte-carlo-simulation::used_with::image-based-lighting":
    "Environment-lighting integrals can be estimated via directional Monte Carlo samples weighted by their PDF.",
  "fourier-transform::related::perlin-noise":
    "Spectral analysis helps inspect the frequency content and anisotropy of a noise field without changing its spatial definition.",
  "fourier-transform::related::fractal-brownian-motion":
    "The frequency spectrum reveals how octaves, gain, and lacunarity distribute energy across scales in procedural synthesis.",
  "poisson-disk-sampling::used_with::gpu-instancing":
    "Sampled terrain points become per-instance transforms for repeated trees, rocks, or props.",
  "poisson-disk-sampling::used_with::level-of-detail":
    "Spatial sampling places environment props while LOD selects their geometric representations by visual relevance.",
  "delaunay-triangulation::used_with::raycasting":
    "Triangles of a 2.5D triangulated surface can be raycast for interactive selection and elevation queries.",
  "signed-distance-field::related::continuous-collision-detection":
    "Conservative distance bounds can support conservative advancement provided relative shape velocities are also properly bounded.",
  "signed-distance-field::related::gradient-descent":
    "An implicit field's gradient gives a local normal direction; gradient projection relies on assumptions and is not a general collision solver.",
  "domain-warping::related::signed-distance-field":
    "Warping the domain of a distance function can violate the Lipschitz-1 distance property, requiring revised sphere-tracing step bounds.",
  "hydraulic-erosion::related::advection":
    "Water and sediment transport involve flow advection; the chosen discretization must make conservation and boundary conditions explicit.",
  "triplanar-mapping::used_with::metalness-roughness-workflow":
    "Triplanar projection can sample both base color and packed ORM maps while keeping color spaces and data channels distinct.",
  "vertex-shader::related::frustum-culling":
    "Shader-only vertex displacements require expanding CPU-side bounding volumes so culling does not prematurely hide visible meshes.",
  "vertex-shader::related::raycasting":
    "CPU mesh raycasting does not automatically see GPU vertex deformations; queries must mirror or approximate the displacement.",
  "gerstner-waves::complementary::normal-mapping":
    "Analytical normals represent macroscopic geometric waves while normal maps add fine surface ripples with consistent blending and scale.",
  "curl-noise::used_with::boids-algorithm":
    "A curl velocity field can act as an ambient external current for a flock without replacing local separation and cohesion forces.",
  "spatial-audio::used_with::rigid-body-dynamics":
    "Engine and impact sound emitters can follow rigid-body transforms while the audio listener tracks the camera.",
  "continuous-collision-detection::complementary::fixed-update-loop":
    "CCD prevents missed contacts between steps while a fixed dt stabilizes integration; neither technique eliminates the need for the other.",
  "gltf-glb::used_with::on-demand-rendering":
    "Once a glTF asset or texture finishes loading, the viewer must trigger a frame invalidation to display the new resource.",
  "gltf-glb::used_with::level-of-detail":
    "Simplified glTF asset tiers can populate LOD levels, with selection and streaming managed by the application.",
  "frustum-culling::complementary::raycasting":
    "Bounding volumes filter objects for rendering visibility and can likewise prune candidate meshes before ray-triangle intersection.",
  "monte-carlo-simulation::related::poisson-disk-sampling":
    "Both rely on spatial sampling, but exclusion-radius distributions introduce correlations and must not be treated as independent draws in standard variance formulas.",
  "fast-fourier-transform::used_with::webgpu":
    "WebGPU compute pipelines can execute multi-stage FFT passes over storage buffers with explicit dispatch synchronization and complex layouts.",
  "behavior-tree::complementary::finite-state-machine":
    "A behavior tree can select high-level tactics while a local FSM manages an ability's lifecycle, requiring clear ownership boundaries.",
  "a-star-pathfinding::used_with::catmull-rom-spline":
    "A discrete A* path can be smoothed into a spline, but the resulting curve must be re-validated against obstacles because splines can cut corners.",
  "normal-mapping::complementary::level-of-detail":
    "Normal maps preserve shading microdetail on simplified LOD meshes without restoring silhouettes lost to geometric reduction.",
  "image-based-lighting::used_with::render-targets":
    "Captured or pre-filtered environment maps rely on offscreen render targets whose GPU lifetimes must be managed explicitly.",
  "tone-mapping::related::render-targets":
    "Intermediate render targets should preserve linear HDR radiance where needed, deferring display tone mapping to the final composition stage.",
  "object-pooling::related::render-targets":
    "Pooling transient render targets can cut reallocations, but requires format/dimension compatibility and an explicit disposal policy.",
  "fixed-update-loop::related::on-demand-rendering":
    "Simulation stepping and render scheduling are distinct clocks; on-demand rendering must decide when simulation changes invalidate the display.",
  "catmull-rom-spline::used_with::image-based-lighting":
    "A camera orbiting a product along a spline sweeps environment reflections across varied angles, aiding visual material validation.",
  "gerstner-waves::related::raycasting":
    "Raycasting against the rest-state water mesh misses shader-displaced waves; water queries require evaluating the same wave field or a consistent approximation.",
  "particle-system::used_with::distance-attenuation":
    "Visual impact emitters can spawn positional sound effects with distance-attenuated gain under an independent voice budget.",
  "entity-component-system::used_with::boids-algorithm":
    "Position, velocity, and perception can live as ECS components processed by a system that reads snapshots and computes flocking updates.",
  "data-oriented-design::complementary::advection":
    "Contiguous grids and separate source/destination buffers make memory access patterns and transfers explicit during numerical advection.",
};
