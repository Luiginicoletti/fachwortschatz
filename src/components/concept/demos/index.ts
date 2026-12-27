import type { ComponentType } from "react";
import { AStarDemo } from "./astar";
import { BoidsDemo } from "./boids";
import { DelaunayDemo } from "./delaunay";
import { FbmNoiseDemo } from "./fbm-noise";
import { AdvectionDemo, CurlNoiseDemo, ParticleSystemDemo } from "./flow-lab";
import { FresnelDemo } from "./fresnel";
import { GlassDropsDemo } from "./glass-drops";
import { GerstnerWavesDemo } from "./gerstner-waves";
import { PoissonDiskDemo } from "./poisson-disk";
import { labDemo } from "./labs/lab-demo";
import { SdfRaymarchDemo } from "./sdf-raymarch";
import { SpringDamperDemo } from "./spring-damper";
import { VoronoiDemo } from "./voronoi";
import type { DemoComponentProps, DemoKey } from "./types";

export const DEMO_REGISTRY: Record<DemoKey, ComponentType<DemoComponentProps>> = {
  "particle-system": ParticleSystemDemo,
  "curl-noise": CurlNoiseDemo,
  advection: AdvectionDemo,
  "glass-drops": GlassDropsDemo,
  "poisson-disk": PoissonDiskDemo,
  voronoi: VoronoiDemo,
  delaunay: DelaunayDemo,
  "fbm-noise": FbmNoiseDemo,
  "spring-damper": SpringDamperDemo,
  boids: BoidsDemo,
  astar: AStarDemo,
  "gerstner-waves": GerstnerWavesDemo,
  "sdf-raymarch": SdfRaymarchDemo,
  fresnel: FresnelDemo,
  "pbr-material": labDemo("pbr-material"),
  "surface-relief": labDemo("surface-relief"),
  "sdf-shadow": labDemo("sdf-shadow"),
  "tone-mapping": labDemo("tone-mapping"),
  lens: labDemo("lens"),
  bloom: labDemo("bloom"),
  "depth-of-field": labDemo("depth-of-field"),
  atmosphere: labDemo("atmosphere"),
  "light-shafts": labDemo("light-shafts"),
  "domain-warping": labDemo("domain-warping"),
  iridescence: labDemo("iridescence"),
  clouds: labDemo("clouds"),
  refraction: labDemo("refraction"),
  "inverse-kinematics": labDemo("inverse-kinematics"),
  cloth: labDemo("cloth"),
  hitstop: labDemo("hitstop"),
  "catmull-rom": labDemo("catmull-rom"),
};

export { DEMO_METADATA, isValidDemoKey } from "./types";
export type { DemoComponentProps, DemoKey, DemoLegendItem, DemoMetadata, TelemetryItem } from "./types";
