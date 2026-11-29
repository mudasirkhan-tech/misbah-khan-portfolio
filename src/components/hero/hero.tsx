"use client";

import { useEffect, useRef } from "react";
import { UserRound } from "lucide-react";
import { heroContent, heroIntro, siteConfig } from "@/config/site";
import { ButtonLink } from "@/components/ui/button";
import { RoleFlip } from "./role-flip";
import { TechStrip } from "./tech-strip";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** When each phase starts, in milliseconds. Each phase only sets a data attribute on the root; the look lives in CSS (.mb-*). */
const TIMELINE: [string, number][] = [
  ["dust", 150], // faint dust drifts in and starts to gather into a wolf
  ["dim", 1500], // the wolf is a faint grey shape
  ["dim2", 2400], // darker, more defined
  ["lit", 3300], // the white wolf
  ["ceo", 4500], // "CEO OF Wolfex Group of Companies" is written above it
  ["name", 6200], // MISBAH KHAN flips in below it, then "Portfolio"
  ["eyes", 7600], // its eyes turn red
  ["merge", 9000], // it shrinks and its dots fly into Misbah's photo
  ["hero", 11600], // the hero
];

// gold to red, the same pair the hero uses for "Wolfex Group of Companies"
const GOLD_RED = ["#ffd45e", "#ffbf55", "#ffa04f", "#ff7f52", "#ff5d52", "#ff3b4e"];

function Letters({ text, palette, base }: { text: string; palette: string[]; base: number }) {
  const n = text.length;
  let pos = 0;
  return (
    <>
      {text.split(" ").map((word, w) => {
        const start = pos;
        pos += word.length + 1;
        return (
          <span key={w} className="mb-w">
            {word.split("").map((c, i) => (
              <span key={i} className="mb-l" style={{ ["--i" as string]: start + i + base, ["--c" as string]: palette[Math.min(palette.length - 1, Math.floor(((start + i) / Math.max(1, n - 1)) * palette.length))] }}>{c}</span>
            ))}
          </span>
        );
      })}
    </>
  );
}

type Dot = { u: number; v: number; r: number; g: number; b: number; zone?: boolean };

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((res) => {
    const i = new Image();
    i.decoding = "async";
    i.onload = () => res(i);
    i.onerror = () => res(null);
    i.src = src;
  });
}

/** Samples an image on a coarse grid; `pick` returns the chance (0..1) that a pixel becomes a dot. */
function sampleImg(img: HTMLImageElement, sw: number, pick: (lum: number, u: number, v: number) => number): Dot[] {
  const sh = Math.max(8, Math.round((sw * img.naturalHeight) / img.naturalWidth));
  const c = document.createElement("canvas");
  c.width = sw;
  c.height = sh;
  const x = c.getContext("2d", { willReadFrequently: true });
  if (!x) return [];
  x.drawImage(img, 0, 0, sw, sh);
  const d = x.getImageData(0, 0, sw, sh).data;
  const out: Dot[] = [];
  for (let j = 0; j < sh; j++)
    for (let i = 0; i < sw; i++) {
      const k = (j * sw + i) * 4;
      const lum = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255;
      const u = (i + Math.random()) / sw;
      const v = (j + Math.random()) / sh;
      if (Math.random() < pick(lum, u, v)) out.push({ u, v, r: d[k], g: d[k + 1], b: d[k + 2], zone: u > 0.64 && v > 0.56 });
    }
  return out;
}

/**
 * Wolf intro, then the hero. Plays once per browser session; "Skip intro", Escape, a click, scroll or touch jumps to the
 * hero. Reduced motion or a repeat visit shows the hero at once. `/home?intro=1` plays it again.
 * About 5,000 particles on a capable desktop (3,200 medium, 1,800 on phones). No React state is used while it runs.
 */
export function Hero() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = <T extends HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const pcv = q<HTMLCanvasElement>("[data-pcv]");
    const wolfImgEl = q<HTMLImageElement>(".mb-wolf-img");
    const heroPhoto = q(".mb-hero-photo");
    const skipBtn = q("[data-skip]");
    const html = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = matchMedia("(pointer: coarse)").matches;
    const cores = navigator.hardwareConcurrency || 4;
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    const tier: "high" | "medium" | "low" =
      reduce || (coarse && (cores <= 4 || mem <= 2)) || innerWidth < 480 ? "low" : coarse || cores < 6 || mem < 4 || innerWidth < 1000 ? "medium" : "high";
    const COUNT = { high: 5200, medium: 3400, low: 2000 }[tier];

    let disposed = false;
    let finished = false;
    let revealing = false;
    let pRaf = 0;
    const timers: number[] = [];
    let wolfDots: Dot[] = [];
    let wolfImg: HTMLImageElement | null = null;
    let mergeSpec: Spec | null = null;

    const forced = new URLSearchParams(location.search).get("intro") === "1";
    let seen = false;
    try {
      seen = sessionStorage.getItem(heroIntro.seenKey) === "1";
    } catch {
      /* storage blocked: the intro simply plays again */
    }

    const lock = (on: boolean) => {
      if (on) {
        html.dataset.intro = "run";
        html.style.overflow = "hidden";
      } else {
        delete html.dataset.intro;
        html.style.overflow = "";
      }
    };

    type Spec = { sx: Float32Array; sy: Float32Array; tx: Float32Array; ty: Float32Array; col: string[]; size: number; maxDelay: number; dur: number; alpha: number };
    const area = () => ({ W: el.clientWidth, H: el.clientHeight, a0: el.getBoundingClientRect() });
    const rel = (r: DOMRect) => {
      const a0 = el.getBoundingClientRect();
      return { left: r.left - a0.left, top: r.top - a0.top, width: r.width, height: r.height };
    };

    /** Where each part of Misbah's photo ends up on screen (the hero photo is object-fit: cover). */
    const photoGeom = () => {
      const box = rel(heroPhoto.getBoundingClientRect());
      const mobile = matchMedia("(max-width: 820px)").matches;
      const S = Math.max(box.width, box.height);
      return { box, mobile, S, offX: (box.width - S) * (mobile ? 0.5 : 0.6), offY: (box.height - S) * (mobile ? 0.24 : 0.28) };
    };
    const smooth = (t: number) => { const c = clamp01(t); return c * c * (3 - 2 * c); };

    const photoDots = (img: HTMLImageElement) => {
      const g = photoGeom();
      const at = (u: number, v: number) => ({ x: g.box.left + g.offX + u * g.S, y: g.box.top + g.offY + v * g.S });
      const w = (u: number, v: number) => {
        const p = at(u, v);
        if (p.x < g.box.left || p.x > g.box.left + g.box.width || p.y < g.box.top || p.y > g.box.top + g.box.height) return 0;
        return g.mobile ? smooth((g.box.top + g.box.height - p.y) / g.box.height / 0.42) : smooth((p.x - g.box.left) / g.box.width / 0.4);
      };
      const dots = sampleImg(img, 150, (lum, u, v) => {
        const m = w(u, v);
        return m * (u > 0.64 && v > 0.56 ? 0.95 : 0.3 + 0.7 * lum);
      });
      return { dots, at, g };
    };

    const build = (n: number, tgt: Dot[], at: (u: number, v: number) => { x: number; y: number }, src: (k: number, x: number, y: number) => [number, number], boost: boolean, size: number, dur: number, maxDelay: number, alpha: number): Spec | null => {
      if (tgt.length < 200) return null;
      const sx = new Float32Array(n), sy = new Float32Array(n), tx = new Float32Array(n), ty = new Float32Array(n);
      const col: string[] = new Array(n);
      for (let k = 0; k < n; k++) {
        const d = tgt[(Math.random() * tgt.length) | 0];
        const p = at(d.u, d.v);
        tx[k] = p.x;
        ty[k] = p.y;
        const [x0, y0] = src(k, p.x, p.y);
        sx[k] = x0;
        sy[k] = y0;
        const add = boost && d.zone ? 70 : 12;
        col[k] = `rgb(${Math.min(255, d.r * 1.12 + add) | 0},${Math.min(255, d.g * 1.12 + add) | 0},${Math.min(255, d.b * 1.12 + add) | 0})`;
      }
      return { sx, sy, tx, ty, col, size, maxDelay, dur, alpha };
    };

    const run = (sp: Spec, onEnd?: () => void) => {
      const ctx = pcv.getContext("2d");
      if (!ctx) return;
      const { W, H } = area();
      const dpr = Math.min(devicePixelRatio || 1, tier === "high" ? 1.5 : 1.25);
      const w = Math.round(W * dpr);
      if (pcv.width !== w) {
        pcv.width = w;
        pcv.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = sp.sx.length;
      const delay = new Float32Array(n), dur = new Float32Array(n), curve = new Float32Array(n), sz = new Float32Array(n);
      for (let k = 0; k < n; k++) {
        delay[k] = Math.random() * sp.maxDelay;
        dur[k] = sp.dur * (0.7 + Math.random() * 0.4);
        curve[k] = (Math.random() - 0.5) * 0.9;
        sz[k] = sp.size * (0.8 + Math.random() * 0.6);
      }
      const end = sp.maxDelay + sp.dur * 1.1 + 80;
      const t0 = performance.now();
      cancelAnimationFrame(pRaf);
      const frame = (now: number) => {
        if (disposed || (finished && !revealing)) {
          ctx.clearRect(0, 0, W, H);
          return;
        }
        const T = now - t0;
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = "lighter";
        for (let k = 0; k < n; k++) {
          const t = clamp01((T - delay[k]) / dur[k]);
          if (t <= 0) continue;
          const e = easeInOut(t);
          const dx = sp.tx[k] - sp.sx[k];
          const dy = sp.ty[k] - sp.sy[k];
          const len = Math.hypot(dx, dy) || 1;
          const bend = Math.sin(Math.PI * e) * curve[k] * len * 0.3;
          ctx.globalAlpha = sp.alpha * Math.min(1, t * 6) * (0.45 + 0.55 * e) * (0.85 + 0.15 * Math.sin(T / 120 + k));
          ctx.fillStyle = sp.col[k];
          ctx.fillRect(sp.sx[k] + dx * e + (-dy / len) * bend, sp.sy[k] + dy * e + (dx / len) * bend, sz[k], sz[k]);
        }
        ctx.globalAlpha = 1;
        if (T < end) pRaf = requestAnimationFrame(frame);
        else {
          ctx.clearRect(0, 0, W, H);
          onEnd?.();
        }
      };
      pRaf = requestAnimationFrame(frame);
    };

    const scatter = (): [number, number] => {
      const { W, H } = area();
      return [W * (Math.random() * 1.1 - 0.05), H * (Math.random() * 1.1 - 0.05)];
    };
    const grey = () => {
      const v = (190 + Math.random() * 65) | 0;
      return `rgb(${v},${v},${v})`;
    };

    /** dust -> the wolf shape (the first frames of the storyboard) */
    const dustToWolf = () => {
      if (!wolfImg || finished) return;
      const wb = rel(wolfImgEl.getBoundingClientRect());
      wolfDots = sampleImg(wolfImg, 130, (lum) => (lum > 0.45 ? 1 : 0));
      const sp = build(COUNT, wolfDots, (u, v) => ({ x: wb.left + u * wb.width, y: wb.top + v * wb.height }), () => scatter(), false, coarse ? 1.5 : 1.9, 2300, 1000, 0.8);
      if (!sp) return;
      sp.col = sp.col.map(grey);
      run(sp);
    };

    /** the wolf shrinks and its dots fly into Misbah's photo, joining the black wolf in it */
    const prepMerge = async () => {
      const img = await loadImg(heroIntro.portrait);
      if (!img || !wolfDots.length || finished) return;
      const { dots, at } = photoDots(img);
      const wb = rel(wolfImgEl.getBoundingClientRect());
      const sp = build(COUNT, dots, at, () => {
        const d = wolfDots[(Math.random() * wolfDots.length) | 0];
        return [wb.left + d.u * wb.width, wb.top + d.v * wb.height];
      }, true, coarse ? 2 : 2.4, 1700, 800, 0.95);
      if (!sp) return;
      mergeSpec = sp;
      const z = at(0.82, 0.78);
      el.style.setProperty("--wx", `${(z.x - (wb.left + wb.width / 2)).toFixed(0)}px`);
      el.style.setProperty("--wy", `${(z.y - (wb.top + wb.height / 2)).toFixed(0)}px`);
    };

    /** repeat visits: the hero shows at once, but the photo still builds itself out of dots */
    const revealPhoto = async () => {
      const img = await loadImg(heroIntro.portrait);
      if (!img || disposed) return;
      const { dots, at } = photoDots(img);
      const sp = build(COUNT, dots, at, () => scatter(), true, coarse ? 2 : 2.4, 1500, 700, 0.95);
      if (!sp) {
        delete el.dataset.reveal;
        return;
      }
      revealing = true;
      run(sp, () => {
        revealing = false;
        pcv.getContext("2d")?.clearRect(0, 0, pcv.width, pcv.height);
        pcv.width = pcv.height = 1;
      });
      timers.push(window.setTimeout(() => delete el.dataset.reveal, 1500));
    };

    const finish = (instant: boolean) => {
      if (finished) return;
      finished = true;
      timers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(pRaf);
      if (instant) el.dataset.instant = "";
      for (const [k] of TIMELINE) el.setAttribute(`data-${k}`, "");
      lock(false);
      try {
        sessionStorage.setItem(heroIntro.seenKey, "1");
      } catch {
        /* storage blocked */
      }
      if (instant && !reduce) {
        el.dataset.reveal = "";
        void revealPhoto();
      } else {
        window.setTimeout(() => {
          if (revealing) return;
          pcv.getContext("2d")?.clearRect(0, 0, pcv.width, pcv.height);
          pcv.width = pcv.height = 1;
        }, 1400);
      }
      if (instant) requestAnimationFrame(() => requestAnimationFrame(() => delete el.dataset.instant));
    };

    const play = () => {
      lock(true);
      void loadImg(heroIntro.wolf).then((i) => {
        wolfImg = i;
        if (el.hasAttribute("data-dust")) dustToWolf();
      });
      for (const [k, at] of TIMELINE) {
        if (k === "hero") timers.push(window.setTimeout(() => finish(false), at));
        else
          timers.push(
            window.setTimeout(() => {
              if (finished || disposed) return;
              if (k === "merge") {
                if (mergeSpec) run(mergeSpec);
              }
              el.setAttribute(`data-${k}`, "");
              if (k === "dust" && wolfImg) dustToWolf();
              if (k === "eyes") void prepMerge();
            }, at),
          );
      }
    };

    const skip = () => finish(false);
    const onKey = (e: KeyboardEvent) => {
      if (!finished && ["Escape", "Enter", " ", "ArrowDown", "PageDown"].includes(e.key)) skip();
    };
    const onPointerDown = (e: Event) => {
      if (!finished && !(e.target as HTMLElement).closest("a,button")) skip();
    };
    // Pointer parallax on the wolf and the hero portrait
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      el.style.setProperty("--mx", ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
      el.style.setProperty("--my", ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
    };
    addEventListener("keydown", onKey);
    addEventListener("wheel", skip, { passive: true });
    addEventListener("touchmove", skip, { passive: true });
    addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerdown", onPointerDown);
    skipBtn.addEventListener("click", skip);

    const safety = window.setTimeout(() => !finished && finish(false), 20000);
    if ((reduce || seen) && !forced) finish(true);
    else play();

    return () => {
      disposed = true;
      window.clearTimeout(safety);
      timers.forEach((t) => window.clearTimeout(t));
      cancelAnimationFrame(pRaf);
      removeEventListener("keydown", onKey);
      removeEventListener("wheel", skip);
      removeEventListener("touchmove", skip);
      removeEventListener("pointermove", onMove);
      lock(false);
    };
  }, []);

  return (
    <section id="home" aria-label="Introduction">
      <div ref={root} className="mb" data-stage="intro">
        <div aria-hidden className="mb-lights" />
        <canvas aria-hidden data-pcv className="mb-pcv" />

        {/* 1. "CEO OF Wolfex Group of Companies" */}
        <p aria-hidden className="mb-ceo">
          <span className="mb-ceo-lead"><Letters text={heroIntro.ceoLead} palette={["#ffffff"]} base={0} /></span>
          <span className="mb-ceo-co"><Letters text={heroIntro.company} palette={GOLD_RED} base={6} /></span>
        </p>

        {/* 2. The wolf */}
        <div aria-hidden className="mb-wolf">
          <div className="mb-wolf-in">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="mb-wolf-img" src={heroIntro.wolf} width={937} height={1189} alt="" decoding="async" fetchPriority="high" />
            <i className="mb-eye" style={{ left: "36.3%" }} />
            <i className="mb-eye" style={{ left: "63.7%" }} />
          </div>
        </div>

        {/* 3. MISBAH KHAN flips in, then "Portfolio" */}
        <div aria-hidden className="mb-nameblock">
          <p className="mb-name"><Letters text={heroIntro.name} palette={GOLD_RED} base={0} /></p>
          <p className="mb-sub"><Letters text={heroIntro.sub} palette={["#ff3b4e"]} base={11} /></p>
        </div>

        {/* 4. The hero */}
        <div className="mb-final">
          <div className="mb-text">
            <p className="mb-eyebrow">{heroContent.eyebrow}</p>
            <h1 className="mb-h1" aria-label={siteConfig.shortName}>
              <span>MISBAH</span>
              <span>KHAN</span>
            </h1>
            <p className="mb-role">
              CEO of <b>{siteConfig.company}</b>
            </p>
            <RoleFlip roles={heroContent.roles} />
            <div className="mb-btns">
              <ButtonLink href="/home#projects" arrow variant="glass" className="mb-btn max-sm:px-3 max-sm:text-[13px]">
                {heroContent.primaryCta}
              </ButtonLink>
              <ButtonLink href="/home#about" variant="secondary" className="mb-btn max-sm:px-3 max-sm:text-[13px]">
                {heroContent.secondaryCta}
                <UserRound aria-hidden className="size-4 max-sm:hidden" />
              </ButtonLink>
              {siteConfig.resume && (
                <ButtonLink href={siteConfig.resume} variant="ghost" external className="max-sm:px-2 max-sm:text-[13px]">
                  {heroContent.resumeCta}
                </ButtonLink>
              )}
            </div>
          </div>
          <div className="mb-hero-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={heroIntro.portrait} srcSet={`${heroIntro.portraitSmall} 640w, ${heroIntro.portrait} 1000w`} sizes="(max-width: 800px) 100vw, 50vw" width={1000} height={1000} alt={heroIntro.portraitAlt} decoding="async" />
          </div>
          <i aria-hidden className="mb-sparks" />
          <span aria-hidden className="mb-chip mb-c1">&lt;/&gt;</span>
          <span aria-hidden className="mb-chip mb-c2">AI</span>
          <span aria-hidden className="mb-chip mb-c3">{"{ }"}</span>
        </div>

        <button type="button" data-skip className="pf-skip">
          {heroIntro.skip}
        </button>
      </div>
      <TechStrip />
    </section>
  );
}
