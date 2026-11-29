import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "secondary" | "glass" | "ghost";
type Size = "md" | "lg";

export function buttonStyles(variant: Variant = "primary", className?: string, size: Size = "md") {
  return cn(
    "tap-feedback group inline-flex items-center justify-center gap-2 rounded-xl font-semibold",
    size === "md" ? "min-h-11 px-5 py-2.5 text-sm" : "min-h-12 px-7 py-3 text-base",
    "transition duration-200 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-60",
    variant === "primary" && "bg-ruby text-white shadow-[0_0_28px_rgb(255_36_51/0.55)] hover:bg-[#ff1a27] hover:shadow-[0_0_44px_rgb(255_36_51/0.8)]",
    variant === "secondary" && "border border-crimson/60 bg-white/5 text-fg hover:border-ruby hover:bg-white/10",
    variant === "glass" && "border border-ruby/60 bg-white/5 text-white backdrop-blur-md hover:border-ruby hover:bg-ruby/10 hover:shadow-[0_0_28px_rgb(255_36_51/0.35)]",
    variant === "ghost" && "text-ember hover:text-white",
    className,
  );
}

interface ButtonLinkProps {
  href: string;
  children: ReactNode;
  variant?: Variant;
  className?: string;
  arrow?: boolean;
  external?: boolean;
  ariaLabel?: string;
  size?: Size;
}

export function ButtonLink({ href, children, variant = "primary", className, arrow, external, ariaLabel, size }: ButtonLinkProps) {
  const content = (
    <>
      {children}
      {arrow && <ArrowRight aria-hidden className="size-4 transition-transform duration-200 group-hover:translate-x-1" />}
    </>
  );
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel ? `${ariaLabel} (opens in a new tab)` : undefined}
        className={buttonStyles(variant, className, size)}
      >
        {content}
      </a>
    );
  }
  return (
    <Link href={href} aria-label={ariaLabel} className={buttonStyles(variant, className, size)}>
      {content}
    </Link>
  );
}
