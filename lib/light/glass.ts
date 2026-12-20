// Hero: light, not distortion. The face is never bent. The fluted glass stays
// where the photograph already has it, on the right, and only the light moves:
// it comes on at load, follows the pointer across the skin, and dims on leaving.
import { createProgram, fullscreenVertex, loadTexture, runScene } from "./gl";

// The fluted pane: fourteen blades of uneven width, repeated.
const BLADES = [
  0.052, 0.088, 0.066, 0.11, 0.048, 0.092, 0.058, 0.104, 0.07, 0.05, 0.096,
  0.062, 0.108, 0.056,
];
const TOTAL = 1.06;
// The disc of samples a lens out of focus spreads a point over.
const DISC = Array.from({ length: 14 }, (_, i) => {
  const angle = i * 2.39996;
  const reach = Math.sqrt((i + 0.5) / 14);
  return `vec2(${(Math.cos(angle) * reach).toFixed(7)}, ${(Math.sin(angle) * reach).toFixed(7)})`;
});

// Every lookup names its own mip level: the glass and the face are then two
// real branches, and a pixel only pays for the one it belongs to.
const fragment = `#version 300 es
precision highp float;
in vec2 vSt;
out vec4 outColor;
uniform sampler2D uTex;
uniform vec2 uRes;
uniform float uScale;
uniform float uImgAspect;
uniform float uTexWidth;
uniform vec2 uPos;
uniform float uTime;
uniform vec2 uMouse;
uniform float uZoom;
uniform vec3 uLight;
uniform float uScroll;
uniform float uIntro;
uniform float uRest;
uniform float uUnit;
uniform vec3 uGlint[3];

const int N = 14;
const float W[N] = float[N](${BLADES.map((w) => w.toFixed(3)).join(", ")});
const float TOTAL = ${TOTAL};
const vec2 DISC[N] = vec2[N](${DISC.join(", ")});
const vec3 COPPER = vec3(1.0, 0.404, 0.09);
const vec3 GOLD = vec3(1.0, 0.839, 0.541);
const vec3 LUMA = vec3(0.299, 0.587, 0.114);

vec2 coverScale() {
  float screen = uRes.x / uRes.y;
  return screen > uImgAspect
    ? vec2(1.0, uImgAspect / screen)
    : vec2(screen / uImgAspect, 1.0);
}
vec2 cover(vec2 st) {
  vec2 s = coverScale();
  return st * s + (1.0 - s) * uPos;
}
float hash(float n) { return fract(sin(n * 127.1) * 43758.5453); }
float lum(vec2 uv, float lod) { return dot(textureLod(uTex, uv, lod).rgb, LUMA); }

// Which blade covers x, where we are across it (-0.5..0.5) and how wide it is.
vec3 blade(float x, float left) {
  float g = (x - left) / uUnit;
  float cell = floor(g);
  float r = (g - cell) * TOTAL;
  float acc = 0.0;
  vec3 found = vec3(0.0);
  for (int i = 0; i < N; i++) {
    float w = W[i];
    if (r < acc + w || i == N - 1) {
      found = vec3(cell * float(N) + float(i), (r - acc) / w - 0.5, w * uUnit / TOTAL);
      break;
    }
    acc += w;
  }
  return found;
}

// Out of focus, the way a lens does it: a disc of samples, never a warp.
vec3 soft(vec2 uv, float radius) {
  vec2 reach = radius / uRes * coverScale() / uZoom;
  float texels = uTexWidth * coverScale().x / (uRes.x * uZoom);
  float lod = log2(max(1.0, radius * texels * 0.55));
  vec3 sum = vec3(0.0);
  for (int i = 0; i < N; i++) {
    sum += textureLod(uTex, uv + DISC[i] * reach, lod).rgb;
  }
  return sum / 14.0;
}

void main() {
  float t = uTime;
  float aspect = uRes.x / uRes.y;
  // The whole photograph moves as one object: face and glass stay glued together.
  vec2 q = (vSt - 0.5) / uZoom + 0.5 + uMouse * vec2(-0.006, -0.004);
  float px = 1.0 / (uRes.x * uZoom);
  vec2 uv = cover(q);

  float on = 1.0 - uIntro;
  float blur = 17.0 * uIntro * uIntro + 12.0 * uScroll * uScroll;
  // Texels under one pixel of the screen, across and down: the level a sharp lookup reads.
  vec2 grain = coverScale() * vec2(uTexWidth, uTexWidth / uImgAspect) / (uRes * uScale * uZoom);
  vec3 col;

  float edge = uRest;
  float inGlass = step(edge, q.x);
  float lightSweep = 0.5 + 0.5 * sin(t * 1.03 - 1.08 + uMouse.x * 0.75);
  float focusY = 0.08 + 0.85 * clamp(0.24 + 0.55 * lightSweep + 0.25 * uMouse.y + 0.4 * uScroll, 0.0, 1.0);
  // At load the lamp behind the glass warms up, flares a little, then settles.
  float lamp = smoothstep(0.0, 0.5, on);
  float surge = exp(-pow((on - 0.46) / 0.2, 2.0));
  float boost = lamp * (1.0 + 0.9 * surge + 0.7 * uScroll);

  // The pointer is a lamp held near the face. It lights the skin, it does not bend it.
  vec2 toLight = (uLight.xy - vSt) * vec2(aspect, 1.0);
  float fall = exp(-dot(toLight, toLight) / 0.105);
  float near = exp(-dot(toLight, toLight) / 0.022);

  if (inGlass > 0.5) {
    vec3 b = blade(q.x, edge);
    float id = b.x, c = b.y, w = b.z;
    float rnd = hash(id + 3.0);
    float theta = 0.47 * sin(t * 0.93 + id * 0.65) + 0.42 * uMouse.x + 0.9 * (1.0 - lamp);
    // Each flute shows a wider, mirrored slice of what stands behind it.
    float slice = -(0.95 + 1.45 * rnd);
    float dx = w * (c * (slice - 1.0) - 1.3 * c * abs(c) + 0.95 * sin(theta));
    vec2 guv = cover(vec2(q.x + dx, q.y + 0.003 * sin(theta * 2.0 + id)));
    float spreadUv = w * 0.085 * coverScale().x;
    // A flute squeezes a wider slice into its width: read it from the matching level.
    float squeeze = abs(slice) + 2.6 * abs(c);
    float level = log2(max(1.0, max(grain.x * squeeze, grain.y)));
    vec3 seen = blur > 0.35 ? soft(guv, blur * 0.6) : textureLod(uTex, guv, level).rgb;
    float ahead = lum(guv + vec2(spreadUv, 0.0), 0.0);
    float behind = lum(guv - vec2(spreadUv, 0.0), 0.0);
    seen += COPPER * abs(ahead - behind) * 0.5;

    float rim = abs(c) * 2.0;
    float facing = 0.5 + 0.5 * cos(theta - c * 1.3);
    seen *= mix(1.0, 0.58, pow(rim, 5.0)) * (0.84 + 0.24 * facing);

    float intensity = pow(0.5 + 0.5 * cos(t * 1.94 - id * 0.69 + uMouse.x * 2.5), 3.0);
    float hot = focusY + 0.11 * sin(id * 0.94 + t * 1.11);
    float reach = 0.19 + 0.15 * intensity;
    float glow = exp(-pow((vSt.y - hot) / reach, 2.0) * 2.2);
    float energy = (0.34 + 0.48 * intensity) * boost * (1.0 + 0.9 * fall * uLight.z);
    vec3 warm = mix(COPPER, GOLD, smoothstep(0.4, 1.0, glow));
    seen += warm * glow * energy * (0.22 + 0.4 * facing) * 0.8;

    float fromLeft = (c + 0.5) * w;
    float fromRight = (0.5 - c) * w;
    float lit = smoothstep(1.7 * px, 0.0, fromLeft) * 0.95 + smoothstep(1.1 * px, 0.0, fromRight) * 0.4;
    seen += warm * lit * (0.2 + glow * energy * 1.7) * lamp;
    seen *= 1.0 - 0.3 * smoothstep(5.0 * px, 1.0 * px, fromRight);

    float beam = smoothstep(1.3 / uRes.y, 0.0, abs(vSt.y - focusY)) * (0.42 + 0.41 * cos(t * 2.06));
    seen += mix(COPPER, GOLD, facing) * beam * 0.55 * lamp;
    col = seen * (0.12 + 0.88 * lamp);

    // Three points where the light catches an edge of the pane.
    for (int j = 0; j < 3; j++) {
      float ddx = (q.x - uGlint[j].x) * aspect;
      float ddy = vSt.y - uGlint[j].y;
      float power = uGlint[j].z;
      float core = exp(-(ddx * ddx + ddy * ddy) / 0.00016);
      float streak = exp(-pow(ddx / 0.0035, 2.0)) * exp(-pow(ddy / 0.2, 2.0));
      float flare = exp(-pow(ddy / 0.0035, 2.0)) * exp(-pow(ddx / 0.07, 2.0));
      float halo = exp(-(ddx * ddx + ddy * ddy * 0.36) / 0.012);
      col += (GOLD * (core * 1.1 + streak * 0.5 + flare * 0.3) + COPPER * halo * 0.3) * power;
    }
  } else {
    col = blur > 0.35
      ? soft(uv, blur)
      : textureLod(uTex, uv, log2(max(1.0, max(grain.x, grain.y)))).rgb;
    // The light reaches the face from the glass side, a moment after the lamp.
    float arrive = smoothstep(0.0, 1.0, on * 2.1 - 0.42 - (edge - q.x) * 1.15);
    float luma = dot(col, LUMA);
    col *= arrive;
    col += COPPER * luma * arrive * (1.0 - arrive) * 0.9;

    // Relief read from the photograph itself, so the lamp models the features.
    vec2 e = vec2(1.0, uImgAspect) * 9.0 / uTexWidth;
    vec2 slope = vec2(lum(uv + vec2(e.x, 0.0), 3.6) - lum(uv - vec2(e.x, 0.0), 3.6),
                      lum(uv + vec2(0.0, e.y), 3.6) - lum(uv - vec2(0.0, e.y), 3.6));
    vec3 normal = normalize(vec3(-slope * 7.0, 1.0));
    float facing = clamp(dot(normal, normalize(vec3(toLight, 0.34))), 0.0, 1.0);
    vec3 warm = mix(COPPER, GOLD, 0.3 + 0.4 * near);
    float lampOn = uLight.z * arrive;
    col += warm * luma * fall * (0.2 + 1.25 * facing * facing) * 0.54 * lampOn;
    col += GOLD * pow(luma, 3.0) * near * 0.2 * lampOn;
    col *= 1.0 - 0.14 * lampOn * (1.0 - fall);
    // A soft shoulder, as film has: bright skin warms up instead of burning out.
    vec3 over = max(col - 0.7, 0.0);
    col = min(col, 0.7) + over / (1.0 + over * 2.8);

    // What the pane does to the bare face beside it: a contact shadow, then warm spill.
    float pulse = 0.55 + 0.45 * sin(t * 1.4);
    float beside = edge - q.x;
    col *= 1.0 - 0.3 * exp(-beside / 0.010);
    col += COPPER * (0.25 + luma) * 0.34 * exp(-beside / 0.075) * (0.6 + 0.4 * pulse) * boost
           * exp(-pow((vSt.y - focusY) / 0.42, 2.0));
  }

  // Leaving the chapter: focus lets go and the room dims.
  col *= 1.0 - 0.5 * smoothstep(0.2, 1.0, uScroll);
  outColor = vec4(col, 1.0);
}`;

const clamp = (x: number) => Math.min(1, Math.max(0, x));

/** The left edge of the blade that covers `x`, as the shader finds it. */
function bladeEdge(x: number, left: number, unit: number) {
  const g = (x - left) / unit;
  const r = (g - Math.floor(g)) * TOTAL;
  let acc = 0;
  for (let i = 0; i < BLADES.length; i++) {
    const w = BLADES[i];
    if (r < acc + w || i === BLADES.length - 1) {
      return x - ((r - acc) * unit) / TOTAL;
    }
    acc += w;
  }
  return x;
}
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = (x: number) => {
  const u = clamp(x);
  return u * u * (3 - 2 * u);
};

/**
 * Lights the portrait on `canvas`, above the still `image` it reads.
 * Resolves to false when the browser cannot draw it. Everything stops when
 * `signal` is aborted.
 */
export async function mountGlass(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  { signal, skipIntro }: { signal: AbortSignal; skipIntro: boolean },
) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false });
  if (!gl) return false;

  const { program, uniforms } = createProgram(gl, fullscreenVertex, fragment);
  const {
    texture,
    aspect,
    width: textureWidth,
  } = await loadTexture(gl, image.currentSrc || image.src, { mipmaps: true });
  if (signal.aborted) return true;

  const holder = canvas.parentElement ?? canvas;
  const section = canvas.closest("section") ?? holder;
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  // Where the lamp rests when nobody holds it: high on the glass side of the face.
  const home = { x: 0.66, y: 0.36 };
  const lamp = { x: 0.66, y: 0.36, tx: 0.66, ty: 0.36, power: 0, held: false };
  let introStart = skipIntro ? -1e7 : -1;
  let smoothScroll = 0;
  let position = [0.4, 0.5];
  let rest = 0.8;
  let unit = 0.3;
  const glints = new Float32Array(9);
  const scroll = () =>
    clamp(window.scrollY / Math.max(1, section.clientHeight));

  function measure(width: number, height: number) {
    const [px, py] = getComputedStyle(image).objectPosition.split(" ");
    position = [parseFloat(px) / 100 || 0, parseFloat(py) / 100 || 0.5];
    const screen = width / height;
    const visible = Math.min(1, screen / aspect);
    const painted = (0.775 - (1 - visible) * position[0]) / visible;
    rest = Math.min(0.8, Math.max(0.6, painted));
    const bladePx = Math.min(34, Math.max(17, width * 0.021));
    unit = (14 * bladePx) / width;
    // On a narrow screen the face sits under the title: keep the resting lamp on it.
    home.x = Math.min(0.66, rest - 0.16);
  }

  const scene = runScene(canvas, {
    resize: measure,
    lost: () => holder.setAttribute("data-lost", ""),
    draw({ width, height, elapsed, delta }) {
      if (introStart === -1) introStart = elapsed;
      // Paused before the light came on: show the settled picture, not a dark one.
      if (document.documentElement.classList.contains("still")) {
        introStart = -1e7;
      }
      const since = elapsed - introStart;
      const intro = 1 - easeInOut((since - 140) / 2300);
      const settle = 1 - easeOut(since / 3400);

      const follow = 1 - Math.exp(-delta / 150);
      pointer.x += (pointer.tx - pointer.x) * follow;
      pointer.y += (pointer.ty - pointer.y) * follow;
      smoothScroll += (scroll() - smoothScroll) * (1 - Math.exp(-delta / 120));

      // Left alone, the lamp breathes slowly around its resting place.
      const time = elapsed / 1000;
      if (!lamp.held) {
        lamp.tx = home.x + 0.05 * Math.sin(time * 0.31);
        lamp.ty = home.y + 0.06 * Math.sin(time * 0.23 + 1.3);
      }
      const glide = 1 - Math.exp(-delta / (lamp.held ? 210 : 900));
      lamp.x += (lamp.tx - lamp.x) * glide;
      lamp.y += (lamp.ty - lamp.y) * glide;
      const wanted = lamp.held ? 1 : 0.42;
      lamp.power += (wanted - lamp.power) * (1 - Math.exp(-delta / 420));

      const leaving = easeInOut(smoothScroll);

      // Three points where the light catches an edge of the pane. They are the
      // same for every pixel, so they are placed here, once a frame.
      const lit = clamp((1 - intro) / 0.5);
      const warm = lit * lit * (3 - 2 * lit);
      const surge = Math.exp(-(((1 - intro - 0.46) / 0.2) ** 2));
      const boost = warm * (1 + 0.9 * surge + 0.7 * leaving);
      const sweep = 0.5 + 0.5 * Math.sin(time * 1.03 - 1.08 + pointer.x * 0.75);
      const focus =
        0.08 +
        0.85 * clamp(0.24 + 0.55 * sweep + 0.25 * pointer.y + 0.4 * leaving);
      for (let j = 0; j < 3; j++) {
        const along =
          rest +
          unit * (0.07 + 0.19 * j + 0.05 * Math.sin(time * 0.21 + j * 2.1));
        glints[j * 3] = bladeEdge(along, rest, unit);
        glints[j * 3 + 1] =
          focus + 0.16 * Math.sin(time * 0.83 + j * 2.4) - 0.08 * j;
        glints[j * 3 + 2] =
          (0.5 + 0.5 * Math.cos(time * 1.7 - j * 2.3 + pointer.x * 2)) ** 2 *
          boost;
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(program);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(uniforms.uTex, 0);
      gl.uniform2f(uniforms.uRes, width, height);
      gl.uniform1f(uniforms.uScale, canvas.width / width);
      gl.uniform1f(uniforms.uImgAspect, aspect);
      gl.uniform1f(uniforms.uTexWidth, textureWidth);
      gl.uniform2f(uniforms.uPos, position[0], position[1]);
      gl.uniform1f(uniforms.uTime, time);
      gl.uniform2f(uniforms.uMouse, pointer.x, pointer.y);
      gl.uniform1f(uniforms.uZoom, 1.03 + 0.05 * settle + 0.05 * leaving);
      gl.uniform3f(uniforms.uLight, lamp.x, lamp.y, lamp.power * (1 - leaving));
      gl.uniform1f(uniforms.uScroll, leaving);
      gl.uniform1f(uniforms.uIntro, intro);
      gl.uniform1f(uniforms.uRest, rest);
      gl.uniform1f(uniforms.uUnit, unit);
      gl.uniform3fv(uniforms.uGlint, glints);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  });

  function track(event: PointerEvent) {
    const box = canvas.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;
    pointer.tx = Math.max(-1, Math.min(1, x * 2 - 1));
    pointer.ty = Math.max(-1, Math.min(1, y * 2 - 1));
    lamp.held = x >= 0 && x <= 1 && y >= 0 && y <= 1;
    if (lamp.held) {
      lamp.tx = x;
      lamp.ty = y;
    }
    scene.wake();
  }
  function release() {
    pointer.tx = 0;
    pointer.ty = 0;
    lamp.held = false;
  }
  const passive = { passive: true, signal };
  window.addEventListener("pointermove", track, passive);
  window.addEventListener("scroll", scene.wake, passive);
  window.addEventListener("pointercancel", release, { signal });
  window.addEventListener(
    "pointerup",
    (event) => {
      if (event.pointerType !== "mouse") release();
    },
    { signal },
  );
  section.addEventListener("pointerleave", release, { signal });
  signal.addEventListener("abort", scene.dispose);
  return true;
}
