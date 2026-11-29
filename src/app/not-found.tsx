import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  return (
    <section className="mx-auto flex min-h-[70svh] max-w-xl flex-col items-start justify-center px-5 pt-24">
      <p className="text-sm text-ember">Error 404</p>
      <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight">This page doesn’t exist</h1>
      <p className="mt-4 text-muted">The link may be broken or the page may have moved. Go back to the homepage to keep exploring.</p>
      <div className="mt-8">
        <ButtonLink href="/home" arrow>
          Back to home
        </ButtonLink>
      </div>
    </section>
  );
}
