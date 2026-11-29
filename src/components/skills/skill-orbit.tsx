"use client";

import { useRef, type CSSProperties } from "react";
import { useInView } from "motion/react";
import { iconColor } from "@/data/tech";
import type { Skill } from "@/data/skills";
import { TechIcon } from "@/components/ui/tech-icon";
import { cn } from "@/lib/utils";

interface SkillOrbitProps {
  skills: Skill[];
  activeName: string;
  onSelect: (name: string) => void;
}

/**
 * A glowing ring seen at an angle, with the skills travelling around it. Pure CSS 3D (see .orbit-* in globals.css):
 *  - the ring plane is tilted with rotateX and turns slowly with rotateZ,
 *  - each logo sits on the ring and is turned back to face you, so perspective makes the ones in front larger,
 *  - it only moves while on screen, pauses under a mouse, and stands still for reduced motion.
 * The logos here are a mouse and touch shortcut. The keyboard and screen-reader route is the skills list beside it.
 */
export function SkillOrbit({ skills, activeName, onSelect }: SkillOrbitProps) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { margin: "100px" });
  const step = 360 / skills.length;

  return (
    <div
      ref={ref}
      data-running={visible}
      className="orbit-scene relative mx-auto"
      style={{ "--orbit-dur": "52s" } as CSSProperties}
    >
      <div aria-hidden className="absolute inset-x-[4%] inset-y-[18%] rounded-full bg-ruby/15 blur-3xl" />

      {/* Centre: a glowing core */}
      <div aria-hidden className="absolute left-1/2 top-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[radial-gradient(circle,rgb(255_36_51/0.55),rgb(255_90_31/0.15)_60%,transparent_72%)] sm:size-28">
        <span className="font-display text-xl font-black italic text-white [text-shadow:0_0_16px_#ff2433] sm:text-3xl">MK</span>
      </div>

      <div className="orbit-tilt">
        <div aria-hidden className="orbit-ring2" />
        <div className="orbit-spin">
          <div aria-hidden className="orbit-ring" />
          <div aria-hidden className="orbit-trail" />
          {skills.map((s, i) => (
            <div key={s.name} className="orbit-slot" style={{ "--a": `${i * step}deg` } as CSSProperties}>
              <div className="orbit-counter">
                <div className="orbit-face">
                  <button
                    type="button"
                    tabIndex={-1}
                    aria-hidden
                    onClick={() => onSelect(s.name)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && onSelect(s.name)}
                    className={cn(
                      "tap-feedback orbit-chip grid place-items-center rounded-xl border bg-card/90 backdrop-blur-sm transition-[transform,border-color,box-shadow] duration-200",
                      activeName === s.name
                        ? "scale-125 border-ruby shadow-[0_0_26px_rgb(255_36_51/0.8)]"
                        : "border-ruby/30 shadow-[0_0_12px_rgb(255_36_51/0.2)] hover:scale-110 hover:border-ruby/70",
                    )}
                  >
                    <TechIcon id={s.icon} className={cn("size-[55%]", iconColor[s.icon] ?? "text-white")} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
