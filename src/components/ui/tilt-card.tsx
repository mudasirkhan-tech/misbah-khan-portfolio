"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionStyle } from "motion/react";
import { onDeviceTilt } from "@/lib/device-tilt";
import { cn } from "@/lib/utils";

interface TiltCardProps {
  children: ReactNode;
  className?: string;
  /** Maximum rotation in degrees at the edge of the card. */
  maxTilt?: number;
  /** Also follow the phone's orientation, but only if the visitor switched "tilt with your phone" on (see lib/device-tilt.ts). */
  deviceTilt?: boolean;
}

const SPRING = { stiffness: 170, damping: 20, mass: 0.5 };

/**
 * 3D tilt: the content rotates toward the mouse (rotateX from the Y position, rotateY from the X position), springs
 * back when the mouse leaves, and exposes the pointer position as --gx / --gy / --glare for the screen reflections.
 *
 * Children that are `transform-style: preserve-3d` with their own translateZ get real depth from this.
 * Mouse: follows the pointer. Touch and pen: a tap tilts the card toward the touch point and it springs back on release
 * (a finger drag still scrolls, because nothing here calls preventDefault). Phone orientation is an opt-in extra.
 * Reduced motion turns all of it off.
 */
export function TiltCard({ children, className, maxTilt = 11, deviceTilt = false }: TiltCardProps) {
  const stage = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  // Pointer position across the stage, 0 to 1. Starts centred.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const hover = useMotionValue(0);
  const sx = useSpring(px, SPRING);
  const sy = useSpring(py, SPRING);
  const sh = useSpring(hover, { stiffness: 120, damping: 22 });

  const rotateY = useTransform(sx, [0, 1], [-maxTilt, maxTilt]);
  const rotateX = useTransform(sy, [0, 1], [maxTilt, -maxTilt]);
  const scale = useTransform(sh, [0, 1], [1, 1.03]);
  const gx = useTransform(sx, (v) => `${(v * 100).toFixed(1)}%`);
  const gy = useTransform(sy, (v) => `${(v * 100).toFixed(1)}%`);

  const visible = useInView(stage, { margin: "50px" });
  const visibleRef = useRef(false);
  useEffect(() => {
    visibleRef.current = visible;
  }, [visible]);

  // Optional phone-orientation input: only listens while this card is on screen.
  useEffect(() => {
    if (!deviceTilt || reduceMotion) return;
    return onDeviceTilt((x, y) => {
      if (!visibleRef.current) return;
      px.set(x);
      py.set(y);
      hover.set(Math.abs(x - 0.5) + Math.abs(y - 0.5) > 0.02 ? 1 : 0);
    });
  }, [deviceTilt, reduceMotion, px, py, hover]);

  function aim(e: PointerEvent<HTMLDivElement>) {
    if (reduceMotion || !stage.current) return;
    // Measure the fixed outer stage, not the rotating element, so the maths does not chase its own rotation.
    const r = stage.current.getBoundingClientRect();
    px.set(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)));
    py.set(Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)));
    hover.set(1);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "mouse") aim(e);
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") aim(e);
  }

  function onPointerLeave() {
    px.set(0.5);
    py.set(0.5);
    hover.set(0);
  }

  const style = {
    rotateX,
    rotateY,
    scale,
    transformStyle: "preserve-3d",
    "--gx": gx,
    "--gy": gy,
    "--glare": sh,
  } as MotionStyle;

  return (
    <div
      ref={stage}
      onPointerMove={onPointerMove}
      onPointerDown={onPointerDown}
      onPointerUp={(e) => e.pointerType !== "mouse" && onPointerLeave()}
      onPointerCancel={onPointerLeave}
      onPointerLeave={onPointerLeave}
      className={cn("[perspective:1400px]", className)}
    >
      <motion.div style={style} className="will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}
