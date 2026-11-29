import Image from "next/image";

/**
 * A small browser window with three dots and an address bar. The picture inside is taller than the window and
 * slowly pans down when the card is hovered, focused or tapped (CSS transform only). The parent needs the `group` class.
 * The address bar shows `address`. It is a label, not a promise that the URL is live.
 */
export function BrowserWindow({ src, alt, address, sizes }: { src: string; alt: string; address: string; sizes: string }) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/12 bg-[#0b0d14] shadow-[0_12px_32px_rgb(0_0_0/0.55)]">
      <div className="flex items-center gap-2 border-b border-white/10 bg-white/[0.04] px-3 py-2">
        <span aria-hidden className="flex gap-1.5">
          <i className="size-2 rounded-full bg-[#ff5f57]" />
          <i className="size-2 rounded-full bg-[#febc2e]" />
          <i className="size-2 rounded-full bg-[#28c840]" />
        </span>
        <span className="mx-auto max-w-[70%] truncate rounded-md bg-black/40 px-3 py-0.5 text-[0.65rem] text-white/60">{address}</span>
      </div>
      <div className="relative aspect-[16/9] overflow-hidden">
        <div className="bw-pan absolute inset-x-0 top-0 h-[140%] will-change-transform">
          <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/30 via-transparent to-transparent" />
      </div>
    </div>
  );
}
