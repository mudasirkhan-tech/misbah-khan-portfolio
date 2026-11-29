"use client";

import { useState, type CSSProperties } from "react";
import { Code, Database, Bot, Layers, Monitor, Infinity as InfinityIcon, type LucideIcon } from "lucide-react";
import { skillCategories } from "@/data/skills";
import { skillGroups, skillExtras, type SkillGroup } from "@/data/skill-groups";
import { Reveal } from "@/components/ui/motion";
import { skillsContent } from "@/config/site";
import { SkillOrbit } from "./skill-orbit";
import { BrainCanvas } from "./brain-canvas";

/** The technologies that travel around the MK ring. Every name must exist in src/data/skills.ts. */
const ORBIT = ["Python", "JavaScript", "TypeScript", "React", "Next.js", "HTML", "CSS", "GitHub", "Claude AI", "Netlify", "Supabase", "Firebase"];

const icons: Record<SkillGroup["icon"], LucideIcon> = { code: Code, infinity: InfinityIcon, database: Database, bot: Bot, layers: Layers, monitor: Monitor };

/** Layout of the desktop board, in % of its width/height (the board is a fixed 1000 x 640 box). Index = skillGroups order. */
const LAYOUT = [
  { l: 3, t: 3, anchor: [392, 200] },
  { l: 0, t: 33.5, anchor: [380, 305] },
  { l: 3, t: 64, anchor: [405, 420] },
  { l: 3, t: 3, anchor: [608, 200] },
  { l: 0, t: 33.5, anchor: [620, 305] },
  { l: 3, t: 64, anchor: [595, 420] },
] as const;
const CARD_W = 27;
const CARD_H = 21;
const W = 1000;
const H = 640;
const CHAMFER = "polygon(0 14px,14px 0,calc(100% - 14px) 0,100% 14px,100% calc(100% - 14px),calc(100% - 14px) 100%,14px 100%,0 calc(100% - 14px))";

function connector(i: number, g: SkillGroup) {
  const { l, t, anchor } = LAYOUT[i];
  const left = g.side === "left";
  const x0 = (left ? l + CARD_W : 100 - l - CARD_W) * (W / 100);
  const y0 = (t + CARD_H / 2) * (H / 100);
  const [ax, ay] = anchor;
  const mx = (x0 + ax) / 2;
  return { d: `M${x0},${y0} C${mx},${y0} ${mx},${ay} ${ax},${ay}`, x0, y0, ax, ay };
}

export function Skills() {
  const [active, setActive] = useState(0);
  const [pinned, setPinned] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const all = skillCategories.flatMap((c) => c.skills);
  const orbitSkills = ORBIT.flatMap((n) => all.find((s) => s.name === n) ?? []);
  const [orbitName, setOrbitName] = useState(orbitSkills[0]?.name ?? "");
  const group = skillGroups[active];
  // Brain regions: left cards then right cards, which is also the order of skillGroups.
  const colors = skillGroups.map((g) => g.color);
  const hover = (i: number) => !pinned && setActive(i);

  return (
    <section id="skills" aria-labelledby="skills-title" className="relative scroll-mt-24 overflow-x-clip py-10 md:py-12">
      <div className="mx-auto max-w-[76rem] px-5">
        <div className="grid items-center gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <Reveal>
            <p className="flex items-center gap-3 font-display text-[0.68rem] font-semibold uppercase tracking-[0.34em] text-white/80 sm:text-xs">
              <span aria-hidden className="h-0.5 w-7 bg-ruby shadow-[0_0_8px_#ff2433]" />
              Skills &amp; Technologies
            </p>
            <h2 id="skills-title" aria-label="AI Engineer" className="relative mt-3 inline-block font-display text-[clamp(2rem,6vw,3.8rem)] font-black italic leading-[0.95] tracking-tight">
              <span className="neon-text">AI</span>{" "}
              <span className="text-ruby [text-shadow:0_0_22px_rgb(255_36_51/0.75),0_0_60px_rgb(255_36_51/0.35)]">ENGINEER</span>
              <svg aria-hidden viewBox="0 0 400 120" preserveAspectRatio="none" className="pointer-events-none absolute -inset-x-[6%] -inset-y-[18%] h-[136%] w-[112%] overflow-visible">
                <ellipse cx="200" cy="60" rx="196" ry="52" fill="none" stroke="#ff2433" strokeWidth="1.4" strokeDasharray="520 200" transform="rotate(-4 200 60)" style={{ filter: "drop-shadow(0 0 5px #ff2433)" }} />
              </svg>
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">{skillsContent.description}</p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="[--orbit-size:12.5rem] sm:[--orbit-size:15rem] lg:[--orbit-size:16.5rem]">
              <SkillOrbit skills={orbitSkills} activeName={orbitName} onSelect={setOrbitName} />
            </div>
          </Reveal>
        </div>

        {/* The neural board: brain in the middle, three cards each side (desktop). Stacked on phones. */}
        <div className="mx-auto mt-5 max-w-[54rem] [container-type:inline-size]">
          <div className="relative mx-auto lg:aspect-[1000/640]" style={{ "--w": `${CARD_W}%`, "--h": `${CARD_H}%` } as CSSProperties}>
            {/* Connectors: desktop only */}
            <svg aria-hidden viewBox={`0 0 ${W} ${H}`} className="pointer-events-none absolute inset-0 hidden size-full lg:block">
              {skillGroups.map((g, i) => {
                const c = connector(i, g);
                const on = i === active;
                return (
                  <g key={g.id} style={{ transition: "opacity .3s", opacity: on ? 1 : 0.4 }}>
                    <path d={c.d} fill="none" stroke={g.color} strokeWidth={on ? 2.4 : 1.2} style={{ filter: on ? `drop-shadow(0 0 6px ${g.color})` : undefined }} />
                    <circle cx={c.x0} cy={c.y0} r={on ? 6 : 4} fill={g.color} />
                    <circle cx={c.ax} cy={c.ay} r={on ? 6 : 4} fill={g.color} style={{ filter: `drop-shadow(0 0 6px ${g.color})` }} />
                  </g>
                );
              })}
            </svg>

            {/* Brain + holographic base */}
            <div className="relative mx-auto aspect-[5/4] w-full max-w-sm lg:absolute lg:left-[30%] lg:top-[3%] lg:aspect-auto lg:h-[88%] lg:w-[40%] lg:max-w-none">
              <div aria-hidden className="absolute inset-x-[10%] bottom-[2%] h-[16%] rounded-[50%] border border-amber-300/50 shadow-[0_0_30px_rgb(245_185_66/0.4),inset_0_0_24px_rgb(255_59_78/0.3)]" />
              <div aria-hidden className="absolute inset-x-[22%] bottom-[5%] h-[10%] rounded-[50%] border border-red-400/60" />
              <div aria-hidden className="absolute bottom-[9%] left-1/2 h-[34%] w-[2px] -translate-x-1/2 bg-linear-to-t from-amber-300/80 to-transparent" />
              <div aria-hidden className="sun-orbit"><i /><i /><i /></div>
              <BrainCanvas active={active} colors={colors} />
              <span aria-hidden className="absolute left-1/2 top-[44%] -translate-x-1/2 -translate-y-1/2 font-display text-[clamp(1.6rem,5cqw,3.6rem)] font-black text-white [text-shadow:0_0_18px_#f5b942,0_0_40px_#ff3b4e]">AI</span>
            </div>

            {/* Cards */}
            <ul className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:contents">
              {skillGroups.map((g, i) => {
                const Icon = icons[g.icon];
                const { l, t } = LAYOUT[i];
                const on = i === active;
                const style = {
                  "--c": g.color,
                  ...(g.side === "left" ? { "--x": `${l}%` } : { "--x": `${100 - l - CARD_W}%` }),
                  "--y": `${t}%`,
                } as CSSProperties;
                return (
                  <li key={g.id} style={style} className={`${i > 1 && !showAll ? "max-lg:hidden " : ""}lg:absolute lg:[left:var(--x)] lg:[top:var(--y)] lg:[height:var(--h)] lg:[width:var(--w)]`}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onPointerEnter={(e) => e.pointerType === "mouse" && hover(i)}
                      onFocus={() => hover(i)}
                      onClick={() => { setActive(i); setPinned(true); }}
                      className="tap-feedback group relative block size-full min-h-[4.6rem] text-left transition-[filter,transform] duration-300 hover:-translate-y-0.5"
                      style={{ filter: `drop-shadow(0 0 ${on ? 16 : 6}px ${g.color}${on ? "aa" : "44"})` }}
                    >
                      <span aria-hidden className="absolute inset-0" style={{ clipPath: CHAMFER, background: g.color, opacity: on ? 1 : 0.55 }} />
                      <span aria-hidden className="absolute inset-px bg-[#0a0d16]/95" style={{ clipPath: CHAMFER, backgroundImage: `linear-gradient(135deg, ${g.color}${on ? "30" : "14"}, transparent 70%)` }} />
                      <span className="relative flex size-full items-center gap-3 px-4 py-3 lg:px-[5%]">
                        <span className="grid size-11 shrink-0 place-items-center rounded-xl border lg:size-[3.2rem]" style={{ borderColor: `${g.color}99`, background: `${g.color}1f`, color: g.color }}>
                          <Icon aria-hidden className="size-6" />
                        </span>
                        <span className="min-w-0">
                          <span className="block font-display text-[0.95rem] font-semibold leading-tight text-white lg:text-[clamp(0.85rem,1.9cqw,1.2rem)]">{g.title}</span>
                          <span className="mt-1 block text-xs leading-snug text-white/60 lg:text-[clamp(0.65rem,1.2cqw,0.8rem)]">{g.blurb}</span>
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <button type="button" onClick={() => setShowAll((v) => !v)} aria-expanded={showAll} className="mx-auto mt-3 block text-sm font-semibold text-[#22e6ff] underline-offset-4 hover:underline lg:hidden">
              {showAll ? "View less" : "View more"}
            </button>
          </div>
        </div>

        {/* Details of the chosen card: technologies, with what is in use and what is still being learned. */}
        <div role="status" aria-live="polite" className="mx-auto mt-4 max-w-4xl rounded-2xl border bg-white/[0.04] p-4 backdrop-blur-sm transition-colors duration-300" style={{ borderColor: `${group.color}88`, boxShadow: `0 0 30px ${group.color}33` }}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-display text-lg font-semibold" style={{ color: group.color }}>{group.title}</h3>
            <p className="text-xs text-white/60">{pinned ? "Selected. Tap another card to change." : "Hover or tap a card to explore."}</p>
          </div>
          <p className="mt-1 text-sm text-white/70">{group.blurb}</p>
          <ul className="mt-3 flex flex-wrap gap-2" aria-label={`${group.title} technologies`}>
            {group.techs.map((t) => (
              <li key={t.name} className="inline-flex min-h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-black/30 px-2.5 text-xs font-medium text-white">
                {t.name}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-white/50">Also: {skillExtras.join(", ")}.</p>
        </div>
      </div>
    </section>
  );
}
