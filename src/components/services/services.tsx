"use client";

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowRight, Cpu, Layers, Code, Settings, MessageSquare, Smartphone, type LucideIcon } from "lucide-react";
import { services, moreServices, type Service } from "@/data/services";
import { servicesContent } from "@/config/site";
import { Reveal } from "@/components/ui/motion";
import { IcoCanvas } from "./ico-canvas";

const icons: Record<Service["icon"], LucideIcon> = { chip: Cpu, layers: Layers, chat: MessageSquare, code: Code, gear: Settings, phone: Smartphone };
const W = 1000, H = 640, CW = 27, CH = 21;
const CHAMFER = "polygon(0 14px,14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px))";
/** Where each connector meets the hub (board units). Same order as `services`. */
const ANCHORS: [number, number][] = [[420, 215], [580, 215], [405, 310], [595, 310], [500, 440]];

function link(i: number, s: Service) {
  const [l, t] = s.pos;
  const cx = (l + CW / 2) * (W / 100), cy = (t + CH / 2) * (H / 100);
  const [ax, ay] = ANCHORS[i];
  // Start from the card edge nearest the hub.
  const bottom = i === 4;
  const x0 = bottom ? cx : s.pos[0] < 50 ? (l + CW) * (W / 100) : l * (W / 100);
  const y0 = bottom ? t * (H / 100) : cy;
  const d = bottom ? `M${x0},${y0} C${x0},${(y0 + ay) / 2} ${ax},${(y0 + ay) / 2} ${ax},${ay}` : `M${x0},${y0} C${(x0 + ax) / 2},${y0} ${(x0 + ax) / 2},${ay} ${ax},${ay}`;
  return { d, x0, y0, ax, ay };
}

export function Services() {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const cur = services[active];
  const hover = (i: number) => !pinned && setActive(i);

  return (
    <section id="services" aria-labelledby="services-title" className="relative scroll-mt-24 overflow-x-clip py-10 md:py-12">
      <div className="mx-auto max-w-[76rem] px-5">
        <Reveal className="text-center">
          <p className="inline-flex items-center gap-3 font-display text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-white/80 sm:text-xs">
            <span aria-hidden className="h-0.5 w-7 bg-ruby shadow-[0_0_8px_#ff2433]" />
            Services
            <span aria-hidden className="h-0.5 w-7 bg-ruby shadow-[0_0_8px_#ff2433]" />
          </p>
          <h2 id="services-title" className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl lg:text-4xl">
            Services I Can <span className="neon-text">Help You</span> With
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-muted">{servicesContent.description}</p>
        </Reveal>

        <div className="mx-auto mt-5 max-w-[54rem] [container-type:inline-size]">
          <div className="relative mx-auto lg:aspect-[1000/640]" style={{ "--w": `${CW}%`, "--h": `${CH}%` } as CSSProperties}>
            <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 hidden size-full lg:block">
              {services.map((s, i) => {
                const c = link(i, s); const on = i === active;
                return (
                  <g key={s.title} style={{ opacity: on ? 1 : 0.4, transition: "opacity .3s" }}>
                    <path d={c.d} fill="none" stroke={s.color} strokeWidth={on ? 2.4 : 1.2} style={{ filter: on ? `drop-shadow(0 0 6px ${s.color})` : undefined }} />
                    <circle cx={c.x0} cy={c.y0} r={on ? 6 : 4} fill={s.color} />
                    <circle cx={c.ax} cy={c.ay} r={on ? 6 : 4} fill={s.color} style={{ filter: `drop-shadow(0 0 6px ${s.color})` }} />
                  </g>
                );
              })}
            </svg>

            <div className="relative mx-auto aspect-square w-full max-w-xs lg:absolute lg:left-[28%] lg:top-[0%] lg:aspect-auto lg:h-[74%] lg:w-[44%] lg:max-w-none">
              <div aria-hidden className="absolute inset-x-[6%] bottom-[8%] h-[14%] rounded-[50%] border border-red-400/50 shadow-[0_0_30px_rgb(255_59_78/0.4),inset_0_0_22px_rgb(245_185_66/0.3)]" />
              <div aria-hidden className="absolute inset-x-[18%] bottom-[11%] h-[8%] rounded-[50%] border border-amber-300/60" />
              <IcoCanvas dir={cur.dir} color={cur.color} />
              <span aria-hidden className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-display text-[clamp(1.4rem,4.2cqw,3rem)] font-black italic text-white [text-shadow:0_0_16px_#f5b942,0_0_38px_#ff3b4e]">MK</span>
            </div>

            <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:contents">
              {services.map((s, i) => {
                const Icon = icons[s.icon]; const on = i === active;
                return (
                  <li key={s.title} style={{ "--x": `${s.pos[0]}%`, "--y": `${s.pos[1]}%` } as CSSProperties} className="lg:absolute lg:[left:var(--x)] lg:[top:var(--y)] lg:[height:var(--h)] lg:[width:var(--w)]">
                    <button
                      type="button" aria-pressed={on}
                      onPointerEnter={(e) => e.pointerType === "mouse" && hover(i)} onFocus={() => hover(i)}
                      onClick={() => { setActive(i); setPinned(true); }}
                      className="tap-feedback relative block size-full min-h-[5.5rem] text-left transition-[filter,transform] duration-300 hover:-translate-y-0.5"
                      style={{ filter: `drop-shadow(0 0 ${on ? 16 : 6}px ${s.color}${on ? "aa" : "44"})` }}
                    >
                      <span aria-hidden className="absolute inset-0" style={{ clipPath: CHAMFER, background: s.color, opacity: on ? 1 : 0.55 }} />
                      <span aria-hidden className="absolute inset-px bg-[#0a0d16]/95" style={{ clipPath: CHAMFER, backgroundImage: `linear-gradient(135deg, ${s.color}${on ? "30" : "14"}, transparent 70%)` }} />
                      <span className="relative flex size-full items-center gap-3 px-4 py-3 lg:px-[5%]">
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl border lg:size-[3.2rem]" style={{ borderColor: `${s.color}99`, background: `${s.color}1f`, color: s.color }}>
                          <Icon aria-hidden className="size-6" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-[0.95rem] font-semibold leading-tight text-white lg:text-[clamp(0.85rem,1.9cqw,1.2rem)]">{s.title}</span>
                          <span className="mt-1 block text-xs leading-snug text-white/60 lg:text-[clamp(0.65rem,1.2cqw,0.8rem)]">{s.description}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div role="status" aria-live="polite" className="mx-auto mt-6 max-w-4xl rounded-2xl border bg-white/[0.04] p-5 backdrop-blur-sm transition-colors duration-300" style={{ borderColor: `${cur.color}88`, boxShadow: `0 0 30px ${cur.color}33` }}>
          <h3 className="font-display text-lg font-semibold" style={{ color: cur.color }}>{cur.title}</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {cur.includes.map((x) => <li key={x} className="rounded-lg border border-white/15 bg-black/30 px-2.5 py-1 text-xs text-white">{x}</li>)}
          </ul>
          <p className="mt-4 text-xs uppercase tracking-wider text-white/50">Also offered</p>
          <ul className="mt-1.5 flex flex-wrap gap-2">
            {moreServices.map((x) => <li key={x} className="rounded-lg border border-white/10 px-2.5 py-1 text-xs text-white/75">{x}</li>)}
          </ul>
          <Link href="/home#contact" className="tap-feedback group mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-ruby/70 bg-ruby/5 px-5 text-sm font-semibold shadow-[0_0_18px_rgb(255_36_51/0.25)] transition hover:bg-ruby/15 hover:shadow-[0_0_28px_rgb(255_36_51/0.5)]">
            {servicesContent.cta}
            <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </section>
  );
}
