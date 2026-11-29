"use client";

import { motion } from "motion/react";

/** A thin crimson line that draws itself outward when it scrolls into view. Decoration only. */
export function Divider() {
  return (
    <div aria-hidden className="mx-auto flex max-w-6xl justify-center px-5">
      <motion.span
        className="block h-px w-full max-w-md origin-center bg-linear-to-r from-transparent via-ruby/70 to-transparent"
        initial={{ scaleX: 0, opacity: 0 }}
        whileInView={{ scaleX: 1, opacity: 1 }}
        viewport={{ once: true, margin: "-10% 0px" }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        data-reveal
      />
    </div>
  );
}
