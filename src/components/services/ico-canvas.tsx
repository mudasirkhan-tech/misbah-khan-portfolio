"use client";

import { useEffect, useRef } from "react";

interface IcoProps {
  /** Direction (x, y; y down) of the active service, or null. */
  dir: [number, number] | null;
  /** Colour of the active service. */
  color: string;
}

const T = (1 + Math.sqrt(5)) / 2;
const V: [number, number, number][] = [
  [-1, T, 0], [1, T, 0], [-1, -T, 0], [1, -T, 0], [0, -1, T], [0, 1, T], [0, -1, -T], [0, 1, -T], [T, 0, -1], [T, 0, 1], [-T, 0, -1], [-T, 0, 1],
].map(([x, y, z]) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l] as [number, number, number]; });
const EDGES: [number, number][] = [];
for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
  const d = Math.hypot(V[i][0] - V[j][0], V[i][1] - V[j][1], V[i][2] - V[j][2]);
  if (Math.abs(d - 1.0515) < 0.02) EDGES.push([i, j]);
}
const PALETTE = ["#f5b942", "#ff3b4e", "#ff7a1a"];
const hex = (h: string, a: number) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

/**
 * A rotating wireframe icosahedron with a smaller one inside it, glowing vertices and two orbit rings.
 * Edges take purple, cyan and magenta; the side that matches the active service brightens.
 * Pointer position tilts it. One rAF loop, paused off screen / hidden tab, DPR capped, still frame for reduced motion.
 */
export function IcoCanvas({ dir, color }: IcoProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const st = useRef({ dir, color });
  const redraw = useRef<(() => void) | null>(null);
  st.current = { dir, color };
  useEffect(() => { redraw.current?.(); }, [dir, color]);

  useEffect(() => {
    const cv = ref.current; const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weak = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia("(pointer: coarse)").matches;
    let w = 0, h = 0, dpr = 1, raf = 0, visible = false, tx = 0, ty = 0, px = 0, py = 0;
    const size = () => {
      const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, weak ? 1.25 : 1.75); w = r.width; h = r.height;
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
    };
    const rot = (p: number[], a: number, b: number) => {
      const x1 = p[0] * Math.cos(a) + p[2] * Math.sin(a), z1 = -p[0] * Math.sin(a) + p[2] * Math.cos(a);
      const y1 = p[1] * Math.cos(b) - z1 * Math.sin(b), z2 = p[1] * Math.sin(b) + z1 * Math.cos(b);
      return [x1, y1, z2];
    };
    const draw = (time: number) => {
      px += (tx - px) * 0.05; py += (ty - py) * 0.05;
      const a = (reduce ? 0.6 : time * 0.00022) + px * 0.6, b = 0.35 + py * 0.3;
      const S = Math.min(w, h) * 0.34, cx = w / 2, cy = h / 2;
      const proj = (p: number[], k: number) => { const r = rot(p, a * k, b); const f = 3 / (3 - r[2] * 0.6); return { x: cx + r[0] * S * f, y: cy + r[1] * S * f, z: r[2] }; };
      const { dir: d, color: ac } = st.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
      // Orbit rings
      for (const [rx, ry, rot0, col] of [[1.38, 0.4, -0.3, "#f5b942"], [1.2, 0.34, 0.35, "#ff3b4e"]] as const) {
        ctx.strokeStyle = hex(col, 0.45); ctx.lineWidth = 1; ctx.beginPath();
        ctx.ellipse(cx, cy, S * rx, S * ry, rot0, 0, 6.3); ctx.stroke();
      }
      const P = V.map((v) => proj(v, 1));
      const Q = V.map((v) => proj([v[0] * 0.5, v[1] * 0.5, v[2] * 0.5], -0.7));
      ctx.lineWidth = 0.8;
      EDGES.forEach(([i, j], n) => {
        ctx.strokeStyle = hex(PALETTE[n % 3], 0.3); ctx.beginPath(); ctx.moveTo(Q[i].x, Q[i].y); ctx.lineTo(Q[j].x, Q[j].y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y); ctx.lineTo(Q[i].x, Q[i].y); ctx.strokeStyle = hex(PALETTE[(n + 1) % 3], 0.14); ctx.stroke();
      });
      EDGES.forEach(([i, j], n) => {
        const mx = (P[i].x + P[j].x) / 2 - cx, my = (P[i].y + P[j].y) / 2 - cy; const l = Math.hypot(mx, my) || 1;
        const on = d ? (mx / l) * (d[0] / Math.hypot(d[0], d[1])) + (my / l) * (d[1] / Math.hypot(d[0], d[1])) > 0.62 : false;
        const depth = 0.55 + 0.45 * ((P[i].z + P[j].z) / 2 + 1) / 2;
        ctx.strokeStyle = on ? hex(ac, 1) : hex(PALETTE[n % 3], 0.75 * depth); ctx.lineWidth = on ? 2.4 : 1.2;
        ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y); ctx.lineTo(P[j].x, P[j].y); ctx.stroke();
      });
      P.forEach((p, i) => {
        ctx.fillStyle = hex(PALETTE[i % 3], 0.28); ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, 6.3); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(p.x, p.y, 2.4, 0, 6.3); ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over";
    };
    const loop = (t: number) => { draw(t); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
    const start = () => { if (!raf && visible && !document.hidden && !reduce) raf = requestAnimationFrame(loop); };
    redraw.current = () => { if (reduce || !raf) draw(performance.now()); };
    size();
    const ro = new ResizeObserver(() => { size(); redraw.current?.(); }); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: "100px" }); io.observe(cv);
    const vis = () => { if (!document.hidden) start(); };
    const move = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)); ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2)); };
    document.addEventListener("visibilitychange", vis); window.addEventListener("pointermove", move, { passive: true });
    draw(0);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); window.removeEventListener("pointermove", move); redraw.current = null; };
  }, []);
  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}
