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
};

export { DEMO_METADATA, isValidDemoKey } from "./types";
export type { DemoComponentProps, DemoKey, DemoLegendItem, DemoMetadata, TelemetryItem } from "./types";
