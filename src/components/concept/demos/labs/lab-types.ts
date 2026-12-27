import type { TelemetryItem } from "../types";

export interface LabText {
  pt: string;
  en: string;
}

export type LabControl =
  | {
      kind: "range";
      key: string;
      label: LabText;
      min: number;
      max: number;
      step: number;
      initial: number;
      format?: (value: number) => string;
    }
  | {
      kind: "choice";
      key: string;
      label: LabText;
      initial: number;
      options: ReadonlyArray<{ value: number; label: LabText }>;
    }
  | { kind: "toggle"; key: string; label: LabText; initial: 0 | 1 };

/** Valor atual de cada controle. Interruptores valem 0 ou 1. */
export type LabValues = Record<string, number>;

export interface LabPointer {
  /** Posição no canvas de 0 a 1, com y para cima. */
  x: number;
  y: number;
  down: boolean;
}

interface LabBase {
  canvasLabel: LabText;
  controls: readonly LabControl[];
  /** Onde o cursor começa, antes de a pessoa mexer. */
  pointer: readonly [x: number, y: number];
  /** Ajustes iniciais por conceito, quando o mesmo lab serve a vários. */
  presets?: Readonly<Record<string, LabValues>>;
  telemetry?: (
    values: LabValues,
    pointer: LabPointer,
    en: boolean,
  ) => TelemetryItem[];
}

export interface ShaderPass {
  fragment: string;
  /** Fração da resolução do canvas. */
  scale: number;
}

/**
 * Lab de fragment shader em tela cheia. Uniforms fornecidos: `uResolution`,
 * `uTime`, `uPointer` e um `float` por controle (`u_<key>`).
 */
export interface ShaderLab extends LabBase {
  kind: "shader";
  fragment: string;
  /** Passes anteriores, em HDR; o shader seguinte lê em `uPass0`, `uPass1`... */
  passes?: readonly ShaderPass[];
  /** Sem animação, o quadro só é refeito quando algo muda. */
  animated: boolean;
  maxDpr: number;
}

export interface CanvasSimulation {
  step(dt: number, values: LabValues, pointer: LabPointer): void;
  draw(ctx: CanvasRenderingContext2D, values: LabValues): void;
  press?(x: number, y: number, values: LabValues): void;
  release?(): void;
  telemetry?(en: boolean): TelemetryItem[];
}

export interface CanvasLab extends LabBase {
  kind: "canvas";
  create(width: number, height: number): CanvasSimulation;
}

export type Lab = ShaderLab | CanvasLab;

/** O que a moldura do lab usa para desenhar, seja shader ou canvas 2D. */
export interface LabRunner {
  frame(dt: number, values: LabValues, pointer: LabPointer): void;
  press?(x: number, y: number, values: LabValues): void;
  release?(): void;
  telemetry?(en: boolean): TelemetryItem[];
  dispose(): void;
}
