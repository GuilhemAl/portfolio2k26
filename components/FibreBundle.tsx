"use client";

import { useEffect, useRef } from "react";
import { scenesAllowed, withoutScenes } from "@/lib/light/gl";
import { mountFibres } from "@/lib/light/fibres";

/**
 * The bundle of light behind the journey. It opens with the scroll and lights
 * each step as it reaches it. The still image stays when the scene cannot run.
 */
export function FibreBundle() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !scenesAllowed()) return;
    const controller = new AbortController();
    try {
      if (!mountFibres(canvas, controller.signal)) withoutScenes();
    } catch {
      withoutScenes();
    }
    return () => controller.abort();
  }, []);

  return <canvas aria-hidden="true" ref={canvasRef} />;
}
