"use client";

import { useEffect, useState, type RefObject } from "react";
import { createPortal } from "react-dom";
import { motion, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight } from "lucide-react";

type CursorState = "hidden" | "idle" | "project";

interface ShowcaseCursorProps {
  /** The section that hides the native pointer. The custom cursor lives only inside it. */
  zoneRef: RefObject<HTMLElement | null>;
  label: string;
}

/** Any element inside the zone with data-cursor="project" turns the cursor into the "view project" arrow. */
const HOT_SELECTOR = '[data-cursor="project"]';

/**
 * Custom circular cursor for the project showcase.
 *
 * - Hides the native pointer inside the zone (class "cursor-zone" in globals.css), for mouse users only.
 * - A small dot follows the mouse on a spring. Over a mockup it expands into a large ruby circle with an arrow.
 * - Only transform and opacity animate (the circle is scaled, never resized).
 * - Touch screens, pens and keyboard users keep the normal behavior: nothing here is mounted unless a real mouse is present.
 */
export function ShowcaseCursor({ zoneRef, label }: ShowcaseCursorProps) {
  const [enabled, setEnabled] = useState(false);
  const [state, setState] = useState<CursorState>("hidden");
  const [pressed, setPressed] = useState(false);

  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.35 });
  const sy = useSpring(y, { stiffness: 420, damping: 34, mass: 0.35 });

  useEffect(() => {
    const zone = zoneRef.current;
    if (!zone) return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");

    let teardown: (() => void) | undefined;

    function setup() {
      if (!mq.matches || !zone) return;
      let current: CursorState = "hidden";
      let lastX = 0;
      let lastY = 0;
      let raf = 0;

      const update = (next: CursorState) => {
        if (next !== current) {
          current = next;
          setState(next);
        }
      };
      const classify = (target: Element | null): CursorState =>
        target && zone.contains(target) ? (target.closest(HOT_SELECTOR) ? "project" : "idle") : "hidden";

      const onEnter = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        // Start at the pointer instead of flying in from wherever the cursor last was.
        sx.jump(e.clientX);
        sy.jump(e.clientY);
      };
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        lastX = e.clientX;
        lastY = e.clientY;
        x.set(e.clientX);
        y.set(e.clientY);
        update(classify(e.target as Element | null));
      };
      const onLeave = () => {
        update("hidden");
        setPressed(false);
      };
      const onDown = (e: PointerEvent) => {
        if (e.pointerType === "mouse") setPressed(true);
      };
      const onUp = () => setPressed(false);
      // Scrolling moves content under a still mouse, so re-check what is under it.
      const onScroll = () => {
        if (current === "hidden" || raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          update(classify(document.elementFromPoint(lastX, lastY)));
        });
      };

      zone.classList.add("cursor-zone");
      zone.addEventListener("pointerenter", onEnter);
      zone.addEventListener("pointermove", onMove, { passive: true });
      zone.addEventListener("pointerleave", onLeave);
      zone.addEventListener("pointerdown", onDown);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("scroll", onScroll, { passive: true });

      setEnabled(true);
      teardown = () => {
        zone.classList.remove("cursor-zone");
        zone.removeEventListener("pointerenter", onEnter);
        zone.removeEventListener("pointermove", onMove);
        zone.removeEventListener("pointerleave", onLeave);
        zone.removeEventListener("pointerdown", onDown);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("scroll", onScroll);
        cancelAnimationFrame(raf);
        setEnabled(false);
        setState("hidden");
      };
    }

    function onMediaChange() {
      teardown?.();
      teardown = undefined;
      setup();
    }

    setup();
    mq.addEventListener("change", onMediaChange);
    return () => {
      mq.removeEventListener("change", onMediaChange);
      teardown?.();
    };
  }, [zoneRef, x, y, sx, sy]);

  if (!enabled) return null;

  const isProject = state === "project";
  const target =
    state === "hidden"
      ? { scale: 0.08, opacity: 0, backgroundColor: "rgba(255,255,255,1)" }
      : isProject
        ? { scale: pressed ? 0.92 : 1, opacity: 1, backgroundColor: "rgba(229,9,20,0.96)" }
        : { scale: pressed ? 0.13 : 0.17, opacity: 1, backgroundColor: "rgba(255,255,255,1)" };

  return createPortal(
    <motion.div aria-hidden className="pointer-events-none fixed left-0 top-0 z-[80]" style={{ x: sx, y: sy }}>
      {/* A 112px circle, scaled down to a ~19px dot when idle. The -56px margins centre it on the pointer. */}
      <motion.div
        className="-ml-14 -mt-14 grid size-28 place-items-center rounded-full text-white shadow-[0_0_40px_rgb(255_36_51/0.45)]"
        initial={false}
        animate={target}
        transition={{ type: "spring", stiffness: 280, damping: 24 }}
      >
        <motion.span
          className="flex flex-col items-center gap-1"
          initial={false}
          animate={{ opacity: isProject ? 1 : 0, scale: isProject ? 1 : 0.5 }}
          transition={{ duration: 0.22, delay: isProject ? 0.08 : 0 }}
        >
          <ArrowUpRight className="size-8" strokeWidth={1.75} />
          <span className="text-[0.6rem] font-semibold uppercase tracking-[0.18em]">{label}</span>
        </motion.span>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
