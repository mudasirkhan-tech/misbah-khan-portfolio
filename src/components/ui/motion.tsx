"use client";

import { useMemo, type ReactNode } from "react";
import { motion, type Variants } from "motion/react";
import { DURATION, fadeUp, staggerContainer } from "@/lib/animations";

interface BaseProps {
  children: ReactNode;
  className?: string;
}

/** Parent that reveals its <Item> children one after another. */
export function Stagger({
  children,
  className,
  immediate = false,
  delay = 0,
  gap = 0.08,
}: BaseProps & { immediate?: boolean; delay?: number; gap?: number }) {
  const trigger = immediate
    ? { animate: "show" }
    : { whileInView: "show", viewport: { once: true, margin: "-80px" } };
  const variants = useMemo(() => staggerContainer(delay, gap), [delay, gap]);
  return (
    <motion.div className={className} variants={variants} initial="hidden" {...trigger}>
      {children}
    </motion.div>
  );
}

export function Item({ children, className }: BaseProps) {
  return (
    <motion.div className={className} variants={fadeUp} data-reveal>
      {children}
    </motion.div>
  );
}

/** Stand-alone reveal for a single block. */
export function Reveal({
  children,
  className,
  immediate = false,
  delay = 0,
}: BaseProps & { immediate?: boolean; delay?: number }) {
  const trigger = immediate
    ? { animate: "show" }
    : { whileInView: "show", viewport: { once: true, margin: "-80px" } };
  const variants = useMemo<Variants>(
    () => ({
      hidden: fadeUp.hidden,
      show: { opacity: 1, y: 0, transition: { duration: DURATION, ease: "easeOut", delay } },
    }),
    [delay],
  );
  return (
    <motion.div className={className} variants={variants} initial="hidden" data-reveal {...trigger}>
      {children}
    </motion.div>
  );
}
