import type { ReactNode } from "react";

interface SectionHeadingProps {
  id: string;
  title: string;
  description?: string;
  /** Small label above the title, drawn with a red dash. */
  eyebrow?: string;
  /** Colours the last word of the title crimson, as in the design. */
  accent?: boolean;
  /** Optional element on the right of the heading (a link, for example). */
  action?: ReactNode;
}

export function SectionHeading({ id, title, description, eyebrow, accent = false, action }: SectionHeadingProps) {
  const words = title.split(" ");
  const last = accent && words.length > 1 ? words.pop() : undefined;
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
      <div className="max-w-2xl">
        {eyebrow && (
          <p className="flex items-center gap-3 font-display text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-white/80 sm:text-xs">
            <span aria-hidden className="h-0.5 w-7 bg-ruby shadow-[0_0_8px_#ff2433]" />
            {eyebrow}
          </p>
        )}
        <h2 id={id} className="mt-2 font-display text-2xl font-semibold tracking-tight text-fg sm:text-3xl lg:text-[2.1rem]">
          {last ? (
            <>
              {words.join(" ")} <span className="text-ruby [text-shadow:0_0_18px_rgb(255_36_51/0.45)]">{last}</span>
            </>
          ) : (
            title
          )}
        </h2>
        {description && <p className="mt-2 text-sm leading-relaxed text-muted sm:text-base">{description}</p>}
      </div>
      {action}
    </div>
  );
}
