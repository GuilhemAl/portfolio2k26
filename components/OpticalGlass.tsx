"use client";

import { useEffect, useRef } from "react";

export type OpticalFrame = {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
  elapsed: number;
  delta: number;
};

export const opticalCanvasStyle = {
  position: "absolute",
  inset: 0,
  width: "100%",
  height: "100%",
  display: "block",
  pointerEvents: "none",
} as const;

const frameInterval = 1000 / 30;

/**
 * Draws decorative light only when visible and motion is allowed. The still
 * image under the canvas remains available even when a context is unavailable.
 */
export function animateOptics(
  canvas: HTMLCanvasElement,
  draw: (frame: OpticalFrame) => boolean,
) {
  const context = canvas.getContext("2d");
  if (!context) {
    return { invalidate: () => undefined, dispose: () => undefined };
  }

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const disabled = () =>
    motion.matches || document.documentElement.classList.contains("still");
  let visible = false;
  let width = 0;
  let height = 0;
  let frameId: number | null = null;
  let lastFrame: number | null = null;
  let elapsed = 0;

  function invalidate() {
    if (
      frameId === null &&
      visible &&
      width &&
      height &&
      !document.hidden &&
      !disabled()
    ) {
      frameId = window.requestAnimationFrame(render);
    }
  }

  function stop() {
    if (frameId !== null) window.cancelAnimationFrame(frameId);
    frameId = null;
    lastFrame = null;
  }

  function render(now: number) {
    frameId = null;
    if (!context) return;
    const gap = lastFrame === null ? frameInterval : now - lastFrame;
    if (gap < frameInterval * 0.9) {
      invalidate();
      return;
    }

    lastFrame = now;
    const delta = Math.min(gap, 67);
    elapsed += delta;
    context.clearRect(0, 0, width, height);
    if (draw({ context, width, height, elapsed, delta })) invalidate();
  }

  function syncMotion() {
    canvas.style.visibility = disabled() ? "hidden" : "";
    if (document.hidden || disabled() || !visible) stop();
    else invalidate();
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = Boolean(entry?.isIntersecting);
    syncMotion();
  });
  const resize = new ResizeObserver(([entry]) => {
    if (!entry) return;
    const rect = entry.contentRect;
    width = rect.width;
    height = rect.height;
    if (!context || !width || !height) return;
    const scale = Math.min(
      window.devicePixelRatio || 1,
      1.5,
      Math.sqrt(1_100_000 / (width * height)),
    );
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    context.setTransform(
      canvas.width / width,
      0,
      0,
      canvas.height / height,
      0,
      0,
    );
    invalidate();
  });

  resize.observe(canvas);
  intersection.observe(canvas);
  motion.addEventListener("change", syncMotion);
  const settings = new MutationObserver(syncMotion);
  settings.observe(document.documentElement, { attributeFilter: ["class"] });
  document.addEventListener("visibilitychange", syncMotion);
  syncMotion();

  return {
    invalidate,
    dispose() {
      stop();
      intersection.disconnect();
      resize.disconnect();
      settings.disconnect();
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncMotion);
    },
  };
}

// Bevelled glass, lit by a moving source. Each vertical blade rotates about
// its long axis in front of the portrait. The underlying photo stays fixed.
const prisms = [
  [0.07, 0.038, 0.11],
  [0.16, 0.065, 0.2],
  [0.27, 0.071, 0.17],
  [0.4, 0.086, 0.26],
  [0.52, 0.045, 0.1],
  [0.64, 0.072, 0.24],
  [0.77, 0.052, 0.15],
  [0.87, 0.084, 0.2],
  [0.98, 0.068, 0.23],
];
type BeamPosition = { x: number; y: number; scroll: number };
const clamp = (v: number) => Math.max(0, Math.min(v, 1));
const copper = (alpha: number) => `rgba(255,103,23,${clamp(alpha)})`;
const gold = (alpha: number) => `rgba(255,214,138,${clamp(alpha)})`;

function drawGlass(
  { context: c, width, height, elapsed }: OpticalFrame,
  position: BeamPosition,
) {
  const time = elapsed / 1000;
  const drift = Math.sin(time * 0.9);
  const sweep = 0.5 + 0.5 * Math.sin(time * 1.03 - 1.08 + position.x * 0.75);
  const span = Math.min(width * (width <= 800 ? 0.22 : 0.18), 440);
  const origin = width - span;
  const light = clamp(
    0.24 + sweep * 0.55 + position.y * 0.25 - position.scroll * 0.52,
  );
  const focusY = height * (0.08 + light * 0.85);
  c.globalCompositeOperation = "lighter";
  for (const [i, [center, thickness, depth]] of prisms.entries()) {
    const entry = (1 - clamp((time - i * 0.065) / 1.45)) ** 3;
    const theta =
      0.47 * Math.sin(time * 0.93 + i * 0.65) +
      0.39 * position.x +
      entry * 1.42 +
      position.scroll * 0.9;
    const sin = Math.sin(theta),
      cos = Math.cos(theta);
    const lean = 0.022 * Math.sin(time * 0.63 + i * 0.94) + position.x * 0.045;
    const camera = 0.48 * position.x + 0.21 * drift - 0.52 * position.scroll;
    const project = (x: number, z: number) => {
      const behind = depth + z * cos - x * sin;
      const scale = 1 / (1 + behind * 0.23);
      return (
        origin +
        span *
          (0.5 +
            (center - 0.5 + x * cos + z * sin + camera * behind) * scale +
            entry * 0.51)
      );
    };
    const edge = project(-thickness / 2, -depth * 0.41);
    const far = project(thickness / 2, -depth * 0.41);
    const bevel = project(
      sin > 0 ? thickness / 2 : -thickness / 2,
      depth * 0.41,
    );
    const intensity = Math.pow(
      0.5 + 0.5 * Math.cos(time * 1.94 - i * 0.69 + position.x * 2.5),
      3,
    );
    const hot = height * (0.11 * Math.sin(i * 0.94 + time * 1.11)) + focusY;
    const r = height * (0.19 + intensity * 0.15);
    const energy = 0.34 + 0.48 * intensity + 0.17 * (1 - entry);
    const reflection = c.createLinearGradient(0, hot - r, 0, hot + r);
    reflection.addColorStop(0, copper(0));
    reflection.addColorStop(0.38, copper(0.22 * energy));
    reflection.addColorStop(0.5, gold(energy));
    reflection.addColorStop(0.61, copper(0.54 * energy));
    reflection.addColorStop(1, copper(0));
    c.save();
    c.transform(1, 0, (lean * span) / height, 1, 0, 0);
    c.fillStyle = reflection;
    c.globalAlpha = 0.38;
    c.fillRect(edge, 0, far - edge, height);
    c.globalAlpha = 0.19;
    c.fillRect(bevel, 0, (sin > 0 ? far : edge) - bevel, height);
    c.globalAlpha = 1;
    c.fillRect(edge, 0, 1.3, height);
    c.fillRect(far, 0, 0.72, height);
    const facet = c.createLinearGradient(edge, 0, far, 0);
    facet.addColorStop(0, gold(0.08 + 0.18 * intensity));
    facet.addColorStop(0.24, copper(0.024));
    facet.addColorStop(0.88, copper(0.014));
    facet.addColorStop(1, gold(0.12));
    c.fillStyle = facet;
    c.fillRect(edge, 0, far - edge, height);
    if (intensity > 0.03) {
      const radius = span * (0.23 + 0.4 * intensity);
      c.translate(edge, hot);
      c.scale(1, 1.67);
      const halo = c.createRadialGradient(0, 0, 0, 0, 0, radius);
      halo.addColorStop(0, gold(0.88 * intensity));
      halo.addColorStop(0.046, copper(0.71 * intensity));
      halo.addColorStop(0.24, copper(0.32 * intensity));
      halo.addColorStop(1, copper(0));
      c.fillStyle = halo;
      c.fillRect(-radius, -radius, 2 * radius, 2 * radius);
    }
    c.restore();
  }
  // Glint crossing the edges as light moves between the glass faces.
  const cx = origin + span * (0.59 + 0.26 * Math.cos(time * 1.21 + position.x));
  const beam = c.createLinearGradient(origin - 0.32 * span, 0, width, 0);
  beam.addColorStop(0, copper(0));
  beam.addColorStop(0.48, copper(0.38));
  beam.addColorStop(
    clamp((cx - origin + 0.32 * span) / (span * 1.32)),
    gold(0.94),
  );
  beam.addColorStop(1, copper(0.12));
  c.save();
  c.translate(0, focusY);
  c.transform(1, 0.028 * drift, 0, 1, 0, -0.028 * drift * cx);
  c.fillStyle = beam;
  c.globalAlpha = 0.42 + 0.41 * Math.cos(time * 2.06);
  c.fillRect(origin - 0.32 * span, -0.5, span * 1.32, 1);
  c.restore();
}

export function OpticalGlass() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const position: BeamPosition = { x: 0, y: 0, scroll: 0 };
    const target: BeamPosition = { x: 0, y: 0, scroll: 0 };
    const renderer = animateOptics(canvas, (frame) => {
      const ease = 1 - Math.exp(-frame.delta / 145);
      position.x += (target.x - position.x) * ease;
      position.y += (target.y - position.y) * ease;
      position.scroll += (target.scroll - position.scroll) * ease;
      drawGlass(frame, position);
      return true;
    });

    function handlePointer(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      target.x = (event.clientX / window.innerWidth) * 2 - 1;
      target.y = (event.clientY / window.innerHeight) * 2 - 1;
      renderer.invalidate();
    }

    function resetPointer() {
      target.x = 0;
      target.y = 0;
      renderer.invalidate();
    }

    function handleScroll() {
      target.scroll = Math.min(
        1,
        Math.max(0, window.scrollY / window.innerHeight),
      );
      renderer.invalidate();
    }

    handleScroll();
    window.addEventListener("pointermove", handlePointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", resetPointer);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      renderer.dispose();
      window.removeEventListener("pointermove", handlePointer);
      document.documentElement.removeEventListener(
        "pointerleave",
        resetPointer,
      );
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <canvas aria-hidden="true" ref={canvasRef} style={opticalCanvasStyle} />
  );
}
