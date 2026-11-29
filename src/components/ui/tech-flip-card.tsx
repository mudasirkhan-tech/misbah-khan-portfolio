"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView } from "motion/react";
import { TechIcon, type TechIconId } from "@/components/ui/tech-icon";
import { cn } from "@/lib/utils";

interface TechFlipCardProps {
  name: string;
  icon: TechIconId;
  /** Short text on the back of the card. */
  kind: string;
  /** Tailwind text colour class for the logo. */
  color?: string;
  /** Position in the row. Staggers the one-time "peek" flip on touch screens. */
  index?: number;
  className?: string;
}

/**
 * Technology card that flips.
 * - Mouse: hover flips it (pure CSS, only on devices that really hover).
 * - Touch and keyboard: tap, or press Enter or Space, to flip. Tap again, tap elsewhere or move focus away to flip back.
 * - Touch screens also get one short "peek" flip, in sequence, the first time the row scrolls into view,
 *   so the card visibly does something without a mouse. It runs once, then stops (no battery cost).
 * The label is always readable text and the button's accessible name carries the back text too.
 */
export function TechFlipCard({ name, icon, kind, color = "text-white", index = 0, className }: TechFlipCardProps) {
  const [flipped, setFlipped] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const seen = useInView(ref, { once: true, amount: 0.7 });

  // A tap anywhere else puts the card back.
  useEffect(() => {
    if (!flipped) return;
    const away = (e: Event) => {
      if (!ref.current?.contains(e.target as Node)) setFlipped(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [flipped]);

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={flipped}
      aria-label={`${name}, ${kind}`}
      data-flipped={flipped}
      data-peek={seen}
      onClick={() => setFlipped((v) => !v)}
      onBlur={() => setFlipped(false)}
      style={{ "--i": index } as CSSProperties}
      className={cn("flip-card tap-feedback group block h-[5.25rem] w-full cursor-pointer rounded-xl sm:h-24", className)}
    >
      <span aria-hidden className="flip-inner">
        <span className="flip-face flex-col items-center justify-center gap-1.5 rounded-xl border border-ruby/25 bg-linear-to-b from-raised/90 to-card p-1 shadow-[0_0_16px_rgb(255_36_51/0.14),inset_0_1px_0_rgb(255_255_255/0.06)] transition-[border-color,box-shadow] group-hover:border-ruby/70 group-hover:shadow-[0_0_24px_rgb(255_36_51/0.4)]">
          <TechIcon id={icon} className={cn("size-7 sm:size-8", color)} />
          <span className="max-w-full px-0.5 text-center text-[0.65rem] font-medium leading-tight text-fg sm:text-xs">{name}</span>
        </span>
        <span className="flip-face flip-back flex-col items-center justify-center gap-1 rounded-xl border border-ruby/50 bg-linear-to-br from-garnet/70 to-ink p-1 shadow-[0_0_24px_rgb(255_36_51/0.28)]">
          <TechIcon id={icon} className={cn("size-5", color)} />
          <span className="px-0.5 text-center text-[0.65rem] font-semibold leading-tight text-ember sm:text-xs">{kind}</span>
        </span>
      </span>
    </button>
  );
}
