import { Bot, Cloud, Database, Sparkles, Workflow, Zap } from "lucide-react";
import { BrandIcon, type BrandIconId } from "@/components/ui/brand-icons";

/** Brand logos where a real logo exists, plus plain symbols for things that have no single logo (AI, chatbots, automation). */
export type TechIconId = BrandIconId | "ai" | "chatbot" | "automation" | "motion" | "gsap" | "database" | "cloud";

export function TechIcon({ id, className = "size-6" }: { id: TechIconId; className?: string }) {
  switch (id) {
    case "ai":
    case "motion":
      return <Sparkles aria-hidden className={className} />;
    case "chatbot":
      return <Bot aria-hidden className={className} />;
    case "automation":
      return <Workflow aria-hidden className={className} />;
    case "database":
      return <Database aria-hidden className={className} />;
    case "cloud":
      return <Cloud aria-hidden className={className} />;
    case "gsap":
      return <Zap aria-hidden className={className} />;
    default:
      return <BrandIcon id={id} className={className} />;
  }
}
