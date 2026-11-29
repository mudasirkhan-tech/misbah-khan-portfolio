"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * The About portrait rebuilds itself from fragments the first time it scrolls into view: the picture is cut into a grid of
 * tiles (80 on desktop, 48 on phones) that start slightly apart, turned and faded, then glide into place and end as the
 * clean, sharp photo. It plays once (never while someone is reading), uses one small canvas that stops drawing when it is
 * done, and is skipped for reduced motion. The real <Image> is always in the page, so the photo shows even without
 * JavaScript or if anything fails.
 */
export function FragmentPortrait({ src, alt, sizes, position = "50% 18%", className = "" }: { src: string; alt: string; sizes: string; position?: string; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current;
    const cv = cvs.current;
    if (!el || !cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let dead = false;
    let started = false;
    const coarseSmall = innerWidth < 700;
    const cols = coarseSmall ? 6 : 8;
    const rows = coarseSmall ? 8 : 10;

    const img = new window.Image();
    img.decoding = "async";
    const loaded = new Promise<boolean>((res) => {
      img.onload = () => res(true);
      img.onerror = () => res(false);
    });
    img.src = src;
    el.dataset.frag = "armed"; // hides the plain photo until the tiles have rebuilt it

    const run = async () => {
      if (!(await loaded) || dead) {
        el.dataset.frag = "done";
        return;
      }
      const cw = el.clientWidth;
      const ch = el.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // same crop as object-fit: cover with the given object-position
      const [px, py] = position.split(" ").map((v) => parseFloat(v) / 100);
      const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const sw = cw / scale;
      const sh = ch / scale;
      const sx = (img.naturalWidth - sw) * px;
      const sy = (img.naturalHeight - sh) * py;
      const tw = cw / cols;
      const th = ch / rows;
      const tiles = Array.from({ length: cols * rows }, (_, k) => {
        const c = k % cols;
        const r = (k / cols) | 0;
        const dx = c + 0.5 - cols / 2;
        const dy = r + 0.5 - rows / 2;
        const len = Math.hypot(dx, dy) || 1;
        const far = 26 + Math.random() * 46;
        return {
          x: c * tw,
          y: r * th,
          ox: (dx / len) * far + (Math.random() - 0.5) * 24,
          oy: (dy / len) * far + (Math.random() - 0.5) * 24,
          rot: (Math.random() - 0.5) * 0.7,
          delay: (c + r) * 38 + Math.random() * 160,
          dur: 800 + Math.random() * 300,
        };
      });
      const total = Math.max(...tiles.map((t) => t.delay + t.dur));
      el.dataset.frag = "running";
      const t0 = performance.now();
      const frame = (now: number) => {
        if (dead) return;
        const T = now - t0;
        ctx.clearRect(0, 0, cw, ch);
        for (const t of tiles) {
          const p = clamp01((T - t.delay) / t.dur);
          if (p <= 0) continue;
          const e = easeOut(p);
          const k = 1 - e;
          ctx.save();
          ctx.globalAlpha = Math.min(1, p * 3);
          ctx.translate(t.x + tw / 2 + t.ox * k, t.y + th / 2 + t.oy * k);
          ctx.rotate(t.rot * k);
          ctx.scale(0.85 + 0.15 * e, 0.85 + 0.15 * e);
          // a hair of overlap hides seams between tiles
          ctx.drawImage(img, sx + (t.x / cw) * sw, sy + (t.y / ch) * sh, sw / cols, sh / rows, -tw / 2 - 0.4, -th / 2 - 0.4, tw + 0.8, th + 0.8);
          ctx.restore();
        }
        if (T < total + 60) raf = requestAnimationFrame(frame);
        else {
          el.dataset.frag = "done";
          window.setTimeout(() => {
            ctx.clearRect(0, 0, cw, ch);
            cv.width = cv.height = 1;
          }, 800);
        }
      };
      raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting || started) return;
        started = true;
        io.disconnect();
        void run();
      },
      { threshold: 0.3 },
    );
    io.observe(el);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      el.dataset.frag = "done";
    };
  }, [src, position]);

  return (
    <div ref={box} className={`frag absolute inset-0 ${className}`}>
      <Image src={src} alt={alt} fill sizes={sizes} className="frag-img object-cover" style={{ objectPosition: position }} />
      <canvas ref={cvs} aria-hidden className="frag-cv pointer-events-none absolute inset-0 h-full w-full" />
    </div>
  );
}
