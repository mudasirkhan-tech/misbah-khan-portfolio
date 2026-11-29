/**
 * The six groups shown around the brain in the Skills section.
 * The first three groups are Misbah's own skills, copied from his profile. The other three add the technologies from the
 * original portfolio's skill set, as requested. No levels are claimed: the section only lists what each group contains.
 */
export interface SkillTech {
  name: string;
}
export interface SkillGroup {
  id: string;
  title: string;
  blurb: string;
  side: "left" | "right";
  /** Hex colour of the card, connector and the brain region. */
  color: string;
  icon: "code" | "infinity" | "database" | "bot" | "layers" | "monitor";
  techs: SkillTech[];
}

export const skillGroups: SkillGroup[] = [
  { id: "ai", title: "Artificial Intelligence", side: "left", color: "#ff3b4e", icon: "bot", blurb: "AI, prompts, agents and automation.",
    techs: [{ name: "Artificial Intelligence" }, { name: "Prompt Engineering" }, { name: "AI Agents Development" }, { name: "AI Automation" }, { name: "Intelligent Systems" }] },
  { id: "dev", title: "Development", side: "left", color: "#f5b942", icon: "code", blurb: "Websites, software and apps.",
    techs: [{ name: "Web Development" }, { name: "Software Development" }, { name: "Application Development" }, { name: "Game Development" }, { name: "Database Management" }, { name: "Cloud Computing" }, { name: "Cloud Storage Solutions" }] },
  { id: "tools", title: "Tools & Platforms", side: "left", color: "#ff7a1a", icon: "layers", blurb: "AI-assisted development workflow.",
    techs: [{ name: "Claude AI" }, { name: "Google Antigravity" }, { name: "GitHub" }, { name: "Netlify" }, { name: "Supabase" }] },
  { id: "languages", title: "Programming Languages", side: "right", color: "#e8c15a", icon: "infinity", blurb: "Languages from the original portfolio's skill set.",
    techs: [{ name: "Python" }, { name: "C++" }, { name: "JavaScript" }, { name: "TypeScript" }, { name: "SQL" }] },
  { id: "backend", title: "Backend & Data", side: "right", color: "#ff5a50", icon: "database", blurb: "Servers, APIs and databases.",
    techs: [{ name: "FastAPI" }, { name: "Node.js" }, { name: "REST APIs" }, { name: "SQL Server" }, { name: "SQLite" }, { name: "Firebase" }, { name: "Database Integration" }] },
  { id: "frontend", title: "Frontend", side: "right", color: "#d4af37", icon: "monitor", blurb: "Responsive interfaces.",
    techs: [{ name: "HTML" }, { name: "CSS" }, { name: "JavaScript" }, { name: "React" }, { name: "Next.js" }, { name: "Tailwind CSS" }, { name: "Responsive Web Development" }] },
];
/** Shown in the details line. */
export const skillExtras = ["Git", "GitHub", "Netlify", "Supabase"];
