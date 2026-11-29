"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Menu, X } from "lucide-react";
import { heroIntro, navLinks } from "@/config/site";
import { whatsappLink } from "@/config/social-links";
import { SocialIcon } from "@/components/ui/social-icon";
import { cn } from "@/lib/utils";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/home";
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("home");
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the link for the section currently in view (home page only).
  useEffect(() => {
    if (!isHome) return;
    const sections = navLinks
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => el !== null);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, [isHome]);

  // Close the menu after navigating to another page, and when the screen grows to desktop size.
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (mq.matches) setOpen(false);
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Mobile menu keyboard behavior:
  // - Escape closes it and returns focus to the menu button
  // - focus moves into the menu when it opens
  // - Tab and Shift+Tab stay inside the menu button and menu links while it is open
  // - page scroll is locked while it is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [
        toggleRef.current,
        ...Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a[href]") ?? []),
      ].filter((el): el is HTMLElement => el !== null);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      if (e.shiftKey && current === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && current === last) {
        e.preventDefault();
        first.focus();
      } else if (!items.includes(current as HTMLElement)) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector<HTMLElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const linkClass = (id: string) =>
    cn(
      "relative rounded-md px-2.5 py-2 text-[0.8rem] font-medium lg:px-3 lg:text-sm transition-colors duration-200",
      isHome && active === id ? "text-fg" : "text-muted hover:text-fg",
    );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-colors duration-300",
        scrolled || open ? "border-b border-line bg-ink/90 backdrop-blur-md" : "border-b border-transparent bg-transparent",
      )}
    >
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-[76rem] items-center justify-between px-5">
        <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
          <Link href="/home" className="tap-feedback flex items-center gap-2.5 font-display text-sm font-extrabold uppercase tracking-tight sm:text-base">
            <span
              aria-hidden
              className="font-display text-[1.7rem] font-black italic leading-none tracking-tighter text-transparent [-webkit-text-stroke:0] bg-linear-to-br from-ruby to-flame bg-clip-text drop-shadow-[0_0_10px_rgb(255_36_51/0.6)]"
            >
              MK
            </span>
            <Image
              src={heroIntro.avatar}
              alt=""
              width={32}
              height={32}
              className="size-8 rounded-full border border-ruby/60 object-cover shadow-[0_0_12px_rgb(255_36_51/0.45)]"
            />
            <span>
              Misbah <span className="text-ruby">Khan</span>
            </span>
          </Link>
        </motion.div>

        <motion.ul
          className="hidden items-center gap-0.5 lg:flex"
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.15 } } }}
        >
          {navLinks.map((link) => (
            <motion.li key={link.id} variants={{ hidden: { opacity: 0, y: -6 }, show: { opacity: 1, y: 0, transition: { duration: 0.35 } } }}>
              <Link href={`/home#${link.id}`} className={linkClass(link.id)} aria-current={isHome && active === link.id ? "true" : undefined}>
                {link.label}
                {isHome && active === link.id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-ruby shadow-[0_0_8px_#ff2433]"
                    transition={{ duration: 0.3 }}
                  />
                )}
              </Link>
            </motion.li>
          ))}
          <li className="ml-3">
            <Link
              href="/home#contact"
              className="tap-feedback group inline-flex min-h-10 items-center gap-2 rounded-xl border border-ruby/70 bg-ruby/5 px-4 text-sm font-semibold text-white shadow-[0_0_18px_rgb(255_36_51/0.25)] transition hover:bg-ruby/15 hover:shadow-[0_0_28px_rgb(255_36_51/0.5)]"
            >
              Let’s Build
              <ArrowRight aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        </motion.ul>

        <button
          ref={toggleRef}
          type="button"
          className="grid size-11 place-items-center rounded-lg border border-line text-fg transition hover:border-ruby/50 lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={menuRef}
            className="border-t border-line bg-ink lg:hidden"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4">
              {navLinks.map((link, i) => (
                <motion.li key={link.id} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i }}>
                  <Link
                    href={`/home#${link.id}`}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex min-h-12 items-center rounded-lg px-3 text-base font-medium",
                      isHome && active === link.id ? "bg-white/5 text-fg" : "text-muted hover:bg-white/5 hover:text-fg",
                    )}
                  >
                    {link.label}
                  </Link>
                </motion.li>
              ))}
              <li>
                <a
                  href={whatsappLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Message me on WhatsApp (opens in a new tab)"
                  className="mt-2 flex min-h-12 items-center gap-2 rounded-lg border border-ruby/40 px-3 text-base font-medium text-ember"
                >
                  <SocialIcon id="whatsapp" />
                  WhatsApp
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
