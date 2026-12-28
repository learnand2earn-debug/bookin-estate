"use client";

import React, { useEffect, useRef } from "react";
import type { createScene } from "./mountainRenderer";

interface MountainScene3DProps {
  className?: string;
  opacity?: number;
  variant?: "hero" | "ambient";
}

/**
 * True 3D WebGL Luxury Obsidian & Gold Particle + Volumetric Light Sculpture.
 * Zero wireframe lines — only smooth 3D metallic gold spheres/facets and glowing golden embers.
 */
export function MountainScene3D({
  className = "",
  opacity = 0.72,
  variant = "hero",
}: MountainScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (
      matchMedia("(prefers-reduced-motion: reduce), (max-width: 768px), (pointer: coarse)").matches ||
      connection?.saveData ||
      !window.WebGL2RenderingContext ||
      !("IntersectionObserver" in window)
    ) return;

    let visible = false;
    let disposed = false;
    let pending = false;
    let scene: ReturnType<typeof createScene>;
    let idleId: number | undefined;

    // The photo and booking form are usable while the decorative layer loads.
    const load = async () => {
      if (disposed || !visible || document.hidden || pending || scene) return;
      pending = true;
      try {
        const { createScene } = await import("./mountainRenderer");
        if (!disposed && visible && !document.hidden) {
          scene = createScene(container, variant);
          scene?.play();
        }
      } catch {
        // Keep the static background if the optional chunk is unavailable.
      } finally {
        pending = false;
      }
    };

    const update = () => {
      if (!visible || document.hidden) {
        scene?.pause();
      } else if (scene) {
        scene.play();
      } else if (document.readyState === "complete" && !pending) {
        if (window.requestIdleCallback) {
          if (idleId !== undefined) window.cancelIdleCallback(idleId);
          idleId = window.requestIdleCallback(load, { timeout: 1500 });
        } else {
          void load();
        }
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(container);
    window.addEventListener("load", update);
    document.addEventListener("visibilitychange", update);

    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("load", update);
      document.removeEventListener("visibilitychange", update);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      scene?.dispose();
    };
  }, [variant]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
      style={{ opacity }}
    />
  );
}
