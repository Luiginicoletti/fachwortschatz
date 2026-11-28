export const RELATIONS_EN_PART4: Record<string, string> = {
  "day-night-cycle::used_with::shadow-mapping":
    "The computed sun direction orients the shadow camera; when the time changes, the shadow volume must be refitted and the map rendered again.",
  "day-night-cycle::used_with::tone-mapping":
    "Direct sun and moonlight differ by orders of magnitude; the exposure applied before the tonal curve must vary with the time to keep the image readable.",
  "image-based-lighting::complementary::day-night-cycle":
    "A captured HDR environment represents a single time of day; a continuous cycle requires regenerating, interpolating, or scaling ambient lighting as the sun moves.",
  "day-night-cycle::used_with::bloom":
    "At night, floodlights and emissive surfaces exceed the threshold under higher exposure, and the halo conveys the intensity of artificial sources.",
  "day-night-cycle::used_with::leva":
    "Time, date, and coordinates exposed in a control panel let you inspect lighting at any instant without changing code.",
  "depth-texture::prerequisite::shadow-mapping":
    "The shadow map is a depth texture rendered from the light; near–far range, precision, and comparison mode determine the artifacts.",
  "render-targets::prerequisite::shadow-mapping":
    "The light's depth pass writes to an off-screen target whose resolution defines shadow texel density.",
  "frustum-culling::related::shadow-mapping":
    "Culling by the camera frustum does not hold for the shadow pass: off-screen occluders must be tested against the light's volume to avoid losing visible shadows.",
  "shadow-mapping::used_with::adaptive-quality":
    "Map resolution, PCF sample count, and shadow update frequency are natural parameters for quality tiers.",
  "shadow-mapping::alternative::path-tracing":
    "Path tracing resolves light visibility with rays and yields correct penumbra, at a far higher cost than a depth comparison.",
  "panini-projection::used_with::post-processing":
    "The simplest way to apply the projection is a full-screen pass that resamples the rectilinear image through the inverse mapping.",
  "panini-projection::used_with::vertex-shader":
    "Reprojecting positions in the vertex shader avoids the resolution loss of resampling, but requires sufficiently tessellated meshes.",
  "panini-projection::related::frustum-culling":
    "With an altered projection, the culling volume must cover the field of view actually displayed, which does not match the original projection matrix.",
  "panini-projection::related::raycasting":
    "Pointer coordinates must go through the projection's inverse mapping before generating the picking ray.",
  "render-targets::prerequisite::post-processing":
    "The pass chain reads from and writes to alternating off-screen targets; their format, size, and disposal are the foundation of the composer.",
  "post-processing::prerequisite::bloom":
    "Bloom is a sequence of full-screen passes; understanding intermediate targets and pass order comes before configuring it.",
  "post-processing::used_with::anti-aliasing":
    "When rendering off-screen, canvas anti-aliasing no longer applies: the chain needs a multisampled target or an FXAA pass at the end.",
  "post-processing::used_with::tone-mapping":
    "With a composer, tone mapping moves out of the renderer into an output pass, after the effects that work in linear radiance.",
  "depth-texture::used_with::post-processing":
    "Passes such as distance fog reconstruct each pixel's position from the depth recorded alongside scene color.",
  "post-processing::related::device-pixel-ratio":
    "Each pass's cost grows with the target's pixel count; lowering render resolution makes the whole chain cheaper at once.",
  "bloom::used_with::tone-mapping":
    "The halo is added in linear HDR radiance; tone mapping comes afterwards and compresses scene and halo together.",
  "bloom::used_with::particle-system":
    "Emissive fire and spark particles with values above the threshold gain a halo with no extra geometry or sprites.",
  "bloom::related::adaptive-quality":
    "Level count and blur chain resolution can drop on lower quality tiers, or the effect can be turned off.",
  "anti-aliasing::complementary::device-pixel-ratio":
    "Rendering more pixels per CSS pixel is supersampling; on dense displays part of the aliasing disappears and AA can be lighter.",
  "anti-aliasing::related::tone-mapping":
    "FXAA should run after tone mapping, on perceptual luma; resolving MSAA in linear HDR can keep aliasing on very high-contrast edges.",
  "anti-aliasing::used_with::adaptive-quality":
    "Choosing between MSAA, FXAA, or no anti-aliasing is a typical per-device quality tier decision.",
  "fourier-transform::related::anti-aliasing":
    "Aliasing is the folding of frequencies above the sampling limit; spectral analysis explains why filtering or sampling more reduces the artifact.",
};
