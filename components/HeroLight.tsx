"use client";

import { useEffect, useRef } from "react";
import { scenesAllowed, withoutScenes } from "@/lib/light/gl";
import { mountGlass } from "@/lib/light/glass";

/**
 * Lights the cover portrait: the lamp comes on behind the glass, then follows
 * the pointer across the face. The photograph itself is never bent, and it
 * stays in place under the canvas when the scene cannot run.
 */
export function HeroLight() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = canvas?.parentElement?.querySelector("img");
    if (!canvas || !image || !scenesAllowed()) return;
    const root = document.documentElement;
    const controller = new AbortController();
    // Arriving on an anchor, further down the page, or so late that the still
    // photograph is already showing: the light is on from the start.
    const skipIntro =
      !root.classList.contains("intro") ||
      document.querySelector(":target") !== null ||
      window.scrollY > 40 ||
      performance.now() > 4500;
    mountGlass(canvas, image, { signal: controller.signal, skipIntro })
      .then((drawn) => drawn || withoutScenes())
      .catch(withoutScenes);
    return () => controller.abort();
  }, []);

  return <canvas aria-hidden="true" className="glass" ref={canvasRef} />;
}
