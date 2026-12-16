import Link from "next/link";
import { Pizza } from "lucide-react";

export default function NotFound() {
  return (
    <main className="container-page flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Pizza className="size-8" aria-hidden="true" />
      </span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[0.2em] text-primary">
        404 — Slice not found
      </p>
      <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
        This pizza is out of the oven
      </h1>
      <p className="mt-3 max-w-md text-muted-foreground">
        The page you were looking for may have been removed or never existed.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground"
        >
          Back to home
        </Link>
        <Link
          href="/browse-pizza"
          className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold hover:bg-accent"
        >
          Browse pizza
        </Link>
      </div>
    </main>
  );
}
