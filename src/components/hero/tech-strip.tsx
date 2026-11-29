"use client";

import { useEffect, useRef } from "react";
import { heroContent } from "@/config/site";
import { heroTech } from "@/data/tech";
import { Float } from "@/components/ui/float";
import { TechFlipCard } from "@/components/ui/tech-flip-card";

/**
 * The logo strip under the hero (HTML, CSS, JavaScript and the rest): the cards start as one stacked, slightly fanned
 * deck in the middle of the strip, then spread out to their places one after another, turning in 3D as they land.
 * After that they float gently and flip on hover (mouse) or tap (touch).
 *
 * The deck is only armed by script, so without JavaScript, or with reduced motion, the cards simply sit in their places.
 * Five per row on phones and tablets, one row of ten on large screens.
 */
export function TechStrip() {
  const grid = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = grid.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cards = [...el.querySelectorAll<HTMLElement>(".deck-card")];
    const arm = () => {
      const box = el.getBoundingClientRect();
      const cx = box.left + box.width / 2;
      const cy = box.top + box.height / 2;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        const off = i - (cards.length - 1) / 2;
        c.style.setProperty("--tx", `${(cx - (r.left + r.width / 2) + off * 5).toFixed(1)}px`);
        c.style.setProperty("--ty", `${(cy - (r.top + r.height / 2) - Math.abs(off) * 1.5).toFixed(1)}px`);
        c.style.setProperty("--r", `${(off * 3.2).toFixed(1)}deg`);
        c.style.setProperty("--ry", `${(off * 6).toFixed(1)}deg`);
        c.style.setProperty("--z", String(i + 1));
        c.style.setProperty("--d", `${(0.1 + i * 0.11).toFixed(2)}s`);
      });
      el.dataset.deck = "stacked";
    };
    arm();
    const onResize = () => el.dataset.deck === "stacked" && arm();
    addEventListener("resize", onResize);
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        requestAnimationFrame(() => (el.dataset.deck = "spread"));
        io.disconnect();
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div className="relative z-10 mx-auto w-full max-w-6xl px-5">
      <div className="grid items-center gap-4 border-t border-ruby/30 pt-5 lg:grid-cols-[1fr_auto] lg:gap-8">
        <div ref={grid} className="deck grid grid-cols-5 gap-2 sm:gap-3 lg:grid-cols-10">
          {heroTech.map((t, i) => (
            <div key={t.name} className="deck-card">
              <Float amplitude={4} duration={4.5 + (i % 3) * 0.6} delay={i * 0.7}>
                <TechFlipCard name={t.name} icon={t.icon} kind={t.kind} color={t.color} index={i} />
              </Float>
            </div>
          ))}
        </div>
        <p aria-hidden className="hidden text-sm leading-snug text-muted lg:block">
          {heroContent.tagline[0]}
          <br />
          {heroContent.tagline[1]}
          <span className="mt-2 block h-0.5 w-6 bg-ruby" />
        </p>
      </div>
    </div>
  );
}
