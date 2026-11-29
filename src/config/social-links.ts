export type SocialId =
  | "linkedin"
  | "whatsapp"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "email";

export interface SocialLink {
  id: SocialId;
  label: string;
  href: string;
  hint: string;
}

// Single source of truth for every external profile link on the site.
export const socialLinks: SocialLink[] = [
  { id: "whatsapp", label: "WhatsApp 1", href: "https://wa.me/923437837633", hint: "0343 7837633" },
  { id: "whatsapp", label: "WhatsApp 2", href: "https://wa.me/923456494781", hint: "0345 6494781" },
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/misbah-uddin-khan-1310aa415", hint: "Personal professional profile" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/wolfex_group_of_companies", hint: "Wolfex Group of Companies" },
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/share/1EMTz5ierp/", hint: "Wolfex Group of Companies" },
  { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@wolfex.345", hint: "Wolfex Group of Companies" },
  { id: "email", label: "Email", href: "mailto:wolfexgroup42@gmail.com", hint: "wolfexgroup42@gmail.com" },
];

export const whatsappLink = socialLinks.find((s) => s.id === "whatsapp")!;
export const emailLink = socialLinks.find((s) => s.id === "email")!;
