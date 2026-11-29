import Link from "next/link";
import { siteConfig, navLinks, heroIntro } from "@/config/site";
import { socialLinks } from "@/config/social-links";
import { SocialIcon } from "@/components/ui/social-icon";

export function Footer() {
  return (
    <footer className="border-t border-line bg-deep">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <p className="font-display text-lg font-semibold">{siteConfig.brand}</p>
          <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted">{siteConfig.statement}</p>
          <p className="mt-3 text-sm font-medium text-ember">{siteConfig.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <p className="text-sm font-semibold">Explore</p>
          <ul className="mt-3 space-y-1">
            {navLinks.map((l) => (
              <li key={l.id}>
                <Link href={`/home#${l.id}`} className="inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-fg">
                  {l.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/home?intro=1" className="inline-flex min-h-9 items-center text-sm text-muted transition-colors hover:text-fg">
                {heroIntro.replay}
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <p className="text-sm font-semibold">Find me online</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {socialLinks.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label} (opens in a new tab)`}
                  title={s.label}
                  className="crimson-aura grid size-11 place-items-center rounded-lg border border-line bg-card text-muted"
                >
                  <SocialIcon id={s.id} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line px-5 py-5 text-center text-xs text-muted">
        © {new Date().getFullYear()} {siteConfig.brand}. All rights reserved.
      </div>
    </footer>
  );
}
