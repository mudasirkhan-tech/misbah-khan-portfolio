import Link from "next/link";
import { contactContent, emailAction } from "@/config/site";
import { socialLinks } from "@/config/social-links";
import { SocialIcon } from "@/components/ui/social-icon";
import { Reveal } from "@/components/ui/motion";
import { ButtonLink } from "@/components/ui/button";
import { ContactForm } from "./contact-form";
import { DotGridSection } from "./dot-grid-section";

const whatsapps = socialLinks.filter((s) => s.id === "whatsapp");
const gridSocials = socialLinks.filter((s) => s.id !== "whatsapp" && s.id !== "email");

export function ContactSection() {
  const email = emailAction();
  return (
    <DotGridSection id="contact" labelledBy="contact-title">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
        <Reveal>
          <p className="font-display text-lg uppercase tracking-[0.3em] text-ember sm:text-xl">{contactContent.eyebrow}</p>
          <h2 id="contact-title" className="mt-4 font-display text-4xl font-bold tracking-tight sm:text-6xl">
            {contactContent.heading}
          </h2>
          <p className="mt-5 max-w-md text-lg text-muted">{contactContent.description}</p>

          <p className="mt-6 text-muted">
            {email.isMailto ? (
              <>
                Email:{" "}
                <a className="text-ember underline-offset-4 hover:underline" href={email.href}>
                  {email.label}
                </a>
              </>
            ) : (
              <>
                Prefer email?{" "}
                <Link className="text-ember underline-offset-4 hover:underline" href={email.href}>
                  {email.label}
                </Link>{" "}
                with the form.
              </>
            )}
          </p>

          <div className="mt-6">
            <div className="flex flex-wrap gap-3">
              {whatsapps.map((w) => (
                <ButtonLink key={w.href} href={w.href} external variant="primary" ariaLabel={`Message me on WhatsApp ${w.hint}`}>
                  <SocialIcon id="whatsapp" className="size-5" />
                  {w.hint}
                </ButtonLink>
              ))}
            </div>
          </div>

          <ul className="mt-8 flex flex-wrap items-center gap-3" aria-label="Profiles">
            {gridSocials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${s.label}: ${s.hint} (opens in a new tab)`}
                  title={s.label}
                  className="crimson-aura grid size-12 place-items-center rounded-full border border-white/15 bg-ink/60 text-muted backdrop-blur-sm"
                >
                  <SocialIcon id={s.id} className="size-5" />
                </a>
              </li>
            ))}
          </ul>

        </Reveal>

        <Reveal delay={0.1}>
          <ContactForm />
        </Reveal>
      </div>
    </DotGridSection>
  );
}
