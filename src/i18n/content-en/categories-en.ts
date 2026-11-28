import type { CategoryTranslationEn } from "./types";

export const CATEGORIES_EN: Record<string, CategoryTranslationEn> = {
  "geometria-matematica-3d": {
    name: "Computational Geometry & 3D Mathematics",
    description:
      "Representations and operations over points, cells, surfaces, and volumes. Covers spatial sampling, triangulation, and implicit fields, making geometric assumptions, numerical robustness, and applications in meshes, terrains, and spatial queries explicit.",
  },
  "geracao-procedural": {
    name: "Procedural Generation",
    description:
      "Reproducible construction of terrains and patterns from noise, multiscale composition, and transport processes. Distinguishes visual variation from physical simulation and accounts for seeds, inter-region continuity, and generation cost.",
  },
  "shaders-materiais": {
    name: "Shaders & Materials",
    description:
      "Programming surface appearance and deformation: GPU pipeline stages, coordinate spaces, reflection, and texture projection. Connects each visual approximation to the underlying geometric or optical effect it represents.",
  },
  "iluminacao-renderizacao": {
    name: "Lighting & Rendering",
    description:
      "Image formation through light transport and integration, environment lighting, and reflection reconstruction. Covers exposure and tonal transformation with attention to information limits, noise, and rendering budgets.",
  },
  "fisica-simulacoes": {
    name: "Physics & Simulation",
    description:
      "Models of motion, forces, contact, and collision for rigid bodies and vehicles. Exposes units, time discretization, integrator stability, and the limits of approximations used in suspension and continuous detection.",
  },
  "particulas-fluidos": {
    name: "Particles & Fluids",
    description:
      "Surface waves, transport by velocity fields, and particle systems. Connects natural effects to mathematical models and parallel implementations, distinguishing kinematic animation from mass conservation and fluid dynamics.",
  },
  "animacao-comportamento": {
    name: "Animation & Behavior",
    description:
      "Articulated motion, trajectories, and collective coordination. Combines curve geometry and kinematics with local steering rules to produce controllable animation while avoiding unintended frame-rate dependence.",
  },
  "performance-gpu": {
    name: "GPU Programming & Performance",
    description:
      "Organizing work between CPU and GPU, draw calls, level-of-detail selection, and parallel computation. Guides decisions through timing and memory measurements, device limits, and culling and batching strategies.",
  },
  "ia-agentes": {
    name: "Artificial Intelligence & Agents",
    description:
      "Pathfinding and explicit decision structures for autonomous agents. Examines costs, heuristics, states, and behavior composition without conflating symbolic AI with machine learning models.",
  },
  "materiais-assets-pbr": {
    name: "PBR Materials & Asset Pipeline",
    description:
      "Preparation and exchange of physically plausible materials and assets. Addresses metalness-roughness parametrization, normal maps, layered surfaces, and glTF with channel conventions, color spaces, and portability constraints.",
  },
  "audio-espacial": {
    name: "Spatial Audio",
    description:
      "Positioning, attenuation, and acoustic response of sound sources in interactive environments. Differentiates binaural cues, occlusion by obstacles, and reverberation while accounting for browser permissions and processing cost.",
  },
  "arquitetura-software": {
    name: "Software Architecture",
    description:
      "Structures for organizing state, time, resources, and processing in 3D applications. Covers data-oriented composition, fixed update loops, and object reuse, with explicit lifecycle contracts and verifiable responsibilities.",
  },
  "threejs-web-3d": {
    name: "Three.js & Web 3D Ecosystem",
    description:
      "Web ecosystem capabilities for querying and rendering scenes, controlling cameras, and composing render passes. Makes buffer and listener lifecycle management, the renderer loop, and integration points with declarative UIs explicit.",
  },
  "matematica-transversal": {
    name: "Applied Mathematics & Cross-cutting Methods",
    description:
      "Mathematical tools shared across rendering, audio, simulation, and optimization. Covers stochastic estimators, spectral analysis, and iterative methods, detailing convergence hypotheses, error bounds, and numerical validation.",
  },
};
