import type { TechIconId } from "@/components/ui/tech-icon";

export interface Skill {
  name: string;
  /** Brand logo, or a plain symbol where no single logo exists. */
  icon: TechIconId;
  blurb: string;
}
export interface SkillCategory {
  title: string;
  skills: Skill[];
}

/** Names and groups come from the profile ("Technical Skills & Interests") plus the original portfolio's skill set. */
export const skillCategories: SkillCategory[] = [
  {
    title: "Artificial Intelligence",
    skills: [
      { name: "Artificial Intelligence", icon: "ai", blurb: "Intelligent systems." },
      { name: "Prompt Engineering", icon: "chatbot", blurb: "Writing prompts for AI tools." },
      { name: "AI Agents", icon: "automation", blurb: "Agents that work on their own." },
    ],
  },
  {
    title: "Tools & Platforms",
    skills: [
      { name: "Claude AI", icon: "ai", blurb: "AI-assisted development." },
      { name: "GitHub", icon: "github", blurb: "Code hosting." },
      { name: "Netlify", icon: "cloud", blurb: "Hosting." },
      { name: "Supabase", icon: "database", blurb: "Backend platform." },
    ],
  },
  {
    title: "Programming & Web",
    skills: [
      { name: "Python", icon: "python", blurb: "Programming language." },
      { name: "JavaScript", icon: "javascript", blurb: "Programming language." },
      { name: "TypeScript", icon: "typescript", blurb: "Programming language." },
      { name: "React", icon: "react", blurb: "UI library." },
      { name: "Next.js", icon: "nextjs", blurb: "React framework." },
      { name: "HTML", icon: "html", blurb: "Markup." },
      { name: "CSS", icon: "css", blurb: "Styling." },
      { name: "Firebase", icon: "firebase", blurb: "Backend platform." },
    ],
  },
];
