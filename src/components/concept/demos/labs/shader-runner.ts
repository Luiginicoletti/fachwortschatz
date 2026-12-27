import { SHADER_PRELUDE } from "./shader-prelude";
import type { LabRunner, ShaderLab } from "./lab-types";

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

/** Quadro acima disso, por um tempo, faz o lab baixar a própria resolução. */
const SLOW_FRAME_S = 0.03;
const SLOW_FRAME_LIMIT = 24;
const MIN_QUALITY = 0.4;

interface Pass {
  program: WebGLProgram;
  uniforms: Map<string, WebGLUniformLocation | null>;
  scale: number;
  texture: WebGLTexture | null;
  framebuffer: WebGLFramebuffer | null;
}

export function createShaderRunner(
  canvas: HTMLCanvasElement,
  lab: ShaderLab,
  size: { width: number; height: number; dpr: number },
): LabRunner {
  const context = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: "high-performance",
  });
  if (!context) throw new Error("WebGL 2 unavailable");
  const gl = context;

  function compile(type: number, source: string): WebGLShader {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    return shader;
  }

  const vertex = compile(gl.VERTEX_SHADER, VERTEX);
  const samplers = (lab.passes ?? [])
    .map((_, index) => `uniform sampler2D uPass${index};`)
    .join("\n");
  const params = lab.controls
    .map((control) => `uniform float u_${control.key};`)
    .join("\n");

  function createPass(source: string, scale: number, target: boolean): Pass {
    const fragment = compile(
      gl.FRAGMENT_SHADER,
      `${SHADER_PRELUDE}\n${samplers}\n${params}\n${source}`,
    );
    const program = gl.createProgram()!;
    gl.attachShader(program, vertex);
    gl.attachShader(program, fragment);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(
        gl.getShaderInfoLog(fragment) || gl.getProgramInfoLog(program) || "",
      );
    }
    gl.deleteShader(fragment);
    return {
      program,
      uniforms: new Map(),
      scale,
      texture: target ? gl.createTexture() : null,
      framebuffer: target ? gl.createFramebuffer() : null,
    };
  }

  if (lab.passes?.length && !gl.getExtension("EXT_color_buffer_float")) {
    throw new Error("Float render targets unavailable");
  }
  const passes = [
    ...(lab.passes ?? []).map((pass) =>
      createPass(pass.fragment, pass.scale, true),
    ),
    createPass(lab.fragment, 1, false),
  ];
  const vao = gl.createVertexArray();

  let quality = 1;
  let slowFrames = 0;
  let time = 0;

  function resize(): void {
    const ratio = Math.min(size.dpr, lab.maxDpr) * quality;
    canvas.width = Math.max(1, Math.round(size.width * ratio));
    canvas.height = Math.max(1, Math.round(size.height * ratio));
    for (const pass of passes) {
      if (!pass.texture) continue;
      gl.bindTexture(gl.TEXTURE_2D, pass.texture);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA16F,
        Math.max(1, Math.round(canvas.width * pass.scale)),
        Math.max(1, Math.round(canvas.height * pass.scale)),
        0,
        gl.RGBA,
        gl.HALF_FLOAT,
        null,
      );
      for (const [name, value] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ] as const) {
        gl.texParameteri(gl.TEXTURE_2D, name, value);
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, pass.framebuffer);
      gl.framebufferTexture2D(
        gl.FRAMEBUFFER,
        gl.COLOR_ATTACHMENT0,
        gl.TEXTURE_2D,
        pass.texture,
        0,
      );
    }
  }
  resize();

  function locate(pass: Pass, name: string): WebGLUniformLocation | null {
    if (!pass.uniforms.has(name)) {
      pass.uniforms.set(name, gl.getUniformLocation(pass.program, name));
    }
    return pass.uniforms.get(name) ?? null;
  }

  return {
    frame(dt, values, pointer) {
      time += Math.min(dt, 0.1);
      slowFrames = dt > SLOW_FRAME_S ? slowFrames + 1 : Math.max(0, slowFrames - 1);
      if (slowFrames > SLOW_FRAME_LIMIT && quality > MIN_QUALITY) {
        quality = Math.max(MIN_QUALITY, quality * 0.75);
        slowFrames = 0;
        resize();
      }

      gl.bindVertexArray(vao);
      passes.forEach((pass, index) => {
        const width = Math.max(1, Math.round(canvas.width * pass.scale));
        const height = Math.max(1, Math.round(canvas.height * pass.scale));
        gl.bindFramebuffer(gl.FRAMEBUFFER, pass.framebuffer);
        gl.viewport(0, 0, width, height);
        gl.useProgram(pass.program);
        gl.uniform2f(locate(pass, "uResolution"), width, height);
        gl.uniform1f(locate(pass, "uTime"), time);
        gl.uniform2f(locate(pass, "uPointer"), pointer.x, pointer.y);
        for (const control of lab.controls) {
          gl.uniform1f(locate(pass, `u_${control.key}`), values[control.key]);
        }
        for (let source = 0; source < index; source += 1) {
          gl.activeTexture(gl.TEXTURE0 + source);
          gl.bindTexture(gl.TEXTURE_2D, passes[source].texture);
          gl.uniform1i(locate(pass, `uPass${source}`), source);
        }
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      });
    },
    dispose() {
      for (const pass of passes) {
        gl.deleteProgram(pass.program);
        gl.deleteTexture(pass.texture);
        gl.deleteFramebuffer(pass.framebuffer);
      }
      gl.deleteShader(vertex);
      gl.deleteVertexArray(vao);
    },
  };
}
