"use client";

import { useEffect, useState } from "react";
import { Float } from "./float";
import { TechIcon, type TechIconId } from "./tech-icon";
import { cn } from "@/lib/utils";

interface TechTileProps {
  name: string;
  icon: TechIconId;
  /** Seconds. Offsets the floating loop so tiles do not bob in unison. */
  floatDelay?: number;
  size?: "sm" | "md";
  className?: string;
}

/**
 * App-icon tile for a technology: floats gently, tilts in 3D and glows crimson on hover or keyboard focus.
 * Pure CSS motion (transform only), so many tiles stay cheap. The name is real text, so nothing depends on a tooltip.
 */
export function TechTile({ name, icon, floatDelay = 0, size = "md", className }: TechTileProps) {
  // Touch: a tap pops the tile (the same look as hover) for a moment.
  const [popped, setPopped] = useState(false);
  useEffect(() => {
    if (!popped) return;
    const t = setTimeout(() => setPopped(false), 1600);
    return () => clearTimeout(t);
  }, [popped]);
  return (
    <span className={cn("tech-tile group relative inline-flex flex-col items-center gap-2", className)}>
      <Float as="span" amplitude={6} duration={5} delay={floatDelay}>
        <span
          tabIndex={0}
          data-active={popped}
          onClick={() => setPopped((v) => !v)}
          role="img"
          aria-label={name}
          className={cn(
            "tech-face grid place-items-center rounded-2xl border border-line bg-linear-to-b from-raised to-ink text-fg shadow-inner shadow-white/5",
            size === "md" ? "size-14 sm:size-16" : "size-11 sm:size-12",
          )}
        >
          <TechIcon id={icon} className={size === "md" ? "size-7 sm:size-8" : "size-5 sm:size-6"} />
        </span>
      </Float>
      <span
        aria-hidden
        className="pointer-events-none absolute -bottom-6 whitespace-nowrap rounded-md bg-ink/90 px-2 py-0.5 text-[0.65rem] font-medium text-fg opacity-0 shadow-lg transition-opacity duration-200 group-focus-within:opacity-100 group-hover:opacity-100"
      >
        {name}
      </span>
    </span>
  );
}
