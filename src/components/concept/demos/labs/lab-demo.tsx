"use client";

import { useEffect, useState } from "react";
import type { DemoComponentProps, LabKey } from "../types";
import { LabFrame } from "./lab-frame";
import { LabStatus } from "./lab-status";
import type { Lab } from "./lab-types";

/** Cada lab vira um arquivo à parte, baixado só na página que o usa. */
const LAB_LOADERS: Record<LabKey, () => Promise<Lab>> = {
  "pbr-material": async () =>
    (await import("./shaders/pbr-material")).pbrMaterialLab,
  "surface-relief": async () =>
    (await import("./shaders/surface-relief")).surfaceReliefLab,
  "sdf-shadow": async () => (await import("./shaders/sdf-shadow")).sdfShadowLab,
  "tone-mapping": async () =>
    (await import("./shaders/tone-mapping")).toneMappingLab,
  lens: async () => (await import("./shaders/lens")).lensLab,
  bloom: async () => (await import("./shaders/bloom")).bloomLab,
  "depth-of-field": async () =>
    (await import("./shaders/depth-of-field")).depthOfFieldLab,
  atmosphere: async () =>
    (await import("./shaders/atmosphere")).atmosphereLab,
  "light-shafts": async () =>
    (await import("./shaders/light-shafts")).lightShaftsLab,
  "domain-warping": async () =>
    (await import("./shaders/domain-warping")).domainWarpingLab,
  iridescence: async () =>
    (await import("./shaders/iridescence")).iridescenceLab,
  clouds: async () => (await import("./shaders/clouds")).cloudsLab,
  refraction: async () => (await import("./shaders/refraction")).refractionLab,
  "inverse-kinematics": async () =>
    (await import("./canvas/inverse-kinematics")).inverseKinematicsLab,
  cloth: async () => (await import("./canvas/cloth")).clothLab,
  hitstop: async () => (await import("./canvas/hitstop")).hitstopLab,
  "catmull-rom": async () =>
    (await import("./canvas/catmull-rom")).catmullRomLab,
};

export function labDemo(labKey: LabKey) {
  return function LabDemo(props: DemoComponentProps) {
    const { onAvailabilityChange } = props;
    const [lab, setLab] = useState<Lab | null>(null);
    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
      let cancelled = false;
      LAB_LOADERS[labKey]().then(
        (loaded) => {
          if (!cancelled) setLab(loaded);
        },
        () => {
          if (cancelled) return;
          setFailed(true);
          onAvailabilityChange?.(false);
        },
      );
      return () => {
        cancelled = true;
      };
    }, [attempt, onAvailabilityChange]);

    if (lab) return <LabFrame lab={lab} {...props} />;
    return (
      <div className="relative h-[290px] sm:h-[380px]">
        <LabStatus
          failed={failed}
          onRetry={() => {
            setFailed(false);
            setAttempt((count) => count + 1);
          }}
        />
      </div>
    );
  };
}
