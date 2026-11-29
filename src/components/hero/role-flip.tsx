"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/**
 * Cycles through the roles with a masked vertical slide (the old word slides up and out, the new one slides in from below).
 * The box is as wide and as tall as the longest role, so it never moves the heading or the buttons around it, and nothing
 * can spill out of it. The full list is always in the page for screen readers, and visitors who prefer reduced motion
 * see all roles at once with no animation.
 */
export function RoleFlip({ roles, interval = 2600 }: { roles: readonly string[]; interval?: number }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const longest = roles.reduce((a, b) => (b.length > a.length ? b : a), "");

  useEffect(() => {
    if (reduceMotion || roles.length < 2) return;
    const id = window.setInterval(() => setIndex((i) => (i + 1) % roles.length), interval);
    return () => window.clearInterval(id);
  }, [reduceMotion, roles.length, interval]);

  if (reduceMotion) {
    return <p className="pf-roles pf-roles-static">{roles.join(" · ")}</p>;
  }

  return (
    <p className="pf-roles">
      <span className="sr-only">{roles.join(", ")}</span>
      <span aria-hidden className="pf-roles-box">
        <span className="pf-roles-size">{longest}</span>
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={roles[index]}
            className="pf-roles-item"
            initial={{ y: "105%", opacity: 0 }}
            animate={{ y: "0%", opacity: 1 }}
            exit={{ y: "-105%", opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            {roles[index]}
          </motion.span>
        </AnimatePresence>
      </span>
    </p>
  );
}
