import type { TechIconId } from "@/components/ui/tech-icon";

/** The logo strip under the hero. `kind` is the short label on the back of the card. */
export const heroTech: { name: string; icon: TechIconId; kind: string; color: string }[] = [
  { name: "Claude AI", icon: "ai", kind: "AI tool", color: "text-amber-400" },
  { name: "Google Antigravity", icon: "ai", kind: "Dev tool", color: "text-sky-400" },
  { name: "GitHub", icon: "github", kind: "Code hosting", color: "text-white" },
  { name: "Netlify", icon: "cloud", kind: "Hosting", color: "text-teal-400" },
  { name: "Supabase", icon: "database", kind: "Backend", color: "text-green-400" },
  { name: "Python", icon: "python", kind: "Language", color: "text-yellow-400" },
  { name: "JavaScript", icon: "javascript", kind: "Language", color: "text-yellow-300" },
  { name: "React", icon: "react", kind: "UI library", color: "text-cyan-400" },
  { name: "Next.js", icon: "nextjs", kind: "Framework", color: "text-white" },
  { name: "HTML5", icon: "html", kind: "Markup", color: "text-orange-500" },
];

/** Brand tint of each logo (Tailwind text colour class), used where logos are shown in colour. */
export const iconColor: Partial<Record<TechIconId, string>> = {
  html: "text-orange-500",
  css: "text-blue-500",
  javascript: "text-yellow-400",
  typescript: "text-blue-400",
  react: "text-cyan-400",
  nextjs: "text-white",
  tailwind: "text-sky-400",
  nodejs: "text-green-500",
  python: "text-yellow-300",
  sqlserver: "text-red-400",
  firebase: "text-amber-400",
  git: "text-orange-600",
  github: "text-white",
  vercel: "text-white",
  mongodb: "text-green-400",
  ollama: "text-white",
  fastapi: "text-teal-400",
  tauri: "text-amber-300",
  sqlite: "text-sky-300",
  cplusplus: "text-blue-400",
};
