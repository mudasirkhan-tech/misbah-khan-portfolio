"use client";

import { createElement, useRef, type CSSProperties, type ReactNode } from "react";
import { useInView } from "motion/react";
import { cn } from "@/lib/utils";

interface FloatProps {
  children: ReactNode;
  className?: string;
  /** Distance of the up-and-down movement in px. */
  amplitude?: number;
  /** Seconds for one full cycle. */
  duration?: number;
  /** Seconds. Offsets the loop so neighbours do not move in unison. */
  delay?: number;
  /** Use "span" where a div is not allowed (inside a button, for example). */
  as?: "div" | "span";
}

/**
 * Gentle up-and-down float that works everywhere (no mouse needed).
 * It only runs while the element is on screen, which keeps phones cool and the battery happy.
 * Reduced motion turns it off in CSS (.float-y).
 */
export function Float({ children, className, amplitude = 6, duration = 5, delay = 0, as = "div" }: FloatProps) {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { margin: "80px" });
  const style = {
    "--float-amp": `${amplitude}px`,
    "--float-dur": `${duration}s`,
    animationDelay: `${-delay}s`,
  } as CSSProperties;
  return createElement(
    as,
    { ref, "data-running": visible, style, className: cn("float-y", as === "span" && "inline-flex", className) },
    children,
  );
}
