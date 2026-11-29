import type { SocialId } from "@/config/social-links";
import { BrandIcon } from "./brand-icons";

/** Sharp brand glyphs for each profile. SocialId values match the brand icon ids. */
export function SocialIcon({ id, className = "size-5" }: { id: SocialId; className?: string }) {
  return <BrandIcon id={id} className={className} />;
}
