"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring } from "motion/react";
import { milestones, stations } from "@/data/journey";
import { journeyContent } from "@/config/site";
import { Reveal } from "@/components/ui/motion";
import { cn } from "@/lib/utils";

const COUNT = stations.length;
const W = 1000, H = 560;
/** Station positions on the rising path, and whether the card sits above or below the node. */
const NODES: { x: number; y: number; up: boolean }[] = [
  { x: 130, y: 385, up: true }, { x: 330, y: 335, up: true }, { x: 520, y: 275, up: false }, { x: 710, y: 215, up: true }, { x: 880, y: 150, up: false },
];
const CARD_W = 190, CARD_H = 150;

function path() {
  let d = `M20,430 C60,420 90,395 ${NODES[0].x},${NODES[0].y}`;
  for (let i = 1; i < NODES.length; i++) {
    const a = NODES[i - 1], b = NODES[i], m = (a.x + b.x) / 2;
    d += ` C${m},${a.y - 22} ${m},${b.y + 22} ${b.x},${b.y}`;
  }
  return d + " C940,125 970,100 990,70";
}
const PATH = path();
const STARS = Array.from({ length: 110 }, (_, i) => ({ x: (i * 397) % 1000, y: (i * 211) % 560, r: 0.5 + ((i * 7) % 5) * 0.25, d: (i % 6) * 0.7 }));

/**
 * A neon constellation path through five stations. It draws as the section scrolls into view and each station lights up
 * when the path reaches it. Desktop: a rising curve across a starfield with a traveller, a planet and mountains.
 * Phones: the same five stations as a vertical list. Text comes from src/data/journey.ts. No dates are shown (none are verified).
 */
export function Journey() {
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: track, offset: ["start 80%", "end 55%"] });
  const full = useMotionValue(1); // a fixed, fully drawn value for reduced motion (keeps both branches a MotionValue)
  const draw = useSpring(scrollYProgress, { stiffness: 90, damping: 26, mass: 0.5 });
  const inView = useInView(track, { margin: "120px" });
  const [reached, setReached] = useState(0);
  const update = (p: number) => setReached(Math.min(COUNT, Math.max(0, Math.floor(p * COUNT + 0.5))));
  useMotionValueEvent(scrollYProgress, "change", update);
  useEffect(() => { if (reduce) setReached(COUNT); else update(scrollYProgress.get()); }, [reduce, scrollYProgress]);

  const body = (i: number) => {
    const s = stations[i];
    return (
      <>
        <h3 className="font-display text-sm font-semibold" style={{ color: s.color }}>{s.title}</h3>
        {s.milestones.map((mi) => (
          <p key={mi} className="mt-1 text-[0.72rem] leading-snug text-white/75"><strong className="font-semibold text-white">{milestones[mi].title}.</strong> {milestones[mi].description}</p>
        ))}
        {s.note && <p className="mt-1 text-[0.72rem] leading-snug text-white/75">{s.note}</p>}
        {s.learning && <span className="mt-1.5 inline-block rounded bg-amber-400/15 px-1.5 py-0.5 text-[0.6rem] uppercase tracking-wider text-amber-300">Learning</span>}
      </>
    );
  };

  return (
    <section id="journey" aria-labelledby="journey-title" className="relative isolate scroll-mt-24 overflow-x-clip py-10 md:py-12">
      <div className="mx-auto max-w-[76rem] px-5">
        <Reveal>
          <p className="flex items-center gap-3 font-display text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-white/80 sm:text-xs">
            <span aria-hidden className="h-0.5 w-7 bg-ruby shadow-[0_0_8px_#ff2433]" />
            My Journey
          </p>
          <h2 id="journey-title" className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
            My Developer <span className="neon-text">Journey</span>
          </h2>
          <p className="mt-2 text-sm text-muted sm:text-base">{journeyContent.description}</p>
        </Reveal>

        <div ref={track} className="relative mt-5">
          {/* Desktop scene */}
          <div className="relative mx-auto hidden max-w-[58rem] aspect-[1000/560] overflow-hidden rounded-3xl border border-white/10 bg-[radial-gradient(ellipse_at_30%_100%,#2a1308,#05070d_70%)] lg:block" data-running={inView}>
            <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full">
              <defs>
                <linearGradient id="jp" x1="0" x2="1"><stop offset="0" stopColor="#ff3b4e" /><stop offset="0.3" stopColor="#f5b942" /><stop offset="0.55" stopColor="#ff7a1a" /><stop offset="0.78" stopColor="#e8c15a" /><stop offset="1" stopColor="#ff5a50" /></linearGradient>
              </defs>
              {STARS.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity="0.55" className="journey-star" style={{ animationDelay: `${s.d}s` }} />)}
              {/* planet arc and mountains with constellation lines */}
              <circle cx="820" cy="760" r="330" fill="none" stroke="#f5b942" strokeOpacity="0.5" strokeWidth="2" style={{ filter: "drop-shadow(0 0 10px #f5b942)" }} />
              <path d="M520,560 L610,470 L670,520 L760,430 L860,520 L930,470 L1000,540 L1000,560 Z" fill="#120b05" stroke="#a8761a" strokeOpacity="0.6" />
              <path d="M610,470 L580,430 L640,410 L700,450 M760,430 L800,390 L860,400 M930,470 L960,420" fill="none" stroke="#ffd98a" strokeOpacity="0.45" />
              {[[580, 430], [640, 410], [700, 450], [800, 390], [860, 400], [960, 420]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.5" fill="#fff1c9" />)}
              {/* path: faint track, bright drawn path */}
              <path d={PATH} fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="2" />
            </svg>
            <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 size-full">
              <motion.path d={PATH} fill="none" stroke="url(#jp)" strokeWidth="3.5" strokeLinecap="round" style={{ pathLength: reduce ? full : draw, filter: "drop-shadow(0 0 7px #f5b942)" }} />
              {NODES.map((n, i) => {
                const on = reached > i, c = stations[i].color;
                return (
                  <g key={i} style={{ transition: "opacity .5s", opacity: on ? 1 : 0.35 }}>
                    <circle cx={n.x} cy={n.y} r="16" fill={c} opacity="0.2" />
                    <circle cx={n.x} cy={n.y} r="7" fill={c} style={{ filter: `drop-shadow(0 0 8px ${c})` }} />
                    <line x1={n.x} y1={n.y} x2={n.x} y2={n.up ? n.y - 30 : n.y + 30} stroke={c} strokeOpacity="0.7" />
                  </g>
                );
              })}
              {/* Traveller on a rock, bottom left */}
              <g transform="translate(40,440)">
                {[60, 44, 28].map((r) => <ellipse key={r} cx="60" cy="100" rx={r * 1.7} ry={r * 0.5} fill="none" stroke="#f5b942" strokeOpacity="0.45" />)}
                <path d="M0,112 L20,86 L60,76 L98,90 L120,112 Z" fill="#1a1208" stroke="#7a5a1c" />
                <path d="M62,76 C58,62 60,48 62,38 C58,36 56,30 60,24 C64,18 72,20 72,28 C74,34 72,38 70,40 C76,50 78,62 76,76 Z" fill="#05060b" stroke="#a8761a" strokeOpacity="0.6" />
                <rect x="48" y="42" width="16" height="22" rx="3" fill="#0b0d18" stroke="#ff3b4e" />
                <text x="56" y="57" textAnchor="middle" fontSize="8" fontWeight="800" fill="#fff" style={{ filter: "drop-shadow(0 0 3px #ff3b4e)" }}>MK</text>
              </g>
            </svg>
            <ol className="absolute inset-0">
              {NODES.map((n, i) => {
                const on = reached > i, c = stations[i].color;
                const left = Math.min(W - CARD_W - 10, Math.max(10, n.x - CARD_W / 2));
                const top = n.up ? n.y - 30 - CARD_H : n.y + 30;
                return (
                  <li key={stations[i].title} className="absolute" style={{ left: `${(left / W) * 100}%`, top: `${(top / H) * 100}%`, width: `${(CARD_W / W) * 100}%` }}>
                    <motion.article
                      initial={false} animate={{ opacity: on ? 1 : 0.35, y: on ? 0 : 10 }} transition={{ type: "spring", stiffness: 160, damping: 16 }}
                      className="rounded-xl border bg-[#0a0d16]/85 p-3 backdrop-blur-sm"
                      style={{ borderColor: `${c}${on ? "cc" : "44"}`, boxShadow: on ? `0 0 22px ${c}44` : "none" }}
                    >
                      {body(i)}
                    </motion.article>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Phones and tablets: vertical */}
          <ol className="relative space-y-4 pl-9 lg:hidden">
            <span aria-hidden className="absolute bottom-2 left-[0.9rem] top-2 w-px bg-white/10" />
            <motion.span aria-hidden style={{ scaleY: reduce ? full : draw }} className="absolute bottom-2 left-[0.9rem] top-2 w-px origin-top bg-linear-to-b from-ruby via-amber-400 to-yellow-300 shadow-[0_0_10px_#f5b942]" />
            {stations.map((s, i) => {
              const on = reached > i;
              return (
                <li key={s.title} className="relative">
                  <span aria-hidden className={cn("absolute -left-9 top-4 size-3 -translate-x-[-0.45rem] rounded-full transition-shadow duration-500")} style={{ background: s.color, boxShadow: on ? `0 0 14px ${s.color}` : "none", opacity: on ? 1 : 0.4 }} />
                  <article className="rounded-xl border bg-[#0a0d16]/85 p-3.5 transition-opacity duration-500" style={{ borderColor: `${s.color}${on ? "cc" : "44"}`, opacity: on ? 1 : 0.55 }}>{body(i)}</article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
