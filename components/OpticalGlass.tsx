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

// Each pair gives the bevels a face with width and depth. The surfaces catch
// the moving light at different angles and are projected onto the photograph.
const prisms = [
  { centre: 0.16, width: 0.035, depth: 0.39, lean: 0.023 },
  { centre: 0.26, width: 0.062, depth: 0.21, lean: 0.018 },
  { centre: 0.4, width: 0.044, depth: 0.46, lean: -0.009 },
  { centre: 0.49, width: 0.055, depth: 0.31, lean: 0.013 },
  { centre: 0.6, width: 0.087, depth: 0.14, lean: -0.013 },
  { centre: 0.73, width: 0.063, depth: 0.33, lean: -0.035 },
  { centre: 0.86, width: 0.084, depth: 0.49, lean: -0.023 },
  { centre: 0.965, width: 0.038, depth: 0.26, lean: -0.011 },
];

type BeamPosition = { x: number; y: number; scroll: number };

function drawGlass(
  { context, width, height }: OpticalFrame,
  position: BeamPosition,
) {
  const region = Math.min(width * (width <= 720 ? 0.2 : 0.16), 320);
  const origin = width - region;
  const camera = position.x * 0.16;
  const flareY = 0.83 + position.y * 0.13 - position.scroll * 0.24;
  context.globalCompositeOperation = "lighter";

  for (const [index, prism] of prisms.entries()) {
    const facing = Math.pow(
      0.5 + 0.5 * Math.cos(1 + index * 0.75 - position.x * 1.25),
      2,
    );
    const perspective = 1 / (1 + prism.depth * 0.3);
    const front =
      (prism.centre - 0.5 + camera * prism.depth) * perspective + 0.5;
    const flare = Math.min(
      0.96,
      flareY + 0.075 * Math.sin(index * 2.4 + position.x * 1.1),
    );
    const reflection = context.createLinearGradient(0, 0, 0, height);
    reflection.addColorStop(0, "transparent");
    reflection.addColorStop(0.23, "rgba(255,232,201,0.07)");
    reflection.addColorStop(
      Math.max(0.24, flare - 0.19),
      "rgba(255,145,76,0.035)",
    );
    reflection.addColorStop(flare, `rgba(255,146,69,${0.13 + 0.46 * facing})`);
    reflection.addColorStop(1, "transparent");

    const edge = origin + front * region;
    const bottom = edge + prism.lean * region;
    const thickness = prism.width * region * perspective;
    context.strokeStyle = reflection;
    context.lineWidth = 0.8;
    context.beginPath();
    context.moveTo(edge, 0);
    context.lineTo(bottom, height);
    context.stroke();

    context.globalAlpha = 0.15 + 0.21 * facing;
    context.fillStyle = reflection;
    context.beginPath();
    context.moveTo(edge, 0);
    context.lineTo(edge + thickness, 0);
    context.lineTo(bottom + thickness * 0.7, height);
    context.lineTo(bottom, height);
    context.closePath();
    context.fill();
    context.globalAlpha = 1;
  }
}

export function OpticalGlass() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const position: BeamPosition = { x: 0, y: 0, scroll: 0 };
    const target: BeamPosition = { x: 0, y: 0, scroll: 0 };
    const renderer = animateOptics(canvas, (frame) => {
      const ease = 1 - Math.exp(-frame.delta / 112);
      position.x += (target.x - position.x) * ease;
      position.y += (target.y - position.y) * ease;
      position.scroll += (target.scroll - position.scroll) * ease;
      drawGlass(frame, position);
      return (
        Math.abs(target.x - position.x) > 0.004 ||
        Math.abs(target.y - position.y) > 0.004 ||
        Math.abs(target.scroll - position.scroll) > 0.004
      );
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
