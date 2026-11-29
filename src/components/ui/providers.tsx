"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

/** Turns off movement automatically for visitors who prefer reduced motion. */
export function Providers({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
