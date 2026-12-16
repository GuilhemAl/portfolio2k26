"use client";

import { useEffect, useRef } from "react";
import {
  animateOptics,
  opticalCanvasStyle,
  type OpticalFrame,
} from "./OpticalGlass";

const turn = Math.PI * 2;
const colours = ["#f78a49", "#ffc583", "#ffae6f", "#dc4917"];
const fibreCount = 64;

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
      helix: x * 7.6,
      flare: Math.exp(-((x - 0.72) ** 2) / 0.007),
    });
  }
  return samples;
}

const samples = sampleBundle();
const fibreShape = Array.from({ length: fibreCount }, (_, index) => {
  // An irrational spacing avoids bright duplicates and unstable random flicker.
  const spacing = (index * 0.61803398875) % 1;
  return {
    angle: turn * spacing,
    radius: 0.25 + 0.75 * Math.sqrt((index + 1) / fibreCount),
    colour: colours[index % colours.length],
    shine: ((index * 0.7548776662) % 1) * turn,
  };
});

function drawFibres({ context, width, height, elapsed }: OpticalFrame) {
  const phase = turn * ((elapsed % 10_000) / 10_000);
  const orbit = 0.031 * Math.sin(phase);
  const flex = 0.14 * Math.sin(phase - 0.8);
  context.globalCompositeOperation = "lighter";

  for (const [index, fibre] of fibreShape.entries()) {
    const highlights = 0.5 + 0.5 * Math.cos(phase - fibre.shine);
    context.globalAlpha = 0.023 + highlights ** 2 * 0.073;
    context.lineWidth = index % 8 === 0 ? 1.05 : 0.65;
    context.strokeStyle = fibre.colour;
    context.beginPath();

    for (const [sampleIndex, sample] of samples.entries()) {
      const rolledAngle = fibre.angle + sample.helix + flex * sample.x * 1.8;
      const radialDistance = fibre.radius * sample.radius;
      const depth = radialDistance * 1.95 * Math.sin(rolledAngle);
      const spread = radialDistance * Math.cos(rolledAngle);
      const perspective = 1 / (1 + depth * 0.52);
      const x = (sample.x + depth * orbit) * width;
      const drift =
        0.045 * Math.sin(phase - sample.helix) * sample.x * (1 - sample.flare);
      const y = (sample.y + (spread + drift) * perspective) * height;
      if (sampleIndex === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }

    context.stroke();
  }

  context.globalAlpha = 1;
  return true;
}

export function Fibres() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    return animateOptics(canvas, drawFibres).dispose;
  }, []);

  return (
    <canvas aria-hidden="true" ref={canvasRef} style={opticalCanvasStyle} />
  );
}
