"use client";

import { useRef, type ReactNode } from "react";
import { DotGrid } from "./dot-grid";

/**
 * A <section> with the proximity dot grid behind its content. The whole section listens for the pointer, so the dots
 * react even while the cursor is over the form or the links. Children stay server-rendered.
 */
export function DotGridSection({ id, labelledBy, children }: { id: string; labelledBy: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  return (
    <section ref={ref} id={id} aria-labelledby={labelledBy} className="relative isolate overflow-hidden bg-deep py-24 md:py-32">
      <DotGrid hostRef={ref} className="-z-10 [mask-image:linear-gradient(to_bottom,transparent,black_16%)]" />
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-linear-to-b from-crimson/15 to-transparent" />
      {children}
    </section>
  );
}
