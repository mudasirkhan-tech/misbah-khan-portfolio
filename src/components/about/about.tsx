"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { motion, useInView } from "motion/react";
import { aboutContent, siteConfig } from "@/config/site";
import { ButtonLink } from "@/components/ui/button";
import { FragmentPortrait } from "@/components/about/fragment-portrait";
import { GalaxyCanvas } from "@/components/ui/galaxy-canvas";
import { Float } from "@/components/ui/float";
import { Item, Stagger } from "@/components/ui/motion";
import { TiltCard } from "@/components/ui/tilt-card";

const accents = [
  { label: "</>", className: "-left-3 top-[12%]", delay: 0 },
  { label: "{ }", className: "-right-3 top-[34%]", delay: 1.4 },
  { label: "AI", className: "-left-2 bottom-[16%]", delay: 2.6 },
];

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * About ("Intro"): a very large chrome and gold heading that slides in from the left (letters sharpen from a blur),
 * a gold-framed black and white portrait that tilts toward the pointer, and a glass panel with the text.
 * The slow light sweep across the heading only runs while the section is on screen. Content comes from aboutContent.
 */
export function About() {
  const section = useRef<HTMLElement>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const inView = useInView(section, { margin: "-10% 0px" });
  // One observer on the whole heading (not one per letter): a letter that starts outside the screen can never
  // trigger its own observer, which is what used to leave the first letter missing (NTRO instead of INTRO).
  const headIn = useInView(head, { once: true, margin: "0px 0px -8% 0px" });
  const [forced, setForced] = useState(false);
  useEffect(() => {
    const id = window.setTimeout(() => setForced(true), 6000); // safety: the full word is always shown
    return () => window.clearTimeout(id);
  }, []);
  const showHead = headIn || forced;
  const letters = [...aboutContent.title];

  function onMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  }

  const [more, setMore] = useState(false);
  const [vmore, setVmore] = useState(false);
  const vItems = vmore ? aboutContent.vision.items : aboutContent.vision.items.slice(0, 4);

  return (
    <section ref={section} id="about" aria-labelledby="about-title" data-running={inView ? "true" : "false"} className="relative isolate overflow-x-clip py-12 md:py-16">
      <GalaxyCanvas className="absolute inset-0 -z-10 size-full opacity-100" count={3000} centre={[0.62, 0.5]} spread={1.1} />
      <div aria-hidden className="absolute left-1/2 top-1/3 -z-10 h-[34rem] w-[70rem] max-w-[140vw] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(245_200_76/0.09),rgb(255_36_51/0.06)_50%,transparent_75%)]" />
      <div className="mx-auto max-w-[76rem] px-5">
        <p className="flex items-center gap-3 font-display text-xs font-semibold uppercase tracking-[0.4em] text-ruby sm:text-sm">
          <span aria-hidden className="h-0.5 w-8 bg-linear-to-r from-ruby to-[#f5c84c]" />
          {aboutContent.eyebrow}
        </p>
        <h2
          ref={head}
          id="about-title"
          aria-label={aboutContent.title}
          className="relative mt-2 pb-3 font-[family-name:var(--font-montserrat)] text-[clamp(2.6rem,6.2vw,4.6rem)] font-extrabold leading-[1] tracking-tight"
        >
          <motion.span aria-hidden className="inline-flex" initial="hidden" animate={showHead ? "show" : "hidden"} variants={{ hidden: {}, show: { transition: { staggerChildren: 0.11, delayChildren: 0.05 } } }}>
            {letters.map((ch, i) => (
              <motion.span
                key={i}
                className="neon-letter inline-block px-[0.02em]"
                style={{ ["--d" as string]: `${i * 0.25}s` }}
                variants={{
                  hidden: { opacity: 0, y: "35%", filter: "blur(14px)" },
                  show: { opacity: 1, y: "0%", filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
                }}
              >
                {ch}
              </motion.span>
            ))}
          </motion.span>
          <motion.span
            aria-hidden
            className="absolute bottom-1 left-0 h-[0.07em] w-[min(100%,4.4em)] origin-left rounded-full bg-linear-to-r from-ruby via-[#f5c84c] to-[#22e6ff]"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: showHead ? 1 : 0 }}
            transition={{ duration: 1.1, delay: 0.9, ease: EASE }}
          />
        </h2>

        <div className="mt-5 grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          {/* Left: a big portrait inside a revolving ring */}
          <motion.div
            className="relative mx-auto w-full max-w-[22rem] sm:max-w-[27rem]"
            data-reveal
            initial={{ opacity: 0, rotateY: -22, scale: 0.92, y: 30 }}
            whileInView={{ opacity: 1, rotateY: 0, scale: 1, y: 0 }}
            viewport={{ once: true, margin: "-10% 0px" }}
            transition={{ duration: 1, ease: EASE }}
          >
            <Float amplitude={5} duration={7}>
              <TiltCard maxTilt={9} deviceTilt>
                <div className="relative aspect-[1/1.08]">
                  <div aria-hidden className="about-ring" />
                  <div aria-hidden className="about-orbit"><i /><i /><i /></div>
                  <div className="absolute inset-[5px] overflow-hidden rounded-[1.1rem] bg-black shadow-[0_0_44px_rgb(212_175_55/0.3)]">
                    <FragmentPortrait src="/images/profile/misbah.jpg" alt={`Portrait of ${siteConfig.name}`} sizes="(min-width: 640px) 27rem, 22rem" position="45% 30%" />
                    <div aria-hidden className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_62%,rgb(0_0_0/0.55)_100%)]" />
                    <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t from-black/70 to-transparent" />
                  </div>
                  {accents.map((a) => (
                    <span key={a.label} aria-hidden className={`absolute ${a.className}`}>
                      <Float as="span" amplitude={5} duration={5} delay={a.delay}>
                        <span className="grid min-w-10 place-items-center rounded-lg border border-[#d4af37]/50 bg-ink/85 px-2 py-1.5 font-mono text-sm text-[#f5d77a] shadow-[0_0_16px_rgb(212_175_55/0.25)] backdrop-blur-sm">
                          {a.label}
                        </span>
                      </Float>
                    </span>
                  ))}
                </div>
              </TiltCard>
            </Float>
            <p className="mt-3 text-center text-xs tracking-wide text-white/55">{aboutContent.photoCaption}</p>
          </motion.div>

          {/* Right: the main card */}
          <Stagger gap={0.12}>
            <Item>
              <div onPointerMove={onMove} className="glass-gold p-5 sm:p-6">
                <p className="font-display text-base leading-[1.7] text-white/90 sm:text-lg">{aboutContent.paragraphs[0]}</p>
                {more && (
                  <>
                    <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">{aboutContent.paragraphs[1]}</p>
                    <p className="mt-3 text-sm leading-relaxed text-white/70 sm:text-base">{aboutContent.paragraphs[2]}</p>
                  </>
                )}
                <button type="button" onClick={() => setMore((v) => !v)} aria-expanded={more} className="mt-2 text-sm font-semibold text-[#22e6ff] underline-offset-4 hover:underline">
                  {more ? "View less" : "View more"}
                </button>

                <ul aria-label="Focus areas" className="mt-4 flex flex-wrap gap-2">
                  {aboutContent.tags.map((t) => (
                    <li key={t} className="tap-feedback rounded-full border border-ruby/70 bg-ruby/10 px-3 py-1 text-xs font-semibold text-white transition duration-200 hover:scale-105 hover:border-[#f5c84c]">
                      {t}
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 grid gap-2.5 sm:grid-cols-3">
                  {aboutContent.facts.map((f) => (
                    <div key={f.label} className="gold-bar rounded-xl border border-white/10 bg-black/30 p-3 pb-3.5">
                      <dt className="text-[0.65rem] uppercase tracking-[0.2em] text-[#f5d77a]">{f.label}</dt>
                      <dd className="mt-1 font-display text-xs font-medium leading-snug text-white">{f.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-5 flex flex-wrap gap-3">
                  <ButtonLink href="/home#journey" arrow>
                    {aboutContent.projectsCta}
                  </ButtonLink>
                  <ButtonLink href="/home#contact" variant="glass">
                    {aboutContent.contactCta}
                  </ButtonLink>
                </div>
              </div>
            </Item>
          </Stagger>
        </div>

        {/* Wires: the main card feeds the two cards below */}
        <div aria-hidden className="wire-stem" />
        <div className="grid gap-0 md:grid-cols-[1fr_4rem_1fr]">
          <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={{ duration: 0.7, ease: EASE }} className="glass-gold p-5">
            <h3 className="font-display text-base font-semibold text-[#f5d77a] sm:text-lg">{aboutContent.wolfex.heading}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75">{aboutContent.wolfex.text}</p>
            <p className="mt-2 text-sm leading-relaxed text-white/60">{aboutContent.wolfex.mission}</p>
          </motion.div>
          <div aria-hidden className="wire-mid" />
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-8% 0px" }} transition={{ duration: 0.7, ease: EASE }} className="glass-gold p-5">
            <h3 className="font-display text-base font-semibold text-[#f5d77a] sm:text-lg">{aboutContent.vision.heading}</h3>
            <p className="mt-2 text-sm leading-relaxed text-white/75">{aboutContent.vision.lead}</p>
            <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {vItems.map((v) => (
                <li key={v} className="flex gap-2 text-xs leading-snug text-white/80 sm:text-sm">
                  <span aria-hidden className="mt-1.5 size-1.5 shrink-0 rounded-full bg-ruby shadow-[0_0_8px_#ff2433]" />
                  {v}
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => setVmore((v) => !v)} aria-expanded={vmore} className="mt-2 text-sm font-semibold text-[#22e6ff] underline-offset-4 hover:underline">
              {vmore ? "View less" : "View more"}
            </button>
            {vmore && (
              <>
                <p className="mt-2 text-xs leading-relaxed text-white/65 sm:text-sm">{aboutContent.vision.closing}</p>
                <blockquote className="mt-3 border-l-2 border-ruby pl-3 font-display text-sm italic text-white/90">“{aboutContent.quote}”</blockquote>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
