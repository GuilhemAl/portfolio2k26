"use client";

import { useEffect, useRef } from "react";
import {
  animateOptics,
  opticalCanvasStyle,
  type OpticalFrame,
} from "./OpticalGlass";

const turn = Math.PI * 2;
const colours = [
  { shadow: [204, 59, 15], light: [255, 131, 57] },
  { shadow: [235, 97, 30], light: [255, 188, 104] },
  { shadow: [255, 133, 60], light: [255, 223, 164] },
] as const;
const strandsPerRibbon = 35;
const ribbonCount = 3;

// Cross-sections of the bundle in the space of the source image.
// The fibres briefly come back together at the second caustic.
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
  const samples = [];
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
    samples.push({
      x,
      y,
      radius: start.width + (end.width - start.width) * smooth,
      helix: x * 8.6,
      node: Math.exp(-((x - 0.722) ** 2) / 0.0045),
      entrance: Math.min(1, x * 2.7),
    });
  }
  return samples;
}

const samples = sampleBundle();
const fibreShape = Array.from(
  { length: ribbonCount * strandsPerRibbon },
  (_, index) => {
    const ribbon = index % ribbonCount;
    const strand = Math.floor(index / ribbonCount);
    const fraction = strand / (strandsPerRibbon - 1);
    const noise = ((index + 1) * 0.61803398875) % 1;
    return {
      ribbon,
      angle: (turn * ribbon) / ribbonCount + (fraction - 0.5) * 1.65,
      radius: 0.47 + 0.59 * Math.sqrt(noise),
      colour: (strand + ribbon) % colours.length,
      width: 0.64 + 0.36 * noise,
      shine: 0.64 + 0.32 * noise,
      halo: strand % 8 === 0,
    };
  },
);

function pulse(distance: number, head: number, tail: number) {
  const taper = distance > 0 ? head : tail;
  return Math.exp(-((distance / taper) ** 2));
}

function lightAlongFibre(
  context: CanvasRenderingContext2D,
  width: number,
  elapsed: number,
  colour: (typeof colours)[number],
  band: number,
) {
  const style = context.createLinearGradient(0, 0, width, 0);
  const surge = 1.68 * ((elapsed * 0.00042 + band * 0.038) % 1) - 0.23;
  const echo = 1.57 * ((elapsed * 0.00042 + 0.51 + band * 0.026) % 1) - 0.2;

  for (let stop = 0; stop <= 36; stop++) {
    const x = stop / 36;
    const signal = Math.min(
      1,
      pulse(x - surge, 0.068, 0.183) + 0.65 * pulse(x - echo, 0.061, 0.12),
    );
    const channel = (i: 0 | 1 | 2) =>
      Math.round(
        colour.shadow[i] + signal * (colour.light[i] - colour.shadow[i]),
      );
    // The tight input and caustic gather energy from every strand.
    const neck = 0.27 * Math.exp(-((x - 0.71) ** 2) / 0.008);
    const gain = (0.18 + 0.67 * signal) * (Math.min(1, 0.16 + x * 4.9) - neck);
    style.addColorStop(
      x,
      `rgba(${channel(0)},${channel(1)},${channel(2)},${gain})`,
    );
  }
  return style;
}

type View = { orbit: number; lift: number };

function drawFibres(
  { context, width, height, elapsed }: OpticalFrame,
  view: View,
) {
  const phase = (turn * elapsed) / 5600;
  const slowPhase = (turn * elapsed) / 8800;
  const orbit = 0.062 * Math.sin(slowPhase) + view.orbit * 0.12;
  const torsion = 0.72 * Math.sin(phase) + 0.24 * Math.sin(slowPhase);
  const expansion = 1 + 0.19 * Math.cos(phase - 0.72);
  const gradients = colours.map((colour, i) =>
    lightAlongFibre(context, width, elapsed, colour, i),
  );
  const shape = samples.map((sample) => ({
    ...sample,
    twist: sample.helix + torsion * (0.62 + 0.6 * sample.x) * sample.entrance,
    offset:
      sample.entrance *
      (1 - 0.75 * sample.node) *
      (0.082 * Math.sin(phase - sample.helix * 0.76) + view.lift * 0.105),
    breath: expansion + 0.19 * Math.sin(phase - sample.helix * 0.58),
  }));

  context.globalCompositeOperation = "lighter";
  context.lineJoin = "round";

  for (const fibre of fibreShape) {
    context.strokeStyle = gradients[fibre.colour];
    context.beginPath();

    for (const [sampleIndex, sample] of shape.entries()) {
      const rolledAngle = fibre.angle + sample.twist;
      const radialDistance = fibre.radius * sample.radius * sample.breath;
      const depth = radialDistance * 1.79 * Math.sin(rolledAngle);
      const spread = radialDistance * Math.cos(rolledAngle);
      const perspective = 1 / (1 + depth * 0.48);
      const fold =
        sample.radius *
        0.24 *
        Math.sin(sample.twist * 0.72 + fibre.ribbon * 2 + phase * 0.29);
      const x = (sample.x + depth * orbit) * width;
      const y =
        (sample.y + (spread + fold + sample.offset) * perspective) * height;
      if (sampleIndex === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }

    if (fibre.halo) {
      context.globalAlpha = 0.065;
      context.lineWidth = 6.6;
      context.stroke();
      context.globalAlpha = 0.14;
      context.lineWidth = 2.7;
      context.stroke();
    }

    context.globalAlpha = fibre.shine;
    context.lineWidth = fibre.width;
    context.stroke();
  }

  context.globalAlpha = 1;
  return true;
}

export function Fibres() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const holder = canvas?.parentElement;
    if (!canvas || !holder) return;
    const view: View = { orbit: 0, lift: 0 };
    const target: View = { orbit: 0, lift: 0 };
    let active = false;
    let positionDirty = true;
    let pointer: { x: number; y: number; yNorm: number } | null = null;
    const animation = animateOptics(canvas, (frame) => {
      if (positionDirty) {
        const bounds = holder.getBoundingClientRect();
        const centred = bounds.top + bounds.height / 2 - window.innerHeight / 2;
        const scrollLift =
          Math.max(-1, Math.min(1, (centred * 2) / window.innerHeight)) * 0.31;
        const nearPointer =
          pointer &&
          pointer.y >= bounds.top - 110 &&
          pointer.y <= bounds.bottom + 110
            ? pointer
            : null;
        target.orbit = nearPointer?.x ?? 0;
        target.lift = scrollLift + (nearPointer?.yNorm ?? 0);
        positionDirty = false;
      }

      const ease = 1 - Math.exp(-frame.delta / 240);
      view.orbit += (target.orbit - view.orbit) * ease;
      view.lift += (target.lift - view.lift) * ease;
      if (!active) {
        active = true;
        holder.dataset.fibresActive = "";
      }
      return drawFibres(frame, view);
    });

    function handlePointer(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      const x = (2 * event.clientX) / window.innerWidth - 1;
      const yNorm = event.clientY / window.innerHeight - 0.5;
      pointer = { x, y: event.clientY, yNorm };
      positionDirty = true;
    }
    function handleScroll() {
      positionDirty = true;
    }
    function resetPointer() {
      pointer = null;
      positionDirty = true;
    }

    window.addEventListener("pointermove", handlePointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", resetPointer);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", handlePointer);
      document.documentElement.removeEventListener(
        "pointerleave",
        resetPointer,
      );
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      delete holder.dataset.fibresActive;
      animation.dispose();
    };
  }, []);

  return (
    <canvas aria-hidden="true" ref={canvasRef} style={opticalCanvasStyle} />
  );
}
