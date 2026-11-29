/**
 * Proximity dot grid (framework-free, canvas).
 *
 * Every frame, each dot measures its straight-line distance to the pointer with the Pythagorean theorem
 * (d = sqrt(dx² + dy²)). Inside `radius` that distance becomes a "heat" between 0 and 1 (1 at the pointer, 0 at the edge,
 * eased with t²), and heat drives the dot's size, brightness and color. Each dot chases its target heat with a small
 * lerp, so the change is smooth instead of snapping. Clicks and fast mouse moves also send faint ring-shaped waves
 * across the grid (the "water ripple").
 *
 * Performance: one <canvas> instead of thousands of DOM nodes; cold dots are batched into a single path; and the
 * animation loop sleeps (zero CPU) whenever the grid is at rest, off screen, or the tab is hidden.
 */

export interface DotGridOptions {
  /** Distance between dots, in CSS px. */
  spacing?: number;
  /** Dot radius at rest, in CSS px. */
  baseRadius?: number;
  /** How many times larger than rest a dot becomes right under the pointer. */
  maxScale?: number;
  /** How far the pointer's influence reaches, in CSS px. */
  radius?: number;
  /** 0 to 1. Fraction of the remaining gap closed each frame (higher = snappier). */
  smoothing?: number;
}

type RGB = readonly [number, number, number];

const COLD: RGB = [120, 120, 128];
const HOT: RGB = [255, 84, 92];
const COLD_ALPHA = 0.3;

const RIPPLE_SPEED = 0.5; // px per ms
const RIPPLE_WIDTH = 46; // px, thickness of the wave
const RIPPLE_LIFE = 1500; // ms
const WAKE_EVERY = 150; // px of pointer travel between faint waves

interface Ripple {
  x: number;
  y: number;
  t0: number;
  strength: number;
}

export function createDotGrid(canvas: HTMLCanvasElement, host: HTMLElement, options: DotGridOptions = {}) {
  const { spacing = 30, baseRadius = 1.3, maxScale = 4.4, radius = 215, smoothing = 0.16 } = options;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { destroy() {} };
  const g: CanvasRenderingContext2D = ctx;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  let width = 0;
  let height = 0;
  let dpr = 1;
  let xs = new Float32Array(0);
  let ys = new Float32Array(0);
  let heat = new Float32Array(0);

  let pointerX = 0;
  let pointerY = 0;
  let pointerActive = false;
  let lastWakeX = 0;
  let lastWakeY = 0;
  const ripples: Ripple[] = [];

  let visible = true;
  let raf = 0;

  /* ---------- layout ---------- */
  function layout() {
    const rect = host.getBoundingClientRect();
    width = Math.max(1, Math.round(rect.width));
    height = Math.max(1, Math.round(rect.height));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Centre the grid so the margins are even on both sides.
    const cols = Math.max(1, Math.floor(width / spacing));
    const rows = Math.max(1, Math.floor(height / spacing));
    const offsetX = (width - (cols - 1) * spacing) / 2;
    const offsetY = (height - (rows - 1) * spacing) / 2;
    const count = cols * rows;
    xs = new Float32Array(count);
    ys = new Float32Array(count);
    heat = new Float32Array(count);
    let i = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        xs[i] = offsetX + c * spacing;
        ys[i] = offsetY + r * spacing;
        i++;
      }
    }
    draw(performance.now());
  }

  /* ---------- the maths ---------- */
  /** Heat from the pointer: straight-line distance, then a t² falloff inside the radius. */
  function pointerHeat(x: number, y: number): number {
    const dx = x - pointerX;
    const dy = y - pointerY;
    const d = Math.sqrt(dx * dx + dy * dy); // Pythagorean theorem
    if (d >= radius) return 0;
    const t = 1 - d / radius;
    return t * t;
  }

  /** Heat from one expanding ring: a bell curve around the ring's current radius, fading with age. */
  function rippleHeat(x: number, y: number, now: number): number {
    let out = 0;
    for (const rp of ripples) {
      const age = now - rp.t0;
      const dx = x - rp.x;
      const dy = y - rp.y;
      const off = Math.sqrt(dx * dx + dy * dy) - age * RIPPLE_SPEED;
      const bell = Math.exp(-(off * off) / (2 * RIPPLE_WIDTH * RIPPLE_WIDTH));
      const v = bell * rp.strength * (1 - age / RIPPLE_LIFE);
      if (v > out) out = v;
    }
    return out;
  }

  /* ---------- frame ---------- */
  /** Advances every dot toward its target heat. Returns true while anything is still moving. */
  function step(now: number): boolean {
    for (let i = ripples.length - 1; i >= 0; i--) if (now - ripples[i].t0 > RIPPLE_LIFE) ripples.splice(i, 1);

    let moving = pointerActive || ripples.length > 0;
    for (let i = 0; i < heat.length; i++) {
      let target = pointerActive ? pointerHeat(xs[i], ys[i]) : 0;
      if (ripples.length > 0) target = Math.max(target, rippleHeat(xs[i], ys[i], now));
      const diff = target - heat[i];
      if (Math.abs(diff) > 0.002) {
        heat[i] += diff * smoothing;
        moving = true;
      } else {
        heat[i] = target;
      }
    }
    return moving;
  }

  function draw(now: number) {
    void now;
    g.clearRect(0, 0, width, height);

    // Pass 1: every dot that is at rest, in one batched path.
    g.fillStyle = `rgba(${COLD[0]},${COLD[1]},${COLD[2]},${COLD_ALPHA})`;
    g.beginPath();
    for (let i = 0; i < heat.length; i++) {
      if (heat[i] > 0.012) continue;
      g.moveTo(xs[i] + baseRadius, ys[i]);
      g.arc(xs[i], ys[i], baseRadius, 0, Math.PI * 2);
    }
    g.fill();

    // Pass 2: warm dots, each with its own size, brightness and color (plus a soft halo when hot).
    for (let i = 0; i < heat.length; i++) {
      const h = heat[i];
      if (h <= 0.012) continue;
      const k = Math.min(1, h * 1.35); // colour reaches full ruby a little before full heat
      const r = baseRadius * (1 + h * (maxScale - 1));
      const red = COLD[0] + (HOT[0] - COLD[0]) * k;
      const green = COLD[1] + (HOT[1] - COLD[1]) * k;
      const blue = COLD[2] + (HOT[2] - COLD[2]) * k;
      const alpha = COLD_ALPHA + (1 - COLD_ALPHA) * k;

      if (h > 0.25) {
        g.fillStyle = `rgba(229,9,20,${((h - 0.25) * 0.28).toFixed(3)})`;
        g.beginPath();
        g.arc(xs[i], ys[i], r * 2.6, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = `rgba(${red | 0},${green | 0},${blue | 0},${alpha.toFixed(3)})`;
      g.beginPath();
      g.arc(xs[i], ys[i], r, 0, Math.PI * 2);
      g.fill();
    }
  }

  function frame(now: number) {
    raf = 0;
    const moving = step(now);
    draw(now);
    if (moving && visible) raf = requestAnimationFrame(frame);
  }

  function wake() {
    if (!raf && visible && !reduceMotion.matches) raf = requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  function toLocal(e: PointerEvent) {
    const rect = host.getBoundingClientRect();
    pointerX = e.clientX - rect.left;
    pointerY = e.clientY - rect.top;
  }

  function onMove(e: PointerEvent) {
    toLocal(e);
    if (!pointerActive) {
      pointerActive = true;
      lastWakeX = pointerX;
      lastWakeY = pointerY;
    } else if (Math.hypot(pointerX - lastWakeX, pointerY - lastWakeY) > WAKE_EVERY) {
      lastWakeX = pointerX;
      lastWakeY = pointerY;
      ripples.push({ x: pointerX, y: pointerY, t0: performance.now(), strength: 0.32 });
    }
    wake();
  }

  function onDown(e: PointerEvent) {
    toLocal(e);
    ripples.push({ x: pointerX, y: pointerY, t0: performance.now(), strength: 0.9 });
    wake();
  }

  function onLeave() {
    pointerActive = false;
    wake(); // lets the dots relax back to rest
  }

  /* ---------- lifecycle ---------- */
  const resizeObserver = new ResizeObserver(layout);
  resizeObserver.observe(host);

  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) wake();
  });
  visibilityObserver.observe(host);

  function applyMotionPreference() {
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerdown", onDown);
    host.removeEventListener("pointerleave", onLeave);
    host.removeEventListener("pointercancel", onLeave);
    if (reduceMotion.matches) {
      // A still grid: no tracking, no animation.
      pointerActive = false;
      ripples.length = 0;
      heat.fill(0);
      cancelAnimationFrame(raf);
      raf = 0;
      draw(performance.now());
      return;
    }
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerdown", onDown, { passive: true });
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointercancel", onLeave);
  }
  reduceMotion.addEventListener("change", applyMotionPreference);
  applyMotionPreference();
  layout();

  return {
    destroy() {
      cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      reduceMotion.removeEventListener("change", applyMotionPreference);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointercancel", onLeave);
    },
  };
}
