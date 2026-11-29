"use client";

import { useRef, type CSSProperties } from "react";
import { useInView } from "motion/react";
import { techStackContent } from "@/config/site";
import { iconColor } from "@/data/tech";
import { Reveal } from "@/components/ui/motion";
import { SectionHeading } from "@/components/ui/section-heading";
import { TechIcon, type TechIconId } from "@/components/ui/tech-icon";
import { cn } from "@/lib/utils";

type Tool = { name: string; role: string; icon: TechIconId };

/** Subtle node network behind the rows. Fixed coordinates, so it renders the same on server and client. */
const NODES: [number, number][] = [
  [40, 30], [150, 90], [260, 40], [380, 100], [500, 35], [610, 95], [730, 45], [850, 100], [960, 40], [1080, 85],
];

function Network() {
  return (
    <svg aria-hidden viewBox="0 0 1120 130" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 -z-10 size-full opacity-[0.16]">
      <polyline points={NODES.map((n) => n.join(",")).join(" ")} className="fill-none stroke-ruby" strokeWidth={1} vectorEffect="non-scaling-stroke" />
      {NODES.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={3} className="fill-flame" />
      ))}
    </svg>
  );
}

function Chip({ tool }: { tool: Tool }) {
  return (
    <li className="marquee-chip flex w-44 shrink-0 items-center gap-3 rounded-xl border border-ruby/25 bg-card/80 p-2.5 shadow-[0_0_16px_rgb(255_36_51/0.1)] backdrop-blur-sm">
      <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-line bg-ink/70">
        <TechIcon id={tool.icon} className={cn("size-5", iconColor[tool.icon] ?? "text-white")} />
      </span>
      <span className="min-w-0">
        <span className="block truncate font-display text-sm font-semibold leading-tight">{tool.name}</span>
        <span className="block truncate text-[0.7rem] leading-tight text-muted">{tool.role}</span>
      </span>
    </li>
  );
}

/**
 * One row of the marquee. The list is repeated enough times to be wider than any screen, then the whole track is
 * duplicated, and the animation slides it by exactly one half, so the loop has no visible jump.
 * Only the first copy is exposed to screen readers. The row stops under a mouse, while off screen, and for reduced motion
 * (where it becomes a normal swipe-able row).
 */
function Row({ label, tools, reverse, seconds }: { label: string; tools: Tool[]; reverse?: boolean; seconds: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "100px" });
  const copies = Math.max(3, Math.ceil(14 / tools.length));
  const half = Array.from({ length: copies }, (_, c) => tools.map((t) => ({ t, c })));
  return (
    <div ref={ref} data-running={visible} data-reverse={reverse} style={{ "--marquee-dur": `${seconds}s` } as CSSProperties} className="marquee">
      <div className="marquee-track">
        {[0, 1].map((dup) => (
          <ul key={dup} aria-hidden={dup === 1 ? true : undefined} aria-label={dup === 0 ? label : undefined} className="flex shrink-0 gap-3 pr-3">
            {half.flat().map(({ t, c }) => (
              <Chip key={`${t.name}-${c}`} tool={t} />
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

/**
 * "Tech Stack & Tools": the tools behind THIS website, in two rows that drift in opposite directions.
 * (The Skills section is different: it shows what I can build with.)
 */
export function TechStack() {
  const [one, two] = techStackContent.groups;
  return (
    <section id="tech-stack" aria-labelledby="tech-stack-title" className="relative isolate overflow-x-clip py-14 md:py-16">
      <div className="mx-auto max-w-[76rem] px-5">
        <Reveal>
          <SectionHeading id="tech-stack-title" eyebrow="Tech Stack & Tools" title="Technologies I Work With" description={techStackContent.note} />
        </Reveal>
      </div>
      <Reveal className="relative mt-8 space-y-3">
        <Network />
        <Row label={one.title} tools={[...one.items]} seconds={42} />
        <Row label={two.title} tools={[...two.items]} reverse seconds={52} />
      </Reveal>
    </section>
  );
}
