"use client";

import { useEffect, useRef, type RefObject } from "react";
import { createDotGrid, type DotGridOptions } from "@/lib/dot-grid";
import { cn } from "@/lib/utils";

interface DotGridProps extends DotGridOptions {
  /** The element that listens for the pointer and sets the grid's size (usually the whole section). */
  hostRef: RefObject<HTMLElement | null>;
  className?: string;
}

/** Canvas layer for the proximity dot grid. All the work happens in src/lib/dot-grid.ts. */
export function DotGrid({ hostRef, className, spacing, baseRadius, maxScale, radius, smoothing }: DotGridProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    if (!host || !canvas) return;
    const grid = createDotGrid(canvas, host, { spacing, baseRadius, maxScale, radius, smoothing });
    return () => grid.destroy();
  }, [hostRef, spacing, baseRadius, maxScale, radius, smoothing]);

  return <canvas ref={canvasRef} aria-hidden className={cn("pointer-events-none absolute inset-0 size-full", className)} />;
}
