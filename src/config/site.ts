// Central, editable content for the whole website.

function resolveSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "") ||
    "http://localhost:3000";
  const withProtocol = /^https?:\/\//.test(raw) ? raw : `https://${raw}`;
  try {
    return new URL(withProtocol).origin;
  } catch {
    return "http://localhost:3000"; // a bad value must never break the build
  }
}

export const siteConfig = {
  name: "Misbah Uddin Khan",
  shortName: "Misbah Khan",
  brand: "Misbah Khan",
  company: "Wolfex Group of Companies",
  role: "CEO of Wolfex Group of Companies",
  tagline: "Turning Ideas into Innovation, and Innovation into Reality.",
  statement: "AI Student | Software Developer | Prompt Engineer | Entrepreneur",
  location: "Alpurai, Shangla, Pakistan",
  title: "Misbah Khan | AI Student, Software Developer & CEO of Wolfex Group of Companies",
  description:
    "Misbah Uddin Khan: Artificial Intelligence student, software developer, prompt engineer and founder / CEO of Wolfex Group of Companies. Projects, skills and contact details.",
  // The Resume button opens this PDF (a one-page summary of the content on this site). Set to null to hide it.
  resume: "/resume/Misbah-Khan-Resume.pdf" as string | null,
  email: "wolfexgroup42@gmail.com" as string | null,
  url: resolveSiteUrl(),
  portrait: "/images/profile/misbah.jpg",
} as const;

// Order matches the order of the sections on the page.
export const navLinks = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "services", label: "Services" },
  { id: "projects", label: "Projects" },
  { id: "journey", label: "Journey" },
  { id: "tech-stack", label: "Tech Stack" },
  { id: "contact", label: "Contact" },
] as const;

export const heroContent = {
  eyebrow: "Hello, I am",
  description: "AI Student | Software Developer | Prompt Engineer | Entrepreneur",
  roles: ["AI Student", "Software Developer", "Prompt Engineer", "Entrepreneur"],
  primaryCta: "View Portfolio",
  secondaryCta: "About Me",
  resumeCta: "View Resume",
  tagline: ["Ideas into Innovation", "Innovation into Reality"],
  tiltOn: "Tilt with your phone",
  tiltOff: "Tilt on: tap to turn off",
  scrollHint: "Scroll for the work.",
};

/**
 * The wolf intro and hero (src/components/hero/hero.tsx).
 * Sequence: black screen, black-and-white wolf, red eyes, colour, MISBAH KHAN / Portfolio, PORTFOLIO with particles,
 * the particles become the portrait, "CEO of Wolfex Group of Companies", then the hero.
 */
export const heroIntro = {
  name: "MISBAH KHAN",
  sub: "Portfolio",
  word: "PORTFOLIO",
  ceoLead: "CEO OF",
  company: "Wolfex Group of Companies",
  wolf: "/images/wolf/wolf-white.webp",
  portrait: "/images/profile/misbah.webp",
  portraitSmall: "/images/profile/misbah-sm.webp",
  portraitAlt: "Misbah Khan sitting next to a black wolf",
  avatar: "/images/profile/misbah-avatar.webp",
  /** The full intro plays once per browser session. Change the suffix to make everyone see it again. */
  seenKey: "mb-intro-seen-v1",
  skip: "Skip intro",
  replay: "Replay intro",
  scroll: "Scroll",
};

export const aboutContent = {
  heading: "About Me",
  eyebrow: "About Me",
  title: "INTRO",
  name: "I Am Misbah Uddin Khan",
  paragraphs: [
    "I am from Alpurai, Shangla, Pakistan: a passionate Artificial Intelligence student, technology enthusiast, software developer and aspiring entrepreneur with a strong interest in innovation and digital transformation.",
    "I enjoy transforming creative ideas into practical digital solutions. My interests include Artificial Intelligence, Prompt Engineering, AI Agents, Automation, Web Development, Software Engineering and Cloud Computing.",
    "I continuously explore modern AI-powered development tools to build websites, software applications, intelligent systems and interactive digital experiences. My ambition is not just to learn technology but to use it to solve real-world problems and create meaningful innovations.",
  ],
  tags: ["BS Artificial Intelligence", "Prompt Engineering", "AI Agents", "AI Automation", "Web Development", "Cloud Computing"],
  facts: [
    { label: "Studying", value: "BS AI, Hazara University, 3rd semester, 3.7 CGPA" },
    { label: "FSc", value: "Government Degree College Mingora, Swat: 1056 / 1200" },
    { label: "Matriculation", value: "Al-Azhar Educational Institute, Panr, Swat: 1057 / 1100" },
  ],
  wolfex: {
    heading: "Founder / CEO, Wolfex Group Of Companies",
    text: "Wolfex Group Of Companies is my technology and business brand, built around innovation, creativity, digital transformation and modern technological solutions. My vision is to establish Wolfex as a recognized technology-driven organization that develops innovative digital products and provides advanced technological services.",
    mission: "Our mission is to transform innovative ideas into valuable digital solutions, empower businesses through technology, and create opportunities for the next generation of technology enthusiasts.",
  },
  vision: {
    heading: "My Vision & Mission",
    lead: "My vision is to become a skilled Artificial Intelligence professional, innovative entrepreneur and technology leader. I aim to:",
    items: [
      "Develop advanced AI-powered systems.",
      "Build intelligent applications and autonomous AI agents.",
      "Establish successful technology ventures.",
      "Create solutions to real-world challenges.",
      "Empower students through technology education.",
      "Contribute to Pakistan's technological advancement.",
      "Build products that make a meaningful global impact.",
    ],
    closing: "I believe that innovation, consistency, creativity and continuous learning are the keys to success.",
  },
  quote: "Don't just follow technology. Learn it, build it, and use it to create something extraordinary.",
  photoCaption: "Misbah Khan, CEO of Wolfex Group of Companies",
  projectsCta: "More About Me",
  contactCta: "Get in touch",
};

// "Tech Stack & Tools": what THIS website is built with, so every line is verifiable. (The Skills section is
// different: it lists what I can build with.) Edit freely.
export const techStackContent = {
  heading: "Tech Stack & Tools",
  note: "The tools behind this website. The Skills section covers what I can build with.",
  groups: [
    {
      title: "Built with",
      items: [
        { name: "Next.js", role: "Framework", icon: "nextjs" },
        { name: "React", role: "Interface", icon: "react" },
        { name: "TypeScript", role: "Language", icon: "typescript" },
        { name: "Tailwind CSS", role: "Styling", icon: "tailwind" },
        { name: "Motion", role: "Interface animation", icon: "motion" },
        { name: "GSAP", role: "Cursor image trail", icon: "gsap" },
      ],
    },
    {
      title: "Code, data & hosting",
      items: [
        { name: "GitHub", role: "Code hosting", icon: "github" },
        // Change this line if you switch the contact form to SQL Server (CONTACT_STORE=mssql).
        { name: "Firebase", role: "Contact messages", icon: "firebase" },
        { name: "Git", role: "Version control", icon: "git" },
        // Optional: the contact form can store messages in SQL Server instead (see README, section 5b).
        { name: "SQL Server", role: "Optional contact store", icon: "sqlserver" },
        { name: "Vercel", role: "Planned hosting", icon: "vercel" },
      ],
    },
  ],
} as const;

export const projectsContent = {
  eyebrow: "My Projects & Digital Portfolio",
  heading: "My Latest Work",
  description: "Explore my projects, digital creations and collaborative work. Every project links to its original live website.",
  note: "Project descriptions, individual contributions and technologies are still to be verified; some projects may involve collaboration.",
  wolfexLabel: "WOLFEX",
  cursorLabel: "Open project",
};

export const skillsContent = {
  heading: "Skills & Technologies",
  description: "Artificial intelligence, development and the tools I build with. Hover or tap a card to see what it contains.",
};

export const servicesContent = {
  heading: "Services I Can Help You With",
  description: "Wolfex Group of Companies: areas of business and services.",
  cta: "Discuss this",
};

export const journeyContent = {
  heading: "My Journey",
  description: "From school to BS Artificial Intelligence and Wolfex Group of Companies",
};

export const contactContent = {
  eyebrow: "Up Next…",
  heading: "Let’s Build Something Useful",
  description: "For business inquiries, collaborations, technology projects and professional opportunities, feel free to contact me.",
};

export function emailAction(): { href: string; label: string; isMailto: boolean } {
  return siteConfig.email
    ? { href: `mailto:${siteConfig.email}`, label: siteConfig.email, isMailto: true }
    : { href: "/home#contact-form", label: "Send me a message", isMailto: false };
}
