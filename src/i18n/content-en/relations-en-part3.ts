export const RELATIONS_EN_PART3: Record<string, string> = {
  "web-worker::used_with::procedural-generation":
    "Heavy mesh and texture generation can run in the worker and return as transferred typed arrays without blocking the main thread.",
  "web-worker::complementary::progressive-loading":
    "The worker computes while the network fetches remaining resources; the scene appears first and generated content joins when ready.",
  "data-oriented-design::complementary::web-worker":
    "Data laid out in contiguous typed-array buffers can be transferred between threads without copying; object graphs pay for structured cloning.",
  "web-worker::related::shader-warm-up":
    "Both remove work from the first interactive frame: one moves CPU computation to another thread, the other front-loads shader compilation.",
  "procedural-generation::used_with::gpu-instancing":
    "The generator emits per-instance matrices and attributes for repeated elements, such as seats, drawn in a few draw calls.",
  "procedural-generation::complementary::blockout":
    "A parametric generator with detail switched off works as a blockout; approved measurements persist once detail is enabled.",
  "procedural-generation::complementary::frustum-culling":
    "With a camera of limited range, the generator can skip creating what lies outside the visible aperture; runtime culling handles the rest.",
  "procedural-generation::used_with::leva":
    "A control panel exposes generator parameters for live tuning; approved values should be persisted as defaults.",
  "blockout::related::level-of-detail":
    "Simple blockout volumes can serve as low-resolution or collision proxies, but they do not replace authored detail levels.",
  "blockout::used_with::gltf-glb":
    "Blocks are replaced by final glTF assets that must preserve the scale, origin, and pivots approved during blockout.",
  "blockout::related::panini-projection":
    "Framing and field of view are settled during blockout; changing the projection later alters perceived proportions and requires revalidation.",
  "blockout::used_with::leva":
    "Blockout measurements and camera can be tuned live in a control panel before becoming scene constants.",
  "spring-damper-system::alternative::verlet-integration":
    "Springs apply forces proportional to error and need small steps when stiff; Verlet constraints correct positions directly.",
  "fixed-update-loop::prerequisite::verlet-integration":
    "Position Verlet encodes velocity in the difference between frames and therefore assumes a constant simulation step.",
  "verlet-integration::used_with::vertex-texture-fetch":
    "Particles simulated on the CPU are uploaded in a float texture and the display mesh is rebuilt in the vertex shader.",
  "verlet-integration::used_with::catmull-rom-spline":
    "A few particles per strip suffice for simulation; an interpolating spline produces the smooth curve passing through them.",
  "verlet-integration::related::rigid-body-dynamics":
    "Both integrate motion under constraints; particles with distance constraints do not provide rotational inertia or rigid-body contacts.",
  "vertex-shader::prerequisite::vertex-texture-fetch":
    "Texture reads that displace vertices happen in the vertex stage and rely on its attributes, uniforms, and coordinate spaces.",
  "vertex-texture-fetch::used_with::gpu-instancing":
    "The instance index selects the row of the state texture, so a single base geometry draws every object.",
  "vertex-texture-fetch::used_with::particle-system":
    "Particle state can live in a texture and be read in the vertex shader to place each point or quad.",
  "vertex-texture-fetch::related::render-targets":
    "The state texture can be uploaded by the CPU or written by the GPU itself into a render target, alternating read and write buffers.",
  "billboard-impostor::used_with::texture-atlas":
    "Each impostor picks its sprite by UV offset into an atlas, keeping the whole crowd on a single material.",
  "billboard-impostor::used_with::gpu-instancing":
    "Thousands of quads share geometry and material; position, scale, and atlas frame are per-instance attributes.",
  "billboard-impostor::complementary::level-of-detail":
    "The impostor is commonly the last level of detail, replacing the mesh when its projected size becomes small.",
  "billboard-impostor::related::particle-system":
    "Particles are usually billboards without a pre-rendered object image; the camera-facing orientation is the same.",
  "billboard-impostor::related::shadow-mapping":
    "In the shadow pass the viewer is the light: a camera-facing quad casts a distorted shadow unless its orientation is handled.",
  "texture-atlas::complementary::gpu-instancing":
    "A single texture keeps the batch intact; each instance's frame is a UV offset-and-scale attribute.",
  "texture-atlas::related::placeholder-textures":
    "A material can start with a minimal texture and receive the atlas later; region uniforms must remain valid for both.",
  "texture-atlas::related::gltf-glb":
    "In glTF, the KHR_texture_transform extension applies a per-texture UV offset and scale, which allows referencing regions of an atlas.",
  "texture-atlas::related::metalness-roughness-workflow":
    "Channel packing (occlusion, roughness, and metalness in one file) differs from region packing; the two savings combine.",
};
