import type { Metadata } from "next";
import { Hero } from "@/components/hero/hero";
import { ShowcaseSection } from "@/components/showcase/showcase-section";
import { Skills } from "@/components/skills/skills";
import { Services } from "@/components/services/services";
import { Journey } from "@/components/journey/journey";
import { About } from "@/components/about/about";
import { TechStack } from "@/components/tech/tech-stack";
import { ContactSection } from "@/components/contact/contact-section";
import { Divider } from "@/components/ui/divider";

export const metadata: Metadata = { alternates: { canonical: "/home" } };

export default function HomePage() {
  return (
    <>
      <Hero />
      <About />
      <Divider />
      <Skills />
      <Divider />
      <Services />
      <Divider />
      <ShowcaseSection />
      <Divider />
      <Journey />
      <Divider />
      <TechStack />
      <ContactSection />
    </>
  );
}
