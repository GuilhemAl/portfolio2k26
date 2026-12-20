"use client";

import { useEffect, useRef } from "react";
import { scenesAllowed } from "@/lib/light/gl";

const clamp = (value: number) => Math.max(0, Math.min(1, value));

/**
 * One thread of light leaves the glass, crosses the paper and feeds the
 * journey. The portrait beside it takes its colour as the thread passes.
 */
export function ProfileThread() {
  const threadRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = threadRef.current;
    const profile = svg?.parentElement;
    const figure = profile?.querySelector("figure");
    if (!svg || !profile || !figure || !scenesAllowed()) return;
    const [aura, line] = svg.querySelectorAll("path");
    const head = svg.querySelector("circle");
    if (!aura || !line || !head) return;
    let length = 1;

    function draw() {
      const view = window.innerHeight;
      const box = profile!.getBoundingClientRect();
      const done = clamp((view * 0.92 - box.top) / (box.height + view * 0.34));
      for (const path of [aura, line]) {
        path.style.strokeDashoffset = String(length * (1 - done));
      }
      const tip = line.getPointAtLength(length * done);
      head!.setAttribute("cx", String(tip.x));
      head!.setAttribute("cy", String(tip.y));
      head!.style.opacity = done > 0.002 && done < 0.998 ? "1" : "0";
      const seen = clamp(
        (view * 0.92 - figure!.getBoundingClientRect().top) / (view * 0.62),
      );
      figure!.style.setProperty("--seen", seen.toFixed(3));
    }
    function trace() {
      const w = profile!.clientWidth;
      const h = profile!.clientHeight;
      const narrow = w <= 800;
      const from = w * 0.8;
      const margin = narrow ? w - 11 : w - Math.max(34, w * 0.045);
      const floor = h - (narrow ? 84 : 112);
      const turn = narrow ? 46 : Math.min(260, w * 0.17);
      const lead = narrow ? 70 : 150;
      // Drawn as light would fall: a long bow down the margin, then a slow sweep out to the left.
      const d =
        `M${from} -2 C${from} ${lead * 0.7} ${margin} ${lead * 0.35} ${margin} ${lead * 1.5}` +
        ` L${margin} ${floor - turn}` +
        ` C${margin} ${floor - turn * 0.28} ${margin - turn * 0.3} ${floor - 6} ${margin - turn} ${floor - 2}` +
        ` C${w * 0.5} ${floor + 4} ${w * 0.2} ${floor + 2} -6 ${floor + (narrow ? 10 : 22)}`;
      for (const path of [aura, line]) path.setAttribute("d", d);
      length = line.getTotalLength();
      for (const path of [aura, line]) {
        path.style.strokeDasharray = `${length} ${length}`;
      }
      draw();
    }

    const sizes = new ResizeObserver(trace);
    sizes.observe(profile);
    window.addEventListener("scroll", draw, { passive: true });
    window.addEventListener("resize", draw);
    return () => {
      sizes.disconnect();
      window.removeEventListener("scroll", draw);
      window.removeEventListener("resize", draw);
    };
  }, []);

  return (
    <svg aria-hidden="true" className="thread" ref={threadRef}>
      <path className="aura" />
      <path />
      <circle r="3" />
    </svg>
  );
}
