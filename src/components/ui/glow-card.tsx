"use client";

import type { PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Glass card with a soft glow that follows the mouse (--mx / --my, see .glow-card in globals.css). Mouse only. */
export function GlowCard({ children, className }: { children: ReactNode; className?: string }) {
  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  }
  return (
    <div onPointerMove={onMove} className={cn("glow-card relative overflow-hidden rounded-xl border border-ruby/20 bg-white/[0.03] backdrop-blur-sm", className)}>
      {children}
    </div>
  );
}
