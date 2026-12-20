// Journey: the bundle of light, drawn on the GPU as a few hundred ribbons with
// real depth. The chapter is pinned; scrolling grows the bundle from a single
// thread to the open fan, and each step lights up as the light reaches it.
import { createProgram, runScene } from "./gl";

const turn = Math.PI * 2;
const SEGMENTS = 150;

// Cross-sections of the bundle, as in the current site (same silhouette).
const stations = [
  { x: 0, y: 0.716, width: 0.002 },
  { x: 0.1, y: 0.704, width: 0.026 },
  { x: 0.28, y: 0.621, width: 0.139 },
  { x: 0.46, y: 0.52, width: 0.165 },
  { x: 0.58, y: 0.467, width: 0.124 },
  { x: 0.68, y: 0.312, width: 0.062 },
  { x: 0.72, y: 0.225, width: 0.032 },
  { x: 0.83, y: 0.283, width: 0.18 },
  { x: 1.04, y: 0.432, width: 0.34 },
];

function sampleBundle() {
  const steps = 80;
  const data = new Float32Array((steps + 1) * 4);
  let segment = 0;
  for (let i = 0; i <= steps; i++) {
    const x = (1.04 * i) / steps;
    if (x > stations[segment + 1].x && segment < stations.length - 2) segment++;
    const start = stations[segment];
    const end = stations[segment + 1];
    const within = (x - start.x) / (end.x - start.x);
    const previous = stations[Math.max(0, segment - 1)];
    const next = stations[Math.min(stations.length - 1, segment + 2)];
    const leftSlope = (end.y - previous.y) / (end.x - previous.x);
    const rightSlope = (next.y - start.y) / (next.x - start.x);
    const span = end.x - start.x;
    const smooth = within * within * (3 - 2 * within);
    const y =
      start.y +
      (end.y - start.y) * smooth +
      span *
        within *
        (1 - within) *
        (leftSlope * (1 - within) - rightSlope * within);
    data.set(
      [
        y,
        start.width + (end.width - start.width) * smooth,
        x * 8.6,
        Math.exp(-((x - 0.722) ** 2) / 0.0045),
      ],
      i * 4,
    );
  }
  return data;
}

const vertex = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aVert;   // along the strand (0..1), side (-1 / 1)
layout(location = 1) in vec4 aShape;  // angle, radius, colour, width
layout(location = 2) in vec4 aLook;   // ribbon, shine, spread (halo), seed
uniform vec4 uSamples[81];            // y, radius, helix, node
uniform vec2 uRes;
uniform vec4 uRect;                   // where the bundle sits, in css px
uniform float uPhase, uSlow, uClock, uFront, uOrbit, uLift, uGain;
out float vSide;
out vec4 vColour;

const vec3 SHADOW[3] = vec3[3](vec3(204., 59., 15.), vec3(235., 97., 30.), vec3(255., 133., 60.));
const vec3 LIGHT[3] = vec3[3](vec3(255., 131., 57.), vec3(255., 188., 104.), vec3(255., 223., 164.));

vec3 place(float along) {
  float f = clamp(along, 0.0, 1.0) * 80.0;
  int i = int(min(floor(f), 79.0));
  vec4 s = mix(uSamples[i], uSamples[i + 1], f - float(i));
  float x = 1.04 * along;
  float entrance = min(1.0, x * 2.7);
  float torsion = 0.72 * sin(uPhase) + 0.24 * sin(uSlow);
  float twist = s.z + torsion * (0.62 + 0.6 * x) * entrance;
  float offset = entrance * (1.0 - 0.75 * s.w) * (0.082 * sin(uPhase - s.z * 0.76) + uLift * 0.105);
  float breath = 1.0 + 0.19 * cos(uPhase - 0.72) + 0.19 * sin(uPhase - s.z * 0.58);
  float rolled = aShape.x + twist;
  float radial = aShape.y * s.y * breath;
  float depth = radial * 1.79 * sin(rolled);
  float spread = radial * cos(rolled);
  float perspective = 1.0 / (1.0 + depth * 0.48);
  float fold = s.y * 0.24 * sin(twist * 0.72 + aLook.x * 2.0 + uPhase * 0.29);
  vec2 q = vec2(x + depth * uOrbit, s.x + (spread + fold + offset) * perspective);
  return vec3(uRect.xy + q * uRect.zw, depth);
}
float pulse(float distance, float head, float tail) {
  float taper = distance > 0.0 ? head : tail;
  return exp(-pow(distance / taper, 2.0));
}

void main() {
  float along = aVert.x;
  vec3 here = place(along);
  vec3 there = place(along + 1.0 / ${SEGMENTS}.0);
  vec2 tangent = normalize(there.xy - here.xy + vec2(1e-4, 0.0));
  vec2 normal = vec2(-tangent.y, tangent.x);

  // Strands away from the focal plane go soft, like a shallow depth of field.
  float blur = 1.0 + 4.5 * max(0.0, abs(here.z) - 0.09);
  float halfWidth = (aShape.w * 0.5 + 0.7) * aLook.z * blur;
  vec2 position = here.xy + normal * aVert.y * halfWidth;

  float x = 1.04 * along;
  int band = int(aShape.z);
  float surge = 1.68 * fract(uClock * 0.42 + aShape.z * 0.038) - 0.23;
  float echo = 1.57 * fract(uClock * 0.42 + 0.51 + aShape.z * 0.026) - 0.2;
  float signal = min(1.0, pulse(x - surge, 0.068, 0.183) + 0.65 * pulse(x - echo, 0.061, 0.12));
  float neck = 0.27 * exp(-pow(x - 0.71, 2.0) / 0.008);
  float gain = (0.18 + 0.67 * signal) * (min(1.0, 0.16 + x * 4.9) - neck);

  // The bundle only exists as far as the scroll has taken it; its tip burns.
  float reach = uFront + 0.035 * (aLook.w - 0.5);
  float grown = smoothstep(reach, reach - 0.07, x);
  float tip = exp(-pow((x - reach + 0.02) / 0.03, 2.0)) * step(uFront, 1.08);
  vec3 colour = mix(SHADOW[band], LIGHT[band], min(1.0, signal + tip)) / 255.0;
  float alpha = (gain + tip * 0.75) * grown * aLook.y * uGain / (blur * aLook.z);

  vSide = aVert.y;
  vColour = vec4(colour, alpha);
  gl_Position = vec4(position.x / uRes.x * 2.0 - 1.0, 1.0 - position.y / uRes.y * 2.0, 0.0, 1.0);
}`;

// Each ribbon fades to nothing at its edges, which is all the smoothing it
// needs. The light also dies away towards the top and the bottom of the
// chapter: the canvas is cleared to the colour of the page, so fading the light
// here gives the picture a mask laid over the canvas would, for nothing.
const fragment = `#version 300 es
precision highp float;
in float vSide;
in vec4 vColour;
out vec4 outColor;
uniform float uHeight;
uniform vec4 uFade;   // from the top: rises from, full at, full until, down to uTail.x at
uniform vec2 uTail;   // what is left there, and where it reaches nothing
void main() {
  float y = 1.0 - gl_FragCoord.y / uHeight;
  float fade = y < uFade.z
    ? clamp((y - uFade.x) / (uFade.y - uFade.x), 0.0, 1.0)
    : y < uFade.w
      ? mix(1.0, uTail.x, (y - uFade.z) / (uFade.w - uFade.z))
      : uTail.x * clamp((uTail.y - y) / (uTail.y - uFade.w), 0.0, 1.0);
  float soft = 1.0 - vSide * vSide;
  outColor = vec4(vColour.rgb * vColour.a * soft * soft * fade, 1.0);
}`;

function buildStrands(perRibbon: number) {
  const shape: number[] = [];
  const look: number[] = [];
  const ribbons = 3;
  for (let index = 0; index < ribbons * perRibbon; index++) {
    const ribbon = index % ribbons;
    const strand = Math.floor(index / ribbons);
    const fraction = strand / (perRibbon - 1);
    const noise = ((index + 1) * 0.61803398875) % 1;
    const angle = (turn * ribbon) / ribbons + (fraction - 0.5) * 1.65;
    const radius = 0.47 + 0.59 * Math.sqrt(noise);
    const colour = (strand + ribbon) % 3;
    const width = 0.7 + 0.5 * noise;
    const shine = 0.64 + 0.32 * noise;
    const seed = (index * 0.754877666) % 1;
    shape.push(angle, radius, colour, width);
    look.push(ribbon, shine, 1, seed);
    if (strand % 9 === 0) {
      // A few strands carry a halo, as light does when it scatters.
      shape.push(angle, radius, colour, width, angle, radius, colour, width);
      look.push(ribbon, shine * 0.42, 3.4, seed, ribbon, shine * 0.3, 9, seed);
    }
  }
  return {
    shape: new Float32Array(shape),
    look: new Float32Array(look),
    count: shape.length / 4,
  };
}

const smooth = (x: number) => {
  const u = Math.max(0, Math.min(1, x));
  return u * u * (3 - 2 * u);
};

/**
 * Draws the bundle on `canvas` inside the journey chapter and lights its steps.
 * Returns false when the browser cannot draw it. Everything stops when
 * `signal` is aborted.
 */
export function mountFibres(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const section = canvas.closest("section");
  const holder = canvas.parentElement;
  const pin = section?.parentElement;
  const list = section?.querySelector(".steps");
  // No multisampling: it cost three quarters of the frame and the ribbons are
  // already soft-edged.
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl || !section || !holder || !pin || !list) return false;
  const { program, uniforms } = createProgram(gl, vertex, fragment);
  // Until the first frame the canvas is the colour of the page behind it.
  gl.clearColor(0.012, 0.012, 0.012, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);

  const wide = window.matchMedia("(min-width: 801px)");
  const strands = buildStrands(wide.matches ? 120 : 64);
  const strip = new Float32Array((SEGMENTS + 1) * 4);
  for (let i = 0; i <= SEGMENTS; i++) {
    strip.set([i / SEGMENTS, -1, i / SEGMENTS, 1], i * 4);
  }

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const feed = (
    location: number,
    data: Float32Array,
    size: number,
    divisor: number,
  ) => {
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(location, divisor);
  };
  feed(0, strip, 2, 0);
  feed(1, strands.shape, 4, 1);
  feed(2, strands.look, 4, 1);
  const samples = sampleBundle();

  const steps = [...list.querySelectorAll<HTMLElement>("article")];
  const told = steps.map(() => ["", ""]);
  const view = { orbit: 0, lift: 0, progress: 0 };
  let pointer: { x: number; y: number; inside: boolean } | null = null;

  function progress() {
    if (!wide.matches) {
      // Small screens: the band stays under the header while the steps pass below it.
      const band = holder!.getBoundingClientRect();
      const box = list!.getBoundingClientRect();
      const from = window.innerHeight * 0.92;
      return (from - box.top) / (box.height + from - band.bottom - 90);
    }
    const box = pin!.getBoundingClientRect();
    const travel = box.height - window.innerHeight;
    if (travel < window.innerHeight * 0.5) {
      // Short windows do not pin the chapter: the bundle opens while it scrolls into place.
      return (window.innerHeight * 0.8 - box.top) / (window.innerHeight * 0.82);
    }
    // A little of the bundle is already there as the chapter comes into view.
    return (
      (-box.top + window.innerHeight * 0.3) /
      (travel + window.innerHeight * 0.3)
    );
  }

  const scene = runScene(canvas, {
    lost() {
      holder.setAttribute("data-lost", "");
      for (const step of steps) {
        step.style.setProperty("--fill", "1");
        step.style.setProperty("--lit", "1");
      }
    },
    draw({ width, height, elapsed, delta }) {
      const target = Math.max(0, Math.min(1, progress()));
      view.progress += (target - view.progress) * (1 - Math.exp(-delta / 170));
      const p = view.progress;
      const near = pointer && pointer.inside ? pointer : null;
      const ease = 1 - Math.exp(-delta / 240);
      view.orbit += ((near?.x ?? 0) - view.orbit) * ease;
      view.lift += ((near?.y ?? 0) - view.lift) * ease;

      // Wide screens: the canvas fills the chapter. Narrow ones: a band under the header.
      const pinned = wide.matches;
      let rect: number[];
      let front: number;
      let onScreen: number;
      if (pinned) {
        // Start close on the single thread, pull back as the bundle opens.
        const zoom = 1 + 0.4 * (1 - smooth(p * 1.15));
        const baseHeight = height * 0.56;
        const anchorY = 0.025 * height + 0.716 * baseHeight;
        onScreen = 0.07 + 1.08 * smooth(p);
        front = onScreen / zoom;
        rect = [
          0,
          anchorY - 0.716 * baseHeight * zoom,
          width * zoom,
          baseHeight * zoom,
        ];
      } else {
        // Narrow screens look through a window that travels along the bundle.
        const length = Math.max(width * 2.5, height * 2.6);
        const pan = (length * 1.04 - width) * smooth(p);
        onScreen = p;
        front = (pan + width * (0.3 + 0.75 * smooth(p * 3))) / length;
        rect = [-pan, height * 0.03, length, height * 0.94];
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0.012, 0.012, 0.012, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform4fv(uniforms.uSamples, samples);
      gl.uniform2f(uniforms.uRes, width, height);
      gl.uniform4f(uniforms.uRect, rect[0], rect[1], rect[2], rect[3]);
      gl.uniform1f(uniforms.uPhase, (turn * elapsed) / 5600);
      gl.uniform1f(uniforms.uSlow, (turn * elapsed) / 8800);
      gl.uniform1f(uniforms.uClock, elapsed / 1000);
      gl.uniform1f(uniforms.uFront, front);
      gl.uniform1f(
        uniforms.uOrbit,
        0.062 * Math.sin((turn * elapsed) / 8800) +
          view.orbit * 0.12 +
          (p - 0.5) * 0.2,
      );
      gl.uniform1f(uniforms.uLift, view.lift);
      gl.uniform1f(uniforms.uGain, wide.matches ? 0.62 : 0.8);
      gl.uniform1f(uniforms.uHeight, canvas.height);
      // Wide: full from 14% to the middle, a trace of it left at 62%, gone at 74%.
      if (pinned) {
        gl.uniform4f(uniforms.uFade, 0.02, 0.14, 0.5, 0.62);
        gl.uniform2f(uniforms.uTail, 68 / 255, 0.74);
      } else {
        gl.uniform4f(uniforms.uFade, 0, 0.16, 0.8, 1);
        gl.uniform2f(uniforms.uTail, 0, 2);
      }
      gl.drawArraysInstanced(
        gl.TRIANGLE_STRIP,
        0,
        (SEGMENTS + 1) * 2,
        strands.count,
      );

      // The three steps answer the light.
      const bandBottom = pinned ? 0 : holder.getBoundingClientRect().bottom;
      steps.forEach((step, k) => {
        const fill = pinned
          ? Math.max(0, Math.min(1, (onScreen - 0.02) * steps.length - k))
          : Math.max(
              0,
              Math.min(
                1,
                (window.innerHeight * 0.86 - step.getBoundingClientRect().top) /
                  (window.innerHeight * 0.86 - bandBottom - 40),
              ),
            );
        // The page is only told when a step actually changes.
        const filled = fill.toFixed(3);
        const lit = smooth(fill / 0.3).toFixed(3);
        if (filled !== told[k][0]) {
          step.style.setProperty("--fill", (told[k][0] = filled));
        }
        if (lit !== told[k][1]) {
          step.style.setProperty("--lit", (told[k][1] = lit));
        }
      });
    },
  });

  window.addEventListener(
    "pointermove",
    (event) => {
      if (event.pointerType === "touch") return;
      const box = canvas.getBoundingClientRect();
      pointer = {
        x: (2 * event.clientX) / window.innerWidth - 1,
        y: event.clientY / window.innerHeight - 0.5,
        inside: event.clientY >= box.top && event.clientY <= box.bottom,
      };
    },
    { passive: true, signal },
  );
  window.addEventListener("scroll", scene.wake, { passive: true, signal });
  signal.addEventListener("abort", scene.dispose);
  return true;
}
