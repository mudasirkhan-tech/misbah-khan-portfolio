"use client";

import { buttonStyles } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <section className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-start justify-center px-5 pt-24">
      <h1 className="font-display text-4xl font-semibold tracking-tight">Something went wrong</h1>
      <p className="mt-4 text-muted">An unexpected error stopped this page from loading. Try again, and if it keeps happening, come back later.</p>
      <button type="button" onClick={reset} className={buttonStyles("primary", "mt-8")}>
        Try again
      </button>
    </section>
  );
}
