"use client";

import { useEffect, useRef } from "react";

/*
 * A small water simulation. A coarse velocity field moves a finer colour field:
 * the cursor pushes the water, pressure keeps it from compressing (which is what
 * makes it swirl), and the colours slowly settle back into the gradient.
 */
const FLOW_SIZE = 128; // velocity cells along the shorter side
const COLOUR_SIZE = 512; // colour cells along the shorter side
const SOLVER_STEPS = 24;

const vertex = `#version 300 es
out vec2 uv;
void main() {
  uv = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0);
}`;

const head = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 uv;
out vec4 result;
`;

// The cursor's path during this frame. Measuring from the whole segment leaves no gaps in a fast flick.
const path = `
uniform vec2 from, to;
uniform float aspect;
vec2 offPath() {
  vec2 scale = vec2(aspect, 1.0);
  vec2 p = (uv - from) * scale, line = (to - from) * scale;
  return p - line * clamp(dot(p, line) / max(dot(line, line), 1e-8), 0.0, 1.0);
}`;

const flowShader = `${head}${path}
uniform sampler2D velocity;
uniform vec2 texel, push;
uniform float dt, grip;
void main() {
  vec2 back = uv - dt * texture(velocity, uv).xy * texel;
  vec2 v = texture(velocity, back).xy * exp(-0.55 * dt);
  vec2 off = offPath();
  result = vec4(mix(v, push, grip * exp(-dot(off, off) / 0.0064)), 0.0, 1.0);
}`;

const neighbours = `
uniform vec2 texel;
#define AT(map, x, y) texture(map, uv + vec2(x, y) * texel)
`;

const divergenceShader = `${head}${neighbours}
uniform sampler2D velocity;
void main() {
  float d = AT(velocity, 1, 0).x - AT(velocity, -1, 0).x + AT(velocity, 0, 1).y - AT(velocity, 0, -1).y;
  result = vec4(0.5 * d, 0.0, 0.0, 1.0);
}`;

const pressureShader = `${head}${neighbours}
uniform sampler2D pressure, divergence;
void main() {
  float sum = AT(pressure, 1, 0).x + AT(pressure, -1, 0).x + AT(pressure, 0, 1).x + AT(pressure, 0, -1).x;
  result = vec4(0.25 * (sum - texture(divergence, uv).x), 0.0, 0.0, 1.0);
}`;

const projectShader = `${head}${neighbours}
uniform sampler2D pressure, velocity;
void main() {
  vec2 slope = vec2(AT(pressure, 1, 0).x - AT(pressure, -1, 0).x, AT(pressure, 0, 1).x - AT(pressure, 0, -1).x);
  result = vec4(texture(velocity, uv).xy - 0.5 * slope, 0.0, 1.0);
}`;

const colourShader = `${head}${path}
uniform sampler2D velocity, colour;
uniform vec2 texel;
uniform float dt, time, settle, paint;
uniform vec3 ink, blue, pink;

float blob(vec2 p, vec2 centre, float radius) {
  return smoothstep(radius, 0.0, distance(p, centre));
}

// The resting gradient, drifting very slowly.
vec3 rest() {
  vec2 p = uv * vec2(aspect, 1.0);
  p += 0.05 * vec2(sin(p.y * 4.0 + time * 0.35), cos(p.x * 3.0 + time * 0.28));
  vec3 c = mix(ink, blue, 0.40 * blob(p, vec2(0.10 * aspect, -0.02), 0.95));
  c = mix(c, pink, 0.27 * blob(p, vec2(0.93 * aspect, 0.28), 0.80));
  return mix(c, blue, 0.17 * blob(p, vec2(0.50 * aspect, 0.55), 0.65));
}

void main() {
  vec2 back = uv - dt * texture(velocity, uv).xy * texel;
  vec3 c = mix(texture(colour, back).rgb, rest(), settle);

  // Blue goes in on one side of the stroke and pink on the other, so the swirls fold them together.
  vec2 off = offPath();
  vec2 line = (to - from) * vec2(aspect, 1.0);
  float side = (line.x * off.y - line.y * off.x) / max(length(line), 1e-5);
  vec3 added = mix(blue, pink, smoothstep(-0.04, 0.04, side));
  result = vec4(mix(c, added, paint * exp(-dot(off, off) / 0.0036)), 1.0);
}`;

const showShader = `${head}
uniform sampler2D colour;
void main() {
  // Dither so the dark gradient does not band.
  float noise = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  result = vec4(texture(colour, uv).rgb + (noise - 0.5) / 255.0, 1.0);
}`;

type Target = { texture: WebGLTexture; buffer: WebGLFramebuffer; width: number; height: number };
type Uniforms = Record<string, number | number[] | Target>;
type Point = [number, number];

function rgb(styles: CSSStyleDeclaration, name: string) {
  const hex = styles.getPropertyValue(name).trim().slice(1);
  return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
}

/** Gradient the cursor stirs like water. Without WebGL 2 the CSS gradient behind shows. */
export function MixBackground() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas?.getContext("webgl2", { antialias: false, depth: false });
    if (!canvas || !gl) return;
    // Needed to render into the half-float textures the simulation lives in.
    if (!gl.getExtension("EXT_color_buffer_float")) return;

    const compile = (fragment: string) => {
      const program = gl.createProgram()!;
      for (const [type, source] of [
        [gl.VERTEX_SHADER, vertex],
        [gl.FRAGMENT_SHADER, fragment],
      ] as const) {
        const shader = gl.createShader(type)!;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
      }
      gl.linkProgram(program);
      const locations = new Map<string, WebGLUniformLocation | null>();

      const run = (into: Target | null, uniforms: Uniforms) => {
        gl.useProgram(program);
        let unit = 0;
        for (const [name, value] of Object.entries(uniforms)) {
          if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
          const location = locations.get(name)!;
          if (typeof value === "number") gl.uniform1f(location, value);
          else if (Array.isArray(value)) {
            if (value.length === 2) gl.uniform2fv(location, value);
            else gl.uniform3fv(location, value);
          } else {
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, value.texture);
            gl.uniform1i(location, unit++);
          }
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, into?.buffer ?? null);
        gl.viewport(0, 0, into?.width ?? canvas.width, into?.height ?? canvas.height);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };

      return { program, run };
    };

    const passes = {
      flow: compile(flowShader),
      divergence: compile(divergenceShader),
      pressure: compile(pressureShader),
      project: compile(projectShader),
      colour: compile(colourShader),
      show: compile(showShader),
    };
    if (Object.values(passes).some(({ program }) => !gl.getProgramParameter(program, gl.LINK_STATUS))) return;

    const targets: Target[] = [];
    const createTarget = (width: number, height: number): Target => {
      const texture = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      const buffer = gl.createFramebuffer()!;
      gl.bindFramebuffer(gl.FRAMEBUFFER, buffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      const target = { texture, buffer, width, height };
      targets.push(target);
      return target;
    };

    // A field is read from one texture while the next step is written to the other.
    const createField = (width: number, height: number) => {
      const field = {
        read: createTarget(width, height),
        write: createTarget(width, height),
        swap: () => ([field.read, field.write] = [field.write, field.read]),
      };
      return field;
    };

    const clear = () => {
      for (const { texture, buffer } of targets.splice(0)) {
        gl.deleteTexture(texture);
        gl.deleteFramebuffer(buffer);
      }
    };

    const styles = getComputedStyle(canvas);
    const palette = {
      ink: rgb(styles, "--ink"),
      blue: rgb(styles, "--accent-blue"),
      pink: rgb(styles, "--accent-pink"),
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let aspect = 1;
    let fields: ReturnType<typeof build> | null = null;
    let target: Point | null = null; // where the cursor is
    let stirrer: Point | null = null; // eases after it, which smooths out jittery input
    let frame = 0;
    let last = 0;

    const build = () => {
      clear();
      const grid = (short: number): Point =>
        aspect >= 1 ? [Math.round(short * aspect), short] : [short, Math.round(short / aspect)];
      const flow = grid(FLOW_SIZE);
      return {
        texel: [1 / flow[0], 1 / flow[1]],
        cells: flow,
        velocity: createField(...flow),
        pressure: createField(...flow),
        divergence: createTarget(...flow),
        colour: createField(...grid(COLOUR_SIZE)),
      };
    };

    const paintColour = (dt: number, time: number, settle: number, paint: number, from: Point, to: Point) => {
      const { velocity, colour, texel } = fields!;
      passes.colour.run(colour.write, {
        ...palette,
        velocity: velocity.read,
        colour: colour.read,
        texel,
        dt,
        time,
        settle,
        paint,
        aspect,
        from,
        to,
      });
      colour.swap();
      passes.show.run(null, { colour: colour.read });
    };

    const step = (ms: number) => {
      frame = requestAnimationFrame(step);
      const dt = Math.min((ms - last) / 1000, 1 / 30);
      last = ms;
      if (!fields || dt <= 0) return;
      const { velocity, pressure, divergence, texel, cells } = fields;

      let from: Point = [0, 0];
      let to: Point = [0, 0];
      let travel = 0; // distance stirred this frame, in canvas heights
      if (target && stirrer) {
        const ease = 1 - Math.exp(-14 * dt);
        from = stirrer;
        to = [from[0] + (target[0] - from[0]) * ease, from[1] + (target[1] - from[1]) * ease];
        stirrer = to;
        travel = Math.hypot((to[0] - from[0]) * aspect, to[1] - from[1]);
      }
      const push = [((to[0] - from[0]) * cells[0]) / dt, ((to[1] - from[1]) * cells[1]) / dt];
      const limit = Math.min(1, 300 / (Math.hypot(...push) || 1));

      passes.flow.run(velocity.write, {
        velocity: velocity.read,
        texel,
        push: [push[0] * limit, push[1] * limit],
        dt,
        grip: 1 - Math.exp(-30 * travel),
        aspect,
        from,
        to,
      });
      velocity.swap();

      passes.divergence.run(divergence, { velocity: velocity.read, texel });
      for (let i = 0; i < SOLVER_STEPS; i++) {
        passes.pressure.run(pressure.write, { pressure: pressure.read, divergence, texel });
        pressure.swap();
      }
      passes.project.run(velocity.write, { pressure: pressure.read, velocity: velocity.read, texel });
      velocity.swap();

      paintColour(dt, ms / 1000, 1 - Math.exp(-0.3 * dt), 1 - Math.exp(-7 * travel), from, to);
    };

    const resize = () => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (!width || !height || (fields && width === canvas.width && height === canvas.height)) return;
      canvas.width = width;
      canvas.height = height;
      aspect = width / height;
      fields = build();
      paintColour(0, last / 1000, 1, 0, [0, 0], [0, 0]); // fill with the resting gradient
    };

    const move = (event: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      target = [(event.clientX - box.left) / box.width, (box.bottom - event.clientY) / box.height];
      stirrer ??= target;
    };
    // Forget the old position, so coming back elsewhere does not draw a stroke across the screen.
    const lift = () => {
      target = stirrer = null;
    };
    const release = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") lift();
    };

    const resizer = new ResizeObserver(resize);
    resizer.observe(canvas);
    resize();

    // Only simulate while the background is on screen.
    const visibility = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting && !still) frame = requestAnimationFrame(step);
    });
    visibility.observe(canvas);

    if (!still) {
      window.addEventListener("pointermove", move, { passive: true });
      window.addEventListener("pointerup", release);
      window.addEventListener("pointercancel", lift);
      document.documentElement.addEventListener("pointerleave", lift);
    }

    return () => {
      cancelAnimationFrame(frame);
      resizer.disconnect();
      visibility.disconnect();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", lift);
      document.documentElement.removeEventListener("pointerleave", lift);
      clear();
      for (const { program } of Object.values(passes)) gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}
