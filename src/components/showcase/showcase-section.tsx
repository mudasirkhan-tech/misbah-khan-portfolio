"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Globe } from "lucide-react";
import { clientSites, hostOf } from "@/data/client-sites";
import { projectsContent } from "@/config/site";
import { Reveal } from "@/components/ui/motion";
import { GalaxyCanvas } from "@/components/ui/galaxy-canvas";
import { ShowcaseCursor } from "./showcase-cursor";

const GOLD = "#f5b942";
const RED = "#ff3b4e";
const W = 1000, H = 760;
const CHAMFER = "polygon(0 12px,12px 0,calc(100% - 12px) 0,100% 12px,100% calc(100% - 12px),calc(100% - 12px) 100%,12px 100%,0 calc(100% - 12px))";

/** Latest Work: five Wolfex projects on the left (red), a hub, a golden globe and seven projects on the right (gold). */
export function ShowcaseSection() {
  const zone = useRef<HTMLElement>(null);
  const [pick, setPick] = useState(0);
  const left = clientSites.filter((s) => s.group === "wolfex");
  const right = clientSites.filter((s) => s.group === "other");
  const all = [...left, ...right];
  const cur = all[pick];

  const leftY = (i: number) => 40 + i * 140;
  const rightY = (i: number) => 24 + i * 104;
  const HUB = { x: 400, y: 380 }, GLOBE = { x: 640, y: 380 };

  const card = (s: (typeof all)[number], idx: number, color: string, side: "l" | "r", top: number) => {
    const on = pick === idx;
    return (
      <li key={s.url} className={side === "l" ? "lg:absolute lg:left-0 lg:w-[25%]" : "lg:absolute lg:right-0 lg:w-[25%]"} style={{ top: `${(top / H) * 100}%` }}>
        <button
          type="button" aria-pressed={on} data-cursor="project"
          onPointerEnter={(e) => e.pointerType === "mouse" && setPick(idx)}
          onFocus={() => setPick(idx)} onClick={() => setPick(idx)}
          className="tap-feedback relative flex w-full items-center gap-3 text-left transition-[filter,transform] duration-300 hover:-translate-y-0.5"
          style={{ filter: `drop-shadow(0 0 ${on ? 16 : 6}px ${color}${on ? "aa" : "44"})` }}
        >
          <span aria-hidden className="absolute inset-0" style={{ clipPath: CHAMFER, background: color, opacity: on ? 1 : 0.55 }} />
          <span aria-hidden className="absolute inset-px bg-[#0a0807]/95" style={{ clipPath: CHAMFER, backgroundImage: `linear-gradient(135deg, ${color}${on ? "30" : "14"}, transparent 70%)` }} />
          {/* Placeholder thumbnail: no real screenshot is available. */}
          <span title="Placeholder preview" className="relative ml-3 grid h-11 w-14 shrink-0 place-items-center overflow-hidden rounded border border-amber-300/30 bg-linear-to-br from-amber-500/25 to-red-500/20 text-[0.5rem] uppercase tracking-wider text-amber-100/80 lg:my-0">
            {s.preview ? <Image src={s.preview} alt="" fill sizes="56px" unoptimized className="object-cover" /> : "Preview"}
          </span>
          <span className="relative min-w-0 py-2.5 pr-3">
            <span className="block truncate text-sm font-semibold text-white lg:text-[clamp(0.62rem,1.1cqw,0.86rem)]">{s.name}</span>
            <span className="block truncate text-[0.65rem] text-white/55">{hostOf(s.url)}</span>
          </span>
        </button>
      </li>
    );
  };

  return (
    <section ref={zone} id="projects" aria-labelledby="projects-title" className="relative isolate scroll-mt-24 overflow-clip py-10 md:py-12">
      <GalaxyCanvas className="absolute inset-0 -z-10 size-full opacity-80" count={3200} centre={[0.5, 0.45]} spread={1.25} />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-[radial-gradient(120%_100%_at_50%_100%,rgb(245_185_66/0.3),rgb(255_59_78/0.14)_40%,transparent_70%)]" />
      <div className="mx-auto max-w-[76rem] px-5">
        <Reveal>
          <p className="flex items-center gap-3 font-display text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-white/80 sm:text-xs">
            <span aria-hidden className="h-0.5 w-7 bg-ruby shadow-[0_0_8px_#ff2433]" />
            {projectsContent.eyebrow}
          </p>
          <h2 id="projects-title" className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
            My Latest <span className="neon-text">Work</span>
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted sm:text-base">{projectsContent.description}</p>
        </Reveal>

        <div className="mx-auto mt-5 max-w-[56rem] [container-type:inline-size]">
          <div className="relative mx-auto lg:aspect-[1000/760]">
            <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 hidden size-full lg:block">
              {left.map((s, i) => {
                const on = pick === i; const y = leftY(i) + 32;
                return (
                  <g key={s.url} style={{ opacity: on ? 1 : 0.5, transition: "opacity .3s" }}>
                    <path d={`M255,${y} C320,${y} 310,${HUB.y} ${HUB.x - 70},${HUB.y}`} fill="none" stroke={RED} strokeWidth={on ? 2.4 : 1.1} style={{ filter: on ? `drop-shadow(0 0 6px ${RED})` : undefined }} />
                    <circle cx={275} cy={y} r={on ? 8 : 5.5} fill={RED} style={{ filter: `drop-shadow(0 0 8px ${RED})` }} />
                  </g>
                );
              })}
              {right.map((s, i) => {
                const on = pick === left.length + i; const y = rightY(i) + 32;
                return (
                  <g key={s.url} style={{ opacity: on ? 1 : 0.55, transition: "opacity .3s" }}>
                    <path d={`M${GLOBE.x + 56},${GLOBE.y} C${GLOBE.x + 130},${GLOBE.y} 700,${y} 745,${y}`} fill="none" stroke={GOLD} strokeWidth={on ? 2.4 : 1.1} style={{ filter: on ? `drop-shadow(0 0 6px ${GOLD})` : undefined }} />
                    <circle cx={745} cy={y} r={on ? 5 : 3.5} fill={GOLD} />
                  </g>
                );
              })}
              <path d={`M${HUB.x + 70},${HUB.y} L${GLOBE.x - 56},${GLOBE.y}`} stroke={GOLD} strokeOpacity={0.5} strokeDasharray="3 6" />
              <g>
                <circle cx={HUB.x} cy={HUB.y} r={70} fill="rgb(255 59 78 / 0.1)" stroke={RED} strokeOpacity={0.85} style={{ filter: `drop-shadow(0 0 18px ${RED})` }} />
                <ellipse cx={HUB.x} cy={HUB.y} rx={70} ry={25} fill="none" stroke={GOLD} strokeOpacity={0.5} />
                <ellipse cx={HUB.x} cy={HUB.y} rx={25} ry={70} fill="none" stroke={RED} strokeOpacity={0.45} />
              </g>
              <g style={{ filter: `drop-shadow(0 0 16px ${GOLD}aa)` }}>
                <circle cx={GLOBE.x} cy={GLOBE.y} r={54} fill="rgb(245 185 66 / 0.14)" stroke={GOLD} strokeWidth={1.6} />
                <ellipse cx={GLOBE.x} cy={GLOBE.y} rx={54} ry={19} fill="none" stroke={GOLD} strokeOpacity={0.7} />
                <ellipse cx={GLOBE.x} cy={GLOBE.y} rx={19} ry={54} fill="none" stroke={GOLD} strokeOpacity={0.7} />
              </g>
            </svg>
            <div className="pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 flex-col items-center lg:flex" style={{ left: `${HUB.x / 10}%`, top: `${(HUB.y / H) * 100}%` }}>
              <span className="font-display text-[2.6cqw] font-black text-amber-200 [text-shadow:0_0_16px_#ff3b4e]">W</span>
              <span className="mt-0.5 font-display text-[1.05cqw] font-bold tracking-[0.18em] text-white">{projectsContent.wolfexLabel}</span>
            </div>
            <div className="pointer-events-none absolute hidden -translate-x-1/2 -translate-y-1/2 lg:block" style={{ left: `${GLOBE.x / 10}%`, top: `${(GLOBE.y / H) * 100}%` }}>
              <Globe aria-hidden className="size-[3cqw] text-amber-200" />
            </div>

            <div className="lg:contents">
              <h3 className="mb-3 font-display text-xs font-semibold uppercase tracking-[0.28em] text-red-400 lg:hidden">Wolfex projects</h3>
              <ul className="grid gap-2.5 sm:grid-cols-2 lg:contents">{left.map((s, i) => card(s, i, RED, "l", leftY(i)))}</ul>
            </div>
            <div className="mt-8 lg:contents">
              <h3 className="mb-3 font-display text-xs font-semibold uppercase tracking-[0.28em] text-amber-300 lg:hidden">More projects</h3>
              <ul className="grid gap-2.5 sm:grid-cols-2 lg:contents">{right.map((s, i) => card(s, left.length + i, GOLD, "r", rightY(i)))}</ul>
            </div>
          </div>
        </div>

        <div role="status" aria-live="polite" className="relative mx-auto mt-5 max-w-4xl rounded-2xl border bg-black/50 p-5 backdrop-blur-sm transition-colors duration-300" style={{ borderColor: `${cur.group === "wolfex" ? RED : GOLD}88`, boxShadow: `0 0 30px ${cur.group === "wolfex" ? RED : GOLD}33` }}>
          <h3 className="font-display text-xl font-semibold" style={{ color: cur.group === "wolfex" ? RED : GOLD }}>{cur.name}</h3>
          <p className="mt-1 text-xs text-muted">{cur.category}</p>
          <p className="mt-2 text-sm leading-relaxed text-white/75">{cur.description ?? "Live website. Open it to see the project."}</p>
          <p className="mt-2 text-[0.7rem] text-white/45">The thumbnail is a placeholder, not a screenshot. {projectsContent.note}</p>
          <a href={cur.url} target="_blank" rel="noopener noreferrer" className="tap-feedback group mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border px-5 text-sm font-semibold transition hover:bg-white/5" style={{ borderColor: cur.group === "wolfex" ? RED : GOLD, color: cur.group === "wolfex" ? RED : GOLD }}>
            View Project <ArrowUpRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>
      <ShowcaseCursor zoneRef={zone} label={projectsContent.cursorLabel} />
    </section>
  );
}
