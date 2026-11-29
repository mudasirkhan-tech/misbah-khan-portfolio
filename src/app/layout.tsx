import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteConfig } from "@/config/site";
import { Providers } from "@/components/ui/providers";

/**
 * Fonts are loaded with a normal stylesheet link instead of next/font/google, so `npm run build` never has to download
 * fonts (that download failed on some networks and stopped the whole build). If Google Fonts cannot be reached the page
 * simply uses the fallback fonts. The family names are set in globals.css (@theme).
 */
const FONTS_URL =
  "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..800&family=Figtree:wght@400..800&family=Lora:ital,wght@1,500;1,600&family=Mr+Dafoe&display=swap";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.brand,
  authors: [{ name: siteConfig.name }],
  openGraph: {
    type: "website",
    siteName: siteConfig.brand,
    title: siteConfig.title,
    description: siteConfig.description,
    images: [{ url: "/images/og-image.jpg", width: 1200, height: 630, alt: "Misbah Khan, CEO of Wolfex Group of Companies" }],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: ["/images/og-image.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#05070d", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="stylesheet" href={FONTS_URL} />
      </head>
      <body>
        <noscript>
          <style>{`[data-reveal]{opacity:1!important;transform:none!important}[data-fade-from-black]{display:none!important}.mb-final{opacity:1!important;pointer-events:auto!important}.pf-skip{display:none}`}</style>
        </noscript>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
