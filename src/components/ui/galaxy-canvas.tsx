"use client";

import { useEffect, useRef } from "react";

interface GalaxyProps {
  className?: string;
  /** Particle count on a strong device; weak devices use about a third. */
  count?: number;
  /** Where the galaxy centre sits, as a fraction of the canvas. */
  centre?: [number, number];
  /** How wide the galaxy is, as a fraction of the canvas width. */
  spread?: number;
}

const COLORS = ["#f5b942", "#ff7a1a", "#ff3b4e", "#d4af37"];
const rgb = (h: string) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };

/**
 * A slowly turning spiral galaxy of additive glowing particles (cyan, blue, purple, pink). The pointer tilts it
 * and gently pushes the stars near it. One rAF loop, paused off screen / hidden tab, DPR capped to 1.5,
 * fewer particles on weak devices, one still frame for reduced motion.
 */
export function GalaxyCanvas({ className, count = 2200, centre = [0.5, 0.5], spread = 0.9 }: GalaxyProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weak = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia("(pointer: coarse)").matches || innerWidth < 700;
    const n = weak ? Math.round(count / 3) : count;
    let s = 11; const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const arms = 3;
    const stars = Array.from({ length: n }, () => {
      const r = Math.pow(rand(), 0.7); const arm = Math.floor(rand() * arms);
      const ang = (arm / arms) * Math.PI * 2 + r * 5.2 + (rand() - 0.5) * (0.5 - r * 0.25);
      const c = rgb(COLORS[Math.min(3, Math.floor(r * 3.6 + rand() * 0.6))]);
      return { r, ang, h: (rand() - 0.5) * 0.06, c, a: 0.25 + rand() * 0.6, sz: rand() < 0.07 ? 1.8 : 0.9 };
    });
    let w = 0, h = 0, dpr = 1, raf = 0, visible = false, tx = 0, ty = 0, px = 0, py = 0, mx = -999, my = -999;
    const size = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 1.5); w = r.width; h = r.height; cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr)); };
    const draw = (time: number) => {
      px += (tx - px) * 0.04; py += (ty - py) * 0.04;
      const rot = reduce ? 0.4 : time * 0.00006; const tilt = 0.42 + py * 0.12;
      const R = w * spread * 0.5; const cx = w * centre[0] + px * 14, cy = h * centre[1];
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 0.35);
      core.addColorStop(0, "rgba(245,185,66,0.26)"); core.addColorStop(1, "rgba(245,185,66,0)");
      ctx.fillStyle = core; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      for (const st of stars) {
        const a = st.ang + rot * (1.4 - st.r);
        let x = cx + Math.cos(a) * st.r * R; let y = cy + Math.sin(a) * st.r * R * tilt + st.h * R;
        const dx = x - mx, dy = y - my, d2 = dx * dx + dy * dy;
        if (d2 < 6400) { const f = (1 - d2 / 6400) * 14 / (Math.sqrt(d2) + 1); x += dx * f; y += dy * f; }
        ctx.fillStyle = `rgba(${st.c[0]},${st.c[1]},${st.c[2]},${st.a})`;
        ctx.fillRect(x, y, st.sz, st.sz);
      }
      ctx.globalCompositeOperation = "source-over";
    };
    const loop = (t: number) => { draw(t); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
    const start = () => { if (!raf && visible && !document.hidden && !reduce) raf = requestAnimationFrame(loop); };
    size();
    const ro = new ResizeObserver(() => { size(); if (reduce || !raf) draw(performance.now()); }); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: "100px" }); io.observe(cv);
    const vis = () => { if (!document.hidden) start(); };
    const move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; tx = Math.max(-1, Math.min(1, (mx / r.width - 0.5) * 2)); ty = Math.max(-1, Math.min(1, (my / r.height - 0.5) * 2)); };
    document.addEventListener("visibilitychange", vis); window.addEventListener("pointermove", move, { passive: true });
    draw(0);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); window.removeEventListener("pointermove", move); };
  }, [count, centre, spread]);
  return <canvas ref={ref} aria-hidden className={className ?? "absolute inset-0 size-full"} />;
}
