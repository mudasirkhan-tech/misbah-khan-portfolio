"use client";

import { useEffect, useRef } from "react";

interface BrainCanvasProps {
  /** Index of the highlighted region (0-5), or -1. */
  active: number;
  /** One hex colour per region. Regions: 0-2 left side top to bottom, 3-5 right side top to bottom. */
  colors: string[];
}

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex = (h: string, a: number) => {
  const n = parseInt(h.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};

interface Node { x: number; y: number; z: number; r: number }

function build(count: number) {
  const rand = rng(7);
  const nodes: Node[] = [];
  const blobs = [
    { cx: 0, cy: -0.06, cz: 0, rx: 1, ry: 0.72, rz: 0.78, w: 0.72 },
    { cx: 0.12, cy: 0.34, cz: 0, rx: 0.58, ry: 0.3, rz: 0.62, w: 0.12 },
    { cx: -0.6, cy: 0.58, cz: 0, rx: 0.4, ry: 0.22, rz: 0.42, w: 0.1 },
    { cx: -0.08, cy: 0.9, cz: 0, rx: 0.12, ry: 0.28, rz: 0.12, w: 0.06 },
  ];
  while (nodes.length < count) {
    let u = rand(); let b = blobs[0];
    for (const bl of blobs) { if (u < bl.w) { b = bl; break; } u -= bl.w; }
    const th = rand() * Math.PI * 2; const ph = Math.acos(2 * rand() - 1);
    const k = rand() < 0.8 ? 0.9 + rand() * 0.1 : 0.4 + rand() * 0.4;
    const x = b.cx + b.rx * k * Math.sin(ph) * Math.cos(th);
    const y = b.cy + b.ry * k * Math.cos(ph);
    const z = b.cz + b.rz * k * Math.sin(ph) * Math.sin(th);
    // Side regions by position: left/right of the middle, then top/middle/bottom thirds.
    const side = x < -0.02 ? 0 : 1;
    const row = y < -0.2 ? 0 : y < 0.22 ? 1 : 2;
    nodes.push({ x, y, z, r: side * 3 + row });
  }
  const edges: [number, number][] = [];
  const seen = new Set<number>();
  nodes.forEach((a, i) => {
    const d = nodes.map((b, j) => [j, (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2] as const).filter(([j]) => j !== i).sort((p, q) => p[1] - q[1]).slice(0, 4);
    for (const [j, dd] of d) {
      if (dd > 0.13) continue;
      const key = Math.min(i, j) * 10000 + Math.max(i, j);
      if (!seen.has(key)) { seen.add(key); edges.push([i, j]); }
    }
  });
  return { nodes, edges };
}

/**
 * A glowing wireframe brain: nodes on a brain-shaped surface joined to their nearest neighbours, turning slowly, with
 * light pulses travelling along the lines. The region of the chosen card glows in its colour.
 * One rAF loop, paused when off screen or in a hidden tab, DPR capped, fewer nodes on weaker devices,
 * and a single still frame for reduced motion.
 */
export function BrainCanvas({ active, colors }: BrainCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  const redraw = useRef<(() => void) | null>(null);
  activeRef.current = active;

  useEffect(() => { redraw.current?.(); }, [active]);

  useEffect(() => {
    const cv = ref.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const weak = (navigator.hardwareConcurrency || 4) <= 4 || matchMedia("(pointer: coarse)").matches;
    const { nodes, edges } = build(weak ? 170 : 280);
    const pulses = Array.from({ length: weak ? 8 : 16 }, (_, i) => ({ e: (i * 37) % edges.length, t: (i * 0.13) % 1, s: 0.004 + (i % 5) * 0.0015 }));
    let w = 0, h = 0, dpr = 1, raf = 0, visible = false, px = 0, py = 0, tx = 0, ty = 0;

    const size = () => {
      const r = cv.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, weak ? 1.25 : 1.75);
      w = r.width; h = r.height;
      cv.width = Math.max(1, Math.round(w * dpr)); cv.height = Math.max(1, Math.round(h * dpr));
    };

    const draw = (time: number) => {
      px += (tx - px) * 0.05; py += (ty - py) * 0.05;
      const a = reduce ? -0.25 : Math.sin(time * 0.00028) * 0.55 + px * 0.5;
      const tilt = py * 0.2;
      const ca = Math.cos(a), sa = Math.sin(a), ct = Math.cos(tilt), st = Math.sin(tilt);
      const S = Math.min(w / 2.35, h / 2.1);
      const cx = w / 2, cy = h * 0.46;
      const P = nodes.map((n) => {
        const x1 = n.x * ca - n.z * sa; const z1 = n.x * sa + n.z * ca;
        const y1 = n.y * ct - z1 * st; const z2 = n.y * st + z1 * ct;
        const f = 3.4 / (3.4 - z2 * 0.7);
        return { x: cx + x1 * S * f, y: cy + y1 * S * f, z: z2 };
      });
      const act = activeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      for (const [i, j] of edges) {
        const a1 = nodes[i], b1 = nodes[j];
        const on = a1.r === act && b1.r === act;
        const col = colors[a1.r] ?? "#22d3ee";
        const depth = 0.55 + 0.45 * ((P[i].z + P[j].z) / 2 + 1) / 2;
        ctx.strokeStyle = hex(col, (on ? 1 : 0.55) * depth);
        ctx.lineWidth = on ? 1.7 : 0.9;
        ctx.beginPath(); ctx.moveTo(P[i].x, P[i].y); ctx.lineTo(P[j].x, P[j].y); ctx.stroke();
      }
      nodes.forEach((n, i) => {
        const on = n.r === act;
        const col = colors[n.r] ?? "#22d3ee";
        const d = 0.6 + 0.4 * (P[i].z + 1) / 2;
        if (on) { ctx.fillStyle = hex(col, 0.22); ctx.beginPath(); ctx.arc(P[i].x, P[i].y, 7, 0, 6.3); ctx.fill(); }
        ctx.fillStyle = on ? "#fff" : hex(col, 0.95 * d);
        ctx.beginPath(); ctx.arc(P[i].x, P[i].y, on ? 2.3 : 1.5 * d + 0.4, 0, 6.3); ctx.fill();
      });
      for (const p of pulses) {
        if (!reduce) { p.t += p.s; if (p.t >= 1) { p.t = 0; p.e = (Math.random() * edges.length) | 0; } }
        const [i, j] = edges[p.e];
        const x = P[i].x + (P[j].x - P[i].x) * p.t, y = P[i].y + (P[j].y - P[i].y) * p.t;
        ctx.fillStyle = hex(colors[nodes[i].r] ?? "#fff", 0.35); ctx.beginPath(); ctx.arc(x, y, 5, 0, 6.3); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, 1.6, 0, 6.3); ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    const loop = (t: number) => { draw(t); raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0; };
    const start = () => { if (!raf && visible && !document.hidden && !reduce) raf = requestAnimationFrame(loop); };
    redraw.current = () => { if (reduce || !raf) draw(performance.now()); };

    size();
    const ro = new ResizeObserver(() => { size(); redraw.current?.(); });
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) start(); }, { rootMargin: "100px" });
    io.observe(cv);
    const vis = () => { if (!document.hidden) start(); };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
    };
    document.addEventListener("visibilitychange", vis);
    window.addEventListener("pointermove", move, { passive: true });
    draw(0);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener("visibilitychange", vis); window.removeEventListener("pointermove", move); redraw.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />;
}
